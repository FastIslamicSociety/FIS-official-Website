from pathlib import Path
from urllib.parse import quote
from PIL import Image, ImageOps

page = Path("index.html")
html = page.read_text(encoding="utf-8")

files = [*Path("images").glob("*.png"),
         Path("FINAL DESKTOP.png"), Path("PHONEVFINAL.png"),
         *Path(".").glob("why*.jpg")]

for f in files:
    if not f.exists():
        continue
    img = ImageOps.exif_transpose(Image.open(f))
    limit = 2400 if "FINAL" in f.name else 1400
    img.thumbnail((limit, limit))
    out = f.with_suffix(".webp")
    img.save(out, "WEBP", quality=80)
    html = html.replace(quote(f.as_posix()), quote(out.as_posix()))
    print(f"{f}: {f.stat().st_size // 1024} KB -> {out.stat().st_size // 1024} KB")

html = html.replace('<img src="FINAL%20DESKTOP.webp"',
                    '<img fetchpriority="high" src="FINAL%20DESKTOP.webp"')
page.write_text(html, encoding="utf-8")
