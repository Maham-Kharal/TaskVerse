import React, { useState, useEffect } from 'react';
import './PageStyles.css';
import { FaBook, FaClipboardCheck, FaCalendarAlt, FaGraduationCap, FaClock, FaChartBar, FaPlus } from 'react-icons/fa';
import { 
  getTasksByCategory, 
  createTask, 
  updateTask, 
  deleteTask,
  getToolsByPage,
  createTool,
  updateTool
} from '../services/api';


const StudentPage = () => {
  // State for tasks and tools
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [studyPlan, setStudyPlan] = useState({
    subjects: ['Math', 'Physics', 'Chemistry', 'History'],
    dailyHours: 4,
    weeklyGoal: 'Complete all pending assignments'
  });
  
  // Form states
  const [newAssignment, setNewAssignment] = useState({
    title: '',
    subject: '',
    dueDate: ''
  });
  
  const [newExam, setNewExam] = useState({
    subject: '',
    date: ''
  });
  
  const [loading, setLoading] = useState(false);

  // Fetch student data on component mount
  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      
      // Fetch tasks with category 'student'
      const tasksResponse = await getTasksByCategory('student');
      const tasks = tasksResponse.data;
      
      // Separate assignments and exams
      const assignmentTasks = tasks.filter(task => 
        task.toolType === 'assignmentChecklist' || !task.toolType
      );
      const examTasks = tasks.filter(task => 
        task.toolType === 'examCountdown'
      );
      
      setAssignments(assignmentTasks.map(task => ({
        id: task._id,
        subject: task.toolData?.subject || 'General',
        title: task.title,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        completed: task.completed || false
      })));
      
      setExams(examTasks.map(task => {
        const examDate = task.dueDate ? new Date(task.dueDate) : new Date();
        const today = new Date();
        const daysLeft = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
        
        return {
          id: task._id,
          subject: task.title,
          date: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
          daysLeft: daysLeft > 0 ? daysLeft : 0
        };
      }));
      
      // Fetch study plan tool if exists
      const toolsResponse = await getToolsByPage('student');
      const studyPlanTool = toolsResponse.data.find(tool => tool.toolType === 'studyPlanner');
      
      if (studyPlanTool && studyPlanTool.data) {
        setStudyPlan({
          subjects: studyPlanTool.data.subjects || ['Math', 'Physics', 'Chemistry', 'History'],
          dailyHours: studyPlanTool.data.dailyHours || 4,
          weeklyGoal: studyPlanTool.data.weeklyGoal || 'Complete all pending assignments'
        });
      }
      
    } catch (error) {
      console.error('Error fetching student data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Add new assignment
  const handleAddAssignment = async () => {
    if (!newAssignment.title.trim()) return;
    
    try {
      const taskData = {
        title: newAssignment.title,
        description: `Assignment for ${newAssignment.subject}`,
        category: 'student',
        toolType: 'assignmentChecklist',
        dueDate: newAssignment.dueDate || null,
        toolData: {
          subject: newAssignment.subject || 'General'
        }
      };
      
      const response = await createTask(taskData);
      
      // Update local state
      const newTask = response.data;
      setAssignments(prev => [...prev, {
        id: newTask._id,
        subject: newTask.toolData?.subject || 'General',
        title: newTask.title,
        dueDate: newTask.dueDate ? new Date(newTask.dueDate).toISOString().split('T')[0] : '',
        completed: newTask.completed || false
      }]);
      
      // Reset form
      setNewAssignment({ title: '', subject: '', dueDate: '' });
      
    } catch (error) {
      console.error('Error adding assignment:', error);
    }
  };

  // Toggle assignment completion
  const toggleAssignmentCompletion = async (id) => {
    try {
      const assignment = assignments.find(a => a.id === id);
      if (!assignment) return;
      
      // Update in backend
      await updateTask(id, { completed: !assignment.completed });
      
      // Update local state
      setAssignments(prev => prev.map(a => 
        a.id === id ? { ...a, completed: !a.completed } : a
      ));
    } catch (error) {
      console.error('Error updating assignment:', error);
    }
  };

  // Delete assignment
  const deleteAssignment = async (id) => {
    try {
      await deleteTask(id);
      setAssignments(prev => prev.filter(a => a.id !== id));
    } catch (error) {
      console.error('Error deleting assignment:', error);
    }
  };

  // Add new exam
  const handleAddExam = async () => {
    if (!newExam.subject.trim()) return;
    
    try {
      const taskData = {
        title: `${newExam.subject} Exam`,
        description: `Upcoming exam for ${newExam.subject}`,
        category: 'student',
        toolType: 'examCountdown',
        dueDate: newExam.date || null
      };
      
      const response = await createTask(taskData);
      const newTask = response.data;
      
      // Calculate days left
      const examDate = newTask.dueDate ? new Date(newTask.dueDate) : new Date();
      const today = new Date();
      const daysLeft = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
      
      // Update local state
      setExams(prev => [...prev, {
        id: newTask._id,
        subject: newTask.title.replace(' Exam', ''),
        date: newTask.dueDate ? new Date(newTask.dueDate).toISOString().split('T')[0] : '',
        daysLeft: daysLeft > 0 ? daysLeft : 0
      }]);
      
      // Reset form
      setNewExam({ subject: '', date: '' });
      
    } catch (error) {
      console.error('Error adding exam:', error);
    }
  };

  // Update study plan
  const updateStudyPlan = async () => {
    try {
      // First check if study plan tool exists
      const toolsResponse = await getToolsByPage('student');
      let studyPlanTool = toolsResponse.data.find(tool => tool.toolType === 'studyPlanner');
      
      if (studyPlanTool) {
        // Update existing tool
        await updateTool(studyPlanTool._id, {
          title: 'Study Planner',
          description: 'Daily study schedule',
          data: studyPlan
        });
      } else {
        // Create new tool
        await createTool({
          pageType: 'student',
          toolType: 'studyPlanner',
          title: 'Study Planner',
          description: 'Daily study schedule',
          data: studyPlan
        });
      }
      
      alert('Study plan saved successfully!');
    } catch (error) {
      console.error('Error saving study plan:', error);
    }
  };

  // Calculate statistics
  const calculateStats = () => {
    const totalAssignments = assignments.length;
    const completedAssignments = assignments.filter(a => a.completed).length;
    const pendingAssignments = totalAssignments - completedAssignments;
    const progressPercentage = totalAssignments > 0 
      ? Math.round((completedAssignments / totalAssignments) * 100) 
      : 0;
    
    const totalExams = exams.length;
    
    return {
      totalAssignments,
      completedAssignments,
      pendingAssignments,
      progressPercentage,
      totalExams
    };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="page-container student-theme">
        <div className="loading">Loading student data...</div>
      </div>
    );
  }

  return (
    <div className="page-container student-theme">
      <div className="page-content">
        <h1>📚 Student Tasks</h1>
        <p className="page-description">
          Colorful and motivating environment for academic success! Track assignments, plan study sessions, and prepare for exams.
        </p>

        {/* Stats Overview */}
        <div className="student-stats">
          <div className="student-stat">
            <div className="stat-icon">
              <FaBook />
            </div>
            <div className="stat-info">
              <h3>Assignments</h3>
              <p className="stat-number">{stats.totalAssignments}</p>
              <p className="stat-detail">
                {stats.pendingAssignments} pending
              </p>
            </div>
          </div>

          <div className="student-stat">
            <div className="stat-icon">
              <FaGraduationCap />
            </div>
            <div className="stat-info">
              <h3>Exams</h3>
              <p className="stat-number">{stats.totalExams}</p>
              <p className="stat-detail">Upcoming</p>
            </div>
          </div>

          <div className="student-stat">
            <div className="stat-icon">
              <FaClock />
            </div>
            <div className="stat-info">
              <h3>Study Hours</h3>
              <p className="stat-number">{studyPlan.dailyHours}h/day</p>
              <p className="stat-detail">Daily goal</p>
            </div>
          </div>

          <div className="student-stat">
            <div className="stat-icon">
              <FaChartBar />
            </div>
            <div className="stat-info">
              <h3>Progress</h3>
              <p className="stat-number">
                {stats.progressPercentage}%
              </p>
              <p className="stat-detail">Completion rate</p>
            </div>
          </div>
        </div>

        {/* Tools Section */}
        <div className="tools-section">
          <h2>🎓 Study Tools</h2>
          <div className="tools-grid">
            {/* Study Planner */}
            <div className="tool-card">
              <FaBook className="tool-icon" style={{ color: '#FF6B6B' }} />
              <h3>Study Planner</h3>
              <p>Schedule your study sessions effectively</p>
              
              <div className="study-plan-display">
                <h4>Current Plan:</h4>
                <ul className="study-subjects">
                  {studyPlan.subjects.map((subject, index) => (
                    <li key={index} className="study-subject">
                      <span className="subject-name">{subject}</span>
                      <span className="study-time">2 hours</span>
                    </li>
                  ))}
                </ul>
                
                <div className="study-controls">
                  <div className="hours-control">
                    <label>Daily Study Hours:</label>
                    <input 
                      type="number" 
                      min="1" 
                      max="12"
                      value={studyPlan.dailyHours}
                      onChange={(e) => setStudyPlan({...studyPlan, dailyHours: parseInt(e.target.value) || 4})}
                      className="hours-input"
                    />
                  </div>
                  
                  <div className="goal-control">
                    <label>Weekly Goal:</label>
                    <input 
                      type="text"
                      value={studyPlan.weeklyGoal}
                      onChange={(e) => setStudyPlan({...studyPlan, weeklyGoal: e.target.value})}
                      className="goal-input"
                      placeholder="Your weekly goal..."
                    />
                  </div>
                </div>
              </div>
              
              <button 
                className="tool-button" 
                style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)' }}
                onClick={updateStudyPlan}
              >
                <FaBook /> Save Plan
              </button>
            </div>
            
            {/* Assignment Checklist */}
            <div className="tool-card">
              <FaClipboardCheck className="tool-icon" style={{ color: '#4ECDC4' }} />
              <h3>Assignment Checklist</h3>
              <p>Track assignments and deadlines</p>
              
              <div className="assignment-input-section">
                <input
                  type="text"
                  placeholder="Assignment title..."
                  value={newAssignment.title}
                  onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                  className="assignment-input"
                />
                <input
                  type="text"
                  placeholder="Subject (e.g., Math)"
                  value={newAssignment.subject}
                  onChange={(e) => setNewAssignment({...newAssignment, subject: e.target.value})}
                  className="assignment-subject-input"
                />
                <input
                  type="date"
                  value={newAssignment.dueDate}
                  onChange={(e) => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                  className="assignment-date-input"
                />
                <button 
                  className="add-assignment-btn"
                  onClick={handleAddAssignment}
                >
                  <FaPlus /> Add
                </button>
              </div>
              
              <div className="assignments-list">
                {assignments.map((assignment) => (
                  <div key={assignment.id} className="assignment-item">
                    <div className="assignment-checkbox">
                      <input 
                        type="checkbox" 
                        checked={assignment.completed}
                        onChange={() => toggleAssignmentCompletion(assignment.id)}
                      />
                    </div>
                    <div className="assignment-info">
                      <span className={`assignment-title ${assignment.completed ? 'completed' : ''}`}>
                        {assignment.title}
                      </span>
                      <span className="assignment-subject">{assignment.subject}</span>
                    </div>
                    <div className="assignment-due">
                      Due: {assignment.dueDate}
                    </div>
                    <button 
                      className="delete-assignment-btn"
                      onClick={() => deleteAssignment(assignment.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Exam Countdown */}
            <div className="tool-card">
              <FaCalendarAlt className="tool-icon" style={{ color: '#45B7D1' }} />
              <h3>Exam Countdown</h3>
              <p>Countdown to your important exams</p>
              
              <div className="exam-input-section">
                <input
                  type="text"
                  placeholder="Exam subject..."
                  value={newExam.subject}
                  onChange={(e) => setNewExam({...newExam, subject: e.target.value})}
                  className="exam-input"
                />
                <input
                  type="date"
                  value={newExam.date}
                  onChange={(e) => setNewExam({...newExam, date: e.target.value})}
                  className="exam-date-input"
                />
                <button 
                  className="add-exam-btn"
                  onClick={handleAddExam}
                >
                  <FaPlus /> Add Exam
                </button>
              </div>
              
              <div className="exams-list">
                {exams.map((exam) => (
                  <div key={exam.id} className="exam-item">
                    <div className="exam-subject">{exam.subject}</div>
                    <div className="exam-date">{exam.date}</div>
                    <div className="exam-countdown">
                      <span className="countdown-number">{exam.daysLeft}</span>
                      <span className="countdown-label">days left</span>
                    </div>
                    <button className="exam-study-btn">Study Plan</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* AI Assistant */}
        <div className="ai-assistant" style={{ background: 'linear-gradient(135deg, #FF9A9E 0%, #FAD0C4 100%)' }}>
          <h2>🧠 Student AI Assistant</h2>
          <p>"Struggling with a difficult concept? Need study tips or help planning your revision schedule? I'm here to help you ace your exams!"</p>
          <div className="ai-quick-questions">
            <button className="ai-quick-btn">Explain calculus concepts</button>
            <button className="ai-quick-btn">Create study schedule</button>
            <button className="ai-quick-btn">Exam preparation tips</button>
          </div>
          <button className="ai-button" style={{ background: '#FF6B6B' }}>
            Ask Student AI
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentPage;