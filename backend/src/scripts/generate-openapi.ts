/**
 * Writes the OpenAPI document to backend/openapi.json without a database:
 * preview mode builds the module graph but runs no provider factories.
 * Run with `npm run openapi` (it builds first, so the Swagger CLI plugin's
 * DTO metadata is included).
 */
import {NestFactory} from '@nestjs/core';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {AppModule} from '../app.module.js';
import {API_PREFIX, createOpenApiDocument} from '../app.setup.js';
import {loadConfig} from '../config.js';

const app = await NestFactory.create(AppModule, {preview: true, logger: false});
app.setGlobalPrefix(API_PREFIX);
const document = createOpenApiDocument(app, loadConfig().session.cookieName);
const target = resolve(import.meta.dirname, '../../openapi.json');
writeFileSync(target, JSON.stringify(document, null, 2) + '\n');
await app.close();
console.log(`OpenAPI document written to ${target}`);
