import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router';
import App from './App';
import {createQueryClient} from './api/queryClient';
import GlobalStyles from './GlobalStyles';
import {Providers} from './Providers';
import './i18n/i18n';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers queryClient={createQueryClient()}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Providers>
    <GlobalStyles />
  </StrictMode>
);
