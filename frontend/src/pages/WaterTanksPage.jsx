import { useEffect, useMemo, useState } from "react";
import Phase2Layout from "../components/Phase2Layout";

import {
  createWaterTank,
  getWaterTanks,
  updateWaterTank,
} from "../services/api";

const PAGE_SIZE = 6;

const TANK_STATUSES = [
  "normal",
  "low",
  "critical",
  "maintenance",
];

function getStatusClasses(status) {
  switch (status) {
    case "normal":
      return "bg-emerald-400/10 text-emerald-300";

    case "low":
      return "bg-amber-400/10 text-amber-300";

    case "critical":
      return "bg-red-400/10 text-red-300";

    case "maintenance":
      return "bg-violet-400/10 text-violet-300";

    default:
      return "bg-slate-400/10 text-slate-400";
  }
}

function getLevelPercentage(currentLevel, capacity) {
  if (!capacity || capacity <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      (Number(currentLevel) / Number(capacity)) * 100
    )
  );
}

function WaterTanksPage({ onNavigate }) {
  const [tanks, setTanks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editingTank, setEditingTank] = useState(null);

  const [form, setForm] = useState({
    tank_name: "",
    location: "",
    capacity_liters: "",
    current_level: "",
    status: "normal",
  });

  /* =========================
     LOAD TANKS
  ========================= */

  async function loadTanks() {
    try {
      setLoading(true);
      setError("");

      const data = await getWaterTanks({
        search,
        status: statusFilter,
      });

      setTanks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Failed to load water tanks."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTanks();
    }, 250);

    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  /* =========================
     RESET PAGE
  ========================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  /* =========================
     PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(tanks.length / PAGE_SIZE)
  );

  const paginatedTanks = useMemo(() => {
    const startIndex =
      (currentPage - 1) * PAGE_SIZE;

    return tanks.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [tanks, currentPage]);

  /* =========================
     OPEN CREATE MODAL
  ========================= */

  function openCreateModal() {
    setEditingTank(null);

    setForm({
      tank_name: "",
      location: "",
      capacity_liters: "",
      current_level: "",
      status: "normal",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }

  /* =========================
     OPEN EDIT MODAL
  ========================= */

  function openEditModal(tank) {
    setEditingTank(tank);

    setForm({
      tank_name: tank.tank_name || "",
      location: tank.location || "",
      capacity_liters:
        tank.capacity_liters !== null &&
        tank.capacity_liters !== undefined
          ? String(tank.capacity_liters)
          : "",
      current_level:
        tank.current_level !== null &&
        tank.current_level !== undefined
          ? String(tank.current_level)
          : "",
      status: tank.status || "normal",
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
    setEditingTank(null);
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

    const tankName = form.tank_name.trim();
    const location = form.location.trim();

    const capacity = Number(
      form.capacity_liters
    );

    const currentLevel =
      form.current_level === ""
        ? 0
        : Number(form.current_level);

    if (!tankName) {
      setError("Tank name is required.");
      return;
    }

    if (
      !form.capacity_liters ||
      Number.isNaN(capacity) ||
      capacity <= 0
    ) {
      setError(
        "Tank capacity must be greater than 0."
      );
      return;
    }

    if (
      Number.isNaN(currentLevel) ||
      currentLevel < 0
    ) {
      setError(
        "Current level cannot be negative."
      );
      return;
    }

    if (currentLevel > capacity) {
      setError(
        "Current level cannot be greater than tank capacity."
      );
      return;
    }

    const payload = {
      tank_name: tankName,
      location: location || null,
      capacity_liters: capacity,
      current_level: currentLevel,
      status: form.status,
    };

    try {
      setSaving(true);

      if (editingTank) {
        await updateWaterTank(
          editingTank.id,
          payload
        );

        setSuccess(
          "Water tank updated successfully."
        );
      } else {
        await createWaterTank(payload);

        setSuccess(
          "Water tank created successfully."
        );
      }

      setShowModal(false);
      setEditingTank(null);

      await loadTanks();
    } catch (err) {
      setError(
        err.message ||
          `Failed to ${
            editingTank ? "update" : "create"
          } water tank.`
      );
    } finally {
      setSaving(false);
    }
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
      activePage="water-tanks"
      sectionLabel="Water Supply Management"
      title="Water Tanks"
    >
      {/* Header */}

      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Phase 3
          </p>

          <h2 className="mt-2 text-3xl font-bold text-white">
            Water Tanks Monitoring
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Monitor tank capacity, current water levels, and tank status.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
        >
          + Add Water Tank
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
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Search Tank
            </label>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by tank name..."
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Tank Status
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

              {TANK_STATUSES.map((status) => (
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
      </div>

      {/* Tank Cards */}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-16 text-center text-sm text-slate-500">
          Loading water tanks...
        </div>
      ) : tanks.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-16 text-center">
          <div className="text-3xl">
            ▱
          </div>

          <p className="mt-3 text-sm font-semibold text-white">
            No water tanks found
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Try changing your search or status filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {paginatedTanks.map((tank) => {
            const percentage =
              getLevelPercentage(
                tank.current_level,
                tank.capacity_liters
              );

            return (
              <div
                key={tank.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl transition hover:border-cyan-400/20"
              >
                {/* Card Header */}

                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg">
                      💧
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {tank.tank_name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {tank.location || "Location not specified"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${getStatusClasses(
                      tank.status
                    )}`}
                  >
                    {tank.status}
                  </span>
                </div>

                {/* Level */}

                <div className="mt-6">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Current Level
                    </span>

                    <span className="text-xs font-semibold text-white">
                      {Number(
                        tank.current_level
                      ).toLocaleString()}{" "}
                      L
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-cyan-400 transition-all"
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-[10px] text-slate-500">
                    <span>
                      {percentage.toFixed(0)}% filled
                    </span>

                    <span>
                      Capacity:{" "}
                      {Number(
                        tank.capacity_liters
                      ).toLocaleString()}{" "}
                      L
                    </span>
                  </div>
                </div>

                {/* Stats */}

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-600">
                      Capacity
                    </p>

                    <p className="mt-1 text-sm font-semibold text-white">
                      {Number(
                        tank.capacity_liters
                      ).toLocaleString()}{" "}
                      L
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-600">
                      Available
                    </p>

                    <p className="mt-1 text-sm font-semibold text-white">
                      {Math.max(
                        0,
                        Number(
                          tank.capacity_liters
                        ) -
                          Number(
                            tank.current_level
                          )
                      ).toLocaleString()}{" "}
                      L
                    </p>
                  </div>
                </div>

                {/* Action */}

                <div className="mt-5 flex justify-end border-t border-white/5 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal(tank)
                    }
                    className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                  >
                    Edit Tank
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}

      {!loading && tanks.length > 0 && (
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

      {/* Create / Edit Modal */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">

            {/* Modal Header */}

            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {editingTank
                    ? "Edit Water Tank"
                    : "Add Water Tank"}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the tank monitoring details.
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
              {/* Tank Name */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Tank Name *
                </label>

                <input
                  type="text"
                  name="tank_name"
                  value={form.tank_name}
                  onChange={handleFormChange}
                  placeholder="e.g. North Water Tank"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                />
              </div>

              {/* Location */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Location
                </label>

                <input
                  type="text"
                  name="location"
                  value={form.location}
                  onChange={handleFormChange}
                  placeholder="e.g. North City"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                />
              </div>

              {/* Capacity + Current Level */}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">
                    Capacity (Liters) *
                  </label>

                  <input
                    type="number"
                    name="capacity_liters"
                    min="0.01"
                    step="0.01"
                    value={
                      form.capacity_liters
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="e.g. 100000"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">
                    Current Level (Liters)
                  </label>

                  <input
                    type="number"
                    name="current_level"
                    min="0"
                    step="0.01"
                    value={
                      form.current_level
                    }
                    onChange={
                      handleFormChange
                    }
                    placeholder="e.g. 75000"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                  />
                </div>
              </div>

              {/* Status */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Tank Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                >
                  {TANK_STATUSES.map(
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
                    : editingTank
                    ? "Update Tank"
                    : "Create Tank"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Phase2Layout>
  );
}

export default WaterTanksPage;