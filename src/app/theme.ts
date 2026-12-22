import '@fontsource-variable/red-hat-display/wght.css';
import '@fontsource-variable/red-hat-text/wght.css';
import { createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    /** What the equipment pictures stand on. The same idea in light and dark. */
    picture: { ground: string; ink: string };
  }
  interface PaletteOptions {
    picture?: { ground: string; ink: string };
  }
}

const display = "'Red Hat Display Variable', system-ui, sans-serif";
const text = "'Red Hat Text Variable', system-ui, sans-serif";

/**
 * Colours come from the equipment pictures: painted steel green, graphite and
 * the coral of the plates. Coral is kept for records.
 */
export const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#12483f', contrastText: '#ffffff' },
        secondary: { main: '#ff6b4a', contrastText: '#1c2523' },
        error: { main: '#b3261e' },
        background: { default: '#ffffff', paper: '#ffffff' },
        text: { primary: '#1c2523', secondary: '#55645f' },
        divider: '#dde5e2',
        picture: { ground: '#d8eae3', ink: '#1c2523' },
      },
    },
    dark: {
      palette: {
        primary: { main: '#a3d8c8', contrastText: '#0c2a24' },
        secondary: { main: '#ff8468', contrastText: '#1c2523' },
        error: { main: '#ff9c90' },
        background: { default: '#131a18', paper: '#1b2421' },
        text: { primary: '#ecf1ef', secondary: '#a5b3ae' },
        divider: '#2e3a36',
        picture: { ground: '#b5d1c6', ink: '#1c2523' },
      },
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: text,
    h1: { fontFamily: display, fontWeight: 800, fontSize: '2.25rem', lineHeight: 1.1 },
    h2: { fontFamily: display, fontWeight: 700, fontSize: '1.375rem', lineHeight: 1.25 },
    h3: { fontFamily: display, fontWeight: 700, fontSize: '1.125rem', lineHeight: 1.3 },
    /** Weights and reps. */
    h4: { fontFamily: display, fontWeight: 700, fontSize: '1.5rem', lineHeight: 1.2 },
    button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem' },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, paddingInline: 18 } },
    },
    // Keep raised surfaces the plain paper colour in dark mode.
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiToggleButton: { styleOverrides: { root: { minHeight: 44, paddingInline: 16 } } },
    MuiDialogTitle: {
      styleOverrides: { root: { fontFamily: display, fontWeight: 700, fontSize: '1.375rem' } },
    },
  },
});
