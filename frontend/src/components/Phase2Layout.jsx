import { useState } from "react";
import Sidebar from "./Sidebar";

function Phase2Layout({
  children,
  onNavigate,
  activePage,
  title,
  sectionLabel = "Citizen Portal",
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  function handleLogout() {
    localStorage.removeItem("access_token");
    onNavigate("home");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* City Background */}
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/dashboard-city.png')",
        }}
      />

      {/* Dark Overlay */}
      <div className="fixed inset-0 bg-slate-950/70" />

      {/* Sidebar */}
      <Sidebar
        onNavigate={onNavigate}
        activePage={activePage}
      />

      {/* Main Area */}
      <div className="ml-48 min-h-screen">

        {/* Header */}
        <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-white/10 bg-slate-950/75 px-7 backdrop-blur-xl">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">
              {sectionLabel}
            </p>

            <h1 className="text-lg font-bold text-white">
              {title}
            </h1>
          </div>

          <div className="relative flex items-center gap-3">

            {/* Notification */}
            <button
              type="button"
              onClick={() =>
                setShowNotifications(!showNotifications)
              }
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-sm hover:bg-white/10"
            >
              🔔

              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-cyan-400" />
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-white/15 bg-slate-900 p-5 shadow-2xl">

                <h3 className="text-sm font-semibold">
                  Notifications
                </h3>

                <p className="mt-3 text-xs text-white/50">
                  No new notifications.
                </p>

              </div>
            )}

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold hover:bg-white/10"
            >
              Logout
            </button>

          </div>

        </header>

        {/* Page Content */}
        <main className="relative min-h-[calc(100vh-72px)] px-6 py-7 lg:px-8">

          <div className="mx-auto max-w-7xl">

            {children}

          </div>

        </main>

      </div>

    </div>
  );
}

export default Phase2Layout;