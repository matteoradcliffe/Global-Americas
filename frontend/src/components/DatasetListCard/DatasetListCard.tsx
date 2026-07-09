import "./DatasetListCard.scss";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import { useNavigate } from "react-router-dom";
import { saveAs } from "file-saver";
import { useEffect, useState } from "react";
import { DatasetListCardProps } from "../../types/DatasetCardProps.ts";
import { useAuthUser } from "../../hooks/useAuthUser.ts";

export default function DatasetListCard({
  id,
  imageUrl,
  title,
  description,
  fileName,
  link,
  onEdit,
  onDelete,
}: DatasetListCardProps) {
  const navigate = useNavigate();
  const { user } = useAuthUser();
  const [showImage, setShowImage] = useState(Boolean(imageUrl));

  useEffect(() => {
    setShowImage(Boolean(imageUrl));
  }, [imageUrl]);

  const handleOpen = () => {
    navigate("/dataset", { state: { selectedDataset: id } });
  };

  const handleDownload = () => {
    if (link) {
      window.open(link, "_blank", "noopener,noreferrer");
      return;
    }

    const fallback = new Blob(
      [`Dataset: ${title}\n\n${description || "No description provided."}`],
      {
        type: "text/plain;charset=utf-8",
      },
    );
    saveAs(fallback, `${title || "dataset"}.txt`);
  };

  return (
    <Card className="dataset-list-card">
      {showImage ? (
        <Box className="dataset-list-card__media-wrap">
          <CardMedia
            component="img"
            image={imageUrl ?? ""}
            alt={`${title} preview`}
            className="dataset-list-card__media"
            onError={() => setShowImage(false)}
          />
          <Chip
            className="dataset-list-card__chip"
            label={fileName ? "Ready to view" : "Catalog item"}
          />
        </Box>
      ) : null}

      <CardContent className="dataset-list-card__content">
        <Box className="dataset-list-card__header">
          <Box className="dataset-list-card__title-block">
            {!showImage ? (
              <Chip
                className="dataset-list-card__inline-chip"
                label={fileName ? "Ready to view" : "Catalog item"}
                size="small"
              />
            ) : null}
            <Typography variant="h5">{title}</Typography>
          </Box>
          {user ? (
            <Stack direction="row" spacing={0.5}>
              <IconButton aria-label="edit dataset" onClick={onEdit}>
                <EditRoundedIcon />
              </IconButton>
              <IconButton aria-label="delete dataset" onClick={onDelete}>
                <DeleteOutlineRoundedIcon />
              </IconButton>
            </Stack>
          ) : null}
        </Box>

        <Typography variant="body1" className="dataset-list-card__description">
          {description || "No description has been added for this dataset yet."}
        </Typography>

        <Box className="dataset-list-card__footer">
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={id} size="small" variant="outlined" />
            {fileName ? <Chip label={fileName} size="small" variant="outlined" /> : null}
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
            <Button
              variant="outlined"
              startIcon={<DownloadRoundedIcon />}
              onClick={handleDownload}
            >
              Download
            </Button>
            <Button
              variant="contained"
              startIcon={<OpenInNewRoundedIcon />}
              onClick={handleOpen}
            >
              Open dataset
            </Button>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
