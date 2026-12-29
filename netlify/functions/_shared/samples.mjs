const LANGUAGE_META = {
  en: {
    name: 'English',
    questions: [
      {
        id: 'goal',
        label: 'Main Goal',
        question: 'What is the main outcome you want from this prompt?',
        placeholder: 'e.g. Write a convincing email, build a study plan, generate code…',
        suggestions: ['Write content', 'Explain clearly', 'Solve a problem', 'Create a plan'],
      },
      {
        id: 'audience',
        label: 'Audience',
        question: 'Who will read or use the final output?',
        placeholder: 'e.g. Beginners, college students, customers, my manager…',
        suggestions: ['Beginners', 'Students', 'Professionals', 'General audience'],
      },
      {
        id: 'format',
        label: 'Output Format',
        question: 'How should the AI structure its answer?',
        placeholder: 'e.g. Bullet points, step-by-step guide, table, short paragraph…',
        suggestions: ['Step-by-step guide', 'Bullet points', 'Short & crisp', 'Detailed with examples'],
      },
    ],
  },
  hi: {
    name: 'Hindi',
    questions: [
      {
        id: 'goal',
        label: 'मुख्य उद्देश्य',
        question: 'इस प्रॉम्प्ट से आपका मुख्य लक्ष्य क्या है?',
        placeholder: 'जैसे: एक अच्छा ईमेल लिखना, प्लान बनाना, आसान भाषा में समझना…',
        suggestions: ['कंटेंट लिखना', 'आसान भाषा में समझना', 'समस्या हल करना', 'प्लान बनाना'],
      },
      {
        id: 'audience',
        label: 'ऑडियंस',
        question: 'यह जवाब किसके लिए है?',
        placeholder: 'जैसे: छात्र, शुरुआती लोग, ग्राहक, ऑफिस टीम…',
        suggestions: ['शुरुआती लोग', 'छात्र', 'प्रोफेशनल्स', 'सामान्य पाठक'],
      },
      {
        id: 'format',
        label: 'फॉर्मेट',
        question: 'AI को जवाब किस रूप में देना चाहिए?',
        placeholder: 'जैसे: पॉइंट्स में, स्टेप-बाय-स्टेप, टेबल, या छोटा पैराग्राफ…',
        suggestions: ['स्टेप-बाय-स्टेप', 'बुलेट पॉइंट्स', 'संक्षिप्त और स्पष्ट', 'उदाहरण के साथ'],
      },
    ],
  },
  mr: {
    name: 'Marathi',
    questions: [
      {
        id: 'goal',
        label: 'मुख्य उद्दिष्ट',
        question: 'या प्रॉम्प्टमधून तुम्हाला नेमके काय हवे आहे?',
        placeholder: 'उदा. ईमेल लिहिणे, अभ्यासाचा प्लॅन, सोप्या भाषेत स्पष्टीकरण…',
        suggestions: ['मजकूर लिहिणे', 'सोप्या भाषेत समजावणे', 'समस्या सोडवणे', 'नियोजन करणे'],
      },
      {
        id: 'audience',
        label: 'वाचक / प्रेक्षक',
        question: 'हे उत्तर कोणासाठी आहे?',
        placeholder: 'उदा. विद्यार्थी, नवशिक्या, ग्राहक, ऑफिस टीम…',
        suggestions: ['नवशिक्या', 'विद्यार्थी', 'व्यावसायिक', 'सर्वसामान्य वाचक'],
      },
      {
        id: 'format',
        label: 'उत्तर फॉरमॅट',
        question: 'AI ने उत्तर कोणत्या स्वरूपात द्यावे?',
        placeholder: 'उदा. मुद्देसूद यादी, टप्प्याटप्प्याने, तक्ता, किंवा थोडक्यात…',
        suggestions: ['टप्प्याटप्प्याने', 'मुद्देसूद यादी', 'थोडक्यात व स्पष्ट', 'उदाहरणांसह सविस्तर'],
      },
    ],
  },
};

export function getLanguageMeta(language) {
  return LANGUAGE_META[language] || LANGUAGE_META.en;
}

function cleanIdea(text) {
  return String(text || '').trim().replace(/\s+/g, ' ');
}

export function buildSampleUnderstand(idea, language = 'en') {
  const cleaned = cleanIdea(idea);
  const meta = getLanguageMeta(language);

  let understood;
  if (language === 'mr') {
    understood = `तुम्हाला "${cleaned}" या विषयावर स्पष्ट, अचूक आणि लगेच वापरता येईल असे AI प्रॉम्प्ट तयार करायचे आहे.`;
  } else if (language === 'hi') {
    understood = `आप "${cleaned}" के विषय में एक स्पष्ट, सटीक और तुरंत उपयोग करने योग्य AI प्रॉम्प्ट बनाना चाहते हैं।`;
  } else {
    understood = `You want to turn "${cleaned}" into a clear, structured, and immediately usable AI prompt.`;
  }

  return {
    mode: 'sample',
    language,
    understood,
    questions: meta.questions,
  };
}

export function buildSampleCraft({ idea, understood, answers = {}, language = 'en', regenerate = false }) {
  const cleanedIdea = cleanIdea(idea);
  const goal = cleanIdea(answers.goal) || 'Deliver a clear, accurate, and actionable response';
  const audience = cleanIdea(answers.audience) || 'a general audience looking for practical guidance';
  const format = cleanIdea(answers.format) || 'a clean, well-structured response with headings and bullet points';

  const toneNote = regenerate
    ? 'Use a crisp, executive-ready tone and highlight practical next steps first.'
    : 'Use a clear, helpful, and easy-to-follow tone without unnecessary jargon.';

  const promptEn = [
    `Role: You are an expert assistant skilled at turning complex goals into practical, well-structured outputs.`,
    ``,
    `Task: Help with the following request: "${cleanedIdea}".`,
    understood ? `Context / Clarified Intent: ${understood}` : null,
    ``,
    `Primary Goal: ${goal}`,
    `Target Audience: ${audience}`,
    `Output Format: Present the answer as ${format}.`,
    ``,
    `Guidelines:`,
    `- ${toneNote}`,
    `- Start with the most important takeaway or direct answer.`,
    `- Include concrete examples or actionable steps wherever helpful.`,
    `- If any critical detail is missing, briefly list your assumptions before answering.`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  let promptLocal = promptEn;
  let improvements = [
    'Assigned a clear expert role so the AI responds with stronger structure and accuracy',
    'Translated the rough idea into a concrete task with preserved intent',
    'Added explicit goal, audience, and output format constraints',
    'Included quality guidelines so the answer stays practical and easy to scan',
  ];

  if (language === 'mr') {
    promptLocal = [
      `भूमिका: तुम्ही एक अनुभवी आणि तज्ञ AI सहाय्यक आहात जो गुंतागुंतीच्या कल्पनांचे सोप्या व उपयुक्त उत्तरात रूपांतर करतो.`,
      ``,
      `कार्य: खालील विनंतीवर अचूक आणि उपयुक्त मदत द्या: "${cleanedIdea}".`,
      understood ? `स्पष्ट हेतू: ${understood}` : null,
      ``,
      `मुख्य उद्दिष्ट: ${goal}`,
      `वाचक / प्रेक्षक: ${audience}`,
      `उत्तर फॉरमॅट: उत्तर ${format} या स्वरूपात द्या.`,
      ``,
      `सूचना:`,
      `- भाषा सोपी, स्पष्ट आणि नैसर्गिक ठेवा.`,
      `- सुरुवातीला सर्वात महत्त्वाचा मुद्दा किंवा थेट उत्तर द्या.`,
      `- आवश्यक तिथे सोपी उदाहरणे आणि प्रत्यक्ष कृतीचे टप्पे जोडा.`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    improvements = [
      'AI ला स्पष्ट तज्ञाची भूमिका दिली ज्यामुळे अधिक अचूक उत्तर मिळते',
      'अस्पष्ट कल्पनेचे मुद्देसूद आणि स्पष्ट कार्यात रूपांतर केले',
      'उद्दिष्ट, वाचक आणि फॉरमॅट यांची अचूक माहिती जोडली',
      'सुरुवातीला मुख्य मुद्दा व उदाहरणांसह उत्तर मिळण्यासाठी सूचना जोडल्या',
    ];
  } else if (language === 'hi') {
    promptLocal = [
      `भूमिका: आप एक अनुभवी और विशेषज्ञ AI सहायक हैं जो विचारों को स्पष्ट और व्यावहारिक उत्तरों में बदलते हैं।`,
      ``,
      `कार्य: इस अनुरोध पर स्पष्ट और उपयोगी मदद करें: "${cleanedIdea}".`,
      understood ? `स्पष्ट उद्देश्य संदर्भ: ${understood}` : null,
      ``,
      `मुख्य उद्देश्य: ${goal}`,
      `लक्षित ऑडियंस: ${audience}`,
      `उत्तर का फॉर्मेट: उत्तर को ${format} के रूप में प्रस्तुत करें।`,
      ``,
      `दिशानिर्देश:`,
      `- भाषा सरल, स्पष्ट और स्वाभाविक रखें।`,
      `- सबसे पहले मुख्य निष्कर्ष या सीधा उत्तर लिखें।`,
      `- जहाँ उपयोगी हो, ठोस उदाहरण और व्यावहारिक कदम शामिल करें।`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    improvements = [
      'बेहतर और सटीक जवाब के लिए AI को स्पष्ट विशेषज्ञ भूमिका दी',
      'अधूरे विचार को एक ठोस और स्पष्ट कार्य में बदला',
      'उद्देश्य, ऑडियंस और आउटपुट फॉर्मेट की स्पष्ट सीमाएँ जोड़ीं',
      'सीधा जवाब और व्यावहारिक उदाहरण सुनिश्चित करने के लिए दिशानिर्देश जोड़े',
    ];
  }

  if (regenerate) {
    improvements.push(
      language === 'mr'
        ? 'नवीन आवृत्तीत अधिक नेमकेपणा आणि कृतीयोग्य टप्प्यांवर भर दिला'
        : language === 'hi'
          ? 'नए संस्करण में अधिक सटीकता और व्यावहारिक अगले कदमों पर ध्यान दिया'
          : 'Refined the phrasing for a sharper, more action-oriented variation'
    );
  }

  return {
    mode: 'sample',
    language,
    promptEn,
    promptLocal,
    improvements,
  };
}
