import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar          from './components/Navbar'
import AdminLayout     from './components/AdminLayout'
import Landing         from './pages/Landing'
import Register        from './pages/Register'
import Login           from './pages/Login'
import Home            from './pages/Home'
import Interview       from './pages/Interview'
import Result          from './pages/Result'
import Feedback        from './pages/Feedback'
import History         from './pages/History'
import Profile         from './pages/Profile'
import Plans           from './pages/Plans'
import StudyGuide      from './pages/StudyGuide'
import Resume          from './pages/Resume'
import AdminDashboard  from './pages/admin/AdminDashboard'
import AdminUsers      from './pages/admin/AdminUsers'
import AdminPlans      from './pages/admin/AdminPlans'
import AdminFeedback   from './pages/admin/AdminFeedback'

function Protected({ children }) {
  const { isLoggedIn } = useAuth()
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function AdminProtected({ children }) {
  const { isLoggedIn, isAdmin } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (!isAdmin)    return <Navigate to="/home"  replace />
  return children
}

function AppRoutes() {
  const { isLoggedIn } = useAuth()
  return (
    <Routes>
      {/* Admin routes – own layout, no outer container */}
      <Route path="/admin" element={<AdminProtected><AdminLayout /></AdminProtected>}>
        <Route index          element={<AdminDashboard />} />
        <Route path="users"   element={<AdminUsers />} />
        <Route path="plans"   element={<AdminPlans />} />
        <Route path="feedback" element={<AdminFeedback />} />
      </Route>

      {/* Regular app routes */}
      <Route path="*" element={
        <>
          <Navbar />
          <div className="container mt-4">
            <Routes>
              <Route path="/"           element={isLoggedIn ? <Navigate to="/home" replace /> : <Landing />} />
              <Route path="/register"   element={<Register />} />
              <Route path="/login"      element={<Login />} />
              <Route path="/home"       element={<Protected><Home /></Protected>} />
              <Route path="/plans"       element={<Protected><Plans /></Protected>} />
              <Route path="/study-guide" element={<Protected><StudyGuide /></Protected>} />
              <Route path="/resume"      element={<Protected><Resume /></Protected>} />
              <Route path="/interview"  element={<Protected><Interview /></Protected>} />
              <Route path="/result/:id" element={<Protected><Result /></Protected>} />
              <Route path="/feedback"   element={<Protected><Feedback /></Protected>} />
              <Route path="/history"    element={<Protected><History /></Protected>} />
              <Route path="/profile"    element={<Protected><Profile /></Protected>} />
              <Route path="*"           element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </>
      } />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
