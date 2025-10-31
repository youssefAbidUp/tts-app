'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, Square, SkipBack, SkipForward, Volume2, Settings, Brain, Heart } from 'lucide-react';
import { textAnalyzer, TextAnalysis, getEmotionColor, getEmotionIcon } from '@/utils/textAnalysis';
import { voiceSettingsManager } from '@/utils/voiceSettings';
import { findBestVoiceMatch, applyVoiceCharacteristics } from '@/types/voice';
import VoiceSettings from './VoiceSettings';

interface EnhancedTTSPlayerProps {
  text: string;
  onPositionChange?: (position: number) => void;
}

export default function EnhancedTTSPlayer({ text, onPositionChange }: EnhancedTTSPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [duration, setDuration] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [presetDescription, setPresetDescription] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [analyzedSentences, setAnalyzedSentences] = useState<TextAnalysis[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<TextAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [volume, setVolume] = useState(1); // Volume control separate from VoiceCharacteristics
  const [isMounted, setIsMounted] = useState(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const sentenceQueueRef = useRef<TextAnalysis[]>([]);
  const currentSentenceRef = useRef<number>(0);
  const isStoppingRef = useRef(false);

  // Check for Web Speech API support and set mount flag
  useEffect(() => {
    // Add a small delay to ensure component is fully mounted
    const timer = setTimeout(() => {
      setIsMounted(true);
    }, 100);
    
    if (!('speechSynthesis' in window)) {
      setIsSupported(false);
      return;
    }

    // Load available voices
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);
      
      // Use voice settings manager to find the best voice
      const characteristics = voiceSettingsManager.getCurrentCharacteristics();
      const bestVoice = findBestVoiceMatch(characteristics, availableVoices);
      setSelectedVoice(bestVoice);
    };

    loadVoices();
    speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      clearTimeout(timer);
      speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  // Helper function to calculate sentence duration
  const calculateSentenceDuration = (sentence: TextAnalysis): number => {
    const words = sentence.text.trim().split(/\s+/).length;
    const baseRate = 155; // words per minute
    const adjustedRate = baseRate * sentence.voiceModulation.rateAdjustment;
    const sentenceDuration = (words / adjustedRate) * 60; // in seconds
    return sentenceDuration + sentence.voiceModulation.pauseAfter;
  };

  // Analyze text when it changes
  useEffect(() => {
    if (text && text.trim()) {
      setIsAnalyzing(true);
      try {
        const sentences = textAnalyzer.analyzeText(text);
        setAnalyzedSentences(sentences);
        sentenceQueueRef.current = sentences;
        
        // Calculate estimated duration based on analyzed sentences
        const totalDuration = sentences.reduce((acc, sentence) => {
          return acc + calculateSentenceDuration(sentence);
        }, 0);
        
        setDuration(totalDuration);
      } catch (error) {
        console.error('Error analyzing text:', error);
        setAnalyzedSentences([]);
      } finally {
        setIsAnalyzing(false);
      }
    } else {
      setAnalyzedSentences([]);
      setDuration(0);
    }
  }, [text]);

  // Update voice when settings change
  useEffect(() => {
    if (voices.length > 0) {
      const characteristics = voiceSettingsManager.getCurrentCharacteristics();
      const bestVoice = findBestVoiceMatch(characteristics, voices);
      setSelectedVoice(bestVoice);
    }
  }, [voices]);

  // Cleanup effect: Stop speech synthesis on component unmount or page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      speechSynthesis.cancel();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };

    // Add event listener for page unload
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Cleanup function for component unmount
    return () => {
      speechSynthesis.cancel();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const createContextualUtterance = useCallback((analysis: TextAnalysis) => {
    if (!analysis.text) {
      return null;
    }

    const utterance = new SpeechSynthesisUtterance(analysis.text);
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    // Apply voice characteristics and contextual modulation
    const characteristics = voiceSettingsManager.getCurrentCharacteristics();
    const shouldModulate = voiceSettingsManager.shouldApplyContextualModulation();
    
    const contextualAdjustments = shouldModulate ? {
      pitchAdjustment: voiceSettingsManager.applyEmotionIntensity(analysis.voiceModulation.pitchAdjustment),
      rateAdjustment: analysis.voiceModulation.rateAdjustment,
      volumeAdjustment: analysis.voiceModulation.volumeAdjustment
    } : undefined;

    applyVoiceCharacteristics(utterance, characteristics, contextualAdjustments);
    
    // Apply volume from component state
    utterance.volume = volume;

    return utterance;
  }, [selectedVoice, volume]);

  const speakNextSentence = useCallback(() => {
    if (currentSentenceRef.current >= sentenceQueueRef.current.length) {
      // End of text reached
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentPosition(0);
      setCurrentSentenceIndex(0);
      currentSentenceRef.current = 0;
      pausedTimeRef.current = 0;
      setCurrentAnalysis(null);
      onPositionChange?.(0);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const analysis = sentenceQueueRef.current[currentSentenceRef.current];
    setCurrentAnalysis(analysis);
    setCurrentSentenceIndex(currentSentenceRef.current);

    const utterance = createContextualUtterance(analysis);
    if (!utterance) {
      return;
    }

    // Check if speech synthesis is available
    if (!speechSynthesis) {
      console.error('Speech synthesis not available');
      currentSentenceRef.current++;
      speakNextSentence();
      return;
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      // Add pause after sentence
      setTimeout(() => {
        currentSentenceRef.current++;
        speakNextSentence();
      }, analysis.voiceModulation.pauseAfter * 1000);
    };

    utterance.onerror = (event) => {
      // Don't log errors when we're intentionally stopping
      if (!isStoppingRef.current) {
        console.error('Speech synthesis error:', {
          error: event?.error || 'Unknown error',
          type: event?.type || 'Unknown type',
          message: 'No message available'
        });
      }
      // Continue to next sentence even on error
      currentSentenceRef.current++;
      speakNextSentence();
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);
  }, [createContextualUtterance, onPositionChange]);

  const handlePlay = useCallback(() => {
    if (!isSupported || !isMounted) {
      console.error('Speech synthesis not supported or component not mounted');
      return;
    }

    if (analyzedSentences.length === 0) {
      console.warn('No sentences to play');
      return;
    }

    if (isPaused) {
      // Resume
      speechSynthesis.resume();
      setIsPaused(false);
      setIsPlaying(true);
    } else {
      // Start new or continue
      setIsPlaying(true);
      startTimeRef.current = Date.now();
      currentSentenceRef.current = 0;
      sentenceQueueRef.current = [...analyzedSentences];
      
      // Start progress tracking with sentence-based accuracy
      intervalRef.current = setInterval(() => {
        if (analyzedSentences.length > 0) {
          // Calculate progress based on completed sentences + current sentence progress
          let totalProgress = 0;
          
          // Add duration of completed sentences
          for (let i = 0; i < currentSentenceRef.current; i++) {
            if (analyzedSentences[i]) {
              totalProgress += calculateSentenceDuration(analyzedSentences[i]);
            }
          }
          
          // Add progress within current sentence
          if (currentSentenceRef.current < analyzedSentences.length) {
            const currentSentenceStartTime = startTimeRef.current + totalProgress * 1000;
            const currentSentenceElapsed = Math.max(0, Date.now() - currentSentenceStartTime) / 1000;
            const currentSentenceDuration = calculateSentenceDuration(analyzedSentences[currentSentenceRef.current]);
            const currentSentenceProgress = Math.min(currentSentenceElapsed, currentSentenceDuration);
            totalProgress += currentSentenceProgress;
          }
          
          setCurrentPosition(totalProgress);
          onPositionChange?.(totalProgress);
        } else {
          const elapsed = (Date.now() - startTimeRef.current) / 1000;
          setCurrentPosition(elapsed);
          onPositionChange?.(elapsed);
        }
      }, 50); // Increased frequency for smoother progress

      speakNextSentence();
    }
  }, [isSupported, analyzedSentences, isPlaying, isPaused, speakNextSentence, onPositionChange]);

  const handlePause = () => {
    if (isPlaying) {
      speechSynthesis.pause();
      setIsPaused(true);
      setIsPlaying(false);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  const handleStop = () => {
    isStoppingRef.current = true;
    speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentPosition(0);
    setCurrentSentenceIndex(0);
    currentSentenceRef.current = 0;
    pausedTimeRef.current = 0;
    setCurrentAnalysis(null);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    // Reset the stopping flag after a brief delay
    setTimeout(() => {
      isStoppingRef.current = false;
    }, 100);
    
    onPositionChange?.(0);
  };

  const handleSkipBackward = () => {
    if (currentSentenceRef.current > 0) {
      speechSynthesis.cancel();
      currentSentenceRef.current = Math.max(0, currentSentenceRef.current - 1);
      if (isPlaying || isPaused) {
        setTimeout(() => speakNextSentence(), 100);
      }
    }
  };

  const handleSkipForward = () => {
    if (currentSentenceRef.current < sentenceQueueRef.current.length - 1) {
      speechSynthesis.cancel();
      currentSentenceRef.current++;
      if (isPlaying || isPaused) {
        setTimeout(() => speakNextSentence(), 100);
      }
    }
  };

  const handleSeek = (newPosition: number) => {
    // Clamp the position to valid bounds
    const clampedPosition = Math.max(0, Math.min(newPosition, duration));
    
    // Calculate which sentence corresponds to this position
    let targetSentence = 0;
    let accumulatedTime = 0;
    
    for (let i = 0; i < analyzedSentences.length; i++) {
      const sentenceTime = calculateSentenceDuration(analyzedSentences[i]);
      if (accumulatedTime + sentenceTime > clampedPosition) {
        targetSentence = i;
        break;
      }
      accumulatedTime += sentenceTime;
      targetSentence = i + 1;
    }
    
    // Ensure we don't exceed the sentence array bounds
    targetSentence = Math.min(targetSentence, analyzedSentences.length - 1);
    
    // Stop current speech and update position
    speechSynthesis.cancel();
    currentSentenceRef.current = targetSentence;
    setCurrentPosition(clampedPosition);
    setCurrentSentenceIndex(targetSentence);
    
    // If we were playing, resume from the new position
    if (isPlaying) {
      setTimeout(() => speakNextSentence(), 100);
    }
    
    onPositionChange?.(clampedPosition);
  };

  const handleVoiceSettingsChange = useCallback(() => {
    // Refresh voice configuration
    const characteristics = voiceSettingsManager.getCurrentCharacteristics();
    const newSelectedVoice = findBestVoiceMatch(characteristics, voices);
    setSelectedVoice(newSelectedVoice);
    
    // If currently playing, restart with new voice settings immediately
    if (isPlaying && !isPaused) {
      const currentSentence = currentSentenceRef.current;
      
      // Set stopping flag to prevent error logging during intentional cancel
      isStoppingRef.current = true;
      
      // Stop current speech and clear any intervals
      speechSynthesis.cancel();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      
      // Reset playing state
      setIsPlaying(false);
      
      // Restart from current sentence with new voice settings
      setTimeout(() => {
        // Reset stopping flag
        isStoppingRef.current = false;
        
        // Restore current sentence position and restart
        currentSentenceRef.current = currentSentence;
        speakNextSentence();
      }, 150); // Slightly longer delay to ensure cancel completes and voice is updated
    }
  }, [voices, isPlaying, isPaused, speakNextSentence]);

  const handleVoicePreview = (previewText: string) => {
    if (!isSupported || !isMounted) {
      console.error('Speech synthesis not supported or component not mounted');
      return;
    }
    
    // Stop current playback
    speechSynthesis.cancel();
    
    // Analyze preview text
    const previewAnalysis = textAnalyzer.analyzeSentence(previewText);
    const utterance = createContextualUtterance(previewAnalysis);
    
    if (utterance) {
      speechSynthesis.speak(utterance);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isSupported) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <p className="text-red-700 dark:text-red-400 text-center">
          Text-to-Speech is not supported in your browser. Please use a modern browser with Web Speech API support.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
        .slider::-webkit-slider-track {
          height: 4px;
          border-radius: 2px;
        }
        .slider::-moz-range-track {
          height: 4px;
          border-radius: 2px;
        }
      `}</style>
      {/* Main Player Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-center space-x-4 mb-4">
          <button
            onClick={handleSkipBackward}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            disabled={!analyzedSentences.length || currentSentenceIndex === 0}
          >
            <SkipBack className="h-5 w-5" />
          </button>
          
          <button
            onClick={isPlaying ? handlePause : handlePlay}
            className="p-4 rounded-full bg-blue-500 hover:bg-blue-600 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!analyzedSentences.length || isAnalyzing}
          >
            {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
          </button>
          
          <button
            onClick={handleStop}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            disabled={!analyzedSentences.length}
          >
            <Square className="h-5 w-5" />
          </button>
          
          <button
            onClick={handleSkipForward}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            disabled={!analyzedSentences.length || currentSentenceIndex >= analyzedSentences.length - 1}
          >
            <SkipForward className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <input
            type="range"
            min={0}
            max={duration}
            value={currentPosition}
            onChange={(e) => handleSeek(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${duration > 0 ? (currentPosition / duration) * 100 : 0}%, #e5e7eb ${duration > 0 ? (currentPosition / duration) * 100 : 0}%, #e5e7eb 100%)`
            }}
          />
          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>{formatTime(currentPosition)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Current Sentence Info */}
        {currentAnalysis && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Brain className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Current Sentence:</span>
                <span className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">
                  {currentSentenceIndex + 1} of {analyzedSentences.length}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-lg">{getEmotionIcon(currentAnalysis.sentiment.emotion)}</span>
                <span className={`text-sm font-medium ${getEmotionColor(currentAnalysis.sentiment.emotion)}`}>
                  {currentAnalysis.sentiment.emotion.replace('_', ' ')}
                </span>
              </div>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 italic">
              "{currentAnalysis.text}"
            </p>
            <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
              <span>Type: {currentAnalysis.sentenceType}</span>
              <span>Pitch: {currentAnalysis.voiceModulation.pitchAdjustment > 0 ? '+' : ''}{(currentAnalysis.voiceModulation.pitchAdjustment * 100).toFixed(0)}%</span>
              <span>Speed: {currentAnalysis.voiceModulation.rateAdjustment.toFixed(1)}x</span>
            </div>
          </div>
        )}

        {/* Analysis Status */}
        {isAnalyzing && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center space-x-2">
              <Brain className="h-4 w-4 text-blue-500 animate-pulse" />
              <span className="text-sm text-blue-700 dark:text-blue-400">
                Analyzing text for emotional context...
              </span>
            </div>
          </div>
        )}

        {/* Quick Voice Controls */}
        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mt-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Volume2 className="h-4 w-4" />
              <span className="text-xs">Vol:</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                }}
                className="w-16 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs w-8">{volume.toFixed(1)}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-xs">Rate:</span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={voiceSettingsManager.getCurrentCharacteristics().speed}
                onChange={(e) => {
                  voiceSettingsManager.adjustCharacteristic('speed', Number(e.target.value));
                  handleVoiceSettingsChange();
                }}
                className="w-16 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs w-8">{voiceSettingsManager.getCurrentCharacteristics().speed.toFixed(1)}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-xs">Pitch:</span>
              <input
                type="range"
                min={0.5}
                max={2}
                step={0.1}
                value={voiceSettingsManager.getCurrentCharacteristics().pitch}
                onChange={(e) => {
                  voiceSettingsManager.adjustCharacteristic('pitch', Number(e.target.value));
                  handleVoiceSettingsChange();
                }}
                className="w-16 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-xs w-8">{voiceSettingsManager.getCurrentCharacteristics().pitch.toFixed(1)}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setPresetName('');
                setPresetDescription('');
                setShowPresetModal(true);
              }}
              className="flex items-center space-x-1 px-2 py-1 rounded bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white transition-colors"
            >
              <span className="text-xs">Save Preset</span>
            </button>
            <button
              onClick={() => setShowVoiceSettings(true)}
              className="flex items-center space-x-1 px-2 py-1 rounded bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
            >
              <Settings className="h-3 w-3" />
              <span className="text-xs">More</span>
            </button>
          </div>
        </div>

        {/* Voice Info and Preset Selector */}
        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {selectedVoice?.name || 'Default Voice'}
              </span>
              {voiceSettingsManager.shouldApplyContextualModulation() && (
                <div className="flex items-center space-x-1">
                  <Heart className="h-3 w-3 text-red-500" />
                  <span className="text-xs text-red-600 dark:text-red-400">Contextual</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">Preset:</span>
              <select
                value={voiceSettingsManager.getSettings().selectedPreset}
                onChange={(e) => {
                  voiceSettingsManager.setSelectedPreset(e.target.value);
                  handleVoiceSettingsChange();
                }}
                className="text-xs bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-gray-700 dark:text-gray-300"
              >
                {voiceSettingsManager.getAllPresets().map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Sentence Progress */}
        {analyzedSentences.length > 0 && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Current Sentence: {currentSentenceIndex + 1} of {analyzedSentences.length}
              </span>
              <div className="flex items-center space-x-2">
                {currentAnalysis && (
                   <>
                     <div className="flex items-center space-x-1">
                       {getEmotionIcon(currentAnalysis.sentiment.emotion)}
                       <span className="text-xs" style={{ color: getEmotionColor(currentAnalysis.sentiment.emotion) }}>
                         {currentAnalysis.sentiment.emotion}
                       </span>
                     </div>
                     <span className="text-xs text-gray-500">
                       Confidence: {Math.round(currentAnalysis.sentiment.confidence * 100)}%
                     </span>
                   </>
                 )}
              </div>
            </div>
            
            {/* Sentence Progress Bar */}
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-100"
                style={{ 
                  width: `${analyzedSentences.length > 0 ? ((currentSentenceIndex + 1) / analyzedSentences.length) * 100 : 0}%` 
                }}
              />
            </div>
            
            {/* Current Sentence Text */}
            {currentAnalysis && (
              <div className="text-sm text-gray-600 dark:text-gray-400 italic">
                "{currentAnalysis.text.length > 100 ? currentAnalysis.text.substring(0, 100) + '...' : currentAnalysis.text}"
              </div>
            )}
          </div>
        )}
      </div>

      {/* Preset Save Modal */}
      {showPresetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-96 max-w-[90vw]">
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Save Voice Preset</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Preset Name *
                </label>
                <input
                  type="text"
                  value={presetName}
                  onChange={(e) => setPresetName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter preset name"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={presetDescription}
                  onChange={(e) => setPresetDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter preset description"
                  rows={3}
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowPresetModal(false)}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (presetName.trim()) {
                    voiceSettingsManager.saveAsPreset(presetName.trim(), presetDescription.trim());
                    handleVoiceSettingsChange();
                    setShowPresetModal(false);
                    setPresetName('');
                    setPresetDescription('');
                  }
                }}
                disabled={!presetName.trim()}
                className="px-4 py-2 bg-blue-500 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-md transition-colors"
              >
                Save Preset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Voice Settings Modal */}
      <VoiceSettings
        isOpen={showVoiceSettings}
        onClose={() => setShowVoiceSettings(false)}
        onPreview={handleVoicePreview}
        onSettingsChange={handleVoiceSettingsChange}
      />
    </div>
  );
}