import { plain } from './format.ts'

export type Specs = { rows: [string, string][]; notes: string[] }

const PAIR = /^(\p{L}[^:]{0,39}?)\s*:\s*(?!\/\/)(.+)$/u
const TABLE = /<table\b[\s\S]*?<\/table>/gi

export function specs(html: string | null | undefined): Specs | null {
  if (!html) return null
  const cells = [...html.matchAll(TABLE)].flatMap(([table]) =>
    [...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(([, row]) => [...row.matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(([, cell]) => plain(cell))),
  )
  const paired = (row: string[]): row is [string, string] => row.length === 2 && !!row[0] && !!row[1]
  const rows = cells.filter(paired)
  const captions = [...html.matchAll(TABLE)].flatMap(([table]) => [...table.matchAll(/<caption\b[^>]*>([\s\S]*?)<\/caption>/gi)].map(([, caption]) => plain(caption)))
  const loose = cells.flatMap((row) => (paired(row) || !row.some(Boolean) ? [] : [row.filter(Boolean).join(' ')]))
  // No HTML, a quebra de linha do código é espaço; só o texto puro se separa por ela.
  const lines = /<[a-z][^>]*>/i.test(html) ? /<br\b[^>]*>|<\/(?:p|li|div|h[1-6]|dd)>/i : /\n/
  const parts = html
    .replace(TABLE, '<br>')
    .replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (_, text: string) => `${text.replace(/\n/g, '<br>')}<br>`)
    .split(lines)
    .map(plain)
    .filter(Boolean)
  const pairs = parts.flatMap((part) => {
    const match = part.match(PAIR)
    return match ? [[match[1], match[2]] as [string, string]] : []
  })
  if (rows.length + pairs.length < 2) return null
  return { rows: [...rows, ...pairs], notes: [...captions, ...loose, ...parts.filter((part) => !PAIR.test(part))] }
}
