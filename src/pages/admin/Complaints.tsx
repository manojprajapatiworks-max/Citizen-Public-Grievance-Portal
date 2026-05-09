import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { 
  Search, ClipboardList, RefreshCw, Eye,
  AlertTriangle, Filter, ChevronRight, Clock, CheckCircle2
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export default function AdminComplaints() {
  const { userData } = useAuth();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const fetchComplaints = async () => {
    if (!userData) return;
    setLoading(true);
    try {
      let q;
      if (userData.role === 'super_admin') {
        q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
      } else {
        q = query(
          collection(db, 'complaints'), 
          where('departmentId', '==', userData.departmentId),
          orderBy('createdAt', 'desc')
        );
      }
      
      const snap = await getDocs(q);
      setComplaints(snap.docs.map(d => ({ ...(d.data() as any), id: d.id })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [userData?.uid, userData?.departmentId]);

  const filteredComplaints = complaints.filter(c => {
    const matchesFilter = filter === 'all' ? true : (filter === 'emergency' ? c.isEmergency : c.status === filter);
    const matchesSearch = c.ticketId?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.citizenName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-700 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'emergency': return 'bg-red-100 text-red-700 border-red-200';
      case 'under_review': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <main className="flex-grow overflow-y-auto">
      <header className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
           <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
           <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Queue Management</h2>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
             <input 
               type="text" 
               placeholder="Search by ID, Title, Reporter..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-600 outline-none w-64 transition-all focus:w-80"
             />
           </div>
           <button 
            onClick={fetchComplaints}
            className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
           >
              <RefreshCw className={cn("h-4 w-4 text-slate-600", loading && "animate-spin")} />
           </button>
        </div>
      </header>

      <div className="p-10 max-w-7xl mx-auto">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                 <ClipboardList className="h-5 w-5 text-blue-700" />
                 <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Active Case Registry</h3>
              </div>
              <div className="h-4 w-[1px] bg-slate-200" />
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-600" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{complaints.length} Total</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-rose-600" />
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{complaints.filter(c => c.isEmergency).length} Emergency</span>
                </div>
              </div>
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
                  <th className="px-8 py-4">SUBJECT</th>
                  <th className="px-8 py-4">PRIORITY</th>
                  <th className="px-8 py-4">STATUS</th>
                  <th className="px-8 py-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={6} className="px-8 py-6 h-20 bg-slate-50/50" />
                    </tr>
                  ))
                ) : filteredComplaints.length > 0 ? filteredComplaints.map((c) => (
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
                           Anonymous
                         </div>
                       ) : (
                         <div>
                           <div className="text-xs font-black text-slate-900 uppercase tracking-tight">{c.citizenName}</div>
                           <div className="text-[10px] text-slate-500 font-mono mt-0.5">{c.citizenMobile}</div>
                         </div>
                       )}
                    </td>
                    <td className="px-8 py-6 align-top">
                      <div className="text-xs font-black text-slate-900 uppercase tracking-tight truncate max-w-[280px]">{c.title}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 max-w-sm mt-1 font-medium">{c.description}</div>
                    </td>
                    <td className="px-8 py-6 align-top text-center">
                      {c.isEmergency ? (
                        <div className="inline-flex items-center gap-1 px-3 py-1 bg-rose-100 text-rose-800 text-[9px] font-black uppercase tracking-widest rounded-full border border-rose-200">
                          Emergency
                        </div>
                      ) : (
                        <div className={cn(
                          "inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                          c.priority === 'high' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                        )}>
                          {c.priority || 'standard'}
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
                         className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition shadow-lg"
                        >
                         Process
                         <ChevronRight className="h-3 w-3" />
                       </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="px-8 py-24 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100">
                          <ClipboardList className="h-8 w-8 text-slate-200" />
                        </div>
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-2">No matching records</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Adjust your filters or search terms</p>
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
