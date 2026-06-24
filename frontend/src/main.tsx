import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import { AuthProvider } from '@/context/AuthContext';
import { AppToaster } from '@/components/ui';
import { AppRoutes } from '@/routes';
import { toastSuccess } from '@/shared/utils/toast';
import './index.css';

registerSW({
  onOfflineReady() {
    toastSuccess('Lamatco está listo para usarse sin conexión (interfaz).');
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <AppToaster />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
