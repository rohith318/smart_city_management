import { useEffect, useState } from "react";
import {
  getComplaint,
  getDepartments,
  getAssignedComplaints,
  assignComplaint,
} from "../services/api";
import Phase2Layout from "../components/Phase2Layout";

function ComplaintDetailsPage({ onNavigate, complaintId }) {
  const [complaint, setComplaint] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [assignment, setAssignment] = useState(null);

  const [loading, setLoading] = useState(true);
  const [assignmentLoading, setAssignmentLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [assignedTo, setAssignedTo] = useState("");

  const [error, setError] = useState("");
  const [assignmentError, setAssignmentError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadComplaint() {
      if (!complaintId) {
        setError("Complaint ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const data = await getComplaint(complaintId);
        setComplaint(data);
      } catch (err) {
        setError(err.message || "Failed to load complaint.");
      } finally {
        setLoading(false);
      }
    }

    loadComplaint();
  }, [complaintId]);

  useEffect(() => {
    async function loadAssignmentData() {
      if (!complaintId) {
        setAssignmentLoading(false);
        return;
      }

      try {
        setAssignmentLoading(true);
        setAssignmentError("");

        const [departmentData, assignedData] = await Promise.all([
          getDepartments(),
          getAssignedComplaints(),
        ]);

        setDepartments(
          Array.isArray(departmentData) ? departmentData : []
        );

        const assignments = Array.isArray(assignedData)
          ? assignedData
          : [];

        const currentAssignment = assignments.find(
          (item) =>
            Number(item.complaint_id) === Number(complaintId)
        );

        if (currentAssignment) {
          setAssignment(currentAssignment);

          if (currentAssignment.department_id) {
            setSelectedDepartment(
              String(currentAssignment.department_id)
            );
          }

          if (currentAssignment.assigned_to !== undefined) {
            setAssignedTo(
              String(currentAssignment.assigned_to)
            );
          }
        }
      } catch (err) {
        setAssignmentError(
          err.message || "Failed to load assignment information."
        );
      } finally {
        setAssignmentLoading(false);
      }
    }

    loadAssignmentData();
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

  function priorityClass(priority) {
    const classes = {
      low: "bg-white/10 text-white/60",
      medium: "bg-blue-400/10 text-blue-300",
      high: "bg-orange-400/10 text-orange-300",
      critical: "bg-red-400/10 text-red-300",
    };

    return classes[priority] || "bg-white/10 text-white/60";
  }

  function getDepartmentName(departmentId) {
    const department = departments.find(
      (item) => Number(item.id) === Number(departmentId)
    );

    return department?.department_name || "Unknown Department";
  }

  async function handleAssignment(event) {
    event.preventDefault();

    setAssignmentError("");
    setSuccess("");

    if (!selectedDepartment) {
      setAssignmentError("Please select a department.");
      return;
    }

    if (!assignedTo.trim()) {
      setAssignmentError("Please enter the assigned user ID.");
      return;
    }

    if (!Number.isInteger(Number(assignedTo))) {
      setAssignmentError("Assigned user ID must be a valid number.");
      return;
    }

    try {
      setSaving(true);

      const result = await assignComplaint({
        complaint_id: Number(complaintId),
        department_id: Number(selectedDepartment),
        assigned_to: Number(assignedTo),
      });

      setAssignment(result);

      setSuccess(
        assignment
          ? "Complaint reassigned successfully."
          : "Complaint assigned successfully."
      );

      const updatedAssignments = await getAssignedComplaints();

      const assignments = Array.isArray(updatedAssignments)
        ? updatedAssignments
        : [];

      const currentAssignment = assignments.find(
        (item) =>
          Number(item.complaint_id) === Number(complaintId)
      );

      if (currentAssignment) {
        setAssignment(currentAssignment);
      }
    } catch (err) {
      setAssignmentError(
        err.message || "Failed to assign complaint."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Phase2Layout
        onNavigate={onNavigate}
        activePage="complaints"
        title="Complaint Details"
      >
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-10 text-center text-sm text-white/50">
          Loading complaint details...
        </div>
      </Phase2Layout>
    );
  }

  if (error) {
    return (
      <Phase2Layout
        onNavigate={onNavigate}
        activePage="complaints"
        title="Complaint Details"
      >
        <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      </Phase2Layout>
    );
  }

  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="complaints"
      title="Complaint Details"
    >
      <div className="mb-5">
        <button
          type="button"
          onClick={() => onNavigate("complaints")}
          className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
        >
          ← Back to Complaint List
        </button>
      </div>

      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
          Complaint Management
        </p>

        <h2 className="mt-1 text-2xl font-bold text-white">
          Complaint Details
        </h2>

        <p className="mt-1 text-sm text-white/55">
          View complete complaint information, assignment, and progress.
        </p>
      </div>

      {/* =========================================
          COMPLAINT INFORMATION
      ========================================= */}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-[10px] font-semibold text-cyan-400">
                {complaint.complaint_number}
              </p>

              <h3 className="mt-2 text-lg font-bold text-white">
                {complaint.title}
              </h3>

              <p className="mt-2 text-xs text-white/45">
                {complaint.complaint_type}
              </p>
            </div>

            <div className="flex gap-2">
              <span
                className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${statusClass(
                  complaint.status
                )}`}
              >
                {complaint.status}
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-[9px] font-semibold ${priorityClass(
                  complaint.priority
                )}`}
              >
                {complaint.priority}
              </span>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
              Description
            </p>

            <p className="mt-2 text-sm leading-6 text-white/75">
              {complaint.description}
            </p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                Location
              </p>

              <p className="mt-2 text-sm text-white/75">
                {complaint.location}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                Citizen ID
              </p>

              <p className="mt-2 text-sm text-white/75">
                {complaint.citizen_id}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                Created At
              </p>

              <p className="mt-2 text-sm text-white/75">
                {complaint.created_at
                  ? new Date(
                      complaint.created_at
                    ).toLocaleString()
                  : "-"}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                Updated At
              </p>

              <p className="mt-2 text-sm text-white/75">
                {complaint.updated_at
                  ? new Date(
                      complaint.updated_at
                    ).toLocaleString()
                  : "-"}
              </p>
            </div>
          </div>
        </div>

        {/* =========================================
            ATTACHMENTS
        ========================================= */}

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl">
          <h3 className="text-sm font-bold text-white">
            Attachments
          </h3>

          <p className="mt-1 text-[10px] text-white/40">
            Complaint images and uploaded files.
          </p>

          {complaint.attachments &&
          complaint.attachments.length > 0 ? (
            <div className="mt-5 space-y-3">
              {complaint.attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                >
                  <p className="text-xs font-semibold text-white">
                    {attachment.file_name}
                  </p>

                  <p className="mt-2 break-all text-[9px] text-white/35">
                    {attachment.file_path}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-5 text-center text-xs text-white/40">
              No attachments available.
            </div>
          )}
        </div>
      </div>

      {/* =========================================
          ASSIGNMENT MANAGEMENT
      ========================================= */}

      <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Complaint Assignment
            </p>

            <h3 className="mt-1 text-lg font-bold text-white">
              {assignment
                ? "Reassign Complaint"
                : "Assign Complaint"}
            </h3>

            <p className="mt-1 text-xs text-white/45">
              Assign this complaint to the appropriate city department.
            </p>
          </div>

          {assignment && (
            <span className="rounded-full bg-blue-400/10 px-3 py-1.5 text-[9px] font-semibold text-blue-300">
              Assigned
            </span>
          )}
        </div>

        {assignmentLoading ? (
          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-5">
            <p className="text-xs text-white/40">
              Loading assignment information...
            </p>
          </div>
        ) : (
          <>
            {assignment && (
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-[9px] uppercase tracking-wider text-white/35">
                    Department
                  </p>

                  <p className="mt-2 text-sm font-semibold text-white">
                    {getDepartmentName(
                      assignment.department_id
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-[9px] uppercase tracking-wider text-white/35">
                    Assigned To
                  </p>

                  <p className="mt-2 text-sm font-semibold text-white">
                    User ID {assignment.assigned_to}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-[9px] uppercase tracking-wider text-white/35">
                    Assigned At
                  </p>

                  <p className="mt-2 text-sm font-semibold text-white">
                    {assignment.assigned_at
                      ? new Date(
                          assignment.assigned_at
                        ).toLocaleString()
                      : "-"}
                  </p>
                </div>
              </div>
            )}

            <form
              onSubmit={handleAssignment}
              className="mt-6 grid gap-4 md:grid-cols-3"
            >
              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-white/45">
                  Department
                </label>

                <select
                  value={selectedDepartment}
                  onChange={(event) =>
                    setSelectedDepartment(event.target.value)
                  }
                  className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 text-xs text-white outline-none focus:border-cyan-400"
                >
                  <option value="">
                    Select department
                  </option>

                  {departments.map((department) => (
                    <option
                      key={department.id}
                      value={department.id}
                    >
                      {department.department_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-white/45">
                  Assigned User ID
                </label>

                <input
                  type="number"
                  min="1"
                  value={assignedTo}
                  onChange={(event) =>
                    setAssignedTo(event.target.value)
                  }
                  placeholder="Enter user ID"
                  className="w-full rounded-lg border border-white/10 bg-slate-900 px-4 py-3 text-xs text-white outline-none placeholder:text-white/25 focus:border-cyan-400"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-cyan-500 px-5 py-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : assignment
                      ? "Reassign Complaint"
                      : "Assign Complaint"}
                </button>
              </div>
            </form>

            {assignmentError && (
              <div className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-xs text-red-300">
                {assignmentError}
              </div>
            )}

            {success && (
              <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-xs text-emerald-300">
                {success}
              </div>
            )}
          </>
        )}
      </div>

      {/* =========================================
          ACTIONS
      ========================================= */}

      <div className="mt-5 flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={() =>
            onNavigate(
              "complaint-tracking",
              complaintId
            )
          }
          className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
        >
          Track Complaint
        </button>

        <button
          type="button"
          onClick={() => onNavigate("complaints")}
          className="rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
        >
          Back to Complaints
        </button>
      </div>
    </Phase2Layout>
  );
}

export default ComplaintDetailsPage;