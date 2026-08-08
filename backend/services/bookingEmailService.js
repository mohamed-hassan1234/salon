const nodemailer = require('nodemailer');

let transporter;
let warnedAboutMissingConfig = false;

const getTimezone = () => process.env.BOOKING_TIMEZONE || 'Africa/Nairobi';

const getTransporter = () => {
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    if (!warnedAboutMissingConfig) {
      console.warn('Email notifications disabled: MAIL_USER and MAIL_PASS must be set.');
      warnedAboutMissingConfig = true;
    }
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  return transporter;
};

const formatDateTime = (date) => new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: getTimezone(),
  timeZoneName: 'short',
}).format(new Date(date));

const formatSlots = (slots = []) => {
  if (!slots.length) {
    return 'No open times are available for that day right now. Please choose another day.';
  }

  return slots.map((slot) => `- ${formatDateTime(slot)}`).join('\n');
};

const getServiceName = (booking) => {
  const service = booking.serviceProduct;
  if (!service) {
    return 'your beauty service';
  }

  return service.title || service.somaliName || 'your beauty service';
};

const getWebsiteUrl = () => (process.env.WEBSITE_URL || process.env.CLIENT_URL || 'https://salon.elivateict.com').replace(/\/$/, '');
const getBookingUrl = () => `${getWebsiteUrl()}/my-bookings`;

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const buildBookingLines = (booking) => [
  `Customer: ${booking.customerDetails?.fullName || 'Customer'}`,
  `Service: ${getServiceName(booking)}`,
  `Date and time: ${formatDateTime(booking.bookingDate)}`,
  `Location: ${booking.location}`,
  `Phone: ${booking.customerDetails?.phoneNumber || 'Not provided'}`,
  `Email: ${booking.customerDetails?.email || 'Not provided'}`,
];

const buildDetailRows = (booking) => [
  ['Customer', booking.customerDetails?.fullName || 'Customer'],
  ['Service', getServiceName(booking)],
  ['Date & time', formatDateTime(booking.bookingDate)],
  ['Location', booking.location],
  ['Phone', booking.customerDetails?.phoneNumber || 'Not provided'],
  ['Email', booking.customerDetails?.email || 'Not provided'],
].map(([label, value]) => `
  <tr>
    <td style="padding:12px 0;color:#8a7a6d;font-size:13px;border-bottom:1px solid #f1e4d8;">${escapeHtml(label)}</td>
    <td style="padding:12px 0;color:#2c2c2c;font-size:14px;font-weight:700;text-align:right;border-bottom:1px solid #f1e4d8;">${escapeHtml(value)}</td>
  </tr>
`).join('');

const buildSlotCards = (slots = []) => {
  if (!slots.length) {
    return `
      <div style="margin-top:14px;padding:14px 16px;border-radius:14px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;font-size:14px;line-height:1.6;">
        No open times are available for that day right now. Please choose another day on the website.
      </div>
    `;
  }

  return `
    <div style="margin-top:14px;">
      ${slots.map((slot) => `
        <a href="${escapeHtml(getWebsiteUrl())}" style="display:block;text-decoration:none;margin:8px 0;padding:13px 15px;border-radius:14px;background:#ffffff;border:1px solid #ead8c8;color:#2c2c2c;font-size:14px;font-weight:700;box-shadow:0 6px 18px rgba(44,44,44,0.05);">
          ${escapeHtml(formatDateTime(slot))}
        </a>
      `).join('')}
    </div>
  `;
};

const buildEmailHtml = ({ eyebrow, title, intro, booking, tone = 'gold', slots, showSlots = false }) => {
  const colors = {
    gold: { accent: '#d4a373', deep: '#2c2c2c', soft: '#faf8f5' },
    green: { accent: '#059669', deep: '#1f3d35', soft: '#ecfdf5' },
    red: { accent: '#dc2626', deep: '#3f1d1d', soft: '#fef2f2' },
    blue: { accent: '#2563eb', deep: '#1e2c4f', soft: '#eff6ff' },
  }[tone] || { accent: '#d4a373', deep: '#2c2c2c', soft: '#faf8f5' };

  const safeWebsiteUrl = escapeHtml(getWebsiteUrl());
  const safeBookingUrl = escapeHtml(getBookingUrl());

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>
          @keyframes glow {
            0%, 100% { box-shadow: 0 18px 42px rgba(44,44,44,0.10); }
            50% { box-shadow: 0 24px 54px rgba(212,163,115,0.22); }
          }
          .beauty-card { animation: glow 4s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) { .beauty-card { animation: none !important; } }
        </style>
      </head>
      <body style="margin:0;padding:0;background:#f6f1eb;font-family:Arial,Helvetica,sans-serif;color:#2c2c2c;">
        <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(intro)}</div>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f1eb;padding:28px 12px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" class="beauty-card" style="max-width:640px;background:#ffffff;border-radius:22px;overflow:hidden;border:1px solid #ead8c8;">
                <tr>
                  <td style="padding:28px;background:${colors.soft};border-bottom:1px solid #ead8c8;">
                    <div style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${colors.accent};">${escapeHtml(eyebrow)}</div>
                    <h1 style="margin:10px 0 0;font-family:Georgia,serif;font-size:31px;line-height:1.08;color:${colors.deep};">${escapeHtml(title)}</h1>
                    <p style="margin:14px 0 0;color:#695b50;font-size:15px;line-height:1.7;">${escapeHtml(intro)}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:26px 28px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      ${buildDetailRows(booking)}
                    </table>

                    ${showSlots ? `
                      <div style="margin-top:24px;padding:18px;border-radius:18px;background:#faf8f5;border:1px solid #ead8c8;">
                        <div style="font-family:Georgia,serif;font-size:22px;font-weight:700;color:#2c2c2c;">Available replacement times</div>
                        <p style="margin:8px 0 0;color:#695b50;font-size:14px;line-height:1.6;">The cancelled time has been removed from this list. Choose one of these open times or pick another day on the website.</p>
                        ${buildSlotCards(slots)}
                      </div>
                    ` : ''}

                    <div style="margin-top:26px;text-align:center;">
                      <a href="${safeBookingUrl}" style="display:inline-block;background:${colors.accent};color:#ffffff;text-decoration:none;font-weight:800;font-size:14px;padding:14px 22px;border-radius:999px;">Open Beauty Salon website</a>
                      <div style="margin-top:12px;font-size:12px;color:#8a7a6d;">Website: <a href="${safeWebsiteUrl}" style="color:${colors.accent};">${safeWebsiteUrl}</a></div>
                    </div>
                  </td>
                </tr>
              </table>
              <div style="max-width:640px;margin:16px auto 0;color:#9a8b80;font-size:12px;line-height:1.5;text-align:center;">
                Sent by ${escapeHtml(process.env.MAIL_FROM_NAME || 'Beauty Salon')}. Please arrive on time for confirmed appointments.
              </div>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
};

const sendMail = async ({ to, subject, text, html }) => {
  const mailer = getTransporter();
  if (!mailer || !to) {
    return false;
  }

  await mailer.sendMail({
    from: `"${process.env.MAIL_FROM_NAME || 'Beauty Salon'}" <${process.env.MAIL_USER}>`,
    replyTo: process.env.MAIL_REPLY_TO || process.env.MAIL_USER,
    to,
    subject,
    text,
    html,
  });

  return true;
};

const sendMailSafely = async (message) => {
  try {
    return await sendMail(message);
  } catch (error) {
    console.error(`Email failed: ${message.subject}`, error.message);
    return false;
  }
};

const getAdminEmail = () => process.env.ADMIN_EMAIL || process.env.MAIL_USER;

const sendBookingCreatedEmails = async (booking) => {
  const details = buildBookingLines(booking).join('\n');
  const customerEmail = booking.customerDetails?.email;
  const customerIntro = 'We received your booking request. The admin will review it and confirm if the time is available.';

  await Promise.all([
    sendMailSafely({
      to: customerEmail,
      subject: 'We received your Beauty Salon booking request',
      text: `Hello ${booking.customerDetails?.fullName || 'customer'},\n\n${customerIntro}\n\n${details}\n\nWebsite: ${getWebsiteUrl()}\n\nThank you,\nBeauty Salon`,
      html: buildEmailHtml({
        eyebrow: 'Request received',
        title: 'Your booking request is with us',
        intro: customerIntro,
        booking,
        tone: 'gold',
      }),
    }),
    sendMailSafely({
      to: getAdminEmail(),
      subject: 'New Beauty Salon booking request',
      text: `A customer created a new booking request.\n\n${details}\n\nPlease approve or cancel it from the admin dashboard.\n\nWebsite: ${getWebsiteUrl()}`,
      html: buildEmailHtml({
        eyebrow: 'Admin notice',
        title: 'New booking request',
        intro: 'A customer created a new booking request. Please approve or cancel it from the admin dashboard.',
        booking,
        tone: 'blue',
      }),
    }),
  ]);
};

const sendBookingConfirmedEmails = async (booking) => {
  const details = buildBookingLines(booking).join('\n');
  const customerEmail = booking.customerDetails?.email;
  const customerIntro = 'Your booking has been accepted. Please come on time.';

  await Promise.all([
    sendMailSafely({
      to: customerEmail,
      subject: 'Your Beauty Salon booking is confirmed',
      text: `Hello ${booking.customerDetails?.fullName || 'customer'},\n\n${customerIntro}\n\n${details}\n\nWebsite: ${getWebsiteUrl()}\n\nThank you,\nBeauty Salon`,
      html: buildEmailHtml({
        eyebrow: 'Confirmed',
        title: 'Your appointment is accepted',
        intro: customerIntro,
        booking,
        tone: 'green',
      }),
    }),
    sendMailSafely({
      to: getAdminEmail(),
      subject: 'Booking confirmed',
      text: `This booking is now confirmed.\n\n${details}\n\nWebsite: ${getWebsiteUrl()}`,
      html: buildEmailHtml({
        eyebrow: 'Confirmed',
        title: 'Booking confirmed',
        intro: 'This booking is now confirmed.',
        booking,
        tone: 'green',
      }),
    }),
  ]);
};

const sendBookingCancelledEmails = async (booking, availableSlots = [], reason) => {
  const details = buildBookingLines(booking).join('\n');
  const slotsText = formatSlots(availableSlots);
  const customerEmail = booking.customerDetails?.email;
  const cancellationReason = reason || 'That time is no longer available because another customer was confirmed first.';

  await Promise.all([
    sendMailSafely({
      to: customerEmail,
      subject: 'Your Beauty Salon booking was cancelled',
      text: `Hello ${booking.customerDetails?.fullName || 'customer'},\n\nYour booking was cancelled. ${cancellationReason}\n\nCancelled booking:\n${details}\n\nAvailable times you can book:\n${slotsText}\n\nWebsite: ${getWebsiteUrl()}\n\nThank you,\nBeauty Salon`,
      html: buildEmailHtml({
        eyebrow: 'Booking cancelled',
        title: 'Please choose a new appointment time',
        intro: `Your booking was cancelled. ${cancellationReason}`,
        booking,
        tone: 'red',
        slots: availableSlots,
        showSlots: true,
      }),
    }),
    sendMailSafely({
      to: getAdminEmail(),
      subject: 'Booking cancelled',
      text: `A booking was cancelled.\n\nReason: ${cancellationReason}\n\n${details}\n\nAvailable times shown to customer:\n${slotsText}\n\nWebsite: ${getWebsiteUrl()}`,
      html: buildEmailHtml({
        eyebrow: 'Cancelled',
        title: 'Booking cancelled',
        intro: `Reason: ${cancellationReason}`,
        booking,
        tone: 'red',
        slots: availableSlots,
        showSlots: true,
      }),
    }),
  ]);
};

const sendBookingReminderEmails = async (booking) => {
  const details = buildBookingLines(booking).join('\n');
  const customerEmail = booking.customerDetails?.email;
  const customerIntro = 'This is a reminder that your booking is coming soon. Please come on time.';

  await Promise.all([
    sendMailSafely({
      to: customerEmail,
      subject: 'Reminder: your Beauty Salon appointment is coming soon',
      text: `Hello ${booking.customerDetails?.fullName || 'customer'},\n\n${customerIntro}\n\n${details}\n\nWebsite: ${getWebsiteUrl()}\n\nThank you,\nBeauty Salon`,
      html: buildEmailHtml({
        eyebrow: 'Reminder',
        title: 'Your appointment is coming soon',
        intro: customerIntro,
        booking,
        tone: 'gold',
      }),
    }),
    sendMailSafely({
      to: getAdminEmail(),
      subject: 'Reminder: customer appointment is coming soon',
      text: `A confirmed customer booking is coming soon.\n\n${details}\n\nWebsite: ${getWebsiteUrl()}`,
      html: buildEmailHtml({
        eyebrow: 'Admin reminder',
        title: 'Customer appointment is coming soon',
        intro: 'A confirmed customer booking is coming soon.',
        booking,
        tone: 'gold',
      }),
    }),
  ]);
};

module.exports = {
  formatDateTime,
  sendBookingCancelledEmails,
  sendBookingConfirmedEmails,
  sendBookingCreatedEmails,
  sendBookingReminderEmails,
};
