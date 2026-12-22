import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { EQUIPMENT, type Equipment } from '../exercise';
import { EquipmentPicture } from './EquipmentPicture';

type EquipmentFilterProps = {
  value: Equipment | 'all';
  onChange: (value: Equipment | 'all') => void;
};

/** Pick equipment by its picture. Tapping the chosen one again clears it. */
export function EquipmentFilter({ value, onChange }: EquipmentFilterProps) {
  return (
    <Box
      role="group"
      aria-label="Equipment"
      sx={{ display: 'flex', gap: 1, overflowX: 'auto', mx: -2, px: 2, py: 1 }}
    >
      {EQUIPMENT.map((option) => {
        const selected = option.value === value;
        return (
          <ButtonBase
            key={option.value}
            aria-pressed={selected}
            onClick={() => onChange(selected ? 'all' : option.value)}
            sx={{
              flexDirection: 'column',
              flexShrink: 0,
              width: 88,
              gap: 0.5,
              pb: 0.5,
              borderRadius: 1,
              '& > div': {
                outline: selected ? '3px solid' : 'none',
                outlineColor: 'primary.main',
                outlineOffset: 2,
              },
              '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'text.primary' },
            }}
          >
            <EquipmentPicture equipment={option.value} size={76} />
            <Typography variant="body2" noWrap sx={{ fontWeight: selected ? 700 : 500 }}>
              {option.value === 'smith' ? 'Smith' : option.label}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
