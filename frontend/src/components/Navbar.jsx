function Navbar({ onNavigate }) {
  return (
    <nav className="absolute left-0 right-0 top-0 z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">

        <button
          onClick={() => onNavigate("home")}
          className="flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-2xl shadow-lg">
            🏙️
          </div>

          <div className="text-left">
            <div className="text-lg font-bold tracking-wide text-white">
              SMART CITY
            </div>

            <div className="text-[10px] tracking-[0.3em] text-blue-300">
              MANAGEMENT
            </div>
          </div>
        </button>

        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#home"
            className="text-sm text-white hover:text-blue-300"
          >
            Home
          </a>

          <a
            href="#features"
            className="text-sm text-slate-300 hover:text-white"
          >
            Features
          </a>

          <a
            href="#about"
            className="text-sm text-slate-300 hover:text-white"
          >
            About Us
          </a>

          <a
            href="#contact"
            className="text-sm text-slate-300 hover:text-white"
          >
            Contact
          </a>

          <button
            onClick={() => onNavigate("login")}
            className="rounded-full border border-white/30 px-6 py-2 text-sm text-white transition hover:bg-white hover:text-slate-950"
          >
            Login
          </button>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;