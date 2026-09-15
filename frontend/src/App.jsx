import { Routes, Route } from "react-router-dom";

import HomePage from "./pages/Home/HomePage";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ServicesPage from "./pages/Services/ServicesPage";
import BookingSession from "./pages/BookingSession/BookingSession";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import UserDashboard from "./pages/User/UserDashboard";
import Courses from "./pages/Courses/Courses";
import CourseContent from "./pages/User/CourseContent";
import WhatsAppFlyout from "./components/WhatsappFlyout/WhatsappFlyout";

function App() {
  return (
    <>
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/services" element={<ServicesPage />} />

      <Route path="/courses" element={<Courses />} />

      <Route path="/book-session" element={<BookingSession />} />

      <Route path="/admin/dashboard" element={<AdminDashboard />} />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/dashboard"
        element={
          <ProtectedRoute requiredRole="user">
            <UserDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/user/course/:courseId"
        element={
          <ProtectedRoute requiredRole="user">
            <CourseContent />
          </ProtectedRoute>
        }
      />
    </Routes>

    <WhatsAppFlyout />

    </>
    
    
  );
}

export default App;