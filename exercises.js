/* Ground Up practice exercises.
   Each lesson gets 2 warm-ups (in index.html), these practice exercises, then its challenge.
   Every exercise only uses ideas from its lesson and the ones before it.

   Helpers build the checks:
     P.out(task, lines, opts)          output must be exactly these lines
     P.vary(task, name, cases, opts)   reruns the code with a different value for `name`
                                       cases: [[value, [expected lines]], ...]
     P.fn(task, name, cases, opts)     calls a function: cases: [[[args...], expected], ...]
     P.raw(task, tests, opts)          hand-written checks
   opts: starter, uses: [[regexSource, "what"]], checks: [extra tests], exports, async */
(function () {
  const J = v => JSON.stringify(v);
  const short = lines => {
    const a = lines.map(String);
    if (!a.length) return "nothing";
    return a.length <= 4 ? a.join(", ") : a.slice(0, 3).join(", ") + ", …";
  };
  const uses = o => (o.uses || []).map(([src, what]) => ({ desc: "Uses " + what, fn: "return /" + src + "/.test(code) || " + J("Use " + what) + ";" }));
  const P = {
    out(task, lines, o = {}) {
      const want = lines.map(String).join("\n");
      return { task, starter: o.starter || "", exports: o.exports, tests: [...uses(o),
        { desc: o.desc || "Prints " + short(lines), fn: `const want = ${J(want)}; return logs.join("\\n") === want || "You printed: " + (logs.join(", ") || "nothing");` },
        ...(o.checks || [])] };
    },
    vary(task, name, cases, o = {}) {
      return { task, starter: o.starter || "", exports: o.exports, tests: [...uses(o),
        ...cases.map(([val, lines]) => ({
          desc: name + " = " + J(val) + " prints " + short(lines),
          fn: `const r = rerun(${J(name)}, ${J(val)}); return r.join("\\n") === ${J(lines.map(String).join("\n"))} || ${J("With " + name + " = " + J(val) + " it printed: ")} + (r.join(", ") || "nothing");`,
        })),
        ...(o.checks || [])] };
    },
    fn(task, name, cases, o = {}) {
      return { task, starter: o.starter || "", exports: [name].concat(o.exports || []), tests: [...uses(o),
        ...cases.map(([args, exp]) => ({
          desc: o.descs ? o.descs.shift() : name + "(" + args.map(a => J(a)).join(", ") + ") is " + J(exp),
          fn: `if (typeof ex.${name} !== "function") return "No ${name} function found"; const r = ${o.async ? "await " : ""}ex.${name}(...${J(args)}); return JSON.stringify(r) === ${J(J(exp))} || "Returned " + JSON.stringify(r);`,
        })),
        ...(o.checks || [])] };
    },
    raw(task, tests, o = {}) { return { task, starter: o.starter || "", exports: o.exports, wait: o.wait, tests }; },
    sql(task, cols, values, o = {}) {
      const order = o.anyOrder;
      const want = order ? J(values.map(r => J(r)).sort()) : J(values);
      return { task, starter: o.starter || "-- your SQL here\n", tests: [
        { desc: "Returns " + cols.join(", "), fn: `if (!res) return "Your query didn't return any rows"; return JSON.stringify(res.columns) === ${J(J(cols))} || "Columns: " + res.columns.join(", ");` },
        { desc: o.desc || "Returns the right rows", fn: `const got = JSON.stringify(${order ? "res.values.map(r => JSON.stringify(r)).sort()" : "res.values"}); return got === ${J(want)} || "Got: " + JSON.stringify(res.values);` },
        ...(o.checks || [])] };
    },
  };
  const U = { log: ["console\\.log", "console.log"], tmpl: ["\\$\\{", "a template literal"], sw: ["switch\\s*\\(", "a switch"] };

  window.PRACTICE = {
    /* ---------------- The basics ---------------- */
    hello: [
      P.out("Print `Good morning!`.", ["Good morning!"]),
      P.out("Print `pizza`, then `tacos` on the next line.", ["pizza", "tacos"]),
      P.out("Print the number `42`. Numbers don't need quotes.", ["42"], { uses: [["console\\.log\\(\\s*42\\s*\\)", "a number without quotes"]] }),
      P.out("Print `I said \"hi\"`. The double quotes are part of the text, so wrap the whole thing in single quotes: `'I said \"hi\"'`.", ['I said "hi"']),
      P.out("Print this little box, one line at a time:\n\n```\n+---+\n|   |\n+---+\n```", ["+---+", "|   |", "+---+"]),
      P.out("Give `console.log` two things separated by a comma: the text `\"Score:\"` and the number `10`. They print on one line with a space between.", ["Score: 10"], { uses: [["console\\.log\\([^)]*,", "a comma inside console.log"]] }),
      P.out("This has a typo. Run it, read the error, and fix it so it prints `Hello!`.", ["Hello!"], { starter: 'consle.log("Hello!");\n' }),
    ],
    variables: [
      P.out("Make a `const` called `city` set to `\"Manila\"`, then print `city`.", ["Manila"], { uses: [["const\\s+city\\s*=", "const city"]] }),
      P.out("Make `let lives = 3`. Change it to `5`, then print `lives`.", ["5"], { uses: [["let\\s+lives\\s*=\\s*3", "let lives = 3"]] }),
      P.out("Make `let score = 10` and print it. Then change `score` to `20` and print it again.", ["10", "20"], { uses: [["let\\s+score", "let score"]] }),
      P.out("Make `first` set to `\"Ada\"` and `last` set to `\"Lovelace\"`. Print both on one line: `console.log(first, last)`.", ["Ada Lovelace"], { uses: [["console\\.log\\(\\s*first\\s*,\\s*last\\s*\\)", "console.log(first, last)"]] }),
      P.out("Make `let a = \"left\"` and `let b = \"right\"`. Swap them using a third variable called `temp`, then print `a`, then `b`.", ["right", "left"], { uses: [["temp", "a temp variable"]] }),
      P.out("Make `let mood = \"sleepy\"` and print it. Change it to `\"awake\"` and print it. Then change it to `\"ready\"` and print it.", ["sleepy", "awake", "ready"], { uses: [["let\\s+mood", "let mood"]] }),
      P.out("This crashes because `const` can't change. Run it, read the error, then fix it so it prints `2026`.", ["2026"], { starter: "const year = 2025;\nyear = 2026;\nconsole.log(year);\n" }),
    ],
    types: [
      P.out("Print `typeof \"hello\"`.", ["string"], { uses: [["typeof", "typeof"]] }),
      P.out("Print `typeof 3.14`.", ["number"], { uses: [["typeof", "typeof"]] }),
      P.out("Print `typeof false`.", ["boolean"], { uses: [["typeof", "typeof"]] }),
      P.out("Print `typeof \"42\"`, then `typeof 42`. Spot the difference.", ["string", "number"], { uses: [["typeof", "typeof"]] }),
      P.out("`price` came from a form, so it's text. Print its type.", ["string"], { starter: 'const price = "9";\n', uses: [["typeof\\s*\\(?\\s*price", "typeof price"]] }),
      P.out("Make `let isDone = false` and print it. Change it to `true` and print it again.", ["false", "true"], { uses: [["let\\s+isDone", "let isDone"]] }),
      P.out("Make a variable with no value, `let mystery;`, then print its type. That type is called `undefined`.", ["undefined"], { uses: [["typeof", "typeof"]] }),
    ],
    math: [
      P.out("Print `7 + 5`.", ["12"], { uses: [["\\+", "+"]] }),
      P.out("Print `20 - 8`, then `6 * 7`, then `81 / 9`, each on its own line.", ["12", "42", "9"]),
      P.out("Print the remainder of 10 divided by 3, using `%`.", ["1"], { uses: [["%", "%"]] }),
      P.vary("Print how many minutes are in `hours` hours.", "hours", [[3, ["180"]], [1, ["60"]]], { starter: "const hours = 3;\n" }),
      P.vary("Glue text together with `+`: print `Hello, ` plus `name` plus `!`.", "name", [["Zach", ["Hello, Zach!"]], ["Ana", ["Hello, Ana!"]]], { starter: 'const name = "Zach";\n', uses: [["\\+", "+"]] }),
      P.vary("Use a template literal to print `NAME is AGE years old`.", "age", [[20, ["Zach is 20 years old"]], [7, ["Zach is 7 years old"]]], { starter: 'const name = "Zach";\nconst age = 20;\n', uses: [U.tmpl] }),
      P.vary("Split a bill evenly: print how much each person pays when `total` is shared by `people`.", "total", [[100, ["25"]], [60, ["15"]]], { starter: "const total = 100;\nconst people = 4;\n" }),
    ],
    /* ---------------- Making decisions ---------------- */
    compare: [
      P.out("Print whether `8 > 3`.", ["true"]),
      P.out("Print whether `2 >= 2`, then whether `2 > 2`.", ["true", "false"]),
      P.out("Print whether `\"cat\" === \"cat\"`, then whether `\"cat\" === \"Cat\"`. Capitals matter.", ["true", "false"]),
      P.vary("Print whether `age` is 18 or more.", "age", [[20, ["true"]], [18, ["true"]], [12, ["false"]]], { starter: "const age = 20;\n" }),
      P.vary("Print whether `password` is NOT equal to `\"1234\"`.", "password", [["hunter2", ["true"]], ["1234", ["false"]]], { starter: 'const password = "hunter2";\n', uses: [["!==", "!=="]] }),
      P.vary("Print whether `score` is less than 50.", "score", [[30, ["true"]], [50, ["false"]]], { starter: "const score = 30;\n" }),
      P.out("Print `5 === \"5\"`, then `5 == \"5\"`. This is why we always use `===`.", ["false", "true"]),
    ],
    ifelse: [
      P.vary("If `battery` is under 20, print `low battery`. Otherwise print `ok`.", "battery", [[10, ["low battery"]], [80, ["ok"]]], { starter: "let battery = 10;\n" }),
      P.vary("If `password` is `\"open sesame\"`, print `welcome`. Otherwise print `wrong password`.", "password", [["open sesame", ["welcome"]], ["abc", ["wrong password"]]], { starter: 'let password = "abc";\n' }),
      P.vary("Print `even` if `n` is even, otherwise `odd`. Hint: `n % 2 === 0`.", "n", [[4, ["even"]], [7, ["odd"]], [0, ["even"]]], { starter: "let n = 4;\n" }),
      P.vary("Print `positive`, `negative` or `zero` for `n`.", "n", [[5, ["positive"]], [-3, ["negative"]], [0, ["zero"]]], { starter: "let n = 5;\n" }),
      P.vary("Ticket prices: under 12 pays `5`, 65 or older pays `6`, everyone else pays `10`. Print the price for `age`.", "age", [[8, ["5"]], [70, ["6"]], [30, ["10"]], [12, ["10"]]], { starter: "let age = 30;\n" }),
      P.vary("If `cart` is 50 or more, print `free shipping`. Otherwise print how much more they need, like `add 15 more`.", "cart", [[60, ["free shipping"]], [35, ["add 15 more"]]], { starter: "let cart = 35;\n" }),
      P.vary("Print the bigger of `a` and `b`. If they're equal, print `same`.", "a", [[9, ["9"]], [2, ["5"]], [5, ["same"]]], { starter: "let a = 9;\nlet b = 5;\n" }),
    ],
    logic: [
      P.vary("Print `go` if `isGreen` is true **and** `noCars` is true. Otherwise print `wait`.", "noCars", [[true, ["go"]], [false, ["wait"]]], { starter: "const isGreen = true;\nconst noCars = true;\n", uses: [["&&", "&&"]] }),
      P.vary("Print `umbrella` if `isRaining` **or** `isSnowing` is true. Otherwise print `no umbrella`.", "isRaining", [[true, ["umbrella"]], [false, ["no umbrella"]]], { starter: "const isRaining = false;\nconst isSnowing = false;\n", uses: [["\\|\\|", "||"]] }),
      P.vary("Print `teen` if `age` is from 13 to 19 (both included). Otherwise print `not a teen`.", "age", [[13, ["teen"]], [19, ["teen"]], [20, ["not a teen"]], [12, ["not a teen"]]], { starter: "let age = 15;\n" }),
      P.vary("Print `closed` if the shop is **not** open (use `!`). Otherwise print `open`.", "isOpen", [[false, ["closed"]], [true, ["open"]]], { starter: "const isOpen = false;\n", uses: [["!isOpen", "!isOpen"]] }),
      P.vary("If `day` is `\"sat\"` or `\"sun\"`, print `sleep in`. Any other day, print `alarm on`.", "day", [["sat", ["sleep in"]], ["sun", ["sleep in"]], ["mon", ["alarm on"]]], { starter: 'let day = "sat";\n' }),
      P.vary("Someone can post if they're logged in **and** (verified **or** an admin). Print `can post` or `cannot post`.", "isAdmin", [[true, ["can post"]], [false, ["cannot post"]]], { starter: "const loggedIn = true;\nconst verified = false;\nconst isAdmin = true;\n",
        checks: [{ desc: "Logged out prints cannot post", fn: 'const r = rerun("loggedIn", false); return r.join() === "cannot post" || "Logged out, it printed: " + r.join(", ");' }] }),
      P.vary("Print `valid` if `password` has 8 or more characters **and** isn't `\"password\"`. Otherwise print `invalid`. Tip: `password.length` is the number of characters.", "password", [["hunter22", ["valid"]], ["short", ["invalid"]], ["password", ["invalid"]]], { starter: 'let password = "hunter22";\n' }),
    ],
    switch: [
      P.vary("Use a `switch` on `color`: `\"red\"` prints `stop`, `\"green\"` prints `go`.", "color", [["red", ["stop"]], ["green", ["go"]]], { starter: 'let color = "red";\n', uses: [U.sw] }),
      P.vary("Switch on `day`: `1` prints `Mon`, `2` prints `Tue`, `3` prints `Wed`, anything else prints `?`.", "day", [[1, ["Mon"]], [3, ["Wed"]], [9, ["?"]]], { starter: "let day = 1;\n", uses: [U.sw] }),
      P.vary("Two cases can share code. `\"sat\"` and `\"sun\"` both print `weekend`. Anything else prints `weekday`.", "day", [["sat", ["weekend"]], ["sun", ["weekend"]], ["tue", ["weekday"]]], { starter: 'let day = "sat";\n', uses: [U.sw] }),
      P.vary("Switch on `size`: `\"S\"` prints `small`, `\"M\"` prints `medium`, `\"L\"` prints `large`, anything else prints `unknown size`.", "size", [["S", ["small"]], ["L", ["large"]], ["XL", ["unknown size"]]], { starter: 'let size = "M";\n', uses: [U.sw] }),
      P.vary("A calculator: switch on `op` (`\"+\"`, `\"-\"`, `\"*\"`, `\"/\"`) and print the answer for `a` and `b`. Any other `op` prints `bad op`.", "op", [["+", ["12"]], ["-", ["8"]], ["*", ["20"]], ["/", ["5"]], ["%", ["bad op"]]], { starter: 'const a = 10;\nconst b = 2;\nlet op = "+";\n', uses: [U.sw] }),
      P.vary("This prints too much because a `break` is missing. Fix it.", "fruit", [["apple", ["red"]], ["banana", ["yellow"]]], { starter: 'let fruit = "apple";\nswitch (fruit) {\n  case "apple":\n    console.log("red");\n  case "banana":\n    console.log("yellow");\n    break;\n}\n' }),
      P.vary("Switch on `level`: `1` prints `easy`, `2` and `3` print `medium`, `4` prints `hard`, anything else prints `pick 1 to 4`.", "level", [[1, ["easy"]], [2, ["medium"]], [3, ["medium"]], [4, ["hard"]], [0, ["pick 1 to 4"]]], { starter: "let level = 1;\n", uses: [U.sw] }),
    ],
  };
  window.PRACTICE_HELPERS = P;
})();
