'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import TextDisplay from '@/components/TextDisplay';
import EnhancedTTSPlayer from '@/components/EnhancedTTSPlayer';
import EmotionVisualization from '@/components/EmotionVisualization';
import TestSection from '@/components/TestSection';
import { FileText, Volume2, TestTube, Upload } from 'lucide-react';

export default function Home() {
  const [fileContent, setFileContent] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [currentPosition, setCurrentPosition] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'upload' | 'test'>('upload');

  const handleFileContent = (content: string, name: string) => {
    setFileContent(content);
    setFileName(name);
    setCurrentPosition(0);
  };

  const handlePositionChange = (position: number) => {
    setCurrentPosition(position);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <Volume2 className="h-8 w-8 text-blue-500" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                TTS PWA
              </h1>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Text-to-Speech Progressive Web App
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Tab Navigation */}
          <div className="flex justify-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-1">
              <div className="flex space-x-1">
                <button
                  onClick={() => setActiveTab('upload')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                    activeTab === 'upload'
                      ? 'bg-blue-500 text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <Upload className="h-4 w-4" />
                  <span>File Upload</span>
                </button>
                <button
                  onClick={() => setActiveTab('test')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200 ${
                    activeTab === 'test'
                      ? 'bg-purple-500 text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <TestTube className="h-4 w-4" />
                  <span>Voice Testing</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'upload' && (
            <>
              {/* Welcome Section */}
              {!fileContent && (
                <div className="text-center space-y-4">
                  <div className="flex justify-center">
                    <FileText className="h-16 w-16 text-gray-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    Upload Your Text File
                  </h2>
                  <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                    Upload a text file and convert it to speech with our offline-capable 
                    Progressive Web App. Supports TXT files with high-quality text-to-speech synthesis.
                  </p>
                </div>
              )}

              {/* File Upload */}
              <section>
                <FileUpload onFileContent={handleFileContent} />
              </section>

              {/* Text Display and TTS Player */}
              {fileContent && (
                <>
                  <section>
                    <TextDisplay 
                      content={fileContent} 
                      fileName={fileName}
                      currentPosition={currentPosition}
                    />
                  </section>

                  <section>
                     <EnhancedTTSPlayer 
                       text={fileContent}
                       onPositionChange={handlePositionChange}
                     />
                   </section>

                   {/* Emotion Analysis */}
                   <section>
                     <EmotionVisualization 
                       text={fileContent}
                       className="mt-6"
                     />
                   </section>
                </>
              )}

              {/* Features Info */}
              {!fileContent && (
                <div className="grid md:grid-cols-3 gap-6 mt-12">
                  <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-center mb-4">
                      <FileText className="h-12 w-12 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      File Support
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Upload TXT files up to 10MB. More formats coming in future updates.
                    </p>
                  </div>

                  <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-center mb-4">
                      <Volume2 className="h-12 w-12 text-green-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      High-Quality TTS
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Natural-sounding speech with customizable speed, pitch, and voice selection.
                    </p>
                  </div>

                  <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="flex justify-center mb-4">
                      <div className="h-12 w-12 bg-purple-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">PWA</span>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      Offline Ready
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Works offline after installation. Install as an app on your device.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Test Section Tab */}
          {activeTab === 'test' && (
            <TestSection />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>TTS PWA - Phase 1 MVP • Built with Next.js and Web Speech API</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
