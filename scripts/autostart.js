// Start Ground Up automatically when you log in to your Mac (macOS LaunchAgent).
//
//   npm run autostart       turn it on (and start it now)
//   npm run autostart:off   turn it off
//   npm run restart         restart it, e.g. after `git pull`
//
// The server runs in the background with the tutor on Sonnet.
// Logs go to ~/Library/Logs/ground-up.log

import { writeFileSync, existsSync, unlinkSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LABEL = "com.groundup.server";
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const home = os.homedir();
const plistPath = path.join(home, "Library", "LaunchAgents", LABEL + ".plist");
const logPath = path.join(home, "Library", "Logs", "ground-up.log");
const action = process.argv[2] || "install";
const dry = process.env.DRY_RUN === "1";

if (process.platform !== "darwin" && !dry) {
  console.log("Autostart only works on macOS. Start the course with: npm run start:sonnet");
  process.exit(1);
}

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${esc(process.execPath)}</string>
    <string>${esc(path.join(root, "server.js"))}</string>
  </array>
  <key>WorkingDirectory</key><string>${esc(root)}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>${esc(process.env.PATH || "/usr/local/bin:/usr/bin:/bin")}</string>
    <key>HOME</key><string>${esc(home)}</string>
    <key>TUTOR_MODEL</key><string>sonnet</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key>
  <dict>
    <key>SuccessfulExit</key><false/>
  </dict>
  <key>StandardOutPath</key><string>${esc(logPath)}</string>
  <key>StandardErrorPath</key><string>${esc(logPath)}</string>
</dict>
</plist>
`;

const uid = os.userInfo().uid;
const launchctl = (...args) => {
  if (dry) { console.log("[dry run] launchctl " + args.join(" ")); return; }
  try { execFileSync("launchctl", args, { stdio: "ignore" }); } catch { /* not loaded yet: fine */ }
};
const stop = () => launchctl("bootout", `gui/${uid}`, plistPath);

if (action === "install") {
  if (dry) { console.log(plist); process.exit(0); }
  mkdirSync(path.dirname(plistPath), { recursive: true });
  mkdirSync(path.dirname(logPath), { recursive: true });
  stop();
  writeFileSync(plistPath, plist);
  launchctl("bootstrap", `gui/${uid}`, plistPath);
  console.log("\n  Ground Up will now start by itself whenever you log in.");
  console.log("  It's starting now: open http://localhost:3000 in a few seconds.");
  console.log("  After a git pull, run: npm run restart");
  console.log("  To turn this off: npm run autostart:off\n");
} else if (action === "uninstall") {
  stop();
  if (existsSync(plistPath)) unlinkSync(plistPath);
  console.log("\n  Autostart is off. Start the course yourself with: npm run start:sonnet\n");
} else if (action === "restart") {
  if (!existsSync(plistPath)) { console.log("Autostart isn't on. Turn it on with: npm run autostart"); process.exit(1); }
  launchctl("kickstart", "-k", `gui/${uid}/${LABEL}`);
  console.log("\n  Restarted. Refresh the page in a few seconds.\n");
} else {
  console.log("Use: install, uninstall or restart");
  process.exit(1);
}
