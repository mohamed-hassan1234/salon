import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

const Footer = () => (
  <footer className="bg-[#F5F0EA] border-t border-[#F4E1D2]/40 py-16 px-6">
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        {/* Brand */}
        <div>
          <div className="font-['Cormorant_Garamond'] text-2xl font-bold text-[#2C2C2C] mb-4">
            Nuur <span className="text-[#D4A373]">Beauty</span>
          </div>
          <p className="text-sm text-[#2C2C2C]/55 leading-relaxed max-w-xs">
            A luxury beauty salon and bridal rental boutique in the heart of Muqdisho. Your beauty journey starts here.
          </p>
        </div>

        {/* Explore */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-[#2C2C2C] mb-5">Explore</h4>
          <ul className="space-y-3">
            {[['Home', '/'], ['Services', '/services'], ['Shop', '/shop'], ['About Us', '/about']].map(([label, to]) => (
              <li key={to}><Link to={to} className="text-sm text-[#2C2C2C]/55 hover:text-[#D4A373] transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-[#2C2C2C] mb-5">Beauty Services</h4>
          <ul className="space-y-3">
            {[['Makeup', 'Dmakeup'], ['Nails', 'Nails'], ['Hair Styling', 'Tin haajin'], ['Facial & Spa', 'Waji dhaq'], ['Henna', 'Cilaan saar']].map(([label, key]) => (
              <li key={key}><Link to={`/services/${encodeURIComponent(key)}`} className="text-sm text-[#2C2C2C]/55 hover:text-[#D4A373] transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Rentals */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-[#2C2C2C] mb-5">Bridal Rentals</h4>
          <ul className="space-y-3">
            {[['Bridal Crowns', 'Taajka arooska'], ['Mahr Crowns', 'Taajka maherka'], ['Bridal Diracs', 'Dircada arooska'], ['Event Dresses', 'Dharka taajka'], ['Graduation Gowns', 'Dhar graduate ah']].map(([label, key]) => (
              <li key={key}><Link to={`/shop/${encodeURIComponent(key)}`} className="text-sm text-[#2C2C2C]/55 hover:text-[#D4A373] transition-colors">{label}</Link></li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-[#F4E1D2]/40 pt-8 flex flex-wrap items-center justify-center gap-1.5 text-center text-xs text-[#2C2C2C]/40">
        © 2026 Nuur Beauty Salon, Muqdisho — All rights reserved. Made with <Heart className="w-3.5 h-3.5 text-[#D4A373] fill-[#D4A373]" /> for the women of Somalia.
      </div>
    </div>
  </footer>
);

export default Footer;
