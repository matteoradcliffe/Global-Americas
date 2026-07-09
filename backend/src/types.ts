export interface DatasetRecord {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description: string;
  status: "draft" | "published" | "archived";
  legacySourceEditUrl: string | null;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  imageUrl: string | null;
  primaryDataUrl: string | null;
  dataFileName: string | null;
  imageFileName: string | null;
}

export interface BlogPostRecord {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  bodyMarkdown: string;
  status: "draft" | "published" | "archived";
  publishedAt: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SiteContentRecord {
  id: string;
  contentKey: string;
  title: string;
  bodyMarkdown: string;
  status: "draft" | "published";
  createdAt: string;
  updatedAt: string;
}
