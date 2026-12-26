import { useCallback, useEffect, useState } from "react";
import { shrinkPhoto } from "@/shared/lib/shrink-photo";

/** A photo picked from the device, ready to upload and with a URL to show it. */
export function usePhoto() {
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUnreadable, setUnreadable] = useState(false);

  useEffect(() => {
    if (!photo) return undefined;
    const url = URL.createObjectURL(photo);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreviewUrl(null);
    };
  }, [photo]);

  const pick = useCallback(async (file: File) => {
    try {
      setPhoto(await shrinkPhoto(file));
      setUnreadable(false);
    } catch {
      setUnreadable(true);
    }
  }, []);

  const clear = useCallback(() => {
    setPhoto(null);
    setUnreadable(false);
  }, []);

  return { photo, previewUrl, isUnreadable, pick, clear };
}
