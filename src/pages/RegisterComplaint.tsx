import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEPARTMENTS, CATEGORIES } from '../constants';
import { generateTicketId } from '../lib/utils';
import { motion } from 'motion/react';
import { User, FileText, Send, AlertCircle, CheckCircle2, Phone } from 'lucide-react';

export default function RegisterComplaint() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    citizenName: '',
    citizenMobile: '',
    citizenEmail: '',
    citizenAddress: '',
    citizenCity: '',
    citizenState: '',
    citizenZip: '',
    anonymous: false,
    title: '',
    description: '',
    departmentId: '',
    category: '',
    subCategory: '',
    priority: 'medium',
    isEmergency: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as any;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const ticketId = generateTicketId();
      const complaintData = {
        ...formData,
        ticketId,
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'complaints'), complaintData);
      setSuccess(ticketId);
    } catch (error) {
      console.error("Submission error:", error);
      alert("Failed to submit grievance. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center">
        <motion.div
           initial={{ scale: 0.9, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="bg-white p-12 rounded-3xl border border-slate-200 shadow-xl"
        >
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Grievance Registered!</h2>
          <p className="text-slate-500 mb-8">
            Your complaint has been successfully submitted. Please save your Ticket ID for tracking.
          </p>
          <div className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-300 mb-8">
            <span className="text-xs uppercase tracking-widest text-slate-400 font-bold block mb-1">Your Ticket ID</span>
            <span className="text-3xl font-mono font-bold text-blue-600 tracking-tighter">{success}</span>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate(`/track?id=${success}`)}
              className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-100"
            >
              Track Progress Now
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-4 text-slate-500 hover:text-slate-700 font-medium"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Submit Public Grievance</h1>
          <p className="text-slate-500 max-w-2xl mx-auto">
            Fill out the form below with accurate details. Our departmental officers will review and address your concerns according to the established SLA.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10">
          <div className="lg:col-span-8 space-y-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Section: Citizen Info */}
              <div className="bg-white rounded-xl border border-slate-200 px-8 py-10 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
                  <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">{t('contact_details')}</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                    <input
                      type="text"
                      name="citizenName"
                      required
                      placeholder="e.g. Johnathan Smith"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition font-medium"
                      value={formData.citizenName}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Mobile Number</label>
                    <input
                      type="tel"
                      name="citizenMobile"
                      required
                      placeholder="Primary Mobile"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition font-medium"
                      value={formData.citizenMobile}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
                    <input
                      type="email"
                      name="citizenEmail"
                      placeholder="Institutional or Personal"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition font-medium"
                      value={formData.citizenEmail}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="flex items-center gap-3 h-full pt-6">
                    <input
                      type="checkbox"
                      name="anonymous"
                      id="anonymous"
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                      checked={formData.anonymous}
                      onChange={handleChange}
                    />
                    <label htmlFor="anonymous" className="text-xs font-bold text-slate-500 uppercase tracking-tight cursor-pointer">Submit as Anonymous Case</label>
                  </div>
                </div>
              </div>

              {/* Section: Complaint Info */}
              <div className="bg-white rounded-xl border border-slate-200 px-8 py-10 shadow-sm">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-1.5 h-6 bg-blue-700 rounded-full" />
                  <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight">{t('grievance_details')}</h2>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Grievance Title</label>
                    <input
                      type="text"
                      name="title"
                      required
                      placeholder="Brief headline of the issue"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition font-medium"
                      value={formData.title}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Assigned Department</label>
                      <select
                        name="departmentId"
                        required
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none text-sm font-medium"
                        value={formData.departmentId}
                        onChange={handleChange}
                      >
                        <option value="">Select Department</option>
                        {DEPARTMENTS.map(dept => (
                          <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Sub-Category</label>
                      <select
                        name="category"
                        required
                        disabled={!formData.departmentId}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-600 outline-none disabled:opacity-50 text-sm font-medium"
                        value={formData.category}
                        onChange={handleChange}
                      >
                        <option value="">Select Category</option>
                        {formData.departmentId && (CATEGORIES as any)[formData.departmentId]?.map((cat: string) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Comprehensive Statement</label>
                    <textarea
                      name="description"
                      required
                      rows={6}
                      placeholder="Provide exhaustive details, dates, and names related to the grievance..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none transition text-sm font-medium leading-relaxed"
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="flex items-center gap-4 bg-rose-50 p-6 rounded-xl border border-rose-100">
                    <input
                      type="checkbox"
                      name="isEmergency"
                      id="isEmergency"
                      className="w-6 h-6 rounded border-rose-300 text-rose-600 focus:ring-rose-600"
                      checked={formData.isEmergency}
                      onChange={handleChange}
                    />
                    <div>
                         <label htmlFor="isEmergency" className="text-sm font-bold text-rose-900 block uppercase tracking-tight">Critical Case Escalation</label>
                         <p className="text-[10px] text-rose-700 font-medium uppercase tracking-widest mt-1">Check for mandatory within-24h response time.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pb-20">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-12 py-4 bg-blue-700 text-white rounded-lg font-black uppercase tracking-widest text-xs hover:bg-blue-800 transition disabled:opacity-50 shadow-xl shadow-blue-900/10 flex items-center gap-4"
                >
                  {loading ? "INITIALIZING SECURE UPLOAD..." : "SUBMIT GRIEVANCE RECORD"}
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Right Sidebar - Guideline Card */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-blue-900 rounded-xl p-8 text-white shadow-xl">
               <h3 className="text-xl font-bold mb-4">Filing Guidelines</h3>
               <ul className="space-y-4 text-xs font-medium opacity-80 uppercase tracking-widest leading-6">
                 <li className="flex gap-3"><CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" /> Ensure all names match legal IDs</li>
                 <li className="flex gap-3"><CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" /> Upload clear photographic evidence if applicable</li>
                 <li className="flex gap-3"><CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" /> Case IDs are generated instantly upon submission</li>
                 <li className="flex gap-3"><CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" /> False reporting is subject to legal action</li>
               </ul>
               <div className="mt-8 pt-8 border-t border-white/10">
                 <p className="text-[10px] font-bold uppercase opacity-50 mb-3 tracking-widest">Help Desk</p>
                 <div className="flex items-center gap-2 font-black text-sm">
                   <Phone className="h-4 w-4" /> 1800-PORTAL-GOV
                 </div>
               </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
