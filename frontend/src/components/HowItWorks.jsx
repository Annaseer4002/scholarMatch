export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Create Your Profile",
      description:
        "Tell us about your course, institution, academic performance, and other information that affects scholarship eligibility.",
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
      number: "02",
      title: "Get Matched",
      description:
        "ScholarMatch compares your profile with scholarship requirements and identifies opportunities that match your eligibility.",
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
      number: "03",
      title: "Apply With Confidence",
      description:
        "Review why you match, check the scholarship requirements and deadline, then follow the official application process.",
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
    },
  ];

  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-24 border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-900 bg-blue-50 border border-blue-100 inline-block px-3 py-1 rounded-full mb-4">
            HOW IT WORKS
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Find the right scholarships in three simple steps.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Stop searching through endless scholarship listings. ScholarMatch helps you discover opportunities that fit your profile and explains why you may be eligible.
          </p>
        </div>

        {/* Steps Grid with Visual Connecting Line */}
        <div className="relative">

          {/* Connecting Line for Desktop */}
          <div
            className="hidden lg:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-slate-200 z-0"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 relative z-10">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col items-center text-center group hover:border-blue-900/40 hover:shadow-md transition duration-200"
              >
                {/* Step Header Badge & Icon */}
                <div className="relative mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition duration-200 ${
                    index === 2
                      ? "bg-emerald-50 border-emerald-100 group-hover:bg-emerald-100/80"
                      : "bg-blue-50/80 border-blue-100 group-hover:bg-blue-100/80"
                  }`}>
                    {step.icon}
                  </div>

                  {/* Step Number Tag */}
                  <span className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-xs font-mono font-bold border shadow-xs ${
                    index === 2
                      ? "bg-emerald-900 text-white border-emerald-900"
                      : "bg-blue-900 text-white border-blue-900"
                  }`}>
                    {step.number}
                  </span>
                </div>

                {/* Step Content */}
                <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">
                  {step.title}
                </h3>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>

                {/* Mobile Connector Arrow */}
                {index < steps.length - 1 && (
                  <div className="md:hidden mt-6 text-slate-300" aria-hidden="true">
                    <svg className="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}