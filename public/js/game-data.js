/**
 * CodeBuddy Game Data:
 * - Buddy's random & contextual dialogues
 * - PC 1: 6 Python Chapters with multi-slide lessons + long quizzes (difficulty scales with XP)
 * - PC 2: Tiered Debugging Challenges (Tier 1 Novice -> Tier 2 Intermediate -> Tier 3 Expert)
 * - PC 3: Tiered Cyber Attacks (Longer Python code + extended timers, scaling with XP)
 */
(function (global) {
  'use strict';

  const RANDOM_DIALOGUES = [
    "Hey! Ready to write some Python?",
    "Psst... I think Computer 3 has something interesting.",
    "Don't forget your semicolons! Just kidding, Python doesn't need them!",
    "You're getting better at this!",
    "Beep boop! My circuits are proud of you!",
    "Walk up to PC 1 for Python Chapters, PC 2 for Debugging, or PC 3 for an Event!",
    "Pro tip: Hold Shift while walking to sprint around the office!",
    "As your XP grows, quizzes, bugs, and cyber attacks get tougher!",
    "Remember: Indentation matters in Python. Keep those 4 spaces tidy!",
    "Have you checked out PC 2? Bugs are hiding in the code!"
  ];

  // Helper to get difficulty tier from player XP
  function getTierFromXP(xp) {
    if (xp >= 800) return 3; // Expert
    if (xp >= 300) return 2; // Intermediate
    return 1;                // Novice
  }

  function getTierLabel(tier) {
    if (tier === 3) return '🔥 Expert';
    if (tier === 2) return '⚡ Intermediate';
    return '🌱 Novice';
  }

  const CHAPTERS = [
    {
      id: 'ch1-basics',
      chapterNum: 1,
      title: 'Ch 1: Basics & Variables',
      xp: 150,
      slides: [
        {
          heading: 'Variables & Dynamic Typing',
          text: 'Variables store data without needing explicit type declarations. Python infers the type automatically.',
          code: 'name = "Buddy"\nlevel = 1\nbattery = 98.5\nis_online = True'
        },
        {
          heading: 'Strings & f-Strings',
          text: 'Use f-strings (f"...") to embed variables and expressions directly inside text.',
          code: 'xp = 120\nprint(f"{name} has {xp} XP and {battery}% power!")'
        },
        {
          heading: 'Type Casting & Input',
          text: 'Use int(), float(), str(), and bool() to convert between types safely.',
          code: 'raw = "42"\nnum = int(raw) + 8\nprint(type(num), num)  # <class \'int\'> 50'
        },
        {
          heading: 'String Slicing',
          text: 'Strings are sequences! Use [start:stop:step] to slice substrings.',
          code: 'word = "CodeBuddy"\nprint(word[0:4])   # Code\nprint(word[::-1])  # ydduBedoC'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which line correctly creates a string variable in Python?',
          options: ['var name = "Buddy"', 'name = "Buddy"', 'string name := "Buddy"', 'let name = "Buddy"'],
          answerIndex: 1,
          explanation: 'Python assigns variables directly with = and no type keyword.'
        },
        {
          tier: 1,
          question: 'What is the output of `print(type(3.14))`?',
          options: ["<class 'int'>", "<class 'decimal'>", "<class 'float'>", "<class 'str'>"],
          answerIndex: 2,
          explanation: 'Numbers with a decimal point are floats in Python.'
        },
        {
          tier: 1,
          question: 'How do you convert the string `"25"` into an integer?',
          options: ['toInt("25")', 'int("25")', 'parseInt("25")', 'number("25")'],
          answerIndex: 1,
          explanation: 'int() converts a numeric string into an integer.'
        },
        {
          tier: 1,
          question: 'What does `f"HP: {2 + 1}"` evaluate to?',
          options: ['"HP: {2 + 1}"', '"HP: 3"', 'SyntaxError', '"HP: 21"'],
          answerIndex: 1,
          explanation: 'f-strings evaluate Python expressions inside curly braces {}.'
        },
        {
          tier: 2,
          question: 'What does `"Python"[1:4]` return?',
          options: ['"Pyt"', '"yth"', '"ytho"', '"tho"'],
          answerIndex: 1,
          explanation: 'Slicing [1:4] starts at index 1 ("y") and stops before index 4 ("o"), giving "yth".'
        },
        {
          tier: 3,
          question: 'What is the output of `print(bool("False"))`?',
          options: ['False', 'True', 'None', 'ValueError'],
          answerIndex: 1,
          explanation: 'Any non-empty string (even "False") is truthy in Python!'
        }
      ]
    },
    {
      id: 'ch2-control',
      chapterNum: 2,
      title: 'Ch 2: Control Flow & Logic',
      xp: 170,
      slides: [
        {
          heading: 'If, Elif, and Else',
          text: 'Branch your code using if, elif, and else. Remember the colon : and 4-space indentation!',
          code: 'hp = 2\nif hp == 3:\n    print("Full HP")\nelif hp > 0:\n    print("Keep going!")\nelse:\n    print("Reboot needed")'
        },
        {
          heading: 'Logical Operators',
          text: 'Combine conditions with `and`, `or`, and `not` (not && or ||).',
          code: 'has_key = True\nis_admin = False\nif has_key and not is_admin:\n    print("Standard access")'
        },
        {
          heading: 'Ternary Expressions',
          text: 'Write compact single-line conditionals with `A if condition else B`.',
          code: 'score = 85\nrank = "Pro" if score >= 80 else "Rookie"'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which operator checks if two values are equal in Python?',
          options: ['=', '===', '==', '!='],
          answerIndex: 2,
          explanation: '== tests equality, while = assigns a value.'
        },
        {
          tier: 1,
          question: 'What keyword is used for "else if" in Python?',
          options: ['elseif', 'else if', 'elif', 'otherwise'],
          answerIndex: 2,
          explanation: 'Python shortens "else if" to elif.'
        },
        {
          tier: 1,
          question: 'Which logical operator returns True only if BOTH conditions are True?',
          options: ['&&', 'and', 'or', 'both'],
          answerIndex: 1,
          explanation: 'Python uses the English word `and`.'
        },
        {
          tier: 2,
          question: 'What does `10 < 20 and 5 == 6 or True` evaluate to?',
          options: ['False', 'True', 'None', 'SyntaxError'],
          answerIndex: 1,
          explanation: '`and` binds tighter than `or`: (True and False) or True -> False or True -> True.'
        },
        {
          tier: 3,
          question: 'What does `x = [] or "default"` assign to `x`?',
          options: ['[]', 'True', '"default"', 'False'],
          answerIndex: 2,
          explanation: 'Empty list [] is falsy, so `or` short-circuits and returns the second operand "default".'
        }
      ]
    },
    {
      id: 'ch3-loops',
      chapterNum: 3,
      title: 'Ch 3: Loops & Iteration',
      xp: 180,
      slides: [
        {
          heading: 'For Loops & range()',
          text: 'Use `for` with `range(start, stop, step)` to repeat actions cleanly.',
          code: 'for i in range(1, 6, 2):\n    print(i)  # 1, 3, 5'
        },
        {
          heading: 'While, Break & Continue',
          text: '`break` exits a loop early; `continue` skips to the next iteration.',
          code: 'for n in range(5):\n    if n == 2:\n        continue\n    if n == 4:\n        break\n    print(n)  # 0, 1, 3'
        },
        {
          heading: 'Enumerate & Zip',
          text: 'Use `enumerate()` to get both index and value, and `zip()` to loop two lists together.',
          code: 'pcs = ["PC1", "PC2"]\nfor idx, pc in enumerate(pcs, start=1):\n    print(idx, pc)'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'How many times does `for i in range(4):` run?',
          options: ['3 times', '4 times', '5 times', 'Forever'],
          answerIndex: 1,
          explanation: 'range(4) yields 0, 1, 2, 3 — 4 iterations.'
        },
        {
          tier: 1,
          question: 'Which keyword immediately exits a loop?',
          options: ['stop', 'exit', 'break', 'return'],
          answerIndex: 2,
          explanation: '`break` terminates the nearest enclosing loop.'
        },
        {
          tier: 1,
          question: 'Which keyword skips the rest of the current iteration and jumps to the next?',
          options: ['skip', 'next', 'pass', 'continue'],
          answerIndex: 3,
          explanation: '`continue` jumps straight to the next loop iteration.'
        },
        {
          tier: 2,
          question: 'What numbers does `list(range(10, 4, -2))` produce?',
          options: ['[10, 8, 6, 4]', '[10, 8, 6]', '[10, 9, 8, 7, 6, 5]', '[]'],
          answerIndex: 1,
          explanation: 'Stop value 4 is exclusive, so stepping by -2 gives 10, 8, 6.'
        },
        {
          tier: 3,
          question: 'When does an `else:` block attached to a `for` loop execute?',
          options: [
            'Always after the loop',
            'Only if the loop finished normally without hitting `break`',
            'Only if the loop hit `break`',
            'Python does not allow `else` on loops'
          ],
          answerIndex: 1,
          explanation: 'A `for ... else:` block runs only when the loop completes without a `break`.'
        }
      ]
    },
    {
      id: 'ch4-functions',
      chapterNum: 4,
      title: 'Ch 4: Functions & Scope',
      xp: 200,
      slides: [
        {
          heading: 'Defining Functions with def',
          text: 'Functions bundle reusable logic. Use `return` to send a value back to the caller.',
          code: 'def power_up(xp, mult=2):\n    return xp * mult\n\nprint(power_up(50))'
        },
        {
          heading: '*args and **kwargs',
          text: '`*args` collects extra positional arguments as a tuple; `**kwargs` collects keyword arguments as a dict.',
          code: 'def log_all(*args, **kwargs):\n    print(args, kwargs)'
        },
        {
          heading: 'Lambda & Scope',
          text: 'Use `lambda` for quick one-line functions. Avoid mutable default arguments like `def f(x=[]):`!',
          code: 'square = lambda x: x * x\nprint(square(6))  # 36'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'What keyword defines a function in Python?',
          options: ['function', 'def', 'fn', 'define'],
          answerIndex: 1,
          explanation: 'Functions are defined with `def`.'
        },
        {
          tier: 1,
          question: 'What does a function return if it has no `return` statement?',
          options: ['0', 'False', 'None', 'undefined'],
          answerIndex: 2,
          explanation: 'Python functions implicitly return `None`.'
        },
        {
          tier: 2,
          question: 'What is the type of `args` inside `def f(*args):`?',
          options: ['list', 'tuple', 'dict', 'set'],
          answerIndex: 1,
          explanation: '`*args` packs positional arguments into a tuple.'
        },
        {
          tier: 2,
          question: 'What does `(lambda x, y=3: x + y)(4)` return?',
          options: ['7', '12', '4', 'TypeError'],
          answerIndex: 0,
          explanation: 'x=4 and default y=3, so 4 + 3 = 7.'
        },
        {
          tier: 3,
          question: 'Why is `def add_item(item, box=[]):` considered a classic Python pitfall?',
          options: [
            'Lists cannot be default parameters',
            'The same list object is shared across all calls that omit `box`',
            'It causes a SyntaxError in Python 3',
            'It converts `box` into a tuple'
          ],
          answerIndex: 1,
          explanation: 'Default argument values are evaluated once at function definition time, so a mutable default list persists across calls!'
        }
      ]
    },
    {
      id: 'ch5-structures',
      chapterNum: 5,
      title: 'Ch 5: Lists, Dicts & Sets',
      xp: 220,
      slides: [
        {
          heading: 'Lists & List Comprehensions',
          text: 'Lists are ordered & mutable. Comprehensions build new lists in one readable line!',
          code: 'nums = [1, 2, 3, 4]\nevens = [n * 2 for n in nums if n % 2 == 0]'
        },
        {
          heading: 'Dictionaries',
          text: 'Dictionaries map keys to values. Use `.get(key, default)` to avoid KeyError!',
          code: 'buddy = {"name": "Bit", "hp": 3}\nprint(buddy.get("gems", 0))'
        },
        {
          heading: 'Tuples & Sets',
          text: 'Tuples `()` are immutable; Sets `{}` store unique items with fast membership checks.',
          code: 'unique = set([1, 2, 2, 3])  # {1, 2, 3}'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which method adds a single item to the end of a list?',
          options: ['.push()', '.add()', '.append()', '.insertEnd()'],
          answerIndex: 2,
          explanation: 'Lists use `.append(item)`.'
        },
        {
          tier: 1,
          question: 'How do you safely read a key from a dict without raising KeyError if missing?',
          options: ['d.find("k")', 'd.get("k", 0)', 'd["k"]?', 'd.safe("k")'],
          answerIndex: 1,
          explanation: '`d.get(key, default)` returns `default` if the key is absent.'
        },
        {
          tier: 2,
          question: 'What does `[x**2 for x in range(3)]` produce?',
          options: ['[1, 4, 9]', '[0, 1, 4]', '[0, 1, 4, 9]', '(0, 1, 4)'],
          answerIndex: 1,
          explanation: 'range(3) is 0, 1, 2 -> squared is [0, 1, 4].'
        },
        {
          tier: 2,
          question: 'What is `len({1, 2, 2, 3, 3, 3})`?',
          options: ['6', '3', '1', 'TypeError'],
          answerIndex: 1,
          explanation: 'Sets automatically deduplicate elements, leaving {1, 2, 3}.'
        },
        {
          tier: 3,
          question: 'What happens if `a = [1, 2]; b = a; b.append(3)` is executed?',
          options: [
            '`a` stays [1, 2] and `b` is [1, 2, 3]',
            'Both `a` and `b` become [1, 2, 3]',
            'TypeError: lists cannot be aliased',
            '`a` becomes [3]'
          ],
          answerIndex: 1,
          explanation: '`b = a` copies the reference, not the list. Use `a.copy()` for a shallow copy.'
        }
      ]
    },
    {
      id: 'ch6-oop',
      chapterNum: 6,
      title: 'Ch 6: OOP & Exceptions',
      xp: 250,
      slides: [
        {
          heading: 'Classes & __init__',
          text: 'Classes are blueprints for objects. `__init__` initializes each instance using `self`.',
          code: 'class Robot:\n    def __init__(self, name):\n        self.name = name\n    def greet(self):\n        return f"Beep! I am {self.name}"'
        },
        {
          heading: 'Handling Errors with try / except',
          text: 'Catch runtime errors gracefully with `try`, `except`, `else`, and `finally`.',
          code: 'try:\n    val = int("abc")\nexcept ValueError:\n    print("Invalid number!")'
        },
        {
          heading: 'Context Managers (with)',
          text: 'Use `with open(...)` to automatically close files even if an exception occurs.',
          code: 'with open("log.txt", "w") as f:\n    f.write("System OK")'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'What is the conventional name of the first parameter in a class method?',
          options: ['this', 'me', 'self', 'cls'],
          answerIndex: 2,
          explanation: 'Instance methods in Python take `self` as their first parameter.'
        },
        {
          tier: 1,
          question: 'Which special method runs automatically when creating a new class instance?',
          options: ['__start__', '__new_obj__', '__init__', '__construct__'],
          answerIndex: 2,
          explanation: '`__init__` is the initializer method in Python classes.'
        },
        {
          tier: 2,
          question: 'Which block ALWAYS runs in a try/except structure, whether an error occurred or not?',
          options: ['else', 'always', 'finally', 'ensure'],
          answerIndex: 2,
          explanation: 'The `finally` block always executes.'
        },
        {
          tier: 2,
          question: 'Why use `with open("data.txt") as f:` instead of just `open()`?',
          options: [
            'It makes the file read-only',
            'It automatically closes the file when the block exits',
            'It encrypts the file',
            'It converts the file to JSON'
          ],
          answerIndex: 1,
          explanation: 'The `with` context manager guarantees the file is closed automatically.'
        },
        {
          tier: 3,
          question: 'If `class Child(Parent):` overrides `__init__`, how do you run `Parent.__init__`?',
          options: [
            'parent.init()',
            'super().__init__()',
            'base.__init__(self)',
            'Parent.start()'
          ],
          answerIndex: 1,
          explanation: '`super().__init__()` delegates initialization to the parent class.'
        }
      ]
    }
  ];

  const DEBUG_CHALLENGES = [
    // TIER 1 (Novice)
    {
      tier: 1,
      type: 'fill-blank',
      title: 'Fill in the Missing Keyword',
      prompt: 'Complete the function definition so it works in Python:',
      codeParts: ['', ' say_hi(name):\n    print("Hi " + name)'],
      answer: 'def',
      hint: 'Functions in Python start with a 3-letter keyword.',
      xp: 90
    },
    {
      tier: 1,
      type: 'fill-blank',
      title: 'Fill in the Loop Function',
      prompt: 'Complete the for-loop to print numbers 0 through 4:',
      codeParts: ['for i in ', '(5):\n    print(i)'],
      answer: 'range',
      hint: 'Built-in Python function that generates a sequence of numbers.',
      xp: 90
    },
    {
      tier: 1,
      type: 'find-error',
      title: 'Find & Fix the Bug!',
      prompt: 'This Python code has a syntax bug! Which fix makes it run?',
      buggyCode: '1 | name = "Buddy"\n2 | if name == "Buddy"\n3 |     print("Ready!")',
      options: [
        'Line 2: Add a colon (:) at the end -> if name == "Buddy":',
        'Line 1: Replace = with ==',
        'Line 3: Remove indentation before print',
        'Line 3: Add a semicolon ; at the end'
      ],
      answerIndex: 0,
      hint: 'Every if statement header in Python must end with a colon.',
      xp: 100
    },
    // TIER 2 (Intermediate)
    {
      tier: 2,
      type: 'fill-blank',
      title: 'Safe Dictionary Lookup',
      prompt: 'Fill in the dict method that returns 0 if "gems" is not found:',
      codeParts: ['stats = {"xp": 400}\ngems = stats.', '("gems", 0)'],
      answer: 'get',
      hint: 'A 3-letter dictionary method that avoids KeyError.',
      xp: 130
    },
    {
      tier: 2,
      type: 'fill-blank',
      title: 'Handle ValueError Gracefully',
      prompt: 'Fill in the keyword to catch the ValueError exception:',
      codeParts: ['try:\n    n = int("abc")\n', ' ValueError:\n    n = 0'],
      answer: 'except',
      hint: 'Python uses try / ______ instead of catch.',
      xp: 130
    },
    {
      tier: 2,
      type: 'find-error',
      title: 'Fix the TypeError!',
      prompt: 'Why will this code crash with a TypeError?',
      buggyCode: '1 | score = 100\n2 | msg = "Score: " + score\n3 | print(msg)',
      options: [
        'Line 1: score cannot be 100',
        'Line 2: Convert score to string -> "Score: " + str(score)',
        'Line 3: print() only accepts numbers',
        'Line 2: Use - instead of +'
      ],
      answerIndex: 1,
      hint: 'Python cannot concatenate a str and an int directly without str().',
      xp: 140
    },
    {
      tier: 2,
      type: 'find-error',
      title: 'Infinite Loop Trap!',
      prompt: 'Why does this while loop run forever?',
      buggyCode: '1 | count = 3\n2 | while count > 0:\n3 |     print(count)\n4 |     count += 1',
      options: [
        'Line 2: Should be while count < 0:',
        'Line 4: Change count += 1 to count -= 1',
        'Line 1: count must start at 0',
        'Line 3: print() stops loops'
      ],
      answerIndex: 1,
      hint: 'count is increasing instead of counting down toward 0!',
      xp: 140
    },
    // TIER 3 (Expert)
    {
      tier: 3,
      type: 'fill-blank',
      title: 'Call Parent Initializer',
      prompt: 'Fill in the built-in function to call the parent class __init__:',
      codeParts: ['class Bot(Machine):\n    def __init__(self, id):\n        ', '().__init__(id)'],
      answer: 'super',
      hint: 'Returns a proxy object delegating method calls to the parent class.',
      xp: 180
    },
    {
      tier: 3,
      type: 'fill-blank',
      title: 'Avoid Aliasing Bug',
      prompt: 'Fill in the list method so `backup` is an independent shallow copy:',
      codeParts: ['scores = [10, 20, 30]\nbackup = scores.', '()\nbackup.append(99)'],
      answer: 'copy',
      hint: '4-letter method on lists that creates a shallow copy.',
      xp: 180
    },
    {
      tier: 3,
      type: 'find-error',
      title: 'Mutable Default Argument Bug!',
      prompt: 'Calling `add_log("a")` then `add_log("b")` returns `["a", "b"]` instead of `["b"]`. Why?',
      buggyCode: '1 | def add_log(msg, logs=[]):\n2 |     logs.append(msg)\n3 |     return logs',
      options: [
        'Line 1: Default `logs=[]` is shared across calls; use `logs=None` and initialize inside',
        'Line 2: append() mutates strings instead of lists',
        'Line 3: return logs creates a global variable',
        'Line 1: Python does not allow default parameters'
      ],
      answerIndex: 0,
      hint: 'Mutable default arguments are evaluated once when `def` runs, not per call.',
      xp: 200
    },
    {
      tier: 3,
      type: 'find-error',
      title: 'UnboundLocalError!',
      prompt: 'Why does calling `bump()` raise `UnboundLocalError`?',
      buggyCode: '1 | xp = 10\n2 | def bump():\n3 |     xp += 5\n4 |     return xp',
      options: [
        'Line 1: xp must be inside the function',
        'Line 3: Assigning to `xp` makes it local; add `global xp` or pass `xp` as a parameter',
        'Line 4: You cannot return a global variable',
        'Line 2: Missing `self` parameter'
      ],
      answerIndex: 1,
      hint: 'In Python, `xp += 5` inside a function marks `xp` as a local variable before reading it.',
      xp: 200
    }
  ];

  const CYBER_ATTACKS = [
    // TIER 1 (Novice - longer than before, 20-23s)
    {
      tier: 1,
      title: 'Cyber Attack!',
      description: 'A suspicious script is scanning your files! Type the full defense command before time runs out!',
      targetCode: 'if threat == True: print("System Safe!")',
      timeLimit: 22,
      xp: 140
    },
    {
      tier: 1,
      title: 'Firewall Breach!',
      description: 'A rogue trojan is probing port 8080! Lock down the firewall fast!',
      targetCode: 'firewall.block("trojan", port=8080)',
      timeLimit: 22,
      xp: 150
    },
    {
      tier: 1,
      title: 'Phishing Shield!',
      description: 'Filter out malicious links from the inbox before the timer hits zero!',
      targetCode: 'safe_links = [u for u in urls if "https" in u]',
      timeLimit: 25,
      xp: 160
    },
    // TIER 2 (Intermediate - longer, 25-28s)
    {
      tier: 2,
      title: 'Brute-Force Defense!',
      description: 'An attacker is guessing passwords! Deploy the rate-limiter function!',
      targetCode: 'def lock_account(user, tries): return tries >= 3',
      timeLimit: 26,
      xp: 190
    },
    {
      tier: 2,
      title: 'Data Encryption Alert!',
      description: 'Encrypt the office database keys before the hacker intercepts them!',
      targetCode: 'tokens = {k: hash(v) for k, v in secrets.items()}',
      timeLimit: 28,
      xp: 200
    },
    {
      tier: 2,
      title: 'Malware Quarantine!',
      description: 'Wrap the risky file parser inside a safe try/except handler!',
      targetCode: 'try: scan(file) except MalwareError: quarantine()',
      timeLimit: 28,
      xp: 210
    },
    // TIER 3 (Expert - long multi-part Python, 30-34s)
    {
      tier: 3,
      title: 'CRITICAL: Zero-Day Exploit!',
      description: 'High-XP Alert! Patch the authentication middleware with a lambda & filter!',
      targetCode: 'verified = list(filter(lambda u: u.is_admin and u.token, users))',
      timeLimit: 32,
      xp: 260
    },
    {
      tier: 3,
      title: 'CRITICAL: Kernel Intrusion!',
      description: 'High-XP Alert! Sanitize and encrypt all active session payloads!',
      targetCode: 'def defend(pkts): return [p.strip().lower() for p in pkts if p.safe]',
      timeLimit: 34,
      xp: 280
    },
    {
      tier: 3,
      title: 'CRITICAL: Ransomware Lockdown!',
      description: 'High-XP Alert! Execute the emergency backup & key rotation command!',
      targetCode: 'with open("vault.key", "w") as f: f.write(rotate_keys(4096))',
      timeLimit: 32,
      xp: 270
    }
  ];

  const PHP_CHAPTERS = [
    {
      id: 'php-ch1-basics',
      chapterNum: 1,
      title: 'PHP Ch 1: Syntax & $Variables',
      xp: 220,
      slides: [
        {
          heading: 'PHP Tags & Semicolons',
          text: 'PHP code lives inside <?php ... ?> tags. Every statement ends with a semicolon ; and variables always start with $!',
          code: '<?php\n$name = "Buddy";\n$level = 20;\necho "Hello, " . $name;\n?>'
        },
        {
          heading: 'String Concatenation & Interpolation',
          text: 'Use a dot (.) to join strings, or double quotes "..." to embed $variables directly.',
          code: '$xp = 500;\necho "Total XP: $xp";\necho "Hi " . $name;'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which symbol must prefix every variable name in PHP?',
          options: ['@', '$', '#', '&'],
          answerIndex: 1,
          explanation: 'All PHP variables start with a dollar sign ($), e.g. $score = 10.'
        },
        {
          tier: 1,
          question: 'Which operator concatenates two strings in PHP?',
          options: ['+', '&', '.', '::'],
          answerIndex: 2,
          explanation: 'PHP uses the dot (.) operator to concatenate strings.'
        },
        {
          tier: 2,
          question: 'What is required at the end of every PHP statement?',
          options: [':', ';', '.', 'end'],
          answerIndex: 1,
          explanation: 'PHP statements must end with a semicolon (;).'
        },
        {
          tier: 2,
          question: 'What does `echo "Score: $x";` output if `$x = 15`?',
          options: ['Score: $x', 'Score: 15', 'SyntaxError', '15'],
          answerIndex: 1,
          explanation: 'Double-quoted strings in PHP interpolate variables like $x.'
        },
        {
          tier: 3,
          question: 'What is the difference between `==` and `===` in PHP?',
          options: [
            'No difference',
            '`===` checks both value AND data type',
            '`==` is only for strings',
            '`===` assigns a constant'
          ],
          answerIndex: 1,
          explanation: '`===` (strict equality) checks both value and type without type juggling.'
        }
      ]
    },
    {
      id: 'php-ch2-arrays-loops',
      chapterNum: 2,
      title: 'PHP Ch 2: Arrays & Foreach',
      xp: 240,
      slides: [
        {
          heading: 'Indexed & Associative Arrays',
          text: 'PHP arrays can hold lists or key => value pairs using [...] or array(...).',
          code: '$tools = ["wrench", "scanner"];\n$bot = ["name" => "Buddy", "hp" => 3];\necho $bot["name"];'
        },
        {
          heading: 'Looping with foreach',
          text: 'Use `foreach ($arr as $val)` or `foreach ($arr as $k => $v)` to iterate cleanly.',
          code: 'foreach ($tools as $tool) {\n    echo $tool . "\\n";\n}'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which arrow syntax maps keys to values in a PHP associative array?',
          options: [':', '->', '=>', '::'],
          answerIndex: 2,
          explanation: 'Associative arrays use `=>`, e.g. `["name" => "Buddy"]`.'
        },
        {
          tier: 1,
          question: 'Which loop is designed specifically for iterating over PHP arrays?',
          options: ['forEachIn', 'foreach', 'loop', 'each'],
          answerIndex: 1,
          explanation: 'PHP uses `foreach ($array as $item)`.'
        },
        {
          tier: 2,
          question: 'Which function returns the number of elements in a PHP array?',
          options: ['len($arr)', 'size($arr)', 'count($arr)', '$arr.length'],
          answerIndex: 2,
          explanation: 'Use `count($arr)` in PHP.'
        },
        {
          tier: 2,
          question: 'How do you append `"laser"` to `$tools` in PHP?',
          options: ['$tools.append("laser");', '$tools[] = "laser";', 'add($tools, "laser");', '$tools += "laser";'],
          answerIndex: 1,
          explanation: '`$tools[] = "laser";` (or `array_push`) appends to an array.'
        },
        {
          tier: 3,
          question: 'What does `isset($arr["key"])` return if `$arr["key"] = null`?',
          options: ['true', 'false', 'null', 'Warning'],
          answerIndex: 1,
          explanation: '`isset()` returns false when a key is missing OR its value is `null`.'
        }
      ]
    },
    {
      id: 'php-ch3-functions-oop',
      chapterNum: 3,
      title: 'PHP Ch 3: Functions, OOP & $_POST',
      xp: 260,
      slides: [
        {
          heading: 'Functions & Classes',
          text: 'PHP uses `function` to define functions, and `->` to access object properties/methods via `$this`.',
          code: 'class Robot {\n    public $name = "Buddy";\n    function greet() {\n        return "Hi, " . $this->name;\n    }\n}'
        },
        {
          heading: 'Superglobals ($_GET & $_POST)',
          text: 'Web forms send data to PHP in `$_POST` or `$_GET` associative arrays. Always sanitize output with `htmlspecialchars()`!',
          code: '$user = htmlspecialchars($_POST["email"] ?? "");'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which keyword defines a function in PHP?',
          options: ['def', 'fn', 'function', 'func'],
          answerIndex: 2,
          explanation: 'PHP functions are declared with `function`.'
        },
        {
          tier: 1,
          question: 'Which operator accesses a method on a PHP object instance?',
          options: ['.', '->', '=>', '::'],
          answerIndex: 1,
          explanation: 'PHP uses the single arrow `->`, e.g. `$bot->greet()`.'
        },
        {
          tier: 2,
          question: 'Inside a PHP class method, what variable refers to the current object?',
          options: ['self', 'this', '$this', 'me'],
          answerIndex: 2,
          explanation: 'PHP uses `$this` inside instance methods.'
        },
        {
          tier: 2,
          question: 'Which superglobal holds form data submitted via HTTP POST?',
          options: ['$_FORM', '$_POST', '$POST', '$_REQUEST_BODY'],
          answerIndex: 1,
          explanation: '`$_POST` contains HTTP POST form fields.'
        },
        {
          tier: 3,
          question: 'What does `??` (null coalescing operator) do in `$x = $_GET["id"] ?? 1;`?',
          options: [
            'Divides by 1',
            'Returns 1 if `$_GET["id"]` is not set or is null',
            'Throws an exception if null',
            'Converts string to boolean'
          ],
          answerIndex: 1,
          explanation: '`??` returns the left operand if it exists and is not null, otherwise the right operand.'
        }
      ]
    }
  ];

  // Office 2 PC 2: Bug Hunt - User finds the hidden error and types the fix/error
  const PHP_BUG_HUNTS = [
    {
      title: 'Missing Variable Prefix',
      prompt: 'Find the error in this PHP code and type the corrected variable name (with its symbol):',
      code: '<?php\nname = "Buddy";\necho $name;',
      acceptedAnswers: ['$name', '$name = "Buddy";'],
      hint: 'Every variable in PHP must start with a $ sign.',
      xp: 160
    },
    {
      title: 'Missing Semicolon',
      prompt: 'Spot the syntax error on Line 2 and type the character missing at the end of the line:',
      code: '<?php\n$xp = 200\necho $xp;',
      acceptedAnswers: [';', '$xp = 200;'],
      hint: 'PHP statements must end with a semicolon.',
      xp: 160
    },
    {
      title: 'Wrong String Concatenation',
      prompt: 'PHP does not use + to join strings! Type the correct operator to replace + on Line 2:',
      code: '<?php\n$msg = "Hi " + "Coder";\necho $msg;',
      acceptedAnswers: ['.', '"Hi " . "Coder"'],
      hint: 'PHP uses a single dot to concatenate strings.',
      xp: 170
    },
    {
      title: 'Wrong Object Operator',
      prompt: 'Line 3 uses `.` instead of PHP’s object operator! Type the correct 2-character operator:',
      code: '<?php\n$bot = new Robot();\necho $bot.greet();',
      acceptedAnswers: ['->', '$bot->greet()'],
      hint: 'PHP accesses object methods using an arrow.',
      xp: 180
    },
    {
      title: 'Wrong Function Keyword',
      prompt: 'Someone wrote Python `def` in a PHP file! Type the correct PHP keyword to replace `def`:',
      code: '<?php\ndef sayHi() {\n    echo "Beep!";\n}',
      acceptedAnswers: ['function'],
      hint: 'It is an 8-letter keyword.',
      xp: 170
    }
  ];

  const CSHARP_CHAPTERS = [
    {
      id: 'cs-ch1-basics',
      chapterNum: 1,
      title: 'C# Ch 1: Types & Console',
      xp: 260,
      slides: [
        {
          heading: 'Strong Typing & Console.WriteLine',
          text: 'C# is strongly typed and compiled. Use Console.WriteLine() to print output and end statements with ;.',
          code: 'string name = "Buddy";\nint level = 30;\nConsole.WriteLine($"Hi {name}, Lv.{level}!");'
        },
        {
          heading: 'var & Constants',
          text: 'Use `var` for implicit typing when the compiler can infer the type, or `const` for values that never change.',
          code: 'var score = 100;\nconst double Pi = 3.14159;'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which method prints a line of text to the console in C#?',
          options: ['print()', 'echo', 'Console.WriteLine()', 'System.out.print()'],
          answerIndex: 2,
          explanation: 'C# uses `Console.WriteLine(...)` from the `System` namespace.'
        },
        {
          tier: 1,
          question: 'Which symbol marks an interpolated string in C#?',
          options: ['f"..."', '$"..."', '@"..."', '#"..."'],
          answerIndex: 1,
          explanation: 'C# string interpolation uses `$"{variable}"`.'
        },
        {
          tier: 2,
          question: 'What does `var x = 42;` declare in C#?',
          options: ['A dynamic untyped variable', 'A strongly-typed `int` inferred at compile time', 'A global string', 'A constant'],
          answerIndex: 1,
          explanation: '`var` in C# is still strongly typed—the compiler infers `int`.'
        },
        {
          tier: 2,
          question: 'Which keyword prevents a variable from ever being reassigned?',
          options: ['final', 'static', 'const', 'let'],
          answerIndex: 2,
          explanation: '`const` declares a compile-time constant in C#.'
        },
        {
          tier: 3,
          question: 'Which C# type holds true/false values?',
          options: ['boolean', 'Boolean_t', 'bool', 'bit'],
          answerIndex: 2,
          explanation: 'In C#, the alias for `System.Boolean` is `bool`.'
        }
      ]
    },
    {
      id: 'cs-ch2-loops-lists',
      chapterNum: 2,
      title: 'C# Ch 2: Loops & List<T>',
      xp: 280,
      slides: [
        {
          heading: 'Collections with List<T>',
          text: 'Use `List<string>` for dynamic lists and `.Add()` to append items.',
          code: 'var tools = new List<string> { "Laser", "Shield" };\ntools.Add("Scanner");\nforeach (var t in tools) Console.WriteLine(t);'
        },
        {
          heading: 'LINQ Queries',
          text: 'LINQ lets you filter and transform collections cleanly with `.Where()` and `.Select()`.',
          code: 'var nums = new[] { 1, 2, 3, 4 };\nvar evens = nums.Where(n => n % 2 == 0);'
        }
      ],
      quiz: [
        {
          tier: 1,
          question: 'Which method adds an item to a C# `List<T>`?',
          options: ['.append()', '.push()', '.Add()', '.insert()'],
          answerIndex: 2,
          explanation: 'C# `List<T>` uses `.Add(item)`.'
        },
        {
          tier: 1,
          question: 'Which loop iterates over every element in a `List<T>`?',
          options: ['forEachIn', 'foreach (var x in list)', 'for x in list', 'loop (list)'],
          answerIndex: 1,
          explanation: 'C# uses `foreach (var item in collection)`.'
        },
        {
          tier: 2,
          question: 'What is `=>` called in `n => n % 2 == 0`?',
          options: ['Pointer operator', 'Lambda (fat arrow) operator', 'Array map', 'Assignment'],
          answerIndex: 1,
          explanation: '`=>` defines a lambda expression in C#.'
        },
        {
          tier: 2,
          question: 'Which LINQ method filters items matching a condition?',
          options: ['.Filter()', '.Where()', '.Select()', '.FindAllBy()'],
          answerIndex: 1,
          explanation: '`.Where(predicate)` filters elements in LINQ.'
        },
        {
          tier: 3,
          question: 'Which property gives the number of elements in a `List<T>`?',
          options: ['.Length', '.Size', '.Count', '.Len()'],
          answerIndex: 2,
          explanation: 'Arrays use `.Length`, while `List<T>` uses `.Count`.'
        }
      ]
    }
  ];

  const BUG_MONSTER_CHALLENGES = [
    {
      lang: 'Python',
      question: 'Boss Attack 1: Which Python keyword creates a function?',
      options: ['function', 'def', 'fn', 'proc'],
      answerIndex: 1
    },
    {
      lang: 'PHP',
      question: 'Boss Attack 2: How do you access method `run()` on `$bot` in PHP?',
      options: ['$bot.run()', '$bot::run()', '$bot->run()', '$bot=>run()'],
      answerIndex: 2
    },
    {
      lang: 'C#',
      question: 'Boss Attack 3: How do you print `"Boom!"` in C#?',
      options: ['print("Boom!")', 'echo "Boom!";', 'Console.WriteLine("Boom!");', 'log("Boom!")'],
      answerIndex: 2
    },
    {
      lang: 'C#',
      question: 'Boss Attack 4: Which C# LINQ method transforms each item in a sequence?',
      options: ['.Map()', '.Select()', '.Transform()', '.Convert()'],
      answerIndex: 1
    },
    {
      lang: 'Python',
      question: 'Boss Attack 5: What does `[x for x in range(3)]` return?',
      options: ['[1, 2, 3]', '[0, 1, 2]', '(0, 1, 2)', '{0, 1, 2}'],
      answerIndex: 1
    }
  ];

  const SNAKE_ATTACKS = [
    { lang: 'Python', code: 'print("Freeze Snake!")', time: 16 },
    { lang: 'PHP',    code: 'echo "Shield Active!";', time: 18 },
    { lang: 'C#',     code: 'Console.WriteLine("Strike!");', time: 20 }
  ];

  const TOURNAMENT_ESSAYS = [
    {
      title: 'The Art of Clean Python Code',
      text: 'Writing clean Python code is about clarity and simplicity. When we name variables clearly and keep functions small, our programs become easy to read and debug. Indentation is not just a rule in Python; it teaches us to structure our logic like a well-organized story.'
    },
    {
      title: 'Building Dynamic Web Apps with PHP',
      text: 'PHP powers millions of websites by connecting servers, databases, and user interfaces together. Every dollar sign variable and semicolon works in harmony to process forms, protect sessions, and deliver fast responses to players around the world.'
    },
    {
      title: 'Engineering Worlds with C#',
      text: 'C# combines strong static typing with modern elegance. From object-oriented classes to powerful LINQ queries, C# helps developers build reliable games, desktop tools, and cloud services that scale smoothly without losing readability.'
    }
  ];

  global.GameData = {
    RANDOM_DIALOGUES,
    CHAPTERS,
    DEBUG_CHALLENGES,
    CYBER_ATTACKS,
    PHP_CHAPTERS,
    PHP_BUG_HUNTS,
    CSHARP_CHAPTERS,
    BUG_MONSTER_CHALLENGES,
    SNAKE_ATTACKS,
    TOURNAMENT_ESSAYS,
    getTierFromXP,
    getTierLabel
  };
})(window);
