import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Landmark, Globe, LogIn } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  const navItems = [
    { name: t('home'), path: '/' },
    { name: t('register'), path: '/register' },
    { name: t('track'), path: '/track' },
    { name: t('dashboard'), path: '/dashboard' },
  ];

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'bn', name: 'বাংলা' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'mr', name: 'मराठी' },
  ];

  return (
    <header className="h-16 bg-blue-900 text-white flex items-center justify-between px-8 shadow-md shrink-0">
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center transition-transform group-hover:scale-105">
            <Landmark className="h-6 w-6 text-blue-900" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold leading-none tracking-tight uppercase">{t('app_name')}</h1>
            <p className="text-[10px] uppercase opacity-70 tracking-widest mt-1">Public Grievance System</p>
          </div>
        </Link>
      </div>

      <nav className="hidden md:flex gap-8 text-sm font-medium items-center">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "pb-1 transition-all",
              location.pathname === item.path ? "border-b-2 border-white" : "opacity-80 hover:opacity-100"
            )}
          >
            {item.name}
          </Link>
        ))}
        
        <div className="relative group">
          <button className="flex items-center bg-blue-800 rounded px-3 py-1.5 gap-2 border border-blue-700 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-blue-700">
            <Globe className="h-3 w-3" />
            {i18n.language.toUpperCase()}
          </button>
          <div className="absolute right-0 mt-2 w-32 bg-white border border-slate-200 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all py-1 z-50">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => i18n.changeLanguage(lang.code)}
                className="block w-full text-left px-4 py-2 text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        <Link
          to="/admin/login"
          className="bg-white text-blue-900 px-4 py-1.5 rounded font-bold text-xs shadow-sm hover:bg-slate-100 transition-all uppercase"
        >
          {t('login_admin')}
        </Link>
      </nav>

      {/* Mobile Menu Trigger */}
      <div className="md:hidden flex items-center">
         <button onClick={() => setIsOpen(!isOpen)} className="text-white p-2">
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-16 left-0 right-0 bg-blue-900 border-t border-blue-800 p-4 space-y-4 md:hidden z-50 shadow-2xl">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className="block text-sm font-bold text-white/80 hover:text-white"
            >
              {item.name}
            </Link>
          ))}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-blue-800">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => i18n.changeLanguage(lang.code)}
                className="px-2 py-1 text-[10px] border border-blue-700 rounded text-white/70"
              >
                {lang.name}
              </button>
            ))}
          </div>
          <Link
            to="/admin/login"
            onClick={() => setIsOpen(false)}
            className="block text-center px-4 py-2 bg-white text-blue-900 rounded font-bold text-xs"
          >
            {t('login_admin')}
          </Link>
        </div>
      )}
    </header>
  );
}
