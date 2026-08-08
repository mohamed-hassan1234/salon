const Booking = require('../models/Booking');
const { sendBookingReminderEmails } = require('./bookingEmailService');

const DEFAULT_REMINDER_LEAD_MINUTES = 60;
const DEFAULT_REMINDER_POLL_MS = 60 * 1000;

let reminderTimer;

const getLeadMinutes = () => Number(process.env.BOOKING_REMINDER_LEAD_MINUTES) || DEFAULT_REMINDER_LEAD_MINUTES;

const sendDueReminders = async () => {
  const now = new Date();
  const dueBefore = new Date(now.getTime() + getLeadMinutes() * 60 * 1000);

  const bookings = await Booking.find({
    status: 'Confirmed',
    bookingDate: { $gte: now, $lte: dueBefore },
    'emailNotifications.reminderSent': { $ne: true },
  })
    .populate('serviceProduct', 'title somaliName durationMinutes')
    .sort({ bookingDate: 1 })
    .limit(25);

  for (const booking of bookings) {
    await sendBookingReminderEmails(booking);
    await Booking.updateOne(
      { _id: booking._id, 'emailNotifications.reminderSent': { $ne: true } },
      {
        $set: {
          'emailNotifications.reminderSent': true,
          'emailNotifications.reminderSentAt': new Date(),
        },
      },
      { runValidators: false }
    );
  }
};

const startBookingReminderWorker = () => {
  if (reminderTimer) {
    return reminderTimer;
  }

  const pollMs = Number(process.env.BOOKING_REMINDER_POLL_MS) || DEFAULT_REMINDER_POLL_MS;
  reminderTimer = setInterval(() => {
    sendDueReminders().catch((error) => {
      console.error('Booking reminder worker failed:', error.message);
    });
  }, pollMs);

  sendDueReminders().catch((error) => {
    console.error('Booking reminder worker failed:', error.message);
  });

  return reminderTimer;
};

module.exports = {
  sendDueReminders,
  startBookingReminderWorker,
};
