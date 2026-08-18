import React, { useState, useEffect } from 'react';
import { X, Database, Search, Filter, ShieldAlert, ShieldCheck, Tag } from 'lucide-react';
import { CuratedReel, DomainCategory } from '../types.js';

interface CuratedBankModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CuratedBankModal: React.FC<CuratedBankModalProps> = ({ isOpen, onClose }) => {
  const [reels, setReels] = useState<CuratedReel[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    fetch('/api/curated-bank')
      .then((res) => res.json())
      .then((data) => {
        setReels(data.reels || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load curated reels:', err);
        setLoading(false);
      });
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = reels.filter((r) => {
    if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
    if (selectedType !== 'All' && r.content_type !== selectedType) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Curated Content Bank ({reels.length} Tech Reels)
              </h3>
              <p className="text-xs text-zinc-400">
                Precomputed 768-dim embeddings in Postgres with deliberate hype traps & deep-dives
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="p-4 bg-zinc-950/60 border-b border-zinc-800 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search title, description, keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-purple-500"
          >
            <option value="All">All Categories</option>
            {['AI', 'DSA', 'Java', 'HLD', 'Cybersecurity', 'Cloud', 'Hardware', 'Career'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-purple-500"
          >
            <option value="All">All Content Types</option>
            <option value="deep-dive">Deep Dive</option>
            <option value="explainer">Explainer</option>
            <option value="case-study">Case Study</option>
            <option value="tutorial">Tutorial</option>
            <option value="listicle">Listicle (Hype Trap)</option>
          </select>
        </div>

        {/* List of Reels */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {loading ? (
            <p className="text-zinc-500 italic py-10 text-center text-xs">
              Loading curated reels from database...
            </p>
          ) : filtered.length === 0 ? (
            <p className="text-zinc-500 italic py-10 text-center text-xs">
              No matching reels found for current filters.
            </p>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border transition-all ${
                  item.isHypeBait || item.content_type === 'listicle'
                    ? 'bg-rose-950/10 border-rose-500/20 hover:border-rose-500/40'
                    : 'bg-zinc-950 border-zinc-800/80 hover:border-purple-500/30'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded">
                      #{item.id}
                    </span>
                    <span className="text-xs font-bold text-white">{item.title}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.isHypeBait || item.content_type === 'listicle' ? (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 bg-rose-500/20 text-rose-300 rounded border border-rose-500/30">
                        <ShieldAlert className="w-3 h-3 text-rose-400" />
                        Hype Trap (Critic Target)
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20">
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        Substantive ({item.content_type})
                      </span>
                    )}

                    <span className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded">
                      {item.category}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded">
                      {item.difficulty}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed mb-2 font-normal">
                  {item.description}
                </p>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-zinc-500">
                  <span>Author: {item.author} • Likes: {item.likes} • Duration: {item.duration}s</span>
                  <div className="flex gap-1">
                    {item.tags.map((t, i) => (
                      <span key={i} className="text-[10px] bg-zinc-900 px-1.5 py-0.2 rounded text-zinc-400">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
