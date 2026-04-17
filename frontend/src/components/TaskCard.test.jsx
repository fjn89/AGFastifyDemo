import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { TaskCard } from './TaskCard';

const task = {
  id: '1',
  title: 'Plan sprint',
  description: '',
  status: 'pending',
  assignedUserName: 'Jamie',
};

test('renders pending task details and action', () => {
  render(
    <TaskCard
      busy={false}
      onDelete={() => {}}
      onEdit={() => {}}
      onToggleStatus={() => {}}
      task={task}
    />,
  );

  expect(screen.getByText('Plan sprint')).toBeInTheDocument();
  expect(screen.getByText('Pending')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /mark as completed/i })).toBeInTheDocument();
});
