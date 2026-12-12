export interface SpeechResult {
  transcript: string;
  englishTranscript: string;
  detectedLang: string;
  modelName: string;
  promptVersion: string;
}

export interface ISpeechToText {
  transcribeAndTranslate(voiceKey?: string): Promise<SpeechResult>;
}

export class MockSpeechToText implements ISpeechToText {
  async transcribeAndTranslate(voiceKey?: string): Promise<SpeechResult> {
    if (!voiceKey) {
      return {
        transcript: '',
        englishTranscript: '',
        detectedLang: 'en',
        modelName: 'mock-speech-v1',
        promptVersion: 'speech-1.0',
      };
    }

    return {
      transcript:
        'यह बर्तन मैंने सांगानेर में हाथ से क्वार्ट्ज और नीले कोबाल्ट रंग से तीन दिन में बनाया है।',
      englishTranscript:
        'I crafted this vessel by hand in Sanganer over three days using quartz and cobalt blue glaze.',
      detectedLang: 'hi',
      modelName: 'mock-speech-v1',
      promptVersion: 'speech-1.0',
    };
  }
}

export const speechToText: ISpeechToText = new MockSpeechToText();
