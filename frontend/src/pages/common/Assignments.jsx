import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileCheck, 
  Clock, 
  ArrowUpRight, 
  Upload, 
  AlertCircle,
  CheckCircle2,
  MoreVertical,
  BookOpen,
  Filter,
  Search,
  Plus,
  X,
  Loader,
  ExternalLink,
  Download
  
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Assignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedAsgn, setSelectedAsgn] = useState(null);
  
  // Form States
  const [courses, setCourses] = useState([]);
  const [createData, setCreateData] = useState({ title: '', description: '', deadline: '', course: '', points: 100, targetedStudents: [] });
  const [studentsList, setStudentsList] = useState([]);
  const [submitData, setSubmitData] = useState({ file: null });

  const isStudent = user?.role === 'student';

  useEffect(() => {
    fetchData();
    if (user?.role !== 'student') {
      fetchCourses();
      fetchStudents();
    }
  }, []);

  const fetchData = async () => {
    try {
      const [{ data: asgns }, { data: subs }] = await Promise.all([
        axios.get('/api/assignments'),
        isStudent ? axios.get('/api/submissions/my') : Promise.resolve({ data: [] })
      ]);
      setAssignments(asgns);
      setSubmissions(subs);
    } catch (err) {
      console.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      setCourses(data);
    } catch (err) { }
  };

  const fetchStudents = async () => {
    try {
      const { data } = await axios.get('/api/users');
      setStudentsList(data.filter(u => u.role === 'student'));
    } catch (err) { }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/api/assignments', createData);
      fetchData();
      setShowCreateModal(false);
    } catch (err) {
      alert('Failed to post assignment');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitWork = async (e) => {
    e.preventDefault();
    if (submitData.file && !submitData.file.name.match(/\.(pdf)$/i)) {
      alert("Academic standards require submissions in PDF format only.");
      return;
    }
    setLoading(true);
    try {
      const fileUrl = 'https://cloud-storage.uni.edu/submissions/file_simulated.pdf';
      await axios.post('/api/submissions', {
        assignment: selectedAsgn._id,
        course: selectedAsgn.course._id,
        fileUrl
      });
      fetchData();
      setShowSubmitModal(false);
      alert('Assignment submitted successfully!');
    } catch (err) {
      alert('Failed to submit work');
    } finally {
      setLoading(false);
    }
  };

  const getSubForAsgn = (asgnId) => submissions.find(s => s.assignment?._id === asgnId);

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Assignment Portal 📑</h1>
          <p className="text-slate-400 font-medium pb-2">Centralized workspace for academic challenges and submissions.</p>
        </div>
        {user?.role !== 'student' && (
          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 h-14 px-8 rounded-2xl text-sm font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            New Assignment
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {assignments.length === 0 ? (
          <div className="lg:col-span-2 glass p-20 rounded-[40px] border border-dashed border-white/10 flex flex-col items-center justify-center text-center">
             <AlertCircle className="w-16 h-16 text-slate-800 mb-6" />
             <h3 className="text-xl font-bold text-white mb-2">No active assignments</h3>
             <p className="text-slate-500 max-w-xs">Assignments will appear here once posted by your course coordinators.</p>
          </div>
        ) : (
          assignments.map((asgn, i) => {
            const submission = getSubForAsgn(asgn._id);
            const isGraded = submission?.grade;
            
            return (
              <motion.div
                key={asgn._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass group hover:border-blue-500/20 rounded-[32px] p-8 flex flex-col relative overflow-hidden transition-all duration-300"
              >
                {/* Status Badge */}
                <div className="absolute top-8 right-8">
                  {submission ? (
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${isGraded ? 'bg-emerald-500/10 text-emerald-100 border border-emerald-500/20' : 'bg-blue-500/10 text-blue-100 border border-blue-500/20'}`}>
                       {isGraded ? <FileCheck className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                       <span className="text-[10px] font-black uppercase tracking-widest">{isGraded ? 'Graded' : 'Submitted'}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-100 border border-amber-500/20">
                       <Clock className="w-3.5 h-3.5" />
                       <span className="text-[10px] font-black uppercase tracking-widest">Pending</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 text-blue-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                   <BookOpen className="w-4 h-4" />
                   {asgn.course?.title}
                   {asgn.targetedStudents?.length > 0 && (
                     <>
                        <span className="mx-2">•</span>
                        <span className="text-purple-400">Targeted: {asgn.targetedStudents.length} Students</span>
                     </>
                   )}
                </div>

                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors leading-tight">
                  {asgn.title}
                </h3>
                <p className="text-sm text-slate-500 mb-6 max-w-md line-clamp-2 font-medium leading-relaxed">
                  {asgn.description}
                </p>

                {asgn.assignmentFileUrl && (
                  <div className="mb-8">
                     <a 
                       href={asgn.assignmentFileUrl}
                       target="_blank"
                       rel="noopener noreferrer"
                       className="inline-flex items-center gap-3 px-5 py-3 bg-blue-600/10 border border-blue-500/20 rounded-2xl text-[10px] font-black text-blue-400 hover:bg-blue-600 hover:text-white uppercase tracking-widest transition-all"
                     >
                        <Download className="w-4 h-4" />
                        Download Question Paper (.docx)
                     </a>
                  </div>
                )}

                <div className="mt-auto grid grid-cols-2 gap-4 py-6 border-t border-white/5">
                   <div className="space-y-1">
                      <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Available Points</p>
                      <p className="text-sm font-bold text-slate-200">{asgn.points} Marks</p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Due Date</p>
                      <p className="text-sm font-bold text-slate-200">{new Date(asgn.deadline).toLocaleDateString()}</p>
                   </div>
                </div>

                {isGraded && (
                  <div className="mt-6 p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl">
                     <div className="flex justify-between items-center mb-4">
                        <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Assessment Result</span>
                        <span className="text-2xl font-black text-white">{submission.grade} <span className="text-xs text-slate-500 font-normal">/ {asgn.points}</span></span>
                     </div>
                     <p className="text-xs text-slate-400 italic leading-relaxed">"{submission.feedback}"</p>
                     {submission.markedFileUrl && (
                        <a 
                          href={submission.markedFileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-2 text-[10px] font-black text-blue-400 hover:text-blue-300 uppercase tracking-widest transition-colors"
                        >
                           <Download className="w-3.5 h-3.5" />
                           Download Corrected PDF
                        </a>
                     )}
                  </div>
                )}

                {isStudent && !isGraded && (
                  <button 
                    onClick={() => { setSelectedAsgn(asgn); setShowSubmitModal(true); }}
                    disabled={!!submission}
                    className={`mt-6 w-full h-14 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-3 ${submission ? 'bg-slate-900 border border-white/5 text-slate-500' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20 active:scale-95'}`}
                  >
                    {submission ? <><CheckCircle2 className="w-4 h-4" /> Submitted Successfully</> : <><Upload className="w-4 h-4" /> Start Submission</>}
                  </button>
                )}
              </motion.div>
            );
          })
        )}
      </div>

      {/* Student Submit Modal */}
      <AnimatePresence>
        {showSubmitModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowSubmitModal(false)} className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" />
             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-xl p-12 overflow-hidden shadow-2xl">
                <button onClick={() => setShowSubmitModal(false)} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors"><X /></button>
                <div className="mb-10 text-center">
                   <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
                      <Upload className="text-blue-500 w-10 h-10" />
                   </div>
                   <h2 className="text-3xl font-bold text-white mb-2">Academic Submission</h2>
                   <p className="text-slate-400 text-sm">{selectedAsgn.title}</p>
                </div>

                 <form onSubmit={handleSubmitWork} className="space-y-8">
                   <div className="border-2 border-dashed border-white/10 rounded-[32px] p-10 text-center hover:border-blue-500/40 transition-all bg-slate-900/50 group cursor-pointer relative overflow-hidden">
                      <input 
                        type="file" 
                        required 
                        accept=".pdf"
                        onChange={(e) => setSubmitData({ file: e.target.files[0] })}
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                      />
                      <div className="space-y-4">
                         <div className="p-4 bg-white/5 rounded-2xl w-fit mx-auto group-hover:scale-110 transition-transform">
                            <FileCheck className="w-8 h-8 text-slate-500 group-hover:text-blue-400" />
                         </div>
                         <div>
                            <p className="text-white font-bold">{submitData.file ? submitData.file.name : 'Select Submission PDF'}</p>
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-1">Maximum Size: 15 MB</p>
                         </div>
                      </div>
                   </div>

                   <button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-sm shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3">
                      {loading ? <Loader className="animate-spin" /> : <><ExternalLink className="w-5 h-5" /> Confirm Submission</>}
                   </button>
                   <p className="text-center text-[10px] text-slate-600 px-6 leading-relaxed">By submitting, you confirm that this is your own work and complies with university academic integrity policies.</p>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Modal stays the same structure but uses handles... */}
      <AnimatePresence>
        {showCreateModal && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCreateModal(false)} className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" />
             <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-2xl p-12 overflow-hidden shadow-2xl">
                <button onClick={() => setShowCreateModal(false)} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500 transition-colors"><X /></button>
                <h2 className="text-3xl font-bold text-white mb-2">New Assignment</h2>
                <p className="text-slate-400 text-sm mb-10">Configure module requirements and point distribution.</p>

                <form onSubmit={handleCreate} className="space-y-6">
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Title</label>
                        <input required value={createData.title} onChange={(e) => setCreateData({...createData, title: e.target.value})} className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Deadline</label>
                        <input required type="date" value={createData.deadline} onChange={(e) => setCreateData({...createData, deadline: e.target.value})} className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Course</label>
                        <select required value={createData.course} onChange={(e) => setCreateData({...createData, course: e.target.value})} className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 appearance-none">
                           <option value="">Select Course</option>
                           {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Weighting</label>
                        <input type="number" value={createData.points} onChange={(e) => setCreateData({...createData, points: e.target.value})} className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 font-mono" />
                      </div>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assign to Specific Students (ID Search)</label>
                      <div className="flex flex-wrap gap-2 p-4 bg-slate-900 border border-white/5 rounded-2xl min-h-[80px]">
                         {studentsList.map(s => {
                           const isSelected = createData.targetedStudents.includes(s._id);
                           return (
                             <button
                               type="button"
                               key={s._id}
                               onClick={() => {
                                 const newTargets = isSelected 
                                   ? createData.targetedStudents.filter(id => id !== s._id)
                                   : [...createData.targetedStudents, s._id];
                                 setCreateData({...createData, targetedStudents: newTargets});
                               }}
                               className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all ${isSelected ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-950 border-white/10 text-slate-500 hover:text-white'}`}
                             >
                               {s.name} ({s.email.split('@')[0]})
                             </button>
                           );
                         })}
                      </div>
                      <p className="text-[10px] text-slate-600 italic px-2">Leave unselected to assign to the entire course.</p>
                   </div>

                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Description</label>
                      <textarea required value={createData.description} onChange={(e) => setCreateData({...createData, description: e.target.value})} className="w-full h-32 bg-slate-900 border border-white/5 rounded-2xl p-6 text-sm text-white focus:outline-none focus:border-blue-500/50 resize-none font-medium leading-relaxed" />
                   </div>
                   <button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-sm shadow-xl shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-3">
                      {loading ? <Loader className="animate-spin" /> : <><Upload className="w-5 h-5" /> Post Assignment</>}
                   </button>
                </form>
             </motion.div>
           </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Assignments;
