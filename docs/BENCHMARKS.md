# Placement benchmarks and skill gaps

Version 1 uses provisional educational references selected for testing. They have no empirical validation or company-specific meaning. Scores and targets use the same 0–100 scale. Full-access administrators can revise them through audited publication.

| Goal | DSA | Consistency | Depth | Breadth |
| --- | ---: | ---: | ---: | ---: |
| Service-based SDE | 60 | 70 | 50 | 65 |
| Product-based SDE | 85 | 75 | 80 | 75 |
| Core/Analyst | 50 | 60 | 40 | 65 |

Subtract the saved score from the target in integer hundredths. Rank only positive shortfalls from largest to smallest with one plus the number of larger gaps. Equal gaps share rank and display in DSA, consistency, depth, breadth order. A zero meets the target. A negative gap exceeds it. Unavailable scores have neither gap nor rank. No extra weights or goal-specific adjustments enter the underlying competency engine.

## Expected checks before execution

- For scores of 70, 60, 65 and 75, the product tier yields three equal +15 shortfalls and a met breadth target. Service yields only a +10 consistency shortfall. Core has no shortfall. Scores must stay identical.
- A missing score stays unavailable even at a zero target. Scores of zero are measurable. Two equal largest shortfalls share first and the next ranks third. Reject absent, extra, nonnumeric, negative, above-100 and overprecision targets.
- Repeated reads of pending selections create one comparison per selection, score and benchmark. New evidence produces a new comparison. Replacing targets changes subsequent comparisons without editing previous results. Inactive tiers and absent benchmarks pause comparisons. Only the owner sees history and only authorized administrators can change tiers or targets.

## Evaluation lifecycle

The active tier uses its highest published version. Each publication is effective immediately. Full-access admins provide a description and rationale. Tier edits and publications share an optimistic revision check and an audit transaction. Keep at least one active tier for onboarding. A new tier can remain inactive until its targets are ready.

Goal changes and competency captures evaluate inside the learner transaction. Dashboard and gap requests reconcile the latest published benchmark on demand. For learners without a snapshot, capture available activity first. An existing snapshot keeps its original date and configuration until competency is recalculated. The authenticated `goalComparison()` service returns the current comparison or null and optionally paged history for use by subsequent phases.

Under a learner lock, process the current selection and up to 25 eligible outstanding requests per pass. Legacy selections use scores and benchmarks available when processed. Their selection and comparison times are displayed separately. These are retrospective comparisons, not estimates of past skill. Inactive or unconfigured tiers wait until eligible. Replaying the same selection, competency and benchmark reuses the saved result. Earlier comparisons store their own tier name, targets, scores, gaps and priorities. The linked competency identifies its scoring version. The linked benchmark preserves its description and rationale.

## Observations

`npm run check:gaps` matched the expected values, including ranks 1, 1, 3 for two equal largest gaps. A disposable MySQL run processed two pending requests once across concurrent report and dashboard reads. Importing six solves created a third report, switching tiers a fourth with the same competency ID, and publishing replacement targets a fifth on the next read. Earlier comparisons remained identical. Missing targets resumed after publication. Inactive selections paused and student isolation and permission checks passed. No live hiring or recommendation effectiveness conclusions follow from these checks.
