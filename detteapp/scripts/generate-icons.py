#!/usr/bin/env python3
"""Icônes PNG de DetteApp, sans dépendance."""

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public"


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int) -> None:
    radius = int(size * 0.22)
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(pixel(x, y, size, radius))
    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def inside_round(x: int, y: int, size: int, radius: int) -> bool:
    dx = 0
    dy = 0
    if x < radius:
        dx = radius - x
    elif x > size - 1 - radius:
        dx = x - (size - 1 - radius)
    if y < radius:
        dy = radius - y
    elif y > size - 1 - radius:
        dy = y - (size - 1 - radius)
    return dx * dx + dy * dy <= radius * radius


def in_letter(nx: float, ny: float) -> bool:
    # nx, ny in 0..1. A bold D centered in the icon.
    lx = nx - 0.5
    ly = ny - 0.5
    bar = -0.18 <= lx <= -0.07 and -0.24 <= ly <= 0.24
    dx = lx + 0.02
    outer = (dx * dx) / (0.20**2) + (ly * ly) / (0.24**2) <= 1 and lx >= -0.08
    inner = (dx * dx) / (0.11**2) + (ly * ly) / (0.145**2) <= 1 and lx >= -0.02
    return (bar or outer) and not inner


def pixel(x: int, y: int, size: int, radius: int) -> bytes:
    if not inside_round(x, y, size, radius):
        return b"\x00\x00\x00\x00"
    if in_letter(x / (size - 1), y / (size - 1)):
        return b"\xff\xff\xff\xff"
    return bytes((21, 101, 192, 255))


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    write_png(ROOT / "pwa-192.png", 192)
    write_png(ROOT / "pwa-512.png", 512)
    write_png(ROOT / "apple-touch-icon.png", 180)


if __name__ == "__main__":
    main()
