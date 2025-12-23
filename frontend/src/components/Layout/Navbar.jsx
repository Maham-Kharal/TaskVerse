import React, { useState } from 'react';
import { NavLink, useNavigate ,Link } from 'react-router-dom';
import './Navbar.css';

import {
  FaHome,
  FaUserGraduate,
  FaHouseUser,
  FaBriefcase,
  FaUser,
  FaDumbbell,
  FaClock,
  FaRobot,
  FaBars,
  FaTimes,
  FaCaretDown,
  FaSignOutAlt,
  FaUserCircle,
  FaCog
} from 'react-icons/fa';


const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPagesDropdownOpen, setIsPagesDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">TaskVerse Pro</Link>
      </div>
      <div className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/student">Student</Link>
        <Link to="/business">Business</Link>
        <Link to="/personal">Personal</Link>
        <Link to="/fitness">Fitness</Link>
        <Link to="/timer">Timer</Link>
      </div>
    
      <div className="navbar-container">
        {/* Logo */}
        <div className="navbar-logo">
          <span className="logo-text">TaskVerse</span>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="mobile-menu-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </div>

        {/* Navigation Menu */}
        <ul className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>
          {/* Dashboard */}
          <li className="nav-item">
            <NavLink 
              to="/" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <FaHome className="nav-icon" />
              <span>Dashboard</span>
            </NavLink>
          </li>


{/* Pages Dropdown */}
<li className="nav-item dropdown">
  <div 
    className="nav-link dropdown-toggle" 
    onClick={() => setIsPagesDropdownOpen(!isPagesDropdownOpen)}
  >
    <FaUserGraduate className="nav-icon" />
    <span>Pages</span>
    <FaCaretDown className={`dropdown-arrow ${isPagesDropdownOpen ? 'rotate' : ''}`} />
  </div>
  
  {isPagesDropdownOpen && (
    <div className="dropdown-menu pages-dropdown">
      <NavLink 
        to="/student" 
        className="dropdown-item"
        onClick={() => {
          setIsPagesDropdownOpen(false);
          setIsMobileMenuOpen(false);
        }}
      >
        <FaUserGraduate /> Student Tasks
      </NavLink>
      <NavLink 
        to="/home" 
        className="dropdown-item"
        onClick={() => {
          setIsPagesDropdownOpen(false);
          setIsMobileMenuOpen(false);
        }}
      >
        <FaHouseUser /> Home Tasks
      </NavLink>
      <NavLink 
        to="/business" 
        className="dropdown-item"
        onClick={() => {
          setIsPagesDropdownOpen(false);
          setIsMobileMenuOpen(false);
        }}
      >
        <FaBriefcase /> Business Tasks
      </NavLink>
      <NavLink 
        to="/personal" 
        className="dropdown-item"
        onClick={() => {
          setIsPagesDropdownOpen(false);
          setIsMobileMenuOpen(false);
        }}
      >
        <FaUser /> Personal Tasks
      </NavLink>
      <NavLink 
        to="/fitness" 
        className="dropdown-item"
        onClick={() => {
          setIsPagesDropdownOpen(false);
          setIsMobileMenuOpen(false);
        }}
      >
        <FaDumbbell /> Health & Fitness
      </NavLink>
    </div>
  )}
</li>
          
                  

          {/* Timer Page */}
          <li className="nav-item">
            <NavLink 
              to="/timer" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <FaClock className="nav-icon" />
              <span>Timer</span>
            </NavLink>
          </li>

          {/* AI Assistant */}
          <li className="nav-item">
            <NavLink 
              to="/ai" 
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <FaRobot className="nav-icon" />
              <span>AI Assistant</span>
            </NavLink>
          </li>

          {/* User Menu */}
          <li className="nav-item dropdown user-menu">
            <div 
              className="nav-link user-toggle" 
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            >
              <FaUserCircle className="nav-icon" />
              <span>User</span>
              <FaCaretDown className={`dropdown-arrow ${isUserMenuOpen ? 'rotate' : ''}`} />
            </div>
            
            {isUserMenuOpen && (
              <div className="dropdown-menu user-dropdown">
                <div className="dropdown-header">
                  <FaUserCircle className="user-avatar" />
                  <div>
                    <div className="user-name">Welcome!</div>
                    <div className="user-email">user@taskverse.com</div>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item">
                  <FaUserCircle /> Profile
                </button>
                <button className="dropdown-item">
                  <FaCog /> Settings
                </button>
                <div className="dropdown-divider"></div>
                <button 
                  className="dropdown-item logout-btn" 
                  onClick={handleLogout}
                >
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;