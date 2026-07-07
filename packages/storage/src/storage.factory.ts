import type { StorageDriver } from "./storage.interface";
import { LocalDriver } from "./drivers/local.driver";
import { S3Driver } from "./drivers/s3.driver";

export function createStorage(): StorageDriver {
  const driver = process.env.STORAGE_DRIVER ?? "local";

  switch (driver) {
    case "s3":
      return new S3Driver(
        process.env.AWS_BUCKET ?? "crm",
        undefined,
        process.env.AWS_REGION,
      );
    case "r2":
      return new S3Driver(
        process.env.R2_BUCKET ?? "crm",
        `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      );
    case "local":
    default:
      return new LocalDriver(process.env.STORAGE_LOCAL_PATH ?? "./uploads");
  }
}
