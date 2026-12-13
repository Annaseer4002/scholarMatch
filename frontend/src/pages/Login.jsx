
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState({});

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleBlur = (event) => {
    setTouched((current) => ({
      ...current,
      [event.target.name]: true,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    setTouched({
      email: true,
      password: true,
    });

    if (!validEmail) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!form.password.trim()) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const user = await login(form);

      navigate(
        user.role === "admin" ? "/admin" : "/student/dashboard",
        { replace: true }
      );
    } catch (requestError) {
      setError(
        requestError.message ||
          "We couldn't sign you in. Check your details and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition duration-200 focus:border-blue-800 focus:ring-4 focus:ring-blue-900/10";

  return (
    <main className="min-h-screen bg-[#f7f8fa] lg:grid lg:grid-cols-[1fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#102b4e] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-lg font-bold text-[#102b4e]">
            S
          </div>

          <span className="text-xl font-semibold tracking-tight">
            ScholarMatch
          </span>
        </Link>

        <div className="relative z-10 max-w-lg">
          <span className="mb-5 block text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">
            Scholarship opportunities
          </span>

          <h1 className="text-5xl font-semibold leading-[1.15] tracking-tight xl:text-6xl">
            Your next step starts here.
          </h1>

          <p className="mt-6 max-w-md text-base leading-7 text-blue-100/80">
            Sign in to manage your profile, discover scholarships,
            and keep track of opportunities that matter to you.
          </p>

          <div className="mt-10 border-l-2 border-blue-300/60 pl-5">
            <p className="text-sm leading-6 text-blue-100/80">
              Find opportunities that fit your qualifications,
              not just a long list of scholarships.
            </p>
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-200/60">
          © {new Date().getFullYear()} ScholarMatch
        </p>
      </aside>

      {/* Login form */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-9 flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102b4e] font-bold text-white">
                S
              </div>

              <span className="font-semibold text-slate-900">
                ScholarMatch
              </span>
            </Link>
          </div>

          <div className="mb-9">
            <p className="mb-3 text-sm font-medium text-blue-800">
              Welcome back
            </p>

            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-[34px]">
              Log in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Enter your details to continue where you left off.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block text-sm font-medium text-slate-700">
              Email address

              <input
                className={`${inputClass} ${
                  touched.email && form.email && !validEmail
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                    : ""
                }`}
                name="email"
                type="email"
                value={form.email}
                onChange={updateField}
                onBlur={handleBlur}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />

              {touched.email && form.email && !validEmail && (
                <span className="mt-1.5 block text-xs text-red-600">
                  Enter a valid email address.
                </span>
              )}
            </label>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-700"
                >
                  Password
                </label>

{/* forget password button */}
                <button
                  type="button"
                  className="text-xs font-medium text-blue-800 transition hover:text-blue-600"
                  onClick={() => {
                    // Connect to the password recovery route when available.
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <div className="mt-2 flex items-center rounded-lg border border-slate-200 bg-white transition focus-within:border-blue-800 focus-within:ring-4 focus-within:ring-blue-900/10">
                <input
                  id="password"
                  className="w-full bg-transparent px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={updateField}
                  onBlur={handleBlur}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />

{/* show & hide password button */}
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="mr-3 rounded-md px-2 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
              >
                {error}
              </div>
            )}

{/* Login button */}
            <button
              className="flex w-full items-center justify-center rounded-lg bg-[#102b4e] px-4 py-3.5 text-sm font-semibold text-white transition duration-200 hover:bg-[#193d68] focus:outline-none focus:ring-4 focus:ring-blue-900/15 disabled:cursor-not-allowed disabled:opacity-60"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing you in...
                </>
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-500">
            New to ScholarMatch?{" "}
            <Link
              className="font-semibold text-blue-900 transition hover:text-blue-700"
              to="/register"
            >
              Create an account
            </Link>
          </p>

          <p className="mt-10 text-center text-xs leading-5 text-slate-400">
            Your account gives you access to scholarship opportunities
            and your personal application dashboard.
          </p>
        </div>
      </section>
    </main>
  );
}
