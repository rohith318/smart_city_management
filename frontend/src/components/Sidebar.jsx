function Sidebar({ onNavigate, activePage = "dashboard" }) {
  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "▦",
    },
    {
      id: "profile",
      label: "My Profile",
      icon: "♟",
    },
    {
      id: "services",
      label: "City Services",
      icon: "▦",
    },
    {
      id: "requests",
      label: "My Requests",
      icon: "▤",
    },
  ];

  const complaintItems = [
    {
      id: "complaint-dashboard",
      label: "Complaint Dashboard",
      icon: "▣",
    },
    {
      id: "raise-complaint",
      label: "Raise Complaint",
      icon: "＋",
    },
    {
      id: "complaints",
      label: "Complaint List",
      icon: "☷",
    },
    {
      id: "complaint-tracking",
      label: "Complaint Tracking",
      icon: "⌁",
    },
    {
      id: "departments",
      label: "Departments",
      icon: "▥",
    },
  ];

  const waterItems = [
    {
      id: "water-dashboard",
      label: "Water Dashboard",
      icon: "💧",
    },
    {
      id: "water-zones",
      label: "Water Zones",
      icon: "◉",
    },
    {
      id: "water-schedules",
      label: "Supply Schedule",
      icon: "◷",
    },
    {
      id: "water-tanks",
      label: "Water Tanks",
      icon: "▱",
    },
    {
      id: "water-leaks",
      label: "Leakage Reports",
      icon: "⚠",
    },
    {
      id: "water-consumption",
      label: "Consumption Reports",
      icon: "▤",
    },
  ];

  function renderMenuItem(item) {
    const isActive = activePage === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-all ${
          isActive
            ? "bg-blue-500/15 text-cyan-300 shadow-[inset_3px_0_0_#22d3ee]"
            : "text-slate-400 hover:bg-white/5 hover:text-white"
        }`}
      >
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm ${
            isActive
              ? "bg-cyan-400/10 text-cyan-300"
              : "bg-white/5 text-slate-400 group-hover:text-cyan-300"
          }`}
        >
          {item.icon}
        </span>

        <span className="font-medium">
          {item.label}
        </span>
      </button>
    );
  }

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-48 flex-col border-r border-slate-800 bg-slate-950">

      {/* Logo */}
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-slate-800 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 text-sm">
          🏙️
        </div>

        <div>
          <p className="text-sm font-bold tracking-wide text-white">
            SMART CITY
          </p>

          <p className="text-[8px] font-medium tracking-[0.28em] text-cyan-400">
            MANAGEMENT
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="sidebar-scroll flex-1 overflow-y-auto px-3 py-5">

        {/* Main Menu */}
        <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-widest text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-1">
          {menuItems.map(renderMenuItem)}
        </nav>

        {/* Complaint Management */}
        <p className="mb-3 mt-7 px-3 text-[9px] font-semibold uppercase tracking-widest text-slate-500">
          Complaint Management
        </p>

        <nav className="space-y-1">
          {complaintItems.map(renderMenuItem)}
        </nav>

        {/* Water Supply Management */}
        <p className="mb-3 mt-7 px-3 text-[9px] font-semibold uppercase tracking-widest text-slate-500">
          Water Supply Management
        </p>

        <nav className="space-y-1">
          {waterItems.map(renderMenuItem)}
        </nav>

      </div>

    </aside>
  );
}

export default Sidebar;
