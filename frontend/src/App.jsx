import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import { LogOut, ClipboardList, CheckCircle2, Circle, Clock, Plus } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import TaskFilters from './components/TaskFilters';

// Dashboard component
const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt-desc');

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await axios.get('/api/tasks', {
          params: {
            status: statusFilter,
            search,
            sortBy,
          },
        });
        setTasks(data);
      } catch (error) {
        console.error('Error fetching tasks', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [statusFilter, search, sortBy]);

  const handleTaskCreated = (newTask) => {
    setTasks((prevTasks) => [newTask, ...prevTasks]);
    setShowForm(false);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prevTasks) =>
      prevTasks.map((t) => (t._id === updatedTask._id ? updatedTask : t))
    );
  };

  const handleTaskDeleted = (deletedId) => {
    setTasks((prevTasks) => prevTasks.filter((t) => t._id !== deletedId));
  };

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="nav-brand">
          <ClipboardList className="nav-brand-icon" />
          <span>TaskManager</span>
        </div>
        <div className="nav-user">
          <span className="welcome-msg">Welcome, <strong>{user?.username}</strong></span>
          <button onClick={logout} className="btn-logout" title="Log Out">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      <main className="dashboard-content">
        <header className="content-header">
          <div className="header-title-row">
            <div>
              <h1>My Tasks</h1>
              <p>Review and track your daily priorities</p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn-add-task"
            >
              <Plus size={16} /> {showForm ? 'Close Form' : 'New Task'}
            </button>
          </div>
        </header>

        {showForm && (
          <TaskForm
            onTaskCreated={handleTaskCreated}
            onCancel={() => setShowForm(false)}
          />
        )}

        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {loading ? (
          <div className="loader-container">
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="task-section">
            {tasks.length === 0 ? (
              <div className="no-tasks-card">
                <CheckCircle2 size={48} className="no-tasks-icon" />
                <h3>All caught up!</h3>
                <p>No tasks found. Click "+ New Task" to create one.</p>
              </div>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <TaskItem
                    key={task._id}
                    task={task}
                    onTaskUpdated={handleTaskUpdated}
                    onTaskDeleted={handleTaskDeleted}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
