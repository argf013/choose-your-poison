import React, { useState, useRef, useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "../components/ui/Button";
import { useExperienceStore } from "../store/experienceStore";
import { sounds } from "../utils/audio";

const VIDEO_URL =
  "https://res.cloudinary.com/dtx1gozwq/video/upload/v1781859976/glitch_jadi_huqdwn.mp4";

const INTRO_TEXT =
  "Dengan mengakses laman ini kamu memiliki kebebasan untuk memilih apa yang ingin disampaikan dan bagaimana ingin mengekspresikannya. Namun, ketika kebebasan itu bergantung pada ruang, aturan, dan penerimaan pihak lain, masihkah kebebasan tersebut sepenuhnya menjadi milikmu?";

export const Introduction: React.FC = () => {
  const setStep = useExperienceStore((state) => state.setStep);
  const audioEnabled = useExperienceStore((state) => state.audioEnabled);

  const [showNext, setShowNext] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Typing animation with sound
  useEffect(() => {
    if (typedCount >= INTRO_TEXT.length) return;

    const currentChar = INTRO_TEXT[typedCount];
    const delay = currentChar === "." || currentChar === "," ? 220 : 75;

    const timer = setTimeout(() => {
      if (audioEnabled && currentChar.trim() !== "") {
        sounds.playTyping();
      }
      setTypedCount((prev) => prev + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [typedCount, audioEnabled]);

  // Attempt browser fullscreen on mount & ensure video plays
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {
      // Ignore if browser blocks fullscreen without user gesture
    });

    const video = videoRef.current;
    if (video) {
      video.play().catch(() => {
        // If browser blocks unmuted autoplay, mute and play
        video.muted = true;
        video.play().catch(() => {});
      });
    }
  }, []);

  // Show Next button after 5 seconds of video playback
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowNext(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#1E1D1B] z-50 flex items-center justify-center overflow-hidden select-none">
      {/* Non-interactive fullscreen video */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        <video
          ref={videoRef}
          src={VIDEO_URL}
          className="w-full h-full object-cover object-center"
          autoPlay
          loop
          playsInline
          muted={!audioEnabled}
          onTimeUpdate={(e) => {
            if (!showNext && e.currentTarget.currentTime >= 5) {
              setShowNext(true);
            }
          }}
          onEnded={() => setShowNext(true)}
        />
      </div>

      {/* Transparent white overlay */}
      <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] pointer-events-none" />

      {/* Typing text & Next button */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-8 text-center flex flex-col items-center justify-center">
        <p className="font-mono text-2xl sm:text-3xl md:text-4xl leading-relaxed text-[#1E1D1B] tracking-tight text-center">
          {INTRO_TEXT.slice(0, typedCount)}
          <span className="inline-block w-[2px] h-[1.1em] bg-[#1E1D1B] ml-1 align-middle animate-pulse" />
        </p>

        <div className="mt-8 h-12 flex items-center justify-center">
          {showNext && (
            <div className="pointer-events-auto">
              <Button
                size="lg"
                variant="primary"
                icon={<ArrowRight size={18} />}
                onClick={() => setStep("social")}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
