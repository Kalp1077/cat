import { useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import {
  Brain, Crown, Flame, Focus, Heart, Medal, Sparkles, Star, Trophy, Zap
} from 'lucide-react'
import childhoodPhoto from './WhatsApp Image 2026-11-29 at 1.22.44 AM.jpeg'
import journeyPhoto from './WhatsApp Image 2026-11-29 at 1.53.12 AM.jpeg'

const strategies = [
  { code: '01', name: 'VARC', full: 'Verbal Ability & Reading Comprehension', icon: Brain,
    line: 'Read between the lines, trust your instinct, and own every passage.',
    mantra: 'Understand. Eliminate. Conquer.' },
  { code: '02', name: 'DILR', full: 'Data Interpretation & Logical Reasoning', icon: Focus,
    line: 'Stay calm in the chaos. Every set has a key, and you know how to unlock it.',
    mantra: 'One set at a time. Clarity wins.' },
  { code: '03', name: 'QA', full: 'Quantitative Aptitude', icon: Zap,
    line: 'Speed, accuracy, and pure focus. Execute every concept like a master.',
    mantra: 'Think sharp. Calculate smart.' },
]

function ParticleField() {
  const particles = useMemo(() => Array.from({ length: 34 }, (_, i) => ({
    left: `${(i * 37 + 11) % 100}%`,
    top: `${(i * 53 + 7) % 100}%`,
    delay: `${(i % 9) * -0.7}s`,
    duration: `${5 + (i % 6)}s`,
    size: i % 5 === 0 ? 4 : 2
  })), [])
  return <div className="particle-field" aria-hidden="true">
    {particles.map((p, i) => <i key={i} style={{ left: p.left, top: p.top, animationDelay: p.delay, animationDuration: p.duration, width: p.size, height: p.size }} />)}
  </div>
}

function SectionHeading({ eyebrow, title, detail }) {
  return <div className="section-heading reveal">
    <span className="eyebrow"><span />{eyebrow}</span>
    <h2>{title}</h2>
    {detail && <p>{detail}</p>}
  </div>
}

function ScratchCard({ image, alt, label, caption, className = '' }) {
  const canvasRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const scratching = useRef({ active: false, strokes: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || revealed) return
    const bounds = canvas.getBoundingClientRect()
    const ratio = window.devicePixelRatio || 1
    canvas.width = Math.round(bounds.width * ratio)
    canvas.height = Math.round(bounds.height * ratio)
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.scale(ratio, ratio)
    const gradient = context.createLinearGradient(0, 0, bounds.width, bounds.height)
    gradient.addColorStop(0, '#fb7185')
    gradient.addColorStop(0.5, '#8b5cf6')
    gradient.addColorStop(1, '#22d3ee')
    context.fillStyle = gradient
    context.fillRect(0, 0, bounds.width, bounds.height)
    context.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 220; i += 1) {
      const x = (i * 71) % bounds.width
      const y = (i * 113) % bounds.height
      context.fillStyle = i % 2 ? 'rgba(255,255,255,.17)' : 'rgba(15,23,42,.12)'
      context.beginPath()
      context.arc(x, y, i % 4 === 0 ? 1.8 : 1, 0, Math.PI * 2)
      context.fill()
    }
  }, [revealed])

  const scratch = event => {
    if (!scratching.current.active || revealed) return
    const canvas = canvasRef.current
    const bounds = canvas.getBoundingClientRect()
    const context = canvas.getContext('2d')
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    context.globalCompositeOperation = 'destination-out'
    context.beginPath()
    context.arc(x, y, 25, 0, Math.PI * 2)
    context.fill()
    scratching.current.strokes += 1
    if (scratching.current.strokes % 8 === 0) {
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      let transparent = 0
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 24) transparent += 1
      if (transparent / (canvas.width * canvas.height) > 0.43) setRevealed(true)
    }
  }

  const startScratch = event => {
    if (revealed) return
    scratching.current.active = true
    event.currentTarget.setPointerCapture(event.pointerId)
    scratch(event)
  }
  const endScratch = () => { scratching.current.active = false }

  return <article className={`journey-card ${className} ${revealed ? 'is-revealed' : ''}`}>
    <div className="journey-photo-wrap">
      <img className="journey-photo" src={image} alt={alt} />
      <canvas
        ref={canvasRef}
        className="scratch-surface"
        aria-label={`Scratch to reveal: ${alt}`}
        onPointerDown={startScratch}
        onPointerMove={scratch}
        onPointerUp={endScratch}
        onPointerCancel={endScratch}
        style={{ pointerEvents: revealed ? 'none' : 'auto' }}
      />
      {!revealed && <div className="scratch-prompt" aria-hidden="true"><Sparkles size={21} /><span>SCRATCH TO REVEAL</span></div>}
    </div>
    <div className="journey-card-copy"><span className="journey-label">{label}</span><p>{caption}</p></div>
    {!revealed && <button className="reveal-button" onClick={() => setRevealed(true)}>Reveal photo</button>}
  </article>
}

function App() {
  const [celebrated, setCelebrated] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const launch = () => {
    setCelebrated(true)
    const end = Date.now() + 1500
    const colors = ['#38bdf8', '#a5f3fc', '#ffffff', '#8b5cf6']
    const burst = () => {
      confetti({ particleCount: 5, angle: 60, spread: 65, origin: { x: 0, y: 0.65 }, colors })
      confetti({ particleCount: 5, angle: 120, spread: 65, origin: { x: 1, y: 0.65 }, colors })
      if (Date.now() < end) requestAnimationFrame(burst)
    }
    burst()
    window.setTimeout(() => setCelebrated(false), 1100)
  }

  return <main className={celebrated ? 'app screen-flash' : 'app'}>
    <ParticleField />
    <nav className="nav">
      <a className="brand" href="#home"><span className="brand-mark"><Crown size={17} /></span> THE ICONIC ERA</a>
      <a className="nav-link" href="#strategy">Explore your strengths <span aria-hidden="true">{'\u2193'}</span></a>
    </nav>

    <section className="hero section-wrap" id="home">
      <div className="hero-glow" />
      <div className="hero-content">
        <div className="status-pill reveal"><span className="live-dot" /> NOVEMBER 29, 2026 <b>&bull;</b> CAT D-DAY</div>
        <div className="crown-orbit reveal"><span className="orbit orbit-one" /><span className="orbit orbit-two" /><Crown size={35} strokeWidth={1.5} /></div>
        <p className="hero-kicker reveal">TODAY, THE SPOTLIGHT IS YOURS</p>
        <h1 className="hero-title reveal">All the best,<br /><span>Shah Jainish</span><br />Urvishkumar<span className="period">.</span></h1>
        <div className="iconic-tag reveal"><span /> <Crown size={15} fill="currentColor" /> MR. ICONIC IS READY. <span /></div>
        <p className="hero-copy reveal">A thousand hours of effort. Countless moments of discipline.<br className="desktop-break" /> One big day to show up and give it everything.</p>
        <button className="gold-button launch-button reveal" onClick={launch}><Sparkles size={17} /> Launch Celebration <span className="button-shine" /></button>
        <div className="hero-foot reveal"><span className="scroll-line" /> SCROLL DOWN TO YOUR MOMENT <span className="scroll-line" /></div>
      </div>
      <div className="hero-side-note">FOCUS <span>&bull;</span> COURAGE <span>&bull;</span> VICTORY</div>
    </section>

    <section className="section-wrap strategy-section" id="strategy">
      <SectionHeading eyebrow="YOUR THREE POWER ZONES" title={<>The 99.9<span className="gold-text">+</span> Mindset</>} detail="Three sections. One composed champion. Bring your best to every question." />
      <div className="strategy-grid">
        {strategies.map((s, i) => {
          const Icon = s.icon
          return <article className="strategy-card reveal" style={{ transitionDelay: `${i * 130}ms` }} key={s.code}>
            <div className="card-top"><span className="card-number">{s.code} / 03</span><span className="icon-tile"><Icon size={21} /></span></div>
            <h3>{s.name}</h3><p className="card-full">{s.full}</p>
            <div className="card-rule" />
            <p className="card-line">&ldquo;{s.line}&rdquo;</p>
            <div className="card-mantra"><Star size={13} fill="currentColor" /> {s.mantra}</div>
          </article>
        })}
      </div>
      <div className="strategy-bottom reveal"><Flame size={17} /> Your goal is not to solve everything. Your goal is to make the smartest decisions.</div>
    </section>

    <section className="journey-section">
      <div className="section-wrap">
        <SectionHeading
          eyebrow="EVERY ICONIC STORY STARTS SOMEWHERE"
          title="From Then to Now"
          detail="Scratch each card to reveal a little more of Jainish's journey."
        />
        <div className="journey-grid">
          <ScratchCard
            image={childhoodPhoto}
            alt="Jainish as a young child, sitting with a notebook"
            label="THEN &bull; THE FIRST CHAPTER"
            caption="A curious little dreamer, ready to learn."
            className="journey-card-then"
          />
          <div className="journey-connector" aria-hidden="true"><span>THEN</span><b>&rarr;</b><span>NOW</span></div>
          <ScratchCard
            image={journeyPhoto}
            alt="Jainish studying with a friend, surrounded by notebooks"
            label="NOW &bull; THE NEXT CHAPTER"
            caption="Years of effort, one bold step toward the future."
            className="journey-card-now"
          />
        </div>
      </div>
    </section>

    <section className="brother-section">
      <div className="section-wrap brother-wrap reveal">
        <div className="brother-icon"><Heart size={23} /></div>
        <span className="eyebrow"><span /> A NOTE FROM YOUR BROTHER · KALP SHAH</span>
        <h2>More Than A Score.<br /><em>A Story Of Grit.</em></h2>
        <div className="gold-divider"><span /><Star size={12} fill="currentColor" /><span /></div>
        <p className="brother-note">I've seen the late nights, mock tests, revisions, and the effort you kept giving, even when it was hard. Every bit of that dedication brought you here. Today, leave the pressure of the result behind and carry the confidence of knowing how hard you worked.</p>
        <p className="brother-note second">Stay calm, trust your preparation, and give this exam your honest best. Whatever the outcome, I'm already proud of you. Go in with your head high, knowing you gave it everything.</p>
        <div className="signature">Go conquer it, Mr. Iconic! <Crown size={18} /></div>
      </div>
    </section>

    <footer className="footer">
      <div className="footer-trophy"><Trophy size={29} /></div>
      <p className="footer-overline">THE NEXT CHAPTER STARTS NOW</p>
      <h2>MAKE IT <span>ICONIC.</span></h2>
      <p className="footer-date">NOVEMBER 29, 2026 <span>&bull;</span> CAT EXAM DAY</p>
      <div className="footer-bottom"><span>MADE WITH <Heart size={12} fill="currentColor" /> & BELIEF</span><span>FOR SHAH JAINISH URVISHKUMAR</span><span><Medal size={13} /> BUILT TO WIN</span></div>
    </footer>
  </main>
}

export default App
