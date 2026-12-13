import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { authRequest } from "../services/api.js";

function formatDate(value) {
  if (!value) return "No deadline specified";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default function Matching() {
  const { token } = useAuth();

  // Core Data State
  const [scholarships, setScholarships] = useState([]);
  const [studentProfile, setStudentProfile] = useState(null);

  // UI State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchFilter, setMatchFilter] = useState("all"); // 'all' | 'eligible' | 'notEligible'

  // Load Scholarships & Profile Data
  const loadMatchingData = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const [matchingRes, profileRes] = await Promise.allSettled([
        authRequest("/match-scholarships", token),
        authRequest("/student/profile", token),
      ]);

      if (matchingRes.status === "fulfilled") {
        const matches = matchingRes.value.data || [];
        setScholarships(matches.map((match) => ({
          ...match.scholarship,
          matchResult: match.matchResult,
        })));
      } else {
        throw new Error(
          matchingRes.reason?.message || "Failed to retrieve scholarship matches."
        );
      }

      if (profileRes.status === "fulfilled") {
        setStudentProfile(profileRes.value.data || profileRes.value || null);
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to run eligibility matching engine.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void Promise.resolve().then(loadMatchingData);
  }, [loadMatchingData]);

  // Scoring Engine Logic
  const calculateMatchScore = (scholarship) => {
    if (!studentProfile) return { score: 0, criteria: [] };
    if (scholarship.matchResult) {
      const result = scholarship.matchResult;
      return {
        score: result.score || 0,
        criteria: [
          ...(result.matchedRequirements || []).map((item) => ({ ...item, passed: true })),
          ...(result.failedRequirements || []).map((item) => ({ ...item, passed: false })),
          ...(result.missingInformation || []).map((item) => ({ ...item, passed: false })),
          ...(result.manualReviewRequired || []).map((item) => ({ ...item, passed: false })),
        ],
        status: result.status,
      };
    }

    const criteria = [];
    let passedCount = 0;
    let totalEvaluated = 0;

    // 1. Minimum CGPA Check
    if (scholarship.minCgpa) {
      totalEvaluated++;
      const passed = (studentProfile.cgpa || 0) >= scholarship.minCgpa;
      if (passed) passedCount++;
      criteria.push({
        label: "Minimum CGPA",
        passed,
        detail: `Requires ${scholarship.minCgpa} (Your CGPA: ${studentProfile.cgpa || "N/A"})`,
      });
    }

    // 2. Academic Level Check
    if (scholarship.academicLevel && scholarship.academicLevel !== "All Levels") {
      totalEvaluated++;
      const passed =
        studentProfile.level &&
        scholarship.academicLevel.toLowerCase() === studentProfile.level.toLowerCase();
      if (passed) passedCount++;
      criteria.push({
        label: "Academic Level",
        passed,
        detail: `Target level: ${scholarship.academicLevel} (Your level: ${studentProfile.level || "N/A"})`,
      });
    }

    // 3. Discipline / Course Category Check
    if (scholarship.courseCategory && scholarship.courseCategory !== "All Disciplines") {
      totalEvaluated++;
      const passed =
        studentProfile.courseCategory &&
        scholarship.courseCategory.toLowerCase() ===
          studentProfile.courseCategory.toLowerCase();
      if (passed) passedCount++;
      criteria.push({
        label: "Course Category",
        passed,
        detail: `Required field: ${scholarship.courseCategory} (Your field: ${studentProfile.courseCategory || "N/A"})`,
      });
    }

    // 4. State of Origin Check
    if (scholarship.stateOfOrigin && scholarship.stateOfOrigin !== "All States") {
      totalEvaluated++;
      const passed =
        studentProfile.stateOfOrigin &&
        scholarship.stateOfOrigin.toLowerCase() ===
          studentProfile.stateOfOrigin.toLowerCase();
      if (passed) passedCount++;
      criteria.push({
        label: "State of Origin",
        passed,
        detail: `State restriction: ${scholarship.stateOfOrigin} (Your state: ${studentProfile.stateOfOrigin || "N/A"})`,
      });
    }

    // If no explicit criteria are specified, it's a 100% open scheme
    const score = totalEvaluated === 0 ? 100 : Math.round((passedCount / totalEvaluated) * 100);

    return { score, criteria };
  };

  // Evaluated List sorted with eligible scholarships first.
  const evaluatedScholarships = scholarships
    .map((scholarship) => {
      const { score, criteria, status } = calculateMatchScore(scholarship);
      return {
        ...scholarship,
        criteria,
        matchStatus: status || (score === 100 ? "ELIGIBLE" : "NOT_ELIGIBLE"),
      };
    })
    .sort((a, b) => Number(b.matchStatus === "ELIGIBLE") - Number(a.matchStatus === "ELIGIBLE"));

  // Filtered List based on active tab
  const displayedScholarships = evaluatedScholarships.filter((scheme) => {
    if (matchFilter === "eligible") return scheme.matchStatus === "ELIGIBLE";
    if (matchFilter === "notEligible") return scheme.matchStatus !== "ELIGIBLE";
    return true;
  });

  const navLink =
    "shrink-0 rounded-lg px-3.5 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";

  const cardShadow =
    "shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]";

  const pillBase =
    "rounded-full px-4 py-1.5 text-xs font-semibold ring-1 ring-inset transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";

  return (
    <main className="min-h-screen bg-linear-to-b from-slate-100 via-slate-50 to-white px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Navigation Bar */}
        <nav
          className="sticky top-3 z-40 mb-8 mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/85 p-1.5 text-sm font-semibold shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur"
          aria-label="Student navigation"
        >
          <Link to="/" className={navLink}>
            Home
          </Link>
          <Link to="/student/dashboard" className={navLink}>
            Dashboard
          </Link>
          <Link to="/scholarships" className={navLink}>
            Scholarships
          </Link>
          <Link
            to="/matching"
            aria-current="page"
            className="shrink-0 rounded-lg bg-blue-900 px-3.5 py-2 text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Matching
          </Link>
          <Link to="/saved-scholarships" className={navLink}>
            Saved Scholarships
          </Link>
        </nav>

        {/* Page Header */}
        <header className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 px-6 py-10 text-white shadow-[0_24px_48px_-24px_rgba(23,37,84,0.6)] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
            aria-hidden="true"
          />

          <div className="relative">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-blue-100 ring-1 ring-inset ring-white/20">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" aria-hidden="true" />
              Automated Engine
            </p>
            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
              Scholarship Eligibility Matching
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-blue-100">
              Real-time evaluation of available funding schemes against your academic profile metrics.
            </p>
          </div>
        </header>

        {/* Profile Metric Summary Bar */}
        <section className={`mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 ${cardShadow}`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Active Matching Profile</h2>
              {studentProfile ? (
                <dl className="mt-3 flex flex-wrap gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
                    <dt className="inline text-slate-500">CGPA: </dt>
                    <dd className="inline font-semibold text-slate-900">{studentProfile.cgpa || "N/A"}</dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
                    <dt className="inline text-slate-500">Level: </dt>
                    <dd className="inline font-semibold text-slate-900">{studentProfile.level || "N/A"}</dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
                    <dt className="inline text-slate-500">Field: </dt>
                    <dd className="inline font-semibold text-slate-900">{studentProfile.courseOfStudy || "N/A"}</dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
                    <dt className="inline text-slate-500">State: </dt>
                    <dd className="inline font-semibold text-slate-900">{studentProfile.stateOfOrigin || "N/A"}</dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200">
                  Profile data incomplete. Matches are calculated using default fallbacks.
                </p>
              )}
            </div>

            <Link
              to="/student/profile"
              className="w-fit shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-900 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Update Profile Details
            </Link>
          </div>

          {/* Filter Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
            <span className="mr-2 text-sm font-medium text-slate-500">
              Status Filter:
            </span>

{/* All evaluate button */}
            <button
              type="button"
              onClick={() => setMatchFilter("all")}
              aria-pressed={matchFilter === "all"}
              className={`${pillBase} ${
                matchFilter === "all"
                  ? "bg-slate-900 text-white ring-slate-900"
                  : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              All Evaluated ({evaluatedScholarships.length})
            </button>

 {/* eligible button */}
            <button
              type="button"
              onClick={() => setMatchFilter("eligible")}
              aria-pressed={matchFilter === "eligible"}
              className={`${pillBase} ${
                matchFilter === "eligible"
                  ? "bg-emerald-700 text-white ring-emerald-700"
                  : "bg-emerald-50 text-emerald-800 ring-emerald-200 hover:bg-emerald-100"
              }`}
            >
              Eligible Only
            </button>

  {/* Not eligible button */}
            <button
              type="button"
              onClick={() => setMatchFilter("notEligible")}
              aria-pressed={matchFilter === "notEligible"}
              className={`${pillBase} ${
                matchFilter === "notEligible"
                  ? "bg-amber-700 text-white ring-amber-700"
                  : "bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100"
              }`}
            >
              Not Eligible
            </button>
          </div>
        </section>

        {/* Results Grid */}
        <section className="mt-8">
          {loading ? (
            <div className={`flex items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-16 text-center ${cardShadow}`}>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-600">
                Running eligibility matching engine...
              </p>
            </div>
          ) : error ? (
            <div className={`rounded-2xl border border-red-200 bg-white p-10 text-center ${cardShadow}`}>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5M12 16.5v.01" />
                </svg>
              </div>
              <p className="mt-4 text-sm text-red-700" role="alert">{error}</p>

    {/* retry button */}
              <button
                type="button"
                onClick={loadMatchingData}
                className="mt-5 rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                Retry
              </button>
            </div>
          ) : displayedScholarships.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
              <h2 className="text-lg font-bold text-slate-900">
                No Opportunities Match Selected Filter
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Try clearing active filters or updating your student profile details.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedScholarships.map((scheme) => {
                const isEligible = scheme.matchStatus === "ELIGIBLE";
                const metCount = scheme.criteria.filter((item) => item.passed).length;

                return (
                  <article
                    key={scheme._id}
                    className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_36px_-14px_rgba(30,58,138,0.28)] ${cardShadow}`}
                  >
                    <span
                      className={`absolute inset-x-0 top-0 h-1 ${
                        isEligible
                          ? "bg-linear-to-r from-emerald-600 to-emerald-400"
                          : "bg-linear-to-r from-red-500 to-red-300"
                      }`}
                      aria-hidden="true"
                    />

                    <div>
                      {/* Match Status Header */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
                            isEligible
                              ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                              : "bg-red-50 text-red-800 ring-red-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${isEligible ? "bg-emerald-500" : "bg-red-500"}`}
                            aria-hidden="true"
                          />
                          {isEligible ? "Eligible" : "Not eligible"}
                        </span>
                        <span className="truncate rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                          {scheme.providerType || "Verified Scheme"}
                        </span>
                      </div>

                      <h2 className="mt-4 text-lg font-bold leading-snug text-slate-900 line-clamp-2">
                        {scheme.name || scheme.title}
                      </h2>
                      <p className="mt-1 text-sm font-semibold text-blue-900">
                        {scheme.provider || scheme.sponsor}
                      </p>

                      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 text-xs">
                        <h3 className="font-bold text-slate-900">Requirements</h3>
                        {Array.isArray(scheme.additionalRequirements) && scheme.additionalRequirements.length > 0 ? (
                          <ul className="mt-2 list-disc space-y-1.5 pl-4 leading-relaxed text-slate-600 marker:text-blue-400">
                            {scheme.additionalRequirements.map((requirement, index) => (
                              <li key={`${scheme._id}-requirement-${index}`}>{requirement}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 text-slate-500">No additional requirements listed.</p>
                        )}
                      </div>

                      {/* Criteria Evaluation List */}
                      <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs ring-1 ring-inset ring-slate-100">
                        {scheme.criteria.length === 0 ? (
                          <p className="text-slate-500">Open to all academic profiles.</p>
                        ) : (
                          <>
                            <div className="mb-3 flex gap-1" aria-hidden="true">
                              {scheme.criteria.map((item, i) => (
                                <span
                                  key={i}
                                  className={`h-1.5 flex-1 rounded-full ${item.passed ? "bg-emerald-500" : "bg-red-300"}`}
                                />
                              ))}
                            </div>
                            <div className="space-y-2.5">
                              {scheme.criteria.map((item, i) => (
                                <div key={i} className="flex items-start justify-between gap-3">
                                  <span className="text-slate-600">{item.label}</span>
                                  <span
                                    className={`shrink-0 font-semibold ${
                                      item.passed ? "text-emerald-700" : "text-red-700"
                                    }`}
                                  >
                                    {item.passed ? "✓ Met" : "✕ Unmet"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-4">
                      <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                        <span>Deadline:</span>
                        <span className="font-semibold text-slate-900">
                          {formatDate(scheme.applicationDeadline)}
                        </span>
                      </div>

                      <Link
                        to={`/scholarships/${scheme._id}`}
                        className="block w-full rounded-lg bg-blue-900 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                      >
                        Inspect Full Match Breakdown
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
