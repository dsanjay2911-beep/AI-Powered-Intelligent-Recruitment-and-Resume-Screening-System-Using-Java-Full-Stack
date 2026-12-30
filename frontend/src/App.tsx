import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './layouts/PublicLayout';
import { CandidateLayout } from './layouts/CandidateLayout';
import { RecruiterLayout } from './layouts/RecruiterLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleRoute } from './routes/RoleRoute';
import { PublicOnlyRoute } from './routes/PublicOnlyRoute';

import { HomePage } from './pages/public/HomePage';
import { JobsPage } from './pages/public/JobsPage';
import { JobDetailsPage } from './pages/public/JobDetailsPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { PrivacyPage } from './pages/public/PrivacyPage';
import { TermsPage } from './pages/public/TermsPage';
import { UnauthorizedPage } from './pages/public/UnauthorizedPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

import { CandidateDashboardPage } from './pages/candidate/CandidateDashboardPage';
import { CandidateProfilePage } from './pages/candidate/CandidateProfilePage';
import { CandidateResumesPage } from './pages/candidate/CandidateResumesPage';
import {
  CandidateRecommendedJobsPage,
  CandidateResumeAnalyzerPage,
  CandidateSkillGapPage,
} from './pages/candidate/CandidateAiPages';
import { CandidateJobsPage } from './pages/candidate/CandidateJobsPage';
import { CandidateSavedJobsPage } from './pages/candidate/CandidateSavedJobsPage';
import { CandidateApplicationsPage } from './pages/candidate/CandidateApplicationsPage';
import { CandidateInterviewsPage } from './pages/candidate/CandidateInterviewsPage';
import { CandidateSettingsPage } from './pages/candidate/CandidateSettingsPage';

import { RecruiterDashboardPage } from './pages/recruiter/RecruiterDashboardPage';
import { RecruiterJobsPage } from './pages/recruiter/RecruiterJobsPage';
import { RecruiterCandidatesPage } from './pages/recruiter/RecruiterCandidatesPage';
import { RecruiterResumesPage } from './pages/recruiter/RecruiterResumesPage';
import { RecruiterComparisonPage, RecruiterScreeningPage } from './pages/recruiter/RecruiterAiPages';
import { RecruiterShortlistPage } from './pages/recruiter/RecruiterShortlistPage';
import { RecruiterPipelinePage } from './pages/recruiter/RecruiterPipelinePage';
import { RecruiterInterviewsPage } from './pages/recruiter/RecruiterInterviewsPage';
import { RecruiterReportsPage } from './pages/recruiter/RecruiterReportsPage';
import { RecruiterProfilePage } from './pages/recruiter/RecruiterProfilePage';

import { NotificationsPage } from './pages/common/NotificationsPage';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import {
  AdminCandidatesPage,
  AdminOrganizationsPage,
  AdminRecruitersPage,
  AdminRolesPermissionsPage,
  AdminVerificationsPage,
} from './pages/admin/AdminPeoplePages';
import {
  AdminApplicationsPage,
  AdminInterviewFeedbackPage,
  AdminInterviewsPage,
  AdminJobsPage,
  AdminOffersPage,
  AdminPipelinePage,
  AdminResumesPage,
} from './pages/admin/AdminRecruitmentPages';
import { AdminAiHistoryPage, AdminAiPerformancePage, AdminResumeAnalysisPage } from './pages/admin/AdminAiPages';
import { AdminCatalogPage } from './pages/admin/AdminCatalogPage';
import { AdminAiMonitoringPage } from './pages/admin/AdminAiMonitoringPage';
import {
  AdminAnnouncementsPage,
  AdminEmploymentTypesPage,
  AdminNotificationsOverviewPage,
  AdminReportsPage,
  AdminSystemHealthPage,
} from './pages/admin/AdminOperationsPages';
import { AdminCollegeMasterPage } from './pages/admin/AdminCollegeMasterPage';
import { AdminActivityLogsPage, AdminEnquiriesPage } from './pages/admin/AdminSystemPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/jobs/:id" element={<JobDetailsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Auth */}
          <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Candidate Portal (all 10 modules) */}
          <Route
            path="/candidate"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRoles={['CANDIDATE']}>
                  <CandidateLayout />
                </RoleRoute>
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<CandidateDashboardPage />} />
            <Route path="profile" element={<CandidateProfilePage />} />
            <Route path="profile/edit" element={<CandidateProfilePage />} />
            <Route path="resumes" element={<CandidateResumesPage />} />
            <Route path="resumes/upload" element={<CandidateResumesPage />} />
            <Route path="resume-analyzer" element={<CandidateResumeAnalyzerPage />} />
            <Route path="skill-gap" element={<CandidateSkillGapPage />} />
            <Route path="recommended-jobs" element={<CandidateRecommendedJobsPage />} />
            <Route path="jobs" element={<CandidateJobsPage />} />
            <Route path="saved-jobs" element={<CandidateSavedJobsPage />} />
            <Route path="applications" element={<CandidateApplicationsPage />} />
            <Route path="interviews" element={<CandidateInterviewsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<CandidateSettingsPage />} />
          </Route>

          {/* Recruiter Portal (all 10 modules) */}
          <Route
            path="/recruiter"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRoles={['RECRUITER']}>
                  <RecruiterLayout />
                </RoleRoute>
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<RecruiterDashboardPage />} />
            <Route path="jobs" element={<RecruiterJobsPage />} />
            <Route path="jobs/create" element={<RecruiterJobsPage />} />
            <Route path="candidates" element={<RecruiterCandidatesPage />} />
            <Route path="resumes" element={<RecruiterResumesPage />} />
            <Route path="resumes/upload" element={<RecruiterResumesPage />} />
            <Route path="screening" element={<RecruiterScreeningPage />} />
            <Route path="comparison" element={<RecruiterComparisonPage />} />
            <Route path="shortlist" element={<RecruiterShortlistPage />} />
            <Route path="pipeline" element={<RecruiterPipelinePage />} />
            <Route path="interviews" element={<RecruiterInterviewsPage />} />
            <Route path="reports" element={<RecruiterReportsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<RecruiterProfilePage />} />
          </Route>

          {/* Admin Portal (all 30 enterprise modules) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRoles={['ADMIN']}>
                  <AdminLayout />
                </RoleRoute>
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="candidates" element={<AdminCandidatesPage />} />
            <Route path="recruiters" element={<AdminRecruitersPage />} />
            <Route path="organizations" element={<AdminOrganizationsPage />} />
            <Route path="roles-permissions" element={<AdminRolesPermissionsPage />} />
            <Route path="verifications" element={<AdminVerificationsPage />} />
            <Route path="jobs" element={<AdminJobsPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="resumes" element={<AdminResumesPage />} />
            <Route path="pipeline" element={<AdminPipelinePage />} />
            <Route path="interviews" element={<AdminInterviewsPage />} />
            <Route path="interview-feedback" element={<AdminInterviewFeedbackPage />} />
            <Route path="offers" element={<AdminOffersPage />} />
            <Route path="ai-history" element={<AdminAiHistoryPage />} />
            <Route path="resume-analysis" element={<AdminResumeAnalysisPage />} />
            <Route path="ai-performance" element={<AdminAiPerformancePage />} />
            <Route path="ai-monitoring" element={<AdminAiMonitoringPage />} />
            <Route path="model-evaluation" element={<AdminAiMonitoringPage />} />
            <Route path="categories" element={<AdminCatalogPage />} />
            <Route path="skills" element={<AdminCatalogPage />} />
            <Route path="employment-types" element={<AdminEmploymentTypesPage />} />
            <Route path="qualifications" element={<AdminCollegeMasterPage />} />
            <Route path="notifications" element={<AdminNotificationsOverviewPage />} />
            <Route path="enquiries" element={<AdminEnquiriesPage />} />
            <Route path="announcements" element={<AdminAnnouncementsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="activity-logs" element={<AdminActivityLogsPage />} />
            <Route path="system-health" element={<AdminSystemHealthPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
