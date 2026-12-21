const normalizePhoneForWa = (rawPhone = '') => {
  const digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  return digits;
};

const buildWhatsAppLink = (phone, message) => {
  const normalized = normalizePhoneForWa(phone);
  const encodedText = encodeURIComponent(message);
  if (!normalized) {
    return `https://wa.me/?text=${encodedText}`;
  }
  return `https://wa.me/${normalized}?text=${encodedText}`;
};

const buildParentWhatsAppLinks = ({ leave, verifyUrl }) => {
  const snap = leave.contactSnapshot;
  const typeLabel = leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (after 8 PM)';
  const text = [
    `Galgotias Hostel Leave Request (${leave.passId})`,
    `Student: ${snap.studentName} (${snap.admissionNumber})`,
    `Room: ${snap.hostelBlock || ''} ${snap.roomNumber || ''}`.trim(),
    `Type: ${typeLabel}`,
    `Destination: ${leave.destination}`,
    `Approve/Reject (1-tap, 24h): ${verifyUrl}`,
  ].join('\n');

  return {
    primaryWhatsAppUrl: buildWhatsAppLink(snap.primaryParentMobile, text),
    secondaryWhatsAppUrl: buildWhatsAppLink(snap.secondaryParentMobile, text),
  };
};

module.exports = {
  normalizePhoneForWa,
  buildWhatsAppLink,
  buildParentWhatsAppLinks,
};