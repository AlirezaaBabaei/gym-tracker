import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider, type RouterProviderProps } from 'react-router/dom';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { theme } from './theme';

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      // "always": fail with a message when offline, rather than wait in silence.
      queries: { networkMode: 'always', retry: 1, staleTime: 60_000 },
      mutations: { networkMode: 'always' },
    },
  });
}

export function App({ router }: Pick<RouterProviderProps, 'router'>) {
  const [queryClient] = useState(createQueryClient);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
