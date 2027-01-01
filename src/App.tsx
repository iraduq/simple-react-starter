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
import PageTitleSync from "./components/PageTitleSync";
import VerifyEmail from "./pages/VerifyEmail";
import Profile from "./pages/Profile";
import StayFeedback from "./pages/StayFeedback";
import Places from "./pages/Places";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminDevGuard from "./components/AdminDevGuard";
import { ToastProvider, useToast } from "./components/Toast";
import GlobalLiveSync from "./context/GlobalLiveSync";
import { AdminLiveSyncProvider } from "./context/AdminLiveSyncContext";
import { CartProvider } from "./context/CartContext";
import { ensureFreshSession, setSessionExpiredHandler } from "./lib/api";
import { clearSession } from "./lib/auth";
import Contact from "./pages/Contact";
import AdminDashboard from "./components/admin/AdminDashboard";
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
import PaymentCancelled from "./pages/PaymentCancelled";
import LottieShowcase from "./pages/LottieShowcase";
import DesignSystem from "./pages/DesignSystem";
import ErrorBoundary from "./components/ErrorBoundary";
import OfflineBanner from "./components/errors/OfflineBanner";
import GlobalErrorWatcher from "./components/errors/GlobalErrorWatcher";
import RolePreviewBanner from "./components/RolePreviewBanner";
import AppPreloader from "./components/delight/AppPreloader";
import CoastalScrollProgress from "./components/delight/CoastalScrollProgress";
import SmoothScrollProvider from "./components/delight/SmoothScrollProvider";
import CoastalRouteCurtain from "./components/delight/CoastalRouteCurtain";
import { resolveCanonicalPath } from "./lib/routeAliases";
const AlertGallery = lazy(() => import("./pages/dev/AlertGallery"));
const DevErrorPreview = lazy(() => import("./pages/dev/DevErrorPreview"));
const RoleTestPage = lazy(() => import("./pages/RoleTestPage"));
const GuestStayPortal = lazy(() => import("./pages/GuestStayPortal"));
const SeedStudio = lazy(() => import("./pages/SeedStudio"));

function RouteNormalizer() {
  const location = useLocation();
  const canonical = resolveCanonicalPath(location.pathname);
  if (canonical && canonical !== location.pathname) {
    let target = canonical;
    if (location.search) {
      const [basePath, existingQuery] = canonical.split("?");
      const merged = new URLSearchParams(existingQuery || "");
      const incoming = new URLSearchParams(location.search);
      incoming.forEach((value, key) => {
        if (!merged.has(key)) merged.set(key, value);
      });
      const qs = merged.toString();
      target = qs ? `${basePath}?${qs}` : basePath;
    }
    return <Navigate to={`${target}${location.hash}`} replace />;
  }
  return null;
}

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
        <ErrorBoundary mode="section" sectionName="asistentul virtual">
          <Suspense fallback={null}>
            <ChatWidget />
          </Suspense>
        </ErrorBoundary>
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
      <RouteNormalizer />
      <OfflineBanner />
      <GlobalErrorWatcher />
      <RolePreviewBanner />
      <GlobalLiveSync />
      <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/dev/alerte"
        element={
          <AdminDevGuard>
            <Suspense fallback={null}>
              <AlertGallery />
            </Suspense>
          </AdminDevGuard>
        }
      />
      <Route
        path="/dev/eroare/:code"
        element={
          <AdminDevGuard>
            <Suspense fallback={null}>
              <DevErrorPreview />
            </Suspense>
          </AdminDevGuard>
        }
      />

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/camere" element={<Rooms />} />
        <Route path="/camere/:roomId" element={<RoomDetail />} />
        <Route path="/disponibilitate" element={<AvailabilityRedirect />} />
        <Route path="/places" element={<Places />} />
        <Route path="/facilitati" element={<ResortFacilities />} />
        <Route path="/design-system" element={<DesignSystem />} />
        <Route path="/lottie" element={<LottieShowcase />} />
        <Route
          path="/test"
          element={
            <Suspense fallback={null}>
              <RoleTestPage />
            </Suspense>
          }
        />
        <Route path="/comanda/:orderCode" element={<OrderProgress />} />
        <Route path="/places/:placeId" element={<PlaceDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/booking-success" element={<BookingSuccess />} />
        <Route path="/plata-anulata" element={<PaymentCancelled />} />
        <Route path="/plata-esuata" element={<PaymentCancelled defaultVariant="failed" />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/checkin/:bookingCode" element={<CheckIn />} />
        <Route
          path="/sejur"
          element={
            <Suspense fallback={null}>
              <GuestStayPortal />
            </Suspense>
          }
        />
        <Route
          path="/sejur/:bookingCode"
          element={
            <Suspense fallback={null}>
              <GuestStayPortal />
            </Suspense>
          }
        />
        <Route path="/termeni-si-conditii" element={<Terms />} />
        <Route path="/confidentialitate" element={<Privacy />} />
        <Route path="/cookies" element={<Cookies />} />
        <Route path="/gdpr" element={<Gdpr />} />
        <Route
          path="/rezervarile-mele"
          element={
            <ProtectedRoute>
              <Navigate to="/profile?tab=reservations" replace />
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
              <ErrorBoundary mode="section" sectionName="panoul de administrare">
                <AdminDashboard />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute>
              <ErrorBoundary mode="section" sectionName="rapoartele și indicatorii">
                <AnalyticsDashboard />
              </ErrorBoundary>
            </ProtectedRoute>
          }
        />
        <Route
          path="/seed"
          element={
            <ProtectedRoute>
              <Suspense fallback={null}>
                <SeedStudio />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route path="/admin/*" element={<NotFound />} />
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
        <AppPreloader />
        <SmoothScrollProvider />
        <CoastalScrollProgress />
        <CoastalRouteCurtain />
        <AdminLiveSyncProvider>
          <CartProvider>
            <ScrollToTop />
            <PageTitleSync />
            <AppInner />
          </CartProvider>
        </AdminLiveSyncProvider>
      </Router>
    </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
