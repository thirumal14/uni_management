import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  BookOpen, 
  Trash2, 
  Edit2, 
  Layers, 
  Users, 
  Clock,
  X,
  Loader,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminCourses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    courseId: '',
    description: '',
    capacityLimit: 30,
    lecturer: '',
    program: 'Software Engineering',
    semester: 1
  });

  const [lecturers, setLecturers] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedCourseForEnroll, setSelectedCourseForEnroll] = useState(null);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetchCourses();
    fetchLecturers();
    fetchStudents();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      setCourses(data);
    } catch (err) {
      console.error('Fetch courses failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchLecturers = async () => {
    try {
       const { data } = await axios.get('/api/users');
       setLecturers(data.filter(u => u.role === 'lecturer'));
    } catch (err) {
       console.error('Fetch lecturers failed');
    }
  };

  const fetchStudents = async () => {
    try {
       const { data } = await axios.get('/api/users');
       setAllStudents(data.filter(u => u.role === 'student'));
    } catch (err) {
       console.error('Fetch students failed');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingCourse) {
        await axios.put(`/api/courses/${editingCourse._id}`, formData);
      } else {
        await axios.post('/api/courses', formData);
      }
      closeModal();
      fetchCourses();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    } finally {
      // Keep loading on true in background is fine, but we closed modal so it's not visible
      setLoading(false);
    }
  };

  const deleteCourse = async (id) => {
    if (window.confirm('Are you sure you want to remove this course?')) {
      try {
        await axios.delete(`/api/courses/${id}`);
        fetchCourses();
      } catch (err) {
        alert('Failed to delete course');
      }
    }
  };

  const enrollStudent = async (courseId, studentId) => {
     setEnrolling(true);
     try {
        const course = courses.find(c => c._id === courseId);
        const currentStudents = course.students?.map(s => s._id || s) || [];
        
        if (currentStudents.includes(studentId)) {
           alert("Student is already enrolled");
           return;
        }

        await axios.put(`/api/courses/${courseId}`, {
           ...course,
           lecturer: course.lecturer?._id || course.lecturer,
           students: [...currentStudents, studentId]
        });
        
        // Update local state to reflect change immediately
        setCourses(prev => prev.map(c => c._id === courseId ? { ...c, students: [...(c.students || []), studentId] } : c));
     } catch (err) {
        alert("Enrollment failed");
     } finally {
        setEnrolling(false);
     }
  };

  const removeStudent = async (courseId, studentId) => {
     setEnrolling(true);
     try {
        const course = courses.find(c => c._id === courseId);
        const currentStudents = course.students?.map(s => s._id || s) || [];
        
        await axios.put(`/api/courses/${courseId}`, {
           ...course,
           lecturer: course.lecturer?._id || course.lecturer,
           students: currentStudents.filter(id => id !== studentId)
        });
        
        // Update local state
        setCourses(prev => prev.map(c => c._id === courseId ? { ...c, students: (c.students || []).filter(s => (s._id || s) !== studentId) } : c));
     } catch (err) {
        alert("Removal failed");
     } finally {
        setEnrolling(false);
     }
  };

  const openModal = (course = null) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        title: course.title,
        courseId: course.courseId,
        description: course.description,
        capacityLimit: course.capacityLimit,
        lecturer: course.lecturer?._id || course.lecturer || '',
        program: course.program || 'Software Engineering',
        semester: course.semester || 1
      });
    } else {
      setEditingCourse(null);
      setFormData({
        title: '',
        courseId: '',
        description: '',
        capacityLimit: 30,
        lecturer: '',
        program: 'Software Engineering',
        semester: 1
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCourse(null);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Academic Catalog 📚</h1>
          <p className="text-slate-400 font-medium">Design and manage the university curriculum.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 h-14 px-8 rounded-2xl text-sm font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          Create New Course
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {courses.map((course) => (
          <motion.div
            key={course._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass group hover:border-blue-500/30 rounded-[32px] p-8 transition-all flex flex-col"
          >
             <div className="flex justify-between items-start mb-6">
                <div className="flex flex-col gap-2">
                   <div className="bg-blue-500/10 text-blue-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-500/20 w-fit">
                      {course.courseId} • Semester {course.semester}
                   </div>
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Course: {course.program}</p>
                </div>
                <div className="flex gap-2">
                   <button onClick={() => openModal(course)} className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-colors">
                      <Edit2 className="w-4 h-4" />
                   </button>
                   <button onClick={() => deleteCourse(course._id)} className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                   </button>
                </div>
             </div>

             <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">
                Module: {course.title}
             </h3>

             <p className="text-sm text-slate-500 mb-8 line-clamp-2 font-medium leading-relaxed">
               {course.description}
             </p>

             <div className="mt-auto grid grid-cols-3 gap-4 pt-6 border-t border-white/5">
                <div className="flex flex-col gap-1">
                   <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Enrolled</span>
                   <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <Users className="w-4 h-4 text-blue-400" />
                      {course.students?.length || 0} / {course.capacityLimit}
                   </div>
                </div>
                <div className="flex flex-col gap-1">
                   <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">Lecturer</span>
                   <div className="text-slate-300 font-bold text-xs truncate">
                      {course.lecturer?.name || 'Unassigned'}
                   </div>
                </div>
                <div className="flex flex-col gap-1 text-right">
                   <button 
                     onClick={() => { 
                       const c = courses.find(curr => curr._id === course._id);
                       setSelectedCourseForEnroll(c); 
                       setShowEnrollModal(true); 
                     }}
                     className="bg-blue-600/10 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase text-blue-400 border border-blue-500/20 transition-all whitespace-nowrap"
                   >
                     Manage Students
                   </button>
                </div>
             </div>
          </motion.div>
        ))}
      </div>

      {/* Enrollment Modal */}
      <AnimatePresence>
        {showEnrollModal && selectedCourseForEnroll && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowEnrollModal(false)}
               className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" 
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-2xl p-12 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
             >
                <button onClick={() => setShowEnrollModal(false)} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors"><X /></button>
                
                <h2 className="text-2xl font-bold text-white mb-2">Manage Enrollment</h2>
                <p className="text-slate-400 text-sm mb-8">{selectedCourseForEnroll.title}</p>

                <div className="overflow-y-auto pr-2 custom-scrollbar">
                   <div className="space-y-4">
                      {allStudents.map(student => {
                         // Find student in course based on ID
                         const course = courses.find(c => c._id === selectedCourseForEnroll._id);
                         const isEnrolled = course.students?.some(s => (s._id || s) === student._id);
                         return (
                            <div key={student._id} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl group hover:bg-white/[0.04] transition-all">
                               <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center font-bold text-blue-400">
                                     {student.name?.[0]}
                                  </div>
                                  <div>
                                     <h4 className="text-sm font-bold text-white">{student.name}</h4>
                                     <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{student.studentId || student.email}</p>
                                  </div>
                               </div>
                               <button
                                 disabled={enrolling}
                                 onClick={() => isEnrolled ? removeStudent(course._id, student._id) : enrollStudent(course._id, student._id)}
                                 className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                   isEnrolled 
                                   ? 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/20' 
                                   : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/20'
                                 }`}
                               >
                                  {isEnrolled ? 'Remove' : 'Enroll'}
                               </button>
                            </div>
                         );
                      })}
                   </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Course Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={closeModal}
               className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" 
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-2xl p-12 overflow-hidden shadow-2xl"
             >
                <button onClick={closeModal} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors"><X /></button>
                
                <h2 className="text-3xl font-bold text-white mb-2">{editingCourse ? 'Edit Course Settings' : 'Launch New Course'}</h2>
                <p className="text-slate-400 text-sm mb-10">Configure academic requirements and teaching staff.</p>

                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-8">
                   <div className="space-y-6">
                       <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Degrees / Course Name</label>
                         <select 
                           value={formData.program}
                           onChange={(e) => setFormData({...formData, program: e.target.value})}
                           className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all appearance-none"
                         >
                            <option value="Software Engineering">Software Engineering</option>
                            <option value="Business Management">Business Management</option>
                            <option value="Data Science">Data Science</option>
                            <option value="Cyber Security">Cyber Security</option>
                         </select>
                       </div>
                       <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Designated Semester</label>
                         <select 
                           value={formData.semester}
                           onChange={(e) => setFormData({...formData, semester: parseInt(e.target.value)})}
                           className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all appearance-none"
                         >
                            {[1,2,3,4,5,6].map(s => (
                              <option key={s} value={s}>Semester {s}</option>
                            ))}
                         </select>
                       </div>
                       <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assigned Lecturer</label>
                         <select 
                           value={formData.lecturer}
                           onChange={(e) => setFormData({...formData, lecturer: e.target.value})}
                           className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all appearance-none"
                         >
                           <option value="">Select a Lecturer</option>
                           {lecturers.map(l => (
                             <option key={l._id} value={l._id}>{l.name}</option>
                           ))}
                         </select>
                       </div>
                    </div>
                    <div className="space-y-6">
                       <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Module Name</label>
                         <input 
                           required
                           value={formData.title}
                           onChange={(e) => setFormData({...formData, title: e.target.value})}
                           className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all"
                           placeholder="e.g. Advanced Quantum Mechanics"
                         />
                       </div>
                       <div className="space-y-2 text-xs">
                          <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Module ID</label>
                                <input 
                                  required
                                  value={formData.courseId}
                                  onChange={(e) => setFormData({...formData, courseId: e.target.value})}
                                  className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-mono"
                                  placeholder="QM401"
                                />
                             </div>
                             <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Capacity</label>
                                <input 
                                  type="number"
                                  value={formData.capacityLimit}
                                  onChange={(e) => setFormData({...formData, capacityLimit: e.target.value})}
                                  className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-mono"
                                />
                             </div>
                          </div>
                       </div>
                       <div className="space-y-2 h-[106px]">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Module Description</label>
                         <textarea 
                           value={formData.description}
                           onChange={(e) => setFormData({...formData, description: e.target.value})}
                           className="w-full h-full bg-slate-900 border border-white/5 rounded-2xl p-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all resize-none font-medium leading-relaxed"
                           placeholder="Outline objectives..."
                         />
                       </div>
                    </div>   

                   <div className="col-span-2 pt-4">
                      <button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-sm shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3">
                         {loading ? <Loader className="animate-spin" /> : <div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> {editingCourse ? 'Update Catalog' : 'Publish Course'}</div>}
                      </button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminCourses;
