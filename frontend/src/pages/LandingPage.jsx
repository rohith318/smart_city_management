function LandingPage({ onNavigate }) {
  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden">

        {/* Clear Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/smart-city.jpg')",
          }}
        />

        {/* Light Overlay - keeps city visible */}
        <div className="absolute inset-0 bg-slate-950/20" />

        {/* Left readability gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/55 via-slate-950/10 to-transparent" />

        {/* Bottom readability */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950/80 to-transparent" />

        {/* Navigation */}
        <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">

          {/* Logo */}
          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-xl shadow-lg">
              🏙️
            </div>

            <div>
              <div className="text-lg font-bold tracking-wide">
                SMART CITY
              </div>

              <div className="text-[9px] tracking-[0.35em] text-cyan-300">
                MANAGEMENT
              </div>
            </div>

          </div>

          {/* Navigation Links */}
          <div className="hidden items-center gap-8 text-sm text-white md:flex">

            <button className="transition hover:text-cyan-300">
              Home
            </button>

            <button className="transition hover:text-cyan-300">
              Features
            </button>

            <button className="transition hover:text-cyan-300">
              About Us
            </button>

            <button className="transition hover:text-cyan-300">
              Contact
            </button>

            <button
              onClick={() => onNavigate("login")}
              className="rounded-full border border-white/50 bg-black/10 px-6 py-2 font-medium backdrop-blur-sm transition hover:bg-white hover:text-slate-900"
            >
              Login
            </button>

          </div>

        </nav>

        {/* Hero Content */}
        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-90px)] max-w-7xl items-center px-6 pb-36 lg:px-8">

          <div className="max-w-3xl">

            {/* Badge */}
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/40 bg-slate-950/30 px-5 py-2 text-sm text-white shadow-lg backdrop-blur-md">

              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />

              Building the future of urban living

            </div>

            {/* Heading */}
            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight drop-shadow-2xl sm:text-6xl lg:text-7xl">

              Smarter Cities.

              <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                Better Living.
              </span>

            </h1>

            {/* Description */}
            <p className="mt-7 max-w-2xl text-base font-medium leading-7 text-white drop-shadow-lg sm:text-lg">
              A connected platform for modern cities — bringing mobility,
              sustainability, infrastructure, public safety and citizen
              services together in one intelligent ecosystem.
            </p>

            {/* Buttons */}
            <div className="mt-9 flex flex-wrap gap-4">

              <button
                onClick={() => onNavigate("register")}
                className="rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-7 py-3.5 font-semibold text-slate-950 shadow-xl shadow-cyan-500/30 transition hover:-translate-y-1 hover:shadow-cyan-400/50"
              >
                Get Started →
              </button>

              <button
                onClick={() => onNavigate("login")}
                className="rounded-xl border border-white/40 bg-slate-950/30 px-7 py-3.5 font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-slate-900"
              >
                Explore Platform
              </button>

            </div>

            {/* Feature Cards */}
            <div className="mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-5">

              <Feature
                icon="🚌"
                text="Smart Mobility"
              />

              <Feature
                icon="🌱"
                text="Sustainable Energy"
              />

              <Feature
                icon="📡"
                text="Connected Infrastructure"
              />

              <Feature
                icon="🛡️"
                text="Public Safety"
              />

              <Feature
                icon="👥"
                text="Quality of Life"
              />

            </div>

          </div>

        </div>

        {/* Bottom Statistics */}
        <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-white/20 bg-slate-950/70 backdrop-blur-xl">

          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/15 sm:grid-cols-4">

            <Stat
              value="25+"
              label="Smart Projects"
            />

            <Stat
              value="10K+"
              label="Active Citizens"
            />

            <Stat
              value="98%"
              label="Service Efficiency"
            />

            <Stat
              value="24/7"
              label="Connected Support"
            />

          </div>

        </div>

      </section>

    </div>
  );
}


/* Feature Card */
function Feature({ icon, text }) {
  return (
    <div className="rounded-xl border border-white/25 bg-slate-950/35 p-3 text-center shadow-lg backdrop-blur-md transition hover:-translate-y-1 hover:bg-slate-950/50">

      <div className="text-xl">
        {icon}
      </div>

      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-white">
        {text}
      </p>

    </div>
  );
}


/* Statistics */
function Stat({ value, label }) {
  return (
    <div className="px-5 py-4 text-center sm:text-left">

      <div className="text-xl font-bold text-white">
        {value}
      </div>

      <div className="mt-1 text-[10px] uppercase tracking-wider text-white/60">
        {label}
      </div>

    </div>
  );
}


export default LandingPage;