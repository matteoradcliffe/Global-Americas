import "./DatasetViewerPage.scss";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import LockOpenRoundedIcon from "@mui/icons-material/LockOpenRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import { useLocation, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { DatasetCardHeader } from "../../components/DatasetCardHeader/DatasetCardHeader.tsx";
import { auth } from "../../firebase.ts";
import { useAuthUser } from "../../hooks/useAuthUser.ts";

export default function DatasetViewerPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedDataset =
    (location.state as { selectedDataset?: string } | null)?.selectedDataset ??
    "";

  const { user } = useAuthUser();
  const isAuthenticated = Boolean(user);

  const handleAuthClick = async () => {
    if (isAuthenticated) {
      await signOut(auth);
      navigate("/login");
      return;
    }

    navigate("/login");
  };

  return (
    <Box className="dataset-viewer-page">
      <Container maxWidth={false} className="dataset-viewer-shell">
        <Box className="dataset-viewer-topbar">
          <Button
            variant="text"
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate("/")}
          >
            Back to catalog
          </Button>
          <Button
            variant={isAuthenticated ? "outlined" : "contained"}
            startIcon={isAuthenticated ? <LogoutRoundedIcon /> : <LockOpenRoundedIcon />}
            onClick={handleAuthClick}
          >
            {isAuthenticated ? "Admin logout" : "Admin login"}
          </Button>
        </Box>

        <Stack spacing={1.5} className="dataset-viewer-hero">
          <Typography variant="overline" className="dataset-viewer-eyebrow">
            Dataset explorer
          </Typography>
          <Typography variant="h2">{selectedDataset}</Typography>
          <Typography variant="body1" className="dataset-viewer-copy">
            Review the table data, switch between available datasets, and jump to
            edit links from a single focused workspace.
          </Typography>
        </Stack>

        <DatasetCardHeader selectedDataset={selectedDataset} />
      </Container>
    </Box>
  );
}
