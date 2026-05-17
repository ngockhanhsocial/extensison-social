/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, Globe, Activity, List, Plus, Search, ExternalLink, Download, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BlockedSite {
  id: string;
  url: string;
  reason: string;
  timestamp: string;
  aiDetected: boolean;
}

interface AnalysisResult {
  isGame: boolean;
  confidence: number;
  explanation: string;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'blocklist' | 'ai-check'>('dashboard');
  const [blockedSites, setBlockedSites] = useState<BlockedSite[]>([]);
  const [checkUrl, setCheckUrl] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [newUrl, setNewUrl] = useState('');

  useEffect(() => {
    fetchBlockedSites();
  }, []);

  const fetchBlockedSites = async () => {
    try {
      const res = await fetch('/api/blocked-sites');
      const data = await res.json();
      setBlockedSites(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAnalyze = async () => {
    if (!checkUrl) return;
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: checkUrl }),
      });
      const data = await res.json();
      setAnalysis(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddBlock = async (url: string = newUrl) => {
    if (!url) return;
    try {
      await fetch('/api/block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      setNewUrl('');
      fetchBlockedSites();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F1F3] text-[#141414] font-sans selection:bg-[#141414] selection:text-white">
      {/* Header */}
      <nav className="border-b border-[#141414] bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-[#141414] p-2 rounded">
            <Shield className="text-white w-5 h-5" />
          </div>
          <h1 className="font-mono text-xl font-bold tracking-tighter uppercase italic">AI Guard</h1>
        </div>
        
        <div className="flex items-center gap-2 bg-[#E4E3E0] p-1 rounded-md">
          <TabButton 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<Activity size={16} />}
            label="Dashboard"
          />
          <TabButton 
            active={activeTab === 'blocklist'} 
            onClick={() => setActiveTab('blocklist')} 
            icon={<List size={16} />}
            label="Blocklist"
          />
          <TabButton 
            active={activeTab === 'ai-check'} 
            onClick={() => setActiveTab('ai-check')} 
            icon={<Search size={16} />}
            label="AI Inspector"
          />
        </div>

        <button className="flex items-center gap-2 bg-[#141414] text-white px-4 py-2 rounded-md hover:opacity-90 transition-opacity">
          <Download size={18} />
          <span className="text-sm font-medium">Export Extension ZIP</span>
        </button>
      </nav>

      <main className="max-w-6xl mx-auto p-8">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard label="Sites Blocked" value={blockedSites.length.toString()} sub="Last 24 hours: +3" />
                <StatCard label="AI Detection Score" value="98.2%" sub="Based on 452 scans" />
                <StatCard label="System Status" value="ACTIVE" sub="AI Engine: V3-Flash" color="text-green-600" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-[#141414] p-6 rounded-lg">
                  <h3 className="font-mono text-xs uppercase opacity-50 mb-4">Live Activity</h3>
                  <div className="space-y-4">
                    {blockedSites.slice(0, 5).map(site => (
                      <div key={site.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                        <div className="flex items-center gap-3">
                          <Globe size={16} className="opacity-50" />
                          <div>
                            <p className="text-sm font-medium">{site.url}</p>
                            <p className="text-[10px] opacity-50 uppercase">{new Date(site.timestamp).toLocaleTimeString()}</p>
                          </div>
                        </div>
                        {site.aiDetected && (
                          <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded border border-red-100 font-bold">AI BLOCKED</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-[#141414] p-6 rounded-lg flex flex-col justify-between">
                  <div>
                    <h3 className="font-mono text-xs uppercase opacity-50 mb-4">Quick Block</h3>
                    <p className="text-sm opacity-70 mb-6">Thêm thủ công các trang web vào danh sách đen của hệ thống.</p>
                    <div className="space-y-4">
                      <div className="relative">
                        <input 
                          type="text" 
                          placeholder="domain.com"
                          className="w-full bg-[#E4E3E0] border-none px-4 py-3 rounded-md text-sm outline-none focus:ring-1 focus:ring-[#141414]"
                          value={newUrl}
                          onChange={(e) => setNewUrl(e.target.value)}
                        />
                      </div>
                      <button 
                        onClick={() => handleAddBlock()}
                        className="w-full bg-[#141414] text-white py-3 rounded-md font-medium text-sm flex items-center justify-center gap-2"
                      >
                        <Plus size={18} /> Block Site
                      </button>
                    </div>
                  </div>
                  <div className="mt-6 pt-6 border-t border-gray-100 flex items-center gap-2 text-[#141414] opacity-50 italic text-xs">
                    <Info size={14} />
                    <span>Hệ thống AI sẽ tự động phân tích nếu URL chưa có trong danh sách.</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'blocklist' && (
            <motion.div 
              key="blocklist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border border-[#141414] overflow-hidden rounded-lg shadow-sm"
            >
              <div className="p-6 border-b border-[#141414] flex justify-between items-center">
                <h3 className="font-mono text-xs uppercase font-bold">Current Blocklist</h3>
                <span className="text-xs opacity-50 font-mono">{blockedSites.length} Entries</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#E4E3E0]">
                    <tr>
                      <th className="px-6 py-3 font-mono text-[10px] uppercase opacity-50">Target Domain</th>
                      <th className="px-6 py-3 font-mono text-[10px] uppercase opacity-50">Method</th>
                      <th className="px-6 py-3 font-mono text-[10px] uppercase opacity-50">Timestamp</th>
                      <th className="px-6 py-3 font-mono text-[10px] uppercase opacity-50 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blockedSites.map(site => (
                      <tr key={site.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50 group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-sm">{site.url}</span>
                            <ExternalLink size={12} className="opacity-0 group-hover:opacity-30" />
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {site.aiDetected ? (
                            <span className="flex items-center gap-1.5 text-xs text-red-600 font-bold uppercase tracking-tight">
                              <ShieldAlert size={14} /> Artificial Intelligence
                            </span>
                          ) : (
                            <span className="text-xs text-blue-600 uppercase font-bold tracking-tight">Manual Entry</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-xs opacity-50 font-mono italic">
                          {new Date(site.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-[10px] uppercase font-bold text-red-600 opacity-30 hover:opacity-100 transition-opacity">Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'ai-check' && (
            <motion.div 
              key="ai-check"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="text-center space-y-2 mb-8">
                <h2 className="text-3xl font-bold tracking-tighter">AI Inspection Unit</h2>
                <p className="opacity-50 text-sm">Nhập URL để yêu cầu Gemini phân tích nội dung chuyên sâu.</p>
              </div>

              <div className="bg-white border border-[#141414] p-8 rounded-lg shadow-sm space-y-6">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="https://example.com"
                    className="flex-1 bg-[#E4E3E0] border-none px-4 py-4 rounded-md text-sm outline-none focus:ring-1 focus:ring-[#141414]"
                    value={checkUrl}
                    onChange={(e) => setCheckUrl(e.target.value)}
                  />
                  <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="bg-[#141414] text-white px-8 rounded-md font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isAnalyzing ? "Scanning..." : "Inspect API"}
                  </button>
                </div>

                {analysis && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-6 rounded border ${analysis.isGame ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className={`font-bold ${analysis.isGame ? 'text-red-700' : 'text-green-700'}`}>
                          {analysis.isGame ? 'Phát hiện Nội dung Game' : 'Trang web Bình thường'}
                        </h4>
                        <p className="text-xs opacity-60 uppercase font-mono">Confidence: {(analysis.confidence * 100).toFixed(1)}%</p>
                      </div>
                      <ShieldAlert className={analysis.isGame ? 'text-red-500' : 'text-green-500'} />
                    </div>
                    <p className="text-sm opacity-80 leading-relaxed mb-6 italic">"{analysis.explanation}"</p>
                    
                    {analysis.isGame && (
                      <button 
                        onClick={() => handleAddBlock(checkUrl)}
                        className="w-full bg-red-600 text-white py-2 rounded-md text-xs font-bold uppercase tracking-widest hover:bg-red-700 transition-colors"
                      >
                        Add to permanent blocklist
                      </button>
                    )}
                  </motion.div>
                )}
              </div>

              <div className="bg-[#141414] text-white p-6 rounded-lg">
                <h5 className="font-mono text-[10px] uppercase opacity-50 mb-4">Technical Logs</h5>
                <div className="font-mono text-[11px] space-y-1 opacity-80">
                  <p>&gt; Connection established to Gemini-3-Flash</p>
                  <p>&gt; Waiting for URL input payload...</p>
                  {isAnalyzing && <p className="animate-pulse">&gt; Processing site tokens via neural networks...</p>}
                  {analysis && <p>&gt; Analysis complete. Decision: {analysis.isGame ? 'BLOCKED' : 'PASSED'}</p>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Instruction */}
      <div className="fixed bottom-6 right-6">
        <div className="bg-white border border-[#141414] p-4 rounded-lg shadow-xl max-w-xs">
          <p className="text-[10px] uppercase font-bold opacity-30 mb-2">How to install Extension</p>
          <ol className="text-xs space-y-2 list-decimal list-inside opacity-70">
            <li>Nhấn <b>Export ZIP</b> ở góc trên bên phải</li>
            <li>Giải nén file và vào <code>chrome://extensions</code></li>
            <li>Bật <b>Developer Mode</b></li>
            <li>Chọn <b>Load unpacked</b> và trỏ vào thư mục extension</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
        active 
          ? 'bg-white text-[#141414] shadow-sm' 
          : 'text-[#141414] opacity-50 hover:opacity-80'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ label, value, sub, color = "text-[#141414]" }: { label: string; value: string; sub: string; color?: string }) {
  return (
    <div className="bg-white border border-[#141414] p-6 rounded-lg">
      <p className="font-mono text-[10px] uppercase opacity-50 mb-1">{label}</p>
      <h2 className={`text-4xl font-bold tracking-tighter ${color}`}>{value}</h2>
      <p className="text-[10px] opacity-40 mt-2 italic">{sub}</p>
    </div>
  );
}
