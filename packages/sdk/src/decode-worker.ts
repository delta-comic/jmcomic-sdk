import { DecodeInput, initSync } from '../../image-decoder/dist/decoder'

import type { ImageDecodeInput } from './types'

type Job = ImageDecodeInput & { module?: WebAssembly.Module }
let memory: WebAssembly.Memory

self.onmessage = async ({ data }: MessageEvent<Job>) => {
  try {
    if (data.module) memory = initSync({ module: data.module }).memory
    if (data.blob.size > 0xffff_ffff) throw new RangeError('Image exceeds WASM address space')
    const input = new DecodeInput(data.blob.size)
    try {
      // Each worker owns one job. No WASM calls grow memory while this view is filled.
      const target = new Uint8Array(memory.buffer, input.pointer(), data.blob.size)
      let offset = 0
      for await (const chunk of data.blob.stream()) {
        target.set(chunk, offset)
        offset += chunk.length
      }
    } catch (error) {
      input.free()
      throw error
    }
    const result = input.decode(data.segmentCount)
    const mimeType = result.mimeType
    const bytes = result.intoBytes()
    self.postMessage({ bytes, mimeType }, { transfer: [bytes.buffer] })
  } catch (error) {
    self.postMessage({ error: String(error) })
  }
}