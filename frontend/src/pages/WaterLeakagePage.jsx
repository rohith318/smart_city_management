import { useEffect, useMemo, useState } from "react";
import Phase2Layout from "../components/Phase2Layout";

import {
  createWaterLeakReport,
  getWaterLeakReports,
  updateWaterLeakReport,
  getWaterZones,
} from "../services/api";

const PAGE_SIZE = 6;

const LEAK_STATUSES = [
  "pending",
  "in-progress",
  "resolved",
  "rejected",
];

function getStatusClasses(status) {
  switch (status) {
    case "pending":
      return "bg-amber-400/10 text-amber-300";

    case "in-progress":
      return "bg-cyan-400/10 text-cyan-300";

    case "resolved":
      return "bg-emerald-400/10 text-emerald-300";

    case "rejected":
      return "bg-red-400/10 text-red-300";

    default:
      return "bg-slate-400/10 text-slate-400";
  }
}

function WaterLeakReportsPage({ onNavigate }) {
  const [reports, setReports] = useState([]);
  const [zones, setZones] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editingReport, setEditingReport] = useState(null);

  const [form, setForm] = useState({
    zone_id: "",
    location: "",
    description: "",
    status: "pending",
  });

  /* =========================
     LOAD ZONES
  ========================= */

  async function loadZones() {
    try {
      const data = await getWaterZones();

      setZones(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Failed to load water zones."
      );
    }
  }

  /* =========================
     LOAD REPORTS
  ========================= */

  async function loadReports() {
    try {
      setLoading(true);
      setError("");

      const data = await getWaterLeakReports({
        search,
        status: statusFilter,
        zoneId: zoneFilter,
      });

      setReports(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      setError(
        err.message ||
          "Failed to load leakage reports."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadZones();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadReports();
    }, 250);

    return () => clearTimeout(timer);
  }, [search, statusFilter, zoneFilter]);

  /* =========================
     RESET PAGE
  ========================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, zoneFilter]);

  /* =========================
     PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(reports.length / PAGE_SIZE)
  );

  const paginatedReports = useMemo(() => {
    const startIndex =
      (currentPage - 1) * PAGE_SIZE;

    return reports.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [reports, currentPage]);

  /* =========================
     ZONE NAME
  ========================= */

  function getZoneName(zoneId) {
    const zone = zones.find(
      (item) => item.id === zoneId
    );

    return zone
      ? `${zone.zone_name} (${zone.zone_code})`
      : `Zone #${zoneId}`;
  }

  /* =========================
     CREATE
  ========================= */

  function openCreateModal() {
    setEditingReport(null);

    setForm({
      zone_id:
        zones.length > 0
          ? String(zones[0].id)
          : "",
      location: "",
      description: "",
      status: "pending",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  /* =========================
     EDIT
  ========================= */

  function openEditModal(report) {
    setEditingReport(report);

    setForm({
      zone_id: String(report.zone_id),
      location: report.location || "",
      description: report.description || "",
      status: report.status || "pending",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  function closeModal() {
    if (saving) {
      return;
    }

    setShowModal(false);
    setEditingReport(null);
  }

  /* =========================
     FORM CHANGE
  ========================= */

  function handleFormChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  /* =========================
     CREATE / UPDATE
  ========================= */

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const location = form.location.trim();
    const description = form.description.trim();

    if (!form.zone_id) {
      setError("Please select a water zone.");
      return;
    }

    if (!location) {
      setError("Location is required.");
      return;
    }

    if (!description) {
      setError("Description is required.");
      return;
    }

    try {
      setSaving(true);

      if (editingReport) {
        await updateWaterLeakReport(
          editingReport.id,
          {
            location,
            description,
            status: form.status,
          }
        );

        setSuccess(
          "Leakage report updated successfully."
        );
      } else {
        await createWaterLeakReport({
          zone_id: Number(form.zone_id),
          location,
          description,
        });

        setSuccess(
          "Leakage report created successfully."
        );
      }

      setShowModal(false);
      setEditingReport(null);

      await loadReports();
    } catch (err) {
      setError(
        err.message ||
          `Failed to ${
            editingReport
              ? "update"
              : "create"
          } leakage report.`
      );
    } finally {
      setSaving(false);
    }
  }

  /* =========================
     QUICK STATUS UPDATE
  ========================= */

  async function handleStatusUpdate(
    report,
    nextStatus
  ) {
    try {
      setError("");
      setSuccess("");
      setSaving(true);

      await updateWaterLeakReport(
        report.id,
        {
          location: report.location,
          description: report.description,
          status: nextStatus,
        }
      );

      setSuccess(
        `Leakage report marked as ${nextStatus}.`
      );

      await loadReports();
    } catch (err) {
      setError(
        err.message ||
          "Failed to update leakage status."
      );
    } finally {
      setSaving(false);
    }
  }

  /* =========================
     CLEAR FILTERS
  ========================= */

  function clearFilters() {
    setSearch("");
    setStatusFilter("");
    setZoneFilter("");
  }

  /* =========================
     PAGINATION
  ========================= */

  function goToPreviousPage() {
    setCurrentPage((page) =>
      Math.max(1, page - 1)
    );
  }

  function goToNextPage() {
    setCurrentPage((page) =>
      Math.min(totalPages, page + 1)
    );
  }

  /* =========================
     RENDER
  ========================= */

  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="water-leaks"
      sectionLabel="Water Supply Management"
      title="Leakage Reports"
    >
      {/* Header */}

      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Phase 3
          </p>

          <h2 className="mt-2 text-3xl font-bold text-white">
            Water Leakage Reports
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Report water leaks and track their resolution status.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={zones.length === 0}
          className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Report Leakage
        </button>
      </div>

      {/* Messages */}

      {error && (
        <div className="mb-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {/* Filters */}

      <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
        <div className="grid gap-4 md:grid-cols-3">
          {/* Search */}

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Search
            </label>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search location or description..."
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
            />
          </div>

          {/* Zone */}

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Water Zone
            </label>

            <select
              value={zoneFilter}
              onChange={(event) =>
                setZoneFilter(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
            >
              <option value="">
                All Zones
              </option>

              {zones.map((zone) => (
                <option
                  key={zone.id}
                  value={zone.id}
                >
                  {zone.zone_name}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Leakage Status
            </label>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
            >
              <option value="">
                All Statuses
              </option>

              {LEAK_STATUSES.map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Reports */}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Leakage Reports
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {reports.length} report
              {reports.length === 1
                ? ""
                : "s"} found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-slate-500">
            Loading leakage reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="text-3xl">
              ⚠
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              No leakage reports found
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try changing your filters or report a new leakage.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4 font-semibold">
                    Zone
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Location
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Description
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Reported By
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Status
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Created
                  </th>

                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {paginatedReports.map(
                  (report) => (
                    <tr
                      key={report.id}
                      className="transition hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-white">
                          {getZoneName(
                            report.zone_id
                          )}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[180px] text-sm text-slate-300">
                          {report.location}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="max-w-[280px] truncate text-sm text-slate-400">
                          {report.description}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-slate-400">
                          User #{report.reported_by}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${getStatusClasses(
                            report.status
                          )}`}
                        >
                          {report.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs text-slate-500">
                          {report.created_at
                            ? new Date(
                                report.created_at
                              ).toLocaleDateString()
                            : "—"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(
                                report
                              )
                            }
                            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                          >
                            Edit
                          </button>

                          {report.status ===
                            "pending" && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                handleStatusUpdate(
                                  report,
                                  "in-progress"
                                )
                              }
                              className="rounded-lg border border-cyan-400/10 bg-cyan-400/5 px-3 py-2 text-xs font-medium text-cyan-300 transition hover:bg-cyan-400/10 disabled:opacity-50"
                            >
                              Start
                            </button>
                          )}

                          {report.status ===
                            "in-progress" && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                handleStatusUpdate(
                                  report,
                                  "resolved"
                                )
                              }
                              className="rounded-lg border border-emerald-400/10 bg-emerald-400/5 px-3 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-400/10 disabled:opacity-50"
                            >
                              Resolve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}

      {!loading && reports.length > 0 && (
        <div className="mt-5 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Page {currentPage} of{" "}
            {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={goToPreviousPage}
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={
                currentPage === totalPages
              }
              onClick={goToNextPage}
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">

            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {editingReport
                    ? "Edit Leakage Report"
                    : "Report Water Leakage"}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the leakage details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 px-6 py-6"
            >
              {/* Zone */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Water Zone *
                </label>

                <select
                  name="zone_id"
                  value={form.zone_id}
                  onChange={handleFormChange}
                  disabled={Boolean(
                    editingReport
                  )}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    Select Water Zone
                  </option>

                  {zones.map((zone) => (
                    <option
                      key={zone.id}
                      value={zone.id}
                    >
                      {zone.zone_name} (
                      {zone.zone_code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Location */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Location *
                </label>

                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleFormChange}
                  placeholder="e.g. Central City Main Road"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                />
              </div>

              {/* Description */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Description *
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  rows="4"
                  placeholder="Describe the water leakage..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                />
              </div>

              {/* Status */}

              {editingReport && (
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">
                    Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={
                      handleFormChange
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                  >
                    {LEAK_STATUSES.map(
                      (status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}

              {/* Buttons */}

              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-white/10 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingReport
                    ? "Update Report"
                    : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Phase2Layout>
  );
}

export default WaterLeakReportsPage;