import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import WorkspacePage from "./pages/WorkspacePage";
import AnalysisPage from "./pages/AnalysisPage";
import QAGeneratedPage from "./pages/QAGeneratedPage";
import ResponsePage from "./pages/ResponsePage";
import ClientPortalPage from "./pages/ClietnPortalPage";
import VerifiedBriefPage from "./pages/VerifiedBriefPage";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = Boolean(localStorage.getItem("brieflens_user"));
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <WorkspacePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/analyze"
        element={
          <ProtectedRoute>
            <AnalysisPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/qa"
        element={
          <ProtectedRoute>
            <QAGeneratedPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/response"
        element={
          <ProtectedRoute>
            <ResponsePage />
          </ProtectedRoute>
        }
      />
      {/* Client-only clarification form */}
      <Route path="/portal/:portalToken" element={<ClientPortalPage />} />
      {/* Shared verified brief accessible to both client and freelancer */}
      <Route path="/verified/:briefId" element={<VerifiedBriefPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}