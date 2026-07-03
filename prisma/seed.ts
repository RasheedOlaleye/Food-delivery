import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // categories
  const categories = [
    { id: 'burgers', name: 'Burgers', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDDNeMMzeiAWhJ-PaHk2BgEXy4eUvBxd7TEAEUgv1SOEpIY0O-P3LuNRU_hj7YZrwrywMWS20k4pAfuRgjN4JtL3umPQVfG96MnPQIgOzzVUvrXQ5vDB27ekzMzifTTD1Fgr8bhXcv5CISZuWFP1JwcdYRAGDKuCRebkSXD33_XoBLqGgBP5zcupDaPIPrZHZC_o5_OEi98Dz9Wpr-jMCq-AqF4ExO9GEEtpcfDRZ6B8hzGmH4eagpMfGv2Mn0_OZVPYJ7ZLG8j68Q' },
    { id: 'sushi', name: 'Sushi', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAXswm7YahoFrezUvIrRoY_bWszRJROa_0h0ND_cM1J4yRApSLpJfZNSbWvvvX8ywCe_LFuMOXYE3XQHo47kttllbWucYmi7hPQCDL_NF7a6B2z6LIDiGXfqU1SBcP8Al1XnIFzxEpA6YZyBy4f1_2wicSOWoru-LMYEVya-h_D-SktHo6sSwWjHeHBfgE0OVU5aH2QV1_aG8aNpF7LWl4gHlK9InBKoAGXW-Tea5Wjf57kdX4yKoMOLVilYLECnSwXbuiHNZ1ytt8' },
    { id: 'pizza', name: 'Pizza', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4SHw9pJiCtWhJm25_hK6_suA2wqBTR24UG4TeCcSPV5_46EIdoz56WnSLMEzKjW8wKiSwh4rWfLPvBiMN-tnOip-UzVI5DXtDLaAOypXkGpFpq90pZEQSvGHIHhiCw9m_K06IYGE45E3jFs6oqQ-TzEsL8_CHUR_nydz2dwHa5WJAWXGd8x9Zby0X0fzAS80gYKbzD2mILsE0bDmvpiMiJzt5GVvhVrGtbql-HBs9FTAZCEiwOarwsH4kSMF-lvnX4PlARzSkmy8' },
    { id: 'healthy', name: 'Healthy', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBgegbmlUwHxOVLDdnvSnea2UOtIsOxextvBhep38pXGn8-mBNwWigrVFm9BbIfOGJZG7CdM_qpEa90xqXGNNrhs7NftDJGD_0s2sNc7G6pgn5dO5C6WjdeRwSkwajOmPlCkbPmBCE4ZB8egDISQCJAUQWVpid4bjFutk7plTJ6vy6v52nbKCK0yNLdfCcpSxkVIvcrjDOUx2rQ0BcTtlAFNtbK79tAziiZty2DR19lqVLTMc-6bH1PTusF7SEIgVKcCpYgAUz6usI' },
    { id: 'asian', name: 'Asian', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDXy3J9dUp-q7PEMQ1tpX9g7Ha22QEGTCkbMBiTp5wCnF7KqxigruNGz4M61Q1hFdJNChlOUt_HRHb0QITaT7-j9fL4uOWJteFu8fWPfk7wmcG6BzPBC4_PFacN-6L49nson-82-Qv1EFKZmCYiXsc9osvqPQOEqGix0qbL2qiF_M3IE3i1Nopl_7fvym9W9vpZGsMAGZtzLXeJ7yA3dXMzF3nvPIXZPBrW2FQ8Hx8maHYJ9MhCOCftCowUpXFD1_IQ3e0THHByPTk' },
    { id: 'desserts', name: 'Desserts', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGaedVGJQRuyw1A-YL1J8zAIkU3mQuYMGvabDfa7KdmIGtVffgRy-SoSvxc5s13PQHpcL7YIfO4Lkh9mf9OQaSFjdWbcWteuKSrPBN2siRs2jhoCwndSBz9YmDo861KoyGGk6Y4PBjgez8yS3acrZ4U8KcN0_mEqzxKwL6YMkGFapYFqxclzu7Ojl9Qdz4asZ9OXI8uKmviAEePXJvUi70z1hbW32at23y3FLkvSPfDCKWecqUMEaL1XmPmv4_xEzmpF-qOXxW92w' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({ where: { id: cat.id }, update: cat, create: cat });
  }
  console.log('Seeded categories ✅');

  // menu items
  const menuItems = [
    {
      name: 'Truffle Wagyu Burger',
      description: 'An premium artisan creation featuring double-seared American Wagyu beef patty, thick melted white cheddar, wild-harvested sautéed black truffles, charred shallots, organic microgreens, and our signature truffle oil emulsion.',
      price: 24.0,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBIk0G7opPQuM1-Crred5to47KDGKD_Z4RaWCRMnp4l95L83AvDYnlGYI4DTPCqcomvFgW0gg2zVsZGWgWbnvrQKui3NCpwyZGzdIWbtDBT2C8m_vRbYQnul8AcKLZBkekhIEite3d7zUHWvMujY3w-nPi5Zq0OmhkTRp965DutC-OfHxZLHn0L5iV__xEwIFuFWbLBaKKYpYrWU58v990vF9OMZle3KzIUgVP0OWA7BrXQF5MnXff0Vqav-8d3ebBGlBOntmrJSbw',
      rating: 4.9,
      reviewsCount: 1240,
      prepTime: '15-25 min',
      categoryId: 'burgers',
      ingredients: ['Wagyu Beef', 'Black Truffle', 'White Cheddar', 'Artisan Bun', 'Charred Shallots'],
      isPopular: true,
      restaurant: 'The Grillhouse',
    },
    {
      name: 'Premium Omakase Set',
      description: 'An elite sushi selection containing 8 pieces of premium chef-curated Nigiri alongside 1 signature Wagyu-Truffle handroll.',
      price: 48.0,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuChpSQ2AQo7Z9dXQ1QAIBEHu58KY2lxvxLbboETPANz25MVY2DLWpYZJWc7aFbmQKCR430Bj7S1Sv-cSh-Ckea4TXiw_HwblyNpEAP1VdH_Z3DRrtCM9jXd0SntZS5Vv2EM9ntmWFRnwwvCWnOcwdoofQG5xxVRi4rTdroewUVL5hLWzFpidBL7-HrARGj8-C0hZUOFwiYWXq7As0gOM7GtKHX3YIYmyxZoS-51GjZb-Es_D3jxwr1Mxo5MlCChbMsik0s1EplL08Q',
      rating: 4.95,
      reviewsCount: 412,
      prepTime: '25-35 min',
      categoryId: 'sushi',
      ingredients: ['Bluefin Tuna', 'Sea Urchin', 'Caviar', 'Koshihikari Rice', 'A5 Wagyu Roll'],
      isPopular: true,
      restaurant: 'Sora Sushi Bar',
    },
    {
      name: 'Superfood Harvest Salad',
      description: 'A vibrant wellness bowl combining heirloom organic Tuscan kale, fresh tri-color quinoa, roasted butternut squash, avocado, pomegranate arils, toasted pepitas, and goat cheese crumble.',
      price: 16.5,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDl65ETxqzP8UIsN_WDO4isHOhZby7eSzzs5bZy4xpevsBYIQE2uoHGvHkxyfjtrorhfIaChsLFwhT8V8GVQIXgm2phlcyi56Nz_V1X9AKX2ow6lA9Iqk5LHwIwjK2ShlF3B8hKA7Mr4cUiOH2oUHluWPUqux3wcBeOwu3UZnSj93Guej86GWk4uiwJnRlaQF7onTuWm2gp0vXQGnJeXbeJKzUEGwL_-zH74TTTm7mvy3Tkk84zGEk0UTzSxOVwNHBt0yxxiPiZY-I',
      rating: 4.65,
      reviewsCount: 310,
      prepTime: '10-15 min',
      categoryId: 'healthy',
      ingredients: ['Kale', 'Quinoa', 'Pomegranate', 'Pepitas', 'Goat Cheese'],
      restaurant: 'Green Garden Bowls',
    },
  ];

  for (const item of menuItems) {
    await prisma.menuItem.create({ data: item as any });
  }
  console.log('Seeded menu items ✅');

  // settings
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });
  console.log('Seeded settings ✅');

  // coupons
  const coupons = [
    { code: 'GOLDEN', type: 'PERCENT', value: 15 },
    { code: 'GOURMET', type: 'FIXED', value: 10, minSubtotal: 25 },
    { code: 'FREE3', type: 'FIXED', value: 3 },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({ where: { code: c.code }, update: c, create: c as any });
  }
  console.log('Seeded coupons ✅');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());