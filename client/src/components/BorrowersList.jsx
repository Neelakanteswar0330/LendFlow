import React, { useState, useEffect } from 'react';
import { UserPlus, Search, Phone, Mail, FileText, Trash2, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function BorrowersList({ token, onAuthFailure }) {
  const [borrowers, setBorrowers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchBorrowers();
  }, [searchTerm]);

  const fetchBorrowers = async () => {
    try {
      setLoading(true);
      const url = searchTerm.trim() 
        ? `${API_BASE_URL}/api/borrowers?search=${encodeURIComponent(searchTerm)}`
        : `${API_BASE_URL}/api/borrowers`;
      const res = await fetch(url, {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Failed to fetch borrowers');
      const data = await res.json();
      setBorrowers(data);
    } catch (err) {
      console.error(err);
      setError('Error loading borrowers. Check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Name and Phone are required!');
      return;
    }
    try {
      setIsSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/api/borrowers`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({ name, phone, email, notes })
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Failed to create borrower');
      
      // Clear form
      setName('');
      setPhone('');
      setEmail('');
      setNotes('');
      setShowAddForm(false);
      fetchBorrowers();
    } catch (err) {
      console.error(err);
      alert('Error creating borrower');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this borrower? This will delete all their loans and payments!')) {
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/api/borrowers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.status === 401) {
        if (onAuthFailure) onAuthFailure();
        return;
      }
      if (!res.ok) throw new Error('Failed to delete');
      fetchBorrowers();
    } catch (err) {
      console.error(err);
      alert('Error deleting borrower');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '-0.5px', marginBottom: '0.5rem' }}>
            Debtors Directory
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Register new people and view contact details.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
          <UserPlus size={18} /> {showAddForm ? 'Close Form' : 'Register New Debtor'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '600px' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--accent-cyan)' }}>Register Borrower Profile</h3>
          
          <div className="grid-2">
            <div className="form-group">
              <label htmlFor="b-name">Name *</label>
              <input id="b-name" type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="b-phone">Phone Number *</label>
              <input id="b-phone" type="tel" placeholder="Mobile Number" value={phone} onChange={e => setPhone(e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="b-email">Email (Optional)</label>
            <input id="b-email" type="email" placeholder="email@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div className="form-group">
            <label htmlFor="b-notes">Personal Notes & Address</label>
            <textarea id="b-notes" rows="3" placeholder="Write home address, relationship references, family info..." value={notes} onChange={e => setNotes(e.target.value)}></textarea>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Registering...' : 'Register Profile'}
            </button>
          </div>
        </form>
      )}

      {/* Search Input */}
      <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', maxWidth: '400px' }}>
        <Search size={18} style={{ color: 'var(--text-muted)' }} />
        <input 
          type="text" 
          placeholder="Search debtors by name..." 
          value={searchTerm} 
          onChange={e => setSearchTerm(e.target.value)} 
          style={{ border: 'none', background: 'none', padding: '0.25rem', width: '100%', outline: 'none', boxShadow: 'none' }}
        />
      </div>

      {error && <p style={{ color: 'var(--accent-rose)' }}>{error}</p>}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinning-calc" style={{ width: '30px', height: '30px', border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-purple)', borderRadius: '50%', margin: '0 auto 1rem' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading directory...</p>
        </div>
      ) : borrowers.length === 0 ? (
        <div className="glass-panel empty-state">
          <p style={{ marginBottom: '1rem' }}>No borrowers found.</p>
          {!searchTerm && <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>Register a Debtor now</button>}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {borrowers.map(b => (
            <div key={b.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="flex-between">
                <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{b.name}</h3>
                <button 
                  onClick={() => handleDelete(b.id)} 
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-rose)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                  title="Delete Borrower Profile"
                  aria-label="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={14} style={{ color: 'var(--accent-cyan)' }} />
                  <span>{b.phone}</span>
                </div>
                {b.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={14} style={{ color: 'var(--accent-purple)' }} />
                    <span>{b.email}</span>
                  </div>
                )}
                {b.notes && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <FileText size={14} style={{ color: 'var(--accent-emerald)', flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ fontStyle: 'italic', fontSize: '0.85rem' }}>{b.notes}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
