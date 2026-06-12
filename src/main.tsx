import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// PWA Service Worker Registration
if ('serviceWorker' in navigator && (import.meta as any).env?.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => {
        console.log('Service Worker enregistré avec succès:', reg.scope);
      })
      .catch((err) => {
        console.warn('Erreur lors de l’enregistrement du Service Worker:', err);
      });
  });
} else if ('serviceWorker' in navigator) {
  // Optionnel en développement pour tester
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((reg) => {
        console.log('Service Worker enregistré (Dev):', reg.scope);
      })
      .catch((err) => {
        console.log('Note: Pas de Service Worker en Dev (attendu ou facultatif):', err);
      });
  });
}
