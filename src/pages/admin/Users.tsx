import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collection, query, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { 
  Users, UserPlus, Shield, Trash2, 
  Search, RefreshCw, MoreVertical, Landmark,
  Mail, Calendar, ShieldCheck, ShieldAlert
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { format } from 'date-fns';

export default function AdminUsers() {
  const { userData } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = async () => {
    if (userData?.role !== 'super_admin') return;
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, 'users'));
      setUsers(snap.docs.map(d => ({ ...(d.data() as any), id: d.id })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [userData?.uid]);

  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.departmentId?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  if (userData?.role !== 'super_admin') {
    return (
      <div className="flex-grow flex items-center justify-center bg-slate-50">
        <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 shadow-xl max-w-md">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-100">
            <ShieldAlert className="h-10 w-10 text-rose-600" />
          </div>
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Unauthorized Access</h2>
          <p className="text-slate-500 font-medium text-sm mb-8">Personnel records can only be accessed by the Super Administrator level oversight.</p>
          <div className="px-4 py-2 bg-slate-100 rounded-lg text-[10px] font-black text-slate-400 uppercase tracking-widest">Digital Sovereignty Protocol 7-B</div>
        </div>
      </div>
    );
  }

  return (
    <main className="flex-grow overflow-y-auto">
      <header className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
           <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
           <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Personnel Control</h2>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
             <input 
               type="text" 
               placeholder="Search by Name, Email, Dept..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-blue-600 outline-none w-64 transition-all focus:w-80"
             />
           </div>
           <button 
             onClick={fetchUsers}
             className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
           >
              <RefreshCw className={cn("h-4 w-4 text-slate-600", loading && "animate-spin")} />
           </button>
           <button className="flex items-center gap-2 px-6 py-2.5 bg-blue-700 text-white rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-slate-900 transition shadow-xl shadow-blue-900/20">
             <UserPlus className="h-4 w-4" /> Provision Operator
           </button>
        </div>
      </header>

      <div className="p-10 max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <Shield className="h-5 w-5 text-blue-700" />
               <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Active Service Operators</h3>
            </div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Network Size: {users.length}</div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100/50 text-[10px] font-black text-slate-500 uppercase tracking-[0.15em] border-b border-slate-200">
                  <th className="px-8 py-4">OPERATOR</th>
                  <th className="px-8 py-4">SQUAD_ASSIGNMENT</th>
                  <th className="px-8 py-4">AUTHORIZATION_LEVEL</th>
                  <th className="px-8 py-4">LAST_ENGAGEMENT</th>
                  <th className="px-8 py-4 text-right">PROTOCOL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                   Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-8 py-8 h-24 bg-slate-50/50" />
                    </tr>
                  ))
                ) : filteredUsers.map((user) => (
                  <tr key={user.id} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-900/5 flex items-center justify-center font-black text-blue-700 border border-blue-900/10">
                          {user.displayName?.charAt(0) || user.email?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-900 uppercase tracking-tight">{user.displayName || 'Unnamed Operator'}</div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold mt-0.5 lowercase italic tracking-tight">
                            <Mail className="h-3 w-3" /> {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-2">
                         <div className="p-1.5 bg-slate-100 rounded border border-slate-200">
                           <Landmark className="h-3 w-3 text-slate-400" />
                         </div>
                         <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                           {user.departmentId?.replace('_', ' ') || 'UNASSIGNED'}
                         </span>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border",
                        user.role === 'super_admin' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 
                        user.role === 'dept_admin' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-slate-50 text-slate-600 border-slate-100'
                      )}>
                        {user.role === 'super_admin' && <ShieldCheck className="h-3 w-3" />}
                        {user.role?.replace('_', ' ')}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <Calendar className="h-3 w-3" />
                        {user.createdAt ? format(user.createdAt.toDate(), 'MMM d, yyyy') : 'Unknown'}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex items-center justify-end gap-2">
                         <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                           <MoreVertical className="h-4 w-4" />
                         </button>
                         {user.role !== 'super_admin' && (
                           <button className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100">
                             <Trash2 className="h-4 w-4" />
                           </button>
                         )}
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
