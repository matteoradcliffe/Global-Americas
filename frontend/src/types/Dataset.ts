export interface Dataset {
  id: string;
  slug: string;
  title: string;
  summary?: string | null;
  description: string;
  status: "draft" | "published" | "archived";
  legacySourceEditUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  imageUrl?: string | null;
  primaryDataUrl?: string | null;
  dataFileName?: string | null;
  imageFileName?: string | null;
}
