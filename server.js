// Ground Up local server.
// Serves the course at http://localhost:3000 and powers the AI tutor through
// Claude Code (the `claude` command), using the account you're logged into.
// No API key and no npm packages needed. It only listens on 127.0.0.1, so only
// your own computer can open it.

import http from "node:http";
import { spawn, spawnSync, execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, renameSync, existsSync, statSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

// Optional private settings in .env (git-ignored), e.g. CLAUDE_CODE_OAUTH_TOKEN
// from `claude setup-token`, so the tutor keeps working when started automatically.
try {
  for (const line of readFileSync(path.join(here, ".env"), "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch { /* no .env file: fine */ }
const PORT = Number(process.env.PORT) || 3000;
const HOST = "127.0.0.1";
const CLAUDE = process.env.CLAUDE_BIN || "claude";
const PROGRESS_FILE = path.join(here, "progress.json");

/* ---------------------------------------------------------------
   Hands-on lesson checks (command line, Git, GitHub).
   They only LOOK at ~/ground-up-practice with fixed, read-only
   commands. Nothing the page sends is ever run as a command.
---------------------------------------------------------------- */
const PRACTICE = path.join(os.homedir(), "ground-up-practice");
const REPO = path.join(PRACTICE, "my-first-repo");
const isDir = p => { try { return statSync(p).isDirectory(); } catch { return false; } };
const isFile = p => { try { return statSync(p).isFile(); } catch { return false; } };
const read = p => { try { return readFileSync(p, "utf8"); } catch { return null; } };
function git(args, cwd = REPO, timeout = 15000) {
  if (!isDir(cwd)) return null;
  try { return execFileSync("git", args, { cwd, encoding: "utf8", timeout, stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return null; }
}
const isRepo = () => isDir(REPO) && git(["rev-parse", "--show-toplevel"]) !== null && isDir(path.join(REPO, ".git"));
const commitCount = (ref = "HEAD") => Number(git(["rev-list", "--count", ref]) || 0);
const clean = () => isRepo() && git(["status", "--porcelain"]) === "";
const onGitHub = () => /github\.com/i.test(git(["remote", "get-url", "origin"]) || "");
const remoteMain = () => (git(["ls-remote", "origin", "refs/heads/main"], REPO, 20000) || "").split(/\s+/)[0] || null;
const localMain = () => git(["rev-parse", "--verify", "main"]);
const tildePath = p => p.replace(os.homedir(), "~");

const CHECKS = {
  "terminal-basics": () => [
    [isDir(PRACTICE), "No " + tildePath(PRACTICE) + " folder yet."],
    [isDir(path.join(PRACTICE, "notes")), "No notes folder inside ground-up-practice yet."],
    [isFile(path.join(PRACTICE, "notes", "today.txt")), "No notes/today.txt file yet."],
  ],
  "terminal-files": () => [
    [/hello/i.test(read(path.join(PRACTICE, "hello.txt")) || ""), "hello.txt is missing or doesn't contain hello."],
    [isFile(path.join(PRACTICE, "notes", "copy.txt")), "No notes/copy.txt yet."],
    [!isFile(path.join(PRACTICE, "copy.txt")), "copy.txt is still in ground-up-practice. Move it with mv."],
    [!isFile(path.join(PRACTICE, "trash.txt")), "trash.txt still exists. Delete it with rm."],
  ],
  "git-first-repo": () => [
    [!!git(["config", "--global", "user.name"], PRACTICE), "Git doesn't know your name yet. Run the git config step."],
    [isRepo(), "my-first-repo isn't a Git repo yet. Run git init inside it."],
    [isRepo() && git(["ls-files", "README.md"]) === "README.md", "README.md isn't committed yet."],
    [commitCount() >= 1, "No commits yet."],
    [clean(), "There are changes that aren't committed. Check git status."],
  ],
  "git-history": () => [
    [commitCount() >= 3, "You have " + commitCount() + " commit(s). Make at least 3."],
    [Number(git(["rev-list", "--count", "HEAD", "--", "README.md"]) || 0) >= 2, "Change README.md in at least 2 commits."],
    [clean(), "There are changes that aren't committed. Check git status."],
  ],
  "git-branches": () => [
    [!!localMain(), "No branch called main. Run git branch -M main."],
    [!!git(["rev-parse", "--verify", "add-about"]), "No add-about branch yet."],
    [git(["cat-file", "-e", "main:about.md"]) !== null, "about.md isn't on main yet. Merge add-about into main."],
    [clean(), "There are changes that aren't committed. Check git status."],
  ],
  "git-conflicts": () => [
    [Number(git(["rev-list", "--merges", "--count", "HEAD"]) || 0) >= 1, "No merge commit yet. Merge the conflict branch."],
    [!isFile(path.join(REPO, ".git", "MERGE_HEAD")), "You're still in the middle of a merge. Fix the file, then git add and git commit."],
    [git(["grep", "-l", "<<<<<<<"]) === null, "A file still has <<<<<<< conflict markers in it."],
    [clean(), "There are changes that aren't committed. Check git status."],
  ],
  "github-push": () => {
    const local = localMain(), remote = onGitHub() ? remoteMain() : null;
    return [
      [onGitHub(), "No GitHub remote yet. Run git remote add origin <your repo URL>."],
      [!!remote, "main isn't on GitHub yet. Run git push -u origin main."],
      [!!remote && remote === local, "GitHub's main doesn't match yours. Push again."],
    ];
  },
  "github-pr": () => {
    const local = localMain(), remote = onGitHub() ? remoteMain() : null;
    return [
      [git(["cat-file", "-e", "main:contact.md"]) !== null, "contact.md isn't on your main yet. Merge the PR, then git pull."],
      [Number(git(["rev-list", "--merges", "--count", "--grep=Merge pull request", "main"]) || 0) >= 1, "No merged pull request found on main yet."],
      [!!remote && remote === local, "Your main doesn't match GitHub's. Run git switch main, then git pull."],
    ];
  },
  "github-gitignore": () => {
    const gi = read(path.join(REPO, ".gitignore")) || "";
    const local = localMain(), remote = onGitHub() ? remoteMain() : null;
    return [
      [/node_modules/.test(gi) && /\.env/.test(gi), ".gitignore needs node_modules/ and .env lines."],
      [git(["cat-file", "-e", "main:.gitignore"]) !== null, ".gitignore isn't committed on main."],
      [git(["ls-files", "secret.env"]) === "", "secret.env is tracked by Git. It should be ignored."],
      [!!remote && remote === local, "Push main to GitHub."],
    ];
  },
};

const claudeFound = spawnSync(CLAUDE, ["--version"], { encoding: "utf8", shell: process.platform === "win32" }).status === 0;

function readBody(req, limit = 512 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", c => {
      size += c.length;
      if (size > limit) { reject(new Error("too_large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJSON(res, status, data) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(data));
}

// Turn the page's chat-style messages into one prompt for `claude -p`.
function toPrompt(messages) {
  if (messages.length === 1) return String(messages[0].content);
  return messages.map(m => (m.role === "assistant" ? "Assistant: " : "User: ") + m.content).join("\n\n");
}

function askClaude(req, res, { messages, effort, images }) {
  images = Array.isArray(images) ? images.filter(i => i && /^image\/(jpeg|png|gif|webp)$/.test(i.media_type) && typeof i.data === "string").slice(0, 4) : [];
  const args = [
    "-p",
    "--output-format", "stream-json",
    "--include-partial-messages",
    "--verbose",
    "--tools", "",
    "--no-session-persistence",
    // Keep each call lean: no MCP servers, plugins, skills or settings from your Claude Code setup.
    "--strict-mcp-config",
    "--disable-slash-commands",
    "--setting-sources", "",
    "--system-prompt", "You are the AI tutor and lesson writer inside Ground Up, a coding course. Follow the instructions in each message exactly, including any required output format.",
  ];
  if (["low", "medium", "high"].includes(effort)) args.push("--effort", effort);
  // Photos (homework coach) go in as image blocks through stream-json input.
  if (images.length) args.push("--input-format", "stream-json");
  // Pick the tutor's model with TUTOR_MODEL (e.g. "sonnet" uses about half the usage of Opus).
  if (process.env.TUTOR_MODEL) args.push("--model", process.env.TUTOR_MODEL);

  // Run from a temp folder so Claude Code doesn't pick up project files.
  const child = spawn(CLAUDE, args, { cwd: os.tmpdir(), shell: process.platform === "win32" });
  if (images.length) {
    const content = images.map(i => ({ type: "image", source: { type: "base64", media_type: i.media_type, data: i.data } }));
    content.push({ type: "text", text: toPrompt(messages) });
    child.stdin.end(JSON.stringify({ type: "user", message: { role: "user", content } }) + "\n");
  } else child.stdin.end(toPrompt(messages));

  let started = false, streamed = false, buf = "", stderr = "";
  const start = () => {
    if (!started) { started = true; res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-cache" }); }
  };

  child.stdout.on("data", chunk => {
    buf += chunk.toString("utf8");
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line) continue;
      let ev;
      try { ev = JSON.parse(line); } catch { continue; }
      if (ev.type === "stream_event" && ev.event?.type === "content_block_delta" && ev.event.delta?.type === "text_delta") {
        start(); streamed = true; res.write(ev.event.delta.text);
      } else if (ev.type === "result") {
        if (ev.is_error && !started) {
          console.error(new Date().toISOString(), "tutor error from Claude Code:", ev.result);
          sendJSON(res, 502, { code: "claude_error", message: String(ev.result || "Claude Code returned an error.") });
          started = true;
        } else if (!streamed && ev.result) { start(); res.write(String(ev.result)); }
      }
    }
  });
  child.stderr.on("data", c => { stderr += c.toString("utf8"); });
  child.on("error", () => {
    if (!started) { started = true; sendJSON(res, 500, { code: "no_claude", message: "Couldn't run the claude command." }); }
  });
  child.on("close", code => {
    if (!started) {
      console.error(new Date().toISOString(), "tutor failed, claude exited with code", code, "\n" + stderr.trim());
      const notLoggedIn = /log ?in|auth|credential/i.test(stderr);
      sendJSON(res, 502, { code: notLoggedIn ? "not_logged_in" : "claude_error", message: notLoggedIn ? "Claude Code isn't logged in. Run `claude` in a terminal and log in, then try again." : (stderr.trim().split("\n").pop() || "Claude Code exited with code " + code) });
    } else res.end();
  });
  // Stop Claude if the page cancels the request.
  res.on("close", () => { if (child.exitCode === null) child.kill(); });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${HOST}`);
  try {
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      // The page is written as a fragment; wrap it in a full document here.
      res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}img{max-width:100%}</style></head><body>' + readFileSync(path.join(here, "index.html"), "utf8") + "</body></html>");
      return;
    }
    if (req.method === "GET" && url.pathname === "/exercises.js") {
      res.writeHead(200, { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" });
      res.end(readFileSync(path.join(here, "exercises.js"), "utf8"));
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/status") return sendJSON(res, 200, { ai: claudeFound });
    const check = url.pathname.match(/^\/api\/check\/([a-z-]+)$/);
    if (req.method === "POST" && check) {
      const run = CHECKS[check[1]];
      if (!run) return sendJSON(res, 404, { code: "unknown_check", message: "Unknown lesson." });
      return sendJSON(res, 200, { practice: tildePath(PRACTICE), results: run().map(([ok, msg]) => ({ ok: !!ok, msg: ok ? "" : msg })) });
    }
    // Small demo API for the fetch lesson.
    const DEMO_USERS = [{ id: 1, name: "Ana", role: "designer" }, { id: 2, name: "Ben", role: "engineer" }, { id: 3, name: "Cy", role: "engineer" }];
    if (req.method === "GET" && url.pathname === "/api/demo/users") return sendJSON(res, 200, DEMO_USERS);
    const demoUser = url.pathname.match(/^\/api\/demo\/users\/(\d+)$/);
    if (req.method === "GET" && demoUser) {
      const u = DEMO_USERS.find(x => x.id === Number(demoUser[1]));
      return u ? sendJSON(res, 200, u) : sendJSON(res, 404, { error: "not found" });
    }
    if (req.method === "GET" && url.pathname === "/api/demo/products") {
      return sendJSON(res, 200, [{ name: "Cap", price: 20 }, { name: "Socks", price: 8 }, { name: "Hoodie", price: 45 }]);
    }
    if (url.pathname === "/api/demo/broken") return sendJSON(res, 500, { error: "the server is down" });
    // Progress lives in progress.json next to this file, so every browser shares it.
    if (req.method === "GET" && url.pathname === "/api/progress") {
      if (!existsSync(PROGRESS_FILE)) return sendJSON(res, 200, {});
      try { return sendJSON(res, 200, JSON.parse(readFileSync(PROGRESS_FILE, "utf8"))); }
      catch { return sendJSON(res, 200, {}); }
    }
    if (req.method === "PUT" && url.pathname === "/api/progress") {
      let data;
      try { data = JSON.parse(await readBody(req, 5 * 1024 * 1024)); } catch { return sendJSON(res, 400, { code: "bad_request", message: "Bad progress data." }); }
      if (!data || typeof data !== "object" || Array.isArray(data)) return sendJSON(res, 400, { code: "bad_request", message: "Bad progress data." });
      const tmp = PROGRESS_FILE + ".tmp";
      writeFileSync(tmp, JSON.stringify(data, null, 1));
      renameSync(tmp, PROGRESS_FILE);
      return sendJSON(res, 200, { ok: true });
    }
    if (req.method === "POST" && url.pathname === "/api/claude") {
      if (!claudeFound) return sendJSON(res, 503, { code: "no_claude", message: "Claude Code isn't installed. Install it, log in, then restart the server." });
      let body;
      try { body = JSON.parse(await readBody(req, 25 * 1024 * 1024)); } catch { return sendJSON(res, 400, { code: "bad_request", message: "Bad request, or the photos are too big." }); }
      if (!Array.isArray(body.messages) || !body.messages.length) return sendJSON(res, 400, { code: "bad_request", message: "No messages." });
      return askClaude(req, res, body);
    }
    res.writeHead(404); res.end("Not found");
  } catch (e) {
    if (!res.headersSent) sendJSON(res, 500, { code: "server_error", message: String(e.message || e) });
  }
});

server.on("error", err => {
  if (err.code === "EADDRINUSE") {
    console.log(`\n  Port ${PORT} is already in use. The course is probably still running in another terminal.`);
    console.log("  Stop it there with Control + C, or run:  kill $(lsof -ti :" + PORT + ")");
    console.log("  Then start it again.\n");
    process.exit(0); // exit cleanly so autostart doesn't keep retrying
  }
  throw err;
});

server.listen(PORT, HOST, () => {
  console.log(`\n  Ground Up is running → http://localhost:${PORT}\n`);
  console.log(claudeFound
    ? `  AI tutor: on (using your Claude Code login, model: ${process.env.TUTOR_MODEL || "your Claude Code default"})\n`
    : "  AI tutor: off. Install Claude Code and log in, then restart.\n    https://code.claude.com\n");
});
