
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { useStore } from '../context/StoreContext';

const AIAssistant: React.FC = () => {
  const { products, sales, customers } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([
    { role: 'model', text: "Namaste! I am your Prabhudas Jewelers AI Advisor. How can I help you optimize your business today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const generateContext = () => {
    const lowStock = products.filter(p => p.stock <= 5).map(p => p.name).join(', ');
    const topSales = sales.slice(0, 3).map(s => `₹${s.grandTotal} to ${s.customerName}`).join('; ');
    return `Current Store Stats:
    - Total Products: ${products.length}
    - Low Stock Items: ${lowStock || 'None'}
    - Total Customers: ${customers.length}
    - Recent Sales: ${topSales}
    - Total Revenue: ₹${sales.reduce((a, b) => a + b.grandTotal, 0).toLocaleString()}
    
    Act as a luxury jewelry business expert. Keep responses professional, helpful, and concise.`;
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          { role: 'user', parts: [{ text: generateContext() }] },
          ...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: "You are the official AI Business Advisor for Prabhudas Jewelers. You provide data-driven insights on inventory, sales trends, and customer engagement. You are knowledgeable about gold, silver, and precious stones.",
          temperature: 0.7,
        }
      });

      const aiText = response.text || "I apologize, I'm having trouble connecting to my knowledge base right now.";
      setMessages(prev => [...prev, { role: 'model', text: aiText }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "I encountered an error. Please check your connection." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 luxury-bg-gold text-white rounded-full shadow-2xl z-50 flex items-center justify-center hover:scale-110 active:scale-95 transition-all animate-pulse"
      >
        <i className={`fa-solid ${isOpen ? 'fa-xmark' : 'fa-sparkles'} text-xl`}></i>
      </button>

      {/* Chat Interface */}
      <div className={`fixed bottom-24 right-6 w-80 md:w-96 bg-white rounded-2xl shadow-2xl z-50 overflow-hidden border border-slate-200 transition-all duration-300 transform ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'}`}>
        <div className="luxury-bg-gold p-4 text-white flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <i className="fa-solid fa-robot"></i>
          </div>
          <div>
            <h4 className="font-bold text-sm">Gemini AI Advisor</h4>
            <p className="text-[10px] opacity-80">Prabhudas Digital Intelligence</p>
          </div>
        </div>

        <div ref={scrollRef} className="h-96 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-amber-600 text-white rounded-tr-none' : 'bg-white text-slate-700 shadow-sm border border-slate-100 rounded-tl-none'}`}>
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 rounded-tl-none flex gap-1">
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-slate-100">
          <div className="flex gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
            {['Stock check', 'Sales advice', 'Gold trends'].map(tag => (
              <button 
                key={tag} 
                onClick={() => setInput(tag)}
                className="whitespace-nowrap px-3 py-1 bg-slate-100 text-[10px] font-bold text-slate-500 rounded-full hover:bg-amber-50 hover:text-amber-700 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Ask anything..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-amber-500"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              className="w-10 h-10 luxury-bg-gold text-white rounded-xl flex items-center justify-center hover:opacity-90 active:scale-95"
            >
              <i className="fa-solid fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AIAssistant;
