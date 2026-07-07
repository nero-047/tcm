import { Injectable } from "@nestjs/common";
import { createStorage, type StorageDriver } from "@crm/storage";

@Injectable()
export class StorageService {
  private driver: StorageDriver;

  constructor() {
    this.driver = createStorage();
  }

  getDriver(): StorageDriver {
    return this.driver;
  }
}
