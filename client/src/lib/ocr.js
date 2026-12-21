import { PaddleOCR } from '@paddleocr/paddleocr-js'

// Served from public/models, because PaddleOCR's default download server is slow.
const modelUrl = (name) => `${import.meta.env.BASE_URL}models/${name}.tar`

const DETECTION_MODEL = 'PP-OCRv6_small_det' // finds where the text is
const RECOGNITION_MODEL = 'PP-OCRv6_small_rec' // reads the text it found

// Loading the models is slow, so do it once and reuse the same engine.
let enginePromise = null

function getEngine() {
  if (!enginePromise) {
    enginePromise = PaddleOCR.create({
      textDetectionModelName: DETECTION_MODEL,
      textDetectionModelAsset: { url: modelUrl(DETECTION_MODEL) },
      textRecognitionModelName: RECOGNITION_MODEL,
      textRecognitionModelAsset: { url: modelUrl(RECOGNITION_MODEL) },
      worker: true, // run in a background thread so the page doesn't freeze
      ortOptions: { backend: 'wasm' },
    }).catch((error) => {
      enginePromise = null // let the next attempt retry a failed download
      throw error
    })
  }
  return enginePromise
}

const TIMEOUT_MS = 120_000

// A failed engine download can hang forever, so give up after a while.
function withTimeout(promise) {
  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      enginePromise = null // start fresh on the next attempt
      reject(new Error('It took too long. Check your connection and try again.'))
    }, TIMEOUT_MS)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

// Returns [{ text, score, poly }], where score is 0-1 and poly is the box's corners.
export async function recognize(image) {
  const engine = await withTimeout(getEngine())
  // Threshold 0 keeps doubtful text, so it can be flagged instead of lost.
  const [result] = await engine.predict(image, { textRecScoreThresh: 0 })
  return result.items
}
