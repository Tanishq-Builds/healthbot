import React, { useState, useRef, useEffect } from 'react';
import API from '../api';
import { Send, Loader2, MessageSquare, ShieldAlert, Sparkles, User } from 'lucide-react';

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const userId = localStorage.getItem('userId');
  const username = localStorage.getItem('username') || 'User';
  const age = localStorage.getItem('age');
  const healthConditions = localStorage.getItem('healthConditions');

  const suggestions = [
    "What are common migraine triggers?",
    "What is the difference between a cold and flu?",
    "Suggest self-care steps for mild back pain",
    "When should I see a doctor for chest pain?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Fetch chat history on component mount
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await API.get(`/api/chat/history/${userId}`);
        if (response.data.success) {
          const historyMessages = response.data.data.map(msg => ({
            type: msg.sender, // 'user' or 'ai'
            text: msg.text,
            timestamp: new Date(msg.timestamp)
          }));
          setMessages(historyMessages);
        }
      } catch (error) {
        console.error("Failed to load chat history", error);
      }
    };

    if (userId) {
      fetchHistory();
    }
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessage = async (messageText = input) => {
    const textToSend = messageText.trim();
    if (!textToSend) return;

    const userMessage = { type: 'user', text: textToSend, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    
    // Clear input if sent from input field
    if (messageText === input) {
      setInput('');
    }
    
    setLoading(true);

    try {
      const response = await API.post('/api/chat', {
        user_id: userId,
        message: textToSend
      });

      const aiMessage = {
        type: 'ai',
        text: response.data.response,
        timestamp: new Date(response.data.timestamp)
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage = {
        type: 'error',
        text: 'Failed to connect to the assistant. Please verify the backend is running.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  // Helper to parse message text and render simple bold/paragraph/list items
  const renderMessageContent = (text) => {
    return text.split('\n').map((line, idx) => {
      let content = line;
      let classes = "mb-1 text-sm leading-relaxed";

      // Match markdown bold (**text**)
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = boldRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          parts.push(content.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="font-extrabold text-slate-900">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      
      if (lastIndex < content.length) {
        parts.push(content.substring(lastIndex));
      }

      // Check if it's a list item
      if (line.trim().startsWith('-') || line.trim().startsWith('*') || /^\d+\./.test(line.trim())) {
        classes += " pl-4 list-item list-none relative before:content-['•'] before:absolute before:left-1 before:text-sky-500 before:font-bold";
        // remove bullet chars
        const cleanedParts = parts.length > 0 ? parts : [content];
        if (typeof cleanedParts[0] === 'string') {
          cleanedParts[0] = cleanedParts[0].replace(/^[-*\d.]+\s*/, '');
        }
        return <p key={idx} className={classes}>{cleanedParts}</p>;
      }

      return <p key={idx} className={classes}>{parts.length > 0 ? parts : content}</p>;
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] md:h-[calc(100vh-64px)] max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200/60 shadow-lg overflow-hidden relative">
      
      {/* Chat header */}
      <div className="p-4 md:p-6 bg-gradient-to-r from-sky-500 to-blue-600 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold">HealthBot AI Assistant</h1>
            <p className="text-xs text-sky-100 font-medium">Empathetic 24/7 Wellness Companion</p>
          </div>
        </div>

        {/* User Context Info Badge */}
        {(age || healthConditions) && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/10 border border-white/10 rounded-xl text-xs font-semibold">
            <User className="w-3.5 h-3.5" />
            <span>Age: {age || 'N/A'}</span>
            <span className="w-1 h-1 rounded-full bg-sky-200"></span>
            <span className="truncate max-w-[150px]">Cond: {healthConditions || 'None'}</span>
          </div>
        )}
      </div>

      {/* Warning/Disclaimer bar */}
      <div className="px-6 py-2.5 bg-amber-50 border-b border-amber-100 text-amber-800 text-[11px] font-semibold flex items-center gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
        <span>HealthBot Pro is an AI assistant, not a doctor. Always consult a healthcare professional for serious symptoms or medical decisions.</span>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-50/50">
        
        {/* Empty state welcome card */}
        {messages.length === 0 && (
          <div className="max-w-2xl mx-auto text-center mt-6 md:mt-12 p-8 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="inline-flex p-3.5 bg-gradient-to-tr from-sky-400 to-blue-500 rounded-2xl text-white mb-4">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Hello, {username}!</h2>
            <p className="text-slate-500 text-sm mt-1.5 max-w-md mx-auto">
              How are you feeling today? Ask any questions regarding symptoms, medication, or general fitness/wellness guidelines.
            </p>
            
            {/* Quick Suggestions Chips */}
            <div className="mt-8">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5">Suggested Questions</h3>
              <div className="flex flex-wrap gap-2 justify-center">
                {suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => sendMessage(sug)}
                    className="px-4 py-2 text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-100/50 rounded-xl transition duration-200 text-left sm:text-center"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Message bubbles */}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-end gap-2.5 ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {/* AI Avatar */}
            {msg.type !== 'user' && (
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-sm shadow-blue-500/10 shrink-0">
                AI
              </div>
            )}

            <div
              className={`max-w-xl px-4 py-3 rounded-2xl shadow-sm border ${
                msg.type === 'user'
                  ? 'bg-gradient-to-r from-sky-500 to-blue-600 border-sky-400 text-white rounded-br-none'
                  : msg.type === 'error'
                  ? 'bg-rose-50 border-rose-100 text-rose-700 rounded-bl-none'
                  : 'bg-white border-slate-200/60 text-slate-800 rounded-bl-none'
              }`}
            >
              {msg.type === 'user' ? (
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="space-y-1">
                  {renderMessageContent(msg.text)}
                </div>
              )}
              
              <div className={`text-[10px] text-right mt-1.5 font-medium ${
                msg.type === 'user' ? 'text-sky-200' : 'text-slate-400'
              }`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>
        ))}

        {/* Loading Spinner bubble */}
        {loading && (
          <div className="flex justify-start items-end gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
              AI
            </div>
            <div className="bg-white border border-slate-200/60 p-3.5 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-sky-500" />
              <span className="text-xs text-slate-500 font-medium">Formulating guidance...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Field */}
      <div className="border-t border-slate-200/80 p-4 bg-white">
        <div className="flex gap-2.5 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Describe your health question..."
            disabled={loading}
            className="flex-1 border border-slate-200 bg-slate-50/50 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white text-slate-800 placeholder-slate-400 text-sm font-medium transition"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 disabled:from-slate-200 disabled:to-slate-300 disabled:text-slate-400 text-white p-3.5 rounded-xl font-bold shadow-md shadow-blue-500/10 transition-all flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
