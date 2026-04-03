import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster 
        position="top-center" 
        toastOptions={{ 
          duration: 4000,
          style: {
            background: 'rgba(18, 18, 26, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            color: '#fff',
            maxWidth: '420px',
            padding: '16px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
          },
          success: {
            iconTheme: { primary: '#52de97', secondary: '#fff' },
            style: { borderLeft: '4px solid #52de97' }
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
            style: { borderLeft: '4px solid #ef4444' }
          }
        }} 
      />
    </BrowserRouter>
  </React.StrictMode>
);
