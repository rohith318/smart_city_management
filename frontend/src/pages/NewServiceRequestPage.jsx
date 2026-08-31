import { useState } from "react";
import Sidebar from "../components/Sidebar";
import { createServiceRequest } from "../services/api";

function NewServiceRequestPage({ onNavigate }) {
  const [service, setService] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const services = [
    "Traffic Management",
    "Waste Management",
    "Energy Management",
    "Infrastructure",
    "City Analytics",
    "Public Safety",
  ];

  async function handleSubmit(event) {
    event.preventDefault();

    if (!service || !description.trim()) {
      setError("Please select a service and enter a description.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        onNavigate("login");
        return;
      }

      await createServiceRequest(
        {
          service: service,
          description: description,
        },
        token
      );

      onNavigate("requests");
    } catch (err) {
      setError(err.message || "Unable to create service request");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("access_token");
    onNavigate("home");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      <Sidebar
        onNavigate={onNavigate}
        activePage="requests"
      />

      <div className="ml-48 min-h-screen">

        {/* Header */}
        <header className="flex h-[72px] items-center justify-between border-b border-white/10 bg-slate-950 px-7">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">
              Citizen Portal
            </p>

            <h1 className="text-lg font-bold">
              New Request
            </h1>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold transition hover:bg-white/10"
          >
            Logout
          </button>

        </header>


        {/* Content */}
        <main className="px-6 py-8 lg:px-8">

          <div className="mx-auto max-w-4xl">

            <button
              onClick={() => onNavigate("requests")}
              className="mb-6 text-sm text-cyan-400 hover:text-cyan-300"
            >
              ← Back to My Requests
            </button>


            <div className="mb-8">

              <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                SERVICE MANAGEMENT
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                Create Service Request
              </h2>

              <p className="mt-2 text-sm text-white/50">
                Submit a request to the Smart City service team.
              </p>

            </div>


            {/* Error */}
            {error && (
              <div className="mb-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}


            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-white/10 bg-slate-900/70 p-7 shadow-xl"
            >

              {/* Service */}
              <div>

                <label className="mb-2 block text-sm font-medium text-white/80">
                  Select Service
                </label>

                <select
                  value={service}
                  onChange={(event) => {
                    setService(event.target.value);
                    setError("");
                  }}
                  className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
                  required
                >

                  <option value="">
                    Choose a Smart City service
                  </option>

                  {services.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}

                </select>

              </div>


              {/* Description */}
              <div className="mt-6">

                <label className="mb-2 block text-sm font-medium text-white/80">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    setError("");
                  }}
                  placeholder="Describe your issue or request..."
                  rows={6}
                  required
                  className="w-full resize-none rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-cyan-400"
                />

              </div>


              {/* Buttons */}
              <div className="mt-7 flex gap-3">

                <button
                  type="button"
                  onClick={() => onNavigate("requests")}
                  className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white/70 hover:bg-white/10"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting..." : "Submit Request"}
                </button>

              </div>

            </form>

          </div>

        </main>

      </div>

    </div>
  );
}

export default NewServiceRequestPage;