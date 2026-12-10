import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Restore the original client-side route after GitHub Pages serves the 404 fallback.
const redirectPath = new URLSearchParams(window.location.search).get('p');
if (redirectPath && redirectPath.startsWith('/midecakes/')) {
  window.history.replaceState({}, '', redirectPath);
}

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(<App />);
