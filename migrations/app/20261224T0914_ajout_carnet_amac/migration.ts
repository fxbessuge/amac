#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/7e2beface2f6bedb6a6d57540e58c33fd1cdc520cff1cdc7df544c98dbae1a0a/contract';
import startContract from '../../snapshots/7e2beface2f6bedb6a6d57540e58c33fd1cdc520cff1cdc7df544c98dbae1a0a/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a95c29518b04bebe9289641c3bb678fff6732cbd02d35ce5a949156d29b05b95/contract';
import endContract from '../../snapshots/a95c29518b04bebe9289641c3bb678fff6732cbd02d35ce5a949156d29b05b95/contract.json' with { type: 'json' };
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
        table: 'BlogArticle',
        columns: [
          col('authorId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('category', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('content', 'jsonb', { notNull: true, codecRef: { codecId: 'pg/jsonb@1' } }),
          col('coverImage', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamp(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('excerpt', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('isPublished', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('publishedAt', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamp(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BlogArticle',
        index: 'BlogArticle_category_idx',
        columns: ['category'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BlogArticle',
        index: 'BlogArticle_isPublished_publishedAt_idx',
        columns: ['isPublished', 'publishedAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'BlogArticle',
        index: 'BlogArticle_slug_key',
        columns: ['slug'],
        extras: { unique: true },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'BlogArticle',
        foreignKey: {
          name: 'BlogArticle_authorId_fkey',
          columns: ['authorId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'restrict',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
