import React, { useState } from 'react';
import axios from 'axios';
import { Plus, Loader2, Calendar, Tag, FileText, CheckCircle } from 'lucide-react';

const TaskForm = ({ onTaskCreated, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getTodayString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayString = getTodayString();

  const handleSubmit = async (e) => {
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
    setIsSubmitting(true);

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      };

      const { data } = await axios.post('/api/tasks', payload);
      setIsSubmitting(false);
      setTitle('');
      setDescription('');
      setStatus('pending');
      setDueDate('');
      if (onTaskCreated) {
        onTaskCreated(data);
      }
    } catch (err) {
      setIsSubmitting(false);
      setError(err.response?.data?.message || 'Failed to create task. Please try again.');
    }
  };

  return (
    <div className="task-form-container">
      <form onSubmit={handleSubmit} className="task-form">
        <div className="task-form-header">
          <h3>Create New Task</h3>
        </div>

        {error && <div className="auth-alert error">{error}</div>}

        <div className="form-group">
          <label htmlFor="task-title">Title *</label>
          <input
            type="text"
            id="task-title"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            placeholder="Add details, notes, or subtasks..."
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-row">
          <div className="form-group flex-1">
            <label htmlFor="task-status">Status</label>
            <div className="select-wrapper">
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-group flex-1">
            <label htmlFor="task-date">Deadline</label>
            <input
              type="date"
              id="task-date"
              min={todayString}
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div className="form-actions">
          {onCancel && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="spinner-icon" /> Creating...
              </>
            ) : (
              <>
                <Plus size={16} /> Create Task
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;
