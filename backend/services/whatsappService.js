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
    `Approve/Reject (24h link): ${verifyUrl}`,
  ].join('\n');

  return {
    primaryWhatsAppUrl: buildWhatsAppLink(snap.primaryParentMobile, text),
    secondaryWhatsAppUrl: buildWhatsAppLink(snap.secondaryParentMobile, text),
  };
};

// Stage 2: Build WhatsApp notification link for the Warden (reads WARDEN_WHATSAPP_NUMBER from Render)
const buildWardenWhatsAppLink = ({ leave, verifyUrl }) => {
  const wardenPhone = process.env.WARDEN_WHATSAPP_NUMBER || '';
  if (!wardenPhone) return null;

  const snap = leave.contactSnapshot;
  const typeLabel = leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (after 8 PM)';
  const text = [
    `[Parent Verified] Galgotias Hostel Leave (${leave.passId})`,
    `Student: ${snap.studentName} (${snap.admissionNumber})`,
    `Room: ${snap.hostelBlock || ''} ${snap.roomNumber || ''}`.trim(),
    `Type: ${typeLabel}`,
    `Destination: ${leave.destination}`,
    `Warden Approval Link: ${verifyUrl}`,
  ].join('\n');

  return buildWhatsAppLink(wardenPhone, text);
};

module.exports = {
  normalizePhoneForWa,
  buildWhatsAppLink,
  buildParentWhatsAppLinks,
  buildWardenWhatsAppLink,
};