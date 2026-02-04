import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CSSProperties, PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

const SLIDES = ['hello', 'slot', 'build', 'pause', 'question', 'yes'] as const;
const PAGE_TITLES = ['hey', 'jackpot?', 'almost there', 'still here?', 'deep breath', '💘'];
const REEL_SYMBOLS = ['🍒', '⭐', '🌹', '🍀', '🧸', '✨', '🎀', '💌', '🥰', '💞', '💗'];
const COMPLIMENT_TICKETS = [
  'You light up my world. ✨🌍',
  "You're so cute. 🥺💗",
  "Honestly impressed you're able to handle me. 😌🎖️",
  'You make my days better. ☀️💫',
  "You're a good kind of distraction. 😍🎯",
  "It's you. ❤️"
];

type Sfx = {
  hover: () => void;
  click: () => void;
  spinTick: () => void;
  reelStop: () => void;
  jackpot: () => void;
  printer: () => void;
  collect: () => void;
  whoosh: () => void;
  thunder: () => void;
  success: () => void;
  error: () => void;
};

type SlotStage = 'idle' | 'spinning' | 'jackpot' | 'tickets' | 'ready';
type SpotlightPhase = 'show' | 'exit';

type SpotlightTicket = {
  index: number;
  text: string;
  phase: SpotlightPhase;
};

type Position = {
  x: number;
  y: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function App() {
  const NEXT_SLIDE_SHORTCUT_WINDOW_MS = 650;
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = SLIDES[slideIndex];
  const sfx = useSfx();
  const llShortcutRef = useRef({ count: 0, lastAt: 0 });

  useEffect(() => {
    document.title = PAGE_TITLES[slideIndex] ?? '💘';
  }, [slideIndex]);

  useEffect(() => {
    const heartCursorSlides = slide === 'question' || slide === 'yes';
    document.body.classList.toggle('heart-cursor', heartCursorSlides);

    return () => {
      document.body.classList.remove('heart-cursor');
    };
  }, [slide]);

  const heartSpeed = useMemo(() => {
    switch (slide) {
      case 'hello':
        return 1;
      case 'slot':
        return 1.4;
      case 'build':
        return 1.2;
      case 'pause':
        return 0.75;
      case 'question':
        return 1.5;
      case 'yes':
        return 1.1;
      default:
        return 1;
    }
  }, [slide]);

  const goNext = useCallback(() => {
    setSlideIndex((current) => Math.min(current + 1, SLIDES.length - 1));
  }, []);

  const goToYes = useCallback(() => {
    setSlideIndex(SLIDES.indexOf('yes'));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (isTypingField || event.repeat) {
        return;
      }

      if (event.key.toLowerCase() !== 'l') {
        llShortcutRef.current.count = 0;
        return;
      }

      const now = performance.now();
      if (now - llShortcutRef.current.lastAt > NEXT_SLIDE_SHORTCUT_WINDOW_MS) {
        llShortcutRef.current.count = 0;
      }

      llShortcutRef.current.lastAt = now;
      llShortcutRef.current.count += 1;

      if (llShortcutRef.current.count >= 2) {
        llShortcutRef.current.count = 0;
        setSlideIndex((current) => Math.min(current + 1, SLIDES.length - 1));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [NEXT_SLIDE_SHORTCUT_WINDOW_MS]);

  return (
    <div className={`app slide-${slide}`} style={{ '--heart-speed': heartSpeed } as CSSProperties}>
      <HeartField density={18} speed={heartSpeed} />

      <main className="frame">
        <AnimatePresence mode="wait">
          <motion.section
            key={slide}
            className="card"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.985 }}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {slide === 'hello' && <HelloSlide onNext={goNext} sfx={sfx} />}
            {slide === 'slot' && <SlotMachineSlide onNext={goNext} sfx={sfx} />}
            {slide === 'build' && <BuildUpSlide onNext={goNext} sfx={sfx} />}
            {slide === 'pause' && <PauseSlide onNext={goNext} sfx={sfx} />}
            {slide === 'question' && <QuestionSlide onYes={goToYes} sfx={sfx} />}
            {slide === 'yes' && <YesSlide sfx={sfx} />}
          </motion.section>
        </AnimatePresence>
      </main>
    </div>
  );
}

function HeartField({ density, speed }: { density: number; speed: number }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: density }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 5,
        duration: (6 + Math.random() * 8) / speed,
        size: 16 + Math.random() * 15,
        drift: -28 + Math.random() * 56,
        opacity: 0.16 + Math.random() * 0.25
      })),
    [density, speed]
  );

  return (
    <div className="heart-field" aria-hidden="true">
      {hearts.map((heart) => (
        <span
          key={heart.id}
          className="float-heart"
          style={
            {
              left: `${heart.left}%`,
              animationDelay: `-${heart.delay}s`,
              animationDuration: `${heart.duration}s`,
              fontSize: `${heart.size}px`,
              opacity: heart.opacity,
              '--drift': `${heart.drift}px`
            } as CSSProperties
          }
        >
          ❤
        </span>
      ))}
    </div>
  );
}

function LetterLine({
  text,
  className,
  delayOffset = 0
}: {
  text: string;
  className?: string;
  delayOffset?: number;
}) {
  return (
    <p className={`letter-line ${className ?? ''}`}>
      {Array.from(text).map((char, index) => (
        <span key={`${char}-${index}`} style={{ animationDelay: `${(delayOffset + index) * 45}ms` }}>
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </p>
  );
}

function HelloSlide({ onNext, sfx }: { onNext: () => void; sfx: Sfx }) {
  return (
    <div className="slide">
      <div className="big-heart" aria-hidden="true">
        ❤
      </div>
      <LetterLine text="hey you 💗" className="hero-line" />
      <LetterLine text="I made something for you" delayOffset={7} className="sub-line" />

      <button
        className="btn primary breathe"
        type="button"
        onMouseEnter={sfx.hover}
        onClick={() => {
          sfx.click();
          onNext();
        }}
      >
        what is this?
      </button>
    </div>
  );
}

function SlotMachineSlide({ onNext, sfx }: { onNext: () => void; sfx: Sfx }) {
  const LEVER_DRAG_MULTIPLIER = 0.5;
  const LEVER_PULL_THRESHOLD = 56;
  const TICKET_DRAG_MULTIPLIER = 0.45;
  const [reels, setReels] = useState(['❔', '❔', '❔', '❔']);
  const [stage, setStage] = useState<SlotStage>('idle');
  const [requiredPulls] = useState(() => 2 + Math.floor(Math.random() * 9));
  const [pullCount, setPullCount] = useState(0);
  const [slotMessage, setSlotMessage] = useState('Pull the lever to spin.');
  const [currentTicketIndex, setCurrentTicketIndex] = useState<number | null>(null);
  const [collectedTickets, setCollectedTickets] = useState<string[]>([]);
  const [ticketState, setTicketState] = useState<'hidden' | 'printing' | 'ready' | 'pulled'>('hidden');
  const [ticketProgress, setTicketProgress] = useState(0);
  const [spotlightTicket, setSpotlightTicket] = useState<SpotlightTicket | null>(null);
  const [leverOffset, setLeverOffset] = useState(0);
  const [isLeverDragging, setIsLeverDragging] = useState(false);
  const intervalsRef = useRef<number[]>([]);
  const timeoutsRef = useRef<number[]>([]);
  const leverDragRef = useRef({ active: false, startY: 0, startOffset: 0 });
  const ticketDragRef = useRef({ active: false, startY: 0, startProgress: 45 });
  const leverStepRef = useRef(0);
  const leverOffsetRef = useRef(0);
  const ticketProgressRef = useRef(0);

  const clearTimers = useCallback(() => {
    intervalsRef.current.forEach((id) => window.clearInterval(id));
    intervalsRef.current = [];
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    leverOffsetRef.current = leverOffset;
  }, [leverOffset]);

  useEffect(() => {
    ticketProgressRef.current = ticketProgress;
  }, [ticketProgress]);

  useEffect(
    () => () => {
      clearTimers();
    },
    [clearTimers]
  );

  const beginTicketPrint = useCallback(
    (index: number) => {
      setCurrentTicketIndex(index);
      setTicketState('printing');
      setTicketProgress(0);
      ticketProgressRef.current = 0;
      setSlotMessage(`Printing reward ticket ${index + 1}/${COMPLIMENT_TICKETS.length}...`);
      sfx.printer();

      let progress = 0;
      const printInterval = window.setInterval(() => {
        progress = Math.min(45, progress + 4 + Math.random() * 4);
        setTicketProgress(progress);
        ticketProgressRef.current = progress;

        if (Math.random() > 0.65) {
          sfx.spinTick();
        }

        if (progress >= 45) {
          window.clearInterval(printInterval);
          setTicketState('ready');
          setSlotMessage(`Pull ticket ${index + 1} to 100% to collect it.`);
        }
      }, 70);

      intervalsRef.current.push(printInterval);
    },
    [sfx]
  );

  const completeTicketPull = useCallback(
    (pulledIndex: number) => {
      const ticketText = COMPLIMENT_TICKETS[pulledIndex];
      setTicketState('pulled');
      setCurrentTicketIndex(null);
      setTicketProgress(0);
      ticketProgressRef.current = 0;
      setSlotMessage(`Ticket ${pulledIndex + 1} unlocked. Center stage ✨`);
      setSpotlightTicket({ index: pulledIndex, text: ticketText, phase: 'show' });
      sfx.collect();

      const exitTimer = window.setTimeout(() => {
        setSpotlightTicket((current) => (current ? { ...current, phase: 'exit' } : null));
      }, 4500);
      timeoutsRef.current.push(exitTimer);

      const finalizeTimer = window.setTimeout(() => {
        const nextIndex = pulledIndex + 1;
        setSpotlightTicket(null);
        setCollectedTickets((current) => [...current, ticketText]);

        if (nextIndex < COMPLIMENT_TICKETS.length) {
          beginTicketPrint(nextIndex);
        } else {
          setTicketState('hidden');
          setStage('ready');
          setSlotMessage('All rewards collected ✅');
        }
      }, 5000);

      timeoutsRef.current.push(finalizeTimer);
    },
    [beginTicketPrint, sfx]
  );

  const startSpin = useCallback(() => {
    if (stage !== 'idle') {
      return;
    }

    clearTimers();
    setTicketState('hidden');
    setCurrentTicketIndex(null);
    setTicketProgress(0);
    setSpotlightTicket(null);
    ticketProgressRef.current = 0;
    setStage('spinning');
    setSlotMessage('spinning...');
    sfx.click();

    const nextPull = pullCount + 1;
    setPullCount(nextPull);
    const isJackpotPull = nextPull >= requiredPulls;
    const nearMissSymbols = Array.from({ length: reels.length }, () =>
      Math.random() < 0.28 ? '💖' : pickRandom(REEL_SYMBOLS)
    );

    if (nearMissSymbols.join('') === '💖💖💖💖') {
      nearMissSymbols[0] = pickRandom(REEL_SYMBOLS);
    }

    for (let reel = 0; reel < reels.length; reel += 1) {
      const intervalId = window.setInterval(() => {
        setReels((current) => current.map((symbol, index) => (index === reel ? pickRandom(REEL_SYMBOLS) : symbol)));
        if (Math.random() > 0.55) {
          sfx.spinTick();
        }
      }, 86 + reel * 30);
      intervalsRef.current.push(intervalId);

      const stopTimerId = window.setTimeout(() => {
        window.clearInterval(intervalId);
        const finalSymbol = isJackpotPull ? '💖' : nearMissSymbols[reel];
        setReels((current) => current.map((symbol, index) => (index === reel ? finalSymbol : symbol)));
        sfx.reelStop();

        if (reel === reels.length - 1) {
          if (isJackpotPull) {
            setStage('jackpot');
            setSlotMessage('JACKPOT! Ticket printer unlocked.');
            sfx.jackpot();

            const jackpotTimer = window.setTimeout(() => {
              setCollectedTickets([]);
              setStage('tickets');
              beginTicketPrint(0);
            }, 650);

            timeoutsRef.current.push(jackpotTimer);
          } else {
            const retryTimer = window.setTimeout(() => {
              setStage('idle');
              setSlotMessage('So close. Pull again.');
            }, 420);

            timeoutsRef.current.push(retryTimer);
          }
        }
      }, 1350 + reel * 360);

      timeoutsRef.current.push(stopTimerId);
    }
  }, [beginTicketPrint, clearTimers, pullCount, reels.length, requiredPulls, sfx, stage]);

  const onLeverPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (stage !== 'idle') {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    leverDragRef.current = {
      active: true,
      startY: event.clientY,
      startOffset: leverOffsetRef.current
    };
    leverStepRef.current = Math.floor(leverOffsetRef.current / 10);
    setIsLeverDragging(true);
    sfx.hover();
  };

  const onLeverPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!leverDragRef.current.active) {
      return;
    }

    const delta = event.clientY - leverDragRef.current.startY;
    const nextOffset = clamp(leverDragRef.current.startOffset + delta * LEVER_DRAG_MULTIPLIER, 0, 86);
    setLeverOffset(nextOffset);
    leverOffsetRef.current = nextOffset;

    const nextStep = Math.floor(nextOffset / 10);
    if (nextStep > leverStepRef.current) {
      leverStepRef.current = nextStep;
      sfx.spinTick();
    } else if (nextStep < leverStepRef.current) {
      leverStepRef.current = nextStep;
    }
  };

  const finishLeverPull = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (!leverDragRef.current.active) {
      return;
    }

    leverDragRef.current.active = false;
    setIsLeverDragging(false);
    const shouldSpin = leverOffsetRef.current >= LEVER_PULL_THRESHOLD;
    const pulledAmount = leverOffsetRef.current;
    setLeverOffset(0);
    leverOffsetRef.current = 0;

    if (shouldSpin) {
      startSpin();
    } else if (pulledAmount > 18) {
      sfx.reelStop();
    }
  };

  const onTicketPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (ticketState !== 'ready' || currentTicketIndex === null) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    ticketDragRef.current = {
      active: true,
      startY: event.clientY,
      startProgress: ticketProgressRef.current
    };
  };

  const onTicketPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!ticketDragRef.current.active || ticketState !== 'ready' || currentTicketIndex === null) {
      return;
    }

    const delta = Math.max(0, event.clientY - ticketDragRef.current.startY);
    const nextProgress = clamp(ticketDragRef.current.startProgress + delta * TICKET_DRAG_MULTIPLIER, 45, 100);
    setTicketProgress(nextProgress);
    ticketProgressRef.current = nextProgress;

    if (nextProgress >= 100) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      ticketDragRef.current.active = false;
      completeTicketPull(currentTicketIndex);
    }
  };

  const endTicketPull = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    ticketDragRef.current.active = false;
  };

  return (
    <div className="slide slot-slide">
      <h2 className="hero-line">mini jackpot detour 🎰</h2>
      <p className="sub-line">Pull once. Hit four hearts. Unlock all rewards.</p>

      <div className="slot-rig">
        <div className={`slot-machine ${stage === 'spinning' ? 'spinning' : ''}`}>
          {reels.map((symbol, index) => (
            <div className="reel" key={`reel-${index}`}>
              {symbol}
            </div>
          ))}
        </div>

        <div
          className={`slot-lever ${stage !== 'idle' ? 'locked' : ''} ${isLeverDragging ? 'dragging' : ''}`}
          style={{ '--lever-offset': `${leverOffset}px` } as CSSProperties}
        >
          <div className="lever-base" />
          <div className="lever-rod" />
          <button
            className="lever-knob"
            type="button"
            aria-label="Pull slot lever"
            onPointerDown={onLeverPointerDown}
            onPointerMove={onLeverPointerMove}
            onPointerUp={finishLeverPull}
            onPointerCancel={finishLeverPull}
            disabled={stage !== 'idle'}
          >
            💗
          </button>
          <p className="lever-label">{stage === 'idle' ? 'pull' : 'locked'}</p>
        </div>
      </div>

      <p className="slot-progress">pulls: {pullCount}</p>
      <p className="status">{slotMessage}</p>

      {(stage === 'jackpot' || stage === 'tickets' || stage === 'ready') && <p className="jackpot">JACKPOT! 💖💖💖💖</p>}

      {(stage === 'tickets' || stage === 'ready') && (
        <div className="ticket-area">
          <div className="ticket-dispenser" aria-live="polite">
            <div className="ticket-slot-mouth" />
            {currentTicketIndex !== null && (
              <div
                className={`dispense-ticket state-${ticketState}`}
                style={{ '--ticket-progress': `${ticketProgress}` } as CSSProperties}
                onPointerDown={onTicketPointerDown}
                onPointerMove={onTicketPointerMove}
                onPointerUp={endTicketPull}
                onPointerCancel={endTicketPull}
              >
                <p className="ticket-number">reward ticket #{currentTicketIndex + 1}</p>
                <p className="ticket-text">{COMPLIMENT_TICKETS[currentTicketIndex]}</p>
                <div className="ticket-meter">
                  <span style={{ width: `${ticketProgress}%` }} />
                </div>
                <p className="ticket-instruction">
                  {ticketState === 'printing'
                    ? 'printing...'
                    : ticketState === 'ready'
                      ? `pull to collect (${Math.round(ticketProgress)}%)`
                      : 'collected ✅'}
                </p>
              </div>
            )}
          </div>

          {collectedTickets.length > 0 && (
            <div className="ticket-collection">
              {collectedTickets.map((ticket, index) => (
                <article className="ticket collected" key={`collected-${index}-${ticket}`}>
                  <p className="ticket-number">collected #{index + 1}</p>
                  <p className="ticket-text">{ticket}</p>
                </article>
              ))}
            </div>
          )}

          <AnimatePresence>
            {spotlightTicket && (
              <motion.div
                className="ticket-spotlight"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="ticket-spotlight-row">
                  <span className="ticket-flair left" aria-hidden="true">
                    ✨💖✨
                  </span>
                  <motion.article
                    className="ticket spotlight-card"
                    initial={{ y: 36, scale: 0.85, opacity: 0 }}
                    animate={
                      spotlightTicket.phase === 'show'
                        ? { y: 0, scale: 1, opacity: 1, rotate: 0 }
                        : { y: 280, scale: 0.82, opacity: 0.9, rotate: -1.5 }
                    }
                    transition={{ duration: spotlightTicket.phase === 'show' ? 0.45 : 0.72, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    <p className="ticket-number">reward ticket #{spotlightTicket.index + 1}</p>
                    <p className="ticket-text">{spotlightTicket.text}</p>
                  </motion.article>
                  <span className="ticket-flair right" aria-hidden="true">
                    ✨💖✨
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {stage === 'ready' && (
        <button
          className="btn primary wiggle-on-idle"
          type="button"
          onMouseEnter={sfx.hover}
          onClick={() => {
            sfx.click();
            onNext();
          }}
        >
          okay... continue
        </button>
      )}
    </div>
  );
}

function BuildUpSlide({ onNext, sfx }: { onNext: () => void; sfx: Sfx }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setScale((current) => Math.min(1.16, current + 0.012));
    }, 900);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div className="slide">
      <h2 className="hero-line">before I ask...</h2>
      <p className="sub-line">just know this is coming from a good place.</p>

      <button
        className="btn primary"
        type="button"
        style={{ transform: `scale(${scale})` }}
        onMouseEnter={sfx.hover}
        onClick={() => {
          sfx.click();
          onNext();
        }}
      >
        okay...
      </button>
    </div>
  );
}

function PauseSlide({ onNext, sfx }: { onNext: () => void; sfx: Sfx }) {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowButton(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="slide pause-slide">
      <h2 className="hero-line">you make me smile</h2>
      <p className="sub-line">way more than you probably realize.</p>

      <AnimatePresence>
        {showButton && (
          <motion.button
            key="shy-button"
            className="btn primary shy"
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
            onMouseEnter={sfx.hover}
            onClick={() => {
              sfx.click();
              onNext();
            }}
          >
            😳
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

function QuestionSlide({ onYes, sfx }: { onYes: () => void; sfx: Sfx }) {
  const FIGHT_TRIGGER_CHASE = 24;
  const LIGHTNING_TRIGGER_CHASE = 60;
  const POINTER_ATTACK_BOOST = 4;
  const LIGHTNING_TRIGGER_POINTER = 56;
  const CHASE_TICK_MS = 110;
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const noRef = useRef<HTMLButtonElement | null>(null);
  const [noPos, setNoPos] = useState<Position>({ x: 0, y: 0 });
  const [notice, setNotice] = useState('');
  const [battleState, setBattleState] = useState<'idle' | 'fight' | 'strike' | 'dead'>('idle');
  const [strikeX, setStrikeX] = useState(0);
  const noPosRef = useRef(noPos);
  const whooshTimeRef = useRef(0);
  const chaseCountRef = useRef(0);
  const chaseTickTimeRef = useRef(0);
  const fightIntervalRef = useRef<number | null>(null);
  const battleTimeoutsRef = useRef<number[]>([]);

  const clearBattleTimers = useCallback(() => {
    if (fightIntervalRef.current) {
      window.clearInterval(fightIntervalRef.current);
      fightIntervalRef.current = null;
    }

    battleTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    battleTimeoutsRef.current = [];
  }, []);

  useEffect(() => {
    noPosRef.current = noPos;
  }, [noPos]);

  useEffect(
    () => () => {
      clearBattleTimers();
    },
    [clearBattleTimers]
  );

  useEffect(() => {
    const placeNoButton = () => {
      const arena = arenaRef.current;
      const noButton = noRef.current;
      if (!arena || !noButton) {
        return;
      }

      const rect = arena.getBoundingClientRect();
      const nextPosition = {
        x: rect.width * 0.68 - noButton.offsetWidth / 2,
        y: rect.height * 0.62
      };

      setNoPos(nextPosition);
      noPosRef.current = nextPosition;
    };

    placeNoButton();
    window.addEventListener('resize', placeNoButton);

    return () => {
      window.removeEventListener('resize', placeNoButton);
    };
  }, []);

  const dodgeFrom = useCallback(
    (clientX: number, clientY: number, force = false) => {
      if (battleState === 'dead') {
        return false;
      }

      const arena = arenaRef.current;
      const noButton = noRef.current;
      if (!arena || !noButton) {
        return false;
      }

      const rect = arena.getBoundingClientRect();
      const buttonWidth = noButton.offsetWidth;
      const buttonHeight = noButton.offsetHeight;
      const pointerX = clientX - rect.left;
      const pointerY = clientY - rect.top;
      const current = noPosRef.current;
      const buttonCenterX = current.x + buttonWidth / 2;
      const buttonCenterY = current.y + buttonHeight / 2;

      const dx = buttonCenterX - pointerX;
      const dy = buttonCenterY - pointerY;
      const distance = Math.hypot(dx, dy);
      const threshold = battleState === 'fight' || battleState === 'strike' ? 280 : 230;

      if (!force && distance > threshold) {
        return false;
      }

      const safeDistance = distance || 1;
      const directionX = dx / safeDistance;
      const directionY = dy / safeDistance;
      const panicDistance = force ? 190 : Math.max(126, (threshold - distance) * 2.05 + 126);
      const jitterX = (Math.random() - 0.5) * 86;
      const jitterY = (Math.random() - 0.5) * 72;

      const nextX = clamp(current.x + directionX * panicDistance + jitterX, 16, rect.width - buttonWidth - 16);
      const nextY = clamp(current.y + directionY * panicDistance + jitterY, 50, rect.height - buttonHeight - 16);

      const nextPosition = { x: nextX, y: nextY };
      setNoPos(nextPosition);
      noPosRef.current = nextPosition;

      const now = performance.now();
      if (now - whooshTimeRef.current > 80) {
        sfx.whoosh();
        whooshTimeRef.current = now;
      }

      return true;
    },
    [battleState, sfx]
  );

  const randomDodge = useCallback(() => {
    const arena = arenaRef.current;
    if (!arena) {
      return;
    }

    const rect = arena.getBoundingClientRect();
    dodgeFrom(rect.left + Math.random() * rect.width, rect.top + Math.random() * rect.height, true);
  }, [dodgeFrom]);

  const triggerLightningKill = useCallback(() => {
    if (battleState === 'strike' || battleState === 'dead') {
      return;
    }

    clearBattleTimers();
    setBattleState('strike');
    setNotice('⚡ too much chaos...');

    const targetRect = noRef.current?.getBoundingClientRect();
    setStrikeX(targetRect ? targetRect.left + targetRect.width / 2 : window.innerWidth * 0.62);

    sfx.thunder();
    const followUpThunder = window.setTimeout(() => {
      sfx.thunder();
    }, 520);
    battleTimeoutsRef.current.push(followUpThunder);

    const panicInterval = window.setInterval(() => {
      randomDodge();
    }, 58);
    fightIntervalRef.current = panicInterval;

    const stopPanic = window.setTimeout(() => {
      if (fightIntervalRef.current) {
        window.clearInterval(fightIntervalRef.current);
        fightIntervalRef.current = null;
      }
    }, 1180);
    battleTimeoutsRef.current.push(stopPanic);

    const dramaticNotice = window.setTimeout(() => {
      setNotice('⚡ impact incoming...');
    }, 880);
    battleTimeoutsRef.current.push(dramaticNotice);

    const destroyTimeout = window.setTimeout(() => {
      setBattleState('dead');
      setNotice('NO button got struck and removed. 💥');
      sfx.success();
    }, 2050);
    battleTimeoutsRef.current.push(destroyTimeout);
  }, [battleState, clearBattleTimers, randomDodge, sfx]);

  const triggerFightBurst = useCallback(() => {
    if (battleState === 'strike' || battleState === 'dead') {
      return;
    }

    clearBattleTimers();
    setBattleState('fight');
    setNotice('NO button is fighting for survival...');
    sfx.error();

    const fightInterval = window.setInterval(() => {
      randomDodge();
    }, 92);
    fightIntervalRef.current = fightInterval;

    const softHint = window.setTimeout(() => {
      setNotice('the no button is shy. chase it a little more');
    }, 1200);
    battleTimeoutsRef.current.push(softHint);

    const stopFight = window.setTimeout(() => {
      if (fightIntervalRef.current) {
        window.clearInterval(fightIntervalRef.current);
        fightIntervalRef.current = null;
      }

      setBattleState((current) => (current === 'fight' ? 'idle' : current));
    }, 1900);
    battleTimeoutsRef.current.push(stopFight);
  }, [battleState, clearBattleTimers, randomDodge, sfx]);

  const registerChase = useCallback(() => {
    if (battleState === 'strike' || battleState === 'dead') {
      return;
    }

    const now = performance.now();
    if (now - chaseTickTimeRef.current < CHASE_TICK_MS) {
      return;
    }

    chaseTickTimeRef.current = now;
    chaseCountRef.current += 1;

    if (chaseCountRef.current >= LIGHTNING_TRIGGER_CHASE) {
      triggerLightningKill();
      return;
    }

    if (chaseCountRef.current >= FIGHT_TRIGGER_CHASE && battleState === 'idle') {
      triggerFightBurst();
    }
  }, [battleState, triggerFightBurst, triggerLightningKill, CHASE_TICK_MS, LIGHTNING_TRIGGER_CHASE, FIGHT_TRIGGER_CHASE]);

  const handleNoAttack = useCallback(
    (event: PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      if (battleState === 'dead') {
        return;
      }

      chaseCountRef.current += POINTER_ATTACK_BOOST;

      if (chaseCountRef.current >= LIGHTNING_TRIGGER_POINTER) {
        triggerLightningKill();
      } else {
        triggerFightBurst();
      }
    },
    [battleState, triggerFightBurst, triggerLightningKill, POINTER_ATTACK_BOOST, LIGHTNING_TRIGGER_POINTER]
  );

  return (
    <div className="slide question-slide">
      <h2 className="hero-line">will you be my valentine?</h2>

      <div
        className="question-arena"
        ref={arenaRef}
        onMouseMove={(event) => {
          const didDodge = dodgeFrom(event.clientX, event.clientY);
          if (didDodge) {
            registerChase();
          }
        }}
        onTouchMove={(event) => {
          const touch = event.touches[0];
          if (touch) {
            const didDodge = dodgeFrom(touch.clientX, touch.clientY);
            if (didDodge) {
              registerChase();
            }
          }
        }}
      >
        <p className="question-note">pick wisely 😌</p>

        <button
          className={`btn primary yes-btn ${battleState === 'dead' ? 'victory' : ''}`}
          type="button"
          onMouseEnter={sfx.hover}
          onClick={() => {
            sfx.success();
            onYes();
          }}
        >
          💖 YES 💖
        </button>

        {battleState !== 'dead' && (
          <button
            ref={noRef}
            className={`btn secondary no-btn ${battleState === 'fight' ? 'fighting' : ''} ${battleState === 'strike' ? 'panicking' : ''}`}
            type="button"
            tabIndex={-1}
            style={{ left: `${noPos.x}px`, top: `${noPos.y}px` }}
            onMouseEnter={randomDodge}
            onMouseMove={randomDodge}
            onPointerDown={handleNoAttack}
          >
            🤍 NO
          </button>
        )}

        {notice && <p className="no-notice">{notice}</p>}
      </div>

      <AnimatePresence>
        {battleState === 'strike' && (
          <motion.div
            className="lightning-scene"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="scene-flash" />
            <motion.div
              className="scene-bolt"
              style={{ left: `${strikeX}px` }}
              initial={{ y: -260, opacity: 0, scaleY: 0.4 }}
              animate={{
                y: [0, -6, 0, 4, 0],
                opacity: [0, 1, 0.7, 1, 0.3, 0],
                scaleY: [0.4, 1.2, 0.88, 1.08, 0.9, 0.84]
              }}
              transition={{ duration: 1.95, times: [0, 0.12, 0.32, 0.56, 0.78, 1], ease: [0.2, 0.8, 0.2, 1] }}
            />
            <div className="scene-shockwave" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function YesSlide({ sfx }: { sfx: Sfx }) {
  useEffect(() => {
    sfx.success();

    const durationMs = 2200;
    const endTime = Date.now() + durationMs;

    const shoot = () => {
      confetti({
        particleCount: 4,
        startVelocity: 22,
        spread: 110,
        scalar: 0.9,
        gravity: 0.75,
        origin: { x: Math.random(), y: Math.random() * 0.4 },
        colors: ['#ef476f', '#ff85b3', '#ffd0e4', '#ffb5d2']
      });

      if (Date.now() < endTime) {
        requestAnimationFrame(shoot);
      }
    };

    shoot();
  }, [sfx]);

  return (
    <div className="slide yes-slide">
      <HeartRain />
      <h1 className="hero-line">yay 💕</h1>
      <p className="sub-line">I was hoping you'd say yes.</p>
      <p className="final-message">counting down to valentine's day 💘</p>
    </div>
  );
}

function HeartRain() {
  const drops = useMemo(
    () =>
      Array.from({ length: 24 }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 4,
        duration: 4 + Math.random() * 3,
        size: 18 + Math.random() * 18,
        drift: -20 + Math.random() * 40
      })),
    []
  );

  return (
    <div className="heart-rain" aria-hidden="true">
      {drops.map((drop) => (
        <span
          className="fall-heart"
          key={drop.id}
          style={
            {
              left: `${drop.left}%`,
              animationDelay: `-${drop.delay}s`,
              animationDuration: `${drop.duration}s`,
              fontSize: `${drop.size}px`,
              '--x-drift': `${drop.drift}px`
            } as CSSProperties
          }
        >
          💖
        </span>
      ))}
    </div>
  );
}

function useSfx(): Sfx {
  const contextRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (typeof window === 'undefined') {
      return null;
    }

    const audioWindow = window as Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };
    const AudioContextCtor = audioWindow.AudioContext ?? audioWindow.webkitAudioContext;
    if (!AudioContextCtor) {
      return null;
    }

    if (!contextRef.current || contextRef.current.state === 'closed') {
      contextRef.current = new AudioContextCtor();
    }

    if (contextRef.current.state !== 'running') {
      void contextRef.current.resume().catch(() => {});
    }

    return contextRef.current;
  }, []);

  useEffect(() => {
    const unlockAudio = () => {
      const context = getContext();
      if (!context) {
        return;
      }

      void context.resume().catch(() => {});
    };

    window.addEventListener('pointerdown', unlockAudio, true);
    window.addEventListener('keydown', unlockAudio, true);
    window.addEventListener('touchstart', unlockAudio, true);

    return () => {
      window.removeEventListener('pointerdown', unlockAudio, true);
      window.removeEventListener('keydown', unlockAudio, true);
      window.removeEventListener('touchstart', unlockAudio, true);
    };
  }, [getContext]);

  useEffect(
    () => () => {
      if (contextRef.current && contextRef.current.state !== 'closed') {
        const toClose = contextRef.current;
        contextRef.current = null;
        void toClose.close();
      }
    },
    []
  );

  const playTone = useCallback(
    (
      frequency: number,
      {
        duration = 0.08,
        type = 'sine',
        gain = 0.04,
        sweep = 0,
        delay = 0
      }: {
        duration?: number;
        type?: OscillatorType;
        gain?: number;
        sweep?: number;
        delay?: number;
      } = {}
    ) => {
      const context = getContext();
      if (!context) {
        return;
      }

      const startTime = context.currentTime + delay + 0.006;
      const attack = Math.min(0.015, duration * 0.45);
      const effectiveGain = Math.min(gain * 1.2, 0.09);
      const oscillator = context.createOscillator();
      const volume = context.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, startTime);

      if (sweep !== 0) {
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(90, frequency + sweep), startTime + duration);
      }

      volume.gain.setValueAtTime(0.0001, startTime);
      volume.gain.exponentialRampToValueAtTime(effectiveGain, startTime + attack);
      volume.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      oscillator.connect(volume);
      volume.connect(context.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + duration + 0.02);
    },
    [getContext]
  );

  return {
    hover: () => playTone(610, { duration: 0.05, gain: 0.018 }),
    click: () => {
      playTone(460, { type: 'triangle', duration: 0.07, gain: 0.033 });
      playTone(620, { type: 'triangle', duration: 0.05, delay: 0.05, gain: 0.03 });
    },
    spinTick: () => playTone(300 + Math.random() * 120, { type: 'square', duration: 0.04, gain: 0.015 }),
    reelStop: () => {
      playTone(260, { type: 'triangle', duration: 0.12, gain: 0.03, sweep: -120 });
      playTone(180, { type: 'sine', duration: 0.1, delay: 0.06, gain: 0.02 });
    },
    jackpot: () => {
      playTone(420, { duration: 0.11, gain: 0.04 });
      playTone(560, { duration: 0.11, delay: 0.08, gain: 0.04 });
      playTone(680, { duration: 0.11, delay: 0.16, gain: 0.04 });
      playTone(830, { duration: 0.17, delay: 0.24, gain: 0.05 });
    },
    printer: () => {
      playTone(170, { type: 'square', duration: 0.06, gain: 0.016 });
      playTone(190, { type: 'square', duration: 0.05, delay: 0.05, gain: 0.014 });
      playTone(160, { type: 'square', duration: 0.05, delay: 0.1, gain: 0.014 });
    },
    collect: () => {
      playTone(510, { duration: 0.1, gain: 0.032 });
      playTone(780, { duration: 0.14, delay: 0.08, gain: 0.032 });
    },
    whoosh: () => {
      playTone(430, { type: 'sawtooth', duration: 0.08, gain: 0.02, sweep: -280 });
      playTone(300, { type: 'triangle', duration: 0.07, delay: 0.04, gain: 0.016, sweep: -140 });
    },
    thunder: () => {
      playTone(96, { type: 'sawtooth', duration: 0.58, gain: 0.052, sweep: -32 });
      playTone(70, { type: 'triangle', duration: 0.86, delay: 0.06, gain: 0.042, sweep: -18 });
      playTone(1560, { type: 'square', duration: 0.06, delay: 0.11, gain: 0.026, sweep: -680 });
      playTone(2240, { type: 'square', duration: 0.048, delay: 0.19, gain: 0.022, sweep: -980 });
      playTone(330, { type: 'sine', duration: 0.24, delay: 0.36, gain: 0.02, sweep: -120 });
    },
    success: () => {
      playTone(550, { duration: 0.09, gain: 0.035 });
      playTone(700, { duration: 0.1, delay: 0.08, gain: 0.035 });
      playTone(890, { duration: 0.16, delay: 0.16, gain: 0.035 });
    },
    error: () => playTone(220, { duration: 0.14, gain: 0.03, sweep: -80 })
  };
}

export default App;
