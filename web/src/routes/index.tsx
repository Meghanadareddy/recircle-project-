import React from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { AuthLayout } from '../layouts/AuthLayout';

import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';
import { GuestRoute } from './GuestRoute';
import { PublicRoute } from './PublicRoute';
import { Unauthorized } from './Unauthorized';
import { NotFound } from './NotFound';

import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { OtpVerificationPage } from '../pages/OtpVerificationPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { UserDashboard } from '../pages/UserDashboard';
import { WasteCategoriesPage } from '../pages/WasteCategoriesPage';
import { AdminLayout } from '../layouts/AdminLayout';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { UserFactoryMgmt } from '../pages/admin/UserFactoryMgmt';
import { AdminAuditLogs } from '../pages/admin/AdminAuditLogs';
import { UploadWaste } from '../pages/user/UploadWaste';
import { MyListings } from '../pages/user/MyListings';
import { WasteDetail } from '../pages/user/WasteDetail';
import { SearchFactories } from '../pages/user/SearchFactories';
import { FactoryDetail } from '../pages/user/FactoryDetail';
import { RequestStatus } from '../pages/user/RequestStatus';
import { PickupSchedule } from '../pages/user/PickupSchedule';
import { LiveTracking } from '../pages/user/LiveTracking';
import { PickupCompletionSummary } from '../pages/user/PickupCompletionSummary';
import { RewardsDashboard } from '../pages/user/RewardsDashboard';
import { Wallet } from '../pages/user/Wallet';
import { TransactionHistory } from '../pages/user/TransactionHistory';
import { Chat } from '../pages/user/Chat';
import { Notifications } from '../pages/user/Notifications';
import { Profile } from '../pages/user/Profile';
import { EditProfile } from '../pages/user/EditProfile';
import { FactoryDashboard } from '../pages/factory/FactoryDashboard';
import { AvailableWaste } from '../pages/factory/AvailableWaste';
import { WasteRequestDetail } from '../pages/factory/WasteRequestDetail';
import { AcceptReject } from '../pages/factory/AcceptReject';
import { PickupManagement } from '../pages/factory/PickupManagement';
import { ProcessingStatus } from '../pages/factory/ProcessingStatus';
import { RewardApproval } from '../pages/factory/RewardApproval';
import { FactoryAnalytics } from '../pages/factory/FactoryAnalytics';
import { FactoryProfile } from '../pages/factory/FactoryProfile';

// Platform Informational Pages
import { PlatformOverview } from '../pages/Platform/PlatformOverview';
import { Features } from '../pages/Platform/Features';
import { HowItWorks } from '../pages/Platform/HowItWorks';
import { PlatformShowcase } from '../pages/Platform/PlatformShowcase';
import { SustainabilityImpact } from '../pages/Platform/SustainabilityImpact';
import { PrivacyPolicy } from '../pages/Governance/PrivacyPolicy';
import { TermsOfService } from '../pages/Governance/TermsOfService';
import { CarbonCompliance } from '../pages/Governance/CarbonCompliance';
import { SystemStatus } from '../pages/Governance/SystemStatus';

// Partners & Rewards Pages
import { PartnerFactories } from '../pages/Partners/PartnerFactories';
import { RewardsWallet } from '../pages/Rewards/RewardsWallet';
import { useAuthStore } from '../store/authStore';
import { DriverBroadcastPage } from '../pages/driver/DriverBroadcastPage';

const ParamRedirect: React.FC<{ targetPattern: string; paramKey?: string }> = ({
  targetPattern,
  paramKey = 'id',
}) => {
  const params = useParams();
  const val = params[paramKey];
  const target = targetPattern.replace(`:${paramKey}`, val || '');
  return <Navigate to={target} replace />;
};

const DashboardRedirect: React.FC = () => {
  const { user } = useAuthStore();
  if (user?.role === 'factory') return <Navigate to="/factory/overview" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/app/dashboard" replace />;
};

const ProfileRedirect: React.FC = () => {
  const { user } = useAuthStore();
  if (user?.role === 'factory') return <Navigate to="/factory/profile" replace />;
  return <Navigate to="/app/account/profile" replace />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* 1. Public Pages (Accessible to All) */}
      <Route path="/" element={<PublicRoute><LandingPage /></PublicRoute>} />
      <Route path="/platform" element={<PublicRoute><PlatformOverview /></PublicRoute>} />
      <Route path="/platform/features" element={<PublicRoute><Features /></PublicRoute>} />
      <Route path="/platform/how-it-works" element={<PublicRoute><HowItWorks /></PublicRoute>} />
      <Route path="/platform/showcase" element={<PublicRoute><PlatformShowcase /></PublicRoute>} />
      <Route path="/platform/sustainability" element={<PublicRoute><SustainabilityImpact /></PublicRoute>} />

      <Route path="/privacy-policy" element={<PublicRoute><PrivacyPolicy /></PublicRoute>} />
      <Route path="/terms-of-service" element={<PublicRoute><TermsOfService /></PublicRoute>} />
      <Route path="/carbon-compliance" element={<PublicRoute><CarbonCompliance /></PublicRoute>} />
      <Route path="/system-status" element={<PublicRoute><SystemStatus /></PublicRoute>} />

      <Route path="/partner-factories" element={<PublicRoute><PartnerFactories /></PublicRoute>} />
      <Route path="/rewards-wallet" element={<PublicRoute><RewardsWallet /></PublicRoute>} />
      <Route path="/driver/broadcast/:id" element={<PublicRoute><DriverBroadcastPage /></PublicRoute>} />
      <Route path="/403" element={<Unauthorized />} />

      {/* 2. Enterprise Guest Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/auth/sign-in" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/auth/sign-up" element={<GuestRoute><RegisterPage /></GuestRoute>} />
        <Route path="/auth/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
        <Route path="/auth/reset-password" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />
        <Route path="/auth/verify-email" element={<GuestRoute><OtpVerificationPage /></GuestRoute>} />
        <Route path="/verify-email" element={<GuestRoute><OtpVerificationPage /></GuestRoute>} />

        {/* Legacy Auth Redirects */}
        <Route path="/login" element={<Navigate to="/auth/sign-in" replace />} />
        <Route path="/signin" element={<Navigate to="/auth/sign-in" replace />} />
        <Route path="/register" element={<Navigate to="/auth/sign-up" replace />} />
        <Route path="/forgot-password" element={<Navigate to="/auth/forgot-password" replace />} />
        <Route path="/reset-password" element={<Navigate to="/auth/reset-password" replace />} />
        <Route path="/verify-otp" element={<GuestRoute><OtpVerificationPage /></GuestRoute>} />
      </Route>

      {/* 3. Authenticated Platform App Routes with Role Guards */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* USER Role Semantic Routes */}
        <Route path="/app/dashboard" element={<RoleRoute roles={['user', 'admin']}><UserDashboard /></RoleRoute>} />
        <Route path="/app/recycling/categories" element={<RoleRoute roles={['user', 'admin']}><WasteCategoriesPage /></RoleRoute>} />
        <Route path="/app/recycling/create-listing" element={<RoleRoute roles={['user', 'admin']}><UploadWaste /></RoleRoute>} />
        <Route path="/app/recycling/listings" element={<RoleRoute roles={['user', 'admin']}><MyListings /></RoleRoute>} />
        <Route path="/app/recycling/listings/:id" element={<RoleRoute roles={['user', 'admin']}><WasteDetail /></RoleRoute>} />
        <Route path="/app/factories" element={<RoleRoute roles={['user', 'admin']}><SearchFactories /></RoleRoute>} />
        <Route path="/app/factories/:id" element={<RoleRoute roles={['user', 'admin']}><FactoryDetail /></RoleRoute>} />
        <Route path="/app/pickups" element={<RoleRoute roles={['user', 'factory', 'admin']}><RequestStatus /></RoleRoute>} />
        <Route path="/app/pickups/:id/schedule" element={<RoleRoute roles={['user', 'factory', 'admin']}><PickupSchedule /></RoleRoute>} />
        <Route path="/app/pickups/:id/live-tracking" element={<RoleRoute roles={['user', 'factory', 'admin']}><LiveTracking /></RoleRoute>} />
        <Route path="/app/pickups/:id/summary" element={<RoleRoute roles={['user', 'factory', 'admin']}><PickupCompletionSummary /></RoleRoute>} />
        <Route path="/app/pickups/:pickupId/chat" element={<RoleRoute roles={['user', 'factory', 'admin']}><Chat /></RoleRoute>} />
        <Route path="/app/chat" element={<RoleRoute roles={['user', 'factory', 'admin']}><Chat /></RoleRoute>} />
        <Route path="/app/rewards/dashboard" element={<RoleRoute roles={['user', 'admin']}><RewardsDashboard /></RoleRoute>} />
        <Route path="/app/rewards/wallet" element={<RoleRoute roles={['user', 'admin']}><Wallet /></RoleRoute>} />
        <Route path="/app/rewards/transactions" element={<RoleRoute roles={['user', 'admin']}><TransactionHistory /></RoleRoute>} />
        <Route path="/app/account/notifications" element={<RoleRoute roles={['user', 'factory', 'admin']}><Notifications /></RoleRoute>} />
        <Route path="/app/account/profile" element={<RoleRoute roles={['user', 'factory', 'admin']}><Profile /></RoleRoute>} />
        <Route path="/app/account/profile/edit" element={<RoleRoute roles={['user', 'factory', 'admin']}><EditProfile /></RoleRoute>} />
        <Route path="/app/account/settings" element={<RoleRoute roles={['user', 'factory', 'admin']}><EditProfile /></RoleRoute>} />

        {/* FACTORY Role Semantic Routes */}
        <Route path="/factory/overview" element={<RoleRoute roles={['factory', 'admin']}><FactoryDashboard /></RoleRoute>} />
        <Route path="/factory/business-intelligence" element={<RoleRoute roles={['factory', 'admin']}><FactoryAnalytics /></RoleRoute>} />
        <Route path="/factory/marketplace" element={<RoleRoute roles={['factory', 'admin']}><AvailableWaste /></RoleRoute>} />
        <Route path="/factory/marketplace/:id" element={<RoleRoute roles={['factory', 'admin']}><WasteRequestDetail /></RoleRoute>} />
        <Route path="/factory/pickups" element={<RoleRoute roles={['factory', 'admin']}><PickupManagement /></RoleRoute>} />
        <Route path="/factory/pickups/:id/review" element={<RoleRoute roles={['factory', 'admin']}><AcceptReject /></RoleRoute>} />
        <Route path="/factory/requests/:id" element={<RoleRoute roles={['factory', 'admin']}><AcceptReject /></RoleRoute>} />
        <Route path="/factory/pickups/:id/processing" element={<RoleRoute roles={['factory', 'admin']}><ProcessingStatus /></RoleRoute>} />
        <Route path="/factory/pickups/:id/summary" element={<RoleRoute roles={['factory', 'admin']}><PickupCompletionSummary /></RoleRoute>} />
        <Route path="/factory/pickups/:id/rewards" element={<RoleRoute roles={['factory', 'admin']}><RewardApproval /></RoleRoute>} />
        <Route path="/factory/profile" element={<RoleRoute roles={['factory', 'admin']}><FactoryProfile /></RoleRoute>} />
        {/* Legacy App Route Redirects with Param Interpolation */}
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/categories" element={<Navigate to="/app/recycling/categories" replace />} />
        <Route path="/upload" element={<Navigate to="/app/recycling/create-listing" replace />} />
        <Route path="/my-listings" element={<Navigate to="/app/recycling/listings" replace />} />
        <Route path="/my-waste" element={<Navigate to="/app/recycling/listings" replace />} />
        <Route path="/waste" element={<Navigate to="/app/recycling/listings" replace />} />
        <Route path="/my-waste/:id" element={<ParamRedirect targetPattern="/app/recycling/listings/:id" />} />
        <Route path="/factories" element={<Navigate to="/app/factories" replace />} />
        <Route path="/factories/:id" element={<ParamRedirect targetPattern="/app/factories/:id" />} />
        <Route path="/requests" element={<Navigate to="/app/pickups" replace />} />
        <Route path="/requests/:id/schedule" element={<ParamRedirect targetPattern="/app/pickups/:id/schedule" />} />
        <Route path="/requests/:id/track" element={<ParamRedirect targetPattern="/app/pickups/:id/live-tracking" />} />
        <Route path="/pickups" element={<Navigate to="/app/pickups" replace />} />
        <Route path="/processing" element={<Navigate to="/app/pickups" replace />} />
        <Route path="/rewards" element={<Navigate to="/app/rewards/dashboard" replace />} />
        <Route path="/wallet" element={<Navigate to="/app/rewards/wallet" replace />} />
        <Route path="/transactions" element={<Navigate to="/app/rewards/transactions" replace />} />
        <Route path="/chat" element={<Navigate to="/app/chat" replace />} />
        <Route path="/chat/:pickupId" element={<ParamRedirect targetPattern="/app/pickups/:pickupId/chat" paramKey="pickupId" />} />
        <Route path="/notifications" element={<Navigate to="/app/account/notifications" replace />} />
        <Route path="/profile" element={<ProfileRedirect />} />
        <Route path="/profile/edit" element={<Navigate to="/app/account/profile/edit" replace />} />
        <Route path="/settings" element={<Navigate to="/app/account/settings" replace />} />
        <Route path="/factory/dashboard" element={<Navigate to="/factory/overview" replace />} />
        <Route path="/factory/analytics" element={<Navigate to="/factory/business-intelligence" replace />} />
        <Route path="/factory/waste" element={<Navigate to="/factory/marketplace" replace />} />
        <Route path="/factory/waste/:id" element={<ParamRedirect targetPattern="/factory/marketplace/:id" />} />
        <Route path="/factory/requests/:id" element={<ParamRedirect targetPattern="/factory/pickups/:id/review" />} />
        <Route path="/factory/pickups/:id/process" element={<ParamRedirect targetPattern="/factory/pickups/:id/processing" />} />
        <Route path="/factory/pickups/:id/reward" element={<ParamRedirect targetPattern="/factory/pickups/:id/rewards" />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/manage" element={<Navigate to="/admin/management" replace />} />
      </Route>

      {/* 4. Dedicated Super Admin Portal Routes */}
      <Route
        element={
          <ProtectedRoute>
            <RoleRoute roles={['admin', 'user', 'factory']}>
              <AdminLayout />
            </RoleRoute>
          </ProtectedRoute>
        }
      >
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/management" element={<UserFactoryMgmt />} />
        <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
        <Route path="/admin/logs" element={<Navigate to="/admin/audit-logs" replace />} />
      </Route>

      {/* 404 Not Found Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};
