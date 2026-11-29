import Worker from 'web-worker'

import { WasmImageDecoder } from './wasm'

export class NodeImageDecoder extends WasmImageDecoder {
  protected override createWorker(url: string) {
    return new Worker(url, { type: 'module' })
  }
}