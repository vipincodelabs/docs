# JavaScript Basics – Table of Contents

> **OOP topics are not in this list.** Classes, prototypes, the `this` keyword, getters/setters,
> modules, iterators, generators and Symbols are taught in the OOP docs (`../02-oops/index.html`).
> See [Covered in the OOP docs](#covered-in-the-oop-docs) at the bottom.
>
> Topics marked **(new)** were added in this update.

---

## Phase 1 – JavaScript Fundamentals

Build a strong foundation.

1. Introduction to JavaScript (what it is, where it runs, how to run code)
2. Using DevTools and the Console (console.log, breakpoints, `debugger`) **(new)**
3. Variables: var, let, const
4. Data Types and `typeof`
5. Numbers and the Math Object (NaN, Infinity, `0.1 + 0.2`, BigInt) **(new)**
6. Strings and String Methods (slice, split, includes, trim, padStart, replaceAll) **(new)**
7. Template Literals
8. Operators and Expressions
9. Equality: `==` vs `===` and `Object.is` **(new)**
10. Truthy and Falsy Values **(new)**
11. Logical Operators: `&&`, `||`, `??` and Logical Assignment (`||=`, `&&=`, `??=`)
12. Type Conversion and Type Coercion
13. Conditional Statements (if, else, switch, ternary `? :`)
14. Loops (for, while, do...while, for...of, for...in)
15. Break and Continue
16. Strict Mode

## Phase 2 – Functions

17. Introduction to Functions
18. Function Declaration vs Expression
19. Arrow Functions
20. Parameters and Arguments (rest parameters, the `arguments` object)
21. Default Parameters
22. Return Statement
23. Scope: Global, Function and Block Scope
24. Hoisting and the Temporal Dead Zone (TDZ)
25. Lexical Scope and the Scope Chain
26. Closures
27. Callback Functions
28. Higher-Order Functions
29. IIFE (Immediately Invoked Function Expressions) **(new)**
30. Recursion **(new)**
31. Pure Functions and Side Effects **(new)**
32. Currying and Function Composition **(new)**
33. Memoization (caching results with closures) **(new)**

## Phase 3 – Arrays, Objects and Collections

34. Arrays Fundamentals
35. Array Indexing and Modification (push, pop, shift, unshift, splice, `at()`)
36. Array Methods: map, filter, reduce
37. Searching Arrays: find, findIndex, findLast, includes, indexOf, some, every
38. Sorting Arrays (sort and compare functions) **(new)**
39. Non-mutating Array Methods: toSorted, toReversed, toSpliced, with **(new)**
40. Other Useful Array Methods: flat, flatMap, Array.from, fill **(new)**
41. Objects Fundamentals (a short intro — the deep dive is OOP Ch 2)
42. Nested Objects and Arrays
43. Array Destructuring
44. Object Destructuring
45. Spread and Rest Operators
46. Optional Chaining (`?.`)
47. Grouping Data: Object.groupBy and Map.groupBy **(new)**
48. Map and Set (plus new Set methods: union, intersection, difference)
49. WeakMap and WeakSet
50. JSON: stringify and parse

## Phase 4 – Core JavaScript Concepts

51. Execution Context (creation and execution phase)
52. Call Stack (and stack overflow)
53. Error Handling: try, catch, finally, throw
54. Built-in Error Types (TypeError, ReferenceError, RangeError, SyntaxError)
55. Dates and Times (the Date object) **(new)**
56. Formatting with Intl (dates, numbers, currency) **(new)**
57. Regular Expressions

## Phase 5 – DOM and Browser JavaScript

58. How the Browser Loads Scripts (`<script>`, `defer`, `async`) **(new)**
59. Introduction to the DOM
60. Selecting HTML Elements
61. Traversing the DOM (parent, children, siblings, closest) **(new)**
62. DOM Manipulation (textContent vs innerHTML)
63. Attributes, classList, dataset and Styles **(new)**
64. Creating and Removing Elements (DocumentFragment, `<template>`)
65. Event Handling and the Event Object
66. Event Bubbling and Capturing
67. Event Delegation
68. preventDefault, stopPropagation and Custom Events **(new)**
69. Common Browser Events (keyboard, mouse, input, DOMContentLoaded, load)
70. Forms and Input Validation **(new)**
71. Debounce and Throttle **(new)**
72. Web Storage: localStorage, sessionStorage and Cookies
73. Window, Location and History API **(new)**

## Phase 6 – Asynchronous JavaScript

74. Synchronous vs Asynchronous JavaScript
75. setTimeout and setInterval
76. Event Loop
77. Microtasks and Macrotasks
78. Callback Patterns and Callback Hell
79. Promises (creating one with `new Promise`)
80. Promise Chaining
81. Promise Methods (all, allSettled, race, any, withResolvers)
82. Async and Await
83. Error Handling in Async Code
84. HTTP Basics (methods, status codes, headers) **(new)**
85. Fetch API
86. AbortController and Timeouts
87. Async Patterns: sequential vs parallel, retry, loading states **(new)**

## Phase 7 – Browser APIs and Security **(new phase)**

The old "Advanced JavaScript" phase moved to the OOP docs, so this phase takes its place.

88. requestAnimationFrame (smooth animations) **(new)**
89. Intersection Observer (lazy loading, infinite scroll) **(new)**
90. Web Workers (running code off the main thread) **(new)**
91. Other Useful Web APIs (Clipboard, Geolocation, URL and URLSearchParams) **(new)**
92. Security Basics: XSS and Safe DOM Updates **(new)**
93. CORS and the Same-Origin Policy **(new)**

## Phase 8 – JavaScript Internals

94. How JavaScript Engines Work (parsing, AST, bytecode)
95. V8 Engine and JIT Compilation (Ignition and TurboFan)
96. JavaScript Runtime Environment (browser vs Node.js)
97. Memory Management and Garbage Collection
98. Memory Leaks: common causes and finding them in DevTools **(new)**
99. Rendering Performance: Reflow and Repaint **(new)**
100. Common JavaScript Performance Issues

## Phase 9 – Modern JavaScript and Next Steps

101. How JavaScript Evolves (TC39 and ES versions, ES2015 to today)
102. Recent Features Roundup (ES2020 – ES2025)
103. Node.js and npm Basics **(new)**
104. Code Quality: ESLint and Prettier **(new)**
105. Unit Testing Basics (Vitest / Jest) **(new)**

## Phase 10 – Extra Topics **(new phase)**

Less common topics that are still good to know.

**Language extras**

106. Tagged Template Literals **(new)**
107. Bitwise Operators (`&`, `|`, `^`, `~`, `<<`, `>>`) **(new)**
108. Labels and the Comma Operator **(new)**
109. Error `cause`: wrapping one error inside another **(new)**
110. Temporal API: the modern replacement for Date **(new)**
111. Typed Arrays and ArrayBuffer (working with binary data) **(new)**

**Browser extras**

112. File and Blob API (uploads, downloads, FileReader, object URLs) **(new)**
113. IndexedDB (storing large data in the browser) **(new)**
114. WebSockets and Server-Sent Events (real-time updates) **(new)**
115. Web Components: Custom Elements and Shadow DOM (builds on OOP Ch 5) **(new)**
116. Accessibility for JS Developers (focus, keyboard support, ARIA) **(new)**

---

## Projects

1. **Calculator** — *Beginner*
   Variables, functions, conditions, DOM and events.

2. **Todo Application** — *Beginner*
   Arrays, objects, CRUD operations, forms and localStorage.

3. **Weather Application** — *Intermediate*
   Promises, async/await, Fetch API, loading states and error handling.

4. **Shopping Cart** — *Intermediate*
   Array methods, objects, Intl currency formatting, modules and advanced logic.

5. **Infinite-Scroll Image Gallery** — *Intermediate* **(new)**
   Fetch, Intersection Observer, debounce, AbortController and error states.

6. **User Management Dashboard** — *Advanced*
   API integration, CRUD, async JavaScript, safe DOM updates and app structure.

---

## Covered in the OOP docs

These topics were removed from this list because the OOP docs already teach them in depth.

| Removed topic | Where to learn it |
| --- | --- |
| `this` Keyword (plus call, apply, bind) | OOP Ch 2 – Objects |
| Object Properties and Methods, Enhanced Object Literals | OOP Ch 2 – Objects |
| Object Utility Methods (keys, entries, hasOwn, freeze, seal) | OOP Ch 2 – Objects |
| Pass by Value vs Reference, Primitive vs Reference Types | OOP Ch 2 – Objects |
| Shallow Copy vs Deep Copy (spread vs structuredClone) | OOP Ch 2 – Objects |
| Getters and Setters | OOP Ch 2 and Ch 5 |
| Stack and Heap Memory | OOP Ch 1 – Getting Started |
| Prototypes and the Prototype Chain | OOP Ch 3 – Prototypes |
| Constructor Functions | OOP Ch 2 and Ch 4 |
| Inheritance | OOP Ch 4 – Prototypical Inheritance |
| Classes and Objects, Encapsulation, Static Methods | OOP Ch 5 – ES6+ Classes |
| Custom Errors (extending Error) | OOP Ch 5 – ES6+ Classes |
| Modules (import / export), Dynamic Imports | OOP Ch 6 – Modules & Tooling |
| Iterators and Iterables, Generators, Symbols | OOP Ch 7 – Advanced Object Features |

---

## Learning Path After This Course

When you finish the Basics and the OOP docs, learn these next, in this order:

1. **Git and GitHub** — save your work, track changes and work with others.
2. **TypeScript** — JavaScript with types; the natural next step after OOP.
3. **A Front-end Framework** — React or Vue, to build bigger apps faster.
4. **Node.js Back End** — Express or Fastify, REST APIs and databases.
