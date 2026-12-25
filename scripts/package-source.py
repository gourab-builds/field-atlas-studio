from pathlib import Path, PurePosixPath
import io, subprocess, tarfile
root = Path(__file__).resolve().parents[1]
out = root / "dist/field-atlas-source.tar.gz"
manifest_name = "SOURCE-MANIFEST.txt"
if (root / ".git").exists():
    files = subprocess.check_output(["git", "ls-files", "-z"], cwd=root).decode().split("\0")
else:
    files = (root / manifest_name).read_text().splitlines()
safe = []
for name in sorted(set(files)):
    if not name or name == manifest_name:
        continue
    path = PurePosixPath(name)
    if path.is_absolute() or ".." in path.parts:
        raise ValueError(f"Unexpected source path: {name}")
    p = root / name
    if p.is_file() and not p.is_symlink():
        safe.append(name)
manifest_bytes = ("\n".join(safe) + "\n").encode()
with tarfile.open(out, "w:gz", compresslevel=6) as tar:
    for name in safe:
        tar.add(root / name, arcname="field-atlas-studio/" + name, recursive=False)
    header = tarfile.TarInfo("field-atlas-studio/" + manifest_name)
    header.size = len(manifest_bytes)
    tar.addfile(header, io.BytesIO(manifest_bytes))
print(f"Corresponding source bundle: {out.stat().st_size:,} bytes")
