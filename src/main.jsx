import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Gift,
  Heart,
  Lock,
  Music,
  Pause,
  Sparkles,
  Star,
  Video,
  Volume2
} from 'lucide-react';
import './styles.css';

gsap.registerPlugin(ScrollTrigger);

const TARGET_DATE = new Date('2026-06-28T08:00:00+05:30');
const SILENT_VOICE_PLACEHOLDER = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

const galleryImages = [
  'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1486427944299-d1955d23e34d?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1529634597503-139d3726fed5?auto=format&fit=crop&w=900&q=85'
];

const reasonSeeds = [
  'Teri smile dekh ke din full gulabi ho jata hai.',
  'Tu mhari life ki sabse pyaari feeling hai.',
  'Tera dil itna saaf hai, jaise subah ki pehli roshni.',
  'Tu jab hasti hai na, dil bolta hai: wah ji wah.',
  'Teri care me ek alag hi ghar jaisi warmth hai.',
  'Tu chhoti chhoti baaton ko bhi memory bana deti hai.',
  'Tera andaaz royal bhi hai aur bilkul apna sa bhi.',
  'Tu jahan hoti hai, wahan vibe hi sweet ho jati hai.',
  'Teri aankhon me sapne bhi hain aur sukoon bhi.',
  'Tu sach me ekdum soni, pyaari, special soul hai.',
  'Tere bina moments me woh sparkle nahi aata.',
  'Tu mhare heart ka favorite notification hai.',
  'Tera naam aate hi smile automatic aa jati hai.',
  'Tu drama nahi, dil wali asli magic hai.',
  'Tu apni kindness se duniya ko softer bana deti hai.',
  'Teri baaton me Punjabi masti aur Marwadi mithaas hai.',
  'Tu simple cheezon ko bhi premium bana deti hai.',
  'Tera saath mile toh ordinary din bhi festival lagta hai.',
  'Tu khud nahi jaanti, par tu bahut precious hai.',
  'Tujhe celebrate karna kam hai, tujhe cherish karna zaroori hai.'
];

const reasons = Array.from({ length: 100 }, (_, index) => {
  const seed = reasonSeeds[index % reasonSeeds.length];
  return index < reasonSeeds.length ? seed : `${seed.replace('.', '')}, baar baar aur hamesha.`;
});

const memories = [
  ['Pehli Spark', 'Jab sab kuch thoda soft, thoda filmy, aur bahut special feel hona start hua.'],
  ['Chhoti Hasiyaan', 'Woh random laughs, private jokes, aur silly talks jo heart me save ho gaye.'],
  ['Care Wale Moments', 'Teri har chhoti concern me pyaar ka pura mahal feel hota hai.'],
  ['Future Ki Dua', 'Aage ke saare birthdays me tera smile aur zyada bright ho, bas yahi wish hai.']
];

const scrapbook = [
  ['Page 01', 'Yahan se shuru hui ek pyaari si kahani.'],
  ['Page 02', 'Har page pe tera smile, har corner me thodi si mithaas.'],
  ['Page 03', 'Mhari taraf se ek promise: tujhe hamesha special feel karwana hai.'],
  ['Page 04', 'Baaki pages future ke liye blank hain, aur sab tere naam.']
];

function useCountdown() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const distance = Math.max(0, TARGET_DATE - now);
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance / 3600000) % 24);
  const minutes = Math.floor((distance / 60000) % 60);
  const seconds = Math.floor((distance / 1000) % 60);

  return { unlocked: distance === 0, units: { days, hours, minutes, seconds } };
}

function useBirthdaySong() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    const audioContext = new AudioCtor();
    const gain = audioContext.createGain();
    gain.gain.value = 0.045;
    gain.connect(audioContext.destination);
    audioRef.current = { audioContext, gain, timers: [] };
    return audioRef.current;
  };

  const stop = () => {
    const state = audioRef.current;
    if (!state) return;
    state.timers.forEach(clearTimeout);
    state.timers = [];
    state.audioContext.suspend();
    setPlaying(false);
  };

  const start = async () => {
    const state = ensureAudio();
    await state.audioContext.resume();
    state.timers.forEach(clearTimeout);
    state.timers = [];

    const melody = [
      [392, 260], [392, 260], [440, 520], [392, 520], [523, 520], [494, 900],
      [392, 260], [392, 260], [440, 520], [392, 520], [587, 520], [523, 900],
      [392, 260], [392, 260], [784, 520], [659, 520], [523, 520], [494, 520], [440, 900],
      [698, 260], [698, 260], [659, 520], [523, 520], [587, 520], [523, 1100]
    ];

    const playLoop = () => {
      let offset = 0;
      melody.forEach(([frequency, duration]) => {
        const timer = setTimeout(() => {
          const osc = state.audioContext.createOscillator();
          const noteGain = state.audioContext.createGain();
          osc.type = 'triangle';
          osc.frequency.value = frequency;
          noteGain.gain.setValueAtTime(0.0001, state.audioContext.currentTime);
          noteGain.gain.exponentialRampToValueAtTime(0.2, state.audioContext.currentTime + 0.04);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, state.audioContext.currentTime + duration / 1000);
          osc.connect(noteGain).connect(state.gain);
          osc.start();
          osc.stop(state.audioContext.currentTime + duration / 1000 + 0.08);
        }, offset);
        state.timers.push(timer);
        offset += duration + 70;
      });
      state.timers.push(setTimeout(playLoop, offset + 1200));
    };

    playLoop();
    setPlaying(true);
  };

  const toggle = () => {
    if (playing) stop();
    else start().catch(() => setPlaying(false));
  };

  return { playing, start, toggle };
}

function FloatingMagic() {
  const particles = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: Math.random() * 9,
    duration: 9 + Math.random() * 8,
    size: 8 + Math.random() * 18
  })), []);

  return (
    <div className="magic-layer" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className={p.id % 3 === 0 ? 'particle heart-particle' : 'particle'}
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`
          }}
        />
      ))}
    </div>
  );
}

function Fireworks({ active }) {
  if (!active) return null;
  return (
    <div className="fireworks" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} style={{ '--x': `${8 + Math.random() * 84}%`, '--y': `${8 + Math.random() * 55}%`, '--d': `${Math.random() * 1.4}s` }} />
      ))}
    </div>
  );
}

function LockScreen({ units }) {
  return (
    <motion.main className="lock-screen" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 1.2 }}>
      <FloatingMagic />
      <motion.div
        className="lock-card"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <div className="lock-orbit"><Lock size={30} /></div>
        <p className="eyebrow">Birthday surprise 12:00 AM te open hovega</p>
        <h1>Bas thoda sa intezaar, mhari princess</h1>
        <div className="countdown-grid">
          {Object.entries(units).map(([label, value]) => (
            <div className="time-tile" key={label}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <p className="soft-note">28 June 2026, raat 12:00 AM pe magic apne aap start hoga.</p>
      </motion.div>
    </motion.main>
  );
}

function OpeningCountdown({ onDone, startMusic }) {
  const [count, setCount] = useState(3);
  const doneRef = useRef(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setCount(2), 1000),
      setTimeout(() => setCount(1), 2000),
      setTimeout(() => {
        if (doneRef.current) return;
        doneRef.current = true;
        onDone();
      }, 3100)
    ];

    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <motion.main className="opening-countdown" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <FloatingMagic />
      <motion.div
        className="count-bloom"
        key={count}
        initial={{ scale: 0.55, opacity: 0, rotate: -8 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        exit={{ scale: 1.35, opacity: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <span>{count}</span>
      </motion.div>
      <p className="eyebrow">Birthday magic loading...</p>
      <h1>Ready ho jao ji, surprise khulne wala hai</h1>
      <button className="skip-countdown" onClick={onDone}>Gift box dikhao</button>
    </motion.main>
  );
}

function GiftGate({ onUnlock, startMusic }) {
  const [boxTouched, setBoxTouched] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const touchGift = () => {
    setBoxTouched(true);
    startMusic().catch(() => {});
  };

  const submit = (event) => {
    event.preventDefault();
    if (code === '2806' || code === '1309') {
      setError('');
      onUnlock();
      return;
    }
    setError('Oye hoye, yeh secret code nahi hai. 2806 ya 1309 try karo.');
  };

  return (
    <motion.main className="gift-gate" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <FloatingMagic />
      <Fireworks active />
      <div className="gift-stage">
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          Happy Birthday, soni kudi
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          Mhari taraf se ek royal gift box
        </motion.h1>
        <motion.p className="gift-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          Is box ke andar memories, pyaar, wishes, photos, letter aur woh sab hai jo tujhe smile karwaye.
        </motion.p>

        <motion.button
          className={`big-gift ${boxTouched ? 'is-touched' : ''}`}
          onClick={touchGift}
          whileTap={{ scale: 0.96 }}
          aria-label="Open gift box password"
        >
          <Gift size={58} />
          <span className="gift-lock"><Lock size={18} /> Locked</span>
          <span>Tap the Gift</span>
        </motion.button>

        <AnimatePresence>
          {boxTouched && (
            <motion.form
              className="gate-form"
              onSubmit={submit}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18 }}
            >
              <label htmlFor="gate-code">Secret password daalo ji</label>
              <div className="code-row">
                <input
                  id="gate-code"
                  inputMode="numeric"
                  maxLength="4"
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                  placeholder="****"
                />
                <button type="submit">Open</button>
              </div>
              {error && <p className="error">{error}</p>}
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </motion.main>
  );
}

function TypewriterText() {
  const message = 'Happy Birthday meri pyaari si queen. Aaj ka din sirf tera hai, aur mhara dil bas tujhe celebrate karna chahta hai.';
  const [text, setText] = useState('');

  useEffect(() => {
    let index = 0;
    const id = setInterval(() => {
      setText(message.slice(0, index));
      index += 1;
      if (index > message.length) clearInterval(id);
    }, 46);
    return () => clearInterval(id);
  }, []);

  return <h1 className="typewriter">{text}<span /></h1>;
}

function MusicButton({ playing, onToggle }) {
  return (
    <button className="music-button" onClick={onToggle} aria-label={playing ? 'Pause birthday music' : 'Play birthday music'}>
      {playing ? <Pause size={18} /> : <Music size={18} />}
    </button>
  );
}

function Section({ eyebrow, title, children, className = '' }) {
  return (
    <motion.section
      className={`story-section ${className}`}
      initial={{ opacity: 0, y: 42 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, ease: 'easeOut' }}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children}
    </motion.section>
  );
}

function FinalReveal() {
  return (
    <div className="gift-panel is-open">
      <div className="gift-lid"><Gift size={34} /></div>
      <motion.div className="gift-reveal" initial={{ opacity: 0, scale: 0.88 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
        <Sparkles />
        <strong>Final Surprise</strong>
        <p>Tu gift open karne aayi thi, par sach bataun? Gift toh tu khud hai. Baaki sab bas wrapping paper hai, pyaari si.</p>
      </motion.div>
    </div>
  );
}

function StorySite({ showFireworks, music, page, setPage }) {
  const { scrollYProgress } = useScroll();
  const heroScale = useTransform(scrollYProgress, [0, 0.18], [1, 1.14]);

  useEffect(() => {
    gsap.utils.toArray('.gsap-rise').forEach((element) => {
      gsap.fromTo(element, { y: 52, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: element, start: 'top 82%' }
      });
    });
    return () => ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  }, []);

  return (
    <motion.div key="site" className="site" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
      <FloatingMagic />
      <Fireworks active={showFireworks} />
      <MusicButton playing={music.playing} onToggle={music.toggle} />

      <header className="hero">
        <motion.div className="hero-bg" style={{ scale: heroScale }} />
        <div className="hero-content">
          <motion.p className="eyebrow" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>Gift box unlocked</motion.p>
          <TypewriterText />
          <motion.p className="hero-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.4 }}>
            Aaj tere liye ek cinematic pyaar wali duniya bani hai: memories, wishes, photos, letter aur 100 reasons.
          </motion.p>
        </div>
      </header>

      <Section eyebrow="Cinematic intro" title="Pehle ek chhoti si film, phir dil wali kahani" className="cinema">
        <div className="film-strip gsap-rise">
          {memories.map(([title, copy], index) => (
            <article key={title}>
              <span>0{index + 1}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Handwritten letter" title="Ek letter, seedha dil se">
        <div className="letter gsap-rise">
          <p>Meri pyaari birthday girl,</p>
          <p>
            Aaj tera din hai, aur sach me dil karta hai ki tujhe duniya ki saari khushiyan ek gift box me pack karke de du.
            Tu jab smile karti hai na, mhara din set ho jata hai. Teri baaton me ek alag si mithaas hai, bilkul ghar wali.
          </p>
          <p>
            Rab kare iss saal tere sapne full speed se pure ho, tension door rahe, aur tera dil hamesha safe, loved aur royal feel kare.
            Tu special hai ji, bas special nahi, ekdum priceless.
          </p>
          <strong>Hamesha khush reh, meri soni si jaan.</strong>
        </div>
      </Section>

      <Section eyebrow="Memory timeline" title="Mhari favorite little forever moments">
        <div className="timeline">
          {memories.map(([title, copy], index) => (
            <motion.article key={title} whileTap={{ scale: 0.98 }} className="timeline-item">
              <div className="timeline-dot"><Heart size={16} /></div>
              <span>Chapter {index + 1}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </motion.article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Photo gallery" title="Pinterest style pyaari memories">
        <div className="masonry">
          {galleryImages.map((src, index) => (
            <motion.figure key={src} whileHover={{ y: -6 }} className={index % 2 ? 'tall' : ''}>
              <img src={src} alt={`Romantic memory ${index + 1}`} />
              <figcaption>Memory #{index + 1}</figcaption>
            </motion.figure>
          ))}
        </div>
      </Section>

      <Section eyebrow="Voice and video" title="Jab dil bole, play dabao ji">
        <div className="media-grid">
          <div className="media-card">
            <Volume2 />
            <h3>Voice Message</h3>
            <audio controls src={SILENT_VOICE_PLACEHOLDER} />
          </div>
          <div className="media-card video-card">
            <Video />
            <h3>Video Montage</h3>
            <video controls poster={galleryImages[1]} src="birthday-montage.mp4" />
          </div>
        </div>
      </Section>

      <Section eyebrow="100 reasons" title="100 reasons why tu itni special hai">
        <div className="reasons-grid">
          {reasons.map((reason, index) => (
            <motion.article key={`${reason}-${index}`} whileTap={{ rotate: -1, scale: 0.98 }}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p>{reason}</p>
            </motion.article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Digital scrapbook" title="Page turn karo, memory feel karo">
        <div className="scrapbook">
          <motion.div
            key={page}
            className="scrap-page"
            initial={{ rotateY: -70, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            transition={{ duration: 0.7 }}
          >
            <span>{scrapbook[page][0]}</span>
            <h3>{scrapbook[page][1]}</h3>
          </motion.div>
          <div className="scrap-controls">
            <button onClick={() => setPage((page + scrapbook.length - 1) % scrapbook.length)}>Previous</button>
            <button onClick={() => setPage((page + 1) % scrapbook.length)}>Next</button>
          </div>
        </div>
      </Section>

      <Section eyebrow="Future wishes" title="Aage ke har birthday ke liye dua">
        <div className="wishes">
          {[
            'Rab kare tu hamesha loved, safe aur pampered feel kare.',
            'Tere dreams sirf dreams na rahe, real life ban jaye.',
            'Tera smile kabhi low battery mode me na jaye.',
            'Mhari taraf se har saal ek naya reason mile tujhe celebrate karne ka.'
          ].map((wish) => (
            <article key={wish}><Star /><p>{wish}</p></article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Final gift" title="Last me ek aur chhota sa surprise">
        <FinalReveal />
      </Section>

      <footer className="ending">
        <div className="star-field" aria-hidden="true" />
        <p className="eyebrow">The ending page</p>
        <h2>Music fade ho sakti hai, par pyaar nahi.</h2>
        <p>Tu loved hai, rare hai, aur kisi ki sabse pyaari dua ka answer hai. Happy Birthday, mhari queen.</p>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Replay the surprise</button>
      </footer>
    </motion.div>
  );
}

function App() {
  const { unlocked, units } = useCountdown();
  const [forceOpen, setForceOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [giftUnlocked, setGiftUnlocked] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);
  const [page, setPage] = useState(0);
  const music = useBirthdaySong();
  const isUnlocked = unlocked || forceOpen;

  useEffect(() => {
    if (!giftUnlocked) return;
    setShowFireworks(true);
    const timer = setTimeout(() => setShowFireworks(false), 4600);
    return () => clearTimeout(timer);
  }, [giftUnlocked]);

  return (
    <>
      <AnimatePresence mode="wait">
        {!isUnlocked && <LockScreen key="lock" units={units} />}
        {isUnlocked && !introDone && (
          <OpeningCountdown key="opening" onDone={() => setIntroDone(true)} startMusic={music.start} />
        )}
        {isUnlocked && introDone && !giftUnlocked && (
          <GiftGate key="gift-gate" onUnlock={() => setGiftUnlocked(true)} startMusic={music.start} />
        )}
        {isUnlocked && introDone && giftUnlocked && (
          <StorySite key="story" showFireworks={showFireworks} music={music} page={page} setPage={setPage} />
        )}
      </AnimatePresence>

      {!isUnlocked && (
        <button className="preview-button" onClick={() => setForceOpen(true)}>
          Preview surprise
        </button>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
