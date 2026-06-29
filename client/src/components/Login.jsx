import React, { useState } from 'react';
import { Shield, KeyRound, AlertCircle, HelpCircle, UserPlus, LogIn } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function Login({ onLoginSuccess }) {
  const [step, setStep] = useState(1); // 1 = credentials, 2 = MFA question, 3 = registration
  
  // Login form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // MFA state
  const [answer, setAnswer] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  
  // Registration form states
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regQuestion, setRegQuestion] = useState('What was the name of your first school?');
  const [regAnswer, setRegAnswer] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) return;

    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);
      
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!res.ok) {
        throw new Error('Incorrect username or password');
      }

      const data = await res.json();
      if (data.status === 'MFA_REQUIRED') {
        setSecurityQuestion(data.question);
        setStep(2);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Server connection failed');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    if (!answer) return;

    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`${API_BASE_URL}/api/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, answer })
      });

      if (!res.ok) {
        throw new Error('Incorrect answer to security question');
      }

      const data = await res.json();
      if (data.status === 'SUCCESS') {
        onLoginSuccess(data.token, data.username);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'MFA verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!regUsername || !regPassword || !regConfirmPassword || !regQuestion || !regAnswer) {
      setError('Please fill in all fields!');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match!');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regUsername,
          password: regPassword,
          securityQuestion: regQuestion,
          securityAnswer: regAnswer
        })
      });

      if (res.status === 409) {
        throw new Error('Username is already taken');
      }

      if (!res.ok) {
        throw new Error('Registration failed. Check parameters.');
      }

      setSuccessMessage('Account registered successfully! You can now log in.');
      setStep(1);
      setUsername(regUsername); // prefill login screen
      setPassword('');
      // Clear registration form
      setRegUsername('');
      setRegPassword('');
      setRegConfirmPassword('');
      setRegAnswer('');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setStep(1);
    setAnswer('');
    setSecurityQuestion('');
    setError(null);
    setSuccessMessage(null);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', background: 'var(--bg-primary)', transition: 'background-color 0.3s', justifyContent: 'center', alignItems: 'center', padding: '2rem' }}>
      
      <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', zIndex: 5 }}>
        
        {/* Logo Branding */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'center' }}>
          <Shield size={32} style={{ color: 'var(--accent-cyan)' }} />
          <span style={{ fontSize: '1.75rem', fontWeight: 800, background: 'linear-gradient(to right, var(--accent-cyan), var(--accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            LendFlow Secure
          </span>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {step === 3 ? 'Register a new operator profile.' : 'Lending database is locked and encrypted.'}
        </p>

        {successMessage && (
          <div className="glass-panel" style={{ padding: '0.85rem', borderLeft: '3px solid var(--accent-emerald)', color: 'var(--accent-emerald)', fontSize: '0.85rem' }}>
            <span>{successMessage}</span>
          </div>
        )}

        {error && (
          <div className="glass-panel" style={{ padding: '0.85rem', borderLeft: '3px solid var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-rose)', fontSize: '0.85rem' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {step === 1 && (
          /* Step 1: Login Form */
          <form onSubmit={handleCredentialsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label htmlFor="login-user">Operator Username</label>
              <input id="login-user" type="text" placeholder="e.g. grandfather" value={username} onChange={e => setUsername(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="login-pass">Access Password</label>
              <input id="login-pass" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={loading}>
              {loading ? 'Verifying...' : 'Authenticate'}
            </button>
            <div style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>New operator? </span>
              <button type="button" onClick={() => { setStep(3); setError(null); setSuccessMessage(null); }} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>
                Create an Account
              </button>
            </div>
          </form>
        )}

        {step === 2 && (
          /* Step 2: MFA Form */
          <form onSubmit={handleMfaSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.85rem', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <KeyRound size={16} style={{ color: 'var(--accent-gold)', marginBottom: '0.35rem' }} /><br />
              <strong>2-Step Verification</strong><br />
              Answer the security question to unlock your ledger.
            </div>

            <div className="form-group">
              <label htmlFor="mfa-answer" style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600, textAlign: 'center', margin: '0.5rem 0' }}>
                {securityQuestion}
              </label>
              <input 
                id="mfa-answer" 
                type="text" 
                placeholder="Enter your answer" 
                value={answer} 
                onChange={e => setAnswer(e.target.value)} 
                required 
                style={{ textAlign: 'center' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', background: 'var(--accent-emerald)' }} disabled={loading}>
              {loading ? 'Verifying...' : 'Verify Answer & Unlock'}
            </button>

            <button type="button" className="btn btn-secondary" style={{ width: '100%', padding: '0.85rem' }} onClick={handleBackToLogin}>
              Back to Login
            </button>

            {/* Default grandfather hint removed for production security */}
          </form>
        )}

        {step === 3 && (
          /* Step 3: Registration Form */
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label htmlFor="reg-user">Username *</label>
              <input id="reg-user" type="text" placeholder="e.g. grandfather" value={regUsername} onChange={e => setRegUsername(e.target.value)} required />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="reg-pass">Password *</label>
                <input id="reg-pass" type="password" placeholder="••••••••" value={regPassword} onChange={e => setRegPassword(e.target.value)} required />
              </div>
              <div className="form-group">
                <label htmlFor="reg-confirm">Confirm Password *</label>
                <input id="reg-confirm" type="password" placeholder="••••••••" value={regConfirmPassword} onChange={e => setRegConfirmPassword(e.target.value)} required />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-question">Choose a Security Question *</label>
              <select id="reg-question" value={regQuestion} onChange={e => setRegQuestion(e.target.value)}>
                <option value="What was the name of your first school?">What was the name of your first school?</option>
                <option value="What was the name of your first pet?">What was the name of your first pet?</option>
                <option value="What is your mother's maiden name?">What is your mother's maiden name?</option>
                <option value="In what city were you born?">In what city were you born?</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="reg-answer">Security Answer *</label>
              <input id="reg-answer" type="text" placeholder="Your secret answer" value={regAnswer} onChange={e => setRegAnswer(e.target.value)} required />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={loading}>
              <UserPlus size={16} /> Register Account
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.85rem', marginTop: '0.5rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Already have an account? </span>
              <button type="button" onClick={handleBackToLogin} style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}>
                <LogIn size={12} style={{ display: 'inline', marginRight: '2px' }} /> Log In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
