# Coding activity

## What works out of the box

A signed-in student with completed onboarding can connect profiles at `/coding`, import their own permitted records, inspect recent runs and filter activity. A saved handle identifies a profile the student entered. No platform ownership challenge is available. Account email verification applies only to Prepify.

On connect and manual sync, the server checks for a configured, authorized HTTPS feed. Without one, it records UNSUPPORTED, leaves the last successful sync empty and offers file import. An imported file never proves account ownership, existence or a successful network sync. A matching feed response establishes only that the configured source recognizes the handle. Disconnect hides the profile and its records, interrupts active runs and preserves history for reconnection.

## Platform review, 14 December 2026

No authorized live personal practice-history endpoint was configured or tested for any of the four platforms. No first-party fields are assumed available. The rules below describe Prepify’s import conventions. Check current terms and authorization before enabling any remote source.

| Platform key | Accepted HTTPS profile path | Problem key | Access decision |
| --- | --- | --- | --- |
| LEETCODE | leetcode.com/u/handle | Lowercase problem slug | [LeetCode terms](https://leetcode.com/terms/) prohibit scraping. No website or undocumented GraphQL calls. |
| CODECHEF | www.codechef.com/users/handle | Uppercase problem code | [CodeChef terms](https://www.codechef.com/terms) restrict automated collection. No authorized personal activity API was established. |
| HACKERRANK | www.hackerrank.com/profile/handle | Lowercase challenge slug | The [Work API](https://www.hackerrank.com/work/apidocs) does not establish permission to read community practice. See [community terms](https://www.hackerrank.com/about-us/terms-of-service). |
| GEEKSFORGEEKS | www.geeksforgeeks.org/profile/handle or /user/handle | Lowercase problem slug | [GeeksforGeeks terms](https://www.geeksforgeeks.org/legal/terms-of-use/) restrict automated extraction. No scraping. |

Each adapter also accepts a plain handle. Supported handles contain up to 64 ASCII letters, numbers, underscores, dots or hyphens, starting with a letter, number or underscore. Use the exact spelling of the saved handle. Profile links are generated from fixed hosts. Prepify never fetches a user-supplied URL.

## File format

Open **Import my activity file** on the matching card. Format permitted data as UTF-8 JSON using this Prepify-specific schema. Native platform exports may need conversion. The following synthetic example illustrates the fields. Replace the values with actual records and omit unknown attributes.

```json
{
  "platform": "LEETCODE",
  "handle": "your_handle",
  "records": [
    {
      "problemId": "example-problem",
      "eventId": "source-submission-id",
      "title": "Example problem",
      "topics": ["Arrays"],
      "difficulty": "EASY",
      "outcome": "SOLVED",
      "occurredAt": "2025-01-10T12:00:00Z"
    }
  ]
}
```

- Use up to 500 records per batch. Keep each file below 512 KiB with room for the request envelope. Split larger histories. Unexpected keys, mismatched accounts and invalid records fail the batch.
- Only `problemId` is required per record. Use the same stable identifier in every batch. Include `eventId` consistently when available. Never send credentials, session cookies, source code or unrelated personal details.
- Difficulty accepts EASY, MEDIUM or HARD. Outcome accepts SOLVED or ATTEMPTED. Omit unknown values or use null. Use at most 20 topic or subtopic names. Include a timezone and seconds with optional three-digit milliseconds for activity timestamps. Future timestamps are rejected. Retrieval time never fills in for a missing activity date.
- A file is self-supplied evidence. Its records are labeled unverified and stay separate from learning checkmarks, quizzes and feeds. The feature does not calculate competency.

## Optional authorized feed contract

An operator may set a platform’s `<PLATFORM>_FEED_URL` and optional `<PLATFORM>_FEED_TOKEN` from the environment example. Restart the app. Use only a trusted source authorized to share the requested public fields with Prepify students. **Do not configure access to private account records** because handles are self-declared. Core use requires no remote service.

The endpoint must be a fixed HTTPS URL with no credentials, query or fragment. The server sends a GET with the encoded `handle` query parameter, Accept application/json and an optional server-side bearer token. No redirects. Return the same JSON envelope as above with the matching platform and handle, up to 512 KiB and 500 records. Return 404 for an unavailable profile, 401 or 403 for denied access and 429 for rate limits. An empty batch is valid only for a recognized profile. Never silently truncate records or report a provider failure as an empty success.

The timeout is eight seconds. Validation failures, transport errors and rate limits preserve earlier records and successful sync times. Retry only when permitted. The database permits one active run per profile. A later request closes abandoned runs older than a minute. Run counts and result codes are available to AUDIT administrators at `/admin/coding` without student identifiers, response bodies or credentials.

## Counting and verification

Events are keyed by profile, source and a digest of the platform problem ID plus event ID, falling back to the activity timestamp. Undated records without event IDs merge per problem and source. An overlap can supply missing values without erasing known solves. The history view groups by platform and problem across active profiles. Within the selected UTC date range, feed evidence takes priority over file evidence for the same problem. A date filter excludes unknown dates. Without a date filter those records remain visible.

Run `npm run check:coding` for deterministic synthetic adapter and simulated transport checks. The Phase 8 production-mode rehearsal used disposable MySQL accounts and a local HTTPS fixture. None of these checks establishes live platform access. Verify a real feed separately with an authorized test profile before making availability claims.
