export default function CTA() {
  return (
    <section id="cta" className="relative bg-slate-900 py-20 sm:py-28 overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Abstract Soft Glowing Circles */}
        <div className="absolute -top-24 -left-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl"></div>

        {/* Subtle Decorative Grid Accent Lines */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent opacity-60"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 'w-200' h-100 border border-blue-500/10 rounded-full blur-2xs"></div>
      </div>

      {/* Main Content Container */}
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">

        {/* Eyebrow Badge */}
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/80 border border-emerald-500/20 inline-block px-3.5 py-1.5 rounded-full mb-6 backdrop-blur-xs">
          START YOUR SCHOLARSHIP JOURNEY
        </p>

        {/* Main Heading */}
        <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto">
          Your next scholarship could be a match.
        </h2>

        {/* Supporting Text */}
        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Create your ScholarMatch profile and discover scholarship opportunities that fit your academic background, institution, course, and eligibility.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md sm:max-w-none mx-auto">
          <a
            href="/register"
            className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-100 text-blue-950 font-bold text-base rounded-xl transition duration-200 shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-white flex items-center justify-center gap-2 group"
          >
            <span>Get Started</span>
            <svg
              className="w-5 h-5 transform group-hover:translate-x-1 transition duration-200"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </a>

          <a
            href="/scholarships"
            className="w-full sm:w-auto px-8 py-4 bg-blue-950/60 hover:bg-blue-900/80 border border-blue-700/50 text-white font-bold text-base rounded-xl transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 flex items-center justify-center"
          >
            Explore Scholarships
          </a>
        </div>

      </div>
    </section>
  );
}