"""Clear the host's page cache after a release and confirm that browsers receive the published pages."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import gzip
from pathlib import Path
import time
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import HTTPRedirectHandler, Request, build_opener

from receiver import LANGUAGES, MEDIA

# The host keeps a separate cached copy for each Accept-Encoding value. This is the one Chrome and Firefox send.
BROWSER = {"Accept-Encoding": "gzip, deflate, br, zstd", "User-Agent": "Mozilla/5.0 (compatible; IstvanSkySiteCheck/1.0)"}
REDIRECT = (301, 302, 307, 308)


class AsAnswered(HTTPRedirectHandler):
    """Report a redirect instead of following it."""

    def redirect_request(self, *arguments, **options):
        return None


OPEN = build_opener(AsAnswered).open


def request(url, method="GET"):
    for attempt in range(4):
        try:
            with OPEN(Request(url, method=method, headers=BROWSER), timeout=30) as response:
                body = response.read()
                if response.headers.get("Content-Encoding") == "gzip":
                    body = gzip.decompress(body)
                return response.status, body
        except HTTPError as error:
            if error.code not in (429, 500, 502, 503, 504):
                return error.code, b""
        except OSError:
            pass
        time.sleep(3 * (attempt + 1))
    return 0, b""


def pages(build):
    for language in LANGUAGES:
        prefix = "" if language == "en" else language + "/"
        for file in sorted((build / prefix).rglob("index.html")):
            first = file.relative_to(build / prefix).parts[0]
            if (prefix or first not in LANGUAGES[1:]) and first not in MEDIA and first != "assets":
                folder = file.parent.relative_to(build).as_posix()
                yield ("/" if folder == "." else "/" + quote(folder) + "/"), file


def refresh(build=None, origin="https://www.istvansky.com"):
    # One wildcard request clears every cached page of the site.
    status, _ = request(origin + "/.*", "PURGE")
    if status != 204:
        print(f"The host answered the cache purge with {status}.")
    if not build:
        return

    def current(page):
        path, file = page
        status, body = request(origin + path)
        # The host redirects the addresses of moved articles, so it never serves their fallback pages.
        return status in REDIRECT or (status == 200 and body == file.read_bytes())

    def retry(page):
        request(origin + page[0], "PURGE")
        return current(page)

    published = list(pages(build))
    with ThreadPoolExecutor(8) as pool:
        behind = [page for page, ok in zip(published, pool.map(current, published)) if not ok]
        behind = [page for page, ok in zip(behind, pool.map(retry, behind)) if not ok]
    if behind:
        raise SystemExit(f"The release is active, but browsers still receive other content at {len(behind)} of {len(published)} page addresses: "
                         + ", ".join(path for path, _ in behind[:20]))
    print(f"Browsers receive the published release at all {len(published)} page addresses of {origin}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("build", nargs="?", type=Path, help="Docusaurus output of the active release; omit to clear the cache only")
    parser.add_argument("--origin", default="https://www.istvansky.com")
    args = parser.parse_args()
    refresh(args.build, args.origin.rstrip("/"))
