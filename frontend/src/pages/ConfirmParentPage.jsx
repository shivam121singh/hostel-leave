import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from '../api/axios';

export default function ConfirmParentPage() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Verifying parent confirmation link...');

  useEffect(() => {
    axios
      .get(`/auth/confirm-parent/${token}`)
      .then(({ data }) => {
        setStatus('success');
        setMessage(`${data.message} (Admission No: ${data.admissionNumber})`);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Confirmation link is invalid or expired.');
      });
  }, [token]);

  return (
    <div style={{ maxWidth: 480, margin: '60px auto', padding: 24, border: '1px solid #ddd', borderRadius: 8, textAlign: 'center' }}>
      <h2>{status === 'success' ? 'Confirmed ✓' : status === 'error' ? 'Verification Failed' : 'Please wait...'}</h2>
      <p>{message}</p>
      <Link to="/login">Go to Portal Login</Link>
    </div>
  );
}