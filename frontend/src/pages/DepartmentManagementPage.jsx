import { useEffect, useState } from "react";
import {
  createDepartment,
  getDepartments,
  updateDepartment,
} from "../services/api";
import Phase2Layout from "../components/Phase2Layout";

function DepartmentManagementPage({ onNavigate }) {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    department_name: "",
    department_head: "",
    contact_number: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadDepartments() {
    try {
      setLoading(true);
      const data = await getDepartments();
      setDepartments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load departments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDepartments();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function startEdit(department) {
    setEditingId(department.id);

    setForm({
      department_name: department.department_name || "",
      department_head: department.department_head || "",
      contact_number: department.contact_number || "",
    });

    setError("");
    setSuccess("");
  }

  function resetForm() {
    setEditingId(null);

    setForm({
      department_name: "",
      department_head: "",
      contact_number: "",
    });

    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.department_name.trim() ||
      !form.department_head.trim() ||
      !form.contact_number.trim()
    ) {
      setError("All department fields are required.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateDepartment(editingId, form);
        setSuccess("Department updated successfully.");
      } else {
        await createDepartment(form);
        setSuccess("Department created successfully.");
      }

      resetForm();
      await loadDepartments();
    } catch (err) {
      setError(err.message || "Failed to save department.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="departments"
      title="Department Management"
    >
      {/* Page Header */}
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
          Complaint Management
        </p>

        <h2 className="mt-1 text-2xl font-bold text-white">
          Department Management
        </h2>

        <p className="mt-1 text-sm text-white/55">
          Manage city departments used for complaint assignments.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">

        {/* Add / Update Department */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/10 text-lg">
              🏢
            </div>

            <h3 className="mt-4 text-lg font-bold text-white">
              {editingId ? "Update Department" : "Add Department"}
            </h3>

            <p className="mt-1 text-[11px] text-white/40">
              {editingId
                ? "Update the selected department information."
                : "Create a new city department."}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-xs text-emerald-300">
              {success}
            </div>
          )}

          <div className="space-y-4">

            {/* Department Name */}
            <div>
              <label className="mb-2 block text-[11px] font-semibold text-white/60">
                Department Name
              </label>

              <input
                type="text"
                name="department_name"
                value={form.department_name}
                onChange={handleChange}
                placeholder="Department name"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs text-white placeholder-white/30 outline-none transition focus:border-cyan-400/50"
              />
            </div>

            {/* Department Head */}
            <div>
              <label className="mb-2 block text-[11px] font-semibold text-white/60">
                Department Head
              </label>

              <input
                type="text"
                name="department_head"
                value={form.department_head}
                onChange={handleChange}
                placeholder="Department head"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs text-white placeholder-white/30 outline-none transition focus:border-cyan-400/50"
              />
            </div>

            {/* Contact Number */}
            <div>
              <label className="mb-2 block text-[11px] font-semibold text-white/60">
                Contact Number
              </label>

              <input
                type="text"
                name="contact_number"
                value={form.contact_number}
                onChange={handleChange}
                placeholder="Contact number"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs text-white placeholder-white/30 outline-none transition focus:border-cyan-400/50"
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Department"
                    : "Add Department"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Cancel
                </button>
              )}

            </div>
          </div>
        </form>

        {/* Department List */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-xl">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h3 className="text-lg font-bold text-white">
                City Departments
              </h3>

              <p className="mt-1 text-[11px] text-white/40">
                Departments available for complaint assignment.
              </p>
            </div>

            <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-[10px] font-semibold text-cyan-300">
              {departments.length} Departments
            </span>

          </div>

          {/* Loading */}
          {loading ? (
            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">
              <p className="text-xs text-white/50">
                Loading departments...
              </p>
            </div>
          ) : departments.length === 0 ? (
            /* Empty */
            <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-10 text-center">

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-lg">
                🏢
              </div>

              <p className="mt-4 text-sm font-semibold text-white">
                No departments found
              </p>

              <p className="mt-1 text-[11px] text-white/40">
                Add your first department using the form.
              </p>

            </div>
          ) : (
            /* Department Cards */
            <div className="mt-6 grid gap-4 md:grid-cols-2">

              {departments.map((department) => (
                <div
                  key={department.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-cyan-400/30 hover:bg-white/[0.05]"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="flex min-w-0 items-start gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-lg">
                        🏢
                      </div>

                      <div className="min-w-0">

                        <h4 className="truncate text-sm font-bold text-white">
                          {department.department_name}
                        </h4>

                        <p className="mt-1 text-[10px] text-white/35">
                          Department ID: {department.id}
                        </p>

                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={() => startEdit(department)}
                      className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-[10px] font-semibold text-white/70 hover:bg-white/10 hover:text-white"
                    >
                      Edit
                    </button>

                  </div>

                  <div className="mt-5 space-y-3 border-t border-white/10 pt-4">

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] text-white/35">
                        Department Head
                      </span>

                      <span className="text-right text-[11px] font-medium text-white/75">
                        {department.department_head || "-"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] text-white/35">
                        Contact Number
                      </span>

                      <span className="text-right text-[11px] font-medium text-cyan-300">
                        {department.contact_number || "-"}
                      </span>
                    </div>

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

      </div>
    </Phase2Layout>
  );
}

export default DepartmentManagementPage;