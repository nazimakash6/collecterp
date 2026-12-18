import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { WebRoutes } from './routes/route';
import { useAuthStore } from './stores/authStore';

export const App: React.FC = () => {
  const hydrateSession = useAuthStore((s) => s.hydrateSession);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  return (
    <BrowserRouter>
      <WebRoutes />
    </BrowserRouter>
  );
};

export default App;
