import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { requireAdmin, AuthenticatedRequest } from "../middleware/auth.js";
import {
  createDataset,
  deleteDataset,
  listDatasets,
  updateDataset,
} from "../repositories/datasetsRepository.js";
import {
  deleteSiteContent,
  deleteBlogPost,
  listBlogPosts,
  listSiteContent,
  upsertBlogPost,
  upsertSiteContent,
} from "../repositories/contentRepository.js";
import { uploadBuffer } from "../services/storageService.js";

const upload = multer({ storage: multer.memoryStorage() });
const datasetSchema = z.object({
  title: z.string().min(1),
  summary: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(["draft", "published", "archived"]).default("published"),
  legacySourceEditUrl: z.string().optional(),
  externalDataUrl: z.string().optional(),
  tags: z.string().optional(),
});

const blogPostSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1),
  summary: z.string().optional(),
  bodyMarkdown: z.string().default(""),
  status: z.enum(["draft", "published", "archived"]),
  publishedAt: z.string().optional().nullable(),
});

const siteContentSchema = z.object({
  id: z.string().uuid().optional(),
  contentKey: z.string().min(1),
  title: z.string().min(1),
  bodyMarkdown: z.string().default(""),
  status: z.enum(["draft", "published"]),
});

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get("/me", (request: AuthenticatedRequest, response) => {
  response.json({
    email: request.adminUser?.email,
    userId: request.adminUser?.userId,
  });
});

adminRouter.get("/datasets", async (_request, response, next) => {
  try {
    response.json(await listDatasets());
  } catch (error) {
    next(error);
  }
});

adminRouter.post(
  "/datasets",
  upload.fields([
    { name: "datasetFile", maxCount: 1 },
    { name: "imageFile", maxCount: 1 },
  ]),
  async (request: AuthenticatedRequest, response, next) => {
    try {
      const input = datasetSchema.parse(request.body);
      const tags = input.tags
        ? input.tags.split(",").map((value) => value.trim()).filter(Boolean)
        : [];

      const dataset = await createDataset({
        userId: request.adminUser?.userId ?? null,
        input: {
          title: input.title,
          summary: input.summary,
          description: input.description,
          status: input.status,
          legacySourceEditUrl: input.legacySourceEditUrl,
          tags,
        },
      });

      const uploadedFiles = request.files as
        | {
            datasetFile?: Express.Multer.File[];
            imageFile?: Express.Multer.File[];
          }
        | undefined;

      const files = [];

      if (input.externalDataUrl) {
        files.push({
          kind: "data" as const,
          storageProvider: "external_url" as const,
          originalFilename: `${dataset.slug}.csv`,
          externalUrl: input.externalDataUrl,
          isPrimary: true,
        });
      }

      if (uploadedFiles?.datasetFile?.[0]) {
        const uploadedObject = await uploadBuffer({
          datasetId: dataset.id,
          kind: "data",
          originalFilename: uploadedFiles.datasetFile[0].originalname,
          mimeType: uploadedFiles.datasetFile[0].mimetype,
          buffer: uploadedFiles.datasetFile[0].buffer,
        });

        files.push({
          kind: "data" as const,
          storageProvider: "gcs" as const,
          originalFilename: uploadedFiles.datasetFile[0].originalname,
          bucketName: uploadedObject.bucketName,
          objectPath: uploadedObject.objectPath,
          publicUrl: uploadedObject.publicUrl,
          mimeType: uploadedObject.mimeType,
          byteSize: uploadedObject.byteSize,
          isPrimary: true,
        });
      }

      if (uploadedFiles?.imageFile?.[0]) {
        const uploadedObject = await uploadBuffer({
          datasetId: dataset.id,
          kind: "image",
          originalFilename: uploadedFiles.imageFile[0].originalname,
          mimeType: uploadedFiles.imageFile[0].mimetype,
          buffer: uploadedFiles.imageFile[0].buffer,
        });

        files.push({
          kind: "image" as const,
          storageProvider: "gcs" as const,
          originalFilename: uploadedFiles.imageFile[0].originalname,
          bucketName: uploadedObject.bucketName,
          objectPath: uploadedObject.objectPath,
          publicUrl: uploadedObject.publicUrl,
          mimeType: uploadedObject.mimeType,
          byteSize: uploadedObject.byteSize,
          isPrimary: true,
        });
      }

      if (files.length > 0) {
        await updateDataset({
          id: dataset.id,
          input: {
            title: input.title,
            summary: input.summary,
            description: input.description,
            status: input.status,
            legacySourceEditUrl: input.legacySourceEditUrl,
            tags,
          },
          files,
        });
      }

      response.status(201).json(await listDatasets());
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.put(
  "/datasets/:id",
  upload.fields([
    { name: "datasetFile", maxCount: 1 },
    { name: "imageFile", maxCount: 1 },
  ]),
  async (request, response, next) => {
    try {
      const datasetId = request.params.id as string;
      const input = datasetSchema.parse(request.body);
      const tags = input.tags
        ? input.tags.split(",").map((value) => value.trim()).filter(Boolean)
        : [];

      const uploadedFiles = request.files as
        | {
            datasetFile?: Express.Multer.File[];
            imageFile?: Express.Multer.File[];
          }
        | undefined;

      const files = [];

      if (input.externalDataUrl) {
        files.push({
          kind: "data" as const,
          storageProvider: "external_url" as const,
          originalFilename: `${datasetId}.csv`,
          externalUrl: input.externalDataUrl,
          isPrimary: true,
        });
      }

      if (uploadedFiles?.datasetFile?.[0]) {
        const uploadedObject = await uploadBuffer({
          datasetId,
          kind: "data",
          originalFilename: uploadedFiles.datasetFile[0].originalname,
          mimeType: uploadedFiles.datasetFile[0].mimetype,
          buffer: uploadedFiles.datasetFile[0].buffer,
        });

        files.push({
          kind: "data" as const,
          storageProvider: "gcs" as const,
          originalFilename: uploadedFiles.datasetFile[0].originalname,
          bucketName: uploadedObject.bucketName,
          objectPath: uploadedObject.objectPath,
          publicUrl: uploadedObject.publicUrl,
          mimeType: uploadedObject.mimeType,
          byteSize: uploadedObject.byteSize,
          isPrimary: true,
        });
      }

      if (uploadedFiles?.imageFile?.[0]) {
        const uploadedObject = await uploadBuffer({
          datasetId,
          kind: "image",
          originalFilename: uploadedFiles.imageFile[0].originalname,
          mimeType: uploadedFiles.imageFile[0].mimetype,
          buffer: uploadedFiles.imageFile[0].buffer,
        });

        files.push({
          kind: "image" as const,
          storageProvider: "gcs" as const,
          originalFilename: uploadedFiles.imageFile[0].originalname,
          bucketName: uploadedObject.bucketName,
          objectPath: uploadedObject.objectPath,
          publicUrl: uploadedObject.publicUrl,
          mimeType: uploadedObject.mimeType,
          byteSize: uploadedObject.byteSize,
          isPrimary: true,
        });
      }

      await updateDataset({
        id: datasetId,
        input: {
          title: input.title,
          summary: input.summary,
          description: input.description,
          status: input.status,
          legacySourceEditUrl: input.legacySourceEditUrl,
          tags,
        },
        files,
      });

      response.json(await listDatasets());
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.delete("/datasets/:id", async (request, response, next) => {
  try {
    await deleteDataset(request.params.id);
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/blog-posts", async (_request, response, next) => {
  try {
    response.json(await listBlogPosts(true));
  } catch (error) {
    next(error);
  }
});

adminRouter.post("/blog-posts", async (request, response, next) => {
  try {
    const input = blogPostSchema.parse(request.body);
    response.status(201).json(await upsertBlogPost(input));
  } catch (error) {
    next(error);
  }
});

adminRouter.put("/blog-posts/:id", async (request, response, next) => {
  try {
    const input = blogPostSchema.parse({ ...request.body, id: request.params.id });
    response.json(await upsertBlogPost(input));
  } catch (error) {
    next(error);
  }
});

adminRouter.delete("/blog-posts/:id", async (request, response, next) => {
  try {
    await deleteBlogPost(request.params.id);
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/site-content", async (_request, response, next) => {
  try {
    response.json(await listSiteContent(true));
  } catch (error) {
    next(error);
  }
});

adminRouter.post("/site-content", async (request, response, next) => {
  try {
    const input = siteContentSchema.parse(request.body);
    response.status(201).json(await upsertSiteContent(input));
  } catch (error) {
    next(error);
  }
});

adminRouter.put("/site-content/:id", async (request, response, next) => {
  try {
    const input = siteContentSchema.parse({ ...request.body, id: request.params.id });
    response.json(await upsertSiteContent(input));
  } catch (error) {
    next(error);
  }
});

adminRouter.delete("/site-content/:id", async (request, response, next) => {
  try {
    await deleteSiteContent(request.params.id);
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});
