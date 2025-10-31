'use client';

import React, { useState, useEffect } from 'react';
import { VoiceCharacteristics, VoicePreset, VoiceSettings as VoiceSettingsType } from '@/types/voice';
import { voiceSettingsManager, getVoiceDisplayName, getVoiceDescription } from '@/utils/voiceSettings';

interface VoiceSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onPreview: (text: string) => void;
  onSettingsChange?: () => void;
}

export default function VoiceSettings({ isOpen, onClose, onPreview, onSettingsChange }: VoiceSettingsProps) {
  const [settings, setSettings] = useState<VoiceSettingsType>(voiceSettingsManager.getSettings());
  const [allPresets, setAllPresets] = useState<VoicePreset[]>(voiceSettingsManager.getAllPresets());
  const [activeTab, setActiveTab] = useState<'presets' | 'characteristics' | 'style' | 'advanced'>('presets');
  const [showSavePresetDialog, setShowSavePresetDialog] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetDescription, setNewPresetDescription] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSettings(voiceSettingsManager.getSettings());
      setAllPresets(voiceSettingsManager.getAllPresets());
    }
  }, [isOpen]);

  const currentCharacteristics = voiceSettingsManager.getCurrentCharacteristics();

  const handlePresetSelect = (presetId: string) => {
    voiceSettingsManager.setSelectedPreset(presetId);
    setSettings(voiceSettingsManager.getSettings());
    onSettingsChange?.();
  };

  const handleCharacteristicChange = (key: keyof VoiceCharacteristics, value: any) => {
    voiceSettingsManager.adjustCharacteristic(key, value);
    setSettings(voiceSettingsManager.getSettings());
    onSettingsChange?.();
  };

  const handleSettingChange = (key: keyof VoiceSettingsType, value: any) => {
    voiceSettingsManager.updateSettings({ [key]: value });
    setSettings(voiceSettingsManager.getSettings());
    onSettingsChange?.();
  };

  const handleSavePreset = () => {
    if (newPresetName.trim()) {
      const presetId = voiceSettingsManager.saveAsPreset(
        newPresetName.trim(),
        newPresetDescription.trim() || 'Custom voice preset'
      );
      setAllPresets(voiceSettingsManager.getAllPresets());
      voiceSettingsManager.setSelectedPreset(presetId);
      setSettings(voiceSettingsManager.getSettings());
      setShowSavePresetDialog(false);
      setNewPresetName('');
      setNewPresetDescription('');
    }
  };

  const handleDeletePreset = (presetId: string) => {
    if (confirm('Are you sure you want to delete this preset?')) {
      voiceSettingsManager.deleteCustomPreset(presetId);
      setAllPresets(voiceSettingsManager.getAllPresets());
      setSettings(voiceSettingsManager.getSettings());
    }
  };

  const handlePreview = () => {
    onPreview(settings.previewText);
  };

  const handleResetToDefaults = () => {
    if (confirm('Reset all voice settings to defaults? This cannot be undone.')) {
      voiceSettingsManager.resetToDefaults();
      setSettings(voiceSettingsManager.getSettings());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">Voice Settings</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar Navigation */}
          <div className="w-48 bg-gray-50 border-r p-4">
            <nav className="space-y-2">
              {[
                { id: 'presets', label: 'Voice Presets', icon: '🎭' },
                { id: 'characteristics', label: 'Voice Traits', icon: '🎚️' },
                { id: 'style', label: 'Speaking Style', icon: '🗣️' },
                { id: 'advanced', label: 'Advanced', icon: '⚙️' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              {/* Voice Presets Tab */}
              {activeTab === 'presets' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Voice Presets</h3>
                    <button
                      onClick={() => setShowSavePresetDialog(true)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                    >
                      Save Current as Preset
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allPresets.map((preset) => (
                      <div
                        key={preset.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          settings.selectedPreset === preset.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handlePresetSelect(preset.id)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{preset.name}</h4>
                            <p className="text-sm text-gray-600 mt-1">{preset.description}</p>
                            <p className="text-xs text-gray-500 mt-2">
                              {getVoiceDisplayName(preset.characteristics)}
                            </p>
                          </div>
                          {preset.isCustom && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePreset(preset.id);
                              }}
                              className="text-red-500 hover:text-red-700 ml-2"
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Voice Characteristics Tab */}
              {activeTab === 'characteristics' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Voice Characteristics</h3>

                  {/* Gender & Voice Type */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Gender
                      </label>
                      <select
                        value={currentCharacteristics.gender}
                        onChange={(e) => handleCharacteristicChange('gender', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="female">Female</option>
                        <option value="male">Male</option>
                        <option value="child">Child</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Voice Type
                      </label>
                      <select
                        value={currentCharacteristics.voiceType}
                        onChange={(e) => handleCharacteristicChange('voiceType', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="deep">Deep</option>
                        <option value="normal">Normal</option>
                        <option value="light">Light</option>
                      </select>
                    </div>
                  </div>

                  {/* Pitch Slider */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pitch: {currentCharacteristics.pitch.toFixed(1)}
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="2.0"
                      step="0.1"
                      value={currentCharacteristics.pitch}
                      onChange={(e) => handleCharacteristicChange('pitch', parseFloat(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Deep</span>
                      <span>High</span>
                    </div>
                  </div>

                  {/* Tone & Age */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tone
                      </label>
                      <select
                        value={currentCharacteristics.tone}
                        onChange={(e) => handleCharacteristicChange('tone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="warm">Warm</option>
                        <option value="neutral">Neutral</option>
                        <option value="bright">Bright</option>
                        <option value="raspy">Raspy</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Age
                      </label>
                      <select
                        value={currentCharacteristics.age}
                        onChange={(e) => handleCharacteristicChange('age', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="young">Young</option>
                        <option value="adult">Adult</option>
                        <option value="elderly">Elderly</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Speaking Style Tab */}
              {activeTab === 'style' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Speaking Style</h3>

                  {/* Speed Slider */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Speed: {currentCharacteristics.speed.toFixed(1)}x
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="2.5"
                      step="0.1"
                      value={currentCharacteristics.speed}
                      onChange={(e) => handleCharacteristicChange('speed', parseFloat(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Very Slow</span>
                      <span>Very Fast</span>
                    </div>
                  </div>

                  {/* Energy & Formality */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Energy Level
                      </label>
                      <select
                        value={currentCharacteristics.energy}
                        onChange={(e) => handleCharacteristicChange('energy', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="calm">Calm</option>
                        <option value="normal">Normal</option>
                        <option value="energetic">Energetic</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Formality
                      </label>
                      <select
                        value={currentCharacteristics.formality}
                        onChange={(e) => handleCharacteristicChange('formality', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="casual">Casual</option>
                        <option value="neutral">Neutral</option>
                        <option value="formal">Formal</option>
                      </select>
                    </div>
                  </div>

                  {/* Contextual Modulation */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-gray-700">
                        Contextual Voice Modulation
                      </label>
                      <input
                        type="checkbox"
                        checked={settings.contextualModulationEnabled}
                        onChange={(e) => handleSettingChange('contextualModulationEnabled', e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </div>
                    <p className="text-xs text-gray-500">
                      Automatically adjust voice based on text emotion and context
                    </p>

                    {settings.contextualModulationEnabled && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Emotion Intensity: {(settings.emotionIntensity * 100).toFixed(0)}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={settings.emotionIntensity}
                          onChange={(e) => handleSettingChange('emotionIntensity', parseFloat(e.target.value))}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Subtle</span>
                          <span>Dramatic</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Advanced Tab */}
              {activeTab === 'advanced' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Advanced Settings</h3>

                  {/* Breathiness */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Breathiness: {(currentCharacteristics.breathiness * 100).toFixed(0)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={currentCharacteristics.breathiness}
                      onChange={(e) => handleCharacteristicChange('breathiness', parseFloat(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  {/* Voice Stability */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Voice Stability: {(currentCharacteristics.stability * 100).toFixed(0)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={currentCharacteristics.stability}
                      onChange={(e) => handleCharacteristicChange('stability', parseFloat(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  {/* Emotional Range */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Emotional Range: {(currentCharacteristics.emotionalRange * 100).toFixed(0)}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={currentCharacteristics.emotionalRange}
                      onChange={(e) => handleCharacteristicChange('emotionalRange', parseFloat(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  {/* Preview Text */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preview Text
                    </label>
                    <textarea
                      value={settings.previewText}
                      onChange={(e) => handleSettingChange('previewText', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      placeholder="Enter text to preview voice settings..."
                    />
                  </div>

                  {/* Reset Button */}
                  <div className="pt-4 border-t">
                    <button
                      onClick={handleResetToDefaults}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                    >
                      Reset to Defaults
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t bg-gray-50">
          <div className="text-sm text-gray-600">
            Current: {getVoiceDisplayName(currentCharacteristics)}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={handlePreview}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              🔊 Preview Voice
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Save Preset Dialog */}
      {showSavePresetDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Save Voice Preset</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Preset Name
                </label>
                <input
                  type="text"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="My Custom Voice"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={newPresetDescription}
                  onChange={(e) => setNewPresetDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Perfect for audiobooks"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowSavePresetDialog(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePreset}
                disabled={!newPresetName.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                Save Preset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}