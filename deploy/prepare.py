"""Pack Docusaurus output for the static-only Bluehost SSH receiver."""

import argparse
import gzip
import json
import os
from pathlib import Path
import re
import shutil
import sys
import tarfile
import tempfile

from receiver import LANGUAGES, MEDIA, REVISION, tree_digest


def copy_file(source, target):
    target = Path(target)
    target.parent.mkdir(parents=True, exist_ok=True)
    try:
        os.link(source, target)
    except OSError:
        shutil.copyfile(source, target)


def prepare(build, output, release):
    if not re.fullmatch(REVISION, release):
        raise ValueError("Invalid release identifier")
    tree = output / "releases" / release
    manifest = {"release": release, "legacy": (build / ".htaccess").read_text(), "media": {}}
    for locale in LANGUAGES:
        prefix = "" if locale == "en" else locale + "/"
        folder = build / prefix
        if not (folder / "index.html").is_file():
            raise ValueError(f"Missing homepage for {locale}")
        mapping = manifest["media"][locale] = {}
        for name in MEDIA:
            source = folder / name
            if source.is_dir():
                digest = mapping[name] = tree_digest(source)
                destination = output / "media" / f"{name}-{digest}"
                if not destination.exists():
                    shutil.copytree(source, destination, copy_function=copy_file)
        for file in sorted(folder.rglob("*")):
            if not file.is_file() or file.name in (".htaccess", ".DS_Store"):
                continue
            relative = file.relative_to(folder)
            first = relative.parts[0]
            if (not prefix and first in LANGUAGES[1:]) or first in MEDIA:
                continue
            target = output / "bundles" if first == "assets" else tree
            copy_file(file, target / prefix / relative)
    (tree / "site-revision.txt").write_text(release + "\n")
    (output / "manifest.json").write_text(json.dumps(manifest))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build", type=Path)
    parser.add_argument("release")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        output = Path(tmp)
        prepare(args.build, output, args.release)
        with gzip.GzipFile(fileobj=sys.stdout.buffer, mode="wb", compresslevel=1) as compressed, \
                tarfile.open(fileobj=compressed, mode="w|", dereference=True) as tar:
            for file in sorted(output.rglob("*")):
                if file.is_file():
                    tar.add(file, arcname=file.relative_to(output), recursive=False)
