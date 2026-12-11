import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "./store/authStore";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import PetsList from "./pages/pets/PetsList";
import PetDetail from "./pages/pets/PetDetail";
import VetsList from "./pages/vets/VetsList";
import VetProfileEdit from "./pages/vets/VetProfileEdit";
import Appointments from "./pages/appointments/Appointments";
import Chat from "./pages/chat/Chat";
import AdminVetVerification from "./pages/admin/AdminVetVerification";

import AppShell from "./components/layout/AppShell";
import ProtectedRoute from "./components/layout/ProtectedRoute";

export default function App() {
  const { sessionChecked, verifySession } = useAuthStore();

  useEffect(() => {
    verifySession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Briefly confirm the cached session is still valid before rendering
  // anything gated by auth, so a stale/expired token from a previous
  // session never causes a silent 401 loop.
  if (!sessionChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route
            path="pets"
            element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <PetsList />
              </ProtectedRoute>
            }
          />
          <Route path="pets/:id" element={<PetDetail />} />
          <Route
            path="profile"
            element={
              <ProtectedRoute roles={["vet"]}>
                <VetProfileEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="vets"
            element={
              <ProtectedRoute roles={["owner"]}>
                <VetsList />
              </ProtectedRoute>
            }
          />
          <Route path="appointments" element={<Appointments />} />
          <Route path="chat" element={<Chat />} />
          <Route
            path="admin/vets"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminVetVerification />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
