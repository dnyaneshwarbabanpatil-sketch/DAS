import { motion } from 'motion/react';
import { Download, ExternalLink, Heart, Share2 } from 'lucide-react';

interface ImageResult {
  id: string;
  url: string;
  title: string;
  source: string;
  width: number;
  height: number;
}

interface ImageGridProps {
  results: ImageResult[];
  isLoading: boolean;
}

export function ImageGrid({ results, isLoading }: ImageGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="aspect-square bg-zinc-100 dark:bg-zinc-800 animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100">No images found</h3>
        <p className="text-zinc-500 dark:text-zinc-400">Try adjusting your search terms</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
      {results.map((img, idx) => (
        <motion.div
          key={img.id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.05 }}
          className="group relative flex flex-col gap-2 cursor-pointer"
        >
          <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800 ring-1 ring-zinc-200 dark:ring-zinc-800">
            <img
              src={img.url}
              alt={img.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
              <div className="flex justify-end gap-2">
                <button className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full text-white transition-colors">
                  <Heart className="w-4 h-4" />
                </button>
                <button className="p-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full text-white transition-colors">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/90 font-medium truncate pr-2">{img.source}</span>
                <button className="p-2 bg-white rounded-full text-zinc-900 shadow-lg hover:bg-zinc-100">
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
          
          <div className="px-1">
            <h4 className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 transition-colors">
              {img.title}
            </h4>
            <div className="flex items-center justify-between mt-1">
              <span className="text-[10px] text-zinc-500 dark:text-zinc-500 uppercase font-bold tracking-wider">
                {img.source}
              </span>
              <span className="text-[10px] text-zinc-400">
                {img.width}x{img.height}
              </span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
