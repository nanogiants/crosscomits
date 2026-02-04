'use client';
import { createTheme } from '@mui/material/styles';
declare module '@mui/material/styles' {
  interface Theme {
    status: {
      danger: string;
    };
  }
  // allow configuration using `createTheme`
  interface ThemeOptions {
    status?: {
      danger?: string;
    };
  }

  interface PaletteColor {
    hover?: string;
    selected?: string;
    focus?: string;
    focusVisible?: string;
    outlinedBorder?: string;
    contrast?: string;
  }

  interface SimplePaletteColorOptions {
    hover?: string;
    selected?: string;
    focus?: string;
    focusVisible?: string;
    outlinedBorder?: string;
    contrast?: string;
  }

  interface TypeText {
    hover?: string;
    selected?: string;
    focus?: string;
    focusVisible?: string;
  }
}

const theme = createTheme({
  breakpoints: {
    keys: ['xs', 'sm', 'md', 'lg', 'xl'],
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
  shape: {
    borderRadius: 4,
  },
  // typography uses roboto by default
  palette: {
    primary: {
      main: '#2196F3',
      light: '#4DABF5',
      dark: '#1769AA',
      contrastText: '#FFFFFF',
      hover: '#2196f30a',
      selected: '#2196f314',
      focus: '#2196f31f',
      focusVisible: '#2196f34d',
      outlinedBorder: '#2196f380',
    },
    secondary: {
      main: '#113059',
      dark: '#0B213E',
      light: '#40597A',
      contrastText: '#FFFFFF',
      hover: '#1130590a',
      selected: '#11305914',
      focus: '#1130591f',
      focusVisible: '#1130594d',
      outlinedBorder: '#11305980',
    },
    text: {
      primary: '#000000DE',
      secondary: '#00000099',
      disabled: '#00000061',
      hover: '#0000000a',
      selected: '#00000014',
      focus: '#0000001f',
      focusVisible: '#0000004d',
    },
    warning: {
      main: '#EF6C00',
      dark: '#E65100',
      light: '#FF9800',
      contrast: '#FFFFFF',
      hover: '#EF6C000a',
      selected: '#EF6C0014',
      focusVisible: '#EF6C004d',
      outlinedBorder: '#EF6C0080',
    },
    success: {
      main: '#2E7D32',
      dark: '#1B5E20',
      light: '#4CAF50',
      contrast: '#FFFFFF',
      hover: '#2E7D320A',
      selected: '#2E7D3214',
      focusVisible: '#2E7D324d',
      outlinedBorder: '#2E7D3280',
    },
    info: {
      main: '#0288D1',
      dark: '#01579B',
      light: '#03A9F4',
      contrast: '#FFFFFF',
      hover: '#0288D10A',
      selected: '#0288D114',
      focusVisible: '#0288D14d',
      outlinedBorder: '#0288D180',
    },
    error: {
      main: '#D32F2F',
      dark: '#C62828',
      light: '#EF5350',
      contrast: '#FFFFFF',
      hover: '#D32F2F0A',
      selected: '#D32F2F14',
      focusVisible: '#D32F2F4d',
      outlinedBorder: '#D32F2F80',
    },
  },
  // override buttons and tabs textTransform
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});

export default createTheme(theme, {
  palette: {
    amber: theme.palette.augmentColor({
      color: {
        main: '#FFC107',
      },
      name: 'amber',
    }),
  },
});
