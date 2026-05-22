const dotenv = require("dotenv");
const QRCode = require("qrcode");
const axios = require("axios");

dotenv.config();

// =========================
// 🎨 PROFESSIONAL TEMPLATE
// =========================
const baseTemplate = (content) => `
<div style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 0;">

        <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;">
          
          <!-- HEADER -->
          <tr>
            <td style="padding:20px 30px;border-bottom:1px solid #e5e7eb;">
              <h2 style="margin:0;color:#111;font-size:18px;">
                Live<span style="color:#7c3aed;">Eventkt</span>
              </h2>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:30px;color:#374151;font-size:14px;line-height:1.6;">
              ${content}
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="padding:20px 30px;background:#f9fafb;border-top:1px solid #e5e7eb;">
              <p style="margin:0;font-size:12px;color:#6b7280;">
                Regards,<br/>
                <strong>LiveEventkt Team</strong>
              </p>

              <p style="margin-top:10px;font-size:11px;color:#9ca3af;">
                This is an automated email. Please do not reply directly.<br/>
                © ${new Date().getFullYear()} LiveEventkt. All rights reserved.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</div>
`;

// =========================
// 📤 COMMON SEND FUNCTION
// =========================
const sendMail = async ({ to, subject, html }) => {
  try {

    console.log("🚀 Sending Mail To:", to);

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          email: process.env.MAIL_SENDER,
          name: "LiveEventkt",
        },

        to: [
          {
            email: to,
          },
        ],

        subject,
        htmlContent: html,
      },
      {
        headers: {
          accept: "application/json",
          "api-key": process.env.BREVO_API_KEY,
          "content-type": "application/json",
        },
      }
    );

    console.log("✅ Mail Sent Successfully");

    return true;

  } catch (err) {

    console.log(
      "❌ Mail Error:",
      err?.response?.data || err.message
    );

    return false;
  }
};

// =========================
// 🔐 OTP EMAIL
// =========================
exports.sendOtpMail = async (receiverEmail, otp, purpose) => {

  const html = baseTemplate(`
    <p>Hello,</p>

    <p>Please use the verification code below to complete your <b>${purpose.replace("_"," ")}</b> process.</p>

    <div style="text-align:center;margin:30px 0;">
      <span style="
        font-size:26px;
        letter-spacing:6px;
        font-weight:bold;
        color:#111;
        padding:12px 20px;
        border:1px solid #e5e7eb;
        border-radius:6px;
        display:inline-block;
      ">
        ${otp}
      </span>
    </div>

    <p style="font-size:13px;color:#6b7280;">
      This code is valid for 5 minutes.
    </p>

    <p style="font-size:12px;color:#9ca3af;">
      If you did not request this, please ignore this email.
    </p>
  `);

  return await sendMail({
    to: receiverEmail,
    subject: "Verification Code",
    html,
  });
};

// =========================
// 🎟 BOOKING CONFIRMATION
// =========================
exports.sendBookingMail = async (email, event, userName) => {

  const qrData = await QRCode.toDataURL(
    `Event: ${event.title} | ID: ${event._id}`
  );

  const html = baseTemplate(`
    <p>Hello <b>${userName}</b>,</p>

    <p>Your booking has been successfully confirmed.</p>

    <div style="margin:20px 0;">
      <strong>${event.title}</strong><br/>
      📍 ${event.location}<br/>
      📅 ${new Date(event.date).toDateString()}
    </div>

    <div style="text-align:center;margin:20px 0;">
      <img src="${qrData}" width="140" style="border:1px solid #e5e7eb;padding:10px;border-radius:6px;" />
    </div>

    <p style="font-size:13px;color:#6b7280;">
      Please present this QR code at the venue.
    </p>
  `);

  return await sendMail({
    to: email,
    subject: `Booking Confirmation - ${event.title}`,
    html,
  });
};

// =========================
// ❌ CANCEL EMAIL
// =========================
exports.sendCancelMail = async (email, event, userName) => {

  const html = baseTemplate(`
    <p>Hello <b>${userName}</b>,</p>

    <p>Your booking for <b>${event.title}</b> has been successfully cancelled.</p>

    <p style="font-size:13px;color:#6b7280;">
      If this was not initiated by you, please contact support immediately.
    </p>
  `);

  return await sendMail({
    to: email,
    subject: "Booking Cancelled",
    html,
  });
};

// =========================
// 📩 CONTACT AUTO REPLY
// =========================
exports.sendContactAutoReply = async (email, name) => {

  const html = baseTemplate(`
    <p>Hello ${name || "there"},</p>

    <p>Thank you for reaching out to LiveEventkt.</p>

    <p>We have received your message and our team will get back to you shortly.</p>

    <p style="font-size:13px;color:#6b7280;">
      We appreciate your patience.
    </p>
  `);

  return await sendMail({
    to: email,
    subject: "We’ve received your message",
    html,
  });
};

// =========================
// 📩 ADMIN NOTIFICATION
// =========================
exports.sendAdminNotification = async (
  firstName,
  lastName,
  email,
  phone,
  website,
  message
) => {

  const html = baseTemplate(`
    <p>You have received a new message from the contact form.</p>
    
    <div style="background-color: #ffffff; border: 1px solid #e5e7eb; padding: 15px; border-radius: 6px; margin-top: 15px;">
      <p><b>Name:</b> ${firstName || ""} ${lastName || ""}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>Phone:</b> ${phone || "N/A"}</p>
      <p><b>Website:</b> ${website || "N/A"}</p>
    </div>

    <h3 style="margin-top:20px;">Message:</h3>

    <div style="background:#f9fafb;padding:15px;border-left:4px solid #7c3aed;">
      ${message}
    </div>
  `);

  return await sendMail({
    to: process.env.MAIL_SENDER,
    subject: `New Contact Form Submission`,
    html,
  });
};

// =========================
// 🔑 PASSWORD RESET OTP
// =========================
exports.sendPasswordResetMail = async (email, otp, name) => {

  const html = baseTemplate(`
    <p>Hello ${name || ""},</p>

    <p>We received a request to reset your password. Please use the verification code below to securely set a new password.</p>

    <div style="text-align:center;margin:30px 0;">
      <span style="
        font-size:26px;
        letter-spacing:6px;
        font-weight:bold;
        color:#111;
        padding:12px 20px;
        border:1px solid #e5e7eb;
        border-radius:6px;
        display:inline-block;
      ">
        ${otp}
      </span>
    </div>

    <p style="font-size:13px;color:#6b7280;">
      This code will expire in 10 minutes.
    </p>

    <p style="font-size:12px;color:#9ca3af;">
      If you did not request a password reset, please ignore this email.
    </p>
  `);

  return await sendMail({
    to: email,
    subject: "Password Reset Verification Code",
    html,
  });
};