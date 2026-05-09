import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ShieldCheck, Clock, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const { t } = useTranslation();

  const features = [
    {
      icon: <ShieldCheck className="h-6 w-6 text-blue-600" />,
      title: "Secure & Confidential",
      desc: "Your personal details are encrypted and visible only to authorized departmental heads."
    },
    {
      icon: <Clock className="h-6 w-6 text-blue-600" />,
      title: "Swift Resolution",
      desc: "Automated routing ensures your grievance reaches the right department in seconds."
    },
    {
      icon: <Users className="h-6 w-6 text-blue-600" />,
      title: "Real-time Tracking",
      desc: "Stay updated at every step of the resolution process with a unique Ticket ID."
    }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white pt-16 pb-20 lg:pt-24 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-blue-100 text-blue-800 mb-4">
                  Official Public Grievance Portal
                </span>
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl mb-6 leading-tight">
                  {t('hero_title')}
                </h1>
                <p className="text-lg text-slate-500 mb-8 max-w-xl mx-auto lg:mx-0">
                  {t('hero_subtitle')}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all gap-2"
                  >
                    {t('register')}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/track"
                    className="inline-flex items-center justify-center px-6 py-3 border border-slate-200 text-base font-medium rounded-xl text-slate-700 bg-white hover:bg-slate-50 shadow-sm transition-all"
                  >
                    {t('track')}
                  </Link>
                </div>
              </motion.div>
            </div>
            
            <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
              <div className="relative mx-auto w-full rounded-3xl shadow-2xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1000"
                  alt="Government Portal"
                  className="w-full object-cover aspect-video"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/20 to-transparent pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center mb-6 border border-slate-100 transition-colors group-hover:bg-blue-50 group-hover:border-blue-100">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-3 tracking-tight">{feature.title}</h3>
                <p className="text-slate-500 text-xs font-medium leading-relaxed uppercase tracking-wider">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Quick View */}
      <section className="py-20 bg-blue-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] opacity-60 mb-12">Portal Transparency Index</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="border-l border-white/10 pl-6 text-left">
              <div className="text-5xl font-black mb-2">1.2M+</div>
              <div className="text-[10px] uppercase tracking-widest font-bold opacity-60">Complaints Filed</div>
            </div>
            <div className="border-l border-white/10 pl-6 text-left">
              <div className="text-5xl font-black mb-2">98%</div>
              <div className="text-[10px] uppercase tracking-widest font-bold opacity-60">Resolution Rate</div>
            </div>
            <div className="border-l border-white/10 pl-6 text-left">
              <div className="text-5xl font-black mb-2">4.8/5</div>
              <div className="text-[10px] uppercase tracking-widest font-bold opacity-60">Citizen Rating</div>
            </div>
            <div className="border-l border-white/10 pl-6 text-left">
              <div className="text-5xl font-black mb-2">24h</div>
              <div className="text-[10px] uppercase tracking-widest font-bold opacity-60">Avg Response</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
