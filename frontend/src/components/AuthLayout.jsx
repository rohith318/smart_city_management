function AuthLayout({ children, title, description, icon = "🌆" }) {
  return (
    <div className="min-h-screen bg-slate-950 px-5 py-8 text-slate-900">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">

        <div className="grid w-full overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl lg:grid-cols-2">

          {/* Visual Side */}
          <div className="relative hidden overflow-hidden bg-gradient-to-br from-violet-700 via-blue-700 to-cyan-600 p-10 text-white lg:flex lg:flex-col lg:justify-between">

            <div>
              <div className="text-lg font-bold">
                🏙️ SMART CITY
              </div>

              <div className="text-xs tracking-[0.3em] text-blue-100">
                MANAGEMENT
              </div>
            </div>

            <div>
              <div className="mb-6 text-7xl">
                {icon}
              </div>

              <h2 className="text-4xl font-bold leading-tight">
                {title}
              </h2>

              <p className="mt-5 max-w-md leading-7 text-blue-100">
                {description}
              </p>
            </div>

            <div className="text-sm text-blue-100/70">
              Connected • Secure • Citizen First
            </div>

          </div>

          {/* Form Side */}
          <div className="p-7 sm:p-10 lg:p-12">
            {children}
          </div>

        </div>

      </div>
    </div>
  );
}

export default AuthLayout;