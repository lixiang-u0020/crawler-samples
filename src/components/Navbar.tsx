import { Moon, Sun } from 'lucide-react'

interface NavbarProps {
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  onGoHome: () => void
  activeSiteName?: string
}

export function Navbar({ theme, onToggleTheme, onGoHome, activeSiteName }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#fafaf9]/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#0c0c0e]/85">
      <div className="mx-auto flex h-13 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5 text-sm">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 font-medium tracking-tight text-zinc-900 transition hover:opacity-75 focus:outline-none dark:text-zinc-100"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
            <span>数据样本库</span>
            <span className="hidden font-mono text-xs font-normal text-zinc-400 sm:inline dark:text-zinc-500">
              / samples
            </span>
          </button>

          {activeSiteName && (
            <>
              <span className="text-zinc-300 dark:text-zinc-700">/</span>
              <span className="truncate font-normal text-zinc-600 dark:text-zinc-400">
                {activeSiteName}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {activeSiteName && (
            <button
              type="button"
              onClick={onGoHome}
              className="text-xs text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              全部目录
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="切换明暗主题"
            title={theme === 'dark' ? '切换浅色' : '切换深色'}
            className="flex h-7.5 w-7.5 items-center justify-center rounded-md text-zinc-500 transition hover:bg-stone-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </header>
  )
}
