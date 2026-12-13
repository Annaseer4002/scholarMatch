export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 mb-12">

          {/* Brand Section */}
          <div className="lg:col-span-2">
            <a href="/" className="inline-flex items-center gap-2.5 mb-4 group focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-lg shadow-sm">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 14l9-5-9-5-9 5 9 5z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                  />
                </svg>
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                ScholarMatch
              </span>
            </a>
            <p className="text-slate-400 leading-relaxed max-w-sm">
              Helping Nigerian undergraduates discover scholarship opportunities that match their profile.
            </p>
          </div>

          {/* Navigation - Platform */}
          <nav aria-label="Platform navigation">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-4">
              Platform
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="/"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/scholarships"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  Scholarships
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="/register"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  Get Started
                </a>
              </li>
            </ul>
          </nav>

          {/* Navigation - Information */}
          <nav aria-label="Information navigation">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-4">
              Information
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="/about"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  About ScholarMatch
                </a>
              </li>
              <li>
                <a
                  href="/eligibility"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  Eligibility Guide
                </a>
              </li>
              <li>
                <a
                  href="/faq"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  Contact
                </a>
              </li>
            </ul>
          </nav>

          {/* Navigation - Account */}
          <nav aria-label="Account navigation">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase mb-4">
              Account
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="/login"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  Login
                </a>
              </li>
              <li>
                <a
                  href="/register"
                  className="hover:text-white transition duration-200 focus:outline-none focus:underline"
                >
                  Create Account
                </a>
              </li>
            </ul>
          </nav>

        </div>

        {/* Horizontal Divider */}
        <div className="border-t border-slate-800/80 pt-8 mt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            {/* Copyright */}
            <p className="text-slate-500 text-center md:text-left">
              &copy; 2026 ScholarMatch. All rights reserved.
            </p>

            {/* Legal Links */}
            <div className="flex items-center gap-6">
              <a
                href="/privacy"
                className="text-slate-500 hover:text-slate-300 transition duration-200 focus:outline-none focus:underline"
              >
                Privacy Policy
              </a>
              <a
                href="/terms"
                className="text-slate-500 hover:text-slate-300 transition duration-200 focus:outline-none focus:underline"
              >
                Terms of Service
              </a>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}