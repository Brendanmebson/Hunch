const OUTPUT_SIZE = 256;
const JPEG_QUALITY = 0.9;

/**
 * A chosen picture as the same small square JPEG an uploaded photo becomes, so it is saved
 * and shown exactly like one.
 */
export const pictureToPhoto = async (src: string): Promise<string> => {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas_unavailable');
  // JPEG has no transparency, so anything see-through sits on white.
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  context.drawImage(image, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
};
