import React, { useState, useRef, useEffect } from 'react';
import { Avatar } from 'antd';
import { useAuth } from '../../contexts/AuthContext';
import './ProfileDropdown.css';

const ProfileDropdown = () => {
  const { user, logout } = useAuth();
  const [visible, setVisible] = useState(false);
  const profileRef = useRef(null);

  const handleLogout = () => {
    logout();
    setVisible(false);
  };

  const toggleProfile = () => {
    setVisible(!visible);
  };

  // Close profile when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setVisible(false);
      }
    };

    if (visible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [visible]);

  return (
    <div className="profile-container" ref={profileRef}>
      <button className="profile-trigger" onClick={toggleProfile}>
        <div className="profile-icon">
          {user ? user.name.charAt(0).toUpperCase() : 'T'}
        </div>
      </button>
      
      {visible && (
        <div className="profile-dropdown-menu">
          <div className="profile-info">
            <Avatar size={40} className="profile-avatar">
              {user ? user.name.charAt(0).toUpperCase() : 'T'}
            </Avatar>
            <div className="profile-email">
              {user ? user.username : 'test@test.com'}
            </div>
          </div>
          <div className="profile-separator"></div>
          <div className="logout-button-container">
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;
