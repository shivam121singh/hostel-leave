import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../api/axios';

export default function StudentRegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    admissionNumber: '',
    email: '',
    password: '',
    courseBranch: '',
    yearSemester: '',
    hostelBlock: '',
    roomNumber: '',
    studentMobile: '',
    fatherName: '',
    motherName: '',
    primaryEmail: '',
    primaryMobile: '',
    secondaryMobile: '',
    permanentAddress: '',
    permanentCity: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const id = 'galgotias-student-register-styles';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      .gsr-page {
        min-height: calc(100vh - 64px);
        background:
          radial-gradient(circle at top right, rgba(153, 27, 27, 0.05), transparent 42%),
          #faf8f5;
        color: #18181b;
        font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
        padding: 36px 24px 64px;
      }
      .gsr-container {
        max-width: 880px;
        margin: 0 auto;
      }
      .gsr-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 24px;
      }
      .gsr-eyebrow {
        display: inline-block;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #991b1b;
        margin-bottom: 6px;
      }
      .gsr-title {
        margin: 0;
        font-family: 'Georgia', 'Times New Roman', serif;
        font-size: clamp(1.75rem, 2.8vw, 2.3rem);
        color: #141112;
        letter-spacing: -0.02em;
      }
      .gsr-subtitle {
        margin: 6px 0 0;
        font-size: 14px;
        color: #57534e;
      }
      .gsr-back-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 15px;
        border-radius: 10px;
        background: #ffffff;
        border: 1px solid #d6d0c4;
        color: #292524;
        font-size: 13.5px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.15s ease;
      }
      .gsr-back-btn:hover {
        background: #f3efe8;
        border-color: #a8a29e;
      }
      .gsr-card {
        background: #ffffff;
        border: 1px solid #e7e2da;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 18px 42px rgba(24, 24, 27, 0.06);
      }
      .gsr-card-accent {
        height: 4px;
        background: linear-gradient(90deg, #991b1b 0%, #d4af37 55%, #141112 100%);
      }
      .gsr-card-body {
        padding: 30px 32px 34px;
      }
      @media (max-width: 640px) {
        .gsr-card-body { padding: 22px 18px 26px; }
      }
      .gsr-alert-error {
        padding: 12px 15px;
        border-radius: 10px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        font-size: 13.5px;
        margin-bottom: 20px;
      }
      .gsr-section {
        margin-bottom: 28px;
      }
      .gsr-section-head {
        display: flex;
        align-items: center;
        gap: 12px;
        padding-bottom: 12px;
        margin-bottom: 18px;
        border-bottom: 1px solid #efeae2;
      }
      .gsr-step {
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
      .gsr-section-title {
        margin: 0;
        font-family: 'Georgia', serif;
        font-size: 17px;
        color: #18181b;
      }
      .gsr-section-desc {
        margin: 2px 0 0;
        font-size: 12.5px;
        color: #78716c;
      }
      .gsr-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 15px 18px;
      }
      @media (max-width: 640px) {
        .gsr-grid { grid-template-columns: 1fr; }
      }
      .gsr-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .gsr-field-full {
        grid-column: 1 / -1;
      }
      .gsr-field label {
        font-size: 12.5px;
        font-weight: 600;
        color: #292524;
      }
      .gsr-req {
        color: #991b1b;
      }
      .gsr-input {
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
      .gsr-input:focus {
        outline: none;
        border-color: #991b1b;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(153, 27, 27, 0.12);
      }
      .gsr-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 14px;
        padding-top: 20px;
        border-top: 1px solid #efeae2;
      }
      .gsr-login-link {
        font-size: 13.5px;
        color: #57534e;
      }
      .gsr-login-link a {
        color: #991b1b;
        font-weight: 600;
        text-decoration: none;
      }
      .gsr-login-link a:hover {
        text-decoration: underline;
      }
      .gsr-submit {
        padding: 12px 26px;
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
      .gsr-submit:hover:not(:disabled) {
        filter: brightness(1.05);
        transform: translateY(-1px);
      }
      .gsr-submit:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .gsr-result {
        text-align: center;
        padding: 16px 8px;
      }
      .gsr-status-pill {
        display: inline-block;
        padding: 5px 12px;
        border-radius: 999px;
        background: #fef3c7;
        color: #92400e;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        margin-bottom: 14px;
      }
      .gsr-wa-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 12px 20px;
        border-radius: 10px;
        background: #166534;
        color: #ffffff;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
        margin-top: 10px;
      }
    `;
    document.head.appendChild(style);
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        fullName: form.fullName,
        admissionNumber: form.admissionNumber,
        email: form.email,
        password: form.password,
        courseBranch: form.courseBranch,
        yearSemester: form.yearSemester,
        hostelBlock: form.hostelBlock,
        roomNumber: form.roomNumber,
        studentMobile: form.studentMobile,
        parentDetails: {
          fatherName: form.fatherName,
          motherName: form.motherName,
          primaryEmail: form.primaryEmail,
          primaryMobile: form.primaryMobile,
          secondaryMobile: form.secondaryMobile,
          permanentAddress: form.permanentAddress,
          permanentCity: form.permanentCity,
        },
      };

      const { data } = await axios.post('/auth/student/register', payload);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="gsr-page">
        <div className="gsr-container" style={{ maxWidth: 560 }}>
          <div className="gsr-card">
            <div className="gsr-card-accent" />
            <div className="gsr-card-body gsr-result">
              <span className="gsr-status-pill">
                Status: {result.registrationStatus || 'pending'}
              </span>
              <h2 className="gsr-title" style={{ fontSize: 26, marginBottom: 10 }}>
                Registration Submitted
              </h2>
              <p style={{ color: '#57534e', fontSize: 14.5, margin: '0 0 16px' }}>
                {result.message}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
                {result.parentWhatsAppUrl && (
                  <a
                    href={result.parentWhatsAppUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="gsr-wa-btn"
                  >
                    Send Confirmation Link to Parent (WhatsApp)
                  </a>
                )}
                <Link to="/login" className="gsr-back-btn" style={{ marginTop: 6 }}>
                  ← Back to Login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="gsr-page">
      <div className="gsr-container">
        <div className="gsr-header">
          <div>
            <span className="gsr-eyebrow">New Hosteler Registration</span>
            <h1 className="gsr-title">Student Self-Registration</h1>
            <p className="gsr-subtitle">
              Galgotias Hostel Portal · Parent details lock securely after Warden approval.
            </p>
          </div>
          <Link to="/login" className="gsr-back-btn">
            ← Back to Login
          </Link>
        </div>

        <div className="gsr-card">
          <div className="gsr-card-accent" />
          <div className="gsr-card-body">
            {error && (
              <div className="gsr-alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="gsr-section">
                <div className="gsr-section-head">
                  <div className="gsr-step">1</div>
                  <div>
                    <h2 className="gsr-section-title">Student Information</h2>
                    <p className="gsr-section-desc">
                      Your academic identity and hostel room details.
                    </p>
                  </div>
                </div>

                <div className="gsr-grid">
                  <div className="gsr-field">
                    <label>
                      Full Name <span className="gsr-req">*</span>
                    </label>
                    <input
                      className="gsr-input"
                      name="fullName"
                      placeholder="Enter your full name"
                      required
                      value={form.fullName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>
                      Admission Number <span className="gsr-req">*</span>
                    </label>
                    <input
                      className="gsr-input"
                      name="admissionNumber"
                      placeholder="e.g., 24SCSE101001"
                      required
                      value={form.admissionNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>
                      Student Email <span className="gsr-req">*</span>
                    </label>
                    <input
                      className="gsr-input"
                      name="email"
                      type="email"
                      placeholder="student@galgotias.edu.in"
                      required
                      value={form.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>
                      Create Password (min 6 chars) <span className="gsr-req">*</span>
                    </label>
                    <input
                      className="gsr-input"
                      name="password"
                      type="password"
                      placeholder="At least 6 characters"
                      minLength={6}
                      required
                      value={form.password}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>Course / Branch</label>
                    <input
                      className="gsr-input"
                      name="courseBranch"
                      placeholder="e.g., B.Tech CSE"
                      value={form.courseBranch}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>Year / Semester</label>
                    <input
                      className="gsr-input"
                      name="yearSemester"
                      placeholder="e.g., 2nd Year / Sem 4"
                      value={form.yearSemester}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>Hostel Block</label>
                    <input
                      className="gsr-input"
                      name="hostelBlock"
                      placeholder="e.g., Block A"
                      value={form.hostelBlock}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>Room Number</label>
                    <input
                      className="gsr-input"
                      name="roomNumber"
                      placeholder="e.g., A-304"
                      value={form.roomNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>Student Mobile Number</label>
                    <input
                      className="gsr-input"
                      name="studentMobile"
                      placeholder="10-digit mobile number"
                      value={form.studentMobile}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="gsr-section">
                <div className="gsr-section-head">
                  <div className="gsr-step">2</div>
                  <div>
                    <h2 className="gsr-section-title">Parent / Guardian Details</h2>
                    <p className="gsr-section-desc">
                      Will be locked after Warden approval for dual-gate leave verification.
                    </p>
                  </div>
                </div>

                <div className="gsr-grid">
                  <div className="gsr-field">
                    <label>Father&apos;s / Guardian&apos;s Name</label>
                    <input
                      className="gsr-input"
                      name="fatherName"
                      placeholder="Father's or guardian's name"
                      value={form.fatherName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>Mother&apos;s Name</label>
                    <input
                      className="gsr-input"
                      name="motherName"
                      placeholder="Mother's name"
                      value={form.motherName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>
                      Primary Parent Email <span className="gsr-req">*</span>
                    </label>
                    <input
                      className="gsr-input"
                      name="primaryEmail"
                      type="email"
                      placeholder="parent@email.com"
                      required
                      value={form.primaryEmail}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>
                      Primary Parent Mobile <span className="gsr-req">*</span>
                    </label>
                    <input
                      className="gsr-input"
                      name="primaryMobile"
                      placeholder="WhatsApp / calling number"
                      required
                      value={form.primaryMobile}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>Secondary Parent Mobile</label>
                    <input
                      className="gsr-input"
                      name="secondaryMobile"
                      placeholder="Alternate mobile number"
                      value={form.secondaryMobile}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field">
                    <label>City</label>
                    <input
                      className="gsr-input"
                      name="permanentCity"
                      placeholder="Permanent city"
                      value={form.permanentCity}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="gsr-field gsr-field-full">
                    <label>Permanent Address</label>
                    <input
                      className="gsr-input"
                      name="permanentAddress"
                      placeholder="House no., street, city, state, PIN"
                      value={form.permanentAddress}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div className="gsr-footer">
                <span className="gsr-login-link">
                  Already registered? <Link to="/login">Login here</Link>
                </span>
                <button type="submit" className="gsr-submit" disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}