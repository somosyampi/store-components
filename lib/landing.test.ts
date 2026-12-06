import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buyStraight, countdownEnd, endsAt, kitTexts, timeLeft, visitorsNext, visitorsText } from './landing.ts'

const at = (iso: string) => Date.parse(iso)

test('contagem diária: termina à meia-noite de Brasília, a do mesmo dia até 23:59:59', () => {
  assert.equal(countdownEnd({ mode: 'daily' }, at('2026-12-06T12:00:00Z')), at('2026-12-07T03:00:00Z'))
  assert.equal(countdownEnd({}, at('2026-12-07T02:59:59Z')), at('2026-12-07T03:00:00Z'))
  assert.equal(countdownEnd({ mode: 'daily' }, at('2026-12-07T03:00:00Z')), at('2026-12-08T03:00:00Z'))
})

test('contagem até uma data: vale a data do lojista, com o fuso dela; sem data válida, não há contagem', () => {
  assert.equal(countdownEnd({ mode: 'date', ends_at: '2026-12-24T23:59:00-03:00' }, 0), at('2026-12-25T02:59:00Z'))
  for (const ends_at of [null, undefined, '', 'amanhã']) assert.equal(countdownEnd({ mode: 'date', ends_at }, 0), null, String(ends_at))
})

test('o tempo que falta conta o segundo em curso e acaba no fim', () => {
  const end = at('2026-12-24T23:59:00-03:00')
  assert.deepEqual(timeLeft(end, end - 90_061_500), { days: 1, hours: 1, minutes: 1, seconds: 2 })
  assert.deepEqual(timeLeft(end, end - 400), { days: 0, hours: 0, minutes: 0, seconds: 1 })
  assert.equal(timeLeft(end, end), null)
  assert.equal(timeLeft(end, end + 1), null)
})

test('o fim sai em data e hora de Brasília', () => {
  assert.deepEqual(endsAt(at('2026-12-24T23:59:00-03:00')), { date: '24/12', time: '23:59' })
  assert.deepEqual(endsAt(at('2027-01-01T02:30:00Z')), { date: '31/12', time: '23:30' })
})

test('pessoas na loja: o número começa na faixa e anda até 2 por vez, sem sair dela', () => {
  const range = { min: 12, max: 28 }
  assert.equal(visitorsNext(range, undefined, () => 0), 12)
  assert.equal(visitorsNext(range, undefined, () => 0.999), 28)
  assert.equal(visitorsNext(range, undefined, () => 0.5), 20)
  assert.equal(visitorsNext(range, 20, () => 0), 18)
  assert.equal(visitorsNext(range, 20, () => 0.999), 22)
  assert.equal(visitorsNext(range, 13, () => 0), 12)
  assert.equal(visitorsNext(range, 27, () => 0.999), 28)
})

test('pessoas na loja: a faixa invertida vale do menor ao maior, e a de um número só fica nele', () => {
  assert.equal(visitorsNext({ min: 28, max: 12 }, undefined, () => 0), 12)
  assert.equal(visitorsNext({ min: 28, max: 12 }, undefined, () => 0.999), 28)
  assert.equal(visitorsNext({ min: 15, max: 15 }, 15, () => 0.999), 15)
  assert.equal(visitorsNext({ min: 0, max: 0 }), 1)
})

test('botão do kit: no carrinho, o texto que o tema deu ao kit; na compra direta, o da oferta, sem perder os outros textos', () => {
  const labels = { add: 'Comprar agora', addKit: 'Adicionar kit à sacola', buyKit: 'Comprar o kit', eyebrow: 'Leve junto' }
  assert.deepEqual(kitTexts(labels, false), { ...labels, add: 'Adicionar kit à sacola' })
  assert.deepEqual(kitTexts(labels, true), { ...labels, add: 'Comprar o kit' })
})

test('contagem até uma data sem fuso: vale o horário de Brasília, em qualquer fuso da máquina', () => {
  const zone = process.env.TZ
  process.env.TZ = 'UTC'
  try {
    assert.equal(countdownEnd({ mode: 'date', ends_at: '2026-12-24T23:59:00' }, 0), at('2026-12-24T23:59:00-03:00'))
    assert.equal(countdownEnd({ mode: 'date', ends_at: '2026-12-24T23:59' }, 0), at('2026-12-24T23:59:00-03:00'))
  } finally {
    process.env.TZ = zone
  }
})

test('pessoas na loja: o texto do lojista vale para qualquer número; sem ele, singular e plural', () => {
  const labels = { text_one: '{count} pessoa na loja agora', text_other: '{count} pessoas na loja agora' }
  assert.equal(visitorsText(1, '', labels), '1 pessoa na loja agora')
  assert.equal(visitorsText(12, undefined, labels), '12 pessoas na loja agora')
  assert.equal(visitorsText(12, '{quantidade} vendo agora', labels), '12 vendo agora')
})

test('compra direta: só sai para o checkout se a adição deu certo e a oferta ainda está na tela', async () => {
  const run = async (result: { error?: string }, abort?: 'add' | 'wait') => {
    const calls: string[] = []
    const leaving = new AbortController()
    const done = buyStraight({
      add: async () => {
        if (abort === 'add') leaving.abort()
        return result
      },
      announce: () => {
        calls.push('announce')
        if (abort === 'wait') leaving.abort()
      },
      go: () => calls.push('go'),
      signal: leaving.signal,
      wait: 5,
    })
    return [await done, calls]
  }
  assert.deepEqual(await run({}), [{ left: true }, ['announce', 'go']])
  assert.deepEqual(await run({ error: 'Sem estoque' }), [{ left: false, error: 'Sem estoque' }, []])
  assert.deepEqual(await run({}, 'add'), [{ left: false }, []])
  assert.deepEqual(await run({}, 'wait'), [{ left: false }, ['announce']])
})
