# Weekly jobs, notifications and moderation

## Scheduler setup

Use the same release and database as the web app. Run the migrations and reapply the runtime grants first. Set a dedicated random JOB_SECRET on the web server and scheduler. Generate it with the command in .env.example. Use 32–128 letters, digits, underscores or hyphens. Keep it separate from the authentication secret. Restart Next.js after environment changes.

The trigger is POST /api/jobs with Authorization set to Bearer followed by a space and the secret. A missing server secret disables it. The response gives counts and sanitized outcomes. The included Node script uses APP_URL and JOB_SECRET, rejects redirects and requires HTTPS outside local development. Run `npm run jobs:tick` once to verify the deployment. This processes actual eligible accounts and may call configured feeds.

Configure an external scheduler to invoke the script every minute. For example, with Node on the scheduler PATH, a protected environment and the application at /srv/prepify, use the following cron entry.

```cron
* * * * * cd /srv/prepify && /usr/bin/node scripts/tick.mjs
```

Supply only APP_URL and JOB_SECRET to a standalone runner. Alternatively choose a managed scheduler that sends this authenticated POST directly. On Windows, use Task Scheduler to run node.exe with scripts/tick.mjs in the checkout as its working directory, repeating every minute indefinitely. Use the protected environment or pass --env-file=.env before the script. Keep secrets out of the URL, command arguments, repository and logs. Allow at least 90 seconds per invocation. Monitor scheduler failures separately from job outcomes. An HTTP 200 means the trigger ran. Check individual outcomes and the failures view in /admin/jobs.

## Queue contract

The first call each UTC week beginning Monday admits up to 100 connected profiles with authorized feed configuration and 100 active, verified, onboarded students. Later calls admit the next eligible batch. Each weekly target has a unique slot. Missed ticks catch up in the current week. No synthetic past evaluations are generated. File-only profiles keep manual imports. Weekly evaluation runs independently of feed availability and lets dated practice age out of the scoring window.

Each trigger claims at most three due jobs. An atomic conditional write leases a job for two minutes. Each attempt has a start, finish and sanitized outcome. The next claim after lease expiry records interruption and fences out the old result. Existing connection reservations prevent concurrent imports. Learner locks serialize score, gap and plan updates. Replayed imports and equivalent plans retain the existing deduplication rules.

Transient failures retry after two and ten minutes, with three attempts total. Invalid data, denial and unavailable profiles require investigation. Inactive accounts, disconnected profiles and missing feed configuration are skipped. Full-access admins can request a fresh run or one retry job per failed job. An explicit retry has its own bounded attempt budget. Weekly settings affect new admissions only. The trigger must keep running to process retries and expired leases. Student sync history remains under Coding activity. Manual recalculation also writes job history.

## Notifications and resources

The inbox records changes in score availability, changes of at least five points versus the prior evaluation, roadmap structure or priority changes, terminal sync failures, review decisions and direct administrator messages. Progress-only roadmap revisions do not alert. Failure alerts use the last successful sync or connection time to group an outage. Read state belongs to the recipient. Admin message retries use the original request ID.

Students can submit a published topic, title, HTTPS link and/or plain notes. A UTF-8 .txt file up to 8 KB can supply the notes. Only its validated text is retained, limited to 4,000 characters. URLs are rendered as text for review and never fetched by the server. Reviewers should check destination safety, accuracy, permission to publish and duplicate flags. Exact URL or same-topic title matches are advisory. The curriculum enforces distinct titles within each topic.

CONTENT administrators can approve, reject or request changes with a reason. Review history stores the reviewed revision, decision, reviewer and time. The approval transaction creates a published reading, audit event and private status notification. No draft is indexed by the library. Pending and returned drafts can be edited or withdrawn by their owner. Final decisions are closed. Corrections require a new submission or an authorized curriculum edit. Approved resources can be archived through curriculum management.
