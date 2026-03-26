import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Layers, 
  Trash2, 
  Edit2, 
  Users, 
  BookOpen,
  X,
  Loader,
  CheckCircle2,
  Filter
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AdminClassrooms = () => {
  const { user } = useAuth();
  const [classrooms, setClassrooms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    program: 'Software Engineering',
    semester: 1,
    courses: [],
    students: []
  });

  useEffect(() => {
    fetchClassrooms();
    fetchCourses();
    fetchStudents();
  }, []);

  const fetchClassrooms = async () => {
    try {
      const { data } = await axios.get('/api/classrooms');
      setClassrooms(data);
    } catch (err) {
      console.error('Fetch classrooms failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      setCourses(data);
    } catch (err) {
      console.error('Fetch courses failed');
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
      if (editingClassroom) {
        await axios.put(`/api/classrooms/${editingClassroom._id}`, formData);
      } else {
        await axios.post('/api/classrooms', formData);
      }
      // Speed Optimization: Close modal first, then fetch in background
      closeModal();
      fetchClassrooms();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const deleteClassroom = async (id) => {
    if (window.confirm('Are you sure you want to remove this classroom?')) {
      try {
        await axios.delete(`/api/classrooms/${id}`);
        fetchClassrooms();
      } catch (err) {
        alert('Failed to delete classroom');
      }
    }
  };

  const openModal = (classroom = null) => {
    if (classroom) {
      setEditingClassroom(classroom);
      setFormData({
        name: classroom.name,
        program: classroom.program,
        semester: classroom.semester,
        courses: classroom.courses?.map(c => c._id || c) || [],
        students: classroom.students?.map(s => s._id || s) || []
      });
    } else {
      setEditingClassroom(null);
      setFormData({
        name: '',
        program: 'Software Engineering',
        semester: 1,
        courses: [],
        students: []
      });
    }
    setShowModal(true);
  };

  const toggleSelection = (field, id) => {
     const current = [...formData[field]];
     if (current.includes(id)) {
        setFormData({ ...formData, [field]: current.filter(i => i !== id) });
     } else {
        setFormData({ ...formData, [field]: [...current, id] });
     }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingClassroom(null);
  };

  // Speed Optimization: Filtering courses by semester
  const filteredCourses = courses.filter(c => 
    c.program === formData.program && c.semester === formData.semester
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 uppercase tracking-widest">Classroom Hub 🏫</h1>
          <p className="text-slate-400 font-medium">Coordinate semesters, subjects, and student batches.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 h-14 px-8 rounded-2xl text-sm font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95 uppercase tracking-widest"
        >
          <Plus className="w-5 h-5" />
          Establish Batch
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {classrooms.map((classroom) => (
          <motion.div
            key={classroom._id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass group hover:border-blue-500/30 rounded-[32px] p-8 transition-all flex flex-col relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 blur-3xl" />
             <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="text-2xl font-bold text-white group-hover:text-blue-400 transition-colors tracking-widest uppercase">{classroom.name}</h3>
                   <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{classroom.program}</span>
                      <span className="w-1 h-1 bg-slate-800 rounded-full" />
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Semester {classroom.semester}</span>
                   </div>
                </div>
                <div className="flex gap-2">
                   <button onClick={() => openModal(classroom)} className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all"><Edit2 className="w-4 h-4" /></button>
                   <button onClick={() => deleteClassroom(classroom._id)} className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-red-400 transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/5">
                <div>
                   <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Allocated Subjects</p>
                   <div className="flex flex-wrap gap-2">
                      {classroom.courses?.map(c => (
                         <span key={c._id} className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-[10px] font-bold text-blue-300 uppercase truncate max-w-[120px]">
                            {c.title}
                         </span>
                      ))}
                   </div>
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Batch Size</p>
                   <div className="flex items-center gap-2 text-white font-bold">
                      <Users className="w-4 h-4 text-purple-400" />
                      {classroom.students?.length || 0} Students
                   </div>
                </div>
             </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeModal} className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" />
             <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-2xl p-12 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                <button onClick={closeModal} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500"><X /></button>
                <h2 className="text-3xl font-bold text-white mb-2 uppercase tracking-widest">{editingClassroom ? 'Update Batch' : 'Launch Batch'}</h2>
                <p className="text-slate-400 text-sm mb-10">Sync students with their designated modules.</p>

                <form onSubmit={handleSubmit} className="space-y-10 overflow-y-auto pr-4 custom-scrollbar">
                   <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Batch Name</label>
                         <input required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. SE 2026 Batch A" className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Academic Level</label>
                         <div className="grid grid-cols-2 gap-4">
                            <select value={formData.program} onChange={(e) => setFormData({...formData, program: e.target.value})} className="h-14 bg-slate-900 border border-white/5 rounded-2xl px-4 text-[10px] font-bold text-white uppercase focus:outline-none appearance-none">
                               <option value="Software Engineering">SE</option>
                               <option value="Business Management">BM</option>
                               <option value="Data Science">DS</option>
                               <option value="Cyber Security">CS</option>
                            </select>
                            <select value={formData.semester} onChange={(e) => setFormData({...formData, semester: parseInt(e.target.value)})} className="h-14 bg-slate-900 border border-white/5 rounded-2xl px-4 text-[10px] font-bold text-white uppercase focus:outline-none appearance-none">
                               {[1,2,3,4,5,6].map(s => <option key={s} value={s}>Sem {s}</option>)}
                            </select>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <div className="flex items-center justify-between">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Module Selection</label>
                         <span className="text-[10px] font-bold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded tracking-widest uppercase">Filtered by Level</span>
                      </div>
                      <div className="grid grid-cols-1 gap-3">
                         {filteredCourses.length > 0 ? filteredCourses.map(course => (
                            <button 
                              type="button" 
                              key={course._id} 
                              onClick={() => toggleSelection('courses', course._id)}
                              className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${formData.courses.includes(course._id) ? 'bg-blue-600/10 border-blue-500/50 text-blue-400' : 'bg-slate-900 border-white/5 text-slate-500 hover:border-white/10'}`}
                            >
                               <div className="flex items-center gap-3">
                                  <BookOpen className="w-4 h-4" />
                                  <span className="text-xs font-bold uppercase tracking-widest">{course.title}</span>
                               </div>
                               {formData.courses.includes(course._id) && <CheckCircle2 className="w-4 h-4" />}
                            </button>
                         )) : (
                           <div className="p-10 border border-dashed border-white/5 rounded-2xl text-center">
                              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">No matching modules found for this semester.</p>
                           </div>
                         )}
                      </div>
                   </div>

                   <div className="space-y-4 pb-10">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Student Enrollment</label>
                      <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                         {allStudents.map(student => (
                            <button 
                              type="button" 
                              key={student._id} 
                              onClick={() => toggleSelection('students', student._id)}
                              className={`flex items-center justify-between p-4 rounded-xl border transition-all ${formData.students.includes(student._id) ? 'bg-purple-600/10 border-purple-500/50 text-purple-400' : 'bg-slate-900 border-white/5 text-slate-500'}`}
                            >
                               <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[10px] font-bold">ST</div>
                                  <span className="text-xs font-bold uppercase tracking-widest">{student.name}</span>
                               </div>
                               {formData.students.includes(student._id) && <CheckCircle2 className="w-4 h-4" />}
                            </button>
                         ))}
                      </div>
                   </div>

                   <div className="sticky bottom-0 pt-6 pb-2 bg-[#0d111b]">
                      <button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-sm shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all uppercase tracking-[0.2em] flex items-center justify-center gap-3">
                         {loading ? <Loader className="animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Finalize Setup</>}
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

export default AdminClassrooms;
