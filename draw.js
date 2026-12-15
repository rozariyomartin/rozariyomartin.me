// The sketch only draws once. Work at the texture's native resolution,
// independent of the device pixel ratio, and leave the final frame static.
;(async function drawKnot(){
  const image = document.querySelector('figure img.ink')
  const trace = document.querySelector('#trace')
  const showStill = () => { image.style.visibility = 'visible' }
  if (!image || motion.matches || !window.Path2D || !window.IntersectionObserver) {
    if (image) showStill()
    return
  }
  try {
    await image.decode()
    if (motion.matches) return showStill()
    const canvas = document.createElement('canvas')
    canvas.className = 'ink'
    canvas.width = canvas.height = 447
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label',image.alt)
    const brush = canvas.getContext('2d')
    const pattern = brush.createPattern(image,'no-repeat')
    if (!pattern) return showStill()
    brush.strokeStyle = pattern
    brush.lineCap = 'round'
    brush.lineWidth = 29
    const path = new Path2D(trace.getAttribute('d'))
    const length = trace.getTotalLength()
    const strokes = [
      {start:0, duration:.31, offset:0, span:.34},
      {start:.34, duration:.30, offset:.34, span:.319},
      {start:.67, duration:.33, offset:.659, span:.341}
    ]
    let start, request, last = -Infinity
    function paint(progress) {
      brush.clearRect(0,0,447,447)
      brush.setLineDash([length*progress,length])
      brush.stroke(path)
    }
    function finish(){
      cancelAnimationFrame(request)
      observer.disconnect()
      motion.removeEventListener('change',finish)
      paint(1)
    }
    // Preserve the short pen lifts between the three strokes.
    function tick(now){
      const t = (now-start)/5600
      if (t >= 1) return finish()
      request = requestAnimationFrame(tick)
      if (t <= 0 || now-last < 15) return
      last = now
      const stroke = t < .34 ? strokes[0] : t < .67 ? strokes[1] : strokes[2]
      const local = Math.min(1,(t-stroke.start)/stroke.duration)
      const eased = local*(.5+local*(1.5-local))
      paint(stroke.offset + eased*stroke.span)
    }
    const observer = new IntersectionObserver(([entry])=>{
      cancelAnimationFrame(request)
      if (!entry.isIntersecting) return
      start ??= performance.now()+250
      request = requestAnimationFrame(tick)
    })
    motion.addEventListener('change',finish)
    image.replaceWith(canvas)
    observer.observe(canvas)
  } catch {
    showStill()
  }
})()
