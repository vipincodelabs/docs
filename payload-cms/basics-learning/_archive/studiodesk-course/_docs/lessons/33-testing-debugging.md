## Test the boundaries that matter

The strongest checks for this project prove user-visible behavior and permission boundaries against a real development database. A helper returning `true` is not enough evidence that an API field cannot be modified.

| Layer | Good test | What it proves |
| --- | --- | --- |
| Data | Invalid title and mismatched task/project | Server invariants are enforced |
| Access | Editor cannot read Blue project by ID | Account isolation |
| Field | Member cannot persist role=admin | Privilege protection |
| Session | Removed membership blocks next request | Fresh permission decisions |
| Workflow | Duplicate invite acceptance | Atomic single-use behavior |
| Browser | Login, create, switch account, logout | The app works as a whole |
| Deployment | Fresh database migration and real-host smoke test | The release works outside a dev session |

Run the chapter 25 matrix as an integration suite as your app grows. Test both allowed and denied cases so a rule that simply denies everything does not look correct.

## Keep test data isolated

Use a separate test database and distinct fixture identities. Do not point automated tests at production. Reset only the data owned by the test environment. For concurrent tests, keep account IDs or databases separate to avoid tests affecting each other.

Privileged seed operations can set up fixtures. The tested user operation must still run with its actual identity and `overrideAccess: false`. Otherwise the test may bypass the exact permission system it is supposed to verify.

## Debug from the outside inward

| Symptom | Check first | Common next check |
| --- | --- | --- |
| Admin collection missing | Registered config and import | Auth/admin access |
| API 404 | URL and route registration | Generated API wiring |
| Login succeeds, next request anonymous | Cookie in browser request | Secure/site/domain/origin settings |
| Member gets empty list | Current membership and filters | Account IDs and active state |
| Only Local API leaks records | Explicit access mode | Authenticated user propagation |
| Forbidden field silently unchanged | Field access | Verify stored value before calling it a bug |
| Nested save fails | Shared req and transaction | Relationship validation and hook recursion |
| New field missing in production | Applied migration and deployed commit | Generated types are not a database migration |
| Upload lost after release | Persistent storage adapter | Bucket and environment selection |
| Email not delivered | Provider error and sender verification | Trusted app origin and template |

Log a correlation/request ID, operation name, account ID when appropriate, duration, and safe error category. Avoid logging full request bodies for auth or invitation endpoints. A debugging log containing passwords or reset links creates a new problem.

## Build it

Turn one allowed and one denied project scenario into repeatable integration checks using your chosen test framework. Add the exact failing request whenever you fix an isolation bug. Keep a short browser checklist for the complete user journey.

## Check your work

Tests fail when you deliberately remove an account constraint or role field protection, then pass after restoring it. A fresh database can run the complete fixture and migration setup.

## If you get stuck

Reproduce with one user, one account, and one request. Remove unrelated frontend caching from the experiment. Compare server decisions before rewriting the entire auth setup.
