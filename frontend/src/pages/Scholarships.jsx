import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { apiRequest, authRequest } from "../services/api.js";

function formatDate(value) {
  if (!value) return "No deadline specified";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default function Scholarships() {
  const { token } = useAuth();

  // Core Data States
  const [scholarships, setScholarships] = useState([]);
  const [studentProfile, setStudentProfile] = useState(null);
  const [matchResults, setMatchResults] = useState({});
  const [savedIds, setSavedIds] = useState(new Set());
  const [savedRecords, setSavedRecords] = useState({});
  const [savingId, setSavingId] = useState(null);

  // UI States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [courseCategory, setCourseCategory] = useState("");
  const [eligibilityFilter, setEligibilityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Load Scholarships & Student Profile
  const loadDirectoryData = useCallback(async () => {
    setLoading(true);
    setError("");
    setMatchResults({});

    try {
      const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
      const levelParam = level ? `&level=${encodeURIComponent(level)}` : "";
      const categoryParam = courseCategory
        ? `&courseCategory=${encodeURIComponent(courseCategory)}`
        : "";

      // Fetch from your route: /scholarships or /scholarships/search
      const directoryQuery = token && (search || level || courseCategory)
        ? `/scholarships/search?page=${page}&limit=9${searchParam}${levelParam}${categoryParam}`
        : `/scholarships?page=${page}&limit=9${searchParam}${levelParam}${categoryParam}`;

      const requests = [
        token
          ? authRequest(directoryQuery, token)
          : apiRequest(directoryQuery),
      ];
      if (token) {
        requests.push(authRequest("/student/profile", token));
        requests.push(authRequest("/saved-scholarships", token));
        requests.push(authRequest("/match-scholarships", token));
      }
      const [scholarshipsRes, profileRes, savedRes, matchingRes] = await Promise.allSettled(requests);

      if (scholarshipsRes.status === "fulfilled") {
        const resData = scholarshipsRes.value;
        setScholarships(resData.data || resData.scholarships || (Array.isArray(resData) ? resData : []));
        setTotalPages(resData.pages || resData.totalPages || 1);
        setTotalCount(resData.total || resData.count || 0);
      } else {
        throw new Error(scholarshipsRes.reason?.message || "Failed to fetch scholarships.");
      }

      if (profileRes?.status === "fulfilled") {
        setStudentProfile(profileRes.value.data || profileRes.value || null);
      }
      if (savedRes?.status === "fulfilled") {
        const records = savedRes.value.data || [];
        const nextRecords = {};
        records.forEach((record) => {
          const scholarshipId = record.scholarship?._id || record.scholarship;
          if (scholarshipId) nextRecords[scholarshipId] = record._id;
        });
        setSavedRecords(nextRecords);
        setSavedIds(new Set(Object.keys(nextRecords)));
      }
      if (matchingRes?.status === "fulfilled") {
        const matches = matchingRes.value.data || [];
        const nextMatchResults = {};
        matches.forEach((match) => {
          if (match.scholarship?._id) {
            nextMatchResults[match.scholarship._id] = match.matchResult;
          }
        });
        setMatchResults(nextMatchResults);
      } else if (token) {
        throw new Error(
          matchingRes?.reason?.message || "Unable to calculate scholarship matches."
        );
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to load scholarship directory.");
    } finally {
      setLoading(false);
    }
  }, [token, page, search, level, courseCategory]);

  useEffect(() => {
    void Promise.resolve().then(loadDirectoryData);
  }, [loadDirectoryData]);

  // Eligibility Engine Check
  const getEligibilityStatus = (scholarship) => {
    if (!studentProfile) return { isEligible: true, reason: "Profile details pending" };
    const matchResult = matchResults[scholarship._id];

    if (!matchResult) {
      return { isEligible: false, reason: "Matching result unavailable" };
    }

    return {
      isEligible: matchResult.status === "ELIGIBLE",
      reason: matchResult.summary || "Eligibility evaluated by the matching engine",
    };
  };

  // Toggle Bookmark in Local State
  const handleToggleSave = async (scholarshipId) => {
    if (!token) return;
    setSavingId(scholarshipId);
    try {
      const savedRecordId = savedRecords[scholarshipId];
      if (savedRecordId) {
        await authRequest(`/saved-scholarships/${savedRecordId}`, token, { method: "DELETE" });
        setSavedRecords((current) => {
          const next = { ...current };
          delete next[scholarshipId];
          return next;
        });
        setSavedIds((current) => {
          const next = new Set(current);
          next.delete(scholarshipId);
          return next;
        });
      } else {
        const response = await authRequest("/saved-scholarships", token, {
          method: "POST",
          body: JSON.stringify({ scholarship: scholarshipId }),
        });
        const recordId = response.data?._id;
        setSavedRecords((current) => ({ ...current, [scholarshipId]: recordId }));
        setSavedIds((current) => new Set(current).add(scholarshipId));
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to update saved scholarships.");
    } finally {
      setSavingId(null);
    }
  };

  // Search Submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadDirectoryData();
  };

  // Eligibility Filtering (eligible scholarships are listed first)
  const displayedScholarships = scholarships
    .filter((scholarship) => {
      if (eligibilityFilter === "all") return true;
      const { isEligible } = getEligibilityStatus(scholarship);
      return eligibilityFilter === "eligible" ? isEligible : !isEligible;
    })
    .sort(
      (a, b) =>
        Number(getEligibilityStatus(b).isEligible) -
        Number(getEligibilityStatus(a).isEligible)
    );

  const navLink =
    "shrink-0 rounded-lg px-3.5 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";

  const fieldLabel = "block text-sm font-medium text-slate-700";
  const fieldControl =
    "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-900/10";

  const cardShadow =
    "shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]";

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
          <Link
            to="/scholarships"
            aria-current="page"
            className="shrink-0 rounded-lg bg-blue-900 px-3.5 py-2 text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Scholarships
          </Link>
          <Link to="/matching" className={navLink}>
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
              Discovery
            </p>
            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
              Scholarship Directory
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-blue-100">
              Explore authentic educational funding schemes in Nigeria, check match criteria, and bookmark opportunities.
            </p>
          </div>
        </header>

        {/* Filters & Search */}
        <section className={`mt-8 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 ${cardShadow}`}>
          <form
            onSubmit={handleSearchSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <label htmlFor="search-input" className={fieldLabel}>
                Search Directory
              </label>
              <input
                id="search-input"
                type="text"
                placeholder="Scheme, provider, or keyword..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className={fieldControl}
              />
            </div>

            <div>
              <label htmlFor="level-select" className={fieldLabel}>
                Academic Level
              </label>
              <select
                id="level-select"
                value={level}
                onChange={(e) => {
                  setLevel(e.target.value);
                  setPage(1);
                }}
                className={`${fieldControl} font-medium text-slate-700`}
              >
                <option value="">All Levels</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="100 Level">100 Level</option>
                <option value="200 Level">200 Level</option>
                <option value="300 Level">300 Level</option>
                <option value="400 Level">400 Level</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>

            <div>
              <label htmlFor="category-select" className={fieldLabel}>
                Course Discipline
              </label>
              <select
                id="category-select"
                value={courseCategory}
                onChange={(e) => {
                  setCourseCategory(e.target.value);
                  setPage(1);
                }}
                className={`${fieldControl} font-medium text-slate-700`}
              >
                <option value="">All Disciplines</option>
                <option value="STEM">STEM / Engineering</option>
                <option value="Medicine">Medicine / Health</option>
                <option value="Sciences">Sciences</option>
                <option value="Arts">Arts & Humanities</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                Apply Filters
              </button>
            </div>
          </form>

          {/* Eligibility Filter Pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
            <span className="mr-2 text-sm font-medium text-slate-500">
              Filter Eligibility:
            </span>
            <button
              type="button"
              onClick={() => setEligibilityFilter("all")}
              aria-pressed={eligibilityFilter === "all"}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ring-1 ring-inset transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                eligibilityFilter === "all"
                  ? "bg-slate-900 text-white ring-slate-900"
                  : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              All Opportunities
            </button>
            <button
              type="button"
              onClick={() => setEligibilityFilter("eligible")}
              aria-pressed={eligibilityFilter === "eligible"}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ring-1 ring-inset transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                eligibilityFilter === "eligible"
                  ? "bg-emerald-700 text-white ring-emerald-700"
                  : "bg-emerald-50 text-emerald-800 ring-emerald-200 hover:bg-emerald-100"
              }`}
            >
              Eligible Only
            </button>
            <button
              type="button"
              onClick={() => setEligibilityFilter("ineligible")}
              aria-pressed={eligibilityFilter === "ineligible"}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ring-1 ring-inset transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                eligibilityFilter === "ineligible"
                  ? "bg-amber-700 text-white ring-amber-700"
                  : "bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100"
              }`}
            >
              Non-Eligible
            </button>
          </div>
        </section>

        {/* Directory List */}
        <section className="mt-8">
          {loading ? (
            <div className={`flex items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-16 text-center ${cardShadow}`}>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-600">
                Loading available scholarships...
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
              <button
                type="button"
                onClick={loadDirectoryData}
                className="mt-5 rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                Retry
              </button>
            </div>
          ) : displayedScholarships.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
              <h2 className="text-lg font-bold text-slate-900">
                No Scholarships Match Your View
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Try switching the eligibility filter or clearing active search terms.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between text-sm text-slate-500">
                <span>
                  Showing {displayedScholarships.length} of {totalCount || displayedScholarships.length} scholarships
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {displayedScholarships.map((scholarship) => {
                  const { isEligible, reason } = getEligibilityStatus(scholarship);
                  const isSaved = savedIds.has(scholarship._id);

                  return (
                    <article
                      key={scholarship._id}
                      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_36px_-14px_rgba(30,58,138,0.28)] ${cardShadow}`}
                    >
                      <span
                        className={`absolute inset-x-0 top-0 h-1 ${
                          isEligible
                            ? "bg-linear-to-r from-emerald-600 to-emerald-400"
                            : "bg-linear-to-r from-amber-500 to-amber-300"
                        }`}
                        aria-hidden="true"
                      />

                      <div>
                        {/* Status Badges */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                              isEligible
                                ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                                : "bg-amber-50 text-amber-800 ring-amber-200"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${isEligible ? "bg-emerald-500" : "bg-amber-500"}`}
                              aria-hidden="true"
                            />
                            {isEligible ? "Eligible" : "Non-Eligible"}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleToggleSave(scholarship._id)}
                            disabled={savingId === scholarship._id || !token}
                            title={isSaved ? "Saved" : "Save scholarship"}
                            aria-label={isSaved ? "Saved" : "Save scholarship"}
                            aria-pressed={isSaved}
                            className={`rounded-lg p-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50 ${
                              isSaved
                                ? "bg-blue-50 text-blue-900 hover:bg-blue-100"
                                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            }`}
                          >
                            <svg
                              className="h-5 w-5"
                              fill={isSaved ? "currentColor" : "none"}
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
                        </div>

                        {/* Details */}
                        <h2 className="mt-4 text-lg font-bold leading-snug text-slate-900 line-clamp-2">
                          {scholarship.name || scholarship.title}
                        </h2>
                        <p className="mt-1 text-sm font-semibold text-blue-900">
                          {scholarship.provider || scholarship.sponsor}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">
                          {scholarship.description}
                        </p>

                        {/* Match Status summary */}
                        <div
                          className={`mt-4 rounded-xl border-l-4 p-3 text-xs leading-relaxed text-slate-600 ${
                            isEligible
                              ? "border-emerald-400 bg-emerald-50/60"
                              : "border-amber-400 bg-amber-50/60"
                          }`}
                        >
                          <span className="font-semibold text-slate-800">Match Status: </span>
                          <span>{reason}</span>
                        </div>
                      </div>

                      {/* Footer Link pointing to GET /scholarships/:id */}
                      <div className="mt-6 border-t border-slate-100 pt-4">
                        <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                          <span>Deadline:</span>
                          <span className="font-semibold text-slate-900">
                            {formatDate(scholarship.applicationDeadline)}
                          </span>
                        </div>

                        <Link
                          to={`/scholarships/${scholarship._id}`}
                          className="block w-full rounded-lg bg-blue-900 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                        >
                          View Details & Apply
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-between border-t border-slate-200 pt-6">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white"
                  >
                    Previous
                  </button>
                  <span className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}
                    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
