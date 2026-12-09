import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import SupportRouteContext from './components/SupportRouteContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Onboarding from '@/pages/Onboarding';
import {readOAuthDraft} from '@/lib/onboardingOAuthDraft';
import OnboardingFinish from '@/pages/OnboardingFinish';
import Home from '@/pages/Home';
import LeadVault from '@/pages/LeadVault';
import Prospects from '@/pages/Prospects';
import ProspectDetail from '@/pages/ProspectDetail';
import Clients from '@/pages/Clients';
import ClientDetail from '@/pages/ClientDetail';
import EmailCenter from '@/pages/EmailCenter';
import Bob from '@/pages/Bob';
import LiveIntelligence from '@/pages/LiveIntelligence';
import Knowledge from '@/pages/Knowledge';
import Products from '@/pages/Products';
import Audit from '@/pages/Audit';
import Team from '@/pages/Team';
import Settings from '@/pages/Settings';
import Trust from '@/pages/Trust';
import Launch from '@/pages/Launch';
import Providers from '@/pages/Providers';
import MasterPlan from '@/pages/MasterPlan';
import InsureLaunchReadiness from '@/pages/InsureLaunchReadiness';
import ServiceCredits from '@/pages/ServiceCredits';
import AdminSubscriptions from '@/pages/AdminSubscriptions';
import PlatformOperatorGate from '@/components/shell/PlatformOperatorGate';
import IntegrationCenter from '@/pages/IntegrationCenter';
import GoogleIntegrationCallback from '@/pages/GoogleIntegrationCallback';
import MicrosoftIntegrationCallback from '@/pages/MicrosoftIntegrationCallback';

// Resume only the same Core user's unexpired onboarding preferences.
// A saved browser draft never grants workspace access.
function HomeOrOAuthOnboarding(){
  const {user}=useAuth();
  let resume=false;
  try{resume=Boolean(user?.id&&!user?.agency_id&&readOAuthDraft(window.sessionStorage,user.id))}catch{/* no storage, no claim */}
  return resume?<Navigate to="/onboarding" replace/>:<Home/>;
}

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/onboarding/finish" element={<OnboardingFinish />} />
        <Route element={<Layout />}>
          <Route path="/" element={<HomeOrOAuthOnboarding />} />
          <Route path="/vault" element={<LeadVault />} />
          <Route path="/prospects" element={<Prospects />} />
          <Route path="/prospects/:id" element={<ProspectDetail />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/:id" element={<ClientDetail />} />
          <Route path="/email-center" element={<EmailCenter />} />
          <Route path="/bob" element={<Bob />} />
          <Route path="/live-assist" element={<LiveIntelligence />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/products" element={<Products />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/team" element={<Team />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/trust" element={<Trust />} />
          <Route path="/launch" element={<PlatformOperatorGate><Launch /></PlatformOperatorGate>} />
          <Route path="/providers" element={<PlatformOperatorGate><Providers /></PlatformOperatorGate>} />
          <Route path="/masterplan" element={<PlatformOperatorGate><MasterPlan /></PlatformOperatorGate>} />
          <Route path="/launch-readiness" element={<PlatformOperatorGate><InsureLaunchReadiness /></PlatformOperatorGate>} />
          <Route path="/service-credits" element={<ServiceCredits />} />
          <Route path="/admin/subscriptions" element={<PlatformOperatorGate><AdminSubscriptions /></PlatformOperatorGate>} />
          <Route path="/integrations" element={<IntegrationCenter />} />
          <Route path="/integrations/google/callback" element={<GoogleIntegrationCallback />} />
          <Route path="/integrations/microsoft/callback" element={<MicrosoftIntegrationCallback />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <SupportRouteContext />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App