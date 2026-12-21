import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const initialForm = {
  fullName: '',
  courseBranch: '',
  yearSemester: '',
  admissionNumber: '',
  hostelBlock: '',
  roomNumber: '',
  email: '',
  studentMobile: '',
  photoUrl: '',
  password: '',
  parentDetails: {
    fatherName: '',
    motherName: '',
    primaryEmail: '',
    primaryMobile: '',
    secondaryMobile: '',
    permanentAddress: '',
    permanentCity: '',
  },
};

export default function RegisterStudent() {
  const [form, setForm] = useState(initialForm);
  const [success, setSuccess] = useState('');
  const [initialPassword, setInitialPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const id = 'galgotias-register-styles';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      .grs-page {
        min-height: calc(100vh - 64px);
        background:
          radial-gradient(circle at top right, rgba(153, 27, 27, 0.05), transparent 40%),
          #faf8f5;
        color: #18181b;
        font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
        padding: 36px 24px 64px;
      }
      .grs-container {
        max-width: 920px;
        margin: 0 auto;
      }
      .grs-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 24px;
      }
      .grs-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #991b1b;
        margin-bottom: 6px;
      }
      .grs-title {
        margin: 0;
        font-family: 'Georgia', 'Times New Roman', serif;
        font-size: clamp(1.75rem, 2.8vw, 2.35rem);
        color: #141112;
        letter-spacing: -0.02em;
      }
      .grs-subtitle {
        margin: 6px 0 0;
        font-size: 14px;
        color: #57534e;
      }
      .grs-back-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 16px;
        border-radius: 10px;
        background: #ffffff;
        border: 1px solid #d6d0c4;
        color: #292524;
        font-size: 13.5px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.15s ease;
      }
      .grs-back-btn:hover {
        background: #f3efe8;
        border-color: #a8a29e;
      }
      .grs-card {
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 20px 45px rgba(24, 24, 27, 0.06);
      }
      .grs-card-accent {
        height: 4px;
        background: linear-gradient(90deg, #991b1b 0%, #d4af37 55%, #141112 100%);
      }
      .grs-card-body {
        padding: 30px 32px 34px;
      }
      @media (max-width: 640px) {
        .grs-card-body { padding: 22px 18px 26px; }
      }
      .grs-alert-success {
        padding: 14px 16px;
        border-radius: 12px;
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        color: #166534;
        font-size: 14px;
        margin-bottom: 22px;
      }
      .grs-pwd-box {
        margin-top: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
        padding: 10px 14px;
        border-radius: 9px;
        background: #ffffff;
        border: 1px solid #86efac;
        color: #14532d;
      }
      .grs-pwd-box code {
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.04em;
      }
      .grs-copy-btn {
        border: 1px solid #166534;
        background: #166534;
        color: #ffffff;
        border-radius: 7px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .grs-alert-error {
        padding: 12px 16px;
        border-radius: 12px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        font-size: 14px;
        margin-bottom: 22px;
      }
      .grs-section {
        margin-bottom: 28px;
      }
      .grs-section-head {
        display: flex;
        align-items: center;
        gap: 12px;
        padding-bottom: 12px;
        margin-bottom: 18px;
        border-bottom: 1px solid #efeae2;
      }
      .grs-step {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        background: #991b1b;
        color: #f5d88c;
        display: grid;
        place-items: center;
        font-family: 'Georgia', serif;
        font-weight: 700;
        font-size: 14px;
        flex-shrink: 0;
      }
      .grs-section-title {
        margin: 0;
        font-family: 'Georgia', serif;
        font-size: 17px;
        color: #18181b;
      }
      .grs-section-desc {
        margin: 2px 0 0;
        font-size: 12.5px;
        color: #78716c;
      }
      .grs-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px 18px;
      }
      @media (max-width: 640px) {
        .grs-grid { grid-template-columns: 1fr; }
      }
      .grs-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .grs-field-full {
        grid-column: 1 / -1;
      }
      .grs-field label {
        font-size: 12.5px;
        font-weight: 600;
        color: #292524;
      }
      .grs-req {
        color: #991b1b;
      }
      .grs-input, .grs-textarea {
        width: 100%;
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
      .grs-input:focus, .grs-textarea:focus {
        outline: none;
        border-color: #991b1b;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(153, 27, 27, 0.12);
      }
      .grs-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 14px;
        padding-top: 20px;
        border-top: 1px solid #efeae2;
      }
      .grs-lock-note {
        font-size: 12.5px;
        color: #57534e;
      }
      .grs-submit {
        padding: 12px 24px;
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
      .grs-submit:hover:not(:disabled) {
        filter: brightness(1.05);
        transform: translateY(-1px);
      }
      .grs-submit:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
    `;
    document.head.appendChild(style);
  }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setParent = (key, value) =>
    setForm((prev) => ({
      ...prev,
      parentDetails: { ...prev.parentDetails, [key]: value },
    }));

  const handleCopyPassword = async () => {
    try {
      await navigator.clipboard.writeText(initialPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard fallback ignored
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setInitialPassword('');
    setCopied(false);
    setSubmitting(true);

    try {
      const { data } = await api.post('/warden/students', form);
      setSuccess(data.message || 'Student pre-registered successfully.');
      if (data.initialPassword) {
        setInitialPassword(data.initialPassword);
      }
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grs-page">
      <div className="grs-container">
        <div className="grs-header">
          <div>
            <span className="grs-eyebrow">Warden Administration</span>
            <h1 className="grs-title">Pre-Register Student</h1>
            <p className="grs-subtitle">
              Parent and guardian records saved here are locked and cannot be edited by the student.
            </p>
          </div>
          <Link to="/warden" className="grs-back-btn">
            ← Back to Approvals
          </Link>
        </div>

        <div className="grs-card">
          <div className="grs-card-accent" />
          <div className="grs-card-body">
            {success && (
              <div className="grs-alert-success" role="status">
                <strong>{success}</strong>
                {initialPassword && (
                  <div className="grs-pwd-box">
                    <span>
                      Temporary Password: <code>{initialPassword}</code>
                    </span>
                    <button type="button" className="grs-copy-btn" onClick={handleCopyPassword}>
                      {copied ? 'Copied!' : 'Copy Password'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="grs-alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grs-section">
                <div className="grs-section-head">
                  <div className="grs-step">1</div>
                  <div>
                    <h2 className="grs-section-title">Academic &amp; Hostel Identity</h2>
                    <p className="grs-section-desc">
                      Core student details used for login and digital gate passes.
                    </p>
                  </div>
                </div>

                <div className="grs-grid">
                  <div className="grs-field">
                    <label>
                      Full Name <span className="grs-req">*</span>
                    </label>
                    <input
                      className="grs-input"
                      required
                      placeholder="Student full name"
                      value={form.fullName}
                      onChange={(e) => setField('fullName', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>
                      Admission Number <span className="grs-req">*</span>
                    </label>
                    <input
                      className="grs-input"
                      required
                      placeholder="e.g. 24SCSE101001"
                      value={form.admissionNumber}
                      onChange={(e) => setField('admissionNumber', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Course &amp; Branch</label>
                    <input
                      className="grs-input"
                      placeholder="e.g. B.Tech CSE"
                      value={form.courseBranch}
                      onChange={(e) => setField('courseBranch', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Year / Semester</label>
                    <input
                      className="grs-input"
                      placeholder="e.g. 2nd Year / Sem 4"
                      value={form.yearSemester}
                      onChange={(e) => setField('yearSemester', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Hostel Block</label>
                    <input
                      className="grs-input"
                      placeholder="e.g. Block A"
                      value={form.hostelBlock}
                      onChange={(e) => setField('hostelBlock', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Room Number</label>
                    <input
                      className="grs-input"
                      placeholder="e.g. A-304"
                      value={form.roomNumber}
                      onChange={(e) => setField('roomNumber', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>
                      Student Email <span className="grs-req">*</span>
                    </label>
                    <input
                      className="grs-input"
                      type="email"
                      required
                      placeholder="student@galgotias.edu.in"
                      value={form.email}
                      onChange={(e) => setField('email', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Student Mobile</label>
                    <input
                      className="grs-input"
                      placeholder="10-digit mobile number"
                      value={form.studentMobile}
                      onChange={(e) => setField('studentMobile', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Student Photo URL (Optional)</label>
                    <input
                      className="grs-input"
                      placeholder="https://..."
                      value={form.photoUrl}
                      onChange={(e) => setField('photoUrl', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Initial Password (blank = auto-generate)</label>
                    <input
                      className="grs-input"
                      type="text"
                      placeholder="Leave empty to auto-generate"
                      value={form.password}
                      onChange={(e) => setField('password', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="grs-section">
                <div className="grs-section-head">
                  <div className="grs-step">2</div>
                  <div>
                    <h2 className="grs-section-title">Locked Parent / Guardian Details</h2>
                    <p className="grs-section-desc">
                      Used automatically for Gate 1 leave approvals via email and WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="grs-grid">
                  <div className="grs-field">
                    <label>
                      Father&apos;s / Primary Guardian Name <span className="grs-req">*</span>
                    </label>
                    <input
                      className="grs-input"
                      required
                      value={form.parentDetails.fatherName}
                      onChange={(e) => setParent('fatherName', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Mother&apos;s / Secondary Guardian Name</label>
                    <input
                      className="grs-input"
                      value={form.parentDetails.motherName}
                      onChange={(e) => setParent('motherName', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>
                      Primary Parent Email ID <span className="grs-req">*</span>
                    </label>
                    <input
                      className="grs-input"
                      type="email"
                      required
                      value={form.parentDetails.primaryEmail}
                      onChange={(e) => setParent('primaryEmail', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>
                      Primary Parent Mobile / WhatsApp <span className="grs-req">*</span>
                    </label>
                    <input
                      className="grs-input"
                      required
                      value={form.parentDetails.primaryMobile}
                      onChange={(e) => setParent('primaryMobile', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>
                      Secondary Parent Mobile <span className="grs-req">*</span>
                    </label>
                    <input
                      className="grs-input"
                      required
                      value={form.parentDetails.secondaryMobile}
                      onChange={(e) => setParent('secondaryMobile', e.target.value)}
                    />
                  </div>
                  <div className="grs-field">
                    <label>Permanent City</label>
                    <input
                      className="grs-input"
                      value={form.parentDetails.permanentCity}
                      onChange={(e) => setParent('permanentCity', e.target.value)}
                    />
                  </div>
                  <div className="grs-field grs-field-full">
                    <label>Permanent Home Address</label>
                    <textarea
                      className="grs-textarea"
                      rows={2}
                      placeholder="House no., street, city, state, PIN"
                      value={form.parentDetails.permanentAddress}
                      onChange={(e) => setParent('permanentAddress', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="grs-footer">
                <span className="grs-lock-note">
                  Fields marked <span className="grs-req">*</span> are required.
                </span>
                <button type="submit" className="grs-submit" disabled={submitting}>
                  {submitting ? 'Registering...' : 'Save & Lock Student Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}