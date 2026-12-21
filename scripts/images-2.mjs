// New photos from Toby (van, red Focus) plus extra Facebook pack shots for the service pages
import sharp from 'sharp';
const jobs = [
  ['/mnt/user-data/uploads/f5481c62-image.png', 'hero-focus', 16/9, [2000, 1200, 800]],
  ['/mnt/user-data/uploads/d359cdb3-image.png', 'van', 4/3, [1600, 800]],
  ['_fb-pack/images/img-008.jpg', 'workshop', 16/9, [2000, 1200, 800]],
  ['_fb-pack/images/img-047.jpg', 'parts-hero', 16/9, [2000, 1200, 800]],
  ['_fb-pack/images/img-030.jpg', 'brakes', 4/3, [1200, 600]],
  ['_fb-pack/images/img-063.jpg', 'clutch', 4/3, [1200, 600]],
  ['_fb-pack/images/img-028.jpg', 'timing', 4/3, [1200, 600]],
  ['_fb-pack/images/img-027.jpg', 'rear-axle', 4/3, [1200, 600]],
  ['_fb-pack/images/img-019.jpg', 'panel', 4/3, [1200, 600]],
  ['_fb-pack/images/img-016.jpg', 'engine', 4/3, [1200, 600]],
  ['_fb-pack/images/img-058.jpg', 'work-van', 4/3, [1200, 600]],
  ['_fb-pack/images/img-024.jpg', 'truck-lift', 4/3, [1200, 600]],
  ['_fb-pack/images/img-049.jpg', 'parts-discs', 4/3, [1200, 600]],
  ['_fb-pack/images/img-050.jpg', 'parts-filters', 4/3, [1200, 600]],
  ['_fb-pack/images/img-038.jpg', 'parts-delivery', 4/3, [1200, 600]],
  ['_fb-pack/images/img-048.jpg', 'parts-3g', 4/3, [1200, 600]],
  ['_fb-pack/images/img-003.jpg', 'racing', 4/3, [1200, 600]],
  ['_fb-pack/images/img-045.jpg', 'parts', 4/3, [1600, 800]],
  ['_fb-pack/images/img-007.jpg', 'servicing', 4/3, [1600, 800]],
];
for (const [file, name, ratio, sizes] of jobs) {
  const { width, height } = await sharp(file).rotate().metadata();
  let w = width, h = Math.round(width / ratio);
  if (h > height) { h = height; w = Math.round(height * ratio); }
  const left = Math.round((width - w) / 2), top = Math.round((height - h) / 2);
  for (const [i, s] of sizes.entries()) {
    const tw = Math.min(s, w);
    const suffix = i === 0 ? '' : i === sizes.length - 1 ? '-sm' : '-md';
    await sharp(file).rotate().extract({ left, top, width: w, height: h }).resize(tw, Math.round(tw / ratio)).webp({ quality: 74 }).toFile(`images/work/${name}${suffix}.webp`);
  }
  console.log(name, w, h);
}
