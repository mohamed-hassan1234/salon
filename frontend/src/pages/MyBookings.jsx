import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarClock, MapPin, LoaderCircle, TriangleAlert, Inbox, ArrowLeft, Tag } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { getMyBookings } from '../api/client';

const StatusBadge = ({ status }) => {
  const styles = {
    Pending:   'bg-amber-50  text-amber-600  border-amber-200',
    Confirmed: 'bg-blue-50   text-blue-600   border-blue-200',
    Completed: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    Cancelled: 'bg-red-50    text-red-600    border-red-200',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full border text-xs font-semibold ${styles[status] || 'bg-gray-50 text-gray-500'}`}>
      {status}
    </span>
  );
};

const MyBookings = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    document.title = 'My Bookings — Nuur Beauty';
  }, []);

  const loadBookings = () => {
    setLoading(true);
    setLoadError('');
    getMyBookings(token)
      .then(setBookings)
      .catch(err => setLoadError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (token) loadBookings(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [token]);

  const filteredBookings = statusFilter === 'all'
    ? bookings
    : bookings.filter(b => b.status === statusFilter);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      <Navbar onBookNow={() => navigate('/')} />

      <section className="pt-[120px] pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-[#2C2C2C]/40 hover:text-[#2C2C2C]/70 transition-colors mb-6">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} /> Back to home
          </Link>

          <h1 className="font-['Cormorant_Garamond'] text-4xl font-semibold mb-2">My Bookings</h1>
          <p className="text-sm text-[#2C2C2C]/50 mb-6">Every appointment and rental you've booked with us.</p>

          {!loading && !loadError && bookings.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {['all', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map(s => (
                <button key={s} onClick={() => setStatusFilter(s)}
                  className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                    statusFilter === s ? 'bg-[#2C2C2C] text-white border-[#2C2C2C]' : 'bg-white text-[#2C2C2C] border-gray-200 hover:border-[#2C2C2C]'
                  }`}>
                  {s === 'all' ? 'All' : s}
                </button>
              ))}
            </div>
          )}

          {loading && (
            <div className="flex justify-center py-20">
              <LoaderCircle className="w-8 h-8 text-[#D4A373] animate-spin" strokeWidth={2} />
            </div>
          )}

          {!loading && loadError && (
            <div className="flex flex-col items-center gap-3 text-center py-20 text-[#2C2C2C]/60">
              <TriangleAlert className="w-10 h-10 text-red-400" strokeWidth={1.5} />
              <p className="text-sm max-w-sm">Couldn't load your bookings — {loadError}</p>
              <button onClick={loadBookings}
                className="px-5 py-2 rounded-xl bg-[#2C2C2C] text-white text-sm font-medium border-none cursor-pointer hover:bg-[#D4A373] transition-all">
                Retry
              </button>
            </div>
          )}

          {!loading && !loadError && bookings.length === 0 && (
            <div className="text-center py-20 text-[#2C2C2C]/40">
              <Inbox className="w-12 h-12 mx-auto mb-4" strokeWidth={1.5} />
              <p className="text-lg font-['Cormorant_Garamond']">You haven't booked anything yet.</p>
              <Link to="/" className="inline-block mt-4 text-sm text-[#D4A373] font-medium hover:underline">Browse services →</Link>
            </div>
          )}

          {!loading && !loadError && bookings.length > 0 && filteredBookings.length === 0 && (
            <div className="text-center py-20 text-[#2C2C2C]/40">
              <Inbox className="w-12 h-12 mx-auto mb-4" strokeWidth={1.5} />
              <p className="text-lg font-['Cormorant_Garamond']">No {statusFilter.toLowerCase()} bookings.</p>
            </div>
          )}

          {!loading && !loadError && filteredBookings.length > 0 && (
            <div className="space-y-4">
              {filteredBookings.map(b => {
                const d = new Date(b.bookingDate);
                const hasDiscount = b.originalPrice != null && b.originalPrice !== b.totalPrice;
                return (
                  <motion.div key={b._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-6 border border-[#F4E1D2]/40 shadow-[0_4px_24px_rgba(44,44,44,0.05)] flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="font-['Cormorant_Garamond'] text-xl font-semibold mb-1">
                        {b.serviceProduct?.title || 'Service removed'}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-[#2C2C2C]/50 flex-wrap">
                        {b.serviceProduct?.category && (
                          <span className="flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5" strokeWidth={2} /> {b.serviceProduct.category}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5">
                          <CalendarClock className="w-3.5 h-3.5" strokeWidth={2} />
                          {d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · {d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" strokeWidth={2} /> {b.location}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        {hasDiscount && (
                          <span className="block text-xs text-[#2C2C2C]/40 line-through">${b.originalPrice}</span>
                        )}
                        <span className={`font-['Cormorant_Garamond'] text-xl font-bold ${hasDiscount ? 'text-emerald-600' : ''}`}>
                          ${b.totalPrice}
                        </span>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MyBookings;
