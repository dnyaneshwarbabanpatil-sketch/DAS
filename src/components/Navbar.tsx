import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Bell, Grid, User } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [user] = useAuthState(auth);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Sync user profile to Firestore
      if (user) {
        const userPath = `users/${user.uid}`;
        try {
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp()
          }, { merge: true });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, userPath);
        }
      }
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4">
      <div className="flex gap-4">
        <a href="#" className="text-sm font-medium hover:underline text-zinc-600 dark:text-zinc-400">About</a>
        <a href="#" className="text-sm font-medium hover:underline text-zinc-600 dark:text-zinc-400">Store</a>
      </div>
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'light' ? <Moon className="w-5 h-5 text-zinc-600" /> : <Sun className="w-5 h-5 text-zinc-400" />}
        </button>
        <a href="#" className="hidden sm:block text-sm font-medium hover:underline text-zinc-600 dark:text-zinc-400">Gmail</a>
        <a href="#" className="hidden sm:block text-sm font-medium hover:underline text-zinc-600 dark:text-zinc-400">Images</a>
        <button className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <Bell className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
        </button>
        <button className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <Grid className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
        </button>
        
        {user ? (
          <button 
            onClick={() => signOut(auth)}
            className="flex items-center gap-2"
          >
            <img 
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
              alt={user.displayName || 'User'} 
              className="w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-700" 
              referrerPolicy="no-referrer"
            />
          </button>
        ) : (
          <button 
            onClick={handleLogin}
            className="px-6 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors shadow-sm"
          >
            Sign in
          </button>
        )}
      </div>
    </nav>
  );
}
