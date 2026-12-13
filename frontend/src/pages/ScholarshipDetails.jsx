import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { apiRequest, authRequest } from "../services/api.js";

function formatDate(value) {
  if (!value) return "No deadline specified";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "full",
  }).format(new Date(value));
}

const undergraduateLevels = new Set([
  "100 level",
  "200 level",
  "300 level",
  "400 level",
  "500 level",
  "600 level",
]);

export default function ScholarshipDetails() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  // Core Data States
  const [scholarship, setScholarship] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [savedRecordId, setSavedRecordId] = useState(null);

  // UI States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Fetch Scholarship & Student Profile Data
  const loadDetails = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError("");

    try {
      const requests = [apiRequest(`/scholarships/${id}`)];
      if (token) {
        requests.push(authRequest("/student/profile", token));
        requests.push(authRequest("/saved-scholarships", token));
      }
      const [scholarshipRes, profileRes, savedRes] = await Promise.allSettled(requests);

      if (scholarshipRes.status === "fulfilled") {
        const resData = scholarshipRes.value;
        setScholarship(resData.data || resData.scholarship || resData);
      } else {
        throw new Error(
          scholarshipRes.reason?.message || "Failed to load scholarship details."
        );
      }

      if (profileRes?.status === "fulfilled") {
        setStudentProfile(profileRes.value.data || profileRes.value || null);
      }
      if (savedRes?.status === "fulfilled") {
        const savedItems = savedRes.value.data || [];
        const saved = savedItems.find((item) => (item.scholarship?._id || item.scholarship) === id);
        setIsSaved(Boolean(saved));
        setSavedRecordId(saved?._id || null);
      }
    } catch (err) {
      setError(err.message || "Unable to retrieve scholarship details.");
    } finally {
      setLoading(false);
    }
  }, [token, id]);

  useEffect(() => {
    void Promise.resolve().then(loadDetails);
  }, [loadDetails]);

  // Eligibility Engine Breakdown
  const evaluateEligibility = () => {
    if (!scholarship) return { isEligible: false, checks: [] };
    if (!studentProfile) {
      return {
        isEligible: false,
        noProfile: true,
        checks: [
          {
            label: "Student Profile",
            status: false,
            detail: "Profile incomplete. Update your profile to calculate match score.",
          },
        ],
      };
    }

    const checks = [];

    // 1. CGPA Requirement
    if (scholarship.cgpa !== null && scholarship.cgpa !== undefined) {
      const passesCgpa = (studentProfile.cgpa || 0) >= scholarship.cgpa;
      checks.push({
        label: "Minimum CGPA",
        status: passesCgpa,
        detail: `Requires ${scholarship.cgpa} CGPA (Your CGPA: ${
          studentProfile.cgpa || "N/A"
        })`,
      });
    }

    // 2. Academic Level
    if (Array.isArray(scholarship.level) && scholarship.level.length > 0) {
      const passesLevel =
        studentProfile.level &&
        scholarship.level.some((level) => {
          const requiredLevel = level.trim().toLowerCase();
          const studentLevel = studentProfile.level.trim().toLowerCase();
          return (
            requiredLevel === studentLevel ||
            (requiredLevel === "undergraduate" && undergraduateLevels.has(studentLevel))
          );
        });
      checks.push({
        label: "Academic Level",
        status: passesLevel,
        detail: `Target level: ${scholarship.level.join(", ")} (Your level: ${
          studentProfile.level || "N/A"
        })`,
      });
    }

    // 3. Discipline / Category
    if (
      Array.isArray(scholarship.courseCategories) &&
      scholarship.courseCategories.length > 0
    ) {
      const passesCategory =
        studentProfile.courseCategory &&
        scholarship.courseCategories.some((category) => category.toLowerCase() === studentProfile.courseCategory.toLowerCase());
      checks.push({
        label: "Course Category",
        status: passesCategory,
        detail: `Required field: ${scholarship.courseCategories.join(", ")} (Your field: ${
          studentProfile.courseCategory || "N/A"
        })`,
      });
    }

    // 4. Course
    if (Array.isArray(scholarship.courses) && scholarship.courses.length > 0) {
      const studentCourse = studentProfile.courseOfStudy?.trim().toLowerCase();
      const passesCourse = Boolean(
        studentCourse &&
          scholarship.courses.some((course) => course.trim().toLowerCase() === studentCourse)
      );
      checks.push({
        label: "Course",
        status: passesCourse,
        detail: `Required course: ${scholarship.courses.join(", ")} (Your course: ${
          studentProfile.courseOfStudy || "N/A"
        })`,
      });
    }

    // 5. Institution
    if (Array.isArray(scholarship.institutionTypes) && scholarship.institutionTypes.length > 0) {
      const studentType = studentProfile.institutionType?.trim().toLowerCase();
      const ownership = studentProfile.institutionOwnership?.trim().toLowerCase();
      const passesInstitutionType = scholarship.institutionTypes.some((type) => {
        const requiredType = type.trim().toLowerCase();
        if (requiredType === "public university") return studentType === "university" && ownership === "public";
        if (requiredType === "private university") return studentType === "university" && ownership === "private";
        return requiredType === studentType;
      });
      checks.push({
        label: "Institution Type",
        status: passesInstitutionType,
        detail: `Required institution: ${scholarship.institutionTypes.join(", ")} (Your institution: ${
          studentProfile.institutionType || "N/A"
        })`,
      });
    }

    if (Array.isArray(scholarship.institutions) && scholarship.institutions.length > 0) {
      const studentInstitution = studentProfile.institutionName?.trim().toLowerCase();
      const passesInstitution = Boolean(
        studentInstitution &&
          scholarship.institutions.some((institution) => institution.trim().toLowerCase() === studentInstitution)
      );
      checks.push({
        label: "Institution",
        status: passesInstitution,
        detail: `Required institution: ${scholarship.institutions.join(", ")} (Your institution: ${
          studentProfile.institutionName || "N/A"
        })`,
      });
    }

    // 6. Academic status
    if (scholarship.fullTime === true) {
      const passesAcademicStatus = ["full-time", "fulltime"].includes(
        studentProfile.academicStatus?.trim().toLowerCase()
      );
      checks.push({
        label: "Academic Status",
        status: passesAcademicStatus,
        detail: `Required status: Full-time (Your status: ${studentProfile.academicStatus || "N/A"})`,
      });
    }

    // 7. State of Origin
    if (
      Array.isArray(scholarship.states) &&
      scholarship.states.length > 0
    ) {
      const passesState =
        studentProfile.stateOfOrigin &&
        scholarship.states.some((state) => state.toLowerCase() === studentProfile.stateOfOrigin.toLowerCase());
      checks.push({
        label: "State of Origin",
        status: passesState,
        detail: `Restricted to ${scholarship.states.join(", ")} (Your state: ${
          studentProfile.stateOfOrigin || "N/A"
        })`,
      });
    }

    const overallEligible =
      checks.length === 0 || checks.every((check) => check.status);

    return { isEligible: overallEligible, checks };
  };

  // Bookmark Toggle
  const handleToggleSave = async () => {
    if (!token || !scholarship) return;
    setSaving(true);
    try {
      if (savedRecordId) {
        await authRequest(`/saved-scholarships/${savedRecordId}`, token, { method: "DELETE" });
        setSavedRecordId(null);
        setIsSaved(false);
      } else {
        const response = await authRequest("/saved-scholarships", token, {
          method: "POST",
          body: JSON.stringify({ scholarship: scholarship._id }),
        });
        setSavedRecordId(response.data?._id || null);
        setIsSaved(true);
      }
    } catch (requestError) {
      setError(requestError.message || "Unable to update saved scholarships.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-linear-to-b from-slate-100 to-slate-50 px-4 py-16">
        <div className="mx-auto flex max-w-4xl items-center justify-center gap-3 text-center">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-600">
            Fetching scholarship details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !scholarship) {
    return (
      <main className="flex min-h-screen items-center bg-linear-to-b from-slate-100 to-slate-50 px-4 py-16">
        <div className="mx-auto w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-[0_16px_40px_-16px_rgba(15,23,42,0.2)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16.5v.01" />
            </svg>
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Scholarship Not Found</h1>
          <p className="mt-3 text-sm text-red-700" role="alert">{error || "Record missing."}</p>
          <button
            type="button"
            onClick={() => navigate("/scholarships")}
            className="mt-6 rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Back to Directory
          </button>
        </div>
      </main>
    );
  }

  const { isEligible, noProfile, checks } = evaluateEligibility();

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2";
  const navLink =
    "shrink-0 rounded-lg px-3.5 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";
  const cardShadow =
    "shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]";
  const sectionTitle = "text-base font-bold text-slate-900";
  const metCount = checks.filter((check) => check.status).length;

  return (
    <main className="min-h-screen bg-linear-to-b from-slate-100 via-slate-50 to-white px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Navigation Bar */}
        <nav
          className="sticky top-3 z-40 mb-6 mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/85 p-1.5 text-sm font-semibold shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur"
          aria-label="Student navigation"
        >
          <Link to="/" className={navLink}>
            Home
          </Link>
          <Link to="/scholarships" className={navLink}>
            Directory
          </Link>
          <span
            aria-current="page"
            className="shrink-0 rounded-lg bg-blue-900 px-3.5 py-2 text-white shadow-sm"
          >
            Details
          </span>
        </nav>

        {/* Back Link */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className={`mb-5 inline-flex items-center rounded-md px-1 text-sm font-semibold text-slate-500 transition hover:text-blue-900 ${focusRing}`}
        >
          ← Back to directory
        </button>

        {/* Title Header */}
        <header className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 px-6 py-8 text-white shadow-[0_24px_48px_-24px_rgba(23,37,84,0.6)] sm:px-10 sm:py-10">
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

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                    scholarship.isVerified
                      ? "bg-emerald-400/15 text-emerald-100 ring-emerald-300/40"
                      : "bg-amber-400/15 text-amber-100 ring-amber-300/40"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${scholarship.isVerified ? "bg-emerald-300" : "bg-amber-300"}`}
                    aria-hidden="true"
                  />
                  {scholarship.isVerified ? "Verified Scheme" : "Pending Audit"}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 ring-1 ring-inset ring-white/20">
                  {scholarship.providerType || "Corporate Scheme"}
                </span>
              </div>

              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                {scholarship.name || scholarship.title}
              </h1>
              <p className="mt-2 text-base font-medium text-blue-100">
                Sponsor: {scholarship.provider || scholarship.sponsor}
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleSave}
              disabled={saving || !token}
              aria-pressed={isSaved}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-900 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSaved
                  ? "bg-white text-blue-950 shadow-sm hover:bg-blue-50"
                  : "border border-white/30 text-white hover:bg-white/10"
              }`}
            >
              <svg
                className="h-4 w-4"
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
              {isSaved ? "Saved" : "Save Opportunity"}
            </button>
          </div>
        </header>

        {/* Overview + key facts */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <article className={`rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 ${cardShadow}`}>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-5 w-1 shrink-0 rounded-full bg-linear-to-b from-blue-900 to-sky-400" aria-hidden="true" />
                <h2 className={sectionTitle}>Overview & Description</h2>
              </div>
              <p className="mt-4 max-w-prose whitespace-pre-line text-sm leading-7 text-slate-700">
                {scholarship.description}
              </p>
            </article>

            <article className={`rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 ${cardShadow}`}>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-5 w-1 shrink-0 rounded-full bg-linear-to-b from-blue-900 to-sky-400" aria-hidden="true" />
                <h2 className={sectionTitle}>Requirements</h2>
              </div>
              {Array.isArray(scholarship.additionalRequirements) && scholarship.additionalRequirements.length > 0 ? (
                <ul className="mt-4 space-y-3 text-sm text-slate-700">
                  {scholarship.additionalRequirements.map((requirement, index) => (
                    <li key={`requirement-${index}`} className="flex gap-3 leading-relaxed">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">No additional requirements listed.</p>
              )}
            </article>
          </div>

          {/* Key Dates & Meta */}
          <aside className={`h-fit rounded-2xl border border-slate-200/80 bg-white p-6 ${cardShadow}`}>
            <dl className="divide-y divide-slate-100">
              <div className="flex items-start gap-3 pb-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-900" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3.5" y="5" width="17" height="15" rx="2" />
                    <path d="M3.5 10h17M8 3v4M16 3v4" />
                  </svg>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Application Deadline</dt>
                  <dd className="mt-0.5 text-sm font-bold leading-snug text-slate-900">
                    {formatDate(scholarship.applicationDeadline)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 py-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-900" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 5h7l9 9-6 6-9-9V5z" />
                    <circle cx="8" cy="9" r="1" />
                  </svg>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Course Category</dt>
                  <dd className="mt-0.5 text-sm font-bold leading-snug text-slate-900">
                    {scholarship.courseCategory || "All Disciplines"}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-900" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 9l10-5 10 5-10 5L2 9z" />
                    <path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
                  </svg>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Academic Level</dt>
                  <dd className="mt-0.5 text-sm font-bold leading-snug text-slate-900">
                    {scholarship.academicLevel || "Undergraduate"}
                  </dd>
                </div>
              </div>
            </dl>
          </aside>
        </div>

        {/* Match Breakdown Card */}
        <section className={`mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 ${cardShadow}`}>
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Eligibility Matching Engine
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Automated criteria evaluation against your student profile.
              </p>
            </div>

            <span
              className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
                isEligible
                  ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
                  : "bg-amber-50 text-amber-800 ring-amber-200"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isEligible ? "bg-emerald-500" : "bg-amber-500"}`}
                aria-hidden="true"
              />
              {isEligible ? "Fully Match" : "Criteria Mismatch"}
            </span>
          </div>

          {!noProfile && checks.length > 0 && (
            <div className="mt-5 flex gap-1" aria-hidden="true">
              {checks.map((check, index) => (
                <span
                  key={index}
                  className={`h-1.5 flex-1 rounded-full ${check.status ? "bg-emerald-500" : "bg-amber-400"}`}
                />
              ))}
            </div>
          )}

          <div className="mt-4 divide-y divide-slate-100">
            {noProfile ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                <p className="text-sm text-slate-600">
                  Complete your profile to see automated match criteria.
                </p>
                <Link
                  to="/student/profile"
                  className={`mt-4 inline-block rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 ${focusRing}`}
                >
                  Update Profile
                </Link>
              </div>
            ) : (
              checks.map((check, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between gap-4 py-4 text-sm"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        check.status ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                      }`}
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        {check.status ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
                      </svg>
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{check.label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{check.detail}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-bold ${
                      check.status ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {check.status ? "✓ Met" : "✕ Unmet"}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Action Links */}
          <div className="mt-6 border-t border-slate-100 pt-6">
            {scholarship.applicationUrl ? (
              <a
                href={scholarship.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`block w-full rounded-lg bg-blue-900 py-3.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 ${focusRing}`}
              >
                Apply on Official Portal ↗
              </a>
            ) : (
              <p className="rounded-xl bg-slate-50 px-4 py-4 text-center text-sm text-slate-500">
                Application link will open directly when released by the sponsor.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
