import assert from 'node:assert/strict'
import { test } from 'node:test'
import { countdown, igLink, igName, quoteLink, quoteMessage, safeUrl, waNumber } from '../src/contact.ts'

const c = { whatsapp: '(51) 99999-0000', instagram: '@3sure', email: 'a@b.com' }

test('número com ou sem 55 vira link válido', () => {
  assert.equal(waNumber('(51) 99999-0000'), '5551999990000')
  assert.equal(waNumber('+55 51 99999-0000'), '5551999990000')
  assert.equal(waNumber('55 99999-0000'), '5555999990000') // DDD 55 (Santa Maria), não código do país
  assert.equal(waNumber('123'), '')
})
test('orçamento usa WhatsApp e, sem ele, e-mail', () => {
  assert.equal(quoteLink(c, 'Olá & bem-vindo'), 'https://wa.me/5551999990000?text=Ol%C3%A1%20%26%20bem-vindo')
  assert.match(quoteLink({ ...c, whatsapp: '' }, 'Oi tudo'), /^mailto:a@b\.com\?subject=.*&body=Oi%20tudo$/)
})
test('instagram aceita @ ou link colado', () => {
  for (const x of ['@3sure', '3sure', 'https://www.instagram.com/3sure/?igsh=1']) assert.equal(igName(x), '3sure')
  assert.equal(igLink('@3sure'), 'https://instagram.com/3sure')
  assert.equal(igLink(''), '')
})
test('mensagem só leva o que foi preenchido', () => {
  assert.equal(quoteMessage({ name: 'Ana', business: '', needs: ['Site', 'Plaquinha NFC'], note: ' ' }), 'Olá! Quero um orçamento.\nNome: Ana\nPreciso de: Site, Plaquinha NFC')
})
test('contagem vai até o fim do dia em Brasília', () => {
  assert.equal(countdown('2026-12-25', Date.parse('2026-12-24T23:59:59-03:00')), 'Termina em 1 dia e 0h')
  assert.equal(countdown('2026-12-25', Date.parse('2026-12-25T21:29:59-03:00')), 'Termina em 2h 30min')
  assert.equal(countdown('2026-12-25', Date.parse('2026-12-26T00:00:00-03:00')), '')
  assert.equal(countdown(null, 0), '')
})
test('link que não é http é descartado', () => {
  assert.equal(safeUrl('javascript:alert(1)'), '')
  assert.equal(safeUrl('https://x.com'), 'https://x.com')
})
