import "./DatasetCardHeader.scss";
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DatasetCard from "../DatasetCard/DatasetCard.tsx";
import { useAuthUser } from "../../hooks/useAuthUser.ts";
import { listDatasets } from "../../api/contentApi.ts";
import { Dataset } from "../../types/Dataset.ts";

interface DatasetCardHeaderProps {
  selectedDataset: string;
}

export function DatasetCardHeader({
  selectedDataset,
}: DatasetCardHeaderProps) {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [activeDataset, setActiveDataset] = useState(selectedDataset);
  const { user } = useAuthUser();

  useEffect(() => {
    (async () => {
      const loadedDatasets = await listDatasets();
      setDatasets(
        loadedDatasets.sort((left, right) => left.title.localeCompare(right.title)),
      );
    })().catch((error) => {
      console.error("Failed to load datasets:", error);
    });
  }, []);

  useEffect(() => {
    setActiveDataset(selectedDataset);
  }, [selectedDataset]);

  useEffect(() => {
    if (datasets.length === 0) {
      return;
    }

    const hasSelectedDataset = datasets.some((dataset) => dataset.id === activeDataset);

    if (!hasSelectedDataset) {
      setActiveDataset(datasets[0].id);
    }
  }, [activeDataset, datasets]);

  const currentDataset = datasets.find((dataset) => dataset.id === activeDataset);

  return (
    <Box className="dataset-card-header">
      <Box className="dataset-card-header__panel">
        <Box className="dataset-card-header__heading">
          <Box>
            <Typography variant="h4">
              {currentDataset?.title ?? "Loading dataset"}
            </Typography>
            <Typography variant="body1" className="dataset-card-header__copy">
              {currentDataset?.description ??
                "Fetching dataset details from the catalog."}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label={`${datasets.length} available`}
              className="dataset-card-header__stat"
            />
            {currentDataset?.dataFileName ? (
              <Chip label={currentDataset.dataFileName} variant="outlined" />
            ) : null}
          </Stack>
        </Box>

        <Box className="dataset-card-header__controls">
          <TextField
            select
            label="Active dataset"
            value={activeDataset}
            onChange={(event) => setActiveDataset(event.target.value)}
            className="dataset-card-header__select"
          >
            {datasets.map((dataset) => (
              <MenuItem key={dataset.id} value={dataset.id}>
                {dataset.title}
              </MenuItem>
            ))}
          </TextField>

          {user && currentDataset?.legacySourceEditUrl ? (
            <Button
              variant="contained"
              startIcon={<EditRoundedIcon />}
              onClick={() =>
                window.open(currentDataset.legacySourceEditUrl!, "_blank", "noopener,noreferrer")
              }
            >
              Edit source
            </Button>
          ) : null}
        </Box>
      </Box>

      <DatasetCard selectedDataset={activeDataset} />
    </Box>
  );
}
