# Lumi

An AI guide that helps international students in Finland find official answers and check them.

Lumi answers in simple words. Under each fact it shows the exact sentence from the official page, so the student can check it. When no official page has the answer, Lumi says so.

**Research prototype. Not an official service.** This version was designed after the study in my Master's thesis at Tampere University. Students have not tested it.

## Status

The chat works at https://lumi.aseer.design for student housing in ten Finnish cities, and for banks, work and student healthcare in the whole country. Search engines cannot see the site yet.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

The ready questions work without a database or an AI key. Typed questions need both, and `.env.example` lists the settings.

`npm run check` looks for leaked keys, then runs the code rules, the tests and a full build. GitHub runs the same check after every change.

## Where things are

| Folder | What is inside |
| --- | --- |
| `content/` | The official pages Lumi may use, the cities, the contacts and the ready answers for each city |
| `drizzle/` | The SQL that creates the database tables |
| `src/app/` | The pages people see, and the server addresses |
| `src/db/` | The tables, explained, and the daily limits |
| `src/components/chat/` | The chat, the check on the page and "How Lumi checked this" |
| `src/lib/` | Reading official pages and finding a sentence word for word |
| `src/lib/reply/` | From a typed question to a checked answer: search, prompts and checks |
| `tests/` | The tests, with a small practice database |

## How Lumi treats official pages

- It visits each page once a night, and at most three times a day.
- It opens a page only when the site's `robots.txt` allows it, and it uses its own name, `LumiBot`.
- It never works around a block.
- It shows short quotes and links to the page. The text it searches stays in a private database, and this repository holds no copies.

## Credit

Designed by [Md Aseer Intiser](https://aseer.design). Built with Claude as an AI pair programmer.

The code has an MIT licence. The name Lumi, the logo, the characters and the texts are not part of that licence.
