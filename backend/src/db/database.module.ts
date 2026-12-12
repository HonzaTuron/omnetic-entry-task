import {Global, Inject, Logger, Module, type OnApplicationShutdown} from '@nestjs/common';
import {drizzle, type NodePgDatabase} from 'drizzle-orm/node-postgres';
import {migrate} from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import {APP_CONFIG, type AppConfig, loadConfig} from '../config.js';
import * as schema from './schema.js';

export type Database = NodePgDatabase<typeof schema>;

/** Injection token for the Drizzle database. */
export const DB = Symbol('DB');
const POOL = Symbol('PG_POOL');

@Global()
@Module({
  providers: [
    {provide: APP_CONFIG, useFactory: () => loadConfig()},
    {
      provide: POOL,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => {
        const pool = new pg.Pool({connectionString: config.databaseUrl});
        // An idle connection can drop (e.g. PostgreSQL restarts). The pool replaces it
        // on the next query, but without a listener the event would crash the process.
        pool.on('error', (error) =>
          new Logger('Database').error(`Idle connection lost: ${error.message}`)
        );
        return pool;
      },
    },
    {
      provide: DB,
      inject: [POOL, APP_CONFIG],
      // Nest resolves nothing that injects DB until this factory finishes, so the
      // schema is up to date before the first request is served.
      useFactory: async (pool: pg.Pool, config: AppConfig): Promise<Database> => {
        const db = drizzle({client: pool, schema});
        await migrate(db, {migrationsFolder: config.migrationsFolder});
        new Logger('Database').log('Migrations applied');
        return db;
      },
    },
  ],
  exports: [APP_CONFIG, DB],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(POOL) private readonly pool: pg.Pool) {}

  async onApplicationShutdown() {
    await this.pool.end();
  }
}
