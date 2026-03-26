import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  BookOpen, 
  Users, 
  Settings, 
  LogOut, 
  Bell, 
  Search, 
  Menu, 
  X, 
  GraduationCap,
  MessageSquare,
  FileCheck,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const studentLinks = [
    { name: 'Dashboard', path: '/dashboard/student', icon: Home },
    { name: 'My Courses', path: '/dashboard/courses', icon: BookOpen },
    { name: 'Assignments', path: '/dashboard/assignments', icon: FileCheck },
    { name: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
  ];

  const adminLinks = [
    { name: 'Overview', path: '/dashboard/admin', icon: Home },
    { name: 'Classrooms', path: '/dashboard/admin/classrooms', icon: GraduationCap },
    { name: 'Courses', path: '/dashboard/admin/courses', icon: BookOpen },
    { name: 'Users', path: '/dashboard/admin/users', icon: Users },
    { name: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
  ];

  const lecturerLinks = [
    { name: 'Dashboard', path: '/dashboard/lecturer', icon: Home },
    { name: 'Teaching', path: '/dashboard/lecturer/courses', icon: BookOpen },
    { name: 'Arrangement', path: '/dashboard/lecturer/arrangement', icon: FileText },
    { name: 'Grading', path: '/dashboard/lecturer/grading', icon: FileCheck },
    { name: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
  ];

  const links = user?.role === 'admin' ? adminLinks : 
                user?.role === 'lecturer' ? lecturerLinks : studentLinks;

  return (
    <div className="flex h-screen bg-[#080b14] overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 280 : 80 }}
        className="glass-dark border-r border-white/5 relative z-40 hidden md:flex flex-col transition-all duration-300"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <GraduationCap className="text-white w-5 h-5" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500 whitespace-nowrap"
              >
                UniManage
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {links.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group ${
                  isActive 
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-lg shadow-blue-500/5' 
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                }`}
              >
                <link.icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'group-hover:text-slate-300'}`} />
                {sidebarOpen && <span className="text-sm font-semibold">{link.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 hover:text-red-400 hover:bg-red-400/5 rounded-2xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="text-sm font-semibold">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Topbar */}
        <header className="h-20 glass border-b border-white/5 flex items-center justify-between px-8 relative z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="hidden md:flex relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400" />
              <input 
                type="text" 
                placeholder="Search everything..." 
                className="bg-slate-900 border border-white/5 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/30 w-64 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-slate-900" />
            </button>
            <div className="h-8 w-[1px] bg-white/5 mx-2" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white capitalize">{user?.name || 'User'}</p>
                <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest">
                   {user?.studentId ? `${user.role} • ${user.studentId}` : user?.role}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white border-2 border-white/10 shadow-lg shadow-blue-500/20">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8 relative">
           {/* Background Mesh Gradients */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
          
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
