import { pMapIterable } from 'p-map'

import init, { decode } from '../../image-decoder/dist/decoder'
import wasm from '../../image-decoder/dist/decoder_bg.wasm?inline'
import workerUrl from '../../image-decoder/dist/worker/decode-worker.js?inline'

import type { DecodedImage, ImageDecodeInput, ImageDecoder } from './types'

let compiled: Promise<WebAssembly.Module> | undefined
const compile = () =>
  (compiled ??= WebAssembly.compileStreaming(fetch(wasm)).catch(error => {
    compiled = undefined
    throw error
  }))

const validateCount = (count: number) => {
  if (!Number.isInteger(count) || count <= 0 || count > 0xffff_ffff)
    throw new RangeError('segmentCount must be a positive 32-bit integer')
}

export class WasmImageDecoder implements ImageDecoder {
  protected createWorker(url: string): Worker {
    return new Worker(url, { type: 'module' })
  }

  public async decode(blob: Blob, segmentCount: number): Promise<string> {
    validateCount(segmentCount)
    const [, buffer] = await Promise.all([init({ module_or_path: compile() }), blob.arrayBuffer()])
    return decode(new Uint8Array(buffer), segmentCount)
  }

  public async *decodeBatch(
    images: Iterable<ImageDecodeInput> | AsyncIterable<ImageDecodeInput>,
    concurrency = Math.min(4, globalThis.navigator?.hardwareConcurrency || 1),
  ): AsyncGenerator<DecodedImage> {
    if (!Number.isSafeInteger(concurrency) || concurrency < 1)
      throw new RangeError('concurrency must be a positive integer')

    const compiledModule = await compile()
    const idle: Worker[] = []
    const workers = new Set<Worker>()
    const pending = new Map<Worker, (reason: Error) => void>()
    const run = async (image: ImageDecodeInput) => {
      validateCount(image.segmentCount)
      let worker = idle.pop()
      let module: WebAssembly.Module | undefined
      if (!worker) {
        worker = this.createWorker(workerUrl)
        workers.add(worker)
        module = compiledModule
      }
      const result = await new Promise<DecodedImage>((resolve, reject) => {
        pending.set(worker, reject)
        worker.onmessage = ({ data }: MessageEvent<DecodedImage | { error: string }>) => {
          if ('error' in data) reject(new Error(data.error))
          else resolve(data)
        }
        worker.onerror = event => reject(new Error(event.message))
        worker.onmessageerror = () => reject(new Error('Could not read the decoded image'))
        worker.postMessage({ ...image, module })
      })
      pending.delete(worker)
      idle.push(worker)
      return result
    }
    try {
      yield* pMapIterable(images, run, { concurrency, backpressure: concurrency })
    } finally {
      for (const reject of pending.values()) reject(new Error('Batch closed'))
      for (const worker of workers) worker.terminate()
    }
  }
}