import { useAuth } from '../hooks/useAuth'
import LoginForm from './LoginForm'
import AccountSection from './AccountSection'

function MainContent() {
  const { user } = useAuth()

  return (
    <main className="card">
      {user ? <AccountSection /> : <LoginForm />}
    </main>
  )
}

export default MainContent
