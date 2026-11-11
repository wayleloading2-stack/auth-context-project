import { useState, type FormEvent } from 'react'
import { useAuth } from '../hooks/useAuth'

function LoginForm() {
  const [name, setName] = useState('')
  const { login } = useAuth()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (name.trim()) {
      login(name.trim())
      setName('')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Вход</h2>
      <label htmlFor="name">Имя пользователя</label>
      <input
        id="name"
        type="text"
        placeholder="Введите имя"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <button type="submit">Войти</button>
    </form>
  )
}

export default LoginForm
