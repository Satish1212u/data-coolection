import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { AmbientParticles, ParticleMode } from './components/AmbientParticles';
import { TouchFlowerSparks } from './components/TouchFlowerSparks';
import { PasswordEntrance } from './components/PasswordEntrance';
import { WelcomeScene } from './components/WelcomeScene';
import { TheatreCurtainOverlay } from './components/TheatreCurtainOverlay';
import { GrandRevealScene } from './components/GrandRevealScene';
import { LetterModal } from './components/LetterModal';
import { FriendshipQuestionnaire } from './components/FriendshipQuestionnaire';
import { ThankYouCelebration } from './components/ThankYouCelebration';
import { SABA_EXPERIENCE_CONTENT } from './data/sabaContent';
import { soundEngine } from './utils/soundEngine';

type ExperienceStage = 'welcome' | 'curtain' | 'revealed' | 'thankyou';

const UNLOCK_STORAGE_KEY = 'saba_surprise_unlocked_v1';

function readStoredUnlockState(): boolean {
  try {
    return (
      window.localStorage.getItem(UNLOCK_STORAGE_KEY) === 'true' ||
      window.sessionStorage.getItem(UNLOCK_STORAGE_KEY) === 'true'
    );
  } catch {
    return false;
  }
}

function persistUnlockState(): void {
  try {
    window.localStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota / private mode restrictions
  }
  try {
    window.sessionStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota / private mode restrictions
  }
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => readStoredUnlockState());
  const [stage, setStage] = useState<ExperienceStage>('welcome');
  const [isCurtainOpening, setIsCurtainOpening] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [isAudioStarted, setIsAudioStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  // Preload Saba's high-resolution photos once unlocked for silky transitions
  useEffect(() => {
    if (!isUnlocked) return;
    const urls = [
      SABA_EXPERIENCE_CONTENT.portraitUrl,
      SABA_EXPERIENCE_CONTENT.backdropUrl,
      ...SABA_EXPERIENCE_CONTENT.albumFrames.map((f) => f.src),
    ];
    urls.forEach((src) => {
      const img = new window.Image();
      img.src = src;
    });
  }, [isUnlocked]);

  // Lock vertical scroll during locked entrance, welcome popup, or closed curtain
  useEffect(() => {
    if (!isUnlocked || stage === 'curtain' || stage === 'welcome') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isUnlocked, stage]);

  const handleUnlocked = () => {
    persistUnlockState();
    setIsUnlocked(true);
    setStage('welcome');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleDiscoverSurprise = () => {
    soundEngine.startAmbientMusic();
    setIsAudioStarted(true);
    setStage('curtain');
    setIsCurtainOpening(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleRevealStart = () => {
    setIsAudioStarted(true);
    setIsCurtainOpening(true);
  };

  const handleRevealComplete = () => {
    setStage('revealed');
    setIsCurtainOpening(false);
  };

  const handleToggleAudio = () => {
    if (!isAudioStarted) {
      soundEngine.startAmbientMusic();
      setIsAudioStarted(true);
      setIsMuted(false);
      soundEngine.setMuted(false);
      return;
    }
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  const handleReplaySurprise = () => {
    setIsLetterOpen(false);
    setIsCurtainOpening(false);
    setReplayCount((c) => c + 1);
    setStage('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReliveMemories = () => {
    setStage('revealed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToQuestionnaire = () => {
    const el = document.getElementById('before-you-go');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const particleMode: ParticleMode = !isUnlocked
    ? 'welcome'
    : stage === 'welcome'
      ? 'welcome'
      : stage === 'curtain'
        ? isCurtainOpening
          ? 'reveal'
          : 'curtain'
        : stage === 'thankyou'
          ? 'celebration'
          : 'reveal';

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#181216] text-[#FFF4E6]">
      {/* Ambient Golden Dust, Petals, Butterflies & Celebration Fireworks */}
      <AmbientParticles mode={particleMode} />

      {/* Delicate Floral & Golden Spark Bursts on Touch / Click */}
      <TouchFlowerSparks />

      {/* Minimal Floating Audio Mute/Unmute Control (Shown once unlocked) */}
      {isUnlocked && (
        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label={
            !isAudioStarted
              ? 'Play soft instrumental background music'
              : isMuted
                ? 'Unmute background music'
                : 'Mute background music'
          }
          title={
            !isAudioStarted
              ? 'Play ambient music'
              : isMuted
                ? 'Unmute music'
                : 'Mute music'
          }
          className="fixed left-4 top-4 z-50 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D4AF87]/35 bg-[#181216]/72 text-[#EBD2B4] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#D4AF87] hover:bg-[#641E2C]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF87] sm:left-6 sm:top-6"
        >
          {!isAudioStarted || isMuted ? (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      )}

      {/* Main Experience Stages */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          {!isUnlocked ? (
            <PasswordEntrance key="password-gate" onUnlocked={handleUnlocked} />
          ) : stage === 'welcome' ? (
            <WelcomeScene
              key={`welcome-${replayCount}`}
              portraitUrl={SABA_EXPERIENCE_CONTENT.portraitUrl}
              backdropUrl={SABA_EXPERIENCE_CONTENT.backdropUrl}
              onDiscover={handleDiscoverSurprise}
            />
          ) : stage === 'curtain' || stage === 'revealed' ? (
            <div key={`stage-reveal-${replayCount}`} className="relative w-full">
              {/* Scene Three sits live behind the parting curtains so the velvet literally unveils Saba's album */}
              <GrandRevealScene
                albumFrames={SABA_EXPERIENCE_CONTENT.albumFrames}
                isRevealed={isCurtainOpening || stage === 'revealed'}
                onOpenLetter={() => setIsLetterOpen(true)}
                onReplaySurprise={handleReplaySurprise}
                onScrollToQuestionnaire={handleScrollToQuestionnaire}
              />

              {/* Section 10 — Interactive Friendship Questionnaire & Personal Feedback */}
              {stage === 'revealed' && (
                <FriendshipQuestionnaire
                  onSubmittedSuccess={() => {
                    setStage('thankyou');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}

              {/* Scene Two — Full-Screen Interactive Burgundy Velvet Theatre Curtains */}
              {stage === 'curtain' && (
                <TheatreCurtainOverlay
                  onRevealStart={handleRevealStart}
                  onRevealComplete={handleRevealComplete}
                />
              )}
            </div>
          ) : (
            <ThankYouCelebration
              key="thankyou"
              onReliveMemories={handleReliveMemories}
              onReplaySurprise={handleReplaySurprise}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Scene Three Animated Wax-Sealed Envelope & Friendship Letter Modal (Only mounted when unlocked) */}
      {isUnlocked && (
        <LetterModal
          letter={SABA_EXPERIENCE_CONTENT.letter}
          isOpen={isLetterOpen}
          onClose={() => setIsLetterOpen(false)}
          onContinueToQuestionnaire={handleScrollToQuestionnaire}
        />
      )}
    </div>
  );
}
