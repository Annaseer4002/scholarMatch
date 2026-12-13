export default function MatchingSection() {
  const mockScholarships = [
    {
      id: 1,
      name: "MTN Science & Technology Scholarship",
      provider: "Corporate / STEM",
      matchScore: 96,
      criteria: [
        "Undergraduate student",
        "Required academic performance",
        "Course matches",
        "Full-time student",
      ],
    },
    {
      id: 2,
      name: "Julius Berger Scholarship",
      provider: "Engineering & Infrastructure",
      matchScore: 89,
      criteria: [
        "Undergraduate student",
        "Required academic performance",
        "Full-time student",
      ],
    },
    {
      id: 3,
      name: "Undergraduate Excellence Scholarship",
      provider: "National Merit Scheme",
      matchScore: 82,
      criteria: [
        "Undergraduate student",
        "Required academic performance",
      ],
    },
  ];

  return (
    <section id="matching" className="bg-slate-50/70 py-16 sm:py-24 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* LEFT SIDE: Explanatory Content */}
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-900 bg-blue-50 border border-blue-100 inline-block px-3 py-1 rounded-full mb-4">
              SMART MATCHING
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
              Scholarships matched to your profile.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
              ScholarMatch compares your profile with scholarship requirements to help you discover opportunities that fit your academic background, course, institution, and other eligibility criteria.
            </p>

            {/* Value Proposition Highlights */}
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Tailored Eligibility Verification</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Automated screening prevents wasted time applying for schemes you do not qualify for.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Transparent Matching Logic</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Clear explanations showing exactly why an award fits your academic credentials.</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Interactive UI Dashboard Mockup */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xl shadow-slate-200/50 overflow-hidden">

              {/* Dashboard Window Header Bar */}
              <div className="bg-slate-900 px-4 py-3 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                  <span className="ml-2 text-xs font-mono text-slate-400 hidden sm:inline">scholarmatch.ng/engine/recommendations</span>
                </div>
                <span className="text-[10px] font-mono font-medium tracking-wider text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800/50">
                  DEMO INTERFACE
                </span>
              </div>

              {/* Dashboard Content Container */}
              <div className="p-4 sm:p-6 bg-slate-50/50 space-y-6">

                {/* Profile Card Section */}
                <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-900 text-white flex items-center justify-center font-bold text-sm">
                        SU
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Your Profile</h3>
                        <p className="text-xs text-slate-500">Academic & State Details</p>
                      </div>
                    </div>

                    {/* Completion Status */}
                    <div className="w-full sm:w-48 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <div className="flex justify-between text-xs font-medium mb-1.5">
                        <span className="text-slate-600">Profile Completion</span>
                        <span className="text-blue-900 font-bold">85%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-blue-900 h-1.5 rounded-full" style={{ width: "85%" }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Profile Attributes Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 text-xs">
                    <div className="bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-medium">Course</span>
                      <span className="text-slate-800 font-bold truncate block mt-0.5">Computer Science</span>
                    </div>
                    <div className="bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-medium">Institution</span>
                      <span className="text-slate-800 font-bold truncate block mt-0.5">University Student</span>
                    </div>
                    <div className="bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-medium">Level</span>
                      <span className="text-slate-800 font-bold truncate block mt-0.5">300 Level</span>
                    </div>
                    <div className="bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-medium">CGPA</span>
                      <span className="text-slate-800 font-bold truncate block mt-0.5">4.12 / 5.00</span>
                    </div>
                    <div className="bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-medium">State</span>
                      <span className="text-slate-800 font-bold truncate block mt-0.5">Kaduna</span>
                    </div>
                    <div className="bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                      <span className="text-slate-400 block text-[10px] uppercase font-medium">Academic Status</span>
                      <span className="text-slate-800 font-bold truncate block mt-0.5">Full-time</span>
                    </div>
                  </div>
                </div>

                {/* Scholarship Recommendations Panel */}
                <div>
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Your Scholarship Matches</h3>
                      <p className="text-xs text-slate-500">Opportunities based on your profile</p>
                    </div>
                    <span className="text-xs font-medium text-slate-500 bg-white px-2.5 py-1 rounded-md border border-slate-200">
                      3 Results
                    </span>
                  </div>

                  {/* Scholarship Cards List */}
                  <div className="space-y-3">
                    {mockScholarships.map((scholarship) => (
                      <div
                        key={scholarship.id}
                        className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs transition duration-200 hover:border-blue-900/30 hover:shadow-md"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                          <div>
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">
                              {scholarship.provider}
                            </span>
                            <h4 className="text-sm font-bold text-slate-900 leading-snug">
                              {scholarship.name}
                            </h4>
                          </div>

                          {/* Match Score Badge */}
                          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                              scholarship.matchScore >= 90
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-blue-50 text-blue-900 border-blue-200"
                            }`}>
                              {scholarship.matchScore}% Match
                            </span>
                          </div>
                        </div>

                        {/* Why This Matches Criteria List */}
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100/80 mb-3">
                          <span className="text-[11px] font-bold text-slate-700 block mb-1.5 uppercase tracking-wide">
                            Why this matches:
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {scholarship.criteria.map((item, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-600">
                                <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                </svg>
                                <span className="truncate">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Action Link */}
                        <div className="flex justify-end pt-1">
                          <a
                            href="/scholarships"
                            className="inline-flex items-center gap-1 text-xs font-bold text-blue-900 hover:text-blue-950 transition-colors"
                          >
                            View Details
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                            </svg>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}