import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './PageStyles.css';
import {
  FaUserGraduate,
  FaHouseUser,
  FaBriefcase,
  FaUser,
  FaDumbbell,
  FaClock,
  FaRobot,
  FaChartLine,
  FaTasks,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationCircle,
  FaPlus,
  
} from 'react-icons/fa';
import {
  getTasksByCategory,
  updateTask,
  getTimerStats,
  getToolsByPage
} from '../services/api';

const Dashboard = () => {
  // Dashboard stats
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    todayTasks: 0,
    productivity: 0
  });

  const [categoryStats, setCategoryStats] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [timerStats, setTimerStats] = useState({
    totalFocusTime: 0,
    sessionsCompleted: 0,
    dailyAverage: 0
  });
useEffect(() => {
  loadDashboardData();
  loadTimerStats();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);


  const loadDashboardData = async () => {
    try {
      const categories = ['student', 'home', 'business', 'personal', 'fitness'];
      let allTasks = [];
      const catStats = [];

      // Fetch tasks for all categories
      for (const category of categories) {
        try {
          const response = await getTasksByCategory(category);
          const categoryTasks = response.data || [];
          allTasks = [...allTasks, ...categoryTasks];

          // Calculate category stats
          const completed = categoryTasks.filter(task => task.completed).length;
          const pending = categoryTasks.filter(task => !task.completed).length;
          
          catStats.push({
            category,
            total: categoryTasks.length,
            completed,
            pending,
            percentage: categoryTasks.length > 0 ? Math.round((completed / categoryTasks.length) * 100) : 0
          });

        } catch (error) {
          console.error(`Error fetching ${category} tasks:`, error);
        }
      }

      // Calculate today's date for filtering
      const today = new Date().toISOString().split('T')[0];
      const todayTasks = allTasks.filter(task => {
        if (!task.dueDate) return false;
        const taskDate = new Date(task.dueDate).toISOString().split('T')[0];
        return taskDate === today;
      });

      // Update main stats
      setStats({
        totalTasks: allTasks.length,
        completedTasks: allTasks.filter(task => task.completed).length,
        pendingTasks: allTasks.filter(task => !task.completed).length,
        todayTasks: todayTasks.length,
        productivity: allTasks.length > 0 ? 
          Math.round((allTasks.filter(task => task.completed).length / allTasks.length) * 100) : 0
      });

      setCategoryStats(catStats);

      // Get recent tasks (last 6, sorted by date)
      const recent = allTasks
        .sort((a, b) => new Date(b.createdAt || new Date()) - new Date(a.createdAt || new Date()))
        .slice(0, 6)
        .map(task => ({
          id: task._id,
          title: task.title,
          completed: task.completed,
          category: task.category,
          priority: task.priority || 'medium',
          dueDate: task.dueDate ? 
            new Date(task.dueDate).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric' 
            }) : 
            'No due date',
          createdAt: task.createdAt
        }));

      setRecentTasks(recent);

      // Generate recent activities from tools
      await loadRecentActivities();

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const loadTimerStats = async () => {
    try {
      const response = await getTimerStats();
      if (response.data) {
        setTimerStats({
          totalFocusTime: response.data.totalFocusTime || 0,
          sessionsCompleted: response.data.sessionsCompleted || 0,
          dailyAverage: response.data.dailyAverage || 0
        });
      }
    } catch (error) {
      console.error('Error loading timer stats:', error);
    }
  };

  const loadRecentActivities = async () => {
    const activities = [];
    const categories = ['student', 'home', 'business', 'personal', 'fitness'];
    
    for (const category of categories) {
      try {
        const response = await getToolsByPage(category);
        const tools = response.data || [];
        
        // Add tool activities
        tools.forEach(tool => {
          let activity = null;
          
         switch (tool.toolType) {
  case 'assignmentChecklist':
    activity = { 
      type: 'assignment', 
      text: `Added assignment in Student`, 
      icon: '📝', 
      time: 'Recent' 
    };
    break;

  case 'groceryList':
    activity = { 
      type: 'grocery', 
      text: `Updated grocery list`, 
      icon: '🛒', 
      time: 'Recent' 
    };
    break;

  case 'meetingNotes':
    activity = { 
      type: 'meeting', 
      text: `Added meeting notes`, 
      icon: '📋', 
      time: 'Recent' 
    };
    break;

  case 'moodTracker':
    activity = { 
      type: 'mood', 
      text: `Logged mood in Personal`, 
      icon: '😊', 
      time: 'Recent' 
    };
    break;

  case 'waterTracker':
    activity = { 
      type: 'water', 
      text: `Tracked water intake`, 
      icon: '💧', 
      time: 'Recent' 
    };
    break;

  default:
    activity = {
      type: 'other',
      text: 'Updated a tool',
      icon: '📌',
      time: 'Recent'
    };
}


          if (activity) {
            activities.push(activity);
          }
        });
      } catch (error) {
        console.error(`Error loading ${category} tools:`, error);
      }
    }
    
    setRecentActivities(activities.slice(0, 5));
  };

  const handleTaskToggle = async (taskId, completed) => {
    try {
      await updateTask(taskId, { completed: !completed });
      loadDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'student': return <FaUserGraduate />;
      case 'home': return <FaHouseUser />;
      case 'business': return <FaBriefcase />;
      case 'personal': return <FaUser />;
      case 'fitness': return <FaDumbbell />;
      default: return <FaTasks />;
    }
  };

  const getCategoryColor = (category) => {
    switch(category) {
      case 'student': return '#2196F3';
      case 'home': return '#4CAF50';
      case 'business': return '#9C27B0';
      case 'personal': return '#FF9800';
      case 'fitness': return '#E91E63';
      default: return '#667eea';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const pages = [
    { 
      title: 'Student Tasks', 
      description: 'Manage assignments, exams, and study plans', 
      icon: <FaUserGraduate />, 
      path: '/student',
      color: '#2196F3',
      tasks: categoryStats.find(s => s.category === 'student')?.total || 0
    },
    { 
      title: 'Home Tasks', 
      description: 'Organize groceries, cleaning, and meals', 
      icon: <FaHouseUser />, 
      path: '/home',
      color: '#4CAF50',
      tasks: categoryStats.find(s => s.category === 'home')?.total || 0
    },
    { 
      title: 'Business Tasks', 
      description: 'Track meetings, projects, and expenses', 
      icon: <FaBriefcase />, 
      path: '/business',
      color: '#9C27B0',
      tasks: categoryStats.find(s => s.category === 'business')?.total || 0
    },
    { 
      title: 'Personal Tasks', 
      description: 'Journal, mood tracking, and goals', 
      icon: <FaUser />, 
      path: '/personal',
      color: '#FF9800',
      tasks: categoryStats.find(s => s.category === 'personal')?.total || 0
    },
    { 
      title: 'Health & Fitness', 
      description: 'Workouts, nutrition, and water tracking', 
      icon: <FaDumbbell />, 
      path: '/fitness',
      color: '#E91E63',
      tasks: categoryStats.find(s => s.category === 'fitness')?.total || 0
    },
    { 
      title: 'Timer', 
      description: 'Focus timer and productivity tracking', 
      icon: <FaClock />, 
      path: '/timer',
      color: '#673AB7',
      sessions: timerStats.sessionsCompleted
    },
  ];

  return (
    <div className="page-container dashboard-theme">
      <div className="page-content">
        {/* Header */}
        <div className="dashboard-header">
          <h1>📋 TaskVerse Pro Dashboard</h1>
          <p className="dashboard-subtitle">
            Welcome back! Here's your productivity overview across all categories.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#667eea' }}>
              <FaTasks />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{stats.totalTasks}</h3>
              <p className="stat-label">Total Tasks</p>
              <p className="stat-subtext">Across all categories</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#4CAF50' }}>
              <FaCheckCircle />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{stats.completedTasks}</h3>
              <p className="stat-label">Completed</p>
              <p className="stat-subtext">{stats.productivity}% completion rate</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#FF9800' }}>
              <FaExclamationCircle />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{stats.pendingTasks}</h3>
              <p className="stat-label">Pending</p>
              <p className="stat-subtext">Tasks to complete</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#2196F3' }}>
              <FaClock />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{stats.todayTasks}</h3>
              <p className="stat-label">Due Today</p>
              <p className="stat-subtext">Need attention</p>
            </div>
          </div>
        </div>

        {/* Timer Stats */}
        <div className="timer-stats-card">
          <div className="timer-stats-header">
            <FaClock className="timer-icon" style={{ color: '#673AB7' }} />
            <div>
              <h3>Focus Timer Stats</h3>
              <p>Your productivity sessions</p>
            </div>
          </div>
          <div className="timer-stats-grid">
            <div className="timer-stat">
              <div className="timer-stat-value">
                {Math.floor(timerStats.totalFocusTime / 60)}h {timerStats.totalFocusTime % 60}m
              </div>
              <div className="timer-stat-label">Total Focus Time</div>
            </div>
            <div className="timer-stat">
              <div className="timer-stat-value">{timerStats.sessionsCompleted}</div>
              <div className="timer-stat-label">Sessions Completed</div>
            </div>
            <div className="timer-stat">
              <div className="timer-stat-value">{timerStats.dailyAverage}m</div>
              <div className="timer-stat-label">Daily Average</div>
            </div>
          </div>
          <Link to="/timer" className="timer-action-btn">
            <FaClock /> Start Timer Session
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>⚡ Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/timer" className="action-card">
              <FaClock className="action-icon" style={{ color: '#673AB7' }} />
              <h3>Start Timer</h3>
              <p>Focus on your current task</p>
            </Link>
            <Link to="/ai" className="action-card">
              <FaRobot className="action-icon" style={{ color: '#4CAF50' }} />
              <h3>AI Assistant</h3>
              <p>Get help with your tasks</p>
            </Link>
            <Link to="/student" className="action-card">
              <FaUserGraduate className="action-icon" style={{ color: '#2196F3' }} />
              <h3>Add Task</h3>
              <p>Create a new task</p>
            </Link>
            <button className="action-card" onClick={loadDashboardData}>
              <FaChartLine className="action-icon" style={{ color: '#9C27B0' }} />
              <h3>Refresh Data</h3>
              <p>Update all statistics</p>
            </button>
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="recent-tasks-section">
          <div className="section-header">
            <h2>📝 Recent Tasks</h2>
            <Link to="/student" className="view-all-btn">View All Tasks</Link>
          </div>
          
          <div className="tasks-list">
            {recentTasks.map((task) => (
              <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <div className="task-checkbox">
                  <input 
                    type="checkbox" 
                    checked={task.completed}
                    onChange={() => handleTaskToggle(task.id, task.completed)}
                  />
                </div>
                <div className="task-content">
                  <div className="task-header">
                    <h4 className="task-title">{task.title}</h4>
                    <span 
                      className="task-category-badge"
                      style={{ backgroundColor: getCategoryColor(task.category) }}
                    >
                      {getCategoryIcon(task.category)}
                      {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
                    </span>
                  </div>
                  <div className="task-footer">
                    <span className="task-due">Due: {task.dueDate}</span>
                    <span 
                      className="task-priority"
                      style={{ color: getPriorityColor(task.priority) }}
                    >
                      ● {task.priority}
                    </span>
                  </div>
                </div>
                <div className="task-status">
                  {task.completed ? (
                    <span className="status-completed">✓ Completed</span>
                  ) : (
                    <span className="status-pending">⏳ Pending</span>
                  )}
                </div>
              </div>
            ))}
            
            {recentTasks.length === 0 && (
              <div className="no-tasks">
                <FaTasks className="no-tasks-icon" />
                <p>No tasks found. Create your first task!</p>
                <Link to="/student" className="create-task-btn">
                  <FaPlus /> Create Task
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* All Pages Grid */}
        <div className="pages-section">
          <h2>📁 All Pages</h2>
          <p className="section-subtitle">
            Access all your specialized task management pages
          </p>
          
          <div className="pages-grid">
            {pages.map((page, index) => (
              <Link key={index} to={page.path} className="page-card">
                <div className="page-card-header">
                  <div className="page-icon" style={{ background: page.color }}>
                    {page.icon}
                  </div>
                  <div className="page-stats">
                    {page.tasks !== undefined ? `${page.tasks} tasks` : `${page.sessions || 0} sessions`}
                  </div>
                </div>
                <div className="page-card-content">
                  <h3>{page.title}</h3>
                  <p>{page.description}</p>
                </div>
                <div className="page-card-footer">
                  <span className="visit-link">Visit Page →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Category Stats */}
        <div className="category-stats-section">
          <h2>📊 Category Breakdown</h2>
          <div className="category-stats-grid">
            {categoryStats.map((category, index) => (
              <div key={index} className="category-stat-card">
                <div className="category-stat-header">
                  <div 
                    className="category-icon"
                    style={{ backgroundColor: getCategoryColor(category.category) }}
                  >
                    {getCategoryIcon(category.category)}
                  </div>
                  <div>
                    <h4>{category.category.charAt(0).toUpperCase() + category.category.slice(1)}</h4>
                    <p className="category-total">{category.total} tasks</p>
                  </div>
                </div>
                <div className="category-progress">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ 
                        width: `${category.percentage}%`,
                        backgroundColor: getCategoryColor(category.category)
                      }}
                    ></div>
                  </div>
                  <div className="progress-stats">
                    <span className="completed">{category.completed} completed</span>
                    <span className="percentage">{category.percentage}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="recent-activities">
          <h2>🔄 Recent Activities</h2>
          <div className="activities-list">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-icon">{activity.icon}</div>
                  <div className="activity-content">
                    <h4>{activity.text}</h4>
                    <p className="activity-time">Just now • {activity.type}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-activities">
                <FaCalendarAlt className="no-activities-icon" />
                <p>No recent activities. Start using the app!</p>
              </div>
            )}
          </div>
        </div>

        {/* Tip of the Day */}
        <div className="tip-card">
          <h3>💡 Productivity Tip</h3>
          <p>
            "Break your work into 25-minute focused sessions with 5-minute breaks 
            (Pomodoro Technique) to maintain high productivity throughout the day."
          </p>
          <Link to="/timer" className="tip-action-btn">
            <FaClock /> Start Pomodoro Timer
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;