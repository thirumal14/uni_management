import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Users, 
  FileText, 
  GraduationCap,
  ChevronRight,
  TrendingUp,
  Clock,
  Plus,
  X,
  Loader,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const LecturerCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    courseId: '',
    description: '',
    capacityLimit: 30,
    lecturer: user?._id
  });

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      if (Array.isArray(data)) {
        setCourses(data.filter(c => c.lecturer?._id === user?._id));
      }
    } catch (err) {
      console.error('Fetch courses failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/courses', { ...formData, lecturer: user._id });
      fetchMyCourses();
      setShowModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register new module');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">My Faculty Dashboard 🎓</h1>
          <p className="text-slate-400 font-medium">Coordinate your teaching curriculum and oversee student progress.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 h-14 px-8 rounded-2xl text-sm font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Propose New Module
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         {[
           { label: 'Avg Attendance', value: '--', color: 'blue', icon: Users },
           { label: 'Avg Grade', value: '--', color: 'emerald', icon: TrendingUp },
           { label: 'Assignments Due', value: '0', color: 'purple', icon: Clock },
         ].map((stat, i) => (
           <div key={i} className="glass p-6 rounded-[32px] border border-white/5 flex items-center justify-between">
              <div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{stat.label}</p>
                 <p className="text-2xl font-bold text-white">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-500/10 flex items-center justify-center border border-${stat.color}-500/20`}>
                 <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
              </div>
           </div>
         ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
         {courses.length === 0 ? (
           <div className="glass p-20 rounded-[40px] border border-dashed border-white/10 flex flex-col items-center justify-center text-center">
              <BookOpen className="w-16 h-16 text-slate-800 mb-6" />
              <h3 className="text-xl font-bold text-white mb-2">No courses assigned yet</h3>
              <p className="text-slate-500 max-w-xs">Register your first module using the button above to begin your teaching journey.</p>
           </div>
         ) : (
           courses.map((course) => (
             <motion.div
               key={course._id}
               className="glass group hover:bg-white/[0.02] border border-white/5 rounded-[32px] p-8 flex flex-col md:flex-row items-center gap-8 transition-all"
             >
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-600 to-purple-700 flex items-center justify-center font-black text-white text-2xl shadow-xl shadow-blue-500/20">
                   {course.courseId?.[0]}
                </div>
                
                <div className="flex-1">
                   <div className="flex items-center gap-3 text-blue-400 font-black text-[10px] uppercase tracking-widest mb-2">
                      <GraduationCap className="w-4 h-4" />
                      {course.courseId}
                   </div>
                   <h3 className="text-2xl font-bold text-white mb-2">{course.title}</h3>
                   <div className="flex flex-wrap gap-4 mt-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                         <Users className="w-4 h-4" />
                         {course.students?.length || 0} Students Enrolled
                      </div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                         <FileText className="w-4 h-4" />
                         Active Curriculum
                      </div>
                   </div>
                </div>

                <div className="flex gap-4 w-full md:w-auto">
                   <Link 
                     to={`/dashboard/courses/${course._id}`}
                     className="flex-1 md:flex-none h-14 px-8 border border-white/10 rounded-2xl flex items-center justify-center gap-2 text-white font-bold text-sm hover:bg-white/5 transition-colors"
                   >
                     View Details
                   </Link>
                   <button className="flex-1 md:flex-none h-14 px-8 bg-blue-600 hover:bg-blue-700 rounded-2xl flex items-center justify-center gap-2 text-white font-bold text-sm shadow-xl shadow-blue-500/20 transition-all active:scale-95">
                     Manage Materials
                     <ChevronRight className="w-4 h-4" />
                   </button>
                </div>
             </motion.div>
           ))
         )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowModal(false)}
               className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" 
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-2xl p-12 overflow-hidden shadow-2xl"
             >
                <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors"><X /></button>
                <h2 className="text-3xl font-bold text-white mb-2">Register New Module</h2>
                <p className="text-slate-400 text-sm mb-10">Expand your teaching portfolio by adding a new academic module.</p>

                <form onSubmit={handleCreate} className="grid grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Module Title</label>
                        <input 
                          required
                          value={formData.title}
                          onChange={(e) => setFormData({...formData, title: e.target.value})}
                          className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all"
                          placeholder="e.g. Distributed Systems"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Module Code</label>
                        <input 
                          required
                          value={formData.courseId}
                          onChange={(e) => setFormData({...formData, courseId: e.target.value})}
                          className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-mono"
                          placeholder="e.g. CS404"
                        />
                      </div>
                   </div>
                   <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Max Enrollees</label>
                        <input 
                          type="number"
                          value={formData.capacityLimit}
                          onChange={(e) => setFormData({...formData, capacityLimit: e.target.value})}
                          className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assigned Support</label>
                        <input disabled className="w-full h-14 bg-slate-950 border border-white/5 rounded-2xl px-6 text-sm text-slate-600" placeholder="System Auto-assign" />
                      </div>
                   </div>
                   
                   <div className="col-span-2 space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Syllabus Overview</label>
                      <textarea 
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full h-32 bg-slate-900 border border-white/5 rounded-2xl p-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all resize-none leading-relaxed"
                        placeholder="Briefly describe the module's key learning outcomes..."
                      />
                   </div>

                   <button className="col-span-2 w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-sm shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-4">
                      {loading ? <Loader className="animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Confirm Module Registration</>}
                   </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LecturerCourses;
