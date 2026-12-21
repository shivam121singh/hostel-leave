import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';

const DEFAULT_CAMPUS_IMAGE = '/campus.jpg';
const FALLBACK_CAMPUS_IMAGE =
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1920&q=85';

export default function HomePage() {
  const [campusImg, setCampusImg] = useState(DEFAULT_CAMPUS_IMAGE);
  const [fullViewOpen, setFullViewOpen] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageError = () => {
    if (campusImg !== FALLBACK_CAMPUS_IMAGE) {
      setCampusImg(FALLBACK_CAMPUS_IMAGE);
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCampusImg(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={styles.page}>
      <header style={styles.nav}>
        <div style={styles.navInner}>
          <div style={styles.brand}>
            <span style={styles.crest}>G</span>
            <div>
              <div style={styles.brandTitle}>Galgotias Hostel Portal</div>
              <div style={styles.brandSub}>Greater Noida • Digital Residence System</div>
            </div>
          </div>

          <nav style={styles.navLinks}>
            <a href="#about" style={styles.navLink}>About</a>
            <a href="#workflow" style={styles.navLink}>How It Works</a>
            <a href="#access" style={styles.navLink}>Portal Access</a>
            <Link to="/verify-gate" style={styles.navLink}>Gate Verify</Link>
            <Link to="/login" style={styles.navCtaOutline}>Login</Link>
            <Link to="/register" style={styles.navCtaPrimary}>Register</Link>
          </nav>
        </div>
      </header>

      <section style={styles.hero}>
        <img
          src={campusImg}
          alt="Galgotias College of Engineering and Technology Campus"
          onError={handleImageError}
          style={styles.heroImage}
        />
        <div style={styles.heroOverlay} />

        <div style={styles.heroContent}>
          {/* <span style={styles.eyebrow}>EST. GREATER NOIDA • BOYS &amp; GIRLS HOSTELS</span> */}
          <h1 style={styles.heroTitle}>
             {/* Verified Leaves.  */}


 <br />
           
          </h1>
          <p style={styles.heroSubtitle}>
            One unified portal for Galgotias College hostelers, parents, wardens, and
            gate security—built around dual-gate verification and real-time digital passes.
          </p>

          <div style={styles.heroActions}>
            <Link to="/register" style={styles.btnPrimary}>
              Student Self-Registration
            </Link>
            <Link to="/login" style={styles.btnGlass}>
              Student / Warden Login
            </Link>
            <button
              type="button"
              onClick={() => setFullViewOpen(true)}
              style={styles.btnGhost}
            >
              View Full Campus Image
            </button>
          </div>

          <div style={styles.photoControls}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              style={{ display: 'none' }}
            />
            {/* <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={styles.uploadChip}
            >
              Upload Your College Photo
            </button> */}
            {/* <span style={styles.uploadHint}>
              Tip: Save your photo as <code>frontend/public/campus.jpg</code> to load it automatically.
            </span> */}
          </div>
        </div>
      </section>

      <section id="access" style={styles.section}>
        <div style={styles.container}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionKicker}>PORTAL ACCESS</span>
            <h2 style={styles.sectionTitle}>Everything You Need in One Place</h2>
            <p style={styles.sectionLead}>
              Choose your role below to register, sign in, manage hostel approvals, or verify an active gate pass.
            </p>
          </div>

          <div style={styles.cardGrid}>
            <div style={styles.card}>
              <div style={{ ...styles.cardTag, color: '#991b1b', background: '#fef2f2' }}>
                For Residents
              </div>
              <h3 style={styles.cardTitle}>Student Login</h3>
              <p style={styles.cardText}>
                Sign in using your Admission Number or registered email to apply for Home Leave, Night Outpass, and track live approval status.
              </p>
              <Link to="/login" style={styles.cardLink}>
                Open Student Login →
              </Link>
            </div>

            <div style={{ ...styles.card, borderTop: '3px solid #991b1b' }}>
              <div style={{ ...styles.cardTag, color: '#92400e', background: '#fffbeb' }}>
                New Hostelers
              </div>
              <h3 style={styles.cardTitle}>Self-Registration</h3>
              <p style={styles.cardText}>
                Create your hostel account with room and parent details. After parent confirmation and Warden approval, your parent details lock securely.
              </p>
              <Link to="/register" style={styles.cardLink}>
                Register as Student →
              </Link>
            </div>

            <div style={styles.card}>
              <div style={{ ...styles.cardTag, color: '#1e293b', background: '#f1f5f9' }}>
                Administration
              </div>
              <h3 style={styles.cardTitle}>Warden Portal</h3>
              <p style={styles.cardText}>
                Protected by role-based JWT and secret key. Review pending student registrations, view the full resident directory, and issue final pass approvals.
              </p>
              <Link to="/login" style={styles.cardLink}>
                Open Warden Login →
              </Link>
            </div>

            <div style={styles.card}>
              <div style={{ ...styles.cardTag, color: '#166534', background: '#f0fdf4' }}>
                Main Gate Security
              </div>
              <h3 style={styles.cardTitle}>Guard Pass Check</h3>
              <p style={styles.cardText}>
                Verify any Pass ID (e.g., <code>GU-LP-2026-XXXX</code>) directly against the live database to prevent fake screenshots or expired passes.
              </p>
              <Link to="/verify-gate" style={styles.cardLink}>
                Launch Gate Verifier →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="about" style={{ ...styles.section, background: '#111827', color: '#f9fafb' }}>
        <div style={styles.container}>
          <div style={styles.aboutGrid}>
            <div>
              <span style={{ ...styles.sectionKicker, color: '#d4af37' }}>ABOUT THE PLATFORM</span>
              <h2 style={{ ...styles.sectionTitle, color: '#ffffff', textAlign: 'left' }}>
                Designed for Accountability, Speed &amp; Parent Peace of Mind
              </h2>
              <p style={styles.aboutText}>
                The Galgotias Hostel Portal replaces manual paper registers and unverified phone calls with a structured digital workflow. Every leave request passes through two independent verification gates before a tamper-proof digital gate pass is generated.
              </p>
            </div>

            <div id="workflow" style={styles.stepsStack}>
              <div style={styles.stepCard}>
                <div style={styles.stepNum}>01</div>
                <div>
                  <h4 style={styles.stepTitle}>Parent Confirmation (Gate 1)</h4>
                  <p style={styles.stepDesc}>
                    When a student registers or requests leave, the locked primary parent receives a unique confirmation link via email or WhatsApp.
                  </p>
                </div>
              </div>

              <div style={styles.stepCard}>
                <div style={styles.stepNum}>02</div>
                <div>
                  <h4 style={styles.stepTitle}>Warden Final Approval (Gate 2)</h4>
                  <p style={styles.stepDesc}>
                    Only parent-confirmed requests enter the Warden’s active approval queue. Once approved, a unique digital Pass ID is issued.
                  </p>
                </div>
              </div>

              <div style={styles.stepCard}>
                <div style={styles.stepNum}>03</div>
                <div>
                  <h4 style={styles.stepTitle}>Live Gate Verification</h4>
                  <p style={styles.stepDesc}>
                    Security guards enter the Pass ID on the Gate Verify screen to pull real-time student details, dates, and live approval status.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {fullViewOpen && (
        <div style={styles.modalBackdrop} onClick={() => setFullViewOpen(false)}>
          <button
            type="button"
            onClick={() => setFullViewOpen(false)}
            style={styles.modalClose}
          >
            ✕ Close Full View
          </button>
          <img
            src={campusImg}
            alt="Galgotias Campus Full View"
            style={styles.modalImg}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <div>
            <strong>Galgotias Hostel Portal</strong>
            <div style={styles.footerSub}>
              Galgotias College of Engineering &amp; Technology, Greater Noida
            </div>
          </div>
          <div style={styles.footerLinks}>
            <Link to="/login" style={styles.footerLink}>Login</Link>
            <Link to="/register" style={styles.footerLink}>Register</Link>
            <Link to="/verify-gate" style={styles.footerLink}>Gate Verify</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const styles = {
  page: { fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", backgroundColor: '#fafaf9', color: '#1c1917', minHeight: '100vh', lineHeight: 1.6 },
  nav: { position: 'sticky', top: 0, zIndex: 40, backgroundColor: 'rgba(250, 250, 249, 0.92)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e7e5e4' },
  navInner: { maxWidth: 1200, margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 },
  brand: { display: 'flex', alignItems: 'center', gap: 12 },
  crest: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#991b1b', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: "'Georgia', serif", fontWeight: 700, fontSize: 20 },
  brandTitle: { fontWeight: 700, fontSize: 16, color: '#111827', lineHeight: 1.2 },
  brandSub: { fontSize: 12, color: '#78716c' },
  navLinks: { display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' },
  navLink: { textDecoration: 'none', color: '#44403c', fontSize: 14, fontWeight: 500 },
  navCtaOutline: { textDecoration: 'none', color: '#1c1917', fontSize: 14, fontWeight: 600, padding: '8px 16px', borderRadius: 8, border: '1px solid #d6d3d1', backgroundColor: '#fff' },
  navCtaPrimary: { textDecoration: 'none', color: '#fff', fontSize: 14, fontWeight: 600, padding: '8px 18px', borderRadius: 8, backgroundColor: '#991b1b' },


hero: { position: 'relative', minHeight: '88vh', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#111827' },
 hero: {
    position: 'relative',
    minHeight: '88vh',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#111827',
  },
  heroImage: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center 35%',
    filter: 'contrast(1.06) saturate(1.05)',
    transform: 'translateZ(0)',
    imageRendering: 'auto',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(to top, rgba(17,24,39,0.92) 0%, rgba(17,24,39,0.58) 45%, rgba(17,24,39,0.08) 100%)',
  },
  heroContent: { position: 'relative', zIndex: 2, maxWidth: 1120, width: '100%', padding: '140px 24px 44px', color: '#fff' },

  heroImage: { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' },
  heroOverlay: { position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(17,24,39,0.88) 0%, rgba(17,24,39,0.62) 55%, rgba(153,27,27,0.38) 100%)' },
  heroContent: { position: 'relative', zIndex: 2, maxWidth: 1120, width: '100%', padding: '72px 24px', color: '#fff' },
  eyebrow: { display: 'inline-block', fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', color: '#f3d27a', marginBottom: 16 },
  heroTitle: { fontFamily: "'Georgia', serif", fontSize: 'clamp(2.4rem, 5vw, 4.4rem)', lineHeight: 1.08, fontWeight: 700, margin: '0 0 20px', maxWidth: 760 },
  heroSubtitle: { fontSize: 'clamp(1rem, 1.5vw, 1.2rem)', color: 'rgba(255,255,255,0.88)', maxWidth: 620, margin: '0 0 32px' },
  heroActions: { display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 28 },
  btnPrimary: { textDecoration: 'none', backgroundColor: '#991b1b', color: '#fff', padding: '13px 26px', borderRadius: 10, fontWeight: 600, fontSize: 15, boxShadow: '0 10px 25px rgba(153,27,27,0.35)' },
  btnGlass: { textDecoration: 'none', backgroundColor: 'rgba(255,255,255,0.16)', color: '#fff', padding: '13px 26px', borderRadius: 10, fontWeight: 600, fontSize: 15, border: '1px solid rgba(255,255,255,0.32)', backdropFilter: 'blur(8px)' },
  btnGhost: { backgroundColor: 'transparent', color: '#f3d27a', padding: '13px 20px', borderRadius: 10, fontWeight: 600, fontSize: 14, border: '1px solid rgba(243,210,122,0.5)', cursor: 'pointer' },
  photoControls: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  uploadChip: { backgroundColor: 'rgba(0,0,0,0.45)', color: '#f5f5f4', border: '1px solid rgba(255,255,255,0.28)', padding: '6px 14px', borderRadius: 999, fontSize: 12, cursor: 'pointer' },
  uploadHint: { fontSize: 12, color: 'rgba(255,255,255,0.72)' },
  section: { padding: '84px 24px' },
  container: { maxWidth: 1160, margin: '0 auto' },
  sectionHeader: { textAlign: 'center', maxWidth: 680, margin: '0 auto 48px' },
  sectionKicker: { fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', color: '#991b1b', display: 'block', marginBottom: 8 },
  sectionTitle: { fontFamily: "'Georgia', serif", fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', margin: '0 0 12px', color: '#111827', lineHeight: 1.2 },
  sectionLead: { color: '#57534e', fontSize: 16, margin: 0 },
  cardGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 22 },
  card: { backgroundColor: '#fff', border: '1px solid #e7e5e4', borderRadius: 14, padding: 26, display: 'flex', flexDirection: 'column', boxShadow: '0 4px 18px rgba(0,0,0,0.03)' },
  cardTag: { alignSelf: 'flex-start', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '4px 10px', borderRadius: 999, marginBottom: 14 },
  cardTitle: { fontSize: 20, fontWeight: 700, margin: '0 0 10px', color: '#111827' },
  cardText: { fontSize: 14, color: '#57534e', margin: '0 0 20px', flexGrow: 1 },
  cardLink: { textDecoration: 'none', color: '#991b1b', fontWeight: 600, fontSize: 14 },
  aboutGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 48, alignItems: 'center' },
  aboutText: { color: '#d1d5db', fontSize: 16, lineHeight: 1.75 },
  stepsStack: { display: 'grid', gap: 18 },
  stepCard: { display: 'flex', gap: 18, padding: 20, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' },
  stepNum: { fontFamily: "'Georgia', serif", fontSize: 22, fontWeight: 700, color: '#d4af37', minWidth: 36 },
  stepTitle: { margin: '0 0 4px', fontSize: 16, color: '#fff' },
  stepDesc: { margin: 0, fontSize: 14, color: '#d1d5db' },
  modalBackdrop: { position: 'fixed', inset: 0, zIndex: 100, backgroundColor: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalClose: { position: 'fixed', top: 20, right: 24, backgroundColor: '#fff', color: '#111827', border: 'none', padding: '10px 18px', borderRadius: 999, fontWeight: 600, cursor: 'pointer' },
  modalImg: { maxWidth: '94vw', maxHeight: '88vh', borderRadius: 12, objectFit: 'contain', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' },
  footer: { backgroundColor: '#fff', borderTop: '1px solid #e7e5e4', padding: '28px 24px' },
  footerInner: { maxWidth: 1160, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 },
  footerSub: { fontSize: 13, color: '#78716c', marginTop: 2 },
  footerLinks: { display: 'flex', gap: 20 },
  footerLink: { textDecoration: 'none', color: '#44403c', fontSize: 14, fontWeight: 500 },
};