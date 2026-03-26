import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Clock, 
  Award, 
  TrendingUp, 
  Calendar,
  AlertCircle,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const StatCard = ({ title, value, icon: Icon, trend, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass rounded-3xl p-6 border border-white/5 relative overflow-hidden group transition-all"
  >
    <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-500/10 rounded-full -mr-12 -mt-12 blur-3xl group-hover:scale-110 transition-transform duration-500`} />
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 bg-${color}-500/10 rounded-2xl border border-${color}-500/20`}>
        <Icon className={`w-6 h-6 text-${color}-400`} />
      </div>
      {trend && (
        <span className="flex items-center gap-1 text-[10px] font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded-lg">
          <TrendingUp className="w-3 h-3" />
          {trend}
        </span>
      )}
    </div>
    <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
    <h3 className="text-3xl font-bold text-white uppercase tracking-widest">{value}</h3>
  </motion.div>
);

const StudentDashboard = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [coursesRes, assignmentsRes] = await Promise.all([
          axios.get('/api/courses'),
          axios.get('/api/assignments')
        ]);
        setCourses(coursesRes.data);
        setAssignments(assignmentsRes.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const animations = {
    container: {
      hidden: { opacity: 0 },
      show: {
        opacity: 1,
        transition: {
          staggerChildren: 0.1
        }
      }
    },
    item: {
      hidden: { opacity: 0, y: 20 },
      show: { opacity: 1, y: 0 }
    }
  };

  if (loading) return (
     <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
     </div>
  );

  const stats = [
    { title: 'Enrolled Courses', value: courses.length.toString(), icon: BookOpen, color: 'blue', trend: null },
    { title: 'Assignments Due', value: assignments.length.toString(), icon: Clock, color: 'amber', trend: assignments.length > 0 ? "Priority" : null },
    { title: 'Average Grade', value: 'N/A', icon: Award, color: 'emerald', trend: 'N/A' },
    { title: 'GPA', value: '0.00', icon: TrendingUp, color: 'purple', trend: 'Stable' },
  ];

  return (
    <motion.div
      variants={animations.container}
      initial="hidden"
      animate="show"
      className="space-y-10"
    >
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 uppercase tracking-widest">
            Welcome Back, <span className="text-blue-500">{user?.name?.split(' ')[0]}!</span> 👋
          </h1>
          <p className="text-slate-400 font-medium">Keep track of your academic progress and deadlines.</p>
        </div>
        <div className="flex items-center gap-3 glass-dark border border-white/5 rounded-2xl p-2 pr-6">
          <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20">
            <Calendar className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Semester</p>
            <p className="text-sm font-bold text-slate-200">2026 Batch • Semester {courses[0]?.semester || 1}</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <StatCard key={i} {...stat} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Course Schedule/Progress */}
        <motion.div variants={animations.item} className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white uppercase tracking-widest">Your Active Courses</h2>
            <button className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest">View All</button>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {courses.length > 0 ? courses.map((course, i) => (
               <div key={i} className="glass border border-white/5 rounded-3xl p-6 group hover:translate-x-1 transition-all flex items-center justify-between gap-6">
                  <div className="flex items-center gap-6">
                     <div className="w-14 h-14 bg-gradient-to-tr from-blue-600/20 to-purple-600/20 rounded-2xl border border-white/5 flex items-center justify-center font-black text-xl text-blue-400 uppercase tracking-widest">
                        {course.courseId?.substring(0,2)}
                     </div>
                     <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors uppercase tracking-widest">{course.title}</h3>
                        <div className="flex items-center gap-4 mt-1">
                           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{course.courseId}</p>
                           <span className="h-1 w-1 bg-slate-700 rounded-full" />
                           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Semester {course.semester}</p>
                        </div>
                     </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="text-right">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Status</p>
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-400/10 px-2 py-0.5 rounded">Active</span>
                     </div>
                     <div className="w-10 h-10 bg-slate-900/50 rounded-xl border border-white/5 flex items-center justify-center group-hover:border-blue-500/30 transition-all cursor-pointer">
                        <FileText className="w-4 h-4 text-slate-500 group-hover:text-blue-400" />
                     </div>
                  </div>
               </div>
            )) : (
              <div className="glass border border-white/5 rounded-3xl p-12 text-center">
                 <p className="text-slate-500 font-medium">You haven't enrolled in any courses yet.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Upcoming Deadlines */}
        <motion.div variants={animations.item} className="space-y-6">
          <h2 className="text-xl font-bold text-white uppercase tracking-widest">Deadlines & Tasks</h2>
          <div className="glass-dark border border-white/5 rounded-3xl p-6 space-y-6">
             {assignments.length > 0 ? assignments.map((item, i) => {
               const deadline = new Date(item.deadline);
               const isUrgent = (deadline - new Date()) < (24 * 60 * 60 * 1000); // Less than 24h
               return (
                 <div key={i} className="flex gap-4 group">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${isUrgent ? 'bg-red-500/10' : 'bg-slate-800'}`}>
                      <AlertCircle className={`w-5 h-5 ${isUrgent ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors uppercase tracking-widest">{item.title}</h4>
                      <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${isUrgent ? 'text-red-400' : 'text-slate-500'}`}>
                        {deadline.toLocaleDateString()} • {deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                 </div>
               );
             }) : (
               <div className="py-8 text-center bg-slate-900/50 rounded-2xl border border-white/5">
                 <Clock className="w-10 h-10 text-slate-700 mx-auto mb-4" />
                 <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">No pending assignments</p>
              </div>
             )}
             
             <button className="w-full py-4 bg-blue-600/10 border border-blue-500/20 hover:bg-blue-600 hover:text-white rounded-2xl text-[10px] font-black text-blue-400 transition-all uppercase tracking-widest flex items-center justify-center gap-2">
                <FileText className="w-4 h-4" />
                Open Portal
             </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default StudentDashboard;
