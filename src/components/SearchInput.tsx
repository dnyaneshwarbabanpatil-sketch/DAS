import React, { useState, useEffect, useRef } from 'react';
import { Search, Mic, X, TrendingUp, History, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface SearchInputProps {
  query: string;
  onQueryChange: (q: string) => void;
  onSearch: (query: string) => void;
  suggestions: string[];
  history: string[];
  trending: string[];
  isLoadingSuggestions?: boolean;
}

export function SearchInput({ query, onQueryChange, onSearch, suggestions, history, trending, isLoadingSuggestions }: SearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setIsFocused(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className={cn(
          "relative flex items-center w-full px-5 py-3 transition-all duration-200 bg-white border rounded-full shadow-sm dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:shadow-md",
          isFocused && "shadow-lg border-transparent ring-1 ring-blue-500/50"
        )}
      >
        <Search className="w-5 h-5 mr-3 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search DAS or type a URL"
          className="flex-1 text-lg bg-transparent outline-none text-zinc-900 dark:text-zinc-100 placeholder-zinc-400"
        />
        <div className="flex items-center gap-3">
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="w-5 h-5 text-zinc-400" />
            </button>
          )}
          <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800" />
          <button type="button" className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <Mic className="w-5 h-5 text-blue-500" />
          </button>
        </div>
      </form>

      <AnimatePresence>
        {isFocused && (query.trim() || history.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-0 right-0 z-50 p-4 mt-2 bg-white border border-t-0 rounded-2xl shadow-xl dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 overflow-hidden"
          >
            {/* History Section */}
            {!query && history.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider px-2">
                  <History className="w-3 h-3" />
                  Recent Searches
                </div>
                {history.map((item, idx) => (
                  <button
                    key={`hist-${idx}`}
                    onClick={() => { onQueryChange(item); onSearch(item); setIsFocused(false); }}
                    className="flex items-center w-full px-3 py-2 text-left rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                  >
                    <History className="w-4 h-4 mr-3 text-zinc-400" />
                    {item}
                  </button>
                ))}
              </div>
            )}

            {/* Suggestions/AI Section */}
            {query && (
              <div>
                <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider px-2">
                  <Sparkles className="w-3 h-3 text-purple-500" />
                  AI Suggestions
                </div>
                {isLoadingSuggestions ? (
                  <div className="px-3 py-2 text-sm text-zinc-400 animate-pulse">Thinking...</div>
                ) : suggestions.length > 0 ? (
                  suggestions.map((item, idx) => (
                    <button
                      key={`sug-${idx}`}
                      onClick={() => { onQueryChange(item); onSearch(item); setIsFocused(false); }}
                      className="flex items-center w-full px-3 py-2 text-left rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                    >
                      <Search className="w-4 h-4 mr-3 text-zinc-400" />
                      {item}
                    </button>
                  ))
                ) : (
                  <div className="px-3 py-2 text-sm text-zinc-400">No suggestions</div>
                )}
              </div>
            )}

            {/* Trending Section */}
            {!query && trending.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider px-2">
                  <TrendingUp className="w-3 h-3 text-red-500" />
                  Trending Now
                </div>
                {trending.map((item, idx) => (
                  <button
                    key={`trend-${idx}`}
                    onClick={() => { onQueryChange(item); onSearch(item); setIsFocused(false); }}
                    className="flex items-center w-full px-3 py-2 text-left rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                  >
                    <TrendingUp className="w-4 h-4 mr-3 text-zinc-400" />
                    {item}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
