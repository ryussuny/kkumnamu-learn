/* 영어 회화 4코스 — 상황 대화 자료 (순수 데이터)
   course: { id, name, sub, topics:[ { id, ko(주제), en(영어 제목), lines:[ [영어, 한국어, g?] ... ] } ] }
   lines 는 A, B 가 번갈아 말한다(0번째 = A). g=1 은 "고맙습니다·반가워요" 같은 흔한 인사말이라
   '말 고르기'의 오답 보기로는 쓰지 않는다(여러 대화에 다 맞을 수 있어서). 새 문장을 더할 때는 scripts/check-convo.js 를 돌려 확인한다. */
(function (g) {
  var KN = g.KN = g.KN || {};
  KN.convo = { courses: [

    /* ============ 1. 초등 회화 ============ */
    { id: 'kid', name: '초등 회화', sub: '학교·가족·놀이 짧은 대화', topics: [
      { id: 'greet', ko: '처음 만났을 때', en: 'Nice to meet you', lines: [
        ["Hi! My name is Mina.", "안녕! 내 이름은 미나야."],
        ["Hi, Mina. I'm Tom.", "안녕, 미나. 나는 톰이야."],
        ["Nice to meet you.", "만나서 반가워.", 1],
        ["Nice to meet you, too.", "나도 만나서 반가워.", 1],
        ["How old are you?", "너는 몇 살이니?"],
        ["I'm ten years old.", "나는 열 살이야."] ] },
      { id: 'feel', ko: '기분 묻기', en: 'How are you today?', lines: [
        ["How are you today?", "오늘 기분 어때?", 0, "feel"],
        ["I'm sad.", "나는 슬퍼.", 0, "feel"],
        ["What's wrong?", "무슨 일이야?", 0, "feel"],
        ["I lost my pencil case.", "필통을 잃어버렸어.", 0, "feel"],
        ["Let's look for it together.", "같이 찾아보자."],
        ["Thank you.", "고마워.", 1] ] },
      { id: 'family', ko: '가족 소개', en: 'My family', lines: [
        ["Who is this in the photo?", "사진 속 이 사람은 누구야?"],
        ["This is my grandmother.", "우리 할머니야."],
        ["She looks kind.", "친절해 보여."],
        ["She is. She lives with us.", "맞아. 우리랑 같이 살아."],
        ["Do you have any brothers or sisters?", "형제나 자매가 있니?"],
        ["Yes, I have a little sister.", "응, 여동생이 한 명 있어."] ] },
      { id: 'lunch', ko: '점심 메뉴 고르기', en: 'What do you want for lunch?', lines: [
        ["What do you want for lunch?", "점심으로 뭐 먹고 싶니?"],
        ["I want pizza.", "나는 피자가 먹고 싶어."],
        ["I don't like pizza.", "나는 피자를 안 좋아해."],
        ["Then how about noodles?", "그럼 국수는 어때?"],
        ["Great idea! I love noodles.", "좋은 생각이야! 나는 국수를 아주 좋아해."],
        ["Let's go to the cafeteria.", "구내식당에 가자."] ] },
      { id: 'supplies', ko: '학용품 빌리기', en: 'Can I borrow your eraser?', lines: [
        ["Do you have a ruler?", "자 있니?"],
        ["Yes, I do. Here you are.", "응, 있어. 여기 있어."],
        ["Can I borrow your eraser, too?", "네 지우개도 빌려도 될까?"],
        ["Sure. But please give it back.", "그럼. 하지만 꼭 돌려줘."],
        ["I will.", "그럴게."],
        ["The bell is ringing. Let's go.", "종이 울려. 가자."] ] },
      { id: 'late', ko: '학교에 늦었을 때', en: 'I am late for school', lines: [
        ["What time is it?", "몇 시야?"],
        ["It's seven thirty.", "일곱 시 반이야."],
        ["Oh no! I'm late for school.", "이런! 학교에 늦었어.", 0, "feel"],
        ["Don't worry. The bus is still here.", "걱정 마. 버스가 아직 여기 있어."],
        ["Let's run!", "뛰자!"],
        ["Okay, hurry up!", "그래, 서둘러!"] ] },
      { id: 'weather', ko: '날씨 이야기', en: "What's the weather like?", lines: [
        ["What's the weather like today?", "오늘 날씨가 어때?"],
        ["It's raining.", "비가 오고 있어."],
        ["Do I need an umbrella?", "우산이 필요할까?"],
        ["Yes, take a yellow one.", "응, 노란 걸 가져가."],
        ["Okay. I don't want to get wet.", "알았어. 나는 젖고 싶지 않아."],
        ["Have a good day at school.", "학교에서 좋은 하루 보내.", 1] ] },
      { id: 'pets', ko: '동물 이야기', en: 'Do you like animals?', lines: [
        ["Do you like animals?", "동물을 좋아하니?"],
        ["Yes, I love dogs.", "응, 나는 강아지를 정말 좋아해."],
        ["Do you have a dog?", "강아지를 키우니?"],
        ["No, I have a cat. Her name is Nabi.", "아니, 고양이를 키워. 이름은 나비야."],
        ["Cute! How old is she?", "귀엽다! 몇 살이야?"],
        ["She is two years old.", "두 살이야."] ] },
      { id: 'birthday', ko: '생일 파티', en: 'Happy birthday!', lines: [
        ["Happy birthday, Jisu!", "생일 축하해, 지수야!", 1],
        ["Thank you! Please come in.", "고마워! 들어와."],
        ["This is a present for you.", "이건 너를 위한 선물이야."],
        ["Wow, a robot! I love it.", "와, 로봇이다! 정말 마음에 들어."],
        ["Let's sing the birthday song.", "생일 노래를 부르자."],
        ["Okay. Let's make a wish first.", "좋아. 먼저 소원을 빌자."] ] },
      { id: 'play', ko: '같이 놀자', en: 'Do you want to play with me?', lines: [
        ["Do you want to play with me?", "나랑 같이 놀래?"],
        ["Sure. What should we play?", "좋아. 뭐 하고 놀까?"],
        ["Let's play hide-and-seek.", "숨바꼭질하자."],
        ["I'll count to twenty.", "내가 스무 번까지 셀게."],
        ["Don't look!", "보지 마!"],
        ["I won't. Here I come!", "안 그럴게. 찾으러 간다!"] ] },
      { id: 'shop', ko: '가게에서 물건 사기', en: 'How much is this?', lines: [
        ["How much is this notebook?", "이 공책은 얼마예요?"],
        ["It's two dollars.", "2달러예요."],
        ["I'll take two, please.", "두 개 주세요."],
        ["That's four dollars.", "4달러예요."],
        ["Here you are.", "여기 있어요.", 1],
        ["Thank you. Have a nice day!", "감사합니다. 좋은 하루 보내세요!", 1] ] },
      { id: 'sick', ko: '몸이 아플 때', en: "What's the matter?", lines: [
        ["What's the matter?", "무슨 일이니?", 0, "feel"],
        ["I have a stomachache.", "배가 아파요.", 0, "feel"],
        ["Did you eat too much ice cream?", "아이스크림을 너무 많이 먹었니?"],
        ["Yes, I did.", "네, 그랬어요."],
        ["Drink some warm water and rest.", "따뜻한 물을 마시고 쉬렴."],
        ["Okay. I will lie down.", "알겠어요. 누워 있을게요."] ] }
    ] },

    /* ============ 2. 중고등 회화 ============ */
    { id: 'teen', name: '중고등 회화', sub: '학교생활·친구·여행 대화', topics: [
      { id: 'newkid', ko: '전학 온 친구에게', en: 'You are new here, right?', lines: [
        ["Hi, you're new here, right?", "안녕, 너 여기 새로 왔지?"],
        ["Yes. I just transferred from Busan.", "응. 부산에서 막 전학 왔어."],
        ["Welcome! I'm Jun. What's your name?", "환영해! 나는 준이야. 이름이 뭐야?"],
        ["I'm Sora. Could you show me around?", "나는 소라야. 학교 구경 좀 시켜 줄래?"],
        ["Of course. Let's start with the library.", "물론이지. 도서관부터 가 보자."],
        ["That would be great.", "그러면 정말 좋겠다.", 1] ] },
      { id: 'test', ko: '시험 걱정', en: 'Are you ready for the test?', lines: [
        ["Are you ready for the math test?", "수학 시험 준비됐어?"],
        ["Not really. I couldn't sleep well last night.", "별로. 어젯밤에 잠을 잘 못 잤어.", 0, "feel"],
        ["Why not?", "왜?"],
        ["I kept thinking about the test.", "계속 시험 생각만 났어.", 0, "feel"],
        ["Take a deep breath. You studied hard.", "심호흡해 봐. 너 열심히 공부했잖아."],
        ["I hope I do well.", "잘 봤으면 좋겠다."] ] },
      { id: 'club', ko: '동아리 고르기', en: 'Which club will you join?', lines: [
        ["Which club are you going to join?", "어느 동아리에 들어갈 거야?"],
        ["I'm thinking about the photography club.", "사진 동아리를 생각 중이야."],
        ["Really? I'm in the art club.", "정말? 나는 미술 동아리야."],
        ["What do you do there?", "거기서 뭘 해?"],
        ["We draw and hold an exhibition every semester.", "그림을 그리고 학기마다 전시회를 열어."],
        ["Sounds fun. Can I visit this Friday?", "재미있겠다. 이번 금요일에 가 봐도 될까?"] ] },
      { id: 'directions', ko: '길 묻기', en: 'How do I get to the terminal?', lines: [
        ["Excuse me. How do I get to the bus terminal?", "실례합니다. 버스 터미널에 어떻게 가나요?"],
        ["Go straight for two blocks and turn left.", "두 블록 곧장 가서 왼쪽으로 도세요."],
        ["Is it far from here?", "여기서 먼가요?"],
        ["No, it's about a five-minute walk.", "아니요, 걸어서 5분쯤 걸려요."],
        ["Thank you so much.", "정말 감사합니다.", 1],
        ["No problem.", "천만에요.", 1] ] },
      { id: 'movie', ko: '영화 약속', en: 'Do you want to see a movie?', lines: [
        ["Do you want to see a movie this weekend?", "이번 주말에 영화 볼래?"],
        ["Sure. Which one do you want to see?", "좋아. 어떤 영화가 보고 싶어?"],
        ["The new science fiction movie.", "새로 나온 공상 과학 영화."],
        ["What time does it start on Saturday?", "토요일에 몇 시에 시작해?"],
        ["There's a show at two o'clock.", "두 시에 상영이 있어."],
        ["Perfect. Let's meet in front of the theater at 1:30.", "좋아. 1시 30분에 극장 앞에서 만나자."] ] },
      { id: 'project', ko: '모둠 과제', en: 'Have you finished the project?', lines: [
        ["Have you finished the science project?", "과학 프로젝트 끝냈어?"],
        ["Almost. I still need to make the poster.", "거의. 아직 포스터를 만들어야 해."],
        ["I can help you with that.", "그건 내가 도와줄 수 있어."],
        ["Really? I'd really appreciate it.", "정말? 그렇게 해 주면 정말 고맙겠어."],
        ["Let's work on it at my house tomorrow.", "내일 우리 집에서 같이 하자."],
        ["Okay. I'll bring the markers.", "좋아. 내가 매직펜을 가져갈게."] ] },
      { id: 'phone', ko: '휴대폰 오래 볼 때', en: 'You have been on your phone', lines: [
        ["You've been on your phone for two hours.", "너 두 시간째 휴대폰만 보고 있어."],
        ["Oh, I didn't notice the time.", "아, 시간 가는 줄 몰랐어."],
        ["Don't you have homework to do?", "해야 할 숙제 없니?"],
        ["I do. I'll turn it off now.", "있어. 지금 끌게."],
        ["Why don't we study together for an hour?", "한 시간 같이 공부하는 게 어때?"],
        ["Good idea. I'll focus better with you.", "좋은 생각이야. 너랑 하면 더 집중이 잘 될 거야."] ] },
      { id: 'sorry', ko: '사과하고 화해하기', en: "I'm sorry I was late", lines: [
        ["I'm sorry I was late yesterday.", "어제 늦어서 미안해."],
        ["It's okay, but I waited for thirty minutes.", "괜찮아, 그런데 삼십 분이나 기다렸어."],
        ["My bus broke down on the way.", "오는 길에 버스가 고장 났어."],
        ["Oh, I didn't know that.", "아, 그건 몰랐네."],
        ["I should have called you.", "너한테 전화했어야 했는데."],
        ["Don't worry about it. Let's get some ice cream.", "신경 쓰지 마. 아이스크림이나 먹으러 가자."] ] },
      { id: 'dream', ko: '장래희망', en: 'What do you want to be?', lines: [
        ["What do you want to be in the future?", "너는 장래에 뭐가 되고 싶어?"],
        ["I want to be a doctor.", "나는 의사가 되고 싶어."],
        ["Why do you want that?", "왜 그렇게 되고 싶은데?"],
        ["I want to help sick people.", "아픈 사람들을 돕고 싶어."],
        ["You'll need to study hard for that.", "그러려면 열심히 공부해야 할 거야."],
        ["I know. That's why I joined a study group.", "알아. 그래서 스터디 그룹에 들었어."] ] },
      { id: 'clothes', ko: '옷 가게', en: 'Can I try this on?', lines: [
        ["Can I try this jacket on?", "이 재킷 입어 봐도 될까요?"],
        ["Sure. The fitting room is over there.", "그럼요. 탈의실은 저쪽이에요."],
        ["It's a little too big. Do you have a smaller size?", "조금 커요. 더 작은 사이즈 있나요?"],
        ["Let me check. Here's a small.", "확인해 볼게요. 여기 스몰 사이즈예요."],
        ["This fits perfectly. How much is it?", "딱 맞네요. 얼마예요?"],
        ["It's forty dollars.", "40달러예요."] ] },
      { id: 'trip', ko: '수학여행 계획', en: 'Where is our school trip?', lines: [
        ["Where is our school trip this year?", "올해 수학여행은 어디야?"],
        ["We're going to Jeju Island for three days.", "제주도로 사흘 동안 가."],
        ["Can we swim in the sea?", "바다에서 수영할 수 있어?"],
        ["It depends on the weather.", "날씨에 따라 달라."],
        ["I hope it's sunny.", "맑았으면 좋겠다."],
        ["Me too. Don't forget your sunscreen.", "나도. 선크림 잊지 마."] ] },
      { id: 'health', ko: '건강과 운동', en: 'You look tired', lines: [
        ["You look tired. Are you okay?", "피곤해 보여. 괜찮아?", 0, "feel"],
        ["I stayed up late playing games.", "게임하느라 늦게까지 안 잤어.", 0, "feel"],
        ["You should go to bed earlier.", "더 일찍 자야 해."],
        ["You're right. I'll start exercising, too.", "맞아. 운동도 시작할 거야."],
        ["Great. Let's jog in the park every morning.", "좋아. 매일 아침 공원에서 조깅하자."],
        ["Deal! But you have to wake me up.", "좋아! 하지만 네가 나를 깨워 줘야 해."] ] }
    ] },

    /* ============ 3. 일상생활 회화 ============ */
    { id: 'life', name: '일상생활 회화', sub: '카페·병원·여행 등 생활 대화', topics: [
      { id: 'cafe', ko: '카페에서 주문', en: 'Ordering at a cafe', lines: [
        ["Hi. What can I get for you?", "안녕하세요. 뭐 드릴까요?"],
        ["A medium iced latte, please.", "아이스 라테 미디엄 사이즈로 주세요."],
        ["Would you like anything to eat?", "드실 것도 필요하세요?"],
        ["Yes, one blueberry muffin.", "네, 블루베리 머핀 하나요."],
        ["For here or to go?", "여기서 드시나요, 포장해 가시나요?"],
        ["To go, please.", "포장해 주세요."] ] },
      { id: 'restaurant', ko: '식당에서', en: 'At a restaurant', lines: [
        ["Table for two, please.", "두 명 자리 부탁합니다."],
        ["Right this way. Here are your menus.", "이쪽으로 오세요. 메뉴판 여기 있습니다."],
        ["What do you recommend?", "추천해 주실 만한 게 뭔가요?"],
        ["Our grilled salmon is very popular.", "저희 연어 구이가 아주 인기가 많아요."],
        ["I'll have that. And a glass of water, please.", "그걸로 할게요. 그리고 물 한 잔 주세요."],
        ["Certainly. I'll be right back.", "알겠습니다. 곧 돌아오겠습니다."] ] },
      { id: 'taxi', ko: '택시 타기', en: 'Taking a taxi', lines: [
        ["Where to, ma'am?", "어디로 모실까요, 손님?"],
        ["To the Grand Hotel, please.", "그랜드 호텔로 가 주세요."],
        ["Sure. It should take about twenty minutes.", "네. 이십 분쯤 걸릴 거예요."],
        ["Could you turn on the air conditioner?", "에어컨 좀 켜 주시겠어요?"],
        ["No problem.", "문제없어요.", 1],
        ["Please stop here. How much is it?", "여기서 세워 주세요. 얼마예요?"] ] },
      { id: 'hotel', ko: '호텔 체크인', en: 'Checking in at a hotel', lines: [
        ["Hello. I have a reservation under Kim.", "안녕하세요. 김 이름으로 예약했어요."],
        ["Let me check. Yes, a single room for two nights.", "확인해 볼게요. 네, 일 인실에 이 박이네요."],
        ["Is breakfast included?", "아침 식사가 포함되어 있나요?"],
        ["Yes, from seven to ten in the restaurant.", "네, 식당에서 7시부터 10시까지입니다."],
        ["Could I have a late checkout tomorrow?", "내일 늦게 체크아웃해도 될까요?"],
        ["I can give you until twelve thirty.", "12시 30분까지 해 드릴 수 있습니다."] ] },
      { id: 'airport', ko: '공항에서', en: 'At the airport', lines: [
        ["May I see your passport, please?", "여권을 보여 주시겠어요?"],
        ["Here you are.", "여기 있습니다.", 1],
        ["Do you have any bags to check in?", "부칠 짐이 있으신가요?"],
        ["Yes, just this one suitcase.", "네, 이 여행 가방 하나뿐이에요."],
        ["Here is your boarding pass. Your gate is number twelve.", "탑승권입니다. 탑승구는 12번이에요."],
        ["What time does boarding start?", "탑승은 몇 시에 시작하나요?"] ] },
      { id: 'doctor', ko: '병원에서', en: 'At the doctor', lines: [
        ["What seems to be the problem?", "어디가 불편하세요?", 0, "feel"],
        ["I've had a sore throat and a cough since Monday.", "월요일부터 목이 아프고 기침이 나요.", 0, "feel"],
        ["Do you have a fever?", "열은 있나요?"],
        ["A little. It was thirty-eight degrees Celsius this morning.", "조금요. 오늘 아침엔 섭씨 38도였어요."],
        ["I'll prescribe some medicine. Take it after meals.", "약을 처방해 드릴게요. 식사 후에 드세요."],
        ["How many times a day?", "하루에 몇 번 먹나요?"] ] },
      { id: 'pharmacy', ko: '약국에서', en: 'At the pharmacy', lines: [
        ["Do you have anything for a headache?", "두통에 먹을 약 있나요?"],
        ["Yes. Do you have any allergies?", "네. 알레르기가 있으신가요?"],
        ["No, none.", "아니요, 없어요."],
        ["Take one tablet every six hours.", "여섯 시간마다 한 알씩 드세요."],
        ["Can I take it on an empty stomach?", "빈속에 먹어도 되나요?"],
        ["It's better to eat something first.", "먼저 뭔가 먹는 게 좋아요."] ] },
      { id: 'bank', ko: '은행에서 환전', en: 'Exchanging money', lines: [
        ["I'd like to exchange some dollars for won.", "달러를 원화로 바꾸고 싶어요."],
        ["How much would you like to exchange?", "얼마를 바꾸시겠어요?"],
        ["Five hundred dollars. What's today's rate?", "500달러요. 오늘 환율이 어떻게 되나요?"],
        ["It's one thousand three hundred won per dollar.", "1달러에 1,300원입니다."],
        ["Okay. Could I get that in small bills?", "좋아요. 작은 단위 지폐로 받을 수 있을까요?"],
        ["Certainly. Please fill out this form.", "물론이죠. 이 양식을 작성해 주세요."] ] },
      { id: 'call', ko: '전화 통화', en: 'On the phone', lines: [
        ["Hello, may I speak to Mr. Park?", "여보세요, 박 선생님과 통화할 수 있을까요?"],
        ["I'm sorry, he's in a meeting right now.", "죄송합니다, 지금 회의 중이십니다."],
        ["Could you ask him to call me back?", "저에게 전화해 달라고 전해 주시겠어요?"],
        ["Of course. May I have your number?", "물론이죠. 전화번호를 알려 주시겠어요?"],
        ["It's 010-0000-0000.", "010-0000-0000이에요."],
        ["Got it. I'll give him the message.", "알겠습니다. 메시지를 전해 드릴게요."] ] },
      { id: 'return', ko: '물건 반품하기', en: 'Returning an item', lines: [
        ["I'd like to return this sweater.", "이 스웨터를 반품하고 싶어요."],
        ["Is there a problem with it?", "무슨 문제가 있나요?"],
        ["It's too small. Here is the receipt.", "너무 작아요. 영수증 여기 있어요."],
        ["I can give you a refund or an exchange.", "환불이나 교환을 해 드릴 수 있어요."],
        ["A refund, please.", "환불해 주세요."],
        ["Okay. It will go back to your card.", "알겠습니다. 카드로 돌려드릴게요."] ] },
      { id: 'neighbor', ko: '새 이웃과 인사', en: 'Meeting a neighbor', lines: [
        ["Hi, I just moved into apartment 302.", "안녕하세요, 302호로 막 이사 왔어요."],
        ["Welcome to the building! I'm Helen from 301.", "이 건물에 오신 걸 환영해요! 저는 301호 헬렌이에요."],
        ["Nice to meet you. Is there a grocery store nearby?", "만나서 반가워요. 근처에 식료품점이 있나요?"],
        ["Yes, there's one around the corner.", "네, 모퉁이를 돌면 하나 있어요."],
        ["Good to know. Thanks for the tip.", "알아 두면 좋겠네요. 알려 줘서 고마워요."],
        ["Let me know if you need anything.", "필요한 게 있으면 말씀하세요."] ] },
      { id: 'subway', ko: '지하철 타기', en: 'Taking the subway', lines: [
        ["Excuse me, which train goes to City Hall?", "실례합니다, 시청에 가려면 어느 열차를 타야 하나요?"],
        ["Take the green line and get off at the third stop.", "초록색 노선을 타고 세 번째 역에서 내리세요."],
        ["Do I need to change trains?", "갈아타야 하나요?"],
        ["No, it's a direct line.", "아니요, 직통이에요."],
        ["How often do the trains come?", "열차는 얼마나 자주 오나요?"],
        ["Every five minutes or so.", "오 분쯤마다요."] ] }
    ] },

    /* ============ 4. 엄마들을 위한 회화 ============ */
    { id: 'mom', name: '엄마들을 위한 회화', sub: '학교·소아과·놀이터 등 육아 상황', topics: [
      { id: 'teacher', ko: '담임 선생님과 첫 인사', en: "I'm Soyeon's mother", lines: [
        ["Hello, I'm Soyeon's mother.", "안녕하세요, 소연이 엄마예요."],
        ["Nice to meet you. Soyeon is a very kind student.", "만나서 반갑습니다. 소연이는 아주 착한 학생이에요."],
        ["How is she doing in class?", "수업 시간에는 어떻게 지내고 있나요?"],
        ["She participates well and loves reading.", "참여도 잘 하고 책 읽기를 좋아해요."],
        ["Is there anything I should help her with at home?", "집에서 제가 도와줘야 할 게 있을까요?"],
        ["Reading together for twenty minutes a day would help.", "하루 20분씩 같이 책을 읽어 주면 도움이 될 거예요."] ] },
      { id: 'pediatric', ko: '소아과에서', en: 'At the pediatrician', lines: [
        ["My son has had a fever since last night.", "아들이 어젯밤부터 열이 나요.", 0, "feel"],
        ["How high is it?", "몇 도예요?"],
        ["It was thirty-nine degrees Celsius at midnight.", "자정에 섭씨 39도였어요."],
        ["Has he been eating and drinking?", "먹고 마시기는 하나요?"],
        ["He drinks water, but he won't eat.", "물은 마시는데 먹으려고 하지 않아요."],
        ["Let me examine him. Please open your mouth, sweetie.", "진찰해 볼게요. 아가야, 입을 벌려 보렴."] ] },
      { id: 'playground', ko: '놀이터에서 만난 엄마', en: 'At the playground', lines: [
        ["Your daughter is so cute. How old is she?", "따님이 정말 귀엽네요. 몇 살이에요?"],
        ["She's three. And your little one?", "세 살이에요. 아이는요?"],
        ["He's two and a half.", "두 살 반이에요."],
        ["They seem to be getting along well.", "둘이 잘 노는 것 같아요."],
        ["Would you like to set up a playdate sometime?", "언제 한번 같이 놀 시간을 잡아 볼까요?"],
        ["I'd love to. Let's exchange numbers.", "좋아요. 전화번호를 교환해요."] ] },
      { id: 'invite', ko: '생일 파티 초대', en: 'A birthday party invitation', lines: [
        ["We're having a birthday party for Eun-ho next Saturday.", "다음 주 토요일에 은호 생일 파티를 해요."],
        ["That sounds lovely. What time does it start?", "멋지네요. 몇 시에 시작해요?"],
        ["It starts at two o'clock at our house.", "우리 집에서 두 시에 시작해요."],
        ["My daughter is allergic to peanuts. Is that okay?", "우리 딸이 땅콩 알레르기가 있어요. 괜찮을까요?"],
        ["No problem. I'll make sure there are no nuts.", "문제없어요. 견과류가 들어가지 않게 할게요."],
        ["That's very kind of you. We'll be there.", "정말 친절하시네요. 꼭 갈게요."] ] },
      { id: 'conference', ko: '학부모 상담', en: 'A parent-teacher conference', lines: [
        ["Thank you for coming in today.", "오늘 와 주셔서 감사합니다.", 1],
        ["Thank you for meeting with me. How is my son doing in math?", "만나 주셔서 감사합니다. 우리 아들 수학은 어떤가요?"],
        ["He's improving, but he needs more practice with fractions.", "나아지고 있지만 분수는 더 연습이 필요해요."],
        ["What can I do at home?", "집에서는 어떻게 하면 될까요?"],
        ["Try short daily practice instead of long sessions.", "길게 하기보다 매일 조금씩 연습하게 해 보세요."],
        ["I'll do that. Thank you for your advice.", "그렇게 할게요. 조언 감사합니다.", 1] ] },
      { id: 'grocery', ko: '장보기', en: 'Grocery shopping', lines: [
        ["Excuse me, where can I find baby wipes?", "실례합니다, 아기 물티슈는 어디에 있나요?"],
        ["They're in aisle six, next to the diapers.", "6번 통로, 기저귀 옆에 있어요."],
        ["And do you have organic milk?", "그리고 유기농 우유도 있나요?"],
        ["Yes, it's in the refrigerated section at the back.", "네, 안쪽 냉장 코너에 있어요."],
        ["Thank you. Can I pay by card?", "감사합니다. 카드로 계산할 수 있나요?"],
        ["Of course. Please insert your card here.", "물론이죠. 여기에 카드를 꽂아 주세요."] ] },
      { id: 'kidmenu', ko: '아이와 식당에서', en: 'Eating out with kids', lines: [
        ["Could we have a high chair, please?", "아기 의자 좀 주시겠어요?"],
        ["Certainly. Would you like a kids' menu as well?", "물론이죠. 어린이 메뉴판도 드릴까요?"],
        ["Yes, please. And can you make the soup not spicy?", "네, 주세요. 그리고 수프를 맵지 않게 해 주실 수 있나요?"],
        ["Of course. I'll tell the kitchen.", "물론이에요. 주방에 말해 둘게요."],
        ["Could we get some extra napkins, too?", "냅킨도 좀 더 주시겠어요?"],
        ["Right away.", "바로 가져다 드릴게요."] ] },
      { id: 'fieldtrip', ko: '현장 학습 동의서', en: 'The field trip permission slip', lines: [
        ["Here is the permission slip for the field trip.", "현장 학습 동의서예요."],
        ["Thank you. When should I return it?", "감사합니다. 언제까지 내야 하나요?"],
        ["By this Friday, please.", "이번 금요일까지 부탁드립니다."],
        ["Do I need to pack a lunch for her?", "도시락을 싸 줘야 하나요?"],
        ["Yes, and please include a water bottle.", "네, 물병도 같이 챙겨 주세요."],
        ["Okay. I'll sign it tonight.", "알겠어요. 오늘 밤에 서명할게요."] ] },
      { id: 'bedtime', ko: '아이 재우기', en: 'Bedtime', lines: [
        ["It's time to brush your teeth.", "이 닦을 시간이야."],
        ["Five more minutes, please.", "오 분만 더요."],
        ["No, it's already nine o'clock.", "안 돼, 벌써 아홉 시야."],
        ["Can you read me a story?", "이야기책 읽어 주실래요?"],
        ["Okay. One story, and then lights out.", "좋아. 한 권만 읽고 불 끄는 거야."],
        ["Good night, Mom. I love you.", "안녕히 주무세요, 엄마. 사랑해요.", 1] ] },
      { id: 'afterschool', ko: '방과 후 수업 이야기', en: 'After-school classes', lines: [
        ["Which after-school class does your son attend?", "아드님은 어떤 방과 후 수업을 듣나요?"],
        ["He takes swimming lessons on Tuesdays.", "화요일마다 수영을 배워요."],
        ["Is the instructor good?", "강사는 괜찮은가요?"],
        ["Yes, very patient with kids.", "네, 아이들에게 아주 참을성 있게 대해요."],
        ["I'm looking for something for my daughter.", "저는 우리 딸한테 맞는 걸 찾고 있어요."],
        ["I'll send you the program's website.", "프로그램 웹사이트를 보내 드릴게요."] ] },
      { id: 'travel', ko: '아이와 비행기 탈 때', en: 'Flying with a baby', lines: [
        ["We're traveling with a baby. Can we board early?", "아기와 함께 여행 중이에요. 먼저 탑승할 수 있나요?"],
        ["Yes, families with small children may board first.", "네, 어린 자녀를 동반한 가족은 먼저 탑승하실 수 있어요."],
        ["Can I take the stroller to the gate?", "유모차를 탑승구까지 가져가도 되나요?"],
        ["Yes. We'll check it at the gate.", "네. 탑승구에서 맡아 드릴게요."],
        ["Is there a place to warm a baby bottle?", "아기 젖병을 데울 곳이 있나요?"],
        ["Yes, there's a nursing room near gate ten.", "네, 10번 탑승구 근처에 수유실이 있어요."] ] },
      { id: 'absent', ko: '아이가 아파서 학교에 연락', en: 'Calling the school', lines: [
        ["Hello, this is Mina's mother. She's sick today.", "안녕하세요, 미나 엄마예요. 오늘 미나가 아파요."],
        ["I'm sorry to hear that. What's wrong?", "안됐네요. 어디가 아픈가요?", 0, "feel"],
        ["She has a cold, so she'll stay home today.", "감기에 걸려서 오늘은 집에서 쉴 거예요.", 0, "feel"],
        ["Thank you for letting us know.", "알려 주셔서 감사합니다.", 1],
        ["Could you tell me what homework she'll miss?", "미나가 못 하게 되는 숙제가 뭔지 알려 주시겠어요?"],
        ["I'll email it to you this afternoon.", "오늘 오후에 이메일로 보내 드릴게요."] ] }
    ] }
  ] };
  if (typeof module !== 'undefined') module.exports = KN;
})(typeof window !== 'undefined' ? window : globalThis);
