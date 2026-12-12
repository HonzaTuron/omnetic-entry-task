import {type INestApplication, ValidationPipe} from '@nestjs/common';
import {DocumentBuilder, type OpenAPIObject, SwaggerModule} from '@nestjs/swagger';
import type {AppConfig} from './config.js';

export const API_PREFIX = 'api';
export const DOCS_PATH = `${API_PREFIX}/docs`;

/** Shared by main.ts and the e2e tests, so tests run the app as it is deployed. */
export function configureApp(app: INestApplication, config: AppConfig) {
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties the DTO does not declare...
      forbidNonWhitelisted: true, // ...and reject the request when there are any
      transform: true,
    })
  );
  // Rejects state-changing requests the browser marks as cross-site
  // (Sec-Fetch-Site / Origin). With SameSite=Lax cookies this covers CSRF.
  app.enableCsrfProtection({trustedOrigins: config.trustedOrigins});
  app.enableShutdownHooks();
}

export function createOpenApiDocument(app: INestApplication, cookieName: string): OpenAPIObject {
  const options = new DocumentBuilder()
    .setTitle('Zentask API')
    .setDescription(
      'REST API of the Zentask todo app. Authentication is a session cookie set by ' +
        '`POST /api/auth/register` or `POST /api/auth/login`; send it with every request ' +
        '(`credentials: "include"`). Errors share the `ErrorResponseDto` shape.'
    )
    .setVersion('1.0.0')
    .addCookieAuth(cookieName)
    .build();
  return SwaggerModule.createDocument(app, options);
}

export function setupSwagger(app: INestApplication, cookieName: string) {
  SwaggerModule.setup(DOCS_PATH, app, () => createOpenApiDocument(app, cookieName), {
    jsonDocumentUrl: `${DOCS_PATH}/openapi.json`,
    yamlDocumentUrl: `${DOCS_PATH}/openapi.yaml`,
  });
}
