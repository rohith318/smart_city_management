import { useEffect, useMemo, useState } from "react";
import Phase2Layout from "../components/Phase2Layout";

import {
  createWaterSchedule,
  getWaterSchedules,
  updateWaterSchedule,
  getWaterZones,
} from "../services/api";


const PAGE_SIZE = 6;


const SUPPLY_STATUSES = [
  "scheduled",
  "in-progress",
  "completed",
  "cancelled",
];


function getToday() {
  return new Date().toISOString().split("T")[0];
}


function formatTime(time) {
  if (!time) {
    return "—";
  }

  return time.slice(0, 5);
}


function getStatusClasses(status) {
  switch (status) {
    case "scheduled":
      return "bg-cyan-400/10 text-cyan-300";

    case "in-progress":
      return "bg-amber-400/10 text-amber-300";

    case "completed":
      return "bg-emerald-400/10 text-emerald-300";

    case "cancelled":
      return "bg-red-400/10 text-red-300";

    default:
      return "bg-slate-400/10 text-slate-400";
  }
}


function WaterSchedulesPage({ onNavigate }) {
  const [schedules, setSchedules] = useState([]);
  const [zones, setZones] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [supplyDate, setSupplyDate] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  const [form, setForm] = useState({
    zone_id: "",
    supply_date: getToday(),
    start_time: "",
    end_time: "",
    supply_status: "scheduled",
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
     LOAD SCHEDULES
  ========================= */

  async function loadSchedules() {
    try {
      setLoading(true);
      setError("");

      const data = await getWaterSchedules({
        supplyDate,
        zoneId: zoneFilter,
        supplyStatus: statusFilter,
      });

      setSchedules(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      setError(
        err.message ||
          "Failed to load water supply schedules."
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
      loadSchedules();
    }, 250);

    return () => clearTimeout(timer);
  }, [supplyDate, zoneFilter, statusFilter]);


  /* =========================
     RESET PAGE
  ========================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [supplyDate, zoneFilter, statusFilter]);


  /* =========================
     PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(schedules.length / PAGE_SIZE)
  );


  const paginatedSchedules = useMemo(() => {
    const startIndex =
      (currentPage - 1) * PAGE_SIZE;

    return schedules.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [schedules, currentPage]);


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
     CREATE MODAL
  ========================= */

  function openCreateModal() {
    setEditingSchedule(null);

    setForm({
      zone_id:
        zones.length > 0
          ? String(zones[0].id)
          : "",
      supply_date:
        supplyDate || getToday(),
      start_time: "",
      end_time: "",
      supply_status: "scheduled",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }


  /* =========================
     EDIT MODAL
  ========================= */

  function openEditModal(schedule) {
    setEditingSchedule(schedule);

    setForm({
      zone_id: String(schedule.zone_id),
      supply_date:
        schedule.supply_date || getToday(),
      start_time:
        schedule.start_time
          ? schedule.start_time.slice(0, 5)
          : "",
      end_time:
        schedule.end_time
          ? schedule.end_time.slice(0, 5)
          : "",
      supply_status:
        schedule.supply_status || "scheduled",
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
    setEditingSchedule(null);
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

    if (!form.zone_id) {
      setError("Please select a water zone.");
      return;
    }

    if (!form.supply_date) {
      setError("Supply date is required.");
      return;
    }

    if (!form.start_time) {
      setError("Start time is required.");
      return;
    }

    if (!form.end_time) {
      setError("End time is required.");
      return;
    }

    if (form.start_time >= form.end_time) {
      setError(
        "End time must be later than start time."
      );
      return;
    }

    const payload = {
      supply_date: form.supply_date,
      start_time: form.start_time,
      end_time: form.end_time,
      supply_status: form.supply_status,
    };


    try {
      setSaving(true);

      if (editingSchedule) {
        await updateWaterSchedule(
          editingSchedule.id,
          payload
        );

        setSuccess(
          "Supply schedule updated successfully."
        );
      } else {
        await createWaterSchedule({
          zone_id: Number(form.zone_id),
          ...payload,
        });

        setSuccess(
          "Supply schedule created successfully."
        );
      }

      setShowModal(false);
      setEditingSchedule(null);

      await loadSchedules();
    } catch (err) {
      setError(
        err.message ||
          `Failed to ${
            editingSchedule
              ? "update"
              : "create"
          } supply schedule.`
      );
    } finally {
      setSaving(false);
    }
  }


  /* =========================
     QUICK STATUS UPDATE
  ========================= */

  async function handleStatusUpdate(
    schedule,
    nextStatus
  ) {
    try {
      setError("");
      setSuccess("");
      setSaving(true);

      await updateWaterSchedule(
        schedule.id,
        {
          supply_date:
            schedule.supply_date,
          start_time:
            schedule.start_time,
          end_time:
            schedule.end_time,
          supply_status: nextStatus,
        }
      );

      setSuccess(
        `Schedule marked as ${nextStatus}.`
      );

      await loadSchedules();
    } catch (err) {
      setError(
        err.message ||
          "Failed to update supply status."
      );
    } finally {
      setSaving(false);
    }
  }


  /* =========================
     CLEAR FILTERS
  ========================= */

  function clearFilters() {
    setSupplyDate("");
    setZoneFilter("");
    setStatusFilter("");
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
      activePage="water-schedules"
      sectionLabel="Water Supply Management"
      title="Supply Schedule"
    >

      {/* =========================
          HEADER
      ========================= */}

      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Phase 3
          </p>

          <h2 className="mt-2 text-3xl font-bold text-white">
            Water Supply Schedule
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Manage daily water supply schedules by zone.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={zones.length === 0}
          className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add Schedule
        </button>

      </div>


      {/* =========================
          MESSAGES
      ========================= */}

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


      {/* =========================
          FILTERS
      ========================= */}

      <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">

        <div className="grid gap-4 md:grid-cols-3">

          {/* Date */}

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Supply Date
            </label>

            <input
              type="date"
              value={supplyDate}
              onChange={(event) =>
                setSupplyDate(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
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
              Supply Status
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

              {SUPPLY_STATUSES.map(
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


      {/* =========================
          SCHEDULE TABLE
      ========================= */}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">

        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

          <div>
            <h3 className="text-sm font-semibold text-white">
              Supply Schedules
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {schedules.length} schedule
              {schedules.length === 1
                ? ""
                : "s"} found
            </p>
          </div>

        </div>


        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-slate-500">
            Loading supply schedules...
          </div>
        ) : schedules.length === 0 ? (
          <div className="px-5 py-16 text-center">

            <div className="text-3xl">
              ◷
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              No supply schedules found
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try changing the date or filters.
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[950px] text-left">

              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-500">

                  <th className="px-5 py-4 font-semibold">
                    Zone
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Supply Date
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Start Time
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    End Time
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>

                </tr>
              </thead>


              <tbody className="divide-y divide-white/5">

                {paginatedSchedules.map(
                  (schedule) => (

                    <tr
                      key={schedule.id}
                      className="transition hover:bg-white/[0.03]"
                    >

                      {/* Zone */}

                      <td className="px-5 py-4">

                        <p className="text-sm font-semibold text-white">
                          {getZoneName(
                            schedule.zone_id
                          )}
                        </p>

                      </td>


                      {/* Date */}

                      <td className="px-5 py-4">

                        <p className="text-sm text-slate-300">
                          {schedule.supply_date}
                        </p>

                      </td>


                      {/* Start */}

                      <td className="px-5 py-4">

                        <p className="text-sm text-slate-300">
                          {formatTime(
                            schedule.start_time
                          )}
                        </p>

                      </td>


                      {/* End */}

                      <td className="px-5 py-4">

                        <p className="text-sm text-slate-300">
                          {formatTime(
                            schedule.end_time
                          )}
                        </p>

                      </td>


                      {/* Status */}

                      <td className="px-5 py-4">

                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${getStatusClasses(
                            schedule.supply_status
                          )}`}
                        >
                          {schedule.supply_status}
                        </span>

                      </td>


                      {/* Actions */}

                      <td className="px-5 py-4">

                        <div className="flex justify-end gap-2">

                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(
                                schedule
                              )
                            }
                            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                          >
                            Edit
                          </button>


                          {schedule.supply_status !==
                            "completed" &&
                            schedule.supply_status !==
                              "cancelled" && (
                              <button
                                type="button"
                                disabled={saving}
                                onClick={() =>
                                  handleStatusUpdate(
                                    schedule,
                                    "completed"
                                  )
                                }
                                className="rounded-lg border border-emerald-400/10 bg-emerald-400/5 px-3 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Complete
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


      {/* =========================
          PAGINATION
      ========================= */}

      {!loading &&
        schedules.length > 0 && (
          <div className="mt-5 flex items-center justify-between">

            <p className="text-xs text-slate-500">
              Page {currentPage} of{" "}
              {totalPages}
            </p>

            <div className="flex gap-2">

              <button
                type="button"
                disabled={
                  currentPage === 1
                }
                onClick={
                  goToPreviousPage
                }
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={
                  currentPage === totalPages
                }
                onClick={goToNextPage}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>

            </div>

          </div>
        )}


      {/* =========================
          CREATE / EDIT MODAL
      ========================= */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">

          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">

            {/* Modal Header */}

            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">

              <div>
                <h3 className="text-lg font-semibold text-white">
                  {editingSchedule
                    ? "Edit Supply Schedule"
                    : "Add Supply Schedule"}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the daily water supply details.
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


            {/* Form */}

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
                    editingSchedule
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

                {editingSchedule && (
                  <p className="mt-1 text-[10px] text-slate-600">
                    The zone cannot be changed while editing a schedule.
                  </p>
                )}
              </div>


              {/* Date */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Supply Date *
                </label>

                <input
                  type="date"
                  name="supply_date"
                  value={
                    form.supply_date
                  }
                  onChange={
                    handleFormChange
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                />
              </div>


              {/* Time */}

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">
                    Start Time *
                  </label>

                  <input
                    type="time"
                    name="start_time"
                    value={
                      form.start_time
                    }
                    onChange={
                      handleFormChange
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                  />
                </div>


                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">
                    End Time *
                  </label>

                  <input
                    type="time"
                    name="end_time"
                    value={
                      form.end_time
                    }
                    onChange={
                      handleFormChange
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                  />
                </div>

              </div>


              {/* Status */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Supply Status
                </label>

                <select
                  name="supply_status"
                  value={
                    form.supply_status
                  }
                  onChange={
                    handleFormChange
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                >
                  {SUPPLY_STATUSES.map(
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


              {/* Buttons */}

              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingSchedule
                    ? "Update Schedule"
                    : "Create Schedule"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </Phase2Layout>
  );
}

export default WaterSchedulesPage;