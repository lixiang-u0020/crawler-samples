import { useMemo } from 'react'

interface JsonHighlighterProps {
  data: unknown
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function highlightJson(jsonStr: string): string {
  const escaped = escapeHtml(jsonStr)
  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
    (match) => {
      if (match.startsWith('"')) {
        if (match.endsWith(':')) {
          return `<span class="text-zinc-800 dark:text-zinc-200 font-medium">${match}</span>`
        }
        return `<span class="text-teal-700 dark:text-emerald-300/90">${match}</span>`
      }
      if (match === 'true' || match === 'false') {
        return `<span class="text-amber-700 dark:text-amber-300/90">${match}</span>`
      }
      if (match === 'null') {
        return `<span class="text-zinc-400 dark:text-zinc-500">${match}</span>`
      }
      return `<span class="text-indigo-700 dark:text-sky-300/90">${match}</span>`
    },
  )
}

export function JsonHighlighter({ data }: JsonHighlighterProps) {
  const html = useMemo(() => {
    const formatted = JSON.stringify(data, null, 2)
    return highlightJson(formatted)
  }, [data])

  return (
    <pre
      className="max-h-[580px] overflow-auto rounded-lg border border-stone-200 bg-white p-4 font-mono text-[12px] leading-6 text-zinc-700 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-300"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
