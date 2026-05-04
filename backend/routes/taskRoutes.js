// routes/taskRoutes.js - Task routes
const express = require('express');
const { body } = require('express-validator');
const { createTask, getTasks, updateTask, deleteTask, getDashboardStats } = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/tasks/dashboard - must be before /:id
router.get('/dashboard', getDashboardStats);

// POST /api/tasks  (admin)
router.post(
    '/',
    authorize('admin'),
    [
        body('title').trim().notEmpty().withMessage('Task title is required'),
        body('project').notEmpty().withMessage('Project is required'),
    ],
    createTask
);

// GET /api/tasks
router.get('/', getTasks);

// PUT /api/tasks/:id  (admin full update, member status only)
router.put('/:id', updateTask);

// DELETE /api/tasks/:id  (admin)
router.delete('/:id', authorize('admin'), deleteTask);

module.exports = router;