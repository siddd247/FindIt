import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

function genId() {
  return crypto.randomBytes(4).toString('hex');
}

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\+/g, '-plus')
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const products = [];

function addVariant(item) {
  const id = genId();
  const slug = slugify(item.variant_title);
  products.push({
    id,
    category: item.category,
    subcategory: item.subcategory,
    brand: item.brand,
    model_name: item.model_name,
    variant_title: item.variant_title,
    slug,
    release_year: item.release_year,
    approx_price_usd: item.approx_price_usd,
    specs: item.specs,
    search_keywords: item.search_keywords
  });
}

// ==========================================
// 1. PHONES - APPLE iPHONES (2018 - 2026)
// ==========================================
const iphoneGenerations = [
  // 2018
  {
    model: 'iPhone XR', year: 2018, chip: 'A12 Bionic', screen: '6.1-inch Liquid Retina', conn: '4G LTE', ram: '3GB',
    storages: [{ size: '64GB', price: 749 }, { size: '128GB', price: 799 }, { size: '256GB', price: 899 }],
    colors: ['Black', 'White', 'Blue', 'Yellow', 'Coral', '(PRODUCT)RED']
  },
  {
    model: 'iPhone XS', year: 2018, chip: 'A12 Bionic', screen: '5.8-inch Super Retina OLED', conn: '4G LTE', ram: '4GB',
    storages: [{ size: '64GB', price: 999 }, { size: '256GB', price: 1149 }, { size: '512GB', price: 1349 }],
    colors: ['Space Gray', 'Silver', 'Gold']
  },
  {
    model: 'iPhone XS Max', year: 2018, chip: 'A12 Bionic', screen: '6.5-inch Super Retina OLED', conn: '4G LTE', ram: '4GB',
    storages: [{ size: '64GB', price: 1099 }, { size: '256GB', price: 1249 }, { size: '512GB', price: 1449 }],
    colors: ['Space Gray', 'Silver', 'Gold']
  },
  // 2019
  {
    model: 'iPhone 11', year: 2019, chip: 'A13 Bionic', screen: '6.1-inch Liquid Retina', conn: '4G LTE', ram: '4GB',
    storages: [{ size: '64GB', price: 699 }, { size: '128GB', price: 749 }, { size: '256GB', price: 849 }],
    colors: ['Black', 'Green', 'Yellow', 'Purple', 'White', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 11 Pro', year: 2019, chip: 'A13 Bionic', screen: '5.8-inch Super Retina XDR OLED', conn: '4G LTE', ram: '4GB',
    storages: [{ size: '64GB', price: 999 }, { size: '256GB', price: 1149 }, { size: '512GB', price: 1349 }],
    colors: ['Midnight Green', 'Space Gray', 'Silver', 'Gold']
  },
  {
    model: 'iPhone 11 Pro Max', year: 2019, chip: 'A13 Bionic', screen: '6.5-inch Super Retina XDR OLED', conn: '4G LTE', ram: '4GB',
    storages: [{ size: '64GB', price: 1099 }, { size: '256GB', price: 1249 }, { size: '512GB', price: 1449 }],
    colors: ['Midnight Green', 'Space Gray', 'Silver', 'Gold']
  },
  // 2020
  {
    model: 'iPhone SE (2nd Gen)', year: 2020, chip: 'A13 Bionic', screen: '4.7-inch Retina HD', conn: '4G LTE', ram: '3GB',
    storages: [{ size: '64GB', price: 399 }, { size: '128GB', price: 449 }, { size: '256GB', price: 549 }],
    colors: ['Black', 'White', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 12 mini', year: 2020, chip: 'A14 Bionic', screen: '5.4-inch Super Retina XDR OLED', conn: '5G', ram: '4GB',
    storages: [{ size: '64GB', price: 699 }, { size: '128GB', price: 749 }, { size: '256GB', price: 849 }],
    colors: ['Black', 'White', 'Blue', 'Green', 'Purple', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 12', year: 2020, chip: 'A14 Bionic', screen: '6.1-inch Super Retina XDR OLED', conn: '5G', ram: '4GB',
    storages: [{ size: '64GB', price: 799 }, { size: '128GB', price: 849 }, { size: '256GB', price: 949 }],
    colors: ['Black', 'White', 'Blue', 'Green', 'Purple', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 12 Pro', year: 2020, chip: 'A14 Bionic', screen: '6.1-inch Super Retina XDR OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 999 }, { size: '256GB', price: 1099 }, { size: '512GB', price: 1299 }],
    colors: ['Pacific Blue', 'Gold', 'Graphite', 'Silver']
  },
  {
    model: 'iPhone 12 Pro Max', year: 2020, chip: 'A14 Bionic', screen: '6.7-inch Super Retina XDR OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 1099 }, { size: '256GB', price: 1199 }, { size: '512GB', price: 1399 }],
    colors: ['Pacific Blue', 'Gold', 'Graphite', 'Silver']
  },
  // 2021
  {
    model: 'iPhone 13 mini', year: 2021, chip: 'A15 Bionic', screen: '5.4-inch Super Retina XDR OLED', conn: '5G', ram: '4GB',
    storages: [{ size: '128GB', price: 699 }, { size: '256GB', price: 799 }, { size: '512GB', price: 999 }],
    colors: ['Midnight', 'Starlight', 'Blue', 'Pink', 'Green', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 13', year: 2021, chip: 'A15 Bionic', screen: '6.1-inch Super Retina XDR OLED', conn: '5G', ram: '4GB',
    storages: [{ size: '128GB', price: 799 }, { size: '256GB', price: 899 }, { size: '512GB', price: 1099 }],
    colors: ['Midnight', 'Starlight', 'Blue', 'Pink', 'Green', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 13 Pro', year: 2021, chip: 'A15 Bionic', screen: '6.1-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 999 }, { size: '256GB', price: 1099 }, { size: '512GB', price: 1299 }, { size: '1TB', price: 1499 }],
    colors: ['Sierra Blue', 'Graphite', 'Gold', 'Silver', 'Alpine Green']
  },
  {
    model: 'iPhone 13 Pro Max', year: 2021, chip: 'A15 Bionic', screen: '6.7-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 1099 }, { size: '256GB', price: 1199 }, { size: '512GB', price: 1399 }, { size: '1TB', price: 1599 }],
    colors: ['Sierra Blue', 'Graphite', 'Gold', 'Silver', 'Alpine Green']
  },
  // 2022
  {
    model: 'iPhone SE (3rd Gen)', year: 2022, chip: 'A15 Bionic', screen: '4.7-inch Retina HD', conn: '5G', ram: '4GB',
    storages: [{ size: '64GB', price: 429 }, { size: '128GB', price: 479 }, { size: '256GB', price: 579 }],
    colors: ['Midnight', 'Starlight', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 14', year: 2022, chip: 'A15 Bionic', screen: '6.1-inch Super Retina XDR OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 799 }, { size: '256GB', price: 899 }, { size: '512GB', price: 1099 }],
    colors: ['Midnight', 'Starlight', 'Blue', 'Purple', 'Yellow', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 14 Plus', year: 2022, chip: 'A15 Bionic', screen: '6.7-inch Super Retina XDR OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 899 }, { size: '256GB', price: 999 }, { size: '512GB', price: 1199 }],
    colors: ['Midnight', 'Starlight', 'Blue', 'Purple', 'Yellow', '(PRODUCT)RED']
  },
  {
    model: 'iPhone 14 Pro', year: 2022, chip: 'A16 Bionic', screen: '6.1-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 999 }, { size: '256GB', price: 1099 }, { size: '512GB', price: 1299 }, { size: '1TB', price: 1499 }],
    colors: ['Deep Purple', 'Space Black', 'Gold', 'Silver']
  },
  {
    model: 'iPhone 14 Pro Max', year: 2022, chip: 'A16 Bionic', screen: '6.7-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 1099 }, { size: '256GB', price: 1199 }, { size: '512GB', price: 1399 }, { size: '1TB', price: 1599 }],
    colors: ['Deep Purple', 'Space Black', 'Gold', 'Silver']
  },
  // 2023
  {
    model: 'iPhone 15', year: 2023, chip: 'A16 Bionic', screen: '6.1-inch Super Retina XDR OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 799 }, { size: '256GB', price: 899 }, { size: '512GB', price: 1099 }],
    colors: ['Black', 'Blue', 'Green', 'Yellow', 'Pink']
  },
  {
    model: 'iPhone 15 Plus', year: 2023, chip: 'A16 Bionic', screen: '6.7-inch Super Retina XDR OLED', conn: '5G', ram: '6GB',
    storages: [{ size: '128GB', price: 899 }, { size: '256GB', price: 999 }, { size: '512GB', price: 1199 }],
    colors: ['Black', 'Blue', 'Green', 'Yellow', 'Pink']
  },
  {
    model: 'iPhone 15 Pro', year: 2023, chip: 'A17 Pro', screen: '6.1-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '128GB', price: 999 }, { size: '256GB', price: 1099 }, { size: '512GB', price: 1299 }, { size: '1TB', price: 1499 }],
    colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium']
  },
  {
    model: 'iPhone 15 Pro Max', year: 2023, chip: 'A17 Pro', screen: '6.7-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '256GB', price: 1199 }, { size: '512GB', price: 1399 }, { size: '1TB', price: 1599 }],
    colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium']
  },
  // 2024
  {
    model: 'iPhone 16', year: 2024, chip: 'A18', screen: '6.1-inch Super Retina XDR OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '128GB', price: 799 }, { size: '256GB', price: 899 }, { size: '512GB', price: 1099 }],
    colors: ['Black', 'White', 'Pink', 'Teal', 'Ultramarine']
  },
  {
    model: 'iPhone 16 Plus', year: 2024, chip: 'A18', screen: '6.7-inch Super Retina XDR OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '128GB', price: 899 }, { size: '256GB', price: 999 }, { size: '512GB', price: 1199 }],
    colors: ['Black', 'White', 'Pink', 'Teal', 'Ultramarine']
  },
  {
    model: 'iPhone 16 Pro', year: 2024, chip: 'A18 Pro', screen: '6.3-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '128GB', price: 999 }, { size: '256GB', price: 1099 }, { size: '512GB', price: 1299 }, { size: '1TB', price: 1499 }],
    colors: ['Desert Titanium', 'Natural Titanium', 'White Titanium', 'Black Titanium']
  },
  {
    model: 'iPhone 16 Pro Max', year: 2024, chip: 'A18 Pro', screen: '6.9-inch Super Retina XDR 120Hz OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '256GB', price: 1199 }, { size: '512GB', price: 1399 }, { size: '1TB', price: 1599 }],
    colors: ['Desert Titanium', 'Natural Titanium', 'White Titanium', 'Black Titanium']
  },
  // 2025 - 2026
  {
    model: 'iPhone 16e', year: 2025, chip: 'A18', screen: '6.1-inch Super Retina XDR OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '128GB', price: 599 }, { size: '256GB', price: 699 }],
    colors: ['Black', 'White']
  },
  {
    model: 'iPhone 17', year: 2025, chip: 'A19', screen: '6.3-inch ProMotion 120Hz OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '128GB', price: 829 }, { size: '256GB', price: 929 }, { size: '512GB', price: 1129 }],
    colors: ['Space Gray', 'Silver', 'Cosmic Blue', 'Sage']
  },
  {
    model: 'iPhone 17 Pro', year: 2025, chip: 'A19 Pro', screen: '6.3-inch ProMotion 120Hz OLED', conn: '5G', ram: '12GB',
    storages: [{ size: '256GB', price: 1099 }, { size: '512GB', price: 1299 }, { size: '1TB', price: 1499 }],
    colors: ['Cosmic Titanium', 'Silver Titanium', 'Deep Black Titanium']
  },
  {
    model: 'iPhone 17 Pro Max', year: 2025, chip: 'A19 Pro', screen: '6.9-inch ProMotion 120Hz OLED', conn: '5G', ram: '12GB',
    storages: [{ size: '256GB', price: 1249 }, { size: '512GB', price: 1449 }, { size: '1TB', price: 1649 }, { size: '2TB', price: 1899 }],
    colors: ['Cosmic Titanium', 'Silver Titanium', 'Deep Black Titanium']
  },
  {
    model: 'iPhone 17 Slim Air', year: 2025, chip: 'A19 Pro', screen: '6.6-inch Ultra-Slim OLED', conn: '5G', ram: '8GB',
    storages: [{ size: '256GB', price: 1199 }, { size: '512GB', price: 1399 }],
    colors: ['Sky Blue', 'Light Gold', 'Space Black']
  },
  {
    model: 'iPhone 18 Pro Max', year: 2026, chip: 'A20 Pro', screen: '6.9-inch Under-Display FaceID OLED', conn: '5G', ram: '12GB',
    storages: [{ size: '256GB', price: 1299 }, { size: '512GB', price: 1499 }, { size: '1TB', price: 1699 }],
    colors: ['Nebula Titanium', 'Graphite Titanium', 'Pure White']
  }
];

iphoneGenerations.forEach(g => {
  g.storages.forEach(st => {
    g.colors.forEach(col => {
      addVariant({
        category: 'Phones',
        subcategory: 'Smartphones',
        brand: 'Apple',
        model_name: g.model,
        variant_title: `Apple ${g.model} (${st.size} - ${col})`,
        release_year: g.year,
        approx_price_usd: st.price,
        specs: {
          storage: st.size,
          ram: g.ram,
          color: col,
          screen_size: g.screen,
          chipset: g.chip,
          connectivity: g.conn
        },
        search_keywords: ['apple', 'iphone', g.model.toLowerCase(), col.toLowerCase(), st.size.toLowerCase(), 'ios', 'smartphone']
      });
    });
  });
});

// ==========================================
// 2. PHONES - SAMSUNG GALAXY (S, A, M, Z series)
// ==========================================
const samsungModels = [
  // S24 series
  {
    model: 'Galaxy S24 Ultra', year: 2024, chip: 'Snapdragon 8 Gen 3', screen: '6.8-inch Dynamic AMOLED 2X 120Hz',
    variants: [
      { storage: '256GB', ram: '12GB', price: 1299 },
      { storage: '512GB', ram: '12GB', price: 1419 },
      { storage: '1TB', ram: '12GB', price: 1659 }
    ],
    colors: ['Titanium Gray', 'Titanium Black', 'Titanium Violet', 'Titanium Yellow']
  },
  {
    model: 'Galaxy S24+', year: 2024, chip: 'Exynos 2400 / Snapdragon 8 Gen 3', screen: '6.7-inch Dynamic AMOLED 2X 120Hz',
    variants: [
      { storage: '256GB', ram: '12GB', price: 999 },
      { storage: '512GB', ram: '12GB', price: 1119 }
    ],
    colors: ['Onyx Black', 'Marble Gray', 'Cobalt Violet', 'Amber Yellow']
  },
  {
    model: 'Galaxy S24', year: 2024, chip: 'Exynos 2400 / Snapdragon 8 Gen 3', screen: '6.2-inch Dynamic AMOLED 2X 120Hz',
    variants: [
      { storage: '128GB', ram: '8GB', price: 799 },
      { storage: '256GB', ram: '8GB', price: 859 }
    ],
    colors: ['Onyx Black', 'Marble Gray', 'Cobalt Violet', 'Amber Yellow']
  },
  // S23 series
  {
    model: 'Galaxy S23 Ultra', year: 2023, chip: 'Snapdragon 8 Gen 2 Mobile Platform for Galaxy', screen: '6.8-inch Dynamic AMOLED 2X 120Hz',
    variants: [
      { storage: '256GB', ram: '8GB', price: 1199 },
      { storage: '512GB', ram: '12GB', price: 1379 }
    ],
    colors: ['Phantom Black', 'Green', 'Cream', 'Lavender']
  },
  {
    model: 'Galaxy S23', year: 2023, chip: 'Snapdragon 8 Gen 2 for Galaxy', screen: '6.1-inch Dynamic AMOLED 2X 120Hz',
    variants: [
      { storage: '128GB', ram: '8GB', price: 699 },
      { storage: '256GB', ram: '8GB', price: 759 }
    ],
    colors: ['Phantom Black', 'Cream', 'Green', 'Lavender']
  },
  // S22 series
  {
    model: 'Galaxy S22 Ultra', year: 2022, chip: 'Snapdragon 8 Gen 1', screen: '6.8-inch Dynamic AMOLED 2X 120Hz',
    variants: [
      { storage: '128GB', ram: '8GB', price: 899 },
      { storage: '256GB', ram: '12GB', price: 999 }
    ],
    colors: ['Phantom Black', 'Phantom White', 'Burgundy', 'Green']
  },
  // S25 Ultra (2025)
  {
    model: 'Galaxy S25 Ultra', year: 2025, chip: 'Snapdragon 8 Elite', screen: '6.86-inch Dynamic AMOLED 2X 120Hz',
    variants: [
      { storage: '256GB', ram: '12GB', price: 1299 },
      { storage: '512GB', ram: '16GB', price: 1449 },
      { storage: '1TB', ram: '16GB', price: 1699 }
    ],
    colors: ['Titanium Silver Blue', 'Titanium Black', 'Titanium Gray']
  },
  // A Series
  {
    model: 'Galaxy A55 5G', year: 2024, chip: 'Exynos 1480', screen: '6.6-inch Super AMOLED 120Hz',
    variants: [
      { storage: '128GB', ram: '8GB', price: 399 },
      { storage: '256GB', ram: '8GB', price: 449 }
    ],
    colors: ['Awesome Iceblue', 'Awesome Navy', 'Awesome Lilac', 'Awesome Lemon']
  },
  {
    model: 'Galaxy A35 5G', year: 2024, chip: 'Exynos 1380', screen: '6.6-inch Super AMOLED 120Hz',
    variants: [
      { storage: '128GB', ram: '6GB', price: 320 },
      { storage: '256GB', ram: '8GB', price: 370 }
    ],
    colors: ['Awesome Navy', 'Awesome Iceblue', 'Awesome Lilac']
  },
  {
    model: 'Galaxy A54 5G', year: 2023, chip: 'Exynos 1380', screen: '6.4-inch Super AMOLED 120Hz',
    variants: [
      { storage: '128GB', ram: '8GB', price: 349 },
      { storage: '256GB', ram: '8GB', price: 399 }
    ],
    colors: ['Awesome Lime', 'Awesome Graphite', 'Awesome Violet', 'Awesome White']
  },
  {
    model: 'Galaxy A15 5G', year: 2024, chip: 'MediaTek Dimensity 6100+', screen: '6.5-inch Super AMOLED 90Hz',
    variants: [
      { storage: '128GB', ram: '6GB', price: 199 },
      { storage: '256GB', ram: '8GB', price: 239 }
    ],
    colors: ['Blue Black', 'Light Blue', 'Yellow']
  },
  // M Series
  {
    model: 'Galaxy M55 5G', year: 2024, chip: 'Snapdragon 7 Gen 1', screen: '6.7-inch Super AMOLED Plus 120Hz',
    variants: [
      { storage: '128GB', ram: '8GB', price: 310 },
      { storage: '256GB', ram: '12GB', price: 360 }
    ],
    colors: ['Dark Cyan', 'Light Green']
  },
  {
    model: 'Galaxy M35 5G', year: 2024, chip: 'Exynos 1380', screen: '6.6-inch Super AMOLED 120Hz (6000mAh)',
    variants: [
      { storage: '128GB', ram: '6GB', price: 240 },
      { storage: '256GB', ram: '8GB', price: 280 }
    ],
    colors: ['Daybreak Blue', 'Moonlight Blue', 'Thunder Grey']
  },
  {
    model: 'Galaxy M14 5G', year: 2023, chip: 'Exynos 1330', screen: '6.6-inch PLS LCD 90Hz',
    variants: [
      { storage: '128GB', ram: '4GB', price: 170 },
      { storage: '128GB', ram: '6GB', price: 190 }
    ],
    colors: ['Berry Blue', 'Smoke Teal', 'Icy Silver']
  },
  // Z Fold / Flip
  {
    model: 'Galaxy Z Fold 6', year: 2024, chip: 'Snapdragon 8 Gen 3 for Galaxy', screen: '7.6-inch Foldable Dynamic AMOLED 2X',
    variants: [
      { storage: '256GB', ram: '12GB', price: 1899 },
      { storage: '512GB', ram: '12GB', price: 2019 }
    ],
    colors: ['Silver Shadow', 'Navy', 'Pink']
  },
  {
    model: 'Galaxy Z Flip 6', year: 2024, chip: 'Snapdragon 8 Gen 3 for Galaxy', screen: '6.7-inch Foldable Dynamic AMOLED 2X',
    variants: [
      { storage: '256GB', ram: '12GB', price: 1099 },
      { storage: '512GB', ram: '12GB', price: 1219 }
    ],
    colors: ['Blue', 'Mint', 'Silver Shadow', 'Yellow']
  }
];

samsungModels.forEach(m => {
  m.variants.forEach(v => {
    m.colors.forEach(col => {
      addVariant({
        category: 'Phones',
        subcategory: 'Smartphones',
        brand: 'Samsung',
        model_name: m.model,
        variant_title: `Samsung ${m.model} (${v.storage}/${v.ram} - ${col})`,
        release_year: m.year,
        approx_price_usd: v.price,
        specs: {
          storage: v.storage,
          ram: v.ram,
          color: col,
          screen_size: m.screen,
          chipset: m.chip,
          connectivity: '5G'
        },
        search_keywords: ['samsung', 'galaxy', m.model.toLowerCase(), col.toLowerCase(), v.storage.toLowerCase(), 'one ui', 'android']
      });
    });
  });
});

// ==========================================
// 3. PHONES - REALME, REDMI/XIAOMI, POCO, VIVO, OPPO, ONEPLUS
// ==========================================
const otherBrands = [
  // Realme 10, 11, 12, 13 Series
  {
    brand: 'Realme', model: 'Realme 12 Pro+ 5G', year: 2024, chip: 'Snapdragon 7s Gen 2', screen: '6.7-inch Curved AMOLED 120Hz',
    variants: [{ storage: '256GB', ram: '8GB', price: 349 }, { storage: '256GB', ram: '12GB', price: 389 }],
    colors: ['Submarine Blue', 'Navigator Beige']
  },
  {
    brand: 'Realme', model: 'Realme 12+ 5G', year: 2024, chip: 'MediaTek Dimensity 7050', screen: '6.67-inch AMOLED 120Hz',
    variants: [{ storage: '128GB', ram: '8GB', price: 249 }, { storage: '256GB', ram: '8GB', price: 279 }],
    colors: ['Pioneer Green', 'Navigator Beige']
  },
  {
    brand: 'Realme', model: 'Realme 11 Pro+ 5G', year: 2023, chip: 'MediaTek Dimensity 7050', screen: '6.7-inch Curved AMOLED 120Hz (200MP)',
    variants: [{ storage: '256GB', ram: '8GB', price: 329 }, { storage: '256GB', ram: '12GB', price: 369 }],
    colors: ['Sunrise Beige', 'Oasis Green', 'Astral Black']
  },
  {
    brand: 'Realme', model: 'Realme 10 Pro+ 5G', year: 2022, chip: 'MediaTek Dimensity 1080', screen: '6.7-inch Curved AMOLED 120Hz',
    variants: [{ storage: '128GB', ram: '6GB', price: 279 }, { storage: '256GB', ram: '8GB', price: 319 }],
    colors: ['Hyperspace Gold', 'Dark Matter', 'Nebula Blue']
  },
  {
    brand: 'Realme', model: 'Realme GT 6', year: 2024, chip: 'Snapdragon 8s Gen 3', screen: '6.78-inch 120Hz 6000-nit LTPO AMOLED',
    variants: [{ storage: '256GB', ram: '8GB', price: 499 }, { storage: '512GB', ram: '16GB', price: 599 }],
    colors: ['Fluid Silver', 'Razor Green']
  },
  // Xiaomi / Redmi
  {
    brand: 'Xiaomi', model: 'Redmi Note 13 Pro+ 5G', year: 2024, chip: 'Dimensity 7200 Ultra', screen: '6.67-inch 1.5K Curved AMOLED',
    variants: [{ storage: '256GB', ram: '8GB', price: 379 }, { storage: '512GB', ram: '12GB', price: 429 }],
    colors: ['Fusion Black', 'Fusion White', 'Fusion Purple']
  },
  {
    brand: 'Xiaomi', model: 'Redmi Note 13 Pro 5G', year: 2024, chip: 'Snapdragon 7s Gen 2', screen: '6.67-inch 1.5K AMOLED 120Hz',
    variants: [{ storage: '128GB', ram: '8GB', price: 299 }, { storage: '256GB', ram: '12GB', price: 339 }],
    colors: ['Midnight Black', 'Aurora Purple', 'Ocean Teal']
  },
  {
    brand: 'Xiaomi', model: 'Redmi Note 13 5G', year: 2024, chip: 'Dimensity 6080', screen: '6.67-inch AMOLED 120Hz',
    variants: [{ storage: '128GB', ram: '6GB', price: 219 }, { storage: '256GB', ram: '8GB', price: 249 }],
    colors: ['Graphite Black', 'Artic White', 'Ocean Teal']
  },
  {
    brand: 'Xiaomi', model: 'Redmi Note 12 Pro 5G', year: 2023, chip: 'Dimensity 1080', screen: '6.67-inch OLED 120Hz',
    variants: [{ storage: '128GB', ram: '6GB', price: 249 }, { storage: '256GB', ram: '8GB', price: 289 }],
    colors: ['Glacier Blue', 'Onyx Black', 'Stardust Purple']
  },
  {
    brand: 'Xiaomi', model: 'Xiaomi 14 Ultra', year: 2024, chip: 'Snapdragon 8 Gen 3', screen: '6.73-inch LTPO AMOLED (Leica Quad Cam)',
    variants: [{ storage: '512GB', ram: '16GB', price: 1299 }],
    colors: ['Black', 'White']
  },
  // POCO
  {
    brand: 'POCO', model: 'POCO X6 Pro 5G', year: 2024, chip: 'Dimensity 8300 Ultra', screen: '6.67-inch Flow AMOLED 120Hz',
    variants: [{ storage: '256GB', ram: '8GB', price: 299 }, { storage: '512GB', ram: '12GB', price: 349 }],
    colors: ['Racing Yellow', 'Spectre Black', 'Steel Gray']
  },
  {
    brand: 'POCO', model: 'POCO F6 Pro', year: 2024, chip: 'Snapdragon 8 Gen 2', screen: '6.67-inch WQHD+ Flow AMOLED 120Hz',
    variants: [{ storage: '256GB', ram: '12GB', price: 489 }, { storage: '512GB', ram: '12GB', price: 549 }],
    colors: ['Black', 'White']
  },
  {
    brand: 'POCO', model: 'POCO M6 Pro 5G', year: 2023, chip: 'Snapdragon 4 Gen 2', screen: '6.79-inch FHD+ 90Hz',
    variants: [{ storage: '64GB', ram: '4GB', price: 149 }, { storage: '128GB', ram: '6GB', price: 179 }],
    colors: ['Power Black', 'Forest Green']
  },
  // Vivo
  {
    brand: 'Vivo', model: 'Vivo X100 Pro', year: 2024, chip: 'Dimensity 9300', screen: '6.78-inch LTPO AMOLED (ZEISS APO Telephoto)',
    variants: [{ storage: '512GB', ram: '16GB', price: 999 }],
    colors: ['Asteroid Black', 'Sunset Orange']
  },
  {
    brand: 'Vivo', model: 'Vivo V30 Pro', year: 2024, chip: 'Dimensity 8200', screen: '6.78-inch 1.5K AMOLED 120Hz',
    variants: [{ storage: '256GB', ram: '8GB', price: 479 }, { storage: '512GB', ram: '12GB', price: 529 }],
    colors: ['Andaman Blue', 'Classic Black']
  },
  {
    brand: 'Vivo', model: 'Vivo T3 5G', year: 2024, chip: 'Dimensity 7200', screen: '6.67-inch AMOLED 120Hz',
    variants: [{ storage: '128GB', ram: '8GB', price: 239 }, { storage: '256GB', ram: '8GB', price: 269 }],
    colors: ['Cosmic Blue', 'Crystal Flake']
  },
  // OPPO
  {
    brand: 'OPPO', model: 'Reno 12 Pro 5G', year: 2024, chip: 'Dimensity 7300-Energy', screen: '6.7-inch Quad-Curved AMOLED 120Hz',
    variants: [{ storage: '256GB', ram: '12GB', price: 449 }, { storage: '512GB', ram: '12GB', price: 499 }],
    colors: ['Sunset Gold', 'Space Brown']
  },
  {
    brand: 'OPPO', model: 'Find X7 Ultra', year: 2024, chip: 'Snapdragon 8 Gen 3', screen: '6.82-inch LTPO AMOLED (Dual Periscope)',
    variants: [{ storage: '256GB', ram: '16GB', price: 1049 }, { storage: '512GB', ram: '16GB', price: 1149 }],
    colors: ['Ocean Blue', 'Sepia Brown', 'Tailored Black']
  },
  // OnePlus
  {
    brand: 'OnePlus', model: 'OnePlus 12', year: 2024, chip: 'Snapdragon 8 Gen 3', screen: '6.82-inch 2K ProXDR LTPO AMOLED',
    variants: [{ storage: '256GB', ram: '12GB', price: 799 }, { storage: '512GB', ram: '16GB', price: 899 }],
    colors: ['Silky Black', 'Flowy Emerald']
  },
  {
    brand: 'OnePlus', model: 'OnePlus 12R', year: 2024, chip: 'Snapdragon 8 Gen 2', screen: '6.78-inch 1.5K ProXDR AMOLED 120Hz',
    variants: [{ storage: '128GB', ram: '8GB', price: 499 }, { storage: '256GB', ram: '16GB', price: 599 }],
    colors: ['Iron Gray', 'Cool Blue']
  },
  {
    brand: 'OnePlus', model: 'OnePlus Nord CE 4', year: 2024, chip: 'Snapdragon 7 Gen 3', screen: '6.7-inch Fluid AMOLED 120Hz',
    variants: [{ storage: '128GB', ram: '8GB', price: 299 }, { storage: '256GB', ram: '8GB', price: 339 }],
    colors: ['Dark Chrome', 'Celadon Marble']
  }
];

otherBrands.forEach(b => {
  b.variants.forEach(v => {
    b.colors.forEach(col => {
      addVariant({
        category: 'Phones',
        subcategory: 'Smartphones',
        brand: b.brand,
        model_name: b.model,
        variant_title: `${b.brand} ${b.model} (${v.storage}/${v.ram} - ${col})`,
        release_year: b.year,
        approx_price_usd: v.price,
        specs: {
          storage: v.storage,
          ram: v.ram,
          color: col,
          screen_size: b.screen,
          chipset: b.chip,
          connectivity: '5G'
        },
        search_keywords: [b.brand.toLowerCase(), b.model.toLowerCase(), col.toLowerCase(), v.storage.toLowerCase(), 'smartphone', 'android']
      });
    });
  });
});

// ==========================================
// 4. AUDIO (Over-Ear, TWS, Wings, Sony, Apple, Bose, Sennheiser, JBL, boAt)
// ==========================================
const audioProducts = [
  // Sony XM series
  {
    brand: 'Sony', model: 'WH-1000XM6', subcat: 'Wireless Headphones', year: 2025, price: 449,
    colors: ['Black', 'Silver', 'Midnight Blue'],
    specs: { battery_life: '36 hours', noise_cancellation: 'HD Noise Canceling Processor QN2', driver_size: '30mm Carbon Fiber', connectivity: 'Bluetooth 5.4, 3.5mm', charging: 'USB-C Quick Charge' }
  },
  {
    brand: 'Sony', model: 'WH-1000XM5', subcat: 'Wireless Headphones', year: 2022, price: 399,
    colors: ['Black', 'Silver', 'Midnight Blue', 'Smoky Pink'],
    specs: { battery_life: '30 hours', noise_cancellation: 'Dual Processor ANC', driver_size: '30mm', connectivity: 'Bluetooth 5.2, 3.5mm', charging: 'USB-C PD' }
  },
  {
    brand: 'Sony', model: 'WH-1000XM4', subcat: 'Wireless Headphones', year: 2020, price: 349,
    colors: ['Black', 'Silver', 'Midnight Blue'],
    specs: { battery_life: '30 hours', noise_cancellation: 'QN1 Processor ANC', driver_size: '40mm', connectivity: 'Bluetooth 5.0, 3.5mm', charging: 'USB-C' }
  },
  {
    brand: 'Sony', model: 'WF-1000XM5', subcat: 'Wireless Earbuds', year: 2023, price: 299,
    colors: ['Black', 'Silver'],
    specs: { battery_life: '8 hours (24 with case)', noise_cancellation: 'Dynamic Driver X ANC', connectivity: 'Bluetooth 5.3, LDAC', charging: 'Qi Wireless & USB-C' }
  },
  // Apple AirPods
  {
    brand: 'Apple', model: 'AirPods Pro 2', subcat: 'Wireless Earbuds', year: 2023, price: 249,
    colors: ['White'],
    specs: { battery_life: '6 hours (30 with case)', noise_cancellation: 'Active Noise Canceling with Transparency & Adaptive Audio', chipset: 'Apple H2', connectivity: 'Bluetooth 5.3', charging: 'MagSafe USB-C' }
  },
  {
    brand: 'Apple', model: 'AirPods 4 with Active Noise Cancellation', subcat: 'Wireless Earbuds', year: 2024, price: 179,
    colors: ['White'],
    specs: { battery_life: '5 hours (30 with case)', noise_cancellation: 'Active Noise Cancellation', chipset: 'Apple H2', connectivity: 'Bluetooth 5.3', charging: 'USB-C & Apple Watch puck' }
  },
  {
    brand: 'Apple', model: 'AirPods 4', subcat: 'Wireless Earbuds', year: 2024, price: 129,
    colors: ['White'],
    specs: { battery_life: '5 hours (30 with case)', noise_cancellation: 'None (Open Ear)', chipset: 'Apple H2', connectivity: 'Bluetooth 5.3', charging: 'USB-C' }
  },
  {
    brand: 'Apple', model: 'AirPods Max (USB-C)', subcat: 'Wireless Headphones', year: 2024, price: 549,
    colors: ['Midnight', 'Starlight', 'Blue', 'Purple', 'Orange'],
    specs: { battery_life: '20 hours', noise_cancellation: 'Pro-level Active Noise Cancellation', chipset: 'Apple H1 (dual)', connectivity: 'Bluetooth 5.0', charging: 'USB-C' }
  },
  // Bose
  {
    brand: 'Bose', model: 'QuietComfort Ultra Headphones', subcat: 'Wireless Headphones', year: 2023, price: 429,
    colors: ['Black', 'White Smoke', 'Sandstone'],
    specs: { battery_life: '24 hours', noise_cancellation: 'CustomTune ANC & Immersive Audio', connectivity: 'Bluetooth 5.3', charging: 'USB-C' }
  },
  {
    brand: 'Bose', model: 'QuietComfort Ultra Earbuds', subcat: 'Wireless Earbuds', year: 2023, price: 299,
    colors: ['Black', 'White Smoke', 'Moonstone Blue'],
    specs: { battery_life: '6 hours (24 with case)', noise_cancellation: 'World-class ANC', connectivity: 'Bluetooth 5.3', charging: 'USB-C' }
  },
  // Wings Lifestyle Earbuds
  {
    brand: 'Wings Lifestyle', model: 'Phantom 380', subcat: 'Wireless Earbuds', year: 2023, price: 25,
    colors: ['Black', 'White'],
    specs: { battery_life: '50 hours playback', latency: '40ms Ultra-low gaming latency', noise_cancellation: 'Environmental Noise Cancellation (ENC)', connectivity: 'Bluetooth 5.3' }
  },
  {
    brand: 'Wings Lifestyle', model: 'Fandom True Wireless', subcat: 'Wireless Earbuds', year: 2024, price: 30,
    colors: ['Gunmetal', 'Electric Blue'],
    specs: { battery_life: '45 hours total', driver_size: '13mm high bass drivers', connectivity: 'Bluetooth 5.3' }
  },
  // boAt & JBL
  {
    brand: 'boAt', model: 'Airdopes 141', subcat: 'Wireless Earbuds', year: 2023, price: 20,
    colors: ['Bold Black', 'Cider Cyan', 'Pure White'],
    specs: { battery_life: '42 hours total', charging: 'ASAP Fast Charge', driver_size: '8mm drivers', connectivity: 'Bluetooth 5.1' }
  },
  {
    brand: 'JBL', model: 'Tune 770NC', subcat: 'Wireless Headphones', year: 2024, price: 129,
    colors: ['Black', 'Blue', 'White'],
    specs: { battery_life: '70 hours (44 with ANC)', noise_cancellation: 'Adaptive Noise Cancelling', connectivity: 'Bluetooth 5.3', charging: 'Speed Charge USB-C' }
  }
];

audioProducts.forEach(a => {
  a.colors.forEach(col => {
    addVariant({
      category: 'Audio',
      subcategory: a.subcat,
      brand: a.brand,
      model_name: a.model,
      variant_title: `${a.brand} ${a.model} (${col})`,
      release_year: a.year,
      approx_price_usd: a.price,
      specs: { ...a.specs, color: col },
      search_keywords: [a.brand.toLowerCase(), a.model.toLowerCase(), a.subcat.toLowerCase(), col.toLowerCase(), 'bluetooth audio', 'earbuds', 'headphones']
    });
  });
});

// ==========================================
// 5. LAPTOPS (Apple, Lenovo, ASUS ROG, Acer, HP, Dell)
// ==========================================
const laptopModels = [
  // Apple MacBooks
  {
    brand: 'Apple', model: 'MacBook Pro 16 M4 Pro/Max', year: 2024, screen: '16.2-inch Liquid Retina XDR 120Hz',
    variants: [
      { ram: '24GB Unified', storage: '512GB SSD', chip: 'Apple M4 Pro (14-core CPU, 20-core GPU)', price: 2499 },
      { ram: '36GB Unified', storage: '1TB SSD', chip: 'Apple M4 Max (14-core CPU, 32-core GPU)', price: 3499 }
    ],
    colors: ['Space Black', 'Silver']
  },
  {
    brand: 'Apple', model: 'MacBook Pro 14 M4', year: 2024, screen: '14.2-inch Liquid Retina XDR 120Hz',
    variants: [
      { ram: '16GB Unified', storage: '512GB SSD', chip: 'Apple M4 (10-core CPU, 10-core GPU)', price: 1599 },
      { ram: '24GB Unified', storage: '1TB SSD', chip: 'Apple M4 Pro (12-core CPU, 16-core GPU)', price: 1999 }
    ],
    colors: ['Space Black', 'Silver']
  },
  {
    brand: 'Apple', model: 'MacBook Air 13 M3', year: 2024, screen: '13.6-inch Liquid Retina',
    variants: [
      { ram: '16GB Unified', storage: '256GB SSD', chip: 'Apple M3 (8-core CPU, 8-core GPU)', price: 1099 },
      { ram: '16GB Unified', storage: '512GB SSD', chip: 'Apple M3 (8-core CPU, 10-core GPU)', price: 1299 }
    ],
    colors: ['Midnight', 'Starlight', 'Space Gray', 'Silver']
  },
  // Lenovo
  {
    brand: 'Lenovo', model: 'ThinkPad X1 Carbon Gen 12', year: 2024, screen: '14-inch 2.8K OLED 120Hz',
    variants: [
      { ram: '16GB LPDDR5X', storage: '512GB PCIe Gen4 SSD', chip: 'Intel Core Ultra 7 155H', price: 1699 },
      { ram: '32GB LPDDR5X', storage: '1TB PCIe Gen4 SSD', chip: 'Intel Core Ultra 7 165H', price: 1999 }
    ],
    colors: ['Deep Black']
  },
  {
    brand: 'Lenovo', model: 'Legion Pro 7i Gen 9', year: 2024, screen: '16-inch WQXGA 240Hz IPS',
    variants: [
      { ram: '32GB DDR5', storage: '1TB SSD', chip: 'Intel Core i9-14900HX', gpu: 'NVIDIA RTX 4080 12GB', price: 2399 },
      { ram: '32GB DDR5', storage: '2TB SSD', chip: 'Intel Core i9-14900HX', gpu: 'NVIDIA RTX 4090 16GB', price: 2899 }
    ],
    colors: ['Eclipse Black']
  },
  // ASUS ROG
  {
    brand: 'ASUS', model: 'ROG Zephyrus G16 OLED', year: 2024, screen: '16-inch 2.5K 240Hz ROG Nebula OLED',
    variants: [
      { ram: '16GB LPDDR5X', storage: '1TB SSD', chip: 'Intel Core Ultra 7 155H', gpu: 'NVIDIA RTX 4070 8GB', price: 1899 },
      { ram: '32GB LPDDR5X', storage: '2TB SSD', chip: 'Intel Core Ultra 9 185H', gpu: 'NVIDIA RTX 4080 12GB', price: 2499 }
    ],
    colors: ['Eclipse Gray', 'Platinum White']
  },
  {
    brand: 'ASUS', model: 'ROG Strix SCAR 18', year: 2024, screen: '18-inch 2.5K 240Hz Mini LED',
    variants: [
      { ram: '32GB DDR5', storage: '2TB RAID0 SSD', chip: 'Intel Core i9-14900HX', gpu: 'NVIDIA RTX 4090 16GB', price: 3499 }
    ],
    colors: ['Off Black']
  },
  // Acer
  {
    brand: 'Acer', model: 'Swift Go 14 OLED', year: 2024, screen: '14-inch 2.8K 90Hz OLED',
    variants: [
      { ram: '16GB LPDDR5X', storage: '512GB SSD', chip: 'Intel Core Ultra 5 125H', price: 799 },
      { ram: '16GB LPDDR5X', storage: '1TB SSD', chip: 'Intel Core Ultra 7 155H', price: 999 }
    ],
    colors: ['Pure Silver']
  },
  {
    brand: 'Acer', model: 'Predator Helios 16', year: 2024, screen: '16-inch WQXGA 240Hz Mini LED',
    variants: [
      { ram: '16GB DDR5', storage: '1TB SSD', chip: 'Intel Core i7-14700HX', gpu: 'NVIDIA RTX 4070 8GB', price: 1599 }
    ],
    colors: ['Abyssal Black']
  },
  // HP
  {
    brand: 'HP', model: 'Spectre x360 14 2-in-1', year: 2024, screen: '14-inch 2.8K OLED Touch',
    variants: [
      { ram: '16GB LPDDR5X', storage: '1TB SSD', chip: 'Intel Core Ultra 7 155H', price: 1449 },
      { ram: '32GB LPDDR5X', storage: '2TB SSD', chip: 'Intel Core Ultra 7 155H', price: 1749 }
    ],
    colors: ['Nightfall Black', 'Slate Blue']
  },
  {
    brand: 'HP', model: 'OMEN Transcend 14', year: 2024, screen: '14-inch 2.8K 120Hz OLED',
    variants: [
      { ram: '16GB LPDDR5X', storage: '1TB SSD', chip: 'Intel Core Ultra 7 155H', gpu: 'NVIDIA RTX 4060 8GB', price: 1499 }
    ],
    colors: ['Shadow Black', 'Ceramic White']
  },
  // Dell
  {
    brand: 'Dell', model: 'XPS 14 (9440)', year: 2024, screen: '14.5-inch 3.2K OLED Touch',
    variants: [
      { ram: '16GB LPDDR5X', storage: '512GB SSD', chip: 'Intel Core Ultra 7 155H', gpu: 'Intel Arc Graphics', price: 1699 },
      { ram: '32GB LPDDR5X', storage: '1TB SSD', chip: 'Intel Core Ultra 7 155H', gpu: 'NVIDIA RTX 4050 6GB', price: 2199 }
    ],
    colors: ['Platinum Silver', 'Graphite']
  }
];

laptopModels.forEach(l => {
  l.variants.forEach(v => {
    l.colors.forEach(col => {
      const gpuSpec = v.gpu ? { gpu: v.gpu } : {};
      addVariant({
        category: 'Laptops',
        subcategory: v.gpu ? 'Gaming Laptops' : 'Ultrabooks',
        brand: l.brand,
        model_name: l.model,
        variant_title: `${l.brand} ${l.model} (${v.ram} / ${v.storage} - ${col})`,
        release_year: l.year,
        approx_price_usd: v.price,
        specs: {
          storage: v.storage,
          ram: v.ram,
          color: col,
          screen_size: l.screen,
          chipset: v.chip,
          ...gpuSpec,
          connectivity: 'Wi-Fi 6E/7, Bluetooth 5.3, Thunderbolt 4'
        },
        search_keywords: [l.brand.toLowerCase(), l.model.toLowerCase(), col.toLowerCase(), v.ram.toLowerCase(), v.storage.toLowerCase(), 'laptop', 'notebook']
      });
    });
  });
});

// ==========================================
// 6. CHARGERS & CABLES (Anker, Belkin, Ugreen, Apple, Samsung)
// ==========================================
const chargerProducts = [
  {
    brand: 'Anker', model: 'Prime 100W GaN Wall Charger', year: 2024, price: 79,
    colors: ['Black', 'Silver'],
    specs: { wattage: '100W Fast Charging', ports: '2x USB-C, 1x USB-A', technology: 'GaNPrime PowerIQ 4.0', safety: 'ActiveShield 2.0 Temperature Monitor' }
  },
  {
    brand: 'Anker', model: 'Prime 200W Power Bank (20,000mAh)', year: 2024, price: 129,
    colors: ['Space Gray'],
    specs: { capacity: '20,000mAh', wattage: '200W Total Output (100W single port)', display: 'Smart Digital Status Display', ports: '2x USB-C, 1x USB-A' }
  },
  {
    brand: 'Anker', model: '737 Charger GaNPrime 120W', year: 2023, price: 89,
    colors: ['Black'],
    specs: { wattage: '120W Total Output', ports: '2x USB-C, 1x USB-A', technology: 'GaNPrime' }
  },
  {
    brand: 'Belkin', model: 'BoostCharge Pro 240W Braided USB-C to USB-C Cable', year: 2024, price: 29,
    colors: ['White', 'Black'],
    specs: { wattage: '240W Power Delivery 3.1', length: '2m (6.6ft)', material: 'Double-braided nylon exterior', certification: 'USB-IF Certified' }
  },
  {
    brand: 'Belkin', model: 'BoostCharge Pro 3-in-1 Wireless Charging Stand with MagSafe', year: 2024, price: 149,
    colors: ['White', 'Black'],
    specs: { wattage: '15W MagSafe Fast Charge', compatibility: 'iPhone, Apple Watch Series 7+, AirPods', technology: 'Official MagSafe & Qi2' }
  },
  {
    brand: 'Ugreen', model: 'Nexode Pro 160W 4-Port GaN Fast Charger', year: 2024, price: 119,
    colors: ['Space Gray'],
    specs: { wattage: '160W Fast Charging', ports: '3x USB-C, 1x USB-A', technology: 'GaNInfinity Chip', compatibility: 'Laptops, Tablets, Phones' }
  },
  {
    brand: 'Apple', model: '35W Dual USB-C Port Compact Power Adapter', year: 2022, price: 59,
    colors: ['White'],
    specs: { wattage: '35W Dual Port Output', ports: '2x USB-C', form_factor: 'Compact folding pins' }
  },
  {
    brand: 'Samsung', model: '45W Power Adapter with USB-C Cable', year: 2023, price: 49,
    colors: ['Black', 'White'],
    specs: { wattage: '45W Super Fast Charging 2.0', protocol: 'USB PD 3.0 PPS', ports: '1x USB-C' }
  }
];

chargerProducts.forEach(c => {
  c.colors.forEach(col => {
    addVariant({
      category: 'Chargers & Cables',
      subcategory: c.specs.length ? 'Charging Cables' : 'Fast Chargers',
      brand: c.brand,
      model_name: c.model,
      variant_title: `${c.brand} ${c.model} (${col})`,
      release_year: c.year,
      approx_price_usd: c.price,
      specs: { ...c.specs, color: col },
      search_keywords: [c.brand.toLowerCase(), c.model.toLowerCase(), col.toLowerCase(), 'charger', 'fast charging', 'usb-c', 'power']
    });
  });
});

// ==========================================
// 7. TABLETS (Apple iPads, Samsung Galaxy Tab, Xiaomi/Redmi Pad, OnePlus Pad)
// ==========================================
const tabletModels = [
  // Apple iPad
  {
    brand: 'Apple', model: 'iPad Pro 13 M4', year: 2024, screen: '13-inch Ultra Retina XDR Tandem OLED (120Hz)',
    variants: [
      { storage: '256GB', ram: '8GB', chip: 'Apple M4', price: 1299 },
      { storage: '512GB', ram: '8GB', chip: 'Apple M4', price: 1499 },
      { storage: '1TB', ram: '16GB', chip: 'Apple M4 (10-core CPU)', price: 1899 }
    ],
    colors: ['Space Black', 'Silver']
  },
  {
    brand: 'Apple', model: 'iPad Air 13 M2', year: 2024, screen: '12.9-inch Liquid Retina Display',
    variants: [
      { storage: '128GB', ram: '8GB', chip: 'Apple M2', price: 799 },
      { storage: '256GB', ram: '8GB', chip: 'Apple M2', price: 899 }
    ],
    colors: ['Space Gray', 'Starlight', 'Blue', 'Purple']
  },
  {
    brand: 'Apple', model: 'iPad Air 11 M2', year: 2024, screen: '11-inch Liquid Retina Display',
    variants: [
      { storage: '128GB', ram: '8GB', chip: 'Apple M2', price: 599 },
      { storage: '256GB', ram: '8GB', chip: 'Apple M2', price: 699 }
    ],
    colors: ['Space Gray', 'Starlight', 'Blue', 'Purple']
  },
  {
    brand: 'Apple', model: 'iPad mini 7 (A17 Pro)', year: 2024, screen: '8.3-inch Liquid Retina',
    variants: [
      { storage: '128GB', ram: '8GB', chip: 'Apple A17 Pro', price: 499 },
      { storage: '256GB', ram: '8GB', chip: 'Apple A17 Pro', price: 599 }
    ],
    colors: ['Space Gray', 'Starlight', 'Blue', 'Purple']
  },
  {
    brand: 'Apple', model: 'iPad (10th Gen)', year: 2022, screen: '10.9-inch Liquid Retina',
    variants: [
      { storage: '64GB', ram: '4GB', chip: 'Apple A14 Bionic', price: 349 },
      { storage: '256GB', ram: '4GB', chip: 'Apple A14 Bionic', price: 499 }
    ],
    colors: ['Silver', 'Blue', 'Pink', 'Yellow']
  },
  // Samsung Galaxy Tabs
  {
    brand: 'Samsung', model: 'Galaxy Tab S10 Ultra', year: 2024, screen: '14.6-inch Dynamic AMOLED 2X Anti-Reflection (120Hz)',
    variants: [
      { storage: '256GB', ram: '12GB', chip: 'MediaTek Dimensity 9300+', price: 1199 },
      { storage: '512GB', ram: '12GB', chip: 'MediaTek Dimensity 9300+', price: 1319 }
    ],
    colors: ['Moonstone Gray', 'Platinum Silver']
  },
  {
    brand: 'Samsung', model: 'Galaxy Tab S10+', year: 2024, screen: '12.4-inch Dynamic AMOLED 2X (120Hz)',
    variants: [
      { storage: '256GB', ram: '12GB', chip: 'MediaTek Dimensity 9300+', price: 999 },
      { storage: '512GB', ram: '12GB', chip: 'MediaTek Dimensity 9300+', price: 1119 }
    ],
    colors: ['Moonstone Gray', 'Platinum Silver']
  },
  {
    brand: 'Samsung', model: 'Galaxy Tab S9 FE', year: 2023, screen: '10.9-inch 90Hz IPS Display',
    variants: [
      { storage: '128GB', ram: '6GB', chip: 'Exynos 1380', price: 449 },
      { storage: '256GB', ram: '8GB', chip: 'Exynos 1380', price: 519 }
    ],
    colors: ['Gray', 'Mint', 'Silver', 'Lavender']
  },
  // Xiaomi / Redmi Tabs
  {
    brand: 'Xiaomi', model: 'Pad 6', year: 2023, screen: '11-inch 2.8K 144Hz IPS',
    variants: [
      { storage: '128GB', ram: '6GB', chip: 'Snapdragon 870', price: 329 },
      { storage: '256GB', ram: '8GB', chip: 'Snapdragon 870', price: 379 }
    ],
    colors: ['Gravity Gray', 'Mist Blue', 'Champagne Gold']
  },
  {
    brand: 'Xiaomi', model: 'Redmi Pad Pro', year: 2024, screen: '12.1-inch 2.5K 120Hz (10,000mAh battery)',
    variants: [
      { storage: '128GB', ram: '6GB', chip: 'Snapdragon 7s Gen 2', price: 269 },
      { storage: '256GB', ram: '8GB', chip: 'Snapdragon 7s Gen 2', price: 299 }
    ],
    colors: ['Graphite Gray', 'Mint Green', 'Ocean Blue']
  },
  // OnePlus Pad
  {
    brand: 'OnePlus', model: 'OnePlus Pad 2', year: 2024, screen: '12.1-inch 3K 144Hz 7:5 ReadFit Display',
    variants: [
      { storage: '256GB', ram: '12GB', chip: 'Snapdragon 8 Gen 3', price: 549 }
    ],
    colors: ['Nimbus Gray']
  }
];

tabletModels.forEach(t => {
  t.variants.forEach(v => {
    t.colors.forEach(col => {
      addVariant({
        category: 'Tablets',
        subcategory: t.model.includes('Pro') ? 'Pro Tablets' : 'Android Tablets',
        brand: t.brand,
        model_name: t.model,
        variant_title: `${t.brand} ${t.model} (${v.storage}/${v.ram} - ${col})`,
        release_year: t.year,
        approx_price_usd: v.price,
        specs: {
          storage: v.storage,
          ram: v.ram,
          color: col,
          screen_size: t.screen,
          chipset: v.chip,
          connectivity: 'Wi-Fi 6E/7, Bluetooth 5.3'
        },
        search_keywords: [t.brand.toLowerCase(), t.model.toLowerCase(), col.toLowerCase(), v.storage.toLowerCase(), 'tablet', 'ipad', 'tab']
      });
    });
  });
});

// ==========================================
// 8. WATCHES (Apple Watch, Samsung Galaxy Watch, Garmin, OnePlus, boAt)
// ==========================================
const watchProducts = [
  // Apple Watch Ultra 2
  {
    brand: 'Apple', model: 'Apple Watch Ultra 2', year: 2024, price: 799,
    colors: ['Black Titanium', 'Natural Titanium'],
    specs: { case_size: '49mm', case_material: 'Aerospace Grade Titanium', display: '3000 nits Always-On Retina OLED', chipset: 'Apple S9 SiP', water_resistance: '100m / Dive certified to 40m', battery_life: 'Up to 36 hours (72 in low power)', connectivity: 'LTE + GPS' }
  },
  // Apple Watch Series 10
  {
    brand: 'Apple', model: 'Apple Watch Series 10 (46mm)', year: 2024, price: 429,
    colors: ['Jet Black', 'Rose Gold', 'Silver Aluminum', 'Slate Titanium'],
    specs: { case_size: '46mm', case_material: 'Polished Aluminum / Titanium', display: 'Wide-angle OLED Display', chipset: 'Apple S10 SiP', water_resistance: '50m swimproof', connectivity: 'GPS (LTE optional)' }
  },
  {
    brand: 'Apple', model: 'Apple Watch Series 10 (42mm)', year: 2024, price: 399,
    colors: ['Jet Black', 'Rose Gold', 'Silver Aluminum'],
    specs: { case_size: '42mm', case_material: 'Aluminum', display: 'Wide-angle OLED Display', chipset: 'Apple S10 SiP', connectivity: 'GPS' }
  },
  // Apple Watch SE 2
  {
    brand: 'Apple', model: 'Apple Watch SE 2 (44mm)', year: 2023, price: 279,
    colors: ['Midnight', 'Starlight', 'Silver'],
    specs: { case_size: '44mm', case_material: '100% Recycled Aluminum', chipset: 'Apple S8 SiP', connectivity: 'GPS' }
  },
  // Samsung Galaxy Watch Ultra & Watch 7
  {
    brand: 'Samsung', model: 'Galaxy Watch Ultra (47mm)', year: 2024, price: 649,
    colors: ['Titanium Gray', 'Titanium White', 'Titanium Silver'],
    specs: { case_size: '47mm', case_material: 'Grade 4 Titanium cushion design', display: '1.5-inch Super AMOLED 3000 nits', chipset: 'Exynos W1000 (3nm)', battery_life: 'Up to 100 hours power save', connectivity: 'LTE, Dual-frequency GPS' }
  },
  {
    brand: 'Samsung', model: 'Galaxy Watch 7 (44mm)', year: 2024, price: 329,
    colors: ['Green', 'Silver'],
    specs: { case_size: '44mm', case_material: 'Armor Aluminum 2.0', chipset: 'Exynos W1000 (3nm)', sensors: 'BioActive Sensor (Metabolic & Sleep Apnea)', connectivity: 'Bluetooth 5.3, GPS' }
  },
  // Garmin
  {
    brand: 'Garmin', model: 'Fenix 8 AMOLED (47mm)', year: 2024, price: 999,
    colors: ['Slate Gray Titanium / Black Band', 'Titanium / Spark Orange Band'],
    specs: { case_size: '47mm', display: '1.4-inch AMOLED Sapphire Glass', battery_life: 'Up to 16 days in smartwatch mode', flashlight: 'Built-in LED Flashlight', dive_rating: '40m dive rated with leakproof buttons' }
  },
  // OnePlus Watch 2
  {
    brand: 'OnePlus', model: 'OnePlus Watch 2', year: 2024, price: 299,
    colors: ['Black Steel', 'Radiant Green'],
    specs: { case_size: '46mm', case_material: 'Stainless Steel & Sapphire Crystal', dual_engine: 'Snapdragon W5 + BES2700', battery_life: 'Up to 100 hours smart mode', os: 'Wear OS 4 by Google' }
  }
];

watchProducts.forEach(w => {
  w.colors.forEach(col => {
    addVariant({
      category: 'Watches',
      subcategory: 'Smartwatches',
      brand: w.brand,
      model_name: w.model,
      variant_title: `${w.brand} ${w.model} (${col})`,
      release_year: w.year,
      approx_price_usd: w.price,
      specs: { ...w.specs, color: col },
      search_keywords: [w.brand.toLowerCase(), w.model.toLowerCase(), col.toLowerCase(), 'smartwatch', 'fitness watch', 'wearable']
    });
  });
});

// ==========================================
// 9. DESKTOPS (Apple Mac Studio/Mini/iMac, Dell Alienware, HP Omen, Lenovo Legion)
// ==========================================
const desktopProducts = [
  // Apple Mac mini M4
  {
    brand: 'Apple', model: 'Mac mini M4', year: 2024,
    variants: [
      { ram: '16GB Unified', storage: '256GB SSD', chip: 'Apple M4 (10-core CPU, 10-core GPU)', price: 599 },
      { ram: '24GB Unified', storage: '512GB SSD', chip: 'Apple M4 (10-core CPU, 10-core GPU)', price: 999 }
    ],
    colors: ['Silver']
  },
  // Apple Mac mini M4 Pro
  {
    brand: 'Apple', model: 'Mac mini M4 Pro', year: 2024,
    variants: [
      { ram: '24GB Unified', storage: '512GB SSD', chip: 'Apple M4 Pro (12-core CPU, 16-core GPU)', price: 1399 },
      { ram: '48GB Unified', storage: '1TB SSD', chip: 'Apple M4 Pro (14-core CPU, 20-core GPU)', price: 1999 }
    ],
    colors: ['Silver']
  },
  // Apple iMac 24 M4
  {
    brand: 'Apple', model: 'iMac 24-inch M4 All-in-One', year: 2024,
    variants: [
      { ram: '16GB Unified', storage: '256GB SSD', chip: 'Apple M4 (8-core CPU)', price: 1299 },
      { ram: '16GB Unified', storage: '512GB SSD', chip: 'Apple M4 (10-core CPU)', price: 1499 }
    ],
    colors: ['Blue', 'Green', 'Pink', 'Silver', 'Yellow', 'Orange', 'Purple']
  },
  // Alienware Aurora R16
  {
    brand: 'Dell', model: 'Alienware Aurora R16 Gaming Desktop', year: 2024,
    variants: [
      { ram: '32GB DDR5', storage: '1TB NVMe SSD', chip: 'Intel Core i7-14700F', gpu: 'NVIDIA GeForce RTX 4070 Super 12GB', price: 1799 },
      { ram: '64GB DDR5', storage: '2TB NVMe SSD', chip: 'Intel Core i9-14900KF', gpu: 'NVIDIA GeForce RTX 4090 24GB', price: 3499 }
    ],
    colors: ['Basalt Black']
  },
  // HP OMEN 45L
  {
    brand: 'HP', model: 'OMEN 45L Gaming Desktop', year: 2024,
    variants: [
      { ram: '32GB DDR5 RGB', storage: '2TB WD Black SSD', chip: 'Intel Core i9-14900K', gpu: 'NVIDIA GeForce RTX 4080 Super 16GB', price: 2899 }
    ],
    colors: ['Shadow Black']
  }
];

desktopProducts.forEach(d => {
  d.variants.forEach(v => {
    d.colors.forEach(col => {
      const isAIO = d.model.includes('All-in-One');
      const isGaming = d.model.includes('Gaming');
      const subcat = isAIO ? 'All-in-One PCs' : isGaming ? 'Gaming Desktops' : 'Mini PCs';
      const gpuSpec = v.gpu ? { gpu: v.gpu } : {};
      addVariant({
        category: 'Desktops',
        subcategory: subcat,
        brand: d.brand,
        model_name: d.model,
        variant_title: `${d.brand} ${d.model} (${v.ram} / ${v.storage} - ${col})`,
        release_year: d.year,
        approx_price_usd: v.price,
        specs: {
          storage: v.storage,
          ram: v.ram,
          color: col,
          chipset: v.chip,
          ...gpuSpec,
          connectivity: 'Wi-Fi 6E/7, Ethernet, Thunderbolt / USB-C'
        },
        search_keywords: [d.brand.toLowerCase(), d.model.toLowerCase(), subcat.toLowerCase(), col.toLowerCase(), 'desktop pc', 'computer']
      });
    });
  });
});

// ==========================================
// 10. MONITORS (LG, Dell, Samsung Odyssey, ASUS ROG)
// ==========================================
const monitorProducts = [
  {
    brand: 'LG', model: 'UltraGear 27GS95QE OLED', year: 2024, price: 899,
    colors: ['Black'],
    specs: { screen_size: '27-inch', panel_type: 'OLED', resolution: '2560 x 1440 (QHD)', refresh_rate: '240Hz', response_time: '0.03ms GtG', hdr: 'DisplayHDR True Black 400', ports: 'HDMI 2.1 x2, DP 1.4' }
  },
  {
    brand: 'LG', model: 'UltraGear 32GS95UE Dual-Mode OLED', year: 2024, price: 1399,
    colors: ['Black'],
    specs: { screen_size: '32-inch', panel_type: 'WOLED', resolution: '4K @ 240Hz / FHD @ 480Hz Dual-Mode', refresh_rate: '480Hz / 240Hz', response_time: '0.03ms', ports: 'HDMI 2.1, DisplayPort 1.4' }
  },
  {
    brand: 'Samsung', model: 'Odyssey OLED G9 (G95SC)', year: 2023, price: 1799,
    colors: ['Silver'],
    specs: { screen_size: '49-inch Curved (1800R)', panel_type: 'QD-OLED', resolution: '5120 x 1440 (Dual QHD 32:9)', refresh_rate: '240Hz', response_time: '0.03ms', smart_features: 'Samsung Gaming Hub built-in' }
  },
  {
    brand: 'Samsung', model: 'Odyssey OLED G8 (G80SD)', year: 2024, price: 1299,
    colors: ['Silver'],
    specs: { screen_size: '32-inch Flat', panel_type: 'QD-OLED with OLED Safeguard+', resolution: '3840 x 2160 (4K UHD)', refresh_rate: '240Hz', response_time: '0.03ms' }
  },
  {
    brand: 'Dell', model: 'UltraSharp U2724DE Hub Monitor', year: 2024, price: 549,
    colors: ['Platinum Silver'],
    specs: { screen_size: '27-inch', panel_type: 'IPS Black (2000:1 Contrast)', resolution: '2560 x 1440 (QHD)', refresh_rate: '120Hz', connectivity: 'Thunderbolt 4 (90W PD), 2.5GbE RJ45' }
  },
  {
    brand: 'ASUS', model: 'ROG Swift PG32UCDM 4K QD-OLED', year: 2024, price: 1299,
    colors: ['Black'],
    specs: { screen_size: '32-inch', panel_type: '3rd Gen QD-OLED', resolution: '3840 x 2160 (4K)', refresh_rate: '240Hz', response_time: '0.03ms', cooling: 'Custom Heatsink & Graphene Film' }
  }
];

monitorProducts.forEach(m => {
  m.colors.forEach(col => {
    addVariant({
      category: 'Monitors',
      subcategory: m.specs.panel_type.includes('OLED') ? 'Gaming Monitors' : 'Professional Monitors',
      brand: m.brand,
      model_name: m.model,
      variant_title: `${m.brand} ${m.model} (${col})`,
      release_year: m.year,
      approx_price_usd: m.price,
      specs: { ...m.specs, color: col },
      search_keywords: [m.brand.toLowerCase(), m.model.toLowerCase(), col.toLowerCase(), 'monitor', 'display', 'oled monitor', 'gaming screen']
    });
  });
});

// ==========================================
// 11. TV & HOME (Sony Bravia, LG OLED, TCL Mini-LED, Samsung Neo QLED, Redmi TV)
// ==========================================
const tvProducts = [
  // Sony
  {
    brand: 'Sony', model: 'Bravia 9 Mini-LED TV', year: 2024,
    sizes: [
      { size: '65-inch', price: 2999 },
      { size: '75-inch', price: 3499 },
      { size: '85-inch', price: 4799 }
    ],
    specs: { display_technology: 'XR Backlight Master Drive Mini-LED', resolution: '4K Ultra HD', refresh_rate: '120Hz VRR', processor: 'XR Processor', os: 'Google TV' }
  },
  {
    brand: 'Sony', model: 'Bravia 8 OLED 4K TV', year: 2024,
    sizes: [
      { size: '55-inch', price: 1799 },
      { size: '65-inch', price: 2199 }
    ],
    specs: { display_technology: 'Pure Black OLED', resolution: '4K Ultra HD', refresh_rate: '120Hz', processor: 'XR Processor', os: 'Google TV' }
  },
  // LG OLED
  {
    brand: 'LG', model: 'OLED evo G4 Series 4K TV', year: 2024,
    sizes: [
      { size: '55-inch', price: 2499 },
      { size: '65-inch', price: 3199 },
      { size: '77-inch', price: 4499 }
    ],
    specs: { display_technology: 'Brightness Booster Max OLED evo (MLA+)', resolution: '4K Ultra HD', refresh_rate: '144Hz VRR', processor: 'α11 AI Processor 4K', os: 'webOS 24' }
  },
  {
    brand: 'LG', model: 'OLED evo C4 Series 4K TV', year: 2024,
    sizes: [
      { size: '48-inch', price: 1399 },
      { size: '55-inch', price: 1699 },
      { size: '65-inch', price: 2299 }
    ],
    specs: { display_technology: 'OLED evo', resolution: '4K Ultra HD', refresh_rate: '144Hz', processor: 'α9 AI Processor Gen7', os: 'webOS 24' }
  },
  // TCL
  {
    brand: 'TCL', model: 'QM8 QD-Mini LED 4K TV', year: 2024,
    sizes: [
      { size: '65-inch', price: 1199 },
      { size: '75-inch', price: 1699 },
      { size: '85-inch', price: 2499 }
    ],
    specs: { display_technology: 'QD-Mini LED (Up to 5000 nits peak)', resolution: '4K Ultra HD', refresh_rate: '144Hz / 240Hz Game Accelerator', os: 'Google TV' }
  },
  // Samsung Neo QLED
  {
    brand: 'Samsung', model: 'QN90D Neo QLED 4K TV', year: 2024,
    sizes: [
      { size: '55-inch', price: 1699 },
      { size: '65-inch', price: 2199 }
    ],
    specs: { display_technology: 'Neo Quantum Mini-LED', resolution: '4K Ultra HD', refresh_rate: '144Hz', processor: 'NQ4 AI Gen2 Processor', os: 'Tizen OS' }
  },
  // Redmi Smart TV
  {
    brand: 'Xiaomi', model: 'Redmi Smart TV X 4K', year: 2024,
    sizes: [
      { size: '55-inch', price: 449 },
      { size: '65-inch', price: 629 }
    ],
    specs: { display_technology: '4K HDR10+ Dolby Vision LCD', resolution: '3840 x 2160', refresh_rate: '60Hz with MEMC', os: 'Google TV with PatchWall' }
  }
];

tvProducts.forEach(tv => {
  tv.sizes.forEach(sz => {
    addVariant({
      category: 'TV & Home',
      subcategory: tv.specs.display_technology.includes('OLED') ? 'OLED TVs' : 'Smart TVs',
      brand: tv.brand,
      model_name: `${tv.model} (${sz.size})`,
      variant_title: `${tv.brand} ${sz.size} ${tv.model}`,
      release_year: tv.year,
      approx_price_usd: sz.price,
      specs: {
        screen_size: sz.size,
        ...tv.specs,
        color: 'Titanium / Black Slim Bezel'
      },
      search_keywords: [tv.brand.toLowerCase(), tv.model.toLowerCase(), sz.size.toLowerCase(), 'smart tv', '4k tv', 'home theater']
    });
  });
});

// ==========================================
// 12. APPLIANCES (Philips, Dyson, Instant Pot, DeLonghi, Roomba)
// ==========================================
const applianceProducts = [
  {
    brand: 'Philips', model: 'Airfryer XXL Connected (7000 Series)', year: 2023, price: 249,
    colors: ['Black'],
    specs: { capacity: '7.2 Liters (1.4kg basket)', wattage: '2000W', technology: 'Rapid CombiAir', connectivity: 'Wi-Fi HomeID App connected', cooking_programs: '16 presets' }
  },
  {
    brand: 'Dyson', model: 'V15 Detect Cordless Vacuum Cleaner', year: 2023, price: 749,
    colors: ['Yellow / Nickel'],
    specs: { suction_power: '240 Air Watts', run_time: 'Up to 60 minutes', filtration: 'Whole-machine HEPA filtration', technology: 'Laser Fluffy illumination & Piezo sensor' }
  },
  {
    brand: 'Dyson', model: 'Purifier Hot+Cool Gen1 (HP10)', year: 2024, price: 599,
    colors: ['White / Silver'],
    specs: { coverage: 'Large Rooms', functions: 'Purifies, Heats, and Fans', filtration: '360° Glass HEPA + Activated Carbon', airflow: 'Air Multiplier technology' }
  },
  {
    brand: 'iRobot', model: 'Roomba Combo j9+ Robot Vacuum & Mop', year: 2024, price: 999,
    colors: ['Bronze / Black Wood Top'],
    specs: { navigation: 'PrecisionVision AI obstacle detection', dock: 'Clean Base Auto-fill and Auto-empty station (30 days)', suction: '100% more suction power with 4-stage system' }
  },
  {
    brand: 'DeLonghi', model: 'Magnifica S Automatic Espresso Machine', year: 2023, price: 699,
    colors: ['Silver / Black', 'All Black'],
    specs: { pump_pressure: '15 Bar', grinder: '13 adjustable grind settings integrated burr', milk_frother: 'Manual Cappuccino steam wand', capacity: '1.8L water tank' }
  },
  {
    brand: 'Instant Pot', model: 'Duo Plus 9-in-1 Smart Electric Pressure Cooker', year: 2023, price: 129,
    colors: ['Stainless Steel'],
    specs: { capacity: '6 Quart (5.7L)', functions: 'Pressure cooker, slow cook, rice, yogurt, sous vide, sauté', display: 'Easy-release steam switch & status display' }
  }
];

applianceProducts.forEach(app => {
  app.colors.forEach(col => {
    addVariant({
      category: 'Appliances',
      subcategory: app.specs.capacity && app.specs.capacity.includes('Quart') || app.specs.cooking_programs ? 'Kitchen Appliances' : 'Smart Home Cleaning',
      brand: app.brand,
      model_name: app.model,
      variant_title: `${app.brand} ${app.model} (${col})`,
      release_year: app.year,
      approx_price_usd: app.price,
      specs: { ...app.specs, color: col },
      search_keywords: [app.brand.toLowerCase(), app.model.toLowerCase(), col.toLowerCase(), 'appliance', 'smart home', 'kitchen', 'home appliance']
    });
  });
});

// ==========================================
// 13. ACCESSORIES (Logitech, Razer, Apple Pencil, Mouse, Keyboards)
// ==========================================
const accessoryProducts = [
  {
    brand: 'Logitech', model: 'MX Master 3S Wireless Performance Mouse', year: 2023, price: 99,
    colors: ['Graphite', 'Pale Gray'],
    specs: { sensor: '8000 DPI Darkfield sensor', clicks: 'Quiet Click technology (90% quieter)', scroll_wheel: 'MagSpeed electromagnetic scroll', battery: '70 days on full charge (USB-C)', connectivity: 'Bluetooth & Logi Bolt' }
  },
  {
    brand: 'Logitech', model: 'MX Keys S Advanced Wireless Illuminated Keyboard', year: 2023, price: 109,
    colors: ['Graphite', 'Pale Gray'],
    specs: { keys: 'Spherically-dished perfect stroke keys', backlight: 'Smart proximity sensor backlighting', connectivity: 'Bluetooth Low Energy & Logi Bolt', layout: 'Full-size with numpad' }
  },
  {
    brand: 'Razer', model: 'DeathAdder V3 Pro Wireless Gaming Mouse', year: 2023, price: 149,
    colors: ['Black', 'White'],
    specs: { weight: '63g ultra-lightweight', sensor: 'Focus Pro 30K Optical Sensor', switches: 'Optical Mouse Switches Gen-3', polling_rate: 'Up to 8000Hz (HyperPolling dongle)', battery_life: 'Up to 90 hours' }
  },
  {
    brand: 'Apple', model: 'Apple Pencil Pro', year: 2024, price: 129,
    colors: ['White'],
    specs: { features: 'Barrel roll, Squeeze gestures, Haptic feedback, Find My support', charging: 'Magnetic snap and wireless charge on iPad Pro M4 / Air M2', latency: 'Pixel-perfect low latency' }
  },
  {
    brand: 'Apple', model: 'Magic Trackpad', year: 2024, price: 129,
    colors: ['White / Silver', 'Black'],
    specs: { surface: 'Edge-to-edge glass', features: 'Force Touch & Multi-Touch gestures', charging: 'USB-C Rechargeable' }
  }
];

accessoryProducts.forEach(acc => {
  acc.colors.forEach(col => {
    addVariant({
      category: 'Accessories',
      subcategory: acc.specs.sensor ? 'Computer Mice' : acc.specs.keys ? 'Keyboards' : 'Stylus & Input',
      brand: acc.brand,
      model_name: acc.model,
      variant_title: `${acc.brand} ${acc.model} (${col})`,
      release_year: acc.year,
      approx_price_usd: acc.price,
      specs: { ...acc.specs, color: col },
      search_keywords: [acc.brand.toLowerCase(), acc.model.toLowerCase(), col.toLowerCase(), 'computer accessories', 'peripherals', 'input device']
    });
  });
});

// ==========================================
// OUTPUT VERIFICATION AND WRITING
// ==========================================
const outputPath = path.resolve('products_catalog.json');
fs.writeFileSync(outputPath, JSON.stringify(products, null, 2), 'utf-8');

console.log(`Successfully generated ${products.length} realistic, complete SKU product variants!`);
console.log(`Saved to: ${outputPath}`);

// Check category breakdown
const breakdown = {};
products.forEach(p => {
  breakdown[p.category] = (breakdown[p.category] || 0) + 1;
});
console.log('Category Breakdown:', JSON.stringify(breakdown, null, 2));
