import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Send, User, MoreVertical, MessageSquare, Clock, CheckCircle, PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Messages = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const scrollRef = useRef();

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
     if (selectedChat) {
        fetchMessages(selectedChat.otherUser._id);
        const interval = setInterval(() => fetchMessages(selectedChat.otherUser._id), 5000);
        return () => clearInterval(interval);
     }
  }, [selectedChat]);

  useEffect(() => {
    if (scrollRef.current) {
       scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchConversations = async () => {
     try {
        const { data } = await axios.get('/api/messages/conversations');
        setConversations(data);
     } catch (err) {
        console.error("Failed to load conversations");
     }
  };

  const fetchMessages = async (userId) => {
     try {
        const { data } = await axios.get(`/api/messages/${userId}`);
        setMessages(data);
     } catch (err) { }
  };

  const fetchContacts = async () => {
     try {
        const { data } = await axios.get('/api/messages/contacts');
        setContacts(data);
     } catch (err) { }
  };

  const handleSend = async (e) => {
     e.preventDefault();
     if (!messageText.trim() || !selectedChat) return;

     try {
        const { data } = await axios.post('/api/messages', {
           receiverId: selectedChat.otherUser._id,
           content: messageText
        });
        setMessages([...messages, data]);
        setMessageText('');
        fetchConversations();
     } catch (err) {
        alert("Failed to send message");
     }
  };

  const startNewChat = (contact) => {
     const existing = conversations.find(c => c.otherUser._id === contact._id);
     if (existing) {
        setSelectedChat(existing);
     } else {
        setSelectedChat({ otherUser: contact, unreadCount: 0 });
        setMessages([]);
     }
     setShowNewChatModal(false);
  };

  const filteredConversations = conversations.filter(chat =>
    chat.otherUser.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-160px)] gap-6 overflow-hidden">
      {/* Sidebar - Contacts */}
      <div className="w-80 glass border border-white/5 rounded-[40px] flex flex-col overflow-hidden">
         <div className="p-6 border-b border-white/5">
            <h2 className="text-xl font-bold text-white mb-6">Messages 💬</h2>
            <div className="relative group">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400" />
               <input 
                 type="text" 
                 placeholder="Search contacts..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-blue-500/30 transition-all font-medium"
               />
            </div>
         </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {filteredConversations.length > 0 ? filteredConversations.map((chat) => (
              <button 
                key={chat.otherUser._id}
                onClick={() => setSelectedChat(chat)}
                className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all group ${
                  selectedChat?.otherUser?._id === chat.otherUser._id 
                  ? 'bg-blue-600/10 border border-blue-500/20' 
                  : 'hover:bg-white/[0.03] border border-transparent'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-slate-200 group-hover:scale-105 transition-transform">
                  {chat?.otherUser?.name?.[0]}
                </div>
                <div className="flex-1 text-left overflow-hidden">
                   <div className="flex justify-between items-center mb-1">
                      <h4 className="text-sm font-bold text-slate-100 truncate">{chat.otherUser.name}</h4>
                      <span className="text-[10px] text-slate-500 font-bold">{new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                   </div>
                   <p className="text-xs text-slate-500 truncate">{chat.lastMessage.content}</p>
                </div>
                {chat.unreadCount > 0 && <div className="w-5 h-5 flex items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-lg shadow-blue-500/50">{chat.unreadCount}</div>}
              </button>
            )) : (
               <div className="h-full flex flex-col items-center justify-center py-10 opacity-30">
                  <MessageSquare className="w-8 h-8 mb-2" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">No Conversations</p>
               </div>
            )}
         </div>
         
         <div className="p-6 border-t border-white/5">
            <button 
               onClick={() => { fetchContacts(); setShowNewChatModal(true); }}
               className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-xs font-bold text-white shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all"
            >
               <PlusCircle className="w-4 h-4" />
               New Message
            </button>
         </div>
      </div>

      {/* Main Chat Area */}
      {selectedChat ? (
        <div className="flex-1 glass border border-white/5 rounded-[40px] flex flex-col overflow-hidden">
           {/* Chat Header */}
           <div className="p-6 border-b border-white/5 flex items-center justify-between">
               <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white">
                     {selectedChat?.otherUser?.name?.[0]}
                  </div>
                  <div>
                     <h3 className="text-sm font-bold text-white uppercase tracking-wide">{selectedChat.otherUser.name}</h3>
                     <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest">{selectedChat.otherUser.role} • {selectedChat.otherUser.studentId || 'Faculty'}</p>
                  </div>
               </div>
              <MoreVertical className="w-5 h-5 text-slate-500 cursor-pointer" />
           </div>
            {/* Dynamic Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
               {messages.map((m) => (
                 <div key={m._id} className={`flex ${m.sender === user._id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] space-y-2`}>
                       <div className={`p-4 rounded-2xl text-sm shadow-xl ${
                         m.sender === user._id 
                         ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-500/10' 
                         : 'bg-slate-800 text-slate-200 rounded-tl-none border border-white/5'
                       }`}>
                          {m.content}
                       </div>
                       <p className={`text-[10px] font-bold text-slate-600 ${m.sender === user._id ? 'text-right' : 'text-left'}`}>
                         {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         {m.sender === user._id && <CheckCircle className={`w-3 h-3 inline ml-1 ${m.isRead ? 'text-blue-500' : 'text-slate-700'}`} />}
                       </p>
                    </div>
                 </div>
               ))}
               {messages.length === 0 && (
                  <div className="h-full flex flex-col items-center justify-center opacity-20">
                     <Clock className="w-12 h-12 mb-4" />
                     <p className="font-black uppercase tracking-widest">No previous correspondence</p>
                  </div>
               )}
            </div>

            {/* Input Area */}
            <div className="p-8 pt-4">
               <form onSubmit={handleSend} className="relative group">
                  <input 
                    type="text" 
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type your message here..." 
                    className="w-full h-14 bg-slate-900 border border-white/5 rounded-2xl pl-6 pr-24 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-all font-medium"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                     <button className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 group">
                        <Send className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                     </button>
                  </div>
               </form>
            </div>
        </div>
      ) : (
        <div className="flex-1 glass border border-white/5 rounded-[40px] flex flex-col items-center justify-center text-center p-20">
           <div className="w-24 h-24 bg-blue-600/10 rounded-[40px] flex items-center justify-center mb-8 border border-blue-500/20">
              <MessageSquare className="w-10 h-10 text-blue-400" />
           </div>
           <h3 className="text-2xl font-bold text-white mb-2">Connect Instantly</h3>
           <p className="text-slate-400 max-w-sm leading-relaxed font-medium">
             Select a lecturer or student from the sidebar to start a conversation about courses or assignments.
           </p>
        </div>
      )}
      {/* New Chat Modal */}
      <AnimatePresence>
        {showNewChatModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowNewChatModal(false)}
               className="absolute inset-0 bg-[#080b14]/90 backdrop-blur-md" 
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative glass-dark border border-white/10 rounded-[40px] w-full max-w-lg p-10 overflow-hidden shadow-2xl flex flex-col max-h-[80vh]"
             >
                <h3 className="text-xl font-bold text-white mb-6">Start New Conversation</h3>
                <div className="relative group mb-6">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400" />
                   <input 
                     type="text" 
                     placeholder="Search to start a new chat..." 
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     className="w-full bg-slate-900 border border-white/5 rounded-xl py-2 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-blue-500/30 transition-all font-medium"
                   />
                </div>
                <div className="overflow-y-auto space-y-3 custom-scrollbar">
                   {contacts
                     .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
                     .map(contact => (
                      <button 
                        key={contact._id}
                        onClick={() => startNewChat(contact)}
                        className="w-full p-4 bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 rounded-2xl flex items-center gap-4 transition-all"
                      >
                         <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold">
                            {contact.name[0]}
                         </div>
                         <div className="text-left">
                            <h4 className="text-sm font-bold text-white">{contact.name}</h4>
                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">{contact.role}</p>
                         </div>
                      </button>
                   ))}
                   {contacts.length === 0 && <p className="text-center text-slate-500 text-sm py-10">No contacts available to message.</p>}
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Messages;
