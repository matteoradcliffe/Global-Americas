import "./DatasetListPage.scss";
import { useEffect, useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import DatasetListCard from "../../components/DatasetListCard/DatasetListCard.tsx";
import DatasetForm from "../../components/DatasetForm/DatasetForm.tsx";
import { auth } from "../../firebase.ts";
import { Dataset } from "../../types/Dataset.ts";
import { deleteDataset, listDatasets, listSiteContent } from "../../api/contentApi.ts";
import { useAuthUser } from "../../hooks/useAuthUser.ts";
import { SiteContent } from "../../types/SiteContent.ts";

const defaultHeroTitle = "Trade and Movement in the Making of the Modern World.";
const defaultHeroBody =
  "Search the catalog, open a dataset in one click, and keep admin actions available without burying the core browsing experience.";

function renderBodyPreview(bodyMarkdown: string) {
  return bodyMarkdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 3);
}

function PageHeader(props: {
  datasetCount: number;
  searchTerm: string;
  onSearch: (searchTerm: string) => void;
  onUpload: () => void;
  heroTitle: string;
  heroBody: string;
}) {
  const navigate = useNavigate();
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
    <AppBar position="sticky" elevation={0} className="dataset-list-header">
      <Container maxWidth={false} className="dataset-list-shell">
        <Toolbar disableGutters className="dataset-list-toolbar">
          <Box className="brand-block">
            <Typography variant="overline" className="brand-eyebrow">
              Global Americas
            </Typography>
            <Typography variant="h6" className="brand-title">
              Data Library
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.25} alignItems="center">
            <Chip
              className="dataset-count-chip"
              label={`${props.datasetCount} collections`}
            />
            <Button variant="text" onClick={() => navigate("/blog")}>
              Blog
            </Button>
            <Button
              color="primary"
              variant={isAuthenticated ? "outlined" : "contained"}
              startIcon={
                isAuthenticated ? <LogoutRoundedIcon /> : <LoginRoundedIcon />
              }
              onClick={handleAuthClick}
            >
              {isAuthenticated ? "Admin logout" : "Admin login"}
            </Button>
          </Stack>
        </Toolbar>

        <Box className="dataset-hero">
          <Box className="dataset-hero-copy">
            <Typography variant="h2" className="dataset-hero-title">
              {props.heroTitle}
            </Typography>
            <Typography variant="body1" className="dataset-hero-text">
              {props.heroBody}
            </Typography>
          </Box>

          <Box className="dataset-hero-panel">
            <TextField
              fullWidth
              value={props.searchTerm}
              label="Search by dataset name"
              onChange={(event) => props.onSearch(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon />
                  </InputAdornment>
                ),
              }}
            />
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              className="hero-actions"
            >
              <Chip
                className="hero-stat"
                label={`${props.datasetCount} available now`}
              />
              {isAuthenticated ? (
                <Button
                  variant="contained"
                  startIcon={<AddRoundedIcon />}
                  onClick={props.onUpload}
                >
                  Upload dataset
                </Button>
              ) : (
                <Button variant="outlined" onClick={() => navigate("/login")}>
                  Manage library
                </Button>
              )}
            </Stack>
          </Box>
        </Box>
      </Container>
    </AppBar>
  );
}

export default function DatasetListPage() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDataset, setEditingDataset] = useState<Partial<Dataset> | undefined>(
    undefined,
  );

  const refreshDatasets = async () => {
    try {
      const loadedDatasets = await listDatasets();
      setDatasets(
        loadedDatasets.sort((left, right) => left.title.localeCompare(right.title)),
      );
    } catch (error) {
      console.error("Failed to load datasets:", error);
      setDatasets([]);
    }
  };

  useEffect(() => {
    void refreshDatasets();
    (async () => {
      try {
        setSiteContent(await listSiteContent());
      } catch (error) {
        console.error("Failed to load site content:", error);
        setSiteContent([]);
      }
    })();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Delete this dataset from the catalog? This cannot be undone.",
    );

    if (!confirmed) {
      return;
    }

    await deleteDataset(id);
    await refreshDatasets();
  };

  const filteredDatasets = datasets.filter((dataset) =>
    dataset.title.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  );
  const siteContentByKey = new Map(siteContent.map((content) => [content.contentKey, content]));
  const heroTitle = siteContentByKey.get("homepage_hero")?.title || defaultHeroTitle;
  const heroBody = siteContentByKey.get("homepage_hero")?.bodyMarkdown || defaultHeroBody;
  const featuredContent = siteContent.filter(
    (content) => content.contentKey !== "homepage_hero",
  );

  return (
    <Box className="dataset-list-page">
      <PageHeader
        datasetCount={datasets.length}
        searchTerm={searchTerm}
        onSearch={setSearchTerm}
        heroTitle={heroTitle}
        heroBody={heroBody}
        onUpload={() => {
          setEditingDataset(undefined);
          setIsModalOpen(true);
        }}
      />

      <Container maxWidth={false} className="dataset-list-shell dataset-list-main">
        {featuredContent.length > 0 ? (
          <Box className="homepage-content-grid">
            {featuredContent.map((contentBlock) => (
              <Box key={contentBlock.id} className="homepage-content-card">
                <Typography variant="overline" className="homepage-content-key">
                  {contentBlock.contentKey.replace(/_/g, " ")}
                </Typography>
                <Typography variant="h5">{contentBlock.title}</Typography>
                <Box className="homepage-content-body">
                  {renderBodyPreview(contentBlock.bodyMarkdown).map((paragraph, index) => (
                    <Typography key={`${contentBlock.id}-${index}`} variant="body1">
                      {paragraph}
                    </Typography>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        ) : null}

        <Box className="dataset-list-section-heading">
          <Box>
            <Typography variant="h3">Curated collections</Typography>
            <Typography variant="body1" className="section-subtitle">
              {filteredDatasets.length === datasets.length
                ? "Browse the full archive."
                : `Showing ${filteredDatasets.length} result${filteredDatasets.length === 1 ? "" : "s"} for "${searchTerm}".`}
            </Typography>
          </Box>
        </Box>

        {filteredDatasets.length > 0 ? (
          <Box className="dataset-card-grid">
            {filteredDatasets.map((dataset, index) => (
              <Box
                key={dataset.id}
                className="dataset-card-grid-item"
                sx={{ animationDelay: `${index * 70}ms` }}
              >
                <DatasetListCard
                  id={dataset.id}
                  imageUrl={dataset.imageUrl}
                  title={dataset.title}
                  description={dataset.description}
                  fileName={dataset.dataFileName}
                  link={dataset.primaryDataUrl}
                  editLink={dataset.legacySourceEditUrl}
                  onDelete={() => handleDelete(dataset.id)}
                  onEdit={() => {
                    setEditingDataset(dataset);
                    setIsModalOpen(true);
                  }}
                />
              </Box>
            ))}
          </Box>
        ) : (
          <Box className="empty-state">
            <Typography variant="h4">No datasets match that search.</Typography>
            <Typography variant="body1" className="section-subtitle">
              Try a different keyword or clear the search to return to the full
              catalog.
            </Typography>
            <Button variant="outlined" onClick={() => setSearchTerm("")}>
              Clear search
            </Button>
          </Box>
        )}
      </Container>

      <Dialog
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle className="dataset-dialog-title">
          {editingDataset ? "Edit dataset" : "Add dataset"}
          <IconButton
            aria-label="close"
            onClick={() => setIsModalOpen(false)}
            sx={{ position: "absolute", right: 18, top: 18 }}
          >
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <DatasetForm
            close={() => setIsModalOpen(false)}
            state={editingDataset}
            onSaved={refreshDatasets}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
}
