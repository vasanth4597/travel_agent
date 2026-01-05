import React, { useState, useRef, useEffect } from 'react';
import { Send, MapPin, Loader2, LayoutGrid, MessageSquare } from 'lucide-react';
import MessageBubble from './components/MessageBubble';
import ResultsPanel from './components/ResultsPanel';

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm your Travel Assistant. I can help you book flights, trains, and more. Where would you like to go?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeResults, setActiveResults] = useState([]); // Stores the latest transport options
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.content })
      });

      const data = await response.json();

      if (data.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);

        // Extract widget data to update the right panel
        const content = data.response;
        const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);

        // Also look for embedded raw JSON if markdown fails
        let foundData = null;
        if (jsonMatch) {
          try { foundData = JSON.parse(jsonMatch[1]); } catch (e) { }
        } else {
          const rawMatch = content.match(/{[\s\S]*"WIDGET_DATA"[\s\S]*}/);
          if (rawMatch) { try { foundData = JSON.parse(rawMatch[0]); } catch (e) { } }
        }

        if (foundData) {
          const widgets = foundData.WIDGET_DATA || foundData;
          if (Array.isArray(widgets)) {
            setActiveResults(widgets);
          }
        }

      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error." }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Network error. Please ensure backend is running." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBook = (id) => {
    const msg = `Book ticket ID: ${id}`;
    const userMsg = { role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg })
    })
      .then(res => res.json())
      .then(data => {
        if (data.response) {
          setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="h-screen w-full bg-gray-100 flex overflow-hidden">
      {/* Left Panel: Chat Interface */}
      <div className="w-full md:w-[400px] lg:w-[450px] flex flex-col bg-white border-r border-gray-200 shadow-xl z-20">
        {/* Header */}
        <div className="p-4 bg-white border-b border-gray-100 flex items-center gap-3 shadow-sm shrink-0">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <MessageSquare size={20} />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">Travel Assistant</h1>
            <p className="text-xs text-green-500 font-medium flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Online
            </p>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 scroll-smooth bg-gray-50/50" ref={scrollRef}>
          {messages.map((m, i) => (
            <MessageBubble key={i} role={m.role} content={m.content} onBook={handleBook} hideWidgets={true} />
          ))}
          {isLoading && (
            <div className="flex gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
                <Loader2 size={16} className="animate-spin" />
              </div>
              <div className="bg-white border border-gray-100 text-gray-400 p-3 rounded-2xl rounded-tl-none text-sm shadow-sm">
                Thinking...
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100 shrink-0">
          <div className="relative flex items-center">
            <input
              type="text"
              className="w-full bg-gray-50 text-gray-900 placeholder-gray-500 rounded-2xl py-3 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium border border-gray-200"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all shadow-md"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Right Panel: Results & Content */}
      <div className="flex-1 bg-gray-50 relative overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200 bg-white flex justify-between items-center shadow-sm z-10">
          <div className="flex items-center gap-2 text-gray-700">
            <LayoutGrid size={20} />
            <span className="font-semibold">Dashboard</span>
          </div>
          <div className="text-sm text-gray-500">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        <div className="flex-1 overflow-hidden relative">
          <ResultsPanel data={activeResults} onBook={handleBook} />
        </div>
      </div>
    </div>
  );
}

export default App;
