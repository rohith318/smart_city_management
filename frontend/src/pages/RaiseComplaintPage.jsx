import { useState } from "react";
import {
  createComplaint,
  uploadComplaintImage,
} from "../services/api";
import Phase2Layout from "../components/Phase2Layout";

function RaiseComplaintPage({ onNavigate }) {
  const [form, setForm] = useState({
    complaint_type: "",
    title: "",
    description: "",
    location: "",
    priority: "medium",
  });

  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!selectedFile.type.startsWith("image/")) {
      setError("Only image files are allowed.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Maximum image size is 5 MB.");
      setFile(null);
      return;
    }

    setError("");
    setFile(selectedFile);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.complaint_type.trim() ||
      !form.title.trim() ||
      !form.description.trim() ||
      !form.location.trim()
    ) {
      setError(
        "Complaint type, title, description, and location are required."
      );
      return;
    }

    try {
      setLoading(true);

      const complaint = await createComplaint({
        complaint_type: form.complaint_type,
        title: form.title,
        description: form.description,
        location: form.location,
        priority: form.priority,
      });

      if (file) {
        await uploadComplaintImage(complaint.id, file);
      }

      setSuccess(
        `Complaint created successfully. Complaint Number: ${complaint.complaint_number}`
      );

      setForm({
        complaint_type: "",
        title: "",
        description: "",
        location: "",
        priority: "medium",
      });

      setFile(null);
    } catch (err) {
      setError(err.message || "Failed to create complaint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Phase2Layout
      onNavigate={onNavigate}
      activePage="raise-complaint"
      title="Raise Complaint"
    >
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
          Complaint Management
        </p>

        <h2 className="mt-1 text-2xl font-bold text-white">
          Raise Complaint
        </h2>

        <p className="mt-1 text-sm text-white/55">
          Submit a complaint to the appropriate city department.
        </p>
      </div>

      <div className="max-w-4xl">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-white/10 bg-slate-950/75 p-6 shadow-2xl backdrop-blur-xl"
        >
          {error && (
            <div className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              {success}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">

            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-white/70">
                Complaint Type *
              </label>

              <select
                name="complaint_type"
                value={form.complaint_type}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
              >
                <option value="" className="bg-slate-900">
                  Select complaint type
                </option>

                <option value="Road Damage" className="bg-slate-900">
                  Road Damage
                </option>

                <option value="Street Light Issue" className="bg-slate-900">
                  Street Light Issue
                </option>

                <option value="Water Leakage" className="bg-slate-900">
                  Water Leakage
                </option>

                <option value="Garbage Collection" className="bg-slate-900">
                  Garbage Collection
                </option>

                <option value="Drainage Blockage" className="bg-slate-900">
                  Drainage Blockage
                </option>

                <option value="Public Property Damage" className="bg-slate-900">
                  Public Property Damage
                </option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-white/70">
                Complaint Title *
              </label>

              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter complaint title"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-cyan-400/50"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-white/70">
                Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="6"
                placeholder="Describe the complaint in detail"
                className="w-full resize-none rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-cyan-400/50"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-white/70">
                Location *
              </label>

              <input
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Enter complaint location"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:border-cyan-400/50"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-white/70">
                Priority
              </label>

              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
              >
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

            <div className="md:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-white/70">
                Complaint Image
              </label>

              <div className="rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-5">

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-white/60 file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-400/10 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-cyan-300 hover:file:bg-cyan-400/20"
                />

                <p className="mt-3 text-[11px] text-white/40">
                  Image files only. Maximum size: 5 MB.
                </p>

                {file && (
                  <p className="mt-2 text-xs text-cyan-300">
                    Selected: {file.name}
                  </p>
                )}

              </div>
            </div>

          </div>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-6">

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-cyan-500 px-6 py-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Complaint"}
            </button>

            <button
              type="button"
              onClick={() => onNavigate("complaints")}
              className="rounded-lg border border-white/15 bg-white/5 px-6 py-3 text-xs font-semibold text-white hover:bg-white/10"
            >
              View Complaints
            </button>

          </div>
        </form>
      </div>
    </Phase2Layout>
  );
}

export default RaiseComplaintPage;