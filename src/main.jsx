import React from 'react';
import { createRoot } from 'react-dom/client';
import { ToastProvider } from './components/ui/Toast';
import './styles/theme.css';
import './styles/print.css';
import Demo from './demo/Demo';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ToastProvider position="bottom-right">
      <Demo />
    </ToastProvider>
  </React.StrictMode>
);
