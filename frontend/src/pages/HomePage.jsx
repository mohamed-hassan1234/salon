import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Wand2, Crown, ArrowRight, Sparkle, MapPin, CalendarCheck2, LoaderCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import ServiceCard, { isDiscountActive } from '../components/ServiceCard';
import BookingModal from '../components/BookingModal';
import Features from '../components/Features';
import Footer from '../components/Footer';
import { getLocations } from '../api/client';
import { useCatalogue } from '../hooks/useCatalogue';
import { useBookingFlow } from '../hooks/useBookingFlow';

const CATALOGUE_TITLE = 'Nuur Beauty — Luxury Salon & Bridal Rentals in Muqdisho';

// Home is a marketing landing page — it teases the catalogue and links out to
// the dedicated /services and /shop pages rather than listing everything itself.
const HomePage = () => {
  const { allServices, loading } = useCatalogue();
  const { modalOpen, selectedService, openBooking, closeBooking } = useBookingFlow();
  const [locations, setLocations] = useState([]);

  useEffect(() => { document.title = CATALOGUE_TITLE; }, []);
  useEffect(() => { getLocations().then(setLocations).catch(() => {}); }, []);

  // Featured strip: prefer active discounts, otherwise the newest arrivals.
  const discounted = allServices.filter(isDiscountActive);
  const featured = (discounted.length ? discounted : allServices).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      <Navbar onBookNow={() => openBooking(null)} />
      <HeroSection onBookNow={() => openBooking(null)} />

      {/* ── Explore ──────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#FAF8F5]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
              <Sparkle className="w-3.5 h-3.5" strokeWidth={2.5} /> Where To Start
            </span>
            <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl text-[#2C2C2C] mb-4">Two Ways to Feel Beautiful</h2>
            <p className="text-[#2C2C2C]/55 max-w-md mx-auto text-sm leading-relaxed font-light">
              Book a beauty appointment, or rent the perfect look for your big day.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {[
              {
                to: '/services', icon: Wand2, label: 'Beauty Services',
                desc: 'Makeup, hair, nails, facials, spa & henna — book an appointment at a time that works for you.',
                img: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=1000&auto=format&fit=crop',
              },
              {
                to: '/shop', icon: Crown, label: 'Bridal & Event Rentals',
                desc: 'Crowns, diracs, event dresses & graduation gowns — rent premium pieces for your special day.',
                img: 'https://images.unsplash.com/photo-1594736797933-d0f06ba6f631?q=80&w=1000&auto=format&fit=crop',
              },
            ].map(card => (
              <Link key={card.to} to={card.to}
                className="group relative rounded-[2rem] overflow-hidden h-[320px] flex items-end no-underline shadow-[0_10px_40px_rgba(44,44,44,0.1)]">
                <img src={card.img} alt={card.label} loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C2C2C]/85 via-[#2C2C2C]/20 to-transparent" />
                <div className="relative z-10 p-8 w-full">
                  <div className="w-11 h-11 rounded-xl bg-[#D4A373] flex items-center justify-center mb-4">
                    <card.icon className="w-5.5 h-5.5 text-white" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-['Cormorant_Garamond'] text-2xl font-semibold text-white mb-2">{card.label}</h3>
                  <p className="text-sm text-white/70 leading-relaxed mb-4 max-w-sm">{card.desc}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#D4A373] group-hover:gap-2.5 transition-all">
                    Browse <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured ─────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#F5F0EA]">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-14">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
                <Sparkle className="w-3.5 h-3.5" strokeWidth={2.5} /> {discounted.length ? 'Special Offers' : 'Featured'}
              </span>
              <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl text-[#2C2C2C]">
                {discounted.length ? 'Limited-Time Deals' : 'Fresh On The Menu'}
              </h2>
            </div>
            <Link to="/services" className="text-sm font-semibold text-[#D4A373] hover:underline">
              View all services →
            </Link>
          </div>

          {loading && (
            <div className="flex justify-center py-16">
              <LoaderCircle className="w-8 h-8 text-[#D4A373] animate-spin" strokeWidth={2} />
            </div>
          )}

          {!loading && featured.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {featured.map(s => <ServiceCard key={s.id} service={s} onBook={openBooking} />)}
            </div>
          )}
        </div>
      </section>

      <Features />

      {/* ── Locations ────────────────────────────────────────────────── */}
      {locations.length > 0 && (
        <section className="py-24 px-6 bg-[#FAF8F5]">
          <div className="max-w-6xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
              <MapPin className="w-3.5 h-3.5" strokeWidth={2.5} /> Find Us
            </span>
            <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl text-[#2C2C2C] mb-4">Visit One of Our Locations</h2>
            <p className="text-[#2C2C2C]/55 max-w-md mx-auto text-sm leading-relaxed font-light mb-12">
              Or ask about our in-home visits when you book — read more on our About page.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {locations.map((loc, i) => (
                <motion.div key={loc._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className="bg-white rounded-2xl border border-[#F4E1D2]/50 shadow-sm p-6 flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F4E1D2]/50 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#D4A373]" strokeWidth={1.75} />
                  </div>
                  <span className="font-['Cormorant_Garamond'] text-lg font-semibold text-[#2C2C2C] text-left">{loc.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Final CTA ────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-[#2C2C2C]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-['Cormorant_Garamond'] text-3xl md:text-4xl text-white mb-4">Ready to feel beautiful today?</h2>
          <p className="text-white/50 text-sm mb-8 max-w-md mx-auto">Book your appointment in under a minute — no account required to browse.</p>
          <button onClick={() => openBooking(null)}
            className="inline-flex items-center gap-2 px-9 py-4 bg-[#D4A373] text-white rounded-full text-sm font-semibold border-none cursor-pointer hover:bg-[#b58555] transition-all">
            <CalendarCheck2 className="w-4 h-4" strokeWidth={2} /> Book an Appointment
          </button>
        </div>
      </section>

      <Footer />

      <BookingModal isOpen={modalOpen} onClose={closeBooking} service={selectedService} services={allServices} />
    </div>
  );
};

export default HomePage;
