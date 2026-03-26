import React from 'react';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080b14] flex items-center justify-center p-8">
           <div className="glass p-12 rounded-[48px] border border-white/10 max-w-2xl w-full text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-red-500/50" />
              <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-red-500/20">
                 <AlertTriangle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Core System Exception ⚠️</h2>
              <p className="text-slate-400 mb-8 max-w-md mx-auto leading-relaxed">
                The university portal encountered an unexpected runtime error. This has been logged for system maintenance.
              </p>
              
              <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-6 mb-10 text-left overflow-auto max-h-40">
                 <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-2 font-mono">Trace Identifier</p>
                 <code className="text-xs text-slate-500 font-mono italic">
                    {this.state.error?.toString() || 'Unknown Kernel Error'}
                 </code>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                 <button 
                   onClick={() => window.location.reload()}
                   className="h-14 px-8 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3 transition-all"
                 >
                    <RefreshCcw className="w-5 h-5" />
                    Attempt Recovery
                 </button>
                 <a 
                   href="/"
                   className="h-14 px-8 bg-white/5 hover:bg-white/10 text-slate-400 font-bold rounded-2xl flex items-center justify-center gap-3 transition-all"
                 >
                    <Home className="w-5 h-5" />
                    Return to Portal
                 </a>
              </div>
           </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
