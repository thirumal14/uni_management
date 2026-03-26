import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  Users, 
  BookOpen, 
  FileCheck, 
  GraduationCap, 
  PlusCircle, 
  ArrowUpRight,
  TrendingUp,
  Clock,
  MoreVertical,
  Layers
} from 'lucide-react';

const LecturerDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, classroomsRes] = await Promise.all([
          axios.get('/api/courses'),
          axios.get('/api/classrooms')
        ]);
        setCourses(coursesRes.data);
        setClassrooms(classroomsRes.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
     <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
     </div>
  );

const totalStudents = classrooms.reduce((acc, room) => acc + (room.students?.length || 0), 0);
  return (
    <div className="space-y-10">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 uppercase tracking-widest">Lecturer Portal 🎓</h1>
          <p className="text-slate-400 font-medium pb-2">Manage your courses, materials, and student grading.</p>
        </div>
        <button 
           onClick={() => window.location.href = '/dashboard/assignments'}
           className="bg-blue-600 hover:bg-blue-700 h-14 px-8 rounded-2xl text-sm font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95 uppercase tracking-widest"
        >
          <PlusCircle className="w-5 h-5" />
          Post Assignment
        </button>
      </div>

      {/* Lecturer Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Students', value: totalStudents.toString(), icon: Users, color: 'blue' },
          { title: 'Active Courses', value: courses.length.toString(), icon: BookOpen, color: 'purple' },
          { title: 'Assigned Classes', value: classrooms.length.toString(), icon: Layers, color: 'amber' },
          { title: 'Success Rate', value: '88%', icon: GraduationCap, color: 'emerald' },
        ].map((stat, i) => (
          <div key={i} className="glass p-6 rounded-3xl border border-white/5 group hover:border-blue-500/20 transition-all">
             <div className="flex justify-between items-start mb-4">
                <div className={`p-3 bg-${stat.color}-500/10 rounded-2xl border border-${stat.color}-500/20`}>
                  <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
                </div>
             </div>
             <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">{stat.title}</p>
             <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors uppercase tracking-widest">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Your Courses Grid */}
        <div className="lg:col-span-2 space-y-10">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Your Teaching Courses</h2>
              <button className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-widest">View All</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {courses.length > 0 ? courses.map((course, idx) => (
                <motion.div 
                  key={course._id}
                  whileHover={{ y: -5 }}
                  className="glass-dark border border-white/5 rounded-3xl p-6 relative overflow-hidden group"
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 blur-2xl`} />
                  
                  <div className="flex justify-between items-start mb-6">
                    <div className={`w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center font-bold text-blue-400`}>
                      {idx + 1}
                    </div>
                    <button className="p-2 hover:bg-white/5 rounded-xl text-slate-500 transition-colors">
                      <ArrowUpRight className="w-5 h-5 group-hover:text-white transition-colors" />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{course.title}</h3>
                  <p className="text-xs text-slate-500 mb-4 uppercase font-bold tracking-widest">{course.courseId} • Semester {course.semester}</p>
                  
                  <div className="flex justify-between items-center py-4 border-y border-white/5">
                    <div className="text-center">
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Students</p>
                        <p className="text-sm font-bold text-slate-200">{course.students?.length || 0}</p>
                    </div>
                    <div className="text-center">
                        <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Capacity</p>
                        <p className="text-sm font-bold text-slate-200">{course.capacityLimit || 40}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button className="flex-1 py-3 bg-slate-900 border border-white/5 hover:border-blue-500/50 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest">Materials</button>
                    <button className="flex-1 py-3 bg-slate-900 border border-white/5 hover:border-blue-500/50 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all uppercase tracking-widest">Students</button>
                  </div>
                </motion.div>
              )) : (
                <div className="col-span-2 glass border border-white/5 rounded-3xl p-12 text-center">
                   <p className="text-slate-500 font-medium">No courses assigned to your profile yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Assigned Classrooms Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
               <h2 className="text-xl font-bold text-white">Assigned Academic Batches (Classrooms)</h2>
               <span className="bg-blue-500/10 text-blue-400 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/20">Admin Configured</span>
            </div>

            <div className="grid grid-cols-1 gap-4">
               {classrooms.length > 0 ? classrooms.map((room) => (
                 <div key={room._id} className="glass border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-blue-500/30 transition-all group">
                    <div className="flex items-center gap-6">
                       <div className="w-14 h-14 bg-gradient-to-tr from-blue-600/20 to-purple-600/20 rounded-2xl border border-white/5 flex items-center justify-center">
                          <Layers className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
                       </div>
                       <div>
                          <h4 className="text-lg font-bold text-white mb-1 group-hover:text-blue-400 transition-colors uppercase tracking-widest">{room.name}</h4>
                          <div className="flex items-center gap-4">
                             <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{room.program}</span>
                             <span className="text-[10px] px-2 py-0.5 bg-slate-800 rounded font-black text-slate-400 uppercase tracking-widest">Semester {room.semester}</span>
                          </div>
                       </div>
                    </div>
                    <div className="flex items-center gap-8">
                       <div className="text-right">
                          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Enrolled Students</p>
                          <p className="text-lg font-bold text-white">{room.students?.length || 0}</p>
                       </div>
                       <div className="h-10 w-px bg-white/5" />
                       <div className="text-right">
                          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">Courses in Batch</p>
                          <p className="text-lg font-bold text-white">{room.courses?.length || 0}</p>
                       </div>
                       <button className="bg-blue-600/10 hover:bg-blue-600 p-3 rounded-xl border border-blue-500/20 group-hover:border-blue-500 transition-all">
                          <ArrowUpRight className="w-5 h-5 text-blue-400 group-hover:text-white" />
                       </button>
                    </div>
                 </div>
               )) : (
                 <div className="glass border border-white/5 rounded-3xl p-12 text-center">
                    <p className="text-slate-500 font-medium">No classrooms assigned to your courses by administrators.</p>
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* Task Monitoring */}
        <div className="space-y-6">
           <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Recent Activity</h2>
            <MoreVertical className="w-5 h-5 text-slate-500 cursor-pointer" />
          </div>
          <div className="glass border border-white/5 rounded-3xl p-6 space-y-6">
              <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-900/50 rounded-2xl border border-white/5">
                 <Clock className="w-10 h-10 text-slate-700 mb-4" />
                 <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">No recent submissions</p>
              </div>
          </div>
          
          <div className="glass-dark border border-white/5 rounded-3xl p-6">
             <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                </div>
                <h4 className="text-sm font-bold text-white uppercase tracking-widest">Platform Growth</h4>
             </div>
             <p className="text-2xl font-bold text-white uppercase tracking-widest">Active <span className="text-xs text-green-400 ml-2 font-bold">Stable</span></p>
             <div className="h-1.5 bg-slate-800 rounded-full mt-4 overflow-hidden">
                <div className="h-full w-[65%] bg-emerald-500 rounded-full" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LecturerDashboard;
