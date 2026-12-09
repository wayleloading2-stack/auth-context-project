import React, { useState } from 'react';
import { fileUrl } from './api';

const paths = {
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', bag: 'M5 8h14l1 13H4L5 8Zm4 1V6a3 3 0 0 1 6 0v3',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
  search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6', up: 'M5 19 19 5M6 5h13v13', left: 'M20 12H4m7-7-7 7 7 7',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  sort: 'M3 6h17M3 12h12M3 18h7',
};

export function Icon({ name }) {
  return <svg className="shop-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

export function Logo() {
  return <a className="wordmark" href="#catalog" aria-label="Forma, главная"><span className="brand-sign" aria-hidden="true"><i/><i/><i/></span>forma<span className="logo-dot">.</span></a>;
}

export function Back({ to = '#catalog', children = 'В каталог' }) {
  return <a className="shop-back" href={to}><Icon name="left"/>{children}</a>;
}

export function Empty({ title, children }) {
  return <section className="shop-empty"><h2>{title}</h2>{children}</section>;
}

export function ProductImage({ product, eager = false }) {
  const [failed, setFailed] = useState('');
  return product.image && failed !== product.image
    ? <img src={fileUrl(product.image)} alt={product.title} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(product.image)}/>
    : <span className="no-photo">Фото пока нет</span>;
}

export function Field({ label, ...props }) {
  return <label className="shop-field"><span>{label}</span><input {...props}/></label>;
}

export function ImageField({ label = 'Изображение', ...props }) {
  return <Field label={label + ' · JPEG, PNG или WebP до 5 МиБ'} type="file" name="image" accept="image/jpeg,image/png,image/webp" {...props}/>;
}

export function useFormAction() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return { error, busy, submit: action => async event => {
    event.preventDefault();
    if (busy) return;
    setError(''); setBusy(true);
    const form = event.currentTarget;
    try {
      const data = new FormData(form);
      const file = data.get('image');
      if (file instanceof File) {
        if (!file.name) data.delete('image');
        else if (file.size > 5 * 1024 * 1024) throw new Error('Максимальный размер файла — 5 МиБ.');
      }
      await action(data, form);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }};
}

export function FormError({ message }) {
  return message ? <p className="shop-form-error" role="alert">{message}</p> : null;
}
