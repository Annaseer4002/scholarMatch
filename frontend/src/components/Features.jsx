export default function Features() {
  const featuresList = [
    {
      id: 1,
      title: "Smart Scholarship Matching",
      description:
        "Compare your student profile with structured scholarship requirements and discover opportunities that fit your eligibility.",
      icon: (
        <svg
          className="w-6 h-6 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ),
    },
    {
      id: 2,
      title: "Verified Opportunities",
      description:
        "Scholarship information can be reviewed and verified so students can find opportunities from credible providers and official sources.",
      icon: (
        <svg
          className="w-6 h-6 text-emerald-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
          />
        </svg>
      ),
      iconBg: "bg-emerald-50",
    },
    {
      id: 3,
      title: "Know Why You Match",
      description:
        "See the eligibility criteria that match your profile and understand what requirements may still be missing.",
      icon: (
        <svg
          className="w-6 h-6 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
          />
        </svg>
      ),
    },
    {
      id: 4,
      title: "Never Miss a Deadline",
      description:
        "Keep track of scholarship application deadlines and see which opportunities are currently open or closing soon.",
      icon: (
        <svg
          className="w-6 h-6 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      id: 5,
      title: "One Personalized Profile",
      description:
        "Store your academic and personal eligibility information in one profile and use it to discover relevant scholarship opportunities.",
      icon: (
        <svg
          className="w-6 h-6 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      ),
    },
    {
      id: 6,
      title: "Discover More Opportunities",
      description:
        "Explore scholarships from government agencies, companies, banks, foundations, universities, NGOs, and other providers.",
      icon: (
        <svg
          className="w-6 h-6 text-blue-900"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      ),
    },
  ];

  return (
    <section id="features" className="bg-white py-16 sm:py-24 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-900 bg-blue-50 border border-blue-100 inline-block px-3 py-1 rounded-full mb-4">
            WHY SCHOLARMATCH
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Everything you need to find the right scholarship.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            From discovering relevant opportunities to understanding eligibility requirements, ScholarMatch brings the scholarship search process into one simple platform.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuresList.map((feature) => (
            <div
              key={feature.id}
              className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-blue-900/40 transition duration-200 flex flex-col justify-between group"
            >
              <div>
                {/* Icon Container */}
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center mb-6 transition duration-200 ${
                    feature.iconBg ? feature.iconBg : "bg-blue-50 group-hover:bg-blue-100/80"
                  }`}
                >
                  {feature.icon}
                </div>

                {/* Feature Title */}
                <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* Visual Indicator */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center text-xs font-semibold text-blue-900 opacity-80 group-hover:opacity-100 transition duration-200">
                <span>Learn capability</span>
                <svg
                  className="w-3.5 h-3.5 ml-1 transform group-hover:translate-x-1 transition duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}