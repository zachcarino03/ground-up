# Ground Up

**A self-paced coding course I built to learn the fundamentals properly: 66 lessons from variables and loops to Git, SQL, AWS and system design. You write real code, it's checked instantly, and an AI tutor gives hints instead of answers.**

![Ground Up](docs/screenshots/groundup-home.jpg)

I build a lot with AI tools, and I wanted to be sure I could also write the code myself. So I built the course I wished existed: short lessons, 10 exercises each, instant feedback, and a tutor that's **not allowed to just hand over the answer**.

Runs only on your own computer at `http://localhost:3000`. There's no hosted version, because the tutor uses your own Claude Code login.

## Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (index.html)"]
      L[Lessons + editor] --> W[Web Worker<br/>runs your JS<br/>5 s timeout]
      L --> IF[Sandboxed iframe<br/>HTML/CSS/DOM preview]
      L --> SQL[sql.js<br/>SQLite in WebAssembly]
      L --> T[Tutor panel]
    end
    T -->|POST /api/claude| S[server.js<br/>Node, 127.0.0.1 only<br/>no npm packages]
    S -->|claude -p, streamed| CC[Claude Code CLI<br/>your login]
    L -->|POST /api/check| S
    S -->|read-only git commands| GP[~/ground-up-practice]
    S --> PJ[(progress.json)]
```

**How a lesson works**

1. You read a short explanation with a runnable example.
2. You solve exercises in the editor. Your code runs in a **Web Worker**, so an infinite loop can't freeze the page; after 5 seconds the worker is killed and you're told why. The tests check both the output **and** that you used the concept (for example, that you actually wrote a `for` loop).
3. Web lessons render in a **sandboxed iframe**, and SQL lessons run real queries against **SQLite compiled to WebAssembly**.
4. Command-line and Git lessons happen in a real folder on your machine. The server checks your work with **read-only** git commands.
5. Stuck? The tutor sees your lesson, your code and what you've already learned, and gives a hint.

## Hardest problems I solved

- **Proving hundreds of exercises are actually checkable.** A dev script (`dev/check-exercises.cjs`) drives the course in Playwright and verifies, for every exercise, that the reference solution **passes** and that the untouched starter code **fails**. That catches broken tests and exercises that pass by accident.
- **An AI tutor with no API key.** The server shells out to `claude -p` with streaming JSON output, so the tutor runs on the learner's own Claude Code subscription, and it explains *why* it couldn't reach Claude (not installed, not logged in, expired token) instead of failing silently.
- **Running untrusted code safely and kindly.** Workers with timeouts, sandboxed iframes, and error messages that point to the line and explain the mistake in plain words, because the audience is beginners.
- **Zero dependencies.** The whole server is Node's standard library, so `npm start` works right after cloning.

## Run it

You need [Node.js](https://nodejs.org) 18+ and [Claude Code](https://code.claude.com) installed and logged in.
The tutor uses your Claude Code login, so there's no API key to set up.

```bash
npm start
```

Then open http://localhost:3000.

### Start it automatically (Mac)

```bash
npm run autostart
```

Ground Up now starts by itself whenever you log in, so http://localhost:3000 just works.

- After a `git pull`, run `npm run restart`.
- To turn it off, run `npm run autostart:off`.
- Logs are in `~/Library/Logs/ground-up.log`.
- If the tutor says your login expired, make a long-lived token with `claude setup-token` and put it in a `.env` file in this folder as `CLAUDE_CODE_OAUTH_TOKEN=...`, then `npm run restart`. `.env` is git-ignored, so it never goes to GitHub.

## What's inside

66 lessons in 15 units, from your first line of code to working like a software engineer:

1. The basics · 2. Making decisions (incl. switch) · 3. Loops and lists (incl. do...while, break, continue) · 4. Functions · 5. Working with data
6. More JavaScript (errors, classes, recursion, async, modules)
7. Think like an engineer (debugging, breaking problems down, Big-O)
8. Data structures & algorithms (stacks, hash maps, binary search, sorting)
9. The command line · 10. Git · 11. GitHub (hands-on: real commands, checked by the server)
12. Building for the web (HTML, CSS, DOM, forms, fetch, with a live preview)
13. Backend & databases (request handlers, REST, real SQL in the browser)
14. Professional practice (testing, checking AI code, reading codebases, code review, PRs)
15. The tech world (AWS, Docker, Jira/Agile, security, system design, AI)

- **10 exercises per lesson**: every coding, web and SQL lesson has 2 warm-ups, 7 practice exercises, then the challenge. Every quiz has 10 questions.
- **Instant checks**: code runs in the browser and gets tested on the spot.
- **Hands-on Git**: command line, Git and GitHub lessons happen in `~/ground-up-practice`; the server checks your work with read-only commands.
- **AI tutor**: knows your lesson, your code and what you've learned so far. Gives hints, not answers.
- **Homework coach**: upload a photo of a school coding activity (any language) and get a step-by-step guide, with hints, hidden code, and feedback on your answer.
- **Progress** saves to `progress.json` on your computer, shared by every browser.

## Files

- `index.html`: the whole course (lessons, editor, tutor UI)
- `exercises.js`: the practice exercises and extra quiz questions
- `server.js`: tiny local server that serves the page and talks to Claude Code
- `dev/`: checks that every exercise passes with a correct answer (dev only, needs Playwright)
