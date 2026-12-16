import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HostPage } from './pages/HostPage';
import { PlayerPage } from './pages/PlayerPage';
import { WifiPage } from './pages/WifiPage';
import { BackgroundMusic } from './components/BackgroundMusic';

export const App: React.FC = () => {
  // The HTTPS deployment only launches the game. Socket.IO lives on the laptop.
  if (window.location.protocol === 'https:' || window.location.hostname.endsWith('.vercel.app')) {
    return <WifiPage />;
  }
  const local = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
  return (
    <BrowserRouter>
      <BackgroundMusic />
      <Routes>
        <Route path="/" element={<PlayerPage showHostLink={local} />} />
        <Route path="/host" element={local ? <HostPage /> : <Navigate to="/play" replace />} />
        <Route path="/play" element={<PlayerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
