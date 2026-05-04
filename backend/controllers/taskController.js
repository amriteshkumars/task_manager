// controllers/taskController.js - Task CRUD operations
const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private (Admin only)
const createTask = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, message: errors.array()[0].msg });
        }

        const { title, description, project, assignedTo, dueDate, priority, tags } = req.body;

        // Verify project exists
        const projectDoc = await Project.findById(project);
        if (!projectDoc) {
            return res.status(404).json({ success: false, message: 'Project not found.' });
        }

        // If assigning to someone, verify they are a member of the project
        if (assignedTo) {
            const isMember = projectDoc.members.some((m) => m.equals(assignedTo));
            if (!isMember) {
                return res.status(400).json({ success: false, message: 'Assigned user is not a member of this project.' });
            }
        }

        const task = await Task.create({
            title,
            description,
            project,
            assignedTo: assignedTo || null,
            createdBy: req.user._id,
            dueDate,
            priority: priority || 'medium',
            tags: tags || [],
        });

        const populated = await task.populate([
            { path: 'assignedTo', select: 'name email avatar' },
            { path: 'createdBy', select: 'name email' },
            { path: 'project', select: 'name color' },
        ]);

        res.status(201).json({ success: true, message: 'Task created!', task: populated });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all tasks (filtered by role)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
    try {
        const { project, status, priority, assignedTo } = req.query;
        let filter = {};

        // Build filter
        if (project) filter.project = project;
        if (status) filter.status = status;
        if (priority) filter.priority = priority;

        // Members only see their assigned tasks
        if (req.user.role !== 'admin') {
            filter.assignedTo = req.user._id;
        } else if (assignedTo) {
            filter.assignedTo = assignedTo;
        }

        const tasks = await Task.find(filter)
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email')
            .populate('project', 'name color')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: tasks.length, tasks });
    } catch (error) {
        next(error);
    }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        // Members can only update status of tasks assigned to them
        if (req.user.role !== 'admin') {
            if (!task.assignedTo || !task.assignedTo.equals(req.user._id)) {
                return res.status(403).json({ success: false, message: 'You can only update tasks assigned to you.' });
            }
            // Members can only change status
            const { status } = req.body;
            if (!status) {
                return res.status(400).json({ success: false, message: 'Members can only update task status.' });
            }
            const updated = await Task.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true })
                .populate('assignedTo', 'name email avatar')
                .populate('createdBy', 'name email')
                .populate('project', 'name color');

            return res.json({ success: true, message: 'Task status updated!', task: updated });
        }

        // Admin can update everything
        const { title, description, assignedTo, dueDate, priority, status, tags } = req.body;
        const updated = await Task.findByIdAndUpdate(
            req.params.id,
            {
                ...(title && { title }),
                ...(description !== undefined && { description }),
                ...(assignedTo !== undefined && { assignedTo }),
                ...(dueDate !== undefined && { dueDate }),
                ...(priority && { priority }),
                ...(status && { status }),
                ...(tags && { tags }),
            },
            { new: true, runValidators: true }
        )
            .populate('assignedTo', 'name email avatar')
            .populate('createdBy', 'name email')
            .populate('project', 'name color');

        res.json({ success: true, message: 'Task updated!', task: updated });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Admin only)
const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found.' });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Task deleted.' });
    } catch (error) {
        next(error);
    }
};

// @desc    Get dashboard analytics
// @route   GET /api/tasks/dashboard
// @access  Private
const getDashboardStats = async (req, res, next) => {
    try {
        const now = new Date();
        let taskFilter = {};
        let projectFilter = {};

        if (req.user.role !== 'admin') {
            taskFilter.assignedTo = req.user._id;
            projectFilter.members = req.user._id;
        }

        const [totalProjects, taskStats, overdueTasks, recentTasks] = await Promise.all([
            // Total projects
            require('../models/Project').countDocuments(projectFilter),

            // Task breakdown by status
            Task.aggregate([
                { $match: taskFilter },
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),

            // Overdue tasks (not completed, past due date)
            Task.countDocuments({
                ...taskFilter,
                dueDate: { $lt: now },
                status: { $ne: 'completed' },
            }),

            // Recent 5 tasks
            Task.find(taskFilter)
                .populate('assignedTo', 'name email')
                .populate('project', 'name color')
                .sort({ createdAt: -1 })
                .limit(5),
        ]);

        // Build counts object
        const counts = { total: 0, pending: 0, 'in-progress': 0, completed: 0 };
        taskStats.forEach(({ _id, count }) => {
            counts[_id] = count;
            counts.total += count;
        });

        res.json({
            success: true,
            stats: {
                totalProjects,
                totalTasks: counts.total,
                pendingTasks: counts.pending,
                inProgressTasks: counts['in-progress'],
                completedTasks: counts.completed,
                overdueTasks,
            },
            recentTasks,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { createTask, getTasks, updateTask, deleteTask, getDashboardStats };