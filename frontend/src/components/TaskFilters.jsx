import React from 'react';
import { Search, X, ArrowUpDown, Filter } from 'lucide-react';

const TaskFilters = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortBy,
  onSortChange,
}) => {
  const statusOptions = [
    { value: 'all', label: 'All Tasks' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
  ];

  const sortOptions = [
    { value: 'createdAt-desc', label: 'Newest First' },
    { value: 'createdAt-asc', label: 'Oldest First' },
    { value: 'dueDate-asc', label: 'Due Date (Earliest)' },
    { value: 'dueDate-desc', label: 'Due Date (Latest)' },
    { value: 'title-asc', label: 'Title (A-Z)' },
    { value: 'title-desc', label: 'Title (Z-A)' },
  ];

  return (
    <div className="task-filters-container">
      {/* Search Input Bar */}
      <div className="filter-search-wrapper">
        <Search className="search-icon" size={16} />
        <input
          type="text"
          className="filter-search-input"
          placeholder="Search tasks by title or description..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {search && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            title="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filter Pills & Sort Selector Row */}
      <div className="filter-controls-row">
        <div className="status-pills-container">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`status-pill ${statusFilter === opt.value ? 'active' : ''}`}
              onClick={() => onStatusChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="sort-selector-wrapper">
          <ArrowUpDown size={14} className="sort-icon" />
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default TaskFilters;
