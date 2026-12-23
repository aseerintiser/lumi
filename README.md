# Lumi

An AI guide that helps international students in Finland find official answers and check them.

Lumi answers in simple words. Under each fact it shows the exact sentence from the official page, so the student can check it. When no official page has the answer, Lumi says so.

**Research prototype. Not an official service.** This version was designed after the study in my Master's thesis at Tampere University. Students have not tested it.

## Status

The base is ready. The chat is being built, starting with student housing in Tampere.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

`npm run check` looks for leaked keys, then runs the code rules, the tests and a full build. GitHub runs the same check after every change.

## Where things are

| Folder | What is inside |
| --- | --- |
| `content/` | The official pages Lumi may use |
| `src/app/` | The pages people see, and the server addresses |
| `src/lib/` | Reading official pages and finding a sentence word for word |
| `tests/` | The tests |

## How Lumi treats official pages

- It opens a page only when the site's `robots.txt` allows it, and it uses its own name, `LumiBot`.
- It never works around a block.
- It keeps short quotes and links to the page. This repository holds no full copies.

## Credit

Designed by [Md Aseer Intiser](https://aseer.design). Built with Claude as an AI pair programmer.

The code has an MIT licence. The name Lumi, the logo, the characters and the texts are not part of that licence.
