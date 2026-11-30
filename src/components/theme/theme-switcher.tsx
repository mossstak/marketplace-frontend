'use client'

import { LucideMoon, LucideSun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'

const ThemeSwticher = () => {
  const { theme, setTheme } = useTheme()
  return (
    <div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      >
        <LucideSun aria-hidden="true" className="size-4 rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0" />
        <LucideMoon aria-hidden="true" className="absolute size-4 rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100" />

        <span className="sr-only">Toggle theme</span>
      </Button>
    </div>
  )
}

export { ThemeSwticher }
