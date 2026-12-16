import { supabase } from "@/integrations/supabase/client";
import { MEDIA_PREFIX } from "./portfolio-schema";

const TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MAX_BYTES = 5 * 1024 * 1024;

/** Uploads a picture into the signed-in member's own folder and returns the address to save. */
export async function uploadImage(file: File, userId: string): Promise<string> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error("Use a PNG, JPG, WebP or GIF image.");
  if (file.size > MAX_BYTES) throw new Error("Images can be up to 5 MB.");
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("portfolio-media")
    .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error("The image couldn't be uploaded. Please try again.");
  return `${MEDIA_PREFIX}${path}`;
}
