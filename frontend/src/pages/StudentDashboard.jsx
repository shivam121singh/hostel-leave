import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import GatePassCard from '../components/GatePassCard';

const emptyForm = {
  leaveType: 'home_leave',
  destination: '',
  reason: '',
  departureAt: '',
  expectedReturnAt: '',
  emergencyContact: '',
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [notifications, setNotifications] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const id = 'galgotias-student-dashboard-styles';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      .gsd-page {
        min-height: calc(100vh - 64px);
        background:
          radial-gradient(circle at top right, rgba(153, 27, 27, 0.05), transparent 42%),
          #faf8f5;
        color: #18181b;
        font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
        padding: 36px 24px 64px;
      }
      .gsd-container {
        max-width: 1180px;
        margin: 0 auto;
      }
      .gsd-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 24px;
      }
      .gsd-eyebrow {
        display: inline-block;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #991b1b;
        margin-bottom: 6px;
      }
      .gsd-title {
        margin: 0;
        font-family: 'Georgia', 'Times New Roman', serif;
        font-size: clamp(1.75rem, 2.8vw, 2.35rem);
        color: #141112;
        letter-spacing: -0.02em;
      }
      .gsd-subtitle {
        margin: 6px 0 0;
        font-size: 14px;
        color: #57534e;
      }
      .gsd-room-pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 14px;
        border-radius: 999px;
        background: #ffffff;
        border: 1px solid #e7e2da;
        font-size: 13px;
        font-weight: 600;
        color: #292524;
        box-shadow: 0 4px 12px rgba(24, 24, 27, 0.04);
      }
      .gsd-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
        margin-bottom: 26px;
      }
      @media (max-width: 640px) {
        .gsd-stats { grid-template-columns: 1fr; }
      }
      .gsd-stat-card {
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-top: 3px solid #991b1b;
        border-radius: 14px;
        padding: 18px 20px;
        box-shadow: 0 8px 20px rgba(24, 24, 27, 0.04);
      }
      .gsd-stat-val {
        font-family: 'Georgia', serif;
        font-size: 30px;
        font-weight: 700;
        color: #141112;
        line-height: 1.1;
      }
      .gsd-stat-label {
        margin-top: 4px;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #78716c;
      }
      .gsd-layout {
        display: grid;
        grid-template-columns: minmax(340px, 0.95fr) minmax(340px, 1.05fr);
        gap: 24px;
        align-items: start;
      }
      @media (max-width: 900px) {
        .gsd-layout { grid-template-columns: 1fr; }
      }
      .gsd-card {
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-radius: 18px;
        overflow: hidden;
        box-shadow: 0 14px 34px rgba(24, 24, 27, 0.05);
      }
      .gsd-card-accent {
        height: 4px;
        background: linear-gradient(90deg, #991b1b 0%, #d4af37 60%, #141112 100%);
      }
      .gsd-card-body {
        padding: 24px 26px;
      }
      .gsd-card-title {
        margin: 0 0 4px;
        font-family: 'Georgia', serif;
        font-size: 20px;
        color: #141112;
      }
      .gsd-parent-note {
        margin: 0 0 18px;
        font-size: 13px;
        color: #57534e;
        padding: 8px 12px;
        border-radius: 8px;
        background: #f5f2ec;
        border: 1px solid #e7e2da;
      }
      .gsd-alert-error {
        padding: 11px 14px;
        border-radius: 10px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        font-size: 13.5px;
        margin-bottom: 16px;
      }
      .gsd-alert-success {
        padding: 13px 15px;
        border-radius: 10px;
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        color: #166534;
        font-size: 13.5px;
        margin-bottom: 16px;
      }
      .gsd-wa-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 10px;
      }
      .gsd-btn-wa {
        display: inline-flex;
        align-items: center;
        padding: 8px 13px;
        border-radius: 8px;
        background: #166534;
        color: #ffffff;
        font-size: 12.5px;
        font-weight: 600;
        text-decoration: none;
      }
      .gsd-btn-wa-sec {
        display: inline-flex;
        align-items: center;
        padding: 8px 13px;
        border-radius: 8px;
        background: #ffffff;
        border: 1px solid #86efac;
        color: #166534;
        font-size: 12.5px;
        font-weight: 600;
        text-decoration: none;
      }
      .gsd-form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .gsd-row-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      @media (max-width: 520px) {
        .gsd-row-2 { grid-template-columns: 1fr; }
      }
      .gsd-field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .gsd-field label {
        font-size: 12.5px;
        font-weight: 600;
        color: #292524;
      }
      .gsd-input, .gsd-select, .gsd-textarea {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid #d6d0c4;
        background: #fffdfb;
        color: #18181b;
        font-size: 14px;
        font-family: inherit;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .gsd-input:focus, .gsd-select:focus, .gsd-textarea:focus {
        outline: none;
        border-color: #991b1b;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(153, 27, 27, 0.12);
      }
      .gsd-submit {
        margin-top: 4px;
        width: 100%;
        padding: 12px 16px;
        border: 0;
        border-radius: 11px;
        background: linear-gradient(180deg, #a91d1d 0%, #881313 100%);
        color: #ffffff;
        font-size: 14.5px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 10px 22px rgba(136, 19, 19, 0.22);
        transition: transform 0.12s ease, filter 0.15s ease;
      }
      .gsd-submit:hover:not(:disabled) {
        filter: brightness(1.05);
        transform: translateY(-1px);
      }
      .gsd-submit:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .gsd-feed-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 14px;
      }
      .gsd-feed-title {
        margin: 0;
        font-family: 'Georgia', serif;
        font-size: 20px;
        color: #141112;
      }
      .gsd-feed-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .gsd-req-card {
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-radius: 14px;
        padding: 18px 20px;
        box-shadow: 0 6px 18px rgba(24, 24, 27, 0.04);
      }
      .gsd-req-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        padding-bottom: 10px;
        border-bottom: 1px solid #f0ebe3;
      }
      .gsd-pass-code {
        font-family: 'SFMono-Regular', Consolas, monospace;
        font-size: 13.5px;
        font-weight: 700;
        color: #141112;
      }
      .gsd-req-meta {
        margin-top: 10px;
        font-size: 13px;
        color: #57534e;
        line-height: 1.7;
      }
      .gsd-req-meta strong {
        color: #292524;
      }
      .gsd-empty {
        background: #ffffff;
        border: 1px dashed #d6d0c4;
        border-radius: 14px;
        padding: 28px 20px;
        text-align: center;
        color: #78716c;
        font-size: 14px;
      }
    `;
    document.head.appendChild(style);
  }, []);

  const loadLeaves = async () => {
    try {
      const { data } = await api.get('/leaves/my');
      setLeaves(data.leaves || []);
    } catch {
      // handled silently on initial load
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotifications(null);
    setSubmitting(true);

    try {
      const { data } = await api.post('/leaves', form);
      setNotifications(data.notifications);
      setForm(emptyForm);
      await loadLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  const approvedCount = leaves.filter((l) => l.overallStatus === 'approved').length;
  const pendingCount = leaves.filter(
    (l) => l.overallStatus !== 'approved' && l.overallStatus !== 'rejected'
  ).length;

  return (
    <div className="gsd-page">
      <div className="gsd-container">
        <div className="gsd-header">
          <div>
            <span className="gsd-eyebrow">Resident Portal</span>
            <h1 className="gsd-title">Student Dashboard</h1>
            <p className="gsd-subtitle">
              {user?.fullName} · {user?.admissionNumber}
            </p>
          </div>
          {(user?.hostelBlock || user?.roomNumber) && (
            <div className="gsd-room-pill">
              {user?.hostelBlock || 'Hostel'} · Room {user?.roomNumber || '—'}
            </div>
          )}
        </div>

        <div className="gsd-stats">
          <div className="gsd-stat-card">
            <div className="gsd-stat-val">{leaves.length}</div>
            <div className="gsd-stat-label">Total Requests</div>
          </div>
          <div className="gsd-stat-card">
            <div className="gsd-stat-val">{pendingCount}</div>
            <div className="gsd-stat-label">In Approval Queue</div>
          </div>
          <div className="gsd-stat-card">
            <div className="gsd-stat-val">{approvedCount}</div>
            <div className="gsd-stat-label">Active Gate Passes</div>
          </div>
        </div>

        <div className="gsd-layout">
          <div className="gsd-card">
            <div className="gsd-card-accent" />
            <div className="gsd-card-body">
              <h2 className="gsd-card-title">Apply for Leave / Outpass</h2>
              <p className="gsd-parent-note">
                Locked parent email: <strong>{user?.parentDetails?.primaryEmail || '—'}</strong>
              </p>

              {error && <div className="gsd-alert-error">{error}</div>}

              {notifications && (
                <div className="gsd-alert-success">
                  <strong>Request submitted!</strong> Automatic approval email sent to your primary
                  parent.
                  <div className="gsd-wa-row">
                    <a
                      href={notifications.primaryWhatsAppUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="gsd-btn-wa"
                    >
                      WhatsApp Primary Parent
                    </a>
                    {notifications.secondaryWhatsAppUrl && (
                      <a
                        href={notifications.secondaryWhatsAppUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="gsd-btn-wa-sec"
                      >
                        WhatsApp Secondary Parent
                      </a>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="gsd-form">
                <div className="gsd-field">
                  <label>Request Type</label>
                  <select
                    className="gsd-select"
                    value={form.leaveType}
                    onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
                  >
                    <option value="home_leave">Home Leave</option>
                    <option value="night_outpass">Night Outpass (after 8:00 PM)</option>
                  </select>
                </div>

                <div className="gsd-field">
                  <label>Destination / Address</label>
                  <input
                    className="gsd-input"
                    required
                    placeholder="Full destination address or city"
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                  />
                </div>

                <div className="gsd-field">
                  <label>Reason</label>
                  <textarea
                    className="gsd-textarea"
                    rows={2}
                    required
                    placeholder="Brief reason for leave"
                    value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  />
                </div>

                <div className="gsd-row-2">
                  <div className="gsd-field">
                    <label>Departure Date &amp; Time</label>
                    <input
                      className="gsd-input"
                      type="datetime-local"
                      required
                      value={form.departureAt}
                      onChange={(e) => setForm({ ...form, departureAt: e.target.value })}
                    />
                  </div>
                  <div className="gsd-field">
                    <label>Expected Return Date &amp; Time</label>
                    <input
                      className="gsd-input"
                      type="datetime-local"
                      required
                      value={form.expectedReturnAt}
                      onChange={(e) => setForm({ ...form, expectedReturnAt: e.target.value })}
                    />
                  </div>
                </div>

                <div className="gsd-field">
                  <label>Emergency Contact During Travel (Optional)</label>
                  <input
                    className="gsd-input"
                    placeholder="Mobile number"
                    value={form.emergencyContact}
                    onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                  />
                </div>

                <button className="gsd-submit" type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit & Notify Parent'}
                </button>
              </form>
            </div>
          </div>

          <div>
            <div className="gsd-feed-head">
              <h2 className="gsd-feed-title">My Requests &amp; Gate Passes</h2>
              <span style={{ fontSize: 13, color: '#78716c', fontWeight: 600 }}>
                {leaves.length} total
              </span>
            </div>

            {leaves.length === 0 ? (
              <div className="gsd-empty">No leave requests submitted yet.</div>
            ) : (
              <div className="gsd-feed-list">
                {leaves.map((leave) => (
                  <div key={leave._id}>
                    {leave.overallStatus === 'approved' ? (
                      <GatePassCard
                        authentic
                        pass={{
                          passId: leave.passId,
                          leaveType: leave.leaveType,
                          destination: leave.destination,
                          departureAt: leave.departureAt,
                          expectedReturnAt: leave.expectedReturnAt,
                          studentName: leave.contactSnapshot?.studentName,
                          admissionNumber: leave.contactSnapshot?.admissionNumber,
                          hostelBlock: leave.contactSnapshot?.hostelBlock,
                          roomNumber: leave.contactSnapshot?.roomNumber,
                          studentMobile: leave.contactSnapshot?.studentMobile,
                          photoUrl: leave.contactSnapshot?.photoUrl,
                          parentVerified: true,
                          wardenApproved: true,
                        }}
                      />
                    ) : (
                      <div className="gsd-req-card">
                        <div className="gsd-req-top">
                          <span className="gsd-pass-code">{leave.passId}</span>
                          <StatusBadge status={leave.overallStatus} />
                        </div>
                        <div className="gsd-req-meta">
                          <div>
                            <strong>Type:</strong>{' '}
                            {leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass'}
                          </div>
                          <div>
                            <strong>Destination:</strong> {leave.destination}
                          </div>
                          <div>
                            <strong>Schedule:</strong>{' '}
                            {new Date(leave.departureAt).toLocaleString('en-IN')} →{' '}
                            {new Date(leave.expectedReturnAt).toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}