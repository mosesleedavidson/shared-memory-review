# The Company · Shared memory review

Three assistants propose changes to the same payout checklist. One confuses the limits for activity rows and deposits. Two get the numbers right, but only one of those drafts can be approved. This Node.js simulation uses fictional data to show how the review process protects a shared note.

[Try the interactive walkthrough](https://moses-davidson.sandy-moose-6563.chatgpt.site/#walkthrough) · [Moses Davidson’s portfolio](https://moses-davidson.sandy-moose-6563.chatgpt.site/)

## Run locally

Use Node.js 20 or newer. From this folder, run the example and the tests. No dependencies, account access or network connection are required.

```sh
node demo.mjs
node --test
```

## Why two drafts with correct numbers get different results

Three proposals start from revision 3 of a payout checklist. The reviewer checks each against a fixed brief and the latest approved revision.

| Draft | Activity rows | Deposits | Result |
| --- | ---: | ---: | --- |
| A | 10 | 10 | Rejected. The explanation confuses the two limits. |
| B | 250 | 10 | Approved. A separate reviewer accepts the clarification, creating revision 4. |
| C | 250 | 10 | Stale. A reviewer must reassess the draft against revision 4. |

The demo opens a second session by replaying the serialized commands. Its last line should read `New session | v4 | Monthly limits: 250 activity rows and 10 deposits. | 0 pending`.

## What to inspect

- [Queue](./review.mjs) checks the source limits at review time and generates the note from verified fields.
- [Demo](./demo.mjs) shows the proposals, decisions and handoff.
- [Tests](./review.test.mjs) cover contradictory evidence, separate review, stale drafts, duplicate submissions and replay.

The sample assumes trusted reviewer identities and an unchanged brief. It models a single process with an in-memory JSON handoff. A deployed service would need authenticated identities, durable storage and atomic revision checks.
