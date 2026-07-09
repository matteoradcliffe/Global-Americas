export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary?: string | null;
  bodyMarkdown: string;
  status: "draft" | "published" | "archived";
  publishedAt?: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}
