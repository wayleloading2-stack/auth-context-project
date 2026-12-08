import { useEffect, useState } from 'react';
import { api, cartItems, money, ownsProduct, productId, productPath, sizeLabel } from './api.js';
import { Back, Empty, Field, FormError, Icon, Picture } from './components.jsx';

export function useProduct(id) {
    const [state, setState] = useState({ loading: true, product: null, error: '' });
    useEffect(() => {
        const controller = new AbortController();
        setState({ loading: true, product: null, error: '' });
        api(productPath(id), { signal: controller.signal }).then(product => {
            if (!controller.signal.aborted) setState({ loading: false, product, error: '' });
        }).catch(error => {
            if (!controller.signal.aborted) setState({ loading: false, product: null, error: error.message });
        });
        return () => controller.abort();
    }, [id]);
    return state;
}

export function Detail({ id, user, add }) {
    const { loading, product, error } = useProduct(id);
    if (loading) return <p className="shop-status">Загрузка товара…</p>;
    if (error || !product) return <><Back/><Empty title="Товар недоступен">{error || 'Товар не найден'}</Empty></>;
    return <><Back/><section className="shop-detail"><div className="shop-picture"><Picture value={product.image} alt={product.title}/></div><div className="shop-detail-copy"><p className="shop-eyebrow">{product.brand}</p><h1>{product.title}</h1><div className="shop-price">{money(product.price)}</div><p className="shop-stock">Диагональ {sizeLabel(product.size)}</p><div className="shop-actions"><button className="shop-button" onClick={() => add(productId(product))}><Icon name="bag"/>В корзину</button>{ownsProduct(user,product) && <a className="shop-button secondary" href={'#edit/' + encodeURIComponent(id)}>Редактировать</a>}</div><h2>О модели</h2><p className="shop-intro">{product.description}</p><h2>Характеристики</h2><dl className="shop-specs"><div><dt>Бренд</dt><dd>{product.brand}</dd></div><div><dt>Модель</dt><dd>{product.title}</dd></div><div><dt>Диагональ экрана</dt><dd>{sizeLabel(product.size)}</dd></div></dl></div></section></>;
}

export function Cart({ cart, products, change, loading, error, reload }) {
    const items = cartItems(cart, products);
    if (loading) return <p className="shop-status">Загрузка корзины…</p>;
    if (error) return <><Back/><h1>Корзина</h1><Empty title="Не удалось получить товары" action={<button className="shop-button" onClick={reload}>Повторить</button>}>{error}</Empty></>;
    const total = items.reduce((sum, item) => sum + item.quantity * Number(item.product.price), 0);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    return <><Back/><h1>Корзина</h1>{!items.length ? <Empty title="Корзина пуста" action={<a className="shop-button" href="#catalog">Перейти в каталог</a>}>Выберите понравившийся смартфон.</Empty> : <div className="shop-cart-layout"><div>{items.map(({ product, quantity, id }) => <article key={id} className="shop-cart-item"><a className="shop-thumb" href={'#product/' + encodeURIComponent(id)}><Picture value={product.image} alt={product.title}/></a><div className="shop-cart-title"><small>{product.brand}</small><h2><a href={'#product/' + encodeURIComponent(id)}>{product.title}</a></h2><small>{sizeLabel(product.size)}</small></div><div className="shop-step"><button aria-label="Уменьшить количество" onClick={() => change(id, quantity - 1)}><Icon name="minus"/></button><span>{quantity}</span><button aria-label="Увеличить количество" onClick={() => change(id, quantity + 1)}><Icon name="plus"/></button></div><strong>{money(product.price * quantity)}</strong><button className="shop-icon-button" aria-label={'Удалить ' + product.title} onClick={() => change(id, 0)}><Icon name="trash"/></button></article>)}</div><aside className="shop-summary"><h2>Итого</h2><p>Товаров: {count}</p><div className="shop-price">{money(total)}</div><p>Корзина сохраняется в браузере. Оформление заказа и оплата не предусмотрены исходным API.</p><a className="shop-button secondary" href="#catalog">Продолжить покупки</a></aside></div>}</>;
}

export function AuthForm({ mode, onAuth }) {
    const register = mode === 'register';
    const [error,setError] = useState('');
    const [busy,setBusy] = useState(false);
    async function submit(event) {
        event.preventDefault();
        setError(''); setBusy(true);
        const form = new FormData(event.currentTarget);
        if (register && !form.get('avatar')?.size) form.delete('avatar');
        try {
            const body = register ? form : { email: form.get('email'), password: form.get('password') };
            const result = await api('/auth/' + mode, { method: 'POST', body });
            onAuth(result);
            window.location.hash = 'account';
        } catch (error) { setError(error.message); }
        finally { setBusy(false); }
    }
    return <><Back/><section className="shop-auth"><p className="shop-eyebrow">Личный кабинет</p><h1>{register ? 'Регистрация' : 'Вход'}</h1><form onSubmit={submit}>{register && <Field label="Имя"><input name="name" autoComplete="name" required maxLength={100}/></Field>}<Field label="Email"><input name="email" type="email" autoComplete="email" required/></Field><Field label="Пароль"><input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 6 : undefined} required/></Field>{register && <Field label="Аватар (необязательно)"><input name="avatar" type="file" accept="image/jpeg,image/png,image/webp,image/gif"/></Field>}<FormError error={error}/><button type="submit" className="shop-button" disabled={busy}>{busy ? 'Подождите…' : register ? 'Создать аккаунт' : 'Войти'}</button></form><a className="shop-text-link" href={register ? '#login' : '#register'}>{register ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}</a></section></>;
}

export function Account({ user, token, updateUser, logout, sessionLoading, sessionError }) {
    if (sessionLoading) return <p className="shop-status">Загрузка профиля…</p>;
    if (!user) return <><Back/><section className="shop-auth"><h1>Личный кабинет</h1><FormError error={sessionError}/><p className="shop-notice">Войдите, чтобы добавлять товары и редактировать профиль.</p><div className="shop-actions"><a className="shop-button" href="#login">Войти</a><a className="shop-button secondary" href="#register">Регистрация</a></div></section></>;
    return <><Back/><div className="shop-title-row"><h1>Личный кабинет</h1><button className="shop-button secondary" onClick={logout}>Выйти</button></div><ProfileForm key={user.id || user._id} user={user} token={token} updateUser={updateUser}/></>;
}

function ProfileForm({ user, token, updateUser }) {
    const [error,setError] = useState('');
    const [success,setSuccess] = useState('');
    const [busy,setBusy] = useState(false);
    async function submit(event) {
        event.preventDefault();
        const target = event.currentTarget;
        const form = new FormData(target);
        if (!form.get('password')) form.delete('password');
        if (!form.get('avatar')?.size) form.delete('avatar');
        setBusy(true);setError('');setSuccess('');
        try {
            const updated = await api('/profile', { method:'PATCH', body:form, token });
            updateUser(updated);
            target.elements.password.value = '';
            target.elements.avatar.value = '';
            setSuccess('Профиль сохранён');
        } catch (error) { setError(error.message); }
        finally { setBusy(false); }
    }
    return <section className="shop-account">{user.avatar && <Picture className="shop-avatar" value={user.avatar} alt="Аватар"/>}<form onSubmit={submit}><div className="shop-fields"><Field label="Имя"><input name="name" defaultValue={user.name} required maxLength={100}/></Field><Field label="Email"><input name="email" type="email" defaultValue={user.email} required/></Field></div><Field label="Новый пароль"><input name="password" type="password" autoComplete="new-password" minLength={6} placeholder="Оставьте пустым, если не меняете"/></Field><Field label="Новый аватар"><input name="avatar" type="file" accept="image/jpeg,image/png,image/webp,image/gif"/><small>Не более 5 МБ</small></Field><FormError error={error}/>{success && <p role="status">{success}</p>}<div className="shop-actions"><button className="shop-button" disabled={busy}>{busy ? 'Сохранение…' : 'Сохранить профиль'}</button><a className="shop-button secondary" href="#manage">Мои товары</a></div></form></section>;
}

export function Manage({ user, token, products, loading, error, reload, onChange, notify }) {
    const [busy,setBusy] = useState('');
    const [deleteError,setDeleteError] = useState('');
    const items = products.filter(product => ownsProduct(user,product));
    async function remove(product) {
        if (!window.confirm(`Удалить «${product.title}»?`)) return;
        const id = productId(product);
        setBusy(id);setDeleteError('');
        try { await api(productPath(id), {method:'DELETE',token}); onChange(null,id); notify('Товар удалён'); }
        catch (error) { setDeleteError(error.message); }
        finally { setBusy(''); }
    }
    return <><Back href="#account">В профиль</Back><div className="shop-title-row"><h1>Мои товары</h1><a className="shop-button" href="#new"><Icon name="plus"/>Добавить товар</a></div><FormError error={deleteError}/>{loading ? <p>Загрузка…</p> : error ? <Empty title="Не удалось загрузить товары" action={<button className="shop-button" onClick={reload}>Повторить</button>}>{error}</Empty> : !items.length ? <Empty title="У вас пока нет товаров" action={<a className="shop-button" href="#new">Добавить товар</a>}>Создайте первый товар, чтобы он появился в каталоге.</Empty> : <div>{items.map(product => <article className="shop-admin-row" key={productId(product)}><Picture value={product.image} alt={product.title}/><div><a href={'#product/' + encodeURIComponent(productId(product))}><strong>{product.title}</strong></a><small>{product.brand} · {money(product.price)}</small></div><a className="shop-button secondary" href={'#edit/' + encodeURIComponent(productId(product))}>Изменить</a><button type="button" className="shop-icon-button" disabled={Boolean(busy)} onClick={() => remove(product)} aria-label={'Удалить ' + product.title}><Icon name="trash"/></button></article>)}</div>}</>;
}

export function EditProduct({ id, user, token, onChange, notify }) {
    const { loading, product, error } = useProduct(id);
    if (loading) return <p className="shop-status">Загрузка товара…</p>;
    if (error || !product || !ownsProduct(user,product)) return <><Back href="#manage">Мои товары</Back><Empty title="Редактирование недоступно">{error || 'Вы можете изменять только свои товары.'}</Empty></>;
    return <ProductForm product={product} token={token} onChange={onChange} notify={notify}/>;
}

export function ProductForm({ product, token, onChange, notify }) {
    const [busy,setBusy] = useState(false);
    const [error,setError] = useState('');
    async function submit(event) {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const file = values.get('upload');
        const image = String(values.get('image')).trim();
        values.delete('upload');
        if (file?.size) values.set('image',file);
        else if (product || image) values.set('image', image);
        else values.delete('image');
        const path = product ? productPath(productId(product)) : '/products';
        setBusy(true);setError('');
        try {
            const saved = await api(path,{method:product?'PATCH':'POST',body:values,token});
            onChange(saved);
            notify(product ? 'Товар обновлён' : 'Товар добавлен');
            window.location.hash = 'manage';
        } catch (error) { setError(error.message); }
        finally { setBusy(false); }
    }
    return <><Back href="#manage">Мои товары</Back><h1>{product ? 'Редактировать товар' : 'Новый товар'}</h1><form id="product-form" onSubmit={submit}><fieldset><legend>Основные данные</legend><div className="shop-fields"><Field label="Название"><input name="title" defaultValue={product?.title || ''} required/></Field><Field label="Бренд"><input name="brand" defaultValue={product?.brand || ''} required/></Field><Field label="Диагональ экрана (дюймы)"><input name="size" type="number" min="1" step="0.01" defaultValue={product?.size ?? ''} required/></Field><Field label="Цена (₽)"><input name="price" type="number" min="0" step="0.01" defaultValue={product?.price ?? ''} required/></Field></div><Field label="Описание"><textarea name="description" defaultValue={product?.description || ''} required/></Field></fieldset><fieldset><legend>Изображение</legend>{product?.image && <Picture className="shop-avatar" value={product.image} alt={product.title}/>}<Field label="Ссылка на изображение"><input name="image" placeholder="https://…" defaultValue={product?.image || ''}/></Field><Field label="Или загрузите файл"><input type="file" name="upload" accept="image/jpeg,image/png,image/gif,image/webp"/><small>Файл имеет приоритет над ссылкой. До 5 МБ.</small></Field></fieldset><FormError error={error}/><div className="shop-actions"><button type="submit" className="shop-button" disabled={busy}>{busy ? 'Сохранение…' : 'Сохранить товар'}</button><a className="shop-button secondary" href="#manage">Отмена</a></div></form></>;
}

export function About() {
    return <><Back/><section className="shop-about"><p className="shop-eyebrow">Forma</p><h1>Технологии в деталях.</h1><p className="shop-intro">Forma — магазин смартфонов. Сравнивайте модели, изучайте их характеристики и добавляйте понравившиеся товары в корзину.</p><dl className="shop-specs"><div><dt>Каталог</dt><dd>Смартфоны разных брендов</dd></div><div><dt>Личный кабинет</dt><dd>Управление профилем и своими товарами</dd></div><div><dt>Технологии</dt><dd>React, Node.js, Express и MongoDB</dd></div></dl><a className="shop-button" href="#catalog">Перейти в каталог</a></section></>;
}
