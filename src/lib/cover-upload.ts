import { supabase } from "@/integrations/supabase/client";
type ImageProfile = "cover" | "inline" | "avatar" | "profile-cover";

export function validateImage(file: File, profile: ImageProfile) {
  const avatar = profile === "avatar";
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!avatar && profile !== "profile-cover") allowed.push("image/gif");
  const limit = avatar ? 2 : 5;
  if (!allowed.includes(file.type) || !file.size || file.size > limit * 1024 * 1024) {
    throw new Error(
      `Choose a JPG, PNG, WebP${avatar || profile === "profile-cover" ? "" : ", or GIF"} image up to ${limit} MB.`,
    );
  }
}

async function optimizeImage(file: File, profile: ImageProfile): Promise<File> {
  // Preserve animation and transparency when conversion is unsupported.
  if (file.type === "image/gif" || typeof createImageBitmap !== "function") return file;
  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await createImageBitmap(file);
    const maxEdge = profile === "avatar" ? 384 : 1600;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", profile === "avatar" ? 0.8 : 0.78),
    );
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", {
      type: blob.type,
    });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}

export async function uploadImage(
  file: File,
  userId: string,
  profile: ImageProfile,
): Promise<string> {
  validateImage(file, profile);
  file = await optimizeImage(file, profile);
  const extensions: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  const ext = extensions[file.type];
  if (!ext) throw new Error("Unsupported image format.");
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const bucket = supabase.storage.from(
    profile === "avatar"
      ? "profile-avatars"
      : profile === "profile-cover"
        ? "profile-covers"
        : "post-covers",
  );
  const { error } = await bucket.upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}

export function uploadCoverImage(file: File, userId: string) {
  return uploadImage(file, userId, "cover");
}
