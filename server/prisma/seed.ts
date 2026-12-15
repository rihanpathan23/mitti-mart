import { PrismaClient } from '@prisma/client';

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
  console.log('Seeding MITTI MART categories...');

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

  console.log('MITTI MART categories seeded cleanly (no dummy shops or products).');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    throw err;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });