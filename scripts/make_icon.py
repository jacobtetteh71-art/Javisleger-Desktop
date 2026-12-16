# Writes a 1024 x 1024 square PNG used as the app icon source. The Tauri icon tool turns it
# into every size Windows needs. Written with the standard library only, so no install is needed.
import struct
import zlib

SIZE = 1024
TEAL = bytes([0x0E, 0x4D, 0x52])
CORAL = bytes([0xFF, 0x6A, 0x4D])

def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

rows = []
for y in range(SIZE):
    # A teal square with a coral band across the middle: the brand's 60-30-10 colours.
    colour = CORAL if SIZE * 0.42 < y < SIZE * 0.58 else TEAL
    rows.append(b"\x00" + colour * SIZE)

png = b"\x89PNG\r\n\x1a\n"
png += chunk(b"IHDR", struct.pack(">IIBBBBB", SIZE, SIZE, 8, 2, 0, 0, 0))
png += chunk(b"IDAT", zlib.compress(b"".join(rows), 9))
png += chunk(b"IEND", b"")

import os
os.makedirs("src-tauri/icons", exist_ok=True)
with open("src-tauri/icons/source.png", "wb") as f:
    f.write(png)
print("wrote src-tauri/icons/source.png", len(png), "bytes")
