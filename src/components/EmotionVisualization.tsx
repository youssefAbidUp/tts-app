'use client';

import React, { useState, useEffect } from 'react';
import { Brain, Heart, MessageCircle, AlertCircle, Smile, Frown, Zap, Clock } from 'lucide-react';
import { textAnalyzer, TextAnalysis, getEmotionColor, getEmotionIcon } from '@/utils/textAnalysis';

interface EmotionVisualizationProps {
  text: string;
  currentSentenceIndex?: number;
  className?: string;
}

export default function EmotionVisualization({ 
  text, 
  currentSentenceIndex = -1, 
  className = '' 
}: EmotionVisualizationProps) {
  const [analyzedSentences, setAnalyzedSentences] = useState<TextAnalysis[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (text && text.trim()) {
      setIsAnalyzing(true);
      try {
        const sentences = textAnalyzer.analyzeText(text);
        setAnalyzedSentences(sentences);
      } catch (error) {
        console.error('Error analyzing text for visualization:', error);
        setAnalyzedSentences([]);
      } finally {
        setIsAnalyzing(false);
      }
    } else {
      setAnalyzedSentences([]);
    }
  }, [text]);

  if (!text || isAnalyzing) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <Brain className="h-5 w-5 text-blue-500 animate-pulse" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {isAnalyzing ? 'Analyzing emotional context...' : 'No text to analyze'}
          </span>
        </div>
      </div>
    );
  }

  if (!analyzedSentences.length) {
    return null;
  }

  // Calculate emotion statistics
  const emotionCounts = analyzedSentences.reduce((acc, sentence) => {
    const emotion = sentence.sentiment.emotion;
    acc[emotion] = (acc[emotion] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalSentences = analyzedSentences.length;
  const avgSentiment = analyzedSentences.reduce((acc, s) => acc + s.sentiment.score, 0) / totalSentences;
  const avgConfidence = analyzedSentences.reduce((acc, s) => acc + s.sentiment.confidence, 0) / totalSentences;

  const sentenceTypes = analyzedSentences.reduce((acc, sentence) => {
    acc[sentence.sentenceType] = (acc[sentence.sentenceType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-5 w-5 text-blue-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Emotional Analysis
            </h3>
          </div>
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            {showDetails ? 'Hide Details' : 'Show Details'}
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">Average Sentiment</h4>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {avgSentiment > 0 ? '+' : ''}{avgSentiment.toFixed(2)}
            </div>
            <div className="text-sm text-blue-600 dark:text-blue-400">
              {avgSentiment > 1 ? 'Very Positive' : 
               avgSentiment > 0 ? 'Positive' : 
               avgSentiment === 0 ? 'Neutral' : 
               avgSentiment > -1 ? 'Negative' : 'Very Negative'}
            </div>
          </div>
          
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">Confidence</h4>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {(avgConfidence * 100).toFixed(0)}%
            </div>
            <div className="text-sm text-green-600 dark:text-green-400">
              Analysis Accuracy
            </div>
          </div>
          
          <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-purple-800 dark:text-purple-200 mb-2">Sentences</h4>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {totalSentences}
            </div>
            <div className="text-sm text-purple-600 dark:text-purple-400">
              Total Analyzed
            </div>
          </div>
        </div>
      </div>

      {/* Emotion Distribution */}
      <div className="p-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
          <Heart className="h-4 w-4 mr-2 text-red-500" />
          Emotion Distribution
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {Object.entries(emotionCounts).map(([emotion, count]) => (
            <div
              key={emotion}
              className="flex items-center space-x-2 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
            >
              <span className="text-lg">{getEmotionIcon(emotion as TextAnalysis['sentiment']['emotion'])}</span>
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium ${getEmotionColor(emotion as TextAnalysis['sentiment']['emotion'])}`}>
                  {emotion.replace('_', ' ')}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {count} ({((count / totalSentences) * 100).toFixed(0)}%)
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sentence Types */}
      <div className="px-4 pb-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
          <MessageCircle className="h-4 w-4 mr-2 text-blue-500" />
          Sentence Types
        </h4>
        <div className="flex flex-wrap gap-2">
          {Object.entries(sentenceTypes).map(([type, count]) => (
            <div
              key={type}
              className="flex items-center space-x-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-full text-sm"
            >
              <span className="capitalize">{type}</span>
              <span className="text-xs opacity-75">({count})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Analysis */}
      {showDetails && (
        <div className="border-t border-gray-200 dark:border-gray-700">
          <div className="p-4">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-yellow-500" />
              Sentence-by-Sentence Analysis
            </h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {analyzedSentences.map((analysis, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border-l-4 ${
                    index === currentSentenceIndex
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500'
                      : 'bg-gray-50 dark:bg-gray-700 border-gray-300 dark:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        #{index + 1}
                      </span>
                      <span className="text-lg">{getEmotionIcon(analysis.sentiment.emotion)}</span>
                      <span className={`text-sm font-medium ${getEmotionColor(analysis.sentiment.emotion)}`}>
                        {analysis.sentiment.emotion.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400">
                      <span className="flex items-center">
                        <Zap className="h-3 w-3 mr-1" />
                        {analysis.voiceModulation.rateAdjustment.toFixed(1)}x
                      </span>
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {(analysis.voiceModulation.pauseAfter * 1000).toFixed(0)}ms
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 italic mb-2">
                    "{analysis.text}"
                  </p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                    <span>Type: {analysis.sentenceType}</span>
                    <span>
                      Sentiment: {analysis.sentiment.score >= 0 ? '+' : ''}{analysis.sentiment.score.toFixed(2)}
                    </span>
                    <span>Confidence: {(analysis.sentiment.confidence * 100).toFixed(0)}%</span>
                    <span>
                      Pitch: {analysis.voiceModulation.pitchAdjustment > 0 ? '+' : ''}{(analysis.voiceModulation.pitchAdjustment * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}