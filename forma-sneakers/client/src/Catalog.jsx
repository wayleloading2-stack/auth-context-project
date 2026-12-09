import React, { useState } from 'react';
import { money } from './api';
import { Empty, Icon, ProductImage } from './ui';

function Card({ product, inCart, add }) {
  const href = '#product/' + product.id;
  return <article className="tile">
    <a className="tile-image" href={href} aria-label={'Открыть ' + product.title}><ProductImage product={product}/></a>
    <div className="tile-meta"><span>{product.brand}</span><span>{product.size} EU</span></div>
    <h3><a href={href}>{product.title}</a></h3>
    <div className="tile-base"><strong>{money(product.price)}</strong>
      <button className="tile-add" disabled={inCart >= product.quantity} onClick={() => add(product)} aria-label={'Добавить ' + product.title + ' в корзину'}><Icon name="plus"/></button>
    </div>
    {product.quantity === 0 && <small>Нет в наличии</small>}
  </article>;
}

export default function Catalog({ products, status, reload, cart, add }) {
  const [brand, setBrand] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const brands = [...new Set(products.map(p => p.brand))].sort((a,b) => a.localeCompare(b,'ru'));
  const selected = brands.includes(brand) ? brand : '';
  const terms = search.trim().toLocaleLowerCase('ru').split(/\s+/);
  const items = products.filter(p => {
    const text = [p.title,p.brand,p.size].join(' ').toLocaleLowerCase('ru');
    return (!selected || p.brand === selected) && terms.every(t => text.includes(t));
  });
  if (sort === 'asc') items.sort((a,b) => a.price - b.price);
  if (sort === 'desc') items.sort((a,b) => b.price - a.price);
  if (sort === 'name') items.sort((a,b) => a.title.localeCompare(b.title,'ru'));

  function scrollCatalog() {
    document.getElementById('catalog-title').focus({ preventScroll: true });
    document.getElementById('collection').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  return <main className="catalog shell">
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy"><div className="eyebrow"><span className="mini-stripes" aria-hidden="true">///</span> FORMA SNEAKER STORE</div>
        <h1 id="hero-title">Кроссовки<br/><em>для города<span>.</span></em></h1>
        <button className="hero-cta" onClick={scrollCatalog}>Смотреть каталог <Icon name="arrow"/></button>
      </div>
      <div className="hero-photo"><img src="/hero.webp" alt="Молочные кроссовки с зелёной замшей на оранжевом фоне" fetchPriority="high"/></div>
    </section>
    <section id="collection" aria-labelledby="catalog-title">
      <div className="collection-bar"><h2 id="catalog-title" tabIndex="-1">Каталог кроссовок</h2>
        <div className="tools"><label className="search"><Icon name="search"/><input type="search" aria-label="Поиск по каталогу" placeholder="Модель, бренд, размер" value={search} onChange={e => setSearch(e.target.value)}/></label>
        <label className="sort"><Icon name="sort"/><select aria-label="Сортировка" value={sort} onChange={e => setSort(e.target.value)}><option value="default">По умолчанию</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option><option value="name">По названию</option></select></label></div>
      </div>
      <div className="filter-line"><div className="filters" role="group" aria-label="Фильтр по бренду">{['',...brands].map(b => <button key={b} aria-pressed={b === selected} onClick={() => setBrand(b)}>{b || 'Все бренды'}</button>)}</div>
        {!status && <span className="count" aria-live="polite">Моделей: {items.length}</span>}</div>
      <div className="product-grid">
        {status ? <Empty title={status}>{status !== 'Загружаем каталог…' && <button className="shop-button" onClick={reload}>Повторить</button>}</Empty>
        : items.length ? items.map(product => <Card key={product.id} product={product} inCart={cart[product.id] || 0} add={add}/>)
        : <Empty title={products.length ? 'Модели не найдены' : 'Каталог пока пуст'}>{products.length > 0 && <button className="shop-button" onClick={() => {setBrand(''); setSearch('');}}>Сбросить фильтры</button>}</Empty>}
      </div>
    </section>
  </main>;
}
