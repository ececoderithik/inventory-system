import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { store } from './app/store';
import { useApplyTheme } from './hooks/useApplyTheme';
import './index.css';

function RootApp() {
  useApplyTheme();

  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <Toaster position="top-right" />
        <RootApp />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
