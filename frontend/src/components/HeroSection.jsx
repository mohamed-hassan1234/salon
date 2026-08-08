import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Star, CalendarCheck2, Phone } from 'lucide-react';

const HeroSection = ({ onBookNow }) => {
  const navigate = useNavigate();

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden pt-[72px]">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-[#FAF8F5]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.7, scale: 1 }}
          transition={{ duration: 2, ease: 'easeOut' }}
          className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(244,225,210,0.8), transparent)' }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.5, scale: 1 }}
          transition={{ duration: 2, delay: 0.5, ease: 'easeOut' }}
          className="absolute -bottom-32 -left-32 w-[450px] h-[450px] rounded-full animate-float"
          style={{ background: 'radial-gradient(circle, rgba(212,163,115,0.25), transparent)' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">

        {/* Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }}
          className="relative order-1"
        >
          <div className="relative rounded-[2rem] overflow-hidden shadow-[0_20px_60px_rgba(44,44,44,0.15)] aspect-[4/5] max-w-md mx-auto lg:mx-0">
            <img
              src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?q=80&w=900&auto=format&fit=crop"
              alt="Nuur Beauty Salon client"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden sm:flex absolute -bottom-6 -right-4 lg:right-4 items-center gap-3 bg-white rounded-2xl shadow-[0_10px_30px_rgba(44,44,44,0.12)] px-5 py-4">
            <div className="w-10 h-10 rounded-full bg-[#F4E1D2]/60 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 text-[#D4A373] fill-[#D4A373]" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-['Cormorant_Garamond'] text-lg font-bold text-[#2C2C2C] leading-none">4.9 / 5</div>
              <div className="text-[10px] text-[#2C2C2C]/50 uppercase tracking-widest mt-1">500+ Happy Brides</div>
            </div>
          </div>
        </motion.div>

        {/* Text */}
        <div className="order-2 text-left">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#F4E1D2] text-[#D4A373] mb-8 shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-[#D4A373] animate-pulse-dot" />
            <span className="text-xs font-semibold tracking-widest uppercase">Passion · Reliability · Elegance</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15 }}
            className="font-['Cormorant_Garamond'] text-[clamp(2.75rem,6.5vw,5rem)] leading-[1.05] font-light text-[#2C2C2C] mb-6"
          >
            Where Beauty<br />Meets <em className="italic text-[#D4A373]">Elegance</em>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3 }}
            className="text-lg text-[#2C2C2C]/65 max-w-lg mb-10 leading-relaxed font-light"
          >
            Muqdisho's top choice — a calm, stress-free sanctuary crafted exclusively for women.
            From bridal glamour to daily pampering, your beauty is our passion.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.45 }}
            className="flex flex-wrap items-center gap-6"
          >
            <button onClick={onBookNow}
              className="flex items-center justify-center gap-2 px-10 py-4 bg-[#2C2C2C] text-[#FAF8F5] rounded-full text-sm font-medium hover:bg-[#D4A373] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border-none cursor-pointer">
              <CalendarCheck2 className="w-4 h-4" strokeWidth={2} /> Book Appointment
            </button>
            <button onClick={() => navigate('/services')}
              className="px-10 py-4 bg-transparent text-[#2C2C2C] rounded-full border border-[#2C2C2C]/20 text-sm font-medium hover:border-[#D4A373] hover:text-[#D4A373] transition-all duration-300 cursor-pointer">
              Explore Services
            </button>
            <a href="tel:+252611234567" className="flex items-center gap-2 text-sm font-semibold text-[#2C2C2C]/70 hover:text-[#D4A373] transition-colors">
              <Phone className="w-4 h-4" strokeWidth={2} /> Call Us: +252 61 123 4567
            </a>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }}
            className="mt-16 pt-10 border-t border-[#D4A373]/15 flex flex-wrap gap-10 sm:gap-16"
          >
            {[
              { num: '500+', label: 'Happy Brides' },
              { num: '12',   label: 'Beauty Services' },
              { num: '4', suffix: <Star className="w-5 h-5 fill-[#D4A373] text-[#D4A373] inline -translate-y-0.5" />, label: 'Customer Rating' },
              { num: '3',    label: 'Locations' },
            ].map(s => (
              <div key={s.label}>
                <div className="font-['Cormorant_Garamond'] text-[2.2rem] font-bold text-[#2C2C2C] leading-none flex items-center gap-1">{s.num}{s.suffix}</div>
                <div className="text-xs text-[#2C2C2C]/50 uppercase tracking-widest mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
