export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

export async function api(path, { method = 'GET', body, token, signal } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    const multipart = body instanceof FormData;
    if (body && !multipart) headers['Content-Type'] = 'application/json';
    const response = await fetch('/api' + path, {
        method,
        headers,
        body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
        signal
    });
    const text = await response.text();
    let data;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        if (response.status === 413) throw new ApiError('Максимальный размер файла — 5 МБ', 413);
        throw new ApiError('Сервер вернул неожиданный ответ', response.status);
    }
    if (!response.ok) throw new ApiError(data?.message || 'Ошибка запроса', response.status);
    return data;
}

export const productId = product => String(product?.id || product?._id || '');
export const ownerId = product => String(product?.userId?._id || product?.userId || '');
export const userId = user => String(user?.id || user?._id || '');
export const ownsProduct = (user, product) => Boolean(userId(user)) && userId(user) === ownerId(product);
export const productPath = id => '/products/' + encodeURIComponent(id);
export const money = value => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2 }).format(Number(value) || 0);
export const sizeLabel = size => Number(size) ? `${size}″` : 'Не указана';
export const placeholder = '/shared/images/phone.webp';

export function imageUrl(value, fallback = placeholder) {
    if (!value) return fallback;
    const name = String(value).trim();
    if (/^https?:\/\//i.test(name)) return name;
    if (/^\/?(?:files|shared\/images)\/[a-zA-Z0-9._/-]+$/.test(name) && !name.split('/').includes('..')) return '/' + name.replace(/^\//, '');
    if (/^[a-zA-Z0-9._-]+$/.test(name) && name !== '.' && name !== '..') return '/files/' + encodeURIComponent(name);
    return fallback;
}

export function readStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem('forma.' + key)) ?? fallback;
    } catch {
        return fallback;
    }
}

export function writeStorage(key, value) {
    try {
        if (value === null) localStorage.removeItem('forma.' + key);
        else localStorage.setItem('forma.' + key, JSON.stringify(value));
    } catch {}
}

export function selectProducts(products, search, brand, sort) {
    const query = search.trim().toLowerCase();
    const result = products.filter(product => (!brand || product.brand === brand) && `${product.title} ${product.brand} ${product.description}`.toLowerCase().includes(query));
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sort === 'name') result.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    return result;
}

export function cartItems(cart, products) {
    return Object.entries(cart).flatMap(([id, quantity]) => {
        const product = products.find(item => productId(item) === id);
        return product && Number.isInteger(quantity) && quantity > 0 ? [{ product, quantity, id }] : [];
    });
}
