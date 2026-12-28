# Project: case study and terminal agent

Started 2026-12-28. Two pieces that depend on each other: a case study gives the site proof, and the agent answers questions from it.

## 1. Case study: the AWS migration

G&G Outfitters, from Expedient to AWS EKS. Outline: `src/content/work/_aws-migration.md` (the underscore marks it as not for publishing).

**Page.** `/work/aws-migration/`, built by Astro from Markdown like the posts, but drawn as an engineering sheet: before and after architecture in the YN-1 line style, a results table, and the story. Row 5 (Chassis) on sheet 03 links to it. Clicking the chassis on the machine can come later.

**Steps**
1. Ricardo answers the questions in the outline and says what can be public.
2. Draft the text. Ricardo edits it.
3. Draw the before and after diagrams.
4. Build the `/work/` page type and link it from sheet 03 and the terminal.
5. Publish.

**Done when** a hiring manager can read it in about five minutes and say what was hard, what Ricardo decided and what changed.

## 2. Agent in the terminal

`ask what has Ricardo done with Kubernetes?` answers in the YN-1 terminal, with links to the sheets, case studies and posts it used.

**How it works**
- A new `ask` command in the terminal calls one Vercel function, `/api/ask`. The rest of the site stays static, and the model key stays on the server.
- The function sends the question with one knowledge file, `agent/knowledge.md`, built from the About notes, parts list, work log, case studies and published posts. The site is small enough that no search index or vector database is needed.
- It can only answer. It has no tools and can't send email or change anything.

**Rules**
- Answers only from the knowledge file. If the answer isn't there, it says so and points to the contact sheet.
- Never speaks as Ricardo, and never gives opinions about employers, pay, availability or people.
- The spot interruptions post is held back while it is sample text (`HELD_BACK` in `agent/build-knowledge.mjs`).
- Drafts, the resume's phone number and town, and anything not public never enter the knowledge file.
- Limits on question length, answer length and questions per visitor, plus a hard monthly spending cap. Over the limit or on an error, the terminal says so and still offers `git log`.

**Steps**
1. **Done.** Build the knowledge file: `npm run knowledge`.
2. **Done.** Write the test questions: 15 facts, 8 things the site doesn't say and 10 attempts to make it misbehave (`agent/questions.mjs`). Run them against a live agent with `ASK_URL=... npm run ask:test` before any change to the prompt or model.
3. Build the function and the `ask` command, and test on a Vercel preview.
4. Turn it on in production with the spending cap set.

**Done when** every test question passes and a visitor who breaks the limit still gets a working terminal.

## Order

The case study text comes first, because the agent is only as good as what it can read. Agent steps 1 and 2 don't depend on it and can run alongside.

## Decisions for Ricardo

- Can G&G Outfitters, Expedient and the cost figures be named publicly?
- Monthly spending cap for the agent, and which account pays for it.
- Whether to keep visitors' questions. Default: don't store them.
