import { randomBytes, randomUUID } from 'node:crypto';
import { copyFile, mkdir, readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { filesDir, prisma } from '../src/config/index.js';
import passwordService from '../src/services/passwordService.js';

async function seed() {
  const email = 'catalog@forma.invalid';
  if (await prisma.user.findUnique({ where: { email } }) || await prisma.product.count()) return;
  const catalog = JSON.parse(await readFile(new URL('../demo/catalog.json', import.meta.url), 'utf8'));
  const products = [];
  const passwordHash = await passwordService.hashPassword(randomBytes(42).toString('base64url'));
  await mkdir(filesDir, { recursive: true });
  try {
    for (const { image, ...data } of catalog) {
      const source = image === 'hero.webp' ? '../client/public/hero.webp' : '../demo/images/' + image;
      const name = randomUUID() + '.webp';
      await copyFile(new URL(source,import.meta.url),path.join(filesDir,name));
      products.push({ ...data, image: name });
    }
    await prisma.user.create({ data: { name: 'Forma', email, passwordHash, products: { create: products } } });
    console.log('В каталог добавлены четыре демонстрационные модели.');
  } catch (error) {
    await Promise.all(products.map(p => unlink(path.join(filesDir,p.image))));
    // Другой процесс подготовки мог первым записать тот же каталог.
    if (error.code !== 'P2002' || !await prisma.user.findUnique({ where: { email } })) throw error;
  }
}
try { await seed(); } finally { await prisma.$disconnect(); }
