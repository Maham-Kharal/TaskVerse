import React, { useState, useEffect } from 'react';
import './PageStyles.css';
import { FaTint, FaRunning, FaAppleAlt, FaDumbbell, FaPlus } from 'react-icons/fa';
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

  useEffect(() => {
    loadTasks();
    loadTools();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await getTasksByCategory('fitness');
      setTasks(response.data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const loadTools = async () => {
    try {
      const response = await getToolsByPage('fitness');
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
      setNewTask({ title: '', description: '', category: 'fitness', priority: 'medium' });
      loadTasks();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleWaterIntake = async (amount) => {
    try {
      const existingTool = tools.find(t => t.toolType === 'waterTracker');
      const newTotal = (existingTool?.data?.todayIntake || 0) + amount;
      
      if (existingTool) {
        await updateTool(existingTool._id, {
          data: { 
            ...existingTool.data,
            todayIntake: newTotal,
            goal: existingTool.data.goal || 8,
            history: [...(existingTool.data.history || []), {
              amount,
              date: new Date().toISOString()
            }]
          }
        });
      } else {
        await createTool({
          pageType: 'fitness',
          toolType: 'waterTracker',
          data: {
            todayIntake: amount,
            goal: 8,
            history: [{
              amount,
              date: new Date().toISOString()
            }]
          }
        });
      }
      loadTools();
    } catch (error) {
      console.error('Error updating water intake:', error);
    }
  };

  const handleCreateWorkoutTool = async (e) => {
    e.preventDefault();
    if (!newWorkout.workoutType.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'workoutRoutines');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          workouts: [...(existingTool.data.workouts || []), { ...newWorkout, id: Date.now() }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'fitness',
          toolType: 'workoutRoutines',
          data: {
            workouts: [{ ...newWorkout, id: Date.now() }]
          }
        });
      }
      setNewWorkout({ workoutType: '', duration: '', calories: '', date: new Date().toISOString().split('T')[0] });
      loadTools();
    } catch (error) {
      console.error('Error creating workout tool:', error);
    }
  };

  const handleCreateMealTool = async (e) => {
    e.preventDefault();
    if (!newMeal.mealType.trim()) return;
    
    try {
      const existingTool = tools.find(t => t.toolType === 'mealCalories');
      if (existingTool) {
        const updatedData = {
          ...existingTool.data,
          meals: [...(existingTool.data.meals || []), { ...newMeal, id: Date.now() }]
        };
        await updateTool(existingTool._id, { data: updatedData });
      } else {
        await createTool({
          pageType: 'fitness',
          toolType: 'mealCalories',
          data: {
            meals: [{ ...newMeal, id: Date.now() }]
          }
        });
      }
      setNewMeal({ mealType: '', calories: '', protein: '', date: new Date().toISOString().split('T')[0] });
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

  const getWaterData = () => {
    const waterTool = tools.find(t => t.toolType === 'waterTracker');
    return {
      todayIntake: waterTool?.data?.todayIntake || 0,
      goal: waterTool?.data?.goal || 8,
      history: waterTool?.data?.history || []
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

  const totalCaloriesBurned = workouts.reduce((sum, workout) => sum + parseFloat(workout.calories || 0), 0);
  const totalCaloriesConsumed = meals.reduce((sum, meal) => sum + parseFloat(meal.calories || 0), 0);

  return (
    <div className="page-container fitness-theme">
      <div className="page-content">
        <h1>🏋️ Fitness & Wellness Hub</h1>
        <p className="page-description">
          Track your fitness journey, workouts, nutrition, and health goals
        </p>

        {/* Stats Section */}
        <div className="home-stats">
          <div className="home-stat">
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

          <div className="home-stat">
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

          <div className="home-stat">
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

          <div className="home-stat">
            <div className="stat-icon">
              <FaDumbbell />
            </div>
            <div className="stat-info">
              <h3>Fitness Progress</h3>
              <p className="stat-number">
                {tasks.length > 0 
                  ? Math.round((tasks.filter(task => task.completed).length / tasks.length) * 100) 
                  : 0}%
              </p>
              <p className="stat-detail">Goals achieved</p>
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="tasks-section">
          <h2>🏋️ Fitness Tasks</h2>
          <form onSubmit={handleCreateTask} className="task-form">
            <input
              type="text"
              placeholder="Add a fitness task..."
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
          <h2>🛠️ Fitness & Wellness Tools</h2>
          
          <div className="tools-grid">
            {/* Water Tracker Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaTint className="tool-icon" style={{ color: '#2196F3' }} />
                <h3>Water Tracker</h3>
              </div>
              
              <div className="fitness-tool-content">
                <div className="water-tracker">
                  <div className="water-progress">
                    <div className="water-glass">
                      <div 
                        className="water-fill"
                        style={{ height: `${(waterData.todayIntake / waterData.goal) * 100}%` }}
                      ></div>
                    </div>
                    <div className="water-stats">
                      <h4>{waterData.todayIntake} / {waterData.goal} glasses</h4>
                      <p>{Math.round((waterData.todayIntake / waterData.goal) * 100)}% of daily goal</p>
                    </div>
                  </div>
                  
                  <div className="water-buttons">
                    <p>Add water:</p>
                    <div className="water-amount-buttons">
                      {[1, 2, 3].map((amount) => (
                        <button
                          key={amount}
                          className="water-amount-btn"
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
                <FaRunning className="tool-icon" style={{ color: '#4CAF50' }} />
                <h3>Workout Routines</h3>
              </div>
              
              <div className="fitness-tool-content">
                <div className="workout-list">
                  {workouts.slice(-3).reverse().map((workout) => (
                    <div key={workout.id} className="workout-item">
                      <h4>{workout.workoutType}</h4>
                      <p className="workout-duration">⏱️ {workout.duration} minutes</p>
                      <p className="workout-calories">🔥 {workout.calories} calories</p>
                      <p className="workout-date">📅 {workout.date}</p>
                    </div>
                  ))}
                </div>
                
                <div className="add-fitness-form">
                  <input
                    type="text"
                    placeholder="Workout Type (e.g., Running)"
                    value={newWorkout.workoutType}
                    onChange={(e) => setNewWorkout({...newWorkout, workoutType: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Duration (minutes)"
                    value={newWorkout.duration}
                    onChange={(e) => setNewWorkout({...newWorkout, duration: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Calories burned"
                    value={newWorkout.calories}
                    onChange={(e) => setNewWorkout({...newWorkout, calories: e.target.value})}
                  />
                  <input
                    type="date"
                    value={newWorkout.date}
                    onChange={(e) => setNewWorkout({...newWorkout, date: e.target.value})}
                  />
                  <button onClick={handleCreateWorkoutTool} className="add-fitness-btn">
                    Log Workout
                  </button>
                </div>
              </div>
            </div>
            
            {/* Meal Calories Tool */}
            <div className="tool-card">
              <div className="tool-header">
                <FaAppleAlt className="tool-icon" style={{ color: '#FF9800' }} />
                <h3>Meal Calories</h3>
              </div>
              
              <div className="fitness-tool-content">
                <div className="meal-list">
                  {meals.slice(-3).reverse().map((meal) => (
                    <div key={meal.id} className="meal-item">
                      <div className="meal-header">
                        <span className="meal-type">{meal.mealType}</span>
                        <span className="meal-calories">{meal.calories} cal</span>
                      </div>
                      <p className="meal-protein">🥚 {meal.protein}g protein</p>
                      <p className="meal-date">📅 {meal.date}</p>
                    </div>
                  ))}
                </div>
                
                <div className="add-fitness-form">
                  <input
                    type="text"
                    placeholder="Meal Type (e.g., Breakfast)"
                    value={newMeal.mealType}
                    onChange={(e) => setNewMeal({...newMeal, mealType: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Calories"
                    value={newMeal.calories}
                    onChange={(e) => setNewMeal({...newMeal, calories: e.target.value})}
                  />
                  <input
                    type="number"
                    placeholder="Protein (grams)"
                    value={newMeal.protein}
                    onChange={(e) => setNewMeal({...newMeal, protein: e.target.value})}
                  />
                  <input
                    type="date"
                    value={newMeal.date}
                    onChange={(e) => setNewMeal({...newMeal, date: e.target.value})}
                  />
                  <button onClick={handleCreateMealTool} className="add-fitness-btn">
                    Log Meal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* AI Assistant */}
        <div className="ai-assistant fitness-ai">
          <h2>🏋️ Fitness AI Assistant</h2>
          <p>"Need workout recommendations, nutrition advice, or recovery techniques? I'm your personal fitness coach!"</p>
          <div className="ai-quick-questions">
            <button className="ai-quick-btn">Workout plans</button>
            <button className="ai-quick-btn">Healthy recipes</button>
            <button className="ai-quick-btn">Recovery tips</button>
          </div>
          <div className="ai-chat-input">
            <input type="text" placeholder="Ask your fitness assistant..." />
            <button className="ai-send-btn">Ask</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FitnessPage;