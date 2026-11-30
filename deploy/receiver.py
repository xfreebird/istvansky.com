#!/usr/bin/env python3
"""Forced SSH command for a single static site. No shell or general file operations."""

import fcntl
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import sys
import tarfile
import tempfile
from urllib.parse import unquote

HOME = Path.home().resolve()
ROOT = HOME / "public_html/memorial-static"
STATE = HOME / ".local/state/istvansky-release"
LANGUAGES = ("en", "hu", "it", "es", "de", "fr", "ro", "cs", "ru", "sk", "fa", "ar", "vi", "hi")
MEDIA = ("audio", "films", "images", "wp-content")
REVISION = r"[a-f0-9]{40}(?:-[0-9]+-[0-9]+)?"
EXTENSIONS = set("html css js json xml txt svg png jpg jpeg webp gif ico avif woff woff2 ttf mp3 mp4 m4a webm vtt pdf".split())
HANDLER = re.compile(r"(?:^|\.)(?:php\d*|phtml|pht|phar|phps|cgi|fcgi|shtml|pl|py|rb|sh|asp|aspx)(?:\.|$)", re.I)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest_file(path):
    result = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            result.update(block)
    return result.digest()


def tree_digest(folder):
    digest = hashlib.sha256()
    for file in sorted(folder.rglob("*")):
        if file.is_file():
            digest.update(file.relative_to(folder).as_posix().encode() + b"\0")
            digest.update(digest_file(file))
    return digest.hexdigest()


def safe_path(path, root):
    # Reject existing symlink ancestors, even when they point back inside the account.
    require(root.resolve() == root and path.resolve() == path, "Symlink in deployment path")
    path.relative_to(root)
    return path


def validate_legacy(text):
    """Accept public redirects and the two known feed rewrites, never arbitrary Apache directives."""
    simple = {"DirectoryIndex index.html index.xml", "ErrorDocument 404 /404.html",
              "<IfModule mod_rewrite.c>", "</IfModule>", "RewriteEngine On"}
    accepted = []
    for line in text.splitlines():
        if not line or line.startswith("#") or line in simple:
            continue
        require(all(ord(c) >= 32 for c in line) and not any(c in line for c in ('"', "'", "`", "${")), "Invalid legacy rule")
        terms = line.split(" ")
        if len(terms) == 3 and terms[:2] == ["RewriteCond", "%{QUERY_STRING}"]:
            require(terms[2] and not terms[2].endswith("\\") and "\t" not in terms[2], "Invalid query pattern")
            accepted.append(line)
            continue
        require(len(terms) == 4 and terms[0] == "RewriteRule" and terms[1].startswith("^"), "Unsupported Apache directive")
        _, pattern, target, flags = terms
        require(pattern and not pattern.endswith("\\") and terms[2] and flags.startswith("[") and flags.endswith("]"), "Invalid rewrite rule")
        if flags == "[L]" and target in ("/feed/index.xml", "/comments/feed/index.xml"):
            accepted.append(line)
            continue
        if target == "-" and flags == "[R=404,L]":
            accepted.append(line)
            continue
        options = flags[1:-1].split(",")
        require(options[0] in ("R=301", "R=302") and "L" in options and set(options[1:]) <= {"L", "QSD", "NE", "B", "BNP"}, "Invalid redirect flags")
        require(target.startswith("/") and not unquote(target).startswith("//") and not any(c in target for c in ("\\", "\r", "\n", "#")), "Invalid redirect target")
        decoded = unquote(target)
        require("%{" not in target and not any(ord(c) < 32 for c in decoded) and
                not any(part == ".." for part in decoded.split("/")), "Unsafe redirect destination")
        accepted.append(line)
    return "\n".join(accepted)


def router(release, manifest):
    rules = [f"# Istvan Sky static release {release}", "ErrorDocument 404 /404.html",
             "SetHandler default-handler", "RewriteEngine On", "RewriteCond %{ENV:REDIRECT_MEMORIAL_PUBLIC} !=1",
             "RewriteRule ^ - [R=404,END]", r"RewriteRule (^|/)\. - [R=404,END]",
             validate_legacy(manifest["legacy"])]
    for language in LANGUAGES:
        prefix = "" if language == "en" else language + "/"
        media = manifest["media"][language]
        require(set(media) <= set(MEDIA), "Unknown media collection")
        for name, digest in sorted(media.items()):
            require(re.fullmatch("[a-f0-9]{64}", digest), "Invalid media digest")
            rules.append(f"RewriteRule ^{prefix}{name}/(.+)$ media/{name}-{digest}/$1 [END]")
        rules.append(f"RewriteRule ^{prefix}assets/(.+)$ bundles/{prefix}assets/$1 [END]")
    physical = f"%{{DOCUMENT_ROOT}}/memorial-static/releases/{release}/"
    directory = f"releases/{release}"
    rules += [f"RewriteCond {physical}$1 -d", "RewriteRule ^(.*[^/])$ /$1/ [R=301,L]",
              f"RewriteCond {physical}$1index.html -f", f"RewriteRule ^(.*/|)$ {directory}/$1index.html [END]",
              f"RewriteCond {physical}$1index.xml -f", f"RewriteRule ^(.*/|)$ {directory}/$1index.xml [END]",
              f"RewriteCond {physical}$1 -f", f"RewriteRule ^(.+)$ {directory}/$1 [END]",
              "RewriteRule ^ - [R=404,END]"]
    return "\n".join(rules) + "\n"


def unpack(work):
    total = count = 0
    with tarfile.open(fileobj=sys.stdin.buffer, mode="r|gz") as tar:
        for member in tar:
            parts = PurePosixPath(member.name).parts
            require(parts and not member.name.startswith("/") and all(
                not part.startswith(".") and "\\" not in part and ":" not in part
                and all(32 <= ord(c) != 127 for c in part) for part in parts), "Unsafe file path")
            # Ignore provided permissions, ownership and timestamps. Links are never extracted.
            require(member.isreg() and not member.issparse(), "Only ordinary files may be uploaded")
            relative = Path(*parts)
            if relative != Path("manifest.json"):
                require(parts[0] in ("releases", "bundles", "media") and len(parts) >= 3, "Unknown upload destination")
                require(relative.suffix[1:].lower() in EXTENSIONS and not any(HANDLER.search(part) for part in parts), "Unsupported public file type")
            size = member.size
            total += size
            count += 1
            require(0 <= size <= 256 * 1024**2 and total <= 2 * 1024**3 and count <= 20000, "Release exceeds storage limits")
            dest = work / relative
            dest.parent.mkdir(parents=True, exist_ok=True)
            with dest.open("xb") as output, tar.extractfile(member) as source:
                shutil.copyfileobj(source, output, 1024 * 1024)
            require(dest.stat().st_size == size, "Incomplete uploaded file")


def build_public_view(release, config):
    """Create actual public filenames for Bluehost's static-file handler."""
    views = safe_path(ROOT / "views", ROOT)
    views.mkdir(exist_ok=True)
    final = safe_path(views / release, ROOT)
    if final.exists():
        require((final / ".htaccess").is_file() and (final / ".htaccess").read_text() == config,
                "Existing public view does not match the release")
        return
    tree = safe_path(ROOT / "releases" / release, ROOT)
    # Read only the fixed media rules produced by the receiver. Earlier releases
    # have the same rules and can be materialized during rollback without uploading again.
    media_rule = re.compile(rf"RewriteRule \^((?:{'|'.join(LANGUAGES[1:])})/)?(audio|films|images|wp-content)/\(\.\+\)\$ media/\2-([a-f0-9]{{64}})/\$1 \[END\]")
    with tempfile.TemporaryDirectory(dir=STATE) as temp:
        view = Path(temp) / "view"
        view.mkdir(mode=0o755)
        for file in tree.rglob("*"):
            if file.is_file():
                safe_path(file, ROOT)
                destination = view / file.relative_to(tree)
                destination.parent.mkdir(parents=True, exist_ok=True)
                os.link(file, destination)
        for line in config.splitlines():
            match = media_rule.fullmatch(line)
            if match:
                prefix, name, digest = match.groups()
                source = safe_path(ROOT / "media" / f"{name}-{digest}", ROOT)
                require(source.is_dir(), "Missing public media collection")
                link = view / (prefix or "") / name
                link.symlink_to(source)
        for language in LANGUAGES:
            prefix = "" if language == "en" else language
            source = safe_path(ROOT / "bundles" / prefix / "assets", ROOT)
            require(source.is_dir(), "Missing public client assets")
            for name in MEDIA:
                require((view / prefix / name).is_symlink(), "Missing public media route")
            (view / prefix / "assets").symlink_to(source)
        # Apache reads this file via the fixed .htaccess symlink in the jail.
        (view / ".htaccess").write_text(config)
        view.rename(final)


def current():
    pointer = ROOT / ".htaccess"
    if pointer.is_symlink():
        require(os.readlink(pointer) == "public-current/.htaccess", "Unmanaged Apache pointer")
        public = ROOT / "public-current"
        require(public.is_symlink(), "Missing public release pointer")
        found = re.fullmatch(f"views/({REVISION})", os.readlink(public))
        require(found and safe_path(ROOT / "views" / found[1] / ".htaccess", ROOT).is_file(), "Invalid public release pointer")
        return found[1]
    if not pointer.exists():
        return "none"
    first = safe_path(pointer, ROOT).read_text().splitlines()[0]
    found = re.fullmatch(f"# Istvan Sky static release ({REVISION})", first)
    require(found, "Existing routing file is not a managed site release")
    return found[1]

def stage(release):
    with tempfile.TemporaryDirectory(dir=STATE) as tmp:
        work = Path(tmp)
        unpack(work)
        manifest = json.loads((work / "manifest.json").read_text())
        require(manifest["release"] == release and set(manifest["media"]) == set(LANGUAGES), "Unexpected release manifest")
        config = router(release, manifest)
        tree = work / "releases" / release
        require(list((work / "releases").iterdir()) == [tree], "Unexpected release directory")
        for language in LANGUAGES:
            prefix = "" if language == "en" else language
            for page in ["index.html", "404.html"]:
                require((tree / prefix / page).is_file(), f"Missing {language} {page}")
        require((tree / "site-revision.txt").read_text().strip() == release, "Incorrect release identifier")
        expected_media = {f"{name}-{value}" for mapping in manifest["media"].values() for name,value in mapping.items()}
        require({p.name for p in (work / "media").iterdir()} == expected_media, "Incomplete media collections")
        for folder in (work / "media").iterdir():
            require(tree_digest(folder) == folder.name.rsplit("-", 1)[1], "Media checksum mismatch")

        # Nothing reaches the active site until a complete validated release is activated.
        for group in ("media", "bundles", "releases"):
            safe_path(ROOT / group, ROOT).mkdir(exist_ok=True)
        for folder in (work / "media").iterdir():
            target = safe_path(ROOT / "media" / folder.name, ROOT)
            if not target.exists():
                folder.rename(target)
        for file in (work / "bundles").rglob("*"):
            if file.is_file():
                target = safe_path(ROOT / file.relative_to(work), ROOT)
                target.parent.mkdir(parents=True, exist_ok=True)
                if target.exists():
                    require(digest_file(target) == digest_file(file), "Immutable bundle collision")
                else:
                    file.rename(target)
        published = safe_path(ROOT / "releases" / release, ROOT)
        if published.exists():
            require(tree_digest(published) == tree_digest(tree), "Release identifier is already used")
        else:
            tree.rename(published)
        build_public_view(release, config)
        record = safe_path(STATE / (release + ".router"), STATE)
        require(not record.exists() or record.read_text() == config, "Immutable router collision")
        staged = work / "validated-router"
        staged.write_text(config)
        os.replace(staged, record)
    print(f"Staged {release}")


def activate(release, expected):
    require(current() == expected, "Current revision changed; switch cancelled")
    record = safe_path(STATE / (release + ".router"), STATE)
    require(record.is_file() and safe_path(ROOT / "releases" / release / "index.html", ROOT).is_file(), "Release has not been staged")
    build_public_view(release, record.read_text())
    public = ROOT / "public-current"
    if public.is_symlink():
        require(re.fullmatch(f"views/{REVISION}", os.readlink(public)), "Unmanaged public release pointer")
    else:
        require(not public.exists(), "Unmanaged public release directory")
    with tempfile.TemporaryDirectory(dir=STATE) as tmp:
        # Bluehost requires a symlink target to exist at creation time. Create
        # relative pointer links beside their final names before renaming.
        suffix = Path(tmp).name
        next_view = ROOT / (".next-view-" + suffix)
        next_view.symlink_to("views/" + release)
        os.replace(next_view, public)
        # One-time upgrade for releases deployed before physical URLs were needed.
        if not (ROOT / ".htaccess").is_symlink():
            next_router = ROOT / (".next-router-" + suffix)
            next_router.symlink_to("public-current/.htaccess")
            os.replace(next_router, ROOT / ".htaccess")
    print(f"Activated {release}")


def main():
    command = os.environ.get("SSH_ORIGINAL_COMMAND", "")
    require(len(command) <= 220, "Invalid deployment command")
    words = command.split(" ")
    require(words == ["current"] or
            (len(words) == 2 and words[0] == "stage" and re.fullmatch(REVISION, words[1])) or
            (len(words) == 3 and words[0] == "activate" and re.fullmatch(REVISION, words[1]) and
             (words[2] == "none" or re.fullmatch(REVISION, words[2]))), "Invalid deployment command")
    os.umask(0o022)
    require(ROOT.is_dir() and ROOT.resolve() == ROOT, "Missing static deployment directory")
    safe_path(STATE, HOME).mkdir(parents=True, exist_ok=True, mode=0o700)
    require(STATE.stat().st_dev == ROOT.stat().st_dev, "Release storage must share a filesystem")
    with safe_path(STATE / "lock", STATE).open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if words[0] == "current":
            print(current())
        elif words[0] == "stage":
            stage(words[1])
        else:
            activate(words[1], words[2])


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, IndexError, tarfile.TarError) as error:
        sys.exit(str(error))
