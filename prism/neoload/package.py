"""Run from Windows after build.py. Pass pack.toml, existing starter ZIP and output directory."""
import json,re,subprocess,sys,os,tomllib,zipfile
from pathlib import Path
src=Path(__file__).resolve().parent
pack,base,out=map(lambda x:Path(x).resolve(),sys.argv[1:])
v=tomllib.loads(pack.read_text(encoding="utf-8"))["versions"]
if v["minecraft"]!="1.21.1" or not re.fullmatch(r"21\.1\.\d+",v["neoforge"]):raise ValueError(v)
out.mkdir(exist_ok=True)
with zipfile.ZipFile(base) as old:
    data={n:old.read(n) for n in ["instance.cfg","mmc-pack.json","statech-industry-2-packwiz.png","minecraft/packwiz-installer-bootstrap.jar"]}
profile=json.loads(data["mmc-pack.json"])
neo,=[c for c in profile["components"] if c['uid']=='net.neoforged']
neo['version']=v['neoforge']
neo.pop("cachedVersion",None)
data["mmc-pack.json"]=(json.dumps(profile,indent=4)+"\n").encode()
data["statech-neoload.jar"]=(src/"statech-neoload.jar").read_bytes()
cfg=data['instance.cfg'].decode().splitlines()
url='https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/pack.toml'
if not any(l.startswith('PreLaunchCommand=') and l.endswith(' '+url) for l in cfg):raise ValueError("Unexpected Packwiz address")
cfg=[l for l in cfg if not l.startswith("PreLoadCommand=")]
for ext,suffix,cmd in [('cmd','',r'cmd.exe /d /c ..\statech-neoload.cmd "$INST_JAVA"'),('sh',' - Linux-macOS','sh ../statech-neoload.sh "$INST_JAVA"')]:
    wrapper="statech-neoload."+ext
    shim=(src/wrapper).read_bytes()
    if url.encode() not in shim:raise ValueError("Unexpected NeoLoad address")
    data['instance.cfg']=('\n'.join(cfg+['PreLoadCommand='+cmd.replace('\\','\\\\').replace('"','\\"')])+'\n').encode()
    file=out/('StaTech Industry 2 - Packwiz'+suffix+'.zip')
    tmp=file.with_suffix('.tmp')
    with zipfile.ZipFile(tmp,'x',zipfile.ZIP_DEFLATED) as z:
        for name,value in {**data,wrapper:shim}.items():
            info=zipfile.ZipInfo(name,(2026,1,1,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info,value)
    with zipfile.ZipFile(tmp) as z:
        if z.testzip() or any(b'127.0.0.1' in z.read(n) for n in [wrapper,'instance.cfg']):raise ValueError('Bad starter')
    tmp.replace(file)
csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
subprocess.run([str(csc),'/nologo','/target:winexe','/platform:anycpu','/reference:System.Web.Extensions.dll',
    '/resource:statech-neoload.jar','/resource:statech-neoload.cmd','/out:'+str(out/'StaTech-NeoLoad-Setup.exe'),r'src\Setup.cs'],cwd=src,check=True)
