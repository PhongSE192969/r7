import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HostPage } from './pages/HostPage';
import { PlayerPage } from './pages/PlayerPage';

export const App: React.FC = () => {
  const local = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
  return (
    <BrowserRouter>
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
