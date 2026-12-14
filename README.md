# Natiga: Exam Results Portal

A small system for an exam office: 600,000 students open the site at 9:00 am on one day to read their result. The project follows the Software Architecture course method: quality attribute scenarios, a utility tree, two rounds of Attribute-Driven Design, a build without quality tactics, a build with seven tactics, and measurements before and after on the same laptop.

## The problem

- 600,000 students look up a result at exactly 9:00 am; last year the site was down for 3 hours.
- Students enter a seat number and a national ID; nobody else may see a result.
- Results come from a spreadsheet the night before, and the import has gone wrong before.
- Small budget: one app, no big servers.

## Scenarios

| ID | Quality attribute | Scenario | Priority |
|---|---|---|---|
| P1 | Performance | 200 lookups at once: 95% under 300 ms, 0 failed | (High, High) |
| D1 | Availability and data integrity | A bad import publishes 0 bad results; rollback under 60 s | (High, High) |
| A1 | Availability | Database down: 100% of lookups answered | (High, Medium) |
| S1 | Security | Blocked after 5 wrong tries in 15 minutes; admin routes need a key | (High, Medium) |
| M1 | Modifiability | A second exam is added in under 1 day, 2 files | (Medium, Low) |

## Tactics

| Tactic | Quality attribute | What it does |
|---|---|---|
| T1 Maintain multiple copies of data | Performance, availability | All results held in memory; a lookup is one map read |
| T2 Sanity checking and stage-then-swap | Data integrity | Parse, validate, stage, compare, then swap; a bad file stops before the swap |
| T3 Rollback | Availability | The previous copy is kept; rollback is a pointer swap |
| T4 Limit access and authenticate | Security | Per-client rate limit on wrong tries, hashed national ID, admin key |
| T5 Defer binding | Modifiability | The exam id is data, not code |
| T6 Use an intermediary | Modifiability | Adapters are the only door to the outside systems |
| T7 Publish-subscribe | Modifiability | The import publishes an import-finished event |

## Results

Measured on one laptop. P1 is the middle of three runs of `measure.mjs`.

| Measure | Without tactics | With tactics |
|---|---|---|
| Scenario tests passing | 2 of 11 | 17 of 17 |
| P1 average (ms) | 315 | 80 |
| P1 95% under (ms) | 491 | 82 |
| P1 failed of 200 | 19 | 0 |
| Postman runner, 100 iterations: average response (ms) | 255 | 2 |
| Postman runner: failed checks of 300 | 60 | 0 |
| A1 failed of 200, database down | 200 | 0 |
| Bad import file | Accepted and live | Rejected (422), live results untouched |
| Rollback | Does not exist (404) | Works (200) |
| Sixth wrong try | Never blocked | Blocked (429) |
| Import without the admin key | Allowed (200) | Refused (401) |
| Second exam | Overwrites the first | Added; the first is intact |
| Memory after start, 600,000 results (MB) | 171 | 340 |
| Memory after second import (MB) | 624 | 976 |
| Import time, 600,000 rows (ms) | 790 | 1,507 |

## Structure

```
1_without_tactics/   the case-study system with no quality tactics (9 of 11 tests fail on purpose)
2_with_tactics/      the same system with tactics T1 to T7 (17 of 17 tests pass)
3_ui/                React page: student lookup, staff console, live status, break-it panel (English and Arabic)
4_postman_newman/    runs the Postman collection from the command line
patches/             seven patches that turn 1_without_tactics into 2_with_tactics, one tactic at a time
docs/                architecture document, presentation, diagrams (draw.io, PNG, SVG) and logo
evidence/            screenshots of every run
.vscode/tasks.json   one task per test, check and measurement
```

## Run

Requirements: Node.js 18 or newer. The API has no dependencies.

```
cd 2_with_tactics
node src/app.mjs
```

The API listens on http://localhost:3000. Use `1_without_tactics` the same way to run the build without tactics. Only one API can run at a time.

Web page (needs the API running):

```
cd 3_ui
npm install
npm run dev
```

Open http://localhost:5173. The staff console is at http://localhost:5173/#/staff and asks for the admin key `demo-admin`.

Routes:

| Route | Use |
|---|---|
| `GET /result?seat=&nid=&exam=` | Student lookup |
| `POST /admin/import?file=good\|bad&exam=` | Import (header `x-admin-key`) |
| `POST /admin/rollback?exam=` | Restore the previous results |
| `POST /admin/db?down=1\|0` | Turn the fake database off or on |
| `GET /admin/health` | Version, database state, results held, memory |

## Test and measure

```
cd 2_with_tactics
node --test
node measure.mjs
```

`measure.mjs` sends 200 requests at once and prints the average, 95% under and failed. Break-it checks:

```
node tools/checks.mjs health
node tools/checks.mjs dbdown
node tools/checks.mjs guess
node tools/checks.mjs nokey
node tools/checks.mjs exam2
node tools/checks.mjs rollback
node tools/checks.mjs badimport
node tools/checks.mjs countfakes
```

For the 600,000-result run, set `STUDENTS=600000` before starting the API, then run `node tools/checks.mjs memory`.

Postman collection, 100 iterations, with the API running:

```
cd 4_postman_newman
npm install
node node_modules/newman/bin/newman.js run ../2_with_tactics/postman/exam-results.postman_collection.json --folder "01 Load: run this folder, 100 iterations, data file seats.csv" -d ../2_with_tactics/postman/seats.csv -n 100
```

The same collection can be imported into the Postman app.

## Fake outside systems

The spreadsheet and the database are fakes (`src/adapters/fakeSheet.mjs`, `src/adapters/fakeDb.mjs`): the database answers in 50 to 450 ms, fails 10% of the time and has a down switch. In a real deployment only the adapters change.

## Team O.D.A

| Name | ID |
|---|---|
| Ahmed Kotb | 232000349 |
| David Samir | 232000209 |
| Omar Essam | 241001994 |

Arab Academy for Science, Technology and Maritime Transport, Software Architecture, Term 7.
