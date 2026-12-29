## Start with a real problem

Imagine you run a small design studio. Your staff need to manage projects. Clients need to read progress. A second studio also uses your app, but must never see the first studio's work. We will build **StudioDesk** to solve this problem.

You should know basic JavaScript: objects, arrays, functions, promises, and imports. TypeScript adds descriptions of the values your code expects. You can learn its small additions as we go. You do not need to understand every advanced feature before starting.

## What Payload does for this project

Payload uses a TypeScript config to describe your application. It can provide an Admin Panel, database operations, APIs, authentication, and upload handling. You still write the business rules and the public-facing screens. Start with the [official introduction](https://payloadcms.com/docs/getting-started/what-is-payload).

Think of a collection as a named group of records. A Projects collection contains many project documents. A field describes one part of a document, such as its title. A global stores a single settings document. These names appear throughout the course.

```text
Member browser → login → Payload identifies the user
Member browser → request projects → access rules limit records
Payload → database → allowed projects → member browser

Platform admin → Admin Panel → create users and memberships
```

## What we will build

| Record | Example | Why it exists |
| --- | --- | --- |
| User | Priya | One person's login identity |
| Account | Green Studio | One organization's workspace |
| Membership | Priya is an editor at Green Studio | A person's permission in an account |
| Project | Website refresh | Work belonging to one account |
| Task | Review homepage | Work belonging to one project |

Our platform admin runs the whole application. An account manager runs work inside one account. An editor changes projects and tasks. A viewer reads them. Giving someone a manager membership does not make them a platform admin.

The core reference files cover these five collections. Later exercises add public content, uploads, invitations, and background work. These extensions are clearly identified so you know which code is already provided.

## Build it

1. Write down two fictional accounts: Green Studio and Blue Studio.
2. List four people: a platform admin, a Green manager, a Green editor, and a Blue viewer.
3. Write three actions each person should be allowed to perform.
4. Write one action each person must be denied.

## Check your work

You can explain the difference between a person and their account membership. You can also explain why hiding a button cannot prevent someone from calling an API directly.

## If you get stuck

Do not start with every feature at once. The first milestone is simply an app that runs. Permission rules become easier once you have real records to protect.
