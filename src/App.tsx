import { useCallback, useEffect, useState } from 'react';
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
import { soundEngine } from './utils/soundEngine';
import type { PrivateExperienceContent } from './types/privateContent';

type ExperienceStage = 'welcome' | 'curtain' | 'revealed' | 'thankyou';

export default function App() {
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordConfigured, setPasswordConfigured] = useState(true);
  const [privateContent, setPrivateContent] = useState<PrivateExperienceContent | null>(null);

  const [stage, setStage] = useState<ExperienceStage>('welcome');
  const [isCurtainOpening, setIsCurtainOpening] = useState(false);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [isAudioStarted, setIsAudioStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  const loadProtectedContent = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/private/content', {
        credentials: 'include',
      });
      if (!response.ok) {
        setIsAuthenticated(false);
        setPrivateContent(null);
        return false;
      }

      const content = (await response.json()) as PrivateExperienceContent;
      setPrivateContent(content);
      setIsAuthenticated(true);

      // Preload protected images only after valid authentication
      const urls = [
        content.portraitUrl,
        content.backdropUrl,
        ...content.albumFrames.map((f) => f.src),
      ];
      urls.forEach((src) => {
        const img = new window.Image();
        img.src = src;
      });
      return true;
    } catch {
      setIsAuthenticated(false);
      setPrivateContent(null);
      return false;
    }
  }, []);

  // Verify existing HttpOnly server session on initial mount
  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch('/api/auth/session', {
          credentials: 'include',
        });
        const data = (await response.json().catch(() => ({}))) as {
          authenticated?: boolean;
          passwordConfigured?: boolean;
        };

        if (!active) return;
        setPasswordConfigured(Boolean(data.passwordConfigured));

        if (data.authenticated) {
          await loadProtectedContent();
        }
      } catch {
        if (!active) return;
        setIsAuthenticated(false);
      } finally {
        if (active) {
          setIsAuthChecking(false);
        }
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, [loadProtectedContent]);

  // Lock vertical scroll during locked entrance, welcome popup, or closed curtain
  useEffect(() => {
    if (!isAuthenticated || stage === 'curtain' || stage === 'welcome') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAuthenticated, stage]);

  const handleUnlocked = async () => {
    const loaded = await loadProtectedContent();
    if (loaded) {
      setStage('welcome');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleSessionExpired = () => {
    setIsLetterOpen(false);
    setIsAuthenticated(false);
    setPrivateContent(null);
    setStage('welcome');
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

  const particleMode: ParticleMode = !isAuthenticated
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
      {isAuthenticated && (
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
        {isAuthChecking ? (
          <div
            aria-label="Preparing private entrance"
            className="flex min-h-[100dvh] w-full items-center justify-center bg-[#181216]"
          >
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#D4AF87]/25 border-t-[#D4AF87]" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {!isAuthenticated || !privateContent ? (
              <PasswordEntrance
                key="password-gate"
                passwordConfigured={passwordConfigured}
                onPasswordConfigured={() => setPasswordConfigured(true)}
                onUnlocked={handleUnlocked}
              />
            ) : stage === 'welcome' ? (
              <WelcomeScene
                key={`welcome-${replayCount}`}
                portraitUrl={privateContent.portraitUrl}
                backdropUrl={privateContent.backdropUrl}
                onDiscover={handleDiscoverSurprise}
              />
            ) : stage === 'curtain' || stage === 'revealed' ? (
              <div key={`stage-reveal-${replayCount}`} className="relative w-full">
                {/* Scene Three sits live behind the parting curtains so the velvet literally unveils Saba's album */}
                <GrandRevealScene
                  albumFrames={privateContent.albumFrames}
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
                    onSessionExpired={handleSessionExpired}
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
        )}
      </main>

      {/* Scene Three Animated Wax-Sealed Envelope & Friendship Letter Modal (Only mounted when authenticated) */}
      {isAuthenticated && privateContent && (
        <LetterModal
          letter={privateContent.letter}
          isOpen={isLetterOpen}
          onClose={() => setIsLetterOpen(false)}
          onContinueToQuestionnaire={handleScrollToQuestionnaire}
        />
      )}
    </div>
  );
}
