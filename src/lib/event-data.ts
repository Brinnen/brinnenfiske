type NameRow = {
  user_id: string | null;
  display_name: string | null;
  email: string;
};

/** Build a userId → display name map from event participants (avoids fetching all profiles). */
export function participantNameMap(rows: NameRow[] | null | undefined) {
  return Object.fromEntries(
    (rows || [])
      .filter((row): row is NameRow & { user_id: string } => Boolean(row.user_id))
      .map((row) => [row.user_id, row.display_name || row.email]),
  );
}

type StorageClient = {
  storage: {
    from: (bucket: string) => {
      createSignedUrls: (
        paths: string[],
        expiresIn: number,
      ) => Promise<{
        data:
          | Array<{
              path: string | null;
              signedUrl: string | null;
              error?: string | null;
            } | null>
          | null;
        error?: unknown;
      }>;
    };
  };
};

export async function signedUrlMap(
  supabase: StorageClient,
  bucket: string,
  items: Array<{ id: string; file_path: string }>,
) {
  if (!items.length) return {} as Record<string, string>;

  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrls(
      items.map((item) => item.file_path),
      3600,
    );

  const byPath = new Map(items.map((item) => [item.file_path, item.id]));
  const urls: Record<string, string> = {};
  for (const entry of data || []) {
    if (!entry?.path || !entry.signedUrl) continue;
    const id = byPath.get(entry.path);
    if (id) urls[id] = entry.signedUrl;
  }
  return urls;
}
