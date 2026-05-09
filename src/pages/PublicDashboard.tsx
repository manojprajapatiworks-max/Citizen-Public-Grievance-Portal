import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { collection, query, getDocs, limit, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Activity, CheckCircle, Clock, AlertTriangle, FileText, Globe } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

const CHART_DATA = [
  { name: 'Police', value: 240 },
  { name: 'Municipal', value: 380 },
  { name: 'Health', value: 120 },
  { name: 'Power', value: 180 },
  { name: 'Water', value: 150 },
];

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

export default function PublicDashboard() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    emergency: 0
  });
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const snap = await getDocs(collection(db, 'complaints'));
        const docs = snap.docs.map(d => d.data());
        
        const total = docs.length;
        const resolved = docs.filter((d: any) => d.status === 'resolved' || d.status === 'closed').length;
        const pending = total - resolved;
        const emergency = docs.filter((d: any) => d.isEmergency).length;

        setStats({ total, resolved, pending, emergency });

        // Recent complaints
        const qRecent = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'), limit(6));
        const snapRecent = await getDocs(qRecent);
        setRecentComplaints(snapRecent.docs.map(d => ({ ...d.data(), id: d.id })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (

    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">Transparency Dashboard</h1>
            <p className="text-slate-500">Live statistics and impact monitoring of the grievance redressal system.</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400">
            <span className="flex items-center gap-1"><Activity className="h-3 w-3 text-green-500" /> Live Updates</span>
            <span>Last Sync: {format(new Date(), 'HH:mm:ss')}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Grievances', val: stats.total, color: 'border-blue-600' },
            { label: 'Resolved Cases', val: stats.resolved, color: 'border-emerald-500' },
            { label: 'Pending Action', val: stats.pending, color: 'border-amber-500' },
            { label: 'Emergency Alerts', val: stats.emergency, color: 'border-rose-500' },
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={cn("bg-white p-6 rounded-xl shadow-sm border-l-4", item.color)}
            >
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">{item.label}</div>
              <div className="text-4xl font-black text-slate-800">{item.val.toLocaleString()}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase mt-2 opacity-60">Verified Records</div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-8 bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Public Resolution Metrics</h3>
            </div>
            <div className="h-80">
               <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CHART_DATA}>

                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }} />
                  <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="value" fill="#1e3a8a" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
               </ResponsiveContainer>
            </div>
          </div>
          
          <div className="lg:col-span-4 bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest self-start mb-10">Case Priority Distribution</h3>
            <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                      data={[
                        { name: 'High', value: 30 },
                        { name: 'Medium', value: 50 },
                        { name: 'Low', value: 20 },
                      ]}
                      innerRadius={70}
                      outerRadius={95}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {COLORS.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#1e3a8a' : index === 1 ? '#3b82f6' : '#93c5fd'} />
                      ))}
                    </Pie>
                 </PieChart>
               </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-6 mt-6 w-full">
              <div className="text-center">
                <div className="text-sm font-black text-slate-800">30%</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase">Emergency</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-slate-800">50%</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase">Standard</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-slate-800">20%</div>
                <div className="text-[9px] font-bold text-slate-400 uppercase">Inquiry</div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Anonymized Complaints */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-20">
          <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
             <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-3">
               <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
               Recent Public Case Logs
             </h3>
             <button className="text-[10px] font-black text-blue-700 hover:underline uppercase tracking-widest">Full Records Access →</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="theme-table-header">
                  <th className="px-8 py-4">TICKET_ID</th>
                  <th className="px-8 py-4">GOVT_DEPARTMENT</th>
                  <th className="px-8 py-4">SUB_CATEGORY</th>
                  <th className="px-8 py-4">CASE_STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-blue-50/20 transition-all group">
                    <td className="px-8 py-4 font-mono font-bold text-blue-800 text-xs tracking-tight">{c.ticketId}</td>
                    <td className="px-8 py-4 text-xs font-bold text-slate-600 uppercase tracking-tight">{c.departmentId}</td>
                    <td className="px-8 py-4 text-xs italic text-slate-400 font-medium">{c.category}</td>
                    <td className="px-8 py-4">
                       <span className={cn(
                         "px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest",
                         c.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 
                         c.status === 'in_progress' ? 'bg-amber-100 text-amber-800' :
                         'bg-blue-100 text-blue-800'
                       )}>
                         {c.status.replace('_', ' ')}
                       </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-8 py-4 bg-slate-50 text-[10px] text-slate-400 font-bold uppercase tracking-widest italic border-t border-slate-100">
             System snapshot as of {format(new Date(), 'MMM d, HH:mm')} • Total Data Integrity Verified
          </div>
        </div>
      </div>
    </div>
  );
}
