import React, { useState, useEffect, useCallback } from 'react';
import './PageStyles.css';
import {
  FaPlus,
  FaCalendarAlt,
  FaProjectDiagram,
  FaFileInvoiceDollar,
  FaTasks,
  FaTrash,
  FaClock,
  FaDollarSign,
  FaCheckCircle,
  FaCalendarCheck
} from 'react-icons/fa';
import {
  getTasksByCategory,
  createTask,
  updateTask,
  deleteTask,
  getToolsByPage,
  createTool,
  updateTool
} from '../services/api';

const BusinessPage = () => {
  const [tasks, setTasks] = useState([]);
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // REMOVED: const [activeTool, setActiveTool] = useState('meetings'); // Unused

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'business',
    priority: 'medium',
    deadline: ''
  });

  const [newMeeting, setNewMeeting] = useState({
    title: '',
    date: '',
    time: '09:00',
    attendees: '',
    agenda: ''
  });

  const [newProject, setNewProject] = useState({
    name: '',
    client: '',
    deadline: '',
    budget: ''
  });

  const [newExpense, setNewExpense] = useState({
    description: '',
    amount: '',
    category: 'office',
    date: new Date().toISOString().split('T')[0]
  });

  // REMOVED: const [newClient, setNewClient] = useState({ // Unused
  //   name: '',
  //   email: '',
  //   company: '',
  //   status: 'lead'
  // });

  const loadTasks = useCallback(async () => {
    try {
      const res = await getTasksByCategory('business');
      setTasks(res.data || []);
    } catch (err) {
      console.error('Error loading tasks:', err);
      setTasks([]);
    }
  }, []);

  const loadTools = useCallback(async () => {
    try {
      const res = await getToolsByPage('business');
      setTools(res.data || []);
    } catch (err) {
      console.error('Error loading tools:', err);
      setTools([]);
    }
  }, []);

  const loadBusinessData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([loadTasks(), loadTools()]);
    } catch (error) {
      console.error('Error loading business data:', error);
      setError('Failed to load business data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [loadTasks, loadTools]);

  useEffect(() => {
    loadBusinessData();
  }, [loadBusinessData]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      setError(null);
      const response = await createTask(newTask);
      setTasks(prev => [...prev, response.data]);
      setNewTask({
        title: '',
        description: '',
        category: 'business',
        priority: 'medium',
        deadline: ''
      });
    } catch (error) {
      console.error('Error creating task:', error);
      setError('Failed to create task. Please try again.');
    }
  };

  const handleTaskToggle = async (id, completed) => {
    try {
      setError(null);
      await updateTask(id, { completed: !completed });
      setTasks(prev => prev.map(task => 
        task._id === id ? { ...task, completed: !completed } : task
      ));
    } catch (error) {
      console.error('Error updating task:', error);
      setError('Failed to update task. Please try again.');
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      setError(null);
      await deleteTask(id);
      setTasks(prev => prev.filter(task => task._id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
      setError('Failed to delete task. Please try again.');
    }
  };

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    if (!newMeeting.title.trim()) return;

    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'meetingNotes');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          meetings: [
            ...(existingTool.data?.meetings || []),
            { 
              ...newMeeting, 
              id: Date.now(),
              status: 'scheduled'
            }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'business',
          toolType: 'meetingNotes',
          title: 'Meeting Notes',
          description: 'Business meeting tracker',
          data: {
            meetings: [{ 
              ...newMeeting, 
              id: Date.now(),
              status: 'scheduled'
            }]
          }
        });
      }
      
      setNewMeeting({
        title: '',
        date: '',
        time: '09:00',
        attendees: '',
        agenda: ''
      });
      await loadTools();
    } catch (error) {
      console.error('Error creating meeting:', error);
      setError('Failed to create meeting. Please try again.');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;

    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'projectToDo');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          projects: [
            ...(existingTool.data?.projects || []),
            { 
              ...newProject, 
              id: Date.now(),
              status: 'planning',
              progress: 0
            }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'business',
          toolType: 'projectToDo',
          title: 'Project Tracker',
          description: 'Business project management',
          data: {
            projects: [{ 
              ...newProject, 
              id: Date.now(),
              status: 'planning',
              progress: 0
            }]
          }
        });
      }
      
      setNewProject({
        name: '',
        client: '',
        deadline: '',
        budget: ''
      });
      await loadTools();
    } catch (error) {
      console.error('Error creating project:', error);
      setError('Failed to create project. Please try again.');
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!newExpense.description.trim() || !newExpense.amount) return;

    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'expenseList');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          expenses: [
            ...(existingTool.data?.expenses || []),
            { 
              ...newExpense, 
              id: Date.now(),
              amount: parseFloat(newExpense.amount)
            }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'business',
          toolType: 'expenseList',
          title: 'Expense Tracker',
          description: 'Business expense management',
          data: {
            expenses: [{ 
              ...newExpense, 
              id: Date.now(),
              amount: parseFloat(newExpense.amount)
            }]
          }
        });
      }
      
      setNewExpense({
        description: '',
        amount: '',
        category: 'office',
        date: new Date().toISOString().split('T')[0]
      });
      await loadTools();
    } catch (error) {
      console.error('Error creating expense:', error);
      setError('Failed to create expense. Please try again.');
    }
  };

  // REMOVED: handleCreateClient function (unused)

  const handleUpdateProjectProgress = async (projectId, progress) => {
    try {
      setError(null);
      const projectTool = tools.find(t => t.toolType === 'projectToDo');
      if (!projectTool) return;
      
      const updatedProjects = (projectTool.data?.projects || []).map(project =>
        project.id === projectId ? { 
          ...project, 
          progress,
          status: progress === 100 ? 'completed' : progress > 0 ? 'in-progress' : 'planning'
        } : project
      );
      
      await updateTool(projectTool._id, {
        data: { ...projectTool.data, projects: updatedProjects }
      });
      await loadTools();
    } catch (error) {
      console.error('Error updating project:', error);
      setError('Failed to update project. Please try again.');
    }
  };

  const handleDeleteMeeting = async (meetingId) => {
    try {
      setError(null);
      const meetingTool = tools.find(t => t.toolType === 'meetingNotes');
      if (!meetingTool) return;
      
      const updatedMeetings = (meetingTool.data?.meetings || []).filter(m => m.id !== meetingId);
      await updateTool(meetingTool._id, {
        data: { ...meetingTool.data, meetings: updatedMeetings }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting meeting:', error);
      setError('Failed to delete meeting. Please try again.');
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      setError(null);
      const projectTool = tools.find(t => t.toolType === 'projectToDo');
      if (!projectTool) return;
      
      const updatedProjects = (projectTool.data?.projects || []).filter(p => p.id !== projectId);
      await updateTool(projectTool._id, {
        data: { ...projectTool.data, projects: updatedProjects }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting project:', error);
      setError('Failed to delete project. Please try again.');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      setError(null);
      const expenseTool = tools.find(t => t.toolType === 'expenseList');
      if (!expenseTool) return;
      
      const updatedExpenses = (expenseTool.data?.expenses || []).filter(e => e.id !== expenseId);
      await updateTool(expenseTool._id, {
        data: { ...expenseTool.data, expenses: updatedExpenses }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting expense:', error);
      setError('Failed to delete expense. Please try again.');
    }
  };

  // REMOVED: handleDeleteClient function (unused)

  const meetings = tools.find(t => t.toolType === 'meetingNotes')?.data?.meetings || [];
  const projects = tools.find(t => t.toolType === 'projectToDo')?.data?.projects || [];
  const expenses = tools.find(t => t.toolType === 'expenseList')?.data?.expenses || [];
  // REMOVED: const clients = tools.find(t => t.toolType === 'clientManagement')?.data?.clients || [];

  const totalExpenses = expenses.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  // REMOVED: const activeClients = clients.filter(c => c.status === 'active').length; // Unused
  const upcomingMeetings = meetings.filter(m => 
    m.date && new Date(m.date) >= new Date()
  ).length;

  const completedTasks = tasks.filter(task => task.completed).length;
  // REMOVED: const progressPercentage = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0; // Unused

  if (loading) {
    return (
      <div className="page-container business-theme">
        <div className="loading">Loading business data...</div>
      </div>
    );
  }

  return (
    <div className="page-container business-theme">
      <div className="page-content">
        <div className="business-header">
          <h1>💼 Business Tools</h1>
          <p className="page-description">
            Simple tools for managing business tasks, meetings, projects, and expenses.
          </p>
        </div>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError(null)} className="dismiss-error">×</button>
          </div>
        )}

        {/* Stats Overview */}
        <div className="business-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <FaTasks />
            </div>
            <div className="stat-content">
              <h3>{tasks.length}</h3>
              <p>Tasks</p>
              <span className="stat-subtext">{completedTasks} completed</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaCalendarCheck />
            </div>
            <div className="stat-content">
              <h3>{upcomingMeetings}</h3>
              <p>Upcoming Meetings</p>
              <span className="stat-subtext">Total: {meetings.length}</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaProjectDiagram />
            </div>
            <div className="stat-content">
              <h3>{projects.length}</h3>
              <p>Projects</p>
              <span className="stat-subtext">{completedProjects} completed</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <FaDollarSign />
            </div>
            <div className="stat-content">
              <h3>${totalExpenses.toFixed(2)}</h3>
              <p>Expenses</p>
              <span className="stat-subtext">{expenses.length} records</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="business-main">
          {/* Left Column - Tasks & Meetings */}
          <div className="business-column">
            {/* Task Manager */}
            <div className="business-card">
              <div className="card-header">
                <FaTasks className="card-icon" />
                <h3>Task Manager</h3>
              </div>
              
              <form onSubmit={handleCreateTask} className="task-form">
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="What needs to be done?"
                    value={newTask.title}
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                    className="task-input"
                    required
                  />
                  <button type="submit" className="add-button">
                    <FaPlus />
                  </button>
                </div>
              </form>

              <div className="task-list">
                {tasks.length === 0 ? (
                  <div className="empty-state">
                    <p>No tasks yet. Add your first task!</p>
                  </div>
                ) : (
                  tasks.map(task => (
                    <div key={task._id} className="task-item">
                      <label className="task-checkbox">
                        <input 
                          type="checkbox" 
                          checked={task.completed}
                          onChange={() => handleTaskToggle(task._id, task.completed)}
                        />
                        <span className="checkmark"></span>
                      </label>
                      <div className="task-content">
                        <span className={task.completed ? 'completed' : ''}>{task.title}</span>
                        {task.description && <small>{task.description}</small>}
                      </div>
                      <button 
                        className="delete-button"
                        onClick={() => handleDeleteTask(task._id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Meeting Planner */}
            <div className="business-card">
              <div className="card-header">
                <FaCalendarAlt className="card-icon" />
                <h3>Meeting Planner</h3>
              </div>
              
              <form onSubmit={handleCreateMeeting} className="form-grid">
                <input
                  type="text"
                  placeholder="Meeting title"
                  value={newMeeting.title}
                  onChange={(e) => setNewMeeting({...newMeeting, title: e.target.value})}
                  className="form-input"
                  required
                />
                <div className="form-row">
                  <input
                    type="date"
                    value={newMeeting.date}
                    onChange={(e) => setNewMeeting({...newMeeting, date: e.target.value})}
                    className="form-input"
                    required
                  />
                  <input
                    type="time"
                    value={newMeeting.time}
                    onChange={(e) => setNewMeeting({...newMeeting, time: e.target.value})}
                    className="form-input"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Attendees"
                  value={newMeeting.attendees}
                  onChange={(e) => setNewMeeting({...newMeeting, attendees: e.target.value})}
                  className="form-input"
                />
                <textarea
                  placeholder="Agenda"
                  value={newMeeting.agenda}
                  onChange={(e) => setNewMeeting({...newMeeting, agenda: e.target.value})}
                  className="form-textarea"
                  rows="2"
                />
                <button type="submit" className="submit-button">
                  <FaPlus /> Schedule Meeting
                </button>
              </form>

              <div className="meeting-list">
                {meetings.length === 0 ? (
                  <div className="empty-state">
                    <p>No meetings scheduled</p>
                  </div>
                ) : (
                  meetings.slice(0, 3).map(meeting => (
                    <div key={meeting.id} className="meeting-item">
                      <div className="meeting-info">
                        <strong>{meeting.title}</strong>
                        <small>{meeting.date} • {meeting.time}</small>
                        {meeting.attendees && <small>With: {meeting.attendees}</small>}
                      </div>
                      <button 
                        className="delete-button"
                        onClick={() => handleDeleteMeeting(meeting.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Projects & Expenses */}
          <div className="business-column">
            {/* Project Tracker */}
            <div className="business-card">
              <div className="card-header">
                <FaProjectDiagram className="card-icon" />
                <h3>Project Tracker</h3>
              </div>
              
              <form onSubmit={handleCreateProject} className="form-grid">
                <input
                  type="text"
                  placeholder="Project name"
                  value={newProject.name}
                  onChange={(e) => setNewProject({...newProject, name: e.target.value})}
                  className="form-input"
                  required
                />
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Client"
                    value={newProject.client}
                    onChange={(e) => setNewProject({...newProject, client: e.target.value})}
                    className="form-input"
                  />
                  <input
                    type="date"
                    placeholder="Deadline"
                    value={newProject.deadline}
                    onChange={(e) => setNewProject({...newProject, deadline: e.target.value})}
                    className="form-input"
                  />
                </div>
                <button type="submit" className="submit-button">
                  <FaPlus /> Create Project
                </button>
              </form>

              <div className="project-list">
                {projects.length === 0 ? (
                  <div className="empty-state">
                    <p>No projects yet</p>
                  </div>
                ) : (
                  projects.slice(0, 3).map(project => (
                    <div key={project.id} className="project-item">
                      <div className="project-info">
                        <strong>{project.name}</strong>
                        <div className="project-meta">
                          {project.client && <span>{project.client}</span>}
                          {project.deadline && <span><FaClock /> {project.deadline}</span>}
                        </div>
                        <div className="project-progress">
                          <div className="progress-bar">
                            <div 
                              className="progress-fill"
                              style={{ width: `${project.progress || 0}%` }}
                            ></div>
                          </div>
                          <span>{project.progress || 0}%</span>
                        </div>
                      </div>
                      <div className="project-actions">
                        <button 
                          className="progress-button"
                          onClick={() => handleUpdateProjectProgress(project.id, 100)}
                          title="Mark as complete"
                        >
                          <FaCheckCircle />
                        </button>
                        <button 
                          className="delete-button"
                          onClick={() => handleDeleteProject(project.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Expense Tracker */}
            <div className="business-card">
              <div className="card-header">
                <FaFileInvoiceDollar className="card-icon" />
                <h3>Expense Tracker</h3>
              </div>
              
              <form onSubmit={handleCreateExpense} className="form-grid">
                <div className="form-row">
                  <input
                    type="text"
                    placeholder="Description"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                    className="form-input"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Amount"
                    value={newExpense.amount}
                    onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                    className="form-input"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-row">
                  <select
                    value={newExpense.category}
                    onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                    className="form-select"
                  >
                    <option value="office">Office Supplies</option>
                    <option value="travel">Travel</option>
                    <option value="marketing">Marketing</option>
                    <option value="software">Software</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="date"
                    value={newExpense.date}
                    onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                    className="form-input"
                  />
                </div>
                <button type="submit" className="submit-button">
                  <FaPlus /> Add Expense
                </button>
              </form>

              <div className="expense-list">
                {expenses.length === 0 ? (
                  <div className="empty-state">
                    <p>No expenses recorded</p>
                  </div>
                ) : (
                  expenses.slice(0, 3).map(expense => (
                    <div key={expense.id} className="expense-item">
                      <div className="expense-info">
                        <strong>{expense.description}</strong>
                        <div className="expense-meta">
                          <span className="expense-category">{expense.category}</span>
                          <span className="expense-date">{expense.date}</span>
                        </div>
                      </div>
                      <div className="expense-amount">
                        ${parseFloat(expense.amount).toFixed(2)}
                        <button 
                          className="delete-button"
                          onClick={() => handleDeleteExpense(expense.id)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessPage;