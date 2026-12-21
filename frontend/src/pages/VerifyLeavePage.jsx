import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import api from '../api/axios';

export default function VerifyLeavePage() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const [info, setInfo] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get(`/leaves/verify/${token}`);
        setInfo(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid verification link.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const handleDecision = async (decision) => {
    setError('');
    try {
      const method = searchParams.get('src') === 'wa' ? 'whatsapp_link' : 'email_link';
      const { data } = await api.post(`/leaves/verify/${token}`, { decision, remarks, method });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process decision.');
    }
  };

  if (loading) return <div className="container">Verifying link...</div>;

  const leave = info?.leave || result?.leave;
  const snap = leave?.contactSnapshot || {};

  return (
    <div className="container" style={{ maxWidth: 640 }}>
      <div className="card">
        <span className="badge badge-pending">
          {(info?.gate || result?.gate || 'verification').toUpperCase()} GATE
        </span>
        <h1 className="page-title" style={{ marginTop: 10 }}>
          Galgotias Hostel Leave Verification
        </h1>
        {leave && <p className="page-subtitle">Pass ID: <strong>{leave.passId}</strong></p>}

        {error && <div className="alert-error" style={{ marginTop: 16 }}>{error}</div>}
        {result && (
          <div className="alert-success" style={{ marginTop: 16 }}>
            <strong>{result.message}</strong>
            {result.notifications?.wardenWhatsAppUrl && (
              <div style={{ marginTop: 10 }}>
                <a
                  href={result.notifications.wardenWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary"
                >
                  Ping Warden on WhatsApp
                </a>
              </div>
            )}
          </div>
        )}

        {leave && (
          <div style={{ marginTop: 16, fontSize: 14, lineHeight: 1.7 }}>
            <div><strong>Student:</strong> {snap.studentName} ({snap.admissionNumber})</div>
            <div><strong>Room:</strong> {snap.hostelBlock} — {snap.roomNumber}</div>
            <div><strong>Type:</strong> {leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (after 8:00 PM)'}</div>
            <div><strong>Destination:</strong> {leave.destination}</div>
            <div><strong>Reason:</strong> {leave.reason}</div>
            <div><strong>Departure:</strong> {new Date(leave.departureAt).toLocaleString('en-IN')}</div>
            <div><strong>Return:</strong> {new Date(leave.expectedReturnAt).toLocaleString('en-IN')}</div>
          </div>
        )}

        {info?.valid && !result && (
          <div style={{ marginTop: 20 }}>
            <div className="field-group">
              <label className="field-label">Remarks (optional)</label>
              <input
                className="field-input"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g., Confirmed over phone"
              />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-approve" onClick={() => handleDecision('approved')}>
                Approve Request
              </button>
              <button className="btn btn-reject" onClick={() => handleDecision('rejected')}>
                Reject Request
              </button>
            </div>
          </div>
        )}

        {info && !info.valid && !result && (
          <div className="alert-error" style={{ marginTop: 16 }}>
            {info.used
              ? 'This single-use link has already been used.'
              : info.expired
              ? 'This verification link has expired (24-hour window).'
              : 'This request is no longer awaiting approval at this gate.'}
          </div>
        )}
      </div>
    </div>
  );
}