import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { authRequest } from "../services/api.js";

function formatDate(value) {
  if (!value) return "Not available";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(new Date(value));
}

function StatCard({ label, value, detail }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_32px_-12px_rgba(30,58,138,0.25)]">
      <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-blue-900 via-blue-600 to-sky-400" aria-hidden="true" />
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1.5 text-xs text-slate-500">{detail}</p>
    </article>
  );
}

export default function StudentDashboard() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const response = await authRequest("/studentDashboard", token);
      setDashboard(response.data);
    } catch (requestError) {
      if (
        requestError.status === 404 ||
        requestError.message === "Student profile not found"
      ) {
        navigate("/student/profile", { replace: true });
        return;
      }

      setDashboard(null);
      setError(requestError.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [navigate, token]);

  useEffect(() => {
    void Promise.resolve().then(loadDashboard);
  }, [loadDashboard]);

  if (loading) {
    return (
      <main className="min-h-screen bg-linear-to-b from-slate-100 to-slate-50 px-4 py-16">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-600">Loading your dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center bg-linear-to-b from-slate-100 to-slate-50 px-4 py-16">
        <section className="mx-auto w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-[0_16px_40px_-16px_rgba(15,23,42,0.2)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16.5v.01" />
            </svg>
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Dashboard unavailable</h1>
          <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>
          <button
            type="button"
            onClick={loadDashboard}
            className="mt-6 rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  const { student, stats, recentSavedScholarships } = dashboard;

  const navLink =
    "rounded-lg px-3.5 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";

  return (
    <main className="min-h-screen bg-linear-to-b from-slate-100 via-slate-50 to-white px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <nav
          className="sticky top-3 z-40 mb-8 mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/85 p-1.5 text-sm font-semibold shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur"
          aria-label="Student navigation"
        >
          <Link to="/" className={`shrink-0 ${navLink}`}>Home</Link>
          <Link to="/student/dashboard" aria-current="page" className="shrink-0 rounded-lg bg-blue-900 px-3.5 py-2 text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">Dashboard</Link>
          <Link to="/student/profile" className={`shrink-0 ${navLink}`}>Profile</Link>
          <Link to="/scholarships" className={`shrink-0 ${navLink}`}>Scholarships</Link>
          <Link to="/matching" className={`shrink-0 ${navLink}`}>Matching</Link>
          <Link to="/saved-scholarships" className={`shrink-0 ${navLink}`}>Saved scholarships</Link>
        </nav>

        <header className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 px-6 py-10 text-white shadow-[0_24px_48px_-24px_rgba(23,37,84,0.6)] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
            aria-hidden="true"
          />

          <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-blue-100 ring-1 ring-inset ring-white/20">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" aria-hidden="true" />
                Student dashboard
              </p>
              <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
                Welcome back, {student.firstName}
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-blue-100">Track your profile and saved scholarship opportunities.</p>
            </div>
            <Link
              to="/student/profile"
              className="inline-flex w-fit items-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-950 shadow-sm transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-900"
            >
              View profile
            </Link>
          </div>
        </header>

        <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Dashboard statistics">
          <StatCard
            label="Profile completion"
            value={`${stats.profileCompletionPercentage}%`}
            detail={stats.profileCompleted ? "Profile completed" : "Profile needs attention"}
          />
          <StatCard label="Saved scholarships" value={stats.savedScholarshipsCount} detail="Scholarships saved" />
          <StatCard label="Applied scholarships" value={stats.appliedScholarshipsCount} detail="Applications tracked" />
          <StatCard label="Academic status" value={student.academicStatus || "Not available"} detail={student.level || "Level not provided"} />
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.35fr]">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Student profile</h2>
                <p className="mt-1 text-sm text-slate-500">Your current academic details.</p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                  student.profileCompleted
                    ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                    : "bg-amber-50 text-amber-800 ring-amber-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${student.profileCompleted ? "bg-emerald-500" : "bg-amber-500"}`}
                  aria-hidden="true"
                />
                {student.profileCompleted ? "Complete" : "In progress"}
              </span>
            </div>

            <dl className="mt-6 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-100 bg-slate-50/60 text-sm">
              <div className="flex justify-between gap-4 px-4 py-3.5">
                <dt className="text-slate-500">Institution</dt>
                <dd className="text-right font-semibold text-slate-900">{student.institutionName}</dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3.5">
                <dt className="text-slate-500">Course</dt>
                <dd className="text-right font-semibold text-slate-900">{student.courseOfStudy}</dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3.5">
                <dt className="text-slate-500">CGPA</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {student.cgpa ?? "Not available"}{student.gradingScale ? ` / ${student.gradingScale}` : ""}
                </dd>
              </div>
              <div className="flex justify-between gap-4 px-4 py-3.5">
                <dt className="text-slate-500">State of study</dt>
                <dd className="text-right font-semibold text-slate-900">{student.stateOfStudy || "Not available"}</dd>
              </div>
            </dl>
          </article>

          <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] sm:p-7">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Recent saved scholarships</h2>
                <p className="mt-1 text-sm text-slate-500">Your latest saved opportunities.</p>
              </div>
              <Link to="/saved-scholarships" className="shrink-0 rounded-md text-sm font-semibold text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">View all</Link>
            </div>

            {recentSavedScholarships.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-sm text-slate-500">No saved scholarships yet.</p>
            ) : (
              <div className="mt-6 space-y-3">
                {recentSavedScholarships.map((savedScholarship) => (
                  <article
                    key={savedScholarship.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-blue-50/40 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-base font-bold text-white"
                        aria-hidden="true"
                      >
                        {(savedScholarship.scholarship.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-slate-900">{savedScholarship.scholarship.name}</h3>
                        <p className="mt-0.5 truncate text-sm text-slate-500">{savedScholarship.scholarship.provider}</p>
                        <p className="mt-0.5 text-xs text-slate-400">Saved {formatDate(savedScholarship.savedAt)}</p>
                      </div>
                    </div>
                    <span className="w-fit shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200">{savedScholarship.status}</span>
                  </article>
                ))}
              </div>
            )}
          </article>
        </section>
      </div>
    </main>
  );
}
