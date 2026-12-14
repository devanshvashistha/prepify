# Personal roadmap · rules version 1

A plan uses the active selection's Phase 10 comparison. Each saved version points to that comparison, its original goal, scoring configuration, competency snapshot and benchmark. Only positive gaps create work. A missing dimension gives no evidence for that dimension. An inactive goal or absent benchmark pauses planning and preserves read-only history.

## Matching and order

The four dimensions measure coding. The initial catalog is the published DSA subject, including new administrator-defined units, topics and items under its stable ID. No inference is made about performance in other subjects. Matching uses structured content types and difficulty, without guessing tags from titles.

| Positive gap | Work included |
| --- | --- |
| DSA | Topics with lessons, to study the technique |
| Consistency | Easy problems for regular sessions |
| Depth | Medium and hard problems for difficulty practice |
| Breadth | Problems across distinct topics, including unknown difficulty |

Combine matching topics and all transitive prerequisites once. The strongest applicable rank propagates to prerequisites. Ties use DSA, consistency, depth, breadth, then curriculum order. Place parents before children, choosing the lowest numerical rank available and then unit/topic order. Missing parents, cycles and all their dependents are withheld. List their published titles separately. The first unfinished, unlocked step is next.

A roadmap step requires the topic lessons and all practice matching positive gaps. Other resources are suggested. When there are no lessons, Phase 5 requires all published items. A step is in progress when some required tasks are marked and complete when all are marked. Unlocking follows Learn's lesson rule through the entire prerequisite chain. Undoing completion or revising a required lesson can relock descendants. Preserve their marks but hide their actions until eligible. Marks are manual and separate from external activity, assessments and scoring.

## Material changes

Evaluate inside the learner transaction on goal selection, competency updates and DSA completion changes. Dashboard, gap and roadmap reads pick up published curriculum and benchmark changes. Reuse the latest version when the plan fingerprint matches. Include the rules version, tier identity and name, unknown dimensions, positive ranks, selected content and revisions, ordered dependencies, task state and availability. Ignore bookmarks, retrieval times, unrelated content, evaluation IDs and score fluctuations that leave ranks and eligibility unchanged. A return to an earlier state after a different version is a new transition. Preserve original titles, item IDs and revisions, reasons, status and changes. History has no live task controls or resource links.

## Expected checks before execution

- A depth-only profile gets the medium and hard practice chain with shared foundations once. A consistency-only profile gets easy practice. Broad coverage includes unknown difficulty. Equal priorities keep a deterministic order.
- Missing parents and cycles block their descendants without hiding independent tasks. No gaps and unknown scores yield distinct empty states. A partial profile uses only known shortfalls.
- A completed prerequisite unlocks its children. Reopening or revising it relocks them. Earlier snapshots retain their original titles and progress. Archiving removes tasks from the active plan.
- Concurrent reads, repeated imports, same-rank score changes and bookmarks should not generate new versions. Goal switches, changed priorities and relevant curriculum edits should. Keep histories private and reject locked completion and stale revision submissions.

## Observations

`npm run check:roadmap` passed. The depth-only fixture emitted the common foundation once, then both intermediate topics, then the advanced topic. A missing parent and a cycle withheld four affected topics while leaving an independent lesson available. The consistency-only fixture selected the easy exercise. A profile with no known scores generated no tasks.

In an isolated MySQL preview, six synthetic solves produced 14 steps for a product goal. Repeated imports, bookmarks and concurrent reads kept version 2. Completion, reopening, switching to a service goal, revising a lesson and archiving a problem produced ten versions in total. At mobile width, completing the revised lesson advanced the next step to Hashing and retained the previous partial status in history. The final repeat run confirmed saved progress on locked steps and paginated history. These checks establish behavior only. Recommendation quality and scale still need evaluation.
