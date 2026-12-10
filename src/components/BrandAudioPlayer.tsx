import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music2,
  Pause,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolveAssetUrl } from '../types';

const BRAND_ANTHEM_SRC = resolveAssetUrl('/assets/aistudio/Miss_Daily_Kay_223ca8f0.mp3');

type PlaybackStatus = 'idle' | 'awaiting_gesture' | 'playing' | 'paused' | 'stopped';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const BrandAudioPlayer: React.FC = () => {
  const { currentPath } = useApp();
  const normalizedPath =
    currentPath.length > 1 && currentPath.endsWith('/')
      ? currentPath.slice(0, -1)
      : currentPath || '/';
  const isHomePage = normalizedPath === '/' || normalizedPath === '';
  const isAdminRoute =
    normalizedPath === '/admin' || normalizedPath.startsWith('/admin/');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Tracks explicit user pause/stop so auto-play never overrides their choice
  const userChoiceRef = useRef<'none' | 'paused' | 'stopped'>('none');
  const homeAttemptedRef = useRef(false);

  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const attemptPlay = useCallback(async (fromGesture = false): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return false;
    try {
      audio.volume = 0.78;
      await audio.play();
      setStatus('playing');
      setAudioError(false);
      return true;
    } catch (err) {
      if (!fromGesture && err instanceof DOMException && err.name === 'NotAllowedError') {
        setStatus('awaiting_gesture');
      } else if (fromGesture) {
        setStatus('paused');
      }
      return false;
    }
  }, []);

  // Auto-play on homepage entry unless the user already paused or stopped
  useEffect(() => {
    if (!isHomePage) return;
    if (userChoiceRef.current !== 'none') return;
    if (homeAttemptedRef.current) return;

    homeAttemptedRef.current = true;
    void attemptPlay(false);
  }, [isHomePage, attemptPlay]);

  // If browser blocked autoplay on homepage, unlock cleanly on the very first user gesture
  useEffect(() => {
    if (status !== 'awaiting_gesture') return;

    const unlockPlayback = (event: Event) => {
      if (userChoiceRef.current !== 'none') {
        cleanup();
        return;
      }
      // Let buttons inside the player handle their own clicks directly
      const target = event.target as Node | null;
      if (target && containerRef.current?.contains(target)) {
        return;
      }
      cleanup();
      void attemptPlay(true);
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', unlockPlayback, true);
      window.removeEventListener('keydown', unlockPlayback, true);
      window.removeEventListener('touchstart', unlockPlayback, true);
    };

    window.addEventListener('pointerdown', unlockPlayback, { capture: true, passive: true });
    window.addEventListener('keydown', unlockPlayback, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockPlayback, { capture: true, passive: true });

    return cleanup;
  }, [status, attemptPlay]);

  const handleTogglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (status === 'playing') {
      userChoiceRef.current = 'paused';
      audio.pause();
      setStatus('paused');
      return;
    }

    userChoiceRef.current = 'none';
    await attemptPlay(true);
  };

  const handleStop = () => {
    const audio = audioRef.current;
    userChoiceRef.current = 'stopped';
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setCurrentTime(0);
    setStatus('stopped');
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (audio) {
      audio.muted = nextMuted;
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const nextTime = ratio * duration;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Hide the dock on admin views unless already playing/paused/awaiting so admin still has full stop/pause control
  const showUi =
    !audioError &&
    (!isAdminRoute || status === 'playing' || status === 'paused');

  const statusLine =
    status === 'playing'
      ? muted
        ? 'Muted'
        : `${formatTime(currentTime)} / ${formatTime(duration)}`
      : status === 'awaiting_gesture'
      ? 'Tap Play to listen'
      : status === 'paused'
      ? `Paused · ${formatTime(currentTime)}`
      : 'Brand Anthem';

  return (
    <>
      <audio
        ref={audioRef}
        src={BRAND_ANTHEM_SRC}
        loop
        preload="auto"
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onPlay={() => {
          setStatus('playing');
        }}
        onPause={(e) => {
          if (userChoiceRef.current === 'stopped' || e.currentTarget.currentTime === 0) {
            setStatus((prev) => (prev === 'stopped' ? 'stopped' : 'paused'));
          } else {
            setStatus('paused');
          }
        }}
        onError={() => {
          setAudioError(true);
        }}
      />

      {showUi && (
        <div
          ref={containerRef}
          role="region"
          aria-label="Miss Daily Kay Brand Anthem Player"
          className="fixed bottom-4 left-4 z-40 no-print select-none"
        >
          {/* Expanded Floating Card (mobile & desktop toggleable detail view) */}
          {isExpanded && (
            <div className="mb-2 w-72 sm:w-80 rounded-xl bg-[#581D32] text-[#FFF9F0] border border-[#C9A35C]/60 shadow-2xl p-3.5 transition-all">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#FFF9F0]/10 border border-[#C9A35C]/40 flex items-center justify-center shrink-0">
                    {status === 'playing' && !muted ? (
                      <div className="flex items-end gap-[3px] h-4" aria-hidden="true">
                        <span className="w-[3px] h-4 bg-[#C9A35C] rounded-full origin-bottom animate-eq-1 motion-reduce:animate-none" />
                        <span className="w-[3px] h-4 bg-[#C9A35C] rounded-full origin-bottom animate-eq-2 motion-reduce:animate-none" />
                        <span className="w-[3px] h-4 bg-[#C9A35C] rounded-full origin-bottom animate-eq-3 motion-reduce:animate-none" />
                      </div>
                    ) : (
                      <Music2 className="w-4 h-4 text-[#C9A35C]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-bold text-[#FFF9F0] truncate">
                      Miss Daily Kay
                    </p>
                    <p className="text-[11px] text-[#FFF9F0]/75 truncate tabular-nums">
                      Brand Anthem · {status === 'playing' ? 'Now Playing' : status === 'paused' ? 'Paused' : status === 'stopped' ? 'Stopped' : 'Ready'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Minimize music player"
                  className="p-1.5 rounded-lg text-[#FFF9F0]/75 hover:text-[#FFF9F0] hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35C]"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Interactive Progress Bar */}
              <div className="mt-3">
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Seek brand anthem"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration || 100)}
                  aria-valuenow={Math.round(currentTime)}
                  onClick={handleSeek}
                  onKeyDown={(e) => {
                    const audio = audioRef.current;
                    if (!audio || !duration) return;
                    if (e.key === 'ArrowRight') {
                      audio.currentTime = Math.min(duration, audio.currentTime + 10);
                    } else if (e.key === 'ArrowLeft') {
                      audio.currentTime = Math.max(0, audio.currentTime - 10);
                    }
                  }}
                  className="h-1.5 w-full rounded-full bg-[#FFF9F0]/15 overflow-hidden cursor-pointer"
                >
                  <div
                    className="h-full bg-[#C9A35C] rounded-full transition-[width] duration-150"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#FFF9F0]/70 tabular-nums">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Expanded Transport Controls */}
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePlayPause}
                    aria-label={status === 'playing' ? 'Pause brand anthem' : 'Play brand anthem'}
                    className="h-9 px-3.5 rounded-lg bg-[#C9A35C] text-[#292323] font-semibold text-xs flex items-center gap-1.5 hover:bg-[#d8b46d] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF9F0]"
                  >
                    {status === 'playing' ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleStop}
                    aria-label="Stop brand anthem"
                    disabled={status === 'stopped' || (status === 'idle' && currentTime === 0)}
                    className="h-9 px-3 rounded-lg bg-white/10 text-[#FFF9F0] text-xs font-medium flex items-center gap-1.5 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35C]"
                  >
                    <Square className="w-3 h-3 fill-current" />
                    <span>Stop</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Unmute brand anthem' : 'Mute brand anthem'}
                  className="h-9 w-9 rounded-lg bg-white/10 text-[#FFF9F0] flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35C]"
                >
                  {muted ? <VolumeX className="w-4 h-4 text-[#C9A35C]" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Compact Persistent Floating Bar (height h-11 aligned with FloatingWidgets) */}
          <div className="h-11 rounded-full bg-[#581D32]/95 backdrop-blur-md text-[#FFF9F0] border border-[#C9A35C]/60 shadow-lg pl-1.5 pr-2 sm:pl-2 sm:pr-2.5 flex items-center gap-1 sm:gap-2">
            {/* Play / Pause primary trigger */}
            <button
              type="button"
              onClick={handleTogglePlayPause}
              aria-label={status === 'playing' ? 'Pause brand anthem' : 'Play brand anthem'}
              className="w-8 h-8 rounded-full bg-[#C9A35C] text-[#292323] flex items-center justify-center shrink-0 hover:bg-[#d8b46d] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF9F0]"
            >
              {status === 'playing' ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>

            {/* Stop button */}
            <button
              type="button"
              onClick={handleStop}
              aria-label="Stop brand anthem"
              title="Stop"
              disabled={status === 'stopped' || (status === 'idle' && currentTime === 0)}
              className="w-8 h-8 rounded-full bg-white/10 text-[#FFF9F0] flex items-center justify-center shrink-0 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35C]"
            >
              <Square className="w-2.5 h-2.5 fill-current" />
            </button>

            {/* Track identity + live equalizer / open details */}
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? 'Hide anthem controls' : 'Show anthem details and seek bar'}
              className="h-8 px-1.5 flex items-center gap-1.5 sm:gap-2 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35C] rounded-full hover:bg-white/10 transition-colors"
            >
              {status === 'playing' && !muted ? (
                <span className="flex items-end gap-[2px] h-3.5 shrink-0" aria-hidden="true">
                  <span className="w-[2px] h-3.5 bg-[#C9A35C] rounded-full origin-bottom animate-eq-1 motion-reduce:animate-none" />
                  <span className="w-[2px] h-3.5 bg-[#C9A35C] rounded-full origin-bottom animate-eq-2 motion-reduce:animate-none" />
                  <span className="w-[2px] h-3.5 bg-[#C9A35C] rounded-full origin-bottom animate-eq-3 motion-reduce:animate-none" />
                </span>
              ) : (
                <Music2 className="w-3.5 h-3.5 text-[#C9A35C] shrink-0" />
              )}

              <div className="hidden sm:flex flex-col leading-tight min-w-0">
                <span className="text-[11px] font-semibold text-[#FFF9F0] whitespace-nowrap">
                  Brand Anthem
                </span>
                <span className="text-[10px] text-[#FFF9F0]/75 whitespace-nowrap tabular-nums">
                  {statusLine}
                </span>
              </div>

              <span className="hidden min-[420px]:inline sm:hidden text-[11px] font-medium text-[#FFF9F0] whitespace-nowrap">
                {status === 'playing' ? 'Anthem' : 'Song'}
              </span>

              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#C9A35C] shrink-0" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5 text-[#C9A35C] shrink-0" />
              )}
            </button>

            {/* Mute toggle (desktop inline; mobile accessible in expanded card) */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute brand anthem' : 'Mute brand anthem'}
              className="hidden sm:flex w-8 h-8 rounded-full hover:bg-white/10 text-[#FFF9F0]/80 hover:text-[#FFF9F0] items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A35C]"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#C9A35C]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
