import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Doorway from './pages/Doorway';
import CabinDashboard from './pages/CabinDashboard';
import RatingHelper from './pages/RatingHelper'; 
import { auth } from './firebase';
import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

function App() {
  const { currentUser, userData, loading } = useAuth();
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [hasStartedTasks, setHasStartedTasks] = useState(false);
  
  // Controls which page is visible once inside the office
  const [activeView, setActiveView] = useState<'dashboard' | 'rating'>('dashboard');

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed', error);
    }
  };

  const handleHardLogout = () => {
    signOut(auth);
    setIsPunchedIn(false);
    setHasStartedTasks(false);
    setActiveView('dashboard');
  };

  const handlePunchOut = () => {
    setIsPunchedIn(false);
    setHasStartedTasks(false);
    setActiveView('dashboard');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eef3f6] font-bold text-stone-400">
        Loading Synchro Office...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eef3f6] p-6">
        <div className="w-full max-w-sm rounded-[32px] border border-white bg-white/80 p-8 text-center shadow-2xl shadow-slate-300/40 backdrop-blur">
          <h1 className="text-3xl font-black tracking-tight">Synchro</h1>
          <p className="mt-3 text-sm font-medium text-stone-500">
            Sign in before office entry.
          </p>

          <button
            onClick={handleGoogleLogin}
            className="mt-8 w-full rounded-2xl bg-black py-4 text-sm font-bold text-white hover:bg-stone-800"
          >
            Connect with Google
          </button>
        </div>
      </div>
    );
  }

  // ROUTING LOGIC: Priority check for the AI rater page
  if (activeView === 'rating') {
    return (
      <RatingHelper 
        onBack={() => setActiveView('dashboard')} 
      />
    );
  }

  if (!hasStartedTasks) {
    return (
      <Doorway
        userName={userData?.name || currentUser.displayName || 'Synchro User'}
        role={userData?.role || 'Office Member'}
        isPunchedIn={isPunchedIn}
        onPunchIn={() => setIsPunchedIn(true)}
        onStartTasks={() => setHasStartedTasks(true)}
        onSwitchAccount={handleHardLogout}
        // Pass onOpenRating down so the WelcomeBackDashboard can trigger it
        onOpenRating={() => {
          setHasStartedTasks(true); 
          setActiveView('rating');
        }}
      />
    );
  }

  // Otherwise, show the default dashboard
  return (
    <CabinDashboard
      userName={userData?.name || currentUser.displayName || 'Synchro User'}
      onBackToOffice={() => setHasStartedTasks(false)}
      onPunchOut={handlePunchOut}
      onOpenRating={() => setActiveView('rating')} // Pass this prop down here too
    />
  );
}

export default App;