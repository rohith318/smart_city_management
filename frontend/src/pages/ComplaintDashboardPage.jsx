import { useEffect, useState } from "react";
import { getComplaints } from "../services/api";
import Phase2Layout from "../components/Phase2Layout";

function ComplaintDashboardPage({ onNavigate }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadComplaints() {
      try {
        const data = await getComplaints();
        setComplaints(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Failed to load complaints.");
      } finally {
        setLoading(false);
      }
    }

    loadComplaints();
  }, []);

  const total = complaints.length;

  const pending = complaints.filter(
    (item) => item.status === "pending"
  ).length;

  const assigned = complaints.filter(
    (item) => item.status === "assigned"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "resolved"
  ).length;

  const critical = complaints.filter(
    (item) => item.priority === "critical"
  ).length;

  const cards = [
    {
      title: "Total Complaints",
      value: total,
      icon: "📋",
    },
    {
      title: "Pending Complaints",
      value: pending,
      icon: "⏳",
    },
    {
      title: "Assigned Complaints",
      value: assigned,
      icon: "👤",
    },
    {
      title: "Resolved Complaints",
      value: resolved,
      icon: "✓",
    },
    {
      title: "Critical Complaints",
      value: critical,
      icon: "⚠️",
    },
  ];

  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="complaint-dashboard"
      title="Complaint Dashboard"
    >
      {/* Page Heading */}
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Complaint Management
          </p>

          <h2 className="mt-1 text-2xl font-bold text-white">
            Complaint Dashboard
          </h2>

          <p className="mt-1 text-sm text-white/55">
            Monitor, track, and manage citizen complaints.
          </p>
        </div>

        <div className="flex gap-3">

          <button
            type="button"
            onClick={() => onNavigate("raise-complaint")}
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            + Raise Complaint
          </button>

          <button
            type="button"
            onClick={() => onNavigate("complaints")}
            className="rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            View Complaints
          </button>

        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Dashboard Cards */}
      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-8 text-center text-sm text-white/50 backdrop-blur-xl">
          Loading complaints...
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

          {cards.map((card) => (
            <div
              key={card.title}
              className="rounded-xl border border-white/15 bg-slate-950/70 p-5 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/30"
            >
              <div className="flex items-center justify-between">

                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
                  {card.icon}
                </div>

                <p className="text-2xl font-bold text-white">
                  {card.value}
                </p>

              </div>

              <p className="mt-4 text-xs font-medium text-white/55">
                {card.title}
              </p>

            </div>
          ))}

        </div>
      )}

      {/* Quick Actions */}
      <section className="mt-7">

        <div className="mb-4">
          <h3 className="text-lg font-bold text-white">
            Complaint Services
          </h3>

          <p className="text-xs text-white/50">
            Access complaint management functions.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

          <ComplaintAction
            icon="📝"
            title="Raise Complaint"
            description="Submit a new complaint with location and priority."
            onClick={() => onNavigate("raise-complaint")}
          />

          <ComplaintAction
            icon="📋"
            title="Complaint List"
            description="Search and filter submitted complaints."
            onClick={() => onNavigate("complaints")}
          />

          <ComplaintAction
            icon="⌁"
            title="Track Complaint"
            description="View complaint progress and status history."
            onClick={() => onNavigate("complaint-tracking")}
          />

          <ComplaintAction
            icon="🏢"
            title="Departments"
            description="Manage city departments and assignments."
            onClick={() => onNavigate("departments")}
          />

        </div>

      </section>

      {/* Recent Complaints */}
      <section className="mt-7 pb-8">

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl backdrop-blur-xl">

          <div className="mb-4 flex items-center justify-between">

            <div>
              <h3 className="text-sm font-bold text-white">
                Recent Complaints
              </h3>

              <p className="mt-1 text-[11px] text-white/40">
                Latest citizen complaints
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate("complaints")}
              className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
            >
              View All →
            </button>

          </div>

          {complaints.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">

              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10">
                📋
              </div>

              <p className="mt-3 text-xs font-semibold text-white">
                No complaints yet
              </p>

              <p className="mt-1 text-[10px] text-white/40">
                New complaints will appear here.
              </p>

            </div>
          ) : (
            <div className="space-y-3">

              {complaints.slice(0, 5).map((complaint) => (
                <div
                  key={complaint.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >

                  <div>
                    <p className="text-xs font-semibold text-cyan-400">
                      {complaint.complaint_number}
                    </p>

                    <p className="mt-1 text-sm font-semibold text-white">
                      {complaint.title}
                    </p>

                    <p className="mt-1 text-[11px] text-white/40">
                      {complaint.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">

                    <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold text-white/70">
                      {complaint.priority}
                    </span>

                    <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-[10px] font-semibold text-cyan-300">
                      {complaint.status}
                    </span>

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

      </section>
    </Phase2Layout>
  );
}

function ComplaintAction({
  icon,
  title,
  description,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[145px] rounded-xl border border-white/15 bg-slate-950/70 p-5 text-left shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-slate-900/80"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
        {icon}
      </div>

      <h4 className="mt-4 text-sm font-semibold text-white">
        {title}
      </h4>

      <p className="mt-2 text-xs leading-5 text-white/50">
        {description}
      </p>

      <p className="mt-3 text-[11px] font-semibold text-cyan-400">
        Open →
      </p>
    </button>
  );
}

export default ComplaintDashboardPage;