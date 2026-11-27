import { Link } from 'react-router-dom';
import { ExternalLink, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminNavbar = ({ title = 'Dashboard Overview' }) => {
  const { user } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={() => window.dispatchEvent(new Event('open-admin-sidebar'))}
          className="p-2 -ml-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg md:text-xl font-extrabold text-slate-900 font-display truncate">
          {title}
        </h1>
        <span className="hidden sm:flex bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
          <span>LIVE DEMO DB</span>
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Quick view customer site */}
        <Link
          to="/"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-primary-600 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-primary-200 transition-all"
        >
          <span>Open Customer App</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        {/* Admin profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
            AD
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-bold text-slate-900">{user?.name || 'Administrator'}</p>
            <p className="text-[10px] text-slate-400">Super Admin</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
