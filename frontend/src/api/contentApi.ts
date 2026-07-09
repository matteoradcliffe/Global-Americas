import { apiAdminFetch, apiFetch } from "./client.ts";
import { BlogPost } from "../types/BlogPost.ts";
import { Dataset } from "../types/Dataset.ts";
import { DatasetPreview } from "../types/DatasetPreview.ts";
import { SiteContent } from "../types/SiteContent.ts";
import {
  createDatasetInFirebase,
  deleteDatasetInFirebase,
  getDatasetFromFirebase,
  getDatasetPreviewFromFirebase,
  listDatasetsFromFirebase,
  updateDatasetInFirebase,
} from "./firebaseFallback.ts";

export async function listDatasets() {
  try {
    return await apiFetch<Dataset[]>("/datasets");
  } catch (error) {
    console.warn("Falling back to Firebase dataset listing:", error);
    return listDatasetsFromFirebase();
  }
}

export async function getDataset(idOrSlug: string) {
  try {
    return await apiFetch<Dataset>(`/datasets/${encodeURIComponent(idOrSlug)}`);
  } catch (error) {
    console.warn("Falling back to Firebase dataset fetch:", error);
    const dataset = await getDatasetFromFirebase(idOrSlug);

    if (!dataset) {
      throw error;
    }

    return dataset;
  }
}

export async function getDatasetPreview(idOrSlug: string) {
  try {
    return await apiFetch<DatasetPreview>(
      `/datasets/${encodeURIComponent(idOrSlug)}/preview`,
    );
  } catch (error) {
    console.warn("Falling back to Firebase dataset preview:", error);
    return getDatasetPreviewFromFirebase(idOrSlug);
  }
}

export async function adminListDatasets() {
  try {
    return await apiAdminFetch<Dataset[]>("/admin/datasets");
  } catch (error) {
    console.warn("Falling back to Firebase admin dataset listing:", error);
    return listDatasetsFromFirebase();
  }
}

export async function createDataset(formData: FormData) {
  try {
    return await apiAdminFetch<Dataset[]>("/admin/datasets", {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    console.warn("Falling back to Firebase dataset create:", error);
    return createDatasetInFirebase(formData);
  }
}

export async function updateDataset(id: string, formData: FormData) {
  try {
    return await apiAdminFetch<Dataset[]>(`/admin/datasets/${id}`, {
      method: "PUT",
      body: formData,
    });
  } catch (error) {
    console.warn("Falling back to Firebase dataset update:", error);
    return updateDatasetInFirebase(id, formData);
  }
}

export async function deleteDataset(id: string) {
  try {
    return await apiAdminFetch<void>(`/admin/datasets/${id}`, {
      method: "DELETE",
    });
  } catch (error) {
    console.warn("Falling back to Firebase dataset delete:", error);
    return deleteDatasetInFirebase(id);
  }
}

export const listBlogPosts = () => apiFetch<BlogPost[]>("/blog-posts");
export const getBlogPost = (slug: string) =>
  apiFetch<BlogPost>(`/blog-posts/${encodeURIComponent(slug)}`);
export const adminListBlogPosts = () => apiAdminFetch<BlogPost[]>("/admin/blog-posts");

export const upsertBlogPost = (payload: Partial<BlogPost> & Pick<BlogPost, "title" | "bodyMarkdown" | "status">) =>
  apiAdminFetch<{ id: string }>(payload.id ? `/admin/blog-posts/${payload.id}` : "/admin/blog-posts", {
    method: payload.id ? "PUT" : "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

export const removeBlogPost = (id: string) =>
  apiAdminFetch<void>(`/admin/blog-posts/${id}`, {
    method: "DELETE",
  });

export const listSiteContent = () => apiFetch<SiteContent[]>("/site-content");
export const getSiteContent = (contentKey: string) =>
  apiFetch<SiteContent>(`/site-content/${encodeURIComponent(contentKey)}`);
export const adminListSiteContent = () => apiAdminFetch<SiteContent[]>("/admin/site-content");

export const upsertSiteContent = (
  payload: Partial<SiteContent> & Pick<SiteContent, "contentKey" | "title" | "bodyMarkdown" | "status">,
) =>
  apiAdminFetch<{ id: string }>(payload.id ? `/admin/site-content/${payload.id}` : "/admin/site-content", {
    method: payload.id ? "PUT" : "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

export const removeSiteContent = (id: string) =>
  apiAdminFetch<void>(`/admin/site-content/${id}`, {
    method: "DELETE",
  });
