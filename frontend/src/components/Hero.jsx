export default function Hero() {
  return (
    <section className="relative bg-white pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column: Headline & Action CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">

            {/* Status / Announcement Tag */}
            <div className="inline-flex items-center justify-center lg:justify-start mb-6">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-900 border border-blue-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Updated for 2026 Academic Session
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              Find Nigerian Scholarships You Actually <span className="text-blue-900">Qualify For.</span>
            </h1>

            {/* Subtitle Description */}
            <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Stop wasting time on general portals. ScholarMatch automatically matches your CGPA, level, course, and state of origin against real-time rules for NNPC, Federal, and Corporate awards.
            </p>

            {/* CTAs */}
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <a
                href="#scholarships"
                className="w-full sm:w-auto inline-flex items-center justify-center text-base font-semibold text-white bg-blue-900 hover:bg-blue-800 px-7 py-3.5 rounded-lg shadow-md hover:shadow-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-900 focus:ring-offset-2"
              >
                Check Eligibility Free
                <svg className="w-5 h-5 ml-2 -mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </a>

              <a
                href="#how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center text-base font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 px-7 py-3.5 rounded-lg transition duration-200"
              >
                See How It Works
              </a>
            </div>

            {/* Key Statistics / Social Proof */}
            <div className="mt-12 pt-8 border-t border-slate-100 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900">30+</p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Verified Awards</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900">100%</p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Rule Accuracy</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900">₦0</p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium">Free for Students</p>
              </div>
            </div>

          </div>

          {/* Right Column: Visual Interactive Mockup Card */}
          <div className="lg:col-span-5 relative">
            <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-2xl relative z-10 border border-slate-800">

              {/* Mock Engine Header */}
              <div className="flex items-center justify-between pb-6 border-b border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500"></span>
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                </div>
                <span className="text-xs font-mono text-slate-400">RuleEngine_v2.0.js</span>
              </div>

              {/* Engine Status Input Cards */}
              <div className="mt-6 space-y-4">

                {/* Rule Profile Summary */}
                <div className="bg-slate-800/80 rounded-lg p-4 border border-slate-700/60">
                  <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Target Profile</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-slate-400">CGPA:</span> <strong className="text-emerald-400">3.82 / 5.0</strong></div>
                    <div><span className="text-slate-400">Level:</span> <strong className="text-white">200 Level</strong></div>
                    <div><span className="text-slate-400">Course:</span> <strong className="text-white">Comp. Science</strong></div>
                    <div><span className="text-slate-400">State:</span> <strong className="text-white">Sokoto</strong></div>
                  </div>
                </div>

                {/* Match Outcome Card 1 */}
                <div className="bg-blue-950/70 border border-blue-800/50 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">NNPC / Seplat JV Award</p>
                    <p className="text-xs text-blue-300 mt-0.5">Matched: CGPA ≥ 3.5 & 200L STEM</p>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-800/60 rounded">
                    ELIGIBLE
                  </span>
                </div>

                {/* Match Outcome Card 2 */}
                <div className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-300">MTN STS Award</p>
                    <p className="text-xs text-slate-400 mt-0.5">Requires 300 Level status</p>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-bold text-amber-400 bg-amber-950/80 border border-amber-800/60 rounded">
                    300L REQUIRED
                  </span>
                </div>

              </div>

              {/* Bottom Notification */}
              <div className="mt-6 pt-4 border-t border-slate-800 text-center">
                <p className="text-xs text-slate-400">
                  <span className="text-emerald-400 font-semibold">14 matching opportunities</span> found for this profile.
                </p>
              </div>

            </div>

            {/* Decorative Ambient Background Glow */}
            <div className="absolute -inset-1 bg-linear-to-r from-blue-600 to-indigo-600 rounded-2xl blur-xl opacity-20 -z-10"></div>
          </div>

        </div>
      </div>
    </section>
  );
}