import { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { upsertAdminUser } from "../repositories/usersRepository.js";
import { getFirebaseAdminAuth } from "../services/firebaseAdmin.js";

export interface AuthenticatedRequest extends Request {
  adminUser?: {
    firebaseUid: string;
    email: string;
    userId: string;
  };
}

export async function requireAdmin(
  request: AuthenticatedRequest,
  response: Response,
  next: NextFunction,
) {
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    response.status(401).json({ error: "Missing bearer token." });
    return;
  }

  try {
    const token = authorization.replace("Bearer ", "");
    const decoded = await getFirebaseAdminAuth().verifyIdToken(token);
    const email = decoded.email?.toLowerCase();

    if (!email) {
      response.status(403).json({ error: "Authenticated user email is missing." });
      return;
    }

    if (env.ADMIN_EMAIL_ALLOWLIST.length > 0 && !env.ADMIN_EMAIL_ALLOWLIST.includes(email)) {
      response.status(403).json({ error: "User is not allowed to access admin endpoints." });
      return;
    }

    const adminUser = await upsertAdminUser({
      firebaseUid: decoded.uid,
      email,
      displayName: decoded.name,
    });

    request.adminUser = {
      firebaseUid: decoded.uid,
      email,
      userId: adminUser.id,
    };

    next();
  } catch (error) {
    console.error("Admin auth verification failed:", error);
    response.status(401).json({ error: "Invalid authentication token." });
  }
}
