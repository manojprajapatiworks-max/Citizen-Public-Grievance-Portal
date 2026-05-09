import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs, orderBy, updateDoc, doc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { motion } from 'motion/react';
import { 
  BarChart3, Users, Clock, CheckCircle2, 
  Search, Filter, LogOut, LayoutDashboard, 
  Settings, ClipboardList, RefreshCw, Eye,
  AlertTriangle, Landmark, Home
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';
import { useNavigate, Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { userData } = useAuth();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchComplaints = async () => {
      if (!userData) return;
      
      try {
        let q;
        if (userData.role === 'super_admin') {
          q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
        } else if (userData.departmentId) {
          // Dept admin or staff see their department's cases
          q = query(
            collection(db, 'complaints'), 
            where('departmentId', '==', userData.departmentId),
            orderBy('createdAt', 'desc')
          );
        } else {
          // Fallback if no department assigned but not super admin
          q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
        }
        
        const snap = await getDocs(q);
        setComplaints(snap.docs.map(d => ({ ...(d.data() as any), id: d.id })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchComplaints();
  }, [userData?.uid, userData?.role, userData?.departmentId]);

  const filteredComplaints = complaints.filter(c => {
    if (filter === 'all') return true;
    if (filter === 'emergency') return c.isEmergency;
    return c.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-700 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'emergency': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <main className="flex-grow overflow-y-auto">
      <header className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
           <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
           <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">
            {userData?.departmentId ? `${userData.departmentId.replace('_', ' ')} Desk` : 'Central Command Center'}
          </h2>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
             <input 
               type="text" 
               placeholder="Search Vault..." 
               className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-600 outline-none w-64 transition-all focus:w-80"
             />
           </div>
           <button className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors">
              <RefreshCw className="h-4 w-4 text-slate-600" />
           </button>
        </div>
      </header>

      <div className="p-10 max-w-7xl mx-auto">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
           {[
             { label: 'Incoming', val: complaints.length, icon: ClipboardList, color: 'blue' },
             { label: 'In_Review', val: complaints.filter(c => c.status === 'under_review').length, icon: Clock, color: 'amber' },
             { label: 'Emergencies', val: complaints.filter(c => (c.isEmergency || c.priority === 'emergency')).length, icon: AlertTriangle, color: 'rose' },
             { label: 'Resolved', val: complaints.filter(c => c.status === 'resolved').length, icon: CheckCircle2, color: 'emerald' }
           ].map((stat, idx) => (
             <div key={idx} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-slate-300 transition-all">
                <div className={`absolute top-0 left-0 w-1 h-full bg-${stat.color === 'blue' ? 'blue-600' : stat.color === 'amber' ? 'amber-500' : stat.color === 'rose' ? 'rose-600' : 'emerald-600'}`} />
                <div className="flex items-center justify-between mb-4">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</div>
                  <stat.icon className={`h-4 w-4 text-${stat.color === 'blue' ? 'blue-600' : stat.color === 'amber' ? 'amber-500' : stat.color === 'rose' ? 'rose-600' : 'emerald-600'} opacity-20 group-hover:opacity-100 transition-opacity`} />
                </div>
                <div className="text-3xl font-black text-slate-900 tracking-tighter">{stat.val}</div>
             </div>
           ))}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <div className="flex items-center gap-3">
               <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
               <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Operational Queue</h3>
            </div>
            <div className="flex items-center gap-2">
              {['all', 'submitted', 'under_review', 'in_progress', 'emergency', 'resolved'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "px-3 py-1.5 text-[9px] font-black uppercase tracking-widest rounded transition-all border",
                    filter === f ? "bg-slate-900 text-white border-slate-900 shadow-lg" : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                  )}
                >
                  {f.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100/50 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] border-b border-slate-200">
                  <th className="px-8 py-4">TICKET_ID</th>
                  <th className="px-8 py-4">ORIGIN</th>
                  <th className="px-8 py-4">CASE_SUBJECT</th>
                  <th className="px-8 py-4">SENSITIVITY</th>
                  <th className="px-8 py-4">CURRENT_STATUS</th>
                  <th className="px-8 py-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredComplaints.length > 0 ? filteredComplaints.map((c) => (
                  <tr key={c.id} className={cn("group hover:bg-slate-50/80 transition-colors", c.isEmergency && "bg-rose-50/30")}>
                    <td className="px-8 py-6 align-top">
                      <div className="font-mono font-black text-slate-900 text-xs tracking-widest">{c.ticketId}</div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase mt-1">
                        {c.createdAt ? format(c.createdAt.toDate(), 'MMM d, HH:mm') : '-'}
                      </div>
                    </td>
                    <td className="px-8 py-6 align-top">
                       {c.anonymous ? (
                         <div className="flex items-center gap-1.5 text-slate-400 text-[10px] font-black uppercase tracking-widest italic">
                           <Settings className="h-3 w-3" /> Anonymous
                         </div>
                       ) : (
                         <div>
                           <div className="text-xs font-black text-slate-900 uppercase tracking-tight">{c.citizenName}</div>
                           <div className="text-[10px] text-slate-500 font-mono mt-1 font-bold">{c.citizenMobile}</div>
                         </div>
                       )}
                    </td>
                    <td className="px-8 py-6 align-top">
                      <div className="text-xs font-black text-slate-900 uppercase tracking-tight truncate max-w-[240px]">{c.title}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 max-w-sm mt-1 font-medium">{c.description}</div>
                    </td>
                    <td className="px-8 py-6 align-top">
                      {c.isEmergency ? (
                        <div className="inline-flex items-center gap-1 px-3 py-1 bg-rose-100 text-rose-800 text-[9px] font-black uppercase tracking-widest rounded-full border border-rose-200">
                          <AlertTriangle className="h-3 w-3" /> Mandatory
                        </div>
                      ) : (
                        <div className={cn(
                          "inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                          c.priority === 'high' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                        )}>
                          {c.priority}
                        </div>
                      )}
                    </td>
                    <td className="px-8 py-6 align-top">
                      <div className={cn("inline-flex px-3 py-1 rounded font-black text-[9px] uppercase tracking-widest border", getStatusColor(c.status))}>
                        {c.status.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="px-8 py-6 align-top text-right">
                       <button 
                         onClick={() => navigate(`/admin/complaints/${c.id}`)}
                         className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition shadow-lg shadow-blue-900/10"
                        >
                         <Eye className="h-3 w-3" /> View record
                       </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center">
                        <ClipboardList className="h-10 w-10 text-slate-200 mb-4" />
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Queue is currently empty</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
