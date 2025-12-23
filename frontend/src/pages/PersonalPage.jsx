import React, { useState, useEffect } from 'react';
import './PageStyles.css';
import { FaHeart, FaBook, FaBullseye, FaStar, FaPlus } from 'react-icons/fa';
import {
  getTasksByCategory,
  createTask,
  updateTask,
  deleteTask,
  getToolsByPage,
  createTool,
  updateTool
} from '../services/api';

const PersonalPage = () => {
  const [tasks, setTasks] = useState([]);
  const [tools, setTools] = useState([]);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'personal',
    priority: 'medium'
  });
  const [newMood, setNewMood] = useState({
    mood: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [newJournal, setNewJournal] = useState({
    entry: '',
    date: new Date().toISOString().split('T')[0],
    title: ''
  });
  const [newVision, setNewVision] = useState({
    goal: '',
    timeline: '',
    progress: 0
  });

  useEffect(() => {
    loadTasks();
    loadTools();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await getTasksByCategory('personal');
      setTasks(response.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const loadTools = async () => {
    try {
      const response = await getToolsByPage('personal');
      setTools(response.data);
    } catch (error) {
      console.error('Error loading tools:', error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    
    try {
      await createTask(newTask);
      setNewTask({ title: '', description: '', category: 'personal', priority: 'medium' });
      loadTasks();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleCreateMoodTool = async (e) => {
    e.preventDefault();
    if (!newMood.mood.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'moodTracker');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          moods: [...(existingTool.data.moods || []), { ...newMood, id: Date.now() }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'personal',
          toolType: 'moodTracker',
          data: {
            moods: [{ ...newMood, id: Date.now() }]
          }
        });
      }
      setNewMood({ mood: '', date: new Date().toISOString().split('T')[0], notes: '' });
      loadTools();
    } catch (error) {
      console.error('Error creating mood tool:', error);
    }
  };

  const handleCreateJournalTool = async (e) => {
    e.preventDefault();
    if (!newJournal.entry.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'smallJournal');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          entries: [...(existingTool.data.entries || []), { ...newJournal, id: Date.now() }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'personal',
          toolType: 'smallJournal',
          data: {
            entries: [{ ...newJournal, id: Date.now() }]
          }
        });
      }
      setNewJournal({ entry: '', date: new Date().toISOString().split('T')[0], title: '' });
      loadTools();
    } catch (error) {
      console.error('Error creating journal tool:', error);
    }
  };

  const handleCreateVisionTool = async (e) => {
    e.preventDefault();
    if (!newVision.goal.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'visionBoard');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          visions: [...(existingTool.data.visions || []), { ...newVision, id: Date.now() }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'personal',
          toolType: 'visionBoard',
          data: {
            visions: [{ ...newVision, id: Date.now() }]
          }
        });
      }
      setNewVision({ goal: '', timeline: '', progress: 0 });
      loadTools();
    } catch (error) {
      console.error('Error creating vision tool:', error);
    }
  };

  const handleTaskToggle = async (taskId, completed) => {
    try {
      await updateTask(taskId, { completed: !completed });
      loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const getMoods = () => {
    const moodTool = tools.find(t => t.toolType === 'moodTracker');
    return moodTool?.data?.moods || [];
  };

  const getJournals = () => {
    const journalTool = tools.find(t => t.toolType === 'smallJournal');
    return journalTool?.data?.entries || [];
  };

  const getVisions = () => {
    const visionTool = tools.find(t => t.toolType === 'visionBoard');
    return visionTool?.data?.visions || [];
  };

  const moods = getMoods();
  const journals = getJournals();
  const visions = getVisions();

  const averageMood = moods.length > 0 
    ? Math.round(moods.reduce((acc, mood) => {
        const moodValues = {
          '😊': 5, '😀': 4, '😐': 3, '😕': 2, '😢': 1
        };
        return acc + (moodValues[mood.mood] || 3);
      }, 0) / moods.length)
    : 3;

  return (
    <div className="page-container personal-theme">
      <div className="page-content">
        <h1>🌟 Personal Growth Hub</h1>
        <p className="page-description">
          Track your personal development, mood, journal entries, and vision for the future
        </p>

        {/* Stats Section */}
        <div className="home-stats">
          <div className="home-stat">
            <div className="stat-icon">
              <FaHeart />
            </div>
            <div className="stat-info">
              <h3>Mood Average</h3>
              <p className="stat-number">{averageMood}/5</p>
              <p className="stat-detail">
                {moods.length} entries
              </p>
            </div>
          </div>

          <div className="home-stat">
            <div className="stat-icon">
              <FaBook />
            </div>
            <div className="stat-info">
              <h3>Journal Entries</h3>
              <p className="stat-number">{journals.length}</p>
              <p className="stat-detail">Pages written</p>
            </div>
          </div>

          <div className="home-stat">
            <div className="stat-icon">
              <FaBullseye />
            </div>
            <div className="stat-info">
              <h3>Vision Goals</h3>
              <p className="stat-number">{visions.length}</p>
              <p className="stat-detail">Active goals</p>
            </div>
          </div>

          <div className="home-stat">
            <div className="stat-icon">
              <FaStar />
            </div>
            <div className="stat-info">
              <h3>Personal Growth</h3>
              <p className="stat-number">
                {tasks.length > 0 
                  ? Math.round((tasks.filter(task => task.completed).length / tasks.length) * 100) 
                  : 0}%
              </p>
              <p className="stat-detail">Tasks completed</p>
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="tasks-section">
          <h2>🌟 Personal Tasks</h2>
          <form onSubmit={handleCreateTask} className="task-form">
            <input
              type="text"
              placeholder="Add a personal task..."
              value={newTask.title}
              onChange={(e) => setNewTask({...newTask, title: e.target.value})}
              required
            />
            <textarea
              placeholder="Description (optional)"
              value={newTask.description}
              onChange={(e) => setNewTask({...newTask, description: e.target.value})}
            />
            <select
              value={newTask.priority}
              onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <button type="submit" className="add-task-btn">
              <FaPlus /> Add Task
            </button>
          </form>

          <div className="tasks-list">
            {tasks.map(task => (
              <div key={task._id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <div className="task-checkbox">
                  <input 
                    type="checkbox" 
                    checked={task.completed}
                    onChange={() => handleTaskToggle(task._id, task.completed)}
                  />
                </div>
                <div className="task-content">
                  <h4>{task.title}</h4>
                  <p>{task.description}</p>
                  <span className={`priority-badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
                <button 
                  className="delete-task-btn"
                  onClick={async () => {
                    try {
                      await deleteTask(task._id);
                      loadTasks();
                    } catch (error) {
                      console.error('Error deleting task:', error);
                    }
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tools Section */}
        <div className="tools-section">
          <h2>🛠️ Personal Growth Tools</h2>
          
          <div className="tools-grid">
            {/* Mood Tracker Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaHeart className="tool-icon" style={{ color: '#E91E63' }} />
                <h3>Mood Tracker</h3>
              </div>
              
              <div className="personal-tool-content">
                <div className="mood-selector">
                  <p>How are you feeling today?</p>
                  <div className="mood-emojis">
                    {['😊', '😀', '😐', '😕', '😢'].map((emoji) => (
                      <button
                        key={emoji}
                        className={`mood-emoji-btn ${newMood.mood === emoji ? 'selected' : ''}`}
                        onClick={() => setNewMood({...newMood, mood: emoji})}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="mood-history">
                  <h4>Recent Moods</h4>
                  {moods.slice(-5).reverse().map((mood) => (
                    <div key={mood.id} className="mood-item">
                      <span className="mood-emoji">{mood.mood}</span>
                      <span className="mood-date">{mood.date}</span>
                      <span className="mood-notes">{mood.notes}</span>
                    </div>
                  ))}
                </div>
                
                <div className="add-personal-form">
                  <textarea
                    placeholder="How are you feeling today?"
                    value={newMood.notes}
                    onChange={(e) => setNewMood({...newMood, notes: e.target.value})}
                  />
                  <input
                    type="date"
                    value={newMood.date}
                    onChange={(e) => setNewMood({...newMood, date: e.target.value})}
                  />
                  <button onClick={handleCreateMoodTool} className="add-personal-btn">
                    Log Mood
                  </button>
                </div>
              </div>
            </div>
            
            {/* Small Journal Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaBook className="tool-icon" style={{ color: '#673AB7' }} />
                <h3>Small Journal</h3>
              </div>
              
              <div className="personal-tool-content">
                <div className="journal-entries">
                  {journals.slice(-3).reverse().map((journal) => (
                    <div key={journal.id} className="journal-item">
                      <h4>{journal.title || 'Untitled'}</h4>
                      <p className="journal-date">📅 {journal.date}</p>
                      <p className="journal-preview">
                        {journal.entry.length > 100 
                          ? `${journal.entry.substring(0, 100)}...` 
                          : journal.entry}
                      </p>
                    </div>
                  ))}
                </div>
                
                <div className="add-personal-form">
                  <input
                    type="text"
                    placeholder="Title (optional)"
                    value={newJournal.title}
                    onChange={(e) => setNewJournal({...newJournal, title: e.target.value})}
                  />
                  <input
                    type="date"
                    value={newJournal.date}
                    onChange={(e) => setNewJournal({...newJournal, date: e.target.value})}
                  />
                  <textarea
                    placeholder="Write your thoughts..."
                    value={newJournal.entry}
                    onChange={(e) => setNewJournal({...newJournal, entry: e.target.value})}
                    rows="4"
                  />
                  <button onClick={handleCreateJournalTool} className="add-personal-btn">
                    Save Entry
                  </button>
                </div>
              </div>
            </div>
            
            {/* Vision Board Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaBullseye className="tool-icon" style={{ color: '#FF9800' }} />
                <h3>Vision Board</h3>
              </div>
              
              <div className="personal-tool-content">
                <div className="vision-goals">
                  {visions.map((vision) => (
                    <div key={vision.id} className="vision-item">
                      <h4>{vision.goal}</h4>
                      <p className="vision-timeline">⏳ {vision.timeline || 'No timeline'}</p>
                      <div className="vision-progress">
                        <div className="progress-bar">
                          <div 
                            className="progress-fill"
                            style={{ width: `${vision.progress || 0}%` }}
                          ></div>
                        </div>
                        <span className="progress-text">{vision.progress || 0}%</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="add-personal-form">
                  <input
                    type="text"
                    placeholder="Your goal"
                    value={newVision.goal}
                    onChange={(e) => setNewVision({...newVision, goal: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="Timeline (e.g., 6 months)"
                    value={newVision.timeline}
                    onChange={(e) => setNewVision({...newVision, timeline: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Progress %"
                    value={newVision.progress}
                    onChange={(e) => setNewVision({...newVision, progress: e.target.value})}
                    min="0"
                    max="100"
                  />
                  <button onClick={handleCreateVisionTool} className="add-personal-btn">
                    Add Goal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* AI Assistant */}
        <div className="ai-assistant personal-ai">
          <h2>🌟 Personal AI Assistant</h2>
          <p>"Need mindfulness techniques, goal setting strategies, or personal growth advice? I'm here to support your journey!"</p>
          <div className="ai-quick-questions">
            <button className="ai-quick-btn">Mindfulness tips</button>
            <button className="ai-quick-btn">Goal setting</button>
            <button className="ai-quick-btn">Self-care ideas</button>
          </div>
          <div className="ai-chat-input">
            <input type="text" placeholder="Ask your personal assistant..." />
            <button className="ai-send-btn">Ask</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalPage;