# Bug Report

## 1. Incorrect Pagination Logic in `taskService.getPaginated`
- **Expected Behavior**: When passing `page: 1` and `limit: 10`, the API should return the first 10 tasks (index 0-9).
- **Actual Behavior**: The code calculates `offset = page * limit`. For `page: 1`, `offset` becomes `10`, which skips the entire first page of tasks.
- **How it was discovered**: Code review of `src/services/taskService.js` and confirmed during test development for `getPaginated`.
- **Proposed Fix**: Change the offset calculation to `const offset = (page - 1) * limit;`.

## 2. Status filter uses `includes` instead of exact match in `taskService.getByStatus`
- **Expected Behavior**: Filtering by status 'todo' should return only tasks whose status is exactly 'todo'.
- **Actual Behavior**: The code uses `t.status.includes(status)`.
- **How it was discovered**: Code review.
- **Proposed Fix**: Use strict equality: `tasks.filter((t) => t.status === status)`.

## 3. `completeTask` resets priority to 'medium'
- **Expected Behavior**: Marking a task as complete should only change the `status` and `completedAt` fields.
- **Actual Behavior**: The code explicitly sets `priority: 'medium'` when completing a task, overriding the existing priority.
- **How it was discovered**: Code review.
- **Proposed Fix**: Remove the `priority: 'medium'` assignment in `taskService.completeTask`.

## 4. Query parameters `status` and `pagination` are mutually exclusive
- **Expected Behavior**: Users should be able to filter by status and paginate the results simultaneously (e.g., `/tasks?status=todo&page=1&limit=10`).
- **Actual Behavior**: The route first checks for `status` and returns if present. If not, it then checks for `page/limit`. This makes it impossible to paginate a filtered list.
- **How it was discovered**: Code review of `src/routes/tasks.js`.
- **Proposed Fix**: Combine the filtering and pagination logic in the route or service.
