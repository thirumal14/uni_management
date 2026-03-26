import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  BookOpen, 
  Search, 
  Filter, 
  Plus, 
  Users, 
  ChevronRight,
  Upload,
  Clock,
  CheckCircle2,
  X,
  Loader,
  ArrowRight,
  Download
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const AssignmentArrangement = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    points: 100,
    targetedStudents: [],
    file: null
  });

  useEffect(() => {
    fetchMyCourses();
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchAssignments();
    }
  }, [selectedCourse]);

  const fetchAssignments = async () => {
    try {
      const [{ data: assignmentsData }, { data: subsData }] = await Promise.all([
        axios.get('/api/assignments'),
        axios.get(`/api/submissions/course/${selectedCourse._id}`)
      ]);
      
      if (Array.isArray(assignmentsData)) {
        setAssignments(assignmentsData.filter(a => a.course?._id === selectedCourse?._id));
      }
      if (Array.isArray(subsData)) {
        setSubmissions(subsData);
      }
    } catch (err) {
      console.error('Fetch data failed');
    }
  };

  const fetchMyCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      if (Array.isArray(data)) {
        setCourses(data.filter(c => c.lecturer?._id === user?._id));
      }
    } catch (err) { }
    finally { setLoading(false); }
  };

  const fetchStudents = async () => {
    try {
      const { data } = await axios.get('/api/users');
      if (Array.isArray(data)) {
        setStudents(data.filter(u => u.role === 'student'));
      }
    } catch (err) { }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Simulation: File check (Ensuring Word only)
      if (formData.file && !formData.file.name.match(/\.(doc|docx)$/i)) {
         alert("Only Word files (.doc, .docx) are allowed for assignment upload.");
         setLoading(false);
         return;
      }

      const assignmentFileUrl = 'https://cloud-storage.uni.edu/assignments/assignment_template.docx'; // Mock upload
      
      await axios.post('/api/assignments', {
        ...formData,
        course: selectedCourse._id,
        assignmentFileUrl
      });
      
      fetchAssignments();
      setShowModal(false);
      alert('Assignment arranged successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to arrange assignment');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !selectedCourse) return <div className="h-96 flex items-center justify-center text-white"><Loader className="animate-spin" /></div>;

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Academic Arrangement 🏛️</h1>
          <p className="text-slate-400 font-medium">Strategize and distribute personalized module assignments.</p>
        </div>
      </div>

      {!selectedCourse ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {courses.map((course) => (
             <motion.div
               key={course._id}
               onClick={() => setSelectedCourse(course)}
               className="glass p-8 rounded-[40px] border border-white/5 cursor-pointer group hover:border-blue-500/30 transition-all"
             >
                <div className="w-16 h-16 rounded-2xl bg-blue-600/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                   <BookOpen className="w-8 h-8 text-blue-500" />
                </div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{course.courseId}</p>
                <h3 className="text-2xl font-bold text-white mb-6">{course.title}</h3>
                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                   <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-600" />
                      <span className="text-xs font-bold text-slate-400">{course.students?.length || 0} Targets</span>
                   </div>
                   <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center text-slate-500 group-hover:text-blue-400 transition-all">
                      <ChevronRight className="w-5 h-5" />
                   </div>
                </div>
             </motion.div>
           ))}
        </div>
      ) : (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <button 
             onClick={() => setSelectedCourse(null)}
             className="flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors mb-6"
           >
              <X className="w-4 h-4" /> Exit Module View
           </button>
           
           <div className="glass p-12 rounded-[48px] border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 rounded-full blur-[100px] -z-10" />
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                 <div>
                    <h2 className="text-3xl font-bold text-white mb-2">{selectedCourse.title}</h2>
                    <p className="text-slate-500 font-medium">Distribute Word-based challenges for this cohort.</p>
                 </div>
                 <button 
                   onClick={() => setShowModal(true)}
                   className="h-16 px-10 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-3xl text-sm shadow-xl shadow-blue-500/20 active:scale-95 flex items-center gap-3 transition-all"
                 >
                    <Plus className="w-5 h-5" /> Arrange New Assignment
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 bg-white/[0.02] border border-white/5 rounded-[40px] p-10">
                 {assignments.length > 0 ? (
                    assignments.map((assignment) => (
                      <div key={assignment._id} className="glass-dark border border-white/5 rounded-[32px] p-8 group hover:border-blue-500/30 transition-all">
                         <div className="flex justify-between items-start mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center font-bold text-blue-400 border border-blue-500/20 shadow-lg shadow-blue-500/5">
                               <FileText className="w-5 h-5" />
                            </div>
                            <div className="flex items-center gap-2">
                               <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                               <span className="text-[10px] font-black pointer-events-none text-blue-400 uppercase tracking-widest">Active Arrangement</span>
                            </div>
                         </div>
                         <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{assignment.title}</h3>
                         <p className="text-xs text-slate-500 line-clamp-2 mb-4 font-medium leading-relaxed">{assignment.description}</p>
                         
                         <div className="flex items-center gap-3 mb-6">
                            <div className="h-8 px-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center gap-2">
                               <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                               <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                                  {submissions.filter(s => s.assignment?._id === assignment._id).length} Submissions
                               </span>
                            </div>
                         </div>
                         
                         <div className="flex items-center justify-between pt-6 border-t border-white/5">
                            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest">
                               <div className="flex items-center gap-2 text-slate-500">
                                  <Clock className="w-3.5 h-3.5" />
                                  {new Date(assignment.deadline).toLocaleDateString()}
                               </div>
                               <div className="flex items-center gap-2 text-blue-400">
                                  <Users className="w-3.5 h-3.5" />
                                  {assignment.targetedStudents?.length > 0 ? `${assignment.targetedStudents.length} Targets` : 'Universal'}
                               </div>
                            </div>
                            <button className="p-3 bg-slate-900 border border-white/5 rounded-xl text-slate-500 hover:text-white hover:border-white/20 transition-all">
                               <Download className="w-4 h-4" />
                            </button>
                         </div>
                      </div>
                    ))
                 ) : (
                    <>
                      <div className="flex flex-col items-center justify-center py-12 text-center opacity-40">
                         <FileText className="w-12 h-12 mb-4" />
                         <p className="text-sm font-bold text-white">No active arrangements</p>
                         <p className="text-xs text-slate-500 mt-1">Assignments you arrange for this module will appear here.</p>
                      </div>
                      <div className="glass-dark border border-white/5 rounded-[32px] p-8 flex items-center justify-center text-center">
                         <div>
                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Status Report</p>
                            <p className="text-xs font-bold text-slate-400">Module currently inactive.<br/>Awaiting first arrangement.</p>
                         </div>
                      </div>
                    </>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Arrangement Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" />
             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-3xl p-12 overflow-hidden shadow-2xl">
                <button onClick={() => setShowModal(false)} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500"><X /></button>
                <div className="mb-10">
                   <h2 className="text-3xl font-bold text-white mb-2">Assignment Setup</h2>
                   <p className="text-slate-400 text-sm">Target module: <span className="text-blue-400 font-bold">{selectedCourse.title}</span></p>
                </div>

                <form onSubmit={handleCreate} className="space-y-8">
                   <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assignment Title</label>
                        <input required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Academic Deadline</label>
                        <input required type="date" value={formData.deadline} onChange={(e) => setFormData({...formData, deadline: e.target.value})} className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      </div>
                   </div>

                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Target Individual Students (Optional)</label>
                      <div className="flex flex-wrap gap-2 p-4 bg-slate-900 border border-white/5 rounded-2xl min-h-[80px]">
                         {students.map(s => {
                           const isSelected = formData.targetedStudents.includes(s._id);
                           return (
                             <button
                               type="button"
                               key={s._id}
                               onClick={() => {
                                 const newTargets = isSelected 
                                   ? formData.targetedStudents.filter(id => id !== s._id)
                                   : [...formData.targetedStudents, s._id];
                                 setFormData({...formData, targetedStudents: newTargets});
                               }}
                               className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all ${isSelected ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-white/10 text-slate-500 hover:text-white'}`}
                             >
                               {s.name}
                             </button>
                           );
                         })}
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Complexity Points</label>
                         <input type="number" value={formData.points} onChange={(e) => setFormData({...formData, points: e.target.value})} className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-2 flex flex-col justify-end">
                         <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-4">Weightage Profile: Academic Standard</p>
                      </div>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assignment Description</label>
                      <textarea required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full h-32 bg-slate-900 border border-white/5 rounded-2xl p-6 text-sm text-white focus:outline-none focus:border-blue-500/50 resize-none" placeholder="Detail the core objectives and requirements..." />
                   </div>

                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assignment Descriptor (Word File Only)</label>
                      <div className="border-2 border-dashed border-white/10 rounded-[32px] p-8 text-center bg-slate-900/50 relative overflow-hidden group hover:border-blue-500/30 transition-all">
                         <input 
                           type="file" 
                           required 
                           accept=".doc,.docx" 
                           onChange={(e) => setFormData({...formData, file: e.target.files[0]})}
                           className="absolute inset-0 opacity-0 cursor-pointer" 
                         />
                         <div className="flex items-center justify-center gap-4 text-slate-400 group-hover:text-blue-400 transition-colors">
                            <Upload className="w-6 h-6" />
                            <span className="text-sm font-bold uppercase tracking-widest">{formData.file ? formData.file.name : 'Upload Question Paper (.doc, .docx)'}</span>
                         </div>
                      </div>
                   </div>

                   <button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-sm shadow-xl shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-3">
                      {loading ? <Loader className="animate-spin" /> : <><CheckCircle2 className="w-5 h-5" /> Finalize Arrangement</>}
                   </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AssignmentArrangement;
