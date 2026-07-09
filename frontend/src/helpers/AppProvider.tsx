import {
  Context,
  createContext,
  ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import { Snackbar } from "@mui/material";

interface AppContextProps {
  openSnackbar: (text: string) => void;
}

const AppContext: Context<AppContextProps> = createContext(
  {} as AppContextProps,
);

export function AppProvider(props: { children: ReactNode }) {
  // If the snackbar is being shown
  const [showingSnackbar, setShowingSnackbar] = useState(false);

  // Current text value in the snackbar
  const [snackbarText, setSnackbarText] = useState("");

  /**
   * Open the snackbar and display the specified message
   * @param text
   */
  const openSnackbar = (text: string): void => {
    setSnackbarText(text);
    setShowingSnackbar(true);
  };

  /**
   * Close the snackbar
   */
  const handleCloseSnackbar = (): void => {
    setShowingSnackbar(false);
  };

  const value = useMemo(
    () => ({
      openSnackbar,
    }),
    [],
  );

  return (
    <AppContext.Provider value={value}>
      <Snackbar
        open={showingSnackbar}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        message={snackbarText}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
      {props.children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => {
  return useContext(AppContext);
};
