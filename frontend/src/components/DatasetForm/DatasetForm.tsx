import "./DatasetForm.scss";
import { useEffect, useState } from "react";
import {
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { createDataset, updateDataset } from "../../api/contentApi.ts";
import type { Dataset } from "../../types/Dataset.ts";

interface DatasetFormProps {
  close?: () => void;
  state?: Partial<Dataset>;
  onSaved?: () => Promise<void> | void;
}

const initialState = {
  title: "",
  description: "",
  fileName: "",
  imageFileName: "",
  edit_link: "",
  link: "",
};
export default function DatasetForm({ close, state, onSaved }: DatasetFormProps) {
  const [title, setTitle] = useState(initialState.title);
  const [description, setDescription] = useState(initialState.description);
  const [fileName, setFileName] = useState(initialState.fileName);
  const [imageFileName, setImageFileName] = useState(initialState.imageFileName);
  const [editLink, setEditLink] = useState(initialState.edit_link);
  const [viewLink, setViewLink] = useState(initialState.link);
  const [summary, setSummary] = useState("");
  const [status, setStatus] = useState<Dataset["status"]>("published");
  const [tags, setTags] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<File | undefined>(undefined);
  const [selectedDatasetFile, setSelectedDatasetFile] = useState<File | undefined>(undefined);

  useEffect(() => {
    if (!state) {
      return;
    }

    setTitle(state.title ?? "");
    setSummary(state.summary ?? "");
    setDescription(state.description ?? "");
    setFileName(state.dataFileName ?? "");
    setImageFileName(state.imageFileName ?? "");
    setEditLink(state.legacySourceEditUrl ?? "");
    setViewLink(state.primaryDataUrl ?? "");
    setStatus(state.status ?? "published");
    setTags(state.tags?.join(", ") ?? "");
  }, [state]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setFileName(file?.name ?? "");
    setSelectedDatasetFile(file);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setImageFileName(file?.name ?? "");
    setSelectedPhoto(file);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", trimmedTitle);
      formData.append("summary", summary);
      formData.append("description", description);
      formData.append("status", status);
      formData.append("legacySourceEditUrl", editLink);
      formData.append("externalDataUrl", viewLink);
      formData.append("tags", tags);

      if (selectedDatasetFile) {
        formData.append("datasetFile", selectedDatasetFile);
      }

      if (selectedPhoto) {
        formData.append("imageFile", selectedPhoto);
      }

      if (state?.id) {
        await updateDataset(state.id, formData);
      } else {
        await createDataset(formData);
      }

      setTitle(initialState.title);
      setSummary("");
      setDescription(initialState.description);
      setFileName(initialState.fileName);
      setImageFileName(initialState.imageFileName);
      setEditLink(initialState.edit_link);
      setViewLink(initialState.link);
      setStatus("published");
      setTags("");
      setSelectedDatasetFile(undefined);
      setSelectedPhoto(undefined);
      await onSaved?.();
      close?.();
    } catch (error) {
      console.error("Error adding document:", error);
    }
  };

  return (
    <Box className="dataset-form">
      <Box className="dataset-form__container">
        <Typography variant="h4">
          {state ? "Edit dataset" : "New dataset"}
        </Typography>
        <Typography variant="body2" className="dataset-form__copy">
          Add the catalog metadata, the published CSV link, and an optional visual
          preview image.
        </Typography>

        <Box component="form" onSubmit={handleSubmit} className="dataset-form__fields">
          <TextField
            required
            label="Dataset name"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            helperText=" "
          />

          <TextField
            label="Summary"
            value={summary}
            onChange={(event) => setSummary(event.target.value)}
          />

          <TextField
            label="Description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            multiline
            minRows={4}
          />

          <TextField
            label="Edit link"
            value={editLink}
            onChange={(event) => setEditLink(event.target.value)}
          />

          <TextField
            label="View link"
            value={viewLink}
            onChange={(event) => setViewLink(event.target.value)}
          />

          <TextField
            label="Tags"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            helperText="Comma-separated tags"
          />

          <TextField
            select
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value as Dataset["status"])}
          >
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="published">Published</MenuItem>
            <MenuItem value="archived">Archived</MenuItem>
          </TextField>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button
              variant="outlined"
              component="label"
              startIcon={<AddRoundedIcon />}
              fullWidth
            >
              Upload data file
              <input type="file" hidden onChange={handleFileChange} />
            </Button>

            <Button
              variant="outlined"
              component="label"
              startIcon={<AddRoundedIcon />}
              fullWidth
            >
              Upload image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageChange}
              />
            </Button>
          </Stack>

          <Stack spacing={0.5} className="dataset-form__file-meta">
            {fileName ? <Typography variant="body2">Data file: {fileName}</Typography> : null}
            {imageFileName ? (
              <Typography variant="body2">Preview image: {imageFileName}</Typography>
            ) : null}
          </Stack>

          <Stack direction="row" spacing={1.25} justifyContent="flex-end">
            {close ? (
              <Button variant="text" onClick={close}>
                Cancel
              </Button>
            ) : null}
            <Button type="submit" variant="contained">
              {state ? "Save changes" : "Post dataset"}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
