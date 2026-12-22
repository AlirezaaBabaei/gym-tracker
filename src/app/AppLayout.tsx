import BarChart from '@mui/icons-material/BarChart';
import FitnessCenter from '@mui/icons-material/FitnessCenter';
import Search from '@mui/icons-material/Search';
import Tune from '@mui/icons-material/Tune';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { useDraft } from '@/features/workouts/draftContext';

const NAV_ITEMS = [
  { to: '/', label: 'Train', icon: <FitnessCenter /> },
  { to: '/history', label: 'History', icon: <BarChart /> },
  { to: '/exercises', label: 'Exercises', icon: <Search /> },
  { to: '/settings', label: 'Settings', icon: <Tune /> },
];

function currentSection(pathname: string): string {
  const section = NAV_ITEMS.find(({ to }) => to !== '/' && pathname.startsWith(to));
  return section?.to ?? '/';
}

/** Navigation along the bottom on phones and down the left side on wider screens. */
export function AppLayout() {
  const { pathname } = useLocation();
  const { draft } = useDraft();
  const isLogging = draft !== null && pathname === '/workout';
  const showResume = draft !== null && pathname !== '/workout' && pathname !== '/';
  const section = currentSection(pathname);

  const resumeButton = showResume && (
    <Button
      component={Link}
      to="/workout"
      variant="contained"
      fullWidth
      sx={{ justifyContent: 'space-between', gap: 2, borderRadius: { xs: 0, md: 1 } }}
    >
      <Typography component="span" noWrap sx={{ fontWeight: 700 }}>
        {draft.name}
      </Typography>
      Continue
    </Button>
  );

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row-reverse' },
      }}
    >
      <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
        <Outlet />
      </Box>

      <Box
        sx={{
          display: { xs: isLogging ? 'none' : 'block', md: 'none' },
          position: 'sticky',
          bottom: 0,
          zIndex: 1,
          bgcolor: 'background.default',
          borderTop: 1,
          borderColor: 'divider',
          pb: 'env(safe-area-inset-bottom)',
        }}
      >
        {resumeButton}
        <BottomNavigation component="nav" aria-label="Main" showLabels value={section}>
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <BottomNavigationAction
              key={to}
              component={Link}
              to={to}
              value={to}
              label={label}
              icon={icon}
              aria-current={to === section ? 'page' : undefined}
            />
          ))}
        </BottomNavigation>
      </Box>

      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
          height: '100dvh',
          width: 232,
          flexShrink: 0,
          px: 2,
          py: 4,
          borderRight: 1,
          borderColor: 'divider',
        }}
      >
        <Typography variant="h2" component="p" sx={{ px: 2, mb: 3 }}>
          Gym Tracker
        </Typography>
        {resumeButton}
        <List component="nav" aria-label="Main">
          {NAV_ITEMS.map(({ to, label, icon }) => (
            <ListItem key={to} component="div" disablePadding>
              <ListItemButton
                component={Link}
                to={to}
                selected={to === section}
                aria-current={to === section ? 'page' : undefined}
                sx={{ borderRadius: 1 }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>{icon}</ListItemIcon>
                <ListItemText
                  primary={label}
                  slotProps={{ primary: { sx: { fontWeight: to === section ? 700 : 500 } } }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
      <ScrollRestoration />
    </Box>
  );
}
