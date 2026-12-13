
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({});

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const markTouched = (event) => {
    setTouched((current) => ({
      ...current,
      [event.target.name]: true,
    }));
  };

  const passwordChecks = [
    { label: "At least 6 characters", valid: form.password.length >= 6 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(form.password) },
    { label: "One number", valid: /\d/.test(form.password) },
  ];

  const passwordScore = passwordChecks.filter((item) => item.valid).length;

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const passwordsMatch =
    form.confirmPassword.length > 0 &&
    form.password === form.confirmPassword;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!emailValid) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 6) {
      setError("Your password must contain at least 6 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Your passwords don't match. Please check them.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { firstName, lastName, email, password } = form;
      const registrationData = { firstName, lastName, email, password };

      await register(registrationData);
      navigate("/student/profile", { replace: true });
    } catch (requestError) {
      setError(
        requestError.message ||
          "We couldn't create your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "mt-2.5 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition duration-200 focus:border-blue-800 focus:ring-4 focus:ring-blue-900/5";

  const passwordInputClass =
    "block w-full bg-transparent py-3 pl-4 pr-12 text-sm text-slate-900 placeholder:text-slate-400 outline-none";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f8fa] px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-slate-200/60 blur-3xl" />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_24px_80px_-30px_rgba(15,23,42,0.18)] lg:grid-cols-[0.9fr_1.1fr]">
        {/* Brand panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#102b50] p-10 text-white lg:flex xl:p-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-blue-400/10 blur-2xl" />

          <div className="relative">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-bold text-[#102b50]">
                S
              </div>
              <span className="text-xl font-semibold tracking-tight">
                ScholarMatch
              </span>
            </Link>
          </div>

          <div className="relative max-w-sm">
            <span className="mb-5 block h-1 w-12 rounded-full bg-blue-300" />
            <h2 className="text-4xl font-semibold leading-[1.15] tracking-tight xl:text-[42px]">
              Your education deserves every opportunity.
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-7 text-blue-100/75">
              Discover scholarships that match your qualifications, goals, and
              academic journey.
            </p>
          </div>

          <div className="relative border-t border-white/15 pt-6">
            <p className="text-xs leading-6 text-blue-100/60">
              Helping Nigerian students discover opportunities to fund their
              education.
            </p>
          </div>
        </aside>

        {/* Form panel */}
        <section className="px-6 py-9 sm:px-10 sm:py-12 lg:px-12 xl:px-16 xl:py-14">
          <div className="mx-auto max-w-md">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#102b50] lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102b50] text-white">
                S
              </span>
              ScholarMatch
            </Link>

            <div className="mt-8 lg:mt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-800">
                Get started
              </p>

              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-[34px]">
                Create your account
              </h1>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Set up your profile and start finding scholarships that fit.
              </p>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  First name
                  <input
                    className={inputClass}
                    name="firstName"
                    placeholder="e.g. Abdulnasir"
                    value={form.firstName}
                    onChange={updateField}
                    onBlur={markTouched}
                    autoComplete="given-name"
                    required
                  />
                </label>

                <label className="block text-sm font-medium text-slate-700">
                  Last name
                  <input
                    className={inputClass}
                    name="lastName"
                    placeholder="e.g. Badamasi"
                    value={form.lastName}
                    onChange={updateField}
                    onBlur={markTouched}
                    autoComplete="family-name"
                    required
                  />
                </label>
              </div>

              <label className="block text-sm font-medium text-slate-700">
                Email address
                <input
                  className={`${inputClass} ${
                    touched.email && form.email && !emailValid
                      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
                      : ""
                  }`}
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={updateField}
                  onBlur={markTouched}
                  autoComplete="email"
                  required
                />
                {touched.email && form.email && !emailValid && (
                  <span className="mt-1.5 block text-xs text-red-600">
                    Please enter a valid email address.
                  </span>
                )}
              </label>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>

                <div className="mt-2.5 flex items-center rounded-xl border border-slate-200 bg-white transition focus-within:border-blue-800 focus-within:ring-4 focus-within:ring-blue-900/5">
                  <input
                    id="password"
                    className={passwordInputClass}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={form.password}
                    onChange={updateField}
                    onBlur={markTouched}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

 {/* show password button */}
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="mr-3 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a16 16 0 01-3.1 3.9M6.2 6.2C4.1 7.6 3 12 3 12s3.5 7 9 7c1.1 0 2.1-.2 3-.6" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {form.password && (
                  <div className="mt-3">
                    <div className="flex gap-1.5">
                      {[1, 2, 3].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            passwordScore >= level
                              ? passwordScore === 1
                                ? "bg-amber-400"
                                : passwordScore === 2
                                  ? "bg-blue-500"
                                  : "bg-emerald-500"
                              : "bg-slate-100"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {passwordScore === 3
                        ? "Good password"
                        : passwordScore === 2
                          ? "Getting stronger"
                          : "Use a mix of letters and numbers"}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-slate-700"
                >
                  Confirm password
                </label>

                <div className="mt-2.5 flex items-center rounded-xl border border-slate-200 bg-white transition focus-within:border-blue-800 focus-within:ring-4 focus-within:ring-blue-900/5">
                  <input
                    id="confirmPassword"
                    className={passwordInputClass}
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Enter your password again"
                    value={form.confirmPassword}
                    onChange={updateField}
                    onBlur={markTouched}
                    autoComplete="new-password"
                    required
                  />

 {/* show confirm password button */}
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    className="mr-3 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a16 16 0 01-3.1 3.9M6.2 6.2C4.1 7.6 3 12 3 12s3.5 7 9 7 9-7 9-7" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                {touched.confirmPassword && form.confirmPassword && (
                  <p
                    className={`mt-1.5 text-xs ${
                      passwordsMatch ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {passwordsMatch
                      ? "Passwords match."
                      : "Passwords don't match yet."}
                  </p>
                )}
              </div>

              {error && (
                <div
                  className="flex gap-2.5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
                  role="alert"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-0.5 h-4 w-4 shrink-0">
                    <circle cx="12" cy="12" r="9" />
                    <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

 {/* create account button */}
              <button
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102b50] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-[#173d6b] focus:outline-none focus:ring-4 focus:ring-blue-900/15 disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create account
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                className="font-semibold text-[#102b50] transition hover:text-blue-700"
                to="/login"
              >
                Log in
              </Link>
            </p>

            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
              By creating an account, you agree to use ScholarMatch responsibly
              and provide accurate information.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
