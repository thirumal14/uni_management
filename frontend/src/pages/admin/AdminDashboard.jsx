import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
  Users, 
  BookOpen, 
  BarChart3, 
  TrendingUp, 
  ShieldCheck, 
  Settings,
  MoreVertical,
  UserCheck
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    courses: 0,
    lecturers: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data: users } = await axios.get('/api/users');
        const { data: courses } = await axios.get('/api/courses');
        setStats({
          students: users.filter(u => u.role === 'student').length,
          lecturers: users.filter(u => u.role === 'lecturer').length,
          courses: courses.length
        });
      } catch (err) {
        console.error('Failed to fetch dashboard stats');
      }
    };
    fetchStats();
  }, []);

  const lineChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Platform Usage',
        data: [0, 0, 0, 0, 0, 0],
        fill: true,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)', padding: 12 } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b' } },
      y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#64748b' } },
    },
  };

  const barChartData = {
    labels: ['Lecturers', 'Students', 'Courses'],
    datasets: [
      {
        data: [stats.lecturers, stats.students, stats.courses],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(139, 92, 246, 0.8)',
          'rgba(245, 158, 11, 0.8)',
        ],
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">System Analytics 📊</h1>
          <p className="text-slate-400 font-medium">Monitoring university ecosystem performance.</p>
        </div>
        <div className="flex gap-4">
          <button className="glass px-6 py-3 rounded-2xl text-xs font-bold text-slate-200 hover:bg-white/5 flex items-center gap-2 border border-white/10 uppercase tracking-widest">
            <Settings className="w-4 h-4" />
            Config
          </button>
          <button className="bg-blue-600 px-6 py-3 rounded-2xl text-xs font-bold text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20 flex items-center gap-2 uppercase tracking-widest transition-all">
            <ShieldCheck className="w-4 h-4" />
            Security Audit
          </button>
        </div>
      </div>

      {/* Admin Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Total Students', value: stats.students.toString(), icon: Users, color: 'blue', change: '+12.5%', link: '/dashboard/admin/users' },
          { title: 'Total Courses', value: stats.courses.toString(), icon: BookOpen, color: 'purple', change: '+2.1%', link: '/dashboard/admin/courses' },
          { title: 'Active Lecturers', value: stats.lecturers.toString(), icon: UserCheck, color: 'emerald', change: '+5.4%', link: '/dashboard/admin/users' },
          { title: 'System Uptime', value: '99.9%', icon: ShieldCheck, color: 'amber', change: 'Stable' },
        ].map((stat, i) => (
          <div 
            key={i} 
            className="glass p-6 rounded-3xl border border-white/5 relative overflow-hidden cursor-pointer hover:border-blue-500/30 transition-all"
            onClick={() => stat.link && (window.location.hash = stat.link)} // Simplified for demo
          >
            <div className={`p-3 bg-${stat.color}-500/10 rounded-2xl border border-${stat.color}-500/20 w-fit mb-4`}>
              <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.title}</p>
            <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
            <span className={`text-[10px] font-bold mt-2 inline-block px-2 py-1 rounded-lg ${stat.change.includes('+') ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'}`}>
              {stat.change}
            </span>
          </div>
        ))}
      </div>


      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-dark border border-white/5 rounded-3xl p-8">
          <div className="flex justify-between items-center mb-8">
             <h2 className="text-xl font-bold text-white flex items-center gap-2">
               <TrendingUp className="w-5 h-5 text-blue-400" />
               Platform Usage Growth
             </h2>
             <MoreVertical className="w-5 h-5 text-slate-500 hover:text-white cursor-pointer" />
          </div>
          <div className="h-[300px]">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>

        <div className="glass-dark border border-white/5 rounded-3xl p-8">
          <div className="flex justify-between items-center mb-8">
             <h2 className="text-xl font-bold text-white flex items-center gap-2">
               <BarChart3 className="w-5 h-5 text-purple-400" />
               Entity Distribution
             </h2>
             <MoreVertical className="w-5 h-5 text-slate-500 hover:text-white cursor-pointer" />
          </div>
          <div className="h-[300px]">
             <Bar 
               data={barChartData} 
               options={{
                 ...lineChartOptions,
                 scales: {
                   ...lineChartOptions.scales,
                   y: { ...lineChartOptions.scales.y, beginAtZero: true }
                 }
               }} 
             />
          </div>
        </div>
      </div>

      {/* Recent System Activity */}
      <div className="glass border border-white/5 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h2 className="text-lg font-bold text-white">Recent System Activity</h2>
          <button className="text-xs font-bold text-blue-400 hover:text-blue-300">Download Log</button>
        </div>
        <div className="divide-y divide-white/5">
        <div className="divide-y divide-white/5 p-12 text-center">
           <p className="text-slate-500 font-medium">No recent system activity to display.</p>
        </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
