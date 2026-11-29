use std::io::Cursor;

use base64::{Engine, engine::general_purpose::STANDARD};
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn decode(input: &[u8], segment_count: u32) -> Result<String, JsError> {
    if segment_count == 0 {
        return Err(JsError::new("segmentCount must be positive"));
    }
    let format = image::guess_format(input)?;
    let image = image::load_from_memory_with_format(input, format)?;
    let (width, height) = (image.width(), image.height());
    let strip_height = height / segment_count;
    let mut url = format!("data:{};base64,", format.to_mime_type());
    if segment_count == 1 || strip_height == 0 {
        STANDARD.encode_string(input, &mut url);
        return Ok(url);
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
    STANDARD.encode_string(encoded.into_inner(), &mut url);
    Ok(url)
}

#[cfg(test)]
#[path = "../test/src/decode.rs"]
mod tests;
