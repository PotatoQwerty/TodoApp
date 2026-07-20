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

// Dashboard component
const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await axios.get('/api/tasks');
        setTasks(data);
      } catch (error) {
        console.error('Error fetching tasks', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const handleTaskCreated = (newTask) => {
    setTasks((prevTasks) => [newTask, ...prevTasks]);
    setShowForm(false);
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
                <p>No tasks found. In future steps, you will be able to add tasks here.</p>
              </div>
            ) : (
              <div className="task-list">
                {tasks.map((task) => (
                  <div key={task._id} className={`task-card ${task.status}`}>
                    <div className="task-card-main">
                      <div className="task-card-header">
                        {task.status === 'completed' ? (
                          <CheckCircle2 className="task-status-icon completed" />
                        ) : task.status === 'in-progress' ? (
                          <Clock className="task-status-icon progress" />
                        ) : (
                          <Circle className="task-status-icon pending" />
                        )}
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
                    </div>
                  </div>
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
