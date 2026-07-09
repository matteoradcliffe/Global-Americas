export interface DatasetListCardProps {
  id: string;
  imageUrl?: string | null;
  title: string;
  description: string;
  fileName?: string | null;
  link?: string | null;
  editLink?: string | null;
  onEdit: () => void;
  onDelete: () => void;
}
