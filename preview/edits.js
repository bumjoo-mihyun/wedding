'use strict';

// What the edit mode of each edition saved in this browser, gathered into one text to send.
// Every edition's edit mode and the collection page copy it from here.
const editions = { forest: '함께 걷는 길', original: '달빛의 약속', camellia: '동백 편지', postcard: '바다 엽서', film: '노을 필름' };
// The fonts this site carries, by kind: the name each is shown by, the family that draws it, and its file in fonts/
// (each with a small peek/ copy holding only the letters the font lists show). The English ones draw no Korean.
const fontShelves = {
  '명조·바탕': [
    ['myeongjo', '나눔명조', '"Invitation Myeongjo"', 'nanum-myeongjo-full'],
    ['maruburi', '마루부리', 'MaruBuri', 'maru-buri'],
    ['batang', '고운바탕', '"Gowun Batang"', 'gowun-batang'],
    ['ridibatang', '리디바탕', 'RIDIBatang', 'ridi-batang'],
    ['notoserif', '노토 세리프', '"Noto Serif KR"', 'noto-serif-kr'],
    ['hahmlet', '함렛', 'Hahmlet', 'hahmlet'],
    ['songmyung', '송명', '"Song Myung"', 'song-myung'],
    ['diphylleia', '디필레이아', 'Diphylleia', 'diphylleia'],
    ['iropke', '이롭게바탕', '"Iropke Batang"', 'iropke-batang'],
    ['jejumyeongjo', '제주명조', '"Jeju Myeongjo"', 'jeju-myeongjo'],
    ['grandiflora', '그랜디플로라', '"Grandiflora One"', 'grandiflora-one'],
  ],
  '고딕·돋움': [
    ['gothic', '고딕', 'var(--sans)', ''],
    ['pretendard', '프리텐다드', 'Pretendard', 'pretendard'],
    ['suit', '수트', 'SUIT', 'suit'],
    ['squareneo', '나눔스퀘어 네오', '"NanumSquare Neo"', 'nanum-square-neo'],
    ['paperlogy', '페이퍼로지', 'Paperlogy', 'paperlogy'],
    ['gothica1', '고딕 A1', '"Gothic A1"', 'gothic-a1'],
    ['dodum', '고운돋움', '"Gowun Dodum"', 'gowun-dodum'],
    ['plexkr', 'IBM 플렉스 산스', '"IBM Plex Sans KR"', 'ibm-plex-sans-kr'],
    ['nanumgothic', '나눔고딕', '"Nanum Gothic"', 'nanum-gothic'],
    ['squareround', '나눔스퀘어라운드', '"NanumSquareRound"', 'nanum-square-round'],
    ['gmarket', 'G마켓 산스', '"Gmarket Sans"', 'gmarket-sans'],
    ['sunflower', '선플라워', 'Sunflower', 'sunflower'],
  ],
  '손글씨': [
    ['barunpen', '나눔바른펜', 'NanumBarunpen', 'nanum-barunpen'],
    ['pen', '나눔손글씨 펜', '"Nanum Pen"', 'nanum-pen'],
    ['brush', '나눔손글씨 붓', '"Nanum Brush Script"', 'nanum-brush'],
    ['gounbam', '카페24 고운밤', '"Cafe24 Oneprettynight"', 'cafe24-oneprettynight'],
    ['dahaeng', '나눔손글씨 다행체', '"Nanum DaHaengCe"', 'nanum-dahaeng'],
    ['miraenamu', '나눔손글씨 미래나무', '"Nanum MiRaeNaMu"', 'nanum-miraenamu'],
    ['loveletter', '나눔손글씨 아빠의 연애편지', '"Nanum ABbaEuiYeonAePyeonJi"', 'nanum-love-letter'],
    ['sonpyeonji', '나눔손글씨 손편지체', '"Nanum SonPyeonJiCe"', 'nanum-sonpyeonji'],
    ['ggocnaeeum', '나눔손글씨 꽃내음', '"Nanum GgocNaeEum"', 'nanum-ggocnaeeum'],
    ['beodeunamu', '나눔손글씨 버드나무', '"Nanum BeoDeuNaMu"', 'nanum-beodeunamu'],
    ['moonorbit', '나눔손글씨 달의궤도', '"Nanum DarEuiGweDo"', 'nanum-moon-orbit'],
    ['areumdeuri', '나눔손글씨 아름드리 꽃나무', '"Nanum AReumDeuRiGgocNaMu"', 'nanum-areumdeuri'],
    ['gamja', '감자꽃', '"Gamja Flower"', 'gamja-flower-full'],
    ['melody', '하이멜로디', '"Hi Melody"', 'hi-melody-full'],
    ['sinhonbubu', '나눔손글씨 신혼부부', '"Nanum SinHonBuBu"', 'nanum-sinhonbubu'],
    ['bareunjeongsin', '나눔손글씨 바른정신', '"Nanum BaReunJeongSin"', 'nanum-bareunjeongsin'],
    ['ddaregeeommaga', '나눔손글씨 딸에게 엄마가', '"Nanum DdarEGeEomMaGa"', 'nanum-ddaregeeommaga'],
    ['garamyeonggoc', '나눔손글씨 가람연꽃', '"Nanum GaRamYeonGgoc"', 'nanum-garamyeonggoc'],
    ['seongsir', '나눔손글씨 성실체', '"Nanum SeongSirCe"', 'nanum-seongsir'],
    ['hanyun', '나눔손글씨 한윤체', '"Nanum HanYunCe"', 'nanum-hanyun'],
    ['sea', '나눔손글씨 세아체', '"Nanum SeACe"', 'nanum-sea'],
    ['poorstory', '서툰이야기', '"Poor Story"', 'poor-story'],
    ['gaegu', '개구쟁이', 'Gaegu', 'gaegu'],
    ['singleday', '싱글데이', '"Single Day"', 'single-day'],
  ],
  '영문': [
    ['alex', 'Alex Brush', '"Alex Brush"', 'alex-brush-full'],
    ['greatvibes', 'Great Vibes', '"Great Vibes"', 'great-vibes'],
    ['satisfy', 'Satisfy', 'Satisfy', 'satisfy'],
    ['allura', 'Allura', 'Allura', 'allura'],
    ['dancing', 'Dancing Script', '"Dancing Script"', 'dancing-script'],
    ['cormorant', 'Cormorant Garamond', '"Cormorant Garamond"', 'cormorant-garamond'],
    ['playfair', 'Playfair Display', '"Playfair Display"', 'playfair-display'],
    ['ebgaramond', 'EB Garamond', '"EB Garamond"', 'eb-garamond'],
    ['instrument', 'Instrument Serif', '"Instrument Serif"', 'instrument-serif'],
    ['bodoni', 'Bodoni Moda', '"Bodoni Moda"', 'bodoni-moda'],
    ['cinzel', 'Cinzel', 'Cinzel', 'cinzel'],
    ['pinyon', 'Pinyon Script', '"Pinyon Script"', 'pinyon-script'],
    ['parisienne', 'Parisienne', 'Parisienne', 'parisienne'],
    ['italianno', 'Italianno', 'Italianno', 'italianno'],
    ['sacramento', 'Sacramento', 'Sacramento', 'sacramento'],
    ['petitformal', 'Petit Formal Script', '"Petit Formal Script"', 'petit-formal-script'],
    ['saintdelafield', 'Mrs Saint Delafield', '"Mrs Saint Delafield"', 'mrs-saint-delafield'],
    ['ballet', 'Ballet', 'Ballet', 'ballet'],
    ['windsong', 'WindSong', 'WindSong', 'windsong'],
    ['gilda', 'Gilda Display', '"Gilda Display"', 'gilda-display'],
    ['marcellus', 'Marcellus', 'Marcellus', 'marcellus'],
    ['josefin', 'Josefin Sans', '"Josefin Sans"', 'josefin-sans'],
    ['montserrat', 'Montserrat', 'Montserrat', 'montserrat'],
  ],
};
const fontChoices = [['', ['시안 기본']], ...Object.entries(fontShelves).flatMap(([shelf, list]) =>
  list.map(([id, name, family, file]) => [id, [name, family, file, shelf]]))];
const inkNames = { ink: '본문 글씨', accent: '제목·강조' };
// Colour themes an edition can switch to as a whole. Each sets its page, wording and accent, plus what that
// edition also needs: a deeper accent, the band behind the story, or a dark colour with the light wording on it.
// The stylesheet derives any remaining colours. A fourth field starts a labelled group in the theme picker.
const colorThemes = {
  original: [
    ['moon-dark-51', '51 · 달빛 은박',
      { greeting: '#282A3B', paper: '#242635', card: '#313344', accent: '#D2D1DC', ink: '#ECE9EA', quiet: '#C0BFC9', deep: '#DEDAE1', cool: '#C6CFDC', warm: '#E0CCD0', shore: '#201A1D' }, '먹빛 밤바다 계열'],
    ['moon-dark-52', '52 · 모래 위 금빛',
      { greeting: '#30333B', paper: '#2B2E35', card: '#383B43', accent: '#D6C5A8', ink: '#EDE8DE', quiet: '#C3BEB5', deep: '#E5D6BA', cool: '#C7CED4', warm: '#DCC7BE', shore: '#231E1E' }],
    ['moon-dark-53', '53 · 보랏빛 저녁편지',
      { greeting: '#393340', paper: '#322E3A', card: '#403A47', accent: '#D8CBD8', ink: '#EEE6E9', quiet: '#C9BFCA', deep: '#E4D6DD', cool: '#CBCBD9', warm: '#DFC7CE', shore: '#231B20' }],
    ['moon-dark-54', '54 · 고요한 만조',
      { greeting: '#202630', paper: '#1B2029', card: '#2A303A', accent: '#C8CED3', ink: '#E6E8E7', quiet: '#B7C0C5', deep: '#DCE0DD', cool: '#BFCCD6', warm: '#D9C9C3', shore: '#1B1718' }],
    ['moon-dark-55', '55 · 저녁 안개',
      { greeting: '#41414B', paper: '#393943', card: '#494952', accent: '#DCD4D3', ink: '#F0EBE7', quiet: '#CBC7C8', deep: '#E4DCD3', cool: '#CCD2DB', warm: '#E1CECA', shore: '#292225' }],
    ['moon-dark-02', '02 · 먹빛 밤바다',
      { greeting: '#192335', paper: '#111A2A', card: '#2A3549', accent: '#C6D9EF', ink: '#ECF2FB', quiet: '#C5D2E2', deep: '#FFE0C9' }],
    ['moon-dark-11', '11 · 한밤의 파도',
      { greeting: '#101D30', paper: '#090F1C', card: '#19273B', accent: '#F4F1E9', ink: '#F0F3F8', quiet: '#B7C5D6', deep: '#D5E6FA' }],
    ['moon-dark-12', '12 · 달빛 물결',
      { greeting: '#20314B', paper: '#142339', card: '#354E70', accent: '#FFD6BE', ink: '#F7F3F2', quiet: '#D0DDEC', deep: '#FFE6CE' }],
    ['moon-dark-13', '13 · 보랏빛 달그림자',
      { greeting: '#292841', paper: '#1B1C31', card: '#3C3B56', accent: '#DCCBFA', ink: '#F5F1FA', quiet: '#CBC9E0', deep: '#F7D9DB' }],
    ['moon-dark-14', '14 · 물안개',
      { greeting: '#405261', paper: '#334351', card: '#23313E', accent: '#D3E8F1', ink: '#F3F5F6', quiet: '#D3DDE2', deep: '#F6DECF' }],
    ['moon-dark-15', '15 · 푸른 여울',
      { greeting: '#173849', paper: '#102733', card: '#234859', accent: '#BDE9E4', ink: '#EAF5F5', quiet: '#C7DCDE', deep: '#FADACB' }],
    ['moon-dark-21', '21 · 청옥빛 해협',
      { greeting: '#22504F', paper: '#102E30', card: '#355452', accent: '#C7EADB', ink: '#F1F6EC', quiet: '#CCDDD2', deep: '#F9E2BC' }],
    ['moon-dark-22', '22 · 남빛 비단',
      { greeting: '#414673', paper: '#303458', card: '#272F45', accent: '#E0D6FF', ink: '#F5F1FD', quiet: '#D6D1E9', deep: '#F7E2CB' }],
    ['moon-dark-23', '23 · 은빛 방파제',
      { greeting: '#49555C', paper: '#1B2228', card: '#475358', accent: '#E8E7D9', ink: '#F6F6EE', quiet: '#DADCD3', deep: '#FFEACA' }],
    ['moon-dark-24', '24 · 군청의 수평선',
      { greeting: '#151F43', paper: '#293F66', card: '#344D73', accent: '#D2E2FF', ink: '#F2F4FF', quiet: '#CED9F0', deep: '#FFDAC2' }],
    ['moon-dark-25', '25 · 달 잠긴 갯벌',
      { greeting: '#304955', paper: '#302C29', card: '#48423B', accent: '#EEDCBD', ink: '#F6F3E8', quiet: '#DAD3C7', deep: '#D6E8EE' }],
    ['moon-dark-31', '31 · 그믐 바다',
      { greeting: '#16263A', paper: '#111B2D', card: '#2B3D51', accent: '#D3DFED', ink: '#F3F6FA', quiet: '#CBD8E6', deep: '#FFDFC8' }],
    ['moon-dark-32', '32 · 달 아래 포구',
      { greeting: '#3E506A', paper: '#394967', card: '#141F35', accent: '#E9E6FB', ink: '#F5F5FC', quiet: '#D7DAEA', deep: '#FAE2BE' }],
    ['moon-dark-33', '33 · 청록 유리',
      { greeting: '#102D33', paper: '#151D36', card: '#155A55', accent: '#C9F1DF', ink: '#F0F9F2', quiet: '#CADFD7', deep: '#FFE4C1' }],
    ['moon-dark-34', '34 · 밤의 등대',
      { greeting: '#263E6F', paper: '#161B22', card: '#514637', accent: '#F6DFC1', ink: '#FAF5F0', quiet: '#DAD6CA', deep: '#E0E8FF' }],
    ['moon-dark-35', '35 · 제비꽃 포말',
      { greeting: '#303146', paper: '#192927', card: '#51436B', accent: '#E3D6FF', ink: '#F8F4FC', quiet: '#DDD5E5', deep: '#FBE1D4' }],
    ['moon-dark-36', '36 · 비취 어스름',
      { greeting: '#27324D', paper: '#254A41', card: '#26313A', accent: '#D5ECD7', ink: '#F2F8EE', quiet: '#D4E0D4', deep: '#FFE3B8' }],
    ['moon-dark-37', '37 · 물 위의 구름',
      { greeting: '#39596B', paper: '#132435', card: '#3A2C4C', accent: '#D9EBFF', ink: '#F5F7FB', quiet: '#D5DFE8', deep: '#FADBCC' }],
    ['moon-dark-38', '38 · 백금빛 물가',
      { greeting: '#121F2B', paper: '#3C464A', card: '#514F45', accent: '#F0E6C9', ink: '#F8F7EE', quiet: '#DDDDD2', deep: '#D1EBF1' }],
    ['moon-dark-39', '39 · 쪽빛 물결',
      { greeting: '#343E69', paper: '#1F303C', card: '#244B70', accent: '#D8E4FF', ink: '#F2F7FE', quiet: '#D1DFEC', deep: '#FFE2C7' }],
    ['moon-dark-40', '40 · 밤바다의 숨',
      { greeting: '#28293B', paper: '#19212C', card: '#303846', accent: '#E6DCEC', ink: '#F7F3F5', quiet: '#D8CEDA', deep: '#FAE0D4' }],
    ['moon-dark-56', '56 · 벨벳 장미',
      { greeting: '#442D35', paper: '#3B272E', card: '#50343D', accent: '#E3C2C6', ink: '#F1E4E2', quiet: '#D0BDC0', deep: '#EBD4CE', cool: '#CCC5D0', warm: '#E4BFC1', shore: '#26191D' }, '검붉은 노을 계열'],
    ['moon-dark-57', '57 · 노을의 온기',
      { greeting: '#42302D', paper: '#382925', card: '#4C3933', accent: '#E0C5AD', ink: '#F0E5DA', quiet: '#CBBDB2', deep: '#EAD3BD', cool: '#CEC8C3', warm: '#E7C2B3', shore: '#251B19' }],
    ['moon-dark-58', '58 · 자줏빛 봉투',
      { greeting: '#402F3C', paper: '#352834', card: '#493946', accent: '#DCC8D7', ink: '#EFE3EB', quiet: '#CABCC8', deep: '#E8D5DF', cool: '#CBC8D8', warm: '#E0C0CD', shore: '#251B22' }],
    ['moon-dark-59', '59 · 바랜 장밋빛',
      { greeting: '#514140', paper: '#473937', card: '#594847', accent: '#E0C9BF', ink: '#F4EBE1', quiet: '#D5C8BF', deep: '#EAD9C8', cool: '#D2CDD0', warm: '#E8C9BF', shore: '#2C2322' }],
    ['moon-dark-60', '60 · 노을 끝자락',
      { greeting: '#322326', paper: '#2B1E21', card: '#3D2C2E', accent: '#D9BDB9', ink: '#EDE2DD', quiet: '#C8B7B4', deep: '#E5CFC2', cool: '#C7C2C7', warm: '#DDBBB7', shore: '#1B1112' }],
    ['moon-dark-05', '05 · 검붉은 노을',
      { greeting: '#502831', paper: '#341E25', card: '#5D333D', accent: '#FFC8C4', ink: '#FFF0E9', quiet: '#EEC9C7', deep: '#FFD6AA' }],
    ['moon-dark-16', '16 · 석류빛 저녁',
      { greeting: '#652837', paper: '#391D27', card: '#703345', accent: '#FFD7B8', ink: '#FFF0EE', quiet: '#E9C9CE', deep: '#FFE7CD' }],
    ['moon-dark-17', '17 · 자줏빛 잔영',
      { greeting: '#4C263F', paper: '#311D31', card: '#59334F', accent: '#E9C8EF', ink: '#FAF0F9', quiet: '#DFC9DF', deep: '#F9D4DA' }],
    ['moon-dark-18', '18 · 마지막 불빛',
      { greeting: '#391E24', paper: '#20161A', card: '#45282C', accent: '#F8D397', ink: '#FCF0E5', quiet: '#DEC9C1', deep: '#FFDDB4' }],
    ['moon-dark-19', '19 · 장밋빛 안개',
      { greeting: '#65414A', paper: '#573C44', card: '#3C2930', accent: '#F8DCE4', ink: '#FCF2F2', quiet: '#E8D4D5', deep: '#FFE2C8' }],
    ['moon-dark-20', '20 · 붉은 모래톱',
      { greeting: '#59302B', paper: '#32201E', card: '#694037', accent: '#FBC7A7', ink: '#FCF2E8', quiet: '#E7CDBF', deep: '#FFE8C6' }],
    ['moon-dark-26', '26 · 구릿빛 황혼',
      { greeting: '#693D29', paper: '#382021', card: '#59492F', accent: '#F5D4A6', ink: '#FBF2E7', quiet: '#E4D2BC', deep: '#FAD5C6' }],
    ['moon-dark-27', '27 · 오디빛 밤',
      { greeting: '#593253', paper: '#40293F', card: '#493953', accent: '#F0D2EF', ink: '#FAF1F7', quiet: '#E5D0E0', deep: '#FFDECD' }],
    ['moon-dark-28', '28 · 동백 먹그림',
      { greeting: '#343337', paper: '#26272A', card: '#65303B', accent: '#FFCBD2', ink: '#F8F2EF', quiet: '#DDD0CF', deep: '#FFE1C0' }],
    ['moon-dark-29', '29 · 홍차의 온기',
      { greeting: '#614E43', paper: '#4B3530', card: '#322520', accent: '#FADAB2', ink: '#FBF4E9', quiet: '#E6D5C4', deep: '#FFDBCA' }],
    ['moon-dark-30', '30 · 자개빛 잔노을',
      { greeting: '#644154', paper: '#402E38', card: '#34424B', accent: '#F1D9E8', ink: '#F8F4F7', quiet: '#DCD4DD', deep: '#D8EAF3' }],
    ['moon-dark-41', '41 · 저문 꽃잎',
      { greeting: '#552B35', paper: '#392228', card: '#603840', accent: '#F2D2D8', ink: '#FBF1EF', quiet: '#E1CBD0', deep: '#FFE2BF' }],
    ['moon-dark-42', '42 · 호박빛 구름',
      { greeting: '#6D4C29', paper: '#37283A', card: '#4D3045', accent: '#F9E0A9', ink: '#FBF6EB', quiet: '#E5D7C3', deep: '#FFD9D0' }],
    ['moon-dark-43', '43 · 밤의 작약',
      { greeting: '#39263B', paper: '#3C2445', card: '#76364C', accent: '#F6CEE5', ink: '#FBF1F7', quiet: '#E5CFDD', deep: '#FFE2CC' }],
    ['moon-dark-44', '44 · 갯돌의 온기',
      { greeting: '#504742', paper: '#4E3937', card: '#273637', accent: '#F0D6BC', ink: '#F8F5EC', quiet: '#DED5CB', deep: '#D4E9E4' }],
    ['moon-dark-45', '45 · 감빛 저녁',
      { greeting: '#793B26', paper: '#2D1924', card: '#4F352B', accent: '#FFD4AE', ink: '#FCF1E7', quiet: '#E7CFC2', deep: '#FCDCCB' }],
    ['moon-dark-46', '46 · 분홍 달무리',
      { greeting: '#341E2D', paper: '#59434C', card: '#493049', accent: '#F1DCEB', ink: '#FBF5F9', quiet: '#E3D5DF', deep: '#FDE3BE' }],
    ['moon-dark-47', '47 · 와인빛 해안',
      { greeting: '#6B304C', paper: '#272A3E', card: '#514039', accent: '#FBD5DC', ink: '#FBF3F0', quiet: '#E2D2D5', deep: '#F7E1C4' }],
    ['moon-dark-48', '48 · 흑단과 진주',
      { greeting: '#483434', paper: '#211C20', card: '#584957', accent: '#E8DDED', ink: '#F9F5F7', quiet: '#DFD5DC', deep: '#F8DDCA' }],
    ['moon-dark-49', '49 · 홍매 그림자',
      { greeting: '#75394B', paper: '#4E232B', card: '#2C2829', accent: '#FFD6D9', ink: '#FAEEEF', quiet: '#E9CFD2', deep: '#FBE5C3' }],
    ['moon-dark-50', '50 · 석양 한 자락',
      { greeting: '#492731', paper: '#321F26', card: '#603A36', accent: '#F6D6C9', ink: '#FBF1ED', quiet: '#E0CDD0', deep: '#FFDEBB' }],
    ['j1', 'J1 · 연살구', { paper: '#fcd4cc', ink: '#4a3034', accent: '#bf4469', deep: '#963352' }, '기존 테마'],
    ['j2', 'J2 · 살구 크림', { paper: '#fae6da', ink: '#4a3a33', accent: '#c4566b', deep: '#94404f' }],
    ['j3', 'J3 · 복숭아꽃', { paper: '#f5d1d5', ink: '#47303d', accent: '#b1477d', deep: '#8b3461' }],
    ['j4', 'J4 · 안개 산호', { paper: '#ebcdc7', ink: '#45363a', accent: '#a35360', deep: '#7f3f4a' }],
    ['j5', 'J5 · 백도 살구', { paper: '#f8cdb5', ink: '#4b3128', accent: '#b9534a', deep: '#883c35' }],
    ['j6', 'J6 · 조개분홍', { paper: '#f6e8e9', ink: '#3e3337', accent: '#c24c7f', deep: '#9a3966' }],
    ['j7', 'J7 · 저녁 라일락', { paper: '#e5d7e9', ink: '#3b3145', accent: '#7e56a0', deep: '#614089' }],
    ['j8', 'J8 · 말린 장미', { paper: '#eec4c5', ink: '#47302f', accent: '#a0455d', deep: '#7b3447' }],
  ],
  camellia: [
    ['petal', '동백 꽃잎', { paper: '#f9eeec', ink: '#3d2e2d', accent: '#9a3a3f', band: '#f1dedb' }],
    ['leaf', '푸른 잎', { paper: '#f0f2e8', ink: '#2e3a2c', accent: '#4c6642', band: '#e2e9d8' }],
    ['stone', '돌담', { paper: '#f3efe8', ink: '#38342f', accent: '#6e5444', band: '#e7e0d5' }],
    ['sun', '겨울 햇살', { paper: '#fbf4e2', ink: '#3d3428', accent: '#94592b', band: '#f2e6c9' }],
  ],
  postcard: [
    ['sky', '맑은 하늘', { paper: '#f0f5f8', ink: '#22384a', accent: '#2d5b84', band: '#e1ecf4' }],
    ['sand', '모래사장', { paper: '#f8f3e8', ink: '#3b382f', accent: '#7d5f37', band: '#eee5d3' }],
    ['coral', '산호초', { paper: '#fbf0ed', ink: '#3e3135', accent: '#9a464b', band: '#f4e0dc' }],
    ['deep', '깊은 바다', { paper: '#eef3f3', ink: '#1f3440', accent: '#1f4d62', band: '#dce8ea' }],
  ],
  film: [
    ['gold', '황금빛 노을', { paper: '#fbf3e3', ink: '#3d2c1f', accent: '#8d511d', band: '#f2e1c4', dark: '#33261b', glow: '#f7e9d2' }],
    ['rose', '분홍 노을', { paper: '#faf0ee', ink: '#3e2a2d', accent: '#9c4556', band: '#f1dddd', dark: '#33232a', glow: '#f7e6e6' }],
    ['dusk', '보랏빛 황혼', { paper: '#f3eef4', ink: '#33293a', accent: '#68497f', band: '#e5dcea', dark: '#2a2231', glow: '#efe7f4' }],
    ['mono', '흑백 필름', { paper: '#f4f2ee', ink: '#2c2a28', accent: '#55504a', band: '#e5e1da', dark: '#262524', glow: '#f1eee8' }],
  ],
  forest: [
    ['moss', '이끼 숲', { paper: '#f2f4e7', ink: '#26352a', accent: '#4e6a39', dark: '#2e3d26', glow: '#f3f3e0' }],
    ['birch', '자작나무', { paper: '#f6f5f0', ink: '#2f3230', accent: '#5b604f', dark: '#383c36', glow: '#f5f3ed' }],
    ['autumn', '가을 숲', { paper: '#f9f1e4', ink: '#3b2c20', accent: '#83522a', dark: '#3d2d20', glow: '#f7ead8' }],
    ['mist', '새벽 안개', { paper: '#eff4f3', ink: '#25343a', accent: '#426167', dark: '#283c40', glow: '#eef5f3' }],
  ],
};
const themeNames = new Map(Object.values(colorThemes).flat().map(([id, name]) => [id, name]));
// The looks the gallery's 더보기 button can take, and the one every draft shows until another is picked
// (as chosen for all of them; invitation.js draws it first). A pick is kept even when it is that one,
// so the text sent says it was chosen.
const galleryButtons = [['01', '글자만'], ['02', '짧은 밑줄'], ['03', '작은 꺾쇠'], ['07', '작은 테두리']];
const usualGalleryButton = '03';
const galleryButtonNames = new Map(galleryButtons.map(([id, name]) => [id, `${id} ${name}`]));
// How fast the gallery opens and folds, and how it moves: each with its name, a word on it, and what it is in CSS.
// The ones marked 기본 are what the page does until another is picked; as with the button, a pick is kept even then.
const gallerySpeeds = [['0.3', '0.3초', '빠르게', '.3s'], ['0.4', '0.4초', '기본', '.4s'], ['0.6', '0.6초', '여유 있게', '.6s'], ['0.8', '0.8초', '느리게', '.8s']];
const galleryEases = [
  ['ease-out', '부드럽게 멈춤', 'ease-out · 기본', 'cubic-bezier(.3,.6,.2,1)'],
  ['ease-in-out', '천천히 시작·끝', 'ease-in-out', 'ease-in-out'],
  ['ease-in', '점점 빠르게', 'ease-in', 'ease-in'],
  ['linear', '일정하게', 'linear', 'linear'],
  // A spring that runs about an eighth past where it is going, then settles back.
  ['spring', '통통 튀게', 'spring', 'linear(0, 0.028, 0.102, 0.207, 0.329, 0.458, 0.586, 0.705, 0.812, 0.903, 0.978, 1.036, 1.078, 1.106, 1.121, 1.126, 1.123, 1.115, 1.102, 1.086, 1.07, 1.054, 1.039, 1.025, 1.013, 1.004, 0.996, 0.991, 0.987, 0.985, 0.984, 0.984, 0.985, 0.987, 0.989, 0.991, 0.993, 0.995, 0.997, 0.998, 1)'],
];
const gallerySpeedNames = new Map(gallerySpeeds.map(([id, name]) => [id, name]));
// Every draft's photos run down two columns at their own pace, until the couple lays them out in rows instead:
// saved as how many photos each row holds, from the top.
const rowSizes = [2, 3];
const galleryRowsName = rows => rows.map((size, index) => `${index + 1}행 ${size}장`).join(', ');
const galleryEaseNames = new Map(galleryEases.map(([id, name, note]) => [id, `${note.split(' · ')[0]} (${name})`]));
// Cover lettering moves sent back and now written into the drafts. An edit mode still holding one lets it go,
// so the lettering is not moved twice.
const appliedMoves = {
  original: { 'BUMJOO&MIHYUN': [0, -10.2], 'Brisbane, Australia': [0, 10.5], '2027.03.27 SAT': [0, 13.9] },
};
// The share button's move is saved under its wording, in pixels rather than a share of the cover's width.
const shareButtonKey = '공유하기';
// The gallery's button is saved under a name of its own, as its words change between 더보기 and 접기; it moves by pixels too.
const galleryButtonKey = '더보기 버튼';
// The submitted settings now rendered by the invitation. Used once to retain only unpublished local changes.
const publishedEdits = {
  forest: {
    titleFont: 'gounbam',
    sizes: {
      135: ["미현", "범주"],
      120: ["함께 걷는 길"],
    },
    fonts: {
      "gounbam": ["특별한 날이 아니어도 서로를 웃게 하는 사람과\n평범한 날들을 오래 나누며,\n이제 더 넓은 세상에서의 새로운 내일을\n함께 열어가려 합니다.", "양가 가족들만 모시고 조용히 식을 올리게 되어\n직접 모시지 못하는 점 양해 부탁드리며,\n보내주시는 응원 잊지 않고\n서로 아끼며 성실히 살겠습니다.", "박희봉·이진명의 아들", "범주 (2)", "박영환·최다온의 딸", "미현 (2)", "저희, 결혼합니다", "결혼하는 날", "2027년 3월 27일 토요일", "3월", "범주 ♥ 미현의 결혼식이 [남은 날]일 남았습니다.", "우리가 걸어온 길", "2023. 07", "첫 만남 in 대회장", "2024. 07", "우리가 된 날", "2025. 01", "첫 여행 to Sydney", "2025. 08", "함께한 첫 대회 in Jeju", "2027. 03", "1000일, 그리고 결혼", "갤러리"],
    },
    parts: {
      "범주 (2)": [{"text": "범주", "color": "#a8c5dd"}],
      "미현 (2)": [{"text": "미현", "color": "#f2c9d2"}],
    },
  },
  original: {
    scheme: 'j6',
    papers: {
      "greeting": "#ffe0e7",
    },
    sizes: {
      110: ["2023. 07", "2024. 07", "우리가 된 날", "2025. 01", "첫 여행 to Sydney", "2025. 08", "함께한 첫 대회\nin Jeju", "2027. 03", "1000일, 그리고 결혼"],
      105: ["갤러리", "우리의 이야기", "결혼하는 날", "저희, 결혼합니다"],
    },
    fonts: {
      "gounbam": ["특별한 날이 아니어도 서로를 웃게 하는 사람과\n평범한 날들을 오래 나누며,\n이제 더 넓은 세상에서의 새로운 내일을\n함께 열어가려 합니다.", "양가 가족들만 모시고 조용히 식을 올리게 되어\n직접 모시지 못하는 점 양해 부탁드리며,\n보내주시는 응원 잊지 않고\n서로 아끼며 성실히 살겠습니다.", "박희봉·이진명의 아들", "범주", "미현", "박영환·최다온의 딸", "2027년 3월 27일 토요일", "3월", "범주 ♥ 미현의 결혼식이 [남은 날]일 남았습니다."],
      "singleday": ["첫 만남 in 대회장", "우리가 된 날", "첫 여행 to Sydney", "함께한 첫 대회\nin Jeju", "1000일, 그리고 결혼"],
    },
    parts: {
      "첫 만남 in 대회장": [{"text": "첫 만남 ", "size": "110"}, {"text": "in 대회장", "small": "1", "size": "110"}],
    },
  },
  camellia: {
    text: {
      "2027년 3월 27일 토요일": "2027. 03. 27. Sat",
    },
    sizes: {
      95: ["첫 만남 in 대회장", "우리가 된 날", "첫 여행 to Sydney", "함께한 첫 대회 in Jeju", "1000일, 그리고 결혼"],
    },
    fonts: {
      "jejumyeongjo": ["범주", "미현", "2027. 03. 27. Sat"],
      "maruburi": ["저희, 결혼합니다", "특별한 날이 아니어도 서로를 웃게 하는 사람과\n평범한 날들을 오래 나누며,\n이제 더 넓은 세상에서의 새로운 내일을\n함께 열어가려 합니다.", "양가 가족들만 모시고 조용히 식을 올리게 되어\n직접 모시지 못하는 점 양해 부탁드리며,\n보내주시는 응원 잊지 않고\n서로 아끼며 성실히 살겠습니다.", "범주 (2)", "미현 (2)", "결혼하는 날", "3월", "우리의 기록", "첫 만남 in 대회장", "우리가 된 날", "첫 여행 to Sydney", "함께한 첫 대회 in Jeju", "1000일, 그리고 결혼", "갤러리"],
      "ridibatang": ["박희봉·이진명의 아들", "박영환·최다온의 딸", "2027년 3월 27일 토요일", "범주 ♥ 미현의 결혼식이 [남은 날]일 남았습니다.", "2023. 07", "2024. 07", "2025. 01", "2027. 03"],
    },
    parts: {
      "박희봉·이진명의 아들": [{"text": "이", "font": "ridibatang"}],
      "범주 (2)": [{"text": "범주", "color": "#5f91ec"}],
      "미현 (2)": [{"text": "미현", "color": "#d9839a"}],
      "첫 만남 in 대회장": [{"text": "in 대회장", "size": "75"}],
      "첫 여행 to Sydney": [{"text": "to Sydney", "size": "70"}],
    },
  },
  postcard: {
    text: {
      "첫 만남\nin 대회장": "첫 만남 in 대회장",
      "첫 여행\nto Sydney": "첫 여행 to Sydney",
      "첫 대회\nin Jeju": "함께한 첫 대회\nin Jeju",
    },
    fonts: {
      "parisienne": ["Bumjoo", "Mihyun", "Saturday, 27 March 2027"],
      "barunpen": ["소중한 분들께", "첫 만남\nin 대회장", "우리가 된 날", "첫 대회\nin Jeju", "1000일,\n그리고 결혼"],
      "suit": ["특별한 날이 아니어도 서로를 웃게 하는 사람과\n평범한 날들을 오래 나누며,\n이제 더 넓은 세상에서의 새로운 내일을\n함께 열어가려 합니다.", "양가 가족들만 모시고 조용히 식을 올리게 되어\n직접 모시지 못하는 점 양해 부탁드리며,\n보내주시는 응원 잊지 않고\n서로 아끼며 성실히 살겠습니다.", "박희봉·이진명의 아들", "범주", "미현", "박영환·최다온의 딸", "2027년 3월 27일 토요일", "범주 ♥ 미현의 결혼식이 [남은 날]일 남았습니다."],
      "pretendard": ["3월"],
      "josefin": ["2023. 07", "2024. 07", "2025. 01", "2025. 08", "2027. 03"],
    },
    parts: {
      "양가 가족들만 모시고 조용히 식을 올리게 되어\n직접 모시지 못하는 점 양해 부탁드리며,\n보내주시는 응원 잊지 않고\n서로 아끼며 성실히 살겠습니다.": [{"text": "히 식을 올리게 되어\n직접 모시지 못하는 점 양해 부탁드리며,\n보내주시는 응원 잊지 않고\n서로 아끼며 성실히", "font": "suit"}],
      "범주": [{"text": "범주", "color": "#4b80e2"}],
      "미현": [{"text": "미현", "color": "#dd466c"}],
      "첫 만남\nin 대회장": [{"text": "in 대회장", "size": "80"}],
      "첫 여행\nto Sydney": [{"text": "첫 여행", "font": "barunpen"}, {"text": " to Sydney", "font": "barunpen", "size": "80"}],
      "첫 대회\nin Jeju": [{"text": "함께한 첫 대회", "font": "barunpen"}, {"text": "in Jeju", "font": "barunpen", "size": "85"}],
      "1000일,\n그리고 결혼": [{"text": "그리고 결혼", "size": "85"}],
    },
  },
  film: {
    text: {
      "첫 만남\nin 대회장": "첫 만남 in 대회장",
      "첫 여행\nto Sydney": "첫 여행 to Sydney",
      "첫 대회\nin Jeju": "첫 대회 in Jeju",
    },
    colors: {
      "미현": "#f2c9d2",
    },
    sizes: {
      135: ["Brisbane, Australia"],
      120: ["27 MAR 2027"],
      115: ["Our"],
      105: ["Moments on Film"],
    },
    fonts: {
      "ebgaramond": ["Brisbane, Australia", "27 MAR 2027"],
      "allura": ["Our"],
      "gounbam": ["소중한 분들께", "특별한 날이 아니어도 서로를 웃게 하는 사람과\n평범한 날들을 오래 나누며,\n이제 더 넓은 세상에서의 새로운 내일을\n함께 열어가려 합니다.", "양가 가족들만 모시고 조용히 식을 올리게 되어\n직접 모시지 못하는 점 양해 부탁드리며,\n보내주시는 응원 잊지 않고\n서로 아끼며 성실히 살겠습니다.", "박희봉·이진명의 아들", "범주", "미현", "박영환·최다온의 딸", "2027년 3월 27일 토요일", "3월", "범주 ♥ 미현의 결혼식이 [남은 날]일 남았습니다."],
      "singleday": ["2023. 07", "2024. 07", "2025. 08", "2027. 03", "2025. 01"],
      "garamyeonggoc": ["1000일,\n그리고 결혼", "첫 대회\nin Jeju", "첫 여행\nto Sydney", "우리가 된 날", "첫 만남\nin 대회장"],
    },
    parts: {
      "범주": [{"text": "범주", "color": "#60aae6"}],
      "첫 만남\nin 대회장": [{"text": "첫 만남", "size": "115"}, {"text": " in 대회장", "size": "85"}],
      "우리가 된 날": [{"text": "우리가 된 날", "size": "115"}],
      "첫 여행\nto Sydney": [{"text": "첫 여행", "size": "110"}, {"text": "to Sydney", "size": "75"}],
      "첫 대회\nin Jeju": [{"text": "첫 대회", "size": "120"}, {"text": "in Jeju", "size": "80"}],
      "1000일,\n그리고 결혼": [{"text": "1000일,", "size": "120"}, {"text": "그리고 결혼", "size": "90"}],
    },
  },
};
function removePublishedEdits(name, saved) {
  const published = publishedEdits[name];
  if (!published || saved.designVersion >= 1) return;
  saved.designVersion = 1;
  for (const setting of ['titleFont', 'scheme']) {
    if (saved[setting] === published[setting]) saved[setting] = '';
  }
  if (saved.galleryButton === usualGalleryButton) saved.galleryButton = '';
  for (const setting of ['text', 'colors', 'papers']) {
    for (const [key, value] of Object.entries(published[setting] || {})) {
      if (saved[setting][key] === value) delete saved[setting][key];
    }
  }
  for (const [id, keys] of Object.entries(published.fonts || {})) {
    for (const key of keys) {
      if (saved.fonts[key] === id) delete saved.fonts[key];
    }
  }
  for (const [size, keys] of Object.entries(published.sizes || {})) {
    for (const key of keys) {
      if (saved.sizes[key] === Number(size)) delete saved.sizes[key];
      else if (key in saved.sizes) saved.sizes[key] = Number((saved.sizes[key] * 100 / size).toFixed(2));
    }
  }
  for (const [key, parts] of Object.entries(published.parts || {})) {
    const local = saved.parts[key];
    if (local?.length === parts.length && parts.every((part, index) =>
      Object.keys(part).length === Object.keys(local[index]).length
      && Object.entries(part).every(([field, value]) => String(local[index][field]) === value))) {
      delete saved.parts[key];
    }
  }
}

// Old drafts store sizes and cover offsets relative to the preceding design.
// Rebase those values once and leave any later edits (including uploads) in place.
function removeSubmittedEdits(name, saved) {
  if (saved.designVersion >= 2) return;
  const design = submittedEditions[name];
  for (const field of ['scheme', 'titleFont', 'gallerySpeed', 'galleryEase']) {
    if (saved[field] === design[field]) saved[field] = '';
  }
  for (const field of ['text', 'fonts', 'colors', 'inks', 'papers']) {
    for (const [key, value] of Object.entries(design[field] || {})) {
      if (saved[field][key] === value) delete saved[field][key];
    }
  }
  for (const [key, value] of Object.entries(design.sizes || {})) {
    if (!(key in saved.sizes)) continue;
    if (saved.sizes[key] === value) delete saved.sizes[key];
    else saved.sizes[key] = Number((saved.sizes[key] * 100 / value).toFixed(2));
  }
  for (const [key, runs] of Object.entries(design.parts)) {
    const local = saved.parts[key];
    if (local?.length === runs.length && runs.every((run, i) =>
      Object.keys(local[i]).length === Object.keys(run).length && Object.entries(run).every(([k, v]) => local[i][k] === v))) {
      delete saved.parts[key];
    }
  }
  for (const [key, [x, y]] of Object.entries(design.moves || {})) {
    if (!(key in saved.moves)) continue;
    const [dx, dy] = saved.moves[key];
    if (x === dx && y === dy) delete saved.moves[key];
    else saved.moves[key] = [Number((dx - x).toFixed(2)), Number((dy - y).toFixed(2))];
  }
  if (String(saved.photos) === String(design.photos)) saved.photos = [];
  if (!saved.galleryRows.length && design.galleryRows) saved.galleryRows = [...design.galleryRows];
  saved.designVersion = 2;
}

function loadEdits(name) {
  const saved = { text: {}, titleFont: '', bodyFont: '', scheme: '', galleryButton: '', gallerySpeed: '', galleryEase: '', galleryRows: [], sizes: {}, fonts: {}, colors: {}, backgrounds: {}, formats: {}, parts: {}, galleryUploads: [], excludedPhotos: [], inks: {}, papers: {}, photos: [], moves: {}, ...JSON.parse(localStorage.getItem('wedding-edit:' + name)) };
  removePublishedEdits(name, saved);
  for (const [key, move] of Object.entries(appliedMoves[name] || {})) {
    if (String(saved.moves[key]) === String(move)) delete saved.moves[key];
  }
  removeSubmittedEdits(name, saved);
  // Existing film drafts used the staggered layout by default. Keep any chosen row sizes.
  if (name === 'film' && saved.designVersion < 3) {
    if (!saved.galleryRows.length) saved.galleryRows = [...submittedEditions.film.galleryRows];
    saved.designVersion = 3;
  }
  return saved;
}

// Unused uploads stay in this device’s photo list. Only published photos need files in the handoff.
function includedUploads(saved) {
  return saved.galleryUploads.filter(photo => !saved.excludedPhotos.includes(photo.id));
}
function excludedDesignPhotos(saved, name) {
  return saved.excludedPhotos.filter(id => submittedEditions[name].photos.includes(id));
}

// A saved photo order is kept only while it differs from the gallery's own.
function changeList(saved, pictures, fontName, name) {
  const list = [];
  const wording = Object.keys(saved.text).length;
  const sizes = Object.keys(saved.sizes).length;
  if (wording) list.push(`문구 ${wording}곳`);
  if (sizes) list.push(`글자 크기 ${sizes}곳`);
  const fonts = Object.keys(saved.fonts).length;
  if (fonts) list.push(`폰트 ${fonts}곳`);
  const formats = Object.keys(saved.formats).length;
  if (formats) list.push(`글자 서식 ${formats}곳`);
  const colors = Object.keys(saved.colors).length;
  const backgrounds = Object.keys(saved.backgrounds).length;
  if (colors) list.push(`글자색 ${colors}곳`);
  if (backgrounds) list.push(`배경색 ${backgrounds}곳`);
  const parts = Object.entries(saved.parts).reduce((count, [key, runs]) => {
    const restyled = runs.filter(part => part.font || part.size || part.color || part.background || part.bold || part.italic || part.underline).length;
    // An empty list can be an explicit removal of the design's own lettering.
    return count + (restyled || Number(key in submittedEditions[name].parts || key in (publishedEdits[name]?.parts || {})));
  }, 0);
  if (parts) list.push(`글자 일부 꾸밈 ${parts}곳`);
  const inks = Object.keys(saved.inks).map(name => inkNames[name]);
  const papers = Object.keys(saved.papers).length;
  if (inks.length) list.push(`전체 글자색: ${inks.join(', ')}`);
  if (papers) list.push(`구간 배경색 ${papers}곳`);
  if (saved.scheme) list.push(`테마: ${themeNames.get(saved.scheme)}`);
  if (saved.titleFont) list.push(`제목 폰트: ${fontName(saved.titleFont)}`);
  if (saved.bodyFont) list.push(`본문 폰트: ${fontName(saved.bodyFont)}`);
  const lettering = Object.keys(saved.moves).filter(key => key !== shareButtonKey && key !== galleryButtonKey).length;
  if (lettering) list.push(`표지 글씨 위치 ${lettering}곳`);
  if (shareButtonKey in saved.moves) list.push('공유하기 버튼 위치');
  if (galleryButtonKey in saved.moves) list.push('갤러리 더보기 버튼 위치');
  const uploads = includedUploads(saved);
  const excluded = excludedDesignPhotos(saved, name);
  if (uploads.length) list.push(`갤러리 사진 추가 ${uploads.length}장`);
  if (excluded.length) list.push(`갤러리 사진 제외 ${excluded.length}장`);
  if (saved.photos.length) list.push('사진 순서');
  if (String(saved.galleryRows) !== String(submittedEditions[name].galleryRows || [])) {
    list.push(`갤러리 사진 배치: ${galleryRowsName(saved.galleryRows) || '두 줄로 엇갈려 쌓기'}`);
  }
  if (galleryButtonNames.has(saved.galleryButton)) list.push(`갤러리 버튼: ${galleryButtonNames.get(saved.galleryButton)}`);
  const motion = [gallerySpeedNames.get(saved.gallerySpeed), galleryEaseNames.get(saved.galleryEase)].filter(Boolean);
  if (motion.length) list.push(`갤러리 펼침: ${motion.join(', ')}`);
  if (pictures.length) list.push(`타임라인 사진 ${pictures.length}장`);
  return list;
}

// Every edition with changes: a line for each, the text to copy, and the files that cannot travel as text.
// An edition open in edit mode passes its own state, which has already let go of wording no longer on the page.
async function gatherEdits(open = {}) {
  const keys = async shelf => (await (await window.caches?.open(shelf))?.keys()) || [];
  // A story picture framed from the invitation's own photo needs no file: its name and the part shown are enough.
  const pictures = {};
  const pictureShelf = await window.caches?.open('wedding-photos');
  for (const request of (await pictureShelf?.keys()) || []) {
    const [, , name, picture] = new URL(request.url).pathname.split('/');
    const from = (await pictureShelf.match(request))?.headers.get('X-Picture-From');
    (pictures[name] ||= []).push(from ? { picture, ...JSON.parse(decodeURIComponent(from)) } : picture);
  }
  const fontNames = new Map(fontChoices.map(([id, [name]]) => [id, name]));
  for (const request of await keys('wedding-fonts')) {
    const address = new URL(request.url);
    fontNames.set(address.pathname.split('/').pop(), address.searchParams.get('name'));
  }
  const fontName = id => fontNames.get(id) || '시안 기본';
  const drafts = Object.keys(editions).map(name => {
    const saved = open[name] || loadEdits(name);
    const swapped = pictures[name] || [];
    return { name, saved, pictures: swapped, list: changeList(saved, swapped, fontName, name) };
  }).filter(draft => draft.list.length);
  const report = drafts.map(({ name, saved, pictures }) => ({
    edition: editions[name], theme: name,
    text: saved.text,
    scheme: themeNames.get(saved.scheme) || '시안 기본',
    titleFont: fontName(saved.titleFont), bodyFont: fontName(saved.bodyFont),
    sizes: Object.fromEntries(Object.entries(saved.sizes).map(([key, size]) => [key, size + '%'])),
    fonts: Object.fromEntries(Object.entries(saved.fonts).map(([key, id]) => [key, fontName(id)])),
    colors: saved.colors, backgrounds: saved.backgrounds, formats: saved.formats,
    // Letters given a look of their own: the wording they are in, the letters, which time they appear if more than once.
    parts: Object.fromEntries(Object.entries(saved.parts).map(([key, list]) => [key, list.map(({ font, size, ...part }) => ({
      ...part, ...(font && { font: fontName(font) }), ...(size && { size: size + '%' }),
    }))])),
    inks: saved.inks, papers: saved.papers,
    moves: Object.fromEntries(Object.entries(saved.moves).map(([key, [x, y]]) => {
      const unit = key === shareButtonKey || key === galleryButtonKey ? 'px' : 'cqw';
      return [key, `translate: ${x}${unit} ${y}${unit}`];
    })),
    photos: saved.photos,
    excludedPhotos: excludedDesignPhotos(saved, name),
    galleryUploads: includedUploads(saved).map(({ id, name }) => ({ id, file: name })),
    galleryRows: galleryRowsName(saved.galleryRows) || (submittedEditions[name].galleryRows ? '두 줄로 엇갈려 쌓기' : '시안 기본 (두 줄로 엇갈려 쌓기)'),
    galleryButton: galleryButtonNames.get(saved.galleryButton) || '시안 기본',
    gallerySpeed: gallerySpeedNames.get(saved.gallerySpeed) || '시안 기본',
    galleryEase: galleryEaseNames.get(saved.galleryEase) || '시안 기본',
    pictures,
  }));
  return {
    names: drafts.map(draft => draft.name),
    summary: drafts.map(draft => `${editions[draft.name]}: ${draft.list.join(', ')}`),
    text: drafts.length ? `[청첩장 고친 내용 · ${report.map(draft => draft.edition).join(' · ')}]\n${JSON.stringify(report, null, 2)}` : '',
    files: [
      drafts.some(draft => draft.pictures.some(picture => !picture.photo) || includedUploads(draft.saved).length) && '사진 파일',
      drafts.some(({ saved }) => [saved.titleFont, saved.bodyFont, ...Object.values(saved.fonts), ...Object.values(saved.parts).flat().map(part => part.font || '')]
        .some(id => id.startsWith('upload-'))) && '직접 넣은 폰트 파일',
    ].filter(Boolean).join('과 '),
  };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Some in-app browsers give no clipboard access; selecting the text and copying it still works there.
    const box = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    box.style.cssText = 'position: fixed; top: 0; left: 0; opacity: 0;';
    document.body.append(box);
    box.select();
    box.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    box.remove();
    return copied;
  }
}
