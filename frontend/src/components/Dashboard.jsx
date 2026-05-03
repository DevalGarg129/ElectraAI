import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, LogOut, CheckCircle, MapPin, Calendar, Sparkles, 
  User as UserIcon, Bot, Cpu, Gauge, Zap, Info, ShieldCheck, 
  TrendingUp, MessageSquare, Menu, X, Settings
} from 'lucide-react';
import ElectionCountdown from './ElectionCountdown';
import StatsCard from './StatsCard';

function Dashboard({ user, onLogout }) {
  const [messages, setMessages] = useState([
    { role: 'bot', text: `Hi ${user.username}! I'm Electra, your AI Election Assistant. I've activated my Machine Learning modules to guide you through the upcoming election cycle.` },
    { role: 'bot', text: `I'm currently monitoring your "Voter Readiness". How can I assist you today?` }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [progress, setProgress] = useState(user.progress || { registrationStatus: 'Not Started', currentStep: 0 });
  const [mlInsight, setMlInsight] = useState({ readinessScore: 50, category: 'Initial', sentiment: 0 });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollRef = useRef(null);
  const ASSISTANT_SVC = 'http://localhost:5002';
  
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Dynamic Roadmap logic
  useEffect(() => {
    const categoryToStep = {
      'REGISTRATION': 0,
      'POLICIES': 1,
      'CANDIDATES': 1,
      'LOCATION': 2,
      'ID_REQUIREMENTS': 3,
      'ELECTION_DAY_PLAN': 4
    };
    if (mlInsight.category && categoryToStep[mlInsight.category] !== undefined) {
      setProgress(prev => ({
        ...prev,
        currentStep: Math.max(prev.currentStep, categoryToStep[mlInsight.category])
      }));
    }
  }, [mlInsight.category]);

  const handleSendMessage = async (e, customMsg = null) => {
    if (e) e.preventDefault();
    const messageToSend = customMsg || input;
    if (!messageToSend.trim() || isTyping) return;

    const userMessage = { role: 'user', text: messageToSend };
    setMessages(prev => [...prev, userMessage]);
    if (!customMsg) setInput('');
    setIsTyping(true);

    try {
      const res = await axios.post(`${ASSISTANT_SVC}/chat`, {
        message: messageToSend,
        history: messages,
        userData: { ...user, progress },
        mlData: mlInsight
      });
      
      setMessages(prev => [...prev, { role: 'bot', text: res.data.text, isFallback: res.data.mlData?.fallback }]);
      if (res.data.mlData) setMlInsight(res.data.mlData);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: "Systems are currently under maintenance. Using local knowledge hub.", isError: true }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleQuickLink = (topic) => {
    const topicQueries = {
      'Register': 'How do I register to vote?',
      'Poll Map': 'Where is my polling station?',
      'ID Guide': 'What ID do I need for voting?',
      'Deadlines': 'When is the last day to register?'
    };
    handleSendMessage(null, topicQueries[topic]);
  };

  const steps = [
    { name: 'Registration', icon: CheckCircle, desc: 'Verify your status' },
    { name: 'Research', icon: Info, desc: 'Know your candidates' },
    { name: 'Location', icon: MapPin, desc: 'Find polling sites' },
    { name: 'Preparation', icon: ShieldCheck, desc: 'Check ID requirements' },
    { name: 'Voting', icon: Sparkles, desc: 'Cast your vote' },
  ];

  return (
    <div className="flex flex-col h-screen bg-background relative selection:bg-primary/30 overflow-hidden">
      <div className="mesh-bg opacity-30" />

      {/* Modern Header */}
      <nav className="h-20 shrink-0 z-50 px-6 lg:px-10 border-b border-white/5 backdrop-blur-xl bg-background/40 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 rotate-3">
            <Zap size={24} className="text-white fill-white/20" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight leading-none">Electra<span className="text-primary italic">AI</span></h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                {isOnline ? 'Network Connected' : 'Offline Mode'}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex bg-white/5 border border-white/5 rounded-2xl px-4 py-2 gap-6 mr-4">
             <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-tighter">Voter ID</span>
                <span className="text-xs font-bold text-white">#VOT-9921</span>
             </div>
             <div className="w-[1px] bg-white/5" />
             <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 uppercase font-bold tracking-tighter">Status</span>
                <span className="text-xs font-bold text-green-500">Verified</span>
             </div>
          </div>

          <button className="p-3 text-slate-400 hover:text-white transition-colors bg-white/5 rounded-xl border border-white/5">
            <Settings size={20} />
          </button>
          
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 text-sm font-bold text-white bg-red-500/10 hover:bg-red-500/20 px-5 py-3 rounded-xl border border-red-500/20 transition-all"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </nav>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden p-4 lg:p-6 gap-6 relative">
        
        {/* Left Sidebar: Progress & Stats */}
        <aside className="hidden lg:flex w-80 flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
          <ElectionCountdown />
          
          <div className="glass-panel p-6 rounded-[2rem] border-white/5 shadow-xl">
             <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-6 flex items-center gap-2">
               <TrendingUp size={14} /> My Progress
             </h3>
             <div className="space-y-6">
                {steps.map((step, i) => (
                  <div key={i} className="flex gap-4 items-start group">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 z-10 transition-all duration-500 ${
                      i < progress.currentStep ? 'bg-green-500 shadow-lg shadow-green-500/20' : 
                      i === progress.currentStep ? 'bg-primary shadow-lg shadow-primary/20 scale-110' : 'bg-slate-800 opacity-40'
                    }`}>
                      <step.icon size={18} className="text-white" />
                    </div>
                    <div className="flex flex-col">
                      <p className={`text-sm font-bold ${i === progress.currentStep ? 'text-white' : 'text-slate-400'}`}>{step.name}</p>
                      <p className="text-[10px] text-slate-500 font-medium">{step.desc}</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>

          <div className="glass-panel p-6 rounded-[2rem] border-white/5 bg-gradient-to-br from-blue-600/10 to-primary/5">
             <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary mb-4">Quick Links</h3>
             <div className="grid grid-cols-2 gap-2">
                {['Register', 'Poll Map', 'ID Guide', 'Deadlines'].map(topic => (
                  <button 
                    key={topic}
                    onClick={() => handleQuickLink(topic)}
                    className="p-3 bg-white/5 rounded-xl text-[10px] font-bold hover:bg-white/10 border border-white/5 transition-colors text-slate-300 active:scale-95"
                  >
                    {topic}
                  </button>
                ))}
             </div>
          </div>
        </aside>

        {/* Center: Chat UI */}
        <section className="flex-1 flex flex-col bg-slate-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
          {/* Chat Header */}
          <div className="px-8 py-4 border-b border-white/5 bg-white/2 flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                   <Bot size={20} className="text-primary" />
                </div>
                <div>
                   <h2 className="text-sm font-bold text-white">Electra Assistant</h2>
                   <p className="text-[10px] text-slate-500 font-medium">Powered by Gemini 2.0 & Custom ML</p>
                </div>
             </div>
             <button className="text-slate-500 hover:text-white transition-colors">
                <MessageSquare size={18} />
             </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 lg:p-10 space-y-8 custom-scrollbar">
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 20, scale: 0.95 }} 
                  animate={{ opacity: 1, y: 0, scale: 1 }} 
                  className={`flex ${msg.role === 'user' ? 'justify-end pl-4 md:pl-20' : 'justify-start pr-4 md:pr-20'}`}
                >
                  <div className={`flex gap-3 md:gap-5 max-w-full ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shrink-0 border shadow-sm ${
                      msg.role === 'bot' 
                        ? 'bg-primary/10 border-primary/20 text-primary' 
                        : 'bg-slate-800 border-white/5 text-slate-400'
                    }`}>
                      {msg.role === 'bot' ? <Bot size={22} /> : <UserIcon size={22} />}
                    </div>
                    
                    <div className={`space-y-1.5 flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                       <div className={`p-4 md:p-6 rounded-[1.8rem] text-[14px] md:text-[15px] leading-relaxed shadow-xl break-words ${
                         msg.role === 'user' 
                           ? 'bg-gradient-to-br from-primary to-blue-600 text-white rounded-tr-none' 
                           : 'bg-white/5 text-slate-100 rounded-tl-none border border-white/5 backdrop-blur-md'
                       }`} style={{ maxWidth: 'min(600px, 100%)' }}>
                          {msg.text}
                          {msg.isFallback && (
                            <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
                               <Info size={12} className="text-primary" />
                               <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Safe Knowledge Hub Response</span>
                            </div>
                          )}
                       </div>
                       <span className={`text-[10px] font-bold text-slate-600 block px-4`}>
                          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                 <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center mr-4 border border-primary/20">
                    <Bot size={20} className="text-primary animate-bounce" />
                 </div>
                 <div className="bg-white/5 p-4 rounded-[1.5rem] rounded-tl-none border border-white/5">
                    <div className="flex gap-1">
                       <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                       <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                       <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                    </div>
                 </div>
              </motion.div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Input Area */}
          <div className="p-6 lg:p-8 bg-slate-950/40 border-t border-white/5 backdrop-blur-xl">
             <form onSubmit={handleSendMessage} className="relative group">
                <input 
                  type="text"
                  placeholder="Ask about registration, polling stations, or candidates..."
                  className="w-full bg-white/5 border border-white/10 focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all pr-16 pl-8 py-5 text-[15px] rounded-3xl outline-none text-white placeholder:text-slate-500"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isTyping}
                />
                <button 
                  type="submit" 
                  disabled={!input.trim() || isTyping} 
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-30"
                >
                  <Send size={20} className={isTyping ? 'animate-pulse' : ''} />
                </button>
             </form>
             <p className="mt-4 text-[10px] text-center text-slate-600 font-medium">
               Electra AI can provide general guidance but is not a substitute for official legal advice.
             </p>
          </div>
        </section>

        {/* Right Sidebar: ML Insights & Readiness */}
        <aside className="hidden xl:flex w-72 flex-col gap-6">
           <div className="glass-panel p-6 rounded-[2.5rem] border-primary/20 bg-gradient-to-b from-primary/10 to-transparent">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-primary mb-6 flex items-center gap-2">
                 <Gauge size={14} /> Readiness Meter
              </h3>
              
              <div className="relative flex flex-col items-center">
                <div className="relative w-36 h-36 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="72" cy="72" r="62" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
                      <motion.circle 
                        cx="72" cy="72" r="62" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="390" 
                        initial={{ strokeDashoffset: 390 }}
                        animate={{ strokeDashoffset: 390 - (390 * mlInsight.readinessScore) / 100 }}
                        className="text-primary"
                      />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-3xl font-black text-white">{Math.round(mlInsight.readinessScore)}%</span>
                      <span className="text-[9px] uppercase tracking-tighter text-slate-500 font-bold">Prepared</span>
                    </div>
                </div>
                
                <div className="mt-8 w-full space-y-4">
                   <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mb-1">Intent Category</p>
                      <p className="text-sm font-bold text-white">{mlInsight.category || 'Stable'}</p>
                   </div>
                   <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest mb-1">Sentiment Score</p>
                      <p className={`text-sm font-bold ${mlInsight.sentiment >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {mlInsight.sentiment > 0 ? 'Positive' : mlInsight.sentiment < 0 ? 'Anxious' : 'Neutral'}
                      </p>
                   </div>
                </div>
              </div>
           </div>

           <div className="glass-panel p-6 rounded-[2.5rem] border-white/5 flex-1">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6 flex items-center gap-2">
                 <Cpu size={14} /> System Logs
              </h3>
              <div className="space-y-4">
                 {[
                   'ML Classifiers Loaded',
                   'Bayes Inference Ready',
                   'Sentiment Hub Active',
                   'Microservices Synced'
                 ].map((log, i) => (
                   <div key={i} className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      <span className="text-[10px] font-medium text-slate-400">{log}</span>
                   </div>
                 ))}
              </div>
              <div className="mt-8 p-4 bg-primary/10 rounded-2xl border border-primary/20">
                 <p className="text-[11px] text-primary font-bold text-center leading-relaxed">
                   "Your participation is the heartbeat of democracy."
                 </p>
              </div>
           </div>
        </aside>
      </main>
    </div>
  );
}

export default Dashboard;

