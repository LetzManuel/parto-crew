import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App, { applyLook, readLook } from './App';
import { DemoProvider } from './store';
import { RoleProvider } from './role';
import './styles.css';

applyLook(readLook());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoProvider>
      <RoleProvider>
        <App />
      </RoleProvider>
    </DemoProvider>
  </StrictMode>,
);
