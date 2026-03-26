import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileCheck, 
  Download, 
  Upload, 
  Search, 
  Filter, 
  Users, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  X,
  FilePlus,
  Loader,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Grading = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedSub, setSelectedSub] = useState(null);
  const [showMarkingModal, setShowMarkingModal] = useState(false);
  
  const [markingData, setMarkingData] = useState({
    grade: '',
    feedback: '',
    markedFile: null
  });

  const { user } = useAuth();

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
     if (selectedCourse) {
        fetchSubmissions();
     }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      // Fix: Ensure lecturer ID matches properly
      const myCourses = data.filter(c => (c.lecturer?._id || c.lecturer) === user?._id);
      setCourses(myCourses);
      if (myCourses.length > 0) setSelectedCourse(myCourses[0]);
    } catch (err) {
      console.error('Fetch courses failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
     try {
       const { data } = await axios.get(`/api/submissions/course/${selectedCourse._id}`);
       setSubmissions(data);
       setStudents(selectedCourse.students || []); 
     } catch (err) {
       console.error('Fetch submissions failed');
     }
  };

  const openMarkingModal = (student, sub) => {
    setSelectedStudent(student);
    setSelectedSub(sub);
    setMarkingData({
      grade: sub?.grade || '',
      feedback: sub?.feedback || '',
      markedFile: null
    });
    setShowMarkingModal(true);
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSub) {
       alert("No submission to grade!");
       return;
    }
    setLoading(true);
    try {
      const markedFileUrl = markingData.markedFile 
        ? `https://cloud-storage.uni.edu/marked/${markingData.markedFile.name}` 
        : (selectedSub.markedFileUrl || '');

      await axios.put(`/api/submissions/${selectedSub._id}/grade`, {
        grade: markingData.grade,
        feedback: markingData.feedback,
        markedFileUrl
      });
      fetchSubmissions();
      setShowMarkingModal(false);
      alert('Assessment recorded successfully!');
    } catch (err) {
      alert('Failed to record grade');
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name?.toLowerCase().includes(search.toLowerCase()) || 
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  // Dynamic Stats Calculation
  const totalStudents = students.length;
  const activeSubmissions = submissions.length;
  const pendingAssessments = submissions.filter(s => !s.grade).length;
  const completionRate = activeSubmissions > 0 
    ? Math.round(((activeSubmissions - pendingAssessments) / activeSubmissions) * 100) 
    : 0;

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2 uppercase tracking-widest">Grading Dashboard 📊</h1>
          <p className="text-slate-400 font-medium pb-2">Strategic assessment portal for faculty members.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: 'Total Students', value: totalStudents, icon: Users, color: 'blue' },
           { label: 'Active Submissions', value: activeSubmissions, icon: FileCheck, color: 'emerald' },
           { label: 'Pending Assessment', value: pendingAssessments, icon: Clock, color: 'amber' },
           { label: 'Completion Rate', value: `${completionRate}%`, icon: CheckCircle2, color: 'purple' },
         ].map((stat, i) => (
           <div key={i} className="glass p-6 rounded-3xl border border-white/5 group relative overflow-hidden transition-all hover:bg-white/[0.02]">
              <div className={`p-4 bg-${stat.color}-500/10 rounded-2xl border border-${stat.color}-500/20 w-fit mb-4 group-hover:scale-110 transition-transform`}>
                 <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
              </div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-2xl font-bold text-white uppercase tracking-widest">{stat.value}</h3>
           </div>
         ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-4 sm:pb-0 scrollbar-hide">
           {courses.map(c => (
              <button
                key={c._id}
                onClick={() => setSelectedCourse(c)}
                className={`px-6 h-14 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap ${
                   selectedCourse?._id === c._id 
                   ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20' 
                   : 'bg-slate-900 border-white/5 text-slate-500 hover:text-white hover:border-white/10'
                }`}
              >
                 {c.courseId}: {c.title}
              </button>
           ))}
        </div>
        <div className="relative flex-1 group">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400" />
           <input 
             type="text" 
             placeholder="Explore student records..." 
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             className="w-full bg-slate-900 border border-white/5 rounded-2xl py-4 h-14 pl-12 pr-4 text-white focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all outline-none"
           />
        </div>
      </div>

      <div className="glass border border-white/5 rounded-[40px] overflow-hidden">
         <table className="w-full text-left border-collapse">
            <thead>
               <tr className="bg-white/[0.02] border-b border-white/5">
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Student Identity</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Course Link</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
               {filteredStudents.length > 0 ? filteredStudents.map((s) => {
                 const sub = submissions.find(ts => (ts.student?._id || ts.student) === s._id);
                 const hasSub = !!sub;
                 const isGraded = !!sub?.grade;
                 
                 return (
                   <tr key={s._id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-8 py-6">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-500/10 to-purple-600/10 flex items-center justify-center font-bold text-white border border-white/5 shadow-inner">
                               {s?.name?.[0]?.toUpperCase()}
                            </div>
                            <div>
                               <p className="text-sm font-bold text-white uppercase tracking-widest">{s.name}</p>
                               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{s.studentId || s.email}</p>
                            </div>
                         </div>
                      </td>
                      <td className="px-8 py-6">
                         <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                            {selectedCourse?.courseId}: {selectedCourse?.title}
                         </span>
                      </td>
                      <td className="px-8 py-6">
                         <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                           !hasSub ? 'bg-slate-900 text-slate-600 border-white/5' : 
                           isGraded ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 
                           'bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-lg shadow-blue-500/10'
                         }`}>
                            {!hasSub ? <AlertCircle className="w-3.5 h-3.5" /> : isGraded ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                            {!hasSub ? 'Pending Sub' : isGraded ? 'Evaluated' : 'Awaiting Mark'}
                         </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                         <div className="flex items-center justify-end gap-3 opacity-20 group-hover:opacity-100 transition-all">
                            {hasSub && (
                               <a 
                                 href={sub.fileUrl} 
                                 target="_blank" 
                                 rel="noopener noreferrer"
                                 className="p-3 glass-dark border border-white/5 hover:border-blue-500/30 rounded-xl text-slate-500 hover:text-blue-400 transition-all"
                                 title="View Submission"
                               >
                                  <Download className="w-4 h-4" />
                               </a>
                            )}
                            <button 
                               onClick={() => hasSub && openMarkingModal(s, sub)}
                               disabled={!hasSub}
                               className={`px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                  !hasSub ? 'bg-slate-950 text-slate-700 border border-white/5 cursor-not-allowed opacity-50' : 
                                  'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/20 active:scale-95'
                               }`}
                            >
                               Mark Task
                            </button>
                         </div>
                      </td>
                   </tr>
                 );
               }) : (
                 <tr>
                    <td colSpan="4" className="px-8 py-20 text-center text-slate-500 text-[10px] font-black uppercase tracking-widest">
                       No students found in this module.
                    </td>
                 </tr>
               )}
            </tbody>
         </table>
      </div>

      <AnimatePresence>
        {showMarkingModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMarkingModal(false)} className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" />
             <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-2xl p-12 overflow-hidden shadow-2xl">
                <button onClick={() => setShowMarkingModal(false)} className="absolute top-10 right-10 p-2 hover:bg-white/5 rounded-full text-slate-500 h-10 w-10 flex items-center justify-center transition-colors"><X /></button>
                <div className="flex items-center gap-4 mb-10">
                   <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center font-bold text-white text-3xl shadow-lg shadow-blue-500/20">
                      {selectedStudent?.name?.[0]?.toUpperCase()}
                   </div>
                   <div>
                      <h2 className="text-3xl font-bold text-white uppercase tracking-widest">Assessment Record</h2>
                      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">{selectedStudent?.name} • Student Registry</p>
                   </div>
                </div>

                <form onSubmit={handleGradeSubmit} className="space-y-8">
                   <div className="grid grid-cols-2 gap-8">
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Grade Outcome</label>
                         <input required value={markingData.grade} onChange={(e) => setMarkingData({...markingData, grade: e.target.value})} placeholder="e.g. A, 92/100" className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50" />
                      </div>
                      <div className="space-y-3">
                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Correction Copy (.pdf)</label>
                         <div className="relative h-14 bg-slate-900 border border-dashed border-white/10 rounded-2xl flex items-center justify-center group/upload hover:border-blue-500/30 transition-all cursor-pointer">
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest group-hover/upload:text-blue-400">
                               {markingData.markedFile ? markingData.markedFile.name : 'Upload Assessment PDF'}
                            </span>
                            <input 
                               type="file" 
                               onChange={(e) => setMarkingData({...markingData, markedFile: e.target.files?.[0]})} 
                               className="absolute inset-0 opacity-0 cursor-pointer" 
                            />
                         </div>
                      </div>
                   </div>

                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Evaluative Feedback</label>
                      <textarea required value={markingData.feedback} onChange={(e) => setMarkingData({...markingData, feedback: e.target.value})} className="w-full h-32 bg-slate-900 border border-white/5 rounded-2xl p-6 text-sm text-white focus:outline-none focus:border-blue-500/50 resize-none leading-relaxed font-medium" placeholder="Constructive academic feedback for the student..." />
                   </div>

                   <button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-3xl text-sm shadow-xl shadow-blue-500/20 active:scale-[0.98] flex items-center justify-center gap-3 uppercase tracking-widest transition-all">
                      {loading ? <Loader className="animate-spin" /> : <><Check className="w-5 h-5" /> Finalize Assessment</>}
                   </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Grading;
