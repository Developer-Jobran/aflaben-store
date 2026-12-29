import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppProvider } from './store/useAppStore';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <AppProvider>
          <App />
        </AppProvider>
      </HashRouter>
    </MotionConfig>
  </StrictMode>
);
