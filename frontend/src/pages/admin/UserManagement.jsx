import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  UserPlus, 
  Mail, 
  UserCheck, 
  Trash2, 
  Edit2, 
  Search, 
  Filter, 
  GraduationCap,
  Briefcase,
  AlertCircle,
  X,
  Loader
} from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    courseId: ''
  });
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get('/api/courses');
      setCourses(data);
    } catch (err) {
      console.error('Failed to fetch courses');
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get('/api/users');
      setUsers(data);
    } catch (err) {
      setError('Failed to fetch users. Please ensure you are logged in as admin.');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingUser) {
        await axios.put(`/api/users/${editingUser._id}`, formData);
      } else {
        await axios.post('/api/users', formData);
      }
      fetchUsers();
      closeModal();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
     if (window.confirm('Are you sure you want to delete this user?')) {
       try {
         await axios.delete(`/api/users/${id}`);
         fetchUsers();
       } catch (err) {
         alert('Failed to delete user');
       }
     }
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({ name: user.name, email: user.email, password: '', role: user.role, courseId: '' });
    } else {
      setEditingUser(null);
      setFormData({ name: '', email: '', password: '', role: 'student', courseId: '' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">User Directory 👤</h1>
          <p className="text-slate-400 font-medium">Manage all university students and faculty members.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 h-14 px-8 rounded-2xl text-sm font-bold text-white flex items-center gap-3 shadow-xl shadow-blue-500/20 transition-all active:scale-95"
        >
          <UserPlus className="w-5 h-5" />
          Add New User
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 group">
           <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400" />
           <input 
             type="text" 
             placeholder="Search by name or email..." 
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             className="w-full bg-slate-900 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all"
           />
        </div>
        <button className="glass px-6 py-4 rounded-2xl border border-white/5 text-slate-400 hover:text-white flex items-center gap-2 transition-all">
          <Filter className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-widest text-slate-200">Role</span>
        </button>
      </div>

      <div className="glass border border-white/5 rounded-[32px] overflow-hidden">
         <table className="w-full text-left border-collapse">
            <thead>
               <tr className="bg-white/[0.02] border-b border-white/5">
                  <th className="px-8 py-6 text-xs font-black uppercase tracking-widest text-slate-500">User Details</th>
                  <th className="px-8 py-6 text-xs font-black uppercase tracking-widest text-slate-500">System Role</th>
                  <th className="px-8 py-6 text-xs font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
               {filteredUsers.map((u) => (
                 <tr key={u._id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="px-8 py-6">
                       <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${u.role === 'admin' ? 'bg-emerald-500/10 text-emerald-400' : u.role === 'lecturer' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'}`}>
                             {u?.name?.[0]}
                          </div>
                          <div>
                             <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors uppercase tracking-wide">{u.name}</h4>
                             <p className="text-xs text-slate-500 font-medium">{u.email}</p>
                          </div>
                       </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                         u.role === 'admin' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                         u.role === 'lecturer' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 
                         'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                       }`}>
                          {u.role === 'lecturer' ? <Briefcase className="w-3 h-3" /> : u.role === 'student' ? <GraduationCap className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                          {u.role}
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right space-x-2">
                       <button 
                         onClick={() => openModal(u)}
                         className="p-3 bg-slate-900 border border-white/5 rounded-xl hover:border-blue-500/30 text-slate-500 hover:text-blue-400 transition-all"
                       >
                          <Edit2 className="w-4 h-4" />
                       </button>
                       <button 
                         onClick={() => deleteUser(u._id)}
                         className="p-3 bg-slate-900 border border-white/5 rounded-xl hover:border-red-500/30 text-slate-500 hover:text-red-400 transition-all"
                       >
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </td>
                 </tr>
               ))}
            </tbody>
         </table>
      </div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={closeModal}
               className="absolute inset-0 bg-[#080b14]/80 backdrop-blur-sm" 
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-lg p-10 overflow-hidden shadow-2xl"
             >
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full -mr-32 -mt-32 blur-[100px]" />
                <button onClick={closeModal} className="absolute top-8 right-8 p-2 hover:bg-white/5 rounded-full text-slate-500"><X /></button>
                
                <h2 className="text-2xl font-bold text-white mb-2">{editingUser ? 'Edit User' : 'Add New User'}</h2>
                <p className="text-slate-400 text-sm mb-8">Role-based access will be granted instantly.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                   <div className="grid grid-cols-3 gap-4 mb-8">
                      {['student', 'lecturer', 'admin'].map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setFormData({...formData, role})}
                          className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                            formData.role === role 
                            ? 'bg-blue-600/20 border-blue-500/50 text-white' 
                            : 'bg-slate-900 border-white/5 text-slate-500'
                          }`}
                        >
                          <span className="text-[10px] font-black uppercase tracking-widest">{role}</span>
                        </button>
                      ))}
                   </div>

                   <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
                        <input 
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-medium"
                          placeholder="John Doe"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Uni Email</label>
                        <input 
                          required
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-medium"
                          placeholder="j.doe@university.edu"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{editingUser ? 'Password (Leave blank to keep same)' : 'Temporary Password'}</label>
                        <input 
                          type="password"
                          required={!editingUser}
                          value={formData.password}
                          onChange={(e) => setFormData({...formData, password: e.target.value})}
                          className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all font-medium"
                          placeholder="••••••••"
                        />
                      </div>

                      {formData.role === 'student' && !editingUser && (
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assign Course (Modules)</label>
                            <select 
                               value={formData.courseId}
                               onChange={(e) => setFormData({...formData, courseId: e.target.value})}
                               className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl px-6 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-all appearance-none"
                            >
                               <option value="">No Course Enrollment</option>
                               {courses.map(course => <option key={course._id} value={course._id}>{course.program}: {course.title} ({course.courseId})</option>)}
                            </select>
                         </div>
                      )}
                   </div>

                   <button className="w-full h-16 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-sm shadow-xl shadow-blue-500/20 transition-all active:scale-95 flex items-center justify-center gap-2 mt-8">
                      {loading ? <Loader className="w-5 h-5 animate-spin" /> : editingUser ? 'Apply Changes' : 'Create User'}
                   </button>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagement;
