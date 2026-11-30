"""Smoke-check a published static release using its public URLs."""

import argparse
import html
import json
from pathlib import Path
import re
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

from receiver import LANGUAGES


def check(release, origin="https://www.istvansky.com"):
    messages = Path(__file__).resolve().parents[1] / "content/locale/music"

    def fetch(path, status=200, headers=None):
        separator = "&" if "?" in path else "?"
        url = origin + path + separator + urlencode({"release": release})
        request = Request(url, headers={"Cache-Control": "no-cache", "User-Agent": "Mozilla/5.0 (compatible; IstvanSkySiteCheck/1.0)", **(headers or {})})
        try:
            response = urlopen(request, timeout=30)
        except HTTPError as error:
            response = error
        with response:
            if response.status != status or urlsplit(response.url).netloc != urlsplit(origin).netloc:
                raise ValueError(f"Unexpected response for {path}: {response.status} {response.url}")
            return response.read(), urlsplit(response.url).path

    marker, _ = fetch("/site-revision.txt")
    if marker.decode().strip() != release:
        raise ValueError("The public release identifier has not switched")
    for language in LANGUAGES:
        prefix = "" if language == "en" else "/" + language
        body, _ = fetch(prefix + "/")
        page = body.decode()
        expected = json.loads((messages / f"{language}.json").read_text())["documentaryTitle"]
        heading = re.search(r'<h2\b[^>]*\bid="documentary-heading"[^>]*>(.*?)</h2>', page, re.S)
        direction = "rtl" if language in ("ar", "fa") else "ltr"
        if f'<html lang="{language}" dir="{direction}"' not in page or not heading or html.unescape(heading[1]) != expected:
            raise ValueError(f"Unexpected {language} homepage or documentary heading")
        direct, _ = fetch(prefix + "/index.html")
        missing, _ = fetch(prefix + "/missing-deployment-check/", status=404)
        language_tag = f'<html lang="{language}"'.encode()
        if language_tag not in direct or language_tag not in missing or b"Docusaurus" not in missing:
            raise ValueError(f"Incorrect explicit index or 404 page for {language}")
        assets = re.findall(r'(?:href|src)="(/[^"]+\.(?:css|js))"', page)
        if not assets:
            raise ValueError(f"Missing {language} client assets")
        for asset in assets:
            content, _ = fetch(asset)
            if not content or content.lstrip().startswith(b"<"):
                raise ValueError(f"Invalid asset at {asset}")

    _, article = fetch("/?p=292")
    if article != "/2017/09/17/the-best-music-and-singing/":
        raise ValueError("Legacy article redirect failed")
    feed, _ = fetch("/feed/")
    if ET.fromstring(feed).tag != "rss":
        raise ValueError("Invalid RSS feed")
    photos, _ = fetch("/photos/")
    if b"<!doctype html>" not in photos.lower():
        raise ValueError("Invalid photo gallery")
    audio, _ = fetch("/audio/heal-my-love.mp3", status=206, headers={"Range": "bytes=0-9"})
    if len(audio) != 10:
        raise ValueError("Audio seek request did not return the requested range")
    print(f"Verified {release} on {origin} in all {len(LANGUAGES)} languages.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("release")
    parser.add_argument("--origin", default="https://www.istvansky.com")
    args = parser.parse_args()
    check(args.release, args.origin.rstrip("/"))
