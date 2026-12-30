import { Chip, Tooltip } from '@mui/material'
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'

export function TeeChip() {
  return (
    <Tooltip title="Runs in a trusted execution environment on the provider's hardware. Priced separately from the base model" arrow>
      <Chip size="small" color="info" variant="outlined" label="TEE" />
    </Tooltip>
  )
}

export function RetentionChip({ zdr }: { zdr: boolean }) {
  if (zdr) {
    return (
      <Tooltip title="At least one endpoint offers zero data retention" arrow>
        <Chip size="small" color="success" variant="outlined" icon={<VerifiedUserIcon />} label="ZDR" />
      </Tooltip>
    )
  }
  return (
    <Tooltip title="No zero-data-retention endpoint listed on OpenRouter" arrow>
      <Chip size="small" variant="outlined" icon={<ShieldOutlinedIcon />} label="No ZDR" />
    </Tooltip>
  )
}
