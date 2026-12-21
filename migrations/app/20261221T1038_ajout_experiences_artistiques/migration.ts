#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/7e2beface2f6bedb6a6d57540e58c33fd1cdc520cff1cdc7df544c98dbae1a0a/contract';
import endContract from '../../snapshots/7e2beface2f6bedb6a6d57540e58c33fd1cdc520cff1cdc7df544c98dbae1a0a/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b8cec3131c59336ff735802d74e026147bd5eb5e2ce8c0e8dd2d5f8cf05daef4/contract';
import startContract from '../../snapshots/b8cec3131c59336ff735802d74e026147bd5eb5e2ce8c0e8dd2d5f8cf05daef4/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'ArtisticExperience',
        columns: [
          col('category', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('experienceDate', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('imageUrls', 'text[]', {
            default: lit([]),
            codecRef: { codecId: 'pg/text@1', many: true },
          }),
          col('isPublished', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ArtisticExperience',
        index: 'ArtisticExperience_isPublished_createdAt_idx',
        columns: ['isPublished', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ArtisticExperience',
        index: 'ArtisticExperience_userId_createdAt_idx',
        columns: ['userId', 'createdAt'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ArtisticExperience',
        foreignKey: {
          name: 'ArtisticExperience_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
