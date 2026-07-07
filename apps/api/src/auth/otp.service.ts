import { Injectable } from "@nestjs/common";

@Injectable()
export class OtpService {
  private store = new Map<number, { code: string; expiresAt: number }>();

  generate(userId: number): string {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    this.store.set(userId, { code, expiresAt: Date.now() + 15 * 60 * 1000 });
    return code;
  }

  verify(userId: number, code: string): boolean {
    const entry = this.store.get(userId);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(userId);
      return false;
    }
    return entry.code === code;
  }
}
