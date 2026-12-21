/**
 * CodeBuddy Game Data:
 * - Buddy's random & contextual dialogues
 * - PC 1: Python Lessons + Quizzes
 * - PC 2: Debugging Challenges (Fill-in-the-blank & Find-the-Error)
 * - PC 3: Random Events (Cyber Attack Speed Typing Test)
 */
(function (global) {
  'use strict';

  const RANDOM_DIALOGUES = [
    "Hey! Ready to write some Python?",
    "Psst... I think Computer 3 has something interesting.",
    "Don't forget your semicolons! Just kidding, Python doesn't need them!",
    "You're getting better at this!",
    "Beep boop! My circuits are proud of you!",
    "Walk up to PC 1 for Python Lessons, PC 2 for Debugging, or PC 3 for an Event!",
    "Pro tip: Hold Shift while walking to sprint around the office!",
    "Remember: Indentation matters in Python. Keep those 4 spaces tidy!",
    "I ran a diagnostic on my antenna—100% ready to code!",
    "Have you checked out PC 2? Bugs are hiding in the code!"
  ];

  const LESSONS = [
    {
      id: 'variables',
      title: 'Variables & Strings',
      xp: 100,
      slides: [
        {
          heading: "Let's learn about Variables!",
          text: "A variable is a container for storing data. You create one simply by assigning a value with =.",
          code: 'name = "Buddy"\nlevel = 1\nprint(name)'
        },
        {
          heading: "Updating Variables",
          text: "You can change a variable's value anytime, or combine strings and numbers using f-strings!",
          code: 'xp = 50\nxp = xp + 50\nprint(f"Total XP: {xp}")'
        }
      ],
      quiz: {
        question: 'Which line correctly creates a string variable in Python?',
        options: [
          'var name = "Buddy"',
          'name = "Buddy"',
          'string name := "Buddy"',
          'let name = "Buddy"'
        ],
        answerIndex: 1,
        explanation: 'Python does not use var, let, or type keywords—just write name = "Buddy"!'
      }
    },
    {
      id: 'functions',
      title: 'Functions with def',
      xp: 100,
      slides: [
        {
          heading: "Reusable Code with Functions",
          text: "A function is a named block of code that runs when you call it. Use the def keyword!",
          code: 'def greet(user):\n    print("Hello, " + user)\n\ngreet("Coder")'
        },
        {
          heading: "Returning Values",
          text: "Functions can send back a result using the return statement.",
          code: 'def add(a, b):\n    return a + b\n\ntotal = add(3, 5)'
        }
      ],
      quiz: {
        question: 'What keyword is used to define a function in Python?',
        options: ['function', 'def', 'create', 'start'],
        answerIndex: 1,
        explanation: 'In Python, functions are always defined using the def keyword.'
      }
    },
    {
      id: 'conditionals',
      title: 'If / Else Decisions',
      xp: 120,
      slides: [
        {
          heading: "Making Decisions",
          text: "Use if, elif, and else to run code only when a condition is True. Don't forget the colon :!",
          code: 'hp = 3\nif hp > 0:\n    print("Buddy is ready!")\nelse:\n    print("Need reboot!")'
        },
        {
          heading: "Comparison Operators",
          text: "Use == to check if two values are equal (not single =, which assigns a value).",
          code: 'key = "python"\nif key == "python":\n    print("Access Granted!")'
        }
      ],
      quiz: {
        question: 'Which operator checks if two values are equal in Python?',
        options: ['=', '===', '==', '!='],
        answerIndex: 2,
        explanation: '== compares two values for equality, while = assigns a value to a variable.'
      }
    },
    {
      id: 'loops',
      title: 'For & While Loops',
      xp: 120,
      slides: [
        {
          heading: "Repeating with for Loops",
          text: "A for loop repeats code for each item in a sequence—like range(5) which counts 0 to 4.",
          code: 'for i in range(3):\n    print("Beep!", i)'
        },
        {
          heading: "While Loops",
          text: "A while loop keeps running as long as its condition stays True.",
          code: 'count = 3\nwhile count > 0:\n    print(count)\n    count -= 1'
        }
      ],
      quiz: {
        question: 'How many times does `for i in range(4):` run?',
        options: ['3 times', '4 times', '5 times', 'Forever'],
        answerIndex: 1,
        explanation: 'range(4) generates 0, 1, 2, 3 — which is 4 iterations!'
      }
    },
    {
      id: 'lists',
      title: 'Lists & Dictionaries',
      xp: 150,
      slides: [
        {
          heading: "Storing Collections with Lists",
          text: "Lists hold ordered items inside square brackets []. Use .append() to add a new item.",
          code: 'tools = ["wrench", "scanner"]\ntools.append("laser")\nprint(tools[0])'
        },
        {
          heading: "Key-Value Pairs with Dicts",
          text: "Dictionaries store labeled data using curly braces {} and key: value pairs.",
          code: 'buddy = {"name": "Bit", "hp": 3}\nprint(buddy["name"])'
        }
      ],
      quiz: {
        question: 'Which method adds an item to the end of a Python list?',
        options: ['.push()', '.add()', '.append()', '.insertEnd()'],
        answerIndex: 2,
        explanation: 'Python lists use .append(item) to add an element to the end.'
      }
    }
  ];

  const DEBUG_CHALLENGES = [
    {
      type: 'fill-blank',
      title: 'Fill in the Missing Keyword',
      prompt: 'Complete the function definition so it works in Python:',
      codeParts: ['', ' say_hi(name):\n    print("Hi " + name)'],
      answer: 'def',
      hint: 'Functions in Python start with a 3-letter keyword.',
      xp: 90
    },
    {
      type: 'fill-blank',
      title: 'Fill in the Loop Function',
      prompt: 'Complete the for-loop to print numbers 0 through 4:',
      codeParts: ['for i in ', '(5):\n    print(i)'],
      answer: 'range',
      hint: 'Built-in Python function that generates a sequence of numbers.',
      xp: 90
    },
    {
      type: 'fill-blank',
      title: 'Fix the Equality Check',
      prompt: 'Fill in the blank to check if password equals "open123":',
      codeParts: ['if password ', ' "open123":\n    print("Unlocked!")'],
      answer: '==',
      hint: 'Use two equal signs to compare values.',
      xp: 90
    },
    {
      type: 'fill-blank',
      title: 'Add Item to List',
      prompt: 'Fill in the list method to add "gem" to inventory:',
      codeParts: ['inventory = ["coin"]\ninventory.', '("gem")'],
      answer: 'append',
      hint: 'Starts with "a", adds one item to the end of a list.',
      xp: 100
    },
    {
      type: 'find-error',
      title: 'Find & Fix the Bug!',
      prompt: 'This Python code has a bug! Which fix makes it run without errors?',
      buggyCode: '1 | name = "Buddy"\n2 | if name == "Buddy"\n3 |     print("Ready!")',
      options: [
        'Line 2: Add a colon (:) at the end -> if name == "Buddy":',
        'Line 1: Replace = with ==',
        'Line 3: Remove indentation before print',
        'Line 3: Add a semicolon ; at the end'
      ],
      answerIndex: 0,
      hint: 'Every if statement header in Python must end with a colon.',
      xp: 110
    },
    {
      type: 'find-error',
      title: 'Find & Fix the Bug!',
      prompt: 'Spot the error in this snippet and choose the right fix:',
      buggyCode: '1 | def greet(user):\n2 |     prnt("Hello", user)\n3 | greet("Player")',
      options: [
        'Line 1: Change def to function',
        'Line 2: Fix typo prnt -> print',
        'Line 3: Remove quotes around "Player"',
        'Line 1: Remove the colon :'
      ],
      answerIndex: 1,
      hint: 'Check the built-in function name on line 2!',
      xp: 100
    },
    {
      type: 'find-error',
      title: 'Find & Fix the Bug!',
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
      xp: 120
    }
  ];

  const CYBER_ATTACKS = [
    {
      title: 'Cyber Attack!',
      description: 'A suspicious program is trying to corrupt your files! Quick! Type the defense code before time runs out!',
      targetCode: 'print("Safe!")',
      timeLimit: 12,
      xp: 130
    },
    {
      title: 'Firewall Breach!',
      description: 'A rogue trojan is scanning port 8080! Type the Python block command fast!',
      targetCode: 'firewall.block("trojan")',
      timeLimit: 16,
      xp: 150
    },
    {
      title: 'Data Encryption Alert!',
      description: 'Lock down the office server by typing the shield function before the timer hits zero!',
      targetCode: 'def shield(): return True',
      timeLimit: 17,
      xp: 160
    },
    {
      title: 'Malware Quarantine!',
      description: 'Isolate the infected process right now with Python!',
      targetCode: 'if virus == True: quarantine()',
      timeLimit: 18,
      xp: 170
    },
    {
      title: 'System Patch Required!',
      description: 'Deploy the emergency patch before the hacker steals the XP!',
      targetCode: 'patch = {"status": "secured"}',
      timeLimit: 18,
      xp: 165
    }
  ];

  global.GameData = {
    RANDOM_DIALOGUES,
    LESSONS,
    DEBUG_CHALLENGES,
    CYBER_ATTACKS
  };
})(window);
