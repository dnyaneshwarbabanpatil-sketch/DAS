export function Footer() {
  return (
    <footer className="mt-auto bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
      <div className="px-6 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <span className="text-sm text-zinc-600 dark:text-zinc-400">India</span>
      </div>
      <div className="flex flex-wrap items-center justify-between px-6 py-3 gap-y-4">
        <div className="flex gap-6">
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">About</a>
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">Advertising</a>
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">Business</a>
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">How Search works</a>
        </div>
        <div className="flex gap-6">
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">Privacy</a>
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">Terms</a>
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">Contact</a>
          <a href="#" className="text-sm hover:underline text-zinc-600 dark:text-zinc-400 font-medium">Settings</a>
        </div>
      </div>
    </footer>
  );
}
