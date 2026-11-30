# Ground Up

A self-paced coding course: from variables and loops to AWS, Jira and system design.
You write real JavaScript, it gets checked instantly, and an AI tutor helps when you're stuck.

Runs only on your own computer at `http://localhost:3000`.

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
