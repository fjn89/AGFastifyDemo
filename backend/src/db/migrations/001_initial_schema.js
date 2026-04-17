import { sql } from 'kysely';

export async function up(db) {
  await db.schema
    .createTable('users')
    .addColumn('id', 'varchar(36)', (column) => column.primaryKey())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .addColumn('email', 'varchar(255)', (column) => column.notNull().unique())
    .addColumn('password_hash', 'varchar(255)', (column) => column.notNull())
    .addColumn('role', 'varchar(20)', (column) => column.notNull().defaultTo('user'))
    .addColumn('created_at', 'timestamptz', (column) =>
      column.notNull().defaultTo(sql`now()`),
    )
    .execute();

  await db.schema
    .createTable('tasks')
    .addColumn('id', 'varchar(36)', (column) => column.primaryKey())
    .addColumn('title', 'varchar(255)', (column) => column.notNull())
    .addColumn('description', 'text')
    .addColumn('status', 'varchar(20)', (column) => column.notNull().defaultTo('pending'))
    .addColumn('assigned_user_id', 'varchar(36)', (column) =>
      column.notNull().references('users.id').onDelete('cascade'),
    )
    .addColumn('created_at', 'timestamptz', (column) =>
      column.notNull().defaultTo(sql`now()`),
    )
    .addColumn('updated_at', 'timestamptz', (column) =>
      column.notNull().defaultTo(sql`now()`),
    )
    .execute();

  await db.schema
    .createIndex('tasks_assigned_user_status_created_at_idx')
    .on('tasks')
    .columns(['assigned_user_id', 'status', 'created_at'])
    .execute();
}

export async function down(db) {
  await db.schema.dropIndex('tasks_assigned_user_status_created_at_idx').execute();
  await db.schema.dropTable('tasks').execute();
  await db.schema.dropTable('users').execute();
}
