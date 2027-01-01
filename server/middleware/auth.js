import users from "../Modals/Auth.js";
import { getFirebaseAdmin } from "../config/firebaseAdmin.js";

function extractBearerToken(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  return header.slice(7).trim() || null;
}

async function resolveDbUser(decodedToken) {
  const email = decodedToken.email;
  if (!email) return null;

  let userDoc = await users.findOne({ email });
  if (!userDoc) {
    userDoc = await users.create({
      email,
      name: decodedToken.name || email.split("@")[0],
      image: decodedToken.picture || "",
      firebaseUid: decodedToken.uid,
    });
  } else {
    let changed = false;
    if (decodedToken.uid && userDoc.firebaseUid !== decodedToken.uid) {
      userDoc.firebaseUid = decodedToken.uid;
      changed = true;
    }
    if (decodedToken.picture && !userDoc.image) {
      userDoc.image = decodedToken.picture;
      changed = true;
    }
    if (changed) await userDoc.save();
  }
  return userDoc;
}

export const verifyAuth = async (req, res, next) => {
  const admin = getFirebaseAdmin();
  if (!admin) {
    return res.status(503).json({
      message: "Authentication service is not configured on the server.",
    });
  }

  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.firebaseUser = decoded;
    const dbUser = await resolveDbUser(decoded);
    if (!dbUser) {
      return res.status(401).json({ message: "Account email unavailable" });
    }
    req.dbUser = dbUser;
    return next();
  } catch (err) {
    console.error("[Auth] Token verification failed:", err.message);
    return res.status(401).json({ message: "Invalid or expired auth token" });
  }
};

export const optionalAuth = async (req, res, next) => {
  const admin = getFirebaseAdmin();
  const token = extractBearerToken(req);
  if (!admin || !token) return next();

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.firebaseUser = decoded;
    req.dbUser = await resolveDbUser(decoded);
  } catch {
    // Proceed anonymously on optional auth endpoints
  }
  return next();
};
