"""Shrink phone photos before uploading them to the resources folder.

How to use:
  1. Put this file in the folder that holds your renamed photos (prt863-2021.jpg and so on).
  2. Run:  python compress_photos.py
  3. The small copies appear in a new folder called "compressed". Upload those, not the originals.
Needs Python and Pillow (pip install pillow).
"""
from pathlib import Path
from PIL import Image, ImageOps

MAX_SIDE = 1800    # longest side in pixels; enough to read exam text on a phone
QUALITY = 70       # JPEG quality, lower means smaller files

here = Path(__file__).parent
out = here / 'compressed'
out.mkdir(exist_ok=True)

photos = sorted(p for p in here.iterdir() if p.suffix.lower() in ('.jpg', '.jpeg'))
if not photos:
    print('No .jpg files found next to this script.')

before = after = 0
for photo in photos:
    img = ImageOps.exif_transpose(Image.open(photo)).convert('RGB')   # fixes sideways photos
    img.thumbnail((MAX_SIDE, MAX_SIDE))
    target = out / (photo.stem + '.jpg')
    img.save(target, 'JPEG', quality=QUALITY, optimize=True)
    before += photo.stat().st_size
    after += target.stat().st_size
    print(f'{photo.name}: {photo.stat().st_size // 1024} KB -> {target.stat().st_size // 1024} KB')

if photos:
    print(f'Done. {before / 1048576:.0f} MB became {after / 1048576:.1f} MB.')
