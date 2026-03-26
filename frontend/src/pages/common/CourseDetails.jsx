import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  MapPin, 
  Users, 
  Clock, 
  ShieldCheck, 
  Download, 
  GraduationCap, 
  FileCheck,
  Zap,
  CheckCircle,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, 
    setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
       try {
        const { data } = await axios.get(`/api/courses/${id}`);
        setCourse(data);
      } catch (error) {
        console.error('Failed to fetch course details', error);
        setCourse(null);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await axios.post(`/api/courses/${id}/enroll`);
      alert('Successfully enrolled!');
      // Update local state or re-fetch
    } catch (err) {
      alert(err.response?.data?.message || 'Enrollment failed');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div>Loading course...</div>;
  if (!course) return <div>Course not found</div>;

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="p-3 glass-dark border border-white/5 hover:border-blue-500/30 rounded-2xl flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-white transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Courses
        </button>
        <div className="flex items-center gap-3 bg-blue-600/10 border border-blue-500/20 px-4 py-2 rounded-2xl">
          <Zap className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Active Enrollment</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-10">
          <div>
            <div className="flex items-center gap-3 text-blue-400 text-xs font-black uppercase tracking-widest mb-4">
               <GraduationCap className="w-4 h-4" />
               Course {course.courseId}
            </div>
            <h1 className="text-5xl font-extrabold text-white mb-6 leading-tight">{course.title}</h1>
            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">{course.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="glass p-6 rounded-3xl border border-white/5">
                <Users className="w-6 h-6 text-blue-400 mb-4" />
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Students</p>
                <p className="text-xl font-bold text-white">{course.students?.length} / {course.capacityLimit}</p>
             </div>
             <div className="glass p-6 rounded-3xl border border-white/5">
                <Clock className="w-6 h-6 text-purple-400 mb-4" />
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Duration</p>
                <p className="text-xl font-bold text-white">12 Weeks</p>
             </div>
             <div className="glass p-6 rounded-3xl border border-white/5">
                <ShieldCheck className="w-6 h-6 text-emerald-400 mb-4" />
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Certification</p>
                <p className="text-xl font-bold text-white">University Credit</p>
             </div>
          </div>

          <div className="space-y-6 pt-6 border-t border-white/5">
             <h3 className="text-2xl font-bold text-white">Course Syllabus</h3>
             <div className="space-y-4">
                {course.materials.map((m, i) => (
                  <div key={i} className="flex items-center justify-between p-6 glass-dark border border-white/5 rounded-2xl group hover:border-blue-500/30 transition-all cursor-pointer">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center font-bold text-slate-500 group-hover:text-blue-400 transition-colors">
                          <Download className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold text-slate-200 group-hover:text-white transition-colors">{m.title}</h4>
                     </div>
                     <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">PDF • 2.4 MB</span>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Right Column - Actions & Detail Cards */}
        <div className="space-y-8">
           <div className="glass-dark border border-white/5 p-8 rounded-[40px] sticky top-24">
              <div className="text-center mb-8">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Registration Status</p>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-[10px] font-black uppercase">
                  <CheckCircle className="w-3 h-3" />
                  Available Now
                </div>
              </div>

              <div className="space-y-6 mb-10">
                 <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">Prerequisites</span>
                    <span className="text-slate-200">Basic Programming</span>
                 </div>
                 <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">Access Type</span>
                    <span className="text-slate-200">Online & Lab</span>
                 </div>
                 <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-slate-500">Waitlist</span>
                    <span className="text-slate-200">Disabled</span>
                 </div>
              </div>

              {user?.role === 'student' && (
                <button 
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full h-16 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 rounded-2xl text-white font-bold text-lg shadow-xl shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                >
                  {enrolling ? 'Enrolling...' : 'Enroll in Course'}
                  {!enrolling && <ChevronRight className="w-5 h-5" />}
                </button>
              )}
              
              <p className="text-center text-[10px] text-slate-500 mt-6 px-4">
                 Enrollment ends on March 30, 2026. Please ensure all prerequisites are met before starting.
              </p>
           </div>

           <div className="glass border border-white/5 p-8 rounded-3xl">
              <h4 className="text-lg font-bold text-white mb-6">Course Instructor</h4>
              <div className="flex items-center gap-4 mb-6">
                 <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-500 to-blue-500 p-0.5">
                    <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center font-bold text-white text-xl">
                       {course.lecturer?.name?.[0]}
                    </div>
                 </div>
                 <div>
                    <h5 className="font-bold text-white">{course.lecturer?.name}</h5>
                    <p className="text-xs text-slate-500">{course.lecturer?.email}</p>
                 </div>
              </div>
              <button className="w-full py-4 glass border border-white/10 hover:bg-white/5 rounded-2xl text-xs font-bold text-blue-400 transition-all uppercase tracking-widest">
                 Send Message
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
