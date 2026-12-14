# Prepify --- Master Project Plan

**Project title:** Prepify: An Adaptive and Personalized Technical
Placement Preparation Platform\
**Document:** Master Product, Functional and Technical Requirements\
**Version:** 1.1\
**Status:** Approved product scope; implementation blueprint\
**Primary reference:** *Prepify: An Adaptive and Personalized Technical
Placement Preparation Platform* (uploaded project paper)\
**Development approach:** Phase-wise implementation with Codex,
verification and Git checkpoints

------------------------------------------------------------------------

## 1. Document purpose

This document is the source of truth for planning and building Prepify.
It defines the product vision, scope, user roles, functional modules,
business rules, core research model, data requirements, non-functional
requirements, acceptance criteria and implementation sequence.

Codex and contributors must consult this document before implementing or
changing project functionality. Phase-specific implementation prompts
may narrow the immediate task, but must not contradict this master plan.
If a requirement changes, update this document deliberately rather than
silently deviating from it.

### 1.1 Source and scope discipline

The research paper establishes the core research model:

1.  Multi-platform coding activity ingestion and normalization.
2.  Four-dimensional competency modeling.
3.  Goal-specific benchmarking and skill-gap identification.
4.  Prerequisite-aware personalized roadmap generation.
5.  Adaptive re-evaluation as new activity becomes available.

The expanded product scope approved for the initial release additionally
includes DBMS, Operating Systems, Computer Networks, aptitude, interview
preparation, resume management, internal quizzes and mock tests,
student-submitted learning resources and a full administration panel.

The expanded modules are product requirements. They must not be
represented as experimentally validated contributions of the research
paper. The paper's initial prototype explicitly treats several of these
areas as future extensions.

------------------------------------------------------------------------

## 2. Product vision

Prepify is a unified technical placement preparation platform that helps
students understand their current preparation, identify meaningful
competency gaps, follow a personalized learning plan and track progress
across multiple preparation domains.

Prepify must not be a generic collection of static course pages. Its
distinguishing capability is the connection between external coding
activity, explainable competency assessment, placement-specific
benchmarks, skill-gap analysis and adaptive recommendations.

### 2.1 Product objectives

-   Consolidate preparation activity and learning resources in one
    platform.
-   Integrate activity from LeetCode, CodeChef, HackerRank and
    GeeksforGeeks where access is available and permitted.
-   Normalize heterogeneous coding activity into a common
    representation.
-   Assess learners across four distinct competency dimensions.
-   Compare learner competency with a selected placement-tier benchmark.
-   Identify and prioritize skill gaps.
-   Generate prerequisite-aware learning roadmaps.
-   Support DSA, DBMS, OS, CN, aptitude and interview preparation.
-   Provide topic-wise quizzes and full-length mock tests.
-   Support secure resume file management.
-   Allow students to submit useful learning resources for administrator
    review.
-   Re-evaluate competency and recommendations as new activity arrives.
-   Provide administrators with configuration and operational controls.

### 2.2 Product principles

1.  **Explainability:** scores, gaps and recommendations must have
    understandable reasons.
2.  **Goal orientation:** preparation is measured against the student's
    selected target.
3.  **Adaptivity:** learner profiles and roadmaps can change when new
    evidence arrives.
4.  **Platform agnosticism:** new coding platforms should be addable
    through adapters and mappings.
5.  **Data integrity:** missing information is unavailable, not zero;
    fabricated activity is prohibited.
6.  **Modularity:** preparation domains should be maintainable
    independently while sharing common learning and progress services.
7.  **Privacy and consent:** external data collection and resume access
    must be controlled.
8.  **Functional completeness:** no visible feature may be represented
    as complete if it is only a placeholder.

------------------------------------------------------------------------

## 3. Approved technology direction

The initial architecture is a **single full-stack Next.js application**,
not a separate frontend/backend monorepo.

  -----------------------------------------------------------------------
  Layer                               Approved direction
  ----------------------------------- -----------------------------------
  Language                            TypeScript

  Web application                     Next.js App Router and React

  Styling                             Tailwind CSS

  UI components                       shadcn/ui and Lucide React

  Database                            MySQL 8

  ORM                                 Prisma 7

  Database driver                     Prisma MySQL driver adapter using
                                      MariaDB connector package

  Authentication                      Better Auth, subject to verified
                                      compatibility with the selected
                                      Prisma/MySQL configuration

  Validation                          Zod

  Forms                               React Hook Form with Zod resolver

  Tables                              TanStack Table where useful

  Charts                              Recharts

  Notifications/toasts                Sonner

  Date utilities                      date-fns

  Source control                      Git

  Development assistant               OpenAI Codex extension for VS Code
  -----------------------------------------------------------------------

### 3.1 Architecture constraints

-   Begin with one Next.js application and one repository.
-   Use server components by default; use client components only where
    interaction requires them.
-   Use server actions or route handlers for appropriate server-side
    operations.
-   Keep business logic out of presentation components.
-   Use service modules for domain operations and repository/data-access
    modules where they add clarity.
-   Centralize database access and configuration.
-   Validate all untrusted inputs on the server.
-   Do not expose database credentials, API keys, session secrets or
    other secrets to client bundles.
-   Do not introduce Fastify or a separate API application for the
    initial architecture.
-   Do not introduce Docker, Redis or other infrastructure unless a
    concrete requirement justifies it.
-   Do not create a monorepo or workspace for the initial application.
-   Use background-job infrastructure for scheduled synchronization and
    re-evaluation. Select the simplest reliable implementation
    compatible with the deployment environment; do not pretend an
    in-process timer is a durable production scheduler.

### 3.2 Dependency discipline

Install dependencies only when a real feature needs them. Avoid
duplicate libraries that solve the same problem. Pin compatible versions
and record important version choices. Verify official compatibility
before integrating major packages, especially authentication and Prisma
adapters.

------------------------------------------------------------------------

## 4. Users, roles and authorization

### 4.1 Student

A student can:

-   Register, authenticate and manage their account.
-   Complete onboarding and maintain an academic profile.
-   Select and change a placement goal.
-   Connect and disconnect coding platform profiles.
-   View synchronization status and imported coding activity.
-   View competency scores, skill gaps and roadmap recommendations.
-   Access DSA, DBMS, OS, CN, aptitude and interview preparation.
-   Attempt quizzes and mock tests.
-   Track learning and assessment progress.
-   Bookmark learning resources.
-   Submit resources for administrator approval.
-   Manage their own resume files and versions.
-   View their own notifications and activity history.
-   Request account/data deletion subject to defined retention and
    operational rules.

A student must not access another student's private records, resume
files, platform connection details, assessment attempts or personal
analytics.

### 4.2 Administrator

An administrator can:

-   Manage student accounts and account status.
-   Manage roles and permissions.
-   Manage placement tiers and benchmark versions.
-   Configure competency scoring weights and scoring rules.
-   Manage subjects, units, topics, subtopics and prerequisites.
-   Manage learning resources and resource categories.
-   Review, approve, reject or request changes to student-submitted
    resources.
-   Manage practice questions, quizzes and mock tests.
-   Manage interview question banks.
-   Monitor platform adapters and synchronization jobs.
-   Review system errors and operational status.
-   Manage selected system settings and notifications.
-   Review audit logs.

Administrative access must be enforced on the server. Hiding an admin
link in the UI is not authorization.

### 4.3 Authorization requirements

-   Apply least-privilege access.
-   Check ownership for student-owned records and files.
-   Check administrator permission for every administrative mutation.
-   Do not trust role values or ownership identifiers supplied by the
    browser.
-   Protect sensitive operations against insecure direct object
    reference.
-   Log important administrative changes.
-   Avoid giving administrators unnecessary access to external platform
    passwords or private credentials.

------------------------------------------------------------------------

## 5. Functional requirements

## 5.1 Authentication and onboarding

**Student requirements**

-   Registration, login and logout.
-   Verify email ownership after registration. Provide expiring, single-use
    confirmation links and a rate-limited resend option.
-   Secure password hashing and session management through the selected
    authentication solution.
-   Password reset/account recovery.
-   Profile creation and editing.
-   Academic information: institution, branch/discipline, graduation
    year and relevant academic details.
-   Placement goal selection.
-   Initial onboarding progress and completion status.
-   Account settings and account deletion request.

**Rules**

-   A student must complete the minimum required profile and select a
    placement goal before goal-specific recommendations are generated.
-   Validate all fields on the server.
-   Never store plaintext passwords.
-   Session and authentication secrets must remain server-side.
-   Require a verified email and active account for student and admin
    access, including existing sessions. Keep verification and recovery
    available before sign-in. Capture development mail privately and
    use SMTP for live delivery.

## 5.2 Student dashboard

The dashboard provides a consolidated preparation overview:

-   Selected placement goal.
-   Four coding competency dimensions and their data availability.
-   Current-versus-target comparison.
-   Highest-priority skill gaps.
-   Platform connection and synchronization status.
-   Recent coding activity.
-   Roadmap progress and next recommended actions.
-   Subject-wise preparation progress.
-   Recent quiz/mock-test performance.
-   Learning consistency indicators where sufficient data exists.
-   Recent competency or roadmap changes.
-   Notifications and pending actions.

The dashboard must distinguish: - Imported external coding activity. -
Student-marked learning progress. - Internal quiz/mock-test results. -
Missing or stale platform data.

Do not merge these different evidence types into a single score without
a documented scoring rule.

## 5.3 Coding platform integrations

Initial platforms:

1.  LeetCode.
2.  CodeChef.
3.  HackerRank.
4.  GeeksforGeeks.

**Student functionality**

-   Add a platform profile using the supported identifier or profile
    URL.
-   Validate profile format and, where possible, verify profile
    existence.
-   Connect/disconnect a profile.
-   Trigger initial and manual synchronization.
-   View last successful synchronization.
-   View synchronization status, errors and available data fields.

**Integration requirements**

-   Implement a separate adapter for each platform.
-   Use authorized APIs or accessible profile data in accordance with
    platform terms and applicable permissions.
-   Do not assume every platform offers a public API or exposes the same
    fields.
-   Do not bypass authentication, access controls, rate limits or
    anti-bot protections.
-   Record source, retrieval time and field availability.
-   Handle timeouts, rate limits, changed response formats and
    unavailable profiles.
-   Make synchronization idempotent so retries do not create duplicate
    activity.
-   Preserve raw/source metadata where justified, while avoiding
    unnecessary personal data retention.
-   Permit future adapters without redesigning the competency model.

A failed external synchronization must not make the rest of Prepify
unavailable.

## 5.4 Unified coding activity

Normalize available source records into a common activity
representation.

Minimum conceptual fields:

-   Student identifier.
-   Platform/source identifier.
-   External problem identifier.
-   Problem title, if available.
-   Topic/subtopic mapping, if available.
-   Difficulty, if available.
-   Completion status, if available.
-   Activity timestamp, if available.
-   Retrieval/synchronization timestamp.
-   Source metadata and data-quality/availability state.

**Rules**

-   Deduplicate repeated records within the same platform using stable
    source identifiers where possible.
-   Preserve platform identity. The same problem appearing on two
    platforms must not silently erase its source provenance.
-   Do not infer missing difficulty, timestamp or topic as a factual
    value.
-   The paper specifies that duplicate problems are counted once per
    platform.
-   Keep imported data distinguishable from manually entered progress.
-   Provide filters for platform, topic, difficulty, status and date
    where the data supports them.

## 5.5 Competency assessment engine

The research model defines four dimensions:

  -----------------------------------------------------------------------
  Dimension                           Meaning
  ----------------------------------- -----------------------------------
  Data Structures and Algorithms      Performance across algorithmic and
  (DSA)                               data-structure topics

  Problem-Solving Consistency         Practice frequency and recency

  Coding Practice Depth               Difficulty distribution of solved
                                      problems

  Topic Coverage Breadth              Number and diversity of distinct
                                      topics/subtopics attempted
  -----------------------------------------------------------------------

The proposed scoring rubric is:

`CL,d = w1 * f_solved + w2 * f_difficulty + w3 * f_recency + w4 * f_coverage`

Each dimension is intended to be represented on a 0--100 scale.

**Requirements**

-   Calculate each dimension independently.
-   Normalize inputs before applying weights.
-   Keep weights configurable and versioned.
-   Account for solved volume, difficulty, recency and coverage as
    defined by the scoring design.
-   Provide an explanation of contributing factors.
-   Preserve competency snapshots over time.
-   Support recalculation when new source activity is ingested.
-   Use deterministic and reproducible calculations for the same inputs
    and configuration.
-   Record the scoring configuration/version used for every snapshot.
-   Support synthetic learner profiles for pre-deployment validation.

**Missing-data handling**

-   Missing attributes must not be assigned zero.
-   Exclude unavailable attributes from the relevant calculation.
-   Renormalize the available feature weights as specified by the paper.
-   Mark a dimension unavailable when evidence is insufficient.
-   Show data coverage/quality so students can interpret scores
    responsibly.

**Important research boundary**

The paper proposes domain-judgment weights and says expert validation
and sensitivity analysis are required. Do not claim that the weights or
resulting scores are empirically validated. The scoring rubric must be
documented, configurable and open to evaluation.

## 5.6 Placement goals and benchmark management

Initial selectable tiers:

-   Service-based SDE.
-   Product-based SDE.
-   Core/Analyst.

Each tier has a target vector across the four coding competency
dimensions.

**Student functionality**

-   Select a tier during onboarding.
-   View the selected tier's benchmark description.
-   Change the selected tier.
-   See current competency compared with the selected benchmark.
-   Understand how changing the goal changes the skill-gap priorities.

**Admin functionality**

-   Create, edit, activate and deactivate tiers.
-   Configure four target values per benchmark version.
-   Record rationale/description and effective version.
-   Preserve benchmark history so past evaluations remain explainable.

**Rules**

-   Validate benchmark values within the supported score range.
-   Benchmarks are configurable reference profiles, not validated
    company-specific cut-offs.
-   Do not claim guaranteed placement eligibility or hiring outcomes.
-   Company-specific benchmarks derived from live job postings are not
    part of the initial research model.

## 5.7 Skill-gap analysis

For each competency dimension:

`Delta_d = TargetCompetency_d - LearnerCompetency_d`

**Requirements**

-   Calculate the gap separately for every dimension.
-   Positive gaps identify areas below target.
-   Zero or negative gaps indicate the target is met or exceeded.
-   Rank positive gaps using documented priority rules.
-   Show strengths as well as gaps.
-   Explain the reason for each priority.
-   Recalculate after a goal change or competency update.
-   Preserve historical gap snapshots and associated benchmark/scoring
    versions.
-   Handle unavailable competency dimensions without fabricating a gap.

## 5.8 Personalized roadmap engine

Generate a learner-specific roadmap using:

-   Current competency profile.
-   Selected placement tier.
-   Positive skill gaps and their priority.
-   Topic taxonomy.
-   Prerequisite relationships.
-   Approved learning resources.
-   Relevant practice tasks.
-   Learner progress and completion status.

**Roadmap item information**

-   Topic/subtopic.
-   Priority.
-   Rationale/recommendation reason.
-   Prerequisites.
-   Suggested learning resources.
-   Practice tasks or external problem links.
-   Status: not started, in progress or completed.
-   Creation/evaluation version and timestamp.

**Requirements**

-   Use an explainable, rule-based engine for the initial release.
-   Respect prerequisite ordering.
-   Example: arrays/strings before advanced dynamic programming; graph
    traversal before shortest-path algorithms.
-   Avoid recommending an advanced topic when required prerequisites are
    incomplete, unless the rules explicitly allow it.
-   Update recommendations when learner evidence or goals materially
    change.
-   Preserve roadmap versions/history.
-   Explain why an item was added, reprioritized or removed.
-   Avoid unnecessary regeneration when inputs have not materially
    changed.

A full knowledge graph and machine-learning recommendation model are
future enhancements, not initial-release requirements.

## 5.9 DSA preparation

Provide a structured DSA learning hierarchy, including topics such as:

-   Arrays and strings.
-   Searching and sorting.
-   Hashing.
-   Two pointers.
-   Sliding window.
-   Linked lists.
-   Stacks and queues.
-   Trees and binary search trees.
-   Heaps and priority queues.
-   Graphs.
-   Greedy algorithms.
-   Backtracking.
-   Dynamic programming.
-   Advanced problem-solving patterns.

The final topic taxonomy and prerequisite graph must be configurable by
administrators.

**Student functionality**

-   Browse subject/topic/subtopic pages.
-   View notes and approved resources.
-   Access curated external coding problems.
-   Filter by topic and difficulty where known.
-   Bookmark resources/problems.
-   Track learning progress.
-   Mark learning tasks complete.
-   View topic-level progress and recommended next steps.

Coding is performed on external platforms. Prepify does not include an
internal editor, compiler or code execution/judging engine in the
initial release.

## 5.10 DBMS preparation

Provide subject → unit → topic → subtopic organization. Initial
suggested coverage:

-   ER model.
-   Relational model.
-   Keys and constraints.
-   Relational algebra.
-   SQL.
-   Joins and subqueries.
-   Functional dependencies.
-   Normalization.
-   Transactions.
-   Concurrency control.
-   Indexing.
-   Query processing.

Support notes/resources, topic completion, practice questions, quizzes,
bookmarks and progress reporting.

## 5.11 Operating Systems preparation

Initial suggested coverage:

-   Processes and threads.
-   CPU scheduling.
-   Process synchronization.
-   Semaphores and mutexes.
-   Deadlocks.
-   Memory management.
-   Virtual memory.
-   Paging and segmentation.
-   File systems.
-   I/O management.

Support notes/resources, topic completion, practice questions, quizzes,
bookmarks and progress reporting.

## 5.12 Computer Networks preparation

Initial suggested coverage:

-   Network models and layers.
-   Physical layer fundamentals.
-   Data-link layer.
-   IP addressing and subnetting.
-   Routing.
-   TCP and UDP.
-   Congestion and flow control.
-   Application-layer protocols.
-   Network security fundamentals.

Support notes/resources, topic completion, practice questions, quizzes,
bookmarks and progress reporting.

## 5.13 Aptitude preparation

**Quantitative aptitude**

-   Percentages.
-   Profit and loss.
-   Ratio and proportion.
-   Averages.
-   Time and work.
-   Time, speed and distance.
-   Probability.
-   Permutations and combinations.
-   Number systems.
-   Data interpretation.

**Logical reasoning**

-   Series.
-   Coding-decoding.
-   Blood relations.
-   Direction sense.
-   Seating arrangements.
-   Puzzles.
-   Syllogisms.
-   Analytical reasoning.

**Verbal ability**

-   Grammar.
-   Vocabulary.
-   Reading comprehension.
-   Sentence correction.
-   Para jumbles.
-   Verbal reasoning.

Support category/topic navigation, timed and untimed practice,
explanations, attempt history, accuracy/time analysis and weak-area
identification.

## 5.14 Quizzes and full-length mock tests

Both are included.

**Topic-wise quizzes**

-   Associated with a subject/topic.
-   Configurable question count and difficulty.
-   Timed or untimed where configured.
-   Store each attempt and response.
-   Show score and explanations.
-   Support review after submission.
-   Feed topic-level assessment analytics.

**Full-length mock tests**

-   Cover one or multiple configured subjects/categories.
-   Support duration and question distribution.
-   Support test instructions and attempt lifecycle.
-   Store answers, score, timing and attempt history.
-   Provide result breakdown by subject/topic.
-   Identify weak areas and recommend revision.

**Assessment integrity and data rules**

-   Store the question/version presented in each attempt so historical
    results remain interpretable if content changes.
-   Enforce server-side timing and submission rules.
-   Do not reveal answer keys before the permitted review stage.
-   Prevent duplicate or inconsistent submission processing.
-   Do not automatically mix quiz/mock scores into the research paper's
    four coding competency dimensions. Any future combined score
    requires a separately documented model.

## 5.15 Interview preparation

Provide organized preparation content for:

-   DSA interview questions.
-   DBMS interview questions.
-   OS interview questions.
-   CN interview questions.
-   Programming-language fundamentals.
-   OOP concepts.
-   Project-based interview questions.
-   Common HR questions.
-   Self-introduction.
-   Strengths and weaknesses.
-   Situational and behavioral questions.
-   Company/role research resources.

Students can browse by category/difficulty, bookmark questions, access
approved answer/reference material, mark preparation/revision status and
track progress.

A live AI interviewer or automated answer evaluation system is not
included unless separately approved and specified.

## 5.16 Resume management

Included functionality:

-   Upload resume files.
-   Maintain multiple resume versions.
-   View file metadata.
-   Download own resume files.
-   Associate a version with a target role or application record where
    supported.
-   Rename/update descriptive metadata.
-   Delete obsolete versions.
-   Maintain upload/version history.

**Security and validation**

-   Validate file type and size.
-   Initial maximum upload size: 10 MB.
-   Store files in private storage, not a publicly browsable folder.
-   Check file ownership on every read/download/delete operation.
-   Use safe download handling and appropriate content headers.
-   Do not expose storage paths or public links unintentionally.

Not included in the initial release: in-app resume builder, ATS scoring
or automated resume improvement suggestions.

## 5.17 Learning resource library

Resource categories include DSA, DBMS, OS, CN, aptitude, interview
preparation and other approved preparation material.

**Student functionality**

-   Browse and search.
-   Filter by subject, topic, category and resource type.
-   Bookmark resources.
-   Open external links.
-   View recommended resources.
-   Track completion where appropriate.
-   Submit new resources/notes/links for review.

**Administrator functionality**

-   Create, edit, publish, unpublish and archive resources.
-   Assign resources to relevant topics.
-   Manage categories and metadata.
-   Review student submissions.
-   Maintain moderation history.

## 5.18 Student-submitted content and moderation

Students may submit learning resources, notes or useful links.

**Submission workflow**

1.  Student submits content with required metadata.
2.  Submission is stored as pending review.
3.  Authorized administrator reviews it.
4.  Administrator approves, rejects or requests changes.
5.  Approved content becomes visible in the shared resource library.
6.  Student receives a status notification.

**Rules**

-   Pending submissions are visible only to their owner and authorized
    administrators.
-   Only approved submissions are publicly discoverable in the shared
    library.
-   Validate URLs and uploaded file types.
-   Apply size limits and ownership checks.
-   Detect likely duplicates where feasible.
-   Record reviewer, decision, timestamp and reason.
-   Allow students to edit/withdraw pending submissions.
-   Do not allow students to publish directly into the shared library
    without moderation.

## 5.19 Learning progress and analytics

Track distinct types of progress:

-   Topic learning progress.
-   Roadmap task completion.
-   Resource completion/bookmarks.
-   Quiz and mock-test attempts.
-   Aptitude performance.
-   Interview preparation status.
-   External coding activity.
-   Competency snapshots and skill-gap history.

Keep these evidence types distinguishable. Progress marked manually by a
student is not the same as verified external activity.

Provide appropriate history and visualizations without implying that
progress alone proves mastery.

## 5.20 Adaptive evaluation and notifications

The paper's initial design specifies weekly scheduled re-evaluation. The
application should support:

-   Scheduled platform synchronization.
-   Manual synchronization.
-   Scheduled competency re-evaluation.
-   Manual re-evaluation where authorized/appropriate.
-   New activity detection.
-   Normalization and validation.
-   Competency recalculation.
-   Skill-gap recalculation.
-   Roadmap update.
-   Evaluation history.
-   Meaningful-change notifications.
-   Failed job reporting and retry handling.

**Operational rules**

-   Jobs must be safe to retry.
-   Duplicate activity must not inflate scores.
-   Record start/end time, status and error details.
-   Do not run overlapping jobs for the same connection if that can
    corrupt or duplicate processing.
-   Avoid generating identical roadmap versions without a meaningful
    input change.
-   Use durable scheduling appropriate to the deployment environment.

## 5.21 Full administration panel

Admin sections should cover:

-   Overview/dashboard.
-   Student and role management.
-   Placement tiers and benchmark versions.
-   Competency scoring configuration.
-   Subject/unit/topic/subtopic management.
-   DSA taxonomy and prerequisites.
-   Learning resources.
-   Student resource moderation queue.
-   Questions and question categories.
-   Quizzes and mock-test configuration.
-   Interview question banks.
-   Platform adapter and sync monitoring.
-   Background jobs and failures.
-   Notifications and selected system settings.
-   Audit logs.

Admin actions that alter benchmark values, scoring weights, topic
prerequisites, published resources or assessment content must be
validated and auditable.

------------------------------------------------------------------------

## 6. Core business rules and invariants

1.  The four research competency dimensions remain distinct.
2.  The core coding competency score is not raw solved-problem count.
3.  Missing source attributes are unavailable, not zero.
4.  Available scoring weights are renormalized when attributes are
    missing, according to the scoring design.
5.  Insufficient data produces an unavailable/insufficient-evidence
    state.
6.  Every competency snapshot records the scoring configuration version.
7.  Every goal-specific gap snapshot records the benchmark version.
8.  Changing the selected placement tier triggers a new gap evaluation
    and may change roadmap priorities.
9.  Roadmap generation respects configured prerequisites.
10. Coding activity is attributed to its original platform.
11. Duplicate problems are counted once per platform as described in the
    paper.
12. External platform access is never guaranteed; integration status
    must be transparent.
13. Student-submitted resources require administrator approval before
    shared publication.
14. Resume files are private and ownership-protected.
15. Student learning progress, assessment results and external coding
    activity remain distinguishable.
16. Quiz/mock-test scores do not silently alter the paper's
    four-dimensional coding competency model.
17. No feature may display fabricated activity, scores, synchronization
    success or assessment results.
18. Historical snapshots must remain interpretable when scoring weights,
    benchmarks or content change.
19. Server-side authorization is mandatory for every protected
    operation.
20. User-facing claims must not imply guaranteed placement or validated
    competency accuracy without evidence.

------------------------------------------------------------------------

## 7. Conceptual data model

This is the initial entity inventory, not the final database schema. The
technical design phase must define exact attributes, cardinalities,
indexes, constraints and deletion behavior.

  -----------------------------------------------------------------------
  Domain                              Candidate entities
  ----------------------------------- -----------------------------------
  Identity                            User, StudentProfile, Role, Session

  Platform connections                ConnectedPlatform, PlatformSync,
                                      SyncJob

  Coding activity                     CodingActivity, CodingProblem,
                                      PlatformProblem, TopicMapping

  Taxonomy                            Subject, Unit, Topic, Subtopic,
                                      TopicPrerequisite

  Competency                          CompetencyDimension,
                                      CompetencyWeightVersion,
                                      CompetencySnapshot, CompetencyScore

  Goals                               PlacementTier, BenchmarkVersion,
                                      CompetencyBenchmark

  Gaps                                SkillGapSnapshot, SkillGap

  Roadmaps                            Roadmap, RoadmapVersion,
                                      RoadmapItem, RoadmapItemResource

  Learning content                    Resource, ResourceCategory,
                                      Bookmark

  Student submissions                 ResourceSubmission,
                                      ModerationReview

  Practice                            PracticeTask, Question,
                                      QuestionOption, QuestionTopic

  Assessments                         Quiz, QuizQuestion, MockTest,
                                      MockTestSection, AssessmentAttempt,
                                      AttemptResponse

  Progress                            LearningProgress, TopicProgress,
                                      ActivityLog

  Interview preparation               InterviewCategory,
                                      InterviewQuestion,
                                      InterviewPreparationStatus

  Resumes                             Resume, ResumeVersion,
                                      ResumeMetadata

  Notifications/admin                 Notification, AuditLog,
                                      SystemSetting

  Background processing               ScheduledJob, JobExecution,
                                      JobFailure
  -----------------------------------------------------------------------

### 7.1 Important relationship expectations

-   A student can connect multiple platform profiles.
-   A connection has multiple synchronization runs.
-   A student has many coding activity records.
-   A source problem can map to multiple topics.
-   A student has multiple competency snapshots over time.
-   A placement tier has versioned benchmark definitions.
-   A student can have multiple gap snapshots and roadmap versions.
-   Roadmap items reference topics, resources and prerequisites.
-   Resources can be associated with multiple topics.
-   A student can bookmark resources.
-   A student can submit multiple resources; each submission has
    moderation history.
-   Quizzes and mock tests contain versioned questions.
-   Assessment attempts belong to one student and preserve presented
    question/answer state.
-   A student can have multiple resume versions.
-   Background job executions and failures are recorded independently of
    UI requests.

### 7.2 Data modeling rules

-   Use stable primary keys and appropriate unique constraints.
-   Index common lookup/filter fields.
-   Use explicit enums or constrained values for finite statuses.
-   Use transactions for multi-record operations that must succeed
    together.
-   Define referential actions deliberately; do not cascade-delete
    important historical records accidentally.
-   Store timestamps consistently and display them in the user's
    appropriate timezone.
-   Store external identifiers with platform context.
-   Avoid storing secrets or unnecessary raw personal data.

------------------------------------------------------------------------

## 8. Non-functional requirements

### 8.1 Security and privacy

-   Secure authentication and session handling.
-   Passwords stored only as secure hashes through the authentication
    solution.
-   Server-side authorization and ownership checks.
-   Input validation on every mutation boundary.
-   Protection against common web vulnerabilities.
-   CSRF/origin protections appropriate to the selected
    framework/authentication approach.
-   Rate limiting for sensitive and abuse-prone endpoints.
-   Secure environment variable handling.
-   No secrets in source control or client bundles.
-   Consent and disconnect controls for external integrations.
-   Private resume storage.
-   Account/data deletion workflow.
-   Audit logs for sensitive administrative actions.
-   Data minimization and appropriate retention rules.

### 8.2 Reliability and integrity

-   Idempotent synchronization.
-   Safe retry behavior.
-   Transactional database updates where needed.
-   Database migrations under version control.
-   Meaningful errors and operational logs.
-   Missing-data handling.
-   Historical scoring/benchmark/roadmap versions.
-   Backup and recovery plan.
-   Graceful degradation when third-party platforms are unavailable.

### 8.3 Performance and scale targets

Initial planning targets, to be validated rather than claimed:

  -----------------------------------------------------------------------
  Measure                             Initial target
  ----------------------------------- -----------------------------------
  Concurrent users                    Approximately 500

  Dashboard response                  Approximately 2--3 seconds under a
                                      defined representative load

  Availability objective              99.9%, subject to hosting and
                                      operational design

  Resume upload limit                 10 MB

  Application                         Responsive web application
  -----------------------------------------------------------------------

Load testing and deployment configuration are required before making
performance or availability claims.

### 8.4 Usability and compatibility

-   Responsive desktop, tablet and mobile layouts.
-   Accessible navigation, forms and controls.
-   Consistent design system.
-   Clear loading, empty, success and error states.
-   Search/filter/sort where useful.
-   Understandable explanations for scores and recommendations.
-   Support current major browsers.
-   Avoid unnecessary visual complexity.

### 8.5 Maintainability

-   TypeScript strictness and explicit types.
-   Modular domain-oriented code.
-   Reusable components.
-   Centralized validation schemas.
-   Consistent error handling.
-   Documented environment variables and commands.
-   Small, reviewable changes.
-   No unexplained `any` types or broad suppression of compiler/linter
    errors.
-   No duplicated business rules across pages.

------------------------------------------------------------------------

## 9. Verification and acceptance criteria

A phase is complete only when its acceptance criteria are met and
relevant verification has been performed.

### 9.1 Project-level quality checks

-   Production build succeeds.
-   Type checking succeeds.
-   Linting succeeds.
-   Database migrations apply successfully in the intended environment.
-   No secrets are committed.
-   Critical user workflows are manually exercised.
-   Responsive layouts and important error/empty states are reviewed.
-   Authorization boundaries are checked.

The initial development workflow does not require a dedicated automated
API testing framework. Use build/type/lint checks and structured manual
verification unless this decision is later changed.

### 9.2 Core end-to-end acceptance workflows

1.  Student registers, confirms email ownership, logs in and completes onboarding.
2.  Student selects a placement tier.
3.  Student connects available coding profiles.
4.  System imports and normalizes accessible coding activity.
5.  Duplicate handling and missing-data rules behave correctly.
6.  Competency engine calculates explainable scores or marks
    insufficient data.
7.  Student sees current-versus-target competency and skill gaps.
8.  Roadmap generator creates a prerequisite-aware plan.
9.  Student progresses through DSA and core-subject learning content.
10. Student attempts topic quizzes and full-length mock tests.
11. Student reviews results and explanations.
12. Student uses aptitude and interview preparation.
13. Student uploads and manages private resume versions.
14. Student submits a resource and sees its moderation status.
15. Administrator approves/rejects a submission and the library reflects
    the decision.
16. New coding activity causes a safe re-evaluation.
17. Roadmap changes only when relevant inputs change.
18. Administrator manages benchmarks, scoring weights, content and
    system operations.
19. Unauthorized users cannot access protected records or files.
20. External platform outages do not disable unrelated Prepify modules.

### 9.3 Synthetic-profile validation

Before relying on real learner data, verify scoring and recommendations
using synthetic profiles such as:

-   High solved count but narrow topic coverage.
-   Low-frequency practice.
-   Mostly easy problems with little difficulty depth.
-   Balanced practice across topics and difficulty.
-   Strong activity on one platform and missing data on others.
-   Stale activity with insufficient recent evidence.
-   Missing topic/difficulty/timestamp attributes.
-   Different placement goals for otherwise identical learner profiles.

Expected behavior must be documented before running each scenario.
Synthetic results validate implementation behavior, not empirical
accuracy with real learners.

### 9.4 Research evaluation plan

The paper proposes evaluation of:

-   Recommendation quality, including mentor/expert relevance ratings.
-   Competency-assessment agreement with independent expert assessment.
-   Usability using the System Usability Scale (SUS).
-   Longitudinal competency changes over a four-to-six-week preparation
    period, where feasible.

These are evaluation activities, not pre-established results. Prepify
must not claim empirical accuracy, usability scores or learning impact
until such evaluation has actually been conducted.

------------------------------------------------------------------------

## 10. Explicit exclusions from the initial release

The following are not initial-release commitments unless separately
approved:

-   Internal coding editor/compiler/code execution/judging.
-   In-app resume builder.
-   ATS-style resume scoring or automatic resume improvement.
-   Live AI interviewer or automated interview-answer scoring.
-   Machine-learning competency prediction.
-   Deep Knowledge Tracing.
-   Full knowledge-graph-based roadmap planning.
-   Company-specific live hiring benchmarks.
-   Guaranteed placement prediction or placement outcomes.
-   Guaranteed access to private or undocumented third-party APIs.
-   Automatic inclusion of quiz/mock-test scores in the four coding
    competency dimensions.

------------------------------------------------------------------------

## 11. Implementation phases

Build in phases. Each phase must be implemented, reviewed and verified
before moving to the next. Phase prompts must refer to this document and
`AGENTS.md`.

  -----------------------------------------------------------------------
  Phase                   Scope                   Completion gate
  ----------------------- ----------------------- -----------------------
  0                       Blueprint,              Requirements and
                          requirements,           project conventions
                          architecture and Codex  approved
                          instructions            

  1                       Next.js scaffold,       Clean app starts,
                          design system, folder   builds and connects to
                          structure, environment  database
                          and MySQL connectivity  

  2                       Prisma schema           Student/admin access
                          foundation, migrations, boundaries work
                          authentication and      
                          authorization           

  2.1                     Email verification      Verification gates access,
                                                  expired and reused links
                                                  fail, resend is limited

  3                       Student profile,        Student can complete
                          onboarding and          onboarding and see real
                          dashboard shell         persisted profile

  4                       Admin foundation and    Admin-only areas and
                          content-management      permissions work
                          framework               

  5                       DSA, DBMS, OS and CN    Topic hierarchy,
                          content modules         resources and progress
                                                  work

  6                       Aptitude, quizzes, mock Assessment workflows
                          tests and progress      and history work
                          analytics               

  7                       Interview preparation   Question tracking and
                          and resume management   secure resume lifecycle
                                                  work

  8                       Coding platform         Available source data
                          adapters and unified    imports and normalizes
                          activity                safely

  9                       Competency scoring and  Synthetic profiles
                          historical snapshots    produce explainable,
                                                  reproducible outcomes

  10                      Placement benchmarks    Goal-specific gaps and
                          and skill-gap analysis  history work

  11                      Personalized roadmap    Prerequisites,
                          engine                  priorities and roadmap
                                                  versions work

  12                      Adaptive                Scheduled/manual jobs
                          synchronization,        safely update learner
                          re-evaluation and       state
                          notifications           

  13                      Full integration,       Project-level
                          security, manual QA and acceptance workflows
                          performance validation  pass

  14                      Deployment,             Reproducible deployment
                          documentation and final and handover
                          evaluation              documentation
  -----------------------------------------------------------------------

### 11.1 Phase execution protocol

For every phase:

1.  Read the relevant master-plan sections and `AGENTS.md`.
2.  Inspect the current repository before changing files.
3.  Confirm scope and acceptance criteria.
4.  Implement the complete phase without unrelated refactoring.
5.  Run the required commands and manual checks.
6.  Report files changed, decisions made, commands run and results.
7.  List known limitations honestly.
8.  Fix phase-blocking defects before proceeding.
9.  Commit a stable Git checkpoint.
10. Update documentation if architecture or requirements changed.

Do not ask Codex to generate the entire application in one prompt. Use a
focused prompt per phase and smaller tasks within a phase when
necessary.

------------------------------------------------------------------------

## 12. Git and project hygiene

-   Initialize Git before substantial implementation.
-   Keep `.env` and all secret files out of version control.
-   Commit `.env.example` with placeholder variable names and
    descriptions only.
-   Use meaningful commit messages.
-   Commit after each stable phase.
-   Do not commit generated secrets, private resume files, database
    dumps containing personal data or local machine-specific artifacts.
-   Keep migrations and relevant seed scripts in source control.
-   Maintain a useful README with setup, environment, database,
    migration and run instructions.

------------------------------------------------------------------------

## 13. Required project documentation

The repository should maintain:

-   `PREPIFY_MASTER_PLAN.md` --- this document; product and requirements
    source of truth.
-   `AGENTS.md` --- persistent Codex implementation rules.
-   `README.md` --- setup, environment, commands and usage.
-   `.env.example` --- documented environment-variable names without
    secrets.
-   Database schema and migration history.
-   Architecture notes when meaningful.
-   Phase verification notes or a concise development log.
-   Deployment and backup/recovery instructions before production
    release.

------------------------------------------------------------------------

## 14. Definition of done

Prepify is ready for its initial release only when:

-   All approved initial-release modules are implemented as functional
    workflows.
-   The four-dimensional research competency model works with
    transparent missing-data handling.
-   Goal-specific benchmarks and skill-gap analysis work.
-   The prerequisite-aware roadmap engine works and adapts to meaningful
    changes.
-   External integrations report truthful availability and
    synchronization status.
-   Learning modules, quizzes, mock tests, aptitude and interview
    preparation work.
-   Resume management is secure.
-   Student-submitted resources require moderation.
-   Full admin workflows and server-side authorization work.
-   Historical records remain interpretable.
-   Critical end-to-end workflows have been manually verified.
-   Build, type-check and lint checks pass.
-   Security, privacy, backup and deployment considerations have been
    addressed.
-   Documentation is sufficient for another developer to install,
    configure, run and maintain the project.

A visually complete interface with nonfunctional controls, hardcoded
demo records or simulated integrations does not satisfy the definition
of done.

------------------------------------------------------------------------

## 15. Change-control rule

**Approved 2026-12-15 — Pre-release additions.** Extend §8.4 with a
persisted light/dark choice across student, admin and authentication
screens. Expand the assessment bank and topic quizzes across all five
subjects (§9.2) and add external DSA practice to each topic. Newly
published problems can refresh roadmap tasks under existing rules.
Verify repeatable installation, preserve edited papers
and earlier attempts, and keep quiz results separate from coding scores.
These additions precede Phase 14 and require no permission or schema changes.

**Approved 2026-12-15 — Team email verification (§5.1).** Allow a clone
to open registration, resend and recovery on a trusted HTTPS Prepify
installation sharing its staging database. Only the host needs mail
credentials. Opening the emailed link in a visible browser completes
the one-time confirmation via POST. Verify expiry, replay rejection and
login gating. Keep private development capture opt-in and retain the
same access checks, data model and research inputs. Deployment is pending.

**Approved 2026-12-14 — Phase 2.1.** Complete email ownership checks
after Phase 2 and before Phase 3. This changes registration, access
permissions and acceptance checks in §§4, 5.1, 8.1, 9 and 11. Reuse
the identity verification records and email verification flag. Test
delivery locally, prevent access until confirmation and preserve role
boundaries. The research model and scoring inputs remain unchanged.

When a new feature or change is proposed:

1.  Identify the affected requirement and module.
2.  Determine whether it changes the research model, product scope, data
    model, permissions or acceptance criteria.
3.  Record the decision in this master plan before implementation.
4.  Update phase dependencies and relevant `AGENTS.md` instructions if
    necessary.
5.  Do not silently change the meaning of the four competency dimensions
    or their scoring inputs.

**Final guiding principle:** Build Prepify as a complete, maintainable
preparation platform whose central differentiator is an explainable,
goal-specific and adaptive competency-to-roadmap pipeline. Every module
must be genuinely functional, and every claim about data, scoring,
integrations or outcomes must be supported by what the system has
actually verified.
