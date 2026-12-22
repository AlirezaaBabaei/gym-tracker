import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';
import { EquipmentPicture } from '@/features/exercises/components/EquipmentPicture';

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box
      component="main"
      sx={{
        maxWidth: 420,
        mx: 'auto',
        px: 2,
        pt: { xs: 4, sm: 10 },
        pb: 4,
        display: 'grid',
        gap: 3,
      }}
    >
      <title>{`${title} · Gym Tracker`}</title>
      <EquipmentPicture equipment="kettlebell" size={132} />
      <div>
        <Typography sx={{ fontWeight: 600 }}>Gym Tracker</Typography>
        <Typography variant="h1">{title}</Typography>
      </div>
      {children}
    </Box>
  );
}
