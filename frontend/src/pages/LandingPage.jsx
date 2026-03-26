import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, Users, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#0f172a] text-white selection:bg-purple-500/30">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/5 px-6 py-4 flex justify-between items-center backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-blue-500 to-purple-600 p-2 rounded-xl">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            UniManage
          </span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="px-4 py-2 text-sm font-medium hover:text-blue-400 transition-colors">
            Login
          </Link>
          <Link to="/register" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-full text-sm font-semibold transition-all shadow-lg shadow-blue-500/20">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 flex flex-col items-center overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 -left-20 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px]" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-6">
            <Zap className="w-3 h-3" />
            <span>Next-Generation Course Management</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
            Elevate Your University <br />
            <span className="text-blue-400">Experience to Excellence</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            UniManage streamlines academics for students, lecturers, and admins. 
            A unified ecosystem for courses, assignments, and seamless collaboration.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login/student" className="group px-8 py-4 bg-white text-slate-900 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-blue-50 transition-all active:scale-95 shadow-xl shadow-white/5">
              Student Portal
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login/lecturer" className="px-8 py-4 glass text-white rounded-2xl font-bold text-lg hover:bg-white/5 transition-all active:scale-95 border border-white/10 flex items-center justify-center gap-2">
              Lecturer Portal
            </Link>
            <Link to="/login/admin" className="px-8 py-4 glass-dark text-slate-400 rounded-2xl font-bold text-lg hover:text-white transition-all active:scale-95 border border-white/5 flex items-center justify-center gap-2">
              Admin Access
            </Link>
          </div>
        </motion.div>

        {/* Floating Mockup Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 100 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="mt-20 relative px-4"
        >
          <div className="bg-slate-800/40 rounded-3xl border border-white/10 p-4 shadow-[0_0_100px_rgba(59,130,246,0.1)] backdrop-blur-xl">
            <div className="w-full h-[400px] md:w-[900px] md:h-[500px] bg-slate-900 rounded-xl overflow-hidden flex flex-col">
               <div className="h-10 bg-slate-800/80 border-b border-white/5 flex items-center px-4 gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
                  <div className="w-3 h-3 rounded-full bg-green-500/30" />
                  <div className="ml-4 h-5 w-48 bg-slate-700/50 rounded-md" />
               </div>
               <div className="flex-1 p-8 flex gap-8">
                  <div className="w-1/4 space-y-4">
                    <div className="h-8 w-full bg-slate-800 rounded-lg animate-pulse" />
                    <div className="h-8 w-3/4 bg-slate-800 rounded-lg animate-pulse" />
                    <div className="h-8 w-full bg-slate-800 rounded-lg animate-pulse" />
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-4">
                    <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl p-6" />
                    <div className="bg-purple-600/10 border border-purple-500/20 rounded-2xl p-6" />
                    <div className="col-span-2 bg-slate-800/50 rounded-2xl p-6" />
                  </div>
               </div>
            </div>
            {/* Gloss Effect */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-white/5 to-transparent rounded-3xl" />
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Powerful Features for Everyone</h2>
          <p className="text-slate-400">Tailored dashboards and tools for all user roles.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Users, title: "Role-Based Access", desc: "Specialized portals for Students, Lecturers, and Administrators with secure JWT authentication." },
            { icon: BookOpen, title: "Course Ecosystem", desc: "Robust course management, material uploads, and prerequisites validation." },
            { icon: ShieldCheck, title: "Secure & Reliable", desc: "Bank-grade security with hashed passwords and role-based permissions." },
          ].map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -10 }}
              className="p-8 rounded-3xl glass border border-white/5 hover:border-blue-500/20 transition-all text-left"
            >
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6">
                <feature.icon className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-slate-400 leading-relaxed leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5 text-center text-slate-500 text-sm">
        <p>© 2026 UniManage University System. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
