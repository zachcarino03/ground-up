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
  const U = { for: ["for\\s*\\(", "a for loop"], wh: ["while\\s*\\(", "while"], dw: ["do\\s*\\{[\\s\\S]*\\}\\s*while\\s*\\(", "do...while"], brk: ["\\bbreak\\b", "break"], cont: ["\\bcontinue\\b", "continue"], forof: ["for\\s*\\(\\s*(const|let)\\s+\\w+\\s+of\\b", "for...of"], log: ["console\\.log", "console.log"], tmpl: ["\\$\\{", "a template literal"], sw: ["switch\\s*\\(", "a switch"] };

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
  };
  window.PRACTICE_HELPERS = P;
})();
