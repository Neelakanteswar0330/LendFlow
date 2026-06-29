import React, { useState } from 'react';
import { Calculator, AlertCircle, Percent } from 'lucide-react';

export default function LoanCalculator() {
  const [principal, setPrincipal] = useState('10000');
  const [rate, setRate] = useState('2');
  const [period, setPeriod] = useState('MONTHLY');
  const [interestType, setInterestType] = useState('SIMPLE');
  const [time, setTime] = useState('6'); // in months or years

  const [result, setResult] = useState(null);

  const handleCalculate = (e) => {
    e.preventDefault();
    const p = parseFloat(principal);
    const r = parseFloat(rate);
    const t = parseFloat(time);

    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || r <= 0 || t <= 0) {
      alert('Please enter valid positive numbers!');
      return;
    }

    let interest = 0;
    let total = 0;
    let formula = '';
    let steps = '';
    const periodName = period === 'MONTHLY' ? 'months' : 'years';

    if (interestType === 'SIMPLE') {
      formula = 'I = (P * R * T) / 100';
      interest = (p * r * t) / 100.0;
      total = p + interest;
      steps = `Interest = (${p.toLocaleString()} * ${r}% * ${t} ${periodName}) / 100 = ${interest.toFixed(2)}`;
    } else { // COMPOUND
      formula = 'A = P * (1 + R/100)^T  |  I = A - P';
      const amount = p * Math.pow(1 + (r / 100.0), t);
      interest = amount - p;
      total = amount;
      steps = `Amount = ${p.toLocaleString()} * (1 + ${r}/100)^${t} ${periodName} = ${amount.toFixed(2)} | Interest = ${amount.toFixed(2)} - ${p.toLocaleString()} = ${interest.toFixed(2)}`;
    }

    setResult({
      principal: p,
      interest: Math.round(interest * 100) / 100,
      total: Math.round(total * 100) / 100,
      formula,
      steps
    });
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(val || 0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px' }}>
      <div>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.5px', marginBottom: '0.5rem' }}>
          Credit Simulation Sandbox
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Quickly simulate interest and total returns before issuing loans to debtors.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Input Form */}
        <form onSubmit={handleCalculate} className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calculator size={20} /> Simulation Variables
          </h3>

          <div className="form-group">
            <label htmlFor="sim-principal">Principal Amount (INR)</label>
            <input id="sim-principal" type="number" placeholder="e.g. 5000" value={principal} onChange={e => setPrincipal(e.target.value)} required />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="sim-rate">Rate (%)</label>
              <input id="sim-rate" type="number" step="0.01" placeholder="e.g. 2.00" value={rate} onChange={e => setRate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="sim-period">Charged Per</label>
              <select id="sim-period" value={period} onChange={e => setPeriod(e.target.value)}>
                <option value="MONTHLY">Month</option>
                <option value="ANNUAL">Year</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="sim-type">Interest Type</label>
              <select id="sim-type" value={interestType} onChange={e => setInterestType(e.target.value)}>
                <option value="SIMPLE">Simple Interest (PRT/100)</option>
                <option value="COMPOUND">Compound Interest</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="sim-time">Time ({period === 'MONTHLY' ? 'Months' : 'Years'})</label>
              <input id="sim-time" type="number" step="0.1" placeholder="e.g. 6" value={time} onChange={e => setTime(e.target.value)} required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Simulate Calculations
          </button>
        </form>

        {/* Results Block */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {result ? (
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', height: '100%' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-purple)' }}>Calculation Output</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(0,0,0,0.1)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div className="flex-between" style={{ fontSize: '0.95rem' }}>
                  <span>Principal:</span>
                  <span style={{ fontWeight: 600 }}>{formatCurrency(result.principal)}</span>
                </div>
                <div className="flex-between" style={{ fontSize: '0.95rem' }}>
                  <span>Total Interest Accrued:</span>
                  <span style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>+ {formatCurrency(result.interest)}</span>
                </div>
                <hr style={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }} />
                <div className="flex-between" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                  <span>Total Payable:</span>
                  <span style={{ color: 'var(--accent-cyan)' }}>{formatCurrency(result.total)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>Formula applied:</span>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', borderLeft: '3px solid var(--accent-cyan)' }}>
                  {result.formula}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)' }}>Arithmetic Proof:</span>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', borderLeft: '3px solid var(--accent-purple)', lineHeight: 1.4 }}>
                  {result.steps}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel empty-state" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100%', gap: '0.75rem' }}>
              <AlertCircle size={24} style={{ color: 'var(--text-muted)' }} />
              <p style={{ fontSize: '0.95rem' }}>Enter inputs on the left and click Simulate to preview the mathematics breakdown.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
