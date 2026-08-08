import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, CalendarPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
];

// ── Navbar ────────────────────────────────────────────────────────────────
const Navbar = ({ onBookNow }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isCustomer, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    handler();
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Every page in the app lives under one of these four top-level routes —
  // /services/:categoryKey and /shop/:categoryKey should still highlight
  // "Services" / "Shop" respectively, hence the startsWith check.
  const isActive = (to) => to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#FAF8F5]/95 backdrop-blur-xl shadow-sm' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 h-[72px] flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="font-['Cormorant_Garamond'] text-2xl font-bold text-[#2C2C2C] no-underline">
          Nuur <span className="text-[#D4A373]">Beauty</span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden md:flex items-center gap-2 list-none">
          {NAV_LINKS.map(link => (
            <li key={link.to}>
              <Link to={link.to}
                className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-widest transition-all no-underline ${
                  isActive(link.to) ? 'bg-[#D4A373] text-white' : 'text-[#2C2C2C]/60 hover:text-[#D4A373]'
                }`}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* CTA + Account */}
        <div className="hidden md:flex items-center gap-5">
          {isCustomer ? (
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-[#2C2C2C]/70">Hi, {user.fullName?.split(' ')[0]}</span>
              <Link to="/my-bookings"
                className="text-sm font-medium text-[#2C2C2C]/50 hover:text-[#D4A373] transition-colors">
                My Bookings
              </Link>
              <button onClick={handleLogout}
                className="text-sm font-medium text-[#2C2C2C]/50 hover:text-[#D4A373] transition-colors bg-transparent border-none cursor-pointer">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#2C2C2C]/60 hover:text-[#D4A373] transition-colors">
              <User className="w-3.5 h-3.5" strokeWidth={2.5} /> Login
            </Link>
          )}
          <button onClick={onBookNow}
            className="flex items-center gap-2 px-6 py-3 bg-transparent text-[#2C2C2C] rounded-full border border-[#2C2C2C]/25 text-xs font-semibold uppercase tracking-widest hover:bg-[#2C2C2C] hover:text-[#FAF8F5] transition-all duration-300 cursor-pointer">
            <CalendarPlus className="w-3.5 h-3.5" strokeWidth={2.5} /> Book Now
          </button>
        </div>

        {/* Hamburger */}
        <button className="md:hidden flex flex-col gap-[5px] cursor-pointer bg-transparent border-none p-2"
          onClick={() => setMenuOpen(o => !o)}>
          <span className={`block w-6 h-[2px] bg-[#2C2C2C] rounded transition-all ${menuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
          <span className={`block w-6 h-[2px] bg-[#2C2C2C] rounded transition-all ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-6 h-[2px] bg-[#2C2C2C] rounded transition-all ${menuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-white/95 backdrop-blur-xl border-t border-[#F4E1D2]/30 overflow-hidden">
            <div className="px-6 py-4 flex flex-col gap-3">
              {NAV_LINKS.map(link => (
                <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                  className={`text-sm font-semibold uppercase tracking-widest py-2 text-left ${
                    isActive(link.to) ? 'text-[#D4A373]' : 'text-[#2C2C2C]'
                  }`}>
                  {link.label}
                </Link>
              ))}
              {isCustomer ? (
                <div className="flex items-center justify-between py-2">
                  <span className="text-sm font-medium text-[#2C2C2C]/70">Hi, {user.fullName?.split(' ')[0]}</span>
                  <div className="flex items-center gap-4">
                    <Link to="/my-bookings" onClick={() => setMenuOpen(false)}
                      className="text-sm font-medium text-[#2C2C2C]">
                      My Bookings
                    </Link>
                    <button onClick={handleLogout}
                      className="text-sm font-medium text-[#D4A373] bg-transparent border-none cursor-pointer">
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 text-sm font-medium text-[#2C2C2C] py-2 text-left">
                  <User className="w-4 h-4" strokeWidth={2.5} /> Login
                </Link>
              )}
              <button onClick={() => { onBookNow(); setMenuOpen(false); }}
                className="flex items-center justify-center gap-2 mt-2 px-6 py-3 bg-[#2C2C2C] text-white rounded-full text-sm font-medium border-none cursor-pointer">
                <CalendarPlus className="w-4 h-4" strokeWidth={2.5} /> Book Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
