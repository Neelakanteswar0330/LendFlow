import React, { useState, useEffect } from 'react';
import { Users, Landmark, Coins, TrendingUp, AlertCircle, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function Dashboard({ setActiveTab, token, username, onAuthFailure }) {
  const [summary, setSummary] = useState({
    totalBorrowers: 0,
    activeLoansCount: 0,
    totalPrincipalLent: 0,
    totalInterestAccrued: 0,
    totalPaid: 0,
    netOutstanding: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/summary`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Failed to fetch summary data');
      const data = await res.json();
      setSummary(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Could not connect to Java backend. Please check if it is running.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.5px', marginBottom: '0.5rem' }}>
          Welcome back, {username ? username.charAt(0).toUpperCase() + username.slice(1) : 'Operator'}
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Here is the current status of your lending book. All computations are live up to today.
        </p>
      </div>

      {error && (
        <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-rose)' }}>
          <AlertCircle size={20} />
          <span>{error}</span>
          <button className="btn btn-secondary" style={{ marginLeft: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={fetchSummary}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          <div className="spinning-calc" style={{ width: '40px', height: '40px', border: '4px solid var(--border-color)', borderTopColor: 'var(--accent-cyan)', borderRadius: '50%', margin: '0 auto 1rem' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading ledger summary...</p>
        </div>
      ) : (
        <>
          {/* KPI Matrix */}
          <div className="kpi-grid">
            <div className="kpi-card glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kpi-title">Borrowers</span>
                <Users size={20} style={{ color: 'var(--accent-purple)' }} />
              </div>
              <span className="kpi-value purple">{summary.totalBorrowers}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Registered debtors</span>
            </div>

            <div className="kpi-card glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kpi-title">Active Loans</span>
                <Landmark size={20} style={{ color: 'var(--accent-cyan)' }} />
              </div>
              <span className="kpi-value cyan">{summary.activeLoansCount}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Unsettled contracts</span>
            </div>

            <div className="kpi-card glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kpi-title">Total Lent</span>
                <Coins size={20} style={{ color: 'var(--accent-emerald)' }} />
              </div>
              <span className="kpi-value emerald">{formatCurrency(summary.totalPrincipalLent)}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Principal out on credit</span>
            </div>

            <div className="kpi-card glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="kpi-title">Interest Accrued</span>
                <TrendingUp size={20} style={{ color: 'var(--accent-gold)' }} />
              </div>
              <span className="kpi-value" style={{ color: 'var(--accent-gold)' }}>
                {formatCurrency(summary.totalInterestAccrued)}
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Accumulated earnings</span>
            </div>
          </div>

          {/* Large Consolidated Balance Callout */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-cyan)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Total Money Owed to You (Outstanding Portfolio)
              </span>
              <span style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '-1px', background: 'linear-gradient(to right, var(--text-primary), var(--accent-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {formatCurrency(summary.netOutstanding)}
              </span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Sum of active Principal + Accrued Interest minus total Payments Collected ({formatCurrency(summary.totalPaid)} recovered).
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-primary" onClick={() => setActiveTab('loans')}>
                Manage Loans <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Quick instructions panel */}
          <div className="grid-2" style={{ marginTop: '1rem' }}>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--accent-purple)' }}>Quick Guide</h3>
              <ul style={{ listStyleType: 'disc', paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <li>Register a new debtor under <strong>Borrowers</strong> first.</li>
                <li>Go to <strong>Loans</strong>, click <strong>"Issue Loan"</strong> to give them money.</li>
                <li>Choose either <strong>Simple Interest</strong> or <strong>Compound Interest</strong>.</li>
                <li>Click the <strong>"Calculate"</strong> button next to a loan to see live interest and total owed.</li>
              </ul>
            </div>
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>Air-Tight Formula Transparency</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Every calculation is fully broken down. The system computes exact days elapsed ($d$) and converts to time ($T$).
                To verify, click <strong>Calculate</strong> on any active loan card to print a detailed receipts breakdown.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
