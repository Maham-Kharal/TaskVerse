import React, { useState, useEffect } from 'react';
import './PageStyles.css';
import {
  FaBriefcase,
  FaPlus,
  FaChartLine,
  FaMoneyBillWave,
  FaClipboardList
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

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    category: 'business',
    priority: 'medium'
  });

  const [newMeeting, setNewMeeting] = useState({
    topic: '',
    date: '',
    attendees: '',
    notes: ''
  });

  const [newProject, setNewProject] = useState({
    projectName: '',
    deadline: '',
    progress: 0
  });

  const [newExpense, setNewExpense] = useState({
    category: '',
    amount: '',
    date: '',
    description: ''
  });

  useEffect(() => {
    loadTasks();
    loadTools();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadTasks = async () => {
    try {
      const res = await getTasksByCategory('business');
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadTools = async () => {
    try {
      const res = await getToolsByPage('business');
      setTools(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    await createTask(newTask);
    setNewTask({
      title: '',
      description: '',
      category: 'business',
      priority: 'medium'
    });
    loadTasks();
  };

  const handleTaskToggle = async (id, completed) => {
    await updateTask(id, { completed: !completed });
    loadTasks();
  };

  // eslint-disable-next-line no-unused-vars
const handleCreateMeetingTool = async (e) => {
    if (!newMeeting.topic.trim()) return;

    const tool = tools.find(t => t.toolType === 'meetingNotes');

    const updatedMeetings = tool
      ? [...(tool.data.meetings || []), { ...newMeeting, id: Date.now() }]
      : [{ ...newMeeting, id: Date.now() }];

    if (tool) {
      await updateTool(tool._id, { data: { meetings: updatedMeetings } });
    } else {
      await createTool({
        pageType: 'business',
        toolType: 'meetingNotes',
        data: { meetings: updatedMeetings }
      });
    }

    setNewMeeting({ topic: '', date: '', attendees: '', notes: '' });
    loadTools();
  };

  // eslint-disable-next-line no-unused-vars
const handleCreateProjectTool = async (e) => {

    if (!newProject.projectName.trim()) return;

    const tool = tools.find(t => t.toolType === 'projectToDo');

    const updatedProjects = tool
      ? [...(tool.data.projects || []), { ...newProject, id: Date.now() }]
      : [{ ...newProject, id: Date.now() }];

    if (tool) {
      await updateTool(tool._id, { data: { projects: updatedProjects } });
    } else {
      await createTool({
        pageType: 'business',
        toolType: 'projectToDo',
        data: { projects: updatedProjects }
      });
    }

    setNewProject({ projectName: '', deadline: '', progress: 0 });
    loadTools();
  };

  // eslint-disable-next-line no-unused-vars
const handleCreateExpenseTool = async (e) => {

    if (!newExpense.category.trim()) return;

    const tool = tools.find(t => t.toolType === 'expenseList');

    const updatedExpenses = tool
      ? [...(tool.data.expenses || []), { ...newExpense, id: Date.now() }]
      : [{ ...newExpense, id: Date.now() }];

    if (tool) {
      await updateTool(tool._id, { data: { expenses: updatedExpenses } });
    } else {
      await createTool({
        pageType: 'business',
        toolType: 'expenseList',
        data: { expenses: updatedExpenses }
      });
    }

    setNewExpense({ category: '', amount: '', date: '', description: '' });
    loadTools();
  };

  const meetings = tools.find(t => t.toolType === 'meetingNotes')?.data?.meetings || [];
  const projects = tools.find(t => t.toolType === 'projectToDo')?.data?.projects || [];
  const expenses = tools.find(t => t.toolType === 'expenseList')?.data?.expenses || [];

  const totalExpenses = expenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0
  );

  const completedProjects = projects.filter(p => Number(p.progress) === 100).length;

  return (
    <div className="page-container business-theme">
      <div className="page-content">
        <h1>💼 Business Productivity Hub</h1>

        <div className="home-stats">
          <div className="home-stat">
            <FaBriefcase />
            <h3>Tasks</h3>
            <p>{tasks.length}</p>
          </div>

          <div className="home-stat">
            <FaChartLine />
            <h3>Projects</h3>
            <p>{completedProjects} completed</p>
          </div>

          <div className="home-stat">
            <FaMoneyBillWave />
            <h3>Expenses</h3>
            <p>${totalExpenses.toFixed(2)}</p>
          </div>

          <div className="home-stat">
            <FaClipboardList />
            <h3>Meetings</h3>
            <p>{meetings.length}</p>
          </div>
        </div>

        <form onSubmit={handleCreateTask}>
          <input
            placeholder="New task"
            value={newTask.title}
            onChange={e => setNewTask({ ...newTask, title: e.target.value })}
          />
          <button type="submit">
            <FaPlus /> Add Task
          </button>
        </form>

        {tasks.map(task => (
          <div key={task._id}>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => handleTaskToggle(task._id, task.completed)}
            />
            {task.title}
            <button onClick={() => deleteTask(task._id).then(loadTasks)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BusinessPage;