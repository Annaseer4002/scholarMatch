import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { apiRequest, authRequest } from "../services/api.js";

const PROFILE_PATH = "/student/profile";
const INSTITUTIONS_PATH = "/institutions";

const initialForm = {
  firstName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  stateOfOrigin: "",
  lga: "",
  nationality: "",
  disability: false,
  disabilityType: "",
  financialNeed: false,
  institutionName: "",
  institutionType: "",
  institutionOwnership: "",
  courseOfStudy: "",
  courseCategory: "",
  level: "",
  yearOfStudy: "",
  cgpa: "",
  gradingScale: "",
  academicStatus: "",
  admissionStatus: "",
  stateOfStudy: "",
  lgaOfStudy: "",
  hostCommunity: "",
  isIndigene: false,
  specialCategories: "",
  additionalInformation: "",
};

const requiredFields = [
  ["firstName", "First name"],
  ["lastName", "Last name"],
  ["institutionName", "Institution name"],
  ["institutionType", "Institution type"],
  ["courseOfStudy", "Course of study"],
  ["level", "Level of study"],
];

function formFromProfile(profile) {
  return Object.keys(initialForm).reduce((form, field) => {
    const value = profile[field];
    if (field === "dateOfBirth" && value) {
      form[field] = new Date(value).toISOString().slice(0, 10);
    } else if (field === "specialCategories") {
      form[field] = Array.isArray(value) ? value.join(", ") : "";
    } else if (typeof initialForm[field] === "boolean") {
      form[field] = Boolean(value);
    } else {
      form[field] = value ?? initialForm[field];
    }
    return form;
  }, {});
}

function Section({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] sm:p-8">
      <div className="flex items-start gap-3 border-b border-slate-100 pb-5">
        <span className="mt-1 h-6 w-1 shrink-0 rounded-full bg-linear-to-b from-blue-900 to-sky-400" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
        </div>
      </div>
      <div className="mt-6 grid gap-x-6 gap-y-5 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({ label, required, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}{required && <span className="text-red-600"> *</span>}
      </span>
      {children}
    </label>
  );
}

const inputClassName =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-900/10 aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:ring-red-100";

function SelectField({ label, name, value, onChange, options, required, error }) {
  return (
    <Field label={label} required={required}>
      <select name={name} className={`${inputClassName} ${error ? "border-red-500" : ""}`} value={value} onChange={onChange} aria-invalid={Boolean(error)}>
        <option value="">Select an option</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </Field>
  );
}

function getDateSixteenYearsAgo() {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 16);
  return date.toISOString().slice(0, 10);
}

function CheckboxField({ label, name, checked, onChange, className = "" }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition hover:border-blue-300 hover:bg-blue-50/40 ${
      checked ? "border-blue-300 bg-blue-50/60 text-blue-950" : "border-slate-200 bg-white text-slate-700"
    } ${className}`}>
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 text-blue-900 focus:ring-2 focus:ring-blue-900 focus:ring-offset-1"
      />
      {label}
    </label>
  );
}

export default function StudentProfile() {
  const { token } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [hasProfile, setHasProfile] = useState(false);
  const [completion, setCompletion] = useState(null);
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [universitiesLoading, setUniversitiesLoading] = useState(true);
  const [universitiesError, setUniversitiesError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const loadProfile = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");

    try {
      const response = await authRequest(PROFILE_PATH, token);
      setForm(formFromProfile(response.data));
      setHasProfile(true);
      setCompletion(response.data.profileCompletionPercentage ?? null);
    } catch (requestError) {
      if (
        requestError.status === 404 ||
        requestError.message === "Student profile not found"
      ) {
        setHasProfile(false);
        setCompletion(null);
      } else {
        setError(requestError.message || "Unable to load your profile.");
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void Promise.resolve().then(loadProfile);
  }, [loadProfile]);

  useEffect(() => {
    let active = true;

    async function loadUniversities() {
      try {
        const response = await apiRequest(INSTITUTIONS_PATH);
        if (active) {
          setUniversities(
            response.data.filter((institution) => institution.institutionType === "University"),
          );
        }
      } catch (requestError) {
        if (active) setUniversitiesError(requestError.message || "Unable to load universities.");
      } finally {
        if (active) setUniversitiesLoading(false);
      }
    }

    void loadUniversities();
    return () => {
      active = false;
    };
  }, []);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setFieldErrors((current) => ({ ...current, [name]: "" }));
    setError("");
    setSuccess("");
  }

  function updateInstitution(event) {
    const institution = universities.find((item) => item.name === event.target.value);
    setForm((current) => ({
      ...current,
      institutionName: event.target.value,
      ...(institution
        ? {
            institutionType: institution.institutionType,
            institutionOwnership:
              institution.ownership === "Private"
                ? "Private"
                : ["Federal", "State"].includes(institution.ownership)
                  ? "Public"
                  : current.institutionOwnership,
          }
        : { institutionType: "", institutionOwnership: "" }),
    }));
    setFieldErrors((current) => ({ ...current, institutionName: "", institutionType: "" }));
    setError("");
    setSuccess("");
  }

  function buildPayload() {
    const payload = { ...form };
    ["yearOfStudy", "cgpa", "gradingScale"].forEach((field) => {
      payload[field] = payload[field] === "" ? undefined : Number(payload[field]);
    });
    payload.specialCategories = form.specialCategories
      .split(",")
      .map((category) => category.trim())
      .filter(Boolean);
    if (!form.disability) payload.disabilityType = "";
    return payload;
  }

  async function saveProfile(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const nextFieldErrors = {};
    requiredFields.forEach(([field, label]) => {
      if (!String(form[field]).trim()) nextFieldErrors[field] = `${label} is required.`;
    });
    if (form.dateOfBirth) {
      const minimumDate = getDateSixteenYearsAgo();
      if (form.dateOfBirth > minimumDate) {
        nextFieldErrors.dateOfBirth = "You must be at least 16 years old.";
      }
    }
    if (form.cgpa !== "" && Number(form.cgpa) < 0) {
      nextFieldErrors.cgpa = "CGPA cannot be negative.";
    }
    if (form.gradingScale !== "" && Number(form.gradingScale) < 1) {
      nextFieldErrors.gradingScale = "Grading scale must be at least 1.";
    }
    if (form.cgpa !== "" && form.gradingScale !== "" && Number(form.cgpa) > Number(form.gradingScale)) {
      nextFieldErrors.cgpa = "CGPA cannot be greater than the grading scale.";
    }
    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const response = await authRequest(PROFILE_PATH, token, {
        method: hasProfile ? "PUT" : "POST",
        body: JSON.stringify(buildPayload()),
      });
      setForm(formFromProfile(response.data));
      setHasProfile(true);
      setCompletion(response.data.profileCompletionPercentage ?? null);
      setSuccess(response.message || "Student profile saved successfully.");
    } catch (requestError) {
      setError(requestError.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-linear-to-b from-slate-100 to-slate-50 px-4 py-16">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-600">Loading your profile...</p>
        </div>
      </main>
    );
  }

  if (error && !hasProfile) {
    return (
      <main className="flex min-h-screen items-center bg-linear-to-b from-slate-100 to-slate-50 px-4 py-16">
        <section className="mx-auto w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-[0_16px_40px_-16px_rgba(15,23,42,0.2)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5M12 16.5v.01" />
            </svg>
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Profile unavailable</h1>
          <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>
          <button type="button" onClick={loadProfile} className="mt-6 rounded-lg bg-blue-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">Try again</button>
        </section>
      </main>
    );
  }

  const navLink =
    "shrink-0 rounded-lg px-3.5 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";

  const fieldError = "mt-1.5 text-xs font-medium text-red-600";

  return (
    <main className="min-h-screen bg-linear-to-b from-slate-100 via-slate-50 to-white px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <nav className="sticky top-3 z-40 mb-8 mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/85 p-1.5 text-sm font-semibold shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur" aria-label="Student navigation">
          <Link to="/" className={navLink}>Home</Link>
          <Link to="/student/dashboard" className={navLink}>Dashboard</Link>
          <Link to="/student/profile" aria-current="page" className="shrink-0 rounded-lg bg-blue-900 px-3.5 py-2 text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">Profile</Link>
          <Link to="/scholarships" className={navLink}>Scholarships</Link>
          <Link to="/matching" className={navLink}>Matching</Link>
          <Link to="/saved-scholarships" className={navLink}>Saved scholarships</Link>
        </nav>

        <header className="relative mb-8 overflow-hidden rounded-3xl bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 px-6 py-10 text-white shadow-[0_24px_48px_-24px_rgba(23,37,84,0.6)] sm:px-10 sm:py-12">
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

          <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-blue-100 ring-1 ring-inset ring-white/20">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" aria-hidden="true" />
                Student profile
              </p>
              <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">{hasProfile ? "Your academic profile" : "Create your student profile"}</h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-blue-100">Keep your details up to date to improve your scholarship matches.</p>
            </div>
            {completion !== null && (
              <div className="w-full shrink-0 rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-inset ring-white/20 sm:w-64">
                <p className="text-sm font-semibold text-white">Profile completion: {completion}%</p>
                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"
                  role="progressbar"
                  aria-valuenow={Math.max(0, Math.min(100, Number(completion) || 0))}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Profile completion"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${Number(completion) >= 100 ? "bg-emerald-400" : "bg-amber-300"}`}
                    style={{ width: `${Math.max(0, Math.min(100, Number(completion) || 0))}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </header>

        <form onSubmit={saveProfile} className="space-y-6">
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm font-medium text-red-700" role="alert">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v5M12 16.5v.01" />
              </svg>
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3.5 text-sm font-medium text-green-700" role="status">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M8 12.5l2.7 2.7L16 9.5" />
              </svg>
              <span>{success}</span>
            </div>
          )}

          <Section title="Personal information" description="Tell us a little about yourself.">
            <Field label="First name" required><input className={`${inputClassName} ${fieldErrors.firstName ? "border-red-500" : ""}`} name="firstName" value={form.firstName} onChange={updateField} aria-invalid={Boolean(fieldErrors.firstName)} />{fieldErrors.firstName && <p className={fieldError}>{fieldErrors.firstName}</p>}</Field>
            <Field label="Last name" required><input className={`${inputClassName} ${fieldErrors.lastName ? "border-red-500" : ""}`} name="lastName" value={form.lastName} onChange={updateField} aria-invalid={Boolean(fieldErrors.lastName)} />{fieldErrors.lastName && <p className={fieldError}>{fieldErrors.lastName}</p>}</Field>
            <Field label="Date of birth"><input className={`${inputClassName} ${fieldErrors.dateOfBirth ? "border-red-500" : ""}`} type="date" max={getDateSixteenYearsAgo()} name="dateOfBirth" value={form.dateOfBirth} onChange={updateField} aria-invalid={Boolean(fieldErrors.dateOfBirth)} />{fieldErrors.dateOfBirth && <p className={fieldError}>{fieldErrors.dateOfBirth}</p>}</Field>
            <SelectField label="Gender" name="gender" value={form.gender} onChange={updateField} options={["Male", "Female", "Other", "Prefer not to say"]} />
            <Field label="State of origin"><input className={inputClassName} name="stateOfOrigin" value={form.stateOfOrigin} onChange={updateField} /></Field>
            <Field label="LGA"><input className={inputClassName} name="lga" value={form.lga} onChange={updateField} /></Field>
            <Field label="Nationality"><input className={inputClassName} name="nationality" value={form.nationality} onChange={updateField} /></Field>
            <div className="flex flex-col justify-end gap-3">
              <CheckboxField label="I have a disability" name="disability" checked={form.disability} onChange={updateField} />
              <CheckboxField label="I have financial need" name="financialNeed" checked={form.financialNeed} onChange={updateField} />
            </div>
            {form.disability && <Field label="Disability type"><input className={inputClassName} name="disabilityType" value={form.disabilityType} onChange={updateField} /></Field>}
          </Section>

          <Section title="Educational information" description="Provide your current academic details.">
            <Field label="University" required>
              <input
                className={`${inputClassName} ${fieldErrors.institutionName ? "border-red-500" : ""}`}
                name="institutionName"
                value={form.institutionName}
                onChange={updateInstitution}
                list="university-options"
                placeholder={universitiesLoading ? "Loading university suggestions..." : "Type or select your university"}
                aria-invalid={Boolean(fieldErrors.institutionName)}
              />
              <datalist id="university-options">
                {universities.map((institution) => <option key={institution._id} value={institution.name} />)}
              </datalist>
              {fieldErrors.institutionName && <p className={fieldError}>{fieldErrors.institutionName}</p>}
              {universitiesError && <p className={fieldError}>{universitiesError}</p>}
            </Field>
            <SelectField label="Institution type" required value={form.institutionType} error={fieldErrors.institutionType} onChange={(event) => updateField({ target: { name: "institutionType", value: event.target.value, type: "select" } })} options={["University", "Polytechnic", "College of Education", "Other"]} />
            <SelectField label="Institution ownership" value={form.institutionOwnership} onChange={(event) => updateField({ target: { name: "institutionOwnership", value: event.target.value, type: "select" } })} options={["Public", "Private"]} />
            <Field label="Course of study" required><input className={`${inputClassName} ${fieldErrors.courseOfStudy ? "border-red-500" : ""}`} name="courseOfStudy" value={form.courseOfStudy} onChange={updateField} aria-invalid={Boolean(fieldErrors.courseOfStudy)} />{fieldErrors.courseOfStudy && <p className={fieldError}>{fieldErrors.courseOfStudy}</p>}</Field>
            <Field label="Course category"><input className={inputClassName} name="courseCategory" value={form.courseCategory} onChange={updateField} /></Field>
            <SelectField label="Level of study" required value={form.level} error={fieldErrors.level} onChange={(event) => updateField({ target: { name: "level", value: event.target.value, type: "select" } })} options={["100 Level", "200 Level", "300 Level", "400 Level", "500 Level", "600 Level", "Other"]} />
            <Field label="Year of study"><input className={inputClassName} type="number" min="1" name="yearOfStudy" value={form.yearOfStudy} onChange={updateField} /></Field>
            <Field label="CGPA"><input className={`${inputClassName} ${fieldErrors.cgpa ? "border-red-500" : ""}`} type="number" min="0" step="0.01" name="cgpa" value={form.cgpa} onChange={updateField} aria-invalid={Boolean(fieldErrors.cgpa)} />{fieldErrors.cgpa && <p className={fieldError}>{fieldErrors.cgpa}</p>}</Field>
            <Field label="Grading scale"><input className={`${inputClassName} ${fieldErrors.gradingScale ? "border-red-500" : ""}`} type="number" min="1" step="0.01" name="gradingScale" value={form.gradingScale} onChange={updateField} aria-invalid={Boolean(fieldErrors.gradingScale)} />{fieldErrors.gradingScale && <p className={fieldError}>{fieldErrors.gradingScale}</p>}</Field>
            <SelectField label="Academic status" value={form.academicStatus} onChange={(event) => updateField({ target: { name: "academicStatus", value: event.target.value, type: "select" } })} options={["Full-time", "Part-time", "Other"]} />
            <SelectField label="Admission status" value={form.admissionStatus} onChange={(event) => updateField({ target: { name: "admissionStatus", value: event.target.value, type: "select" } })} options={["Admitted", "Applicant", "Not Admitted", "Graduated"]} />
          </Section>

          <Section title="Location and eligibility" description="These details help identify relevant opportunities.">
            <Field label="State of study"><input className={inputClassName} name="stateOfStudy" value={form.stateOfStudy} onChange={updateField} /></Field>
            <Field label="LGA of study"><input className={inputClassName} name="lgaOfStudy" value={form.lgaOfStudy} onChange={updateField} /></Field>
            <Field label="Host community"><input className={inputClassName} name="hostCommunity" value={form.hostCommunity} onChange={updateField} /></Field>
            <CheckboxField label="I am an indigene of my state of study" name="isIndigene" checked={form.isIndigene} onChange={updateField} className="md:col-span-2" />
            <Field label="Special categories" className="md:col-span-2"><input className={inputClassName} name="specialCategories" value={form.specialCategories} onChange={updateField} placeholder="Separate categories with commas" /></Field>
            <Field label="Additional information" className="md:col-span-2"><textarea className={inputClassName} name="additionalInformation" rows="4" value={form.additionalInformation} onChange={updateField} /></Field>
          </Section>

          <div className="sticky bottom-4 z-30 flex justify-end rounded-2xl border border-slate-200/80 bg-white/90 p-3 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.25)] backdrop-blur">
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
              {saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" aria-hidden="true" />}
              {saving ? "Saving profile..." : hasProfile ? "Save changes" : "Create profile"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
