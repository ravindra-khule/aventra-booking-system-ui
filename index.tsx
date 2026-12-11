import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './src/i18n/config'; // Initialize i18next
import { initDynamicLanguages } from './src/i18n/dynamicLanguages';

// Load backend-managed languages + translations after i18next init
initDynamicLanguages();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);