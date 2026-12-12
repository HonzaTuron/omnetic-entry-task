import {Logger} from '@nestjs/common';
import {NestFactory} from '@nestjs/core';
import {AppModule} from './app.module.js';
import {configureApp, DOCS_PATH, setupSwagger} from './app.setup.js';
import {APP_CONFIG, type AppConfig} from './config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<AppConfig>(APP_CONFIG);

  configureApp(app, config);
  setupSwagger(app, config.session.cookieName);

  await app.listen(config.port);
  const logger = new Logger('Bootstrap');
  logger.log(`API listening on http://localhost:${config.port}/api`);
  logger.log(`OpenAPI docs on http://localhost:${config.port}/${DOCS_PATH}`);
}
await bootstrap();
