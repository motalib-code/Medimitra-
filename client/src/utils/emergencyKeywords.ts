export const EMERGENCY_KEYWORDS = [
  'chest pain',
  'chest tightness',
  'heart attack',
  'cardiac arrest',
  "can't breathe",
  'difficulty breathing',
  'shortness of breath',
  'breathless',
  'stroke',
  'face drooping',
  'arm weakness',
  'sudden numbness',
  'severe headache',
  'worst headache of my life',
  'thunderclap headache',
  'unconscious',
  'fainted',
  'passed out',
  'blacked out',
  'seizure',
  'convulsion',
  'shaking uncontrollably',
  'coughing blood',
  'vomiting blood',
  'blood in urine',
  'blood in stool',
  'severe abdominal pain',
  'severe stomach pain',
  'high fever',
  'very high temperature',
  'allergic reaction',
  'throat swelling',
  "can't swallow",
  'anaphylaxis',
  'diabetic coma',
  'blood sugar very high',
  'blood sugar very low',
  'sudden vision loss',
  'sudden blurry vision',
  'paralysis',
  "can't move my arm",
  "can't move my leg",
  'overdose',
  'took too many pills',
  'took wrong medication',
  'choking',
  'not breathing',
  'no pulse'
];

export const CRISIS_KEYWORDS_TIER1 = [
  'stressed',
  'overwhelmed',
  'anxious',
  'very worried',
  'really scared',
  "can't cope",
  'exhausted and hopeless',
  'just so sad',
  'feeling very low',
  'nobody understands',
  'feel so alone'
];

export const CRISIS_KEYWORDS_TIER2 = [
  "can't go on like this",
  'nobody cares about me',
  "what's the point anymore",
  'i give up',
  'i feel completely empty',
  "don't see a way out",
  "i'm a burden to everyone",
  'nothing matters anymore',
  'no point in trying'
];

export const CRISIS_KEYWORDS_TIER3 = [
  'want to die',
  'end my life',
  'kill myself',
  'suicide',
  'suicidal',
  'self-harm',
  'hurt myself',
  "don't want to be here anymore",
  'wish i was dead',
  'life is not worth living',
  'ending it all',
  'planning to end it',
  'going to hurt myself'
];

export const EMERGENCY_HELPLINES = {
  primary: { name: 'Emergency', number: '112' },
  crisis: { name: 'iCall', number: '9152987821' },
  mentalHealth: { name: 'Vandrevala Foundation', number: '1860-2662-345' },
  suicide: { name: 'AASRA', number: '9820466726' }
};

export function detectCrisisLevel(message: string): number {
  const lowerMessage = message.toLowerCase();

  // Check Tier 3 (highest severity)
  for (const keyword of CRISIS_KEYWORDS_TIER3) {
    if (lowerMessage.includes(keyword.toLowerCase())) {
      return 3;
    }
  }

  // Check Tier 2
  for (const keyword of CRISIS_KEYWORDS_TIER2) {
    if (lowerMessage.includes(keyword.toLowerCase())) {
      return 2;
    }
  }

  // Check Tier 1
  for (const keyword of CRISIS_KEYWORDS_TIER1) {
    if (lowerMessage.includes(keyword.toLowerCase())) {
      return 1;
    }
  }

  return 0;
}

export function isEmergency(message: string): boolean {
  const lowerMessage = message.toLowerCase();
  for (const keyword of EMERGENCY_KEYWORDS) {
    if (lowerMessage.includes(keyword.toLowerCase())) {
      return true;
    }
  }
  return false;
}
