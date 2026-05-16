import { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchInput } from './components/SearchInput';
import { ImageGrid } from './components/ImageGrid';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth, handleFirestoreError, OperationType } from './lib/firebase';
import { collection, addDoc, query, where, orderBy, limit, getDocs, serverTimestamp, doc, setDoc, updateDoc, increment, onSnapshot } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Search, Image as ImageIcon, Video, MapPin, Newspaper, MoreVertical } from 'lucide-react';
import { cn } from './lib/utils';

type SearchTab = 'web' | 'images' | 'videos' | 'news' | 'maps';

interface SearchResult {
  id: string;
  url: string;
  title: string;
  source: string;
  width: number;
  height: number;
}

export default function App() {
  const [user] = useAuthState(auth);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [trending, setTrending] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<SearchTab>('web');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isFetchingResults, setIsFetchingResults] = useState(false);

  // Fetch History
  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }

    const historyPath = 'history';
    const q = query(
      collection(db, historyPath),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    getDocs(q).then(snapshot => {
      const h = snapshot.docs.map(doc => doc.data().query);
      setHistory([...new Set(h)]);
    }).catch(err => {
      handleFirestoreError(err, OperationType.GET, historyPath);
    });
  }, [user]);

  // Fetch Trending (Real-time)
  useEffect(() => {
    const trendingPath = 'trending';
    const q = query(
      collection(db, trendingPath),
      orderBy('count', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const t = snapshot.docs.map(doc => doc.data().query);
      setTrending(t.length > 0 ? t : ['AI Search', 'DAS Future', 'Quantum Computing', 'Space Exploration']);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, trendingPath);
    });

    return () => unsubscribe();
  }, []);

  // Suggestion logic
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchQuery.length > 1) {
        setIsLoadingSuggestions(true);
        try {
          const res = await fetch('/api/suggestions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: searchQuery }),
          });
          const data = await res.json();
          setSuggestions(data.suggestions || []);
        } catch (error) {
          console.error("Suggestion error:", error);
        } finally {
          setIsLoadingSuggestions(false);
        }
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearch = useCallback(async (q: string, tab: SearchTab = activeTab) => {
    if (!q.trim()) return;
    console.log("Searching for:", q, "in", tab);
    
    setSearchQuery(q);
    setActiveTab(tab);
    setIsSearching(true);
    setIsFetchingResults(true);

    // Mock result generation based on query
    // In a real app, this would call a search API
    const mockResults: SearchResult[] = Array.from({ length: 12 }).map((_, i) => {
      const id = Math.random().toString(36).substring(7);
      const keywords = q.split(' ').join(',');
      return {
        id,
        url: `https://picsum.photos/seed/${id}/600/600`,
        title: `${q} - Result ${i + 1} for your exploration`,
        source: ['Unsplash', 'Pexels', 'Pixabay', 'DAS Internal', 'World Press'][Math.floor(Math.random() * 5)],
        width: 1920,
        height: 1080
      };
    });

    setSearchResults(mockResults);
    setTimeout(() => setIsFetchingResults(false), 800);

    if (user) {
      const historyPath = 'history';
      const trendingPath = 'trending';
      try {
        await addDoc(collection(db, historyPath), {
          userId: user.uid,
          query: q,
          timestamp: serverTimestamp(),
          type: tab
        });
        
        const trendingRef = doc(db, trendingPath, q.toLowerCase().replace(/\s+/g, '-'));
        try {
          // Check if doc exists first for cleaner update/set logic
          await updateDoc(trendingRef, {
            count: increment(1),
            lastUpdated: serverTimestamp()
          });
        } catch (e: any) {
          // If it doesn't exist, set it
          if (e.code === 'not-found') {
            await setDoc(trendingRef, {
              query: q,
              count: 1,
              lastUpdated: serverTimestamp()
            });
          } else {
            handleFirestoreError(e, OperationType.WRITE, trendingPath);
          }
        }
        
        setHistory(prev => [q, ...prev.filter(i => i !== q)].slice(0, 5));
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, historyPath);
      }
    }
  }, [user, activeTab]);

  const tabs = [
    { id: 'web', label: 'All', icon: Search },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'videos', label: 'Videos', icon: Video },
    { id: 'maps', label: 'Maps', icon: MapPin },
    { id: 'news', label: 'News', icon: Newspaper },
    { id: 'more', label: 'More', icon: MoreVertical },
  ] as const;

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-zinc-950 transition-colors duration-300">
      <Navbar />
      
      <AnimatePresence mode="wait">
        {!isSearching ? (
          <motion.main
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 flex flex-col items-center justify-center -mt-20 px-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="mb-8"
            >
              {/* Logo Section */}
              <div className="flex flex-col items-center group cursor-pointer" onClick={() => setIsSearching(false)}>
                <h1 className="text-7xl sm:text-9xl font-bold tracking-tighter text-blue-600 select-none animate-pulse">
                  DAS
                </h1>
                <span className="mt-[-1rem] text-sm font-bold tracking-[0.5em] text-zinc-400 dark:text-zinc-600 uppercase">
                  Omniscient
                </span>
              </div>
            </motion.div>

            <div className="w-full max-w-2xl px-4">
              <SearchInput 
                query={searchQuery}
                onQueryChange={(q) => setSearchQuery(q)}
                onSearch={(q) => handleSearch(q, 'web')}
                suggestions={suggestions}
                history={history}
                trending={trending}
                isLoadingSuggestions={isLoadingSuggestions}
              />
              
              <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
                <button 
                  onClick={() => handleSearch(searchQuery, 'web')}
                  className="px-6 py-2 text-sm font-medium transition-all bg-zinc-50 border border-zinc-200 rounded-md hover:shadow-sm hover:border-zinc-300 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700"
                >
                  DAS Search
                </button>
                <button 
                  className="px-6 py-2 text-sm font-medium transition-all bg-zinc-50 border border-zinc-200 rounded-md hover:shadow-sm hover:border-zinc-300 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700"
                >
                  I'm Feeling Lucky
                </button>
              </div>

              <div className="flex items-center justify-center mt-8 text-sm text-zinc-600 dark:text-zinc-400">
                <span>DAS offered in: </span>
                <div className="flex gap-2 ml-2">
                  {['English', 'Hindi', 'Marathi', 'German', 'AI'].map(lang => (
                    <a key={lang} href="#" className="text-blue-600 hover:underline">{lang}</a>
                  ))}
                </div>
              </div>
            </div>

            {/* Feature Teasers */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 max-w-3xl w-full px-4">
              {[
                { label: 'Web', id: 'web', icon: '🌐' },
                { label: 'Images', id: 'images', icon: '🖼️' },
                { label: 'Videos', id: 'videos', icon: '🎥' },
                { label: 'Maps', id: 'maps', icon: '📍' }
              ].map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * idx }}
                  onClick={() => handleSearch(searchQuery || 'trending', item.id as SearchTab)}
                  className="p-4 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl flex flex-col items-center gap-2 hover:shadow-lg transition-all cursor-pointer group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{item.icon}</span>
                  <span className="text-sm font-medium dark:text-zinc-300">{item.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.main>
        ) : (
          <motion.main
            key="results"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 flex flex-col"
          >
            {/* Results Header */}
            <div className="sticky top-0 z-40 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-4 pt-4">
              <div className="flex flex-col md:flex-row md:items-center gap-4 max-w-7xl mx-auto pb-4">
                <div className="flex items-center gap-4">
                  <h2 
                    onClick={() => setIsSearching(false)}
                    className="text-2xl font-bold text-blue-600 cursor-pointer select-none"
                  >
                    DAS
                  </h2>
                  <div className="flex-1 md:w-[600px]">
                    <SearchInput 
                      query={searchQuery}
                      onQueryChange={(q) => setSearchQuery(q)}
                      onSearch={(q) => handleSearch(q, activeTab)}
                      suggestions={suggestions}
                      history={history}
                      trending={trending}
                      isLoadingSuggestions={isLoadingSuggestions}
                    />
                  </div>
                </div>
              </div>

              {/* Tabs Bar */}
              <div className="flex items-center gap-6 max-w-7xl mx-auto px-4 overflow-x-auto no-scrollbar">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleSearch(searchQuery, tab.id as SearchTab)}
                    className={cn(
                      "flex items-center gap-2 pb-3 text-sm font-medium transition-all relative whitespace-nowrap",
                      activeTab === tab.id 
                        ? "text-blue-600" 
                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                    )}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.div 
                        layoutId="activeTabUnderline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Content */}
            <div className="max-w-7xl mx-auto w-full flex-1">
              {activeTab === 'images' ? (
                <ImageGrid results={searchResults} isLoading={isFetchingResults} />
              ) : (
                <div className="p-8">
                  <div className="text-zinc-500 text-sm mb-6">About {searchResults.length * 1243} results (0.42 seconds)</div>
                  <div className="flex flex-col gap-8 max-w-2xl px-2">
                    {searchResults.map((res, i) => (
                      <div key={res.id} className="group">
                        <div className="text-sm text-zinc-500 dark:text-zinc-400 mb-1 flex items-center gap-1">
                          {res.source} <span className="text-xs">›</span> search › {res.id}
                        </div>
                        <h3 className="text-xl text-blue-800 dark:text-blue-400 group-hover:underline cursor-pointer mb-2">
                          {res.title}
                        </h3>
                        <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                          Discover information about {searchQuery} from {res.source}. Our DAS engine has indexed this {activeTab} result to provide you with the most relevant information for your query.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
