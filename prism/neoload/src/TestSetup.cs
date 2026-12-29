using System;
using System.IO;
using System.Linq;
using System.Text;
class Test {
    static void Check(bool ok,string msg){if(!ok)throw new Exception(msg);}
    static void Main(string[] args){
        var dir=args[0];
        var cfg=Path.Combine(dir,"instance.cfg");
        var profile=Path.Combine(dir,"mmc-pack.json");
        var original=File.ReadAllBytes(cfg);
        var originalProfile=File.ReadAllBytes(profile);
        string s=File.ReadAllText(cfg);
        Check(Setup.Matches(dir),"not recognized");
        Check(!Setup.Matches(args[1]),"QA matched");
        foreach(var changed in new[]{s.Replace("RamzesBul","Unrelated"),s+"Choice=ok\nPreLoadCommand=custom-command\n",s.Replace("OverrideCommands=true","OverrideCommands=false")}){
            File.WriteAllText(cfg,changed);
            bool failed=false;
            try{Setup.Install(dir);}catch(InvalidDataException){failed=true;}
            Check(failed && File.ReadAllText(cfg)==changed && !File.Exists(Path.Combine(dir,"statech-neoload.jar")),"refusal");
        }
        File.WriteAllBytes(cfg,original);
        Setup.Install(dir);
        var updated=File.ReadAllBytes(cfg);
        Check(Directory.GetFiles(dir,"*.bak").Length==1 && File.ReadAllBytes(Directory.GetFiles(dir,"*.bak")[0]).SequenceEqual(original),"backup");
        Check(File.ReadAllBytes(profile).SequenceEqual(originalProfile),"profile changed");
        Setup.Install(dir);
        Check(File.ReadAllBytes(cfg).SequenceEqual(updated) && Directory.GetFiles(dir,"*.bak").Length==1,"repeat");
        Console.WriteLine("OK recognition, refusals, backup, repeat, untouched profile");
    }
}
