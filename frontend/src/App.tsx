import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import ProtectedRoute from './components/ProtectedRoute'
import TodosPage from './pages/TodosPage'

function App() {

  return (
    <>

    {/* BrowserRouter- enables routing in the app */}
    <BrowserRouter>

    {/* {AuthProvider wraps everything so all pages can access auth state} */}
    <AuthProvider>

      <Routes>

        {/* {Public Routes- no login needed} */}
        <Route path="/signup" element={<SignupPage />} />
        <Route path='/login' element={<LoginPage />} />

        {/* {Protected Route- login required} */}
        <Route path="/todos" element={
          <ProtectedRoute>
            <TodosPage/>
          </ProtectedRoute>} 
          />

          {/* {Default Route- redirect to login} */}
          <Route path='*' element={<Navigate to="/login" replace />} />

      </Routes>

    </AuthProvider>
    </BrowserRouter>
      
    </>
  )
}

export default App
