import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AppLayout from "./components/layout/AppLayout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import AgendaPage from "./pages/AgendaPage";
import ServicosPage from "./pages/ServicosPage";
import BarbeirosPage from "./pages/BarbeirosPage";
import ClientesPage from "./pages/ClientesPage";
import FinanceiroPage from "./pages/FinanceiroPage";

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/agenda" element={<AgendaPage />} />
        <Route path="/servicos" element={<PrivateRoute roles={["ADMIN","BARBER"]}><ServicosPage /></PrivateRoute>} />
        <Route path="/barbeiros" element={<PrivateRoute roles={["ADMIN"]}><BarbeirosPage /></PrivateRoute>} />
        <Route path="/clientes" element={<PrivateRoute roles={["ADMIN","BARBER"]}><ClientesPage /></PrivateRoute>} />
        <Route path="/financeiro" element={<PrivateRoute roles={["ADMIN"]}><FinanceiroPage /></PrivateRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
