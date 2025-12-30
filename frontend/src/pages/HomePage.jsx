import React, { useState, useEffect, useCallback } from 'react';
import './PageStyles.css';
import { FaShoppingCart, FaBroom, FaUtensils, FaHome, FaPlus, FaTrash } from 'react-icons/fa';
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Move loadTasks and loadTools outside the useEffect and memoize them
  const loadTasks = useCallback(async () => {
    try {
      const response = await getTasksByCategory('home');
      setTasks(response.data || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      setTasks([]);
    }
  }, []);

  const loadTools = useCallback(async () => {
    try {
      const response = await getToolsByPage('home');
      setTools(response.data || []);
    } catch (error) {
      console.error('Error loading tools:', error);
      setTools([]);
    }
  }, []);

  // Memoize loadHomeData to prevent unnecessary re-renders
  const loadHomeData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([loadTasks(), loadTools()]);
    } catch (error) {
      console.error('Error loading home data:', error);
      setError('Failed to load home data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [loadTasks, loadTools]);

  // Now useEffect can safely include loadHomeData in dependencies
  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    
    try {
      setError(null);
      await createTask(newTask);
      setNewTask({ title: '', description: '', category: 'home', priority: 'medium' });
      await loadTasks();
    } catch (error) {
      console.error('Error creating task:', error);
      setError('Failed to create task. Please try again.');
    }
  };

  const handleCreateGroceryTool = async (e) => {
    e.preventDefault();
    if (!newGroceryItem.trim()) return;
    
    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'groceryList');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          items: [
            ...(existingTool.data?.items || []),
            {
              id: Date.now(),
              item: newGroceryItem,
              category: 'Other',
              quantity: 1,
              purchased: false
            }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'home',
          toolType: 'groceryList',
          title: 'Grocery List',
          description: 'Weekly shopping list',
          data: {
            items: [{
              id: Date.now(),
              item: newGroceryItem,
              category: 'Other',
              quantity: 1,
              purchased: false
            }],
            budget: 100,
            name: 'Weekly Groceries'
          }
        });
      }
      setNewGroceryItem('');
      await loadTools();
    } catch (error) {
      console.error('Error creating grocery tool:', error);
      setError('Failed to add grocery item. Please try again.');
    }
  };

  const handleCreateCleaningTool = async (e) => {
    e.preventDefault();
    if (!newCleaningTask.trim()) return;
    
    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'cleaningChecklist');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          tasks: [
            ...(existingTool.data?.tasks || []),
            {
              id: Date.now(),
              task: newCleaningTask,
              frequency: 'Weekly',
              completed: false
            }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'home',
          toolType: 'cleaningChecklist',
          title: 'Cleaning Schedule',
          description: 'Weekly cleaning tasks',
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
      await loadTools();
    } catch (error) {
      console.error('Error creating cleaning tool:', error);
      setError('Failed to add cleaning task. Please try again.');
    }
  };

  const handleCreateMealTool = async (e) => {
    e.preventDefault();
    if (!newMealDay.day.trim()) return;
    
    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'mealPrepList');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          meals: [
            ...(existingTool.data?.meals || []),
            { ...newMealDay, id: Date.now() }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'home',
          toolType: 'mealPrepList',
          title: 'Meal Planner',
          description: 'Weekly meal preparation',
          data: {
            meals: [{ ...newMealDay, id: Date.now() }],
            prepDay: 'Sunday'
          }
        });
      }
      setNewMealDay({ day: '', breakfast: '', lunch: '', dinner: '' });
      await loadTools();
    } catch (error) {
      console.error('Error creating meal tool:', error);
      setError('Failed to add meal plan. Please try again.');
    }
  };

  const handleTaskToggle = async (taskId, completed) => {
    try {
      setError(null);
      await updateTask(taskId, { completed: !completed });
      await loadTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      setError('Failed to update task. Please try again.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      setError(null);
      await deleteTask(taskId);
      await loadTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      setError('Failed to delete task. Please try again.');
    }
  };

  const handleGroceryToggle = async (itemId) => {
    const groceryTool = tools.find(t => t.toolType === 'groceryList');
    if (!groceryTool) return;
    
    try {
      setError(null);
      const updatedItems = (groceryTool.data?.items || []).map(item =>
        item.id === itemId ? { ...item, purchased: !item.purchased } : item
      );
      await updateTool(groceryTool._id, {
        data: { ...groceryTool.data, items: updatedItems }
      });
      await loadTools();
    } catch (error) {
      console.error('Error updating grocery item:', error);
      setError('Failed to update grocery item. Please try again.');
    }
  };

  const handleCleaningToggle = async (taskId) => {
    const cleaningTool = tools.find(t => t.toolType === 'cleaningChecklist');
    if (!cleaningTool) return;
    
    try {
      setError(null);
      const updatedTasks = (cleaningTool.data?.tasks || []).map(task =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      );
      await updateTool(cleaningTool._id, {
        data: { ...cleaningTool.data, tasks: updatedTasks }
      });
      await loadTools();
    } catch (error) {
      console.error('Error updating cleaning task:', error);
      setError('Failed to update cleaning task. Please try again.');
    }
  };

  const handleDeleteGroceryItem = async (itemId) => {
    const groceryTool = tools.find(t => t.toolType === 'groceryList');
    if (!groceryTool) return;
    
    try {
      setError(null);
      const updatedItems = (groceryTool.data?.items || []).filter(item => item.id !== itemId);
      await updateTool(groceryTool._id, {
        data: { ...groceryTool.data, items: updatedItems }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting grocery item:', error);
      setError('Failed to delete grocery item. Please try again.');
    }
  };

  const handleDeleteCleaningTask = async (taskId) => {
    const cleaningTool = tools.find(t => t.toolType === 'cleaningChecklist');
    if (!cleaningTool) return;
    
    try {
      setError(null);
      const updatedTasks = (cleaningTool.data?.tasks || []).filter(task => task.id !== taskId);
      await updateTool(cleaningTool._id, {
        data: { ...cleaningTool.data, tasks: updatedTasks }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting cleaning task:', error);
      setError('Failed to delete cleaning task. Please try again.');
    }
  };

  const handleDeleteMealDay = async (mealId) => {
    const mealTool = tools.find(t => t.toolType === 'mealPrepList');
    if (!mealTool) return;
    
    try {
      setError(null);
      const updatedMeals = (mealTool.data?.meals || []).filter(meal => meal.id !== mealId);
      await updateTool(mealTool._id, {
        data: { ...mealTool.data, meals: updatedMeals }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting meal day:', error);
      setError('Failed to delete meal day. Please try again.');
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

  const groceryList = getGroceryList();
  const cleaningTasks = getCleaningTasks();
  const mealPlan = getMealPlan();

  const completedTasks = tasks.filter(task => task.completed).length;
  const progressPercentage = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  if (loading) {
    return (
      <div className="page-container home-theme">
        <div className="loading">Loading home data...</div>
      </div>
    );
  }

  return (
    <div className="page-container home-theme">
      <div className="page-content">
        <h1>🏠 Home Management</h1>
        <p className="page-description">
          A calm and organized space for managing household tasks, groceries, cleaning, and meals.
        </p>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError(null)} className="dismiss-error">×</button>
          </div>
        )}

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
              <p className="stat-number">{progressPercentage}%</p>
              <p className="stat-detail">{completedTasks}/{tasks.length} tasks</p>
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="tasks-section">
          <h2>📝 Home Tasks</h2>
          <form onSubmit={handleCreateTask} className="task-form">
            <div className="form-row">
              <input
                type="text"
                placeholder="Add a home task..."
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                className="task-input"
                required
              />
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                className="priority-select"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
            <textarea
              placeholder="Description (optional)"
              value={newTask.description}
              onChange={(e) => setNewTask({...newTask, description: e.target.value})}
              className="task-description"
            />
            <button type="submit" className="add-task-btn">
              <FaPlus /> Add Task
            </button>
          </form>

          <div className="tasks-list">
            {tasks.length === 0 ? (
              <div className="empty-state">
                <p>No tasks yet. Add your first home task!</p>
              </div>
            ) : (
              tasks.map(task => (
                <div key={task._id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  <div className="task-checkbox">
                    <input 
                      type="checkbox" 
                      checked={task.completed}
                      onChange={() => handleTaskToggle(task._id, task.completed)}
                      id={`task-${task._id}`}
                    />
                    <label htmlFor={`task-${task._id}`}></label>
                  </div>
                  <div className="task-content">
                    <h4 className={task.completed ? 'completed' : ''}>{task.title}</h4>
                    {task.description && <p>{task.description}</p>}
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>
                  <button 
                    className="delete-task-btn"
                    onClick={() => handleDeleteTask(task._id)}
                    title="Delete task"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Tools Section */}
        <div className="tools-section">
          <h2>🛠️ Home Tools</h2>
          
          <div className="tools-grid">
            {/* Grocery List Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaShoppingCart className="tool-icon" />
                <h3>Grocery List</h3>
              </div>
              
              <div className="tool-content">
                <div className="grocery-paper">
                  <div className="paper-header">
                    <h4>Shopping List</h4>
                    <span className="paper-date">{new Date().toLocaleDateString()}</span>
                  </div>
                  
                  <div className="grocery-list">
                    {groceryList.length === 0 ? (
                      <div className="empty-state-small">
                        <p>No grocery items yet. Add your first item!</p>
                      </div>
                    ) : (
                      groceryList.map((item) => (
                        <div key={item.id} className="grocery-item">
                          <div className="grocery-checkbox">
                            <input 
                              type="checkbox" 
                              checked={item.purchased}
                              onChange={() => handleGroceryToggle(item.id)}
                              id={`grocery-${item.id}`}
                            />
                            <label htmlFor={`grocery-${item.id}`}></label>
                          </div>
                          <div className="grocery-details">
                            <span className={`grocery-name ${item.purchased ? 'purchased' : ''}`}>
                              {item.item}
                            </span>
                            <span className="grocery-category">{item.category}</span>
                          </div>
                          <div className="grocery-actions">
                            <span className="grocery-quantity">{item.quantity}</span>
                            <button 
                              className="delete-item-btn"
                              onClick={() => handleDeleteGroceryItem(item.id)}
                              title="Delete item"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <form onSubmit={handleCreateGroceryTool} className="add-grocery-form">
                    <input
                      type="text"
                      value={newGroceryItem}
                      onChange={(e) => setNewGroceryItem(e.target.value)}
                      placeholder="Add item..."
                      className="grocery-input"
                    />
                    <button type="submit" className="add-grocery-btn">
                      <FaPlus /> Add
                    </button>
                  </form>
                </div>
              </div>
            </div>
            
            {/* Cleaning Checklist Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaBroom className="tool-icon" />
                <h3>Cleaning Schedule</h3>
              </div>
              
              <div className="tool-content">
                <div className="cleaning-schedule">
                  <div className="frequency-tabs">
                    <button className="frequency-tab active">Weekly</button>
                    <button className="frequency-tab">Monthly</button>
                    <button className="frequency-tab">Seasonal</button>
                  </div>
                  
                  <div className="cleaning-tasks">
                    {cleaningTasks.length === 0 ? (
                      <div className="empty-state-small">
                        <p>No cleaning tasks yet. Add your first task!</p>
                      </div>
                    ) : (
                      cleaningTasks.map((task) => (
                        <div key={task.id} className="cleaning-task">
                          <div className="task-checkbox">
                            <input 
                              type="checkbox" 
                              checked={task.completed}
                              onChange={() => handleCleaningToggle(task.id)}
                              id={`cleaning-${task.id}`}
                            />
                            <label htmlFor={`cleaning-${task.id}`}></label>
                          </div>
                          <div className="task-info">
                            <span className={`task-name ${task.completed ? 'completed' : ''}`}>
                              {task.task}
                            </span>
                            <span className="task-frequency">{task.frequency}</span>
                          </div>
                          <button 
                            className="delete-task-btn"
                            onClick={() => handleDeleteCleaningTask(task.id)}
                            title="Delete task"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <form onSubmit={handleCreateCleaningTool} className="add-cleaning-form">
                    <input
                      type="text"
                      value={newCleaningTask}
                      onChange={(e) => setNewCleaningTask(e.target.value)}
                      placeholder="Add cleaning task..."
                      className="cleaning-input"
                    />
                    <button type="submit" className="add-cleaning-btn">
                      <FaPlus /> Add
                    </button>
                  </form>
                </div>
              </div>
            </div>
            
            {/* Meal Prep List Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaUtensils className="tool-icon" />
                <h3>Meal Planner</h3>
              </div>
              
              <div className="tool-content">
                <div className="meal-plan">
                  <div className="plan-header">
                    <h4>Weekly Meal Plan</h4>
                    <span className="prep-day">Prep: Sunday</span>
                  </div>
                  
                  <div className="meal-days">
                    {mealPlan.length === 0 ? (
                      <div className="empty-state-small">
                        <p>No meal plans yet. Add your first day!</p>
                      </div>
                    ) : (
                      mealPlan.map((day) => (
                        <div key={day.id} className="meal-day">
                          <div className="day-header">
                            <span className="day-name">{day.day}</span>
                            <button 
                              className="delete-meal-btn"
                              onClick={() => handleDeleteMealDay(day.id)}
                              title="Delete day"
                            >
                              <FaTrash />
                            </button>
                          </div>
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
                      ))
                    )}
                  </div>
                  
                  <form onSubmit={handleCreateMealTool} className="add-meal-form">
                    <input
                      type="text"
                      placeholder="Day (e.g., Monday)"
                      value={newMealDay.day}
                      onChange={(e) => setNewMealDay({...newMealDay, day: e.target.value})}
                      className="meal-input"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Breakfast"
                      value={newMealDay.breakfast}
                      onChange={(e) => setNewMealDay({...newMealDay, breakfast: e.target.value})}
                      className="meal-input"
                    />
                    <input
                      type="text"
                      placeholder="Lunch"
                      value={newMealDay.lunch}
                      onChange={(e) => setNewMealDay({...newMealDay, lunch: e.target.value})}
                      className="meal-input"
                    />
                    <input
                      type="text"
                      placeholder="Dinner"
                      value={newMealDay.dinner}
                      onChange={(e) => setNewMealDay({...newMealDay, dinner: e.target.value})}
                      className="meal-input"
                    />
                    <button type="submit" className="add-meal-btn">
                      <FaPlus /> Add Day
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;