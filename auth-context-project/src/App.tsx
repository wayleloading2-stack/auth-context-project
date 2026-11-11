import { AuthProvider } from './context/AuthContext'
import Header from './components/Header'
import MainContent from './components/MainContent'

function App() {
  return (
    <AuthProvider>
      <div className="container">
        <Header />
        <MainContent />
      </div>
    </AuthProvider>
  )
}

export default App
