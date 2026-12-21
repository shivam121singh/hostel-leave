import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CAMPUS_IMAGE = '/campus.jpg';
const FALLBACK_CAMPUS_IMAGE =
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1600&q=80';

export default function LoginPage() {
  const [role, setRole] = useState('student');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [wardenSecretKey, setWardenSecretKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [campusSrc, setCampusSrc] = useState(CAMPUS_IMAGE);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const id = 'galgotias-login-styles';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      .glp-shell {
        min-height: calc(100vh - 64px);
        display: grid;
        grid-template-columns: minmax(340px, 1.08fr) minmax(380px, 0.92fr);
        background: #faf8f5;
        color: #18181b;
        font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
      }
      @media (max-width: 900px) {
        .glp-shell { grid-template-columns: 1fr; }
        .glp-media { min-height: 260px; }
      }
      .glp-media {
        position: relative;
        overflow: hidden;
        background: #141112;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 40px;
        color: #fff;
      }
      .glp-media img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        opacity: 0.52;
        filter: saturate(0.9) contrast(1.05);
      }
      .glp-media::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          165deg,
          rgba(20, 17, 18, 0.78) 0%,
          rgba(20, 17, 18, 0.45) 52%,
          rgba(127, 29, 29, 0.72) 100%
        );
        z-index: 1;
      }
      .glp-media-inner {
        position: relative;
        z-index: 2;
        max-width: 480px;
      }
      .glp-badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(243, 210, 122, 0.45);
        color: #f5d88c;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .glp-media h1 {
        margin: 18px 0 12px;
        font-family: 'Georgia', 'Times New Roman', serif;
        font-size: clamp(2rem, 3.4vw, 3rem);
        line-height: 1.1;
        font-weight: 700;
        color: #ffffff;
        letter-spacing: -0.02em;
      }
      .glp-media p {
        margin: 0;
        color: rgba(255, 255, 255, 0.86);
        font-size: 15px;
        line-height: 1.65;
      }
      .glp-pillars {
        position: relative;
        z-index: 2;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-top: 32px;
      }
      @media (max-width: 560px) {
        .glp-pillars { grid-template-columns: 1fr; }
      }
      .glp-pillar {
        padding: 12px 14px;
        border-radius: 12px;
        background: rgba(17, 14, 15, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.14);
        backdrop-filter: blur(8px);
      }
      .glp-pillar strong {
        display: block;
        font-size: 13px;
        color: #f5d88c;
      }
      .glp-pillar span {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.78);
      }
      .glp-pane {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 40px 24px;
        background:
          radial-gradient(circle at top right, rgba(153, 27, 27, 0.06), transparent 45%),
          #faf8f5;
      }
      .glp-card {
        width: 100%;
        max-width: 440px;
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-radius: 20px;
        padding: 32px;
        box-shadow: 0 20px 50px rgba(24, 24, 27, 0.08);
      }
      .glp-eyebrow {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #991b1b;
        margin-bottom: 6px;
      }
      .glp-title {
        margin: 0;
        font-family: 'Georgia', 'Times New Roman', serif;
        font-size: 28px;
        color: #18181b;
        letter-spacing: -0.02em;
      }
      .glp-subtitle {
        margin: 6px 0 22px;
        font-size: 14px;
        color: #57534e;
      }
      .glp-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        padding: 5px;
        border-radius: 12px;
        background: #f3efe8;
        border: 1px solid #e7e2da;
        margin-bottom: 22px;
      }
      .glp-tab {
        appearance: none;
        border: 0;
        background: transparent;
        padding: 10px 12px;
        border-radius: 9px;
        font-size: 14px;
        font-weight: 600;
        color: #57534e;
        cursor: pointer;
        transition: all 0.16s ease;
      }
      .glp-tab[aria-selected="true"] {
        background: #ffffff;
        color: #991b1b;
        box-shadow: 0 2px 8px rgba(24, 24, 27, 0.08);
      }
      .glp-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .glp-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .glp-field label {
        font-size: 13px;
        font-weight: 600;
        color: #292524;
      }
      .glp-input-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .glp-input {
        width: 100%;
        box-sizing: border-box;
        padding: 11px 14px;
        border-radius: 10px;
        border: 1px solid #d6d0c4;
        background: #fffdfb;
        color: #18181b;
        font-size: 14px;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .glp-input:focus {
        outline: none;
        border-color: #991b1b;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(153, 27, 27, 0.12);
      }
      .glp-toggle-pw {
        position: absolute;
        right: 10px;
        border: 0;
        background: transparent;
        color: #57534e;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        padding: 4px 6px;
      }
      .glp-alert {
        padding: 11px 14px;
        border-radius: 10px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        font-size: 13.5px;
        font-weight: 500;
        margin-bottom: 16px;
      }
      .glp-submit {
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
        box-shadow: 0 10px 22px rgba(136, 19, 19, 0.24);
        transition: transform 0.12s ease, filter 0.15s ease;
      }
      .glp-submit:hover:not(:disabled) {
        filter: brightness(1.05);
        transform: translateY(-1px);
      }
      .glp-submit:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .glp-footer {
        margin-top: 20px;
        padding-top: 16px;
        border-top: 1px solid #efeae2;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        font-size: 13px;
        color: #57534e;
      }
      .glp-footer a {
        color: #991b1b;
        font-weight: 600;
        text-decoration: none;
      }
      .glp-footer a:hover {
        text-decoration: underline;
      }
    `;
    document.head.appendChild(style);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (role === 'student') {
        const { data } = await api.post('/auth/student/login', { identifier, password });
        loginSuccess(data.token, data.user);
        navigate('/student');
      } else {
        const { data } = await api.post('/auth/warden/login', {
          email,
          password,
          wardenSecretKey,
        });
        loginSuccess(data.token, data.user);
        navigate('/warden');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setError('');
  };

  return (
    <section className="glp-shell" aria-label="Portal sign in">
      <aside className="glp-media">
        <img
          src={campusSrc}
          alt="Galgotias College of Engineering and Technology campus"
          onError={() => {
            if (campusSrc !== FALLBACK_CAMPUS_IMAGE) setCampusSrc(FALLBACK_CAMPUS_IMAGE);
          }}
        />

        <div className="glp-media-inner">
          <span className="glp-badge">Galgotias Hostel Portal</span>
          <h1>Dual-Gate Residence Access.</h1>
          <p>
            Sign in to submit Home Leave or Night Outpass requests, coordinate parent verification,
            and issue tamper-proof digital gate passes.
          </p>
        </div>

        <div className="glp-pillars">
          <div className="glp-pillar">
            <strong>Gate 1</strong>
            <span>Parent Email &amp; WhatsApp</span>
          </div>
          <div className="glp-pillar">
            <strong>Gate 2</strong>
            <span>Warden Queue Approval</span>
          </div>
          <div className="glp-pillar">
            <strong>Live ID</strong>
            <span>Guard Authenticity Check</span>
          </div>
        </div>
      </aside>

      <div className="glp-pane">
        <div className="glp-card">
          <div className="glp-eyebrow">Greater Noida Residence</div>
          <h2 className="glp-title">Portal Sign In</h2>
          <p className="glp-subtitle">Select your role to continue to your workspace.</p>

          <div className="glp-tabs" role="tablist" aria-label="Account role">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'student'}
              className="glp-tab"
              onClick={() => switchRole('student')}
            >
              Student
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'warden'}
              className="glp-tab"
              onClick={() => switchRole('warden')}
            >
              Warden
            </button>
          </div>

          {error && (
            <div className="glp-alert" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="glp-form">
            {role === 'student' ? (
              <div className="glp-field">
                <label htmlFor="student-identifier">Admission Number or Email</label>
                <input
                  id="student-identifier"
                  name="studentIdentifier"
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="e.g. 24SCSE101001"
                  className="glp-input"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
            ) : (
              <div className="glp-field">
                <label htmlFor="warden-email">Warden Email</label>
                <input
                  id="warden-email"
                  name="wardenEmail"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="warden.hostel@galgotias.edu.in"
                  className="glp-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            )}

            <div className="glp-field">
              <label htmlFor="portal-password">Password</label>
              <div className="glp-input-wrap">
                <input
                  id="portal-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  className="glp-input"
                  style={{ paddingRight: 64 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="glp-toggle-pw"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {role === 'warden' && (
              <div className="glp-field">
                <label htmlFor="warden-secret-key">Warden Secret Key</label>
                <input
                  id="warden-secret-key"
                  name="wardenSecretKey"
                  type="password"
                  autoComplete="off"
                  required
                  placeholder="Enter institutional key"
                  className="glp-input"
                  value={wardenSecretKey}
                  onChange={(e) => setWardenSecretKey(e.target.value)}
                />
              </div>
            )}

            <button type="submit" className="glp-submit" disabled={submitting}>
              {submitting
                ? 'Signing in...'
                : `Sign in as ${role === 'warden' ? 'Warden' : 'Student'}`}
            </button>
          </form>

          <div className="glp-footer">
            {role === 'student' ? (
              <>
                <span>New hosteler?</span>
                <Link to="/register">Self-Register Here →</Link>
              </>
            ) : (
              <>
                <span>Gate security check?</span>
                <Link to="/verify-gate">Verify Pass ID →</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}