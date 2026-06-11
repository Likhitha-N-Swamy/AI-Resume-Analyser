import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedLayout } from './components/ProtectedLayout'
import { AnalysisResultPage } from './pages/AnalysisResultPage'
import { HomePage } from './pages/HomePage'
import { JobDescriptionPage } from './pages/JobDescriptionPage'
import { LoginPage } from './pages/LoginPage'
import { ResumeUploadPage } from './pages/ResumeUploadPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedLayout />}>
        <Route path="/upload" element={<ResumeUploadPage />} />
        <Route path="/job" element={<JobDescriptionPage />} />
        <Route path="/results" element={<AnalysisResultPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
