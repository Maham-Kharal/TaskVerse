import React from 'react';
import './Profile.css';

const Profile = () => {
  const user = JSON.parse(localStorage.getItem('user'));

  if (!user) {
    return (
      <div className="profile-container">
        <h2>No user data found</h2>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h1 className="profile-title">My Profile</h1>

        <div className="profile-row">
          <span className="label">Name</span>
          <span className="value">{user.name || 'Not Provided'}</span>
        </div>

        <div className="profile-row">
          <span className="label">Email</span>
          <span className="value">{user.email}</span>
        </div>

        <div className="profile-row">
          <span className="label">User ID</span>
          <span className="value">{user._id}</span>
        </div>

        <div className="profile-row">
          <span className="label">Account Type</span>
          <span className="value">
            {user._id?.includes('demo') ? 'Demo Account' : 'Registered User'}
          </span>
        </div>

        <div className="profile-row">
          <span className="label">Status</span>
          <span className="value success">Logged In</span>
        </div>
      </div>
    </div>
  );
};

export default Profile;
