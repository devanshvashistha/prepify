# Competency scoring · algorithm 1

These are provisional engineering choices for master plan §5.5. They require expert review and sensitivity analysis. No overall score, hiring cutoff or placement prediction is produced.

## Evidence

Use Phase 8 events on connected profiles only. A profile is self-declared. File evidence is unverified. The scoring input records platform, problem ID, profile and source event identifiers, source type, retrieval time, event time, outcome, difficulty and topic labels. Exclude lesson marks, assessment scores, interview preparation and placement targets.

Group by platform and normalized problem ID across a student’s profiles. Within each group prefer feed records when present, otherwise use file records. Count a problem once. A solve takes precedence over attempts. Use the most recent known difficulty, combine distinct topic labels and retain all dated practice days. Only events with a known outcome establish participation. Ignore future activity. An unknown date never becomes a retrieval date. Unavailable fields are omitted from their respective calculations. Missing platforms contribute no observations.

Algorithm 1 uses the explicit DSA topic dictionary in `src/lib/competency.ts`. Normalize case, whitespace, hyphens and underscores. Map common aliases to the same family. Do not infer tags from titles. Breadth includes other explicit coding topic labels too. New mappings require an algorithm revision and replay support.

## Version 1 defaults

| Dimension | Solved | Difficulty | Recency | Coverage | Required evidence |
| --- | ---: | ---: | ---: | ---: | --- |
| DSA | 30 | 30 | 10 | 30 | At least 3 problems with known outcome and recognized DSA tags |
| Consistency | 10 | 0 | 90 | 0 | At least 3 distinct problems with dated practice in the last 28 UTC days |
| Depth | 10 | 90 | 0 | 0 | At least 3 solved problems with known difficulty |
| Breadth | 0 | 0 | 0 | 100 | At least 3 problems with known outcome and topic labels |

All factors are on 0–100. Solved volume is 100 times the distinct known solves divided by 30, capped at 100. Difficulty averages 25, 60 or 100 for easy, medium or hard solves with known difficulty. Recency is 70% active days relative to a target of 14 (capped) plus 30% freshness. Freshness is 100 times one minus the age in UTC days of the latest activity divided by the 28-day window, floored at zero. Today is day zero. Recency requires at least one dated observation. Old observations with no activity inside the window contribute observed zero to that factor. Consistency itself requires sufficient recent evidence. Coverage is 100 times distinct labels divided by 12, capped at 100.

DSA uses only DSA-tagged problems, counts only solved DSA families for coverage and uses all their practice dates for recency. Consistency uses only recent practice and solves dated within the window. Depth uses all known solves and their difficulty distribution. Breadth uses distinct attempted or solved topics. These scope and eligibility rules protect the dimension meanings. Default thresholds, targets, window, difficulty points, frequency share and weights are configurable. Each row totals 100 and its defining factor must retain priority. A missing factor is dropped. Divide each remaining weight by their sum, multiply by its normalized value and sum without intermediate rounding. Round final scores to two decimal places. No eligible evidence or no remaining weight produces an unavailable result. Observed zeros remain numeric.

## Predeclared synthetic expectations

Fixed evaluation time is 2026-12-14 12:00 UTC. These expectations were written before executing the scenarios.

1. Many solves in one topic produce lower breadth than balanced practice even at higher volume.
2. Concentrating the same recent problems on a single day lowers consistency.
3. Easy-only practice produces lower depth than mixed difficulty at equal volume.
4. Balanced practice yields four available scores within bounds and high coverage.
5. One populated platform gives the same scores when other profiles have no evidence.
6. Moving all practice outside the window makes consistency unavailable and leaves historical difficulty measurable.
7. Missing topics block DSA and breadth. Missing difficulty blocks depth. Missing dates block consistency. DSA renormalizes remaining weights when difficulty and dates are absent.
8. Changing only the placement goal has no effect on any dimension.

Also check all-empty input, measured zero, repeated solves, multiple attempts, cross-platform attribution, feed priority, configuration changes, invalid settings, fixed-time repeatability and replay from serialized inputs. Synthetic results establish implementation behavior only.

## Observed results

Run `npm run check:competency` against the migration defaults. All eight expectations passed. A dash means insufficient evidence.

| Scenario | DSA | Consistency | Depth | Breadth |
| --- | ---: | ---: | ---: | ---: |
| Narrow | 61 | 100 | 65.5 | 8.33 |
| One practice day | 82 | 41.5 | 65.5 | 100 |
| Easy only | 77.5 | 100 | 32.5 | 100 |
| Balanced | 88.5 | 100 | 65.5 | 100 |
| One populated platform | 88.5 | 100 | 65.5 | 100 |
| Stale | 78.5 | — | 65.5 | 100 |
| Missing dates and difficulty | 100 | — | — | 100 |
| Missing topics | — | 100 | 65.5 | — |
| Each of three goals | 88.5 | 100 | 65.5 | 100 |

Removing dates and difficulty from the balanced profile leaves two saturated DSA factors, each weighted at 50%. The resulting 100 illustrates why scores with different evidence coverage need careful interpretation. Recent attempts alone can earn recency credit and show broad exposure without demonstrating mastery.

## History and replay

Each snapshot retains the normalized evidence, evaluation instant, result and immutable configuration reference. For algorithm 1, call `evaluate(snapshot.evidence, snapshot.config.settings, snapshot.evaluatedAt)` using the linked configuration. Preserve this implementation when introducing future algorithms. Historical reports display the stored result. Configuration publication never rewrites history. A new version takes effect at the next evaluation. [Weekly jobs](OPERATIONS.md) recalculate recency even without new events.
