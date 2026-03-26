import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Search, BookOpen, User, Clock, ShieldCheck, ChevronRight, PlusCircle, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const { data } = await axios.get('/api/courses');
        setCourses(data);
      } catch (error) {
        console.error('Failed to fetch courses', error);
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);
  

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) || 
    c.courseId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Academic Catalog 📚</h1>
          <p className="text-slate-400 font-medium pb-2">Explore and manage available university courses.</p>
        </div>
        {(user?.role === 'admin' || user?.role === 'lecturer') && (
          <Link 
            to={user.role === 'admin' ? '/dashboard/admin/courses' : '/dashboard/lecturer/courses'}
            className="bg-blue-600 hover:bg-blue-700 h-14 px-8 rounded-2xl text-sm font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all"
          >
            <PlusCircle className="w-5 h-5" />
            New Course
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-400" />
          <input 
            type="text" 
            placeholder="Search by title, code or lecturer..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all outline-none"
          />
        </div>
        <button className="glass px-6 py-4 rounded-2xl border border-white/5 text-slate-400 hover:text-white flex items-center gap-2 transition-all">
          <Filter className="w-5 h-5" />
          <span className="text-sm font-bold uppercase tracking-widest">Filter</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCourses.map((course, i) => (
          <motion.div
            key={course._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass group hover:border-blue-500/30 rounded-3xl overflow-hidden flex flex-col transition-all duration-300"
          >
            <div className="h-48 bg-slate-800/50 relative overflow-hidden flex items-center justify-center">
              <div className="bg-gradient-to-tr from-blue-500/10 to-purple-600/10 absolute inset-0 group-hover:scale-110 transition-transform duration-700" />
              <BookOpen className="w-20 h-20 text-blue-500/20 group-hover:text-blue-500/40 transition-colors" />
              <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                <span className="text-xs font-bold text-blue-400">{course.courseId}</span>
              </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-black uppercase tracking-widest mb-3">
                <Clock className="w-3.5 h-3.5" />
                <span>3 Credits</span>
                <span className="w-1 h-1 bg-slate-700 rounded-full mx-1" />
                <span>Sem 2</span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{course.title}</h3>
              <p className="text-slate-400 text-sm mb-6 line-clamp-2 leading-relaxed">
                {course.description}
              </p>

              <div className="flex items-center gap-3 mb-8">
                <div className="w-8 h-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center font-bold text-blue-400 text-xs">
                  {course.lecturer?.name?.[0]}
                </div>
                <div>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Lecturer</p>
                   <p className="text-sm font-bold text-slate-200">{course.lecturer?.name}</p>
                </div>
              </div>

              <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between">
                <div className="flex flex-col">
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Enrollment</p>
                   <p className="text-xs font-bold text-white mt-0.5">{(course.students?.length || 0)} / {course.capacityLimit}</p>
                </div>
                <Link to={`/dashboard/courses/${course._id}`} className="p-3 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white rounded-xl transition-all shadow-blue-500/10 hover:shadow-lg translate-y-1 active:translate-y-2">
                   <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Courses;
