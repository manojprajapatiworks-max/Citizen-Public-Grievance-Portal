import React, { useState, useEffect } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { Landmark, Lock as LockIcon, Mail, ChevronRight, Shield, Home } from 'lucide-react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/admin/dashboard');
    }
  }, [user, authLoading, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError('Invalid credentials. Please contact Super Admin if you need access.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 selection:bg-blue-100 selection:text-blue-900">
      <div className="max-w-md w-full mb-8 flex justify-center">
        <div className="inline-flex bg-white p-1.5 rounded-full border border-slate-200 shadow-sm">
           <Link 
            to="/" 
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-blue-700 transition"
          >
            <Home className="h-4 w-4" />
            Portal Home
          </Link>
          <div className="w-[1px] bg-slate-100 mx-1" />
          <div className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[10px] font-black text-blue-900 bg-blue-50 uppercase tracking-widest border border-blue-100">
            <LockIcon className="h-4 w-4" />
            Admin Login
          </div>
        </div>
      </div>

      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xl relative overflow-hidden p-10">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-[100px] -mr-12 -mt-12" />
          
          <div className="flex flex-col items-center mb-10 relative z-10">
            <div className="w-16 h-16 bg-blue-900 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-blue-900/20">
              <Landmark className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Admin Vault</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Secure Institutional Access Only</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6 relative z-10">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Email Terminal</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="admin@grievance.gov"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none transition font-medium text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Access Token</label>
              <div className="relative">
                <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none transition font-medium text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                <Shield className="h-4 w-4" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-900 text-white rounded-lg font-black uppercase tracking-[0.2em] text-xs hover:bg-slate-900 transition disabled:opacity-50 shadow-xl shadow-blue-900/10 flex items-center justify-center gap-2"
            >
              {loading ? "AUTHENTICATING..." : "AUTHORIZE ACCESS"}
              <ChevronRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-100 text-center">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
               Unauthorized access is strictly prohibited and subject to legal action according to 
               <span className="text-slate-500 block"> IT Act Section 43/44</span>.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
