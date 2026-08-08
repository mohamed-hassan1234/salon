// Seeds the Category/Location collections from the salon's original hardcoded
// lists, but only if the collections are empty — keeps existing dropdowns
// working with zero manual steps after the category/location schema change.
const Category = require('./models/Category');
const Location = require('./models/Location');

const DEFAULT_CATEGORIES = [
  { name: 'Dmakeup', group: 'beauty' },
  { name: 'Nails', group: 'beauty' },
  { name: 'Tin haajin', group: 'beauty' },
  { name: 'Waji dhaq', group: 'beauty' },
  { name: 'Spa', group: 'beauty' },
  { name: 'Lugo dhaq', group: 'beauty' },
  { name: 'Cilaan saar', group: 'beauty' },
  { name: 'Taajka maherka', group: 'rental' },
  { name: 'Taajka arooska', group: 'rental' },
  { name: 'Dircada arooska', group: 'rental' },
  { name: 'Dharka taajka', group: 'rental' },
  { name: 'Dhar graduate ah', group: 'graduation' },
];

const DEFAULT_LOCATIONS = ['Main Branch', 'City Center', 'In-Home Visit'];

const ensureDefaults = async () => {
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log(`Seeded ${DEFAULT_CATEGORIES.length} default categories.`);
  }

  const locationCount = await Location.countDocuments();
  if (locationCount === 0) {
    await Location.insertMany(DEFAULT_LOCATIONS.map(name => ({ name })));
    console.log(`Seeded ${DEFAULT_LOCATIONS.length} default locations.`);
  }
};

module.exports = ensureDefaults;
