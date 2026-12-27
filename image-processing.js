const sharp = require('sharp');
const fs = require('fs');

const dir = 'src/images/cropped';
const iconsDir = 'static/icons';
const iconSource = 'src/images/android-chrome-384x384.png';
const filePrefix = 'pathway-cropped';
const sizes = [
  {size: 3000},
  {size: 2500},
  {size: 2000},
  {size: 1000},
  {size: 500}
];

async function processImages(pipeline, img) {
  await Promise.all([
    pipeline.clone().resize({width: img.size})
      .jpeg({
        quality: 80
      })
      .timeout({seconds: 5})
      .toFile(`${dir}/${filePrefix}-${img.size}.jpeg`),
    pipeline.clone().resize({width: img.size})
      .webp({
        quality: 80
      })
      .timeout({seconds: 5})
      .toFile(`${dir}/${filePrefix}-${img.size}.webp`)
  ]);
}

async function generateIcons() {
  fs.mkdirSync(iconsDir, {recursive: true});

  await Promise.all([
    sharp(iconSource)
      .resize(192, 192)
      .png()
      .toFile(`${iconsDir}/icon-192.png`),
    sharp(iconSource)
      .resize(512, 512, {kernel: sharp.kernel.lanczos3})
      .png()
      .toFile(`${iconsDir}/icon-512.png`),
    sharp({
      create: {
        width: 512,
        height: 512,
        channels: 4,
        background: {r: 207, g: 225, b: 200, alpha: 1}
      }
    })
      .composite([{input: iconSource, gravity: 'center'}])
      .png()
      .toFile(`${iconsDir}/icon-maskable-512.png`)
  ]);
}

async function main() {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, {recursive: true});
  }

  const pipeline = sharp('src/images/2281710-3k-high.jpg')
    .extract({width: 3000, height: 470, left: 0, top: 780});

  await Promise.all([
    ...sizes.map((img) => processImages(pipeline, img)),
    generateIcons()
  ]);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
