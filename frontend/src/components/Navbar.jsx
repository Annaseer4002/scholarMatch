import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate("/", { replace: true });
  };

  const accountPath = user?.role === "admin" ? "/admin" : "/student/dashboard";
  const accountLabel = user?.role === "admin" ? "Admin" : "Dashboard";

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Logo / Brand */}
          <div className="shrink-0">
            <a
              href="#home"
              className="flex items-center gap-2.5 group"
              onClick={closeMobileMenu}
            >
              <div className="w-10 h-10 rounded-lg bg-blue-900 flex items-center justify-center text-white shadow-md shadow-blue-900/10 group-hover:bg-blue-800 transition duration-200">
                <svg
                  className="w-5 h-5 fill-current"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
                  <path d="M3.88 12.8L12 17.25l8.12-4.45V18c0 1.1-.9 2-2 2H5.88c-1.1 0-2-.9-2-2v-5.2z" />
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Scholar<span className="text-blue-900">Match</span>
              </span>
            </a>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <a
              href="#home"
              className="text-sm font-medium text-slate-600 hover:text-blue-900 transition duration-200"
            >
              Home
            </a>
            <a
              href="#scholarships"
              className="text-sm font-medium text-slate-600 hover:text-blue-900 transition duration-200"
            >
              Scholarships
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 hover:text-blue-900 transition duration-200"
            >
              How It Works
            </a>
            <a
              href="#about"
              className="text-sm font-medium text-slate-600 hover:text-blue-900 transition duration-200"
            >
              About
            </a>
          </div>

          {/* Desktop Right CTA */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <a
                  href={accountPath}
                  className="text-sm font-medium text-slate-700 hover:text-blue-900 px-3 py-2 transition duration-200"
                >
                  {accountLabel}
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center text-sm font-semibold text-white bg-blue-900 hover:bg-blue-800 px-5 py-2.5 rounded-md shadow-sm hover:shadow transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:ring-offset-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <a
                  href="/login"
                  className="text-sm font-medium text-slate-700 hover:text-blue-900 px-3 py-2 transition duration-200"
                >
                  Login
                </a>
                <a
                  href="/register"
                  className="inline-flex items-center justify-center text-sm font-semibold text-white bg-blue-900 hover:bg-blue-800 px-5 py-2.5 rounded-md shadow-sm hover:shadow transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:ring-offset-2"
                >
                  Get Started
                </a>
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label="Toggle Navigation Menu"
              aria-expanded={isMobileMenuOpen}
              className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-900 transition duration-200"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                  />
                )}
              </svg>
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 px-4 pt-2 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            <a
              href="#home"
              onClick={closeMobileMenu}
              className="px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-blue-900 hover:bg-slate-50 transition duration-200"
            >
              Home
            </a>
            <a
              href="#scholarships"
              onClick={closeMobileMenu}
              className="px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-blue-900 hover:bg-slate-50 transition duration-200"
            >
              Scholarships
            </a>
            <a
              href="#how-it-works"
              onClick={closeMobileMenu}
              className="px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-blue-900 hover:bg-slate-50 transition duration-200"
            >
              How It Works
            </a>
            <a
              href="#about"
              onClick={closeMobileMenu}
              className="px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-blue-900 hover:bg-slate-50 transition duration-200"
            >
              About
            </a>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col space-y-2">
            {isAuthenticated ? (
              <>
                <a
                  href={accountPath}
                  onClick={closeMobileMenu}
                  className="w-full text-center px-4 py-2.5 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50 transition duration-200"
                >
                  {accountLabel}
                </a>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center px-4 py-2.5 rounded-md text-base font-semibold text-white bg-blue-900 hover:bg-blue-800 shadow-sm transition duration-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <a
                  href="/login"
                  onClick={closeMobileMenu}
                  className="w-full text-center px-4 py-2.5 rounded-md text-base font-medium text-slate-700 hover:bg-slate-50 transition duration-200"
                >
                  Login
                </a>
                <a
                  href="/register"
                  onClick={closeMobileMenu}
                  className="w-full text-center px-4 py-2.5 rounded-md text-base font-semibold text-white bg-blue-900 hover:bg-blue-800 shadow-sm transition duration-200"
                >
                  Get Started
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}