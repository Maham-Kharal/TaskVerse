import React, { useState, useEffect } from 'react';
import './PageStyles.css';
import { FaBook, FaClipboardCheck, FaCalendarAlt, FaGraduationCap, FaClock, FaChartBar, FaPlus, FaCheck, FaTrash, FaEdit } from 'react-icons/fa';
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
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [studyPlan, setStudyPlan] = useState({
    subjects: [
      { name: 'Math', hours: 2, completed: false },
      { name: 'Physics', hours: 2, completed: false },
      { name: 'Chemistry', hours: 1.5, completed: false },
      { name: 'History', hours: 1.5, completed: false }
    ],
    dailyHours: 7,
    weeklyGoal: 'Complete all pending assignments and review notes'
  });
  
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
  const [newSubject, setNewSubject] = useState('');

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      setLoading(true);
      
      const tasksResponse = await getTasksByCategory('student');
      const tasks = tasksResponse.data;
      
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
        completed: task.completed || false,
        priority: task.priority || 'medium'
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
      
      const toolsResponse = await getToolsByPage('student');
      const studyPlanTool = toolsResponse.data.find(tool => tool.toolType === 'studyPlanner');
      
      if (studyPlanTool && studyPlanTool.data) {
        setStudyPlan({
          subjects: studyPlanTool.data.subjects || [
            { name: 'Math', hours: 2, completed: false },
            { name: 'Physics', hours: 2, completed: false },
            { name: 'Chemistry', hours: 1.5, completed: false },
            { name: 'History', hours: 1.5, completed: false }
          ],
          dailyHours: studyPlanTool.data.dailyHours || 7,
          weeklyGoal: studyPlanTool.data.weeklyGoal || 'Complete all pending assignments and review notes'
        });
      }
      
    } catch (error) {
      console.error('Error fetching student data:', error);
    } finally {
      setLoading(false);
    }
  };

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
      
      const newTask = response.data;
      setAssignments(prev => [...prev, {
        id: newTask._id,
        subject: newTask.toolData?.subject || 'General',
        title: newTask.title,
        dueDate: newTask.dueDate ? new Date(newTask.dueDate).toISOString().split('T')[0] : '',
        completed: newTask.completed || false,
        priority: 'medium'
      }]);
      
      setNewAssignment({ title: '', subject: '', dueDate: '' });
      
    } catch (error) {
      console.error('Error adding assignment:', error);
    }
  };

  const toggleAssignmentCompletion = async (id) => {
    try {
      const assignment = assignments.find(a => a.id === id);
      if (!assignment) return;
      
      await updateTask(id, { completed: !assignment.completed });
      
      setAssignments(prev => prev.map(a => 
        a.id === id ? { ...a, completed: !a.completed } : a
      ));
    } catch (error) {
      console.error('Error updating assignment:', error);
    }
  };

  const deleteAssignment = async (id) => {
    try {
      await deleteTask(id);
      setAssignments(prev => prev.filter(a => a.id !== id));
    } catch (error) {
      console.error('Error deleting assignment:', error);
    }
  };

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
      
      const examDate = newTask.dueDate ? new Date(newTask.dueDate) : new Date();
      const today = new Date();
      const daysLeft = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
      
      setExams(prev => [...prev, {
        id: newTask._id,
        subject: newTask.title.replace(' Exam', ''),
        date: newTask.dueDate ? new Date(newTask.dueDate).toISOString().split('T')[0] : '',
        daysLeft: daysLeft > 0 ? daysLeft : 0
      }]);
      
      setNewExam({ subject: '', date: '' });
      
    } catch (error) {
      console.error('Error adding exam:', error);
    }
  };

  const updateStudyPlan = async () => {
    try {
      const toolsResponse = await getToolsByPage('student');
      let studyPlanTool = toolsResponse.data.find(tool => tool.toolType === 'studyPlanner');
      
      if (studyPlanTool) {
        await updateTool(studyPlanTool._id, {
          title: 'Study Planner',
          description: 'Daily study schedule',
          data: studyPlan
        });
      } else {
        await createTool({
          pageType: 'student',
          toolType: 'studyPlanner',
          title: 'Study Planner',
          description: 'Daily study schedule',
          data: studyPlan
        });
      }
      
      alert('Study plan updated successfully!');
    } catch (error) {
      console.error('Error saving study plan:', error);
    }
  };

  const toggleSubjectCompletion = (index) => {
    const updatedSubjects = [...studyPlan.subjects];
    updatedSubjects[index].completed = !updatedSubjects[index].completed;
    setStudyPlan(prev => ({ ...prev, subjects: updatedSubjects }));
  };

  const addNewSubject = () => {
    if (newSubject.trim() && studyPlan.subjects.length < 6) {
      setStudyPlan(prev => ({
        ...prev,
        subjects: [...prev.subjects, { name: newSubject, hours: 1, completed: false }]
      }));
      setNewSubject('');
    }
  };

  const removeSubject = (index) => {
    const updatedSubjects = studyPlan.subjects.filter((_, i) => i !== index);
    setStudyPlan(prev => ({ ...prev, subjects: updatedSubjects }));
  };

  const calculateStats = () => {
    const totalAssignments = assignments.length;
    const completedAssignments = assignments.filter(a => a.completed).length;
    const pendingAssignments = totalAssignments - completedAssignments;
    const progressPercentage = totalAssignments > 0 
      ? Math.round((completedAssignments / totalAssignments) * 100) 
      : 0;
    
    const totalExams = exams.length;
    const completedSubjects = studyPlan.subjects.filter(s => s.completed).length;
    const studyProgress = studyPlan.subjects.length > 0 
      ? Math.round((completedSubjects / studyPlan.subjects.length) * 100) 
      : 0;
    
    return {
      totalAssignments,
      completedAssignments,
      pendingAssignments,
      progressPercentage,
      totalExams,
      studyProgress,
      completedSubjects,
      totalSubjects: studyPlan.subjects.length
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
        <h1>🎓 Student Dashboard</h1>
        <p className="page-description">
          Your academic command center! Track assignments, plan study sessions, and conquer exams with smart tools.
        </p>

        {/* Stats Overview */}
        <div className="student-stats">
          <div className="student-stat" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div className="stat-icon">
              <FaBook />
            </div>
            <div className="stat-info">
              <h3>Assignments</h3>
              <p className="stat-number">{stats.totalAssignments}</p>
              <p className="stat-detail">
                {stats.pendingAssignments} pending • {stats.progressPercentage}% done
              </p>
            </div>
          </div>

          <div className="student-stat" style={{ background: 'linear-gradient(135deg, #4ECDC4 0%, #44A08D 100%)' }}>
            <div className="stat-icon">
              <FaGraduationCap />
            </div>
            <div className="stat-info">
              <h3>Exams</h3>
              <p className="stat-number">{stats.totalExams}</p>
              <p className="stat-detail">Upcoming exams</p>
            </div>
          </div>

          <div className="student-stat" style={{ background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)' }}>
            <div className="stat-icon">
              <FaClock />
            </div>
            <div className="stat-info">
              <h3>Study Hours</h3>
              <p className="stat-number">{studyPlan.dailyHours}h</p>
              <p className="stat-detail">Daily goal • {stats.studyProgress}% progress</p>
            </div>
          </div>

          <div className="student-stat" style={{ background: 'linear-gradient(135deg, #FFD166 0%, #FFB347 100%)' }}>
            <div className="stat-icon">
              <FaChartBar />
            </div>
            <div className="stat-info">
              <h3>Study Progress</h3>
              <p className="stat-number">{stats.studyProgress}%</p>
              <p className="stat-detail">{stats.completedSubjects}/{stats.totalSubjects} subjects</p>
            </div>
          </div>
        </div>

        {/* Tools Section */}
        <div className="tools-section">
          <h2>📚 Study Tools</h2>
          <div className="tools-grid">
            {/* Study Planner */}
            <div className="tool-card study-planner-card">
              <div className="tool-header">
                <FaBook className="tool-icon" />
                <h3>Study Planner</h3>
              </div>
              <p className="tool-description">Daily study schedule and progress tracker</p>
              
              <div className="study-plan-display">
                <div className="plan-header">
                  <h4>Today's Study Plan</h4>
                  <span className="total-hours">{studyPlan.dailyHours} total hours</span>
                </div>
                
                <div className="study-subjects-grid">
                  {studyPlan.subjects.map((subject, index) => (
                    <div 
                      key={index} 
                      className={`study-subject-item ${subject.completed ? 'completed' : ''}`}
                    >
                      <div className="subject-info">
                        <span className="subject-name">{subject.name}</span>
                        <span className="subject-hours">{subject.hours}h</span>
                      </div>
                      <div className="subject-controls">
                        <button 
                          className={`complete-btn ${subject.completed ? 'completed' : ''}`}
                          onClick={() => toggleSubjectCompletion(index)}
                        >
                          {subject.completed ? <FaCheck /> : 'Mark Done'}
                        </button>
                        <button 
                          className="remove-btn"
                          onClick={() => removeSubject(index)}
                          title="Remove subject"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="add-subject-section">
                  <input
                    type="text"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    placeholder="Add new subject..."
                    className="subject-input"
                  />
                  <button 
                    className="add-subject-btn"
                    onClick={addNewSubject}
                    disabled={studyPlan.subjects.length >= 6}
                  >
                    <FaPlus /> Add
                  </button>
                </div>
                
                <div className="weekly-goal-section">
                  <h5>Weekly Goal</h5>
                  <div className="goal-input-container">
                    <input
                      type="text"
                      value={studyPlan.weeklyGoal}
                      onChange={(e) => setStudyPlan({...studyPlan, weeklyGoal: e.target.value})}
                      className="goal-input"
                      placeholder="Set your weekly goal..."
                    />
                    <button 
                      className="save-goal-btn"
                      onClick={updateStudyPlan}
                    >
                      <FaEdit /> Update Goal
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Assignment Checklist */}
            <div className="tool-card assignments-card">
              <div className="tool-header">
                <FaClipboardCheck className="tool-icon" />
                <h3>Assignment Checklist</h3>
              </div>
              <p className="tool-description">Track and manage all your assignments</p>
              
              <div className="assignment-input-section">
                <div className="input-row">
                  <input
                    type="text"
                    placeholder="Assignment title..."
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                    className="assignment-input"
                  />
                  <input
                    type="text"
                    placeholder="Subject"
                    value={newAssignment.subject}
                    onChange={(e) => setNewAssignment({...newAssignment, subject: e.target.value})}
                    className="subject-input-small"
                  />
                </div>
                <div className="input-row">
                  <input
                    type="date"
                    value={newAssignment.dueDate}
                    onChange={(e) => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                    className="date-input"
                  />
                  <button 
                    className="add-assignment-btn"
                    onClick={handleAddAssignment}
                    disabled={!newAssignment.title.trim()}
                  >
                    <FaPlus /> Add Assignment
                  </button>
                </div>
              </div>
              
              <div className="assignments-list-container">
                <div className="list-header">
                  <span className="assignments-count">{assignments.length} assignments</span>
                  <span className="completed-count">{stats.completedAssignments} completed</span>
                </div>
                
                <div className="assignments-list">
                  {assignments.length === 0 ? (
                    <div className="empty-state">
                      <FaClipboardCheck className="empty-icon" />
                      <p>No assignments yet. Add your first assignment!</p>
                    </div>
                  ) : (
                    assignments.map((assignment) => (
                      <div key={assignment.id} className={`assignment-item ${assignment.completed ? 'completed' : ''}`}>
                        <div className="assignment-main">
                          <div className="assignment-checkbox">
                            <input 
                              type="checkbox" 
                              checked={assignment.completed}
                              onChange={() => toggleAssignmentCompletion(assignment.id)}
                              id={`assignment-${assignment.id}`}
                            />
                            <label htmlFor={`assignment-${assignment.id}`}></label>
                          </div>
                          <div className="assignment-details">
                            <div className="assignment-title-row">
                              <span className={`assignment-title ${assignment.completed ? 'completed' : ''}`}>
                                {assignment.title}
                              </span>
                              <span className="assignment-subject">{assignment.subject}</span>
                            </div>
                            <div className="assignment-due">
                              <span className="due-label">Due:</span>
                              <span className="due-date">{assignment.dueDate || 'No deadline'}</span>
                            </div>
                          </div>
                        </div>
                        <button 
                          className="delete-assignment-btn"
                          onClick={() => deleteAssignment(assignment.id)}
                          title="Delete assignment"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
            
            {/* Exam Countdown */}
            <div className="tool-card exams-card">
              <div className="tool-header">
                <FaCalendarAlt className="tool-icon" />
                <h3>Exam Countdown</h3>
              </div>
              <p className="tool-description">Track upcoming exams and deadlines</p>
              
              <div className="exam-input-section">
                <div className="input-row">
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
                </div>
                <button 
                  className="add-exam-btn"
                  onClick={handleAddExam}
                  disabled={!newExam.subject.trim()}
                >
                  <FaPlus /> Add Exam
                </button>
              </div>
              
              <div className="exams-list-container">
                <div className="list-header">
                  <span className="exams-count">{exams.length} upcoming exams</span>
                </div>
                
                <div className="exams-list">
                  {exams.length === 0 ? (
                    <div className="empty-state">
                      <FaCalendarAlt className="empty-icon" />
                      <p>No exams scheduled. Add your first exam!</p>
                    </div>
                  ) : (
                    exams.map((exam) => (
                      <div key={exam.id} className="exam-item">
                        <div className="exam-info">
                          <div className="exam-subject">{exam.subject}</div>
                          <div className="exam-date-row">
                            <span className="date-label">Date:</span>
                            <span className="exam-date">{exam.date}</span>
                          </div>
                        </div>
                        <div className="exam-countdown">
                          <div className="countdown-number">{exam.daysLeft}</div>
                          <div className="countdown-label">days left</div>
                        </div>
                        <button className="exam-study-btn">
                          <FaBook /> Study Plan
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentPage;