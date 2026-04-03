import { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import './App.css';

function App() {
  const [tickets, setTickets] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [latestResult, setLatestResult] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await fetch(`${API_URL}/tickets`);
      if (!response.ok) throw new Error('Failed to fetch tickets');
      const data = await response.json();
      setTickets(data);
    } catch (err) {
      console.error(err);
      setError('Could not load tickets. Please check server connection.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setError('');
    setLatestResult(null);

    try {
      const response = await fetch(`${API_URL}/tickets/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) throw new Error('Analysis failed');

      const data = await response.json();
      setLatestResult(data);
      setMessage('');
      fetchTickets();
    } catch (err) {
      console.error(err);
      setError('Failed to analyze ticket. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'P0': return 'bg-red-100 text-red-700 border-red-200';
      case 'P1': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'P2': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'P3': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Billing': return 'bg-blue-100 text-blue-700';
      case 'Technical': return 'bg-purple-100 text-purple-700';
      case 'Account': return 'bg-emerald-100 text-emerald-700';
      case 'Feature Request': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] font-sans antialiased selection:bg-blue-200 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight text-[#1D1D1F]">Support Triage</h1>
          <p className="text-[#86868B] text-lg max-w-xl mx-auto font-medium">
            AI-powered ticket analysis. Describe your issue below and we'll route it instantly.
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/20 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help you today?"
                className="w-full h-32 p-5 bg-[#F5F5F7] border-none rounded-2xl text-[17px] text-[#1D1D1F] placeholder-[#86868B] resize-none focus:ring-4 focus:ring-blue-500/20 focus:bg-white transition-all duration-300 outline-none shadow-inner"
                disabled={loading}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="text-sm text-red-500 font-medium">
                {error && <span className="flex items-center gap-1.5"><AlertCircle size={16} />{error}</span>}
              </div>
              <button
                type="submit"
                disabled={loading || !message.trim()}
                className="bg-[#0066CC] hover:bg-[#0055B3] text-white px-8 py-3 rounded-full font-medium text-[15px] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98] shadow-md flex items-center justify-center min-w-[140px]"
              >
                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Analyze Ticket'}
              </button>
            </div>
          </form>
        </div>

        {/* Latest Result Card */}
        {latestResult && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle2 className="text-[#0066CC] w-6 h-6" />
                <h3 className="text-xl font-semibold">Analysis Complete</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-semibold text-[#86868B] uppercase tracking-wider block mb-2">Category</span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(latestResult.category)}`}>
                      {latestResult.category}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[#86868B] uppercase tracking-wider block mb-2">Priority</span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(latestResult.priority)}`}>
                      {latestResult.priority}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-semibold text-[#86868B] uppercase tracking-wider block mb-2">Keywords Detected</span>
                    <div className="flex flex-wrap gap-2">
                      {latestResult.keywords && latestResult.keywords.length > 0 ? (
                        latestResult.keywords.map((kw, i) => (
                          <span key={i} className="px-3 py-1 bg-gray-100 text-[#1D1D1F] rounded-full text-sm">
                            {kw}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-[#86868B] italic">None detected</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[#86868B] uppercase tracking-wider block mb-2 flex justify-between">
                      Confidence <span>{Math.round(latestResult.confidence * 100)}%</span>
                    </span>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-[#0066CC] h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${latestResult.confidence * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Ticket List */}
        {tickets.length > 0 && (
          <div className="space-y-6 pt-8">
            <h2 className="text-2xl font-semibold tracking-tight px-2">Recent Tickets</h2>
            <div className="grid gap-4">
              {tickets.map((ticket) => (
                <div 
                  key={ticket.id} 
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
                >
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <p className="text-[15px] leading-relaxed text-[#1D1D1F] line-clamp-2 flex-1">
                      "{ticket.message}"
                    </p>
                    <span className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${getCategoryColor(ticket.category)}`}>
                      {ticket.category}
                    </span>
                    <span className="text-xs text-[#86868B]">
                      {new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;