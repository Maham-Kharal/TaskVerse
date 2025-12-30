import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

import {
  FaHome,
  FaUserGraduate,
  FaClock,
  FaBars,
  FaTimes,
  FaCaretDown,
  FaSignOutAlt,
  FaUserCircle,
  
} from 'react-icons/fa';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPagesDropdownOpen, setIsPagesDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Logo */}
        <div className="navbar-logo">TaskVerse</div>

        {/* Mobile Toggle */}
        <div
          className="mobile-menu-toggle"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </div>

        <ul className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>

          {/* Dashboard */}
          <li className="nav-item">
            <NavLink to="/" className="nav-link">
              <FaHome /> Dashboard
            </NavLink>
          </li>

          {/* Pages Dropdown */}
          <li className="nav-item dropdown">
            <div
              className="nav-link"
              onClick={() => setIsPagesDropdownOpen(!isPagesDropdownOpen)}
            >
              <FaUserGraduate /> Pages <FaCaretDown />
            </div>

            {isPagesDropdownOpen && (
              <div className="dropdown-menu">
                <NavLink to="/student" className="dropdown-item">Student Tasks</NavLink>
                <NavLink to="/home" className="dropdown-item">Home Tasks</NavLink>
                <NavLink to="/business" className="dropdown-item">Business Tasks</NavLink>
                <NavLink to="/personal" className="dropdown-item">Personal Tasks</NavLink>
                <NavLink to="/fitness" className="dropdown-item">Health & Fitness</NavLink>
              </div>
            )}
          </li>

          {/* Timer */}
          <li className="nav-item">
            <NavLink to="/timer" className="nav-link">
              <FaClock /> Timer
            </NavLink>
          </li>

          {/* User Menu */}
          <li className="nav-item dropdown">
            <div
              className="nav-link"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            >
              <FaUserCircle /> User <FaCaretDown />
            </div>

            {isUserMenuOpen && (
              <div className="dropdown-menu">
                <Link to="/profile" className="dropdown-item">Profile</Link>
                
                <button className="dropdown-item logout-btn" onClick={handleLogout}>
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
