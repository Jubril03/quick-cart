import { CatalogItem } from './types.ts';

const RAW_CATALOG: CatalogItem[] = [
  // Grains & Staples
  {
    id: 'rice_5kg',
    name: 'Rice (5kg Bag)',
    category: 'Grains & Staples',
    price: 8500,
    unit: 'bag (5kg)',
    aliases: ['rice', 'bag of rice', 'congo of rice', 'caprice', 'mama gold', 'parboiled rice', '5kg rice'],
    popular: true,
    stockCount: 42,
    marketEquivalents: '≈ 4 congo (clean stone-free)',
    tag: 'Daily Essential',
  },
  {
    id: 'rice_50kg',
    name: 'Rice (50kg Full Bag)',
    category: 'Grains & Staples',
    price: 78000,
    unit: 'bag (50kg)',
    aliases: ['50kg rice', 'full bag rice', 'big rice bag', 'big bag of rice'],
    popular: false,
    stockCount: 2,
    marketEquivalents: 'Full 50kg bag (wholesale sealed)',
    tag: 'Bulk Saver',
  },
  {
    id: 'beans_1kg',
    name: 'Brown Beans (1kg)',
    category: 'Grains & Staples',
    price: 2200,
    unit: '1kg bag',
    aliases: ['bean', 'beans', 'oloyin beans', 'brown bean', 'congo beans', 'iron beans'],
    popular: true,
    stockCount: 38,
    marketEquivalents: '≈ 1 congo (sweet oloyin)',
    tag: 'High Protein',
  },
  {
    id: 'garri_1kg',
    name: 'Ijebu Garri (1kg)',
    category: 'Grains & Staples',
    price: 1200,
    unit: '1kg pack',
    aliases: ['garri', 'gari', 'ijebu garri', 'white garri', 'yellow garri', 'cassava flakes'],
    popular: true,
    stockCount: 55,
    marketEquivalents: '1 derica pack (crispy & sour)',
    tag: 'Ijebu Classic',
  },
  {
    id: 'semovita_2kg',
    name: 'Golden Penny Semovita (2kg)',
    category: 'Grains & Staples',
    price: 3800,
    unit: '2kg pack',
    aliases: ['semo', 'semovita', 'golden penny semo', 'semolina'],
    popular: false,
    stockCount: 24,
    marketEquivalents: 'Fortified wheat swallow (2kg)',
    tag: 'Swallow Staple',
  },
  {
    id: 'yam_tuber',
    name: 'Fresh Yam Tuber (Medium/Large)',
    category: 'Grains & Staples',
    price: 3500,
    unit: 'tuber',
    aliases: ['yam', 'tuber of yam', 'yams', 'white yam'],
    popular: true,
    stockCount: 4,
    marketEquivalents: 'Direct from Oyo farm market',
    tag: 'Fresh Farm Produce',
  },

  // Noodles & Pasta
  {
    id: 'indomie_pack',
    name: 'Indomie Instant Noodles (Single Pack)',
    category: 'Noodles & Pasta',
    price: 250,
    unit: 'pack',
    aliases: ['indomie', 'noodle', 'noodles', 'super pack', 'onion chicken'],
    popular: true,
    stockCount: 180,
    marketEquivalents: 'Standard 70g onion chicken single',
    tag: 'Quick Snack',
  },
  {
    id: 'indomie_carton',
    name: 'Indomie Instant Noodles (Carton - 40pcs)',
    category: 'Noodles & Pasta',
    price: 9500,
    unit: 'carton (40pcs)',
    aliases: ['carton of indomie', 'indomie carton', 'box of indomie', 'case of noodles'],
    popular: true,
    stockCount: 30,
    marketEquivalents: 'Full factory sealed carton (40 packs)',
    tag: 'Family Carton',
  },
  {
    id: 'spaghetti_500g',
    name: 'Golden Penny Spaghetti (500g)',
    category: 'Noodles & Pasta',
    price: 1100,
    unit: 'pack (500g)',
    aliases: ['spaghetti', 'spag', 'pasta', 'golden penny spaghetti'],
    popular: true,
    stockCount: 65,
    marketEquivalents: 'Standard 500g spaghetti pack',
    tag: 'Fast Cooking',
  },
  {
    id: 'macaroni_500g',
    name: 'Golden Penny Macaroni (500g)',
    category: 'Noodles & Pasta',
    price: 1150,
    unit: 'pack (500g)',
    aliases: ['macaroni', 'elbow macaroni', 'twist pasta'],
    popular: false,
    stockCount: 32,
    marketEquivalents: 'Short elbow macaroni (500g)',
    tag: 'Kids Favorite',
  },

  // Cooking & Spices
  {
    id: 'tomato_tin',
    name: 'Gino Tomato Paste (Tin 70g)',
    category: 'Cooking & Spices',
    price: 400,
    unit: 'tin (70g)',
    aliases: ['tomato', 'tomato paste', 'tin tomato', 'gino tomato', 'tin of tomato', 'puree'],
    popular: true,
    stockCount: 120,
    marketEquivalents: '70g compact tin (thick concentrate)',
    tag: 'Stew Essential',
  },
  {
    id: 'tomato_sachet_roll',
    name: 'Gino Tomato Sachet (Roll of 5)',
    category: 'Cooking & Spices',
    price: 1200,
    unit: 'roll of 5',
    aliases: ['sachet tomato', 'roll tomato', 'tomato sachet', '5 sachets tomato'],
    popular: false,
    stockCount: 45,
    marketEquivalents: '5 individual sachets (65g each)',
    tag: 'Convenience Pack',
  },
  {
    id: 'veg_oil_1l',
    name: 'Kings Vegetable Oil (1L)',
    category: 'Cooking & Spices',
    price: 2800,
    unit: '1L bottle',
    aliases: ['oil', 'veg oil', 'vegetable oil', 'kings oil', 'groundnut oil', 'fry oil'],
    popular: true,
    stockCount: 50,
    marketEquivalents: 'Pure refined vegetable cooking oil (1L)',
    tag: 'Cholesterol Free',
  },
  {
    id: 'palm_oil_1l',
    name: 'Pure Red Palm Oil (1L Bottle)',
    category: 'Cooking & Spices',
    price: 2500,
    unit: '1L bottle',
    aliases: ['palm oil', 'red oil', 'epo', 'banga oil'],
    popular: false,
    stockCount: 30,
    marketEquivalents: 'Osun traditional filtered palm oil',
    tag: 'Traditional Stew & Soup',
  },
  {
    id: 'maggi_cubes',
    name: 'Maggi Star Seasoning Cubes (Pack of 100)',
    category: 'Cooking & Spices',
    price: 1800,
    unit: 'pack (100 cubes)',
    aliases: ['maggi', 'seasoning cubes', 'star maggi', 'magi', 'bouillon cubes'],
    popular: true,
    stockCount: 85,
    marketEquivalents: '100 cubes pack (iodized seasoning)',
    tag: 'Kitchen Classic',
  },
  {
    id: 'knorr_chicken',
    name: 'Knorr Chicken Seasoning Cubes (Pack)',
    category: 'Cooking & Spices',
    price: 2100,
    unit: 'pack',
    aliases: ['knorr', 'knorr cubes', 'chicken seasoning', 'knorr chicken'],
    popular: false,
    stockCount: 40,
    marketEquivalents: '50 double cubes (deep chicken broth)',
    tag: 'Rich Taste',
  },
  {
    id: 'curry_thyme_set',
    name: 'Curry Powder & Thyme (Duo Pack)',
    category: 'Cooking & Spices',
    price: 600,
    unit: 'duo pack',
    aliases: ['curry', 'thyme', 'curry and thyme', 'spices'],
    popular: false,
    stockCount: 60,
    marketEquivalents: '1 Lion Curry (25g) + 1 Thyme (25g)',
    tag: 'Aromatic Duo',
  },
  {
    id: 'table_salt',
    name: 'Dangote Iodized Table Salt (500g)',
    category: 'Cooking & Spices',
    price: 450,
    unit: '500g sachet',
    aliases: ['salt', 'iodized salt', 'table salt'],
    popular: false,
    stockCount: 95,
    marketEquivalents: 'Refined 500g fine table salt',
    tag: 'Iodized',
  },
  {
    id: 'fresh_onions',
    name: 'Fresh Red Onions (Small Basket)',
    category: 'Cooking & Spices',
    price: 2000,
    unit: 'basket',
    aliases: ['onion', 'onions', 'red onions', 'basket of onions', 'alubosa'],
    popular: true,
    stockCount: 28,
    marketEquivalents: '≈ 8 to 10 medium firm dry onions',
    tag: 'Market Fresh',
  },

  // Breakfast & Dairy
  {
    id: 'peak_milk_tin',
    name: 'Peak Evaporated Milk (Tin 160g)',
    category: 'Breakfast & Dairy',
    price: 1500,
    unit: 'tin (160g)',
    aliases: ['peak milk', 'milk', 'tin milk', 'peak evaporated', 'evap milk'],
    popular: true,
    stockCount: 110,
    marketEquivalents: '160g full cream creamy tin',
    tag: 'Rich & Creamy',
  },
  {
    id: 'peak_milk_powder',
    name: 'Peak Full Cream Milk Powder (350g Pouch)',
    category: 'Breakfast & Dairy',
    price: 3400,
    unit: 'pouch (350g)',
    aliases: ['powdered milk', 'peak powder', 'peak refill'],
    popular: false,
    stockCount: 40,
    marketEquivalents: 'Zip-lock refill pouch (350g)',
    tag: 'Instant Dissolve',
  },
  {
    id: 'milo_500g',
    name: 'Nestlé Milo Energy Drink (500g Refill)',
    category: 'Breakfast & Dairy',
    price: 3600,
    unit: 'refill pouch (500g)',
    aliases: ['milo', 'chocolate drink', 'milo refill', 'cocoa'],
    popular: true,
    stockCount: 52,
    marketEquivalents: 'Activ-Go malt & cocoa 500g',
    tag: 'Energy Drink',
  },
  {
    id: 'sugar_500g',
    name: 'St. Louis Cube Sugar (500g Box)',
    category: 'Breakfast & Dairy',
    price: 900,
    unit: 'box (500g)',
    aliases: ['sugar', 'st louis sugar', 'cube sugar', 'sugar cubes'],
    popular: true,
    stockCount: 75,
    marketEquivalents: 'Original cube sugar 500g box',
    tag: 'Breakfast Favorite',
  },
  {
    id: 'sliced_bread',
    name: 'Fresh Special Sliced Bread (Family Loaf)',
    category: 'Breakfast & Dairy',
    price: 1800,
    unit: 'loaf',
    aliases: ['bread', 'sliced bread', 'loaf of bread', 'agege bread', 'family bread'],
    popular: true,
    stockCount: 35,
    marketEquivalents: 'Freshly baked family loaf (850g)',
    tag: 'Daily Oven Fresh',
  },
  {
    id: 'eggs_crate',
    name: 'Farm Fresh Eggs (Crate of 30)',
    category: 'Breakfast & Dairy',
    price: 4500,
    unit: 'crate (30 eggs)',
    aliases: ['egg', 'eggs', 'crate of egg', 'crate of eggs', 'crate eggs'],
    popular: true,
    stockCount: 30,
    marketEquivalents: 'Full crate of 30 large farm eggs',
    tag: 'Egg Crate (30pcs)',
  },
  {
    id: 'golden_morn_500g',
    name: 'Nestlé Golden Morn Grain Cereal (500g)',
    category: 'Breakfast & Dairy',
    price: 2700,
    unit: '500g pack',
    aliases: ['golden morn', 'cereal', 'maize cereal'],
    popular: false,
    stockCount: 35,
    marketEquivalents: 'Whole maize & soya 500g',
    tag: 'Nutritious Breakfast',
  },

  // Drinks & Water
  {
    id: 'water_single',
    name: 'Eva Bottled Table Water (75cl)',
    category: 'Drinks & Water',
    price: 300,
    unit: 'bottle (75cl)',
    aliases: ['water', 'bottled water', 'eva water', 'pure water bottle', 'table water'],
    popular: true,
    stockCount: 140,
    marketEquivalents: 'Chilled or ambient 75cl bottle',
    tag: 'Pure Spring Water',
  },
  {
    id: 'water_pack_12',
    name: 'Eva Bottled Water (Pack of 12 x 75cl)',
    category: 'Drinks & Water',
    price: 2400,
    unit: 'pack (12 bottles)',
    aliases: ['pack of water', 'water pack', 'carton of water', '12 bottles water'],
    popular: true,
    stockCount: 45,
    marketEquivalents: 'Shrink-wrapped pack of 12 bottles',
    tag: 'Bulk Pack',
  },
  {
    id: 'maltina_can',
    name: 'Maltina Malt Drink (Can 33cl)',
    category: 'Drinks & Water',
    price: 500,
    unit: 'can (33cl)',
    aliases: ['malt', 'maltina', 'can malt'],
    popular: false,
    stockCount: 70,
    marketEquivalents: 'Cold 33cl slim can',
    tag: 'Refreshing Malt',
  },

  // Household
  {
    id: 'detergent_1kg',
    name: 'Sunlight Washing Powder / Detergent (1kg)',
    category: 'Household',
    price: 2200,
    unit: '1kg bag',
    aliases: ['detergent', 'washing soap', 'sunlight detergent', 'soap powder', 'omo'],
    popular: true,
    stockCount: 48,
    marketEquivalents: 'Spring sensations 1kg laundry pack',
    tag: 'Fabric Care',
  },
  {
    id: 'dishwash_liquid',
    name: 'Morning Fresh Antibacterial Dishwash (450ml)',
    category: 'Household',
    price: 1300,
    unit: '450ml bottle',
    aliases: ['dishwash', 'dish soap', 'morning fresh', 'liquid soap'],
    popular: false,
    stockCount: 40,
    marketEquivalents: 'Grease-cutting 450ml squeeze bottle',
    tag: 'Antibacterial',
  },
  {
    id: 'dettol_250ml',
    name: 'Dettol Antiseptic Liquid (250ml)',
    category: 'Household',
    price: 2100,
    unit: '250ml bottle',
    aliases: ['dettol', 'antiseptic', 'disinfectant'],
    popular: false,
    stockCount: 0,
    marketEquivalents: 'Original brown antiseptic disinfectant (Restocking tomorrow from Bodija depot)',
    tag: 'Sold Out',
  },
];

const HISTORICAL_PRICE_MAP: Record<string, { previousPrice: number; marketNote: string }> = {
  // Grains & Staples
  rice_5kg: {
    previousPrice: 9200,
    marketNote: 'New grain harvest arrivals at Moniya and Bodija wholesale stalls have increased supply, bringing open-market retail prices down by ₦700.',
  },
  rice_50kg: {
    previousPrice: 74000,
    marketNote: 'Interstate haulage and diesel transportation adjustments from northern grain depots led to a ₦4,000 increase on full bags.',
  },
  beans_1kg: {
    previousPrice: 2500,
    marketNote: 'Fresh oloyin brown beans harvest arriving from Saki and rural Oyo farms has reduced market scarcity, dropping prices by ₦300.',
  },
  garri_1kg: {
    previousPrice: 1200,
    marketNote: 'Steady cassava processing volumes across Oyo town and Iseyin processing hubs kept Ijebu garri prices completely stable.',
  },
  semovita_2kg: {
    previousPrice: 3800,
    marketNote: 'Manufacturer factory milling wholesale price held firm across southwest distributors.',
  },
  yam_tuber: {
    previousPrice: 3200,
    marketNote: 'High transport charges from Oyo agrarian belts pushed tuber prices up slightly by ₦300.',
  },

  // Noodles & Pasta
  indomie_pack: {
    previousPrice: 250,
    marketNote: 'Standard retail sachet pricing maintained uniformly by neighbourhood provision vendors.',
  },
  indomie_carton: {
    previousPrice: 8800,
    marketNote: 'Recent factory wholesale price review by the manufacturer pushed full carton prices up by ₦700.',
  },
  spaghetti_500g: {
    previousPrice: 1100,
    marketNote: 'Stable pasta distribution rates across Ibadan major market hubs.',
  },
  macaroni_500g: {
    previousPrice: 1150,
    marketNote: 'Steady flour packaging wholesale pricing with zero changes this month.',
  },

  // Cooking & Spices
  tomato_tin: {
    previousPrice: 400,
    marketNote: 'Standard tin tomato paste price remains unchanged across retail stalls.',
  },
  tomato_sachet_roll: {
    previousPrice: 1350,
    marketNote: 'Distributor promotion and merchant volume rebates in Ojoo Market decreased roll price by ₦150.',
  },
  veg_oil_1l: {
    previousPrice: 2600,
    marketNote: 'Global vegetable seed oil commodity price index adjustment led to a ₦200 increase per litre.',
  },
  palm_oil_1l: {
    previousPrice: 2500,
    marketNote: 'Traditional palm oil extraction supplies from Osun and Ondo mills remain consistent and stable.',
  },
  maggi_cubes: {
    previousPrice: 1800,
    marketNote: 'Stable 100-cube pack wholesale price across Moniya central merchants.',
  },
  knorr_chicken: {
    previousPrice: 2100,
    marketNote: 'Unchanged retail price from manufacturer distribution network.',
  },
  curry_thyme_set: {
    previousPrice: 600,
    marketNote: 'Standard aromatic spices pack held at baseline price.',
  },
  table_salt: {
    previousPrice: 450,
    marketNote: 'Regulated consumer retail price unchanged across Nigerian markets.',
  },
  fresh_onions: {
    previousPrice: 2700,
    marketNote: 'Major dry onion supply trucks arriving at Ojoo Interchange and Bodija dropped prices significantly by ₦700 (-25.9%).',
  },

  // Breakfast & Dairy
  peak_milk_tin: {
    previousPrice: 1500,
    marketNote: 'Direct dairy distribution price held constant across all partner vendors.',
  },
  peak_milk_powder: {
    previousPrice: 3400,
    marketNote: 'Full cream milk powder pouch rate remains unchanged compared to last month.',
  },
  milo_500g: {
    previousPrice: 3300,
    marketNote: 'Raw cocoa bean global commodity costs impacted beverage powder manufacturer prices (+₦300).',
  },
  sugar_500g: {
    previousPrice: 900,
    marketNote: 'Refined sugar price held completely steady across Moniya commodity distributors.',
  },
  sliced_bread: {
    previousPrice: 1800,
    marketNote: 'Association of Master Bakers Ibadan chapter standard uniform pricing unchanged.',
  },
  eggs_crate: {
    previousPrice: 4100,
    marketNote: 'Poultry layer feed and maize price increases in Akinyele poultry farms pushed egg crate prices up by ₦400.',
  },
  golden_morn_500g: {
    previousPrice: 2700,
    marketNote: 'Whole grain breakfast cereal rate stable across all Ibadan distributors.',
  },

  // Drinks & Water
  water_single: {
    previousPrice: 300,
    marketNote: 'Standard chilled 75cl pure water bottle retail rate unchanged.',
  },
  water_pack_12: {
    previousPrice: 2600,
    marketNote: 'Direct bottling plant promotional supply in Ibadan reduced shrink-pack price by ₦200.',
  },
  maltina_can: {
    previousPrice: 500,
    marketNote: 'Standard single beverage can retail price unchanged.',
  },

  // Household
  detergent_1kg: {
    previousPrice: 2400,
    marketNote: 'Wholesale merchant competitive discount in Moniya Commercial Hub dropped 1kg laundry packs by ₦200.',
  },
  dishwash_liquid: {
    previousPrice: 1300,
    marketNote: 'Antibacterial dishwashing liquid supply and distributor pricing held stable.',
  },
  dettol_250ml: {
    previousPrice: 2100,
    marketNote: 'Antiseptic disinfectant liquid price completely steady across retail stockists.',
  },
};

export function calculatePriceTrend(currentPrice: number, previousPrice: number, marketNote?: string) {
  const diff = currentPrice - previousPrice;
  const percentageChange = previousPrice > 0 ? (diff / previousPrice) * 100 : 0;
  let direction: 'up' | 'down' | 'stable' = 'stable';
  if (diff > 0) direction = 'up';
  else if (diff < 0) direction = 'down';

  return {
    direction,
    previousPrice,
    currentPrice,
    difference: diff,
    percentageChange: Math.round(percentageChange * 10) / 10,
    timeframe: 'vs. last month',
    marketNote,
  };
}

const SELLER_DIRECT_MAP: Record<string, { sellerName: string; sellerLocation: string }> = {
  'Grains & Staples': { sellerName: 'Alhaja Kudirat Grain Merchants', sellerLocation: 'Moniya Central Market' },
  'Noodles & Pasta': { sellerName: 'Mama Nkechi Wholesale Provisions', sellerLocation: 'Ojoo Interchange Market' },
  'Cooking & Spices': { sellerName: 'Iya Moria Oils & Foodstuffs', sellerLocation: 'Bodija Market Hub' },
  'Breakfast & Dairy': { sellerName: 'Bisi & Sons Grocery Depot', sellerLocation: 'Moniya Commercial Hub' },
  'Drinks & Water': { sellerName: 'De-Golden Beverage Distributors', sellerLocation: 'Dugbe Wholesale District' },
  'Household': { sellerName: 'Alhaji Sikiru Household Goods', sellerLocation: 'Ojoo Central Market' },
};

export const CATALOG: CatalogItem[] = RAW_CATALOG.map((item) => {
  const seller = SELLER_DIRECT_MAP[item.category] || {
    sellerName: 'Verified Ibadan Market Vendor',
    sellerLocation: 'Moniya Central Hub',
  };

  const history = HISTORICAL_PRICE_MAP[item.id] || {
    previousPrice: item.price,
    marketNote: 'Price remains consistent with last month across local market stalls.',
  };

  const trend = calculatePriceTrend(item.price, history.previousPrice, history.marketNote);

  return {
    ...item,
    sellerName: item.sellerName || seller.sellerName,
    sellerLocation: item.sellerLocation || seller.sellerLocation,
    previousMonthPrice: history.previousPrice,
    priceTrend: trend,
  };
});

export const formatNaira = (amount: number): string => {
  return `₦${amount.toLocaleString('en-NG')}`;
};
