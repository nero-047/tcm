import { Injectable, CanActivate, ExecutionContext } from "@nestjs/common";

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const tenantSlug = request.params.tenantSlug ?? request.headers["x-tenant-slug"];
    if (!tenantSlug) return false;
    request.tenantSlug = tenantSlug;
    return true;
  }
}
