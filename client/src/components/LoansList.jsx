import React, { useState, useEffect } from 'react';
import { Landmark, Calendar, Percent, Coins, Calculator, Receipt, CreditCard, ChevronDown, ChevronUp, CheckCircle, FileSpreadsheet, Trash2, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function LoansList({ token, onAuthFailure }) {
  const [loans, setLoans] = useState([]);
  const [borrowers, setBorrowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Expanded breakdowns state: loanId -> CalculationBreakdown object
  const [breakdowns, setBreakdowns] = useState({});
  // Loading state for calculator: loanId -> boolean
  const [calculatingLoanId, setCalculatingLoanId] = useState(null);

  // New Loan Form state
  const [showLoanForm, setShowLoanForm] = useState(false);
  const [borrowerId, setBorrowerId] = useState('');
  const [principal, setPrincipal] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [rateType, setRateType] = useState('MONTHLY');
  const [interestType, setInterestType] = useState('SIMPLE');
  const [startDate, setStartDate] = useState(new Date().toISOString().substring(0, 10));
  const [termMonths, setTermMonths] = useState('');

  // Payment Modal state
  const [activePaymentLoan, setActivePaymentLoan] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(new Date().toISOString().substring(0, 10));
  const [payNotes, setPayNotes] = useState('');

  // Payments log viewer: loanId -> Array of payments
  const [loanPayments, setLoanPayments] = useState({});

  useEffect(() => {
    fetchLoans();
    fetchBorrowers();
  }, []);

  const fetchLoans = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/loans`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Failed to fetch loans');
      const data = await res.json();
      setLoans(data);
    } catch (err) {
      console.error(err);
      setError('Could not load loans. Check if Spring Boot server is running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchBorrowers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/borrowers`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setBorrowers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateLoan = async (e) => {
    e.preventDefault();
    if (!borrowerId || !principal || !interestRate || !startDate) {
      alert('Please fill out all required fields!');
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/loans`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({
          borrowerId: parseInt(borrowerId),
          principal: parseFloat(principal),
          interestRate: parseFloat(interestRate),
          rateType,
          interestType,
          startDate,
          termMonths: termMonths ? parseInt(termMonths) : null
        })
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Failed to create loan');
      
      // Clear forms
      setBorrowerId('');
      setPrincipal('');
      setInterestRate('');
      setTermMonths('');
      setShowLoanForm(false);
      fetchLoans();
    } catch (err) {
      console.error(err);
      alert('Error creating loan');
    }
  };

  const triggerCalculate = (loanId) => {
    if (breakdowns[loanId]) {
      // Toggle off if already calculated
      const copy = { ...breakdowns };
      delete copy[loanId];
      setBreakdowns(copy);
      return;
    }

    setCalculatingLoanId(loanId);

    // Run animation for 1.2s to simulate secure database computation
    setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/loans/${loanId}/calculate`, {
          headers: { 'Authorization': 'Bearer ' + token }
        });
        if (res.status === 401) {
          if (onAuthFailure) onAuthFailure();
          return;
        }
        if (!res.ok) throw new Error('Failed calculation');
        const data = await res.json();
        
        setBreakdowns(prev => ({ ...prev, [loanId]: data }));
        
        // Also fetch payments for this loan
        fetchPayments(loanId);
      } catch (err) {
        console.error(err);
        alert('Error performing interest calculation');
      } finally {
        setCalculatingLoanId(null);
      }
    }, 1200);
  };

  const fetchPayments = async (loanId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/payments/loan/${loanId}`, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setLoanPayments(prev => ({ ...prev, [loanId]: data }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!payAmount || !payDate) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/payments`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({
          loanId: activePaymentLoan.id,
          amount: parseFloat(payAmount),
          paymentDate: payDate,
          notes: payNotes
        })
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Payment failed');

      setPayAmount('');
      setPayNotes('');
      setActivePaymentLoan(null);
      
      // Refresh list
      fetchLoans();
      // Clear breakdown for this loan to force recalculation
      setBreakdowns({});
    } catch (err) {
      console.error(err);
      alert('Error recording payment');
    }
  };

  const handleSettle = async (loanId) => {
    if (!window.confirm('Mark this loan contract as fully paid and settled? This will freeze interest accrual.')) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/${loanId}/settle`, {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Settle failed');
      fetchLoans();
      setBreakdowns({});
    } catch (err) {
      console.error(err);
      alert('Error settling loan');
    }
  };

  const handleDeleteLoan = async (loanId) => {
    if (!window.confirm('Delete this loan contract? This removes all payments too!')) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/loans/${loanId}`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Delete failed');
      fetchLoans();
      setBreakdowns({});
    } catch (err) {
      console.error(err);
      alert('Error deleting loan');
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(val || 0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.5px', marginBottom: '0.5rem' }}>
            Lending Book & Contracts
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Lent contracts, live interest computation, and payment logging.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowLoanForm(!showLoanForm)}>
          <Landmark size={18} /> {showLoanForm ? 'Close Form' : 'Issue New Loan'}
        </button>
      </div>

      {showLoanForm && (
        <form onSubmit={handleCreateLoan} className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '700px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>Create Credit Contract</h3>
          
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="loan-borrower">Select Debtor *</label>
              <select id="loan-borrower" value={borrowerId} onChange={e => setBorrowerId(e.target.value)} required>
                <option value="">-- Choose Borrower --</option>
                {borrowers.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.phone})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="loan-principal">Principal Amount (INR) *</label>
              <input id="loan-principal" type="number" step="0.01" placeholder="e.g. 10000" value={principal} onChange={e => setPrincipal(e.target.value)} required />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="loan-rate">Interest Rate (%) *</label>
              <input id="loan-rate" type="number" step="0.01" placeholder="e.g. 2.00" value={interestRate} onChange={e => setInterestRate(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="loan-period">Rate Compounded/Charged Per</label>
              <select id="loan-period" value={rateType} onChange={e => setRateType(e.target.value)}>
                <option value="MONTHLY">Month (Standard Local Lending)</option>
                <option value="ANNUAL">Year</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="loan-type">Interest Type *</label>
              <select id="loan-type" value={interestType} onChange={e => setInterestType(e.target.value)} required>
                <option value="SIMPLE">Simple Interest (PRT/100)</option>
                <option value="COMPOUND">Compound Interest</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="loan-start">Start Date *</label>
              <input id="loan-start" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: '300px' }}>
            <label htmlFor="loan-term">Expected Term in Months (Optional)</label>
            <input id="loan-term" type="number" placeholder="e.g. 12" value={termMonths} onChange={e => setTermMonths(e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowLoanForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Issue Loan
            </button>
          </div>
        </form>
      )}

      {error && <p style={{ color: 'var(--accent-rose)' }}>{error}</p>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinning-calc" style={{ width: '30px', height: '30px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-cyan)', borderRadius: '50%', margin: '0 auto 1rem' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading ledger contracts...</p>
        </div>
      ) : loans.length === 0 ? (
        <div className="glass-panel empty-state">
          <p style={{ marginBottom: '1rem' }}>No loans found in your book.</p>
          <button className="btn btn-primary" onClick={() => setShowLoanForm(true)}>Issue your first Loan</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {loans.map(loan => {
            const isCalculated = !!breakdowns[loan.id];
            const bd = breakdowns[loan.id];
            const payments = loanPayments[loan.id] || [];

            return (
              <div key={loan.id} className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {/* Main Card Header */}
                <div style={{ padding: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{loan.borrower.name}</h3>
                      <span className={`badge ${loan.status === 'ACTIVE' ? 'badge-active' : 'badge-paid'}`}>
                        {loan.status}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Phone: {loan.borrower.phone}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '2rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Lent Principal</span>
                      <span style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                        {formatCurrency(loan.principal)}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Interest Rate</span>
                      <span style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                        {loan.interestRate}% <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>/{loan.rateType.toLowerCase()}</span>
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Type</span>
                      <span style={{ fontSize: '1rem', fontWeight: 600, marginTop: '2px' }}>
                        {loan.interestType}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Start Date</span>
                      <span style={{ fontSize: '1.0rem', fontWeight: 500, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Calendar size={14} /> {loan.startDate}
                      </span>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {loan.status === 'ACTIVE' && (
                      <>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setActivePaymentLoan(loan)}>
                          <CreditCard size={15} /> Log Payment
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => handleSettle(loan.id)}>
                          <CheckCircle size={15} /> Settle
                        </button>
                      </>
                    )}
                    <button 
                      className={`btn ${isCalculated ? 'btn-secondary' : 'btn-primary'}`} 
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} 
                      onClick={() => triggerCalculate(loan.id)}
                      disabled={calculatingLoanId === loan.id}
                    >
                      {calculatingLoanId === loan.id ? (
                        <>
                          <Calculator size={15} className="spinning-calc" /> Calculating...
                        </>
                      ) : (
                        <>
                          <Calculator size={15} /> {isCalculated ? 'Hide Math' : 'Calculate Live'}
                        </>
                      )}
                    </button>
                    <button 
                      onClick={() => handleDeleteLoan(loan.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', marginLeft: '0.5rem' }}
                      onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-rose)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                      title="Delete Contract"
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Dynamic Calculation Math Drawer */}
                {isCalculated && bd && (
                  <div className="breakdown-drawer">
                    <h4 className="math-title">
                      <Receipt size={16} /> Airtight Interest Calculation breakdown
                    </h4>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                      {/* Left Block - Math equations */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div className="math-step">
                          <strong>Time Elapsed ($d$):</strong> From {bd.startDate} to {bd.calculationDate} = {bd.daysElapsed} days
                        </div>
                        <div className="math-step">
                          <strong>Period Value ($T$):</strong> {bd.daysElapsed} days / {bd.ratePeriod === 'MONTHLY' ? '30.4375 days/month' : '365 days/year'} = <strong>{bd.tValue}</strong> {bd.ratePeriod.toLowerCase()}s
                        </div>
                        <div className="math-step">
                          <strong>Formula Used:</strong> {bd.formulaText}
                        </div>
                        <div className="math-step" style={{ borderLeftColor: 'var(--accent-cyan)' }}>
                          <strong>Calculation Steps:</strong><br />
                          {bd.calculationSteps}
                        </div>
                      </div>

                      {/* Right Block - Financial balance receipt */}
                      <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        <div className="flex-between" style={{ fontSize: '0.9rem' }}>
                          <span>Principal Owed ($P$):</span>
                          <span style={{ fontWeight: 600 }}>{formatCurrency(bd.principal)}</span>
                        </div>
                        <div className="flex-between" style={{ fontSize: '0.9rem' }}>
                          <span>Accrued Interest ($I$):</span>
                          <span style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>+ {formatCurrency(bd.interestAccrued)}</span>
                        </div>
                        <hr style={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }} />
                        <div className="flex-between" style={{ fontSize: '0.95rem', fontWeight: 600 }}>
                          <span>Gross Total Due ($P + I$):</span>
                          <span>{formatCurrency(bd.totalOwed)}</span>
                        </div>
                        <div className="flex-between" style={{ fontSize: '0.9rem', color: 'var(--accent-emerald)' }}>
                          <span>Total Payments Made (-):</span>
                          <span>{formatCurrency(bd.totalPaid)}</span>
                        </div>
                        <hr style={{ borderColor: 'var(--border-color)' }} />
                        <div className="flex-between" style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                          <span>Net Balance Due:</span>
                          <span style={{ color: bd.remainingBalance > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                            {formatCurrency(bd.remainingBalance)}
                          </span>
                        </div>
                        
                        {bd.remainingBalance > 0 && loan.status === 'ACTIVE' && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--accent-rose)', fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>
                            <AlertCircle size={12} />
                            <span>This contract has an active outstanding debt.</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Payments History List inside Drawer */}
                    <div style={{ marginTop: '1rem' }}>
                      <h5 style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <FileSpreadsheet size={14} /> Payments History log ({payments.length})
                      </h5>
                      {payments.length === 0 ? (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic', paddingLeft: '0.5rem' }}>No payments logged yet for this loan.</p>
                      ) : (
                        <div className="table-container" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                          <table>
                            <thead>
                              <tr>
                                <th style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>Date</th>
                                <th style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>Amount Paid</th>
                                <th style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>Receipt Notes</th>
                              </tr>
                            </thead>
                            <tbody>
                              {payments.map(p => (
                                <tr key={p.id}>
                                  <td style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>{p.paymentDate}</td>
                                  <td style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-emerald)' }}>{formatCurrency(p.amount)}</td>
                                  <td style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.notes || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Record Payment Modal */}
      {activePaymentLoan && (
        <div className="modal-overlay">
          <form onSubmit={handleRecordPayment} className="modal-content glass-panel">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-emerald)' }}>Log Borrower Payment</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Recording a payment for <strong>{activePaymentLoan.borrower.name}</strong> on their principal loan of <strong>{formatCurrency(activePaymentLoan.principal)}</strong>.
            </p>

            <div className="form-group">
              <label htmlFor="pay-amount">Payment Amount (INR) *</label>
              <input id="pay-amount" type="number" step="0.01" placeholder="e.g. 2500" value={payAmount} onChange={e => setPayAmount(e.target.value)} required />
            </div>

            <div className="form-group">
              <label htmlFor="pay-date">Payment Date *</label>
              <input id="pay-date" type="date" value={payDate} onChange={e => setPayDate(e.target.value)} required />
            </div>

            <div className="form-group">
              <label htmlFor="pay-notes">Receipt Notes / Remarks</label>
              <input id="pay-notes" type="text" placeholder="e.g. Cash received, bank wire ref, gpay..." value={payNotes} onChange={e => setPayNotes(e.target.value)} />
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setActivePaymentLoan(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ background: 'var(--accent-emerald)' }}>
                Confirm Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
