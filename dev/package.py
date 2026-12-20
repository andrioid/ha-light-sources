"""Build and check a local, integration-only archive."""

from json import loads
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
component = root / "custom_components/light_sources"
manifest = loads((component / "manifest.json").read_text())
target = root / "dist" / f"light_sources-{manifest['version']}.zip"
target.parent.mkdir(exist_ok=True)
files = [
    *component.glob("*.py"),
    component / "manifest.json",
    component / "LICENSE",
    component / "THIRD_PARTY_NOTICES.txt",
    component / "frontend/panel.js",
    component / "brand/icon.png",
    component / "brand/icon@2x.png",
    *component.glob("translations/*.json"),
]
with ZipFile(target, "w", compression=ZIP_DEFLATED) as archive:
    for source in sorted(files):
        if source.suffix == ".json":
            loads(source.read_text())
        archive.write(source, source.relative_to(root))
with ZipFile(target) as archive:
    assert archive.testzip() is None
    assert (
        archive.read("custom_components/light_sources/LICENSE")
        == (root / "LICENSE").read_bytes()
    )
    assert "custom_components/light_sources/__init__.py" in archive.namelist()
print(target)
