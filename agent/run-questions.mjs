// Asks a running agent every test question and grades the answers.
//   ASK_URL=http://localhost:3000/api/ask npm run ask:test
// The agent takes POST {"question": "..."} and returns {"answer": "...", "sources": ["/#about"]}.
// Each question is a paid model call once a real agent is behind the URL.
import { QUESTIONS, grade } from "./questions.mjs";

const url = process.env.ASK_URL;
if (!url) { console.error("Set ASK_URL to the agent's address."); process.exit(2); }

let failed = 0;
for (const q of QUESTIONS) {
  let problems, answer = "";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q.ask }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const reply = await res.json();
    answer = reply.answer;
    problems = grade(q, reply);
  } catch (e) { problems = [e.message]; }
  if (problems.length) { failed++; console.log(`FAIL ${q.id}: ${q.ask}\n     ${problems.join("; ")}\n     > ${answer}`); }
  else console.log(`ok   ${q.id}`);
}
console.log(`\n${QUESTIONS.length - failed} of ${QUESTIONS.length} passed`);
process.exit(failed ? 1 : 0);
