import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, addDoc, collection, serverTimestamp, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Phone, Mail, MapPin, 
  Calendar, Info, MessageSquare, Send,
  User, CheckCircle, Shield, AlertTriangle,
  Lock as Padlock
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../../lib/utils';

export default function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [complaint, setComplaint] = useState<any>(null);
  const [updates, setUpdates] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      try {
        const docSnap = await getDoc(doc(db, 'complaints', id));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setComplaint({ ...data, id });
          setNewStatus(data.status);
          
          const updatesSnap = await getDocs(
            query(collection(db, 'complaints', id, 'updates'), orderBy('timestamp', 'desc'))
          );
          setUpdates(updatesSnap.docs.map(d => ({ ...d.data(), id: d.id })));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !newNote) return;
    
    setSubmitting(true);
    try {
      // 1. Add update entry
      await addDoc(collection(db, 'complaints', id, 'updates'), {
        complaintId: id,
        status: newStatus,
        notes: newNote,
        updatedBy: userData?.displayName || userData?.email,
        updaterRole: userData?.role,
        timestamp: serverTimestamp()
      });

      // 2. Update complaint doc
      await updateDoc(doc(db, 'complaints', id), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });

      // Refresh
      setNewNote('');
      const updatesSnap = await getDocs(
        query(collection(db, 'complaints', id, 'updates'), orderBy('timestamp', 'desc'))
      );
      setUpdates(updatesSnap.docs.map(d => ({ ...d.data(), id: d.id })));
      setComplaint(prev => ({ ...prev, status: newStatus }));
      
    } catch (err) {
      console.error(err);
      alert("Failed to update case file.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-20 text-center">Loading case file...</div>;
  if (!complaint) return <div className="p-20 text-center text-red-500">Case file not found.</div>;

  return (
    <div className="flex-grow overflow-y-auto">
      <div className="p-10 max-w-7xl mx-auto">
        <button 
          onClick={() => navigate('/admin/dashboard')}
          className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-10 hover:text-blue-700 transition group"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Return to Command Deck
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Dossier Content */}
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="px-8 py-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-slate-50/50">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono font-black text-[11px] text-blue-700 bg-blue-50 px-3 py-1 rounded border border-blue-100 tracking-[0.2em]">
                        {complaint.ticketId}
                      </span>
                      {complaint.isEmergency && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-100 text-rose-800 text-[9px] font-black uppercase tracking-widest rounded border border-rose-200">
                          <AlertTriangle className="h-3 w-3" /> Mandatory Action
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-tight">{complaint.title}</h1>
                  </div>
                  <div className="text-left md:text-right">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Live Status</p>
                     <div className={cn(
                        "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-sm",
                        complaint.status === 'resolved' ? 'bg-emerald-600 text-white border-emerald-500' :
                        complaint.status === 'in_progress' ? 'bg-amber-500 text-white border-amber-400' :
                        'bg-blue-900 text-white border-blue-800'
                      )}>
                       {complaint.status.replace('_', ' ')}
                     </div>
                  </div>
               </div>
               
               <div className="p-8 space-y-10">
                 <div>
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-50 pb-2 flex items-center gap-2">
                     <Info className="h-3.5 w-3.5 text-blue-600" /> Evidence & Statement
                   </h3>
                   <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 text-sm text-slate-600 leading-relaxed font-medium italic relative">
                      <MessageSquare className="h-8 w-8 text-slate-200 absolute top-4 right-4 opacity-50" />
                      "{complaint.description}"
                   </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="p-4 bg-white border border-slate-100 rounded-lg shadow-sm">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Departmental Unit</p>
                      <p className="text-xs font-black text-blue-900 uppercase tracking-tight">{complaint.departmentId}</p>
                    </div>
                    <div className="p-4 bg-white border border-slate-100 rounded-lg shadow-sm">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Primary Classification</p>
                      <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{complaint.category || 'GENERAL_QUOTA'}</p>
                    </div>
                 </div>
               </div>
            </div>

            {/* Officer Action Panel */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 border-l-8 border-l-blue-900">
               <div className="flex items-center gap-3 mb-8">
                 <div className="w-1.5 h-6 bg-blue-900 rounded-full" />
                 <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Administrative Resolution Console</h3>
               </div>
               
               <form onSubmit={handleUpdate} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Transition To State</label>
                      <select 
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-600 font-bold text-xs uppercase"
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                      >
                        <option value="under_review">UNDER REVIEW</option>
                        <option value="in_progress">IN PROGRESS</option>
                        <option value="awaiting_info">AWAITING CITIZEN RESPONSE</option>
                        <option value="resolved">MARK RESOLVED</option>
                        <option value="rejected">REJECT AS INVALID</option>
                        <option value="closed">PERMANENT CLOSURE</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Technical Observation / Public Response</label>
                    <textarea 
                      required
                      placeholder="Enter specific resolution milestones or requested evidence details..."
                      rows={4}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-600 font-medium text-sm"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center bg-slate-50 p-6 rounded-xl border border-slate-100 gap-4">
                    <div className="flex items-center gap-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <Shield className="h-4 w-4 text-blue-900" />
                      RECORDED_UNDER_AUDIT_LOGS_VER_2.4.0
                    </div>
                    <button 
                      type="submit"
                      disabled={submitting || !newNote}
                      className="px-8 py-3 bg-blue-900 text-white rounded-lg font-black uppercase tracking-[0.2em] text-xs hover:bg-slate-900 transition disabled:opacity-50 shadow-xl shadow-blue-950/20 flex items-center gap-3"
                    >
                      {submitting ? "PROCESSING..." : "COMMIT CHANGES"}
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
               </form>
            </div>

            {/* Dossier History */}
            <div className="space-y-6 pb-20">
              <div className="flex items-center gap-3 py-2">
                 <div className="w-1.5 h-6 bg-slate-300 rounded-full" />
                 <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Case Audit Timeline</h3>
              </div>
              
              <div className="space-y-4">
                {updates.map(u => (
                  <div key={u.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative group hover:border-slate-300 transition-colors">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-lg bg-blue-900 flex items-center justify-center font-black text-blue-50 tracking-tighter">
                             {u.updatedBy?.charAt(0).toUpperCase()}
                           </div>
                           <div>
                             <div className="text-xs font-black text-slate-900 uppercase tracking-tight">{u.updatedBy}</div>
                             <div className="text-[9px] text-blue-700 font-black uppercase tracking-widest mt-1 opacity-70">{u.updaterRole}</div>
                           </div>
                        </div>
                        <div className="text-[9px] text-slate-400 font-mono font-bold tracking-tighter bg-slate-50 px-2 py-1 rounded">
                           {u.timestamp ? format(u.timestamp.toDate(), 'PPP, p') : '-'}
                        </div>
                     </div>
                     <p className="text-xs text-slate-600 font-medium border-l-4 border-slate-100 pl-6 my-6 leading-relaxed italic">{u.notes}</p>
                     <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">State Change:</span>
                        <span className="text-[9px] bg-slate-900 px-3 py-1 rounded font-black text-white uppercase tracking-widest">{u.status.replace('_', ' ')}</span>
                     </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Citizen Identity Panel */}
          <aside className="lg:col-span-4 space-y-8">
            <div className="bg-slate-950 rounded-xl p-8 shadow-2xl text-white relative overflow-hidden border border-slate-800">
               <Shield className="absolute -right-12 -bottom-12 h-64 w-64 text-blue-500/10 pointer-events-none" />
               <div className="flex items-center gap-4 mb-10 relative z-10">
                  <div className="w-12 h-12 bg-blue-700 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-black text-sm uppercase tracking-widest">Identity Dossier</h3>
                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] mt-1 opacity-60">Level 4 Secure Access</p>
                  </div>
               </div>

               {complaint.anonymous ? (
                 <div className="text-center py-12 border-2 border-dashed border-slate-800 rounded-xl bg-slate-900/50">
                   <Padlock className="h-10 w-10 text-slate-700 mx-auto mb-4" />
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-6">Protected By<br/> ANONYMITY_PROTOCOL_04</p>
                 </div>
               ) : (
                 <div className="space-y-8 relative z-10">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Legal Name</label>
                       <div className="font-black text-xl tracking-tight text-blue-50 uppercase">{complaint.citizenName}</div>
                    </div>
                    
                    <div className="space-y-3">
                       <div className="flex items-center gap-4 bg-white/5 p-4 rounded-lg border border-white/10 group hover:border-blue-500/30 transition-colors">
                          <Phone className="h-4 w-4 text-blue-400" />
                          <div className="text-xs font-mono font-bold tracking-widest">{complaint.citizenMobile}</div>
                       </div>
                       <div className="flex items-center gap-4 bg-white/5 p-4 rounded-lg border border-white/10 group hover:border-blue-500/30 transition-colors">
                          <Mail className="h-4 w-4 text-blue-400" />
                          <div className="text-xs font-mono font-bold truncate tracking-tighter">{complaint.citizenEmail || 'IDENTITY_NOT_LINKED'}</div>
                       </div>
                    </div>

                    <div className="pt-8 border-t border-slate-800">
                       <div className="flex items-start gap-4">
                          <MapPin className="h-4 w-4 text-slate-500 mt-1 shrink-0" />
                          <div className="text-[11px] text-slate-400 leading-relaxed font-medium uppercase tracking-tight">
                            {complaint.citizenAddress},<br/>
                            {complaint.citizenCity}, {complaint.citizenState}<br/>
                            Postal_Code: {complaint.citizenZip}
                          </div>
                       </div>
                    </div>
                 </div>
               )}
            </div>

            {/* Metrics Panel */}
            <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
               <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] mb-8 border-b border-slate-50 pb-4">Internal KPI Metrics</h3>
               <div className="space-y-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Resolution</p>
                      <span className="font-black text-slate-900 text-lg">72.0h</span>
                    </div>
                    <div className="text-right">
                       <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Efficiency</p>
                       <span className="font-black text-emerald-600 text-lg">±98.4%</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: "45%" }}
                      className="bg-blue-900 h-full" 
                    />
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    <p className="text-[9px] font-bold text-slate-500 leading-relaxed uppercase tracking-widest">
                      Department is currently operating within green threshold for this category.
                    </p>
                  </div>
               </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
