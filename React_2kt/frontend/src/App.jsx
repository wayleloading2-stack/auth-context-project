import { useEffect, useRef, useState } from 'react';
import { api, cartItems, productId, readStorage, writeStorage } from './api.js';
import { Back, Catalog, Empty, Footer, Header } from './components.jsx';
import { About, Account, AuthForm, Cart, Detail, EditProduct, Manage, ProductForm } from './pages.jsx';

function getRoute() {
    const [page, raw = ''] = (window.location.hash.slice(1) || 'catalog').split('/');
    try { return { page, id: decodeURIComponent(raw) }; }
    catch { return { page: 'unknown', id: '' }; }
}

function useRoute() {
    const [route,setRoute] = useState(getRoute);
    useEffect(() => {
        function change() { setRoute(getRoute()); window.scrollTo(0,0); }
        window.addEventListener('hashchange',change);
        return () => window.removeEventListener('hashchange',change);
    },[]);
    return route;
}

export default function App() {
    const route = useRoute();
    const [products,setProducts] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState('');
    const [version,setVersion] = useState(0);
    const [token,setToken] = useState(() => readStorage('token',null));
    const [user,setUser] = useState(null);
    const [sessionLoading,setSessionLoading] = useState(Boolean(token));
    const [sessionError,setSessionError] = useState('');
    const [cart,setCart] = useState(() => {
        const value = readStorage('cart',{});
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    });
    const [toast,setToast] = useState('');
    const timer = useRef(null);
    const reload = () => setVersion(value => value + 1);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);setError('');
        api('/products',{signal:controller.signal}).then(data => {
            if (!controller.signal.aborted) {
                if (!Array.isArray(data)) throw new Error('Некорректный ответ каталога');
                setProducts(data);setLoading(false);
            }
        }).catch(error => {
            if (!controller.signal.aborted) {setError(error.message);setLoading(false);}
        });
        return () => controller.abort();
    },[version]);

    useEffect(() => {
        if (!token) { setUser(null);setSessionLoading(false);return; }
        const controller = new AbortController();
        setSessionLoading(true);setSessionError('');
        api('/profile',{token,signal:controller.signal}).then(data => {
            if (!controller.signal.aborted) {setUser(data);setSessionLoading(false);}
        }).catch(error => {
            if (!controller.signal.aborted) {
                setUser(null);setSessionLoading(false);
                setSessionError(error.status === 401 ? 'Войдите снова.' : 'Не удалось получить профиль: ' + error.message);
                if (error.status === 401) {setToken(null);writeStorage('token',null);}
            }
        });
        return () => controller.abort();
    },[token]);

    useEffect(() => {writeStorage('cart',cart);},[cart]);
    useEffect(() => () => clearTimeout(timer.current),[]);

    function notify(message) {
        clearTimeout(timer.current);setToast(message);
        timer.current = setTimeout(() => setToast(''),2500);
    }

    function onAuth(result) {
        setToken(result.token);setUser(result.user);setSessionError('');
        writeStorage('token',result.token);
    }

    function logout() {
        setToken(null);setUser(null);setSessionError('');writeStorage('token',null);
        window.location.hash = 'login';
        notify('Вы вышли из аккаунта');
    }

    function add(id) {
        setCart(previous => ({...previous,[id]:(Number(previous[id]) || 0) + 1}));
        notify('Товар добавлен в корзину');
    }

    function changeQuantity(id,quantity) {
        setCart(previous => {
            const next = {...previous};
            if (quantity <= 0) delete next[id]; else next[id] = quantity;
            return next;
        });
    }

    function changeProduct(product,removedId) {
        setProducts(previous => {
            if (removedId) return previous.filter(item => productId(item) !== removedId);
            return previous.some(item => productId(item) === productId(product)) ? previous.map(item => productId(item) === productId(product) ? product : item) : [...previous,product];
        });
        if (removedId) changeQuantity(removedId,0);
        reload();
    }

    const count = cartItems(cart,products).reduce((sum,item) => sum + item.quantity,0);
    const protectedPage = ['manage','edit','new'].includes(route.page);
    let content;
    if (protectedPage && sessionLoading) content = <p className="shop-status">Проверка авторизации…</p>;
    else if (protectedPage && !user) content = <><Back/><Empty title="Требуется авторизация" action={<a className="shop-button" href="#login">Войти</a>}>Войдите в личный кабинет для управления товарами.</Empty></>;
    else if (route.page === 'product' && route.id) content = <Detail key={route.id} id={route.id} user={user} add={add}/>;
    else if (route.page === 'cart') content = <Cart cart={cart} products={products} change={changeQuantity} loading={loading} error={error} reload={reload}/>;
    else if (route.page === 'account' || (user && ['login','register'].includes(route.page))) content = <Account user={user} token={token} updateUser={setUser} logout={logout} sessionLoading={sessionLoading} sessionError={sessionError}/>;
    else if (route.page === 'login' || route.page === 'register') content = <AuthForm key={route.page} mode={route.page} onAuth={onAuth}/>;
    else if (route.page === 'manage') content = <Manage user={user} token={token} products={products} loading={loading} error={error} reload={reload} onChange={changeProduct} notify={notify}/>;
    else if (route.page === 'new') content = <ProductForm key="new" token={token} onChange={changeProduct} notify={notify}/>;
    else if (route.page === 'edit' && route.id) content = <EditProduct key={route.id} id={route.id} user={user} token={token} onChange={changeProduct} notify={notify}/>;
    else if (route.page === 'about') content = <About/>;
    else content = <><Back/><Empty title="Страница не найдена">Проверьте адрес или вернитесь в каталог.</Empty></>;

    return <><a className="skip-link" href="#forma-content" onClick={event => {event.preventDefault();document.getElementById('forma-content').focus();}}>К содержимому</a><Header user={user} route={route.page} count={count}/><div id="forma-content" tabIndex={-1}>{route.page === 'catalog' ? <Catalog products={products} loading={loading} error={error} reload={reload} add={add} user={user}/> : <main id="page-view">{content}</main>}</div><Footer user={user}/><div role="status" className={'shop-toast' + (toast ? ' is-visible' : '')}>{toast}</div></>;
}
