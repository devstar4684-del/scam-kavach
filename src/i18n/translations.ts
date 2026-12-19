import type { Language, RiskLevel } from '../../shared/types.ts';

export interface ExampleMessage {
  id: string;
  labelEn: string;
  labelHi: string;
  text: string;
}

export const EXAMPLE_MESSAGES: ExampleMessage[] = [
  {
    id: 'sbi-kyc',
    labelEn: 'SBI KYC Alert',
    labelHi: 'SBI KYC अलर्ट',
    text: 'Dear customer, your SBI account will be blocked today. Update your KYC now: http://sbi-kyc-verify.xyz',
  },
  {
    id: 'india-post',
    labelEn: 'India Post ₹25 Fee',
    labelHi: 'इंडिया पोस्ट ₹25 शुल्क',
    text: 'Your India Post parcel is on hold due to incomplete address. Pay Rs 25 to release: http://indiapost-redeliver.top',
  },
  {
    id: 'hdfc-otp',
    labelEn: 'HDFC Login OTP',
    labelHi: 'HDFC लॉगिन OTP',
    text: 'Your OTP for login is 482913. Do not share it with anyone. - HDFC Bank',
  },
];

export interface Translations {
  appName: string;
  tagline: string;
  heroTitlePrefix: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  inputLabel: string;
  inputPlaceholder: string;
  pasteButton: string;
  pastedFeedback: string;
  clipboardDenied: string;
  clipboardEmpty: string;
  clearButton: string;
  uploadScreenshotButton: string;
  uploadDropHint: string;
  uploadScreenshotHint: string;
  removeScreenshotLabel: string;
  imageTypeError: string;
  imageSizeError: string;
  imageReadError: string;
  checkButton: string;
  checkingButton: string;
  tryExamplesLabel: string;
  charLimitHint: string;
  errorTitle: string;
  retryButton: string;
  networkError: string;
  resultHeading: string;
  riskLabels: Record<RiskLevel, string>;
  riskStatusTags: Record<RiskLevel, string>;
  scoreSuffix: string;
  scamTypeLabel: string;
  redFlagsLabel: string;
  noRedFlagsText: string;
  whatToDoNowLabel: string;
  explanationLabel: string;
  listenButton: string;
  stopButton: string;
  warnFamilyWhatsAppButton: string;
  checkAnotherButton: string;
  recheckInLanguageButton: string;
  emptyResultTitle: string;
  emptyResultSubtitle: string;
  emptyResultNote: string;
  checkingResultTitle: string;
  checkingResultSubtitle: string;
  getHelpLabel: string;
  getHelpBody: string;
  howToTitle: string;
  howToSteps: [string, string, string];
  helplineTitle: string;
  helplineBody: string;
  helplineBankNote: string;
  call1930Button: string;
  reportPortalLink: string;
  footerPrivacy: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Scam Kavach',
    tagline: 'Check any message for scams in 5 seconds',
    heroTitlePrefix: 'Is this message a',
    heroTitleAccent: 'scam?',
    heroSubtitle:
      'Paste any suspicious SMS, WhatsApp text, or email — or upload a screenshot — to get a clear safety check.',
    inputLabel: 'Message text',
    inputPlaceholder: 'Paste the suspicious SMS, WhatsApp or email message here',
    pasteButton: 'Paste',
    pastedFeedback: 'Pasted',
    clipboardDenied: 'Tap and hold inside the box, then choose Paste.',
    clipboardEmpty: 'Your clipboard is empty. Copy a message first.',
    clearButton: 'Clear',
    uploadScreenshotButton: 'Upload Screenshot',
    uploadDropHint: 'Drag and drop a screenshot here, or',
    uploadScreenshotHint: 'PNG, JPG, WebP · max 4 MB',
    removeScreenshotLabel: 'Remove screenshot',
    imageTypeError: 'That file is not a supported image. Please choose a PNG, JPG, or WebP screenshot.',
    imageSizeError: 'This image is larger than 4 MB. Please choose a smaller screenshot.',
    imageReadError: 'Could not read this image. Please try another screenshot.',
    checkButton: 'Check Message',
    checkingButton: 'Checking…',
    tryExamplesLabel: 'Try an example',
    charLimitHint: 'characters',
    errorTitle: 'Could not check message',
    retryButton: 'Try again',
    networkError: 'Unable to connect right now. Please check your internet and try again.',
    resultHeading: 'Safety Check Result',
    riskLabels: {
      HIGH: 'HIGH RISK',
      MEDIUM: 'MEDIUM RISK',
      LOW: 'LOW RISK',
    },
    riskStatusTags: {
      HIGH: 'Scam',
      MEDIUM: 'Needs Verification',
      LOW: 'Safe',
    },
    scoreSuffix: 'scam likelihood',
    scamTypeLabel: 'Scam type',
    redFlagsLabel: 'Detected warning signs',
    noRedFlagsText: 'No obvious scam signs found, but always verify before acting.',
    whatToDoNowLabel: 'Recommended next steps',
    explanationLabel: 'Why this message looks like this',
    listenButton: 'Listen',
    stopButton: 'Stop',
    warnFamilyWhatsAppButton: 'Warn my family on WhatsApp',
    checkAnotherButton: 'Check another message',
    recheckInLanguageButton: 'Translate result to English',
    emptyResultTitle: 'Your result will appear here',
    emptyResultSubtitle:
      'Paste a suspicious message or upload a screenshot, then tap Check Message.',
    emptyResultNote: 'Analysis runs privately · never saved or stored',
    checkingResultTitle: 'Analyzing message…',
    checkingResultSubtitle:
      'Checking links, sender claims, and urgency patterns. This usually takes a few seconds.',
    getHelpLabel: 'Need help right away?',
    getHelpBody: 'Lost money? Call 1930 immediately or report at cybercrime.gov.in.',
    howToTitle: 'How to check a message',
    howToSteps: [
      'Copy the suspicious SMS, WhatsApp message, or email.',
      'Paste the message or upload a screenshot.',
      'Click Check Message to analyze it.',
    ],
    helplineTitle: 'Emergency Cyber Helpline',
    helplineBody: 'Lost money? Call 1930 immediately or report at cybercrime.gov.in.',
    helplineBankNote: 'Always call your bank using the number printed on your card.',
    call1930Button: 'Call 1930',
    reportPortalLink: 'cybercrime.gov.in',
    footerPrivacy: 'Private & safe: your message is never saved or stored.',
  },
  hi: {
    appName: 'Scam Kavach',
    tagline: 'किसी भी संदेश की 5 सेकंड में ठगी जांच करें',
    heroTitlePrefix: 'क्या यह संदेश',
    heroTitleAccent: 'ठगी है?',
    heroSubtitle:
      'संदिग्ध SMS, WhatsApp संदेश या ईमेल पेस्ट करें — या स्क्रीनशॉट अपलोड करें — और तुरंत स्पष्ट सुरक्षा जांच पाएँ।',
    inputLabel: 'संदेश लिखें या पेस्ट करें',
    inputPlaceholder: 'संदिग्ध SMS, WhatsApp या ईमेल संदेश यहाँ पेस्ट करें',
    pasteButton: 'पेस्ट करें',
    pastedFeedback: 'पेस्ट हो गया',
    clipboardDenied: 'बॉक्स के अंदर दबाकर रखें और "पेस्ट" चुनें।',
    clipboardEmpty: 'क्लिपबोर्ड खाली है। पहले किसी संदेश को कॉपी करें।',
    clearButton: 'हटाएँ',
    uploadScreenshotButton: 'स्क्रीनशॉट अपलोड करें',
    uploadDropHint: 'स्क्रीनशॉट यहाँ खींचकर छोड़ें, या',
    uploadScreenshotHint: 'PNG, JPG, WebP · अधिकतम 4 MB',
    removeScreenshotLabel: 'स्क्रीनशॉट हटाएँ',
    imageTypeError: 'यह मान्य इमेज फ़ाइल नहीं है। कृपया PNG, JPG या WebP स्क्रीनशॉट चुनें।',
    imageSizeError: 'यह इमेज 4 MB से बड़ी है। कृपया छोटी स्क्रीनशॉट चुनें।',
    imageReadError: 'यह इमेज पढ़ी नहीं जा सकी। कृपया कोई दूसरी स्क्रीनशॉट चुनें।',
    checkButton: 'संदेश जांचें',
    checkingButton: 'जांच हो रही है…',
    tryExamplesLabel: 'उदाहरण आज़माएँ',
    charLimitHint: 'अक्षर',
    errorTitle: 'संदेश की जांच नहीं हो सकी',
    retryButton: 'फिर से कोशिश करें',
    networkError: 'अभी नेटवर्क से जुड़ नहीं पाए। कृपया इंटरनेट जांचें और फिर कोशिश करें।',
    resultHeading: 'सुरक्षा जांच का परिणाम',
    riskLabels: {
      HIGH: 'उच्च जोखिम',
      MEDIUM: 'मध्यम जोखिम',
      LOW: 'कम जोखिम',
    },
    riskStatusTags: {
      HIGH: 'ठगी (Scam)',
      MEDIUM: 'सत्यापन ज़रूरी',
      LOW: 'सुरक्षित (Safe)',
    },
    scoreSuffix: 'ठगी की संभावना',
    scamTypeLabel: 'ठगी का प्रकार',
    redFlagsLabel: 'पाए गए चेतावनी संकेत',
    noRedFlagsText: 'कोई स्पष्ट संदिग्ध संकेत नहीं मिला, लेकिन हमेशा सावधानी से सत्यापन करें।',
    whatToDoNowLabel: 'आगे क्या करें',
    explanationLabel: 'सरल शब्दों में जानकारी',
    listenButton: 'सुनें',
    stopButton: 'रोकें',
    warnFamilyWhatsAppButton: 'परिवार को WhatsApp पर सतर्क करें',
    checkAnotherButton: 'दूसरा संदेश जांचें',
    recheckInLanguageButton: 'परिणाम हिंदी में देखें',
    emptyResultTitle: 'आपका परिणाम यहाँ दिखाई देगा',
    emptyResultSubtitle:
      'संदिग्ध संदेश पेस्ट करें या स्क्रीनशॉट अपलोड करें, फिर "संदेश जांचें" दबाएँ।',
    emptyResultNote: 'जांच पूरी तरह निजी है · आपका संदेश सहेजा नहीं जाता',
    checkingResultTitle: 'संदेश की जांच हो रही है…',
    checkingResultSubtitle:
      'लिंक, प्रेषक के दावों और जल्दबाज़ी वाले संकेतों की जांच की जा रही है। इसमें कुछ सेकंड लगेंगे।',
    getHelpLabel: 'तुरंत मदद चाहिए?',
    getHelpBody: 'पैसे कट गए हैं? तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।',
    howToTitle: 'संदेश की जांच कैसे करें',
    howToSteps: [
      'संदिग्ध SMS, WhatsApp संदेश या ईमेल कॉपी करें।',
      'संदेश पेस्ट करें या स्क्रीनशॉट अपलोड करें।',
      'जांच के लिए "संदेश जांचें" पर क्लिक करें।',
    ],
    helplineTitle: 'आपातकालीन साइबर हेल्पलाइन',
    helplineBody: 'पैसे कट गए हैं? तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।',
    helplineBankNote: 'अपने बैंक को हमेशा कार्ड पर छपे आधिकारिक नंबर पर ही कॉल करें।',
    call1930Button: '1930 पर कॉल करें',
    reportPortalLink: 'cybercrime.gov.in',
    footerPrivacy: 'निजी और सुरक्षित: आपका संदेश कभी सहेजा या स्टोर नहीं किया जाता।',
  },
};
