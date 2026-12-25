#!/usr/bin/env python3
"""Refresh GeoNames city search from official downloads, retaining attribution.
Network is needed only for this explicit refresh. Generates one compressed asset.
"""
import gzip, json, tempfile, urllib.request, zipfile
from pathlib import Path
from datetime import datetime, timezone
BASE="https://download.geonames.org/export/dump/"
ROOT=Path(__file__).resolve().parents[1]
def download(name, dest):
    req=urllib.request.Request(BASE+name,headers={"User-Agent":"Field Atlas Studio local gazetteer refresh"})
    with urllib.request.urlopen(req,timeout=180) as response, dest.open("wb") as f:
        while chunk:=response.read(1024*1024): f.write(chunk)
def compile_index(source):
    countries={}
    for l in (source/"countryInfo.txt").read_text(encoding="utf-8").splitlines():
        if l.startswith("#") or not l.strip(): continue
        f=l.split("\t")
        if len(f)>8: countries[f[0]]=[f[4],f[5],f[8]]
    regions={}
    for l in (source/"admin1CodesASCII.txt").read_text(encoding="utf-8").splitlines():
        f=l.split("\t")
        if len(f)>2: regions[f[0]]=f[1]
    cities=[]
    with zipfile.ZipFile(source/"cities1000.zip") as z:
        for raw in z.open("cities1000.txt"):
            f=raw.decode("utf-8").rstrip("\n").split("\t")
            if len(f)<19: continue
            aliases=[a for a in f[3].split(",") if a and len(a)<70 and a not in(f[1],f[2])][:12]
            cities.append([int(f[0]),f[1],f[2],round(float(f[4]),5),round(float(f[5]),5),f[8],f[10],int(f[14] or 0),aliases])
    cities.sort(key=lambda a:-a[7])
    if len(cities)<100_000: raise RuntimeError("Unexpectedly incomplete GeoNames dataset; existing index unchanged.")
    target=ROOT/"public/data/cities.json.gz"
    temporary=target.with_suffix(".tmp")
    with gzip.open(temporary,"wt",encoding="utf-8",compresslevel=6) as out: json.dump({"countries":countries,"regions":regions,"cities":cities},out,ensure_ascii=False,separators=(",",":"))
    temporary.replace(target)
    (target.parent/"sources.json").write_text(json.dumps({"provider":"GeoNames","attribution":"GeoNames (Creative Commons Attribution)","downloaded_utc":datetime.now(timezone.utc).isoformat(),"places":len(cities),"countries_and_territories":len(countries),"files":["cities1000.zip","countryInfo.txt","admin1CodesASCII.txt"]},indent=2)+"\n")
    print(f"Saved {len(cities):,} places in {len(countries)} countries/territories.")
if __name__=="__main__":
    import sys
    if len(sys.argv)>1:
        compile_index(Path(sys.argv[1]))
    else:
        with tempfile.TemporaryDirectory() as folder:
            source=Path(folder)
            for name in ("cities1000.zip","countryInfo.txt","admin1CodesASCII.txt"): download(name,source/name)
            compile_index(source)
