import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { getCurrentUser } from './services/api';

// Components
import Navbar from './components/Layout/Navbar';
import PrivateRoute from './components/Layout/PrivateRoute';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import TaskList from './components/Tasks/TaskList';

// CSS
import './App.css';

function App() {
  const currentUser = getCurrentUser();

  return (
    <Router>
      <div className="App">
        <Navbar />
        <div className="container">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={
              currentUser ? <Navigate to="/dashboard" /> : <Login />
            } />
            <Route path="/register" element={
              currentUser ? <Navigate to="/dashboard" /> : <Register />
            } />
            
            {/* Protected Routes */}
            <Route path="/dashboard" element={
              <PrivateRoute>
                <TaskList />
              </PrivateRoute>
            } />
            
            {/* Default Route */}
            <Route path="/" element={
              <Navigate to={currentUser ? "/dashboard" : "/login"} />
            } />
            
            {/* 404 Route */}
            <Route path="*" element={
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                <h2>404 - Page Not Found</h2>
                <p>The page you're looking for doesn't exist.</p>
              </div>
            } />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;