import {Module} from '@nestjs/common';
import {AuthModule} from './auth/auth.module.js';
import {DatabaseModule} from './db/database.module.js';
import {HealthController} from './health/health.controller.js';
import {TodosModule} from './todos/todos.module.js';

@Module({
  imports: [DatabaseModule, AuthModule, TodosModule],
  controllers: [HealthController],
})
export class AppModule {}
