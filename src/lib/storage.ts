import { createClient } from "@/lib/supabase/client";

export async function uploadFile(bucket: string, path: string, file: File) {
  const supabase = createClient();
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  return data.path;
}

export async function getFileUrl(bucket: string, path: string) {
  const supabase = createClient();
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl;
}

export async function deleteFile(bucket: string, path: string) {
  const supabase = createClient();
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
}
