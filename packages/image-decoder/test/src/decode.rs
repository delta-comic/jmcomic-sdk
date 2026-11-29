use super::*;
use image::{GrayImage, ImageFormat};

#[test]
fn restores_rows_including_remainder_and_short_images() {
    let image = GrayImage::from_raw(1, 7, (0..7).collect()).unwrap();
    let mut png = Cursor::new(Vec::new());
    image.write_to(&mut png, ImageFormat::Png).unwrap();
    for (count, expected) in [
        (3, [4, 5, 6, 2, 3, 0, 1]),
        (7, [6, 5, 4, 3, 2, 1, 0]),
        (10, [0, 1, 2, 3, 4, 5, 6]),
    ] {
        let url = decode(png.get_ref(), count).unwrap();
        let bytes = STANDARD
            .decode(url.strip_prefix("data:image/png;base64,").unwrap())
            .unwrap();
        let restored = image::load_from_memory(&bytes).unwrap().into_luma8();
        assert_eq!(restored.dimensions(), (1, 7));
        assert_eq!(restored.into_raw(), expected);
    }
}
