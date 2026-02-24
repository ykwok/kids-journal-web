import { useState, useCallback, useRef, useEffect } from 'react';
import { ELEVEN_LABS_CONFIG } from '../config/ark';

interface UseSpeechOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  lang?: string;
}

export function useSpeech(options: UseSpeechOptions = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // 检查使用哪种语音引擎
  const useElevenLabs = !!ELEVEN_LABS_CONFIG.apiKey;

  useEffect(() => {
    // 检查浏览器是否支持 Web Speech API（作为 Eleven Labs 的 fallback）
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      synthRef.current = window.speechSynthesis;
    } else if (useElevenLabs) {
      setIsSupported(true);
    }

    return () => {
      stop();
    };
  }, [useElevenLabs]);

  // Eleven Labs 语音合成
  const speakWithElevenLabs = useCallback(async (text: string) => {
    try {
      setIsSpeaking(true);

      const response = await fetch(
        `${ELEVEN_LABS_CONFIG.baseUrl}/text-to-speech/${ELEVEN_LABS_CONFIG.voiceId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': ELEVEN_LABS_CONFIG.apiKey,
          },
          body: JSON.stringify({
            text,
            model_id: ELEVEN_LABS_CONFIG.modelId,
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.75,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Eleven Labs API 请求失败: ${response.status}`);
      }

      // 获取音频数据并播放
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);

      // 停止之前的播放
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };

      audio.onerror = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
    } catch (error) {
      console.error('Eleven Labs 语音合成失败:', error);
      setIsSpeaking(false);
      // 如果 Eleven Labs 失败，尝试用浏览器原生
      if (synthRef.current) {
        speakWithBrowser(text);
      }
    }
  }, []);

  // 浏览器原生语音合成（作为 fallback）
  const speakWithBrowser = useCallback((text: string) => {
    if (!synthRef.current) return;

    // 停止当前播报
    synthRef.current.cancel();
    setIsSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options.rate || 0.9;
    utterance.pitch = options.pitch || 1.1;
    utterance.volume = options.volume || 1;
    utterance.lang = options.lang || 'zh-CN';

    // 优先选择中文语音
    const voices = synthRef.current.getVoices();
    const chineseVoice = voices.find(
      (voice) => voice.lang.includes('zh') || voice.lang.includes('CN')
    );
    if (chineseVoice) {
      utterance.voice = chineseVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthRef.current.speak(utterance);
  }, [options]);

  const speak = useCallback((text: string) => {
    if (!isSupported) {
      console.warn('浏览器不支持语音播报');
      return;
    }

    // 停止当前播报
    stop();

    if (useElevenLabs) {
      speakWithElevenLabs(text);
    } else {
      speakWithBrowser(text);
    }
  }, [isSupported, useElevenLabs, speakWithElevenLabs, speakWithBrowser]);

  const stop = useCallback(() => {
    // 停止 Eleven Labs 音频
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    // 停止浏览器原生语音
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
  }, []);

  return {
    speak,
    stop,
    isSpeaking,
    isSupported,
    engine: useElevenLabs ? 'elevenlabs' : 'browser',
  };
}
