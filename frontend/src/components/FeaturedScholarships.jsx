export default function FeaturedScholarships() {
  const featuredList = [
    {
      id: 1,
      name: "MTN Science & Technology Scholarship",
      provider: "MTN Foundation",
      category: "Corporate",
      description:
        "An example scholarship opportunity supporting undergraduate students studying science and technology-related disciplines.",
      status: "Featured",
      matchScore: 96,
      matchWidthClass: "w-[96%]",
      accentBg: "bg-blue-900/10",
      accentIcon: (
        <svg
          className="w-8 h-8 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      id: 2,
      name: "Julius Berger Scholarship",
      provider: "Julius Berger",
      category: "Corporate",
      description:
        "An example education support opportunity designed to help eligible undergraduate students pursue their studies.",
      status: "Featured",
      matchScore: 89,
      matchWidthClass: "w-[89%]",
      accentBg: "bg-slate-100",
      accentIcon: (
        <svg
          className="w-8 h-8 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h5m-5 0V11m0 0h5M10 11H5"
          />
        </svg>
      ),
    },
    {
      id: 3,
      name: "Undergraduate Excellence Scholarship",
      provider: "ScholarMatch Example Provider",
      category: "Academic",
      description:
        "An example scholarship opportunity demonstrating how academic-based funding can appear on the ScholarMatch platform.",
      status: "Featured",
      matchScore: 82,
      matchWidthClass: "w-[82%]",
      accentBg: "bg-blue-50",
      accentIcon: (
        <svg
          className="w-8 h-8 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M12 14l9-5-9-5-9 5 9 5z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
          />
        </svg>
      ),
    },
  ];

  return (
    <section
      id="featured-scholarships"
      className="bg-slate-50/70 py-16 sm:py-24 border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 lg:mb-16 gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-900 bg-blue-50 border border-blue-100 inline-block px-3 py-1 rounded-full mb-4">
              FEATURED OPPORTUNITIES
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Scholarships worth discovering.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              Explore a preview of opportunities that students may discover through ScholarMatch.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href="/scholarships"
              className="inline-flex items-center gap-2 text-sm font-bold text-blue-900 hover:text-blue-950 transition duration-200 group"
            >
              <span>View All Scholarships</span>
              <svg
                className="w-4 h-4 transform group-hover:translate-x-1 transition duration-200"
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
          </div>
        </div>

        {/* Scholarship Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredList.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-900/30 hover:-translate-y-0.5 transition duration-200 flex flex-col justify-between overflow-hidden group"
            >
              <div>
                {/* Visual Banner Header */}
                <div
                  className={`h-32 ${item.accentBg} relative border-b border-slate-100 p-5 flex items-between justify-between overflow-hidden`}
                >
                  <div className="flex gap-2 items-start z-10">
                    <span className="text-xs font-bold text-blue-900 bg-white/90 backdrop-blur-xs border border-blue-100 px-2.5 py-1 rounded-md shadow-2xs">
                      {item.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-700 bg-slate-100/90 backdrop-blur-xs border border-slate-200/80 px-2.5 py-1 rounded-md">
                      {item.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Save scholarship"
                    className="z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-blue-900 hover:bg-white transition duration-200"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                      />
                    </svg>
                  </button>

                  {/* Abstract Background Icon Graphic */}
                  <div className="absolute right-3 bottom-2 opacity-25 pointer-events-none group-hover:scale-105 transition duration-300">
                    {item.accentIcon}
                  </div>
                </div>

                {/* Card Body Content */}
                <div className="p-6">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    {item.provider}
                  </p>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-snug mb-3 min-h-14 flex items-start">
                    {item.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {item.description}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="p-6 pt-0">
                {/* Match Progress Indicator */}
                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-100 mb-5">
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span className="text-slate-700">Estimated Eligibility</span>
                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {item.matchScore}% Match
                    </span>
                  </div>
                  <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden">
                    <div
                      className={`bg-emerald-600 h-full rounded-full ${item.matchWidthClass}`}
                    ></div>
                  </div>
                </div>

                {/* View Details Link */}
                <a
                  href="/scholarships"
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-blue-900 text-white font-bold text-sm rounded-lg transition duration-200 flex items-center justify-center gap-2 group/btn"
                >
                  <span>View Details</span>
                  <svg
                    className="w-4 h-4 transform group-hover/btn:translate-x-1 transition duration-200"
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
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}