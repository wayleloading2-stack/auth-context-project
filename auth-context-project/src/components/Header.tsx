import { useAuth } from '../hooks/useAuth'

function Header() {
  const { user } = useAuth()

  return (
    <header>
      <h1>Авторизация</h1>
      <p>{user ? `Вы вошли как ${user.name}` : 'Войдите, чтобы открыть профиль'}</p>
    </header>
  )
}

export default Header
