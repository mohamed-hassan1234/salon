import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Gem, Users, ShieldCheck, Landmark, MapPin, Star, CalendarCheck2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { getLocations } from '../api/client';
import { useCatalogue } from '../hooks/useCatalogue';
import { useBookingFlow } from '../hooks/useBookingFlow';
import BookingModal from '../components/BookingModal';

const VALUES = [
  { icon: Heart,       title: 'Passion',     desc: 'Every appointment and rental is treated as a celebration, not a transaction.' },
  { icon: ShieldCheck,  title: 'Reliability', desc: 'On time, every time — your schedule matters as much as your look does.' },
  { icon: Gem,          title: 'Elegance',    desc: 'Only premium products and pieces make it into our salon and rental collection.' },
  { icon: Landmark,     title: 'Heritage',    desc: 'Proudly Somali — blending traditional beauty rituals with modern technique.' },
];

const AboutPage = () => {
  const { allServices } = useCatalogue();
  const [locations, setLocations] = useState([]);
  const { modalOpen, selectedService, openBooking, closeBooking } = useBookingFlow();

  useEffect(() => { document.title = 'About Us — Nuur Beauty'; }, []);
  useEffect(() => { getLocations().then(setLocations).catch(() => {}); }, []);

  const beautyCount = allServices.filter(s => s.group === 'beauty').length;
  const rentalCount = allServices.filter(s => s.group === 'rental' || s.group === 'graduation').length;

  const stats = [
    { num: '500+', label: 'Happy Brides' },
    { num: String(beautyCount || 12), label: 'Beauty Services' },
    { num: String(rentalCount || 8),  label: 'Rental Pieces' },
    { num: String(locations.length || 3), label: 'Locations' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      <Navbar onBookNow={() => openBooking(null)} />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative pt-[140px] pb-24 px-6 overflow-hidden bg-[#FAF8F5]">
        <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full opacity-60"
          style={{ background: 'radial-gradient(circle, rgba(244,225,210,0.8), transparent)' }} />
        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#F4E1D2] text-[#D4A373] mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#D4A373] animate-pulse-dot" />
            <span className="text-xs font-semibold tracking-widest uppercase">Our Story</span>
          </span>
          <h1 className="font-['Cormorant_Garamond'] text-[clamp(2.5rem,6vw,4rem)] leading-tight font-light text-[#2C2C2C] mb-5">
            A Sanctuary Built for <em className="italic text-[#D4A373]">Women</em>
          </h1>
          <p className="text-[#2C2C2C]/60 max-w-xl mx-auto text-base leading-relaxed font-light">
            Nuur Beauty is Muqdisho's luxury beauty salon and bridal rental boutique — a calm, stress-free space
            where every woman is made to feel seen, celebrated, and beautiful.
          </p>
        </div>
      </section>

      {/* ── Story ────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-[#F5F0EA]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <motion.div initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            transition={{ duration: 0.7 }} className="order-2 lg:order-1">
            <div className="relative rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(44,44,44,0.15)] aspect-[4/5] max-w-md mx-auto lg:mx-0">
              <img src="https://images.unsplash.com/photo-1522337660859-02fbefca4702?q=80&w=900&auto=format&fit=crop"
                alt="Nuur Beauty Salon interior" className="w-full h-full object-cover" />
            </div>
          </motion.div>
          <div className="order-1 lg:order-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
              <Users className="w-3.5 h-3.5" strokeWidth={2.5} /> Why We Exist
            </span>
            <h2 className="font-['Cormorant_Garamond'] text-3xl md:text-4xl text-[#2C2C2C] mb-5">
              Beauty, Without Compromise
            </h2>
            <p className="text-sm text-[#2C2C2C]/60 leading-relaxed mb-4">
              We started Nuur Beauty because every woman deserves a place where getting ready feels like being
              cared for — not rushed through. From everyday pampering to bridal transformations, our artists and
              stylists bring the same attention to every appointment.
            </p>
            <p className="text-sm text-[#2C2C2C]/60 leading-relaxed">
              Our bridal rental collection grew out of the same idea: brides shouldn't have to choose between
              looking incredible and staying within budget. Every crown, dirac, and gown in our collection is
              curated, cleaned, and ready for your moment.
            </p>
          </div>
        </div>
      </section>

      {/* ── Values ───────────────────────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#2C2C2C]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
              <Gem className="w-3.5 h-3.5" strokeWidth={2.5} /> What We Stand For
            </span>
            <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl text-white">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6 }} whileHover={{ y: -4 }}
                className="bg-white/[0.04] border border-white/[0.07] rounded-2xl p-8 hover:bg-[#D4A373]/10 hover:border-[#D4A373]/30 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-[#D4A373]/15 flex items-center justify-center mb-5">
                  <v.icon className="w-6 h-6 text-[#D4A373]" strokeWidth={1.75} />
                </div>
                <h3 className="font-['Cormorant_Garamond'] text-xl text-white mb-3">{v.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-[#FAF8F5]">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 text-center">
          {stats.map(s => (
            <div key={s.label}>
              <div className="font-['Cormorant_Garamond'] text-[2.4rem] font-bold text-[#2C2C2C] leading-none flex items-center justify-center gap-1">
                {s.num}{s.label === 'Happy Brides' && <Star className="w-5 h-5 fill-[#D4A373] text-[#D4A373] inline -translate-y-1" />}
              </div>
              <div className="text-xs text-[#2C2C2C]/50 uppercase tracking-widest mt-2">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Locations ────────────────────────────────────────────────── */}
      {locations.length > 0 && (
        <section className="py-20 px-6 bg-[#F5F0EA]">
          <div className="max-w-5xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
              <MapPin className="w-3.5 h-3.5" strokeWidth={2.5} /> Where To Find Us
            </span>
            <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl text-[#2C2C2C] mb-12">Our Locations</h2>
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

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-[#2C2C2C]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-['Cormorant_Garamond'] text-3xl md:text-4xl text-white mb-6">Come Experience Nuur Beauty</h2>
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

export default AboutPage;
