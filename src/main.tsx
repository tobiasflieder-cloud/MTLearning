import { createRoot } from 'react-dom/client';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import '@fontsource/silkscreen/latin-400.css';
import './themes/basis.css';
import './themes/modern.css';
import './themes/retro.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<App />);
