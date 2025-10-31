// @ts-ignore - compromise doesn't have official types
import nlp from 'compromise';
import Sentiment from 'sentiment';

export interface TextAnalysis {
  text: string;
  sentiment: {
    score: number; // -5 to 5 (negative to positive)
    comparative: number; // normalized score
    emotion: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive' | 'excited' | 'questioning' | 'serious';
    intensity: number; // 0 to 1
    confidence: number; // 0 to 1
  };
  sentenceType: 'statement' | 'question' | 'exclamation' | 'command';
  emphasis: {
    hasAllCaps: boolean;
    hasBold: boolean; // for future markdown support
    hasItalics: boolean; // for future markdown support
    emphasisLevel: number; // 0 to 1
  };
  punctuation: {
    hasEllipsis: boolean;
    hasMultipleExclamation: boolean;
    hasMultipleQuestion: boolean;
    pauseAfter: number; // suggested pause in seconds
  };
  voiceModulation: {
    pitchAdjustment: number; // -0.5 to 0.5 (relative to base)
    rateAdjustment: number; // 0.5 to 2.0 (multiplier)
    volumeAdjustment: number; // 0.5 to 1.5 (multiplier)
    pauseBefore: number; // seconds
    pauseAfter: number; // seconds
  };
}

export class TextAnalyzer {
  private sentiment: any;

  constructor() {
    this.sentiment = new Sentiment();
  }

  analyzeSentence(text: string): TextAnalysis {
    const cleanText = text.trim();
    
    // Sentiment analysis using the sentiment instance
    const sentimentResult = this.sentiment.analyze(cleanText);
    const normalizedScore = Math.max(-5, Math.min(5, sentimentResult.comparative * 10));
    
    // Sentence type detection
    const sentenceType = this.detectSentenceType(cleanText);

    // Emphasis detection
    const emphasis = this.detectEmphasis(cleanText);

    // Punctuation analysis
    const punctuation = this.analyzePunctuation(cleanText);

    // Enhanced emotion categorization
    const emotionResult = this.categorizeEmotion(normalizedScore, sentenceType, emphasis.emphasisLevel);

    // Generate voice modulation parameters
    const voiceModulation = this.calculateVoiceModulation(
      { score: normalizedScore, emotion: emotionResult.emotion, intensity: emotionResult.intensity },
      sentenceType,
      emphasis,
      punctuation
    );

    return {
      text: cleanText,
      sentiment: {
        score: normalizedScore,
        comparative: sentimentResult.comparative,
        emotion: emotionResult.emotion,
        intensity: emotionResult.intensity,
        confidence: emotionResult.confidence
      },
      sentenceType,
      emphasis,
      punctuation,
      voiceModulation
    };
  }

  private categorizeEmotion(score: number, sentenceType: string, emphasis: number): { 
    emotion: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive' | 'excited' | 'questioning' | 'serious', 
    intensity: number,
    confidence: number 
  } {
    let emotion: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive' | 'excited' | 'questioning' | 'serious';
    let intensity = Math.abs(score) / 5; // Normalize to 0-1
    let confidence = 0.7; // Base confidence

    // Enhanced emotion detection based on context
    if (sentenceType === 'question') {
      emotion = 'questioning';
      confidence = 0.9;
    } else if (sentenceType === 'exclamation' && score > 1) {
      emotion = 'excited';
      intensity = Math.min(1, intensity + emphasis * 0.3);
      confidence = 0.85;
    } else if (emphasis > 0.7 && Math.abs(score) < 1) {
      emotion = 'serious';
      intensity = emphasis;
      confidence = 0.8;
    } else if (score <= -3) {
      emotion = 'very_negative';
      confidence = 0.9;
    } else if (score <= -1) {
      emotion = 'negative';
      confidence = 0.8;
    } else if (score >= 3) {
      emotion = 'very_positive';
      confidence = 0.9;
    } else if (score >= 1) {
      emotion = 'positive';
      confidence = 0.8;
    } else {
      emotion = 'neutral';
      confidence = 0.6;
    }

    return { emotion, intensity, confidence };
  }

  private detectSentenceType(text: string): TextAnalysis['sentenceType'] {
    // Use compromise for better sentence analysis
    const doc = nlp(text);
    
    if (text.endsWith('?')) return 'question';
    if (text.endsWith('!')) return 'exclamation';
    
    // Check for imperative sentences (commands)
    const verbs = doc.verbs().json();
    const hasImperative = verbs.some((verb: any) => 
      verb.text.toLowerCase().match(/^(please|let|make|do|don't|can't|won't)/) ||
      (doc.sentences().length === 1 && verbs.length > 0 && !doc.nouns().has('#Person'))
    );
    
    if (hasImperative) return 'command';
    return 'statement';
  }

  private detectEmphasis(text: string): TextAnalysis['emphasis'] {
    const hasAllCaps = /[A-Z]{3,}/.test(text);
    const hasBold = /\*\*.*?\*\*/.test(text);
    const hasItalics = /\*.*?\*/.test(text) && !hasBold;
    
    // Calculate emphasis level based on various factors
    let emphasisLevel = 0;
    if (hasAllCaps) emphasisLevel += 0.4;
    if (hasBold) emphasisLevel += 0.3;
    if (hasItalics) emphasisLevel += 0.2;
    if (/[!]{2,}/.test(text)) emphasisLevel += 0.3;
    if (/[?]{2,}/.test(text)) emphasisLevel += 0.2;
    
    return {
      hasAllCaps,
      hasBold,
      hasItalics,
      emphasisLevel: Math.min(1, emphasisLevel)
    };
  }

  private analyzePunctuation(text: string): TextAnalysis['punctuation'] {
    const hasEllipsis = /\.{3,}/.test(text);
    const hasMultipleExclamation = /!{2,}/.test(text);
    const hasMultipleQuestion = /\?{2,}/.test(text);
    
    // Calculate pause duration based on ending punctuation
    let pauseAfter = 0.3; // default pause
    
    if (text.endsWith('...')) pauseAfter = 0.8;
    else if (text.endsWith('.')) pauseAfter = 0.5;
    else if (text.endsWith('!')) pauseAfter = 0.4;
    else if (text.endsWith('?')) pauseAfter = 0.6;
    else if (text.endsWith(',')) pauseAfter = 0.2;
    else if (text.endsWith(';')) pauseAfter = 0.4;
    else if (text.endsWith(':')) pauseAfter = 0.3;
    
    // Increase pause for multiple punctuation
    if (hasMultipleExclamation || hasMultipleQuestion) {
      pauseAfter *= 1.5;
    }

    return {
      hasEllipsis,
      hasMultipleExclamation,
      hasMultipleQuestion,
      pauseAfter
    };
  }

  private calculateVoiceModulation(
    sentiment: { score: number; emotion: string; intensity: number },
    sentenceType: TextAnalysis['sentenceType'],
    emphasis: TextAnalysis['emphasis'],
    punctuation: TextAnalysis['punctuation']
  ): TextAnalysis['voiceModulation'] {
    let pitchAdjustment = 0;
    let rateAdjustment = 1.0;
    let volumeAdjustment = 1.0;
    let pauseBefore = 0;
    let pauseAfter = punctuation.pauseAfter;

    // Sentiment-based adjustments
    switch (sentiment.emotion) {
      case 'very_positive':
        pitchAdjustment += 0.3;
        rateAdjustment += 0.2;
        volumeAdjustment += 0.1;
        break;
      case 'positive':
        pitchAdjustment += 0.15;
        rateAdjustment += 0.1;
        break;
      case 'very_negative':
        pitchAdjustment -= 0.2;
        rateAdjustment -= 0.3;
        volumeAdjustment -= 0.1;
        pauseAfter += 0.2;
        break;
      case 'negative':
        pitchAdjustment -= 0.1;
        rateAdjustment -= 0.15;
        break;
    }

    // Sentence type adjustments
    switch (sentenceType) {
      case 'question':
        pitchAdjustment += 0.2;
        pauseAfter += 0.1;
        break;
      case 'exclamation':
        pitchAdjustment += 0.25;
        volumeAdjustment += 0.2;
        rateAdjustment += 0.1;
        break;
      case 'command':
        volumeAdjustment += 0.15;
        rateAdjustment -= 0.05;
        break;
    }

    // Emphasis adjustments
    if (emphasis.emphasisLevel > 0) {
      volumeAdjustment += emphasis.emphasisLevel * 0.3;
      pitchAdjustment += emphasis.emphasisLevel * 0.2;
      
      if (emphasis.hasAllCaps) {
        volumeAdjustment += 0.2;
        rateAdjustment -= 0.1;
      }
    }

    // Punctuation adjustments
    if (punctuation.hasEllipsis) {
      rateAdjustment -= 0.2;
      pauseAfter += 0.3;
    }
    
    if (punctuation.hasMultipleExclamation) {
      volumeAdjustment += 0.3;
      pitchAdjustment += 0.2;
    }

    // Ensure values stay within reasonable bounds
    pitchAdjustment = Math.max(-0.5, Math.min(0.5, pitchAdjustment));
    rateAdjustment = Math.max(0.5, Math.min(2.0, rateAdjustment));
    volumeAdjustment = Math.max(0.5, Math.min(1.5, volumeAdjustment));
    pauseAfter = Math.max(0.1, Math.min(2.0, pauseAfter));

    return {
      pitchAdjustment,
      rateAdjustment,
      volumeAdjustment,
      pauseBefore,
      pauseAfter
    };
  }

  // Analyze entire text and split into sentences
  analyzeText(text: string): TextAnalysis[] {
    // Use compromise to split into sentences more intelligently
    const doc = nlp(text);
    const sentences = doc.sentences().json();
    
    if (sentences.length === 0) {
      // Fallback to simple sentence splitting
      const simpleSentences = text
        .split(/[.!?]+/)
        .filter(s => s.trim().length > 0)
        .map(s => s.trim());
      
      return simpleSentences.map(sentence => this.analyzeSentence(sentence));
    }

    return sentences.map((sentence: any) => 
      this.analyzeSentence(sentence.text)
    );
  }
}

// Export singleton instance
export const textAnalyzer = new TextAnalyzer();

// Utility function to get emotion color for UI
export function getEmotionColor(emotion: TextAnalysis['sentiment']['emotion']): string {
  switch (emotion) {
    case 'very_negative': return 'text-red-600 dark:text-red-400';
    case 'negative': return 'text-red-500 dark:text-red-400';
    case 'neutral': return 'text-gray-600 dark:text-gray-400';
    case 'positive': return 'text-green-500 dark:text-green-400';
    case 'very_positive': return 'text-green-600 dark:text-green-400';
    case 'excited': return 'text-orange-500 dark:text-orange-400';
    case 'questioning': return 'text-blue-500 dark:text-blue-400';
    case 'serious': return 'text-purple-600 dark:text-purple-400';
    default: return 'text-gray-600 dark:text-gray-400';
  }
}

// Utility function to get emotion icon
export function getEmotionIcon(emotion: TextAnalysis['sentiment']['emotion']): string {
  switch (emotion) {
    case 'very_negative': return '😢';
    case 'negative': return '😞';
    case 'neutral': return '😐';
    case 'positive': return '😊';
    case 'very_positive': return '😄';
    case 'excited': return '🤩';
    case 'questioning': return '🤔';
    case 'serious': return '😤';
    default: return '😐';
  }
}