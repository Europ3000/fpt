// Builds the Android app: web files -> native/www -> android project -> gradle.
//   npm run apk   debug APK, to try on a phone (android/app/build/outputs/apk/debug/app-debug.apk)
//   npm run aab   signed release bundle for Google Play (android/app/build/outputs/bundle/release/app-release.aab);
//                 needs android/keystore.properties (see keystore.properties.example; never commit it)
// Needs a JDK 21 (JAVA_HOME) and the Android SDK (ANDROID_HOME, or sdk.dir in android/local.properties); Android Studio
// brings both. On Windows a JDK and SDK in %LOCALAPPDATA%\Android (jdk-21…, Sdk) are found by themselves.
// usage: from native/, after `py src/build.py` in the repo root
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const native = resolve(dirname(fileURLToPath(import.meta.url)), ".."), android = join(native, "android"), win = process.platform === "win32";
const release = process.argv[2] === "aab";
const run = (cmd, args, cwd) => { const r = spawnSync(cmd, args, { cwd, stdio: "inherit", shell: win }); if (r.status !== 0) process.exit(r.status || 1); };

const local = process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, "Android");
if (local && existsSync(local)) {
  const jdk = readdirSync(local).find(n => n.startsWith("jdk-21"));
  if (!process.env.JAVA_HOME && jdk) process.env.JAVA_HOME = join(local, jdk);
  if (!process.env.ANDROID_HOME && existsSync(join(local, "Sdk"))) process.env.ANDROID_HOME = join(local, "Sdk");
}
const props = join(android, "local.properties");
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || (existsSync(props) && /^sdk\.dir=(.+)$/m.exec(readFileSync(props, "utf8")) || [])[1];
if (!sdk) { console.error("Geen Android SDK gevonden. Installeer Android Studio (of zet ANDROID_HOME), en probeer opnieuw."); process.exit(1); }
if (!process.env.JAVA_HOME && spawnSync("java", ["-version"], { shell: win }).status !== 0) { console.error("Geen Java gevonden. Zet JAVA_HOME naar een JDK 21 (bv. die van Android Studio: <Android Studio>/jbr)."); process.exit(1); }
if (release && !existsSync(join(android, "keystore.properties"))) {
  console.error("android/keystore.properties ontbreekt. Kopieer android/keystore.properties.example en vul de sleutel en de wachtwoorden in.");
  process.exit(1);
}

run("node", [join(native, "scripts", "copy-web.mjs")], native);
run("npx", ["cap", "sync", "android"], native);
run(win ? join(android, "gradlew.bat") : "./gradlew", [release ? "bundleRelease" : "assembleDebug"], android);
const built = release ? join(android, "app", "build", "outputs", "bundle", "release", "app-release.aab")
                      : join(android, "app", "build", "outputs", "apk", "debug", "app-debug.apk");
console.log((release ? "AAB: " : "APK: ") + built);

// A copy goes to the owner's app folder (FPT_OUT, default below, when it exists), named after the version.
const out = process.env.FPT_OUT || "C:/Documents/Applicaties/Fitness Progress Tracker";
if (existsSync(out)) {
  const gradle = readFileSync(join(android, "app", "build.gradle"), "utf8");
  const name = (/^\s*versionName\s+"([^"]+)"/m.exec(gradle) || [])[1] || "0", code = (/^\s*versionCode\s+(\d+)/m.exec(gradle) || [])[1] || "0";
  const dest = join(out, release ? `fpt-${name}-${code}.aab` : `fpt-${name}-${code}-debug.apk`);
  copyFileSync(built, dest);
  console.log("Kopie: " + dest);
}
