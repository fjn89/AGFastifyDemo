import AddRoundedIcon from '@mui/icons-material/AddRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PlaylistAddCheckCircleRoundedIcon from '@mui/icons-material/PlaylistAddCheckCircleRounded';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Grid,
  Pagination,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { createTask, deleteTask, fetchTasks, updateTask } from '../api/tasks';
import { TaskCard } from '../components/TaskCard';
import { TaskFilters } from '../components/TaskFilters';
import { TaskFormDialog } from '../components/TaskFormDialog';
import { useAuth } from '../hooks/useAuth';

const PAGE_SIZE = 6;

export function DashboardPage() {
  const queryClient = useQueryClient();
  const { token, user, signOut } = useAuth();
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [editingTask, setEditingTask] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  const tasksQuery = useQuery({
    queryKey: ['tasks', statusFilter, page],
    queryFn: () =>
      fetchTasks({
        token,
        status: statusFilter,
        page,
        pageSize: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
  });

  function createTaskCaches(createdTask) {
    queryClient.setQueryData(['tasks', statusFilter, page], (currentData) => {
      if (!currentData?.items || !currentData.meta) {
        return currentData;
      }

      const matchesCurrentFilter =
        statusFilter === 'all' || createdTask.status === statusFilter;

      if (!matchesCurrentFilter) {
        return currentData;
      }

      const nextTotal = currentData.meta.total + 1;
      const nextItems =
        page === 1
          ? [createdTask, ...currentData.items].slice(0, currentData.meta.pageSize)
          : currentData.items;

      return {
        ...currentData,
        items: nextItems,
        meta: {
          ...currentData.meta,
          total: nextTotal,
          totalPages: Math.max(1, Math.ceil(nextTotal / currentData.meta.pageSize)),
        },
      };
    });
  }

  function updateTaskCaches(updatedTask) {
    queryClient.setQueryData(['tasks', statusFilter, page], (currentData) => {
      if (!currentData?.items) {
        return currentData;
      }

      const nextItems = currentData.items
        .map((task) => (task.id === updatedTask.id ? updatedTask : task))
        .filter((task) => {
          if (statusFilter === 'all') {
            return true;
          }

          return statusFilter === task.status;
        });

      const removedFromFilteredView =
        statusFilter !== 'all' &&
        currentData.items.some((task) => task.id === updatedTask.id) &&
        updatedTask.status !== statusFilter;

      const nextTotal = currentData.meta
        ? removedFromFilteredView
          ? Math.max(0, currentData.meta.total - 1)
          : currentData.meta.total
        : 0;

      return {
        ...currentData,
        items: nextItems,
        meta: currentData.meta
          ? {
              ...currentData.meta,
              total: nextTotal,
              totalPages: Math.max(
                1,
                Math.ceil(nextTotal / currentData.meta.pageSize),
              ),
            }
          : currentData.meta,
      };
    });
  }

  function deleteTaskCaches(deletedTaskId) {
    queryClient.setQueryData(['tasks', statusFilter, page], (currentData) => {
      if (!currentData?.items || !currentData.meta) {
        return currentData;
      }

      const taskExists = currentData.items.some((task) => task.id === deletedTaskId);

      if (!taskExists) {
        return currentData;
      }

      const nextTotal = Math.max(0, currentData.meta.total - 1);

      return {
        ...currentData,
        items: currentData.items.filter((task) => task.id !== deletedTaskId),
        meta: {
          ...currentData.meta,
          total: nextTotal,
          totalPages: Math.max(1, Math.ceil(nextTotal / currentData.meta.pageSize)),
        },
      };
    });
  }

  const createMutation = useMutation({
    mutationFn: (payload) => createTask({ token, payload }),
    onSuccess: (response) => {
      createTaskCaches(response.task);
      setFeedback('Task created successfully.');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ taskId, payload }) => updateTask({ token, taskId, payload }),
    onSuccess: (response) => {
      updateTaskCaches(response.task);
      setFeedback('Task updated successfully.');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (taskId) => deleteTask({ token, taskId }),
    onSuccess: (_, taskId) => {
      deleteTaskCaches(taskId);
      setFeedback('Task deleted successfully.');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  async function handleSubmitTask(payload) {
    if (editingTask) {
      await updateMutation.mutateAsync({
        taskId: editingTask.id,
        payload,
      });
    } else {
      await createMutation.mutateAsync(payload);
    }

    setDialogOpen(false);
    setEditingTask(null);
  }

  async function handleToggleStatus(task) {
    try {
      await updateMutation.mutateAsync({
        taskId: task.id,
        payload: {
          status: task.status === 'completed' ? 'pending' : 'completed',
        },
      });
    } catch (error) {
      setFeedback(error.message);
    }
  }

  async function handleDelete(task) {
    try {
      await deleteMutation.mutateAsync(task.id);
    } catch (error) {
      setFeedback(error.message);
    }
  }

  const items = tasksQuery.data?.items ?? [];
  const meta = tasksQuery.data?.meta;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        py: 5,
        background:
          'radial-gradient(circle at top right, rgba(249,115,22,0.18), transparent 24%), radial-gradient(circle at top left, rgba(15,118,110,0.14), transparent 26%), linear-gradient(180deg, #f8f6ef 0%, #f4efe4 100%)',
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={3}>
          <Paper sx={{ p: { xs: 3, md: 4 } }}>
            <Stack spacing={3}>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                spacing={2}
                alignItems={{ xs: 'flex-start', md: 'center' }}
              >
                <Stack spacing={1}>
                  <Typography variant="overline">Dashboard</Typography>
                  <Typography variant="h4">Hello, {user?.name}</Typography>
                  <Typography color="text.secondary">
                    Track what is pending, close what is complete, and keep your work visible.
                  </Typography>
                </Stack>

                <Stack direction="row" spacing={1.5} flexWrap="wrap">
                  <Chip label={user?.role === 'admin' ? 'Admin' : 'User'} color="secondary" />
                  <Button
                    onClick={() => {
                      setEditingTask(null);
                      setDialogOpen(true);
                    }}
                    startIcon={<AddRoundedIcon />}
                    variant="contained"
                  >
                    New task
                  </Button>
                  <Button
                    color="inherit"
                    onClick={signOut}
                    startIcon={<LogoutRoundedIcon />}
                    variant="outlined"
                  >
                    Log out
                  </Button>
                </Stack>
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                spacing={2}
              >
                <TaskFilters
                  value={statusFilter}
                  onChange={(nextStatus) => {
                    setStatusFilter(nextStatus);
                    setPage(1);
                  }}
                />
                <Typography color="text.secondary" variant="body2">
                  {meta ? `${meta.total} task(s) across ${meta.totalPages} page(s)` : 'Loading…'}
                </Typography>
              </Stack>
            </Stack>
          </Paper>

          {feedback ? <Alert onClose={() => setFeedback('')}>{feedback}</Alert> : null}

          {tasksQuery.isError ? (
            <Alert severity="error">{tasksQuery.error.message}</Alert>
          ) : null}

          <Grid container spacing={2.5}>
            {items.length ? (
              items.map((task) => (
                <Grid key={task.id} size={{ xs: 12, md: 6 }}>
                  <TaskCard
                    busy={updateMutation.isPending || deleteMutation.isPending}
                    onDelete={handleDelete}
                    onEdit={(selectedTask) => {
                      setEditingTask(selectedTask);
                      setDialogOpen(true);
                    }}
                    onToggleStatus={handleToggleStatus}
                    task={task}
                  />
                </Grid>
              ))
            ) : (
              <Grid size={12}>
                <Paper sx={{ p: 5, textAlign: 'center' }}>
                  <Stack spacing={1.5} alignItems="center">
                    <PlaylistAddCheckCircleRoundedIcon color="primary" sx={{ fontSize: 42 }} />
                    <Typography variant="h6">No tasks in this view yet</Typography>
                    <Typography color="text.secondary">
                      Create a task or switch filters to see more of your work.
                    </Typography>
                    <Button
                      onClick={() => {
                        setEditingTask(null);
                        setDialogOpen(true);
                      }}
                      variant="contained"
                    >
                      Create your first task
                    </Button>
                  </Stack>
                </Paper>
              </Grid>
            )}
          </Grid>

          {meta?.totalPages > 1 ? (
            <Stack alignItems="center">
              <Pagination
                color="primary"
                count={meta.totalPages}
                page={page}
                onChange={(_, nextPage) => setPage(nextPage)}
              />
            </Stack>
          ) : null}
        </Stack>
      </Container>

      <TaskFormDialog
        busy={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          setDialogOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitTask}
        open={dialogOpen}
        task={editingTask}
      />
    </Box>
  );
}
