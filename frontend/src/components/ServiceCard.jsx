import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Home, Building2, MapPin, Timer, Tag, Sparkle } from 'lucide-react';

// Helper: check if discount is currently active
export const isDiscountActive = (s) =>
  s.discountPrice != null && s.expiry && new Date(s.expiry) > new Date();

// Helper: format countdown string
const getTimeLeft = (expiry) => {
  const diff = new Date(expiry) - new Date();
  if (diff <= 0) return null;
  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return `${d}d ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
};

// Countdown Timer sub-component
const Countdown = ({ expiry }) => {
  const [time, setTime] = useState(() => getTimeLeft(expiry));

  useEffect(() => {
    const timer = setInterval(() => setTime(getTimeLeft(expiry)), 1000);
    return () => clearInterval(timer);
  }, [expiry]);

  if (!time) return null;

  return (
    <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mb-4 text-xs">
      <Timer className="w-3.5 h-3.5 text-[#DC2626] shrink-0" strokeWidth={2} />
      <span className="font-semibold text-[#DC2626]">Offer ends in:</span>
      <span className="font-bold text-[#DC2626] tabular-nums">{time}</span>
    </div>
  );
};

// ── ServiceCard ──────────────────────────────────────────────────────────
const ServiceCard = ({ service, onBook }) => {
  const discount = isDiscountActive(service);

  const LocationIcon = (loc) => {
    if (loc === 'In-Home Visit') return Home;
    if (loc === 'City Center') return Building2;
    return MapPin;
  };
  const LocIcon = LocationIcon(service.location);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35 }}
      className="bg-white rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(44,44,44,0.07)] border border-[#F4E1D2]/20 flex flex-col group"
    >
      {/* Image */}
      <div className="relative h-56 overflow-hidden bg-[#F5F0EA]">
        <img
          src={service.img}
          alt={service.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/90 backdrop-blur text-xs font-semibold text-[#2C2C2C]">
            {service.somali}
          </span>
          {discount && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-600/90 backdrop-blur text-xs font-semibold text-white">
              <Tag className="w-3 h-3" strokeWidth={2.5} /> Special Offer
            </span>
          )}
          {service.isNew && (
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600/90 backdrop-blur text-xs font-semibold text-white">
              <Sparkle className="w-3 h-3" strokeWidth={2.5} /> New
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#2C2C2C] mb-2">{service.title}</h3>
        <p className="text-sm text-[#2C2C2C]/60 leading-relaxed mb-4 flex-1 line-clamp-2">{service.desc}</p>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-[#2C2C2C]/60 mb-4">
          <span className="flex items-center gap-1.5"><LocIcon className="w-3.5 h-3.5" strokeWidth={2} /> {service.location}</span>
        </div>

        {/* Countdown */}
        {discount && <Countdown expiry={service.expiry} />}

        {/* Footer */}
        <div className="border-t border-[#F4E1D2]/40 pt-4 flex items-center justify-between">
          {/* Price */}
          <div>
            {discount ? (
              <>
                <span className="block text-xs text-[#2C2C2C]/40 line-through">${service.price}</span>
                <span className="font-['Cormorant_Garamond'] text-2xl font-bold text-emerald-600">${service.discountPrice}</span>
              </>
            ) : (
              <span className="font-['Cormorant_Garamond'] text-2xl font-bold text-[#2C2C2C]">${service.price}</span>
            )}
          </div>

          {/* Book Button */}
          <button
            onClick={() => onBook(service)}
            className="px-5 py-2.5 bg-[#2C2C2C] text-white rounded-full text-sm font-medium hover:bg-[#D4A373] transition-all duration-300 border-none cursor-pointer hover:scale-105"
          >
            Book Now
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ServiceCard;
