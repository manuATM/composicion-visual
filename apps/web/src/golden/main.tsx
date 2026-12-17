/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import './golden.css';
import { GoldenPage } from './GoldenPage';

const root = document.getElementById('root');
if (!root) throw new Error('falta #root');
createRoot(root).render(
  <StrictMode>
    <GoldenPage />
  </StrictMode>,
);
