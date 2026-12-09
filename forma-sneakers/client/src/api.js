const prefix = 'forma.sneakers.';

export function readSaved(key, fallback) {
  try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
  catch { return fallback; }
}

export function save(key, value) {
  try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch { /* Состояние доступно до перезагрузки. */ }
}

export async function api(endpoint, { method = 'GET', token, data, signal } = {}) {
  const headers = { Accept: 'application/json' };
  const form = data instanceof FormData;
  if (token) headers.Authorization = 'Bearer ' + token;
  if (data && !form) headers['Content-Type'] = 'application/json';
  const response = await fetch('/api' + endpoint, {
    method, headers, signal, body: form ? data : data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    const details = result?.details?.map(item => [item.field, item.message].filter(Boolean).join(' — ')).join('. ');
    const error = new Error(details || result?.message || 'Не удалось получить ответ от сервера.');
    error.status = response.status;
    throw error;
  }
  return result;
}

const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 2, minimumFractionDigits: 0 });
export const money = n => rubles.format(n);
export const fileUrl = name => '/files/' + encodeURIComponent(name);
export const canEdit = (user, product) => Boolean(user && product && (user.id === product.userId || user.role === 'ADMIN'));
