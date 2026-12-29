import com.google.gson.*;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.*;
import java.util.*;
import java.util.regex.*;

public final class NeoLoad {
    private static final Gson JSON = new GsonBuilder().setStrictness(Strictness.STRICT)
        .disableHtmlEscaping().setPrettyPrinting().create();
    private static final Pattern LOADER = Pattern.compile("21\\.1\\.[1-9][0-9]{0,4}");
    private static final Pattern ENTRY = Pattern.compile("([A-Za-z0-9_-]+)\\s*=\\s*\"([^\"\\\\]*)\"\\s*(?:#.*)?");
    private static final Path FILE = instanceFile();

    static Path instanceFile() {
        try {
            return Path.of(NeoLoad.class.getProtectionDomain().getCodeSource().getLocation().toURI())
                .resolveSibling("mmc-pack.json");
        } catch (Exception e) { throw new IllegalStateException(e); }
    }

    static void require(boolean ok, String msg) {
        if (!ok) throw new IllegalArgumentException(msg);
    }

    // Only the simple string-valued packwiz manifest used by StaTech is supported.
    static String target(String manifest) {
        var values = new HashMap<String,String>();
        var sections = new HashSet<String>();
        String section = "";
        for (String line : manifest.lines().toList()) {
            line = line.strip();
            if (line.isEmpty() || line.startsWith("#")) continue;
            if (line.equals("[index]") || line.equals("[versions]")) {
                require(sections.add(line), "Duplicate section");
                section = line;
                continue;
            }
            var m = ENTRY.matcher(line);
            require(m.matches(), "Unsupported pack.toml syntax");
            require(values.put(section + m.group(1), m.group(2)) == null, "Duplicate key");
        }
        require("StaTech Industry".equals(values.get("name")) &&
                "packwiz:1.1.0".equals(values.get("pack-format")) &&
                "index.toml".equals(values.get("[index]file")) &&
                "sha256".equals(values.get("[index]hash-format")) &&
                values.getOrDefault("[index]hash","").matches("[a-f0-9]{64}") &&
                "1.21.1".equals(values.get("[versions]minecraft")), "Unexpected pack or Minecraft");
        String v = values.getOrDefault("[versions]neoforge","");
        require(LOADER.matcher(v).matches(), "Invalid NeoForge version");
        return v;
    }

    static String fetch(URI uri) throws Exception {
        require("https".equals(uri.getScheme()) || ("http".equals(uri.getScheme()) &&
            "127.0.0.1".equals(uri.getHost())), "Only HTTPS or IPv4 loopback allowed");
        var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
        var request = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(20))
            .header("Cache-Control","no-cache").GET().build();
        var response = client.send(request, HttpResponse.BodyHandlers.ofByteArray());
        require(response.statusCode() == 200 && response.body().length <= 65536, "Manifest HTTP " + response.statusCode());
        return new String(response.body(), StandardCharsets.UTF_8);
    }

    static JsonObject component(JsonObject root, String id) {
        JsonObject match = null;
        for (var el : root.getAsJsonArray("components")) {
            var c = el.getAsJsonObject();
            if (id.equals(c.get("uid").getAsString())) {
                require(match == null, "Duplicate component " + id);
                match = c;
            }
        }
        require(match != null, "Missing component " + id);
        return match;
    }

    static void update(String next) throws Exception {
        require(Files.isRegularFile(FILE, LinkOption.NOFOLLOW_LINKS), "Missing mmc-pack.json");
        byte[] before = Files.readAllBytes(FILE);
        var root = JSON.fromJson(new String(before, StandardCharsets.UTF_8), JsonObject.class);
        require(root.get("formatVersion").getAsInt() == 1 &&
            "1.21.1".equals(component(root,"net.minecraft").get("version").getAsString()), "Unexpected instance");
        var neo = component(root,"net.neoforged");
        String old = neo.get("version").getAsString();
        require(LOADER.matcher(old).matches(), "Unexpected current loader");
        if (old.equals(next)) {
            log("Already on " + next);
            return;
        }
        neo.addProperty("version",next);
        neo.remove("cachedVersion"); // Prism repopulates this after resolving the new component.
        Path backup = FILE.resolveSibling("mmc-pack.json." + old + "." + Instant.now().toEpochMilli() + ".bak");
        Path temp = Files.createTempFile(FILE.getParent(),"neoload-", ".tmp");
        try {
            Files.writeString(temp,JSON.toJson(root) + "\n");
            require(root.equals(JSON.fromJson(Files.readString(temp),JsonObject.class)), "JSON verification failed");
            Files.write(backup,before,StandardOpenOption.CREATE_NEW);
            require(Arrays.equals(before,Files.readAllBytes(FILE)), "Instance changed during update");
            Files.move(temp,FILE,StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);
            log("NeoForge " + old + " -> " + next + " backup=" + backup.getFileName());
        } finally { Files.deleteIfExists(temp); }
    }

    static void log(String s) {
        String line = Instant.now() + " [StaTech NeoLoad] " + s;
        System.out.println(line);
        try { Files.writeString(FILE.resolveSibling("neoload.log"),line + "\n",
              StandardOpenOption.CREATE,StandardOpenOption.APPEND); }
        catch (Exception e) { System.err.println(e); }
    }

    public static void main(String[] args) {
        try {
            require(args.length == 1, "Expected pack.toml URL");
            update(target(fetch(URI.create(args[0]))));
        } catch (Exception e) {
            log("ERROR " + e);
            System.exit(1);
        }
    }
}

