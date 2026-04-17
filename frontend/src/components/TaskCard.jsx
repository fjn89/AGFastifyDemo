import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import PendingRoundedIcon from '@mui/icons-material/PendingRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import {
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';

export function TaskCard({ task, onEdit, onDelete, onToggleStatus, busy }) {
  const isCompleted = task.status === 'completed';

  return (
    <Card
      sx={{
        height: '100%',
        background:
          'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(247,250,249,0.98) 100%)',
      }}
    >
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Stack spacing={1}>
            <Typography variant="h6">{task.title}</Typography>
            <Chip
              color={isCompleted ? 'success' : 'warning'}
              icon={isCompleted ? <CheckCircleRoundedIcon /> : <PendingRoundedIcon />}
              label={isCompleted ? 'Completed' : 'Pending'}
              size="small"
              sx={{ alignSelf: 'flex-start' }}
            />
          </Stack>

          <Stack direction="row" spacing={0.5}>
            <Tooltip title="Edit task">
              <IconButton disabled={busy} onClick={() => onEdit(task)} size="small">
                <EditRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete task">
              <IconButton disabled={busy} color="error" onClick={() => onDelete(task)} size="small">
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>

        <Typography color="text.secondary" sx={{ flexGrow: 1 }}>
          {task.description || 'No description yet. Add notes to make this task clearer.'}
        </Typography>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          spacing={1.5}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
        >
          <Typography color="text.secondary" variant="body2">
            Assigned to {task.assignedUserName}
          </Typography>

          <Button
            disabled={busy}
            onClick={() => onToggleStatus(task)}
            size="small"
            variant={isCompleted ? 'outlined' : 'contained'}
          >
            Mark as {isCompleted ? 'pending' : 'completed'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
