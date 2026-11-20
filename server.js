// Ground Up local server.
// Serves the course at http://localhost:3000 and powers the AI tutor through
// Claude Code (the `claude` command), using the account you're logged into.
// No API key and no npm packages needed. It only listens on 127.0.0.1, so only
// your own computer can open it.

import http from "node:http";
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, renameSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = "127.0.0.1";
const CLAUDE = process.env.CLAUDE_BIN || "claude";
const PROGRESS_FILE = path.join(here, "progress.json");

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

function askClaude(req, res, { messages, effort }) {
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
  // Pick the tutor's model with TUTOR_MODEL (e.g. "sonnet" uses about half the usage of Opus).
  if (process.env.TUTOR_MODEL) args.push("--model", process.env.TUTOR_MODEL);

  // Run from a temp folder so Claude Code doesn't pick up project files.
  const child = spawn(CLAUDE, args, { cwd: os.tmpdir(), shell: process.platform === "win32" });
  child.stdin.end(toPrompt(messages));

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
    if (req.method === "GET" && url.pathname === "/api/status") return sendJSON(res, 200, { ai: claudeFound });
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
      try { body = JSON.parse(await readBody(req)); } catch { return sendJSON(res, 400, { code: "bad_request", message: "Bad request." }); }
      if (!Array.isArray(body.messages) || !body.messages.length) return sendJSON(res, 400, { code: "bad_request", message: "No messages." });
      return askClaude(req, res, body);
    }
    res.writeHead(404); res.end("Not found");
  } catch (e) {
    if (!res.headersSent) sendJSON(res, 500, { code: "server_error", message: String(e.message || e) });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n  Ground Up is running → http://localhost:${PORT}\n`);
  console.log(claudeFound
    ? `  AI tutor: on (using your Claude Code login, model: ${process.env.TUTOR_MODEL || "your Claude Code default"})\n`
    : "  AI tutor: off. Install Claude Code and log in, then restart.\n    https://code.claude.com\n");
});
