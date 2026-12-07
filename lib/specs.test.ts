import assert from 'node:assert/strict'
import { test } from 'node:test'
import { specs } from './specs.ts'

test('linhas "chave: valor" viram a ficha e o resto, notas', () => {
  assert.deepEqual(specs('<p>Material: Carvalho</p><p>Medidas: 80 x 40 x 75 cm<br>Peso: 12 kg</p><p>Feito à mão.</p>'), {
    rows: [['Material', 'Carvalho'], ['Medidas', '80 x 40 x 75 cm'], ['Peso', '12 kg']],
    notes: ['Feito à mão.'],
  })
})

test('tabela de duas colunas vira a ficha e as outras linhas, notas', () => {
  assert.deepEqual(specs('<table><tr><td><b>Largura</b></td><td>2,10 m</td></tr><tr><td>Tecido</td><td>Linho</td></tr><tr><td colspan="2">Lavar à mão.</td></tr></table>'), {
    rows: [['Largura', '2,10 m'], ['Tecido', 'Linho']],
    notes: ['Lavar à mão.'],
  })
})

test('linha de três colunas não vira par, mesmo com uma célula vazia', () => {
  assert.deepEqual(specs('<table><tr><td>Largura</td><td>2,10 m</td></tr><tr><td>Altura</td><td></td><td>cm</td></tr><tr><td>Peso</td><td>40 kg</td></tr></table>'), {
    rows: [['Largura', '2,10 m'], ['Peso', '40 kg']],
    notes: ['Altura cm'],
  })
})

test('endereço e hora não viram linha da ficha', () => {
  assert.deepEqual(specs('<p>Material: Carvalho</p><p>Altura: 75 cm</p><p>https://loja.com.br/manual.pdf</p><p>10:30</p>'), {
    rows: [['Material', 'Carvalho'], ['Altura', '75 cm']],
    notes: ['https://loja.com.br/manual.pdf', '10:30'],
  })
})

test('texto corrido fica como veio', () => {
  assert.equal(specs('<p>Uma poltrona confortável, com assento de espuma.</p><p>Atenção: lavar à mão.</p>'), null)
  assert.equal(specs(null), null)
})

test('as entidades do HTML viram texto', () => {
  assert.deepEqual(specs('<p>Composi&ccedil;&atilde;o: Algod&atilde;o</p><p>Peso: 1&nbsp;kg</p>'), {
    rows: [['Composição', 'Algodão'], ['Peso', '1 kg']],
    notes: [],
  })
})

test('a legenda da tabela fica nas notas', () => {
  assert.deepEqual(specs('<table><caption>Medidas em centímetros</caption><tr><td>Largura</td><td>80</td></tr><tr><td>Altura</td><td>75</td></tr></table>'), {
    rows: [['Largura', '80'], ['Altura', '75']],
    notes: ['Medidas em centímetros'],
  })
})

test('a quebra de linha do código HTML é espaço, e a do texto puro separa as linhas', () => {
  assert.deepEqual(specs('<p>Material: Madeira\nmaciça</p><p>Peso: 12 kg</p>'), {
    rows: [['Material', 'Madeira maciça'], ['Peso', '12 kg']],
    notes: [],
  })
  assert.deepEqual(specs('Material: Carvalho\nPeso: 12 kg'), {
    rows: [['Material', 'Carvalho'], ['Peso', '12 kg']],
    notes: [],
  })
})

test('a quebra com atributos também separa os pares', () => {
  assert.deepEqual(specs('<p>Material: Carvalho<br class="quebra">Peso: 12 kg</p><p>Altura: 75 cm</p>')?.rows, [['Material', 'Carvalho'], ['Peso', '12 kg'], ['Altura', '75 cm']])
})

test('dentro de <pre>, a quebra de linha separa os pares', () => {
  assert.deepEqual(specs('<p>Material: Carvalho</p><pre>Peso: 12 kg\nCor: Azul</pre>')?.rows, [['Material', 'Carvalho'], ['Peso', '12 kg'], ['Cor', 'Azul']])
})
