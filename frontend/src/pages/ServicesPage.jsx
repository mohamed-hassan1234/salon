import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Wand2, Sparkle, LoaderCircle, TriangleAlert, Flower2 } from 'lucide-react';
import Navbar from '../components/Navbar';
import Categories from '../components/Categories';
import ServiceCard, { isDiscountActive } from '../components/ServiceCard';
import BookingModal from '../components/BookingModal';
import Footer from '../components/Footer';
import { SERVICE_PAGE_CATEGORIES } from '../data/services';
import { useCatalogue } from '../hooks/useCatalogue';
import { useBookingFlow } from '../hooks/useBookingFlow';

const CAT_LABELS = {
  'Dmakeup': 'Makeup', 'Nails': 'Nails', 'Tin haajin': 'Hair Styling', 'Waji dhaq': 'Facial',
  'Spa': 'Spa', 'Lugo dhaq': 'Pedicure/Manicure', 'Cilaan saar': 'Henna',
  'discount': 'Special Offers', 'all': 'All Beauty Services',
};

const ServicesPage = () => {
  const { categoryKey } = useParams();
  const activeCategory = categoryKey || 'all';
  const navigate = useNavigate();
  const { allServices, loading, loadError } = useCatalogue();
  const { modalOpen, selectedService, openBooking, closeBooking } = useBookingFlow();

  const beautyServices = allServices.filter(s => s.group === 'beauty');

  const filtered = beautyServices.filter(s => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'discount') return isDiscountActive(s);
    return s.cat === activeCategory;
  });

  const selectCategory = (key) => navigate(key === 'all' ? '/services' : `/services/${encodeURIComponent(key)}`);

  useEffect(() => {
    document.title = activeCategory !== 'all'
      ? `${CAT_LABELS[activeCategory] || activeCategory} — Nuur Beauty`
      : 'Beauty Services — Nuur Beauty';
  }, [activeCategory]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      <Navbar onBookNow={() => openBooking(null)} />

      {/* ── Page Hero ────────────────────────────────────────────────── */}
      <section className="relative pt-[140px] pb-20 px-6 overflow-hidden bg-[#FAF8F5]">
        <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full opacity-60"
          style={{ background: 'radial-gradient(circle, rgba(244,225,210,0.8), transparent)' }} />
        <div className="relative max-w-4xl mx-auto text-center">
          <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/70 backdrop-blur-sm border border-[#F4E1D2] text-[#D4A373] mb-6 shadow-sm">
            <Wand2 className="w-3.5 h-3.5" strokeWidth={2} />
            <span className="text-xs font-semibold tracking-widest uppercase">Beauty Services</span>
          </span>
          <h1 className="font-['Cormorant_Garamond'] text-[clamp(2.5rem,6vw,4rem)] leading-tight font-light text-[#2C2C2C] mb-5">
            Look &amp; Feel Your <em className="italic text-[#D4A373]">Absolute Best</em>
          </h1>
          <p className="text-[#2C2C2C]/60 max-w-xl mx-auto text-base leading-relaxed font-light">
            From bridal makeup to a quick manicure — every appointment is tailored to you, at our salon or in your own home.
          </p>
          {!loading && (
            <p className="mt-6 text-xs uppercase tracking-widest text-[#2C2C2C]/40">
              {beautyServices.length} service{beautyServices.length !== 1 ? 's' : ''} available
            </p>
          )}
        </div>
      </section>

      <Categories active={activeCategory} onSelect={selectCategory} items={SERVICE_PAGE_CATEGORIES}
        eyebrow="Filter by Type" title="What Do You Need?" subtitle="Every beauty service we offer, organised for you." />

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
              <Flower2 className="w-14 h-14 text-[#D4A373]/50 mx-auto mb-4" strokeWidth={1.25} />
              <p className="text-xl font-['Cormorant_Garamond'] text-[#2C2C2C]/60">No services in this category yet.</p>
            </motion.div>
          )}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-[#F5F0EA]">
        <div className="max-w-2xl mx-auto text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
            <Sparkle className="w-3.5 h-3.5" strokeWidth={2.5} /> Not Sure What You Need?
          </span>
          <h2 className="font-['Cormorant_Garamond'] text-3xl md:text-4xl text-[#2C2C2C] mb-6">Book a Consultation</h2>
          <button onClick={() => openBooking(null)}
            className="px-9 py-4 bg-[#2C2C2C] text-white rounded-full text-sm font-semibold border-none cursor-pointer hover:bg-[#D4A373] transition-all">
            Book Now
          </button>
        </div>
      </section>

      <Footer />

      <BookingModal isOpen={modalOpen} onClose={closeBooking} service={selectedService} services={beautyServices} />
    </div>
  );
};

export default ServicesPage;
