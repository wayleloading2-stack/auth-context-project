import React from 'react';
import { money } from './api';
import { Back, Empty, Icon, ProductImage } from './ui';

export default function Cart({ products, cart, change }) {
  const lines = products.filter(p => cart[p.id] > 0);
  const total = lines.reduce((sum,p) => sum + p.price * cart[p.id],0);
  return <><Back/><h1>Корзина</h1>{!lines.length ? <Empty title="Корзина пуста"><a className="shop-button" href="#catalog">Выбрать кроссовки</a></Empty> :
    <div className="shop-cart-layout"><div>{lines.map(p => <article className="shop-cart-item" key={p.id}>
      <a className="shop-thumb" href={'#product/' + p.id}><ProductImage product={p}/></a>
      <div className="shop-cart-title"><span className="shop-eyebrow">{p.brand}</span><h2><a href={'#product/' + p.id}>{p.title}</a></h2><small>Размер {p.size} EU</small></div>
      <div className="shop-step"><button disabled={cart[p.id] <= 1} aria-label="Уменьшить количество" onClick={() => change(p,-1)}><Icon name="minus"/></button>
        <span>{cart[p.id]}</span><button disabled={cart[p.id] >= p.quantity} aria-label="Увеличить количество" onClick={() => change(p,1)}><Icon name="plus"/></button></div>
      <strong>{money(cart[p.id] * p.price)}</strong><button className="shop-icon-button" aria-label={'Убрать ' + p.title} onClick={() => change(p,-cart[p.id])}><Icon name="trash"/></button>
    </article>)}</div><aside className="shop-summary"><h2>Итого</h2><div className="shop-price">{money(total)}</div><a className="shop-button secondary" href="#catalog">Продолжить выбор</a></aside></div>}</>;
}
