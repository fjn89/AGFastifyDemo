import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';

const initialForm = {
  title: '',
  description: '',
  status: 'pending',
};

export function TaskFormDialog({ open, task, onClose, onSubmit, busy }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (!task) {
      setForm(initialForm);
      return;
    }

    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
  }, [task]);

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(form);
  }

  return (
    <Dialog fullWidth maxWidth="sm" onClose={onClose} open={open}>
      <DialogTitle>{task ? 'Update task' : 'Create a new task'}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          onSubmit={handleSubmit}
          spacing={2}
          sx={{ mt: 1 }}
        >
          <TextField
            autoFocus
            label="Title"
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
          <TextField
            label="Description"
            minRows={4}
            multiline
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
          <TextField
            label="Status"
            select
            value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value })}
          >
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button disabled={busy} onClick={handleSubmit} variant="contained">
          {task ? 'Save changes' : 'Create task'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
