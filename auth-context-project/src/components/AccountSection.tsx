import { useAuth } from '../hooks/useAuth'
import UserInfo from './UserInfo'

function AccountSection() {
  const { logout } = useAuth()

  return (
    <section>
      <h2>Ваш профиль</h2>
      <UserInfo />
      <button onClick={logout}>Выйти</button>
    </section>
  )
}

export default AccountSection
