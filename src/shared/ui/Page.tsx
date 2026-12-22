import ArrowBack from '@mui/icons-material/ArrowBack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

type PageProps = {
  title: string;
  back?: { to: string; label: string };
  children: ReactNode;
};

export function Page({ title, back, children }: PageProps) {
  return (
    <Box sx={{ px: { xs: 2, md: 5 }, pt: { xs: 2, md: 4 }, pb: 6 }}>
      <title>{`${title} · Gym Tracker`}</title>
      {back && (
        <Button component={Link} to={back.to} startIcon={<ArrowBack />} sx={{ ml: -2, mb: 1 }}>
          {back.label}
        </Button>
      )}
      <Typography variant="h1" sx={{ mb: 3, overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}
