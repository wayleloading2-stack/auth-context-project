import { randomUUID } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const directory = fileURLToPath(new URL('../../files/', import.meta.url));

class FileService {
    async saveFile(file) {
        if (!file || Array.isArray(file)) throw new Error('Выберите один файл');
        if (file.size > 5 * 1024 * 1024 || file.truncated) throw new Error('Максимальный размер файла — 5 МБ');
        const extensions = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp' };
        const extension = extensions[file.mimetype];
        if (!extension) throw new Error('Разрешены только JPG, PNG, GIF и WEBP');
        const fileName = `${randomUUID()}.${extension}`;
        await mkdir(directory, { recursive: true });
        await file.mv(path.join(directory, fileName));
        return fileName;
    }
}

export default new FileService();
