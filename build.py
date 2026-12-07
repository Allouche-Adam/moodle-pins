r"""Build the two release zips next to the project folder:
moodle-pins-chrome-vX.Y.Z.zip and moodle-pins-firefox-vX.Y.Z.zip.

Paths inside the zips use "/" on purpose: Mozilla rejects "icons\icon128.png", which is what
Windows PowerShell's Compress-Archive writes.
"""
import json
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).parent
FILES = ["popup.html", "popup.js", "popup.css", "content.js", "LICENSE"]
FILES += sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "icons").glob("*.png"))

manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
version = manifest["version"]

# Chrome warns about the Firefox-only key, so its copy of the manifest leaves it out.
chrome = {k: v for k, v in manifest.items() if k != "browser_specific_settings"}

for browser, man in [("chrome", chrome), ("firefox", manifest)]:
    out = ROOT.parent / f"moodle-pins-{browser}-v{version}.zip"
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("manifest.json", json.dumps(man, indent=2, ensure_ascii=False) + "\n")
        for f in FILES:
            z.write(ROOT / f, arcname=f)
    print(out.name, zipfile.ZipFile(out).namelist())
