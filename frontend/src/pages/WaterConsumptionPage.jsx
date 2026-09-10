import { useEffect, useMemo, useState } from "react";
import Phase2Layout from "../components/Phase2Layout";

import {
  createWaterConsumption,
  getWaterConsumption,
  getWaterConsumptionByZone,
  getWaterZones,
} from "../services/api";

const PAGE_SIZE = 6;

function WaterConsumptionPage({ onNavigate }) {
  const [records, setRecords] = useState([]);
  const [zones, setZones] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [dateFilter, setDateFilter] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    zone_id: "",
    consumption_date: "",
    total_liters_consumed: "",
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
     LOAD CONSUMPTION
  ========================= */

  async function loadConsumption() {
    try {
      setLoading(true);
      setError("");

      let data;

      if (zoneFilter) {
        data = await getWaterConsumptionByZone(
          zoneFilter
        );
      } else {
        data = await getWaterConsumption({
          consumptionDate: dateFilter,
        });
      }

      let result = Array.isArray(data) ? data : [];

      /*
       * When a zone is selected, the backend
       * zone endpoint returns the records for
       * that zone. Apply the date filter here.
       */
      if (dateFilter) {
        result = result.filter(
          (record) =>
            record.consumption_date === dateFilter
        );
      }

      setRecords(result);
    } catch (err) {
      setError(
        err.message ||
          "Failed to load consumption records."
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
      loadConsumption();
    }, 200);

    return () => clearTimeout(timer);
  }, [dateFilter, zoneFilter]);

  /* =========================
     RESET PAGE
  ========================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [dateFilter, zoneFilter]);

  /* =========================
     PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(records.length / PAGE_SIZE)
  );

  const paginatedRecords = useMemo(() => {
    const startIndex =
      (currentPage - 1) * PAGE_SIZE;

    return records.slice(
      startIndex,
      startIndex + PAGE_SIZE
    );
  }, [records, currentPage]);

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
     OPEN MODAL
  ========================= */

  function openCreateModal() {
    setForm({
      zone_id:
        zones.length > 0
          ? String(zones[0].id)
          : "",
      consumption_date:
        dateFilter ||
        new Date().toISOString().split("T")[0],
      total_liters_consumed: "",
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
     CREATE CONSUMPTION
  ========================= */

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.zone_id) {
      setError("Please select a water zone.");
      return;
    }

    if (!form.consumption_date) {
      setError("Consumption date is required.");
      return;
    }

    const liters = Number(
      form.total_liters_consumed
    );

    if (
      Number.isNaN(liters) ||
      liters <= 0
    ) {
      setError(
        "Total liters consumed must be greater than 0."
      );
      return;
    }

    try {
      setSaving(true);

      await createWaterConsumption({
        zone_id: Number(form.zone_id),
        consumption_date:
          form.consumption_date,
        total_liters_consumed: liters,
      });

      setSuccess(
        "Water consumption record created successfully."
      );

      setShowModal(false);

      await loadConsumption();
    } catch (err) {
      setError(
        err.message ||
          "Failed to create consumption record."
      );
    } finally {
      setSaving(false);
    }
  }

  /* =========================
     TOTAL CONSUMPTION
  ========================= */

  const totalConsumption = useMemo(() => {
    return records.reduce(
      (total, record) =>
        total +
        Number(
          record.total_liters_consumed || 0
        ),
      0
    );
  }, [records]);

  /* =========================
     CHART DATA
  ========================= */

  const chartData = useMemo(() => {
    const grouped = {};

    records.forEach((record) => {
      const zoneName = getZoneName(
        record.zone_id
      );

      if (!grouped[zoneName]) {
        grouped[zoneName] = 0;
      }

      grouped[zoneName] += Number(
        record.total_liters_consumed || 0
      );
    });

    return Object.entries(grouped)
      .map(([zone, liters]) => ({
        zone,
        liters,
      }))
      .sort((a, b) => b.liters - a.liters);
  }, [records, zones]);

  const maximumChartValue =
    chartData.length > 0
      ? Math.max(
          ...chartData.map(
            (item) => item.liters
          )
        )
      : 0;

  /* =========================
     CLEAR FILTERS
  ========================= */

  function clearFilters() {
    setDateFilter("");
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
      activePage="water-consumption"
      sectionLabel="Water Supply Management"
      title="Consumption Reports"
    >
      {/* Header */}

      <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Phase 3
          </p>

          <h2 className="mt-2 text-3xl font-bold text-white">
            Water Consumption Reports
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Monitor daily and zone-wise water consumption.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={zones.length === 0}
          className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add Consumption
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

      {/* Summary */}

      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Consumption Records
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {records.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Total Consumption
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {totalConsumption.toLocaleString()} L
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Zones With Records
          </p>

          <p className="mt-2 text-2xl font-bold text-white">
            {chartData.length}
          </p>
        </div>
      </div>

      {/* Filters */}

      <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              Consumption Date
            </label>

            <input
              type="date"
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(
                  event.target.value
                )
              }
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
            />
          </div>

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
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Zone Consumption Chart */}

      <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-5">
        <div className="mb-5">
          <h3 className="text-sm font-semibold text-white">
            Zone-wise Consumption
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Consumption based on the currently loaded records.
          </p>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading chart...
          </div>
        ) : chartData.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            No consumption data available.
          </div>
        ) : (
          <div className="space-y-5">
            {chartData.map((item) => {
              const percentage =
                maximumChartValue > 0
                  ? (item.liters /
                      maximumChartValue) *
                    100
                  : 0;

              return (
                <div key={item.zone}>
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <span className="truncate text-xs font-medium text-slate-300">
                      {item.zone}
                    </span>

                    <span className="shrink-0 text-xs font-semibold text-white">
                      {item.liters.toLocaleString()} L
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
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Consumption Table */}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        <div className="border-b border-white/10 px-5 py-4">
          <h3 className="text-sm font-semibold text-white">
            Daily Consumption Records
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {records.length} record
            {records.length === 1
              ? ""
              : "s"} found
          </p>
        </div>

        {loading ? (
          <div className="px-5 py-16 text-center text-sm text-slate-500">
            Loading consumption records...
          </div>
        ) : records.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="text-3xl">
              ◫
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              No consumption records found
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try changing your filters or add a consumption record.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4 font-semibold">
                    Zone
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Consumption Date
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Total Consumed
                  </th>

                  <th className="px-5 py-4 font-semibold">
                    Record ID
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {paginatedRecords.map(
                  (record) => (
                    <tr
                      key={record.id}
                      className="transition hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-white">
                          {getZoneName(
                            record.zone_id
                          )}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-slate-300">
                          {record.consumption_date}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-cyan-300">
                          {Number(
                            record.total_liters_consumed
                          ).toLocaleString()}{" "}
                          L
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs text-slate-500">
                          #{record.id}
                        </p>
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

      {!loading && records.length > 0 && (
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

      {/* Add Consumption Modal */}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900 shadow-2xl">

            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Add Consumption Record
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Enter the actual water consumption data.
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
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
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

              {/* Date */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Consumption Date *
                </label>

                <input
                  type="date"
                  name="consumption_date"
                  value={
                    form.consumption_date
                  }
                  onChange={handleFormChange}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
                />
              </div>

              {/* Liters */}

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-400">
                  Total Liters Consumed *
                </label>

                <input
                  type="number"
                  name="total_liters_consumed"
                  min="0.01"
                  step="0.01"
                  value={
                    form.total_liters_consumed
                  }
                  onChange={handleFormChange}
                  placeholder="e.g. 45000"
                  className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-cyan-400/50"
                />
              </div>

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
                    : "Add Consumption"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Phase2Layout>
  );
}

export default WaterConsumptionPage;