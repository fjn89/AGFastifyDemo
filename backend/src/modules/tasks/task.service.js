import crypto from 'node:crypto';

export function mapTask(task) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    assignedUserId: task.assigned_user_id,
    assignedUserName: task.assigned_user_name,
    createdAt: task.created_at,
    updatedAt: task.updated_at,
  };
}

function canAccessTask(actor, task) {
  return actor.role === 'admin' || task.assigned_user_id === actor.sub;
}

export async function ensureUserExists(db, userId) {
  const user = await db
    .selectFrom('users')
    .select(['id'])
    .where('id', '=', userId)
    .executeTakeFirst();

  if (!user) {
    const error = new Error('Assigned user not found');
    error.statusCode = 404;
    throw error;
  }
}

export async function createTask(db, actor, payload) {
  const assignedUserId =
    actor.role === 'admin' && payload.assignedUserId ? payload.assignedUserId : actor.sub;

  await ensureUserExists(db, assignedUserId);

  const task = {
    id: crypto.randomUUID(),
    title: payload.title.trim(),
    description: payload.description?.trim() || null,
    status: payload.status ?? 'pending',
    assigned_user_id: assignedUserId,
  };

  await db.insertInto('tasks').values(task).execute();

  return getTaskById(db, actor, task.id);
}

export async function getTaskById(db, actor, taskId) {
  const task = await db
    .selectFrom('tasks')
    .innerJoin('users', 'users.id', 'tasks.assigned_user_id')
    .select([
      'tasks.id',
      'tasks.title',
      'tasks.description',
      'tasks.status',
      'tasks.assigned_user_id',
      'tasks.created_at',
      'tasks.updated_at',
      'users.name as assigned_user_name',
    ])
    .where('tasks.id', '=', taskId)
    .executeTakeFirst();

  if (!task || !canAccessTask(actor, task)) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  return mapTask(task);
}

export async function listTasks(db, actor, query) {
  let filteredQuery = db
    .selectFrom('tasks')
    .innerJoin('users', 'users.id', 'tasks.assigned_user_id')
    .select([
      'tasks.id',
      'tasks.title',
      'tasks.description',
      'tasks.status',
      'tasks.assigned_user_id',
      'tasks.created_at',
      'tasks.updated_at',
      'users.name as assigned_user_name',
    ]);

  let countQuery = db
    .selectFrom('tasks')
    .select(({ fn }) => fn.count('id').as('count'));

  const assigneeId =
    actor.role === 'admin' ? query.assigneeId || null : actor.sub;

  if (assigneeId) {
    filteredQuery = filteredQuery.where('tasks.assigned_user_id', '=', assigneeId);
    countQuery = countQuery.where('assigned_user_id', '=', assigneeId);
  }

  if (query.status) {
    filteredQuery = filteredQuery.where('tasks.status', '=', query.status);
    countQuery = countQuery.where('status', '=', query.status);
  }

  const offset = (query.page - 1) * query.pageSize;

  const [items, totalRow] = await Promise.all([
    filteredQuery
      .orderBy('tasks.created_at', 'desc')
      .limit(query.pageSize)
      .offset(offset)
      .execute(),
    countQuery.executeTakeFirstOrThrow(),
  ]);

  const total = Number(totalRow.count);

  return {
    items: items.map(mapTask),
    meta: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    },
  };
}

export async function updateTask(db, actor, taskId, payload) {
  const currentTask = await db
    .selectFrom('tasks')
    .selectAll()
    .where('id', '=', taskId)
    .executeTakeFirst();

  if (!currentTask || !canAccessTask(actor, currentTask)) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  const nextAssignedUserId =
    actor.role === 'admin' && payload.assignedUserId
      ? payload.assignedUserId
      : currentTask.assigned_user_id;

  if (payload.assignedUserId && actor.role !== 'admin') {
    const error = new Error('Only admins can reassign tasks');
    error.statusCode = 403;
    throw error;
  }

  if (payload.assignedUserId) {
    await ensureUserExists(db, nextAssignedUserId);
  }

  await db
    .updateTable('tasks')
    .set({
      title: payload.title?.trim() ?? currentTask.title,
      description:
        payload.description !== undefined
          ? payload.description.trim() || null
          : currentTask.description,
      status: payload.status ?? currentTask.status,
      assigned_user_id: nextAssignedUserId,
      updated_at: new Date().toISOString(),
    })
    .where('id', '=', taskId)
    .executeTakeFirst();

  return getTaskById(db, actor, taskId);
}

export async function deleteTask(db, actor, taskId) {
  const task = await db
    .selectFrom('tasks')
    .selectAll()
    .where('id', '=', taskId)
    .executeTakeFirst();

  if (!task || !canAccessTask(actor, task)) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  await db.deleteFrom('tasks').where('id', '=', taskId).executeTakeFirst();
}
