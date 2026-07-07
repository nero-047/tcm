import { ExceptionFilter, Catch, ArgumentsHost, BadRequestException } from "@nestjs/common";
import { Response } from "express";
import { z } from "zod/v4";

@Catch(z.ZodError)
export class ZodFilter implements ExceptionFilter {
  catch(exception: z.ZodError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    response.status(400).json({
      statusCode: 400,
      message: exception.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      error: "Bad Request",
    });
  }
}
