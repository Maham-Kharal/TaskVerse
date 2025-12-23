import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import './PageStyles.css';
import { FaPlay, FaPause, FaRedo, FaBell, FaHourglassHalf, FaCoffee, FaStopwatch } from 'react-icons/fa';

const TimerPage = () => {
  const [time, setTime] = useState(25 * 60); // 25 minutes in seconds
  const [isActive, setIsActive] = useState(false);
  const [timerType, setTimerType] = useState('pomodoro');
  const [customMinutes, setCustomMinutes] = useState(25);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [timerHistory, setTimerHistory] = useState([]);
  
  const timerRef = useRef(null);
  
  // FIXED: Use useMemo to prevent recreating the array on every render
  const timerPresets = useMemo(() => [
    { name: 'Pomodoro', minutes: 25, color: '#FF6B6B', icon: '🍅', description: '25 min work, 5 min break' },
    { name: 'Short Break', minutes: 5, color: '#4ECDC4', icon: '☕', description: 'Quick rest break' },
    { name: 'Long Break', minutes: 15, color: '#45B7D1', icon: '🌴', description: 'Extended rest break' },
    { name: 'Focus Session', minutes: 50, color: '#96CEB4', icon: '🎯', description: 'Deep work session' },
  ], []); // Empty dependency array means it only creates once

  // FIXED: Using useCallback with timerPresets in dependency array
  const handleTimerCompletion = useCallback(() => {
    // Trigger notification
    if (Notification.permission === 'granted') {
      new Notification('Timer Completed!', {
        body: 'Great job! Time for a break.',
        icon: '/timer-icon.png'
      });
    }
    
    // Vibration API
    if ('vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }
    
    // Add to history
    const selectedPreset = timerPresets.find(p => p.name.toLowerCase().includes(timerType)) || timerPresets[0];
    const historyEntry = {
      id: Date.now(),
      type: selectedPreset.name,
      duration: selectedPreset.minutes,
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString()
    };
    
    setTimerHistory([historyEntry, ...timerHistory.slice(0, 9)]); // Keep last 10 entries
    
    // Update completed sessions for pomodoro
    if (timerType === 'pomodoro') {
      setCompletedSessions(prev => prev + 1);
    }
  }, [timerType, timerPresets, timerHistory, setTimerHistory, setCompletedSessions]);
  
  useEffect(() => {
    if (isActive && time > 0) {
      timerRef.current = setInterval(() => {
        setTime((prevTime) => prevTime - 1);
      }, 1000);
    } else if (time === 0) {
      clearInterval(timerRef.current);
      setIsActive(false);
      handleTimerCompletion();
    }
    
    return () => clearInterval(timerRef.current);
  }, [isActive, time, timerType, handleTimerCompletion]); // FIXED: Added handleTimerCompletion to dependencies
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const startTimer = () => {
    setIsActive(true);
  };
  
  const pauseTimer = () => {
    setIsActive(false);
    clearInterval(timerRef.current);
  };
  
  const resetTimer = () => {
    setIsActive(false);
    clearInterval(timerRef.current);
    const selectedPreset = timerPresets.find(p => p.name.toLowerCase().includes(timerType));
    setTime(selectedPreset ? selectedPreset.minutes * 60 : customMinutes * 60);
  };
  
  const selectPreset = (preset) => {
    setTimerType(preset.name.toLowerCase());
    setTime(preset.minutes * 60);
    setIsActive(false);
    clearInterval(timerRef.current);
  };
  
  const handleCustomTime = () => {
    setTimerType('custom');
    setTime(customMinutes * 60);
    setIsActive(false);
    clearInterval(timerRef.current);
  };
  
  const requestNotificationPermission = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          alert('Notifications enabled! You will be notified when timers complete.');
        }
      });
    } else if (Notification.permission === 'granted') {
      alert('Notifications are already enabled!');
    } else {
      alert('Notifications are blocked. Please enable them in your browser settings.');
    }
  };
  
  // Calculate progress percentage
  const selectedPreset = timerPresets.find(p => p.name.toLowerCase().includes(timerType)) || timerPresets[0];
  const totalSeconds = selectedPreset.minutes * 60;
  const progress = ((totalSeconds - time) / totalSeconds) * 100;
  
  const isLongBreakTime = completedSessions > 0 && completedSessions % 4 === 0;
  
  return (
    <div className="page-container timer-theme">
      <div className="page-content">
        <h1>Global Timer</h1>
        <p className="page-description">
          Pomodoro timer and custom time management tool with notifications and progress tracking.
        </p>
        
        <div className="timer-main-container">
          <div className="timer-display-section">
            {/* Timer Display */}
            <div className="timer-display">
              <div className="timer-circle">
                <svg className="timer-svg" viewBox="0 0 100 100">
                  <circle
                    className="timer-bg"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e0e0e0"
                    strokeWidth="8"
                  />
                  <circle
                    className="timer-progress"
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={selectedPreset.color}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray="283"
                    strokeDashoffset={283 - (283 * progress) / 100}
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div className="timer-text">
                  <span className="timer-time">{formatTime(time)}</span>
                  <span className="timer-label">{selectedPreset.name}</span>
                  <span className="timer-description">{selectedPreset.description}</span>
                </div>
              </div>
              
              {/* Timer Controls */}
              <div className="timer-controls">
                {!isActive ? (
                  <button className="timer-btn start-btn" onClick={startTimer}>
                    <FaPlay /> Start
                  </button>
                ) : (
                  <button className="timer-btn pause-btn" onClick={pauseTimer}>
                    <FaPause /> Pause
                  </button>
                )}
                <button className="timer-btn reset-btn" onClick={resetTimer}>
                  <FaRedo /> Reset
                </button>
                <button 
                  className="timer-btn notification-btn" 
                  onClick={requestNotificationPermission}
                >
                  <FaBell /> Notifications
                </button>
              </div>
              
              {/* Session Counter */}
              <div className="session-counter">
                <FaHourglassHalf />
                <span>Completed Pomodoros: {completedSessions}</span>
                {isLongBreakTime && (
                  <span className="long-break-suggestion">
                    <FaCoffee /> Time for a long break!
                  </span>
                )}
              </div>
            </div>
            
            {/* Timer History */}
            <div className="timer-history">
              <h3>Recent Sessions</h3>
              <div className="history-list">
                {timerHistory.length > 0 ? (
                  timerHistory.map((session) => (
                    <div key={session.id} className="history-item">
                      <span className="history-type">{session.type}</span>
                      <span className="history-duration">{session.duration} min</span>
                      <span className="history-time">{session.completedAt}</span>
                    </div>
                  ))
                ) : (
                  <p className="no-history">No sessions completed yet</p>
                )}
              </div>
            </div>
          </div>
          
          <div className="timer-controls-section">
            {/* Preset Selector */}
            <div className="timer-presets">
              <h3>Quick Presets</h3>
              <div className="preset-buttons">
                {timerPresets.map((preset) => (
                  <button
                    key={preset.name}
                    className={`preset-btn ${timerType === preset.name.toLowerCase() ? 'active' : ''}`}
                    onClick={() => selectPreset(preset)}
                    style={{ 
                      borderColor: preset.color,
                      background: timerType === preset.name.toLowerCase() ? preset.color : 'white',
                      color: timerType === preset.name.toLowerCase() ? 'white' : preset.color
                    }}
                  >
                    <span className="preset-icon">{preset.icon}</span>
                    <span className="preset-name">{preset.name}</span>
                    <span className="preset-time">{preset.minutes}:00</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Custom Timer */}
            <div className="custom-timer">
              <h3>Custom Timer</h3>
              <div className="custom-input">
                <div className="time-slider-container">
                  <input
                    type="range"
                    min="1"
                    max="120"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(parseInt(e.target.value))}
                    className="time-slider"
                    style={{ 
                      background: `linear-gradient(to right, #667eea 0%, #667eea ${(customMinutes / 120) * 100}%, #e0e0e0 ${(customMinutes / 120) * 100}%, #e0e0e0 100%)`
                    }}
                  />
                  <div className="slider-labels">
                    <span>1 min</span>
                    <span>60 min</span>
                    <span>120 min</span>
                  </div>
                </div>
                <div className="time-display">
                  <span className="custom-time-value">{customMinutes} minutes</span>
                  <button 
                    className="set-custom-btn"
                    onClick={handleCustomTime}
                    style={{ background: selectedPreset.color }}
                  >
                    <FaStopwatch /> Set Custom Timer
                  </button>
                </div>
              </div>
            </div>
            
            {/* Pomodoro Suggestions */}
            <div className="pomodoro-suggestions">
              <h3>🍅 Pomodoro Technique</h3>
              <div className="suggestion-steps">
                <div className="step">
                  <span className="step-number">1</span>
                  <span className="step-text">Choose a task to work on</span>
                </div>
                <div className="step">
                  <span className="step-number">2</span>
                  <span className="step-text">Set timer for 25 minutes</span>
                </div>
                <div className="step">
                  <span className="step-number">3</span>
                  <span className="step-text">Work until timer rings</span>
                </div>
                <div className="step">
                  <span className="step-number">4</span>
                  <span className="step-text">Take a 5-minute break</span>
                </div>
                <div className="step">
                  <span className="step-number">5</span>
                  <span className="step-text">After 4 sessions, take a 15-30 minute break</span>
                </div>
              </div>
            </div>
            
            {/* Time Management Tips */}
            <div className="timer-tips">
              <h3>⏱️ Time Management Tips</h3>
              <div className="tips-list">
                <div className="tip">
                  <FaBell /> Use notifications to stay on track
                </div>
                <div className="tip">
                  <FaCoffee /> Take regular breaks to maintain focus
                </div>
                <div className="tip">
                  <FaHourglassHalf /> Track your sessions for productivity insights
                </div>
                <div className="tip">
                  <FaStopwatch /> Customize timer lengths for different tasks
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="ai-assistant" style={{ background: 'linear-gradient(135deg, #C3E5AE 0%, #96CEB4 100%)' }}>
          <h2>⏱️ Timer AI Assistant</h2>
          <p>"Need help with time management strategies or productivity techniques? I can suggest optimal work/break ratios based on your tasks!"</p>
          <div className="ai-quick-questions">
            <button className="ai-quick-btn">Best timer for deep work</button>
            <button className="ai-quick-btn">Beat procrastination</button>
            <button className="ai-quick-btn">Focus music suggestions</button>
          </div>
          <button className="ai-button" style={{ background: '#FF6B6B' }}>
            Ask Timer AI
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimerPage;