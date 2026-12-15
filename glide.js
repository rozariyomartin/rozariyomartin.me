// Ease coarse wheel steps only. Leave touch, precision scrolling and zoom native.
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let frame = 0, target = 0, previous = 0, expected = 0
function stop(){
  cancelAnimationFrame(frame)
  frame = 0
}
function glide(now){
  if (Math.abs(scrollY - expected) > 1 || motion.matches) return stop()
  const dt = Math.max(1, Math.min(50, now - previous))
  previous = now
  const remaining = target - scrollY
  const step = Math.max(1, 1/devicePixelRatio, Math.abs(remaining) * (1 - Math.exp(-dt / 76)))
  const done = Math.abs(remaining) <= step
  scrollTo({top: done ? target : scrollY + Math.sign(remaining)*step, behavior:'instant'})
  if (expected === scrollY) return stop()
  expected = scrollY
  frame = done ? 0 : requestAnimationFrame(glide)
}
function wheel(e){
  if (motion.matches || e.defaultPrevented || !e.cancelable || e.ctrlKey ||
      e.shiftKey || e.metaKey || e.deltaX || !e.deltaY || e.deltaMode > 1 ||
      e.target.closest('pre,table,input,select,textarea')) return stop()

  const delta = e.deltaY * (e.deltaMode ? 36 : 1)
  const precise = !e.deltaMode && (Math.abs(delta) < 80 || !Number.isInteger(delta))
  // Only start smoothing on a coarse step. Keep smaller same-direction
  // follow-ups in that glide so we never discard its untravelled distance.
  if (frame && ((target-scrollY)*delta <= 0 || Math.abs(scrollY-expected)>1)) stop()
  if (!frame && precise) return
  const max = document.documentElement.scrollHeight - innerHeight
  target = Math.max(0, Math.min(max, (frame ? target : scrollY) + delta))
  if (Math.abs(target-scrollY)<0.5) return stop()
  e.preventDefault()
  if (!frame){
    expected = scrollY
    previous = performance.now()-10
    frame = requestAnimationFrame(glide)
  }
}
const pointer = matchMedia('(any-pointer:fine)')
function bindWheel(){
  stop()
  removeEventListener('wheel',wheel)
  if (pointer.matches && !motion.matches) addEventListener('wheel',wheel,{passive:false})
}
bindWheel()
pointer.addEventListener('change',bindWheel)
motion.addEventListener('change',bindWheel)
for (const event of ['pointerdown','keydown','touchstart','blur','hashchange','pagehide'])
  addEventListener(event,stop,{passive:true})

// Animate on entry, with fully visible content as the fallback.
if ('IntersectionObserver' in window && Element.prototype.animate) {
  const playing = new Map()
  const observer = new IntersectionObserver(entries => {
    const groups = new Map()
    for (const entry of entries) {
      const el = entry.target
      if (!entry.isIntersecting) {
        if (playing.has(el)) continue
        playing.delete(el)
        continue
      }
      if (playing.has(el) || motion.matches || el.contains(document.activeElement)) continue
      const section = el.closest('section,footer')
      const index = groups.get(section) || 0
      groups.set(section,index + 1)
      const fromTop = entry.boundingClientRect.top < 0
      const distance = el.matches('h2,article') ? 64 : 40
      const effect = el.animate([
        {opacity:0, transform:'translateY('+(fromTop ? -distance : distance)+'px)'},
        {opacity:1, transform:'translateY(0)'}
      ], {duration:850, delay:Math.min(index,3)*85, easing:'cubic-bezier(.19,.72,.24,1)',fill:'backwards'})
      playing.set(el,effect)
      effect.onfinish = () => playing.delete(el)
    }
  }, {rootMargin:'0px'})
  document.querySelectorAll('#work>small,#work>h2,article,#field>*,#arena>*,footer>*,section:not([id])>.row').forEach(el=>observer.observe(el))
  motion.addEventListener('change',()=>{for(const effect of playing.values()) effect.cancel();playing.clear()})
  document.addEventListener('focusin',e=>{for(const [el,effect] of playing)if(el.contains(e.target)) effect.finish()})
}



const filters = document.querySelector('.filters')
if (filters) {
  const rows = [...document.querySelectorAll('.row')]
  const [search,category,count] = filters.children
  const tags = rows.map(row=>row.querySelector('small').textContent)
  for (const tag of [...new Set(tags)].sort()) category.add(new Option(tag,tag))
  function filterNotes(){
    let shown = 0
    const query = search.value.trim().toLowerCase()
    rows.forEach((row,i)=>{
      row.hidden = Boolean((category.value && tags[i]!==category.value) || !row.textContent.toLowerCase().includes(query))
      if (!row.hidden) shown++
    })
    count.textContent = shown ? shown+' of '+rows.length : 'No matches'
  }
  filters.hidden = false
  filters.addEventListener('input',filterNotes)
  addEventListener('pageshow',filterNotes)
  filterNotes()
}
