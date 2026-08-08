import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Crown, Sparkle, LoaderCircle, TriangleAlert, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import Navbar from '../components/Navbar';
import Categories from '../components/Categories';
import ServiceCard, { isDiscountActive } from '../components/ServiceCard';
import BookingModal from '../components/BookingModal';
import Footer from '../components/Footer';
import { SHOP_PAGE_CATEGORIES } from '../data/services';
import { useCatalogue } from '../hooks/useCatalogue';
import { useBookingFlow } from '../hooks/useBookingFlow';

const CAT_LABELS = {
  'Taajka maherka': 'Mahr Crowns', 'Taajka arooska': 'Bridal Crowns', 'Dircada arooska': 'Bridal Diracs',
  'Dharka taajka': 'Event Dresses', 'Dhar graduate ah': 'Graduation Gowns',
  'discount': 'Special Offers', 'all': 'All Rentals',
};

const TRUST_BADGES = [
  { icon: ShieldCheck, label: 'Professionally Cleaned', desc: 'Every piece is inspected and cleaned before it reaches you.' },
  { icon: Sparkles,     label: 'Premium Pieces Only',    desc: 'Curated crowns, diracs & gowns — nothing off the rack.' },
  { icon: Truck,        label: 'Ready for Your Date',     desc: 'Reserve now and we\'ll have it ready for pickup or delivery.' },
];

const ShopPage = () => {
  const { categoryKey } = useParams();
  const activeCategory = categoryKey || 'all';
  const navigate = useNavigate();
  const { allServices, loading, loadError } = useCatalogue();
  const { modalOpen, selectedService, openBooking, closeBooking } = useBookingFlow();

  const shopItems = allServices.filter(s => s.group === 'rental' || s.group === 'graduation');

  const filtered = shopItems.filter(s => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'discount') return isDiscountActive(s);
    return s.cat === activeCategory;
  });

  const selectCategory = (key) => navigate(key === 'all' ? '/shop' : `/shop/${encodeURIComponent(key)}`);

  useEffect(() => {
    document.title = activeCategory !== 'all'
      ? `${CAT_LABELS[activeCategory] || activeCategory} — Nuur Beauty`
      : 'Shop Bridal & Event Rentals — Nuur Beauty';
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      <Navbar onBookNow={() => openBooking(null)} />

      {/* ── Page Hero ────────────────────────────────────────────────── */}
      <section className="relative pt-[140px] pb-20 px-6 overflow-hidden bg-[#FAF8F5]">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full opacity-50"
          style={{ background: 'radial-gradient(circle, rgba(212,163,115,0.25), transparent)' }} />
        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#F4E1D2] text-[#D4A373] mb-6 shadow-sm">
            <Crown className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="text-xs font-semibold tracking-widest uppercase">Shop Rentals</span>
          </span>
          <h1 className="font-['Cormorant_Garamond'] text-[clamp(2.5rem,6vw,4rem)] leading-tight font-light text-[#2C2C2C] mb-5">
            Rent The Perfect <em className="italic text-[#D4A373]">Look</em>
          </h1>
          <p className="text-[#2C2C2C]/60 max-w-xl mx-auto text-base leading-relaxed font-light">
            Bridal crowns, diracs, event dresses and graduation gowns — premium pieces, reserved for your date.
          </p>
          {!loading && (
            <p className="mt-6 text-xs uppercase tracking-widest text-[#2C2C2C]/40">
              {shopItems.length} item{shopItems.length !== 1 ? 's' : ''} available to rent
            </p>
          )}
        </div>
      </section>

      {/* ── Trust badges ─────────────────────────────────────────────── */}
      <section className="pb-16 px-6 bg-[#FAF8F5]">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
          {TRUST_BADGES.map((b, i) => (
            <motion.div key={b.label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl border border-[#F4E1D2]/50 shadow-sm p-6 text-center">
              <div className="w-11 h-11 rounded-xl bg-[#F4E1D2]/50 flex items-center justify-center mx-auto mb-4">
                <b.icon className="w-5 h-5 text-[#D4A373]" strokeWidth={1.75} />
              </div>
              <h3 className="font-['Cormorant_Garamond'] text-lg font-semibold mb-1.5">{b.label}</h3>
              <p className="text-xs text-[#2C2C2C]/55 leading-relaxed">{b.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <Categories active={activeCategory} onSelect={selectCategory} items={SHOP_PAGE_CATEGORIES}
        eyebrow="Filter by Type" title="Browse the Collection" subtitle="Every rental piece we carry, organised for you." />

      {/* ── Grid ─────────────────────────────────────────────────────── */}
      <section className="pb-24 px-6 bg-[#FAF8F5]">
        <div className="max-w-6xl mx-auto">
          {loading && (
            <div className="flex justify-center py-20">
              <LoaderCircle className="w-8 h-8 text-[#D4A373] animate-spin" strokeWidth={2} />
            </div>
          )}

          {!loading && loadError && (
            <div className="flex flex-col items-center gap-3 text-center py-20 text-[#2C2C2C]/60">
              <TriangleAlert className="w-10 h-10 text-red-400" strokeWidth={1.5} />
              <p className="text-sm max-w-sm">Couldn't load the catalogue right now — {loadError}</p>
            </div>
          )}

          {!loading && !loadError && (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              <AnimatePresence mode="popLayout">
                {filtered.map(s => <ServiceCard key={s.id} service={s} onBook={openBooking} />)}
              </AnimatePresence>
            </motion.div>
          )}

          {!loading && !loadError && filtered.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
              <Crown className="w-14 h-14 text-[#D4A373]/50 mx-auto mb-4" strokeWidth={1.25} />
              <p className="text-xl font-['Cormorant_Garamond'] text-[#2C2C2C]/60">No rentals in this category yet.</p>
            </motion.div>
          )}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-[#2C2C2C]">
        <div className="max-w-2xl mx-auto text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
            <Sparkle className="w-3.5 h-3.5" strokeWidth={2.5} /> Planning an Event?
          </span>
          <h2 className="font-['Cormorant_Garamond'] text-3xl md:text-4xl text-white mb-6">Reserve Your Pieces Early</h2>
          <button onClick={() => openBooking(null)}
            className="px-9 py-4 bg-[#D4A373] text-white rounded-full text-sm font-semibold border-none cursor-pointer hover:bg-[#b58555] transition-all">
            Book Now
          </button>
        </div>
      </section>

      <Footer />

      <BookingModal isOpen={modalOpen} onClose={closeBooking} service={selectedService} services={shopItems} />
    </div>
  );
};

export default ShopPage;
