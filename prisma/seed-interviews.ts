import { PrismaClient, type Difficulty, type InterviewCategory } from "../src/generated/prisma/client";
import { databaseAdapter } from "../src/server/database-adapter";
import { interviewEdit } from "../src/validation/interviews";

const entries: [string, InterviewCategory, Difficulty, string, string, string?][] = [
  ["lookup", "DSA", "EASY", "When would you replace a linear search with a hash map?",
    "Give an example with repeated lookups. Compare a one-time linear build and extra memory against expected constant-time lookups. Mention collisions and why a single search may not justify the index."],
  ["cache", "DSA", "HARD", "Design a bounded cache that evicts the least recently used key.",
    "Pair a key-to-node map with a doubly linked list ordered by access. Move hits and updated entries to the front. When full, remove the tail from both structures. Walk through capacity one and explain expected constant-time operations."],
  ["transfer", "DBMS", "MEDIUM", "How would you keep a transfer consistent if a process stops halfway through?",
    "Use a single transaction for the debit and credit. Check the available balance under suitable concurrency control, commit both writes together and roll back failures. Explain how a unique operation ID helps with retries.",
    "https://www.postgresql.org/docs/current/tutorial-transactions.html"],
  ["index", "DBMS", "HARD", "Why might a new index fail to speed up a query?",
    "Discuss selectivity, table size and the order of columns in a composite index. Compare execution plans and representative timings. Include the storage and write costs in your recommendation."],
  ["threads", "OS", "EASY", "What do two threads in the same process share?",
    "Distinguish the common address space and process resources from each thread’s stack and registers. Use a shared counter to explain why updates may need synchronization."],
  ["locks", "OS", "MEDIUM", "How could two tasks deadlock while updating two records?",
    "Trace one task holding A and waiting for B while another holds B and waits for A. Explain a consistent lock order and what to do if acquiring a lock fails."],
  ["http", "CN", "MEDIUM", "What happens on a first visit to an HTTPS site?",
    "Describe name resolution, connection setup, TLS verification and an HTTP request and response. State which transport you assume and where caching might remove steps.",
    "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview"],
  ["retry", "CN", "HARD", "A request timed out. How do you decide whether to retry it?",
    "A timeout alone does not reveal whether the server committed the work. Discuss idempotent operations, request identifiers, bounded backoff and checking an existing result."],
  ["alias", "LANGUAGE", "EASY", "Why might changing one list also change another variable’s value?",
    "Sketch two names referring to the same mutable list. Contrast rebinding with mutation, then show how a shallow copy still shares nested objects.",
    "https://docs.python.org/3/tutorial/classes.html"],
  ["errors", "LANGUAGE", "MEDIUM", "How do you handle a failure when reading a file?",
    "Choose a language. Describe resource cleanup on every path, catch only errors you can handle and preserve the cause when reporting failure. Distinguish an empty file from a failed read."],
  ["objects", "OOP", "EASY", "What does encapsulation buy you in a booking system?",
    "Let a booking expose operations such as confirm and cancel. Keep the transition checks inside those operations so callers cannot create invalid combinations of state."],
  ["composition", "OOP", "MEDIUM", "When would you favor composition over inheritance?",
    "Consider a report with interchangeable exporters. Inject an exporter with a small interface, then explain how adding an output format affects existing classes and tests."],
  ["demo", "PROJECT", "EASY", "Walk me through a project you helped build.",
    "Start with the user and problem. Draw the main data path, identify your own contribution and demonstrate one working feature. Use an observed result and be clear about what remains untested."],
  ["tradeoff", "PROJECT", "HARD", "What technical decision would you reconsider at ten times the load?",
    "State the current workload and a measurable bottleneck hypothesis. Compare two options, their operational costs and a rollback path. Explain the measurement that would change your decision."],
  ["why", "HR", "EASY", "Why are you interested in this role?",
    "Pick a specific responsibility from the vacancy. Connect it to work you have done, one skill you hope to deepen and a question about the team’s priorities."],
  ["feedback", "HR", "MEDIUM", "How do you prefer to receive feedback?",
    "Describe a real example, the feedback format that helped and a concrete change you made. Explain how you check whether the change was useful."],
  ["intro", "INTRODUCTION", "EASY", "Introduce yourself in one minute.",
    "Open with your current focus, give one relevant project example and close with the contribution you want to make. Rehearse aloud and remove details that repeat the resume."],
  ["audience", "INTRODUCTION", "MEDIUM", "How would you introduce your technical work to a nontechnical interviewer?",
    "Name the problem in the user’s words. Describe your contribution with a concrete example, give a verifiable outcome and pause for questions."],
  ["strength", "STRENGTHS", "EASY", "Which strength has helped your team most?",
    "Choose one strength and describe a situation where it changed the team’s work. Separate your contribution from the team’s result and mention how a teammate could confirm it."],
  ["weakness", "STRENGTHS", "MEDIUM", "What are you actively working to improve?",
    "Pick a genuine limitation. Describe its effect, the habit you are trying and how you will judge improvement. Avoid invented results."],
  ["conflict", "BEHAVIORAL", "MEDIUM", "Tell me about a disagreement over a deadline.",
    "Use situation, task, action and result. Explain the conflicting constraints, how you listened, which scope decision was made and what you learned."],
  ["incident", "BEHAVIORAL", "HARD", "A release fails shortly before a demo. What do you do?",
    "Check the user impact, communicate early and choose a safe fallback. Assign investigation and updates, then describe how to verify recovery and prevent a repeat."],
  ["role", "RESEARCH", "EASY", "How would you research the responsibilities behind a job title?",
    "Start with the actual posting. Compare it with a public occupational profile, mark assumptions and prepare questions about responsibilities, expected skills and the first few months.",
    "https://www.onetonline.org/"],
  ["company", "RESEARCH", "MEDIUM", "What would you ask after researching a company’s product?",
    "Read the official product page, recent release notes and team description. Identify a customer problem, cite a dated public source and ask how the team measures a relevant outcome."],
];

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw Error("Missing MIGRATION_DATABASE_URL");
const db = new PrismaClient({ adapter: databaseAdapter(url, process.env.MYSQL_PUBLIC_KEY_PATH) });
try {
  const data = entries.map(([key, category, difficulty, prompt, guidance, reference = null]) => {
    const fields = { category, difficulty, prompt, guidance, reference, published: true };
    interviewEdit.parse({ action: "interview", ...fields });
    return { id: "interview-" + key, ...fields };
  });
  const count = await db.$transaction(async tx => {
    const added = await tx.interviewQuestion.createMany({ data, skipDuplicates: true });
    if (added.count) await tx.auditEvent.create({ data: {
      action: "INTERVIEWS_INSTALLED", details: "Starter bank v1 · " + added.count + " questions added",
    } });
    return added.count;
  });
  console.log("Added", count, "interview questions. Existing entries preserved.");
} finally {
  await db.$disconnect();
}
