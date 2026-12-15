import { lazy, Suspense, useEffect } from "react";
import GoogleTranslate from "./components/GoogleTranslate";

import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
  useNavigate,
  Navigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Rooms from "./pages/Rooms";
import RoomDetail from "./pages/RoomDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ScrollToTop from "./components/ScrollToTop"; // Ajustează calea dacă este necesar
import VerifyEmail from "./pages/VerifyEmail";
import Profile from "./pages/Profile";
import StayFeedback from "./pages/StayFeedback";
import Places from "./pages/Places";
import ProtectedRoute from "./components/ProtectedRoute";
import { ToastProvider, useToast } from "./components/Toast";
import GlobalLiveSync from "./context/GlobalLiveSync";
import { AdminLiveSyncProvider } from "./context/AdminLiveSyncContext";
import { CartProvider } from "./context/CartContext";
import { ensureFreshSession, setSessionExpiredHandler } from "./lib/api";
import { clearSession } from "./lib/auth";
import Contact from "./pages/Contact";
import AdminDashboard from "./components/admin/AdminDashboard";
import MyBookings from "./pages/MyBookings";
import PlaceDetail from "./pages/PlaceDetail";
import ForgotPassword from "./pages/ForgotPassword";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Cookies from "./pages/Cookies";
import Gdpr from "./pages/Gdpr";
import ResortFacilities from "./pages/ResortFacilities";
import OrderProgress from "./pages/OrderProgress";
import CookieConsentBanner, { trackAnalyticsEvent } from "./components/CookieConsentBanner";
import Footer from "./components/Footer";
const ChatWidget = lazy(() => import("./components/ChatWidget"));
import BookingSuccess from "./pages/BookingSuccess";
import CheckIn from "./pages/CheckIn";
import AnalyticsDashboard from "./pages/admin/AnalyticsDashboard";
import BroadcastAlertBanner from "./components/notifications/BroadcastAlertBanner";
import NotFound from "./pages/NotFound";
import LottieShowcase from "./pages/LottieShowcase";
import DesignSystem from "./pages/DesignSystem";
import ErrorBoundary from "./components/ErrorBoundary";

function AvailabilityRedirect() {
  return <Navigate to={`/camere${window.location.search}`} replace />;
}

const MainLayout = () => {
  const location = useLocation();
  const isStaffShell =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/housekeeping");

  useEffect(() => {
    if (!isStaffShell) {
      trackAnalyticsEvent("page_view", { path: location.pathname });
    }
  }, [isStaffShell, location.pathname]);

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      {!isStaffShell && <Footer />}
      {!isStaffShell && (
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
      )}
      {!isStaffShell && <CookieConsentBanner />}
      {!isStaffShell && <BroadcastAlertBanner />}
    </>
  );
};

function AppInner() {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Reînnoire cât timp aplicația e deschisă, inclusiv la revenirea în tab.
  useEffect(() => {
    const keepAlive = () => void ensureFreshSession();
    keepAlive();
    const timer = window.setInterval(keepAlive, 60_000);
    document.addEventListener("visibilitychange", keepAlive);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", keepAlive);
    };
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearSession();
      toast(
        "Sesiunea a expirat. Te rugăm să te autentifici din nou.",
        "warning",
      );
      navigate("/login", { replace: true });
    });
  }, [navigate, toast]);

  return (
    <>
      <GlobalLiveSync />
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/camere" element={<Rooms />} />
        <Route path="/camere/:roomId" element={<RoomDetail />} />
        <Route path="/disponibilitate" element={<AvailabilityRedirect />} />
        <Route path="/places" element={<Places />} />
        <Route path="/facilitati" element={<ResortFacilities />} />
        <Route path="/design-system" element={<DesignSystem />} />
        <Route path="/lottie" element={<LottieShowcase />} />
        <Route path="/comanda/:orderCode" element={<OrderProgress />} />
        <Route path="/places/:placeId" element={<PlaceDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/booking-success" element={<BookingSuccess />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/checkin/:bookingCode" element={<CheckIn />} />
        <Route path="/termeni-si-conditii" element={<Terms />} />
        <Route path="/confidentialitate" element={<Privacy />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/gdpr" element={<Gdpr />} />
        <Route
          path="/rezervarile-mele"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/feedback/:code"
          element={
            <ProtectedRoute>
              <StayFeedback />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute>
              <AnalyticsDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/housekeeping"
          element={
            <ProtectedRoute>
              <Navigate to="/admin?tab=housekeeping" replace />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
      <GoogleTranslate />

      <Router>
        <AdminLiveSyncProvider>
          <CartProvider>
            <ScrollToTop />
            <AppInner />
          </CartProvider>
        </AdminLiveSyncProvider>
      </Router>
    </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
