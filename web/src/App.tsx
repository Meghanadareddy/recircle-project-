import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { AppRoutes } from './routes';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';
import { ErrorBoundary } from './components/common/ErrorBoundary';

import { ScrollToTop } from './components/common/ScrollToTop';
import { FloatingScrollToTop } from './components/common/FloatingScrollToTop';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000,
    },
  },
});

export function App() {
  const { fetchMe } = useAuthStore();
  const { theme } = useThemeStore();

  // 1. Initial auth check on application mount only
  useEffect(() => {
    fetchMe();
  }, []);

  // 2. Theme document attributes update
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <ScrollToTop />
            <AppRoutes />
            <FloatingScrollToTop />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: theme === 'dark' ? '#18181b' : '#ffffff',
                  color: theme === 'dark' ? '#ffffff' : '#09090b',
                  border: theme === 'dark' ? '1px solid #27272a' : '1px solid #e4e4e7',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                  fontWeight: '600',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                  padding: '12px 16px',
                },
                success: {
                  iconTheme: {
                    primary: '#10b981',
                    secondary: theme === 'dark' ? '#18181b' : '#ffffff',
                  },
                },
                error: {
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: theme === 'dark' ? '#18181b' : '#ffffff',
                  },
                },
              }}
            />
          </BrowserRouter>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
