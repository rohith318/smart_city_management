import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Input from "../components/Input";
import { getProfile, getCitizen, updateCitizen } from "../services/api";

function CitizenProfilePage({ onNavigate }) {
  const [profile, setProfile] = useState(null);
  const [citizen, setCitizen] = useState(null);

  const [formData, setFormData] = useState({
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        onNavigate("login");
        return;
      }

      const user = await getProfile(token);

      if (!user || !user.id) {
        throw new Error("Unable to identify logged-in user.");
      }

      const citizenData = await getCitizen(user.id, token);

      if (!citizenData || !citizenData.id) {
        throw new Error("Citizen profile not found");
      }

      setProfile(user);
      setCitizen(citizenData);

      setFormData({
        phone: citizenData.phone || "",
        address: citizenData.address || "",
        city: citizenData.city || "",
        state: citizenData.state || "",
        pincode: citizenData.pincode || "",
      });

      // Clear error after successful profile loading
      setError("");
    } catch (err) {
      console.error("Profile loading error:", err);

      // Only show an error if the citizen data was not loaded
      if (!citizen) {
        setError(err.message || "Unable to load profile.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setError("");
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!citizen || !citizen.id) {
      setError("Citizen profile is not available.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        onNavigate("login");
        return;
      }

      const updatedCitizen = await updateCitizen(
        profile.id,
        formData,
        token
        );

      setCitizen(updatedCitizen);

      setFormData({
        phone: updatedCitizen.phone || "",
        address: updatedCitizen.address || "",
        city: updatedCitizen.city || "",
        state: updatedCitizen.state || "",
        pincode: updatedCitizen.pincode || "",
      });

      setError("");
      setMessage("Profile updated successfully.");
    } catch (err) {
      console.error("Profile update error:", err);
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("access_token");
    onNavigate("home");
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-white">
        <p className="text-sm text-slate-400">
          Loading profile...
        </p>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-white">

      <Sidebar
        onNavigate={onNavigate}
        activePage="profile"
      />

      <div className="ml-48 h-screen overflow-hidden">

        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/10 bg-slate-950/95 px-7 backdrop-blur-xl">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">
              Citizen Portal
            </p>

            <h1 className="text-lg font-bold text-white">
              My Profile
            </h1>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            Logout
          </button>

        </header>

        {/* MAIN CONTENT */}
        <main className="h-[calc(100vh-72px)] overflow-y-auto px-6 py-7 lg:px-8">

          {/* PAGE TITLE */}
          <div className="mb-7">

            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Profile Management
            </p>

            <h2 className="mt-2 text-2xl font-bold text-white">
              Citizen Profile
            </h2>

            <p className="mt-1 text-sm text-white/55">
              View and update your personal information.
            </p>

          </div>

          {/* ERROR */}
          {error && !citizen && (
            <div className="mb-5 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* SUCCESS */}
          {message && (
            <div className="mb-5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
              {message}
            </div>
          )}

          {/* PROFILE + FORM */}
          <div className="grid gap-5 lg:grid-cols-3">

            {/* LEFT PROFILE CARD */}
            <div className="rounded-2xl border border-white/15 bg-slate-900/70 p-6 shadow-xl backdrop-blur-xl">

              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-2xl">
                👤
              </div>

              <h3 className="mt-5 text-xl font-bold text-white">
                {profile?.full_name || "Citizen"}
              </h3>

              <p className="mt-1 break-all text-sm text-white/50">
                {profile?.email || ""}
              </p>

              {/* ROLE */}
              <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">

                <p className="text-[10px] uppercase tracking-widest text-white/40">
                  Role
                </p>

                <p className="mt-2 text-sm font-semibold capitalize text-cyan-400">
                  {profile?.role || "Citizen"}
                </p>

              </div>

              {/* STATUS */}
              <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-4">

                <p className="text-[10px] uppercase tracking-widest text-white/40">
                  Account Status
                </p>

                <div className="mt-2 flex items-center gap-2">

                  <span className="h-2 w-2 rounded-full bg-emerald-400" />

                  <span className="text-sm font-medium text-emerald-400">
                    Active
                  </span>

                </div>

              </div>

            </div>

            {/* RIGHT FORM */}
            <div className="rounded-2xl border border-white/15 bg-slate-900/70 p-6 shadow-xl backdrop-blur-xl lg:col-span-2">

              <div className="mb-6">

                <h3 className="text-lg font-bold text-white">
                  Personal Information
                </h3>

                <p className="mt-1 text-xs text-white/45">
                  Keep your citizen information up to date.
                </p>

              </div>

              <form
                onSubmit={handleSubmit}
                className="grid gap-5 sm:grid-cols-2"
              >

                {/* PHONE */}
                <Input
                  label="Phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />

                {/* CITY */}
                <Input
                  label="City"
                  name="city"
                  placeholder="Enter city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />

                {/* STATE */}
                <Input
                  label="State"
                  name="state"
                  placeholder="Enter state"
                  value={formData.state}
                  onChange={handleChange}
                  required
                />

                {/* PINCODE */}
                <Input
                  label="Pincode"
                  name="pincode"
                  placeholder="Enter pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                />

                {/* ADDRESS */}
                <div className="sm:col-span-2">

                  <Input
                    label="Address"
                    name="address"
                    placeholder="Enter your address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />

                </div>

                {/* SAVE BUTTON */}
                <div className="sm:col-span-2 pt-1">

                  <button
                    type="submit"
                    disabled={saving || !citizen}
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                </div>

              </form>

            </div>

          </div>

          {/* ACCOUNT FOOTER */}
          <div className="mt-5 rounded-2xl border border-cyan-400/15 bg-slate-900/60 p-5 backdrop-blur-xl">

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

              <div>

                <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                  Citizen Account
                </p>

                <p className="mt-1 text-sm text-white/55">
                  Your information is securely connected to the Smart City citizen portal.
                </p>

              </div>

              <div className="flex items-center gap-2 text-xs text-emerald-400">

                <span className="h-2 w-2 rounded-full bg-emerald-400" />

                Account Connected

              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}

export default CitizenProfilePage;