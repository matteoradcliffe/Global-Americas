import { Router } from "express";
import {
  getBlogPostBySlug,
  getSiteContentByKey,
  listBlogPosts,
  listSiteContent,
} from "../repositories/contentRepository.js";
import {
  getDatasetByIdOrSlug,
  getPrimaryDataFileForDataset,
  listDatasets,
} from "../repositories/datasetsRepository.js";
import { downloadObjectAsString } from "../services/storageService.js";
import { parseCsvPreview } from "../utils/csv.js";

export const publicRouter = Router();

publicRouter.get("/datasets", async (_request, response, next) => {
  try {
    response.json(await listDatasets());
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/datasets/:idOrSlug", async (request, response, next) => {
  try {
    const dataset = await getDatasetByIdOrSlug(request.params.idOrSlug);

    if (!dataset) {
      response.status(404).json({ error: "Dataset not found." });
      return;
    }

    response.json(dataset);
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/datasets/:idOrSlug/preview", async (request, response, next) => {
  try {
    const file = await getPrimaryDataFileForDataset(request.params.idOrSlug);

    if (!file) {
      response.status(404).json({ error: "No primary dataset file found." });
      return;
    }

    let csvContents = "";

    if (file.storageProvider === "external_url" && file.externalUrl) {
      const result = await fetch(file.externalUrl);
      csvContents = await result.text();
    } else if (file.storageProvider === "gcs" && file.bucketName && file.objectPath) {
      csvContents = await downloadObjectAsString(file.bucketName, file.objectPath);
    } else {
      response.status(400).json({ error: "Dataset file configuration is invalid." });
      return;
    }

    response.json(parseCsvPreview(csvContents));
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/blog-posts", async (_request, response, next) => {
  try {
    response.json(await listBlogPosts(false));
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/blog-posts/:slug", async (request, response, next) => {
  try {
    const blogPost = await getBlogPostBySlug(request.params.slug, false);

    if (!blogPost) {
      response.status(404).json({ error: "Blog post not found." });
      return;
    }

    response.json(blogPost);
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/site-content", async (_request, response, next) => {
  try {
    response.json(await listSiteContent(false));
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/site-content/:key", async (request, response, next) => {
  try {
    const content = await getSiteContentByKey(request.params.key, false);

    if (!content) {
      response.status(404).json({ error: "Content not found." });
      return;
    }

    response.json(content);
  } catch (error) {
    next(error);
  }
});
