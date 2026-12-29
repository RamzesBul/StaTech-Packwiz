import http.server,threading,sys,zipfile,subprocess,shutil,tempfile,os,json,hashlib
from pathlib import Path
src=Path(__file__).resolve().parent
base,dist,instance,qa,java,pack=map(lambda s:Path(s).resolve(),sys.argv[1:])
manifest=pack.read_bytes()
url=b'https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/pack.toml'
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(manifest)
server=http.server.HTTPServer(('127.0.0.1',0),H)
threading.Thread(target=server.serve_forever,daemon=True).start()
csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
with tempfile.TemporaryDirectory() as d:
    p=Path(d)
    shutil.copy(dist/'StaTech-NeoLoad-Setup.exe',p)
    subprocess.run([str(csc),'/nologo','/reference:StaTech-NeoLoad-Setup.exe','/out:check.exe',str(src/'src/TestSetup.cs')],cwd=p,check=True)
    for name in ['new','existing','old']:
        folder=p/(name+' Проверка (1)')
        with zipfile.ZipFile(dist/'StaTech Industry 2 - Packwiz.zip' if name=='new' else base) as z:
            z.extractall(folder)
        cfg=folder/'instance.cfg'
        prof=folder/'mmc-pack.json'
        if name=='existing':
            for n in ('instance.cfg','mmc-pack.json'):shutil.copy(instance/n,folder)
        old=cfg.read_bytes()
        if name!='new':
            subprocess.run([str(p/'check.exe'),str(folder),str(qa)],check=True)
            assert [v for v in old.splitlines() if not v.startswith(b'PreLoadCommand=')]==[v for v in cfg.read_bytes().splitlines() if not v.startswith(b'PreLoadCommand=')]
        for file in ('statech-neoload.jar','statech-neoload.cmd'):
            assert (folder/file).read_bytes()==(src/file).read_bytes()
        wrapper=folder/'statech-neoload.cmd'
        wrapper.write_bytes(wrapper.read_bytes().replace(url,('http://127.0.0.1:%s/pack.toml'%server.server_port).encode()))
        line=next(l for l in cfg.read_text(encoding="utf-8-sig").splitlines() if l.startswith('PreLoadCommand=')).split('=',1)[1].replace('\\\\','\\').replace('\\"','"')
        def run(j):
            subprocess.run(line.replace('$INST_JAVA',str(j)),cwd=folder/'minecraft',check=True,timeout=25)
        before=prof.read_bytes()
        if name=='new':
            run(folder)
            assert prof.read_bytes()==before
        run(java)
        assert next(c for c in json.loads(prof.read_bytes())['components'] if c['uid']=='net.neoforged')['version']=='21.1.269'
        assert (folder/'neoload.log').exists()
        print('OK',name)
    with zipfile.ZipFile(dist/'StaTech Industry 2 - Packwiz - Linux-macOS.zip') as z:
        assert b'\r' not in z.read('statech-neoload.sh') and b'sh ../statech-neoload.sh' in z.read('instance.cfg')
        print('OK Unix ZIP structure')
        unix=p/'unix wrapper'
        z.extractall(unix)
        wrapper=unix/'statech-neoload.sh'
        wrapper.write_bytes(wrapper.read_bytes().replace(url,('http://127.0.0.1:%s/pack.toml'%server.server_port).encode()))
        shell=Path(os.environ.get('PROGRAMFILES','C:/Program Files'))/'Git/bin/bash.exe'
        if shell.is_file():
            for arg in ['/',java.with_name("java.exe").as_posix()]:
                subprocess.run([str(shell),'../statech-neoload.sh',arg],cwd=unix/'minecraft',check=True,timeout=25)
            assert (unix/'neoload.log').exists()
            print('OK shell wrapper in Git Bash')
