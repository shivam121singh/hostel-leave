import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import GatePassCard from '../components/GatePassCard';

export default function GateVerifyPage() {
  const { passId: paramPassId } = useParams();
  const [passId, setPassId] = useState(paramPassId || '');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const lookup = async (targetId) => {
    setError('');
    setData(null);
    if (!targetId.trim()) return;
    try {
      const res = await api.get(`/leaves/pass/${targetId.trim().toUpperCase()}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Pass not found.');
    }
  };

  useEffect(() => {
    if (paramPassId) lookup(paramPassId);
  }, [paramPassId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    lookup(passId);
  };

  return (
    <div className="container" style={{ maxWidth: 680 }}>
      <div className="card" style={{ marginBottom: 20 }}>
        <h1 className="page-title">Gate Guard Authenticity Check</h1>
        <p className="page-subtitle">Enter a Pass ID to confirm live database approval (blocks screenshots).</p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <input
            className="field-input"
            placeholder="GU-LP-2026-4821"
            value={passId}
            onChange={(e) => setPassId(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">Verify</button>
        </form>
        {error && <div className="alert-error" style={{ marginTop: 14 }}>{error}</div>}
      </div>

      {data?.pass && (
        <GatePassCard pass={data.pass} authentic={data.authentic} />
      )}
    </div>
  );
}