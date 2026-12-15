// Run from the repo root after replacing trefoil.png. The generated files
// are committed so GitHub Pages needs only Node to build the site.
const sharp = require('sharp')

async function prepare() {
  const source = sharp('trefoil.png')
  const {data, info} = await source.clone().ensureAlpha().raw().toBuffer({resolveWithObject:true})
  if (info.width !== 447 || info.height !== 447) throw Error('Update the trace for the new artwork dimensions')
  const pixels = new Uint8ClampedArray(data.buffer, data.byteOffset, data.length)
  // Precompute the original contrast and multiply treatment as a single
  // transparent ink texture. Omit the outer 6% border as in the CSS crop.
  for (let i=0; i<pixels.length; i+=4) {
    const x = (i/4)%447, y = Math.floor(i/4/447)
    const border = x<27 || x>=420 || y<27 || y>=420
    pixels[i+3] = border ? 0 : 1.35*(pixels[i]-127.5)+127.5
    pixels[i] = pixels[i+1] = pixels[i+2] = 0
  }
  await sharp(data,{raw:info}).webp({lossless:true,effort:6}).toFile('ink.webp')
  await source.extract({top:27,left:27,width:393,height:393}).resize(48,48)
    .png({palette:true,colours:16}).toFile('icon.png')
}
prepare().catch(error=>{console.error(error); process.exitCode=1})
