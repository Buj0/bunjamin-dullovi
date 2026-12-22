import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {forcedReduced} from './motion';
import './style.css';
if(forcedReduced)document.documentElement.dataset.motion='reduced';
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);

