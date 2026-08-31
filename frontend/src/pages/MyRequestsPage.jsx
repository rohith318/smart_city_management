import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getServiceRequests } from "../services/api";

function MyRequestsPage({ onNavigate }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        onNavigate("login");
        return;
      }

      const data = await getServiceRequests(token);
      setRequests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    onNavigate("home");
  };

  const pendingCount = requests.filter(
    (request) => request.status?.toLowerCase() === "pending"
  ).length;

  const completedCount = requests.filter(
    (request) => request.status?.toLowerCase() === "completed"
  ).length;

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-white">

      {/* Sidebar */}
      <Sidebar
        onNavigate={onNavigate}
        activePage="requests"
      />

      {/* Main Area */}
      <div className="ml-48 h-screen overflow-hidden">

        {/* Header */}
        <header className="flex h-[72px] items-center justify-between border-b border-white/10 bg-slate-950 px-7">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">
              Citizen Portal
            </p>

            <h1 className="text-lg font-bold">
              My Requests
            </h1>
          </div>

          <div className="flex items-center gap-3">

            {/* Notification */}
            <button
              onClick={() => onNavigate("notifications")}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-sm transition hover:bg-white/10"
            >
              🔔

              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-cyan-400" />
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold transition hover:bg-white/10"
            >
              Logout
            </button>

          </div>

        </header>


        {/* Content */}
        <main className="h-[calc(100vh-72px)] overflow-hidden px-6 py-7 lg:px-8">

          {/* Heading */}
          <div className="mb-6">

            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              SERVICE MANAGEMENT
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              My Requests
            </h2>

            <p className="mt-1 text-sm text-white/55">
              Track and manage your requests submitted to Smart City services.
            </p>

          </div>


          {/* Error */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}


          {/* Loading */}
          {loading && (
            <div className="mb-5 rounded-xl border border-white/10 bg-slate-900/70 px-5 py-4 text-sm text-white/50">
              Loading your requests...
            </div>
          )}


          {/* Summary Cards */}
          <div className="mb-6 grid grid-cols-3 gap-4">

            <SummaryCard
              icon="📋"
              label="Total Requests"
              value={requests.length}
            />

            <SummaryCard
              icon="⏳"
              label="Pending"
              value={pendingCount}
            />

            <SummaryCard
              icon="✓"
              label="Completed"
              value={completedCount}
            />

          </div>


          {/* Requests Panel */}
          <section className="rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl backdrop-blur-xl">

            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h3 className="text-base font-semibold">
                  Service Requests
                </h3>

                <p className="mt-1 text-xs text-white/45">
                  Your submitted city service requests.
                </p>
              </div>

              <button
                onClick={() => onNavigate("new-request")}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-5 py-2.5 text-xs font-semibold shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5"
              >
                + New Request
              </button>

            </div>


            {/* Table */}
            <div className="overflow-hidden">

              <table className="w-full text-left">

                <thead>
                  <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-white/40">

                    <th className="px-6 py-4 font-semibold">
                      Request ID
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Service
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Date
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Status
                    </th>

                  </tr>
                </thead>


                <tbody>

                  {requests.length === 0 && !loading ? (

                    <tr>

                      <td
                        colSpan="4"
                        className="px-6 py-12 text-center"
                      >

                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl">
                          📋
                        </div>

                        <h4 className="mt-4 text-sm font-semibold">
                          No service requests yet
                        </h4>

                        <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-white/45">
                          You haven't submitted any service requests.
                          Choose a Smart City service to get started.
                        </p>

                        <button
                          onClick={() => onNavigate("new-request")}
                          className="mt-5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-5 py-2.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-400/20"
                        >
                          Explore City Services →
                        </button>

                      </td>

                    </tr>

                  ) : (

                    requests.map((request) => (
                      <tr
                        key={request.id}
                        className="border-b border-white/10 text-sm"
                      >

                        <td className="px-6 py-4 font-medium text-cyan-300">
                          #{request.id}
                        </td>

                        <td className="px-6 py-4">
                          {request.service}
                        </td>

                        <td className="px-6 py-4 text-white/55">
                          {formatDate(request.created_at)}
                        </td>

                        <td className="px-6 py-4">
                          <StatusBadge status={request.status} />
                        </td>

                      </tr>
                    ))

                  )}

                </tbody>

              </table>

            </div>

          </section>

        </main>

      </div>

    </div>
  );
}


/* ================= SUMMARY CARD ================= */

function SummaryCard({
  icon,
  label,
  value,
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl backdrop-blur-xl">

      <div className="flex items-center justify-between">

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-lg">
          {icon}
        </div>

        <span className="text-2xl font-bold">
          {value}
        </span>

      </div>

      <p className="mt-4 text-xs text-white/50">
        {label}
      </p>

    </div>
  );
}


/* ================= STATUS ================= */

function StatusBadge({ status }) {
  const normalizedStatus = status?.toLowerCase() || "pending";

  const isCompleted = normalizedStatus === "completed";

  return (
    <span
      className={`inline-flex rounded-lg px-3 py-1.5 text-[10px] font-semibold capitalize ${
        isCompleted
          ? "bg-emerald-400/10 text-emerald-400"
          : "bg-amber-400/10 text-amber-400"
      }`}
    >
      {status || "pending"}
    </span>
  );
}


/* ================= DATE ================= */

function formatDate(date) {
  if (!date) {
    return "-";
  }

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


export default MyRequestsPage;