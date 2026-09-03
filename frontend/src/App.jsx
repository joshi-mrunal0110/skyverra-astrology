import { Routes, Route } from "react-router-dom";

import HomePage from "./pages/Home/HomePage";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import ServicesPage from "./pages/Services/ServicesPage";
import BookingSession from "./pages/BookingSession/BookingSession";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/services" element={<ServicesPage />} />

      <Route path="/book-session" element={<BookingSession />}/>

    </Routes>
  );
}

export default App;