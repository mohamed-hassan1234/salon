const Booking = require('../models/Booking');

const DEFAULT_OPEN_TIME = '09:00';
const DEFAULT_CLOSE_TIME = '18:00';
const DEFAULT_SLOT_MINUTES = 30;
const DEFAULT_DURATION_MINUTES = 60;

const parseClockTime = (value, fallback) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value || '');
  if (!match) {
    return parseClockTime(fallback, DEFAULT_OPEN_TIME);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return parseClockTime(fallback, DEFAULT_OPEN_TIME);
  }

  return { hours, minutes };
};

const getDurationMinutes = (bookingOrService) => {
  const duration = bookingOrService?.durationMinutes || bookingOrService?.serviceProduct?.durationMinutes;
  return Number.isFinite(Number(duration)) && Number(duration) > 0
    ? Number(duration)
    : DEFAULT_DURATION_MINUTES;
};

const getDayRange = (date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60 * 1000);

const overlaps = (startA, endA, startB, endB) => startA < endB && startB < endA;

const findConflictingBooking = async ({ bookingDate, durationMinutes, excludeBookingId }) => {
  const requestedStart = new Date(bookingDate);
  const requestedEnd = addMinutes(requestedStart, durationMinutes);
  const { start, end } = getDayRange(requestedStart);

  const query = {
    status: 'Confirmed',
    bookingDate: { $gte: start, $lt: end },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const confirmedBookings = await Booking.find(query)
    .populate('serviceProduct', 'title durationMinutes')
    .sort({ bookingDate: 1 });

  return confirmedBookings.find((booking) => {
    const existingStart = new Date(booking.bookingDate);
    const existingEnd = addMinutes(existingStart, getDurationMinutes(booking));
    return overlaps(requestedStart, requestedEnd, existingStart, existingEnd);
  });
};

const getAvailableSlots = async ({
  bookingDate,
  durationMinutes,
  excludeBookingId,
  excludedSlotStarts = [],
  limit = 16,
}) => {
  const targetDate = new Date(bookingDate);
  const { start, end } = getDayRange(targetDate);
  const open = parseClockTime(process.env.BOOKING_OPEN_TIME, DEFAULT_OPEN_TIME);
  const close = parseClockTime(process.env.BOOKING_CLOSE_TIME, DEFAULT_CLOSE_TIME);
  const slotMinutes = Number(process.env.BOOKING_SLOT_MINUTES) || DEFAULT_SLOT_MINUTES;

  const openAt = new Date(start);
  openAt.setHours(open.hours, open.minutes, 0, 0);

  const closeAt = new Date(start);
  closeAt.setHours(close.hours, close.minutes, 0, 0);

  const query = {
    status: 'Confirmed',
    bookingDate: { $gte: start, $lt: end },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  const confirmedBookings = await Booking.find(query)
    .populate('serviceProduct', 'title durationMinutes')
    .sort({ bookingDate: 1 });
  const excludedStartTimes = new Set(
    excludedSlotStarts
      .map((slot) => new Date(slot).getTime())
      .filter((time) => Number.isFinite(time))
  );

  const now = new Date();
  const slots = [];
  for (let slotStart = new Date(openAt); addMinutes(slotStart, durationMinutes) <= closeAt; slotStart = addMinutes(slotStart, slotMinutes)) {
    const slotEnd = addMinutes(slotStart, durationMinutes);
    if (slotStart <= now || excludedStartTimes.has(slotStart.getTime())) {
      continue;
    }

    const hasConflict = confirmedBookings.some((booking) => {
      const existingStart = new Date(booking.bookingDate);
      const existingEnd = addMinutes(existingStart, getDurationMinutes(booking));
      return overlaps(slotStart, slotEnd, existingStart, existingEnd);
    });

    if (!hasConflict) {
      slots.push(new Date(slotStart));
    }

    if (slots.length >= limit) {
      break;
    }
  }

  return slots;
};

module.exports = {
  addMinutes,
  findConflictingBooking,
  getAvailableSlots,
  getDurationMinutes,
};
