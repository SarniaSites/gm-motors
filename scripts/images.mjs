// One-off: turns the Facebook pack photos into WebP (two sizes) for the site
import sharp from 'sharp';
const src = '_fb-pack/images/';
const jobs = [
  ['img-008.jpg', 'workshop', 16/9],
  ['img-014.jpg', 'abarth', 4/5],
  ['img-019.jpg', 'panel', 4/5],
  ['img-056.jpg', 'bmw-x5', 4/5],
  ['img-055.jpg', 'evoque', 4/5],
  ['img-052.jpg', 'aj-removals', 4/5],
  ['img-054.jpg', 'vitara', 4/5],
  ['img-060.jpg', 'motorhome', 4/5],
  ['img-004.jpg', 'sump', 4/5],
  ['img-027.jpg', 'rear-axle', 4/5],
  ['img-007.jpg', 'servicing', 4/3],
  ['img-045.jpg', 'parts', 4/3],
  ['img-041.jpg', 'premises', 1],
  ['img-063.jpg', 'clutch', 4/5],
];
for (const [file, name, ratio] of jobs) {
  const img = sharp(src + file).rotate();
  const { width, height } = await img.metadata();
  let w = width, h = Math.round(width / ratio);
  if (h > height) { h = height; w = Math.round(height * ratio); }
  const left = Math.round((width - w) / 2), top = Math.round((height - h) / 2);
  for (const [suffix, target] of [['', 1600], ['-sm', 800]]) {
    const tw = Math.min(target, w), th = Math.round(tw / ratio);
    await sharp(src + file).rotate().extract({ left, top, width: w, height: h }).resize(tw, th).webp({ quality: 78 }).toFile(`images/work/${name}${suffix}.webp`);
  }
  console.log(name, w, h);
}
