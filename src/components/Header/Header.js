import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileDropdown from '../ProfileDropdown/ProfileDropdown';
import './Header.css';

const Header = ({ activeTab, onTabChange }) => {
  const navigate = useNavigate();

  const handleTabClick = (tab) => {
    onTabChange(tab);
    if (tab === 'scripts') {
      navigate('/scripts');
    } else if (tab === 'agents') {
      navigate('/agents');
    }
  };

  return (
    <header className="header">
      <div className="header-content">
        <nav className="nav-tabs">
          <button 
            className={`nav-tab ${activeTab === 'scripts' ? 'active' : ''}`}
            onClick={() => handleTabClick('scripts')}
          >
            Scripts
          </button>
          <button 
            className={`nav-tab ${activeTab === 'agents' ? 'active' : ''}`}
            onClick={() => handleTabClick('agents')}
          >
            Agents
          </button>
        </nav>
        <div className="user-profile">
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
};

export default Header;
