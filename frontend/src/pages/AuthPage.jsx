import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import {
  Alert,
  Box,
  Button,
  Container,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const initialForm = {
  name: '',
  email: '',
  password: '',
};

export function AuthPage() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (mode === 'login') {
        await signIn({
          email: form.email,
          password: form.password,
        });
      } else {
        await signUp(form);
      }

      navigate('/');
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background:
          'radial-gradient(circle at top left, rgba(15,118,110,0.25), transparent 30%), linear-gradient(135deg, #f7f4ed 0%, #fff8ef 100%)',
        py: 6,
      }}
    >
      <Container maxWidth="lg">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={4} alignItems="stretch">
          <Paper
            sx={{
              flex: 1,
              p: { xs: 3, md: 5 },
              background: 'linear-gradient(145deg, #134e4a 0%, #0f766e 60%, #14b8a6 100%)',
              color: 'white',
            }}
          >
            <Stack spacing={3}>
              <Typography variant="overline">TaskFlow</Typography>
              <Typography variant="h2">Stay organized without the clutter.</Typography>
              <Typography sx={{ maxWidth: 420, opacity: 0.9 }}>
                A focused task manager with secure auth, fast filtering, and a dashboard
                that keeps the next step obvious.
              </Typography>
              <Stack spacing={1.5}>
                {[
                  'JWT-based authentication for secure sessions',
                  'Fast CRUD workflows with server-driven filters',
                  'Responsive design that feels good on laptop and mobile',
                ].map((item) => (
                  <Stack key={item} direction="row" spacing={1.5} alignItems="center">
                    <CheckCircleRoundedIcon />
                    <Typography>{item}</Typography>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Paper>

          <Paper sx={{ flex: 1, p: { xs: 3, md: 5 } }}>
            <Stack component="form" onSubmit={handleSubmit} spacing={3}>
              <Stack spacing={1}>
                <Typography variant="h4">
                  {mode === 'login' ? 'Welcome back' : 'Create your account'}
                </Typography>
                <Typography color="text.secondary">
                  {mode === 'login'
                    ? 'Log in to manage your tasks and keep momentum.'
                    : 'Sign up in a minute and start tracking work right away.'}
                </Typography>
              </Stack>

              <ToggleButtonGroup
                color="primary"
                exclusive
                value={mode}
                onChange={(_, nextValue) => {
                  if (nextValue) {
                    setMode(nextValue);
                    setError('');
                  }
                }}
              >
                <ToggleButton value="login">Log in</ToggleButton>
                <ToggleButton value="signup">Sign up</ToggleButton>
              </ToggleButtonGroup>

              {error ? <Alert severity="error">{error}</Alert> : null}

              {mode === 'signup' ? (
                <TextField
                  label="Full name"
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              ) : null}

              <TextField
                label="Email"
                required
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
              <TextField
                label="Password"
                required
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
              />

              <Button disabled={submitting} size="large" type="submit" variant="contained">
                {mode === 'login' ? 'Log in' : 'Create account'}
              </Button>
            </Stack>
          </Paper>
        </Stack>
      </Container>
    </Box>
  );
}
