import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { BrewBuilder } from './components/BrewBuilder';

const el = document.getElementById('philter-brewbuilder-root');

if (el) {
  createRoot(el).render(
    <React.StrictMode>
      <BrewBuilder />
    </React.StrictMode>
  );
}
