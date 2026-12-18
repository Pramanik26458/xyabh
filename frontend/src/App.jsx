import React, { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes/AppRoutes';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';
import { IntroSplash } from './components/common/IntroSplash';

export default function App() {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const initTheme = useThemeStore((state) => state.initTheme);
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    initTheme();
    initializeAuth();
  }, [initTheme, initializeAuth]);

  return (
    <BrowserRouter>
      {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
      <AppRoutes />
    </BrowserRouter>
  );
}
