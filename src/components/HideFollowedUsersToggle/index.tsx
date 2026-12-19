import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { UserMinus } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function HideFollowedUsersToggle({
  checked,
  onCheckedChange
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  const { t } = useTranslation()
  const label = t('Hide posts from followed users')

  return (
    <Button
      variant="ghost"
      size="titlebar-icon"
      className={cn(
        'relative',
        checked
          ? 'text-primary hover:text-primary-hover'
          : 'text-muted-foreground hover:text-foreground'
      )}
      aria-label={label}
      aria-pressed={checked}
      title={label}
      onClick={() => onCheckedChange(!checked)}
    >
      <UserMinus size={16} />
    </Button>
  )
}
