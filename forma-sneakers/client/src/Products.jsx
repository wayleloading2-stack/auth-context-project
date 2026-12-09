import React, { useEffect, useState } from 'react';
import { api, canEdit, money } from './api';
import { Back, Empty, Field, FormError, Icon, ImageField, ProductImage, useFormAction } from './ui';

export function Detail({ id, user, add, cart }) {
  const [product, setProduct] = useState(null);
  const [error,setError] = useState('');
  const [attempt,setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError(''); setProduct(null);
    api('/products/' + encodeURIComponent(id), { signal: controller.signal }).then(setProduct)
      .catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [id,attempt]);
  if (!product) return <><Back/><Empty title={error || 'Загружаем модель…'}>{error && <button className="shop-button" onClick={() => setAttempt(n => n+1)}>Повторить</button>}</Empty></>;
  return <><Back/><div className="shop-detail"><div className="shop-picture"><ProductImage product={product} eager/></div>
    <article className="shop-detail-copy"><p className="shop-eyebrow">{product.brand}</p><h1>{product.title}</h1>
      <p className="shop-intro">{product.description}</p><div className="shop-price">{money(product.price)}</div>
      <p className="shop-stock">{product.quantity ? 'В наличии · ' + product.quantity + ' шт.' : 'Нет в наличии'}</p>
      <div className="size-chip">Размер <b>{product.size} EU</b></div>
      <div className="shop-actions"><button className="shop-button" disabled={(cart[product.id] || 0) >= product.quantity} onClick={() => add(product)}><Icon name="bag"/>В корзину</button>
      <a className="shop-button secondary" href="#cart">Открыть корзину</a>{canEdit(user,product) && <a className="shop-text-link" href={'#edit/' + product.id}>Изменить товар</a>}</div>
    </article></div></>;
}

export function Manage({ user, products, remove }) {
  const [pending,setPending] = useState(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const own = products.filter(p => canEdit(user,p));
  async function confirm() {
    setBusy(true); setError('');
    try { await remove(pending); setPending(null); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <><Back to="#account">В профиль</Back><div className="shop-title-row"><h1>{user.role === 'ADMIN' ? 'Управление товарами' : 'Мои товары'}</h1><a className="shop-button" href="#new"><Icon name="plus"/>Добавить товар</a></div>
    {own.length === 0 && <Empty title="Здесь появятся ваши товары"><p>Добавьте первую модель в каталог.</p></Empty>}
    {own.map(p => <article className="shop-admin-row" key={p.id}><div className="manage-photo"><ProductImage product={p}/></div>
      <div><a href={'#product/' + p.id}><strong>{p.title}</strong></a><small>{p.brand} · {p.size} EU · {money(p.price)} · {p.quantity} шт.</small></div>
      <a className="shop-button secondary" href={'#edit/' + p.id}>Изменить</a><button type="button" className="shop-icon-button" aria-label={'Удалить ' + p.title} onClick={() => {setPending(p); setError('');}}><Icon name="trash"/></button></article>)}
    {pending && <section className="confirm-box" role="group" aria-label="Подтверждение удаления"><h2>Удалить «{pending.title}»?</h2><FormError message={error}/><div className="shop-actions">
      <button className="shop-button" onClick={confirm} disabled={busy}>Да, удалить</button><button className="shop-button secondary" onClick={() => setPending(null)} disabled={busy}>Отмена</button></div></section>}
  </>;
}

export function ProductForm({ product, request, saved }) {
  const { busy, error, submit } = useFormAction();
  const action = submit(async data => {
    const result = await request('/products' + (product ? '/' + product.id : ''), { method: product ? 'PATCH' : 'POST', data });
    saved(result);
    location.hash = 'manage';
  });
  return <><Back to="#manage">К товарам</Back><h1>{product ? 'Редактирование товара' : 'Новые кроссовки'}</h1>
    <form id="product-form" onSubmit={action}><fieldset><legend>Модель</legend><div className="shop-fields">
      <Field label="Название" name="title" defaultValue={product?.title} maxLength="240" required/>
      <Field label="Бренд" name="brand" defaultValue={product?.brand} maxLength="160" required/>
    </div><label className="shop-field"><span>Описание</span><textarea name="description" defaultValue={product?.description} maxLength="12000" required/></label>
      <ImageField label={product?.image ? 'Заменить фото товара' : 'Фото товара'}/></fieldset>
    <fieldset><legend>Размер и наличие</legend><div className="shop-fields">
      <Field label="Размер EU" name="size" defaultValue={product?.size} type="number" min="1" step="any" required/>
      <Field label="Цена, ₽" name="price" defaultValue={product?.price} type="number" min="0" step="0.01" required/>
      <Field label="Остаток, шт." name="quantity" defaultValue={product?.quantity ?? 1} type="number" min="0" max="2147483647" step="1" required/>
    </div></fieldset><FormError message={error}/><div className="shop-actions"><button className="shop-button" disabled={busy}>Сохранить товар</button><a className="shop-button secondary" href="#manage">Отмена</a></div></form></>;
}
