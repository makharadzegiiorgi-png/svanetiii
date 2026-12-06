import { createRoot } from 'react-dom/client';
import '@fontsource/noto-serif-georgian/500.css';
import '@fontsource/noto-serif-georgian/600.css';
import '@fontsource/noto-serif-georgian/700.css';
import '@fontsource/noto-sans-georgian/400.css';
import '@fontsource/noto-sans-georgian/500.css';
import '@fontsource/noto-sans-georgian/600.css';
import '@fontsource/noto-sans-georgian/700.css';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
