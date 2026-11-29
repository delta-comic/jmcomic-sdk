use std::{borrow::Cow, io::Cursor};

use base64::{Engine, engine::general_purpose::STANDARD};
use wasm_bindgen::prelude::*;

fn restore(
    input: &[u8],
    segment_count: u32,
) -> Result<(image::ImageFormat, Cow<'_, [u8]>), JsError> {
    if segment_count == 0 {
        return Err(JsError::new("segmentCount must be positive"));
    }
    let format = image::guess_format(input)?;
    let image = image::load_from_memory_with_format(input, format)?;
    let (width, height) = (image.width(), image.height());
    let strip_height = height / segment_count;
    if segment_count == 1 || strip_height == 0 {
        return Ok((format, Cow::Borrowed(input)));
    }

    let pixels = image.as_bytes();
    let strip_bytes = pixels.len() / height as usize * strip_height as usize;
    let split = strip_bytes * (segment_count as usize - 1);
    let mut restored = Vec::with_capacity(pixels.len());
    // The final strip includes the remainder rows and becomes the first strip.
    restored.extend_from_slice(&pixels[split..]);
    for strip in pixels[..split].rchunks_exact(strip_bytes) {
        restored.extend_from_slice(strip);
    }

    let mut encoded = Cursor::new(Vec::new());
    image::write_buffer_with_format(
        &mut encoded,
        &restored,
        width,
        height,
        image.color(),
        format,
    )?;
    Ok((format, Cow::Owned(encoded.into_inner())))
}

#[wasm_bindgen]
pub fn decode(input: &[u8], segment_count: u32) -> Result<String, JsError> {
    let (format, bytes) = restore(input, segment_count)?;
    let mut url = format!("data:{};base64,", format.to_mime_type());
    STANDARD.encode_string(bytes, &mut url);
    Ok(url)
}

#[wasm_bindgen]
pub struct EncodedImage {
    format: image::ImageFormat,
    bytes: Vec<u8>,
}

#[wasm_bindgen]
impl EncodedImage {
    #[wasm_bindgen(getter, js_name = mimeType)]
    pub fn mime_type(&self) -> String {
        self.format.to_mime_type().into()
    }

    #[wasm_bindgen(js_name = intoBytes)]
    pub fn into_bytes(self) -> Vec<u8> {
        self.bytes
    }
}

#[wasm_bindgen]
pub struct DecodeInput {
    bytes: Vec<u8>,
}

#[wasm_bindgen]
impl DecodeInput {
    #[wasm_bindgen(constructor)]
    pub fn new(length: usize) -> Result<DecodeInput, JsError> {
        let mut bytes = Vec::new();
        bytes.try_reserve_exact(length)?;
        bytes.resize(length, 0);
        Ok(Self { bytes })
    }

    pub fn pointer(&mut self) -> *mut u8 {
        self.bytes.as_mut_ptr()
    }

    pub fn decode(self, segment_count: u32) -> Result<EncodedImage, JsError> {
        let (format, restored) = restore(&self.bytes, segment_count)?;
        let bytes = match restored {
            Cow::Borrowed(_) => self.bytes,
            Cow::Owned(bytes) => bytes,
        };
        Ok(EncodedImage { format, bytes })
    }
}

#[cfg(test)]
#[path = "../test/src/decode.rs"]
mod tests;
