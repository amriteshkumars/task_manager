// models/Task.js - Task schema with all required fields
const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true,
            maxlength: [200, 'Title cannot exceed 200 characters'],
        },
        description: {
            type: String,
            trim: true,
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
            default: '',
        },
        // Project this task belongs to
        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Project',
            required: [true, 'Task must belong to a project'],
        },
        // User assigned to this task
        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        // User who created the task (admin)
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'in-progress', 'completed'],
            default: 'pending',
        },
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        dueDate: {
            type: Date,
        },
        completedAt: {
            type: Date,
        },
        tags: [
            {
                type: String,
                trim: true,
            },
        ],
    },
    {
        timestamps: true,
    }
);

// Auto-set completedAt when status changes to completed
TaskSchema.pre('save', function (next) {
    if (this.isModified('status') && this.status === 'completed') {
        this.completedAt = new Date();
    } else if (this.isModified('status') && this.status !== 'completed') {
        this.completedAt = undefined;
    }
    next();
});

// Virtual: check if overdue
TaskSchema.virtual('isOverdue').get(function () {
    if (!this.dueDate || this.status === 'completed') return false;
    return new Date() > new Date(this.dueDate);
});

module.exports = mongoose.model('Task', TaskSchema);