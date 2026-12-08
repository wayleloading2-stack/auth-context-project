import mongoose from 'mongoose';

export default async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sneakers_store');
        console.log('Успешное подключение к БД');
    } catch (err) {
        console.error('Ошибка при подключении к БД: ' + err.message);
        process.exit(1);
    }
}
