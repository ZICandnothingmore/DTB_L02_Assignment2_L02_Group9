import { ReactNode, createElement } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

interface ThemeWrapperProps {
  children: ReactNode;
}

// Create a clean wrapper component
function CleanThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

export function ThemeWrapper({ children }: ThemeWrapperProps) {
  // Use createElement to avoid prop spreading
  return createElement('div', { style: { display: 'contents' } },
    createElement(CleanThemeProvider, null, children)
  );
}
