import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, mkdirSync } from 'node:fs';
import fileUpload from 'express-fileupload';
import productRouter from './src/routes/productRouter.js';
import userRouter from './src/routes/userRouter.js';
import connectDB from './src/config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 5000);
const files = path.join(__dirname, 'files');
const dist = path.join(__dirname, 'frontend', 'dist');

mkdirSync(files, { recursive: true });
app.use(express.json({ limit: '1mb' }));
app.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true, responseOnLimit: 'Максимальный размер файла — 5 МБ' }));
app.use('/files', express.static(files, { setHeaders: res => res.setHeader('X-Content-Type-Options', 'nosniff') }));
app.use('/api/products', productRouter);
app.use('/api', userRouter);
app.use('/api', (req, res) => res.status(404).json({ message: 'Маршрут не найден' }));

if (existsSync(path.join(dist, 'index.html'))) {
    app.use(express.static(dist));
} else {
    app.get('/', (req, res) => res.send('API Forma работает. Запустите npm run client или выполните npm run build и перезапустите сервер.'));
}

await connectDB();
app.listen(PORT, () => console.log('Сервер успешно запущен: http://localhost:' + PORT));
