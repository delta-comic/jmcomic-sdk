import init, { decode } from '../../image-decoder/dist/decoder'
import wasm from '../../image-decoder/dist/decoder_bg.wasm?inline'

import type { ImageDecoder } from './types'

let initialized: ReturnType<typeof init> | undefined

export class WasmImageDecoder implements ImageDecoder {
  public async decode(blob: Blob, segmentCount: number): Promise<string> {
    if (!Number.isInteger(segmentCount) || segmentCount <= 0 || segmentCount > 0xffff_ffff)
      throw new RangeError('segmentCount must be a positive 32-bit integer')

    initialized ??= init({ module_or_path: wasm }).catch(error => {
      initialized = undefined
      throw error
    })
    const [, buffer] = await Promise.all([initialized, blob.arrayBuffer()])
    return decode(new Uint8Array(buffer), segmentCount)
  }
}