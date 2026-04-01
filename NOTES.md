# Take-Home Assignment Notes

## 1. What I'd test next if I had more time
- **Concurrency/Data Integrity**: Since the data store is in-memory list, multiple requests might lead to race conditions if not careful. I'd test concurrent operations.
- **Edge cases for Date strings**: Further tests on invalid ISO date strings and how they are handled in `getStats` and filters.
- **Filtering combinations**: More tests for combining multiple query params (though I noted it as a bug in the report, if fixed I would test common combinations).
- **Sanitization of inputs**: Testing for XSS or other malicious string inputs in title/description.
- **Performance tests**: With a large number of tasks, `getAll` and `getByStatus` (which use `.filter` and `.map`) might become slow.

## 2. Anything that surprised me
- **Priority reset in `completeTask`**: The explicit reset of `priority` to `'medium'` in the service was unexpected and seems like a remnant of copy-paste or a very specific business rule that wasn't documented.
- **In-memory store as simple list**: Most simple APIs use an object for O(1) lookups by ID, but this used an array which requires O(n) for finding/updating.
- **Pagination off-by-one error**: The `offset = page * limit` mistake is common but critical.

## 3. Questions before shipping to production
- **Security Check**: Is there an authentication/authorization requirement? Currently, anyone can edit any task.
- **Persistence**: Will we move to a real database? In-memory data is lost on every restart/deploy.
- **Validation Strictness**: Should we allow additional fields in `PUT/PATCH` requests or strip them? Currently, they are merged directly into the task object.
- **Status Workflow**: Is there a specific state machine for statuses? (e.g., can a 'done' task move back to 'todo'?)
- **ID Generation**: Is `uuid v4` the preferred ID format, or do we expect something else (e.g., ULID for better database indexing)?
