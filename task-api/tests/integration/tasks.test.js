const request = require('supertest');
const app = require('../../src/app');
const taskService = require('../../src/services/taskService');

describe('Task API Routes', () => {
    beforeEach(() => {
        taskService._reset();
    });

    describe('GET /tasks', () => {
        it('should return all tasks when no query params', async () => {
            taskService.create({ title: 'Task 1' });
            const res = await request(app).get('/tasks');
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
        });

        it('should filter by status', async () => {
            taskService.create({ title: 'T1', status: 'todo' });
            taskService.create({ title: 'T2', status: 'done' });
            const res = await request(app).get('/tasks?status=todo');
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(1);
            expect(res.body[0].title).toBe('T1');
        });

        it('should paginate results', async () => {
            for (let i = 1; i <= 15; i++) {
                taskService.create({ title: `Task ${i}` });
            }
            const res = await request(app).get('/tasks?page=1&limit=10');
            expect(res.status).toBe(200);
            expect(res.body).toHaveLength(10);
            expect(res.body[0].title).toBe('Task 1');
        });
    });

    describe('POST /tasks', () => {
        it('should create a new task', async () => {
            const taskData = { title: 'New API Task' };
            const res = await request(app).post('/tasks').send(taskData);
            expect(res.status).toBe(201);
            expect(res.body.title).toBe('New API Task');
            expect(res.body).toHaveProperty('id');
        });

        it('should return 400 if title is missing', async () => {
            const res = await request(app).post('/tasks').send({});
            expect(res.status).toBe(400);
        });

        it('should return 400 for invalid status', async () => {
            const res = await request(app).post('/tasks').send({ title: 'T', status: 'invalid' });
            expect(res.status).toBe(400);
        });
    });

    describe('PUT /tasks/:id', () => {
        it('should update an existing task', async () => {
            const task = taskService.create({ title: 'Original' });
            const res = await request(app).put(`/tasks/${task.id}`).send({ title: 'Updated' });
            expect(res.status).toBe(200);
            expect(res.body.title).toBe('Updated');
        });

        it('should return 404 for non-existent task', async () => {
            const res = await request(app).put('/tasks/non-existent').send({ title: 'New' });
            expect(res.status).toBe(404);
        });
    });

    describe('DELETE /tasks/:id', () => {
        it('should delete a task', async () => {
            const task = taskService.create({ title: 'To Delete' });
            const res = await request(app).delete(`/tasks/${task.id}`);
            expect(res.status).toBe(204);
            expect(taskService.getAll()).toHaveLength(0);
        });

        it('should return 404 for non-existent task', async () => {
            const res = await request(app).delete('/tasks/non-existent');
            expect(res.status).toBe(404);
        });
    });

    describe('PATCH /tasks/:id/complete', () => {
        it('should complete a task', async () => {
            const task = taskService.create({ title: 'Pending' });
            const res = await request(app).patch(`/tasks/${task.id}/complete`);
            expect(res.status).toBe(200);
            expect(res.body.status).toBe('done');
        });

        it('should return 404 for non-existent task', async () => {
            const res = await request(app).patch('/tasks/non-existent/complete');
            expect(res.status).toBe(404);
        });
    });

    describe('PATCH /tasks/:id/assign', () => {
        it('should assign a task to a user', async () => {
            const task = taskService.create({ title: 'Task to assign' });
            const res = await request(app)
                .patch(`/tasks/${task.id}/assign`)
                .send({ assignee: 'John Doe' });
            expect(res.status).toBe(200);
            expect(res.body.assignee).toBe('John Doe');
        });

        it('should return 400 if assignee is empty string', async () => {
            const task = taskService.create({ title: 'Task' });
            const res = await request(app)
                .patch(`/tasks/${task.id}/assign`)
                .send({ assignee: '' });
            expect(res.status).toBe(400);
        });

        it('should return 400 if assignee is missing', async () => {
            const task = taskService.create({ title: 'Task' });
            const res = await request(app)
                .patch(`/tasks/${task.id}/assign`)
                .send({});
            expect(res.status).toBe(400);
        });

        it('should return 404 for non-existent task', async () => {
            const res = await request(app)
                .patch('/tasks/non-existent/assign')
                .send({ assignee: 'John Doe' });
            expect(res.status).toBe(404);
        });
    });

    describe('GET /tasks/stats', () => {
        it('should return stats', async () => {
            taskService.create({ title: 'T1', status: 'todo' });
            taskService.create({ title: 'T2', status: 'done' });
            const res = await request(app).get('/tasks/stats');
            expect(res.status).toBe(200);
            expect(res.body.todo).toBe(1);
            expect(res.body.done).toBe(1);
        });
    });
});
