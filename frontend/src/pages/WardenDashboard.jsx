import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function WardenDashboard() {
  const [activeTab, setActiveTab] = useState('leaves'); // 'leaves' | 'students' | 'verify'
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState('pending_warden');
  const [remarksMap, setRemarksMap] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loadingLeaves, setLoadingLeaves] = useState(false);

  // Students directory state
  const [students, setStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentBlock, setStudentBlock] = useState('');
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Quick Pass ID authenticity check state
  const [passIdInput, setPassIdInput] = useState('');
  const [passResult, setPassResult] = useState(null);
  const [passError, setPassError] = useState('');
  const [checkingPass, setCheckingPass] = useState(false);

  useEffect(() => {
    const id = 'galgotias-warden-dashboard-styles';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      .gwd-page {
        min-height: calc(100vh - 64px);
        background:
          radial-gradient(circle at top right, rgba(153, 27, 27, 0.05), transparent 42%),
          #faf8f5;
        color: #18181b;
        font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
        padding: 36px 24px 64px;
      }
      .gwd-container {
        max-width: 1180px;
        margin: 0 auto;
      }
      .gwd-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 24px;
      }
      .gwd-eyebrow {
        display: inline-block;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #991b1b;
        margin-bottom: 6px;
      }
      .gwd-title {
        margin: 0;
        font-family: 'Georgia', 'Times New Roman', serif;
        font-size: clamp(1.75rem, 2.8vw, 2.35rem);
        color: #141112;
        letter-spacing: -0.02em;
      }
      .gwd-subtitle {
        margin: 6px 0 0;
        font-size: 14px;
        color: #57534e;
      }
      .gwd-header-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
      .gwd-btn-primary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 18px;
        border-radius: 10px;
        border: 0;
        background: linear-gradient(180deg, #a91d1d 0%, #881313 100%);
        color: #ffffff;
        font-size: 13.5px;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
        box-shadow: 0 8px 18px rgba(136, 19, 19, 0.2);
        transition: transform 0.12s ease, filter 0.15s ease;
      }
      .gwd-btn-primary:hover:not(:disabled) {
        filter: brightness(1.05);
        transform: translateY(-1px);
      }
      .gwd-btn-primary:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .gwd-btn-secondary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 16px;
        border-radius: 10px;
        background: #ffffff;
        border: 1px solid #d6d0c4;
        color: #292524;
        font-size: 13.5px;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .gwd-btn-secondary:hover {
        background: #f3efe8;
        border-color: #a8a29e;
      }
      .gwd-btn-approve {
        padding: 9px 16px;
        border-radius: 9px;
        border: 0;
        background: #166534;
        color: #ffffff;
        font-size: 13.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .gwd-btn-approve:hover {
        background: #14532d;
      }
      .gwd-btn-reject {
        padding: 9px 16px;
        border-radius: 9px;
        border: 1px solid #fecaca;
        background: #fef2f2;
        color: #991b1b;
        font-size: 13.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .gwd-btn-reject:hover {
        background: #fee2e2;
      }
      .gwd-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
        margin-bottom: 24px;
      }
      @media (max-width: 640px) {
        .gwd-stats { grid-template-columns: 1fr; }
      }
      .gwd-stat-card {
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-top: 3px solid #991b1b;
        border-radius: 14px;
        padding: 18px 20px;
        box-shadow: 0 8px 20px rgba(24, 24, 27, 0.04);
      }
      .gwd-stat-val {
        font-family: 'Georgia', serif;
        font-size: 30px;
        font-weight: 700;
        color: #141112;
        line-height: 1.1;
      }
      .gwd-stat-label {
        margin-top: 4px;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #78716c;
      }
      .gwd-tabs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        max-width: 540px;
        padding: 5px;
        border-radius: 12px;
        background: #f3efe8;
        border: 1px solid #e7e2da;
        margin-bottom: 22px;
      }
      @media (max-width: 520px) {
        .gwd-tabs { grid-template-columns: 1fr; max-width: 100%; }
      }
      .gwd-tab {
        appearance: none;
        border: 0;
        background: transparent;
        padding: 10px 12px;
        border-radius: 9px;
        font-size: 13.5px;
        font-weight: 600;
        color: #57534e;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .gwd-tab[aria-selected="true"] {
        background: #ffffff;
        color: #991b1b;
        box-shadow: 0 2px 8px rgba(24, 24, 27, 0.08);
      }
      .gwd-alert-success {
        padding: 12px 16px;
        border-radius: 10px;
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        color: #166534;
        font-size: 14px;
        margin-bottom: 18px;
      }
      .gwd-alert-error {
        padding: 12px 16px;
        border-radius: 10px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        font-size: 14px;
        margin-bottom: 18px;
      }
      .gwd-filter-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 16px;
      }
      .gwd-input, .gwd-select {
        box-sizing: border-box;
        padding: 10px 13px;
        border-radius: 10px;
        border: 1px solid #d6d0c4;
        background: #fffdfb;
        color: #18181b;
        font-size: 14px;
        font-family: inherit;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .gwd-input:focus, .gwd-select:focus {
        outline: none;
        border-color: #991b1b;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(153, 27, 27, 0.12);
      }
      .gwd-list {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .gwd-card {
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-radius: 16px;
        padding: 22px 24px;
        box-shadow: 0 10px 26px rgba(24, 24, 27, 0.04);
      }
      .gwd-card-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        padding-bottom: 12px;
        border-bottom: 1px solid #f0ebe3;
      }
      .gwd-student-name {
        font-family: 'Georgia', serif;
        font-size: 18px;
        font-weight: 700;
        color: #141112;
      }
      .gwd-student-meta {
        font-size: 13px;
        color: #78716c;
        margin-left: 8px;
      }
      .gwd-detail-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px 24px;
        margin-top: 14px;
        font-size: 13.5px;
        color: #44403c;
        line-height: 1.7;
      }
      @media (max-width: 680px) {
        .gwd-detail-grid { grid-template-columns: 1fr; }
      }
      .gwd-detail-grid strong {
        color: #1c1917;
      }
      .gwd-decision-bar {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 18px;
        padding-top: 16px;
        border-top: 1px solid #f0ebe3;
        align-items: center;
      }
      .gwd-table-wrap {
        overflow-x: auto;
        border: 1px solid #e7e2da;
        border-radius: 12px;
        background: #ffffff;
      }
      .gwd-table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
        font-size: 13.5px;
      }
      .gwd-table th {
        background: #f5f2ec;
        color: #44403c;
        font-size: 11.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        padding: 12px 14px;
        border-bottom: 1px solid #e7e2da;
      }
      .gwd-table td {
        padding: 12px 14px;
        border-bottom: 1px solid #f0ebe3;
        vertical-align: top;
      }
      .gwd-table tr:last-child td {
        border-bottom: 0;
      }
      .gwd-pill {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .gwd-pill-approved {
        background: #dcfce7;
        color: #166534;
      }
      .gwd-pill-pending {
        background: #fef3c7;
        color: #92400e;
      }
      .gwd-empty {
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
    setError('');
    setLoadingLeaves(true);
    try {
      const qs = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/leaves/warden${qs}`);
      setLeaves(data.leaves || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load requests.');
    } finally {
      setLoadingLeaves(false);
    }
  };

  const loadStudents = async (search = studentSearch, block = studentBlock) => {
    setLoadingStudents(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (block) params.block = block;
      const { data } = await api.get('/warden/students', { params });
      setStudents(data.students || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students.');
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, [filter]);

  useEffect(() => {
    if (activeTab === 'students') {
      loadStudents();
    }
  }, [activeTab]);

  const handleDecision = async (id, decision) => {
    setError('');
    setMessage('');
    try {
      const { data } = await api.patch(`/leaves/${id}/warden-decision`, {
        decision,
        remarks: remarksMap[id] || '',
      });
      setMessage(data.message);
      await loadLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleVerifyPass = async (e) => {
    e.preventDefault();
    const cleanId = passIdInput.trim();
    if (!cleanId) return;
    setPassError('');
    setPassResult(null);
    setCheckingPass(true);
    try {
      const { data } = await api.get(`/leaves/pass/${encodeURIComponent(cleanId)}`);
      setPassResult(data);
    } catch (err) {
      setPassError(err.response?.data?.message || 'Pass not found or invalid.');
    } finally {
      setCheckingPass(false);
    }
  };

  const readyCount = leaves.filter(
    (l) => l.parentApproval?.status === 'approved' && l.overallStatus === 'pending_warden'
  ).length;
  const approvedCount = leaves.filter((l) => l.overallStatus === 'approved').length;

  return (
    <div className="gwd-page">
      <div className="gwd-container">
        <div className="gwd-header">
          <div>
            <span className="gwd-eyebrow">Warden Command Center</span>
            <h1 className="gwd-title">Warden Dashboard</h1>
            <p className="gwd-subtitle">
              Requests unlock for final approval only after Parent verification.
            </p>
          </div>

          <div className="gwd-header-actions">
            <Link to="/warden/register-student" className="gwd-btn-primary">
              + Pre-Register Student
            </Link>
            <Link to="/verify-gate" className="gwd-btn-secondary">
              Open Gate Guard View
            </Link>
          </div>
        </div>

        <div className="gwd-stats">
          <div className="gwd-stat-card">
            <div className="gwd-stat-val">{readyCount}</div>
            <div className="gwd-stat-label">Ready for Warden</div>
          </div>
          <div className="gwd-stat-card">
            <div className="gwd-stat-val">{approvedCount}</div>
            <div className="gwd-stat-label">Approved Passes</div>
          </div>
          <div className="gwd-stat-card">
            <div className="gwd-stat-val">{students.length || '—'}</div>
            <div className="gwd-stat-label">Loaded Students</div>
          </div>
        </div>

        <div className="gwd-tabs" role="tablist" aria-label="Warden sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'leaves'}
            className="gwd-tab"
            onClick={() => setActiveTab('leaves')}
          >
            Leave Approvals
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'students'}
            className="gwd-tab"
            onClick={() => setActiveTab('students')}
          >
            Students List
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'verify'}
            className="gwd-tab"
            onClick={() => setActiveTab('verify')}
          >
            Pass Check
          </button>
        </div>

        {message && <div className="gwd-alert-success">{message}</div>}
        {error && <div className="gwd-alert-error">{error}</div>}

        {activeTab === 'leaves' && (
          <>
            <div className="gwd-filter-bar">
              <strong style={{ fontSize: 15, color: '#292524' }}>Filter Queue</strong>
              <select
                className="gwd-select"
                style={{ width: 280, maxWidth: '100%' }}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="pending_warden">Ready for Warden (Parent Verified)</option>
                <option value="pending_parent">Awaiting Parent</option>
                <option value="approved">Approved Passes</option>
                <option value="rejected">Rejected</option>
                <option value="">All Requests</option>
              </select>
            </div>

            <div className="gwd-list">
              {loadingLeaves ? (
                <div className="gwd-empty">Loading requests...</div>
              ) : leaves.length === 0 ? (
                <div className="gwd-empty">No leave requests match this filter.</div>
              ) : (
                leaves.map((leave) => {
                  const snap = leave.contactSnapshot || {};
                  const unlocked =
                    leave.parentApproval?.status === 'approved' &&
                    leave.overallStatus === 'pending_warden';

                  return (
                    <div key={leave._id} className="gwd-card">
                      <div className="gwd-card-top">
                        <div>
                          <span className="gwd-student-name">{snap.studentName}</span>
                          <span className="gwd-student-meta">
                            {snap.admissionNumber} · {snap.hostelBlock} {snap.roomNumber}
                          </span>
                        </div>
                        <StatusBadge status={leave.overallStatus} />
                      </div>

                      <div className="gwd-detail-grid">
                        <div>
                          <div>
                            <strong>Pass ID:</strong> <code>{leave.passId}</code>
                          </div>
                          <div>
                            <strong>Type:</strong>{' '}
                            {leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass'}
                          </div>
                          <div>
                            <strong>Destination:</strong> {leave.destination}
                          </div>
                          <div>
                            <strong>Reason:</strong> {leave.reason}
                          </div>
                        </div>
                        <div>
                          <div>
                            <strong>Father / Guardian:</strong> {snap.fatherName}
                          </div>
                          <div>
                            <strong>Parent Email:</strong> {snap.primaryParentEmail}
                          </div>
                          <div>
                            <strong>Parent Numbers:</strong> {snap.primaryParentMobile} /{' '}
                            {snap.secondaryParentMobile}
                          </div>
                          <div>
                            <strong>Schedule:</strong>{' '}
                            {new Date(leave.departureAt).toLocaleString('en-IN')} →{' '}
                            {new Date(leave.expectedReturnAt).toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>

                      {unlocked && (
                        <div className="gwd-decision-bar">
                          <input
                            className="gwd-input"
                            style={{ flex: 1, minWidth: 220 }}
                            placeholder="Optional Warden remarks..."
                            value={remarksMap[leave._id] || ''}
                            onChange={(e) =>
                              setRemarksMap({ ...remarksMap, [leave._id]: e.target.value })
                            }
                          />
                          <button
                            type="button"
                            className="gwd-btn-approve"
                            onClick={() => handleDecision(leave._id, 'approved')}
                          >
                            Approve Pass
                          </button>
                          <button
                            type="button"
                            className="gwd-btn-reject"
                            onClick={() => handleDecision(leave._id, 'rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {activeTab === 'students' && (
          <div className="gwd-card">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
              <input
                className="gwd-input"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="Search name, admission no., room, email..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
              />
              <select
                className="gwd-select"
                style={{ width: 170 }}
                value={studentBlock}
                onChange={(e) => setStudentBlock(e.target.value)}
              >
                <option value="">All Blocks</option>
                <option value="Block A">Block A</option>
                <option value="Block B">Block B</option>
                <option value="Block C">Block C</option>
              </select>
              <button
                type="button"
                className="gwd-btn-primary"
                onClick={() => loadStudents(studentSearch, studentBlock)}
              >
                Filter
              </button>
            </div>

            {loadingStudents ? (
              <div className="gwd-empty">Loading students...</div>
            ) : students.length === 0 ? (
              <div className="gwd-empty">No students found.</div>
            ) : (
              <div className="gwd-table-wrap">
                <table className="gwd-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Admission No.</th>
                      <th>Block / Room</th>
                      <th>Parent Contact</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s._id}>
                        <td>
                          <strong>{s.fullName}</strong>
                          <div style={{ fontSize: 12, color: '#78716c' }}>{s.email}</div>
                        </td>
                        <td>{s.admissionNumber || '—'}</td>
                        <td>
                          {s.hostelBlock || '—'} / {s.roomNumber || '—'}
                        </td>
                        <td>
                          <div>{s.parentDetails?.primaryEmail || '—'}</div>
                          <div style={{ fontSize: 12, color: '#78716c' }}>
                            {s.parentDetails?.primaryMobile || '—'}
                          </div>
                        </td>
                        <td>
                          <span
                            className={`gwd-pill ${
                              s.registrationStatus === 'approved'
                                ? 'gwd-pill-approved'
                                : 'gwd-pill-pending'
                            }`}
                          >
                            {s.registrationStatus || 'active'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'verify' && (
          <div className="gwd-card" style={{ maxWidth: 640 }}>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 21, margin: '0 0 6px' }}>
              Gate Guard Authenticity Check
            </h2>
            <p style={{ color: '#57534e', fontSize: 14, margin: '0 0 18px' }}>
              Verify any Pass ID directly against MongoDB during phone checks with gate security.
            </p>

            <form
              onSubmit={handleVerifyPass}
              style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
            >
              <input
                className="gwd-input"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="e.g. GU-LP-2026-XXXX"
                value={passIdInput}
                onChange={(e) => setPassIdInput(e.target.value)}
              />
              <button type="submit" className="gwd-btn-primary" disabled={checkingPass}>
                {checkingPass ? 'Checking...' : 'Verify Pass'}
              </button>
            </form>

            {passError && (
              <div className="gwd-alert-error" style={{ marginTop: 14, marginBottom: 0 }}>
                {passError}
              </div>
            )}
            {passResult && (
              <div className="gwd-alert-success" style={{ marginTop: 14, marginBottom: 0 }}>
                <strong>Pass Status:</strong>{' '}
                {passResult.status || passResult.overallStatus || 'Verified'}
                {passResult.pass?.studentName && (
                  <div style={{ marginTop: 6 }}>
                    {passResult.pass.studentName} ({passResult.pass.admissionNumber}) —{' '}
                    {passResult.pass.destination}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}