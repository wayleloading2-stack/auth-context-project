import test from 'node:test';
import assert from 'node:assert/strict';
import { api, cartItems, imageUrl, ownsProduct, productId, selectProducts, productPath } from '../frontend/src/api.js';

const products = [
    { _id: 'a', title: 'iPhone', brand: 'Apple', description: '256 ГБ', price: 99900, userId: 'owner' },
    { id: 'b', title: 'Galaxy', brand: 'Samsung', description: '128 ГБ', price: 74900, userId: 'other' }
];

test('Идентификаторы и права владельца', () => {
    assert.equal(productId(products[0]), 'a');
    assert.equal(productId(products[1]), 'b');
    assert.equal(ownsProduct({ id: 'owner' }, products[0]), true);
    assert.equal(ownsProduct({ id: 'owner' }, products[1]), false);
    assert.equal(ownsProduct(null, products[0]), false);
    assert.equal(productPath('id/1'), '/products/id%2F1');
});

test('Поиск, фильтрация и сортировка', () => {
    assert.deepEqual(selectProducts(products,'IPHONE','','default').map(productId), ['a']);
    assert.deepEqual(selectProducts(products,'','Samsung','default').map(productId), ['b']);
    assert.deepEqual(selectProducts(products,'','','price-asc').map(productId), ['b','a']);
    assert.deepEqual(products.map(productId), ['a','b']);
});

test('Корзина не показывает отсутствующие товары', () => {
    assert.deepEqual(cartItems({ a:2,b:0,c:1 },products).map(({id,quantity}) => ({id,quantity})),[{ id:'a',quantity:2 }]);
});

test('Пути к изображениям', () => {
    assert.equal(imageUrl('file.webp'),'/files/file.webp');
    assert.equal(imageUrl('/shared/images/xiaomi14.webp'),'/shared/images/xiaomi14.webp');
    assert.equal(imageUrl('https://example.com/image.jpg'),'https://example.com/image.jpg');
    assert.equal(imageUrl('javascript:alert(1)'),'/shared/images/phone.webp');
    assert.equal(imageUrl('/files/../secret'),'/shared/images/phone.webp');
});

test('Запросы к исходным API и обработка ошибок', async () => {
    const oldFetch = globalThis.fetch;
    const calls = [];
    try {
        globalThis.fetch = async (url,options) => { calls.push({url,options}); return new Response(JSON.stringify({id:'a'}),{status:200}); };
        await api('/auth/login',{method:'POST',body:{email:'a@example.com',password:'123456'}});
        assert.equal(calls[0].url,'/api/auth/login');
        assert.equal(calls[0].options.headers['Content-Type'],'application/json');
        const form = new FormData();
        form.set('title','Phone');
        form.set('image',new Blob(['data'],{type:'image/png'}),'phone.png');
        await api('/products',{method:'POST',body:form,token:'token'});
        assert.equal(calls[1].options.headers.Authorization,'Bearer token');
        assert.equal(calls[1].options.headers['Content-Type'],undefined);
        assert.equal(calls[1].options.body,form);
        globalThis.fetch = async () => new Response(JSON.stringify({message:'Нет токена'}),{status:401});
        await assert.rejects(api('/profile'),error => error.status === 401 && error.message === 'Нет токена');
        globalThis.fetch = async () => new Response('Too large',{status:413});
        await assert.rejects(api('/products'),error => error.status === 413);
    } finally { globalThis.fetch = oldFetch; }
});
