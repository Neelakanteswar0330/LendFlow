import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import BorrowersList from './components/BorrowersList';
import LoansList from './components/LoansList';
import LoanCalculator from './components/LoanCalculator';
import ThemeToggle from './components/ThemeToggle';
import Login from './components/Login';
import { Landmark, Users, Receipt, Calculator, LogOut } from 'lucide-react';
import { API_BASE_URL } from './config';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState('dark');
  const [token, setToken] = useState(sessionStorage.getItem('lendflow_token') || '');
  const [username, setUsername] = useState(sessionStorage.getItem('lendflow_username') || '');

  // Sync theme with HTML document attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLoginSuccess = (newToken, newUsername) => {
    sessionStorage.setItem('lendflow_token', newToken);
    sessionStorage.setItem('lendflow_username', newUsername);
    setToken(newToken);
    setUsername(newUsername);
  };

  const handleAuthFailure = () => {
    sessionStorage.removeItem('lendflow_token');
    sessionStorage.removeItem('lendflow_username');
    setToken('');
    setUsername('');
    setActiveTab('dashboard');
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token }
      });
    } catch (err) {
      console.error('Logout request failed', err);
    }
    handleAuthFailure();
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} token={token} username={username} onAuthFailure={handleAuthFailure} />;
      case 'borrowers':
        return <BorrowersList token={token} onAuthFailure={handleAuthFailure} />;
      case 'loans':
        return <LoansList token={token} onAuthFailure={handleAuthFailure} />;
      case 'calculator':
        return <LoanCalculator />;
      default:
        return <Dashboard setActiveTab={setActiveTab} token={token} username={username} onAuthFailure={handleAuthFailure} />;
    }
  };

  // If not authenticated, render Login Page
  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div>
          <div className="logo">
            <Landmark size={28} style={{ color: 'var(--accent-cyan)' }} />
            <span className="logo-text">LendFlow</span>
          </div>

          <nav>
            <ul className="nav-links">
              <li>
                <div 
                  className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                  onClick={() => setActiveTab('dashboard')}
                >
                  <Landmark size={18} />
                  <span>Dashboard</span>
                </div>
              </li>
              <li>
                <div 
                  className={`nav-item ${activeTab === 'borrowers' ? 'active' : ''}`}
                  onClick={() => setActiveTab('borrowers')}
                >
                  <Users size={18} />
                  <span>Borrowers</span>
                </div>
              </li>
              <li>
                <div 
                  className={`nav-item ${activeTab === 'loans' ? 'active' : ''}`}
                  onClick={() => setActiveTab('loans')}
                >
                  <Receipt size={18} />
                  <span>Lending Book</span>
                </div>
              </li>
              <li>
                <div 
                  className={`nav-item ${activeTab === 'calculator' ? 'active' : ''}`}
                  onClick={() => setActiveTab('calculator')}
                >
                  <Calculator size={18} />
                  <span>Calculator</span>
                </div>
              </li>
            </ul>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <div className="flex-between">
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Appearance</span>
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
          </div>
          
          <button 
            className="btn btn-secondary" 
            style={{ width: '100%', padding: '0.65rem', border: '1px solid var(--border-color)', background: 'rgba(244,63,94,0.05)', color: 'var(--accent-rose)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} 
            onClick={handleLogout}
          >
            <LogOut size={16} /> Logout Securely
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}
