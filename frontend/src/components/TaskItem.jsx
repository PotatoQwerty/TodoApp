import React, { useState } from 'react';
import axios from 'axios';
import {
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
} from 'lucide-react';

const TaskItem = ({ task, onTaskUpdated, onTaskDeleted }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title || '');
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status || 'pending');
  const [dueDate, setDueDate] = useState(
    task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
  );
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayString = getTodayString();

  // Quick toggle task status
  const handleToggleStatus = async (e) => {
    e.stopPropagation();
    let nextStatus = 'pending';
    if (task.status === 'pending') nextStatus = 'in-progress';
    else if (task.status === 'in-progress') nextStatus = 'completed';
    else if (task.status === 'completed') nextStatus = 'pending';

    try {
      const { data } = await axios.put(`/api/tasks/${task._id}`, {
        status: nextStatus,
      });
      if (onTaskUpdated) onTaskUpdated(data);
    } catch (err) {
      console.error('Error toggling status', err);
    }
  };

  // Handle save edit
  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    if (dueDate) {
      const selectedDate = new Date(dueDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        setError('Due date cannot be before today');
        return;
      }
    }

    setError('');
    setIsSaving(true);

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      };

      const { data } = await axios.put(`/api/tasks/${task._id}`, payload);
      setIsSaving(false);
      setIsEditing(false);
      if (onTaskUpdated) onTaskUpdated(data);
    } catch (err) {
      setIsSaving(false);
      setError(err.response?.data?.message || 'Failed to update task.');
    }
  };

  // Handle delete task
  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
    setIsDeleting(true);

    try {
      await axios.delete(`/api/tasks/${task._id}`);
      if (onTaskDeleted) onTaskDeleted(task._id);
    } catch (err) {
      setIsDeleting(false);
      console.error('Error deleting task', err);
    }
  };

  const handleCancelEdit = () => {
    setTitle(task.title || '');
    setDescription(task.description || '');
    setStatus(task.status || 'pending');
    setDueDate(
      task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    );
    setError('');
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="task-card editing">
        <form onSubmit={handleSave} className="task-edit-form">
          {error && <div className="auth-alert error">{error}</div>}

          <div className="form-group">
            <label htmlFor={`edit-title-${task._id}`}>Title *</label>
            <input
              type="text"
              id={`edit-title-${task._id}`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor={`edit-desc-${task._id}`}>Description</label>
            <textarea
              id={`edit-desc-${task._id}`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="2"
            />
          </div>

          <div className="form-row">
            <div className="form-group flex-1">
              <label htmlFor={`edit-status-${task._id}`}>Status</label>
              <select
                id={`edit-status-${task._id}`}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="form-group flex-1">
              <label htmlFor={`edit-date-${task._id}`}>Deadline</label>
              <input
                type="date"
                id={`edit-date-${task._id}`}
                min={todayString}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={handleCancelEdit}
              disabled={isSaving}
            >
              <X size={14} /> Cancel
            </button>
            <button
              type="submit"
              className="btn-primary btn-sm"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="spinner-icon" /> Saving...
                </>
              ) : (
                <>
                  <Check size={14} /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={`task-card ${task.status}`}>
      <div className="task-card-main">
        <div className="task-card-header">
          <button
            type="button"
            className="btn-status-toggle"
            onClick={handleToggleStatus}
            title={`Status: ${task.status} (Click to toggle)`}
          >
            {task.status === 'completed' ? (
              <CheckCircle2 className="task-status-icon completed" />
            ) : task.status === 'in-progress' ? (
              <Clock className="task-status-icon progress" />
            ) : (
              <Circle className="task-status-icon pending" />
            )}
          </button>
          <h3>{task.title}</h3>
        </div>
        {task.description && <p className="task-desc">{task.description}</p>}
      </div>

      <div className="task-card-footer">
        <span className="task-badge">{task.status}</span>
        {task.dueDate && (
          <span className="task-date">
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
        <div className="task-actions">
          <button
            type="button"
            className="btn-icon"
            onClick={() => setIsEditing(true)}
            title="Edit Task"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="btn-icon danger"
            onClick={handleDelete}
            disabled={isDeleting}
            title="Delete Task"
          >
            {isDeleting ? (
              <Loader2 className="spinner-icon" />
            ) : (
              <Trash2 size={15} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;
