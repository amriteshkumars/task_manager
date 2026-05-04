// routes/projectRoutes.js - Project routes
const express = require('express');
const { body } = require('express-validator');
const { createProject, getProjects, getProject, updateProject, deleteProject } = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// POST /api/projects  (admin)
router.post(
    '/',
    authorize('admin'),
    [body('name').trim().notEmpty().withMessage('Project name is required')],
    createProject
);

// GET /api/projects  (all authenticated)
router.get('/', getProjects);

// GET /api/projects/:id
router.get('/:id', getProject);

// PUT /api/projects/:id  (admin)
router.put('/:id', authorize('admin'), updateProject);

// DELETE /api/projects/:id  (admin)
router.delete('/:id', authorize('admin'), deleteProject);

module.exports = router;