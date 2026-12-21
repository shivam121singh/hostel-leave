export default function StatusBadge({ status }) {
  const map = {
    approved: { label: 'Approved ✓', cls: 'badge-approved' },
    pending_parent: { label: 'Pending Parent', cls: 'badge-pending' },
    pending_warden: { label: 'Parent Verified ✓ · Pending Warden', cls: 'badge-pending' },
    rejected: { label: 'Rejected', cls: 'badge-rejected' },
  };
  const cfg = map[status] || { label: status, cls: 'badge-pending' };
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}