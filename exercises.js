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
  };
  window.PRACTICE_HELPERS = P;
})();
