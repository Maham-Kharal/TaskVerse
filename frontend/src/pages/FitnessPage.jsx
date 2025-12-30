import React, { useState, useEffect, useCallback } from 'react';
import './PageStyles.css';
import { FaTint, FaRunning, FaAppleAlt, FaDumbbell, FaPlus, FaTrash } from 'react-icons/fa';
import {
  getTasksByCategory,
  createTask,
  updateTask,
  deleteTask,
  getToolsByPage,
  createTool,
  updateTool
} from '../services/api';

const FitnessPage = () => {
  const [tasks, setTasks] = useState([]);
  const [tools, setTools] = useState([]);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'fitness',
    priority: 'medium'
  });
  
  const [newWorkout, setNewWorkout] = useState({
    workoutType: '',
    duration: '',
    calories: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [newMeal, setNewMeal] = useState({
    mealType: '',
    calories: '',
    protein: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      const response = await getTasksByCategory('fitness');
      setTasks(response.data || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      setTasks([]);
    }
  }, []);

  const loadTools = useCallback(async () => {
    try {
      const response = await getToolsByPage('fitness');
      setTools(response.data || []);
    } catch (error) {
      console.error('Error loading tools:', error);
      setTools([]);
    }
  }, []);

  const loadFitnessData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([loadTasks(), loadTools()]);
    } catch (error) {
      console.error('Error loading fitness data:', error);
      setError('Failed to load fitness data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [loadTasks, loadTools]);

  useEffect(() => {
    loadFitnessData();
  }, [loadFitnessData]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    
    try {
      setError(null);
      const response = await createTask(newTask);
      setTasks(prev => [...prev, response.data]);
      setNewTask({ title: '', description: '', category: 'fitness', priority: 'medium' });
    } catch (error) {
      console.error('Error creating task:', error);
      setError('Failed to create task. Please try again.');
    }
  };

  const handleWaterIntake = async (amount) => {
    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'waterTracker');
      const currentDate = new Date().toISOString().split('T')[0];
      
      let todayIntake = 0;
      let history = [];
      
      if (existingTool && existingTool.data) {
        // Find today's record
        const todayRecord = existingTool.data.history?.find(h => h.date === currentDate);
        if (todayRecord) {
          todayIntake = todayRecord.amount + amount;
          history = existingTool.data.history.map(h => 
            h.date === currentDate ? { ...h, amount: h.amount + amount } : h
          );
        } else {
          todayIntake = amount;
          history = [...(existingTool.data.history || []), { amount, date: currentDate }];
        }
        
        const updatedData = {
          ...existingTool.data,
          todayIntake,
          goal: existingTool.data.goal || 8,
          history
        };
        
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        todayIntake = amount;
        const newToolData = {
          todayIntake,
          goal: 8,
          history: [{ amount, date: currentDate }]
        };
        
        await createTool({
          pageType: 'fitness',
          toolType: 'waterTracker',
          title: 'Water Tracker',
          description: 'Daily water intake tracker',
          data: newToolData
        });
      }
      
      await loadTools();
    } catch (error) {
      console.error('Error updating water intake:', error);
      setError('Failed to update water intake. Please try again.');
    }
  };

  const handleCreateWorkoutTool = async (e) => {
    e.preventDefault();
    if (!newWorkout.workoutType.trim()) return;
    
    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'workoutRoutines');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          workouts: [
            ...(existingTool.data?.workouts || []),
            { 
              ...newWorkout, 
              id: Date.now(),
              calories: newWorkout.calories || '0'
            }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'fitness',
          toolType: 'workoutRoutines',
          title: 'Workout Routines',
          description: 'Track your workouts and exercises',
          data: {
            workouts: [{ 
              ...newWorkout, 
              id: Date.now(),
              calories: newWorkout.calories || '0'
            }]
          }
        });
      }
      
      setNewWorkout({ 
        workoutType: '', 
        duration: '', 
        calories: '', 
        date: new Date().toISOString().split('T')[0] 
      });
      await loadTools();
    } catch (error) {
      console.error('Error creating workout tool:', error);
      setError('Failed to add workout. Please try again.');
    }
  };

  const handleCreateMealTool = async (e) => {
    e.preventDefault();
    if (!newMeal.mealType.trim()) return;
    
    try {
      setError(null);
      const existingTool = tools.find(t => t.toolType === 'mealCalories');
      
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          meals: [
            ...(existingTool.data?.meals || []),
            { 
              ...newMeal, 
              id: Date.now(),
              calories: newMeal.calories || '0',
              protein: newMeal.protein || '0'
            }
          ]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'fitness',
          toolType: 'mealCalories',
          title: 'Meal Tracker',
          description: 'Track your meals and calories',
          data: {
            meals: [{ 
              ...newMeal, 
              id: Date.now(),
              calories: newMeal.calories || '0',
              protein: newMeal.protein || '0'
            }]
          }
        });
      }
      
      setNewMeal({ 
        mealType: '', 
        calories: '', 
        protein: '', 
        date: new Date().toISOString().split('T')[0] 
      });
      await loadTools();
    } catch (error) {
      console.error('Error creating meal tool:', error);
      setError('Failed to add meal. Please try again.');
    }
  };

  const handleTaskToggle = async (taskId, completed) => {
    try {
      setError(null);
      await updateTask(taskId, { completed: !completed });
      setTasks(prev => prev.map(task => 
        task._id === taskId ? { ...task, completed: !completed } : task
      ));
    } catch (error) {
      console.error('Error updating task:', error);
      setError('Failed to update task. Please try again.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      setError(null);
      await deleteTask(taskId);
      setTasks(prev => prev.filter(task => task._id !== taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
      setError('Failed to delete task. Please try again.');
    }
  };

  const handleDeleteWorkout = async (workoutId) => {
    try {
      setError(null);
      const workoutTool = tools.find(t => t.toolType === 'workoutRoutines');
      if (!workoutTool) return;
      
      const updatedWorkouts = (workoutTool.data?.workouts || []).filter(w => w.id !== workoutId);
      await updateTool(workoutTool._id, {
        data: { ...workoutTool.data, workouts: updatedWorkouts }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting workout:', error);
      setError('Failed to delete workout. Please try again.');
    }
  };

  const handleDeleteMeal = async (mealId) => {
    try {
      setError(null);
      const mealTool = tools.find(t => t.toolType === 'mealCalories');
      if (!mealTool) return;
      
      const updatedMeals = (mealTool.data?.meals || []).filter(m => m.id !== mealId);
      await updateTool(mealTool._id, {
        data: { ...mealTool.data, meals: updatedMeals }
      });
      await loadTools();
    } catch (error) {
      console.error('Error deleting meal:', error);
      setError('Failed to delete meal. Please try again.');
    }
  };

  const getWaterData = () => {
    const waterTool = tools.find(t => t.toolType === 'waterTracker');
    const currentDate = new Date().toISOString().split('T')[0];
    
    if (waterTool && waterTool.data) {
      const todayRecord = waterTool.data.history?.find(h => h.date === currentDate);
      return {
        todayIntake: todayRecord?.amount || 0,
        goal: waterTool.data.goal || 8,
        history: waterTool.data.history || []
      };
    }
    
    return {
      todayIntake: 0,
      goal: 8,
      history: []
    };
  };

  const getWorkouts = () => {
    const workoutTool = tools.find(t => t.toolType === 'workoutRoutines');
    return workoutTool?.data?.workouts || [];
  };

  const getMeals = () => {
    const mealTool = tools.find(t => t.toolType === 'mealCalories');
    return mealTool?.data?.meals || [];
  };

  const waterData = getWaterData();
  const workouts = getWorkouts();
  const meals = getMeals();

  const totalCaloriesBurned = workouts.reduce((sum, workout) => sum + (parseInt(workout.calories) || 0), 0);
  const totalCaloriesConsumed = meals.reduce((sum, meal) => sum + (parseInt(meal.calories) || 0), 0);
  const completedTasks = tasks.filter(task => task.completed).length;
  const progressPercentage = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  if (loading) {
    return (
      <div className="page-container fitness-theme">
        <div className="loading">Loading fitness data...</div>
      </div>
    );
  }

  return (
    <div className="page-container fitness-theme">
      <div className="page-content">
        <h1>🏋️ Fitness & Wellness</h1>
        <p className="page-description">
          Track your fitness journey, workouts, nutrition, and health goals
        </p>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={() => setError(null)} className="dismiss-error">×</button>
          </div>
        )}

        {/* Stats Section */}
        <div className="fitness-stats">
          <div className="fitness-stat">
            <div className="stat-icon">
              <FaTint />
            </div>
            <div className="stat-info">
              <h3>Water Intake</h3>
              <p className="stat-number">{waterData.todayIntake}/{waterData.goal}</p>
              <p className="stat-detail">
                {Math.round((waterData.todayIntake / waterData.goal) * 100)}% of goal
              </p>
            </div>
          </div>

          <div className="fitness-stat">
            <div className="stat-icon">
              <FaRunning />
            </div>
            <div className="stat-info">
              <h3>Workouts</h3>
              <p className="stat-number">{workouts.length}</p>
              <p className="stat-detail">
                {totalCaloriesBurned} cal burned
              </p>
            </div>
          </div>

          <div className="fitness-stat">
            <div className="stat-icon">
              <FaAppleAlt />
            </div>
            <div className="stat-info">
              <h3>Meals Tracked</h3>
              <p className="stat-number">{meals.length}</p>
              <p className="stat-detail">
                {totalCaloriesConsumed} cal consumed
              </p>
            </div>
          </div>

          <div className="fitness-stat">
            <div className="stat-icon">
              <FaDumbbell />
            </div>
            <div className="stat-info">
              <h3>Fitness Progress</h3>
              <p className="stat-number">{progressPercentage}%</p>
              <p className="stat-detail">
                {completedTasks}/{tasks.length} tasks
              </p>
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="tasks-section">
          <h2>📝 Fitness Tasks</h2>
          <form onSubmit={handleCreateTask} className="task-form">
            <div className="form-row">
              <input
                type="text"
                placeholder="Add a fitness task..."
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
                <p>No fitness tasks yet. Add your first task!</p>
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
          <h2>🛠️ Fitness Tools</h2>
          
          <div className="tools-grid">
            {/* Water Tracker Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaTint className="tool-icon" />
                <h3>Water Tracker</h3>
              </div>
              
              <div className="tool-content">
                <div className="water-tracker">
                  <div className="water-progress">
                    <div className="water-glass-container">
                      <div className="water-glass">
                        <div 
                          className="water-fill"
                          style={{ height: `${Math.min(100, (waterData.todayIntake / waterData.goal) * 100)}%` }}
                        ></div>
                      </div>
                      <div className="water-stats">
                        <h4>{waterData.todayIntake} / {waterData.goal} glasses</h4>
                        <p>{Math.round((waterData.todayIntake / waterData.goal) * 100)}% of daily goal</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="water-controls">
                    <p>Add water intake:</p>
                    <div className="water-buttons">
                      {[1, 2, 3].map((amount) => (
                        <button
                          key={amount}
                          className="water-btn"
                          onClick={() => handleWaterIntake(amount)}
                        >
                          {amount} glass{amount !== 1 ? 'es' : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Workout Routines Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaRunning className="tool-icon" />
                <h3>Workout Routines</h3>
              </div>
              
              <div className="tool-content">
                <div className="workout-list">
                  {workouts.length === 0 ? (
                    <div className="empty-state-small">
                      <p>No workouts logged yet. Add your first workout!</p>
                    </div>
                  ) : (
                    workouts.slice(0, 3).map((workout) => (
                      <div key={workout.id} className="workout-item">
                        <div className="workout-header">
                          <h4>{workout.workoutType}</h4>
                          <button 
                            className="delete-workout-btn"
                            onClick={() => handleDeleteWorkout(workout.id)}
                            title="Delete workout"
                          >
                            <FaTrash />
                          </button>
                        </div>
                        <div className="workout-details">
                          <span className="workout-duration">⏱️ {workout.duration} min</span>
                          <span className="workout-calories">🔥 {workout.calories} cal</span>
                        </div>
                        <span className="workout-date">📅 {workout.date}</span>
                      </div>
                    ))
                  )}
                </div>
                
                <form onSubmit={handleCreateWorkoutTool} className="add-fitness-form">
                  <input
                    type="text"
                    placeholder="Workout Type"
                    value={newWorkout.workoutType}
                    onChange={(e) => setNewWorkout({...newWorkout, workoutType: e.target.value})}
                    className="fitness-input"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Duration (min)"
                    value={newWorkout.duration}
                    onChange={(e) => setNewWorkout({...newWorkout, duration: e.target.value})}
                    className="fitness-input"
                  />
                  <input
                    type="number"
                    placeholder="Calories burned"
                    value={newWorkout.calories}
                    onChange={(e) => setNewWorkout({...newWorkout, calories: e.target.value})}
                    className="fitness-input"
                  />
                  <button type="submit" className="add-fitness-btn">
                    <FaPlus /> Log Workout
                  </button>
                </form>
              </div>
            </div>
            
            {/* Meal Calories Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaAppleAlt className="tool-icon" />
                <h3>Meal Tracker</h3>
              </div>
              
              <div className="tool-content">
                <div className="meal-list">
                  {meals.length === 0 ? (
                    <div className="empty-state-small">
                      <p>No meals logged yet. Add your first meal!</p>
                    </div>
                  ) : (
                    meals.slice(0, 3).map((meal) => (
                      <div key={meal.id} className="meal-item">
                        <div className="meal-header">
                          <span className="meal-type">{meal.mealType}</span>
                          <button 
                            className="delete-meal-btn"
                            onClick={() => handleDeleteMeal(meal.id)}
                            title="Delete meal"
                          >
                            <FaTrash />
                          </button>
                        </div>
                        <div className="meal-details">
                          <span className="meal-calories">🔥 {meal.calories} cal</span>
                          <span className="meal-protein">🥚 {meal.protein}g protein</span>
                        </div>
                        <span className="meal-date">📅 {meal.date}</span>
                      </div>
                    ))
                  )}
                </div>
                
                <form onSubmit={handleCreateMealTool} className="add-fitness-form">
                  <input
                    type="text"
                    placeholder="Meal Type"
                    value={newMeal.mealType}
                    onChange={(e) => setNewMeal({...newMeal, mealType: e.target.value})}
                    className="fitness-input"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Calories"
                    value={newMeal.calories}
                    onChange={(e) => setNewMeal({...newMeal, calories: e.target.value})}
                    className="fitness-input"
                  />
                  <input
                    type="number"
                    placeholder="Protein (g)"
                    value={newMeal.protein}
                    onChange={(e) => setNewMeal({...newMeal, protein: e.target.value})}
                    className="fitness-input"
                  />
                  <button type="submit" className="add-fitness-btn">
                    <FaPlus /> Log Meal
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FitnessPage;