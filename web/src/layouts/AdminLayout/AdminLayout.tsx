type AdminLayoutProps = {
  children?: React.ReactNode
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-4 text-slate-200 sm:px-6">
      <header className="mb-4 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-5 py-3 shadow-lg">
        <div>
          <h1 className="m-0 text-xl font-semibold tracking-tight text-amber-400">
            Game Master Console
          </h1>
          <small className="mt-0.5 block text-xs text-slate-500">
            Tactical orchestration dashboard
          </small>
        </div>
        <nav className="flex gap-3">
          <a
            href="/admin"
            className="rounded-md px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
          >
            Dashboard
          </a>
        </nav>
      </header>
      {children}
    </main>
  )
}

export default AdminLayout
