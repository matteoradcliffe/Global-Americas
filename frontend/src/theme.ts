import { createTheme } from "@mui/material";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#174c3c",
      dark: "#0d2f26",
      light: "#4f7f72",
    },
    secondary: {
      main: "#c88b35",
      light: "#e6c488",
    },
    background: {
      default: "#f4efe5",
      paper: "#fffdf8",
    },
    text: {
      primary: "#1e2a27",
      secondary: "#5d6a67",
    },
  },
  shape: {
    borderRadius: 20,
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica Neue", sans-serif',
    h1: {
      fontSize: "clamp(2.8rem, 6vw, 4.8rem)",
      fontWeight: 700,
      letterSpacing: "-0.04em",
    },
    h2: {
      fontSize: "clamp(2rem, 4vw, 3rem)",
      fontWeight: 700,
      letterSpacing: "-0.03em",
    },
    h3: {
      fontSize: "clamp(1.7rem, 3vw, 2.3rem)",
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    h4: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
    },
    button: {
      fontWeight: 700,
      letterSpacing: "0.04em",
      textTransform: "none",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#f4efe5",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: 18,
          paddingBlock: 10,
          boxShadow: "none",
        },
        contained: {
          boxShadow: "0 12px 28px rgba(23, 76, 60, 0.18)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 28,
          border: "1px solid rgba(23, 76, 60, 0.08)",
          boxShadow: "0 24px 56px rgba(35, 43, 41, 0.12)",
          backgroundImage: "none",
        },
      },
    },
    MuiCardActionArea: {
      defaultProps: {
        disableRipple: true,
      },
      styleOverrides: {
        focusHighlight: {
          backgroundColor: "inherit",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 28,
          backgroundImage: "none",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(255, 255, 255, 0.88)",
          borderRadius: 18,
        },
      },
    },
  },
});

export default theme;
