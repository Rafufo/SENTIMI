import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/sessionStore'
import api from '@/api/client'
import type { UserRole } from '@/types'

// GDPR
import CookieBanner         from '@/components/CookieBanner'
import PrivacyPolicyPage    from '@/pages/PrivacyPolicyPage'

// Visitor
import LandingPage          from '@/pages/visitor/LandingPage'
import OnboardingPage       from '@/pages/visitor/OnboardingPage'
import QuestionnairePage    from '@/pages/visitor/QuestionnairePage'
import PathProposalPage     from '@/pages/visitor/PathProposalPage'
import WorkPage             from '@/pages/visitor/WorkPage'
import FinalPage            from '@/pages/visitor/FinalPage'
import FeedbackPage         from '@/pages/visitor/FeedbackPage'
import QrScannerPage       from '@/pages/visitor/QrScannerPage'
import SensoryChoicePage   from '@/pages/visitor/SensoryChoicePage'

// Live
import JoinSessionPage      from '@/pages/live/JoinSessionPage'
import LeaderDashboardPage  from '@/pages/live/LeaderDashboardPage'
import GuideDashboardPage   from '@/pages/live/GuideDashboardPage'

// Auth
import LoginPage            from '@/pages/auth/LoginPage'
import SsoConsumePage       from '@/pages/auth/SsoConsumePage'

// Admin
import AdminLayout          from '@/components/admin/AdminLayout'
import AdminDashboardPage   from '@/pages/admin/AdminDashboardPage'
import PlacesPage           from '@/pages/admin/PlacesPage'
import RoomsPage            from '@/pages/admin/RoomsPage'
import WorksPage            from '@/pages/admin/WorksPage'
import WorkDetailsPage      from '@/pages/admin/WorkDetailsPage'
import EmotionsPage         from '@/pages/admin/EmotionsPage'
import PathsPage            from '@/pages/admin/PathsPage'
import SensoryItemsPage     from '@/pages/admin/SensoryItemsPage'
import UsersPage            from '@/pages/admin/UsersPage'
import AiSourcesPage        from '@/pages/admin/AiSourcesPage'
import AiLogsPage                from '@/pages/admin/AiLogsPage'
import PromptTestingPage         from '@/pages/admin/PromptTestingPage'
import CuratorialValidationPage  from '@/pages/admin/CuratorialValidationPage'
import AnalyticsPage             from '@/pages/admin/AnalyticsPage'

// -----------------------------------------------------------------------

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: UserRole[] }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && !roles.some((r) => user?.roles.includes(r))) return <Navigate to="/" replace />
  return <>{children}</>
}

// Redirect intelligente dopo il login in base al ruolo
export function RoleRedirect() {
  const { user, isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  const role = user?.roles[0]
  if (role === 'admin')   return <Navigate to="/admin/dashboard" replace />
  if (role === 'curator') return <Navigate to="/admin/validation" replace />
  if (role === 'internal_guide') return <Navigate to="/guide" replace />
  if (role === 'group_leader') return <Navigate to="/leader" replace />
  return <Navigate to="/" replace />
}

// -----------------------------------------------------------------------

function AuthGuard() {
  const { isAuthenticated, logout } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) return
    api.get('/auth/me').catch(() => {
      logout()
      navigate('/login', { replace: true })
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

export default function App() {
  return (
    <>
    <AuthGuard />
    <CookieBanner />
    <Routes>
      {/* Public landing */}
      <Route path="/" element={<LandingPage />} />

      {/* Auth */}
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/sso/consume" element={<SsoConsumePage />} />
      <Route path="/dashboard" element={<RoleRedirect />} />

      {/* Legal */}
      <Route path="/privacy"  element={<PrivacyPolicyPage />} />

      {/* QR scanner */}
      <Route path="/scan" element={<QrScannerPage />} />

      {/* Solo visitor flow */}
      <Route path="/solo/start"           element={<OnboardingPage />} />
      <Route path="/solo/sensory"         element={<SensoryChoicePage />} />
      <Route path="/solo/questionnaire"   element={<QuestionnairePage />} />
      <Route path="/solo/path"            element={<PathProposalPage />} />
      <Route path="/solo/work/:stepIndex" element={<WorkPage />} />
      <Route path="/solo/feedback"        element={<FeedbackPage />} />
      <Route path="/solo/final"           element={<FinalPage />} />

      {/* Live — participant */}
      <Route path="/live/join/:code" element={<JoinSessionPage />} />

      {/* Live — group leader (capogruppo) */}
      <Route path="/leader" element={
        <ProtectedRoute roles={['group_leader', 'admin']}>
          <LeaderDashboardPage />
        </ProtectedRoute>
      } />

      {/* Live — internal guide (guida interna) */}
      <Route path="/guide" element={
        <ProtectedRoute roles={['internal_guide', 'admin']}>
          <GuideDashboardPage />
        </ProtectedRoute>
      } />

      {/* Admin panel */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['admin', 'curator']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard"       element={<AdminDashboardPage />} />
        <Route path="places"          element={<PlacesPage />} />
        <Route path="rooms"           element={<RoomsPage />} />
        <Route path="works"           element={<WorksPage />} />
        <Route path="work-details"    element={<WorkDetailsPage />} />
        <Route path="emotions"        element={<EmotionsPage />} />
        <Route path="paths"           element={<PathsPage />} />
        <Route path="sensory-items"   element={<SensoryItemsPage />} />
        <Route path="users"           element={<UsersPage />} />
        <Route path="ai-sources"      element={<AiSourcesPage />} />
        <Route path="ai-logs"         element={<AiLogsPage />} />
        <Route path="prompt-testing"  element={<PromptTestingPage />} />
        <Route path="validation"      element={<CuratorialValidationPage />} />
        <Route path="analytics"       element={<AnalyticsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}
