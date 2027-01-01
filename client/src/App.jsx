import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';

import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ExploreSkillsPage from './pages/ExploreSkillsPage';
import SkillDetailPage from './pages/SkillDetailPage';
import SkillMatchingPage from './pages/SkillMatchingPage';
import UserProfilePage from './pages/UserProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import ExchangeRequestsPage from './pages/ExchangeRequestsPage';
import LearningSessionsPage from './pages/LearningSessionsPage';
import ReviewsPage from './pages/ReviewsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

const withShell = (element, adminOnly = false) => (
  <ProtectedRoute adminOnly={adminOnly}>
    <AppLayout>{element}</AppLayout>
  </ProtectedRoute>
);

const App = () => (
  <Routes>
    {/* Public routes */}
    <Route path="/" element={<LandingPage />} />
    <Route path="/about" element={<AboutPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/login" element={<LoginPage />} />

    {/* Protected member routes */}
    <Route path="/dashboard" element={withShell(<DashboardPage />)} />
    <Route path="/explore" element={withShell(<ExploreSkillsPage />)} />
    <Route path="/skills/:id" element={withShell(<SkillDetailPage />)} />
    <Route path="/matches" element={withShell(<SkillMatchingPage />)} />
    <Route path="/profile" element={withShell(<UserProfilePage />)} />
    <Route path="/profile/edit" element={withShell(<EditProfilePage />)} />
    <Route path="/profile/:id" element={withShell(<UserProfilePage />)} />
    <Route path="/requests" element={withShell(<ExchangeRequestsPage />)} />
    <Route path="/sessions" element={withShell(<LearningSessionsPage />)} />
    <Route path="/reviews" element={withShell(<ReviewsPage />)} />

    {/* Protected admin route */}
    <Route path="/admin" element={withShell(<AdminDashboardPage />, true)} />

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
