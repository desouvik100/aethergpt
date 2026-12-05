import { Routes, Route, Navigate, replace } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";

import ProtectedRoute from "./components/protectedRoutes";
import { useAuth } from "./context/AuthContext";

function App() {
  const {user, authLoading} = useAuth();

  if (authLoading) {
    return (
      <div>Application is running</div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/chat" replace /> : <Login />} />

      <Route path="/register" element={user ? <Navigate to="/chat" replace /> : <Register />} />

      <Route path="/chat" 
        element={
        <ProtectedRoute>
        <Chat />
        </ProtectedRoute>
      }
    />

    <Route path="*" element={<Navigate to={user ? "/chat" : "/login"} replace />} />

    </Routes>
  )
}

export default App;