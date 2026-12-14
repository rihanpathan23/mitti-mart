import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  { slug: 'pottery-clay', nameEn: 'Pottery & Clay', nameHi: 'मिट्टी के बर्तन', icon: 'flame', sortOrder: 1 },
  { slug: 'handloom-textiles', nameEn: 'Handloom & Textiles', nameHi: 'हैंडलूम और वस्त्र', icon: 'shirt', sortOrder: 2 },
  { slug: 'handicrafts-decor', nameEn: 'Handicrafts & Decor', nameHi: 'हस्तशिल्प और सजावट', icon: 'sparkles', sortOrder: 3 },
  { slug: 'organic-farm', nameEn: 'Organic & Farm Produce', nameHi: 'जैविक और कृषि उत्पाद', icon: 'leaf', sortOrder: 4 },
  { slug: 'homemade-foods', nameEn: 'Homemade Foods & Spices', nameHi: 'घर के बने खाद्य व मसाले', icon: 'utensils', sortOrder: 5 },
  { slug: 'bamboo-woodcraft', nameEn: 'Bamboo & Woodcraft', nameHi: 'बांस और लकड़ी शिल्प', icon: 'trees', sortOrder: 6 },
  { slug: 'jewelry-accessories', nameEn: 'Traditional Jewelry', nameHi: 'पारंपरिक आभूषण', icon: 'gem', sortOrder: 7 },
  { slug: 'local-essentials', nameEn: 'Local Essentials', nameHi: 'स्थानीय ज़रूरी सामान', icon: 'store', sortOrder: 8 },
];

async function main() {
  console.log('Seeding MITTI MART database...');

  // 1. Seed 8 Bilingual Categories
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameEn: cat.nameEn,
        nameHi: cat.nameHi,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
  }

  // 2. Seed Demo Users (Admin, Supplier, Customer)
  const [adminHash, supplierHash, customerHash] = await Promise.all([
    bcrypt.hash('Admin@123', 10),
    bcrypt.hash('Seller@123', 10),
    bcrypt.hash('Customer@123', 10),
  ]);

  await prisma.user.upsert({
    where: { email: 'admin@mittimart.in' },
    update: {},
    create: {
      name: 'MITTI MART Admin',
      email: 'admin@mittimart.in',
      phone: '9876543210',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      preferredLang: 'en',
      address: 'K. J. Somaiya College Campus, Kopargaon',
      latitude: 19.8833,
      longitude: 74.4833,
    },
  });

  const supplier = await prisma.user.upsert({
    where: { email: 'artisan@mittimart.in' },
    update: {},
    create: {
      name: 'Ramesh Kumbhar',
      email: 'artisan@mittimart.in',
      phone: '9822112233',
      passwordHash: supplierHash,
      role: UserRole.SUPPLIER,
      preferredLang: 'hi',
      address: 'Kumbhar Wada, Kopargaon, Maharashtra',
      latitude: 19.8841,
      longitude: 74.4825,
    },
  });

  await prisma.user.upsert({
    where: { email: 'customer@mittimart.in' },
    update: {},
    create: {
      name: 'Aarav Deshmukh',
      email: 'customer@mittimart.in',
      phone: '9811223344',
      passwordHash: customerHash,
      role: UserRole.CUSTOMER,
      preferredLang: 'en',
      address: 'Station Road, Kopargaon, Maharashtra',
      latitude: 19.8895,
      longitude: 74.4789,
    },
  });

  // 3. Seed Sample Verified Kopargaon Shop
  const shop = await prisma.shop.upsert({
    where: { ownerId: supplier.id },
    update: {},
    create: {
      ownerId: supplier.id,
      name: 'Shree Ganesh Mitti Kala Kendra',
      slug: 'shree-ganesh-mitti-kala-kendra',
      description: 'Handcrafted terracotta water pots, diyas, and eco-friendly clay cookware directly from Kopargaon artisans.',
      phone: '9822112233',
      whatsapp: '919822112233',
      address: 'Kumbhar Wada, Near Old Market, Kopargaon',
      city: 'Kopargaon',
      pincode: '423601',
      latitude: 19.8841,
      longitude: 74.4825,
      supportsPickup: true,
      supportsDelivery: true,
      deliveryRadiusKm: 15,
      isVerified: true,
      isActive: true,
    },
  });

  // 4. Seed Sample Products
  const potteryCategory = await prisma.category.findUnique({
    where: { slug: 'pottery-clay' },
  });

  if (potteryCategory) {
    const sampleProducts = [
      {
        slug: 'terracotta-cooling-water-matka-10l',
        name: 'Handmade Terracotta Water Matka (10L)',
        description: 'Naturally cools drinking water with authentic earthy aroma. Comes with a clay lid and tap.',
        price: 450,
        mrp: 550,
        stock: 25,
        unit: 'piece',
      },
      {
        slug: 'eco-friendly-clay-kulhad-set-6',
        name: 'Eco-Friendly Clay Kulhad Set (Pack of 6)',
        description: 'Reusable handcrafted terracotta tea cups ideal for masala chai and filter coffee.',
        price: 180,
        mrp: 220,
        stock: 40,
        unit: 'set of 6',
      },
      {
        slug: 'hand-painted-festive-diya-pack-12',
        name: 'Hand-Painted Festive Clay Diyas (Pack of 12)',
        description: 'Artisan-crafted traditional clay lamps painted with natural colors.',
        price: 120,
        mrp: 150,
        stock: 60,
        unit: 'pack of 12',
      },
    ];

    for (const item of sampleProducts) {
      await prisma.product.upsert({
        where: {
          shopId_slug: {
            shopId: shop.id,
            slug: item.slug,
          },
        },
        update: {},
        create: {
          ...item,
          shopId: shop.id,
          categoryId: potteryCategory.id,
          isAvailable: true,
        },
      });
    }
  }

  console.log('MITTI MART seed completed successfully!');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    throw err;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });