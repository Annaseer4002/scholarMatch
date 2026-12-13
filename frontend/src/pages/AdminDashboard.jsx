import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { authRequest } from "../services/api.js";

function StatCard({ label, value, detail, highlight }) {
  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border p-6 transition duration-200 hover:-translate-y-0.5 ${
        highlight
          ? "border-blue-900 bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 text-white shadow-[0_18px_36px_-18px_rgba(23,37,84,0.7)]"
          : "border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_32px_-12px_rgba(30,58,138,0.25)]"
      }`}
    >
      {!highlight && (
        <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-blue-900 via-blue-600 to-sky-400" aria-hidden="true" />
      )}
      <p className={`text-sm font-medium ${highlight ? "text-blue-200" : "text-slate-500"}`}>{label}</p>
      <p className={`mt-3 text-3xl font-bold tracking-tight ${highlight ? "text-white" : "text-slate-900"}`}>
        {value}
      </p>
      <p className={`mt-1.5 text-xs ${highlight ? "text-blue-200" : "text-slate-500"}`}>{detail}</p>
    </article>
  );
}

const initialFormState = {
  name: "",
  provider: "",
  providerType: "Government",
  description: "",
  level: ["Undergraduate"],
  institutions: [],
  courseCategories: [],
  cgpa: "",
  minAge: "",
  maxAge: "",
  awardDescription: "",
  additionalRequirements: "",
  applicationStatus: "Open",
  officialWebsite: "",
  applicationUrl: "",
  applicationStartDate: "",
  applicationDeadline: "",
};

const scholarshipCourseCategories = [
  "All Approved Courses",
  "STEM",
  "Technology",
  "Engineering",
  "Sciences",
  "Medicine",
  "Health Sciences",
  "Geosciences",
  "Arts",
  "Humanities",
  "Social Sciences",
  "Agriculture",
  "Law",
  "Business",
];

const scholarshipCgpaOptions = ["2.0", "2.5", "3.0", "3.5", "4.0", "4.5", "5.0"];

const initialResourceForm = {
  name: "",
  shortName: "",
  providerType: "Government",
  institutionType: "University",
  ownership: "Federal",
  description: "",
  website: "",
  email: "",
  phone: "",
  state: "",
  city: "",
  lga: "",
  address: "",
};

export default function AdminDashboard() {
  const { token, user: currentUser } = useAuth();

  // Active Tab: 'overview' | 'users' | 'scholarships'
  const [activeTab, setActiveTab] = useState("overview");

  // State Data
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [providers, setProviders] = useState([]);
  const [institutions, setInstitutions] = useState([]);

  // Loaders & Feedback
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  // User Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [scholarshipPage, setScholarshipPage] = useState(1);
  const [scholarshipTotalPages, setScholarshipTotalPages] = useState(1);
  const [scholarshipSearch, setScholarshipSearch] = useState("");
  const [scholarshipApplicationStatus, setScholarshipApplicationStatus] = useState("all");

  // Form Modal State for Create & Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState({});
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [resourceType, setResourceType] = useState("provider");
  const [editingResource, setEditingResource] = useState(null);
  const [resourceForm, setResourceForm] = useState(initialResourceForm);
  const [resourceSubmitting, setResourceSubmitting] = useState(false);

  const showNotification = (msg, isError = false) => {
    setActionMessage({ text: msg, isError });
    setTimeout(() => setActionMessage(null), 4000);
  };

  // ---------------------------------------------------------------------------
  // DATA FETCHING
  // ---------------------------------------------------------------------------
  const loadAdminData = useCallback(async () => {
    if (!token) return;

    setLoading(true);

    try {
      const roleParam = roleFilter !== "all" ? `&role=${roleFilter}` : "";
      const searchParam = searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : "";
      const usersQuery = `/admin/users?page=${page}${roleParam}${searchParam}`;

      const scholarshipParams = new URLSearchParams({
        page: String(scholarshipPage),
        limit: "20",
      });
      if (scholarshipSearch) scholarshipParams.set("search", scholarshipSearch);
      if (scholarshipApplicationStatus !== "all") scholarshipParams.set("applicationStatus", scholarshipApplicationStatus);

      const [statsRes, usersRes, scholarshipsRes, providersRes, institutionsRes] = await Promise.all([
        authRequest("/admin/dashboard", token),
        authRequest(usersQuery, token),
        authRequest(`/admin/scholarships?${scholarshipParams.toString()}`, token),
        authRequest("/providers", token),
        authRequest("/institutions", token),
      ]);

      setStats(statsRes.data || statsRes);
      setUsers(usersRes.data || []);
      setTotalPages(usersRes.pages || 1);
      setScholarships(scholarshipsRes.data || []);
      setScholarshipTotalPages(scholarshipsRes.pages || 1);
      setProviders(providersRes.data || []);
      setInstitutions(institutionsRes.data || []);
    } catch (requestError) {
      showNotification(requestError.message || "Unable to load dashboard data.", true);
    } finally {
      setLoading(false);
    }
  }, [token, page, roleFilter, searchTerm, scholarshipPage, scholarshipSearch, scholarshipApplicationStatus]);

  useEffect(() => {
    void Promise.resolve().then(loadAdminData);
  }, [loadAdminData]);

  // ---------------------------------------------------------------------------
  // SCHOLARSHIP FORM HANDLERS
  // ---------------------------------------------------------------------------
  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (scholarship) => {
    setEditingId(scholarship._id);
    setFormData({
      name: scholarship.name || "",
      provider: scholarship.provider || "",
      providerType: scholarship.providerType || "Government",
      description: scholarship.description || "",
      level: Array.isArray(scholarship.level) && scholarship.level.length ? scholarship.level : ["Undergraduate"],
      institutions: Array.isArray(scholarship.institutions) ? scholarship.institutions : [],
      courseCategories: Array.isArray(scholarship.courseCategories) ? scholarship.courseCategories : [],
      cgpa: scholarship.cgpa === null || scholarship.cgpa === undefined ? "" : String(scholarship.cgpa),
      minAge: scholarship.minAge ?? "",
      maxAge: scholarship.maxAge ?? "",
      awardDescription: scholarship.awardDescription || "",
      additionalRequirements: Array.isArray(scholarship.additionalRequirements)
        ? scholarship.additionalRequirements.join("\n")
        : "",
      applicationStatus: scholarship.applicationStatus || "Not Announced",
      officialWebsite: scholarship.officialWebsite || "",
      applicationUrl: scholarship.applicationUrl || "",
      applicationStartDate: scholarship.applicationStartDate
        ? new Date(scholarship.applicationStartDate).toISOString().split("T")[0]
        : "",
      applicationDeadline: scholarship.applicationDeadline
        ? new Date(scholarship.applicationDeadline).toISOString().split("T")[0]
        : "",
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) errors.name = "Scholarship name is required.";
    if (!formData.provider) errors.provider = "Select a provider.";
    if (!formData.description.trim()) errors.description = "Description is required.";
    if (!editingId && !formData.officialWebsite.trim() && !formData.applicationUrl.trim()) {
      errors.officialWebsite = "Official website or application URL is required for automatic verification.";
    }
    if (!editingId && !formData.applicationStartDate) errors.applicationStartDate = "Application start date is required.";
    if (!editingId && !formData.applicationDeadline) errors.applicationDeadline = "Application deadline is required.";
    if (
      formData.applicationDeadline &&
      formData.applicationStartDate &&
      formData.applicationDeadline < formData.applicationStartDate
    ) {
      errors.applicationDeadline = "Deadline cannot be before the start date.";
    }
    if (formData.minAge && formData.maxAge && Number(formData.minAge) > Number(formData.maxAge)) {
      errors.maxAge = "Maximum age must be greater than or equal to minimum age.";
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      showNotification("Please correct the highlighted scholarship fields.", true);
      return;
    }
    setFormErrors({});
    setFormSubmitting(true);

    const payload = {
      name: formData.name.trim(),
      provider: formData.provider.trim(),
      providerType: formData.providerType,
      description: formData.description.trim(),
      level: Array.isArray(formData.level) ? formData.level : [formData.level],
      institutions: formData.institutions,
      courseCategories: formData.courseCategories,
      cgpa: formData.cgpa === "" ? null : Number(formData.cgpa),
      minAge: formData.minAge === "" ? null : Number(formData.minAge),
      maxAge: formData.maxAge === "" ? null : Number(formData.maxAge),
      awardDescription: formData.awardDescription.trim() || null,
      additionalRequirements: formData.additionalRequirements
        .split("\n")
        .map((requirement) => requirement.trim())
        .filter(Boolean),
      applicationStatus: formData.applicationStatus,
      officialWebsite: formData.officialWebsite || null,
      applicationUrl: formData.applicationUrl || null,
      applicationStartDate: formData.applicationStartDate || null,
      applicationDeadline: formData.applicationDeadline || null,
    };

    try {
      if (editingId) {
        await authRequest(`/scholarships/${editingId}`, token, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showNotification("Scholarship details updated successfully.");
      } else {
        await authRequest("/scholarships", token, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showNotification("Scholarship posted successfully.");
      }

      setIsModalOpen(false);
      await loadAdminData();
    } catch (err) {
      showNotification(err.message || "Operation failed.", true);
    } finally {
      setFormSubmitting(false);
    }
  };

  const openResourceModal = (type, resource = null) => {
    setResourceType(type);
    setEditingResource(resource);
    setResourceForm(resource ? { ...initialResourceForm, ...resource } : initialResourceForm);
    setResourceModalOpen(true);
  };

  const handleResourceSubmit = async (event) => {
    event.preventDefault();
    setResourceSubmitting(true);

    const isProvider = resourceType === "provider";
    const payload = isProvider
      ? {
          name: resourceForm.name.trim(),
          providerType: resourceForm.providerType,
          description: resourceForm.description.trim(),
          website: resourceForm.website.trim(),
          email: resourceForm.email.trim() || undefined,
          phone: resourceForm.phone.trim(),
          state: resourceForm.state.trim(),
          address: resourceForm.address.trim(),
        }
      : {
          name: resourceForm.name.trim(),
          shortName: resourceForm.shortName.trim(),
          institutionType: resourceForm.institutionType,
          ownership: resourceForm.ownership,
          state: resourceForm.state.trim(),
          city: resourceForm.city.trim(),
          lga: resourceForm.lga.trim(),
          website: resourceForm.website.trim(),
        };

    try {
      const endpoint = isProvider ? "/providers" : "/institutions";
      await authRequest(editingResource ? `${endpoint}/${editingResource._id}` : endpoint, token, {
        method: editingResource ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      setResourceModalOpen(false);
      showNotification(`${isProvider ? "Provider" : "Institution"} ${editingResource ? "updated" : "created"} successfully.`);
      await loadAdminData();
    } catch (err) {
      showNotification(err.message || "Unable to save this record.", true);
    } finally {
      setResourceSubmitting(false);
    }
  };

  const handleResourceDelete = async (type, id) => {
    if (!window.confirm(`Deactivate this ${type}?`)) return;
    setProcessingId(id);
    try {
      await authRequest(`/${type === "provider" ? "providers" : "institutions"}/${id}`, token, {
        method: "DELETE",
      });
      showNotification(`${type === "provider" ? "Provider" : "Institution"} deactivated successfully.`);
      await loadAdminData();
    } catch (err) {
      showNotification(err.message || "Unable to deactivate this record.", true);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteScholarship = async (scholarshipId) => {
    if (!window.confirm("Are you sure you want to permanently remove this scholarship?")) return;

    setProcessingId(scholarshipId);
    try {
      await authRequest(`/scholarships/${scholarshipId}`, token, {
        method: "DELETE",
      });

      setScholarships((prev) => prev.filter((s) => s._id !== scholarshipId));
      showNotification("Scholarship deleted successfully.");
      await loadAdminData();
    } catch (err) {
      showNotification(err.message || "Failed to delete scholarship.", true);
    } finally {
      setProcessingId(null);
    }
  };

  const handleToggleUserStatus = async (targetUser) => {
    if (currentUser?.id === targetUser._id && targetUser.isActive) {
      showNotification("You cannot deactivate your own account.", true);
      return;
    }

    const nextIsActive = !targetUser.isActive;
    setProcessingId(targetUser._id);

    try {
      await authRequest(`/admin/users/${targetUser._id}/status`, token, {
        method: "PUT",
        body: JSON.stringify({ isActive: nextIsActive }),
      });

      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, isActive: nextIsActive } : u))
      );
      showNotification(`Account status changed to ${nextIsActive ? "Active" : "Inactive"}.`);
      await loadAdminData();
    } catch (err) {
      showNotification(err.message || "Failed to update status.", true);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading && !stats) {
    return (
      <main className="min-h-screen bg-linear-to-b from-slate-100 to-slate-50 px-4 py-16">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" aria-hidden="true" />
          <p className="text-sm font-semibold text-slate-600">
            Loading Control Panel...
          </p>
        </div>
      </main>
    );
  }

  // ---------------------------------------------------------------------------
  // SHARED STYLES
  // ---------------------------------------------------------------------------
  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2";
  const cardShadow =
    "shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)]";
  const panel = `rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 ${cardShadow}`;
  const navLink =
    "shrink-0 rounded-lg px-3.5 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600";
  const fieldControl =
    "rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-700 focus:ring-4 focus:ring-blue-900/10 aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:ring-red-100";
  const modalInput = `mt-1.5 w-full ${fieldControl}`;
  const resourceInput = `w-full ${fieldControl}`;
  const modalLabel = "block text-sm font-medium text-slate-700";
  const modalError = "mt-1.5 text-xs font-medium text-red-600";
  const primaryButton = `rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;
  const secondaryButton = `rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 ${focusRing}`;
  const smallButton = `rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-900 hover:text-blue-900 ${focusRing}`;
  const dangerButton = `rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;
  const pageButton = `rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white ${focusRing}`;
  const tableWrap = "mt-6 max-h-[600px] overflow-auto rounded-xl border border-slate-200/80";
  const th = "bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-500";
  const tabClass = (name) =>
    `shrink-0 rounded-xl px-4 py-2.5 transition ${focusRing} ${
      activeTab === name
        ? "bg-blue-900 text-white shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-blue-900"
    }`;

  const resourceRows = activeTab === "providers" ? providers : institutions;

  return (
    <main className="min-h-screen bg-linear-to-b from-slate-100 via-slate-50 to-white px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Toast Notification */}
        {actionMessage && (
          <div
            role={actionMessage.isError ? "alert" : "status"}
            className={`fixed right-4 top-4 z-60 flex max-w-sm items-start gap-3 rounded-xl border p-4 text-sm font-medium shadow-[0_16px_40px_-16px_rgba(15,23,42,0.4)] ${
              actionMessage.isError
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
          >
            <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              {actionMessage.isError ? <path d="M12 8v5M12 16.5v.01" /> : <path d="M8 12.5l2.7 2.7L16 9.5" />}
            </svg>
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* Navigation */}
        <nav
          className="sticky top-3 z-40 mb-8 mt-3 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/85 p-1.5 text-sm font-semibold shadow-[0_8px_24px_-12px_rgba(15,23,42,0.18)] backdrop-blur"
          aria-label="Admin navigation"
        >
          <Link to="/" className={navLink}>
            Home
          </Link>
          <Link
            to="/admin"
            aria-current="page"
            className={`shrink-0 rounded-lg bg-blue-900 px-3.5 py-2 text-white shadow-sm ${focusRing}`}
          >
            Admin Dashboard
          </Link>
        </nav>

        {/* Header */}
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

          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-blue-100 ring-1 ring-inset ring-white/20">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" aria-hidden="true" />
                System Dashboard
              </p>
              <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
                Admin Operations Panel
              </h1>
            </div>
            <button
              type="button"
              onClick={loadAdminData}
              className="inline-flex w-fit items-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-950 shadow-sm transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-900"
            >
              Refresh Dashboard
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Dashboard statistics">
          <StatCard label="Total Users" value={stats?.totalUsers ?? 0} detail={`Active: ${stats?.activeUsers ?? 0} | Inactive: ${stats?.inactiveUsers ?? 0}`} />
          <StatCard label="Students" value={stats?.totalStudents ?? 0} detail="Registered student accounts" />
          <StatCard label="Scholarships" value={stats?.totalScholarships ?? 0} detail="Total opportunities" />
          <StatCard label="Verified" value={stats?.verifiedScholarships ?? 0} detail="Verified opportunities" highlight />
          <StatCard label="Providers" value={stats?.totalProviders ?? 0} detail={`Verified: ${stats?.verifiedProviders ?? 0}`} />
          <StatCard label="Institutions" value={stats?.totalInstitutions ?? 0} detail={`Verified: ${stats?.verifiedInstitutions ?? 0}`} />
        </section>

        {/* Tab Controls */}
        <div
          role="tablist"
          className="mt-8 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 text-sm font-semibold shadow-sm"
        >
          <button type="button" role="tab" aria-selected={activeTab === "overview"} onClick={() => setActiveTab("overview")} className={tabClass("overview")}>
            Overview
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "users"} onClick={() => setActiveTab("users")} className={tabClass("users")}>
            User Accounts ({stats?.totalUsers ?? 0})
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "scholarships"} onClick={() => setActiveTab("scholarships")} className={tabClass("scholarships")}>
            Scholarships
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "providers"} onClick={() => setActiveTab("providers")} className={tabClass("providers")}>
            Providers
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "institutions"} onClick={() => setActiveTab("institutions")} className={tabClass("institutions")}>
            Institutions
          </button>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <section className={`mt-6 ${panel}`}>
            <h2 className="text-lg font-bold text-slate-900">Dashboard Quick View</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6 transition hover:border-blue-200 hover:bg-blue-50/40">
                <h3 className="font-semibold text-slate-900">User Management</h3>
                <p className="mt-1.5 text-sm text-slate-600">Activate or deactivate user profiles.</p>
                <button type="button" onClick={() => setActiveTab("users")} className={`mt-4 rounded-md text-sm font-semibold text-blue-900 hover:underline ${focusRing}`}>
                  Manage Users →
                </button>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6 transition hover:border-blue-200 hover:bg-blue-50/40">
                <h3 className="font-semibold text-slate-900">Scholarships Control</h3>
                <p className="mt-1.5 text-sm text-slate-600">Create new listings, edit existing details, or run verification workflows.</p>
                <button type="button" onClick={() => setActiveTab("scholarships")} className={`mt-4 rounded-md text-sm font-semibold text-blue-900 hover:underline ${focusRing}`}>
                  Manage Scholarships →
                </button>
              </div>
            </div>
          </section>
        )}

        {/* USERS TAB */}
        {activeTab === "users" && (
          <section className="mt-6">
            <article className={panel}>
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-center md:justify-between">
                <h2 className="text-lg font-bold text-slate-900">User Accounts Directory</h2>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <select
                    value={roleFilter}
                    onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
                    aria-label="Filter by role"
                    className={fieldControl}
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="admin">Admins</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search name or email..."
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                    aria-label="Search name or email"
                    className={fieldControl}
                  />
                </div>
              </div>

              {/* Scrollable container for table with static/sticky header */}
              <div className={tableWrap}>
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_rgb(226,232,240)]">
                    <tr>
                      <th className={th}>User</th>
                      <th className={th}>Role</th>
                      <th className={th}>Status</th>
                      <th className={`${th} text-right`}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {users.map((u) => (
                      <tr key={u._id} className="transition hover:bg-blue-50/30">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-900 text-sm font-bold text-white" aria-hidden="true">
                              {(u.firstName || u.email || "?").charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">{[u.firstName, u.lastName].filter(Boolean).join(" ") || "N/A"}</p>
                              <p className="truncate text-xs text-slate-500">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
                            u.role === "admin" ? "bg-indigo-50 text-indigo-800 ring-indigo-200" : "bg-blue-50 text-blue-800 ring-blue-200"
                          }`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
                            u.isActive === false ? "bg-red-50 text-red-800 ring-red-200" : "bg-emerald-50 text-emerald-800 ring-emerald-200"
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${u.isActive === false ? "bg-red-500" : "bg-emerald-500"}`} aria-hidden="true" />
                            {u.isActive === false ? "Inactive" : "Active"}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleUserStatus(u)}
                            disabled={processingId === u._id || currentUser?.id === u._id}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-inset transition disabled:cursor-not-allowed disabled:opacity-50 ${focusRing} ${
                              u.isActive === false
                                ? "bg-emerald-50 text-emerald-800 ring-emerald-200 hover:bg-emerald-100"
                                : "bg-red-50 text-red-700 ring-red-200 hover:bg-red-100"
                            }`}
                          >
                            {u.isActive === false ? "Activate" : "Deactivate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">Page {page} of {totalPages}</span>
                <div className="flex gap-2">

  {/* previous button */}
                  <button
                    type="button"
                    onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 1))}
                    disabled={page === 1 || loading}
                    className={pageButton}
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage((currentPage) => Math.min(currentPage + 1, totalPages))}
                    disabled={page >= totalPages || loading}
                    className={pageButton}
                  >
                    Next
                  </button>
                </div>
              </div>
            </article>
          </section>
        )}


        {/* SCHOLARSHIPS TAB */}
        {activeTab === "scholarships" && (
          <section className="mt-6">
            <article className={panel}>
              <div className="flex flex-col gap-5 border-b border-slate-100 pb-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Scholarships & Opportunities</h2>
                    <p className="mt-1 text-sm text-slate-500">Post new opportunities, edit details, or run verification.</p>
                  </div>

  {/* add scholarship button */}
                  <button type="button" onClick={handleOpenCreateModal} className={`shrink-0 ${primaryButton}`}>
                    + Post New Scholarship
                  </button>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="search"
                    value={scholarshipSearch}
                    onChange={(event) => {
                      setScholarshipSearch(event.target.value);
                      setScholarshipPage(1);
                    }}
                    placeholder="Search scholarships..."
                    aria-label="Search scholarships"
                    className={`${fieldControl} sm:w-72`}
                  />
                  <select
                    value={scholarshipApplicationStatus}
                    onChange={(event) => {
                      setScholarshipApplicationStatus(event.target.value);
                      setScholarshipPage(1);
                    }}
                    aria-label="Filter by application state"
                    className={fieldControl}
                  >
                    <option value="all">All application states</option>
                    <option value="Open">Open</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Programme Active">Programme Active</option>
                    <option value="Closed">Closed</option>
                    <option value="Not Announced">Not Announced</option>
                    <option value="Needs Verification">Needs Verification</option>
                    <option value="Institutional Selection">Institutional Selection</option>
                  </select>
                </div>
              </div>

              {/* Scrollable container with static header */}
              <div className={tableWrap}>
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_rgb(226,232,240)]">
                    <tr>
                      <th className={th}>Opportunity Name</th>
                      <th className={th}>Provider</th>
                      <th className={th}>Application</th>
                      <th className={`${th} text-right`}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {scholarships.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-4 py-14 text-center text-slate-500">
                          No scholarships found. Click "+ Post New Scholarship" to create one.
                        </td>
                      </tr>
                    ) : (
                      scholarships.map((s) => (
                        <tr key={s._id} className="transition hover:bg-blue-50/30">
                          <td className="px-4 py-4 font-semibold text-slate-900">{s.name}</td>
                          <td className="px-4 py-4 text-slate-600">{s.provider || "N/A"}</td>
                          <td className="px-4 py-4">
                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 ring-1 ring-inset ring-blue-200">
                              {s.applicationStatus || "Not Announced"}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex justify-end gap-2">

 {/* Edit scholarship button */}
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(s)}
                                className={smallButton}
                              >
                                Edit
                              </button>

{/* Delete scholarship button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteScholarship(s._id)}
                                disabled={processingId === s._id}
                                className={dangerButton}
                              >
                                Delete
                              </button>

                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">Page {scholarshipPage} of {scholarshipTotalPages}</span>
                <div className="flex gap-2">

  {/* see previous scholarships page */}
                  <button
                    type="button"
                    onClick={() => setScholarshipPage((currentPage) => Math.max(currentPage - 1, 1))}
                    disabled={scholarshipPage === 1 || loading}
                    className={pageButton}
                  >
                    Previous
                  </button>

  {/* see next scholarships page */}
                  <button
                    type="button"
                    onClick={() => setScholarshipPage((currentPage) => Math.min(currentPage + 1, scholarshipTotalPages))}
                    disabled={scholarshipPage >= scholarshipTotalPages || loading}
                    className={pageButton}
                  >
                    Next
                  </button>
                </div>
              </div>
            </article>
          </section>
        )}

        {(activeTab === "providers" || activeTab === "institutions") && (
          <section className="mt-6">
            <article className={panel}>
              <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {activeTab === "providers" ? "Providers" : "Institutions"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Manage active {activeTab === "providers" ? "scholarship providers" : "institutions"}.
                  </p>
                </div>

  {/* add providers button */}
                <button
                  type="button"
                  onClick={() => openResourceModal(activeTab === "providers" ? "provider" : "institution")}
                  className={`shrink-0 ${primaryButton}`}
                >
                  + Add {activeTab === "providers" ? "Provider" : "Institution"}
                </button>
              </div>
              <div className={tableWrap}>
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 z-10 shadow-[0_1px_0_0_rgb(226,232,240)]">
                    <tr>
                      <th className={th}>Name</th>
                      <th className={th}>Type</th>
                      <th className={th}>Location</th>
                      <th className={`${th} text-right`}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {resourceRows.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="px-4 py-14 text-center text-slate-500">
                          No active {activeTab} found.
                        </td>
                      </tr>
                    ) : (
                      resourceRows.map((resource) => (
                        <tr key={resource._id} className="transition hover:bg-blue-50/30">
                          <td className="px-4 py-4 font-semibold text-slate-900">
                            {resource.name}
                            {resource.shortName ? <span className="ml-2 text-xs font-normal text-slate-500">({resource.shortName})</span> : null}
                          </td>
                          <td className="px-4 py-4">
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-inset ring-slate-200">
                              {resource.providerType || resource.institutionType || "Other"}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-slate-600">
                            {[resource.city, resource.state].filter(Boolean).join(", ") || "Nigeria"}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex justify-end gap-2">

{/* edit providers button */}
                              <button
                                type="button"
                                onClick={() => openResourceModal(activeTab === "providers" ? "provider" : "institution", resource)}
                                className={smallButton}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleResourceDelete(activeTab === "providers" ? "provider" : "institution", resource._id)}
                                disabled={processingId === resource._id}
                                className={dangerButton}
                              >
                                Deactivate
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </article>
          </section>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? "Edit Scholarship" : "Post New Scholarship"}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_32px_80px_-24px_rgba(15,23,42,0.5)]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? "Edit Scholarship" : "Post New Scholarship"}
              </h3>
  {/* X button */}
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close"
                className={`rounded-lg p-2 font-bold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 ${focusRing}`}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <div>
                  <label className={modalLabel} htmlFor="scholarship-name">Scholarship Name *</label>
                  <input
                    id="scholarship-name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      setFormErrors((current) => ({ ...current, name: undefined }));
                    }}
                    aria-invalid={Boolean(formErrors.name)}
                    className={modalInput}
                  />
                  {formErrors.name && <p className={modalError}>{formErrors.name}</p>}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-provider">
                      Provider *
                    </label>
                    <select
                      id="scholarship-provider"
                      required
                      value={formData.provider}
                      onChange={(e) => {
                        const provider = providers.find((item) => item.name === e.target.value);
                        setFormData({
                          ...formData,
                          provider: e.target.value,
                          providerType: provider?.providerType || formData.providerType,
                        });
                        setFormErrors((current) => ({ ...current, provider: undefined }));
                      }}
                      aria-invalid={Boolean(formErrors.provider)}
                      className={modalInput}
                    >
                      <option value="">Select a provider</option>
                      {providers.map((provider) => (
                        <option key={provider._id} value={provider.name}>
                          {provider.name}
                        </option>
                      ))}
                    </select>
                    {formErrors.provider && <p className={modalError}>{formErrors.provider}</p>}
                  </div>
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-provider-type">Provider Type</label>
                    <select
                      id="scholarship-provider-type"
                      value={formData.providerType}
                      onChange={(e) => setFormData({ ...formData, providerType: e.target.value })}
                      className={modalInput}
                    >
                      <option value="Government">Government</option>
                      <option value="State Government">State Government</option>
                      <option value="University">University</option>
                      <option value="Corporate">Corporate</option>
                      <option value="Oil & Gas">Oil & Gas</option>
                      <option value="Bank">Bank</option>
                      <option value="Foundation">Foundation</option>
                      <option value="NGO">NGO</option>
                      <option value="International Organization">International Organization</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={modalLabel} htmlFor="scholarship-description">Description *</label>
                  <textarea
                    id="scholarship-description"
                    required
                    rows="3"
                    value={formData.description}
                    onChange={(e) => {
                      setFormData({ ...formData, description: e.target.value });
                      setFormErrors((current) => ({ ...current, description: undefined }));
                    }}
                    aria-invalid={Boolean(formErrors.description)}
                    className={modalInput}
                  ></textarea>
                  {formErrors.description && <p className={modalError}>{formErrors.description}</p>}
                </div>

                <div>
                  <label className={modalLabel} htmlFor="scholarship-institutions">
                    Eligible institutions
                  </label>
                  <select
                    id="scholarship-institutions"
                    value={formData.institutions[0] || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        institutions: e.target.value ? [e.target.value] : [],
                      })
                    }
                    className={modalInput}
                  >
                    <option value="">All institutions</option>
                    {institutions.map((institution) => (
                      <option key={institution._id} value={institution.name}>
                        {institution.name}{institution.shortName ? ` (${institution.shortName})` : ""}
                      </option>
                    ))}
                    {formData.institutions
                      .filter((name) => !institutions.some((institution) => institution.name === name))
                      .map((name) => <option key={name} value={name}>{name}</option>)}
                  </select>
                  <p className="mt-1.5 text-xs text-slate-500">Leave empty for all institutions.</p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={modalLabel}>
                    Minimum CGPA
                    <select
                      value={formData.cgpa}
                      onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                      className={modalInput}
                    >
                      <option value="">No minimum CGPA</option>
                      {scholarshipCgpaOptions.map((cgpa) => (
                        <option key={cgpa} value={cgpa}>{cgpa}</option>
                      ))}
                      {formData.cgpa && !scholarshipCgpaOptions.includes(String(formData.cgpa)) && (
                        <option value={String(formData.cgpa)}>{formData.cgpa}</option>
                      )}
                    </select>
                  </label>
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-course-categories">
                      Course categories
                    </label>
                    <select
                      id="scholarship-course-categories"
                      value={formData.courseCategories[0] || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          courseCategories: e.target.value ? [e.target.value] : [],
                        })
                      }
                      className={modalInput}
                    >
                      <option value="">All course categories</option>
                      {scholarshipCourseCategories.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                      {formData.courseCategories[0] &&
                        !scholarshipCourseCategories.includes(formData.courseCategories[0]) && (
                          <option value={formData.courseCategories[0]}>{formData.courseCategories[0]}</option>
                        )}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={modalLabel}>
                    Minimum age
                    <input type="number" min="0" value={formData.minAge} onChange={(e) => setFormData({ ...formData, minAge: e.target.value })} className={modalInput} />
                  </label>
                  <label className={modalLabel}>
                    Maximum age
                    <input type="number" min="0" value={formData.maxAge} onChange={(e) => setFormData({ ...formData, maxAge: e.target.value })} aria-invalid={Boolean(formErrors.maxAge)} className={modalInput} />
                    {formErrors.maxAge && <p className={modalError}>{formErrors.maxAge}</p>}
                  </label>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-application-status">Application Status</label>
                    <select
                      id="scholarship-application-status"
                      value={formData.applicationStatus}
                      onChange={(e) => setFormData({ ...formData, applicationStatus: e.target.value })}
                      className={modalInput}
                    >
                      <option value="Not Announced">Not Announced</option>
                      <option value="Open">Open</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Closed">Closed</option>
                      <option value="Programme Active">Programme Active</option>
                    </select>
                  </div>
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-study-level">Study Level</label>
                    <select
                      id="scholarship-study-level"
                      value={Array.isArray(formData.level) ? formData.level[0] : formData.level}
                      onChange={(e) => setFormData({ ...formData, level: [e.target.value] })}
                      className={modalInput}
                    >
                      <option value="Undergraduate">Undergraduate</option>
                      <option value="100 Level">100 Level</option>
                      <option value="200 Level">200 Level</option>
                      <option value="300 Level">300 Level</option>
                      <option value="400 Level">400 Level</option>
                      <option value="500 Level">500 Level</option>
                      <option value="Postgraduate">Postgraduate</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-official-website">Official Website</label>
                    <input
                      id="scholarship-official-website"
                      type="url"
                      placeholder="https://..."
                      value={formData.officialWebsite}
                      onChange={(e) => setFormData({ ...formData, officialWebsite: e.target.value })}
                      aria-invalid={Boolean(formErrors.officialWebsite)}
                      className={modalInput}
                    />
                    {formErrors.officialWebsite && <p className={modalError}>{formErrors.officialWebsite}</p>}
                  </div>
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-application-url">Application URL</label>
                    <input
                      id="scholarship-application-url"
                      type="url"
                      placeholder="https://..."
                      value={formData.applicationUrl}
                      onChange={(e) => setFormData({ ...formData, applicationUrl: e.target.value })}
                      className={modalInput}
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-start-date">Application Start *</label>
                    <input
                      id="scholarship-start-date"
                      type="date"
                      required
                      value={formData.applicationStartDate}
                      onChange={(e) => setFormData({ ...formData, applicationStartDate: e.target.value })}
                      aria-invalid={Boolean(formErrors.applicationStartDate)}
                      className={modalInput}
                    />
                    {formErrors.applicationStartDate && <p className={modalError}>{formErrors.applicationStartDate}</p>}
                  </div>
                  <div>
                    <label className={modalLabel} htmlFor="scholarship-deadline">Application Deadline *</label>
                    <input
                      id="scholarship-deadline"
                      type="date"
                      required
                      value={formData.applicationDeadline}
                      onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
                      aria-invalid={Boolean(formErrors.applicationDeadline)}
                      className={modalInput}
                    />
                    {formErrors.applicationDeadline && <p className={modalError}>{formErrors.applicationDeadline}</p>}
                  </div>
                </div>

                <div>
                  <label className={modalLabel} htmlFor="scholarship-award">Award description</label>
                  <input
                    id="scholarship-award"
                    type="text"
                    value={formData.awardDescription}
                    onChange={(e) => setFormData({ ...formData, awardDescription: e.target.value })}
                    placeholder="e.g. N300,000 annual stipend"
                    className={modalInput}
                  />
                </div>

                <div>
                  <label className={modalLabel} htmlFor="scholarship-requirements">Additional requirements</label>
                  <textarea
                    id="scholarship-requirements"
                    rows="3"
                    value={formData.additionalRequirements}
                    onChange={(e) => setFormData({ ...formData, additionalRequirements: e.target.value })}
                    placeholder="Enter one requirement per line"
                    className={modalInput}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">

    {/* cancel button */}
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className={secondaryButton}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className={primaryButton}
                >
                  {formSubmitting ? "Saving..." : editingId ? "Update Scholarship" : "Post Scholarship"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resourceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${editingResource ? "Edit" : "Add"} ${resourceType === "provider" ? "Provider" : "Institution"}`}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_32px_80px_-24px_rgba(15,23,42,0.5)]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900">
                {editingResource ? "Edit" : "Add"} {resourceType === "provider" ? "Provider" : "Institution"}
              </h3>
              <button type="button" onClick={() => setResourceModalOpen(false)} aria-label="Close" className={`rounded-lg p-2 font-bold text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 ${focusRing}`}>
                ✕
              </button>
            </div>
            <form onSubmit={handleResourceSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="grid flex-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
                <input required placeholder="Name *" aria-label="Name" value={resourceForm.name} onChange={(e) => setResourceForm({ ...resourceForm, name: e.target.value })} className={resourceInput} />
                {resourceType === "provider" ? (
                  <>
                    <select required aria-label="Provider type" value={resourceForm.providerType} onChange={(e) => setResourceForm({ ...resourceForm, providerType: e.target.value })} className={resourceInput}>
                      <option>Government</option><option>State Government</option><option>University</option><option>Corporate</option><option>Oil & Gas</option><option>Bank</option><option>Foundation</option><option>NGO</option><option>International Organization</option><option>Other</option>
                    </select>
                    <textarea placeholder="Description" aria-label="Description" rows="3" value={resourceForm.description} onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })} className={`${resourceInput} sm:col-span-2`} />
                    <input type="url" placeholder="Website" aria-label="Website" value={resourceForm.website} onChange={(e) => setResourceForm({ ...resourceForm, website: e.target.value })} className={resourceInput} />
                    <input type="email" placeholder="Email" aria-label="Email" value={resourceForm.email} onChange={(e) => setResourceForm({ ...resourceForm, email: e.target.value })} className={resourceInput} />
                    <input placeholder="Phone" aria-label="Phone" value={resourceForm.phone} onChange={(e) => setResourceForm({ ...resourceForm, phone: e.target.value })} className={resourceInput} />
                    <input placeholder="State" aria-label="State" value={resourceForm.state} onChange={(e) => setResourceForm({ ...resourceForm, state: e.target.value })} className={resourceInput} />
                    <input placeholder="Address" aria-label="Address" value={resourceForm.address} onChange={(e) => setResourceForm({ ...resourceForm, address: e.target.value })} className={`${resourceInput} sm:col-span-2`} />
                  </>
                ) : (
                  <>
                    <input placeholder="Short name" aria-label="Short name" value={resourceForm.shortName} onChange={(e) => setResourceForm({ ...resourceForm, shortName: e.target.value })} className={resourceInput} />
                    <select required aria-label="Institution type" value={resourceForm.institutionType} onChange={(e) => setResourceForm({ ...resourceForm, institutionType: e.target.value })} className={resourceInput}>
                      <option>University</option><option>Polytechnic</option><option>College of Education</option><option>Other</option>
                    </select>
                    <select aria-label="Ownership" value={resourceForm.ownership} onChange={(e) => setResourceForm({ ...resourceForm, ownership: e.target.value })} className={resourceInput}>
                      <option>Federal</option><option>State</option><option>Private</option><option>Other</option>
                    </select>
                    <input placeholder="State" aria-label="State" value={resourceForm.state} onChange={(e) => setResourceForm({ ...resourceForm, state: e.target.value })} className={resourceInput} />
                    <input placeholder="City" aria-label="City" value={resourceForm.city} onChange={(e) => setResourceForm({ ...resourceForm, city: e.target.value })} className={resourceInput} />
                    <input placeholder="LGA" aria-label="LGA" value={resourceForm.lga} onChange={(e) => setResourceForm({ ...resourceForm, lga: e.target.value })} className={resourceInput} />
                    <input type="url" placeholder="Website" aria-label="Website" value={resourceForm.website} onChange={(e) => setResourceForm({ ...resourceForm, website: e.target.value })} className={`${resourceInput} sm:col-span-2`} />
                  </>
                )}
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
                <button type="button" onClick={() => setResourceModalOpen(false)} className={secondaryButton}>Cancel</button>
                <button type="submit" disabled={resourceSubmitting} className={primaryButton}>
                  {resourceSubmitting ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
