import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Navbar from './components/Layout/Navbar';
import Dashboard from './pages/Dashboard';
import StudentPage from './pages/StudentPage';
import HomePage from './pages/HomePage';
import BusinessPage from './pages/BusinessPage';
import PersonalPage from './pages/PersonalPage';
import FitnessPage from './pages/FitnessPage';
import TimerPage from './pages/TimerPage';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Profile from './pages/Profile';






function App() {
  // Auto-set demo token if no token exists (for submission demo)
  useEffect(() => {
    const currentPath = window.location.pathname;
    const isAuthPage = currentPath === '/login' || currentPath === '/register';
    
    if (!localStorage.getItem('token') && !isAuthPage) {
      console.log('Setting demo token for submission');
      localStorage.setItem('token', 'demo-token-' + Date.now());
      localStorage.setItem('user', JSON.stringify({
        _id: 'demo-user-id',
        name: 'Demo User',
        email: 'demo@taskverse.com'
      }));
    }
  }, []);

  return (
    <Router>
      <div className="App">
        {/* Show Navbar only on main pages, not on auth pages */}
        {!window.location.pathname.includes('/login') && 
         !window.location.pathname.includes('/register') && <Navbar />}
        
        <main className="main-content">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Dashboard />} />
            <Route path="/student" element={<StudentPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/business" element={<BusinessPage />} />
            <Route path="/personal" element={<PersonalPage />} />
            <Route path="/fitness" element={<FitnessPage />} />
            <Route path="/timer" element={<TimerPage />} />
            <Route path="*" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;