import "./DatasetCard.scss";
import { useEffect, useState } from "react";
import { Box, CircularProgress, Typography } from "@mui/material";
import { DataGrid, GridColDef, GridRowsProp } from "@mui/x-data-grid";
import { getDatasetPreview } from "../../api/contentApi.ts";
import { DatasetPreview } from "../../types/DatasetPreview.ts";

interface DatasetCardProps {
  selectedDataset: string;
}

export default function DatasetCard({ selectedDataset }: DatasetCardProps) {
  const [sheetData, setSheetData] = useState<DatasetPreview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchSelectedDataset = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        if (isMounted) {
          setSheetData(await getDatasetPreview(selectedDataset));
        }
      } catch (error) {
        console.error("Error fetching dataset:", error);
        if (isMounted) {
          setSheetData(null);
          setErrorMessage("Unable to load this dataset right now.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void fetchSelectedDataset();

    return () => {
      isMounted = false;
    };
  }, [selectedDataset]);

  const rows: GridRowsProp =
    sheetData?.rows.map((valueRow, rowIndex) => {
      const row: Record<string, string | number> = { id: rowIndex };
      sheetData.columns.forEach((columnName, columnIndex) => {
        row[`col${columnIndex}`] = valueRow[columnName] ?? "";
      });

      return row;
    }) ?? [];

  const columns: GridColDef[] =
    sheetData?.columns.map((headerName, columnIndex) => ({
      field: `col${columnIndex}`,
      headerName: headerName || `Column ${columnIndex + 1}`,
      minWidth: 180,
      flex: 1,
      editable: false,
    })) ?? [];

  return (
    <Box className="dataset-card-surface">
      <Box className="dataset-card-surface__meta">
        <Box>
          <Typography variant="h5">Table preview</Typography>
          <Typography variant="body2" className="dataset-card-surface__copy">
            Scroll horizontally for wide tables. Data is loaded directly from the
            published source link for the selected dataset.
          </Typography>
        </Box>
        {!isLoading && !errorMessage ? (
          <Typography variant="body2" className="dataset-card-surface__metrics">
            {sheetData?.rowCount ?? rows.length} rows • {sheetData?.columnCount ?? columns.length} columns
          </Typography>
        ) : null}
      </Box>

      {isLoading ? (
        <Box className="dataset-card-surface__state">
          <CircularProgress size={28} />
          <Typography variant="body1">Loading dataset contents...</Typography>
        </Box>
      ) : null}

      {!isLoading && errorMessage ? (
        <Box className="dataset-card-surface__state">
          <Typography variant="body1">{errorMessage}</Typography>
        </Box>
      ) : null}

      {!isLoading && !errorMessage ? (
        <Box className="dataset-card-surface__grid">
          <DataGrid
            rows={rows}
            columns={columns}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 10,
                  page: 0,
                },
              },
            }}
            sx={{
              border: "none",
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: "rgba(23, 76, 60, 0.06)",
                borderBottom: "1px solid rgba(23, 76, 60, 0.08)",
              },
              "& .MuiDataGrid-cell": {
                borderColor: "rgba(23, 76, 60, 0.06)",
              },
            }}
          />
        </Box>
      ) : null}
    </Box>
  );
}
