import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/store/authStore';
import { useEffect } from 'react';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ConfirmProvider } from '@/components/ui/confirm';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { MembershipGate } from '@/components/program/MembershipGate';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { DesktopSidebar } from '@/components/layout/DesktopSidebar';
import { DesktopHeader } from '@/components/layout/DesktopHeader';
import { ImpersonationBanner } from '@/components/layout/ImpersonationBanner';
import { LoginPage } from '@/pages/Login';
import { RegisterPage } from '@/pages/Register';
import { LandingPage } from '@/pages/Landing';
import { DashboardPage } from '@/pages/Dashboard';
import { DayViewPage } from '@/pages/DayView';
import { ProfilePage } from '@/pages/Profile';
import { ProgressPage } from '@/pages/Progress';
import { ProgramPage } from '@/pages/Program';
import { NetworkPage } from '@/pages/Network';
import { TeamPage } from '@/pages/Team';
import { EarningsPage } from '@/pages/Earnings';
import { DailyEarningsPage } from '@/pages/DailyEarnings';
import { NotificationsPage } from '@/pages/Notifications';
import { VipProPage } from '@/pages/VipPro';
import { TikTokShopPage } from '@/pages/TikTokShop';
import { ContentMaterialsPage } from '@/pages/ContentMaterials';
import { MyVideoPage } from '@/pages/MyVideo';
import { ContractsPage } from '@/pages/Contracts';
import { SignContractPage } from '@/pages/SignContract';
import { CourseVideoEditorPage } from '@/pages/CourseVideoEditor';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboard';
import { AdminDaysPage } from '@/pages/admin/AdminDays';
import { AdminDayDetailPage } from '@/pages/admin/AdminDayDetail';
import { AdminUsersPage } from '@/pages/admin/AdminUsers';
import { AdminAnalyticsPage } from '@/pages/admin/AdminAnalytics';
import { AdminCommissionsPage } from '@/pages/admin/AdminCommissions';
import { AdminNetworkPage } from '@/pages/admin/AdminNetwork';
import { AdminWithdrawalsPage } from '@/pages/admin/AdminWithdrawals';
import { AdminTranscribePage } from '@/pages/admin/AdminTranscribe';
import { AdminTikTokPage } from '@/pages/admin/AdminTikTok';
import { AdminContractsPage } from '@/pages/admin/AdminContracts';
import { FloatingChat } from '@/components/chat/FloatingChat';
import { UpdateBanner } from '@/components/ui/UpdateBanner';
import { useUpdateDetector } from '@/hooks/useUpdateDetector';

// Detiene el speechSynthesis al cambiar de ruta (por si una afirmación
// quedó sonando de fondo al navegar).
function SpeechCleanup() {
  const location = useLocation();
  useEffect(() => {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }, [location.pathname]);
  return null;
}

function ChatRedirect() {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('open-chat'));
  }, []);
  return <Navigate to="/dashboard" replace />;
}

function App() {
  const { fetchMe, isAuthenticated, accessToken } = useAuthStore();
  const { updateAvailable, reload } = useUpdateDetector();

  useEffect(() => {
    // Al abrir la app, valida la sesión si hay token guardado.
    if (isAuthenticated || accessToken) {
      fetchMe();
    }
  }, [isAuthenticated, accessToken, fetchMe]);

  return (
    <ThemeProvider>
    <ConfirmProvider>
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100 dark:bg-dark-900">
        <SpeechCleanup />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/firmar/:token" element={<SignContractPage />} />

          <Route element={
            <div className="min-h-screen bg-gray-50 dark:bg-dark-900 text-gray-900 dark:text-dark-100 flex flex-col">
              <MobileHeader />
              <DesktopSidebar />
              <div className="flex flex-col flex-1 overflow-hidden md:pl-60">
                <DesktopHeader />
                <ImpersonationBanner />
                <main className="flex-1 p-4 sm:p-6 lg:p-8 min-h-screen overflow-x-hidden min-w-0 max-w-[1680px] mx-auto w-full">
                  <ProtectedRoute>
                    <MembershipGate>
                      <Outlet />
                    </MembershipGate>
                  </ProtectedRoute>
                </main>
              </div>
            </div>
          }>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/day/:dayNumber" element={<DayViewPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/program" element={<ProgramPage />} />
            <Route path="/network" element={<NetworkPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/earnings" element={<EarningsPage />} />
            <Route path="/earnings/daily" element={<DailyEarningsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/vip-pro" element={<VipProPage />} />
            <Route path="/curso-editor-video" element={<CourseVideoEditorPage />} />
            <Route path="/tiktok-shop" element={<TikTokShopPage />} />
            <Route path="/contenido" element={<ContentMaterialsPage />} />
            <Route path="/videos" element={<MyVideoPage />} />
            <Route path="/contratos" element={<ContractsPage />} />
            <Route path="/chat" element={<ChatRedirect />} />

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/days" element={<AdminDaysPage />} />
              <Route path="/admin/days/:dayId" element={<AdminDayDetailPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
              <Route path="/admin/commissions" element={<AdminCommissionsPage />} />
              <Route path="/admin/withdrawals" element={<AdminWithdrawalsPage />} />
              <Route path="/admin/transcribe" element={<AdminTranscribePage />} />
              <Route path="/admin/tiktok" element={<AdminTikTokPage />} />
              <Route path="/admin/contracts" element={<AdminContractsPage />} />
              <Route path="/admin/network" element={<AdminNetworkPage />} />
            </Route>
          </Route>
        </Routes>
        <FloatingChat />
        <Toaster position="top-right" />
        {updateAvailable && <UpdateBanner onReload={reload} />}
      </div>
    </BrowserRouter>
    </ConfirmProvider>
    </ThemeProvider>
  );
}

export default App;
