import { useAuth } from '../hooks/useAuth'

function UserInfo() {
  const { user } = useAuth()

  if (!user) {
    return <p>Вы не авторизованы.</p>
  }

  return (
    <div className="user-info">
      <p><span>ID:</span> {user.id}</p>
      <p><span>Имя:</span> {user.name}</p>
    </div>
  )
}

export default UserInfo
