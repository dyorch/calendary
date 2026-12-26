import { COVER_MAX_BYTES } from "@calendary/shared";
import { randomSuffix } from "../../core/crypto";
import { ApiError } from "../../core/errors";
import { detectImageType } from "./image-type";

const ID_LENGTH = 24;

/** Cover photos in R2, under a random id that says nothing about the event. */
export class CoverStore {
  constructor(private readonly bucket: R2Bucket) {}

  async save(photo: ArrayBuffer): Promise<string> {
    if (photo.byteLength > COVER_MAX_BYTES) throw new ApiError(413, "cover_too_large");
    // The declared type cannot be trusted: this is served back to other people.
    const contentType = detectImageType(new Uint8Array(photo));
    if (!contentType) throw new ApiError(415, "cover_invalid");

    const id = randomSuffix(ID_LENGTH);
    await this.bucket.put(id, photo, { httpMetadata: { contentType } });
    return id;
  }

  find(id: string): Promise<R2ObjectBody | null> {
    return this.bucket.get(id);
  }

  delete(id: string): Promise<void> {
    return this.bucket.delete(id);
  }
}
