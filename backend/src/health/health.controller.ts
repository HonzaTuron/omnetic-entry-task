import {Controller, Get, Inject} from '@nestjs/common';
import {ApiOkResponse, ApiTags} from '@nestjs/swagger';
import {sql} from 'drizzle-orm';
import {Public} from '../auth/public.decorator.js';
import {DB, type Database} from '../db/database.module.js';

class HealthDto {
  /** @example "ok" */
  status: string;
}

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(@Inject(DB) private readonly db: Database) {}

  /** Liveness and database check, used by the Docker health check. */
  @Public()
  @Get()
  @ApiOkResponse({type: HealthDto})
  async check(): Promise<HealthDto> {
    await this.db.execute(sql`select 1`);
    return {status: 'ok'};
  }
}
