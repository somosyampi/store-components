type Values = Record<string, string | number>

export const fill = (text: string, values: Values) =>
  text.replace(/\{(\w+)\}/g, (placeholder, key: string) => {
    if (!Object.hasOwn(values, key)) return placeholder
    const value = values[key]
    // Só o separador decimal muda: o toLocaleString arredondaria 0.0001 para "0" e escreveria um ano como "2.026".
    return typeof value === 'number' ? String(value).replace('.', ',') : value
  })

export const plural = (one: string, other: string, count: number, values: Values = {}) => fill(count === 1 ? one : other, { ...values, count })
