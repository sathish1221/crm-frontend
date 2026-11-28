import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#5b5bd6', dark: '#4243ad', light: '#ededff' },
    secondary: { main: '#12a889' },
    background: { default: '#f6f7fb', paper: '#ffffff' },
    text: { primary: '#20243a', secondary: '#747b91' },
    success: { main: '#169b75' },
    warning: { main: '#e39a35' },
    error: { main: '#df5b66' },
    divider: '#eaecf3',
  },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    h1: { fontSize: '1.7rem', fontWeight: 750, letterSpacing: '-.035em' },
    h2: { fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-.02em' },
    h3: { fontSize: '1rem', fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 650 },
  },
  shape: { borderRadius: 14 },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 10, boxShadow: 'none' } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10 } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: '#eff0f5' } } },
  },
});
