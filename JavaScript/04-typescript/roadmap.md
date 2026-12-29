# TypeScript Roadmap – From Zero to Mastery

> **Goal:** learn TypeScript well enough to use it with confidence in any project (Node.js, React, libraries).
> **You need first:** the JavaScript Basics list and the OOP docs. TypeScript is JavaScript plus types,
> so every JS topic you learned still applies.
>
> **How to use this file:** go stage by stage. Each stage has **topics**, **practice tasks**
> and a **"you're ready when"** checklist. Tick the boxes `[x]` as you go.

```
Stage 1: Getting Started           ─┐
Stage 2: Basic Types                ├─ PART A: FOUNDATIONS
Stage 3: Functions                  │
Stage 4: Objects & Interfaces      ─┘
Stage 5: Union Types & Narrowing   ─┐
Stage 6: Generics                   ├─ PART B: CORE TYPESCRIPT
Stage 7: Modules & Configuration   ─┘
Stage 8: Classes Fundamentals      ─┐
Stage 9: The Four Pillars           │
Stage 10: Advanced Class Features   │
Stage 11: SOLID Principles          ├─ PART C: OBJECT-ORIENTED TYPESCRIPT (deep dive)
Stage 12: Design Patterns           │
Stage 13: OOP Architecture & DI     │
OOP Projects (5 projects)          ─┘
Stage 14: Type-level Programming   ─┐
Stage 15: Real-World TypeScript     ├─ PART D: MASTERING TYPESCRIPT
Stage 16: Expert Topics            ─┘
```

---

# Part A – Foundations

## Stage 1 – Getting Started

### Topics
1. What TypeScript is and why it exists (catching bugs before the code runs)
2. TypeScript vs JavaScript: types disappear after compiling (type erasure)
3. Static vs dynamic typing
4. Installing TypeScript (`npm i -D typescript`) and running `tsc`
5. Your first `tsconfig.json` (`tsc --init`) and the most important options: `strict`, `target`, `module`, `outDir`
6. Running TypeScript directly: `tsx`, and Node.js built-in type stripping (`node file.ts`)
7. The TypeScript Playground (typescriptlang.org/play)
8. Editor support in VS Code: hover types, errors, auto-complete, rename
9. Reading TypeScript error messages (read them from the bottom up)

### Practice tasks
- [ ] Create a project, write `hello.ts`, compile it with `tsc` and look at the `.js` output
- [ ] Run the same file with `tsx` and with `node`
- [ ] Turn `strict` off and on, and see which errors appear and disappear

### You're ready when
- [ ] You can explain why TypeScript errors never reach the browser
- [ ] You can set up a new TypeScript project from scratch without a guide

---

## Stage 2 – Basic Types

### Topics
1. Type annotations: `let age: number = 25`
2. Type inference: when you **don't** need to write the type
3. Primitive types: `string`, `number`, `boolean`, `bigint`, `symbol`
4. `null` and `undefined`, and `strictNullChecks`
5. Arrays: `number[]` and `Array<number>`
6. Tuples: `[string, number]`, optional and named tuple items, readonly tuples
7. `any` — and why to avoid it
8. `unknown` — the safe version of `any`
9. `void` and `never`
10. Literal types: `"left" | "right"`, `42`, `true`
11. `const` vs `let` and how it changes the inferred type
12. Type aliases with `type`
13. Enums vs union of literals (and why many teams prefer unions)
14. Type assertions: `as`, the non-null assertion `!`, and when they are dangerous

### Practice tasks
- [ ] Take 5 small JS functions you wrote before and add types to them
- [ ] Write code that uses `unknown` from `JSON.parse` safely
- [ ] Replace an enum with a union of string literals

### You're ready when
- [ ] You can explain `any` vs `unknown` vs `never`
- [ ] You only write type annotations where inference can't do the job

---

## Stage 3 – Functions

### Topics
1. Typing parameters and return values
2. Optional (`?`) and default parameters
3. Rest parameters
4. Function types: `(a: number) => string`
5. Typing callbacks
6. `void` return type in callbacks (and why `forEach` accepts functions that return values)
7. Function overloads
8. Typing `this` in functions
9. Arrow functions vs function declarations in TypeScript

### Practice tasks
- [ ] Type a `debounce` and a `memoize` function (from the JS Basics list)
- [ ] Write a `format` function with overloads: number in → string out, Date in → string out

---

## Stage 4 – Objects and Interfaces

### Topics
1. Object types: `{ name: string; age: number }`
2. Optional properties (`?`) and `readonly` properties
3. `interface` vs `type` — the differences and when to use each
4. Extending interfaces (`extends`) and intersection types (`&`)
5. Declaration merging (interfaces only)
6. Index signatures: `{ [key: string]: number }`
7. `Record<K, V>`
8. Excess property checks (why object literals get extra checks)
9. Structural typing: "if it looks like a duck..." — TypeScript compares shapes, not names
10. Nested objects and arrays of objects
11. Typing JSON data from an API

### Practice tasks
- [ ] Model a `User`, `Post` and `Comment` with interfaces and relations between them
- [ ] Type the response of a real public API (for example JSONPlaceholder)

### You're ready when
- [ ] You can explain structural typing with an example
- [ ] You can pick `interface` or `type` and give a reason

---

# Part B – Core TypeScript

## Stage 5 – Union Types and Narrowing

**This is the most important stage.** Most real TypeScript code is about narrowing.

### Topics
1. Union types: `string | number`
2. Narrowing with `typeof`
3. Narrowing with truthiness and equality checks
4. Narrowing with `in` and `instanceof`
5. Discriminated unions (tagged unions) with a `type` or `kind` field
6. Exhaustiveness checking with `never` (and `satisfies never`)
7. Custom type guards: `value is User`
8. Assertion functions: `asserts value is User`
9. Control flow analysis: how TypeScript follows your `if` and `return`

### Practice tasks
- [ ] Model API states with a discriminated union: `loading`, `success`, `error`
- [ ] Write a `switch` over shapes (`circle`, `square`, `triangle`) that fails to compile when you add a new shape
- [ ] Write an `isUser(value: unknown): value is User` guard

### You're ready when
- [ ] You use discriminated unions instead of many optional properties
- [ ] You never need `as` to get past an `if` check

---

## Stage 6 – Generics

### Topics
1. Why generics: one function, many types, no `any`
2. Generic functions: `function first<T>(arr: T[]): T | undefined`
3. Generic interfaces and type aliases
4. Generic classes
5. Generic constraints: `<T extends { id: number }>`
6. `keyof` and `T[K]` together: `getProp<T, K extends keyof T>(obj: T, key: K)`
7. Default type parameters
8. `const` type parameters
9. How TypeScript infers generics (and when to pass them yourself)

### Practice tasks
- [ ] Write typed versions of `map`, `filter` and `groupBy`
- [ ] Build a generic `ApiResponse<T>` and a generic `fetchJson<T>()` function
- [ ] Build a typed `EventEmitter<Events>` where event names and payloads are checked

### You're ready when
- [ ] You can write a generic function with a constraint without looking it up
- [ ] You can read generic types in library code (`Promise<T>`, `Array<T>`, `Map<K, V>`)

---

## Stage 7 – Modules, Configuration and Tooling

### Topics
1. ES modules in TypeScript, `import type` and `export type`
2. `tsconfig.json` in depth: `strict` family, `module` / `moduleResolution` (`nodenext`, `bundler`), `target`, `lib`, `paths`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`, `erasableSyntaxOnly`
3. Declaration files (`.d.ts`): what they are and how to read them
4. `@types/*` packages and DefinitelyTyped
5. Writing your own `.d.ts` for a JS library without types
6. `declare` and global types, module augmentation
7. Project references and monorepos (basics)
8. Linting with `typescript-eslint`
9. Building: `tsc`, Vite, esbuild, tsup — and type checking vs transpiling (they are separate steps)
10. The new native TypeScript compiler (TypeScript 7, written in Go) and what changes for you

### Practice tasks
- [ ] Set up a strict Node.js + TypeScript project with ESLint and a build script
- [ ] Write a `.d.ts` file for a small JS file you wrote earlier
- [ ] Turn on `noUncheckedIndexedAccess` and fix the errors it finds

---

# Part C – Object-Oriented TypeScript (Deep Dive)

> **Builds on:** your OOP docs (Ch 1–9). There you learned how OOP works in JavaScript.
> Here you learn what TypeScript adds — and, most important, **when, why and where** to use each tool.
>
> **How to read the tables in this part:**
>
> | Column | Meaning |
> | --- | --- |
> | **Use it when** | The situation that calls for this tool |
> | **Why** | The problem it solves for you |
> | **Avoid when** | The situation where it makes code worse |
> | **Where you'll see it** | Real libraries and code that use it |
>
> **Golden rule:** for every tool you use in a project, write one line in your README:
> *"I used X here because …, I didn't use Y because …"*. That habit is what turns knowing OOP into **mastering** it.

---

## Stage 8 – Classes in TypeScript (Fundamentals)

### Topics
1. Declaring class properties with types
2. Typed constructors
3. `strictPropertyInitialization` and the definite assignment operator `!`
4. Parameter properties: `constructor(private readonly repo: UserRepository)`
5. Optional properties and default values
6. Methods vs arrow-function properties (prototype method vs one function per instance, and the `this` problem)
7. A class is **two things at once**: a **type** (the shape of an instance) and a **value** (the constructor function) — `MyClass` vs `typeof MyClass`
8. Classes are compared by **shape** (structural typing)… until they have `private` or `#private` members
9. Narrowing with `instanceof`
10. Class vs interface vs plain object: which one to reach for

### When, why, where

| Concept | Use it when | Why | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Class** | Data **and** the rules that change it belong together, and you need many instances (many `Order`s, many `Account`s) | Keeps state and its rules in one place, so nobody can break them from outside | You only need a bag of data (use `type`/`interface`) or one stateless function | Models, services, errors, Angular/Lit components |
| **Interface / type only** | Data just moves around (API responses, DTOs, props) | No runtime cost, works with plain JSON | The data has rules that must always be checked | API response types, React props |
| **Parameter properties** | The constructor only stores what it receives (services with dependencies) | Removes boilerplate | The constructor validates or transforms input — write it out in full | NestJS and Angular services |
| **`readonly`** | A value must never change after creation (`id`, `createdAt`, injected services) | The compiler blocks accidental writes | You need **runtime** protection — `readonly` disappears after compiling; add `Object.freeze` | Entity ids, config objects |
| **Definite assignment `!`** | A framework or an `init()` method sets the property, and TypeScript can't see it | Removes a false error | You are hiding a real "might be undefined" bug | TypeORM entities, Angular `@ViewChild` |
| **Arrow-function property** | The method is passed around as a callback (`button.onclick = this.handleClick`) | `this` stays correct | You create thousands of instances (one function copy each) or need `super.method()` | Event handlers, React class components |
| **`typeof MyClass`** | You pass the **class itself**, not an instance (to a factory or registry) | Types the constructor | — | DI containers, plugin registries |

### Mini project: Bank Account
- [ ] `BankAccount` class with a `readonly id`, `owner`, and a `balance` that can only change through `deposit()` and `withdraw()`
- [ ] Keep a transaction history that outside code can read but not change
- [ ] Throw a typed `InsufficientFundsError` on overdraft
- [ ] README: why is `BankAccount` a class, but `Transaction` only an interface?

---

## Stage 9 – The Four Pillars in TypeScript

### 9.1 Encapsulation — hiding the inside, protecting the rules

**Topics**
1. `public`, `private`, `protected`
2. TypeScript `private` vs JavaScript `#private` (compile-time only vs truly hidden at runtime)
3. Typed getters and setters, and getters/setters with different types
4. Exposing internal lists safely with `ReadonlyArray<T>` / `readonly T[]`
5. **Invariants**: rules that must always be true (e.g. `balance >= 0`) and how a class protects them
6. "Tell, Don't Ask": tell an object what to do instead of pulling its data out and deciding for it

| Concept | Use it when | Why | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **`private`** (TypeScript) | Default choice for hiding members in app code | Simple, readable, works together with `protected` | Library code where users must **really** not reach in — use `#` | Most TypeScript codebases |
| **`#private`** (JavaScript) | Libraries, security-sensitive data, anything that must be private at runtime | Truly hidden; `obj["secret"]` can't reach it | Subclasses need access (there is no `protected #`) | Node.js core, modern libraries |
| **`protected`** | Subclasses need a helper, but outside code must not | Shares internals with the "family" only | Deep hierarchies — it ties parent and child tightly together | `BaseRepository`, `BaseController` |
| **Getter / setter** | Reading or writing must run logic: validation, computed values, change tracking | Keeps a simple property API while enforcing rules | The work is heavy or has side effects (surprising for a "property") | `get fullName()`, `set email()` with validation |
| **`ReadonlyArray` return** | You expose an internal list | The caller can't `push` into your private array | — | `cart.items`, `order.lines` |

### 9.2 Abstraction — showing only what matters

**Topics**
1. Interfaces as **contracts**, and `implements`
2. Implementing several interfaces: `class File implements Readable, Writable`
3. Abstract classes, abstract methods and abstract properties
4. Abstract constructor types: `abstract new () => T`
5. "Program to an interface, not an implementation"
6. Interface vs abstract class vs type alias — the decision

| Concept | Use it when | Why | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Interface + `implements`** | Several classes must offer the same methods (`StripeGateway`, `PayPalGateway`) | Code depends on the contract, so you can swap the class (or a fake in tests) | There will only ever be one implementation and you never need a fake | `Logger`, `PaymentGateway`, `UserRepository` |
| **Abstract class** | Subclasses share **real code** and must fill in some steps | Shares code **and** forces the missing parts | Classes share no code — use an interface instead | `BaseController`, Template Method pattern |
| **Abstract constructor type** | A function accepts "any subclass of X" as a class | Lets you type a class as a parameter | — | Plugin loaders, mixins |

**Decision guide**

| You need… | Use |
| --- | --- |
| Only a shape, no code, possibly for plain JSON | `interface` or `type` |
| A contract that classes promise to follow | `interface` + `implements` |
| A contract **plus** shared code | `abstract class` |
| Unions, mapped or conditional types | `type` |

### 9.3 Inheritance — "is-a" relationships

**Topics**
1. `extends`, `super()` and `super.method()`
2. The `override` keyword and `noImplicitOverride`
3. Rules for overriding (the child's method must be compatible with the parent's)
4. `protected constructor` (only subclasses can create it)
5. Polymorphic `this` return types (fluent methods that keep working in subclasses)
6. Custom error hierarchies (`AppError` → `NotFoundError`, `ValidationError`)
7. The **fragile base class** problem: why changing a parent can break children
8. Keep hierarchies shallow (2–3 levels at most)

| Concept | Use it when | Why | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **`extends`** | A true "is-a" relationship **and** the child can replace the parent everywhere | Reuses code and enables polymorphism | It's really "has-a" or "can-do" (use composition), or you only want to reuse one helper | `class HttpError extends Error` |
| **`override`** | Always, every time you override | The compiler warns you if the parent method is renamed or removed | — | Every codebase with `noImplicitOverride` on |
| **Custom error classes** | Code must react differently to different failures | `instanceof NotFoundError` → send 404; `ValidationError` → send 400 | Errors are never caught separately | Express/NestJS error handlers |
| **`protected constructor`** | A base class must never be created directly | Forces use of subclasses or a factory | — | Base entity classes |

### 9.4 Polymorphism — one interface, many forms

**Topics**
1. Subtype polymorphism (through a base class or interface)
2. Parametric polymorphism (generics)
3. Ad-hoc polymorphism (overloads)
4. Structural ("duck") typing as polymorphism
5. Replacing `if`/`switch` chains with polymorphism
6. **Class hierarchy vs discriminated union** — the most important design choice in TypeScript OOP

| Concept | Use it when | Why | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Classes + interface** | New **kinds of things** get added often (new payment methods, new notification channels) | Add a new class; old code doesn't change (Open/Closed) | New **operations** get added often — every class must change | Payment providers, storage drivers |
| **Discriminated union + `switch`** | New **operations** get added often, and the kinds of things are fixed | The compiler checks every case; data stays plain JSON | New kinds are added often — every `switch` must change | Redux actions, API responses, AST nodes |
| **Generics** | The same logic works for many types | Type-safe reuse without `any` | Only one type is ever used | `Repository<T>`, `Result<T, E>` |
| **Overloads** | One function has a few clearly different input shapes | Precise return types for each shape | Many combinations — use a union parameter | `document.createElement` |

### Mini project: Employee Payroll
- [ ] `abstract class Employee` with an abstract `calculatePay()` method
- [ ] `FullTimeEmployee`, `Contractor` and `Intern` with different pay rules
- [ ] Salary data is encapsulated; pay can only change through methods that check the rules
- [ ] `Payroll.run(employees)` works through polymorphism — no `if (type === ...)`
- [ ] **Then rebuild it with a discriminated union** and write in the README which design you'd choose and why

---

## Stage 10 – Advanced Class Features

### Topics
1. Static members, static blocks, private constructors and **static factory methods** (`User.fromJSON()`)
2. Generic classes: `Stack<T>`, `Repository<T extends { id: string }>`, `Result<T, E>`
3. Constructor types: `new (...args: any[]) => T`, `InstanceType<T>`, `ConstructorParameters<T>`
4. Mixins in TypeScript (`function Timestamped<TBase extends Constructor>(Base: TBase)`) and their limits
5. Declaration merging between a class and an interface
6. Polymorphic `this` types and `this is X` type guards inside methods
7. The `accessor` keyword (auto-accessors)
8. **Decorators** (standard ES decorators, TypeScript 5+): class, method, field and accessor decorators, decorator factories, `context.addInitializer`, `Symbol.metadata`
9. Old `experimentalDecorators` vs new decorators — why NestJS, Angular and TypeORM still use the old ones
10. `using`, `Symbol.dispose` and `Symbol.asyncDispose` (automatic cleanup of resources)
11. **Value objects** and equality (`equals()`), immutable classes with `with…()` methods
12. Serializing classes: `toJSON()`, rebuilding instances with `fromJSON()`, and why `JSON.parse` never gives you class instances
13. Method variance: methods are checked loosely (bivariant), function properties strictly (`strictFunctionTypes`)

### When, why, where

| Concept | Use it when | Why | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Static factory + private constructor** | Creation needs validation, async work, or several named ways (`Money.fromCents()`, `Money.fromString()`) | Constructors can't be `async` and can't have names | Creating the object is simple | `Array.from`, `Date.parse`, `User.create()` |
| **Static block** | Complex one-time setup of static data | Keeps setup next to the class | — | Lookup tables, registries |
| **Generic class** | The same container or logic works for many types | Type-safe reuse | Only one type is ever used | `Repository<T>`, `Cache<K, V>`, `EventEmitter<Events>` |
| **Mixins** | The same small ability (timestamps, events, serializing) is needed by unrelated classes | Several "can-do" abilities without deep inheritance | You stack many mixins — hard to read and debug; prefer composition | Lit element mixins, UI libraries |
| **Decorators** | The same extra behavior repeats on many methods: logging, caching, validation, auth checks, route metadata | Write it once, apply it with one line | Core business logic — it becomes hidden "magic" | NestJS `@Controller`, Angular `@Component`, TypeORM `@Entity` |
| **`using` / Disposable** | Something must always be closed or released: DB connection, file handle, lock, temp folder | Cleanup runs even when errors happen; no forgotten `finally` | — | DB transactions, test fixtures |
| **Value object** | A concept is defined by its value, not by identity (`Money`, `Email`, `DateRange`) | Validation lives in one place; stops "primitive obsession" (`string` everywhere) | The value has no rules at all | Domain-driven code, money handling |
| **`toJSON` / `fromJSON`** | Class instances travel over the network or into storage | Controls what is saved and rebuilds real instances | — | API mapping, localStorage |

### Mini project: Typed Cache Library
- [ ] Generic `Cache<K, V>` class with TTL (time-to-live)
- [ ] Static factory: `Cache.withTTL(60_000)`
- [ ] `@memoize` and `@logTime` method decorators
- [ ] Implements `Disposable`, so `using cache = Cache.withTTL(...)` clears its timers
- [ ] A `WithEvents` mixin that emits typed `hit` / `miss` events
- [ ] Rewrite the OOP Ch 5 Stack exercise as a generic `Stack<T>` and reuse it inside the cache for an eviction log

---

## Stage 11 – SOLID Principles in TypeScript

**Builds on:** OOP docs Ch 8. Here you apply each principle with TypeScript tools.

| Principle | In simple words | The "smell" that tells you it's needed | TypeScript tool that fixes it | Example |
| --- | --- | --- | --- | --- |
| **S** – Single Responsibility | A class should have only one reason to change | `UserService` hashes passwords, sends emails **and** writes SQL | Split into small classes | `UserService`, `PasswordHasher`, `Mailer` |
| **O** – Open/Closed | Add features by **adding** code, not editing old code | Every new payment type edits a big `switch` | Interfaces + polymorphism, Strategy pattern | Add `PayPalGateway` without touching checkout |
| **L** – Liskov Substitution | A child must work everywhere its parent works | A subclass throws "not supported" or ignores a parent method | Smaller interfaces, composition | `Square extends Rectangle` problem |
| **I** – Interface Segregation | Many small interfaces beat one big one | Classes implement methods with `throw new Error("not implemented")` | Split interfaces, `implements A, B` | `Readable`, `Writable`, `Closable` |
| **D** – Dependency Inversion | Depend on interfaces; get dependencies from outside | `new PostgresDb()` inside a service, so you can't test it | Constructor injection + interfaces | `constructor(private repo: UserRepository)` |

### Other principles to know
1. **Composition over Inheritance** — prefer "has-a" over "is-a"
2. **DRY** (Don't Repeat Yourself) — but don't merge things that only *look* alike
3. **KISS** (Keep It Simple) and **YAGNI** (You Aren't Gonna Need It)
4. **Law of Demeter** — avoid `order.customer.address.city.name` chains
5. **Tell, Don't Ask**
6. **When SOLID is overkill** — small scripts, prototypes and one-off tools

### Mini project: Refactoring Kata
- [ ] Write a messy 200-line `OrderService` "god class" **on purpose** (validation, pricing, discounts, DB, email, all in one)
- [ ] Write tests for it first, so you know when something breaks
- [ ] Refactor it one SOLID principle at a time; commit after each step
- [ ] README: for each commit, which smell you removed and which principle fixed it

---

## Stage 12 – Design Patterns in TypeScript

> A pattern is a **named solution to a common problem**. Always learn the **problem first** —
> using a pattern without the problem only makes code harder to read.

### 12.1 Creational patterns — how objects are created

| Pattern | Problem it solves | Use it when | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Factory** | Choosing which class to create depends on input | You pick the class at runtime: `createNotifier("sms")` | There is only one class | `document.createElement`, logger transports |
| **Abstract Factory** | Families of related objects must match each other | Dark-theme button **and** dark-theme input; MySQL **and** its matching query builder | There is only one family | Cross-platform UI kits, DB drivers |
| **Builder** | An object has many optional parts | Many optional settings, step-by-step creation, fluent API | Only a few settings — an options object is enough | Query builders (Knex, Drizzle), test data builders |
| **Singleton** | Exactly one shared instance | Config, connection pool, logger | Almost always prefer a module export or DI — singletons hide dependencies and make tests hard | A single Prisma client |
| **Prototype** | Making a new object is expensive | Copy an already-configured object | Objects are cheap to create | `structuredClone`, game entity templates |

### 12.2 Structural patterns — how objects are combined

| Pattern | Problem it solves | Use it when | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Adapter** | Two interfaces don't fit together | You wrap a third-party SDK behind **your** interface (Stripe SDK → `PaymentGateway`) | You control both sides — just change one | Payment wrappers, legacy APIs |
| **Decorator** (pattern) | Add behavior without changing a class | Wrap a service with logging, caching or retry | One single fixed behavior — just add it to the class | `CachedUserRepository` wraps `UserRepository`; Node streams |
| **Facade** | A subsystem is complex to use | One simple entry point: `checkout()` calls stock, payment and email | The subsystem is already simple | Service layers, SDK clients |
| **Proxy** | Control access to an object | Lazy loading, access checks, caching, remote objects | — | JS `Proxy`, Vue reactivity, ORM lazy relations |
| **Composite** | Trees where single items and groups act the same | Menus, file systems, UI trees, permission groups | The data is flat | The DOM, React component tree |

### 12.3 Behavioral patterns — how objects talk to each other

| Pattern | Problem it solves | Use it when | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Strategy** | Swap an algorithm at runtime | Several pricing, sorting, payment or auth rules | Only 2 fixed options — an `if` is fine | Passport.js strategies, sort comparators |
| **Observer / Pub-Sub** | Many listeners must react to a change | Events, UI updates, domain events | One listener — just call it directly | DOM events, Node `EventEmitter`, RxJS |
| **Command** | Treat an action as an object | Undo/redo, job queues, macros, action logs | Actions are never stored or undone | Text editors, Redux actions, job queues |
| **State** | Behavior changes with the state, and `if (state === …)` is everywhere | Order lifecycle, media player, traffic light, connections | Only 2 simple states | XState, TCP connections, checkout flows |
| **Template Method** | A fixed algorithm with some changeable steps | Every subclass follows the same steps in the same order | Steps vary a lot — use Strategy | Framework lifecycle hooks, base test classes |
| **Chain of Responsibility** | A request passes through a line of handlers | Middleware, validation pipelines, approval chains | Only one handler | Express/Koa middleware |
| **Iterator** | Walk a collection without exposing its inside | Custom collections, paging through API results | A normal array is enough | `Symbol.iterator`, generators |
| **Mediator** | Many objects talk to each other in a tangle | One hub coordinates them: chat rooms, complex forms | Only two objects talk | Chat servers, form controllers |
| **Memento** | Save and restore an object's state | Undo, snapshots, save games | State is huge and changes constantly | Editors, games |
| **Visitor** (advanced) | Add new operations to a fixed class hierarchy | Compilers, ASTs, document exporters | The hierarchy changes often | TypeScript compiler, Babel plugins, ESLint rules |

### Mini projects (one per group)
- [ ] **Creational:** a typed fluent `QueryBuilder` (Builder) and a `NotifierFactory` (Factory)
- [ ] **Structural:** wrap two fake payment SDKs with different APIs behind one `PaymentGateway` (Adapter), then add `LoggingGateway` and `RetryGateway` (Decorator), and a `CheckoutFacade`
- [ ] **Behavioral:** a text editor with undo/redo (Command + Memento) that notifies the UI on every change (Observer)

---

## Stage 13 – OOP Architecture and Dependency Injection

### Topics
1. Composition over inheritance in real apps: "has-a" and delegation
2. **Dependency Injection** by hand: constructor injection and the "composition root" (one place that wires everything)
3. IoC containers: tsyringe, InversifyJS, NestJS DI — and when wiring by hand is enough
4. Layered architecture: Controller → Service → Repository
5. Repository pattern and Unit of Work
6. Domain modelling (DDD-lite): Entities, Value Objects, Aggregates, Domain Services, Domain Events
7. Clean / Hexagonal architecture (ports and adapters): business rules don't import frameworks
8. DTOs vs domain models, and mapping between them
9. Testing OOP code: fakes, stubs, mocks and spies through interfaces
10. OOP vs functional style in TypeScript — when a plain function or module beats a class, and mixing both
11. OOP anti-patterns: god class, anemic domain model, deep inheritance, singletons everywhere, too many abstractions (over-engineering)

### When, why, where

| Concept | Use it when | Why | Avoid when | Where you'll see it |
| --- | --- | --- | --- | --- |
| **Constructor DI by hand** | Small and medium apps | Testable, no magic, easy to read | Hundreds of services with complex lifetimes | Express / Fastify apps |
| **DI container** | Many services, scoped lifetimes (one per request) | Wiring happens automatically | Small apps — it adds magic for no gain | NestJS, Angular |
| **Repository** | Business logic must not know about the database | Swap the DB, use an in-memory fake in tests | Tiny CRUD apps where the ORM is enough | `UserRepository` wrapping Prisma |
| **Layered architecture** | Most backend APIs | Clear place for every kind of code | One-file scripts | Typical Express / NestJS apps |
| **Hexagonal / Clean** | Long-lived apps with complex rules, several entry points (REST + CLI + queue) | Business rules survive framework changes | Prototypes and simple CRUD — too much ceremony | Enterprise and fintech apps |
| **Rich domain model** | Business rules are complex (banking, booking, inventory) | Rules live inside entities and can't be skipped | Simple CRUD — an anemic model is fine there | DDD codebases |
| **Plain functions / modules** | Stateless logic: utilities, transforms, calculations | Simpler than a class, easy to test | Logic needs to protect state over time | `utils/date.ts`, data transforms |

### Mini project: Hexagonal Todo API
- [ ] One domain (`Todo` entity, `TodoService`) with no framework imports
- [ ] Two entry points (adapters): an Express REST API **and** a CLI
- [ ] Two repositories: in-memory and file-based, chosen by config
- [ ] Wire everything by hand in one composition root, then try tsyringe and compare
- [ ] Unit tests use the in-memory fake — no real database

---

## OOP Projects

Do these after Stages 8–13. For **every** project:
1. Draw a **UML class diagram** before coding
2. Add a **"Design decisions"** section to the README: for each pattern or tool — the problem, why you chose it, and which alternative you rejected
3. Write tests through interfaces, using fakes

| # | Project | Level | What you'll use — and why |
| --- | --- | --- | --- |
| 1 | **Library Management System** | Beginner | **Encapsulation** (loans can't be edited from outside), **abstract class** `LibraryItem` with `Book`, `EBook`, `AudioBook` (they share real code), **interface** `Borrowable` (not every item can be borrowed), **custom errors** (`ItemNotAvailableError`), **static factory** (`Member.register()` validates input) |
| 2 | **Parking Lot System** (a classic OOP interview question) | Intermediate | **Abstraction** (`Vehicle`), **polymorphism** (spot sizes), **Strategy** (hourly / flat / weekend pricing changes at runtime), **State** (spot free → occupied → reserved), **Factory** (tickets), and a written comparison of **Singleton vs DI** for the `ParkingLot` |
| 3 | **RPG Battle Game** | Intermediate | **Composition over inheritance** (a `Character` *has* a `Weapon`, `Armor` and abilities), **mixins vs components** (try both), **State** (idle, attacking, stunned), **Observer** (combat log and UI), **Command** (actions with undo), **Template Method** (turn order), **Decorator** (buffs and debuffs wrap stats) |
| 4 | **Plugin-based Logger Library** (published on npm) | Advanced | **Generics** (typed log context), **decorators** (`@log`, `@retry`, `@timeout`), **`using`** (flush and close file transports), **Chain of Responsibility** (formatters and filters), **Adapter** (console, file and HTTP transports), **Builder** (logger configuration) |
| 5 | **E-commerce Backend** (capstone) | Advanced | Node.js + TypeScript with **Clean architecture**; **Entities** (`Order`, `Product`), **Value Objects** (`Money`, `Email`), **Aggregate** (`Order` + order lines), **Repository + Unit of Work**, **DI container**, **Strategy** (discounts, shipping), **State** (order lifecycle), **Observer / domain events** (send email on `OrderPlaced`), **Adapter** (payment SDK), **Facade** (checkout), **Builder** (test data) |

### You're ready when (Part C)
- [ ] Given a feature, you can choose between a class, an interface, a union or a plain function — and explain why
- [ ] You can explain every SOLID principle with code from **your own** projects
- [ ] You can name the patterns in code you read (NestJS, Express middleware, RxJS, TypeORM)
- [ ] You can spot over-engineering and confidently delete an abstraction that isn't needed

---

# Part D – Mastering TypeScript

## Stage 14 – Type-level Programming

### Topics
1. `typeof` and `keyof` on values and types
2. Indexed access types: `User["address"]`, `Arr[number]`
3. Built-in utility types: `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `NonNullable`, `ReturnType`, `Parameters`, `Awaited`
4. Mapped types: `{ [K in keyof T]: ... }`, modifiers `+readonly`, `-?`
5. Key remapping with `as`
6. Conditional types: `T extends U ? X : Y`
7. `infer` keyword
8. Distributive conditional types
9. Template literal types: `` `on${Capitalize<Event>}` ``
10. Recursive types (for example `DeepPartial<T>`, JSON type)
11. The `satisfies` operator
12. Branded types (for example `UserId` that is not just any `string`)
13. Variance basics (why `Dog[]` is not always safe as `Animal[]`)

### Practice tasks
- [ ] Re-build `Partial`, `Pick`, `Omit` and `ReturnType` yourself without looking
- [ ] Write a `DeepReadonly<T>` type
- [ ] Type a function `on("click", handler)` where the handler type changes based on the event name
- [ ] Solve 10 "easy" and 5 "medium" challenges from the **type-challenges** repo

### You're ready when
- [ ] You can read and explain a utility type from a library's `.d.ts` file
- [ ] You know when a type is getting "too clever" and should be simplified

---

## Stage 15 – Real-World TypeScript

### Topics
1. Runtime validation: types don't exist at runtime — use **Zod** (or Valibot) and infer types from schemas
2. Typing `fetch` and API clients safely
3. TypeScript with **Node.js** and Express / Fastify (typing `req`, `res`, middleware)
4. TypeScript with databases: Prisma or Drizzle (types from your schema)
5. TypeScript with **React**: props, state, events, hooks, generic components
6. Error handling with types (Result types vs exceptions)
7. Migrating a JavaScript project to TypeScript step by step (`allowJs`, `checkJs`, JSDoc types)
8. Testing TypeScript code (Vitest) and testing types (`expectTypeOf`)

### Practice tasks
- [ ] Add Zod validation to an API and infer all request types from the schemas
- [ ] Migrate one of your JS Basics projects (for example the Todo app) to TypeScript
- [ ] Build an end-to-end typed app: shared types between a Node API and a front end

---

## Stage 16 – Expert Topics

### Topics
1. Writing and publishing a typed npm library (`exports` field, dual ESM/CJS, `.d.ts` output)
2. Declaration merging and module augmentation in real libraries (e.g. adding `req.user` to Express)
3. Type performance: slow types, `--extendedDiagnostics`, `--generateTrace`
4. Reading the TypeScript release notes for each new version
5. How the compiler works (scanner, parser, binder, checker, emitter) — the big picture

(Decorators and `using` moved to Stage 10, inside the OOP deep dive.)

### Final project
- [ ] Build and publish a small **typed npm library** (for example a typed event emitter or a
      validation helper) with tests, type tests, docs and CI.

---

## Suggested Timeline

| Stage | Time (about 1–2 hrs/day) |
| --- | --- |
| 1. Getting Started | 2–3 days |
| 2. Basic Types | 1 week |
| 3. Functions | 3–4 days |
| 4. Objects & Interfaces | 1 week |
| 5. Union Types & Narrowing | 1 week |
| 6. Generics | 1.5 weeks |
| 7. Modules & Configuration | 1 week |
| 8. Classes Fundamentals | 1 week |
| 9. The Four Pillars | 1.5–2 weeks |
| 10. Advanced Class Features | 2 weeks |
| 11. SOLID Principles | 1 week |
| 12. Design Patterns | 3–4 weeks |
| 13. OOP Architecture & DI | 2–3 weeks |
| OOP Projects | 4–6 weeks |
| 14. Type-level Programming | 2–3 weeks |
| 15. Real-World TypeScript | 3 weeks |
| 16. Expert Topics | ongoing |

**Useful resources:** the official TypeScript Handbook, the TypeScript Playground, the type-challenges repo on GitHub,
and refactoring.guru (clear pictures and examples for every design pattern).

**Rule of thumb:** for every hour of reading, spend two hours writing typed code.
