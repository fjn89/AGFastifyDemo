import { Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';

export function TaskFilters({ value, onChange }) {
  return (
    <Stack direction="row" justifyContent="flex-start">
      <ToggleButtonGroup
        color="primary"
        exclusive
        size="small"
        value={value}
        onChange={(_, nextValue) => {
          if (nextValue) {
            onChange(nextValue);
          }
        }}
      >
        <ToggleButton value="all">All</ToggleButton>
        <ToggleButton value="pending">Pending</ToggleButton>
        <ToggleButton value="completed">Completed</ToggleButton>
      </ToggleButtonGroup>
    </Stack>
  );
}
