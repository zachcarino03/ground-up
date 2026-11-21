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
          fn: `if (typeof ex.${name} !== "function") return "No ${name} function found"; const S = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x); const r = ${o.async ? "await " : ""}ex.${name}(...${J(args)}); return S(r) === S(${J(exp)}) || "Returned " + JSON.stringify(r);`,
        })),
        ...(o.checks || [])] };
    },
    prints(task, name, cases, o = {}) {
      return { task, starter: o.starter || "", exports: [name].concat(o.exports || []), tests: [...uses(o),
        ...cases.map(([args, lines]) => ({
          desc: name + "(" + args.map(a => J(a)).join(", ") + ") prints " + short(lines),
          fn: `if (typeof ex.${name} !== "function") return "No ${name} function found"; const n = logs.length; ex.${name}(...${J(args)}); const got = logs.slice(n); return got.join("\\n") === ${J(lines.map(String).join("\n"))} || "It printed: " + (got.join(", ") || "nothing");`,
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
  const U = { for: ["for\\s*\\(", "a for loop"], wh: ["while\\s*\\(", "while"], dw: ["do\\s*\\{[\\s\\S]*\\}\\s*while\\s*\\(", "do...while"], brk: ["\\bbreak\\b", "break"], cont: ["\\bcontinue\\b", "continue"], forof: ["for\\s*\\(\\s*(const|let)\\s+\\w+\\s+of\\b", "for...of"], log: ["console\\.log", "console.log"], map: ["\\.map\\(", ".map"], filter: ["\\.filter\\(", ".filter"], tmpl: ["\\$\\{", "a template literal"], sw: ["switch\\s*\\(", "a switch"] };

  const rec = name => ({ desc: name + " calls itself", fn: "return (code.match(/\\b" + name + "\\s*\\(/g) || []).length >= 2 || " + J(name + " should call itself (that's recursion)") + ";" });
  const throwsTest = (desc, call) => ({ desc, fn: "try { " + call + "; return \"It didn't throw\"; } catch (e) { return true; }" });
  const has = (name, kind) => "if (typeof ex." + name + " !== \"function\") return \"No " + name + " " + (kind || "function") + " found\"; ";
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
    /* ---------------- Loops and lists ---------------- */
    forloop: [
      P.out("Use a `for` loop to print 1 to 10.", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], { uses: [U.for] }),
      P.out("Count down: print 5, 4, 3, 2, 1 with a `for` loop. Start at 5 and use `i--` to go down by 1.", [5, 4, 3, 2, 1], { uses: [U.for] }),
      P.out("Print the odd numbers from 1 to 9.", [1, 3, 5, 7, 9], { uses: [U.for] }),
      P.vary("Print the times table for `n`, from `n x 1` to `n x 5`, like `3 x 1 = 3`.", "n", [[3, ["3 x 1 = 3", "3 x 2 = 6", "3 x 3 = 9", "3 x 4 = 12", "3 x 5 = 15"]], [7, ["7 x 1 = 7", "7 x 2 = 14", "7 x 3 = 21", "7 x 4 = 28", "7 x 5 = 35"]]], { starter: "let n = 3;\n", uses: [U.for] }),
      P.vary("Add up every number from 1 to `n` with a loop, then print the total.", "n", [[5, ["15"]], [10, ["55"]], [1, ["1"]]], { starter: "let n = 5;\n", uses: [U.for] }),
      P.vary("Print `n` stars on one line, like `*****`. Start with an empty string, add a star with `+=` each round, then print it once at the end.", "n", [[5, ["*****"]], [2, ["**"]]], { starter: "let n = 5;\n", uses: [U.for] }),
      P.out("FizzBuzz! For 1 to 15, print `Fizz` for multiples of 3, `Buzz` for multiples of 5, `FizzBuzz` for multiples of both, and otherwise the number.", [1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"], { uses: [U.for] }),
    ],
    whileloop: [
      P.out("Use `while` to print 1 to 5.", [1, 2, 3, 4, 5], { uses: [U.wh] }),
      P.vary("Start with `n` at 1. While `n` is less than `limit`, print `n` and then double it.", "limit", [[20, [1, 2, 4, 8, 16]], [5, [1, 2, 4]]], { starter: "let limit = 20;\nlet n = 1;\n", uses: [U.wh] }),
      P.vary("Savings: you start with `money` and add 10 each week until you have at least 100. Print how many weeks that took.", "money", [[50, ["5"]], [100, ["0"]], [95, ["1"]]], { starter: "let money = 50;\nlet weeks = 0;\n", uses: [U.wh] }),
      P.vary("Count the digits in `n`: keep doing `n = Math.floor(n / 10)` until it's 0, counting each time. Print the count.", "n", [[12345, ["5"]], [7, ["1"]], [1000, ["4"]]], { starter: "let n = 12345;\nlet digits = 0;\n", uses: [U.wh] }),
      P.vary("Print `n`. Then, while it's bigger than 1, halve it with `n = Math.floor(n / 2)` and print it again.", "n", [[20, [20, 10, 5, 2, 1]], [3, [3, 1]]], { starter: "let n = 20;\n", uses: [U.wh] }),
      P.vary("Find the first power of 2 that's bigger than `target`: start `p` at 1, keep doubling it, then print it.", "target", [[100, ["128"]], [1, ["2"]], [64, ["128"]]], { starter: "let target = 100;\nlet p = 1;\n", uses: [U.wh] }),
      P.vary("This loop never ends. Fix it so it prints 3, 2, 1 and stops.", "n", [[3, [3, 2, 1]], [2, [2, 1]]], { starter: "let n = 3;\nwhile (n > 0) {\n  console.log(n);\n}\n", uses: [U.wh] }),
    ],
    dowhile: [
      P.out("Use `do...while` to print 10, 20, 30.", [10, 20, 30], { uses: [U.dw] }),
      P.vary("Use `do...while` to count `count` down to 1. Starting at 3, it prints 3, 2, 1.", "count", [[3, [3, 2, 1]], [1, [1]]], { starter: "let count = 3;\n", uses: [U.dw] }),
      P.vary("Print `n`, then add 5 to it, and repeat while `n` is under 10. A `do...while` always runs once, even if `n` starts big.", "n", [[0, [0, 5]], [50, [50]]], { starter: "let n = 0;\n", uses: [U.dw] }),
      P.vary("Keep doubling `n` with `do...while` until it's over 100, then print it.", "n", [[3, ["192"]], [200, ["400"]]], { starter: "let n = 3;\n", uses: [U.dw] }),
      P.vary("Guessing game: add 1 to `guess` each round until it equals `secret`, counting the rounds in `guesses`. Print `guesses`.", "secret", [[5, ["5"]], [1, ["1"]]], { starter: "let secret = 5;\nlet guess = 0;\nlet guesses = 0;\n", uses: [U.dw] }),
      P.out("Show a menu at least once: use `do...while` with the condition `false` to print `1) Play` and `2) Quit`.", ["1) Play", "2) Quit"], { uses: [U.dw] }),
      P.vary("Add up the digits of `n` with `do...while`. `n % 10` gives the last digit, and `n = Math.floor(n / 10)` removes it. Print the sum.", "n", [[1234, ["10"]], [5, ["5"]], [909, ["18"]]], { starter: "let n = 1234;\nlet sum = 0;\n", uses: [U.dw] }),
    ],
    breakcontinue: [
      P.out("Loop from 1 to 10, and `break` as soon as you reach 7. Print the numbers before it.", [1, 2, 3, 4, 5, 6], { uses: [U.brk] }),
      P.out("Loop from 1 to 10, and `continue` past every even number so only odd ones print.", [1, 3, 5, 7, 9], { uses: [U.cont] }),
      P.vary("Find the first number from 2 upward that divides `n` evenly. Print it, then `break`.", "n", [[15, ["3"]], [49, ["7"]], [13, ["13"]]], { starter: "let n = 15;\n", uses: [U.brk] }),
      P.out("Loop from 1 to 12, and use `continue` to skip multiples of 3. Print the rest.", [1, 2, 4, 5, 7, 8, 10, 11], { uses: [U.cont] }),
      P.vary("Add 1, 2, 3 and so on to `total`, and `break` as soon as `total` goes over `limit`. Print the last number you added.", "limit", [[10, ["5"]], [20, ["6"]]], { starter: "let limit = 10;\nlet total = 0;\n", uses: [U.brk] }),
      P.out("Print the numbers from 1 to 30 that divide evenly by both 2 and 3. Use `continue` to skip the others.", [6, 12, 18, 24, 30], { uses: [U.cont] }),
      P.vary("Is `n` prime? Loop from 2 to `n - 1`. If any of them divides `n` evenly, it's not prime, so set `isPrime` to false and `break`. Then print `prime` or `not prime`.", "n", [[7, ["prime"]], [9, ["not prime"]], [2, ["prime"]], [15, ["not prime"]]], { starter: "let n = 7;\nlet isPrime = true;\n", uses: [U.brk] }),
    ],
    arrays: [
      P.out("Print the third color. Remember, counting starts at 0.", ["blue"], { starter: 'const colors = ["red", "green", "blue", "pink"];\n', uses: [["colors\\[\\s*2\\s*\\]", "colors[2]"]] }),
      P.out("Print how many things are in `todo`.", ["3"], { starter: 'const todo = ["wash", "code", "sleep"];\n', uses: [["\\.length", ".length"]] }),
      P.out("Change the first drink to `\"lemonade\"`, then print the whole array.", ['["lemonade","tea","juice"]'], { starter: 'const drinks = ["water", "tea", "juice"];\n' }),
      P.out("Add `\"Dee\"` and `\"Eve\"` to the end with `push`, then print `team.length`.", ["5"], { starter: 'const team = ["Ana", "Ben", "Cy"];\n', uses: [["\\.push\\(", ".push"]] }),
      P.out("`pop()` removes the last item and gives it back. Pop `stack` once, print what you got, then print the array.", ["c", '["a","b"]'], { starter: 'const stack = ["a", "b", "c"];\n', uses: [["\\.pop\\(", ".pop"]] }),
      P.out("Print the last day using `length - 1`. Then print the second-to-last day.", ["Fri", "Thu"], { starter: 'const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];\n', uses: [["length\\s*-\\s*1", "length - 1"]] }),
      P.out("Use a `for` loop with an index to print each item with its number, like `1. eggs`.", ["1. eggs", "2. milk", "3. bread"], { starter: 'const shopping = ["eggs", "milk", "bread"];\n', uses: [U.for] }),
    ],
    looparrays: [
      P.out("Use `for...of` to print each animal.", ["cat", "dog", "fox"], { starter: 'const animals = ["cat", "dog", "fox"];\n', uses: [U.forof] }),
      P.vary("Print the biggest number in `nums`.", "nums", [[[3, 9, 2], ["9"]], [[-5, -1, -8], ["-1"]]], { starter: "const nums = [3, 9, 2];\n" }),
      P.vary("Count how many numbers in `nums` are even, and print the count.", "nums", [[[1, 2, 3, 4], ["2"]], [[5, 7], ["0"]]], { starter: "const nums = [1, 2, 3, 4];\n" }),
      P.vary("Print the average of `scores`: add them up, then divide by how many there are.", "scores", [[[80, 90, 100], ["90"]], [[50, 100], ["75"]]], { starter: "const scores = [80, 90, 100];\n" }),
      P.vary("Make a new array `big` with only the numbers over 10 (use `push`), then print `big`.", "nums", [[[5, 12, 30, 8], ["[12,30]"]], [[1, 2], ["[]"]]], { starter: "const nums = [5, 12, 30, 8];\n" }),
      P.vary("Put the words together into one sentence with spaces between them, then print it. Build it with a loop, not `.join`.", "words", [[["I", "love", "code"], ["I love code"]], [["hi"], ["hi"]]], { starter: 'const words = ["I", "love", "code"];\n',
        checks: [{ desc: "Doesn't use .join", fn: 'return !/\\.join\\(/.test(code) || "Build it with a loop instead of .join";' }] }),
      P.vary("Does `names` have `\"Zach\"` in it? Loop through and print `found` or `not found`. Don't use `.includes`.", "names", [[["Ana", "Zach"], ["found"]], [["Ben"], ["not found"]]], { starter: 'const names = ["Ana", "Zach"];\n',
        checks: [{ desc: "Doesn't use .includes", fn: 'return !/\\.includes\\(/.test(code) || "Loop through it yourself instead of .includes";' }] }),
    ],
    /* ---------------- Functions ---------------- */
    functions: [
      P.out("Write `function hello()` that prints `Hello!`. Then call it twice.", ["Hello!", "Hello!"], { uses: [["function\\s+hello\\s*\\(", "function hello()"]] }),
      P.prints("Write `welcome(name)` that prints `Welcome, NAME!`.", "welcome", [[["Ana"], ["Welcome, Ana!"]], [["Zach"], ["Welcome, Zach!"]]]),
      P.prints("Write `square(n)` that prints `n` times `n`.", "square", [[[4], ["16"]], [[9], ["81"]]]),
      P.prints("Write `repeat(word, times)` that prints `word` that many times, one per line.", "repeat", [[["hi", 3], ["hi", "hi", "hi"]], [["yo", 1], ["yo"]]]),
      P.prints("Write `countTo(n)` that prints 1 up to `n`.", "countTo", [[[3], [1, 2, 3]], [[1], [1]]]),
      P.prints("Write `describe(name, age)` that prints `NAME is AGE`. But if `age` is under 13, print `NAME is a kid` instead.", "describe", [[["Ana", 20], ["Ana is 20"]], [["Bo", 8], ["Bo is a kid"]]]),
      P.prints("Write `printList(items)` that prints each item in an array with a dash in front, like `- milk`.", "printList", [[[["milk", "eggs"]], ["- milk", "- eggs"]], [[[]], []]]),
    ],
    return: [
      P.fn("Write `triple(n)` that **returns** `n` times 3.", "triple", [[[2], 6], [[-1], -3]]),
      P.fn("Write `fullName(first, last)` that returns both names with a space between.", "fullName", [[["Ada", "Lovelace"], "Ada Lovelace"], [["Zach", "C"], "Zach C"]]),
      P.fn("Write `isAdult(age)` that returns `true` if `age` is 18 or more, otherwise `false`.", "isAdult", [[[18], true], [[17], false]]),
      P.fn("Write `max(a, b)` that returns the bigger number.", "max", [[[3, 9], 9], [[10, 2], 10], [[4, 4], 4]]),
      P.fn("Write `sumArray(nums)` that returns the total of all numbers in an array.", "sumArray", [[[[1, 2, 3]], 6], [[[]], 0]]),
      P.fn("Write `toCelsius(f)` that returns `(f - 32) * 5 / 9`.", "toCelsius", [[[212], 100], [[32], 0]]),
      P.fn("Functions can use other functions. Write `area(w, h)`, then write `totalArea(rooms)`, where `rooms` is an array of `[w, h]` pairs. `totalArea` should use `area` to add them all up.", "totalArea", [[[[[2, 3], [4, 5]]], 26], [[[]], 0]], { exports: ["area"],
        checks: [{ desc: "area(2, 3) is 6", fn: 'if (typeof ex.area !== "function") return "No area function found"; return ex.area(2, 3) === 6;' }, { desc: "totalArea uses area", fn: 'return (code.match(/\\barea\\s*\\(/g) || []).length >= 2 || "Call area(...) inside totalArea";' }] }),
    ],
    grade: [
      P.fn("Write `sign(n)` that returns `\"positive\"`, `\"negative\"` or `\"zero\"`.", "sign", [[[5], "positive"], [[-2], "negative"], [[0], "zero"]]),
      P.fn("Write `ticketPrice(age)`: under 12 costs 5, 65 and over costs 6, everyone else 10.", "ticketPrice", [[[8], 5], [[70], 6], [[30], 10]]),
      P.fn("Write `sizeLabel(cm)`: under 150 returns `\"S\"`, under 175 returns `\"M\"`, otherwise `\"L\"`.", "sizeLabel", [[[140], "S"], [[160], "M"], [[175], "L"]]),
      P.fn("Write `fizzbuzz(n)` that **returns** `\"Fizz\"`, `\"Buzz\"`, `\"FizzBuzz\"`, or the number itself.", "fizzbuzz", [[[3], "Fizz"], [[10], "Buzz"], [[30], "FizzBuzz"], [[7], 7]]),
      P.fn("Write `daysIn(month)` for month numbers 1 to 12 (ignore leap years). February has 28; April, June, September and November have 30; the rest have 31. A `switch` works nicely.", "daysIn", [[[2], 28], [[4], 30], [[1], 31], [[11], 30]]),
      P.fn("Write `canRide(height, withAdult)`. 120 or taller can ride. 100 to 119 can ride only with an adult. Shorter than 100 can't. Return `true` or `false`.", "canRide", [[[130, false], true], [[110, true], true], [[110, false], false], [[90, true], false]]),
      P.fn("Write `letterFor(score)` that returns A (90+), B (80+), C (70+), D (60+) or F. Return `\"invalid\"` for scores below 0 or above 100.", "letterFor", [[[95], "A"], [[60], "D"], [[59], "F"], [[105], "invalid"], [[-1], "invalid"]]),
    ],
    vowels: [
      P.fn("Write `countChar(str, ch)` that counts how many times `ch` appears in `str`.", "countChar", [[["banana", "a"], 3], [["hello", "z"], 0]]),
      P.fn("Write `reverseString(str)` with a loop that goes backwards from the last letter. Don't use `.reverse`.", "reverseString", [[["abc"], "cba"], [[""], ""]], { checks: [{ desc: "Doesn't use .reverse", fn: 'return !/\\.reverse\\(/.test(code) || "Use a loop instead of .reverse";' }] }),
      P.fn("Write `hasDigit(str)` that returns `true` if the string contains any digit. Hint: `\"0123456789\".includes(ch)`.", "hasDigit", [[["abc1"], true], [["abc"], false]]),
      P.fn("Write `countWords(sentence)` that counts words separated by single spaces. An empty string has 0 words.", "countWords", [[["hi there you"], 3], [["solo"], 1], [[""], 0]]),
      P.fn("Write `removeVowels(str)` that returns the string without any a, e, i, o or u (upper or lower case).", "removeVowels", [[["Hello World"], "Hll Wrld"], [["AEI"], ""]]),
      P.fn("Write `isSameBackwards(word)` that returns `true` if the word reads the same backwards. Ignore capital letters.", "isSameBackwards", [[["Level"], true], [["code"], false]]),
      P.fn("Write `longestWord(words)` that returns the longest word in an array. If there's a tie, return the first one.", "longestWord", [[[["hi", "hello", "hey"]], "hello"], [[["ab", "cd"]], "ab"]]),
    ],
    /* ---------------- Working with data ---------------- */
    objects: [
      P.out("Print the movie's `title`.", ["Inception"], { starter: 'const movie = { title: "Inception", year: 2010 };\n', uses: [["movie\\.title", "movie.title"]] }),
      P.out("Change `phone.battery` to 100, then print the whole `phone` object.", ['{"brand":"Pixel","battery":100}'], { starter: 'const phone = { brand: "Pixel", battery: 20 };\n' }),
      P.out("Add a new key: set `user.email` to `\"kai@mail.com\"`, then print `user.email`.", ["kai@mail.com"], { starter: 'const user = { name: "Kai" };\n' }),
      P.fn("Write `label(product)` that returns `NAME: $PRICE`, like `Cap: $20`.", "label", [[[{ name: "Cap", price: 20 }], "Cap: $20"], [[{ name: "Hoodie", price: 45 }], "Hoodie: $45"]]),
      P.fn("Write `isExpensive(product)` that returns `true` if its `price` is over 50.", "isExpensive", [[[{ name: "TV", price: 400 }], true], [[{ name: "Gum", price: 1 }], false]]),
      P.fn("Write `makeUser(name, age)` that returns an object with `name`, `age`, and `isAdult` (true when `age` is 18 or more).", "makeUser", [[["Ana", 20], { name: "Ana", age: 20, isAdult: true }], [["Bo", 5], { name: "Bo", age: 5, isAdult: false }]]),
      P.fn("Write `addPoints(player, pts)` that adds `pts` to `player.score` and returns the player.", "addPoints", [[[{ name: "Ana", score: 5 }, 10], { name: "Ana", score: 15 }]]),
    ],
    methods: [
      P.fn("Write `squares(nums)` using `.map` to square every number.", "squares", [[[[1, 2, 3]], [1, 4, 9]]], { uses: [U.map] }),
      P.fn("Write `shout(words)` using `.map` to make every word uppercase with `.toUpperCase()`.", "shout", [[[["hi", "yo"]], ["HI", "YO"]]], { uses: [U.map] }),
      P.fn("Write `positives(nums)` using `.filter` to keep only numbers above 0.", "positives", [[[[-1, 2, 0, 5]], [2, 5]]], { uses: [U.filter] }),
      P.fn("Write `shortWords(words)` using `.filter` to keep words with 3 letters or fewer.", "shortWords", [[[["cat", "horse", "ox"]], ["cat", "ox"]]], { uses: [U.filter] }),
      P.fn("Write `addTax(prices)` using `.map` to add 10% to each price (`p * 1.1`), rounded with `Math.round`.", "addTax", [[[[10, 20, 5]], [11, 22, 6]]], { uses: [U.map] }),
      P.fn("Write `evenSquares(nums)`: keep the even numbers with `.filter`, then square them with `.map`.", "evenSquares", [[[[1, 2, 3, 4]], [4, 16]]], { uses: [U.filter, U.map] }),
      P.fn("Write `initials(names)` that uses `.map` to get the first letter of each name.", "initials", [[[["Ana", "Ben"]], ["A", "B"]]], { uses: [U.map] }),
    ],
    realdata: [
      P.fn("Write `titles(books)` that returns just the titles.", "titles", [[[[{ title: "Dune", pages: 600 }, { title: "Holes", pages: 240 }]], ["Dune", "Holes"]]]),
      P.fn("Write `longBooks(books)` that returns the books with more than 300 pages.", "longBooks", [[[[{ title: "Dune", pages: 600 }, { title: "Holes", pages: 240 }]], [{ title: "Dune", pages: 600 }]]]),
      P.fn("Write `totalPages(books)` that adds up all the pages. A loop is fine.", "totalPages", [[[[{ title: "Dune", pages: 600 }, { title: "Holes", pages: 240 }]], 840], [[[]], 0]]),
      P.fn("Write `inStockNames(items)` that returns the names of items where `inStock` is true.", "inStockNames", [[[[{ name: "cap", inStock: true }, { name: "hat", inStock: false }, { name: "tee", inStock: true }]], ["cap", "tee"]]]),
      P.fn("Write `findUser(users, id)` that returns the user with that `id`, or `null` if there isn't one.", "findUser", [[[[{ id: 1, name: "Ana" }, { id: 2, name: "Ben" }], 2], { id: 2, name: "Ben" }], [[[{ id: 1, name: "Ana" }], 9], null]]),
      P.fn("Write `cheapestName(products)` that returns the name of the cheapest product.", "cheapestName", [[[[{ name: "a", price: 9 }, { name: "b", price: 3 }, { name: "c", price: 5 }]], "b"]]),
      P.fn("Write `countIn(products, category)` that counts how many products are in that category.", "countIn", [[[[{ name: "a", category: "snacks" }, { name: "b", category: "drinks" }, { name: "c", category: "snacks" }], "snacks"], 2], [[[{ name: "a", category: "snacks" }], "toys"], 0]]),
    ],
    /* ---------------- More JavaScript ---------------- */
    "js-errors": [
      P.vary("`JSON.parse` turns text into data, but crashes on bad text. Wrap it in `try`/`catch`: if it works, print the `name`; if not, print `bad data`.", "text", [['{"name":"Ana"}', ["Ana"]], ["oops", ["bad data"]]], { starter: "let text = '{\"name\":\"Ana\"}';\n", uses: [["catch", "catch"]] }),
      P.raw("Write `safeDivide(a, b)` that **throws** an error if `b` is 0. Otherwise it returns `a / b`.", [
        { desc: "safeDivide(10, 2) is 5", fn: has("safeDivide") + "return ex.safeDivide(10, 2) === 5;" },
        throwsTest("safeDivide(1, 0) throws", "ex.safeDivide(1, 0)")], { exports: ["safeDivide"] }),
      P.raw("Write `getItem(list, i)` that returns `list[i]`, but throws `new Error(\"out of range\")` if `i` is below 0 or not a valid index.", [
        { desc: 'getItem(["a","b"], 1) is "b"', fn: has("getItem") + 'return ex.getItem(["a", "b"], 1) === "b";' },
        { desc: "getItem([\"a\"], 5) throws out of range", fn: 'try { ex.getItem(["a"], 5); return "It didn\'t throw"; } catch (e) { return e.message === "out of range" || "The message was: " + e.message; }' },
        throwsTest("getItem([\"a\"], -1) throws", 'ex.getItem(["a"], -1)')], { exports: ["getItem"] }),
      P.fn("Write `tryParse(text)` that returns what `JSON.parse(text)` gives, or `null` if it fails.", "tryParse", [[["[1,2]"], [1, 2]], [["nope"], null]]),
      P.raw("Inside `try`, read `null.length` (which crashes). In `catch (err)`, print `err.message` to see what JavaScript says.", [
        { desc: "Uses try and catch", fn: 'return (/try\\s*\\{/.test(code) && /catch/.test(code)) || "Use try { ... } catch (err) { ... }";' },
        { desc: "Prints the error message", fn: 'return /null/.test(logs[0] || "") || "You printed: " + (logs.join(", ") || "nothing");' }]),
      P.out("`finally` always runs, error or not. In `try`, print `start`, then `throw new Error(\"x\")`. In `catch`, print `caught`. In `finally`, print `cleanup`.", ["start", "caught", "cleanup"], { uses: [["finally", "finally"]] }),
      P.raw("Write `checkUsername(name)` that throws an error if it's shorter than 3 characters or has a space in it. Otherwise it returns `true`.", [
        { desc: 'checkUsername("zach") is true', fn: has("checkUsername") + 'return ex.checkUsername("zach") === true;' },
        throwsTest('checkUsername("al") throws', 'ex.checkUsername("al")'),
        throwsTest('checkUsername("big zach") throws', 'ex.checkUsername("big zach")')], { exports: ["checkUsername"] }),
    ],
    "js-classes": [
      P.raw("Make a class `Dog`. Its constructor saves `name`, and its method `speak()` returns `NAME says woof`.", [
        { desc: 'new Dog("Rex").speak() is "Rex says woof"', fn: has("Dog", "class") + 'return new ex.Dog("Rex").speak() === "Rex says woof" || "Returned " + JSON.stringify(new ex.Dog("Rex").speak());' }], { exports: ["Dog"] }),
      P.raw("Make a class `Counter`. `count` starts at 0, `up()` adds 1, and `reset()` sets it back to 0.", [
        { desc: "up() twice makes count 2", fn: has("Counter", "class") + "const c = new ex.Counter(); c.up(); c.up(); return c.count === 2 || \"count is \" + c.count;" },
        { desc: "reset() makes it 0", fn: "const c = new ex.Counter(); c.up(); c.reset(); return c.count === 0;" }], { exports: ["Counter"] }),
      P.raw("Make a class `Rectangle` whose constructor takes `w` and `h`, with methods `area()` and `perimeter()`.", [
        { desc: "new Rectangle(3, 4).area() is 12", fn: has("Rectangle", "class") + "return new ex.Rectangle(3, 4).area() === 12;" },
        { desc: "new Rectangle(3, 4).perimeter() is 14", fn: "return new ex.Rectangle(3, 4).perimeter() === 14;" }], { exports: ["Rectangle"] }),
      P.raw("Make a class `Player` with a `name`. `score` starts at 0, `addPoints(n)` adds to it, and `summary()` returns `NAME: SCORE pts`.", [
        { desc: 'Ana with 15 points says "Ana: 15 pts"', fn: has("Player", "class") + 'const p = new ex.Player("Ana"); p.addPoints(10); p.addPoints(5); return p.summary() === "Ana: 15 pts" || "Returned " + JSON.stringify(p.summary());' }], { exports: ["Player"] }),
      P.raw("Make a class `TodoList`. `items` starts as an empty array, `add(text)` adds to it, and `count()` returns how many there are.", [
        { desc: "Adding 2 items makes count() 2", fn: has("TodoList", "class") + 'const t = new ex.TodoList(); t.add("a"); t.add("b"); return t.count() === 2;' },
        { desc: "Each list has its own items", fn: 'const a = new ex.TodoList(), b = new ex.TodoList(); a.add("x"); return b.count() === 0 || "Make items in the constructor with this.items = []";' }], { exports: ["TodoList"] }),
      P.raw("Make a class `Temperature` whose constructor takes `celsius`, with a method `toFahrenheit()` that returns `celsius * 9 / 5 + 32`.", [
        { desc: "100°C is 212°F", fn: has("Temperature", "class") + "return new ex.Temperature(100).toFahrenheit() === 212;" },
        { desc: "0°C is 32°F", fn: "return new ex.Temperature(0).toFahrenheit() === 32;" }], { exports: ["Temperature"] }),
      P.raw("Make a class `Wallet`. `balance` starts at 0. `add(amount)` throws if `amount` isn't above 0. `spend(amount)` throws if there isn't enough money. Otherwise they change the balance.", [
        { desc: "add(50), spend(20) leaves 30", fn: has("Wallet", "class") + "const w = new ex.Wallet(); w.add(50); w.spend(20); return w.balance === 30 || \"balance is \" + w.balance;" },
        throwsTest("add(-5) throws", "new ex.Wallet().add(-5)"),
        { desc: "Spending too much throws and keeps the balance", fn: "const w = new ex.Wallet(); w.add(10); try { w.spend(99); return \"It didn't throw\"; } catch (e) { return w.balance === 10 || \"balance changed to \" + w.balance; }" }], { exports: ["Wallet"] }),
    ],
    "js-recursion": [
      P.fn("Write `power(base, exp)` with recursion: `base` multiplied by itself `exp` times. `power(x, 0)` is 1.", "power", [[[2, 3], 8], [[5, 0], 1], [[3, 2], 9]], { checks: [rec("power")] }),
      P.fn("Write `sumList(nums)` with recursion: the first number plus `sumList` of the rest. `nums.slice(1)` gives everything except the first. An empty list sums to 0.", "sumList", [[[[1, 2, 3]], 6], [[[]], 0]], { checks: [rec("sumList")] }),
      P.fn("Write `reverse(str)` with recursion: `reverse` of everything after the first letter, then the first letter.", "reverse", [[["abc"], "cba"], [[""], ""]], { checks: [rec("reverse")] }),
      P.fn("Write `fib(n)`: `fib(0)` is 0, `fib(1)` is 1, and every other `fib(n)` is `fib(n - 1) + fib(n - 2)`.", "fib", [[[0], 0], [[1], 1], [[7], 13]], { checks: [rec("fib")] }),
      P.fn("Write `countDown(n)` that returns an array from `n` down to 1, using recursion. `countDown(0)` is `[]`.", "countDown", [[[3], [3, 2, 1]], [[0], []]], { checks: [rec("countDown")] }),
      P.fn("Write `depth(folder)`: a folder is `{ folders: [...] }`. A folder with no subfolders has depth 1. Otherwise it's 1 plus the deepest subfolder.", "depth", [[[{ folders: [] }], 1], [[{ folders: [{ folders: [{ folders: [] }] }, { folders: [] }] }], 3]], { checks: [rec("depth")] }),
      P.fn("Write `flatten(arr)` that turns nested arrays into one flat array. `Array.isArray(x)` tells you if something is an array.", "flatten", [[[[1, [2, [3, 4]], 5]], [1, 2, 3, 4, 5]], [[[]], []]], { checks: [rec("flatten")] }),
    ],
    async: [
      P.fn("Write `async function greetLater(name)` that waits with `await wait(100)`, then returns `Hi, NAME`.", "greetLater", [[["Ana"], "Hi, Ana"]], { async: true, starter: "const wait = ms => new Promise(done => setTimeout(done, ms));\n\n", uses: [["await", "await"]] }),
      P.fn("Write `async function getName(id)` that awaits `fetchUser(id)` and returns the user's `name`.", "getName", [[[1], "Ana"], [[2], "Ben"]], { async: true, starter: 'function fetchUser(id) {\n  return new Promise(done => setTimeout(() => done({ id, name: id === 1 ? "Ana" : "Ben" }), 50));\n}\n\n' }),
      P.fn("Write `async function totalPrice(ids)` that awaits `getPrice(id)` for each id (a loop with `await` inside) and returns the total.", "totalPrice", [[[[1, 2, 3]], 60], [[[]], 0]], { async: true, starter: "function getPrice(id) {\n  return new Promise(done => setTimeout(() => done(id * 10), 20));\n}\n\n" }),
      P.fn("Write `async function safeLoad(id)` that awaits `loadData(id)`, but uses `try`/`catch` to return `\"failed\"` if it throws.", "safeLoad", [[[1], "data 1"], [[0], "failed"]], { async: true, starter: 'async function loadData(id) {\n  if (id === 0) throw new Error("not found");\n  return "data " + id;\n}\n\n', uses: [["catch", "catch"]] }),
      P.raw("`Promise.all([...])` waits for several things at the same time. Write `async function both()` that loads `getA()` and `getB()` together and returns `[a, b]`. Each takes 100ms, so together should take about 100ms, not 200.", [
        { desc: 'Returns ["A", "B"]', fn: has("both") + 'const r = await ex.both(); return JSON.stringify(r) === \'["A","B"]\' || "Returned " + JSON.stringify(r);' },
        { desc: "Runs them at the same time", fn: "const t = Date.now(); await ex.both(); const ms = Date.now() - t; return ms < 170 || \"Took \" + ms + \"ms. Use Promise.all\";" }],
        { exports: ["both"], starter: 'const wait = ms => new Promise(done => setTimeout(done, ms));\nasync function getA() { await wait(100); return "A"; }\nasync function getB() { await wait(100); return "B"; }\n\n' }),
      P.out("Timers run later, even with 0ms. Run this first and look at the order. Then change it so it prints `first`, `second`, `third`.", ["first", "second", "third"], { starter: 'setTimeout(() => console.log("second"), 0);\nconsole.log("first");\nconsole.log("third");\n' }),
      P.fn("`flaky()` fails the first 2 times, then works. Write `async function tryThree()` that calls it up to 3 times, returning the result as soon as it works, or `\"gave up\"` if all 3 fail.", "tryThree", [[[], "ok"]], { async: true, starter: 'let calls = 0;\nasync function flaky() {\n  calls++;\n  if (calls < 3) throw new Error("fail");\n  return "ok";\n}\n\n' }),
    ],
    /* ---------------- Think like an engineer ---------------- */
    debugging: [
      P.fn("This should add up the prices, but it returns `NaN`. Find the bug and fix it.", "total", [[[[{ price: 2 }, { price: 3 }]], 5], [[[]], 0]], { starter: "function total(items) {\n  let sum;\n  for (const it of items) sum += it.price;\n  return sum;\n}\n" }),
      P.fn("This crashes with a ReferenceError. Read the error and fix it.", "greet", [[["Ana"], "Hi, Ana"]], { starter: 'function greet(name) {\n  return "Hi, " + nme;\n}\n' }),
      P.fn("`isEven` gives the wrong answers. Fix the logic.", "isEven", [[[4], true], [[7], false], [[0], true]], { starter: "function isEven(n) {\n  return n % 2 === 1;\n}\n" }),
      P.fn("This always misses the last number. Find the off-by-one bug.", "sumAll", [[[[1, 2, 3]], 6], [[[5]], 5]], { starter: "function sumAll(nums) {\n  let t = 0;\n  for (let i = 0; i < nums.length - 1; i++) t += nums[i];\n  return t;\n}\n" }),
      P.fn("This crashes with a TypeError when a user has no address. Make it return `\"no address\"` in that case.", "city", [[[{ address: { city: "Cebu" } }], "Cebu"], [[{ name: "Bo" }], "no address"]], { starter: "function city(user) {\n  return user.address.city;\n}\n" }),
      P.fn("Everyone is an admin here. There's a classic `=` vs `===` bug. Fix it.", "isAdmin", [[["user"], false], [["admin"], true]], { starter: 'function isAdmin(role) {\n  if (role = "admin") return true;\n  return false;\n}\n' }),
      P.fn("`average([2, 4])` returns 12 instead of 3. Add a `console.log` inside the loop to see what `t` really is, then fix it.", "average", [[[[2, 4]], 3], [[[1, 2, 3]], 2]], { starter: 'function average(nums) {\n  let t = "";\n  for (const n of nums) t += n;\n  return t / nums.length;\n}\n' }),
    ],
    breakdown: [
      P.fn("Write `capitalizeWords(str)` that capitalizes the first letter of every word. Plan it first: split into words, fix each one, join them back.", "capitalizeWords", [[["hello world"], "Hello World"], [["a"], "A"]]),
      P.fn("Write `acronym(phrase)` that makes an uppercase acronym from the first letters.", "acronym", [[["as soon as possible"], "ASAP"], [["laugh out loud"], "LOL"]]),
      P.fn("Write `isAnagram(a, b)`: true if both words use exactly the same letters, ignoring capitals. Plan: lowercase, split, `.sort()`, join, compare.", "isAnagram", [[["listen", "Silent"], true], [["cat", "car"], false]]),
      P.fn("Write `compress(str)` that counts runs of the same letter: `\"aaabbc\"` becomes `\"a3b2c1\"`.", "compress", [[["aaabbc"], "a3b2c1"], [["x"], "x1"], [[""], ""]]),
      P.fn("Write `secondLargest(nums)` that returns the second-biggest different number.", "secondLargest", [[[[5, 1, 9, 7]], 7], [[[4, 4, 2]], 2]]),
      P.fn("Write `caesar(str, shift)`: move each lowercase letter `shift` places down the alphabet, wrapping from z back to a. Leave other characters alone.", "caesar", [[["abc", 1], "bcd"], [["xyz", 2], "zab"], [["hi there", 1], "ij uifsf"]]),
      P.fn("Write `passwordProblems(pw)` that returns a list of problems, in this order: `\"too short\"` (under 8 characters), `\"needs a number\"`, `\"needs a capital\"`. Return `[]` if it's fine.", "passwordProblems", [[["abc"], ["too short", "needs a number", "needs a capital"]], [["Password1"], []], [["password1"], ["needs a capital"]]]),
    ],
    bigo: [
      P.fn("Write `hasPairSum(nums, target)`: true if any two different numbers add up to `target`. Use a Set to do it in one loop.", "hasPairSum", [[[[1, 4, 6], 10], true], [[[1, 2], 10], false], [[[5], 10], false]]),
      P.fn("Write `firstRepeat(str)` that returns the first character that shows up a second time, or `null`. Use a Set.", "firstRepeat", [[["abca"], "a"], [["abcb"], "b"], [["abc"], null]]),
      P.fn("Write `removeDuplicates(nums)` that keeps the first of each number, in order. Use a Set to remember what you've seen.", "removeDuplicates", [[[[1, 2, 1, 3, 2]], [1, 2, 3]], [[[]], []]]),
      P.fn("Write `commonItems(a, b)` that returns the items of `a` that are also in `b`. Put `b` in a Set first so each check is instant.", "commonItems", [[[[1, 2, 3], [2, 3, 4]], [2, 3]], [[[1], [2]], []]]),
      P.fn("Write `mostFrequent(nums)` that returns the number that shows up most, in one pass with a Map or object.", "mostFrequent", [[[[3, 1, 3, 2, 3, 1]], 3], [[[7]], 7]]),
      P.raw("This `includesAll(big, small)` works, but it's slow: a loop inside a loop. Rewrite it with a Set so it stays fast on big lists.", [
        { desc: "includesAll([1,2,3], [3,1]) is true", fn: has("includesAll") + "return ex.includesAll([1, 2, 3], [3, 1]) === true;" },
        { desc: "includesAll([1,2], [5]) is false", fn: "return ex.includesAll([1, 2], [5]) === false;" },
        { desc: "Fast on 20,000 items", fn: "const big = Array.from({ length: 20000 }, (_, i) => i); const t = Date.now(); ex.includesAll(big, big.slice().reverse()); const ms = Date.now() - t; return ms < 120 || \"Took \" + ms + \"ms. Use a Set\";" }],
        { exports: ["includesAll"], starter: "function includesAll(big, small) {\n  for (const x of small) {\n    let found = false;\n    for (const y of big) if (x === y) found = true;\n    if (!found) return false;\n  }\n  return true;\n}\n" }),
      P.fn("Count the work: write `steps(n)` that returns how many times the inner line runs in a loop inside a loop, both going up to `n`. That's why nested loops are O(n²).", "steps", [[[3], 9], [[10], 100]]),
    ],
  };
  window.PRACTICE_HELPERS = P;
})();
