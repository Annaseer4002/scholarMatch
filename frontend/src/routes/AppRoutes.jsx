import { BrowserRouter, Route, Routes } from "react-router-dom";
import PublicOnlyRoute from "./PublicOnlyRoute.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import RoleRoute from "./RoleRoute.jsx";
import Home from "../pages/Home.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Scholarships from "../pages/Scholarships.jsx";
import ScholarshipDetails from "../pages/ScholarshipDetails.jsx";
import StudentDashboard from "../pages/StudentDashboard.jsx";
import StudentProfile from "../pages/StudentProfile.jsx";
import Matching from "../pages/Matching.jsx";
import SavedScholarships from "../pages/SavedScholarships.jsx";
import AdminDashboard from "../pages/AdminDashboard.jsx";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route path="/scholarships" element={<Scholarships />} />
        <Route path="/scholarships/:id" element={<ScholarshipDetails />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute role="student" />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/profile" element={<StudentProfile />} />
            <Route path="/matching" element={<Matching />} />
            <Route path="/saved-scholarships" element={<SavedScholarships />} />
          </Route>
          <Route element={<RoleRoute role="admin" />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
