import Sidebar from "../components/Sidebar";

function CityServicesPage({ onNavigate }) {
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    onNavigate("home");
  };

  const services = [
    {
      icon: "🚦",
      title: "Traffic Management",
      description:
        "Monitor traffic conditions, congestion levels, and smart transportation services.",
      status: "Operational",
      statusColor: "text-emerald-400",
    },
    {
      icon: "♻️",
      title: "Waste Management",
      description:
        "Access smart waste collection, recycling, and city cleanliness services.",
      status: "Operational",
      statusColor: "text-emerald-400",
    },
    {
      icon: "⚡",
      title: "Energy Management",
      description:
        "Monitor energy usage and access sustainable city energy services.",
      status: "Operational",
      statusColor: "text-emerald-400",
    },
    {
      icon: "🏢",
      title: "Infrastructure",
      description:
        "Access information about roads, buildings, public infrastructure, and maintenance.",
      status: "Operational",
      statusColor: "text-emerald-400",
    },
    {
      icon: "📊",
      title: "City Analytics",
      description:
        "Explore city statistics, performance indicators, and smart-city insights.",
      status: "Available",
      statusColor: "text-cyan-400",
    },
    {
      icon: "🛡️",
      title: "Public Safety",
      description:
        "Access public safety information and connected city safety services.",
      status: "Operational",
      statusColor: "text-emerald-400",
    },
  ];

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-white">

      {/* Sidebar */}
      <Sidebar
        onNavigate={onNavigate}
        activePage="services"
      />

      {/* Main Area */}
      <div className="ml-48 h-screen overflow-hidden">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/10 bg-slate-950/95 px-7 backdrop-blur-xl">

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-cyan-400">
              Citizen Portal
            </p>

            <h1 className="text-lg font-bold">
              City Services
            </h1>
          </div>

          <div className="flex items-center gap-3">

            {/* Notifications */}
            <button
              onClick={() => onNavigate("notifications")}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-sm transition hover:bg-white/10"
            >
              🔔

              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-cyan-400" />
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold transition hover:bg-white/10"
            >
              Logout
            </button>

          </div>

        </header>


        {/* Page Content */}
        <main className="px-6 py-7 lg:px-8">

          {/* Heading */}
          <div className="mb-7">

            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Smart City Platform
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              City Services
            </h2>

            <p className="mt-1 max-w-2xl text-sm text-white/55">
              Explore the services available through the Smart City Management
              platform.
            </p>

          </div>


          {/* Service Count */}
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/70 px-5 py-4 backdrop-blur-xl">

            <div>

              <p className="text-xs text-white/45">
                AVAILABLE SERVICES
              </p>

              <p className="mt-1 text-lg font-bold">
                6 Smart City Services
              </p>

            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-lg">
              🏙️
            </div>

          </div>


          {/* Services Grid */}
          <div className="grid grid-cols-3 gap-4">

            {services.map((service) => (
              <ServiceCard
                key={service.title}
                icon={service.icon}
                title={service.title}
                description={service.description}
                status={service.status}
                statusColor={service.statusColor}
              />
            ))}

          </div>


          {/* Bottom Information */}
          <div className="mt-6 pb-8">

            <div className="rounded-2xl border border-cyan-400/15 bg-slate-900/70 p-5 backdrop-blur-xl">

              <div className="flex items-center gap-4">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-xl">
                  💡
                </div>

                <div>

                  <h3 className="text-sm font-semibold">
                    Smart City Services
                  </h3>

                  <p className="mt-1 text-xs text-white/50">
                    Services are continuously connected to the Smart City
                    platform for better citizen experiences.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}


/* Service Card */

function ServiceCard({
  icon,
  title,
  description,
  status,
  statusColor,
}) {
  return (
    <div className="group min-h-[190px] rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-slate-900/85">

      {/* Icon */}
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl transition group-hover:scale-105">
        {icon}
      </div>

      {/* Title */}
      <h3 className="mt-5 text-sm font-semibold">
        {title}
      </h3>

      {/* Description */}
      <p className="mt-2 text-xs leading-5 text-white/50">
        {description}
      </p>

      {/* Status */}
      <div className="mt-5 flex items-center gap-2">

        <span
          className={`h-2 w-2 rounded-full bg-current ${statusColor}`}
        />

        <span className={`text-[10px] font-semibold ${statusColor}`}>
          {status}
        </span>

      </div>

    </div>
  );
}

export default CityServicesPage;