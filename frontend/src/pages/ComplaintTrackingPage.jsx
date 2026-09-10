import { useEffect, useState } from "react";
import { getComplaint, getComplaintHistory } from "../services/api";
import Phase2Layout from "../components/Phase2Layout";

function ComplaintTrackingPage({ onNavigate, complaintId }) {
  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTracking() {
      if (!complaintId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [complaintData, historyData] = await Promise.all([
          getComplaint(complaintId),
          getComplaintHistory(complaintId),
        ]);

        setComplaint(complaintData);
        setHistory(Array.isArray(historyData) ? historyData : []);
      } catch (err) {
        setError(
          err.message || "Failed to load complaint tracking."
        );
      } finally {
        setLoading(false);
      }
    }

    loadTracking();
  }, [complaintId]);

  function statusClass(status) {
    const classes = {
      pending: "bg-yellow-400/10 text-yellow-300",
      assigned: "bg-blue-400/10 text-blue-300",
      "in-progress": "bg-purple-400/10 text-purple-300",
      resolved: "bg-emerald-400/10 text-emerald-300",
      rejected: "bg-red-400/10 text-red-300",
    };

    return classes[status] || "bg-white/10 text-white/60";
  }

  /* =========================================
     DIRECT SIDEBAR ACCESS
     ========================================= */

  if (!complaintId) {
    return (
      <Phase2Layout
        onNavigate={onNavigate}
        activePage="complaint-tracking"
        title="Complaint Tracking"
      >
        <div className="mb-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Complaint Management
          </p>

          <h2 className="mt-1 text-2xl font-bold text-white">
            Complaint Tracking
          </h2>

          <p className="mt-1 text-sm text-white/55">
            Track the progress and status history of your complaints.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-12 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl">
            🔎
          </div>

          <h3 className="mt-5 text-lg font-bold text-white">
            Select a Complaint to Track
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/45">
            Choose a complaint from your complaint list to view its
            current status, progress, and complete status history.
          </p>

          <button
            type="button"
            onClick={() => onNavigate("complaints")}
            className="mt-6 rounded-lg bg-cyan-500 px-6 py-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            View Complaints →
          </button>
        </div>
      </Phase2Layout>
    );
  }

  /* =========================================
     LOADING
     ========================================= */

  if (loading) {
    return (
      <Phase2Layout
        onNavigate={onNavigate}
        activePage="complaint-tracking"
        title="Complaint Tracking"
      >
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-10 text-center shadow-2xl">
          <p className="text-sm text-white/50">
            Loading complaint tracking...
          </p>
        </div>
      </Phase2Layout>
    );
  }

  /* =========================================
     ERROR
     ========================================= */

  if (error) {
    return (
      <Phase2Layout
        onNavigate={onNavigate}
        activePage="complaint-tracking"
        title="Complaint Tracking"
      >
        <div className="mb-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            Complaint Management
          </p>

          <h2 className="mt-1 text-2xl font-bold text-white">
            Complaint Tracking
          </h2>

          <p className="mt-1 text-sm text-white/55">
            Track the progress and status history of your complaint.
          </p>
        </div>

        <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-5">
          <p className="text-sm font-semibold text-red-300">
            Unable to load complaint
          </p>

          <p className="mt-2 text-xs text-red-300/70">
            {error}
          </p>

          <button
            type="button"
            onClick={() => onNavigate("complaints")}
            className="mt-5 rounded-lg border border-red-400/20 bg-red-400/10 px-5 py-2.5 text-xs font-semibold text-red-200 hover:bg-red-400/20"
          >
            Back to Complaints
          </button>
        </div>
      </Phase2Layout>
    );
  }

  /* =========================================
     TRACKING PAGE
     ========================================= */

  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="complaint-tracking"
      title="Complaint Tracking"
    >
      <div className="mb-5">
        <button
          type="button"
          onClick={() =>
            onNavigate("complaint-details", complaintId)
          }
          className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
        >
          ← Back to Complaint Details
        </button>
      </div>

      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
          Complaint Management
        </p>

        <h2 className="mt-1 text-2xl font-bold text-white">
          Complaint Tracking
        </h2>

        <p className="mt-1 text-sm text-white/55">
          Track complaint progress and status history.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-[10px] font-semibold text-cyan-400">
              {complaint.complaint_number}
            </p>

            <h3 className="mt-2 text-lg font-bold text-white">
              {complaint.title}
            </h3>

            <p className="mt-2 text-xs text-white/45">
              {complaint.location}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${statusClass(
              complaint.status
            )}`}
          >
            {complaint.status}
          </span>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-bold text-white">
            Complaint Progress
          </h3>

          <p className="mt-1 text-[10px] text-white/40">
            Complete status history for this complaint.
          </p>
        </div>

        {history.length === 0 ? (
          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center">
            <p className="text-xs text-white/40">
              No status history available.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {history.map((item, index) => (
              <div
                key={item.id || index}
                className="flex gap-4"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-400/40 bg-cyan-400/10 text-[10px] font-bold text-cyan-300">
                  {index + 1}
                </div>

                <div className="flex-1 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-[9px] font-semibold ${statusClass(
                        item.new_status
                      )}`}
                    >
                      {item.new_status}
                    </span>

                    <span className="text-[9px] text-white/35">
                      {item.updated_at
                        ? new Date(
                            item.updated_at
                          ).toLocaleString()
                        : ""}
                    </span>
                  </div>

                  {item.old_status && (
                    <p className="mt-3 text-[10px] text-white/45">
                      Previous status:{" "}
                      <span className="text-white/70">
                        {item.old_status}
                      </span>
                    </p>
                  )}

                  {item.remarks && (
                    <p className="mt-2 text-xs leading-5 text-white/70">
                      {item.remarks}
                    </p>
                  )}

                  {item.updated_by && (
                    <p className="mt-2 text-[10px] text-white/35">
                      Updated by user ID: {item.updated_by}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-7 flex flex-wrap gap-3 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={() =>
              onNavigate("complaint-details", complaintId)
            }
            className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
          >
            View Complaint Details
          </button>

          <button
            type="button"
            onClick={() => onNavigate("complaints")}
            className="rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            Back to Complaints
          </button>
        </div>
      </div>
    </Phase2Layout>
  );
}

export default ComplaintTrackingPage;