import { useEffect, useState } from "react";
import { getComplaints } from "../services/api";
import Phase2Layout from "../components/Phase2Layout";

const PAGE_SIZE = 6;

function ComplaintListPage({ onNavigate }) {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadComplaints() {
    try {
      setLoading(true);
      setError("");

      const data = await getComplaints({
        search,
        status,
        priority,
      });

      setComplaints(Array.isArray(data) ? data : []);
      setPage(1);
    } catch (err) {
      setError(err.message || "Failed to load complaints.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, [search, status, priority]);

  const totalPages = Math.max(
    1,
    Math.ceil(complaints.length / PAGE_SIZE)
  );

  const visibleComplaints = complaints.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  function statusClass(value) {
    const classes = {
      pending: "bg-yellow-400/10 text-yellow-300",
      assigned: "bg-blue-400/10 text-blue-300",
      "in-progress": "bg-purple-400/10 text-purple-300",
      resolved: "bg-emerald-400/10 text-emerald-300",
      rejected: "bg-red-400/10 text-red-300",
    };

    return classes[value] || "bg-white/10 text-white/60";
  }

  function priorityClass(value) {
    const classes = {
      low: "bg-white/10 text-white/60",
      medium: "bg-blue-400/10 text-blue-300",
      high: "bg-orange-400/10 text-orange-300",
      critical: "bg-red-400/10 text-red-300",
    };

    return classes[value] || "bg-white/10 text-white/60";
  }

  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="complaints"
      title="Complaint List"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Complaint Management
          </p>

          <h2 className="mt-1 text-2xl font-bold text-white">
            Complaint List
          </h2>

          <p className="mt-1 text-sm text-white/55">
            Search, filter, and manage citizen complaints.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("raise-complaint")}
          className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
        >
          + Raise Complaint
        </button>
      </div>

      <div className="mb-6 rounded-2xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl backdrop-blur-xl">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-white">
            Search & Filters
          </h3>

          <p className="mt-1 text-[11px] text-white/40">
            Find complaints using number, type, status, or priority.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="mb-2 block text-[11px] font-semibold text-white/60">
              Search
            </label>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Complaint number, type, citizen name"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs text-white placeholder-white/30 outline-none focus:border-cyan-400/50"
            />
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-semibold text-white/60">
              Status
            </label>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs text-white outline-none focus:border-cyan-400/50"
            >
              <option value="" className="bg-slate-900">
                All Statuses
              </option>

              <option value="pending" className="bg-slate-900">
                Pending
              </option>

              <option value="assigned" className="bg-slate-900">
                Assigned
              </option>

              <option value="in-progress" className="bg-slate-900">
                In Progress
              </option>

              <option value="resolved" className="bg-slate-900">
                Resolved
              </option>

              <option value="rejected" className="bg-slate-900">
                Rejected
              </option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-[11px] font-semibold text-white/60">
              Priority
            </label>

            <select
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs text-white outline-none focus:border-cyan-400/50"
            >
              <option value="" className="bg-slate-900">
                All Priorities
              </option>

              <option value="low" className="bg-slate-900">
                Low
              </option>

              <option value="medium" className="bg-slate-900">
                Medium
              </option>

              <option value="high" className="bg-slate-900">
                High
              </option>

              <option value="critical" className="bg-slate-900">
                Critical
              </option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-8 text-center text-sm text-white/50">
          Loading complaints...
        </div>
      ) : visibleComplaints.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-10 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-lg">
            📋
          </div>

          <p className="mt-4 text-sm font-semibold text-white">
            No complaints found
          </p>

          <p className="mt-1 text-xs text-white/40">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleComplaints.map((complaint) => (
              <div
                key={complaint.id}
                className="rounded-xl border border-white/10 bg-slate-950/70 p-5 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-cyan-400">
                      {complaint.complaint_number}
                    </p>

                    <h3 className="mt-2 text-sm font-bold text-white">
                      {complaint.title}
                    </h3>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-[9px] font-semibold ${statusClass(
                      complaint.status
                    )}`}
                  >
                    {complaint.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <p className="text-white/50">
                    Type:
                    <span className="ml-1 text-white/80">
                      {complaint.complaint_type}
                    </span>
                  </p>

                  <p className="text-white/50">
                    Location:
                    <span className="ml-1 text-white/80">
                      {complaint.location}
                    </span>
                  </p>
                </div>

                <p className="mt-4 line-clamp-2 text-xs leading-5 text-white/45">
                  {complaint.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <span
                    className={`rounded-full px-3 py-1 text-[9px] font-semibold ${priorityClass(
                      complaint.priority
                    )}`}
                  >
                    {complaint.priority}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        "complaint-details",
                        complaint.id
                      )
                    }
                    className="text-[10px] font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-center gap-4 pb-8">
            <button
              type="button"
              disabled={page === 1}
              onClick={() =>
                setPage((current) => current - 1)
              }
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-[10px] font-semibold text-white/70 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Previous
            </button>

            <span className="text-[11px] text-white/50">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() =>
                setPage((current) => current + 1)
              }
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-[10px] font-semibold text-white/70 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </>
      )}
    </Phase2Layout>
  );
}

export default ComplaintListPage;