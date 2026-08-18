import React, { useState } from 'react';
import { X, PlusCircle, Sparkles } from 'lucide-react';
import { WatchedReelInput, ReelFormat } from '../types.js';

interface CustomReelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reel: WatchedReelInput) => void;
}

export const CustomReelModal: React.FC<CustomReelModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState<string>('');
  const [creator, setCreator] = useState<string>('@student_coder');
  const [caption, setCaption] = useState<string>('');
  const [format, setFormat] = useState<ReelFormat>('meme');
  const [tagsInput, setTagsInput] = useState<string>('Tech, Coding');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onSubmit({
      title: title.trim(),
      creator: creator.trim(),
      caption: caption.trim(),
      format,
      tags,
      duration: 30,
      watchPct: 1.0,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Test Custom Watched Reel
              </h3>
              <p className="text-[11px] text-zinc-400">
                Input any custom reel to run through the 5-stage inference pipeline
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="text-zinc-300 font-semibold block mb-1">
              Reel Title <span className="text-purple-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. React Server Components vs Traditional SSR in Next.js 15"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-300 font-semibold block mb-1">Creator Handle</label>
              <input
                type="text"
                placeholder="@handle"
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="text-zinc-300 font-semibold block mb-1">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as ReelFormat)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-300 focus:outline-none focus:border-purple-500"
              >
                <option value="meme">Meme</option>
                <option value="tutorial">Tutorial</option>
                <option value="lifestyle">Lifestyle / Vlog</option>
                <option value="news">Tech News</option>
                <option value="interview_humor">Interview Humor</option>
                <option value="entertainment">Entertainment</option>
                <option value="review">Hardware Review</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-zinc-300 font-semibold block mb-1">Caption / Transcript Snippet</label>
            <textarea
              rows={2}
              placeholder="e.g. Explaining streaming boundaries, hydration mismatches, and why server actions simplify mutations."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-zinc-300 font-semibold block mb-1">Tags (Comma-separated)</label>
            <input
              type="text"
              placeholder="React, Nextjs, FullStack, WebDev"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg font-bold shadow-md shadow-purple-900/30 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Analyze & Recommend</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
