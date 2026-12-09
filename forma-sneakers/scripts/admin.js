import { prisma } from '../src/config/index.js';

try {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('Передайте email зарегистрированного аккаунта.');
  const result = await prisma.user.updateMany({ where: { email }, data: { role: 'ADMIN' } });
  if (!result.count) throw new Error('Аккаунт с таким email не найден.');
  console.log('Назначена роль ADMIN для ' + email);
} catch (error) {
  console.error(error.message); process.exitCode = 1;
} finally { await prisma.$disconnect(); }
