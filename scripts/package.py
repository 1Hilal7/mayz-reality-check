from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
target = root / "dist/MAYZ-Reality-Check-v1.1.0.zip"
target.parent.mkdir(exist_ok=True)
files = ["index.html", "README.md", "STAND_GUIDE.md", "SOURCES.md", "TEST_REPORT.md",
         "css/style.css", "assets/brand/mayz.svg", "assets/brand/iris.svg"]
for pattern in ["js/*.js", "assets/images/*.webp"]:
    files.extend(sorted(str(p.relative_to(root)) for p in root.glob(pattern)))
with ZipFile(target, "w", ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root / name, name)
with ZipFile(target) as archive:
    assert archive.testzip() is None
    print(target, len(archive.namelist()))
