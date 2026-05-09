import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Search, MapPin, Calendar, Tag, Shield, ChevronRight, Clock, CheckCircle2, AlertCircle, Lock as Padlock } from 'lucide-react';
import { format } from 'date-fns';

export default function TrackComplaint() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [ticketId, setTicketId] = useState(searchParams.get('id') || '');
  const [loading, setLoading] = useState(false);
  const [complaint, setComplaint] = useState<any>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!ticketId) return;

    setLoading(true);
    setError(null);
    setComplaint(null);
    
    try {
      const q = query(collection(db, 'complaints'), where('ticketId', '==', ticketId.trim()));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        setError("No grievance found with this Ticket ID. Please double check.");
      } else {
        const docData = snap.docs[0].data();
        const id = snap.docs[0].id;
        setComplaint({ ...docData, id });
        
        // Fetch updates
        const updatesSnap = await getDocs(
          query(collection(db, 'complaints', id, 'updates'), orderBy('timestamp', 'desc'))
        );
        setUpdates(updatesSnap.docs.map(d => ({ ...d.data(), id: d.id })));
      }
    } catch (err) {
      console.error(err);
      setError("An error occurred while fetching the status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('id')) {
      handleSearch();
    }
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      case 'submitted': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'in_progress': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 selection:bg-blue-100 selection:text-blue-900 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="h-6 w-6 text-blue-700" />
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Track Case Progress</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Search Card */}
            <div className="bg-white rounded-xl border border-slate-200 px-8 py-10 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
                <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">Case Identity Search</h2>
              </div>
              
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-grow">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Enter Ticket ID (e.g., CP-XXXXXX)"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none transition font-mono font-bold uppercase tracking-widest placeholder:font-sans placeholder:tracking-normal text-sm"
                    value={ticketId}
                    onChange={(e) => setTicketId(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 bg-blue-700 text-white rounded-lg font-black uppercase tracking-widest text-xs hover:bg-blue-800 transition disabled:opacity-50 shadow-lg shadow-blue-900/10 flex items-center justify-center gap-2"
                >
                  {loading ? "SEARCHING..." : "FETCH RECORD"}
                  <Search className="h-4 w-4" />
                </button>
              </form>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-lg flex items-center gap-3 text-rose-700 text-[10px] font-bold uppercase tracking-widest"
                >
                  <AlertCircle className="h-5 w-5" />
                  {error}
                </motion.div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {complaint ? (
                <motion.div
                  key={complaint.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8 pb-20"
                >
                   {/* Results Overview */}
                   <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                      <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Grievance Headline</p>
                          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{complaint.title}</h2>
                        </div>
                        <span className={cn(
                          "px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-widest border",
                          complaint.status === 'resolved' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                          complaint.status === 'in_progress' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                          'bg-blue-100 text-blue-800 border-blue-200'
                        )}>
                          {complaint.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100 border-b border-slate-100">
                        <div className="p-6">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                              <Tag className="h-3 w-3" /> Dept_Unit
                            </p>
                            <p className="text-xs font-bold text-blue-800 uppercase">{complaint.departmentId}</p>
                            <p className="text-[10px] text-slate-400 mt-1 italic">{complaint.category}</p>
                        </div>
                        <div className="p-6">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                              <Calendar className="h-3 w-3" /> Registration
                            </p>
                            <p className="text-xs font-bold text-slate-700">
                              {complaint.createdAt ? format(complaint.createdAt.toDate(), 'MMMM dd, yyyy') : 'N/A'}
                            </p>
                        </div>
                        <div className="p-6">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                              <Shield className="h-3 w-3" /> Case Security
                            </p>
                            <p className="text-xs font-bold text-slate-700">Level 4 Encryption</p>
                        </div>
                      </div>
                      <div className="p-8 bg-slate-50/30 italic text-xs text-slate-500 leading-relaxed border-t border-slate-50">
                        "{complaint.description}"
                      </div>
                   </div>

                   {/* Activity Timeline */}
                   <div>
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Procedural Activity Log</h3>
                    </div>

                    <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                      {updates.length === 0 && (
                        <div className="relative pl-12 group">
                          <div className="absolute left-0 w-8 h-8 bg-blue-700 rounded-full border-4 border-white shadow-md flex items-center justify-center transition-transform group-hover:scale-110">
                             <div className="w-1.5 h-1.5 bg-white rounded-full" />
                          </div>
                          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Case Registered</h4>
                              <span className="text-[10px] font-bold text-slate-400 font-mono tracking-widest">
                                {complaint.createdAt ? format(complaint.createdAt.toDate(), 'HH:mm') : ''}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">Grievance successfully ingested into the central portal. Awaiting review by the department administrator.</p>
                          </div>
                        </div>
                      )}

                      {updates.map((update, idx) => (
                        <motion.div
                          key={update.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="relative pl-12 group"
                        >
                          <div className={cn(
                            "absolute left-0 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center transition-transform group-hover:scale-110",
                            idx === 0 ? "bg-blue-700 shadow-md" : "bg-slate-200"
                          )}>
                            <div className={cn("w-1.5 h-1.5 rounded-full", idx === 0 ? "bg-white" : "bg-slate-400")} />
                          </div>
                          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm border-l-4 border-l-blue-600 transition-all hover:shadow-md">
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <span className="text-[9px] uppercase font-black tracking-widest text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full block w-fit mb-2">
                                  {update.status.replace('_', ' ')}
                                </span>
                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Administrative Update</h4>
                              </div>
                              <span className="text-[10px] font-bold text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded tracking-tighter">
                                 {update.timestamp ? format(update.timestamp.toDate(), 'MMM d, HH:mm') : ''}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed font-medium">{update.notes}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                   </div>
                </motion.div>
              ) : !loading && (
                 <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 px-8"
                >
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Shield className="h-10 w-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-400 uppercase tracking-widest mb-3">Secure Records Access</h3>
                  <p className="text-sm text-slate-400 max-w-xs mx-auto font-medium uppercase tracking-tight leading-relaxed">Enter your unique 12-digit ticket ID to retrieve your grievance status from the secure administrative vault.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
             <div className="bg-blue-900 rounded-xl p-8 text-white shadow-xl flex flex-col justify-between h-[300px] border border-blue-800">
                <div>
                  <h3 className="text-xl font-bold mb-4 tracking-tight">Security & Governance</h3>
                  <p className="text-[10px] font-medium uppercase opacity-60 tracking-widest leading-6">
                    All case tracking is logged and audited for transparency. Data is encrypted using government-standard SHA-256 protocols.
                  </p>
                </div>
                <div className="space-y-3">
                   <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/10 uppercase font-black text-[10px] tracking-[0.2em]">
                     <Padlock className="h-4 w-4 text-blue-400" />
                     SSL_SOC2 COMPLIANT
                   </div>
                   <div className="flex items-center gap-3 bg-white/5 p-3 rounded-lg border border-white/10 uppercase font-black text-[10px] tracking-[0.2em]">
                     <Shield className="h-4 w-4 text-blue-400" />
                     ZERO_TRUST_VERIFIED
                   </div>
                </div>
             </div>

             <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Procedure Links</h4>
                <div className="grid grid-cols-1 gap-2">
                   <div className="bg-slate-50 p-3 rounded border border-slate-100 text-[10px] font-black text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors uppercase tracking-widest flex items-center justify-between group">
                     Official FAQ Section
                     <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-blue-600" />
                   </div>
                   <div className="bg-slate-50 p-3 rounded border border-slate-100 text-[10px] font-black text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors uppercase tracking-widest flex items-center justify-between group">
                     Nodal Officer Directory
                     <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-blue-600" />
                   </div>
                   <div className="bg-slate-50 p-3 rounded border border-slate-100 text-[10px] font-black text-slate-600 cursor-pointer hover:bg-slate-100 transition-colors uppercase tracking-widest flex items-center justify-between group">
                     Escalation Metrics
                     <ChevronRight className="h-3 w-3 text-slate-300 group-hover:text-blue-600" />
                   </div>
                </div>
             </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
