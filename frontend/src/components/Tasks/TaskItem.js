import React, { useState } from 'react';
import { FaEdit, FaTrash, FaCheck, FaClock, FaFlag } from 'react-icons/fa';

const TaskItem = ({ task, onEdit, onDelete, onUpdate }) => {
  const [expanded, setExpanded] = useState(false);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return '';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <FaCheck className="status-icon completed" />;
      case 'in-progress': return <FaClock className="status-icon in-progress" />;
      default: return <FaClock className="status-icon todo" />;
    }
  };

  const handleStatusChange = (newStatus) => {
    onUpdate({ status: newStatus });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className={`task-item ${task.status}`}>
      <div className="task-header" onClick={() => setExpanded(!expanded)}>
        <div className="task-checkbox">
          <input
            type="checkbox"
            checked={task.status === 'completed'}
            onChange={(e) => handleStatusChange(
              e.target.checked ? 'completed' : 'todo'
            )}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
        
        <div className="task-info">
          <h3 className={`task-title ${task.status === 'completed' ? 'completed' : ''}`}>
            {task.title}
          </h3>
          <div className="task-meta">
            <span className={`priority-badge ${getPriorityColor(task.priority)}`}>
              <FaFlag /> {task.priority}
            </span>
            <span className="status-badge">
              {getStatusIcon(task.status)} {task.status}
            </span>
            {task.dueDate && (
              <span className="due-date">
                Due: {formatDate(task.dueDate)}
              </span>
            )}
          </div>
        </div>
        
        <div className="task-actions" onClick={(e) => e.stopPropagation()}>
          <button className="btn-icon" onClick={onEdit} title="Edit">
            <FaEdit />
          </button>
          <button className="btn-icon delete" onClick={onDelete} title="Delete">
            <FaTrash />
          </button>
        </div>
      </div>
      
      {expanded && task.description && (
        <div className="task-details">
          <p className="task-description">{task.description}</p>
          
          {task.tags && task.tags.length > 0 && (
            <div className="task-tags">
              {task.tags.map((tag, index) => (
                <span key={index} className="tag">{tag}</span>
              ))}
            </div>
          )}
          
          <div className="task-footer">
            <div className="status-buttons">
              <button 
                className={`status-btn ${task.status === 'todo' ? 'active' : ''}`}
                onClick={() => handleStatusChange('todo')}
              >
                To Do
              </button>
              <button 
                className={`status-btn ${task.status === 'in-progress' ? 'active' : ''}`}
                onClick={() => handleStatusChange('in-progress')}
              >
                In Progress
              </button>
              <button 
                className={`status-btn ${task.status === 'completed' ? 'active' : ''}`}
                onClick={() => handleStatusChange('completed')}
              >
                Completed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskItem;