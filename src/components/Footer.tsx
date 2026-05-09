import React from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, Landmark } from 'lucide-react';

export default function Footer() {
  const { t } = useTranslation();
  
  return (
    <footer className="h-12 bg-slate-100 border-t border-slate-200 flex items-center justify-between px-8 text-[10px] text-slate-500 shrink-0">
      <div>
        © {new Date().getFullYear()} National Citizen Grievance Portal. All Rights Reserved.
        <span className="mx-2">|</span>
        Managed by Department of Public Administration
      </div>
      <div className="hidden md:flex gap-4 items-center uppercase tracking-widest font-bold text-slate-400">
        <span className="text-blue-600 cursor-pointer">Accessibility</span>
        <span className="cursor-pointer">Sitemap</span>
        <span className="cursor-pointer">Privacy Policy</span>
        <span className="cursor-pointer">Terms of Service</span>
      </div>
    </footer>
  );
}
