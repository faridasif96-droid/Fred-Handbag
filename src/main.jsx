// Global styles first so page and component stylesheets can override them.
import './styles/global.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
// Dark theme last, so it can override page styles
import './styles/dark.css';
import { watchSystemTheme } from './utils/theme.js';
import { CartProvider } from './context/CartContext.jsx';

watchSystemTheme();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>
);
