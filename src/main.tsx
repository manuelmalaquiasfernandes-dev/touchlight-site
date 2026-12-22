import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

for (const fontLinkId of ['touchlight-fonts-inter', 'touchlight-fonts-brand']) {
  const link = document.getElementById(fontLinkId) as HTMLLinkElement | null;
  if (link) {
    link.media = 'all';
  }
}

createRoot(document.getElementById('root')!).render(<App />);
