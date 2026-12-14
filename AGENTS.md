# Prepify — contributor instructions

Read `PREPIFY_MASTER_PLAN.md` before every phase. It is the approved source of truth; phase prompts narrow scope, not requirements.

## Stack and architecture (§3, §8.5)
- One full-stack Next.js App Router application, React, strict TypeScript, Tailwind CSS, shadcn/ui and Lucide React.
- Use MySQL 8 and Prisma 7 with the MariaDB connector adapter. Verify Better Auth compatibility with this configuration before integration.
- Zod, React Hook Form with Zod resolver, TanStack Table where useful, Recharts, Sonner and date-fns. Git for version control.
- Server components by default; client components only for interaction. Use server actions or route handlers for server operations.
- Separate domain services from presentation; use repositories where useful. Centralize database access, configuration, validation and error handling. Avoid duplicated rules, unexplained any and broad lint/type suppressions.
- Validate untrusted inputs server-side and never expose secrets to clients. No separate API application, Fastify, monorepo or workspace. Justify added infrastructure such as Docker or Redis with a concrete requirement. Use durable jobs for scheduled sync and re-evaluation.
- Install only needed dependencies, avoid overlapping libraries, pin compatible versions, document choices and verify official compatibility.

## Authorization (§4.3)
- Require active, email-verified accounts for protected access, including existing sessions. Keep verification and recovery available before login (§5.1).
- Enforce least privilege and ownership on every protected server operation; check admin permissions on every admin mutation. Never trust browser roles or owner IDs. Prevent IDOR, audit important admin changes and avoid unnecessary admin access to private credentials.

## Mandatory business invariants (§6)
1. Keep DSA, consistency, practice depth and topic coverage breadth distinct.
2. Competency is not raw solved count.
3. Missing source attributes are unavailable, never zero.
4. Renormalize available feature weights when attributes are missing.
5. Insufficient evidence yields an unavailable state.
6. Record scoring configuration version in every competency snapshot.
7. Record benchmark version in every goal-specific gap snapshot.
8. Goal changes trigger gap evaluation and may reprioritize roadmaps.
9. Respect configured prerequisites in roadmaps.
10. Preserve original platform provenance.
11. Count duplicate problems once per platform.
12. Never guarantee external access; report integration status truthfully.
13. Require admin approval before shared publication of student submissions.
14. Keep resumes private and ownership-protected.
15. Distinguish manual learning progress, assessments and external activity.
16. Never silently incorporate quiz/mock scores into coding competency.
17. Never fabricate activity, scores, sync success or assessment results.
18. Preserve historical interpretability across scoring, benchmark and content changes.
19. Require server-side authorization for all protected operations.
20. Never claim guaranteed placement or validated accuracy without evidence.

## Exclusions (§10)
No internal coding editor/compiler/execution/judge, resume builder, ATS scoring or automatic resume improvements, live AI interviewer or automated answer scoring, ML competency prediction, Deep Knowledge Tracing, full knowledge-graph roadmap planning, live company-specific hiring benchmarks, guaranteed placement prediction/outcomes, guaranteed private or undocumented API access, or automatic quiz/mock inclusion in coding competency. Obtain separate approval before expanding scope. Do not bypass platform access controls or misrepresent research validation.

## Phase protocol (§11.1, §12–13)
1. Reference `PREPIFY_MASTER_PLAN.md` and `AGENTS.md` in each phase prompt. Read both, inspect the repository and confirm scope and acceptance criteria.
2. Implement only the current phase, in small reviewable changes; avoid unrelated refactoring and placeholders presented as working features.
3. Run applicable build, type, lint, migration and structured manual checks; record actual results and limitations. No dedicated API test framework required initially.
4. Fix blocking defects before advancing; update `docs/DEVELOPMENT_LOG.md` with files, decisions, commands and results. Review and commit a stable checkpoint with a meaningful message.
5. Keep secrets, private uploads and personal database dumps untracked. Track safe placeholder-only `.env.example`, migrations and relevant seeds. Maintain README, architecture notes and deployment/backup documentation as applicable.

## Change control (§15)
Identify affected requirements and modules. Assess impacts on research, scope, data, permissions and acceptance criteria. Record approved changes in the master plan before implementation. Update phase dependencies and these instructions as needed. Never silently redefine competency dimensions or inputs.
