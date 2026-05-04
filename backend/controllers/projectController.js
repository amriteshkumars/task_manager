// controllers/projectController.js - Project CRUD operations
const { validationResult } = require('express-validator');
const Project = require('../models/Project');
const Task = require('../models/Task');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private (Admin only)
const createProject = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }

        const { name, description, members, color, dueDate } = req.body;

        // Always include creator as a member
        const memberSet = new Set([...(members || []), req.user._id.toString()]);

        const project = await Project.create({
            name,
            description,
            createdBy: req.user._id,
            members: [...memberSet],
            color: color || '#6366f1',
            dueDate,
        });

        const populated = await project.populate([
            { path: 'createdBy', select: 'name email' },
            { path: 'members', select: 'name email avatar' },
        ]);

        res.status(201).json({ success: true, message: 'Project created!', project: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all projects (admin: all, member: only their projects)
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res, next) => {
    try {
        let query;
        if (req.user.role === 'admin') {
            query = Project.find();
        } else {
            query = Project.find({ members: req.user._id });
        }

        const projects = await query
            .populate('createdBy', 'name email')
            .populate('members', 'name email avatar')
            .sort({ createdAt: -1 });

        // Add task counts to each project
        const projectsWithCounts = await Promise.all(
            projects.map(async (project) => {
                const taskCounts = await Task.aggregate([
                    { $match: { project: project._id } },
                    { $group: { _id: '$status', count: { $sum: 1 } } },
                ]);

                const counts = { total: 0, pending: 0, 'in-progress': 0, completed: 0 };
                taskCounts.forEach(({ _id, count }) => {
                    counts[_id] = count;
                    counts.total += count;
                });

                return { ...project.toObject(), taskCounts: counts };
            })
        );

        res.json({ success: true, count: projects.length, projects: projectsWithCounts });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('createdBy', 'name email')
            .populate('members', 'name email avatar role');

        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found.' });
        }

        // Check access: admin sees all, members see only their projects
        if (req.user.role !== 'admin' && !project.members.some((m) => m._id.equals(req.user._id))) {
            return res.status(403).json({ success: false, message: 'You are not a member of this project.' });
        }

        // Get tasks for this project
        const tasks = await Task.find({ project: project._id })
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({ success: true, project, tasks });
    } catch (error) {
        next(error);
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin only)
const updateProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found.' });
        }

        const { name, description, members, status, color, dueDate } = req.body;

        // Ensure creator stays in members
        const memberSet = members
            ? new Set([...members, project.createdBy.toString()])
            : new Set(project.members.map((m) => m.toString()));

        const updated = await Project.findByIdAndUpdate(
            req.params.id,
            {
                ...(name && { name }),
                ...(description !== undefined && { description }),
                ...(members && { members: [...memberSet] }),
                ...(status && { status }),
                ...(color && { color }),
                ...(dueDate !== undefined && { dueDate }),
            },
            { new: true, runValidators: true }
        )
            .populate('createdBy', 'name email')
            .populate('members', 'name email avatar');

        res.json({ success: true, message: 'Project updated!', project: updated });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete project (also deletes all tasks)
// @route   DELETE /api/projects/:id
// @access  Private (Admin only)
const deleteProject = async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found.' });
        }

        // Delete all tasks in this project
        await Task.deleteMany({ project: req.params.id });
        await Project.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: 'Project and all related tasks deleted.' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createProject, getProjects, getProject, updateProject, deleteProject };