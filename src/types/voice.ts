export interface VoiceCharacteristics {
  // Voice Selection
  gender: 'male' | 'female' | 'child';
  voiceType: 'deep' | 'normal' | 'light';
  
  // Voice Characteristics
  pitch: number; // 0.5 to 2.0 (0.5 = deep, 2.0 = high)
  tone: 'warm' | 'neutral' | 'bright' | 'raspy';
  age: 'young' | 'adult' | 'elderly';
  
  // Speaking Style
  speed: number; // 0.5 to 2.5
  energy: 'calm' | 'normal' | 'energetic';
  formality: 'casual' | 'neutral' | 'formal';
  
  // Advanced Settings
  breathiness: number; // 0 to 1
  stability: number; // 0 to 1 (voice consistency)
  emotionalRange: number; // 0 to 1 (intensity of contextual modulation)
}

export interface VoicePreset {
  id: string;
  name: string;
  description: string;
  characteristics: VoiceCharacteristics;
  isDefault?: boolean;
  isCustom?: boolean;
}

export interface VoiceSettings {
  selectedPreset: string;
  customCharacteristics: VoiceCharacteristics;
  contextualModulationEnabled: boolean;
  emotionIntensity: number; // 0 to 1 (subtle to dramatic)
  previewText: string;
}

// Default voice characteristics
export const DEFAULT_VOICE_CHARACTERISTICS: VoiceCharacteristics = {
  gender: 'female',
  voiceType: 'normal',
  pitch: 1.0,
  tone: 'neutral',
  age: 'adult',
  speed: 1.0,
  energy: 'normal',
  formality: 'neutral',
  breathiness: 0.3,
  stability: 0.8,
  emotionalRange: 0.7
};

// Predefined voice presets
export const VOICE_PRESETS: VoicePreset[] = [
  {
    id: 'female-narrator',
    name: 'Professional Female Narrator',
    description: 'Clear, warm female voice perfect for audiobooks',
    isDefault: true,
    characteristics: {
      gender: 'female',
      voiceType: 'normal',
      pitch: 1.0,
      tone: 'warm',
      age: 'adult',
      speed: 1.0,
      energy: 'normal',
      formality: 'neutral',
      breathiness: 0.2,
      stability: 0.9,
      emotionalRange: 0.8
    }
  },
  {
    id: 'male-narrator',
    name: 'Professional Male Narrator',
    description: 'Deep, authoritative male voice for serious content',
    characteristics: {
      gender: 'male',
      voiceType: 'deep',
      pitch: 0.8,
      tone: 'neutral',
      age: 'adult',
      speed: 0.9,
      energy: 'normal',
      formality: 'formal',
      breathiness: 0.1,
      stability: 0.95,
      emotionalRange: 0.6
    }
  },
  {
    id: 'female-energetic',
    name: 'Energetic Female',
    description: 'Bright, enthusiastic voice for engaging content',
    characteristics: {
      gender: 'female',
      voiceType: 'light',
      pitch: 1.2,
      tone: 'bright',
      age: 'young',
      speed: 1.1,
      energy: 'energetic',
      formality: 'casual',
      breathiness: 0.4,
      stability: 0.7,
      emotionalRange: 0.9
    }
  },
  {
    id: 'male-calm',
    name: 'Calm Male',
    description: 'Soothing, gentle male voice for relaxation',
    characteristics: {
      gender: 'male',
      voiceType: 'normal',
      pitch: 0.9,
      tone: 'warm',
      age: 'adult',
      speed: 0.8,
      energy: 'calm',
      formality: 'casual',
      breathiness: 0.5,
      stability: 0.9,
      emotionalRange: 0.5
    }
  },
  {
    id: 'child-storyteller',
    name: 'Child Storyteller',
    description: 'Playful child voice for children\'s content',
    characteristics: {
      gender: 'child',
      voiceType: 'light',
      pitch: 1.4,
      tone: 'bright',
      age: 'young',
      speed: 1.0,
      energy: 'energetic',
      formality: 'casual',
      breathiness: 0.3,
      stability: 0.6,
      emotionalRange: 1.0
    }
  },
  {
    id: 'elderly-wise',
    name: 'Wise Elder',
    description: 'Experienced, thoughtful voice with gravitas',
    characteristics: {
      gender: 'male',
      voiceType: 'deep',
      pitch: 0.7,
      tone: 'warm',
      age: 'elderly',
      speed: 0.8,
      energy: 'calm',
      formality: 'formal',
      breathiness: 0.4,
      stability: 0.8,
      emotionalRange: 0.4
    }
  }
];

// Voice mapping for Web Speech API
export interface WebSpeechVoiceMapping {
  characteristics: VoiceCharacteristics;
  preferredVoices: string[]; // Voice names to look for
  fallbackVoices: string[]; // Backup voice names
}

export const WEB_SPEECH_VOICE_MAPPINGS: WebSpeechVoiceMapping[] = [
  // Female voices
  {
    characteristics: { gender: 'female', voiceType: 'normal', pitch: 1.0, tone: 'neutral', age: 'adult', speed: 1.0, energy: 'normal', formality: 'neutral', breathiness: 0.3, stability: 0.8, emotionalRange: 0.7 },
    preferredVoices: ['Microsoft Zira Desktop', 'Google US English Female', 'Alex (Enhanced)', 'Samantha'],
    fallbackVoices: ['Microsoft Zira', 'Google US English', 'female']
  },
  {
    characteristics: { gender: 'female', voiceType: 'light', pitch: 1.2, tone: 'bright', age: 'young', speed: 1.1, energy: 'energetic', formality: 'casual', breathiness: 0.4, stability: 0.7, emotionalRange: 0.9 },
    preferredVoices: ['Microsoft Hazel Desktop', 'Google UK English Female', 'Victoria', 'Fiona'],
    fallbackVoices: ['Microsoft Hazel', 'Google UK English', 'female']
  },
  // Male voices
  {
    characteristics: { gender: 'male', voiceType: 'deep', pitch: 0.8, tone: 'neutral', age: 'adult', speed: 0.9, energy: 'normal', formality: 'formal', breathiness: 0.1, stability: 0.95, emotionalRange: 0.6 },
    preferredVoices: ['Microsoft David Desktop', 'Google US English Male', 'Daniel (Enhanced)', 'Tom'],
    fallbackVoices: ['Microsoft David', 'Google US English', 'male']
  },
  {
    characteristics: { gender: 'male', voiceType: 'normal', pitch: 0.9, tone: 'warm', age: 'adult', speed: 0.8, energy: 'calm', formality: 'casual', breathiness: 0.5, stability: 0.9, emotionalRange: 0.5 },
    preferredVoices: ['Microsoft Mark Desktop', 'Google UK English Male', 'Oliver', 'Fred'],
    fallbackVoices: ['Microsoft Mark', 'Google UK English', 'male']
  }
];

// Utility functions
export function findBestVoiceMatch(
  characteristics: VoiceCharacteristics,
  availableVoices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  const mappings = WEB_SPEECH_VOICE_MAPPINGS.filter(mapping => 
    mapping.characteristics.gender === characteristics.gender &&
    mapping.characteristics.voiceType === characteristics.voiceType
  );

  for (const mapping of mappings) {
    // Try preferred voices first
    for (const voiceName of mapping.preferredVoices) {
      const voice = availableVoices.find(v => 
        v.name.toLowerCase().includes(voiceName.toLowerCase())
      );
      if (voice) return voice;
    }

    // Try fallback voices
    for (const voiceName of mapping.fallbackVoices) {
      const voice = availableVoices.find(v => 
        v.name.toLowerCase().includes(voiceName.toLowerCase())
      );
      if (voice) return voice;
    }
  }

  // Final fallback: find any voice matching gender
  const genderKeywords = characteristics.gender === 'female' 
    ? ['female', 'woman', 'zira', 'hazel', 'samantha', 'victoria', 'fiona']
    : characteristics.gender === 'male'
    ? ['male', 'man', 'david', 'mark', 'daniel', 'tom', 'oliver', 'fred']
    : ['child', 'kid', 'young'];

  return availableVoices.find(voice => 
    genderKeywords.some(keyword => 
      voice.name.toLowerCase().includes(keyword)
    )
  ) || availableVoices[0] || null;
}

export function applyVoiceCharacteristics(
  utterance: SpeechSynthesisUtterance,
  characteristics: VoiceCharacteristics,
  contextualAdjustments?: {
    pitchAdjustment: number;
    rateAdjustment: number;
    volumeAdjustment: number;
  }
): void {
  // Base characteristics
  utterance.pitch = characteristics.pitch;
  utterance.rate = characteristics.speed;
  utterance.volume = 1.0;

  // Apply tone adjustments
  switch (characteristics.tone) {
    case 'warm':
      utterance.pitch *= 0.95;
      break;
    case 'bright':
      utterance.pitch *= 1.1;
      break;
    case 'raspy':
      utterance.pitch *= 0.9;
      utterance.rate *= 0.95;
      break;
  }

  // Apply age adjustments
  switch (characteristics.age) {
    case 'young':
      utterance.pitch *= 1.1;
      utterance.rate *= 1.05;
      break;
    case 'elderly':
      utterance.pitch *= 0.9;
      utterance.rate *= 0.9;
      break;
  }

  // Apply energy adjustments
  switch (characteristics.energy) {
    case 'calm':
      utterance.rate *= 0.9;
      utterance.pitch *= 0.95;
      break;
    case 'energetic':
      utterance.rate *= 1.1;
      utterance.pitch *= 1.05;
      break;
  }

  // Apply contextual adjustments if provided
  if (contextualAdjustments) {
    utterance.pitch += contextualAdjustments.pitchAdjustment;
    utterance.rate *= contextualAdjustments.rateAdjustment;
    utterance.volume *= contextualAdjustments.volumeAdjustment;
  }

  // Ensure values stay within valid ranges
  utterance.pitch = Math.max(0.1, Math.min(2.0, utterance.pitch));
  utterance.rate = Math.max(0.1, Math.min(10.0, utterance.rate));
  utterance.volume = Math.max(0.0, Math.min(1.0, utterance.volume));
}