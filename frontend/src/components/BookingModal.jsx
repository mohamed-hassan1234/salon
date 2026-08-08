import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check, X, ArrowLeft, ArrowRight, CheckCircle2, PartyPopper, TriangleAlert,
  LoaderCircle, CalendarDays, Clock3, Sparkles,
} from 'lucide-react';
import { createBooking } from '../api/client';
import { useAuth } from '../context/AuthContext';

// Quick date options
const getQuickDates = () => {
  const today = new Date();
  return [
    { label: 'Tomorrow',   offset: 1  },
    { label: 'Next Week',  offset: 7  },
    { label: 'Next Month', offset: 30 },
  ].map(({ label, offset }) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    return {
      label,
      value: d.toISOString().split('T')[0],
      display: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    };
  });
};

const TIME_SLOTS = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00'];

// Loose but sane check — digits, spaces, +, -, parentheses, 7-20 chars (mirrors the backend).
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

const toDateInputValue = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const toTimeInputValue = (date) => {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const formatSuggestionDate = (date) => new Date(date).toLocaleDateString('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const formatSuggestionTime = (date) => new Date(date).toLocaleTimeString('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
});

const BookingModal = ({ isOpen, onClose, service, services = [] }) => {
  const { user, token } = useAuth();
  const [step, setStep] = useState(1);
  const [pickedServiceId, setPickedServiceId] = useState(service?.id || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [form, setForm] = useState({ note: '', fullName: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Sync the picked service whenever the modal is (re)opened for a specific card,
  // and prefill Full Name / Phone from the account profile (still editable — the
  // booking may be made on behalf of someone else).
  useEffect(() => {
    if (isOpen) {
      setPickedServiceId(service?.id || '');
      setForm(f => ({ ...f, fullName: user?.fullName || '', phone: user?.phone || '' }));
    }
  }, [isOpen, service]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickedService = service || services.find(s => s.id === pickedServiceId) || null;

  const reset = () => {
    setStep(1);
    setPickedServiceId('');
    setSelectedDate('');
    setSelectedTime('');
    setForm({ note: '', fullName: '', phone: '' });
    setSubmitError('');
    setAvailableSlots([]);
    setConfirmedBooking(null);
  };

  const handleClose = () => { onClose(); setTimeout(reset, 350); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pickedService) return;

    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    if (!fullName) {
      setSubmitError('Full name is required.');
      return;
    }
    if (!phone) {
      setSubmitError('Phone number is required.');
      return;
    }
    if (!PHONE_REGEX.test(phone)) {
      setSubmitError('Enter a valid phone number.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setAvailableSlots([]);
    try {
      const bookingDate = new Date(`${selectedDate}T${selectedTime}:00`).toISOString();
      const booking = await createBooking({
        serviceProductId: pickedService.id,
        customerDetails: {
          fullName,
          phoneNumber: phone,
          specialRequests: form.note.trim() || undefined,
        },
        bookingDate,
        location: pickedService.location,
      }, token);
      setConfirmedBooking(booking);
      setStep(3);
    } catch (err) {
      setSubmitError(err.message || 'Something went wrong — please try again.');
      setAvailableSlots(err.availableSlots || []);
    } finally {
      setSubmitting(false);
    }
  };

  const canProceed = pickedService && selectedDate && selectedTime;

  const chooseSuggestedSlot = (slot) => {
    setSelectedDate(toDateInputValue(slot));
    setSelectedTime(toTimeInputValue(slot));
    setSubmitError('');
    setAvailableSlots([]);
    setStep(2);
  };

  // Step indicator dots
  const Dots = () => (
    <div className="flex items-center gap-2 mb-8">
      {[1,2,3].map(n => (
        <React.Fragment key={n}>
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
            n < step ? 'bg-emerald-500 text-white' :
            n === step ? 'bg-[#2C2C2C] text-white' :
            'bg-[#F5F0EA] text-[#2C2C2C]/40'
          }`}>
            {n < step ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : n}
          </div>
          {n < 3 && <div className="flex-1 h-[1px] bg-[#F4E1D2]/50" />}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#2C2C2C]/50 backdrop-blur-md"
            onClick={handleClose}
          />

          {/* Modal Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-[500px] bg-white rounded-2xl shadow-2xl overflow-hidden"
            style={{ maxHeight: '90vh', overflowY: 'auto' }}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-[#FAF8F5] px-7 py-6 border-b border-[#F4E1D2]/30 flex items-start justify-between">
              <div>
                <h2 className="flex items-center gap-2 font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C]">
                  {step === 3 ? <><PartyPopper className="w-5 h-5 text-[#D4A373]" strokeWidth={2} /> Booking Confirmed!</> : 'Book Appointment'}
                </h2>
                {service && step !== 3 && (
                  <p className="text-xs text-[#D4A373] mt-1 font-medium">{service.title}</p>
                )}
              </div>
              <button onClick={handleClose}
                className="w-9 h-9 rounded-full border border-[#F4E1D2] bg-white flex items-center justify-center text-[#2C2C2C]/50 hover:bg-[#2C2C2C] hover:text-white hover:border-[#2C2C2C] transition-all cursor-pointer">
                <X className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Body */}
            <div className="px-7 py-7">
              <Dots />

              {/* ── Step 1: Service (if none preselected), Date & Time ── */}
              {step === 1 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  {!service && (
                    <div className="mb-6">
                      <p className="text-sm font-semibold text-[#2C2C2C] mb-2">Choose a Service</p>
                      <select
                        value={pickedServiceId}
                        onChange={e => setPickedServiceId(e.target.value)}
                        className="w-full px-4 py-3.5 border border-[#F4E1D2] bg-[#FAF8F5] rounded-xl text-sm text-[#2C2C2C] outline-none focus:border-[#D4A373] transition-colors"
                      >
                        <option value="">Select a service or rental…</option>
                        {services.map(s => (
                          <option key={s.id} value={s.id}>{s.title} — ${s.discountPrice ?? s.price}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <p className="text-sm font-semibold text-[#2C2C2C] mb-3">Quick Select Date</p>
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {getQuickDates().map(opt => (
                      <button key={opt.value} onClick={() => setSelectedDate(opt.value)}
                        className={`py-3 rounded-xl border text-center transition-all cursor-pointer text-sm ${
                          selectedDate === opt.value
                            ? 'bg-[#D4A373] border-[#D4A373] text-white font-medium'
                            : 'bg-[#FAF8F5] border-[#F4E1D2] text-[#2C2C2C] hover:border-[#D4A373]'
                        }`}
                      >
                        <span className="block text-xs font-bold">{opt.label}</span>
                        <span className="block text-xs opacity-70 mt-0.5">{opt.display}</span>
                      </button>
                    ))}
                  </div>

                  <p className="text-sm font-semibold text-[#2C2C2C] mb-2">Or Choose Date</p>
                  <input type="date"
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                    value={selectedDate}
                    onChange={e => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-3 mb-6 border border-[#F4E1D2] bg-[#FAF8F5] rounded-xl text-sm text-[#2C2C2C] outline-none focus:border-[#D4A373] transition-colors"
                  />

                  <p className="text-sm font-semibold text-[#2C2C2C] mb-3">Select Time</p>
                  <div className="grid grid-cols-4 gap-2 mb-6">
                    {TIME_SLOTS.map(t => (
                      <button key={t} onClick={() => setSelectedTime(t)}
                        className={`py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          selectedTime === t
                            ? 'bg-[#2C2C2C] border-[#2C2C2C] text-white'
                            : 'bg-[#FAF8F5] border-[#F4E1D2] text-[#2C2C2C] hover:border-[#D4A373]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {availableSlots.length > 0 && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="mb-6 rounded-2xl border border-[#D4A373]/30 bg-[#FFFBF6] p-4 overflow-hidden relative">
                      <motion.div
                        className="absolute -right-10 -top-10 w-24 h-24 rounded-full bg-[#D4A373]/10"
                        animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0.8, 0.5] }}
                        transition={{ duration: 3, repeat: Infinity }}
                      />
                      <div className="relative flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-[#D4A373]" strokeWidth={2} />
                        <p className="text-sm font-semibold text-[#2C2C2C]">Better available times</p>
                      </div>
                      <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {availableSlots.slice(0, 6).map((slot, index) => (
                          <motion.button key={slot} type="button"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.04 }}
                            onClick={() => chooseSuggestedSlot(slot)}
                            className="group flex items-center justify-between gap-3 rounded-xl border border-[#F4E1D2] bg-white px-3 py-3 text-left shadow-sm hover:border-[#D4A373] hover:shadow-md transition-all cursor-pointer">
                            <span className="min-w-0">
                              <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2C2C2C]/70">
                                <CalendarDays className="w-3.5 h-3.5 text-[#D4A373]" strokeWidth={2} />
                                {formatSuggestionDate(slot)}
                              </span>
                              <span className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#2C2C2C]">
                                <Clock3 className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
                                {formatSuggestionTime(slot)}
                              </span>
                            </span>
                            <ArrowRight className="w-4 h-4 text-[#D4A373] group-hover:translate-x-0.5 transition-transform" strokeWidth={2.5} />
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  <button disabled={!canProceed} onClick={() => setStep(2)}
                    className="w-full flex items-center justify-center gap-2 py-4 rounded-full bg-[#2C2C2C] text-white text-sm font-semibold border-none cursor-pointer hover:bg-[#D4A373] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                    Continue <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
                  </button>
                </motion.div>
              )}

              {/* ── Step 2: Personal Details ── */}
              {step === 2 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <button onClick={() => setStep(1)}
                    className="w-full flex items-center justify-center gap-2 py-3 mb-5 rounded-full bg-[#F5F0EA] text-[#2C2C2C] text-sm font-medium border-none cursor-pointer hover:bg-[#F4E1D2] transition-all">
                    <ArrowLeft className="w-4 h-4" strokeWidth={2.5} /> Back
                  </button>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#2C2C2C] mb-2">Full Name</label>
                      <input type="text" required placeholder="Who is this booking for?"
                        value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                        className="w-full px-4 py-3.5 border border-[#F4E1D2] bg-[#FAF8F5] rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#2C2C2C] mb-2">Phone Number</label>
                      <input type="tel" required placeholder="e.g. +252 61 234 5678"
                        value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                        className="w-full px-4 py-3.5 border border-[#F4E1D2] bg-[#FAF8F5] rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#2C2C2C] mb-2">Special Requests (Optional)</label>
                      <textarea rows={3} placeholder="Any preferences..."
                        value={form.note} onChange={e => setForm(f => ({...f, note: e.target.value}))}
                        className="w-full px-4 py-3.5 border border-[#F4E1D2] bg-[#FAF8F5] rounded-xl text-sm outline-none focus:border-[#D4A373] transition-colors resize-none"
                      />
                    </div>

                    {submitError && (
                      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 border border-red-100 rounded-2xl px-4 py-4 text-red-500 text-sm">
                        <div className="flex items-start gap-2">
                          <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
                          <span>{submitError}</span>
                        </div>
                        {availableSlots.length > 0 && (
                          <div className="mt-4 rounded-xl bg-white/80 border border-red-100 p-3">
                            <div className="flex items-center gap-2 text-[#2C2C2C] font-semibold mb-2">
                              <Sparkles className="w-4 h-4 text-[#D4A373]" strokeWidth={2} />
                              Pick another open time
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {availableSlots.slice(0, 6).map((slot, index) => (
                                <motion.button key={slot} type="button"
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: index * 0.04 }}
                                  onClick={() => chooseSuggestedSlot(slot)}
                                  className="flex items-center justify-between gap-2 rounded-xl border border-[#F4E1D2] bg-white px-3 py-2.5 text-left text-[#2C2C2C] hover:border-[#D4A373] hover:shadow-sm transition-all cursor-pointer">
                                  <span>
                                    <span className="block text-xs text-[#2C2C2C]/50">{formatSuggestionDate(slot)}</span>
                                    <span className="block text-sm font-bold">{formatSuggestionTime(slot)}</span>
                                  </span>
                                  <ArrowRight className="w-4 h-4 text-[#D4A373]" strokeWidth={2.5} />
                                </motion.button>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}

                    <button type="submit" disabled={submitting}
                      className="w-full flex items-center justify-center gap-2 py-4 rounded-full bg-[#2C2C2C] text-white text-sm font-semibold border-none cursor-pointer hover:bg-emerald-600 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                      {submitting
                        ? <><LoaderCircle className="w-4 h-4 animate-spin" strokeWidth={2} /> Booking…</>
                        : <><CheckCircle2 className="w-4 h-4" strokeWidth={2} /> Confirm Booking</>}
                    </button>
                  </form>
                </motion.div>
              )}

              {/* ── Step 3: Success ── */}
              {step === 3 && (
                <motion.div key="s3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
                  <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-6 animate-popIn">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-['Cormorant_Garamond'] text-2xl font-semibold text-[#2C2C2C] mb-2">Reservation Secured</h3>
                  <p className="text-sm text-[#2C2C2C]/60 max-w-xs mx-auto mb-6 leading-relaxed">
                    We'll send an SMS reminder to <strong>{confirmedBooking?.customerDetails?.phoneNumber}</strong>. Looking forward to seeing you!
                  </p>

                  {/* Summary */}
                  <div className="bg-[#FAF8F5] rounded-xl p-5 text-left mb-6 border border-[#F4E1D2]/40">
                    {[
                      ['Booking ID', confirmedBooking?._id?.slice(-8).toUpperCase()],
                      ['Service', pickedService?.title || 'General Appointment'],
                      ['Date', new Date(selectedDate).toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long' })],
                      ['Time', selectedTime],
                      ['Location', confirmedBooking?.location],
                      ['Total', confirmedBooking?.totalPrice != null ? `$${confirmedBooking.totalPrice}` : undefined],
                      ['Name', confirmedBooking?.customerDetails?.fullName],
                      ['Phone', confirmedBooking?.customerDetails?.phoneNumber],
                      ...(form.note ? [['Note', form.note]] : []),
                    ].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center py-2 border-b border-[#F4E1D2]/30 last:border-none text-sm">
                        <span className="text-[#2C2C2C]/50">{k}</span>
                        <span className="font-semibold text-[#2C2C2C] text-right max-w-[60%]">{v}</span>
                      </div>
                    ))}
                  </div>

                  <button onClick={handleClose}
                    className="w-full py-4 rounded-full bg-[#D4A373] text-white text-sm font-semibold border-none cursor-pointer hover:bg-[#b58555] transition-all">
                    Done — Close
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
