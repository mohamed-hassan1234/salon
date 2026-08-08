import React from 'react';
import { motion } from 'framer-motion';
import { Sparkle } from 'lucide-react';
import { categories } from '../data/services';

const Categories = ({ active, onSelect, items, eyebrow, title, subtitle, bare = false }) => {
  const list = items || categories;

  const content = (
    <div className="max-w-6xl mx-auto">
      {!bare && (
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] uppercase text-[#D4A373] mb-3">
            <Sparkle className="w-3.5 h-3.5" strokeWidth={2.5} /> {eyebrow || 'Browse by Category'}
          </span>
          <h2 className="font-['Cormorant_Garamond'] text-4xl md:text-5xl text-[#2C2C2C] mb-4">{title || 'What Are You Looking For?'}</h2>
          <p className="text-[#2C2C2C]/60 max-w-md mx-auto text-sm leading-relaxed font-light">
            {subtitle || 'Filter through our full range of luxury beauty services and premium bridal rentals.'}
          </p>
        </div>
      )}

      {/* Category Pills */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="flex flex-wrap gap-3 justify-center"
      >
        {list.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <motion.button
                key={cat.key}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                onClick={() => onSelect(cat.key)}
                className={`flex items-center gap-2 px-5 py-3 rounded-full text-sm font-medium border transition-all duration-250 cursor-pointer
                  ${active === cat.key
                    ? 'bg-[#D4A373] text-white border-[#D4A373] -translate-y-0.5 shadow-lg shadow-[#D4A373]/25'
                    : 'bg-white text-[#2C2C2C] border-[#F4E1D2] hover:border-[#D4A373] hover:text-[#D4A373]'
                  }`}
              >
                <Icon className="w-4 h-4" strokeWidth={2} />
                <span>{cat.label}</span>
              </motion.button>
            );
        })}
      </motion.div>
    </div>
  );

  if (bare) return content;

  return (
    <section id="categories" className="py-24 px-6 bg-[#F5F0EA]">
      {content}
    </section>
  );
};

export default Categories;
