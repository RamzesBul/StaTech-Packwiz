import hashlib, sys, subprocess, zipfile, tempfile
from pathlib import Path
src = Path(__file__).resolve().parent
javac, gson = sys.argv[1:]
assert hashlib.sha256(Path(gson).read_bytes()).hexdigest() == "dd0ce1b55a3ed2080cb70f9c655850cda86c206862310009dcb5e5c95265a5e0"
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run([javac,"--release","21","-proc:none","-cp",gson,"-d",tmp,str(src/"src/NeoLoad.java")],check=True)
    with zipfile.ZipFile(src/"statech-neoload.jar","w",zipfile.ZIP_DEFLATED) as jar, zipfile.ZipFile(gson) as lib:
        jar.writestr("META-INF/MANIFEST.MF","Manifest-Version: 1.0\r\nMain-Class: NeoLoad\r\n\r\n")
        jar.write(Path(tmp)/"NeoLoad.class","NeoLoad.class")
        for n in lib.namelist():
            if n.startswith("com/google/gson/") and n.endswith(".class"):
                jar.writestr(n,lib.read(n))
        jar.write(src/"LICENSE-Gson.txt","META-INF/LICENSE-Gson.txt")
        jar.writestr("META-INF/NOTICE","Includes Gson 2.13.2, Copyright Google Inc., Apache License 2.0\n")
