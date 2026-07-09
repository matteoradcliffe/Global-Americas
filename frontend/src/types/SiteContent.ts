export interface SiteContent {
  id: string;
  contentKey: string;
  title: string;
  bodyMarkdown: string;
  status: "draft" | "published";
  createdAt: string;
  updatedAt: string;
}
