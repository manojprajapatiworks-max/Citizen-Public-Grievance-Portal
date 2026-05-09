import React from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { 
  LayoutDashboard, ClipboardList, BarChart3, Users, 
  LogOut, Landmark, Home, ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/admin/login');
  };

  const navItems = [
    { label: 'Command Deck', icon: LayoutDashboard, path: '/admin/dashboard' },
    { label: 'Queue Management', icon: ClipboardList, path: '/admin/complaints' },
    { label: 'Impact Reports', icon: BarChart3, path: '/admin/reports' },
  ];

  if (userData?.role === 'super_admin') {
    navItems.push({ label: 'Personnel Control', icon: Users, path: '/admin/users' });
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden selection:bg-blue-100 selection:text-blue-900 font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-slate-900 text-white flex flex-col shrink-0 border-r border-slate-800 shadow-2xl relative z-20">
        <div className="p-8 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-2xl shadow-blue-900/40 border border-blue-400/20">
              <Landmark className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1.5">National Portal</p>
              <h1 className="font-black tracking-tight text-base uppercase leading-none">Admin Console</h1>
            </div>
          </div>
        </div>
        
        <nav className="flex-grow p-6 space-y-2 mt-4">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 px-4">Navigation Network</div>
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path} 
              className={cn(
                "flex items-center justify-between px-4 py-3.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all group",
                location.pathname.startsWith(item.path)
                  ? "bg-blue-700 text-white shadow-xl shadow-blue-950/40 border border-blue-600/50" 
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("h-4 w-4", location.pathname.startsWith(item.path) ? "text-white" : "text-slate-500 group-hover:text-blue-400")} />
                {item.label}
              </div>
              {location.pathname.startsWith(item.path) && <ChevronRight className="h-3 w-3 text-blue-300" />}
            </Link>
          ))}
          
          <div className="pt-8 mt-8 border-t border-slate-800/50">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 px-4">External Links</div>
            <Link to="/" className="flex items-center gap-3 px-4 py-3.5 text-blue-400 hover:bg-blue-900/20 hover:text-blue-300 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all border border-transparent hover:border-blue-900/30">
              <Home className="h-4 w-4" />
              Public Portal Home
            </Link>
          </div>
        </nav>
        
        <div className="p-6 border-t border-slate-800 bg-slate-950/50">
          <div className="bg-slate-900 p-5 rounded-2xl mb-6 border border-slate-800 shadow-inner group transition-colors hover:border-blue-900/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-900/50 flex items-center justify-center font-black text-blue-400 text-xs shadow-sm">
                {userData?.displayName?.charAt(0) || userData?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Active Operator</div>
                <div className="text-xs font-bold text-slate-200 truncate pr-2">{userData?.displayName || userData?.email}</div>
              </div>
            </div>
            <div className="inline-flex px-2 py-1 rounded bg-blue-900/30 border border-blue-900/50 text-[9px] font-black text-blue-400 uppercase tracking-widest">{userData?.role?.replace('_', ' ') || 'OFFICER'}</div>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-4 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all border border-rose-900/20 hover:border-rose-500/30 shadow-lg shadow-rose-950/10"
          >
            <LogOut className="h-4 w-4" />
            Terminate Session
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-grow flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
}
