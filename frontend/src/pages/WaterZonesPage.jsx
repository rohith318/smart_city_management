import { useEffect, useMemo, useState } from "react";
import Phase2Layout from "../components/Phase2Layout";

import {
  createWaterZone,
  getWaterZones,
  updateWaterZone,
  deleteWaterZone,
} from "../services/api";


const PAGE_SIZE = 6;


function WaterZonesPage({ onNavigate }) {
  const [zones, setZones] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editingZone, setEditingZone] = useState(null);

  const [deleteZone, setDeleteZone] = useState(null);

  const [form, setForm] = useState({
    zone_code: "",
    zone_name: "",
    area_name: "",
    population: "",
    status: "active",
  });


  /* =========================
     LOAD ZONES
  ========================= */

  async function loadZones() {
    try {
      setLoading(true);
      setError("");

      const data = await getWaterZones({
        search,
        status: statusFilter,
      });

      setZones(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Failed to load water zones."
      );
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    const timer = setTimeout(() => {
      loadZones();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, statusFilter]);


  /* =========================
     RESET PAGE WHEN FILTER CHANGES
  ========================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);


  /* =========================
     PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(zones.length / PAGE_SIZE)
  );

  const paginatedZones = useMemo(() => {
    const startIndex =
      (currentPage - 1) * PAGE_SIZE;

    return zones.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [zones, currentPage]);


  /* =========================
     FORM HANDLING
  ========================= */

  function openCreateModal() {
    setEditingZone(null);

    setForm({
      zone_code: "",
      zone_name: "",
      area_name: "",
      population: "",
      status: "active",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  }


  function openEditModal(zone) {
    setEditingZone(zone);

    setForm({
      zone_code: zone.zone_code || "",
      zone_name: zone.zone_name || "",
      area_name: zone.area_name || "",
      population:
        zone.population !== null &&
        zone.population !== undefined
          ? String(zone.population)
          : "",
      status: zone.status || "active",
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
    setEditingZone(null);
  }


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

    const zoneCode = form.zone_code.trim();
    const zoneName = form.zone_name.trim();
    const areaName = form.area_name.trim();

    if (!zoneCode) {
      setError("Zone code is required.");
      return;
    }

    if (!zoneName) {
      setError("Zone name is required.");
      return;
    }

    if (
      form.population !== "" &&
      Number(form.population) < 0
    ) {
      setError("Population cannot be negative.");
      return;
    }

    const payload = {
      zone_code: zoneCode,
      zone_name: zoneName,
      area_name: areaName || null,
      population:
        form.population === ""
          ? null
          : Number(form.population),
      status: form.status,
    };

    try {
      setSaving(true);

      if (editingZone) {
        await updateWaterZone(
          editingZone.id,
          payload
        );

        setSuccess(
          "Water zone updated successfully."
        );
      } else {
        await createWaterZone(payload);

        setSuccess(
          "Water zone created successfully."
        );
      }

      setShowModal(false);
      setEditingZone(null);

      await loadZones();
    } catch (err) {
      setError(
        err.message ||
          `Failed to ${
            editingZone ? "update" : "create"
          } water zone.`
      );
    } finally {
      setSaving(false);
    }
  }


  /* =========================
     DELETE
  ========================= */

  async function handleDelete() {
    if (!deleteZone) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setSaving(true);

      await deleteWaterZone(deleteZone.id);

      setDeleteZone(null);

      setSuccess(
        "Water zone deleted successfully."
      );

      await loadZones();
    } catch (err) {
      setError(
        err.message ||
          "Failed to delete water zone."
      );
    } finally {
      setSaving(false);
    }
  }


  /* =========================
     ACTIVATE / DEACTIVATE
  ========================= */

  async function handleToggleStatus(zone) {
    const nextStatus =
      zone.status === "active"
        ? "inactive"
        : "active";

    try {
      setError("");
      setSuccess("");
      setSaving(true);

      await updateWaterZone(zone.id, {
        zone_code: zone.zone_code,
        zone_name: zone.zone_name,
        area_name: zone.area_name,
        population: zone.population,
        status: nextStatus,
      });

      setSuccess(
        `Zone ${
          nextStatus === "active"
            ? "activated"
            : "deactivated"
        } successfully.`
      );

      await loadZones();
    } catch (err) {
      setError(
        err.message ||
          "Failed to update zone status."
      );
    } finally {
      setSaving(false);
    }
  }


  /* =========================
     PAGINATION HELPERS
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
      activePage="water-zones"
      sectionLabel="Water Supply Management"
      title="Water Zones"
    >

      {/* Page Header */}
      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Phase 3
          </p>

          <h2 className="mt-2 text-3xl font-bold text-white">
            Water Zones Management
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Create, update, activate, deactivate, and manage water distribution zones.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
        >
          + Add Water Zone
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
              Search Zone / Area
            </label>

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search by zone name or area name..."
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50"
            />
          </div>


          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Status
            </label>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
            >
              <option value="">
                All Zones
              </option>

              <option value="active">
                Active Zones
              </option>

              <option value="inactive">
                Inactive Zones
              </option>
            </select>
          </div>

        </div>

      </div>


      {/* Zone Table */}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">

        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

          <div>
            <h3 className="text-sm font-semibold text-white">
              Water Zones
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {zones.length} zone
              {zones.length === 1 ? "" : "s"} found
            </p>
          </div>

        </div>


        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-slate-500">
            Loading water zones...
          </div>
        ) : zones.length === 0 ? (
          <div className="px-5 py-16 text-center">

            <div className="text-3xl">
              💧
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              No water zones found
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try changing your search or filter.
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[900px] text-left">

              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-500">

                  <th className="px-5 py-4 font-semibold">
                    Zone Code
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Zone Name
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Area
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Population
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

                {paginatedZones.map((zone) => (

                  <tr
                    key={zone.id}
                    className="transition hover:bg-white/[0.03]"
                  >

                    <td className="px-5 py-4">

                      <span className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                        {zone.zone_code}
                      </span>

                    </td>


                    <td className="px-5 py-4">

                      <p className="text-sm font-semibold text-white">
                        {zone.zone_name}
                      </p>

                    </td>


                    <td className="px-5 py-4">

                      <p className="text-sm text-slate-300">
                        {zone.area_name || "—"}
                      </p>

                    </td>


                    <td className="px-5 py-4">

                      <p className="text-sm text-slate-300">
                        {zone.population !== null &&
                        zone.population !== undefined
                          ? Number(
                              zone.population
                            ).toLocaleString()
                          : "—"}
                      </p>

                    </td>


                    <td className="px-5 py-4">

                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                          zone.status === "active"
                            ? "bg-emerald-400/10 text-emerald-300"
                            : "bg-slate-400/10 text-slate-400"
                        }`}
                      >
                        {zone.status}
                      </span>

                    </td>


                    <td className="px-5 py-4">

                      <p className="text-xs text-slate-500">
                        {zone.created_at
                          ? new Date(
                              zone.created_at
                            ).toLocaleDateString()
                          : "—"}
                      </p>

                    </td>


                    <td className="px-5 py-4">

                      <div className="flex justify-end gap-2">

                        <button
                          type="button"
                          onClick={() =>
                            openEditModal(zone)
                          }
                          className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                        >
                          Edit
                        </button>


                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            handleToggleStatus(
                              zone
                            )
                          }
                          className="rounded-lg border border-cyan-400/10 bg-cyan-400/5 px-3 py-2 text-xs font-medium text-cyan-300 transition hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {zone.status === "active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>


                        <button
                          type="button"
                          onClick={() =>
                            setDeleteZone(zone)
                          }
                          className="rounded-lg border border-red-400/10 bg-red-400/5 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-400/10"
                        >
                          Delete
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>


      {/* Pagination */}

      {!loading && zones.length > 0 && (
        <div className="mt-5 flex items-center justify-between">

          <p className="text-xs text-slate-500">
            Page {currentPage} of {totalPages}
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
                  {editingZone
                    ? "Edit Water Zone"
                    : "Add Water Zone"}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the water zone details below.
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

              {/* Zone Code */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Zone Code *
                </label>

                <input
                  type="text"
                  name="zone_code"
                  value={form.zone_code}
                  onChange={handleFormChange}
                  disabled={Boolean(editingZone)}
                  placeholder="e.g. ZONE-002"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-50"
                />

                {editingZone && (
                  <p className="mt-1 text-[10px] text-slate-600">
                    Zone code cannot be changed after creation.
                  </p>
                )}
              </div>


              {/* Zone Name */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Zone Name *
                </label>

                <input
                  type="text"
                  name="zone_name"
                  value={form.zone_name}
                  onChange={handleFormChange}
                  placeholder="e.g. North Zone"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                />
              </div>


              {/* Area */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Area Name
                </label>

                <input
                  type="text"
                  name="area_name"
                  value={form.area_name}
                  onChange={handleFormChange}
                  placeholder="e.g. North City"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                />
              </div>


              {/* Population + Status */}

              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">
                    Population
                  </label>

                  <input
                    type="number"
                    name="population"
                    min="0"
                    value={form.population}
                    onChange={handleFormChange}
                    placeholder="e.g. 25000"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                  />
                </div>


                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-400">
                    Status
                  </label>

                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                  >
                    <option value="active">
                      Active
                    </option>

                    <option value="inactive">
                      Inactive
                    </option>
                  </select>
                </div>

              </div>


              {/* Form Buttons */}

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
                    : editingZone
                    ? "Update Zone"
                    : "Create Zone"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}


      {/* Delete Confirmation */}

      {deleteZone && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-400/10 text-xl">
              ⚠
            </div>

            <h3 className="mt-4 text-lg font-semibold text-white">
              Delete Water Zone?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-white">
                {deleteZone.zone_name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">

              <button
                type="button"
                onClick={() =>
                  setDeleteZone(null)
                }
                disabled={saving}
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-slate-300 hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-white hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Deleting..."
                  : "Delete Zone"}
              </button>

            </div>

          </div>

        </div>
      )}

    </Phase2Layout>
  );
}

export default WaterZonesPage;