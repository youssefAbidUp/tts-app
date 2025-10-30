'use client';

import React from 'react';
import { FileText, Clock, Hash, Type } from 'lucide-react';

interface TextDisplayProps {
  content: string;
  fileName: string;
  currentPosition?: number;
}

export default function TextDisplay({ content, fileName, currentPosition = 0 }: TextDisplayProps) {
  const wordCount = content.trim().split(/\s+/).filter(word => word.length > 0).length;
  const charCount = content.length;
  const charCountNoSpaces = content.replace(/\s/g, '').length;
  
  // Average reading speed: 200-250 words per minute, using 225 as middle ground
  const estimatedReadingTime = Math.ceil(wordCount / 225);
  
  // For TTS, average speaking rate is about 150-160 words per minute
  const estimatedSpeechTime = Math.ceil(wordCount / 155);

  const formatTime = (minutes: number): string => {
    if (minutes < 1) return '< 1 min';
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  };

  // Highlight current position in text (for future TTS integration)
  const renderTextWithHighlight = () => {
    if (currentPosition === 0) {
      return <div className="whitespace-pre-wrap leading-relaxed">{content}</div>;
    }

    const beforeCurrent = content.slice(0, currentPosition);
    const currentChar = content.slice(currentPosition, currentPosition + 1);
    const afterCurrent = content.slice(currentPosition + 1);

    return (
      <div className="whitespace-pre-wrap leading-relaxed">
        {beforeCurrent}
        <span className="bg-yellow-200 dark:bg-yellow-800">{currentChar}</span>
        {afterCurrent}
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* File Info Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center space-x-3 mb-4">
          <FileText className="h-5 w-5 text-blue-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
            {fileName}
          </h2>
        </div>
        
        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center space-x-2">
            <Type className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Characters</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {charCount.toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Hash className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Words</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {wordCount.toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Reading Time</p>
              <p className="font-medium text-gray-900 dark:text-gray-100">
                {formatTime(estimatedReadingTime)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-blue-500" />
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Speech Time</p>
              <p className="font-medium text-blue-600 dark:text-blue-400">
                {formatTime(estimatedSpeechTime)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Text Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="max-h-96 overflow-y-auto text-gray-800 dark:text-gray-200 text-base">
          {renderTextWithHighlight()}
        </div>
      </div>
    </div>
  );
}