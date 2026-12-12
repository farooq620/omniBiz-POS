const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

async function sendOTPEmail(to, otp) {
  await transporter.sendMail({
    from: `"POS System" <${process.env.SMTP_USER}>`,
    to,
    subject: "Your Verification Code",
    html: `<p>Aapka verification code hai: <b>${otp}</b></p><p>Ye code 10 minute mein expire ho jayega.</p>`,
  });
}

async function sendAdminApprovalEmail(businessName, ownerName, ownerEmail, approvalToken) {
  const approveUrl = `${process.env.SERVER_URL}/api/auth/approve/${approvalToken}`;
  const rejectUrl = `${process.env.SERVER_URL}/api/auth/reject/${approvalToken}`;

  await transporter.sendMail({
    from: `"POS System" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    subject: `New Business Registration: ${businessName}`,
    html: `
      <h3>Naya business register hua hai</h3>
      <p><b>Business:</b> ${businessName}</p>
      <p><b>Owner:</b> ${ownerName} (${ownerEmail})</p>
      <p>
        <a href="${approveUrl}" style="background:#22c55e;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;margin-right:10px;">✅ Approve</a>
        <a href="${rejectUrl}" style="background:#ef4444;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;">❌ Reject</a>
      </p>
    `,
  });
}

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function sendContactNotification({ name, phone, email, message }) {
  await transporter.sendMail({
    from: `"OmniBiz Website" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL,
    replyTo: email,
    subject: `New website message from ${name}`,
    html: `<p><b>Name:</b> ${esc(name)}</p><p><b>Phone:</b> ${esc(phone)}</p><p><b>Email:</b> ${esc(email)}</p><p>${esc(message)}</p>`,
  });
}

async function sendApprovalResultEmail(to, approved) {
  await transporter.sendMail({
    from: `"POS System" <${process.env.SMTP_USER}>`,
    to,
    subject: approved ? "Your account has been approved" : "Your account request was rejected",
    html: approved
      ? `<p>Mubarak ho! Aapka account approve ho gaya hai. Ab aap login kar sakte hain.</p>`
      : `<p>Maazrat, aapka account request approve nahi hua.</p>`,
  });
}

module.exports = { sendOTPEmail, sendAdminApprovalEmail, sendApprovalResultEmail, sendContactNotification };