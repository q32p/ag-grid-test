import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { persist } from "effector-storage/local"
import { translator } from '@/translation';
import { $userColorScheme } from '@/stores/colorScheme';
import '@/lib/ag-grid.tsx';
import App from './App.tsx';

persist({ store: translator.$language, key: 'language' });
persist({ store: $userColorScheme, key: 'userColorScheme' });

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </React.StrictMode>,
);
