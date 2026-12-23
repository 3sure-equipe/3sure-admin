import { DEMO_MODE, supabase } from './supabase'

const MAX_WIDTH = 1200
const toBlob = (c: HTMLCanvasElement, type: string) => new Promise<Blob | null>((ok) => c.toBlob(ok, type, 0.82))

/** Reduz a foto (para o site abrir rápido no celular) e envia. Devolve o endereço público. */
export async function uploadShowcasePhoto(file: File): Promise<string> {
  const bmp = await createImageBitmap(file).catch(() => {
    throw new Error('Não consegui ler essa imagem. Use uma foto JPG ou PNG.')
  })
  const w = Math.min(MAX_WIDTH, bmp.width)
  const c = document.createElement('canvas')
  c.width = w
  c.height = Math.round((bmp.height * w) / bmp.width)
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(bmp, 0, 0, c.width, c.height)
  bmp.close()
  // Safari antigo não gera WebP e devolve PNG: nesse caso usa JPEG
  let blob = await toBlob(c, 'image/webp')
  if (blob?.type !== 'image/webp') blob = await toBlob(c, 'image/jpeg')
  if (!blob) throw new Error('Não consegui preparar a imagem.')
  if (DEMO_MODE) return c.toDataURL('image/jpeg', 0.7)
  const path = `${crypto.randomUUID()}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`
  const bucket = supabase!.storage.from('vitrine')
  const { error } = await bucket.upload(path, blob, { contentType: blob.type, cacheControl: '31536000' })
  if (error) throw new Error(`Não consegui enviar a foto: ${error.message}`)
  return bucket.getPublicUrl(path).data.publicUrl
}
