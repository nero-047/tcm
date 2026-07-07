import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { db, users, sessions, memberships, tenants, pipelines, pipelineStages } from "@crm/db";
import { eq, and, isNull } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { AuditService } from "../common/audit.service";
import { EmailQueueService } from "../common/email-queue.service";
import { OtpService } from "./otp.service";

@Injectable()
export class AuthService {
  constructor(
    private jwt: JwtService,
    private audit: AuditService,
    private email: EmailQueueService,
    private otp: OtpService,
  ) {}

  async signUp(data: { name: string; email: string; password: string }) {
    const existing = await db.select().from(users).where(eq(users.email, data.email)).limit(1);
    if (existing.length > 0) throw new ConflictException("Email already in use");

    const passwordHash = await bcrypt.hash(data.password, 12);
    const [user] = await db.insert(users).values({ name: data.name, email: data.email, passwordHash }).returning();

    const [tenant] = await db.insert(tenants).values({
      name: `${data.name}'s Organization`,
      slug: data.email.split("@")[0]!.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
    }).returning();

    await db.insert(memberships).values({ userId: user.id, tenantId: tenant.id, role: "admin" });

    const [pipeline] = await db.insert(pipelines).values({
      tenantId: tenant.id, name: "Default Pipeline", isDefault: true,
    }).returning();

    const defaultStages = [
      { name: "Qualified", color: "#3b82f6", order: 1 },
      { name: "Proposal", color: "#f59e0b", order: 2 },
      { name: "Closed Won", color: "#10b981", order: 3 },
    ];
    for (const stage of defaultStages) {
      await db.insert(pipelineStages).values({ ...stage, pipelineId: pipeline.id });
    }

    await this.audit.log({ tenantId: tenant.id, userId: user.id, action: "sign_up", entityType: "user", entityId: user.id });

    const otp = this.otp.generate(user.id);
    await this.email.send({
      to: user.email,
      subject: "Verify your email",
      html: `<p>Your verification code is: <strong>${otp}</strong></p>`,
    });

    const { accessToken, refreshToken, expiresAt } = await this.createSession(user.id);

    return {
      accessToken,
      refreshToken,
      expiresAt,
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl, emailVerifiedAt: user.emailVerifiedAt, createdAt: user.createdAt.toISOString() },
      tenants: [{ id: tenant.id, name: tenant.name, slug: tenant.slug }],
    };
  }

  async verifyEmail(userId: number, code: string) {
    const valid = this.otp.verify(userId, code);
    if (!valid) throw new UnauthorizedException("Invalid or expired verification code");

    await db.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, userId));
  }

  async signIn(email: string, password: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user) throw new UnauthorizedException("Invalid credentials");

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException("Invalid credentials");

    const { accessToken, refreshToken, expiresAt } = await this.createSession(user.id);

    const userTenants = await db
      .select({ id: tenants.id, name: tenants.name, slug: tenants.slug })
      .from(memberships)
      .innerJoin(tenants, eq(memberships.tenantId, tenants.id))
      .where(eq(memberships.userId, user.id));

    return {
      accessToken, refreshToken, expiresAt,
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

  async signOut(userId: number) {
    await db.update(sessions).set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
  }

  private async createSession(userId: number) {
    const tokenHash = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await db.insert(sessions).values({
      userId,
      tokenHash: await bcrypt.hash(tokenHash, 10),
      expiresAt,
    });

    return {
      accessToken: this.jwt.sign({ sub: userId }),
      refreshToken: tokenHash,
      expiresAt,
    };
  }
}
