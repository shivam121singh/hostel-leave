export default function GatePassCard({ pass, authentic = false }) {
  const formatDT = (val) =>
    val
      ? new Date(val).toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : '—';

  const typeLabel =
    pass.leaveType === 'home_leave' ? 'HOME LEAVE' : 'NIGHT OUTPASS (AFTER 8:00 PM)';

  return (
    <div
      className="card"
      style={{
        border: authentic ? '2px solid #0F766E' : '1px solid #CBD5E1',
        padding: 0,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          background: authentic ? '#0F172A' : '#475569',
          color: '#FFFFFF',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ fontSize: 11, letterSpacing: '0.08em', color: '#CBD5E1', fontWeight: 600 }}>
            GALGOTIAS HOSTEL · GREATER NOIDA
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>
            {authentic ? 'OFFICIAL DIGITAL GATE PASS' : 'PASS STATUS RECORD'}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: '#CBD5E1' }}>PASS ID</div>
          <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'monospace' }}>
            {pass.passId}
          </div>
        </div>
      </div>

      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          {pass.photoUrl ? (
            <img
              src={pass.photoUrl}
              alt={pass.studentName}
              style={{
                width: 72,
                height: 72,
                borderRadius: 10,
                objectFit: 'cover',
                border: '1px solid #E2E8F0',
              }}
            />
          ) : (
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 10,
                background: '#F1F5F9',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: 22,
                color: '#475569',
              }}
            >
              {(pass.studentName || 'S').charAt(0).toUpperCase()}
            </div>
          )}

          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{pass.studentName}</div>
            <div style={{ fontSize: 13, color: '#475569', marginTop: 2 }}>
              {pass.admissionNumber} · {pass.hostelBlock} {pass.roomNumber}
            </div>
            <div style={{ marginTop: 8 }}>
              <span className="badge badge-approved" style={{ background: '#F1F5F9', color: '#0F172A', borderColor: '#CBD5E1' }}>
                {typeLabel}
              </span>
            </div>
          </div>
        </div>

        <div
          className="grid-2"
          style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            padding: 14,
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          <div>
            <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>DESTINATION</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{pass.destination}</div>
          </div>
          <div>
            <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>STUDENT MOBILE</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{pass.studentMobile || '—'}</div>
          </div>
          <div>
            <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>DEPARTURE</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{formatDT(pass.departureAt)}</div>
          </div>
          <div>
            <div style={{ color: '#64748B', fontSize: 11, fontWeight: 600 }}>EXPECTED RETURN</div>
            <div style={{ fontWeight: 600, marginTop: 2 }}>{formatDT(pass.expectedReturnAt)}</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className={`badge ${pass.parentVerified ? 'badge-approved' : 'badge-pending'}`}>
              {pass.parentVerified ? 'Parent Verified ✓' : 'Parent Pending'}
            </span>
            <span className={`badge ${pass.wardenApproved ? 'badge-approved' : 'badge-pending'}`}>
              {pass.wardenApproved ? 'Warden Approved ✓' : 'Warden Pending'}
            </span>
          </div>

          {authentic && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.print()}
            >
              Print Pass
            </button>
          )}
        </div>
      </div>
    </div>
  );
}