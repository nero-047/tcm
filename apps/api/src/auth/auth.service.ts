import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { db, users, sessions, memberships, tenants } from "@crm/db";
import { eq, and, isNull } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { AuditService } from "../common/audit.service";
import { EmailQueueService } from "../common/email-queue.service";

@Injectable()
export class AuthService {
  constructor(
    private jwt: JwtService,
    private audit: AuditService,
    private email: EmailQueueService,
  ) {}

  async signUp(data: { name: string; email: string; password: string }) {
    const existing = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
    if (existing.length > 0) throw new ConflictException("Email already in use");

    const passwordHash = await bcrypt.hash(data.password, 12);
    const [user] = await db
      .insert(users)
      .values({ name: data.name, email: data.email, passwordHash })
      .returning();

    return { user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, emailVerifiedAt: user.emailVerifiedAt, createdAt: user.createdAt.toISOString() } };
  }

  async signIn(email: string, password: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) throw new UnauthorizedException("Invalid credentials");

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException("Invalid credentials");

    const tokenHash = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await db.insert(sessions).values({
      userId: user.id,
      tokenHash: await bcrypt.hash(tokenHash, 10),
      expiresAt,
    });

    const accessToken = this.jwt.sign({ sub: user.id, email: user.email });

    const userTenants = await db
      .select({
        id: tenants.id,
        name: tenants.name,
        slug: tenants.slug,
      })
      .from(memberships)
      .innerJoin(tenants, eq(memberships.tenantId, tenants.id))
      .where(eq(memberships.userId, user.id));

    return {
      accessToken,
      refreshToken: tokenHash,
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null, createdAt: user.createdAt.toISOString() },
      tenants: userTenants,
    };
  }

  async getMe(userId: number) {
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) throw new UnauthorizedException("User not found");

    const userTenants = await db
      .select({ id: tenants.id, name: tenants.name, slug: tenants.slug })
      .from(memberships)
      .innerJoin(tenants, eq(memberships.tenantId, tenants.id))
      .where(eq(memberships.userId, userId));

    return {
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null, createdAt: user.createdAt.toISOString() },
      tenants: userTenants,
    };
  }

  async signOut(refreshToken: string) {
    const allSessions = await db.select().from(sessions).where(isNull(sessions.revokedAt));
    for (const session of allSessions) {
      if (await bcrypt.compare(refreshToken, session.tokenHash)) {
        await db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, session.id));
        return;
      }
    }
  }
}
