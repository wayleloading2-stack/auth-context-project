import { useState } from 'react';
import { imageUrl, money, placeholder, productId, selectProducts, sizeLabel } from './api.js';

const icons = {
    user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM5 21v-2a7 7 0 0 1 14 0v2',
    bag: 'M5.5 8.5h13l1 12h-15l1-12ZM9 9V6a3 3 0 0 1 6 0v3',
    arrow: 'M5 12h14m-6-6 6 6-6 6',
    back: 'M19 12H5m6-6-6 6 6 6',
    search: 'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    sort: 'M4 6h15M4 12h10M4 18h5',
    chevron: 'm6 9 6 6 6-6',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
};

export function Icon({ name, className = '' }) {
    return <svg className={className} viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}

export function Wordmark() {
    return <a className="wordmark" href="#catalog" aria-label="Forma, главная"><span className="brand-sign" aria-hidden="true"><i/><i/><i/></span><span>forma<span className="logo-dot">.</span></span></a>;
}

export function Header({ user, count, route }) {
    return <header className="forma-header"><div className="masthead">
        <Wordmark />
        <nav className="primary-nav" aria-label="Магазин">
            <a href="#catalog" aria-current={route === 'catalog' ? 'page' : undefined}>Каталог</a>
            <a href="#about" aria-current={route === 'about' ? 'page' : undefined}>О магазине</a>
        </nav>
        <nav className="account-nav" aria-label="Покупателю">
            <a href="#account" className="account-link" aria-label="Профиль"><Icon name="user"/><span>{user?.name || 'Профиль'}</span></a>
            <a href="#cart" className="basket-link" aria-label="Корзина" aria-current={route === 'cart' ? 'page' : undefined}><Icon name="bag"/><span className="basket-label">Корзина</span><span className="basket-count">{count}</span></a>
        </nav>
    </div></header>;
}

export function Footer({ user }) {
    return <footer className="forma-footer"><div className="footer-inner"><Wordmark/><nav aria-label="Дополнительная навигация"><a href="#about">О магазине</a>{user && <a href="#manage">Мои товары</a>}</nav></div></footer>;
}

export function Picture({ value, alt, className, fallback = placeholder }) {
    return <img className={className} src={imageUrl(value, fallback)} alt={alt} loading="lazy" onError={event => { if (event.currentTarget.getAttribute('src') !== fallback) event.currentTarget.src = fallback; }}/>
}

export function Empty({ title, children, action }) {
    return <div className="shop-empty"><h2>{title}</h2><p>{children}</p>{action}</div>;
}

export function Back({ href = '#catalog', children = 'В каталог' }) {
    return <a className="shop-back" href={href}><Icon name="back"/>{children}</a>;
}

export function Field({ label, children }) {
    return <label className="shop-field"><span>{label}</span>{children}</label>;
}

export function FormError({ error }) {
    return error ? <p className="shop-form-error" role="alert">{error}</p> : null;
}

export function ProductCard({ product, add }) {
    const id = productId(product);
    const href = '#product/' + encodeURIComponent(id);
    return <article className="product-tile">
        <a className="tile-image" href={href} aria-label={'Открыть ' + product.title}>
            <span className="tile-brand">{product.brand}</span><Picture value={product.image} alt={product.title}/>
        </a>
        <div className="tile-info">
            <h3><a href={href}>{product.title}</a></h3>
            <p className="tile-attributes">Диагональ {sizeLabel(product.size)}</p>
            <div className="tile-bottom"><span className="tile-price">{money(product.price)}</span><button type="button" className="tile-add" onClick={() => add(id)} title="В корзину" aria-label={'Добавить ' + product.title + ' в корзину'}><Icon name="plus"/></button></div>
        </div>
    </article>;
}

export function Catalog({ products, loading, error, reload, add, user }) {
    const [search, setSearch] = useState('');
    const [brand, setBrand] = useState('');
    const [sort, setSort] = useState('default');
    const brands = [...new Set(products.map(product => product.brand).filter(Boolean))].sort((a,b) => a.localeCompare(b, 'ru'));
    const activeBrand = brands.includes(brand) ? brand : '';
    const filtered = selectProducts(products, search, activeBrand, sort);
    return <main className="catalog-page">
        <section className="cover" aria-labelledby="cover-title"><div className="cover-copy"><h1 id="cover-title">Смартфоны<br/><em>в деталях.</em></h1><p>Изучите характеристики и выберите модель, которая подходит именно вам.</p><a className="cover-cta" href="#catalog" onClick={event => { event.preventDefault(); document.getElementById('catalog-title').focus({ preventScroll: true }); document.getElementById('forma-catalog').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }}>Смотреть каталог <Icon name="arrow"/></a></div><div className="cover-photo"><img src="/hero.webp" alt="Два смартфона на песочном подиуме" width="1100" height="700"/></div></section>
        <section className="assortment" id="forma-catalog" aria-labelledby="catalog-title">
            <div className="collection-heading"><div className="collection-title"><h2 id="catalog-title" tabIndex={-1}>Каталог</h2><span id="result-count" aria-live="polite">{!loading && !error ? `${filtered.length} шт.` : ''}</span></div>
                <div className="catalog-tools"><label className="search-field"><Icon name="search"/><input type="search" aria-label="Поиск по каталогу" placeholder="Поиск по каталогу" value={search} onChange={event => setSearch(event.target.value)}/></label>
                <label className="sort-field"><Icon name="sort"/><select aria-label="Сортировка товаров" value={sort} onChange={event => setSort(event.target.value)}><option value="default">По умолчанию</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="name">По названию</option></select><Icon className="sort-chevron" name="chevron"/></label></div>
            </div>
            <div className="brand-filters" role="group" aria-label="Фильтр по бренду">{['', ...brands].map(item => <button key={item} type="button" aria-pressed={activeBrand === item} onClick={() => setBrand(item)}>{item || 'Все бренды'}</button>)}</div>
            <div className="product-grid">
                {loading ? <p className="shop-status" role="status">Загрузка каталога…</p> : error ? <Empty title="Не удалось загрузить каталог" action={<button className="shop-button" onClick={reload}>Повторить</button>}>{error}</Empty> : filtered.length ? filtered.map(product => <ProductCard key={productId(product)} product={product} add={add}/>) : products.length ? <Empty title="Ничего не найдено" action={<button className="shop-button secondary" onClick={() => {setSearch(''); setBrand(''); setSort('default');}}>Сбросить фильтры</button>}>Попробуйте изменить поисковый запрос.</Empty> : <Empty title="Каталог пока пуст" action={<a className="shop-button" href={user ? '#new' : '#register'}>{user ? 'Добавить товар' : 'Зарегистрироваться'}</a>}>Добавьте первый товар через личный кабинет.</Empty>}
            </div>
        </section>
    </main>;
}
