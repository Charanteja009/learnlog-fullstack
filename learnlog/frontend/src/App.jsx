import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/index.js'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import SubjectPage from './pages/SubjectPage.jsx'
import SubtopicPage from './pages/SubtopicPage.jsx'
import EntryDetail from './pages/EntryDetail.jsx'
import RevisionPage from './pages/RevisionPage.jsx'
import Settings from './pages/Settings.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'

function PrivateRoute({ children }) {
  const { user, token } = useAuthStore()
  if (!user || !token) return <Navigate to="/login" replace />
  return children
}

function PublicRoute({ children }) {
  const { user, token } = useAuthStore()
  if (user && token) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login"  element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="subject/:subjectId" element={<SubjectPage />} />
          <Route path="subject/:subjectId/subtopic/:subtopicId" element={<SubtopicPage />} />
          <Route path="subject/:subjectId/subtopic/:subtopicId/entry/:entryId" element={<EntryDetail />} />
          <Route path="revision" element={<RevisionPage />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
