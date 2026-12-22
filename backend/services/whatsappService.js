const twilio = require('twilio');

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

// Server-side WhatsApp sender via Twilio Sandbox
const sendWhatsAppViaTwilio = async ({ to, body }) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+17372508034';

  if (!accountSid || !authToken) {
    console.warn('[WhatsApp] Skipped: TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN missing.');
    return { skipped: true };
  }

  const normalized = normalizePhoneForWa(to);
  if (!normalized) {
    return { skipped: true, reason: 'missing_phone' };
  }

  const client = twilio(accountSid, authToken);
  const message = await client.messages.create({
    from,
    to: `whatsapp:+${normalized}`,
    body,
  });

  return { sent: true, provider: 'twilio', sid: message.sid };
};

// Stage 1: Send parent approval link strictly from backend via Twilio
const sendParentApprovalWhatsApp = async ({ leave, verifyUrl }) => {
  const snap = leave.contactSnapshot;
  const typeLabel = leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (after 8 PM)';
  const body = [
    `Galgotias Hostel Leave Request (${leave.passId})`,
    `Student: ${snap.studentName} (${snap.admissionNumber})`,
    `Room: ${snap.hostelBlock || ''} ${snap.roomNumber || ''}`.trim(),
    `Type: ${typeLabel}`,
    `Destination: ${leave.destination}`,
    `Approve/Reject (24h single-use link): ${verifyUrl}`,
  ].join('\n');

  return sendWhatsAppViaTwilio({
    to: snap.primaryParentMobile,
    body,
  });
};

// Stage 2: Send warden approval link strictly from backend via Twilio
const sendWardenApprovalWhatsApp = async ({ leave, verifyUrl }) => {
  const wardenPhone = process.env.WARDEN_WHATSAPP_NUMBER || '';
  if (!wardenPhone) return { skipped: true, reason: 'missing_warden_phone' };

  const snap = leave.contactSnapshot;
  const typeLabel = leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (after 8 PM)';
  const body = [
    `[Parent Verified] Galgotias Hostel Leave (${leave.passId})`,
    `Student: ${snap.studentName} (${snap.admissionNumber})`,
    `Room: ${snap.hostelBlock || ''} ${snap.roomNumber || ''}`.trim(),
    `Type: ${typeLabel}`,
    `Destination: ${leave.destination}`,
    `Warden Approval Link: ${verifyUrl}`,
  ].join('\n');

  return sendWhatsAppViaTwilio({
    to: wardenPhone,
    body,
  });
};

// Safe client-side reminder only (NO approval token exposed)
const buildParentWhatsAppLinks = ({ leave }) => {
  const snap = leave.contactSnapshot;
  const typeLabel = leave.leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (after 8 PM)';
  const text = [
    `Galgotias Hostel Leave Request (${leave.passId})`,
    `Student: ${snap.studentName} (${snap.admissionNumber})`,
    `Room: ${snap.hostelBlock || ''} ${snap.roomNumber || ''}`.trim(),
    `Type: ${typeLabel}`,
    `Destination: ${leave.destination}`,
    `Please check your registered email (${snap.primaryParentEmail}) or WhatsApp from the hostel portal for the official approval link.`,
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
  sendWhatsAppViaTwilio,
  sendParentApprovalWhatsApp,
  sendWardenApprovalWhatsApp,
  buildParentWhatsAppLinks,
  buildWardenWhatsAppLink,
};