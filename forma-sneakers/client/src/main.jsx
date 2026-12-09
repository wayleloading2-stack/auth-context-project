import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, canEdit, readSaved, save } from './api';
import { Back, Empty, Icon, Logo } from './ui';
import Catalog from './Catalog';
import Cart from './Cart';
import { Profile, SignIn } from './Account';
import { Detail, Manage, ProductForm } from './Products';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/roboto-condensed/wght.css';
import '@fontsource-variable/roboto-condensed/wght-italic.css';
import './pages.css';
import './style.css';

const loading = 'Загружаем каталог…';
const route = () => location.hash.slice(1) || 'catalog';

function App() {
  const [page, setPage] = useState(route);
  const [name, id] = page.split('/');
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState(loading);
  const [attempt, setAttempt] = useState(0);
  const [cart, setCart] = useState(() => {
    const value = readSaved('cart',{});
    return value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(
      Object.entries(value).filter(([id,n]) => /^\d+$/.test(id) && Number.isSafeInteger(n) && n > 0)
    ) : {};
  });
  const [token, setToken] = useState(() => readSaved('token',''));
  const [user, setUser] = useState(null);
  const [authStatus, setAuthStatus] = useState('');
  const [profileAttempt, setProfileAttempt] = useState(0);
  const [notice, setNotice] = useState('');
  const timer = useRef(null);
  const content = useRef(null);
  const sessionToken = useRef(token);

  function notify(message) {
    clearTimeout(timer.current); setNotice(message);
    timer.current = setTimeout(() => setNotice(''),2300);
  }
  function changeSession(value, account) {
    sessionToken.current = value; save('token',value); setToken(value); setUser(account); setAuthStatus('');
  }
  async function request(endpoint, options) {
    try { return await api(endpoint,{ ...options, token }); }
    catch (e) {
      if (e.status === 401 && sessionToken.current === token) {
        changeSession('',null); location.hash = 'account'; notify('Войдите в аккаунт повторно.');
      }
      throw e;
    }
  }

  useEffect(() => {
    const onHash = () => { setPage(route()); window.scrollTo(0,0); content.current?.focus({ preventScroll: true }); };
    window.addEventListener('hashchange',onHash);
    return () => { window.removeEventListener('hashchange',onHash); clearTimeout(timer.current); };
  },[]);
  useEffect(() => {
    const controller = new AbortController();
    setStatus(loading);
    api('/products',{ signal: controller.signal }).then(rows => {
      if (!Array.isArray(rows)) throw new Error('Сервер вернул неизвестный формат каталога.');
      setProducts(rows); setStatus('');
    }).catch(e => { if (!controller.signal.aborted) setStatus(e.message); });
    return () => controller.abort();
  },[attempt]);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    api('/profile',{ token, signal: controller.signal }).then(account => {
      if (sessionToken.current === token) { setUser(account); setAuthStatus(''); }
    }).catch(e => {
      if (controller.signal.aborted || sessionToken.current !== token) return;
      if (e.status === 401) changeSession('',null); else setAuthStatus(e.message);
    });
    return () => controller.abort();
  },[token,profileAttempt]);
  useEffect(() => {
    if (status) return;
    setCart(current => {
      const next = {};
      for (const p of products) {
        const n = Math.min(current[p.id] || 0,p.quantity);
        if (n > 0) next[p.id] = n;
      }
      return next;
    });
  },[products,status]);
  useEffect(() => { save('cart',cart); },[cart]);

  function change(product, step) {
    setCart(current => {
      const next = { ...current };
      const n = Math.min(product.quantity,(current[product.id] || 0) + step);
      if (n > 0) next[product.id] = n; else delete next[product.id];
      return next;
    });
  }
  function add(p) { change(p,1); notify('Добавлено в корзину'); }
  function saved(p) {
    setProducts(list => list.some(item => item.id === p.id) ? list.map(item => item.id === p.id ? p : item) : [...list,p]);
    notify('Товар сохранён');
  }
  async function remove(p) {
    await request('/products/' + p.id,{ method: 'DELETE' });
    setProducts(list => list.filter(item => item.id !== p.id)); notify('Товар удалён');
  }

  const reload = () => setAttempt(n => n + 1);
  const count = Object.values(cart).reduce((sum,n) => sum + n,0);
  const isAccount = ['account','register','manage','edit','new'].includes(name);
  const catalogIssue = <Empty title={status}>{status !== loading && <button className="shop-button" onClick={reload}>Повторить</button>}</Empty>;
  let screen;
  if (name === 'catalog') screen = <Catalog {...{products,status,reload,cart,add}}/>;
  else if (name === 'product') screen = <Detail key={id} {...{id,user,cart,add}}/>;
  else if (name === 'cart') screen = status ? catalogIssue : <Cart {...{products,cart,change}}/>;
  else if (name === 'about') screen = <><Back/><article className="shop-about"><p className="shop-eyebrow">Forma Sneaker Store</p><h1>О магазине</h1><p className="shop-intro">В Forma собраны городские кроссовки, кожаные кеды и модели для троп. В карточке каждой пары указаны размер EU, цена и доступный остаток.</p><a className="shop-button" href="#catalog">Перейти в каталог <Icon name="arrow"/></a></article></>;
  else if (isAccount) {
    if (!user && token) screen = <Empty title={authStatus || 'Загружаем профиль…'}>{authStatus && <button className="shop-button" onClick={() => setProfileAttempt(n => n+1)}>Повторить</button>}</Empty>;
    else if (!user) screen = <SignIn key={name} register={name === 'register'} signedIn={r => changeSession(r.token,r.user)}/>;
    else if (name === 'account' || name === 'register') screen = <Profile user={user} request={request} updateUser={setUser} notify={notify} logout={() => {changeSession('',null); location.hash = 'account';}}/>;
    else if (name === 'new') screen = <ProductForm request={request} saved={saved}/>;
    else if (status) screen = catalogIssue;
    else if (name === 'manage') screen = <Manage {...{user,products,remove}}/>;
    else {
      const p = products.find(item => String(item.id) === id);
      screen = canEdit(user,p) ? <ProductForm key={id} product={p} {...{request,saved}}/> : <><Back/><Empty title={p ? 'Нет прав на этот товар' : 'Товар не найден'}/></>;
    }
  } else screen = <><Back/><Empty title="Страница не найдена"/></>;

  return <><a className="skip" href="#content" onClick={e => {e.preventDefault(); content.current?.focus();}}>К содержимому</a>
    <header className="site-header"><div className="shell masthead"><Logo/><nav className="primary-nav" aria-label="Магазин">
      <a href="#catalog" aria-current={['catalog','product'].includes(name) ? 'page' : undefined}>Каталог</a><a href="#about" aria-current={name === 'about' ? 'page' : undefined}>О магазине</a>
    </nav><nav className="account-nav" aria-label="Покупателю"><a href="#account" className="account-link" aria-label="Профиль"><Icon name="user"/><span>{user?.name || 'Профиль'}</span></a>
      <a href="#cart" className="basket" aria-label={'Корзина, товаров: ' + count}><Icon name="bag"/><span>Корзина</span><strong>{count}</strong></a></nav></div></header>
    <div id="content" className="content" ref={content} tabIndex="-1">{name === 'catalog' ? screen : <main id="page-view" key={page}>{screen}</main>}</div>
    <footer><div className="shell footer-inner"><Logo/><nav aria-label="Дополнительно"><a href="#about">О магазине</a>{user && <a href="#manage">Управление товарами</a>}</nav></div></footer>
    <div className={'shop-toast' + (notice ? ' is-visible' : '')} role="status">{notice}</div></>;
}

createRoot(document.getElementById('root')).render(<App/>);
