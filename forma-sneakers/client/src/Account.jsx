import React from 'react';
import { api, fileUrl } from './api';
import { Back, Field, FormError, ImageField, useFormAction } from './ui';

export function SignIn({ register, signedIn }) {
  const { busy, error, submit } = useFormAction();
  const action = submit(async data => {
    const result = await api('/auth/' + (register ? 'register' : 'login'), { method: 'POST', data: Object.fromEntries(data) });
    signedIn(result);
    location.hash = 'account';
  });
  return <><Back/><section className="shop-auth"><p className="shop-eyebrow">Личный кабинет</p><h1>{register ? 'Регистрация' : 'Вход'}</h1>
    <form onSubmit={action}>
      {register && <Field label="Имя" name="name" autoComplete="name" maxLength="120" required/>}
      <Field label="Электронная почта" name="email" type="email" autoComplete="email" required/>
      <Field label="Пароль" name="password" type="password" minLength={register ? 6 : 1} autoComplete={register ? 'new-password' : 'current-password'} required/>
      <FormError message={error}/><button className="shop-button" disabled={busy}>{register ? 'Создать аккаунт' : 'Войти'}</button>
    </form><a className="shop-text-link" href={register ? '#account' : '#register'}>{register ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт'}</a>
  </section></>;
}

export function Profile({ user, request, updateUser, logout, notify }) {
  const { busy, error, submit } = useFormAction();
  const action = submit(async (data, form) => {
    for (const key of ['name','email']) if (data.get(key) === user[key]) data.delete(key);
    for (const key of ['password','oldPassword']) if (!data.get(key)) data.delete(key);
    if (!Array.from(data.keys()).length) throw new Error('Внесите изменение перед сохранением.');
    const result = await request('/profile',{ method: 'PATCH', data });
    updateUser(result);
    form.elements.password.value = ''; form.elements.oldPassword.value = ''; form.elements.image.value = '';
    notify('Профиль сохранён');
  });
  return <><Back/><section className="shop-account">
    <div className="profile-id">{user.avatar && <img className="avatar" alt="Ваш аватар" src={fileUrl(user.avatar)}/>}<div><p className="shop-eyebrow">Личный кабинет</p><h1>{user.name}</h1></div></div>
    <div className="shop-actions"><a className="shop-button" href="#manage">{user.role === 'ADMIN' ? 'Управление товарами' : 'Мои товары'}</a><a href="#cart" className="shop-button secondary">Моя корзина</a><button type="button" className="shop-button secondary" onClick={logout}>Выйти</button></div>
    <form className="profile-form" onSubmit={action}><h2>Данные профиля</h2><div className="shop-fields">
      <Field label="Имя" name="name" defaultValue={user.name} autoComplete="name" required maxLength="120"/>
      <Field label="Электронная почта" type="email" name="email" defaultValue={user.email} autoComplete="email" required/>
    </div><ImageField label="Аватар"/><fieldset><legend>Смена пароля</legend><div className="shop-fields">
      <Field label="Старый пароль" name="oldPassword" type="password" autoComplete="current-password"/>
      <Field label="Новый пароль" name="password" type="password" minLength="6" autoComplete="new-password"/>
    </div></fieldset><FormError message={error}/><button className="shop-button" disabled={busy}>Сохранить профиль</button></form>
  </section></>;
}
