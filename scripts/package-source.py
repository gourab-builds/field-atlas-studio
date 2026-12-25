from pathlib import Path
import subprocess,tarfile
root=Path(__file__).resolve().parents[1]
out=root/"dist/field-atlas-source.tar.gz"
files=subprocess.check_output(["git","ls-files","-z"],cwd=root).decode().split("\0")
with tarfile.open(out,"w:gz",compresslevel=6) as tar:
    for name in files:
        if not name: continue
        p=root/name
        if p.is_file() and not p.is_symlink():
            tar.add(p,arcname="field-atlas-studio/"+name,recursive=False)
print(f"Corresponding source bundle: {out.stat().st_size:,} bytes")
