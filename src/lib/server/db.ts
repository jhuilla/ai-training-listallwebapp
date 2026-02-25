import { drizzle } from 'drizzle-orm/bun-sqlite';
import { Database } from 'bun:sqlite';
import * as schema from './schema';
import { mkdirSync } from 'fs';

mkdirSync('data', { recursive: true });

const sqlite = new Database('data/listall.db');
export const db = drizzle(sqlite, { schema });
