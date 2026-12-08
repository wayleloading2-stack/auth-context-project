import mongoose from 'mongoose';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';

const email = process.argv[2]?.trim().toLowerCase();
const products = [
    { title: 'iPhone 15 Pro', brand: 'Apple', size: 6.1, price: 99900, image: '/shared/images/iphone15pro.webp', description: 'Смартфон в корпусе из натурального титана. OLED-дисплей, 256 ГБ памяти, процессор A17 Pro.' },
    { title: 'Galaxy S24', brand: 'Samsung', size: 6.2, price: 74900, image: '/shared/images/galaxys24.webp', description: 'Смартфон с плоским AMOLED-экраном, тремя камерами и 128 ГБ памяти.' },
    { title: 'Xiaomi 14', brand: 'Xiaomi', size: 6.36, price: 59900, image: '/shared/images/xiaomi14.webp', description: 'Смартфон с ярким OLED-дисплеем, тремя камерами и 512 ГБ памяти.' }
];

if (!email) {
    console.error('Укажите email зарегистрированного пользователя: npm run seed -- user@example.com');
    process.exit(1);
}

try {
    await connectDB();
    const user = await User.findOne({ email });
    if (!user) throw new Error('Пользователь не найден. Сначала зарегистрируйтесь.');
    let added = 0;
    for (const product of products) {
        const existing = await Product.findOne({ title: product.title, userId: user._id });
        if (!existing) {
            await Product.create({ ...product, userId: user._id });
            added++;
        }
    }
    console.log('Добавлено товаров: ' + added);
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
