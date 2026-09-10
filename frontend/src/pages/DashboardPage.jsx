import { useState } from "react";
import Sidebar from "../components/Sidebar";

function DashboardPage({ onNavigate }) {
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    onNavigate("home");
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-white">

      {/* Background */}
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/dashboard-city.png')",
        }}
      />

      {/* Background overlay */}
      <div className="fixed inset-0 bg-slate-950/65" />

      {/* Sidebar */}
      <Sidebar
        onNavigate={onNavigate}
        activePage="dashboard"
      />

      {/* Main content */}
      <div className="ml-48 h-screen overflow-y-auto">

        {/* Top Header */}
        <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-white/10 bg-slate-950/75 px-7 backdrop-blur-xl">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">
              Citizen Portal
            </p>

            <h1 className="text-lg font-bold text-white">
              Dashboard
            </h1>
          </div>

          {/* Right Header Actions */}
          <div className="relative flex items-center gap-3">

            {/* Notification Button */}
            <button
              onClick={() =>
                setShowNotifications(!showNotifications)
              }
              className={`relative flex h-9 w-9 items-center justify-center rounded-lg border text-sm transition ${
                showNotifications
                  ? "border-cyan-400/40 bg-cyan-400/10"
                  : "border-white/15 bg-white/5 hover:bg-white/10"
              }`}
            >
              🔔

              {/* Unread Indicator */}
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-cyan-400" />
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/95 shadow-2xl backdrop-blur-xl">

                {/* Dropdown Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Notifications
                    </h3>

                    <p className="mt-1 text-[10px] text-white/40">
                      Your latest updates
                    </p>
                  </div>

                  <span className="rounded-md bg-cyan-400/10 px-2 py-1 text-[10px] font-semibold text-cyan-400">
                    0
                  </span>

                </div>

                {/* Empty Notification */}
                <div className="px-5 py-8 text-center">

                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg">
                    🔔
                  </div>

                  <p className="mt-3 text-xs font-semibold text-white">
                    No new notifications
                  </p>

                  <p className="mt-1 text-[10px] leading-4 text-white/40">
                    You're all caught up. New city updates will appear here.
                  </p>

                </div>

                {/* View All */}
                <div className="border-t border-white/10 p-3">

                  <button
                    onClick={() => {
                      setShowNotifications(false);
                      onNavigate("notifications");
                    }}
                    className="w-full rounded-lg px-3 py-2 text-xs font-semibold text-cyan-400 transition hover:bg-cyan-400/10"
                  >
                    View all notifications →
                  </button>

                </div>

              </div>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold hover:bg-white/10"
            >
              Logout
            </button>

          </div>

        </header>

        {/* Content */}
        <main className="px-6 py-7 lg:px-8">

          {/* Welcome */}
          <div className="mb-6">

            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Overview
            </p>

            <h2 className="mt-1 text-2xl font-bold">
              Welcome to Smart City 👋
            </h2>

            <p className="mt-1 text-sm text-white/60">
              Manage your city services from one place.
            </p>

          </div>

          {/* Statistics */}
          <div className="grid grid-cols-4 gap-4">

            <DashboardCard
              icon="👤"
              title="My Profile"
              value="Citizen"
              action="View Details →"
              onClick={() => onNavigate("profile")}
            />

            <DashboardCard
              icon="📋"
              title="Service Requests"
              value="0"
              action="View Requests →"
              onClick={() => onNavigate("requests")}
            />

            <DashboardCard
              icon="🏙️"
              title="City Services"
              value="6"
              action="Explore Services →"
              onClick={() => onNavigate("services")}
            />

            <DashboardCard
              icon="🔔"
              title="Notifications"
              value="0"
              action="View All →"
              onClick={() => setShowNotifications(true)}
            />

          </div>

          {/* Services */}
          <section className="mt-8">

            <div className="mb-4">

              <h2 className="text-lg font-bold">
                Smart City Services
              </h2>

              <p className="text-xs text-white/55">
                Access your available city services.
              </p>

            </div>

            <div className="grid grid-cols-3 gap-4">

              <ServiceCard
                icon="👤"
                title="Citizen Profile"
                description="View and update your personal information."
                onClick={() => onNavigate("profile")}
              />

              <ServiceCard
                icon="🚦"
                title="Traffic Management"
                description="View traffic-related city information."
                onClick={() => onNavigate("services")}
              />

              <ServiceCard
                icon="♻️"
                title="Waste Management"
                description="Access smart waste management services."
                onClick={() => onNavigate("services")}
              />

              <ServiceCard
                icon="⚡"
                title="Energy Management"
                description="Monitor city energy services."
                onClick={() => onNavigate("services")}
              />

              <ServiceCard
                icon="🏢"
                title="Infrastructure"
                description="View important infrastructure services."
                onClick={() => onNavigate("services")}
              />

              <ServiceCard
                icon="📊"
                title="City Analytics"
                description="Explore city data and reports."
                onClick={() => onNavigate("services")}
              />

              {/* Phase 2 Complaint Management */}
              <ServiceCard
                icon="📝"
                title="Complaint Management"
                description="Raise, track, and manage city complaints."
                onClick={() => onNavigate("complaint-dashboard")}
              />

            </div>

          </section>

          {/* Bottom Status */}
          <section className="mt-8 pb-8">

            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-cyan-400/20 bg-slate-950/70 p-5 shadow-2xl backdrop-blur-xl">

              <div>

                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  City Overview
                </h3>

                <StatusRow label="Total Population" value="1.2M+" />
                <StatusRow label="Area" value="320 km²" />
                <StatusRow label="Zones" value="24" />
                <StatusRow label="Active Sensors" value="1,350+" />

              </div>

              <div>

                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Live City Status
                </h3>

                <StatusRow
                  label="Air Quality"
                  value="Good"
                  status
                />

                <StatusRow
                  label="Traffic"
                  value="Smooth"
                  status
                />

                <StatusRow
                  label="Energy Usage"
                  value="72%"
                />

                <StatusRow
                  label="Water Supply"
                  value="Normal"
                  status
                />

              </div>

              <div>

                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Quick Actions
                </h3>

                <ActionRow label="Report an Issue" />
                <ActionRow label="Request a Service" />
                <ActionRow label="Track Requests" />
                <ActionRow label="View Announcements" />

              </div>

            </div>

          </section>

        </main>

      </div>

    </div>
  );
}


/* ================= STAT CARD ================= */

function DashboardCard({
  icon,
  title,
  value,
  action,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      className="group rounded-xl border border-white/15 bg-slate-950/65 p-5 text-left shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/50"
    >

      <div className="flex items-center justify-between">

        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
          {icon}
        </div>

        <span className="text-xl font-bold">
          {value}
        </span>

      </div>

      <p className="mt-4 text-xs text-white/55">
        {title}
      </p>

      <p className="mt-2 text-[11px] font-semibold text-cyan-400">
        {action}
      </p>

    </button>
  );
}


/* ================= SERVICE CARD ================= */

function ServiceCard({
  icon,
  title,
  description,
  onClick,
}) {
  return (
    <button
      onClick={onClick}
      className="group min-h-[145px] rounded-xl border border-white/15 bg-slate-950/65 p-5 text-left shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/50"
    >

      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
        {icon}
      </div>

      <h3 className="mt-4 text-sm font-semibold">
        {title}
      </h3>

      <p className="mt-2 text-xs leading-5 text-white/55">
        {description}
      </p>

      <p className="mt-3 text-[11px] font-semibold text-cyan-400">
        Explore Service →
      </p>

    </button>
  );
}


/* ================= STATUS ROW ================= */

function StatusRow({
  label,
  value,
  status = false,
}) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 py-2 text-xs">

      <span className="text-white/60">
        {label}
      </span>

      <span
        className={
          status
            ? "font-semibold text-emerald-400"
            : "font-semibold text-cyan-300"
        }
      >
        {value}
      </span>

    </div>
  );
}


/* ================= ACTION ROW ================= */

function ActionRow({ label }) {
  return (
    <button className="flex w-full items-center justify-between border-b border-white/10 py-2 text-left text-xs text-white/70 transition hover:text-cyan-300">

      <span>{label}</span>

      <span className="text-cyan-400">
        →
      </span>

    </button>
  );
}


export default DashboardPage;