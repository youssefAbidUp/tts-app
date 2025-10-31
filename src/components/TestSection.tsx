'use client';

import React, { useState } from 'react';
import { TestTube, Play, FileText, Heart, Brain, Zap } from 'lucide-react';
import EnhancedTTSPlayer from './EnhancedTTSPlayer';
import TextDisplay from './TextDisplay';
import EmotionVisualization from './EmotionVisualization';

const SAMPLE_TEXTS = {
  emotional: `I am absolutely thrilled to announce this incredible breakthrough! This discovery will change everything we know about artificial intelligence. However, I must admit that I'm also quite nervous about the implications. What if we've gone too far? The responsibility weighs heavily on my heart.`,
  
  narrative: `Once upon a time, in a small village nestled between rolling hills, there lived a young inventor named Clara. She spent her days tinkering with gears and springs, dreaming of creating something that would help her community. One stormy evening, as lightning illuminated her workshop, she finally had the breakthrough she'd been waiting for.`,
  
  technical: `The implementation utilizes advanced natural language processing algorithms to analyze sentiment, emotion, and contextual meaning. Each sentence is processed through multiple layers of analysis, including syntactic parsing, semantic understanding, and emotional classification. The system then applies appropriate voice modulation based on the detected characteristics.`,
  
  conversational: `Hey there! How's your day going? I hope you're having a fantastic time exploring this text-to-speech application. Isn't it amazing how technology can bring words to life? By the way, did you know that this system can actually detect emotions in text and adjust the voice accordingly? Pretty cool, right?`
};

export default function TestSection() {
  const [selectedSample, setSelectedSample] = useState<keyof typeof SAMPLE_TEXTS>('emotional');
  const [currentPosition, setCurrentPosition] = useState(0);

  const handleSampleChange = (sample: keyof typeof SAMPLE_TEXTS) => {
    setSelectedSample(sample);
    setCurrentPosition(0);
  };

  const getSampleIcon = (sample: keyof typeof SAMPLE_TEXTS) => {
    switch (sample) {
      case 'emotional':
        return <Heart className="h-4 w-4" />;
      case 'narrative':
        return <FileText className="h-4 w-4" />;
      case 'technical':
        return <Brain className="h-4 w-4" />;
      case 'conversational':
        return <Zap className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getSampleDescription = (sample: keyof typeof SAMPLE_TEXTS) => {
    switch (sample) {
      case 'emotional':
        return 'Mixed emotions with excitement, nervousness, and concern';
      case 'narrative':
        return 'Storytelling with descriptive and engaging content';
      case 'technical':
        return 'Professional and informative technical explanation';
      case 'conversational':
        return 'Casual and friendly conversational tone';
      default:
        return '';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-purple-100 dark:bg-purple-800 rounded-lg">
            <TestTube className="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Voice Testing Lab
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Test different text types and experience contextual voice modulation
            </p>
          </div>
        </div>

        {/* Sample Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {Object.entries(SAMPLE_TEXTS).map(([key, text]) => (
            <button
              key={key}
              onClick={() => handleSampleChange(key as keyof typeof SAMPLE_TEXTS)}
              className={`p-4 rounded-lg border-2 transition-all duration-200 text-left ${
                selectedSample === key
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30 dark:border-purple-400'
                  : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-600 bg-white dark:bg-gray-800'
              }`}
            >
              <div className="flex items-center space-x-2 mb-2">
                {getSampleIcon(key as keyof typeof SAMPLE_TEXTS)}
                <span className="font-medium text-sm capitalize text-gray-900 dark:text-white">
                  {key}
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {getSampleDescription(key as keyof typeof SAMPLE_TEXTS)}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Text Display */}
      <TextDisplay 
        content={SAMPLE_TEXTS[selectedSample]}
        fileName={`${selectedSample}-sample.txt`}
        currentPosition={currentPosition}
      />

      {/* TTS Player */}
      <EnhancedTTSPlayer 
        text={SAMPLE_TEXTS[selectedSample]}
        onPositionChange={setCurrentPosition}
      />

      {/* Emotion Visualization */}
      <EmotionVisualization text={SAMPLE_TEXTS[selectedSample]} />

      {/* Features Info */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          What You're Testing
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="p-1 bg-blue-100 dark:bg-blue-900 rounded">
                <Brain className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Emotion Detection</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  AI analyzes text sentiment and emotional context
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="p-1 bg-green-100 dark:bg-green-900 rounded">
                <Zap className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Voice Modulation</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Pitch, speed, and volume adjust based on content
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="p-1 bg-purple-100 dark:bg-purple-900 rounded">
                <Heart className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Contextual Pausing</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Natural pauses based on punctuation and emotion
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="p-1 bg-orange-100 dark:bg-orange-900 rounded">
                <Play className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white">Real-time Visualization</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  See emotions and analysis as text is spoken
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}