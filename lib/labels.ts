type Values = Record<string, string | number>

export const fill = (text: string, values: Values) =>
  text.replace(/\{(\w+)\}/g, (placeholder, key: string) => {
    if (!Object.hasOwn(values, key)) return placeholder
    const value = values[key]
    // Sem separador de milhar: um ano sairia "2.026".
    return typeof value === 'number' ? value.toLocaleString('pt-BR', { useGrouping: false }) : value
  })

export const plural = (one: string, other: string, count: number, values: Values = {}) => fill(count === 1 ? one : other, { ...values, count })
