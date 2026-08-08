// ─────────────────────────────────────────────────────────────────────
// UI metadata (category labels/icons) + mappers between the backend
// ServiceProduct shape and the flat shape our components render.
// The actual catalogue lives in MongoDB — see backend/seedServices.js
// and src/api/client.js (getServices / adminGetAllServices).
// ─────────────────────────────────────────────────────────────────────
import {
  LayoutGrid, Wand2, Palette, Hand, Scissors, Droplet, Waves,
  Footprints, Flower2, Crown, Gem, Shirt, PartyPopper, GraduationCap, Tag,
} from 'lucide-react';

export const categories = [
  { key: 'all',              label: 'All Services',       icon: LayoutGrid,    group: null },
  { key: 'beauty',           label: 'Beauty Services',    icon: Wand2,         group: 'beauty' },
  { key: 'Dmakeup',          label: 'Makeup',             icon: Palette,       group: 'beauty' },
  { key: 'Nails',            label: 'Nails',              icon: Hand,          group: 'beauty' },
  { key: 'Tin haajin',       label: 'Hair Styling',       icon: Scissors,      group: 'beauty' },
  { key: 'Waji dhaq',        label: 'Facial',             icon: Droplet,       group: 'beauty' },
  { key: 'Spa',              label: 'Spa',                icon: Waves,         group: 'beauty' },
  { key: 'Lugo dhaq',        label: 'Pedicure/Manicure',  icon: Footprints,    group: 'beauty' },
  { key: 'Cilaan saar',      label: 'Henna',              icon: Flower2,       group: 'beauty' },
  { key: 'rental',           label: 'Bridal Rentals',     icon: Crown,         group: 'rental' },
  { key: 'Taajka maherka',   label: 'Mahr Crowns',        icon: Gem,           group: 'rental' },
  { key: 'Taajka arooska',   label: 'Bridal Crowns',      icon: Crown,         group: 'rental' },
  { key: 'Dircada arooska',  label: 'Bridal Diracs',      icon: Shirt,         group: 'rental' },
  { key: 'Dharka taajka',    label: 'Event Dresses',      icon: PartyPopper,   group: 'rental' },
  { key: 'Dhar graduate ah', label: 'Graduation Gowns',   icon: GraduationCap, group: 'graduation' },
  { key: 'discount',         label: 'Special Offers',     icon: Tag,           group: null },
];

// Real, bookable leaf categories only (excludes the "all/beauty/rental/discount" meta-filters above).
// The admin category dropdown is now backed by the dynamic Category collection instead — see
// getCategories()/adminCreateCategory() in api/client.js — but this stays as curated UI metadata
// (labels + icons) for the customer-facing category pills.
export const LEAF_CATEGORIES = categories
  .filter(c => !['all', 'beauty', 'rental', 'discount'].includes(c.key))
  .map(c => c.key);

// Category pills scoped to the Services page (bookable beauty appointments only).
export const SERVICE_PAGE_CATEGORIES = categories.filter(c =>
  ['all', 'Dmakeup', 'Nails', 'Tin haajin', 'Waji dhaq', 'Spa', 'Lugo dhaq', 'Cilaan saar', 'discount'].includes(c.key)
);

// Category pills scoped to the Shop page (bridal/event rentals + graduation gowns).
export const SHOP_PAGE_CATEGORIES = [
  { key: 'all', label: 'All Rentals', icon: LayoutGrid, group: null },
  ...categories.filter(c =>
    ['Taajka maherka', 'Taajka arooska', 'Dircada arooska', 'Dharka taajka', 'Dhar graduate ah', 'discount'].includes(c.key)
  ),
];

// Admin-created categories live in the backend Category collection and aren't in the
// curated list above. Whichever page fetches them calls registerDynamicCategories()
// so categoryGroupOf() can still report the right group (used for Overview stats etc).
const dynamicGroups = new Map();
export const registerDynamicCategories = (list = []) => {
  list.forEach(c => dynamicGroups.set(c.name, c.group));
};

export const categoryGroupOf = (cat) =>
  categories.find(c => c.key === cat)?.group || dynamicGroups.get(cat) || 'beauty';

// Backend ServiceProduct doc → flat shape used by ServiceCard / Home / Services / Shop / AdminDashboard
export const toUiService = (doc) => ({
  id: doc._id,
  title: doc.title,
  somali: doc.somaliName || '',
  desc: doc.description,
  cat: doc.category,
  group: categoryGroupOf(doc.category),
  isNew: !!doc.isNewArrival,
  duration: doc.durationMinutes || null,
  location: doc.location,
  price: doc.originalPrice,
  discountPrice: doc.discountPrice ?? null,
  expiry: doc.discountExpiryDate ?? null,
  img: doc.images?.[0] || '',
});

// Admin "Add Service" form values → backend ServiceProduct payload
// (discount/expiry/duration are set later via the Edit modal, not at creation)
export const toApiServicePayload = (form) => ({
  title: form.title,
  somaliName: form.somali,
  description: form.desc,
  category: form.cat,
  location: form.location,
  originalPrice: Number(form.price),
  images: form.img ? [form.img] : [],
  isNewArrival: true,
});

// Admin "Edit Service" form values → backend ServiceProduct payload.
// Discount/expiry are deliberately left out — they're managed separately via the
// dedicated Discount modal (see toApiDiscountPayload below) so a routine edit of
// title/price/etc never accidentally touches or clears an active discount.
export const toApiUpdatePayload = (form) => ({
  title: form.title,
  somaliName: form.somali,
  description: form.desc,
  category: form.cat,
  location: form.location,
  originalPrice: Number(form.price),
  durationMinutes: form.duration ? Number(form.duration) : null,
  images: form.img ? [form.img] : [],
});

// Discount modal form values → backend ServiceProduct payload (partial update).
export const toApiDiscountPayload = (form) => ({
  discountPrice: Number(form.price),
  discountExpiryDate: form.expiryDate,
});

// "Remove discount" → backend ServiceProduct payload (partial update).
export const CLEAR_DISCOUNT_PAYLOAD = { discountPrice: null, discountExpiryDate: null };
