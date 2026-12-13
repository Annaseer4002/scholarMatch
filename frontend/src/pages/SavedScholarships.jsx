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

export default function SavedScholarships() {
  const { token } = useAuth();

  // Core Data & UI States
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  // Load Saved Scholarships from Backend
  const loadSavedScholarships = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await authRequest("/saved-scholarships", token);
      const items = response.data || response || [];
      setSavedItems(Array.isArray(items) ? items : []);
    } catch (requestError) {
      setError(
        requestError.message || "Unable to retrieve your saved scholarships."
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  const handleStatusChange = async (savedRecordId, status) => {
    if (!savedRecordId) return;
    setUpdatingId(savedRecordId);
    try {
      const response = await authRequest(`/saved-scholarships/${savedRecordId}`, token, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      const updated = response.data;
      setSavedItems((current) =>
        current.map((item) => (item._id === savedRecordId ? { ...item, ...updated } : item))
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to update application status.");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(loadSavedScholarships);
  }, [loadSavedScholarships]);

  // Remove Bookmark Handler
  const handleRemoveSaved = async (savedRecordId) => {
    if (!savedRecordId) {
      setError("This saved scholarship record is missing its identifier.");
      return;
    }

    setRemovingId(savedRecordId);

    try {
      await authRequest(`/saved-scholarships/${savedRecordId}`, token, {
        method: "DELETE",
      });

      setSavedItems((prev) =>
        prev.filter((item) => {
          return item._id !== savedRecordId;
        })
      );
    } catch (err) {
      alert(err.message || "Failed to remove saved scholarship.");
    } finally {
      setRemovingId(null);
    }
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2";
  const navLink =
    "shrink-0 rounded-lg px-3.5 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";
  const cardShadow =
    "shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]";

  const trackingStrip = (status) => {
    switch (status) {
      case "Applied":
        return "bg-gradient-to-r from-blue-700 to-sky-400";
      case "Not Applied":
        return "bg-gradient-to-r from-amber-500 to-amber-300";
      case "Closed":
        return "bg-gradient-to-r from-slate-500 to-slate-300";
      default:
        return "bg-gradient-to-r from-emerald-600 to-emerald-400";
    }
  };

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
          <Link to="/matching" className={navLink}>
            Matching
          </Link>
          <Link
            to="/saved-scholarships"
            aria-current="page"
            className={`shrink-0 rounded-lg bg-blue-900 px-3.5 py-2 text-white shadow-sm ${focusRing}`}
          >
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
              Student Bookmarks
            </p>
            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
              Saved Opportunities
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-blue-100">
              Keep track of bookmarked funding schemes and monitor upcoming application deadlines.
            </p>
          </div>
        </header>

        {/* Saved Items Section */}
        <section className="mt-8">
          {loading ? (
            <div className={`flex items-center justify-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-16 text-center ${cardShadow}`}>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-600">
                Loading bookmarked scholarships...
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
                onClick={loadSavedScholarships}
                className={`mt-5 rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 ${focusRing}`}
              >
                Retry
              </button>
            </div>
          ) : savedItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-900" aria-hidden="true">
                <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                  />
                </svg>
              </div>
              <h2 className="mt-5 text-lg font-bold text-slate-900">
                No Saved Scholarships Yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Browse the scholarship directory and save funding schemes you wish to track.
              </p>
              <Link
                to="/scholarships"
                className={`mt-6 inline-block rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 ${focusRing}`}
              >
                Explore Directory
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-4 text-sm text-slate-500">
                Total saved items:{" "}
                <span className="rounded-full bg-blue-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {savedItems.length}
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {savedItems.map((item) => {
                  // Normalize record whether populated object or raw reference
                  const scheme = item.scholarship && typeof item.scholarship === "object"
                    ? item.scholarship
                    : item;

                  const recordId = item._id;
                  const schemeId = scheme._id || item.scholarship;
                  const isVerified = scheme.isVerified ?? true;

                  return (
                    <article
                      key={recordId || schemeId}
                      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_36px_-14px_rgba(30,58,138,0.28)] ${cardShadow}`}
                    >
                      <span
                        className={`absolute inset-x-0 top-0 h-1 ${trackingStrip(item.status || "Saved")}`}
                        aria-hidden="true"
                      />

                      <div>
                        {/* Status Badge & Remove Button */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                              isVerified
                                ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                                : "bg-amber-50 text-amber-800 ring-amber-200"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${isVerified ? "bg-emerald-500" : "bg-amber-500"}`}
                              aria-hidden="true"
                            />
                            {isVerified
                              ? "Verified"
                              : "Pending Audit"}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRemoveSaved(recordId)}
                            disabled={removingId === recordId}
                            title="Remove from saved"
                            aria-label="Remove from saved"
                            className={`rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                          >
                            <svg
                              className="h-5 w-5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>

                        {/* Title & Provider */}
                        <h2 className="mt-4 text-lg font-bold leading-snug text-slate-900 line-clamp-2">
                          {scheme.name || scheme.title || "Scholarship Opportunity"}
                        </h2>
                        <p className="mt-1 text-sm font-semibold text-blue-900">
                          {scheme.provider || scheme.sponsor || "Official Sponsor"}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-slate-600 line-clamp-3">
                          {scheme.description || "No overview provided."}
                        </p>
                      </div>

                      {/* Footer Link */}
                      <div className="mt-6 border-t border-slate-100 pt-4">
                        <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                          <span>Deadline:</span>
                          <span className="font-semibold text-slate-900">
                            {formatDate(scheme.applicationDeadline)}
                          </span>
                        </div>
                        <label className="mb-4 block text-xs font-semibold text-slate-600">
                          Tracking status
                          <select
                            value={item.status || "Saved"}
                            onChange={(event) => handleStatusChange(recordId, event.target.value)}
                            disabled={updatingId === recordId}
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-slate-700 shadow-sm outline-none transition hover:border-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-900/10 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <option value="Saved">Saved</option>
                            <option value="Applied">Applied</option>
                            <option value="Not Applied">Not Applied</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </label>

                        <Link
                          to={`/scholarships/${schemeId}`}
                          className={`block w-full rounded-lg bg-blue-900 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 ${focusRing}`}
                        >
                          View Details & Match Breakdown
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
