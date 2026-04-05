import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const AppLayout = () => (
  <div
    className="flex"
    style={{ height: '100vh', overflow: 'hidden', background: '#F0EDE8' }}
  >
    {/* Sidebar fixe — ne scroll pas */}
    <div style={{ flexShrink: 0, height: '100vh', overflowY: 'auto' }}>
      <Sidebar />
    </div>

    {/* Contenu — scroll uniquement ici */}
    <main style={{ flex: 1, height: '100vh', overflowY: 'auto' }}>
      <Outlet />
    </main>
  </div>
);

export default AppLayout;