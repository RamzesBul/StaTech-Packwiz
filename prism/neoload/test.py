import re, http.server, threading, shutil, tempfile, subprocess, sys, json
from pathlib import Path
src=Path(__file__).resolve().parent
java,instance,pack=sys.argv[1:]
manifest=re.sub(rb'neoforge = \x2221\.1\.\d+\x22', b'neoforge = \x2221.1.268\x22',Path(pack).read_bytes())
assert b'21.1.268' in manifest
class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(body)
    def log_message(self,*a):pass
server=http.server.HTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory() as d:
    base=Path(d)
    f=base/'mmc-pack.json'
    shutil.copy(Path(instance)/f.name,f)
    jar=base/'statech-neoload.jar'
    shutil.copy(src/jar.name,jar)
    profile=json.loads(f.read_bytes())
    neo=next(i for i in profile["components"] if i["uid"]=="net.neoforged")
    neo["version"]=neo["cachedVersion"]="21.1.268"
    f.write_text(json.dumps(profile),encoding="utf-8")
    original=f.read_bytes()
    def check(data,ok,version):
        global body
        body=data
        prior=f.read_bytes()
        r=subprocess.run([java,'-jar',str(jar),'http://127.0.0.1:%s/pack.toml'%server.server_port],capture_output=True)
        assert (r.returncode==0)==ok,(r.stdout,r.stderr)
        if not ok:assert prior==f.read_bytes()
        c=json.loads(f.read_bytes())['components']
        assert next(i for i in c if i['uid']=='net.neoforged')['version']==version
        assert [i for i in c if i['uid']!='net.neoforged']==[i for i in json.loads(original)['components'] if i['uid']!='net.neoforged']
    up=manifest.replace(b'21.1.268',b'21.1.269')
    check(up,True,'21.1.269')
    assert next(base.glob('*.bak')).read_bytes()==original
    after=f.read_bytes()
    check(up,True,'21.1.269')
    assert f.read_bytes()==after and len(list(base.glob('*.bak')))==1
    for bad in [b'',up.replace(b'1.21.1',b'1.21.2'),up.replace(b'21.1.269',b'22.0.1'),up+b'\nneoforge="21.1.267"',b'<html>']:
        check(bad,False,'21.1.269')
    check(manifest,True,'21.1.268')
    print("OK upgrade, backup, repeat, 5 invalid manifests, rollback, other components")
