import '@fontsource-variable/dm-sans';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/newsreader/wght-italic.css';
import { LazyMotion, domAnimation } from 'motion/react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <LazyMotion features={domAnimation} strict>
    <BrowserRouter><App /></BrowserRouter>
  </LazyMotion>,
);
