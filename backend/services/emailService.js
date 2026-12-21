// const nodemailer = require('nodemailer');

// let transporter;

// const getTransporter = () => {
//   if (transporter) return transporter;

//   const port = Number(process.env.EMAIL_PORT) || 587;
//   transporter = nodemailer.createTransport({
//     host: process.env.EMAIL_HOST || 'smtp.gmail.com',
//     port,
//     secure: port === 465,
//     auth: {
//       user: process.env.EMAIL_USER,
//       pass: process.env.EMAIL_PASS,
//     },
//     connectionTimeout: 10000,
//     greetingTimeout: 10000,
//     socketTimeout: 15000,
//   });

//   return transporter;
// };

// const parseFromHeader = (rawFrom) => {
//   const fallbackEmail = process.env.EMAIL_USER || 'shivamsingh933434@gmail.com';
//   if (!rawFrom) return { name: 'Galgotias Hostel Warden', email: fallbackEmail };

//   const match = rawFrom.match(/^(.*)<([^>]+)>$/);
//   if (match) {
//     return { name: match[1].trim().replace(/^"|"$/g, ''), email: match[2].trim() };
//   }
//   return { name: 'Galgotias Hostel Warden', email: rawFrom.trim() };
// };

// const formatDateTime = (dateVal) =>
//   new Date(dateVal).toLocaleString('en-IN', {
//     timeZone: 'Asia/Kolkata',
//     dateStyle: 'medium',
//     timeStyle: 'short',
//   });

// const formatLeaveType = (leaveType) =>
//   leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (After 8:00 PM)';

// const sendViaBrevoApi = async ({ to, subject, html }) => {
//   const sender = parseFromHeader(process.env.EMAIL_FROM);
//   const res = await fetch('https://api.brevo.com/v3/smtp/email', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'api-key': process.env.BREVO_API_KEY,
//     },
//     body: JSON.stringify({
//       sender,
//       to: [{ email: to }],
//       subject,
//       htmlContent: html,
//     }),
//   });

//   if (!res.ok) {
//     const body = await res.text();
//     throw new Error(`Brevo API ${res.status}: ${body}`);
//   }

//   const data = await res.json();
//   return { sent: true, provider: 'brevo', messageId: data.messageId || null };
// };

// const sendMailSafe = async (mailOptions) => {
//   if (process.env.BREVO_API_KEY) {
//     try {
//       return await sendViaBrevoApi(mailOptions);
//     } catch (error) {
//       console.error('[EmailService] Brevo send failed:', error.message);
//       return { sent: false, provider: 'brevo', error: error.message };
//     }
//   }

//   if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
//     console.warn('[EmailService] Skipped send: EMAIL_USER or EMAIL_PASS not configured.');
//     return { skipped: true };
//   }

//   try {
//     const info = await getTransporter().sendMail({
//       from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
//       ...mailOptions,
//     });
//     return { sent: true, provider: 'smtp', messageId: info.messageId };
//   } catch (error) {
//     transporter = null;
//     console.error('[EmailService] Failed to send email:', error.message);
//     return { sent: false, provider: 'smtp', error: error.message };
//   }
// };

// // Stage 1: Notify Primary Parent immediately after submission
// const sendParentApprovalEmail = async ({ leave, verifyUrl }) => {
//   const snap = leave.contactSnapshot;
//   const html = `
//     <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F172A; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
//       <div style="background: #0F172A; color: #FFFFFF; padding: 18px 24px;">
//         <h2 style="margin: 0; font-size: 18px;">Galgotias Hostel — Parent Approval Required</h2>
//         <p style="margin: 4px 0 0; font-size: 13px; color: #CBD5E1;">Pass ID: ${leave.passId}</p>
//       </div>
//       <div style="padding: 24px; background: #FFFFFF;">
//         <p style="margin-top: 0;">Dear ${snap.fatherName || 'Parent / Guardian'},</p>
//         <p>Your ward has submitted a <strong>${formatLeaveType(leave.leaveType)}</strong> request. Please review and respond using the link below (valid for 24 hours, single use).</p>
//         <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 16px 0;">
//           <tr><td style="padding: 6px 0; color: #64748B;">Student</td><td style="padding: 6px 0; font-weight: 600;">${snap.studentName} (${snap.admissionNumber})</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Hostel & Room</td><td style="padding: 6px 0;">${snap.hostelBlock || ''} — ${snap.roomNumber || ''}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Destination</td><td style="padding: 6px 0;">${leave.destination}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Reason</td><td style="padding: 6px 0;">${leave.reason}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Departure</td><td style="padding: 6px 0;">${formatDateTime(leave.departureAt)}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Expected Return</td><td style="padding: 6px 0;">${formatDateTime(leave.expectedReturnAt)}</td></tr>
//         </table>
//         <div style="margin: 24px 0;">
//           <a href="${verifyUrl}" style="display: inline-block; background: #0F766E; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 6px; font-weight: 600;">Review & Approve / Reject</a>
//         </div>
//         <p style="font-size: 12px; color: #64748B;">If the button doesn't open, copy this link: ${verifyUrl}</p>
//       </div>
//     </div>
//   `;

//   return sendMailSafe({
//     to: snap.primaryParentEmail,
//     subject: `[Action Required] ${formatLeaveType(leave.leaveType)} — ${snap.studentName} (${leave.passId})`,
//     html,
//   });
// };

// // Stage 2: Notify Warden immediately AFTER Parent approves
// const sendWardenApprovalEmail = async ({ leave, verifyUrl }) => {
//   const snap = leave.contactSnapshot;
//   const wardenEmail = process.env.WARDEN_EMAIL;
//   if (!wardenEmail) return { skipped: true };

//   const html = `
//     <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F172A; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
//       <div style="background: #1E293B; color: #FFFFFF; padding: 18px 24px;">
//         <h2 style="margin: 0; font-size: 18px;">Warden Final Approval Required — Parent Verified</h2>
//         <p style="margin: 4px 0 0; font-size: 13px; color: #CBD5E1;">Pass ID: ${leave.passId}</p>
//       </div>
//       <div style="padding: 24px; background: #FFFFFF;">
//         <p style="margin-top: 0; color: #0F766E; font-weight: 600;">Parent Verified ✓ (${formatDateTime(leave.parentApproval.decidedAt || new Date())})</p>
//         <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 16px 0;">
//           <tr><td style="padding: 6px 0; color: #64748B;">Student</td><td style="padding: 6px 0; font-weight: 600;">${snap.studentName} (${snap.admissionNumber})</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Room</td><td style="padding: 6px 0;">${snap.hostelBlock || ''} — ${snap.roomNumber || ''}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Student Mobile</td><td style="padding: 6px 0;">${snap.studentMobile || 'N/A'}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Father / Guardian</td><td style="padding: 6px 0;">${snap.fatherName || 'N/A'}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Parent Email</td><td style="padding: 6px 0;">${snap.primaryParentEmail || 'N/A'}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Parent Numbers</td><td style="padding: 6px 0;">${snap.primaryParentMobile || ''} / ${snap.secondaryParentMobile || ''}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Leave Type</td><td style="padding: 6px 0;">${formatLeaveType(leave.leaveType)}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Destination</td><td style="padding: 6px 0;">${leave.destination}</td></tr>
//           <tr><td style="padding: 6px 0; color: #64748B;">Schedule</td><td style="padding: 6px 0;">${formatDateTime(leave.departureAt)} → ${formatDateTime(leave.expectedReturnAt)}</td></tr>
//         </table>
//         <div style="margin: 24px 0;">
//           <a href="${verifyUrl}" style="display: inline-block; background: #0F172A; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 6px; font-weight: 600;">Open Warden Approval Link</a>
//         </div>
//       </div>
//     </div>
//   `;

//   return sendMailSafe({
//     to: wardenEmail,
//     subject: `[Warden Gate] Parent Verified — ${snap.studentName} (${leave.passId})`,
//     html,
//   });
// };

// // Stage 3: Notify Student on final approval or rejection
// const sendStudentFinalDecisionEmail = async ({ leave, studentEmail }) => {
//   const snap = leave.contactSnapshot;
//   const approved = leave.overallStatus === 'approved';
//   const passUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-gate/${leave.passId}`;

//   const html = `
//     <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F172A; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
//       <div style="background: ${approved ? '#0F766E' : '#B91C1C'}; color: #FFFFFF; padding: 18px 24px;">
//         <h2 style="margin: 0; font-size: 18px;">${approved ? 'Gate Pass Approved ✓' : 'Leave Request Rejected'}</h2>
//         <p style="margin: 4px 0 0; font-size: 13px;">Pass ID: ${leave.passId}</p>
//       </div>
//       <div style="padding: 24px; background: #FFFFFF;">
//         <p style="margin-top: 0;">Hello ${snap.studentName},</p>
//         <p>Your <strong>${formatLeaveType(leave.leaveType)}</strong> request to <strong>${leave.destination}</strong> has been <strong>${approved ? 'APPROVED' : 'REJECTED'}</strong>.</p>
//         ${leave.wardenApproval?.remarks ? `<p><strong>Warden Remarks:</strong> ${leave.wardenApproval.remarks}</p>` : ''}
//         ${leave.parentApproval?.status === 'rejected' && leave.parentApproval?.remarks ? `<p><strong>Parent Remarks:</strong> ${leave.parentApproval.remarks}</p>` : ''}
//         ${approved ? `<p><a href="${passUrl}" style="display: inline-block; background: #0F172A; color: #FFFFFF; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">View Official Gate Pass</a></p>` : ''}
//       </div>
//     </div>
//   `;

//   return sendMailSafe({
//     to: studentEmail,
//     subject: `${approved ? 'Approved' : 'Rejected'}: ${formatLeaveType(leave.leaveType)} (${leave.passId})`,
//     html,
//   });
// };

// module.exports = {
//   sendParentApprovalEmail,
//   sendWardenApprovalEmail,
//   sendStudentFinalDecisionEmail,
// };

const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;

  const port = Number(process.env.EMAIL_PORT) || 587;
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  return transporter;
};

const parseFromHeader = (rawFrom) => {
  const fallbackEmail = process.env.EMAIL_USER || 'shivamsingh933434@gmail.com';
  if (!rawFrom) return { name: 'Galgotias Hostel Warden', email: fallbackEmail };

  const match = rawFrom.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim().replace(/^"|"$/g, ''), email: match[2].trim() };
  }
  return { name: 'Galgotias Hostel Warden', email: rawFrom.trim() };
};

const formatDateTime = (dateVal) =>
  new Date(dateVal).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const formatLeaveType = (leaveType) =>
  leaveType === 'home_leave' ? 'Home Leave' : 'Night Outpass (After 8:00 PM)';

const sendViaAppsScript = async ({ to, subject, html }) => {
  const sender = parseFromHeader(process.env.EMAIL_FROM);
  const res = await fetch(process.env.GAS_EMAIL_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to,
      subject,
      html,
      senderName: sender.name || 'Galgotias Hostel Warden',
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Apps Script ${res.status}: ${body}`);
  }

  const data = await res.json().catch(() => ({}));
  if (data && data.ok === false) {
    throw new Error(`Apps Script error: ${data.error || 'Unknown failure'}`);
  }

  return { sent: true, provider: 'gas' };
};

const sendViaBrevoApi = async ({ to, subject, html }) => {
  const sender = parseFromHeader(process.env.EMAIL_FROM);
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo API ${res.status}: ${body}`);
  }

  const data = await res.json();
  return { sent: true, provider: 'brevo', messageId: data.messageId || null };
};

const sendMailSafe = async (mailOptions) => {
  if (process.env.GAS_EMAIL_WEBHOOK_URL) {
    try {
      return await sendViaAppsScript(mailOptions);
    } catch (error) {
      console.error('[EmailService] Apps Script send failed:', error.message);
      return { sent: false, provider: 'gas', error: error.message };
    }
  }

  if (process.env.BREVO_API_KEY) {
    try {
      return await sendViaBrevoApi(mailOptions);
    } catch (error) {
      console.error('[EmailService] Brevo send failed:', error.message);
      return { sent: false, provider: 'brevo', error: error.message };
    }
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[EmailService] Skipped send: EMAIL_USER or EMAIL_PASS not configured.');
    return { skipped: true };
  }

  try {
    const info = await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      ...mailOptions,
    });
    return { sent: true, provider: 'smtp', messageId: info.messageId };
  } catch (error) {
    transporter = null;
    console.error('[EmailService] Failed to send email:', error.message);
    return { sent: false, provider: 'smtp', error: error.message };
  }
};

// Stage 1: Notify Primary Parent immediately after submission
const sendParentApprovalEmail = async ({ leave, verifyUrl }) => {
  const snap = leave.contactSnapshot;
  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F172A; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
      <div style="background: #0F172A; color: #FFFFFF; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">Galgotias Hostel — Parent Approval Required</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #CBD5E1;">Pass ID: ${leave.passId}</p>
      </div>
      <div style="padding: 24px; background: #FFFFFF;">
        <p style="margin-top: 0;">Dear ${snap.fatherName || 'Parent / Guardian'},</p>
        <p>Your ward has submitted a <strong>${formatLeaveType(leave.leaveType)}</strong> request. Please review and respond using the link below (valid for 24 hours, single use).</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 16px 0;">
          <tr><td style="padding: 6px 0; color: #64748B;">Student</td><td style="padding: 6px 0; font-weight: 600;">${snap.studentName} (${snap.admissionNumber})</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Hostel & Room</td><td style="padding: 6px 0;">${snap.hostelBlock || ''} — ${snap.roomNumber || ''}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Destination</td><td style="padding: 6px 0;">${leave.destination}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Reason</td><td style="padding: 6px 0;">${leave.reason}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Departure</td><td style="padding: 6px 0;">${formatDateTime(leave.departureAt)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Expected Return</td><td style="padding: 6px 0;">${formatDateTime(leave.expectedReturnAt)}</td></tr>
        </table>
        <div style="margin: 24px 0;">
          <a href="${verifyUrl}" style="display: inline-block; background: #0F766E; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 6px; font-weight: 600;">Review & Approve / Reject</a>
        </div>
        <p style="font-size: 12px; color: #64748B;">If the button doesn't open, copy this link: ${verifyUrl}</p>
      </div>
    </div>
  `;

  return sendMailSafe({
    to: snap.primaryParentEmail,
    subject: `[Action Required] ${formatLeaveType(leave.leaveType)} — ${snap.studentName} (${leave.passId})`,
    html,
  });
};

// Stage 2: Notify Warden immediately AFTER Parent approves
const sendWardenApprovalEmail = async ({ leave, verifyUrl }) => {
  const snap = leave.contactSnapshot;
  const wardenEmail = process.env.WARDEN_EMAIL;
  if (!wardenEmail) return { skipped: true };

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F172A; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
      <div style="background: #1E293B; color: #FFFFFF; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">Warden Final Approval Required — Parent Verified</h2>
        <p style="margin: 4px 0 0; font-size: 13px; color: #CBD5E1;">Pass ID: ${leave.passId}</p>
      </div>
      <div style="padding: 24px; background: #FFFFFF;">
        <p style="margin-top: 0; color: #0F766E; font-weight: 600;">Parent Verified ✓ (${formatDateTime(leave.parentApproval.decidedAt || new Date())})</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin: 16px 0;">
          <tr><td style="padding: 6px 0; color: #64748B;">Student</td><td style="padding: 6px 0; font-weight: 600;">${snap.studentName} (${snap.admissionNumber})</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Room</td><td style="padding: 6px 0;">${snap.hostelBlock || ''} — ${snap.roomNumber || ''}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Student Mobile</td><td style="padding: 6px 0;">${snap.studentMobile || 'N/A'}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Father / Guardian</td><td style="padding: 6px 0;">${snap.fatherName || 'N/A'}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Parent Email</td><td style="padding: 6px 0;">${snap.primaryParentEmail || 'N/A'}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Parent Numbers</td><td style="padding: 6px 0;">${snap.primaryParentMobile || ''} / ${snap.secondaryParentMobile || ''}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Leave Type</td><td style="padding: 6px 0;">${formatLeaveType(leave.leaveType)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Destination</td><td style="padding: 6px 0;">${leave.destination}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Schedule</td><td style="padding: 6px 0;">${formatDateTime(leave.departureAt)} → ${formatDateTime(leave.expectedReturnAt)}</td></tr>
        </table>
        <div style="margin: 24px 0;">
          <a href="${verifyUrl}" style="display: inline-block; background: #0F172A; color: #FFFFFF; text-decoration: none; padding: 12px 20px; border-radius: 6px; font-weight: 600;">Open Warden Approval Link</a>
        </div>
      </div>
    </div>
  `;

  return sendMailSafe({
    to: wardenEmail,
    subject: `[Warden Gate] Parent Verified — ${snap.studentName} (${leave.passId})`,
    html,
  });
};

// Stage 3: Notify Student on final approval or rejection
const sendStudentFinalDecisionEmail = async ({ leave, studentEmail }) => {
  const snap = leave.contactSnapshot;
  const approved = leave.overallStatus === 'approved';
  const passUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-gate/${leave.passId}`;

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0F172A; border: 1px solid #E2E8F0; border-radius: 8px; overflow: hidden;">
      <div style="background: ${approved ? '#0F766E' : '#B91C1C'}; color: #FFFFFF; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">${approved ? 'Gate Pass Approved ✓' : 'Leave Request Rejected'}</h2>
        <p style="margin: 4px 0 0; font-size: 13px;">Pass ID: ${leave.passId}</p>
      </div>
      <div style="padding: 24px; background: #FFFFFF;">
        <p style="margin-top: 0;">Hello ${snap.studentName},</p>
        <p>Your <strong>${formatLeaveType(leave.leaveType)}</strong> request to <strong>${leave.destination}</strong> has been <strong>${approved ? 'APPROVED' : 'REJECTED'}</strong>.</p>
        ${leave.wardenApproval?.remarks ? `<p><strong>Warden Remarks:</strong> ${leave.wardenApproval.remarks}</p>` : ''}
        ${leave.parentApproval?.status === 'rejected' && leave.parentApproval?.remarks ? `<p><strong>Parent Remarks:</strong> ${leave.parentApproval.remarks}</p>` : ''}
        ${approved ? `<p><a href="${passUrl}" style="display: inline-block; background: #0F172A; color: #FFFFFF; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">View Official Gate Pass</a></p>` : ''}
      </div>
    </div>
  `;

  return sendMailSafe({
    to: studentEmail,
    subject: `${approved ? 'Approved' : 'Rejected'}: ${formatLeaveType(leave.leaveType)} (${leave.passId})`,
    html,
  });
};

module.exports = {
  sendParentApprovalEmail,
  sendWardenApprovalEmail,
  sendStudentFinalDecisionEmail,
};