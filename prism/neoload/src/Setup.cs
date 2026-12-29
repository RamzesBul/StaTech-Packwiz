using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
using System.Web.Script.Serialization;

public static class Setup {
    const string Title = "StaTech NeoLoad";
    const string Url = "https://raw.githubusercontent.com/RamzesBul/StaTech-Packwiz/main/pack.toml";
    const string Pre = "cmd.exe /d /c ..\\statech-neoload.cmd \"$INST_JAVA\"";
    static readonly string[] Assets = { "statech-neoload.jar", "statech-neoload.cmd" };
    public class Profile { public Part[] components {get;set;} }
    public class Part { public string uid {get;set;} public string version {get;set;} }
    static string Value(string s, string key) {
        var values=Regex.Matches(s,"(?mi)^"+key+@"[ \t]*=([^\r\n]*)");
        if(values.Count>1) throw new InvalidDataException("Параметр повторяется: "+key);
        return values.Count==0 ? "" : values[0].Groups[1].Value.Trim().Replace("\\\"","\"").Replace("\\\\","\\");
    }
    static string Read(string dir) {
        var path=Path.Combine(dir,"instance.cfg");
        string s=File.ReadAllText(path,new UTF8Encoding(false,true));
        var profile=new JavaScriptSerializer().Deserialize<Profile>(File.ReadAllText(Path.Combine(dir,"mmc-pack.json")));
        if (!Regex.IsMatch(s,@"(?im)^\[General\]\r?$") || Value(s,"OverrideCommands")!="true" ||
            Value(s,"PreLaunchCommand")!="\"$INST_JAVA\" -jar \"$INST_MC_DIR/packwiz-installer-bootstrap.jar\" "+Url ||
            profile.components.Single(x=>x.uid=="net.minecraft").version!="1.21.1" ||
            !Regex.IsMatch(profile.components.Single(x=>x.uid=="net.neoforged").version,@"^21\.1\.\d+$") ||
            !new[]{"minecraft",".minecraft"}.Any(m=>File.Exists(Path.Combine(dir,m,"packwiz-installer-bootstrap.jar"))))
            throw new InvalidDataException("Выберите корневую папку экземпляра StaTech Packwiz с исходной командой Packwiz.");
        return s;
    }
    public static bool Matches(string dir) {
        try { Read(dir); return true; } catch {return false;}
    }
    static byte[] Resource(string n) {
        using(var input=typeof(Setup).Assembly.GetManifestResourceStream(n))
        using(var buf=new MemoryStream()) { input.CopyTo(buf); return buf.ToArray(); }
    }
    public static string Install(string dir) {
        string path=Path.Combine(dir,"instance.cfg");
        byte[] before=File.ReadAllBytes(path);
        string s=Read(dir), old=Value(s,"PreLoadCommand");
        if(old!="" && old!=Pre && old!="\"$INST_JAVA\" -jar \"$INST_DIR/statech-neoload.jar\" "+Url)
            throw new InvalidDataException("Уже задана другая Pre-Load Command. Настройки сохранены без изменений.");
        string line="PreLoadCommand="+Pre.Replace("\\","\\\\").Replace("\"","\\\"");
        var re=new Regex(@"(?im)^PreLoadCommand[ \t]*=[^\r\n]*");
        string updated=re.IsMatch(s)?re.Replace(s,m=>line):
            Regex.Replace(s,@"(?im)^OverrideCommands[ \t]*=",m=>line+(s.Contains("\r\n")?"\r\n":"\n")+m.Value);
        foreach(var n in Assets) {
            var f=Path.Combine(dir,n);
            if(File.Exists(f) && !File.ReadAllBytes(f).SequenceEqual(Resource(n)))
                throw new InvalidDataException("Обнаружена другая версия "+n+". Файл не перезаписан.");
        }
        if(old==Pre && Assets.All(n=>File.Exists(Path.Combine(dir,n)))) return "NeoLoad уже подключён.";
        string tmp=path+"."+Guid.NewGuid().ToString("N")+".tmp";
        string bak=path+".before-neoload-"+DateTime.Now.ToString("yyyyMMdd-HHmmssfff")+".bak";
        try {
            File.WriteAllText(tmp,updated,new UTF8Encoding(before.Take(3).SequenceEqual(new byte[]{239,187,191})));
            foreach(var n in Assets) {
                string f=Path.Combine(dir,n);
                if(!File.Exists(f)) {
                    byte[] data=Resource(n);
                    using(var file=new FileStream(f,FileMode.CreateNew,FileAccess.Write)) file.Write(data,0,data.Length);
                }
            }
            if(!before.SequenceEqual(File.ReadAllBytes(path))) throw new IOException("Настройки изменились. Закройте Prism и повторите.");
            File.Replace(tmp,path,bak);
            return "Готово. Запустите сборку через Prism 12 или новее.\n\nКопия настроек:\n"+bak;
        } finally { if(File.Exists(tmp)) File.Delete(tmp); }
    }
    [STAThread] static void Main() {
        Application.EnableVisualStyles();
        try {
            if(Process.GetProcessesByName("prismlauncher").Length>0)
                throw new InvalidOperationException("Полностью закройте Prism Launcher, включая значок в трее, и запустите установщик снова.");
            string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),"PrismLauncher","instances");
            string[] matches=Directory.Exists(root)?Directory.GetDirectories(root).Where(Matches).ToArray():new string[0];
            string dir=matches.Length==1?matches[0]:null;
            while(true) {
                if(dir==null) {
                    using(var dialog=new FolderBrowserDialog()){
                        dialog.Description="Выберите папку экземпляра StaTech с instance.cfg и mmc-pack.json";
                        dialog.ShowNewFolderButton=false;
                        if(Directory.Exists(root))dialog.SelectedPath=root;
                        if(dialog.ShowDialog()!=DialogResult.OK)return;
                        dir=dialog.SelectedPath;
                    }
                }
                Read(dir);
                var answer=MessageBox.Show("Подключить автообновление NeoForge в Prism 12?\n\n"+dir+"\n\n«Нет» — выбрать другую папку.",Title,MessageBoxButtons.YesNoCancel,MessageBoxIcon.Question);
                if(answer==DialogResult.Cancel)return;
                if(answer==DialogResult.Yes)break;
                dir=null;
            }
            if(Process.GetProcessesByName("prismlauncher").Length>0)throw new IOException("Сначала закройте Prism.");
            MessageBox.Show(Install(dir),Title);
        } catch(Exception e) { MessageBox.Show(e.Message,Title,MessageBoxButtons.OK,MessageBoxIcon.Warning); }
    }
}
