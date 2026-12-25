import { Class9MCQ, Class9Subject } from './types';

function mkMcq(
  id: string,
  subjectId: 'hindi' | 'sanskrit' | 'english',
  chapterNo: number,
  chapterName: string,
  question: string,
  options: [string, string, string, string],
  correct_answer: number,
  explanation: string
): Class9MCQ {
  return { id, subjectId, chapterNo, chapterName, question, options, correct_answer, explanation };
}

export const hindiClass9: Class9Subject = {
  id: 'hindi',
  subject_name: 'Hindi',
  subject_name_hindi: 'हिन्दी',
  book_title: 'गोधूलि भाग-1 एवं व्याकरण',
  description: 'गद्य खंड, काव्य खंड तथा हिन्दी व्याकरण के अध्यायवार A-to-Z नोट्स, प्रश्नोत्तर और वस्तुनिष्ठ अभ्यास।',
  chapters: [
    {
      id: 'c9-hi-1',
      chapter_no: 1,
      section: 'गद्य खंड',
      chapter_name: 'Kahani Ka Plot',
      chapter_name_hindi: 'कहानी का प्लॉट',
      author_or_unit: 'लेखक: शिवपूजन सहाय',
      definitions: [
        { term: 'कहानी का प्लॉट', meaning: 'किसी कहानी की मूल कथावस्तु, घटनाक्रम और संरचना को उसका प्लॉट (कथानक) कहते हैं।' },
        { term: 'भगजोगनी', meaning: 'कहानी की मुख्य बालिका पात्र, जिसके माध्यम से लेखक ने समाज में स्त्री की दयनीय दशा और दहेज प्रथा को दर्शाया है।' },
      ],
      summary_points: [
        'यह कहानी प्रसिद्ध लेखक आचार्य शिवपूजन सहाय द्वारा रचित है, जो समाज में व्याप्त तिलक-दहेज प्रथा और निर्धनता पर तीखा व्यंग्य करती है।',
        'मुंशी जी के बड़े भाई दरोगा थे; उनकी मृत्यु के बाद परिवार की आर्थिक स्थिति बिगड़ गई।',
        'दरोगा जी की एक घोड़ी की कीमत से भी कम में तिलक-दहेज के अभाव के कारण उनकी सुंदर भतीजी भगजोगनी का विवाह एक बुजुर्ग से करना पड़ा।',
        'कहानी हमें बताती है कि सामाजिक कुरीतियाँ मनुष्य की गरिमा और जीवन को किस प्रकार प्रभावित करती हैं।',
      ],
      formulas_or_rules: [
        'कहानी लेखन के 6 मुख्य तत्व: कथानक, पात्र/चरित्र-चित्रण, संवाद, देशकाल/वातावरण, भाषा-शैली, उद्देश्य।',
        'प्रस्तुत पाठ का मूल संदेश: दहेज प्रथा व बाल-विवाह जैसे सामाजिक अभिशाप का विरोध।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: 'कहानी का प्लॉट शीर्षक पाठ के लेखक कौन हैं और यह किस प्रकार की रचना है?', answer: 'इस पाठ के लेखक शिवपूजन सहाय हैं। यह एक यथार्थवादी और व्यंग्यात्मक सामाजिक कहानी है जो दहेज प्रथा तथा निर्धनता की समस्या को उजागर करती है।' },
        { qNumber: 2, type: 'दीर्घ उत्तरीय', question: 'भगजोगनी के चरित्र के माध्यम से लेखक समाज को क्या संदेश देना चाहते हैं?', answer: 'भगजोगनी गुणवान और सुंदर होने के बावजूद गरीबी और दहेज के अभाव में अनमेल विवाह की शिकार होती है। लेखक यह संदेश देते हैं कि स्त्री का सम्मान और विवाह केवल धन के तराजू पर नहीं तौला जाना चाहिए तथा समाज को दहेज प्रथा का अंत करना चाहिए।' },
      ],
      mcqs: [
        mkMcq('c9-hi-1-q1', 'hindi', 1, 'कहानी का प्लॉट', '‘कहानी का प्लॉट’ पाठ के लेखक कौन हैं?', ['प्रेमचंद', 'शिवपूजन सहाय', 'रामवृक्ष बेनीपुरी', 'महादेवी वर्मा'], 1, '‘कहानी का प्लॉट’ के लेखक प्रसिद्ध हिन्दी साहित्यकार शिवपूजन सहाय हैं।'),
        mkMcq('c9-hi-1-q2', 'hindi', 1, 'कहानी का प्लॉट', 'इस कहानी की मुख्य बालिका पात्र का नाम क्या है?', ['सुमित्र', 'भगजोगनी', 'चंद्रा', 'राधिका'], 1, 'भगजोगनी इस कहानी की केंद्रीय पात्र है।'),
        mkMcq('c9-hi-1-q3', 'hindi', 1, 'कहानी का प्लॉट', 'मुंशी जी के बड़े भाई किस पद पर थे?', ['मास्टर', 'दरोगा', 'डॉक्टर', 'वकील'], 1, 'मुंशी जी के बड़े भाई दरोगा थे जिनके पास एक प्रसिद्ध घोड़ी थी।'),
      ],
    },
    {
      id: 'c9-hi-2',
      chapter_no: 2,
      section: 'गद्य खंड',
      chapter_name: 'Bharat Ka Puratan Vidyapeeth Nalanda',
      chapter_name_hindi: 'भारत का पुरातन विद्यापीठ : नालंदा',
      author_or_unit: 'लेखक: डॉ. राजेन्द्र प्रसाद',
      definitions: [
        { term: 'नालंदा महाविहार', meaning: 'प्राचीन भारत का विश्व-प्रसिद्ध आवासीय विश्वविद्यालय, जो बिहार में स्थित था।' },
        { term: 'संघाराम', meaning: 'बौद्ध भिक्षुओं और विद्यार्थियों के निवास व अध्ययन के लिए बने मठ/आश्रम।' },
      ],
      summary_points: [
        'भारत के प्रथम राष्ट्रपति डॉ. राजेन्द्र प्रसाद ने इस निबंध में प्राचीन नालंदा विश्वविद्यालय के गौरवशाली इतिहास का वर्णन किया है।',
        'नालंदा में देश-विदेश (चीन, कोरिया, तिब्बत, जावा आदि) से हजारों विद्यार्थी शिक्षा प्राप्त करने आते थे।',
        'यहाँ प्रवेश के लिए द्वार-पंडित द्वारा कठिन मौखिक परीक्षा ली जाती थी।',
        'यहाँ की प्रसिद्ध लाइब्रेरी ‘धर्मगंज’ तीन बड़े भवनों—रत्नसागर, रत्नोदधि और रत्नरंजक—में स्थित थी।',
      ],
      formulas_or_rules: [
        'मुख्य तथ्य: प्रसिद्ध चीनी यात्री ह्वेनसांग (युवान च्वांग) और इत्सिंग ने नालंदा में अध्ययन किया था।',
        'निबंध की विशेषता: ऐतिहासिक प्रमाण, सरल भाषा और राष्ट्रीय गौरव का भाव।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: 'नालंदा में प्रवेश के लिए विद्यार्थियों को किस परीक्षा से गुजरना पड़ता था?', answer: 'नालंदा में प्रवेश से पहले द्वार-पंडित विद्यार्थियों से कठिन प्रश्न पूछकर परीक्षा लेते थे; सफल विद्यार्थी ही भीतर प्रवेश पा सकते थे।' },
        { qNumber: 2, type: 'दीर्घ उत्तरीय', question: 'नालंदा के पुस्तकालय ‘धर्मगंज’ का संक्षिप्त परिचय दें।', answer: 'नालंदा का विशाल पुस्तकालय क्षेत्र ‘धर्मगंज’ कहलाता था। इसके तीन भव्य भवन थे—रत्नसागर, रत्नोदधि और रत्नरंजक, जिनमें हजारों दुर्लभ हस्तलिखित ग्रंथ सुरक्षित थे।' },
      ],
      mcqs: [
        mkMcq('c9-hi-2-q1', 'hindi', 2, 'नालंदा', '‘भारत का पुरातन विद्यापीठ : नालंदा’ के लेखक कौन हैं?', ['जयशंकर प्रसाद', 'डॉ. राजेन्द्र प्रसाद', 'हजारी प्रसाद द्विवेदी', 'दिनकर'], 1, 'यह निबंध देशरत्न डॉ. राजेन्द्र प्रसाद द्वारा लिखा गया है।'),
        mkMcq('c9-hi-2-q2', 'hindi', 2, 'नालंदा', 'नालंदा के प्रसिद्ध पुस्तकालय क्षेत्र का क्या नाम था?', ['ज्ञानकुंज', 'धर्मगंज', 'विद्याधाम', 'सरस्वती भवन'], 1, 'नालंदा के पुस्तकालय क्षेत्र को ‘धर्मगंज’ कहा जाता था।'),
        mkMcq('c9-hi-2-q3', 'hindi', 2, 'नालंदा', 'निम्न में से कौन-सा भवन नालंदा पुस्तकालय का भाग था?', ['रत्नसागर', 'राजभवन', 'नवग्रह', 'शीशमहल'], 0, 'रत्नसागर, रत्नोदधि और रत्नरंजक नालंदा पुस्तकालय के तीन मुख्य भवन थे।'),
      ],
    },
    {
      id: 'c9-hi-3',
      chapter_no: 3,
      section: 'गद्य खंड',
      chapter_name: 'Gram Geet Ka Marm',
      chapter_name_hindi: 'ग्राम गीत का मर्म',
      author_or_unit: 'लेखक: लक्ष्मीनारायण सुधांशु',
      definitions: [
        { term: 'ग्राम गीत', meaning: 'गाँव के लोक-जीवन, सुख-दुख, पर्व-त्योहार और प्रकृति से जुड़े पारंपरिक लोकगीत।' },
        { term: 'कला गीत', meaning: 'शास्त्रीय या लिखित कविता की कलात्मक परंपरा से निर्मित गीत।' },
      ],
      summary_points: [
        'ग्राम गीत मानव हृदय की स्वाभाविक, सरल और अनुभूतिपूर्ण अभिव्यक्ति होते हैं।',
        'लेखक बताते हैं कि ग्राम गीतों में जीवन का वास्तविक अनुभव, प्रेम, करुणा और प्रकृति का सजीव चित्रण मिलता है।',
        'ग्राम गीतों की रचना किसी एक व्यक्ति की प्रसिद्धि के लिए नहीं, बल्कि सामूहिक लोक-चेतना से होती है।',
      ],
      formulas_or_rules: [
        'मुख्य अंतर: ग्राम गीत में ‘भाव-प्रधानता’ होती है, जबकि कला गीत में ‘अलंकरण और शिल्प-प्रधानता’।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: 'ग्राम गीत और कला गीत में मुख्य अंतर क्या है?', answer: 'ग्राम गीत लोक-हृदय की सरल व स्वाभाविक उपज होते हैं जिनमें बनावट नहीं होती, जबकि कला गीत में भाषा की सजावट और शास्त्रीय नियमों पर अधिक बल रहता है।' },
      ],
      mcqs: [
        mkMcq('c9-hi-3-q1', 'hindi', 3, 'ग्राम गीत का मर्म', '‘ग्राम गीत का मर्म’ के लेखक कौन हैं?', ['लक्ष्मीनारायण सुधांशु', 'फणीश्वरनाथ रेणु', 'अज्ञेय', 'प्रेमचंद'], 0, 'इस निबंध के लेखक लक्ष्मीनारायण सुधांशु हैं।'),
        mkMcq('c9-hi-3-q2', 'hindi', 3, 'ग्राम गीत का मर्म', 'ग्राम गीत किसका स्वाभाविक उद्गार हैं?', ['राजनीतिक भाषण का', 'मानव हृदय की अनुभूति का', 'व्यापार का', 'विज्ञान का'], 1, 'ग्राम गीत सीधे मानव हृदय की सरल अनुभूति और लोकजीवन से जन्म लेते हैं।'),
      ],
    },
    {
      id: 'c9-hi-4',
      chapter_no: 4,
      section: 'गद्य खंड',
      chapter_name: 'Lal Pan Ki Begam',
      chapter_name_hindi: 'लाल पान की बेगम',
      author_or_unit: 'लेखक: फणीश्वरनाथ रेणु',
      definitions: [
        { term: 'आंचलिक कहानी', meaning: 'ऐसी कहानी जिसमें किसी विशेष अंचल/क्षेत्र की बोली, संस्कृति, रीति-रिवाज और जीवन का जीवंत चित्रण हो।' },
      ],
      summary_points: [
        'रेणु जी की प्रसिद्ध आंचलिक कहानी बिरजू की माँ के स्वाभिमान और गाँव के मेले की उमंग का वर्णन करती है।',
        'बिरजू के पिता द्वारा बैलगाड़ी न ला पाने पर गाँव के लोग ताने मारते हैं, जिससे बिरजू की माँ आहत होती है।',
        'अंततः बिरजू की माँ पड़ोसियों के साथ मिलकर मेले में जाने की तैयारी करती है और उसका स्वाभिमान बना रहता है।',
      ],
      formulas_or_rules: [
        'मुख्य पात्र: बिरजू की माँ (लाल पान की बेगम), बिरजू, चंपिया, जंगी की पतोहू, मखनी फुआ।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: '‘लाल पान की बेगम’ किस विधा की रचना है और इसके मुख्य पात्र कौन हैं?', answer: 'यह फणीश्वरनाथ रेणु की एक प्रसिद्ध आंचलिक कहानी है। इसके मुख्य पात्र बिरजू की माँ, बिरजू, चंपिया और बिरजू के बाप हैं।' },
      ],
      mcqs: [
        mkMcq('c9-hi-4-q1', 'hindi', 4, 'लाल पान की बेगम', '‘लाल पान की बेगम’ किस प्रकार की कहानी है?', ['वैज्ञानिक', 'आंचलिक', 'ऐतिहासिक', 'पौराणिक'], 1, 'फणीश्वरनाथ रेणु आंचलिक कथा साहित्य के प्रमुख लेखक माने जाते हैं।'),
        mkMcq('c9-hi-4-q2', 'hindi', 4, 'लाल पान की बेगम', 'गाँव के लोग किस नाच को देखने की तैयारी कर रहे थे?', ['रामलीला', 'बलरामपुर नाच', 'नौटंकी', 'कठपुतली'], 1, 'कहानी में बिरजू का परिवार और पूरा गाँव बलरामपुर नाच देखने की तैयारी करता है।'),
      ],
    },
    {
      id: 'c9-hi-5',
      chapter_no: 5,
      section: 'काव्य खंड एवं व्याकरण',
      chapter_name: 'Kavyakhand & Hindi Vyakaran',
      chapter_name_hindi: 'काव्य खंड एवं हिन्दी व्याकरण (रैदास, रहीम, संधि, समास)',
      author_or_unit: 'इकाई: पद, दोहे एवं व्याकरण नियम',
      definitions: [
        { term: 'संधि', meaning: 'दो निकटवर्ती वर्णों के मेल से होने वाले विकार (परिवर्तन) को संधि कहते हैं।' },
        { term: 'समास', meaning: 'दो या दो से अधिक शब्दों के मेल से नया संक्षिप्त सार्थक शब्द बनाने की प्रक्रिया समास है।' },
        { term: 'अलंकार', meaning: 'काव्य की शोभा बढ़ाने वाले शब्दों या अर्थों के विशेष प्रयोग को अलंकार कहते हैं।' },
      ],
      summary_points: [
        'संत रैदास के पदों में ईश्वर के प्रति अनन्य भक्ति और समतावादी दृष्टि प्रकट हुई है ("प्रभु जी तुम चंदन हम पानी")।',
        'रहीम के दोहे नीति, प्रेम, विनम्रता और व्यवहार-कौशल की शिक्षा देते हैं।',
        'रसखान और अन्य कवियों के छंदों में प्रकृति व भक्ति की मधुर अभिव्यक्ति है।',
      ],
      formulas_or_rules: [
        'संधि के 3 मुख्य भेद: स्वर संधि, व्यंजन संधि, विसर्ग संधि।',
        'समास के 6 मुख्य भेद: अव्ययीभाव, तत्पुरुष, कर्मधारय, द्विगु, द्वंद्व, बहुव्रीहि।',
        'संज्ञा के 5 भेद: व्यक्तिवाचक, जातिवाचक, द्रव्यवाचक, समूहवाचक, भाववाचक।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: 'स्वर संधि के पाँचों भेदों के नाम लिखें।', answer: 'स्वर संधि के पाँच भेद हैं: दीर्घ संधि, गुण संधि, वृद्धि संधि, यण संधि और अयादि संधि।' },
        { qNumber: 2, type: 'लघु उत्तरीय', question: 'द्विगु और द्वंद्व समास में अंतर उदाहरण सहित बताएँ।', answer: 'द्विगु समास का प्रथम पद संख्यावाचक होता है (जैसे: त्रिफला, चौराहा), जबकि द्वंद्व समास में दोनों पद प्रधान होते हैं और बीच में और/या छिपा होता है (जैसे: माता-पिता, रात-दिन)।' },
      ],
      mcqs: [
        mkMcq('c9-hi-5-q1', 'hindi', 5, 'व्याकरण एवं काव्य', '‘विद्यालय’ का सही संधि-विच्छेद क्या है?', ['विद्या + आलय', 'विद्य + आलय', 'विद्या + लय', 'विद् + आलय'], 0, 'विद्या + आलय = विद्यालय (दीर्घ स्वर संधि: आ + आ = आ)।'),
        mkMcq('c9-hi-5-q2', 'hindi', 5, 'व्याकरण एवं काव्य', '‘माता-पिता’ शब्द में कौन-सा समास है?', ['द्विगु', 'द्वंद्व', 'कर्मधारय', 'बहुव्रीहि'], 1, 'दोनों पद प्रधान होने से ‘माता-पिता’ में द्वंद्व समास है।'),
        mkMcq('c9-hi-5-q3', 'hindi', 5, 'व्याकरण एवं काव्य', '“प्रभु जी तुम चंदन हम पानी” किस कवि की पंक्ति है?', ['कबीर', 'रैदास', 'सूरदास', 'तुलसीदास'], 1, 'यह प्रसिद्ध भक्ति-पंक्ति संत कवि रैदास की है।'),
      ],
    },
  ],
};

export const sanskritClass9: Class9Subject = {
  id: 'sanskrit',
  subject_name: 'Sanskrit',
  subject_name_hindi: 'संस्कृत',
  book_title: 'पीयूषम् भाग-1 एवं व्याकरण',
  description: 'संस्कृत गद्य, पद्य, श्लोक-अर्थ, संधि, प्रत्यय, कारक एवं विभक्ति नियमों सहित संपूर्ण कक्षा 9वीं नोट्स।',
  chapters: [
    {
      id: 'c9-sk-1',
      chapter_no: 1,
      section: 'प्रथमः पाठः',
      chapter_name: 'Eeshstutih',
      chapter_name_hindi: 'ईशस्तुतिः (मङ्गलम्)',
      author_or_unit: 'उपनिषद् व वेदाधारित स्तुति',
      definitions: [
        { term: 'स्तुति', meaning: 'ईश्वर की महिमा, सद्गुण और कल्याणकारी शक्ति का स्मरण व प्रार्थना।' },
        { term: 'सत्यम्-शिवम्-सुन्दरम्', meaning: 'भारतीय संस्कृति के अनुसार सत्य, कल्याणकारी और सुंदर तत्व ही ईश्वर का स्वरूप है।' },
      ],
      summary_points: [
        'इस पाठ में वेद और उपनिषद के मंत्रों द्वारा ईश्वर से सद्बुद्धि, शांति और सन्मार्ग की प्रार्थना की गई है।',
        'ईश्वर सर्वव्यापी, निराकार और समस्त जगत का आधार है।',
        'मनुष्य को असत्य से सत्य की ओर और अंधकार से प्रकाश की ओर बढ़ने की प्रेरणा मिलती है।',
      ],
      formulas_or_rules: [
        'शब्द रूप स्मरण: अकारान्त पुल्लिंग (बालक/राम) की सप्तमी विभक्ति एकवचन = बालके/रामे।',
        'लट् लकार (वर्तमान काल): पठति, पठतः, पठन्ति (प्रथम पुरुष)।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: '‘ईशस्तुतिः’ पाठ का मुख्य उद्देश्य क्या है?', answer: '‘ईशस्तुतिः’ पाठ का मुख्य उद्देश्य सर्वशक्तिमान ईश्वर के प्रति श्रद्धा व्यक्त करना तथा ज्ञान, सत्य और विश्व-कल्याण की कामना करना है।' },
      ],
      mcqs: [
        mkMcq('c9-sk-1-q1', 'sanskrit', 1, 'ईशस्तुतिः', '‘ईशस्तुतिः’ पाठ में किसकी वंदना की गई है?', ['राजा की', 'ईश्वर (परमात्मा) की', 'नगर की', 'शत्रु की'], 1, 'ईशस्तुतिः में सृष्टि के नियामक ईश्वर की प्रार्थना की गई है।'),
        mkMcq('c9-sk-1-q2', 'sanskrit', 1, 'ईशस्तुतिः', '‘पठति’ किस लकार का रूप है?', ['लङ् लकार', 'लट् लकार', 'लृट् लकार', 'लोट् लकार'], 1, '‘पठति’ वर्तमान काल (लट् लकार), प्रथम पुरुष, एकवचन है।'),
      ],
    },
    {
      id: 'c9-sk-2',
      chapter_no: 2,
      section: 'द्वितीयः पाठः',
      chapter_name: 'Lobhavishtah Chakradharah',
      chapter_name_hindi: 'लोभाविष्टः चक्रधरः',
      author_or_unit: 'पञ्चतन्त्र आधारित कथा',
      definitions: [
        { term: 'लोभः', meaning: 'अत्यधिक लालच, जो मनुष्य के विवेक को नष्ट कर विनाश का कारण बनता है।' },
      ],
      summary_points: [
        'पञ्चतन्त्र से ली गई यह कथा चार मित्रों के माध्यम से बताती है कि संतोष ही सबसे बड़ा धन है।',
        'चक्रधर अधिक सोने-चाँदी के लोभ में आगे बढ़ता चला जाता है और अंततः भयानक दंड (मस्तक पर चक्र) भोगता है।',
        'अतः मनुष्य को विवेकपूर्वक संतोष का पालन करना चाहिए।',
      ],
      formulas_or_rules: [
        'मुख्य नीति-वाक्य: “अतिलोभो न कर्तव्यः” — अत्यधिक लोभ नहीं करना चाहिए।',
        'कथा से शिक्षा: संतोष और विवेक जीवन को सुरक्षित रखते हैं।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: 'चक्रधर को किस दोष के कारण कष्ट सहना पड़ा?', answer: 'चक्रधर को अत्यधिक लोभ (लालच) के कारण भयानक कष्ट सहना पड़ा; उसने संतोष नहीं किया।' },
      ],
      mcqs: [
        mkMcq('c9-sk-2-q1', 'sanskrit', 2, 'लोभाविष्टः चक्रधरः', '‘लोभाविष्टः चक्रधरः’ कथा किस ग्रंथ से संकलित है?', ['रामायणम्', 'पञ्चतन्त्रम्', 'महाभारतम्', 'गीता'], 1, 'यह शिक्षाप्रद कथा विष्णु शर्मा के प्रसिद्ध ग्रंथ पञ्चतन्त्र से ली गई है।'),
        mkMcq('c9-sk-2-q2', 'sanskrit', 2, 'लोभाविष्टः चक्रधरः', 'मनुष्य के विनाश का प्रमुख कारण क्या बताया गया है?', ['विद्या', 'अतिलोभ', 'धैर्य', 'दया'], 1, 'अतिलोभ विवेक को नष्ट कर देता है और संकट लाता है।'),
      ],
    },
    {
      id: 'c9-sk-3',
      chapter_no: 3,
      section: 'नीति एवं संवाद',
      chapter_name: 'Yaksha-Yudhishthira Samvadah',
      chapter_name_hindi: 'यक्ष-युधिष्ठिर-संवादः',
      author_or_unit: 'महाभारत (वनपर्व)',
      definitions: [
        { term: 'संवादः', meaning: 'दो व्यक्तियों के बीच सार्थक प्रश्नोत्तर एवं विचार-विनिमय।' },
        { term: 'प्रज्ञा / धर्म', meaning: 'सत्कर्म, कर्तव्यनिष्ठा और सत्य के मार्ग पर चलना।' },
      ],
      summary_points: [
        'महाभारत के वनपर्व से लिए गए इस प्रसंग में यक्ष, धर्मराज युधिष्ठिर से जीवन के गूढ़ प्रश्न पूछते हैं।',
        'युधिष्ठिर के अनुसार वायु से तीव्र मन है, भूमि से भारी माता है, आकाश से ऊँचा पिता है और तृण से अधिक चिंता होती है।',
        'युधिष्ठिर के धैर्य और विवेकपूर्ण उत्तरों से प्रसन्न होकर यक्ष उनके सभी भाइयों को जीवित कर देते हैं।',
      ],
      formulas_or_rules: [
        'मुख्य प्रश्नोत्तर: किंस्विद् गुरुतरं भूमेः? → माता। किंस्विद् उच्चतरं च खात्? → पिता।',
        'किंस्विद् शीघ्रतरं वातात्? → मनः।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: 'युधिष्ठिर ने भूमि से भारी और आकाश से ऊँचा किसे बताया?', answer: 'युधिष्ठिर ने भूमि से भारी ‘माता’ को और आकाश से ऊँचा ‘पिता’ को बताया।' },
      ],
      mcqs: [
        mkMcq('c9-sk-3-q1', 'sanskrit', 3, 'यक्ष-युधिष्ठिर-संवादः', 'युधिष्ठिर के अनुसार वायु से भी अधिक तीव्रगामी क्या है?', ['पक्षी', 'मन', 'जल', 'अग्नि'], 1, 'युधिष्ठिर ने उत्तर दिया: मन वायु से भी अधिक तेज चलता है।'),
        mkMcq('c9-sk-3-q2', 'sanskrit', 3, 'यक्ष-युधिष्ठिर-संवादः', '‘यक्ष-युधिष्ठिर-संवादः’ किस ग्रंथ का अंश है?', ['महाभारतम्', 'रघुवंशम्', 'कादम्बरी', 'अर्थशास्त्रम्'], 0, 'यह प्रसिद्ध संवाद महाभारत के वनपर्व से लिया गया है।'),
      ],
    },
    {
      id: 'c9-sk-4',
      chapter_no: 4,
      section: 'संस्कृत व्याकरणम्',
      chapter_name: 'Sandhi, Karak & Pratyaya',
      chapter_name_hindi: 'चत्वारो वेदाः एवं संस्कृत व्याकरण',
      author_or_unit: 'इकाई: वेद परिचय एवं व्याकरण सूत्र',
      definitions: [
        { term: 'चत्वारो वेदाः', meaning: 'चार वेद—ऋग्वेद, यजुर्वेद, सामवेद और अथर्ववेद—भारतीय ज्ञान-परंपरा के प्राचीनतम ग्रंथ हैं।' },
        { term: 'कारक', meaning: 'क्रिया के साथ जिसका सीधा संबंध हो, उसे कारक कहते हैं।' },
      ],
      summary_points: [
        'ऋग्वेद सबसे प्राचीन वेद है जिसमें देवताओं की स्तुतियाँ संकलित हैं।',
        'सामवेद संगीत से, यजुर्वेद यज्ञ-विधि से और अथर्ववेद लोक-जीवन, आयुर्वेद व विज्ञान से संबंधित है।',
        'व्याकरण में कारक-विभक्ति और संधि के नियम शुद्ध संस्कृत वाक्य निर्माण में सहायक होते हैं।',
      ],
      formulas_or_rules: [
        'विभक्ति सूत्र: कर्ता ने (प्रथमा), कर्म को (द्वितीया), करण से (तृतीया), सम्प्रदान के लिए (चतुर्थी), अपादान से अलग (पञ्चमी), अधिकरण में/पर (सप्तमी)।',
        'प्रत्यय उदाहरण: पठ् + क्त्वा = पठित्वा (पढ़कर); गम् + तुमुन् = गन्तुम् (जाने के लिए)।',
      ],
      qa: [
        { qNumber: 1, type: 'लघु उत्तरीय', question: 'चारों वेदों के नाम और उनकी प्रमुख विषय-वस्तु लिखें।', answer: 'ऋग्वेद (स्तुति-मन्त्र), यजुर्वेद (यज्ञ-कर्मकाण्ड), सामवेद (गायन-संगीत) और अथर्ववेद (चिकित्सा, विज्ञान एवं लोक-कल्याण)।' },
      ],
      mcqs: [
        mkMcq('c9-sk-4-q1', 'sanskrit', 4, 'वेद एवं व्याकरण', 'भारतीय संगीत की उत्पत्ति किस वेद से मानी जाती है?', ['ऋग्वेद', 'सामवेद', 'यजुर्वेद', 'अथर्ववेद'], 1, 'सामवेद गान और संगीत कला से संबंधित प्रमुख वेद है।'),
        mkMcq('c9-sk-4-q2', 'sanskrit', 4, 'वेद एवं व्याकरण', '‘पठ् + क्त्वा’ के योग से कौन-सा शब्द बनता है?', ['पठति', 'पठित्वा', 'पठितुम्', 'पाठः'], 1, 'क्त्वा प्रत्यय जुड़ने पर ‘पठित्वा’ (पढ़कर) बनता है।'),
      ],
    },
  ],
};

export const englishClass9: Class9Subject = {
  id: 'english',
  subject_name: 'English',
  subject_name_hindi: 'अंग्रेज़ी (English)',
  book_title: 'Panorama Part-1 & Grammar',
  description: 'A-to-Z Bihar Board Class 9th Prose, Poetry, and English Grammar rules, Q&A, and objective practice.',
  chapters: [
    {
      id: 'c9-en-1',
      chapter_no: 1,
      section: 'Prose',
      chapter_name: 'Dharam Juddha',
      chapter_name_hindi: 'Dharam Juddha (Arjun Dev Charan)',
      author_or_unit: 'Author: Arjun Dev Charan',
      definitions: [
        { term: 'Dharam Juddha', meaning: 'A moral struggle or battle for righteousness and truth.' },
        { term: 'Padma', meaning: 'The young, fearless girl who questions society about the true identity of women.' },
      ],
      summary_points: [
        'Padma is an educated girl who asks her parents what defines a woman’s identity—her character, education, or marriage.',
        'Her parents represent traditional beliefs while Padma stands for dignity, self-respect, and equality.',
        'The play emphasizes that a woman has her own independent identity beyond social customs.',
      ],
      formulas_or_rules: [
        'Theme: Women’s dignity, equality, and questioning blind traditions.',
        'Character trait: Padma is bold, thoughtful, and outspoken.',
      ],
      qa: [
        { qNumber: 1, type: 'Short Answer', question: 'What is the central theme of "Dharam Juddha"?', answer: 'The play questions traditional views about women and argues that a woman’s true identity comes from her individuality, education, and self-respect—not merely from marriage.' },
      ],
      mcqs: [
        mkMcq('c9-en-1-q1', 'english', 1, 'Dharam Juddha', 'Who is the author of the play "Dharam Juddha"?', ['Arjun Dev Charan', 'Premchand', 'R.K. Narayan', 'Ruskin Bond'], 0, 'Arjun Dev Charan wrote the play "Dharam Juddha".'),
        mkMcq('c9-en-1-q2', 'english', 1, 'Dharam Juddha', 'Who is the central young girl character in "Dharam Juddha"?', ['Radha', 'Padma', 'Meera', 'Sita'], 1, 'Padma is the young girl who challenges her parents with sharp questions.'),
      ],
    },
    {
      id: 'c9-en-2',
      chapter_no: 2,
      section: 'Prose',
      chapter_name: 'Too Many People Too Few Trees',
      chapter_name_hindi: 'Too Many People, Too Few Trees',
      author_or_unit: 'Author: Moti Nissani',
      definitions: [
        { term: 'Deforestation', meaning: 'Large-scale cutting down of trees and clearing of forests.' },
        { term: 'Overpopulation', meaning: 'Excessive growth of population putting pressure on land, water, and food.' },
      ],
      summary_points: [
        'Moti Nissani highlights the twin global crises of rapid population growth and shrinking forests.',
        'Cutting trees leads to soil erosion, floods, loss of wildlife, and climate imbalance.',
        'Awareness, family planning, education, and tree plantation are essential solutions.',
      ],
      formulas_or_rules: [
        'Key cause-effect chain: More population → more demand for land/wood → deforestation → floods & global warming.',
      ],
      qa: [
        { qNumber: 1, type: 'Short Answer', question: 'What are the two major problems discussed by Moti Nissani?', answer: 'The essay discusses rapid population growth (overpopulation) and widespread deforestation, explaining how both threaten nature and human survival.' },
      ],
      mcqs: [
        mkMcq('c9-en-2-q1', 'english', 2, 'Too Many People', 'Who wrote "Too Many People, Too Few Trees"?', ['Moti Nissani', 'C. Rajagopalachari', 'William Wordsworth', 'O. Henry'], 0, 'Moti Nissani is the author of this environmental essay.'),
        mkMcq('c9-en-2-q2', 'english', 2, 'Too Many People', 'Deforestation mainly increases the risk of:', ['More rainfall balance', 'Soil erosion and floods', 'Forest growth', 'Fresh air'], 1, 'Without tree roots to hold soil, rainwater washes soil away and causes floods.'),
      ],
    },
    {
      id: 'c9-en-3',
      chapter_no: 3,
      section: 'Prose & Inspiration',
      chapter_name: 'The Shehnai of Bismillah Khan',
      chapter_name_hindi: 'The Shehnai of Bismillah Khan (Kathmandu & Heritage)',
      author_or_unit: 'Cultural Heritage Unit',
      definitions: [
        { term: 'Shehnai', meaning: 'A traditional Indian wind instrument improved and popularized on the classical stage by Ustad Bismillah Khan.' },
      ],
      summary_points: [
        'Ustad Bismillah Khan was born in Dumraon, Bihar, and brought international fame to the Shehnai.',
        'He played the Shehnai at the Red Fort on India’s Independence Day (15 August 1947).',
        'He was awarded the Bharat Ratna for his lifelong devotion to classical music and national unity.',
      ],
      formulas_or_rules: [
        'Fact recall: Birthplace of Bismillah Khan → Dumraon (Bihar). Highest civilian honour → Bharat Ratna.',
      ],
      qa: [
        { qNumber: 1, type: 'Short Answer', question: 'Where was Ustad Bismillah Khan born and why is he remembered?', answer: 'He was born in Dumraon, Bihar. He is remembered as a legendary maestro who elevated the Shehnai to the world classical music stage and received the Bharat Ratna.' },
      ],
      mcqs: [
        mkMcq('c9-en-3-q1', 'english', 3, 'Bismillah Khan', 'Ustad Bismillah Khan was born in which town of Bihar?', ['Patna', 'Dumraon', 'Gaya', 'Bhagalpur'], 1, 'Bismillah Khan was born on 21 March 1916 in Dumraon, Bihar.'),
        mkMcq('c9-en-3-q2', 'english', 3, 'Bismillah Khan', 'Which musical instrument did Bismillah Khan master?', ['Tabla', 'Flute', 'Shehnai', 'Sitar'], 2, 'He mastered the Shehnai and made it world-famous.'),
      ],
    },
    {
      id: 'c9-en-4',
      chapter_no: 4,
      section: 'English Grammar',
      chapter_name: 'Tense, Voice & Prepositions',
      chapter_name_hindi: 'English Grammar (Tense, Active-Passive, Prepositions)',
      author_or_unit: 'Grammar Rules & Practice',
      definitions: [
        { term: 'Tense', meaning: 'Form of a verb that indicates the time (Past, Present, Future) and state of an action.' },
        { term: 'Active / Passive Voice', meaning: 'In Active voice the subject performs the action; in Passive voice the object becomes the focus.' },
        { term: 'Preposition', meaning: 'A word placed before a noun/pronoun showing time, place, or direction (in, on, at, under, between).' },
      ],
      summary_points: [
        'Present Indefinite uses V1 (adds s/es for third-person singular he/she/it).',
        'Passive voice always uses the past participle (V3) with a suitable form of “be”.',
        'Use “at” for exact time (at 7 PM), “on” for days/dates (on Monday), and “in” for months/years (in 2025).',
      ],
      formulas_or_rules: [
        'Simple Present: Subject + V1(s/es) + Object.',
        'Present Continuous: Subject + is/am/are + V1-ing + Object.',
        'Passive (Simple Present): Object + is/am/are + V3 + by + Subject.',
        'Passive (Simple Past): Object + was/were + V3 + by + Subject.',
      ],
      qa: [
        { qNumber: 1, type: 'Grammar Practice', question: 'Change into Passive Voice: "Ram writes a letter."', answer: 'A letter is written by Ram.' },
        { qNumber: 2, type: 'Grammar Practice', question: 'Fill in the blank: "She will arrive ___ Monday ___ 5 PM."', answer: 'on, at ("on" is used for days and "at" for exact clock time).' },
      ],
      mcqs: [
        mkMcq('c9-en-4-q1', 'english', 4, 'Grammar', 'Choose the correct Passive Voice of "He plays cricket."', ['Cricket played by him.', 'Cricket is played by him.', 'Cricket was played by him.', 'Cricket is playing by him.'], 1, 'Simple Present Passive structure: Object + is/am/are + V3 + by + Subject.'),
        mkMcq('c9-en-4-q2', 'english', 4, 'Grammar', 'Fill in the blank: "He goes to school ___ 8 o’clock."', ['in', 'on', 'at', 'by'], 2, 'The preposition "at" is used for a specific clock time.'),
      ],
    },
  ],
};
