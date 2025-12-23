import React, { useState, useEffect } from 'react';
import './PageStyles.css';
import { FaShoppingCart, FaBroom, FaUtensils, FaHome, FaPlus } from 'react-icons/fa';
import {
  getTasksByCategory,
  createTask,
  updateTask,
  deleteTask,
  getToolsByPage,
  createTool,
  updateTool
} from '../services/api';

const HomePage = () => {
  const [tasks, setTasks] = useState([]);
  const [tools, setTools] = useState([]);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'home',
    priority: 'medium'
  });
 

  const [newGroceryItem, setNewGroceryItem] = useState('');
  const [newCleaningTask, setNewCleaningTask] = useState('');
  const [newMealDay, setNewMealDay] = useState({
    day: '',
    breakfast: '',
    lunch: '',
    dinner: ''
  });

  useEffect(() => {
    loadTasks();
    loadTools();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await getTasksByCategory('home');
      setTasks(response.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const loadTools = async () => {
    try {
      const response = await getToolsByPage('home');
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
      setNewTask({ title: '', description: '', category: 'home', priority: 'medium' });
      loadTasks();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleCreateGroceryTool = async (e) => {
    e.preventDefault();
    if (!newGroceryItem.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'groceryList');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          items: [...(existingTool.data.items || []), {
            id: Date.now(),
            item: newGroceryItem,
            category: 'Other',
            quantity: '1',
            purchased: false
          }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'home',
          toolType: 'groceryList',
          data: {
            items: [{
              id: Date.now(),
              item: newGroceryItem,
              category: 'Other',
              quantity: '1',
              purchased: false
            }],
            budget: 100,
            name: 'Grocery List'
          }
        });
      }
      setNewGroceryItem('');
      loadTools();
    } catch (error) {
      console.error('Error creating grocery tool:', error);
    }
  };

  const handleCreateCleaningTool = async (e) => {
    e.preventDefault();
    if (!newCleaningTask.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'cleaningChecklist');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          tasks: [...(existingTool.data.tasks || []), {
            id: Date.now(),
            task: newCleaningTask,
            frequency: 'Weekly',
            completed: false
          }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'home',
          toolType: 'cleaningChecklist',
          data: {
            tasks: [{
              id: Date.now(),
              task: newCleaningTask,
              frequency: 'Weekly',
              completed: false
            }],
            nextDate: new Date().toLocaleDateString()
          }
        });
      }
      setNewCleaningTask('');
      loadTools();
    } catch (error) {
      console.error('Error creating cleaning tool:', error);
    }
  };

  const handleCreateMealTool = async (e) => {
    e.preventDefault();
    if (!newMealDay.day.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'mealPrepList');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          meals: [...(existingTool.data.meals || []), { ...newMealDay }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'home',
          toolType: 'mealPrepList',
          data: {
            meals: [{ ...newMealDay }],
            prepDay: 'Sunday'
          }
        });
      }
      setNewMealDay({ day: '', breakfast: '', lunch: '', dinner: '' });
      loadTools();
    } catch (error) {
      console.error('Error creating meal tool:', error);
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

  const getGroceryList = () => {
    const groceryTool = tools.find(t => t.toolType === 'groceryList');
    return groceryTool?.data?.items || [];
  };

  const getCleaningTasks = () => {
    const cleaningTool = tools.find(t => t.toolType === 'cleaningChecklist');
    return cleaningTool?.data?.tasks || [];
  };

  const getMealPlan = () => {
    const mealTool = tools.find(t => t.toolType === 'mealPrepList');
    return mealTool?.data?.meals || [];
  };

  const handleGroceryToggle = async (itemId) => {
    const groceryTool = tools.find(t => t.toolType === 'groceryList');
    if (!groceryTool) return;
    
    try {
      const updatedItems = groceryTool.data.items.map(item =>
        item.id === itemId ? { ...item, purchased: !item.purchased } : item
      );
      await updateTool(groceryTool._id, {
        data: { ...groceryTool.data, items: updatedItems }
      });
      loadTools();
    } catch (error) {
      console.error('Error updating grocery item:', error);
    }
  };

  const handleCleaningToggle = async (taskId) => {
    const cleaningTool = tools.find(t => t.toolType === 'cleaningChecklist');
    if (!cleaningTool) return;
    
    try {
      const updatedTasks = cleaningTool.data.tasks.map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      );
      await updateTool(cleaningTool._id, {
        data: { ...cleaningTool.data, tasks: updatedTasks }
      });
      loadTools();
    } catch (error) {
      console.error('Error updating cleaning task:', error);
    }
  };

  const groceryList = getGroceryList();
  const cleaningTasks = getCleaningTasks();
  const mealPlan = getMealPlan();

  return (
    <div className="page-container home-theme">
      <div className="page-content">
        <h1>🏠 Home Management Hub</h1>
        <p className="page-description">
          Organize your household tasks, groceries, cleaning schedules, and meal plans
        </p>

        {/* Stats Section */}
        <div className="home-stats">
          <div className="home-stat">
            <div className="stat-icon">
              <FaShoppingCart />
            </div>
            <div className="stat-info">
              <h3>Grocery Items</h3>
              <p className="stat-number">{groceryList.length}</p>
              <p className="stat-detail">
                {groceryList.filter(item => !item.purchased).length} to buy
              </p>
            </div>
          </div>

          <div className="home-stat">
            <div className="stat-icon">
              <FaBroom />
            </div>
            <div className="stat-info">
              <h3>Cleaning Tasks</h3>
              <p className="stat-number">{cleaningTasks.length}</p>
              <p className="stat-detail">
                {cleaningTasks.filter(task => !task.completed).length} pending
              </p>
            </div>
          </div>

          <div className="home-stat">
            <div className="stat-icon">
              <FaUtensils />
            </div>
            <div className="stat-info">
              <h3>Meal Plans</h3>
              <p className="stat-number">{mealPlan.length}</p>
              <p className="stat-detail">Days planned</p>
            </div>
          </div>

          <div className="home-stat">
            <div className="stat-icon">
              <FaHome />
            </div>
            <div className="stat-info">
              <h3>Home Progress</h3>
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
          <h2>🏠 Home Tasks</h2>
          <form onSubmit={handleCreateTask} className="task-form">
            <input
              type="text"
              placeholder="Add a home task..."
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
          <h2>🛠️ Home Management Tools</h2>
          
          <div className="tools-grid">
            {/* Grocery List Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaShoppingCart className="tool-icon" style={{ color: '#4CAF50' }} />
                <h3>Grocery List</h3>
              </div>
              
              <div className="grocery-paper">
                <div className="paper-header">
                  <h4>Shopping List</h4>
                  <span className="paper-date">{new Date().toLocaleDateString()}</span>
                </div>
                
                <div className="grocery-list">
                  {groceryList.map((item) => (
                    <div key={item.id} className="grocery-item">
                      <div className="grocery-checkbox">
                        <input 
                          type="checkbox" 
                          checked={item.purchased}
                          onChange={() => handleGroceryToggle(item.id)}
                        />
                      </div>
                      <div className="grocery-details">
                        <span className={`grocery-name ${item.purchased ? 'purchased' : ''}`}>
                          {item.item}
                        </span>
                        <span className="grocery-category">{item.category}</span>
                      </div>
                      <div className="grocery-quantity">{item.quantity}</div>
                    </div>
                  ))}
                </div>
                
                <div className="add-grocery">
                  <input
                    type="text"
                    value={newGroceryItem}
                    onChange={(e) => setNewGroceryItem(e.target.value)}
                    placeholder="Add item..."
                    className="grocery-input"
                    onKeyPress={(e) => e.key === 'Enter' && handleCreateGroceryTool(e)}
                  />
                  <button onClick={handleCreateGroceryTool} className="add-btn">+</button>
                </div>
              </div>
            </div>
            
            {/* Cleaning Checklist Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaBroom className="tool-icon" style={{ color: '#2196F3' }} />
                <h3>Cleaning Checklist</h3>
              </div>
              
              <div className="cleaning-schedule">
                <div className="schedule-tabs">
                  <button className="tab-btn active">Weekly</button>
                  <button className="tab-btn">Monthly</button>
                  <button className="tab-btn">Seasonal</button>
                </div>
                
                <div className="cleaning-tasks">
                  {cleaningTasks.map((task) => (
                    <div key={task.id} className="cleaning-task">
                      <div className="task-checkbox">
                        <input 
                          type="checkbox" 
                          checked={task.completed}
                          onChange={() => handleCleaningToggle(task.id)}
                        />
                      </div>
                      <div className="task-info">
                        <span className={`task-name ${task.completed ? 'completed' : ''}`}>
                          {task.task}
                        </span>
                        <span className="task-frequency">{task.frequency}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="add-cleaning">
                  <input
                    type="text"
                    value={newCleaningTask}
                    onChange={(e) => setNewCleaningTask(e.target.value)}
                    placeholder="Add cleaning task..."
                    className="cleaning-input"
                    onKeyPress={(e) => e.key === 'Enter' && handleCreateCleaningTool(e)}
                  />
                  <button onClick={handleCreateCleaningTool} className="add-btn">+</button>
                </div>
              </div>
            </div>
            
            {/* Meal Prep List Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaUtensils className="tool-icon" style={{ color: '#FF9800' }} />
                <h3>Meal Prep List</h3>
              </div>
              
              <div className="meal-plan">
                <div className="plan-header">
                  <h4>Weekly Meal Plan</h4>
                </div>
                
                <div className="meal-days">
                  {mealPlan.map((day, index) => (
                    <div key={index} className="meal-day">
                      <div className="day-header">{day.day}</div>
                      <div className="day-meals">
                        <div className="meal-time">
                          <span className="meal-label">Breakfast:</span>
                          <span className="meal-item">{day.breakfast}</span>
                        </div>
                        <div className="meal-time">
                          <span className="meal-label">Lunch:</span>
                          <span className="meal-item">{day.lunch}</span>
                        </div>
                        <div className="meal-time">
                          <span className="meal-label">Dinner:</span>
                          <span className="meal-item">{day.dinner}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="add-meal-form">
                  <input
                    type="text"
                    placeholder="Day"
                    value={newMealDay.day}
                    onChange={(e) => setNewMealDay({...newMealDay, day: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="Breakfast"
                    value={newMealDay.breakfast}
                    onChange={(e) => setNewMealDay({...newMealDay, breakfast: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="Lunch"
                    value={newMealDay.lunch}
                    onChange={(e) => setNewMealDay({...newMealDay, lunch: e.target.value})}
                  />
                  <input
                    type="text"
                    placeholder="Dinner"
                    value={newMealDay.dinner}
                    onChange={(e) => setNewMealDay({...newMealDay, dinner: e.target.value})}
                  />
                  <button onClick={handleCreateMealTool} className="add-meal-btn">
                    Add Day
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* AI Assistant */}
        <div className="ai-assistant home-ai">
          <h2>🏡 Home AI Assistant</h2>
          <p>"Need recipe ideas, cleaning hacks, or home organization tips? I'm your virtual home helper ready to assist!"</p>
          <div className="ai-quick-questions">
            <button className="ai-quick-btn">Quick dinner recipes</button>
            <button className="ai-quick-btn">Cleaning shortcuts</button>
            <button className="ai-quick-btn">Home organization</button>
          </div>
          <div className="ai-chat-input">
            <input type="text" placeholder="Ask your home assistant..." />
            <button className="ai-send-btn">Ask</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;