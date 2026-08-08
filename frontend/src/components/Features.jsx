import React from 'react';
import { motion } from 'framer-motion';
import { Sparkle, CalendarClock, Home, Gem, Landmark } from 'lucide-react';

const features = [
  {
    icon: CalendarClock,
    title: 'Advance Booking',
    desc: 'Schedule appointments 1 day, 1 week, or 1 month ahead. Your time is precious — we respect it.',
  },
  {
    icon: Home,
    title: 'In-Home Service',
    desc: "Can't come to us? We come to you. Premium in-home beauty visits across Muqdisho.",
  },
  {
    icon: Gem,
    title: 'Premium Quality',
    desc: 'Only the finest products and skilled artists to ensure you look and feel your absolute best.',
  },
  {
    icon: Landmark,
    title: 'Somali Heritage',
    desc: 'Proudly Somali — blending traditional beauty rituals with modern luxury techniques.',
  },
];

const Features = () => (
  <section id="features" className="py-24 px-6 bg-[#2C2C2C]">
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ duration: 0.7 }}
        className="mb-16"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
          <Sparkle className="w-3.5 h-3.5" strokeWidth={2.5} /> Why Choose Us
        </span>
        <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl text-white mb-4">The Nuur Difference</h2>
        <p className="text-white/50 max-w-md text-sm leading-relaxed font-light">
          A sanctuary built around your comfort, style, and joy.
        </p>
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.6 }}
              whileHover={{ y: -4 }}
              className="bg-white/[0.04] border border-white/[0.07] rounded-2xl p-8 hover:bg-[#D4A373]/10 hover:border-[#D4A373]/30 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-[#D4A373]/15 flex items-center justify-center mb-5">
                <Icon className="w-6 h-6 text-[#D4A373]" strokeWidth={1.75} />
              </div>
              <h3 className="font-['Cormorant_Garamond'] text-xl text-white mb-3">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  </section>
);

export default Features;
