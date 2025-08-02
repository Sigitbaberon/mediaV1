
import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { CoinIcon, LogoutIcon, StreakIcon } from '../icons/GenericIcons';
import { Avatar } from '../icons/AvatarIcons';

const AnimatedCoinCounter: React.FC<{ value: number }> = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const startValue = prevValueRef.current;
    const endValue = value;
    const duration = 500; // ms
    let startTime: number | null = null;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      
      const newDisplayValue = Math.floor(startValue + (endValue - startValue) * progress);
      setDisplayValue(newDisplayValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue); // Ensure it ends on the exact value
        prevValueRef.current = endValue;
      }
    };

    requestAnimationFrame(animate);

    // Cleanup
    return () => { prevValueRef.current = value; };
  }, [value]);

  return <>{displayValue.toLocaleString('id-ID')}</>;
};


const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-dark-card shadow-md p-4 flex justify-between items-center z-10 border-b border-dark-surface flex-shrink-0">
      <div className="flex items-center gap-3 min-w-0">
         {user && <Avatar avatarId={user.avatarId} className="w-10 h-10 hidden sm:block" />}
        <div className="min-w-0">
            <h1 className="text-lg md:text-xl font-bold text-white flex items-center gap-2 truncate">
              <span className="hidden sm:inline">Selamat Datang,</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">{user?.username}</span>
              {user && user.dailyStreak > 0 && (
                <span title={`${user.dailyStreak} hari beruntun!`} className="flex items-center gap-1 text-orange-400 flex-shrink-0">
                  <StreakIcon className="w-5 h-5" />
                  <span className="hidden md:inline">{user.dailyStreak}</span>
                </span>
              )}
            </h1>
            <p className="text-xs md:text-sm text-gray-400 hidden sm:block">Ayo tingkatkan media sosialmu hari ini ✨</p>
        </div>
      </div>
      <div className="flex items-center space-x-2 md:space-x-4">
        <div className="flex items-center space-x-2 bg-dark-surface rounded-full py-1.5 px-3 md:py-2 md:px-4">
          <CoinIcon className="w-5 h-5 md:w-6 md:h-6 text-accent-gold" />
          <span className="font-bold text-base md:text-lg text-white w-20 text-right">
             <AnimatedCoinCounter value={user?.coins || 0} />
          </span>
        </div>
        <button
          onClick={logout}
          className="p-2 rounded-full hover:bg-dark-surface transition-colors duration-200"
          aria-label="Keluar"
        >
          <LogoutIcon className="w-6 h-6 text-gray-400 hover:text-accent-danger" />
        </button>
      </div>
    </header>
  );
};

export default Header;