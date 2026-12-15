const { chromium } = require('playwright-core')
const base = process.argv[2] || 'http://127.0.0.1:8765/'
const settle = 550
const failures = []
function check(label, ok, details) {
  console.log(ok ? 'PASS' : 'FAIL', label, JSON.stringify(details))
  if (!ok) failures.push(label)
}
async function open(browser, mobile) {
  const p = await browser.newPage({
    viewport: mobile ? {width:390,height:844} : {width:1440,height:900},
    isMobile:mobile, hasTouch:mobile, deviceScaleFactor:mobile ? 3 : 1,
    reducedMotion:'no-preference'
  })
  p.on('pageerror', error => failures.push(error.message))
  const response = await p.goto(base, {waitUntil:'load'})
  if (!response.ok()) throw Error('HTTP ' + response.status())
  await p.locator('.hero').waitFor({timeout:5000})
  return p
}
async function widthCheck(p, width) {
  await p.setViewportSize({width,height:width<760 ? 844 : 900})
  await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
  const size = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
  check('width ' + width, size[0]===width && size[1]<=width, size)
}
async function test() {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    const p = await open(browser,false)
    await p.mouse.move(620,400)
    await p.evaluate(() => {
      window.wheels = []
      window.addEventListener('wheel', e => {
        const event = {dy:e.deltaY,y:scrollY}
        wheels.push(event)
        queueMicrotask(() => {event.prevented=e.defaultPrevented})
      },{passive:true})
    })
    const y = () => p.evaluate(() => scrollY)
    async function reset(top=0) {
      await p.evaluate(t => {scrollTo({top:t,behavior:'instant'});wheels.length=0},top)
      await p.waitForTimeout(85)
    }
    async function result() {
      await p.waitForTimeout(settle)
      return p.evaluate(() => ({end:scrollY,wheels}))
    }
    for (const deltas of [[120],[120,10],[120,120]]) {
      await reset()
      for (const d of deltas) await p.mouse.wheel(0,d)
      const r = await result()
      check('wheel '+deltas.join('+'),Math.abs(r.end-deltas.reduce((a,b)=>a+b))<=1,r)
    }
    await reset(400)
    await p.mouse.wheel(0,240)
    await p.waitForTimeout(42)
    await p.mouse.wheel(0,-120)
    const rev=await result()
    const turn=rev.wheels.find(e=>e.dy<0)
    check('reverse from current position',turn && turn.y>400 && Math.abs(turn.y-rev.end-120)<=2,rev)

    await reset(400)
    await p.mouse.wheel(0,360)
    await p.waitForTimeout(48)
    const beforeKey=await y()
    await p.keyboard.press('Home')
    const key=await result()
    check('Home takes control',beforeKey>400 && key.end===0,{beforeKey,...key})

    await reset()
    await p.emulateMedia({reducedMotion:'reduce'})
    await p.waitForTimeout(85)
    await p.mouse.wheel(0,120)
    const reduced=await result()
    const motion=await p.evaluate(()=>({
      scroll:getComputedStyle(document.documentElement).scrollBehavior,
      running:document.getAnimations().filter(a=>a.playState==='running').length
    }))
    check('reduced motion',reduced.end===120 && reduced.wheels.length===1 &&
      reduced.wheels[0].prevented===false && motion.scroll==='auto' && !motion.running,
      {...reduced,...motion})
    await p.emulateMedia({reducedMotion:'no-preference'})
    await reset()
    for (const w of [1440,1024,798,761]) {
      await widthCheck(p,w)
      await p.evaluate(()=>scrollTo({top:700,behavior:'instant'}))
      await widthCheck(p,w)
      await reset()
    }
    await p.close()
    const phone = await open(browser,true)
    for (const w of [390,320,375,430,760]) await widthCheck(phone,w)
  } finally {await browser.close()}
  if (failures.length) throw Error(failures.join(', '))
}
test().catch(e=>{console.error(e);process.exitCode=1})
