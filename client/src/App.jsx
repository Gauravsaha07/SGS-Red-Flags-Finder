import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import RentAnalyzerPage from "./pages/RentAnalyzerPage";
import OfferAnalyzerPage from "./pages/OfferAnalyzerPage";
import NoticeAnalyzerPage from "./pages/NoticeAnalyzerPage";
import HistoryPage from "./pages/HistoryPage";
import SavedReportPage from "./pages/SavedReportPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-white text-slate-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/rent"
                element={
                  <ProtectedRoute>
                    <RentAnalyzerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/offer"
                element={
                  <ProtectedRoute>
                    <OfferAnalyzerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notice"
                element={
                  <ProtectedRoute>
                    <NoticeAnalyzerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <HistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history/:id"
                element={
                  <ProtectedRoute>
                    <SavedReportPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "12px",
              background: "#0f172a",
              color: "#ffffff",
              fontSize: "13px",
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
