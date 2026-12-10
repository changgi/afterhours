#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Afterhours 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (242, 241, 236)
CARD = (252, 251, 247)
INK = (23, 25, 27)
DEEP = (41, 50, 79)
DEEP2 = (74, 83, 114)
MUT = (71, 76, 82)
FAINT = (88, 95, 102)
RULE = (207, 208, 209)
SIGNAL = (147, 64, 31)
SIGNAL_SOFT = (246, 228, 217)

NAME = "Afterhours"
SUB = "초과근무 인정시간 검산"
HEAD_1 = "한 달 57시간,"
HEAD_2 = "그 전에"
CHIPS = [("17", "표본 근무"), ("8", "판정 신호"), ("15", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Afterhours">\n'
    '<rect width="64" height="64" rx="13" fill="#29324f"/>\n'
    '<circle cx="32" cy="32" r="17" fill="none" stroke="#e1e3ec" stroke-width="3"/>\n'
    '<path d="M32 21v11l8 5" fill="none" stroke="#e1e3ec" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '<rect x="41" y="13" width="11" height="11" rx="2" fill="#93401f"/>\n'
    '</svg>\n'
)


def clock_icon(size: int, path: pathlib.Path) -> None:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=max(2, size // 5), fill=DEEP + (255,))
    w = max(2, size // 14)
    d.ellipse([size * 0.17, size * 0.17, size * 0.83, size * 0.83], outline=(225, 227, 236, 255), width=w)
    d.line([(size * 0.5, size * 0.5), (size * 0.5, size * 0.27)], fill=(225, 227, 236, 255), width=w)
    d.line([(size * 0.5, size * 0.5), (size * 0.69, size * 0.61)], fill=(225, 227, 236, 255), width=w)
    d.rounded_rectangle([size * 0.62, size * 0.14, size * 0.84, size * 0.30], radius=max(1, size // 40), fill=SIGNAL + (255,))
    img.save(path)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 5):
        d.line([(0, y), (W, y)], fill=(236, 235, 229))
    d.ellipse([-260, -260, 520, 300], fill=(232, 232, 228))
    d.ellipse([840, -180, 1480, 320], fill=(246, 232, 222))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((80, 78), "AH", font=sans(22), fill=(225, 227, 236))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "the monthly 57 hours", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 186), HEAD_1, font=serif(64), fill=INK)
    d.text((74, 266), HEAD_2, font=serif(84), fill=DEEP)

    body = "평일 1시간 공제 · 토요일·공휴일 전액 · 한 달 57시간"
    d.text((78, 398), body, font=sans(21), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 205

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(214, 174, 156), width=1)
    d.text((W - 300, 462), "표본 71.1 · C", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 12건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/afterhours", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    clock_icon(512, ASSETS / "icon-512.png")
    clock_icon(192, ASSETS / "icon-192.png")
    clock_icon(180, ASSETS / "apple-touch-icon.png")
    clock_icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
