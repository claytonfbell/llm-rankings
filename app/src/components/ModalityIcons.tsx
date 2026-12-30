import type { ReactElement } from 'react'
import { Stack, Tooltip } from '@mui/material'
import NotesIcon from '@mui/icons-material/Notes'
import ImageIcon from '@mui/icons-material/Image'
import AudiotrackIcon from '@mui/icons-material/Audiotrack'
import MovieIcon from '@mui/icons-material/Movie'
import AttachFileIcon from '@mui/icons-material/AttachFile'

const modalityIcons: Record<string, { label: string; icon: ReactElement }> = {
  text: { label: 'Text', icon: <NotesIcon fontSize="small" /> },
  image: { label: 'Image', icon: <ImageIcon fontSize="small" /> },
  audio: { label: 'Audio', icon: <AudiotrackIcon fontSize="small" /> },
  video: { label: 'Video', icon: <MovieIcon fontSize="small" /> },
  file: { label: 'File', icon: <AttachFileIcon fontSize="small" /> },
}

export function ModalityIcons({ modalities }: { modalities: string[] }) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
      {modalities.map((modality) => {
        const entry = modalityIcons[modality]
        if (!entry) return null
        return (
          <Tooltip key={modality} title={`Accepts ${entry.label.toLowerCase()} input`} arrow>
            <span style={{ display: 'inline-flex', color: 'inherit' }} aria-label={entry.label}>
              {entry.icon}
            </span>
          </Tooltip>
        )
      })}
    </Stack>
  )
}
