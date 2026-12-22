import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/app/styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root).render(
  <StrictMode>
    <h1>Gym Tracker</h1>
  </StrictMode>,
);
