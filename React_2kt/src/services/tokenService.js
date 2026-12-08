import jwt from 'jsonwebtoken';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

function localSecret() {
    const file = new URL('../../.jwt-secret', import.meta.url);
    try {
        return readFileSync(file, 'utf8');
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        try {
            writeFileSync(file, randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 });
        } catch (error) {
            if (error.code !== 'EEXIST') throw error;
        }
        return readFileSync(file, 'utf8');
    }
}

const JWT_SECRET = process.env.JWT_SECRET || localSecret();

class TokenService {
    generateToken(userId) {
        return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '3d' });
    }

    verifyToken(token) {
        return jwt.verify(token, JWT_SECRET);
    }

    extractToken(req) {
        const header = req.headers.authorization || '';
        return header.startsWith('Bearer ') ? header.slice(7) : null;
    }
}

export default new TokenService();
