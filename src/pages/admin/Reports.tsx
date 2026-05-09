import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { 
  BarChart3, PieChart as PieChartIcon, TrendingUp, 
  Calendar, Download, RefreshCw, FileText,
  Clock, CheckCircle2, AlertTriangle, Filter
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { cn } from '../../lib/utils';
import { format, subDays, startOfDay } from 'date-fns';

export default function AdminReports() {
  const { userData } = useAuth();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30days');

  const fetchData = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
      if (userData?.role !== 'super_admin' && userData?.departmentId) {
        q = query(
          collection(db, 'complaints'), 
          where('departmentId', '==', userData.departmentId),
          orderBy('createdAt', 'desc')
        );
      }
      
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ ...(d.data() as any), id: d.id }));
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userData?.uid, userData?.departmentId]);

  // Data processing for charts
  const statusData = [
    { name: 'Submitted', value: complaints.filter(c => c.status === 'submitted').length, color: '#94a3b8' },
    { name: 'Under Review', value: complaints.filter(c => c.status === 'under_review').length, color: '#f59e0b' },
    { name: 'In Progress', value: complaints.filter(c => c.status === 'in_progress').length, color: '#3b82f6' },
    { name: 'Resolved', value: complaints.filter(c => c.status === 'resolved').length, color: '#10b981' },
    { name: 'Emergency', value: complaints.filter(c => c.isEmergency).length, color: '#ef4444' },
  ].filter(i => i.value > 0);

  const deptData = complaints.reduce((acc: any, curr) => {
    const dept = curr.departmentId?.replace('_', ' ') || 'Unassigned';
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});

  const barData = Object.keys(deptData).map(key => ({
    name: key.toUpperCase(),
    value: deptData[key]
  }));

  // Simple daily trend (last 7 days)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), i);
    const dayStr = format(d, 'MMM d');
    const count = complaints.filter(c => {
      if (!c.createdAt) return false;
      const createdAt = c.createdAt.toDate();
      return format(createdAt, 'MMM d') === dayStr;
    }).length;
    return { name: dayStr, count };
  }).reverse();

  return (
    <main className="flex-grow overflow-y-auto bg-slate-50/50">
      <header className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
           <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
           <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Impact Reports</h2>
        </div>
        <div className="flex items-center gap-4">
           <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
             {['7days', '30days', '90days'].map(r => (
               <button 
                 key={r}
                 onClick={() => setTimeRange(r)}
                 className={cn(
                   "px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded transition-all",
                   timeRange === r ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-900"
                 )}
               >
                 {r.replace('days', ' Days')}
               </button>
             ))}
           </div>
           <button 
             onClick={fetchData}
             className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
           >
              <RefreshCw className={cn("h-4 w-4 text-slate-600", loading && "animate-spin")} />
           </button>
           <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition shadow-lg">
             <Download className="h-4 w-4" /> Export PDF
           </button>
        </div>
      </header>

      <div className="p-10 max-w-7xl mx-auto space-y-10">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           {[
             { label: 'Avg Resolution Time', val: '4.2 Days', trend: '-12%', icon: Clock, color: 'blue' },
             { label: 'Citizen Satisfaction', val: '92%', trend: '+5%', icon: TrendingUp, color: 'emerald' },
             { label: 'Critical Response', val: '< 2 Hours', trend: 'Stable', icon: AlertTriangle, color: 'rose' },
             { label: 'Total Cases Closed', val: complaints.filter(c => c.status === 'resolved').length, trend: '+18%', icon: CheckCircle2, color: 'indigo' }
           ].map((kpi, idx) => (
             <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                    <kpi.icon className={cn("h-5 w-5", 
                      kpi.color === 'blue' ? 'text-blue-600' : 
                      kpi.color === 'emerald' ? 'text-emerald-600' : 
                      kpi.color === 'rose' ? 'text-rose-600' : 'text-indigo-600'
                    )} />
                  </div>
                  <div className={cn("text-[10px] font-black px-2 py-1 rounded bg-slate-50 border border-slate-100", 
                    kpi.trend.startsWith('+') ? 'text-emerald-600 border-emerald-100 bg-emerald-50' : 
                    kpi.trend.startsWith('-') ? 'text-rose-600 border-rose-100 bg-rose-50' : 'text-slate-400'
                  )}>
                    {kpi.trend}
                  </div>
                </div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{kpi.label}</div>
                <div className="text-2xl font-black text-slate-900 tracking-tight">{kpi.val}</div>
             </div>
           ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Trend Chart */}
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
             <div className="flex items-center justify-between mb-10">
               <div>
                  <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs mb-1">Incoming Volume Trend</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Case frequency over the last 7 intervals</p>
               </div>
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-blue-600" />
                 <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Cases</span>
               </div>
             </div>
             <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                   <AreaChart data={last7Days}>
                     <defs>
                       <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                         <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                       </linearGradient>
                     </defs>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                     <XAxis 
                       dataKey="name" 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }} 
                       dy={10}
                     />
                     <YAxis 
                       axisLine={false} 
                       tickLine={false} 
                       tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }}
                     />
                     <Tooltip 
                       contentStyle={{ border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 900 }}
                       cursor={{ stroke: '#3b82f6', strokeWidth: 2 }}
                     />
                     <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                   </AreaChart>
                </ResponsiveContainer>
             </div>
          </div>

          {/* Status Breakdown */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
             <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs mb-1">Status Distribution</h3>
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-8">Snapshot of current operational health</p>
             
             <div className="h-[240px] w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie
                       data={statusData}
                       cx="50%"
                       cy="50%"
                       innerRadius={60}
                       outerRadius={80}
                       paddingAngle={8}
                       dataKey="value"
                     >
                       {statusData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.color} />
                       ))}
                     </Pie>
                     <Tooltip />
                   </PieChart>
                </ResponsiveContainer>
             </div>

             <div className="space-y-2">
                {statusData.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-3">
                       <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                       <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{s.name}</span>
                    </div>
                    <span className="text-[11px] font-black text-slate-900 tracking-tight">{s.value}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Department Comparison */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
           <div className="flex items-center justify-between mb-10">
             <div>
                <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs mb-1">Departmental Workload</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Comparative analysis cross-infrastructure</p>
             </div>
           </div>
           <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={barData}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                   <XAxis 
                     dataKey="name" 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{ fontSize: 8, fontWeight: 900, fill: '#64748b' }}
                     dy={10}
                   />
                   <YAxis 
                     axisLine={false} 
                     tickLine={false} 
                     tick={{ fontSize: 9, fontWeight: 900, fill: '#64748b' }}
                   />
                   <Tooltip 
                     cursor={{ fill: '#f8fafc' }}
                     contentStyle={{ border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: 900 }}
                   />
                   <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                 </BarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>
    </main>
  );
}
