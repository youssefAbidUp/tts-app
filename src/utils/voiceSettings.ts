import { VoiceSettings, VoicePreset, VoiceCharacteristics, DEFAULT_VOICE_CHARACTERISTICS, VOICE_PRESETS } from '@/types/voice';

const STORAGE_KEY = 'tts-pwa-voice-settings';
const CUSTOM_PRESETS_KEY = 'tts-pwa-custom-presets';

export class VoiceSettingsManager {
  private static instance: VoiceSettingsManager;
  private settings: VoiceSettings;
  private customPresets: VoicePreset[] = [];

  private constructor() {
    this.settings = this.loadSettings();
    this.customPresets = this.loadCustomPresets();
  }

  static getInstance(): VoiceSettingsManager {
    if (!VoiceSettingsManager.instance) {
      VoiceSettingsManager.instance = new VoiceSettingsManager();
    }
    return VoiceSettingsManager.instance;
  }

  private getDefaultSettings(): VoiceSettings {
    return {
      selectedPreset: 'female-narrator',
      customCharacteristics: { ...DEFAULT_VOICE_CHARACTERISTICS },
      contextualModulationEnabled: true,
      emotionIntensity: 0.7,
      previewText: 'Hello! This is a preview of how I sound with the current voice settings. I can express different emotions like excitement, sadness, and curiosity!'
    };
  }

  private loadSettings(): VoiceSettings {
    if (typeof window === 'undefined') {
      return this.getDefaultSettings();
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with defaults to ensure all properties exist
        return {
          ...this.getDefaultSettings(),
          ...parsed
        };
      }
    } catch (error) {
      console.warn('Failed to load voice settings from localStorage:', error);
    }

    return this.getDefaultSettings();
  }

  private loadCustomPresets(): VoicePreset[] {
    if (typeof window === 'undefined') {
      return [];
    }

    try {
      const stored = localStorage.getItem(CUSTOM_PRESETS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.warn('Failed to load custom presets from localStorage:', error);
    }

    return [];
  }

  private saveSettings(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch (error) {
      console.error('Failed to save voice settings to localStorage:', error);
    }
  }

  private saveCustomPresets(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(this.customPresets));
    } catch (error) {
      console.error('Failed to save custom presets to localStorage:', error);
    }
  }

  // Getters
  getSettings(): VoiceSettings {
    return { ...this.settings };
  }

  getCurrentCharacteristics(): VoiceCharacteristics {
    const preset = this.getSelectedPreset();
    return preset ? preset.characteristics : this.settings.customCharacteristics;
  }

  getSelectedPreset(): VoicePreset | null {
    const allPresets = this.getAllPresets();
    return allPresets.find(p => p.id === this.settings.selectedPreset) || null;
  }

  getAllPresets(): VoicePreset[] {
    return [...VOICE_PRESETS, ...this.customPresets];
  }

  getCustomPresets(): VoicePreset[] {
    return [...this.customPresets];
  }

  // Setters
  setSelectedPreset(presetId: string): void {
    this.settings.selectedPreset = presetId;
    this.saveSettings();
  }

  setCustomCharacteristics(characteristics: VoiceCharacteristics): void {
    this.settings.customCharacteristics = { ...characteristics };
    this.saveSettings();
  }

  setContextualModulationEnabled(enabled: boolean): void {
    this.settings.contextualModulationEnabled = enabled;
    this.saveSettings();
  }

  setEmotionIntensity(intensity: number): void {
    this.settings.emotionIntensity = Math.max(0, Math.min(1, intensity));
    this.saveSettings();
  }

  setPreviewText(text: string): void {
    this.settings.previewText = text;
    this.saveSettings();
  }

  updateSettings(updates: Partial<VoiceSettings>): void {
    this.settings = { ...this.settings, ...updates };
    this.saveSettings();
  }

  // Preset management
  saveAsPreset(name: string, description: string, characteristics?: VoiceCharacteristics): string {
    const id = `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const preset: VoicePreset = {
      id,
      name,
      description,
      characteristics: characteristics || this.getCurrentCharacteristics(),
      isCustom: true
    };

    this.customPresets.push(preset);
    this.saveCustomPresets();
    return id;
  }

  deleteCustomPreset(presetId: string): boolean {
    const index = this.customPresets.findIndex(p => p.id === presetId);
    if (index !== -1) {
      this.customPresets.splice(index, 1);
      this.saveCustomPresets();

      // If the deleted preset was selected, switch to default
      if (this.settings.selectedPreset === presetId) {
        this.settings.selectedPreset = 'female-narrator';
        this.saveSettings();
      }

      return true;
    }
    return false;
  }

  renameCustomPreset(presetId: string, newName: string, newDescription?: string): boolean {
    const preset = this.customPresets.find(p => p.id === presetId);
    if (preset) {
      preset.name = newName;
      if (newDescription !== undefined) {
        preset.description = newDescription;
      }
      this.saveCustomPresets();
      return true;
    }
    return false;
  }

  // Utility methods
  resetToDefaults(): void {
    this.settings = this.getDefaultSettings();
    this.saveSettings();
  }

  exportSettings(): string {
    return JSON.stringify({
      settings: this.settings,
      customPresets: this.customPresets
    }, null, 2);
  }

  importSettings(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.settings) {
        this.settings = { ...this.getDefaultSettings(), ...data.settings };
        this.saveSettings();
      }

      if (data.customPresets && Array.isArray(data.customPresets)) {
        this.customPresets = data.customPresets.filter((preset: any) => 
          preset.id && preset.name && preset.characteristics
        );
        this.saveCustomPresets();
      }

      return true;
    } catch (error) {
      console.error('Failed to import settings:', error);
      return false;
    }
  }

  // Voice characteristic helpers
  adjustCharacteristic(
    characteristic: keyof VoiceCharacteristics,
    value: any
  ): void {
    const current = this.getCurrentCharacteristics();
    const updated = { ...current, [characteristic]: value };
    
    if (this.settings.selectedPreset === 'custom') {
      this.setCustomCharacteristics(updated);
    } else {
      // Switch to custom mode when adjusting characteristics
      this.settings.selectedPreset = 'custom';
      this.setCustomCharacteristics(updated);
    }
  }

  getCharacteristicValue(characteristic: keyof VoiceCharacteristics): any {
    return this.getCurrentCharacteristics()[characteristic];
  }

  // Contextual modulation helpers
  applyEmotionIntensity(baseAdjustment: number): number {
    return baseAdjustment * this.settings.emotionIntensity;
  }

  shouldApplyContextualModulation(): boolean {
    return this.settings.contextualModulationEnabled;
  }
}

// Export singleton instance
export const voiceSettingsManager = VoiceSettingsManager.getInstance();

// Utility functions for components
export function getVoiceDisplayName(characteristics: VoiceCharacteristics): string {
  const gender = characteristics.gender === 'child' ? 'Child' : 
                 characteristics.gender.charAt(0).toUpperCase() + characteristics.gender.slice(1);
  const type = characteristics.voiceType.charAt(0).toUpperCase() + characteristics.voiceType.slice(1);
  const tone = characteristics.tone.charAt(0).toUpperCase() + characteristics.tone.slice(1);
  
  return `${gender} ${type} (${tone})`;
}

export function getVoiceDescription(characteristics: VoiceCharacteristics): string {
  const parts = [];
  
  if (characteristics.energy !== 'normal') {
    parts.push(characteristics.energy);
  }
  
  if (characteristics.formality !== 'neutral') {
    parts.push(characteristics.formality);
  }
  
  if (characteristics.age !== 'adult') {
    parts.push(characteristics.age);
  }

  return parts.length > 0 ? parts.join(', ') : 'Standard voice';
}