/* =========================================================
   KOREA VISA GUIDE — main.js
   가격은 아래 PRICES 한 곳에서만 수정하면 표·카드에 모두 반영됩니다.
   ========================================================= */

// 실제 수수료가 확정되면 false 로 바꾸세요 (가격표 상단 '샘플 가격' 안내가 사라집니다).
const SAMPLE_PRICES = false;

// 메신저 링크 — 실제 채널 주소로 교체하세요.
// 메신저 상담: url이 있으면 바로 열고, 없으면 QR 팝업을 띄웁니다.
// qr: img/qr/ 폴더의 QR 이미지 (아임웹에서 옮겨 옴)
const MESSENGERS = {
  kakao:    { name: 'KakaoTalk', url: '', qr: '/img/qr/kakao.png' },
  wechat:   { name: 'WeChat',    url: '', qr: '/img/qr/wechat.png' },
  whatsapp: { name: 'WhatsApp',  url: '', qr: '/img/qr/whatsapp.png' },
  line:     { name: 'LINE',      url: '', qr: '/img/qr/line.png' }
};

// 상담 신청 접수: Formspree를 거쳐 사무소 이메일(joosk1363@gmail.com)로 전달 (iroom-admin.com과 같은 방식·같은 폼)
const FORM_ENDPOINT = 'https://formspree.io/f/mvkrppnb';
const OFFICE_EMAIL = 'joosk1363@gmail.com';

// 외국어 페이지: assets/i18n/<언어>.js 가 window.I18N 을 정의합니다 (한국어 페이지에는 없음).
const I18N = window.I18N || null;
const t = (k, ko) => (I18N && I18N.ui && I18N.ui[k] != null ? I18N.ui[k] : ko);

// fee: 부가세 포함 원 단위(모든 금액은 '~' 시작가로 표시)
// cat: 메인 가격표 탭 / key: 신규비자 카드·상세페이지 대표 항목 / page: 상세페이지에만 나오는 추가 항목
const PRICES = [
  { cat: 'new', name: 'Top-Tier 비자 (F-2-T 거주)', sub: '거주 사증발급·자격변경', fee: 550000, period: '4~8주', note: '추천기관 서류 준비 포함', url: '/top-tier', key: 'top-tier', isNew: true },
  { cat: 'new', name: 'K-STAR 비자트랙 (F-2-7S)', sub: '선정대학 추천자 거주 자격변경', fee: 550000, period: '3~6주', note: '', url: '/k-star', key: 'k-star', isNew: true },
  { cat: 'new', name: '디지털노마드 (F-1-D)', sub: '사증발급 서류 준비·검토', fee: 440000, period: '2~4주', note: '', url: '/digital-nomad', key: 'digital-nomad', isNew: true },
  { cat: 'new', name: 'OASIS 창업이민 (D-10-2 → D-8-4)', sub: '점수 설계·법인설립 연계', fee: 1100000, period: '4~8주', note: '창업이민 패키지', url: '/oasis-startup', key: 'oasis', isNew: true },
  { cat: 'new', name: '지역특화형 비자 (F-2-R · E-7-4R)', sub: '지자체 추천 및 자격변경', fee: 550000, period: '3~6주', note: '인구감소지역 거주·취업 조건', url: '/regional-visa', key: 'regional', isNew: true },

  // ---- 신규비자 상세페이지 추가 항목 (메인 가격표에는 표시되지 않음) ----
  { page: 'top-tier', name: '유망톱티어 (E-7-T)', sub: '산업통상부 추천 · 사증발급/자격변경', fee: 550000, period: '3~6주', note: '소득 GNI 2배 이상' },
  { page: 'top-tier', name: '예비톱티어 구직 (D-10-T)', sub: '세계 100위 대학 석사 이상', fee: 550000, period: '2~4주', note: '' },
  { page: 'top-tier', name: '톱티어 영주 (F-5-T)', sub: 'F-2-T 3년 경과 후 자격변경', fee: 1100000, period: '2~4개월', note: '' },
  { page: 'top-tier', name: '동반가족 (F-2 · F-1)', sub: '배우자·미성년 자녀·부모·가사보조인', fee: 330000, period: '주자격자와 동시', note: '1인 기준' },
  { page: 'k-star', name: 'K-STAR 영주 (F-5-S1)', sub: '점수제 200점 중 90점 이상', fee: 1100000, period: '2~4개월', note: '' },
  { page: 'k-star', name: '동반가족 (F-2-71)', sub: '배우자·미성년 자녀', fee: 330000, period: '주자격자와 동시', note: '1인 기준' },
  { page: 'k-star', name: '우수인재 특별귀화', sub: '연구실적 우수자', fee: 1100000, period: '접수 후 1년 내외', note: '' },
  { page: 'digital-nomad', name: '동반가족 (F-1-D)', sub: '배우자·미성년 자녀', fee: 220000, period: '주자격자와 동시', note: '1인 기준' },
  { page: 'digital-nomad', name: '외국인등록 · 체류기간 연장', sub: '입국 후 국내 절차', fee: 110000, period: '1~3주', note: '' },
  { page: 'oasis', name: '기술창업준비 (D-10-2)', sub: '사증발급 / 자격변경', fee: 550000, period: '2~4주', note: '기술창업계획서 작성 포함' },
  { page: 'oasis', name: '무역경영 (D-9-1)', sub: '무역비자 점수제 160점 중 60점', fee: 880000, period: '3~6주', note: '' },
  { page: 'regional', name: '지역특화형 숙련기능인력 (E-7-4R)', sub: 'E-9·E-10·H-2 2년 이상 체류자', fee: 550000, period: '3~6주', note: '' },
  { page: 'regional', name: '지역특화형 재외동포 (F-4-R)', sub: '인구감소지역 2년 이상 거주 조건', fee: 330000, period: '2~4주', note: '' },
  { page: 'regional', name: '동반가족 (F-3-1R)', sub: '배우자·미성년 자녀', fee: 220000, period: '주자격자와 동시', note: '1인 기준' },
  { page: 'regional', name: '광역형 비자 (지자체 맞춤 D-2 · E-7)', sub: '시범사업 지자체별 요건', fee: 550000, period: '4~8주', note: '' },
  // 취업 상세페이지 추가 항목
  { page: 'e7', name: 'E-7 체류자격 변경', sub: 'D-2 · D-10 등 국내 체류자 → E-7', fee: 550000, period: '2~4주', note: '' },
  { page: 'e7', name: 'E-7-4 숙련기능인력 (점수제)', sub: 'E-9 · E-10 · H-2 장기근속자 자격변경', fee: 330000, period: '1~3개월', note: '' },
  { page: 'e7', name: 'E-7 근무처 변경 · 추가', sub: '이직 · 겸직', fee: 550000, period: '1~3주', note: '' },
  { page: 'e7', name: 'E-7 체류기간 연장', sub: '', fee: 330000, period: '1~3주', note: '' },
  { page: 'e7', name: '동반가족 (F-3)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '2~4주', note: '1인 기준' },
  { page: 'e6', name: 'E-6 체류자격 변경 (E-6-1)', sub: '국내 체류자 → 예술·연예', fee: 550000, period: '2~4주', note: '' },
  { page: 'e6', name: 'E-6 체류기간 연장 · 근무처 변경', sub: '', fee: 330000, period: '1~3주', note: '' },
  { page: 'e6', name: '단기 공연 (C-4-5)', sub: '90일 이하 공연 · 촬영', fee: 330000, period: '2~3주', note: '' },
  { page: 'f2r', name: '지역특화형 숙련기능인력 (E-7-4R)', sub: 'E-9 · E-10 · H-2 2년 이상', fee: 330000, period: '3~6주', note: '' },
  { page: 'f2r', name: '동반가족 (F-3-1R)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '주자격자와 동시', note: '1인 기준' },
  // 투자 상세페이지 추가 항목
  { page: 'fdi', name: '외국인투자신고 · 외투기업 등록', sub: '이미 법인이 있는 경우', fee: 550000, period: '1~2주', note: '' },
  { page: 'fdi', name: '법인설립 + D-8-1 비자 패키지', sub: '설립부터 대표자 비자까지', fee: 1650000, period: '6~10주', note: '법무사 등기비용 별도' },
  { page: 'branch', name: 'D-7 주재원 비자 (지점 파견)', sub: '사증발급인정서', fee: 550000, period: '2~4주', note: '' },
  { page: 'liaison', name: 'D-7 주재원 비자 (연락사무소 파견)', sub: '사증발급인정서', fee: 550000, period: '2~4주', note: '' },
  { page: 'd8', name: 'D-8 체류자격 변경', sub: '국내 체류자 → D-8', fee: 1100000, period: '2~4주', note: '' },
  { page: 'd8', name: 'D-8 체류기간 연장', sub: '납세·고용 실적 정리', fee: 770000, period: '1~3주', note: '' },
  { page: 'd8', name: '동반가족 (F-3)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '2~4주', note: '1인 기준' },
  { page: 'd7', name: 'D-7 체류기간 연장', sub: '', fee: 330000, period: '1~3주', note: '' },
  { page: 'd7', name: '동반가족 (F-3)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '2~4주', note: '1인 기준' },
  { page: 'iispb', name: '영주(F-5) 자격변경', sub: '투자 5년 유지 후', fee: 1100000, period: '2~4개월', note: '' },
  { page: 'iispb', name: '동반가족 (F-2)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '주자격자와 동시', note: '1인 기준' },
  { page: 'iisre', name: '영주(F-5) 자격변경', sub: '투자 5년 유지 후', fee: 1100000, period: '2~4개월', note: '' },
  { page: 'iisre', name: '동반가족 (F-2)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '주자격자와 동시', note: '1인 기준' },

  { cat: 'invest', name: '외국인투자기업 설립', sub: '외국인투자신고·법인설립 연계', fee: 1100000, period: '4~6주', note: '법무사 등기비용 별도', url: '/fdi-establishment', key: 'fdi' },
  { cat: 'invest', name: '지사(지점) 설치', sub: '설치 신고 · 등기 · 사업자등록', fee: 880000, period: '3~5주', note: '법무사 등기비용 별도', url: '/branch-setup', key: 'branch' },
  { cat: 'invest', name: '연락사무소 설치', sub: '설치 신고 · 고유번호 발급', fee: 550000, period: '2~4주', note: '', url: '/liaison-office', key: 'liaison' },
  { cat: 'invest', name: 'D-8 법인투자 · 파견비자', sub: '사증발급인정서 / 자격변경', fee: 1100000, period: '2~4주', note: '', url: '/d8-visa', key: 'd8' },
  { cat: 'invest', name: 'D-7 주재원비자', sub: '사증발급인정서 / 자격변경', fee: 550000, period: '2~4주', note: '', url: '/d7-expatriate', key: 'd7' },
  { cat: 'invest', name: '공익투자 이민 (IISPB)', sub: '거주(F-2) 자격변경', fee: 1100000, period: '4~8주', note: '', url: '/iispb-invest', key: 'iispb' },
  { cat: 'invest', name: '부동산투자 이민 (IISRE)', sub: '거주(F-2) 자격변경', fee: 1100000, period: '4~8주', note: '', url: '/iisre-realestate', key: 'iisre' },
  { cat: 'invest', name: 'D-9 무역경영비자', sub: '무역업(D-9-1) · 개인사업자(D-9-4·5)', fee: 1100000, period: '3~5주', note: '무역협회 고유번호 발급 포함', url: '/d9-trade', key: 'd9' },

  { cat: 'work', name: 'E-7 전문취업비자', sub: '사증발급인정서 / 자격변경', fee: 550000, period: '3~6주', note: '', url: '/e7-visa', key: 'e7' },
  { cat: 'work', name: 'E-6 예술흥행비자', sub: '공연 추천 · 사증발급인정서', fee: 550000, period: '3~5주', note: '', url: '/e6-visa', key: 'e6' },
  { cat: 'work', name: 'F-2-R · E-7-4R 비자', sub: '지자체 추천 · 자격변경', fee: 330000, period: '3~6주', note: '', url: '/f2r-e74r', key: 'f2r' },
  { cat: 'work', name: 'E-7-4 숙련기능인력', sub: 'E-9 · E-10 · H-2 → E-7-4 자격변경', fee: 330000, period: '3~6주', note: '점수 진단 포함', url: '/e74-skilled', key: 'e74' },
  { cat: 'work', name: 'E-7-S 네거티브 방식 전문인력', sub: '고소득자(S1) · 첨단산업(S2)', fee: 1100000, period: '3~6주', note: '', url: '/e7s-visa', key: 'e7s' },
  { cat: 'work', name: 'E-7-M K-CORE 비자', sub: '육성형 전문기술학과 졸업자 자격변경', fee: 660000, period: '2~4주', note: '', url: '/e7m-kcore', key: 'e7m' },
  { cat: 'work', name: 'C-3 · C-4 단기 초청', sub: '바이어 · 기술자 · 공연 · 행사 초청', fee: 330000, period: '1~3주', note: '초청장 작성 포함', url: '/c3-c4-invitation', key: 'c34' },
  { cat: 'study', name: 'D-2 유학 · D-4 어학연수', sub: '사증발급인정서 / 자격변경', fee: 330000, period: '2~4주', note: '', url: '/study-visa', key: 'study' },
  { cat: 'study', name: 'D-10 구직비자', sub: '일반구직 · 기술창업준비 · 첨단기술인턴', fee: 165000, period: '2~4주', note: '', url: '/d10-jobseeking', key: 'd10' },
  { page: 'study', name: '시간제취업 허가', sub: '유학생 체류자격외활동', fee: 110000, period: '1주', note: '' },
  { page: 'study', name: '유학생 체류기간 연장 · 학교 변경', sub: '', fee: 110000, period: '1~3주', note: '' },
  { page: 'd10', name: 'D-10 → E-7 자격변경', sub: '취업 확정 후', fee: 550000, period: '3~6주', note: '' },
  { page: 'e74', name: 'E-7-4 체류기간 연장 · 근무처 변경', sub: '', fee: 330000, period: '1~3주', note: '' },
  { page: 'e74', name: '동반가족 (F-3)', sub: '한국어 요건 충족 시', fee: 330000, period: '2~4주', note: '' },
  { page: 'c34', name: 'C-4 근무처 변경 · 추가', sub: '', fee: 330000, period: '1~2주', note: '' },

  { cat: 'marriage', name: 'F-6-1 국민의 배우자', sub: '사증발급인정서 / 자격변경', fee: 550000, period: '4~8주', note: '', url: '/f61-spouse', key: 'f61' },
  { cat: 'marriage', name: 'F-6-2 자녀양육', sub: '자격변경 · 연장', fee: 550000, period: '4~8주', note: '실태조사 대응 포함', url: '/f62-childcare', key: 'f62' },
  { cat: 'marriage', name: 'F-6-3 혼인단절', sub: '배우자 사망 · 이혼', fee: 550000, period: '4~8주', note: '실태조사 대응 포함', url: '/f63-divorce', key: 'f63' },
  { cat: 'marriage', name: 'F-1-5 결혼이민자 부모 초청', sub: '임신 · 자녀양육 · 인도적 사정', fee: 330000, period: '2~4주', note: '초청장 · 신원보증서 작성 포함', url: '/f15-parents', key: 'f15' },
  { page: 'f15', name: 'F-1-5 체류기간 연장', sub: '1회 1년', fee: 110000, period: '1~2주', note: '' },
  { cat: 'overseas', name: '혼인귀화', sub: '간이귀화 허가 신청', fee: 550000, period: '접수 후 1년 내외', note: '', url: '/marriage-naturalization', key: 'natm' },
  { page: 'f61', name: 'F-6-1 체류기간 연장', sub: '정상 혼인 유지', fee: 110000, period: '1~3주', note: '' },
  { page: 'f61', name: 'F-6-1 연장 (별거 · 이혼소송 중)', sub: '소송 중 체류 유지', fee: 165000, period: '2~4주', note: '' },
  { page: 'f61', name: '소득요건 보완 검토', sub: '가족 소득 · 재산 합산, 건보료 추정소득', fee: 110000, period: '3일', note: '본 업무 진행 시 차감' },
  { page: 'f62', name: 'F-6-2 체류기간 연장', sub: '자녀 양육 계속', fee: 110000, period: '1~3주', note: '' },
  { page: 'f62', name: '면접교섭권 체류허가', sub: '이혼 후 면접교섭 특칙', fee: 550000, period: '2~4주', note: '' },
  { page: 'f63', name: 'F-6-3 체류기간 연장', sub: '혼인단절 이후', fee: 110000, period: '1~3주', note: '' },
  { page: 'f63', name: '귀책사유 소명서 작성', sub: '협의이혼 · 실태조사 대비', fee: 330000, period: '1~2주', note: '' },
  { page: 'natm', name: '외국국적불행사 서약', sub: '귀화허가 후 1년 이내', fee: 110000, period: '당일~1주', note: '' },
  { page: 'natm', name: '혼인단절 · 자녀양육 귀화', sub: '국적법 제6조 제2항 제3·4호', fee: 880000, period: '접수 후 1년 내외', note: '' },

  { cat: 'residence', name: 'F-2-7 점수제 거주', sub: '점수 검토 · 자격변경', fee: 550000, period: '3~6주', note: '', url: '/f27-point', key: 'f27' },
  { cat: 'residence', name: 'F-2-99 장기체류 거주', sub: '자격변경', fee: 550000, period: '3~6주', note: '', url: '/f299-longterm', key: 'f299' },
  { cat: 'marriage', name: 'F-3 동반비자', sub: '사증발급인정서 / 자격변경', fee: 330000, period: '2~4주', note: '1인 기준', url: '/f3-dependent', key: 'f3' },
  { cat: 'residence', name: '기타 거주 (F-2-2 · F-2-3 · F-2-15 등)', sub: '자격변경 · 연장', fee: 550000, period: '3~6주', note: '', url: '/other-residence', key: 'f2etc' },
  { page: 'f27', name: 'F-2-7 점수 진단', sub: '점수표 계산 · 체류기간 예측', fee: 165000, period: '2일', note: '본 업무 진행 시 차감' },
  { page: 'f27', name: 'F-2-7 체류기간 연장', sub: '점수 재심사', fee: 165000, period: '1~3주', note: '' },
  { page: 'f27', name: '동반가족 (F-2-71)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '2~4주', note: '1인 기준' },
  { page: 'f299', name: 'F-2-99 체류기간 연장', sub: '생계 · 경제활동 유지 심사', fee: 330000, period: '1~3주', note: '' },
  { page: 'f299', name: '동반가족 (F-3-18)', sub: '배우자 · 미성년 자녀', fee: 330000, period: '2~4주', note: '1인 기준' },
  { page: 'f3', name: 'F-3 체류기간 연장', sub: '주자격자와 동시 신청', fee: 110000, period: '1~3주', note: '1인 기준' },
  { page: 'f3', name: '배우자 취업 특례 (포괄 허가)', sub: '석·박사, E-1·E-3·E-4·E-5 배우자', fee: 110000, period: '1~2주', note: '' },
  { page: 'f2etc', name: 'F-2-15 자녀양육 거주', sub: 'F-6-2 → F-2-15', fee: 550000, period: '4~8주', note: '실태조사 대응 포함' },
  { page: 'f2etc', name: 'F-2-3 영주권자 배우자', sub: '사증발급인정서 / 자격변경', fee: 330000, period: '3~6주', note: '' },

  { cat: 'residence', name: '영주권 (F-5) — 결혼이민자', sub: 'F-5-2', fee: 550000, period: '3~6개월', note: '', url: '/pr-marriage', key: 'prm' },
  { cat: 'residence', name: '영주권 (F-5) — 재외동포', sub: 'F-5-6 등', fee: 550000, period: '3~6개월', note: '', url: '/pr-overseas', key: 'pro' },
  { cat: 'residence', name: '영주권 (F-5) — 5년 이상 체류자', sub: 'F-5-1 등', fee: 880000, period: '3~6개월', note: '', url: '/pr-5years', key: 'pr5' },
  { cat: 'residence', name: '영주권 (F-5) — 기타 (점수제·학위·박사 등)', sub: 'F-5-16 · F-5-10 · F-5-9 등', fee: 550000, period: '3~6개월', note: '', url: '/pr-etc', key: 'pretc' },
  { page: 'prm', name: 'F-5-3 국민의 미성년 자녀', sub: '거주(F-2-2) 2년 이상', fee: 550000, period: '3~6개월', note: '' },
  { page: 'prm', name: '자녀양육자 · 혼인단절자 영주', sub: 'F-6-2 · F-6-3 → F-5-2', fee: 880000, period: '3~6개월', note: '실태조사 대응 포함' },
  { page: 'prm', name: '영주증 재발급', sub: '10년 주기 갱신', fee: 110000, period: '2~4주', note: '' },
  { page: 'pro', name: 'F-5-14 방문취업 4년 이상', sub: '제조업 · 농축산업 등 동일업체', fee: 550000, period: '3~6개월', note: '' },
  { page: 'pro', name: '동포 영주권자 배우자 (F-2-3)', sub: '2년 후 F-5 신청', fee: 330000, period: '2~4주', note: '1인 기준' },
  { page: 'pr5', name: 'F-5-4 배우자 · 미성년 자녀', sub: '일반 영주자 가족', fee: 330000, period: '3~6개월', note: '1인 기준' },
  { page: 'pr5', name: '영주증 재발급', sub: '10년 주기 갱신', fee: 110000, period: '2~4주', note: '' },
  { page: 'pretc', name: 'F-5-16 점수제 영주', sub: 'F-2-7 3년 이상', fee: 550000, period: '3~6개월', note: '' },
  { page: 'pretc', name: 'F-5-10 학사·석사·자격증', sub: '국내 기업 3년 이상', fee: 550000, period: '3~6개월', note: '' },
  { page: 'pretc', name: 'F-5-9 · F-5-15 박사', sub: '첨단분야 · 일반분야', fee: 550000, period: '3~6개월', note: '' },

  { cat: 'overseas', name: 'F-4 재외동포 비자', sub: '사증발급 / 자격변경', fee: 220000, period: '2~4주', note: '', url: '/f4-issue', key: 'f4' },
  { cat: 'overseas', name: '국적상실신고', sub: '', fee: 330000, period: '2~3개월', note: '', url: '/nationality-loss', key: 'natloss' },
  { cat: 'overseas', name: '국적회복', sub: '국적회복허가 신청', fee: 330000, period: '접수 후 1년 내외', note: '', url: '/nationality-restore', key: 'natrest' },
  { cat: 'overseas', name: '복수국적 (외국국적불행사 서약)', sub: '', fee: 330000, period: '1~2개월', note: '', url: '/dual-nationality', key: 'dual' },
  { cat: 'overseas', name: '귀화 (일반 · 간이)', sub: '귀화허가 신청', fee: 550000, period: '접수 후 1년 내외', note: '', url: '/naturalization', key: 'natg' },
  { cat: 'overseas', name: 'H-2 → F-4 전환', sub: '동포 체류자격 통합 자격변경', fee: 110000, period: '1~3주', note: "수수료 '27년 말까지 면제", url: '/h2-to-f4', key: 'h2f4' },
  { page: 'f4', name: 'H-2 → F-4 자격변경', sub: '기존 사업장 취업 특례 포함', fee: 330000, period: '2~4주', note: '' },
  { page: 'f4', name: 'F-4 체류기간 연장', sub: '한국어 입증 시 3년', fee: 165000, period: '1~3주', note: '' },
  { page: 'f4', name: '국적상실신고 + F-4 동시 진행', sub: '국적 정리부터 비자까지', fee: 495000, period: '2~3개월', note: '' },
  { page: 'natloss', name: '국적상실신고 + F-4 동시 진행', sub: '국적 정리부터 비자까지', fee: 495000, period: '2~3개월', note: '' },
  { page: 'natloss', name: '국적이탈신고', sub: '선천적 복수국적자', fee: 330000, period: '2~3개월', note: '' },
  { page: 'natrest', name: '65세 이상 영주귀국 국적회복', sub: '외국국적불행사 서약 포함', fee: 330000, period: '접수 후 1년 내외', note: '' },
  { page: 'natrest', name: '외국국적불행사 서약', sub: '국적회복 · 귀화 후 1년 이내', fee: 110000, period: '당일~1주', note: '' },
  { page: 'dual', name: '국적선택신고 (외국국적 포기)', sub: '', fee: 330000, period: '1~2개월', note: '' },
  { page: 'dual', name: '국적이탈신고', sub: '선천적 복수국적자', fee: 330000, period: '2~3개월', note: '' },

  { cat: 'review', name: '보호 일시해제', sub: '청구서 작성 · 보증 서류', fee: 550000, period: '사안별', note: '', url: '/temporary-release', key: 'tempr' },
  { cat: 'review', name: '행정심판', sub: '청구서 · 보충서면', fee: 1100000, period: '60~90일', note: '', url: '/administrative-appeal', key: 'appeal' },
  { cat: 'review', name: '사범심사 동행 서비스', sub: '출석 동행 · 의견서', fee: 3300000, period: '1회', note: '', url: '/criminal-review-support', key: 'crim' },
  { page: 'tempr', name: '보호에 대한 이의신청', sub: '보호명령 위법·부당 다툼', fee: 550000, period: '사안별', note: '' },
  { page: 'tempr', name: '출국기한 유예 · 이행보증금 출국명령', sub: '출국 준비기간 확보', fee: 330000, period: '1~2주', note: '' },
  { page: 'appeal', name: '집행정지 신청', sub: '출국 전 처분 효력 정지', fee: 550000, period: '1~4주', note: '' },
  { page: 'appeal', name: '입국규제 조회 · 탄원서', sub: '규제기간 확인 · 일시해제 검토', fee: 550000, period: '1~2주', note: '' },
  { page: 'crim', name: '형사처벌 후 체류허가 대응', sub: '판결문 분석 · 인도적 사유 소명', fee: 1650000, period: '1~2개월', note: '' },
  { page: 'crim', name: '자진출국 신고 · 사범심사', sub: '범칙금 · 입국규제 최소화', fee: 330000, period: '1~2주', note: '' }
];
// 외국어: PRICES 순서대로 [업무명, 세부, 비고] 번역 적용
if (I18N && I18N.prices) PRICES.forEach((p, i) => {
  const x = I18N.prices[i]; if (!x) return;
  p.name = x[0]; p.sub = x[1]; p.note = x[2];
});

const CATS = [
  { id: 'new', label: '신규비자' },
  { id: 'invest', label: '투자·사업' },
  { id: 'work', label: '취업' },
  { id: 'study', label: '유학·구직' },
  { id: 'marriage', label: '결혼·가족' },
  { id: 'residence', label: '거주·영주' },
  { id: 'overseas', label: '재외동포·국적' },
  { id: 'review', label: '사범심사' },
  { id: 'all', label: '전체' }
].map(c => ({ ...c, label: t('cat_' + c.id, c.label) }));

const won = n => I18N ? '₩' + n.toLocaleString('en-US') : n.toLocaleString('ko-KR') + '원';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Pricing table ---------- */
function renderPrices(cat) {
  const rows = PRICES.filter(p => p.cat && (cat === 'all' || p.cat === cat));
  $('#priceBody').innerHTML = rows.map(p => `
    <tr>
      <td class="name"><b>${p.name}${p.isNew ? '<span class="tag-new">NEW</span>' : ''}</b>${p.sub ? `<small>${p.sub}</small>` : ''}</td>
      <td class="fee">${won(p.fee)}<small>~</small></td>
      <td class="note">${p.note || '-'}</td>
      <td class="go"><a href="#contact" data-topic="${p.name}">${t('apply', '상담 신청')}</a></td>
    </tr>`).join('');
  $$('#priceTabs .tab').forEach(t => t.setAttribute('aria-selected', t.dataset.cat === cat));
}
function initPrices() {
  if (!$('#priceTabs')) return;
  $('#priceTabs').innerHTML = CATS.map(c =>
    `<button class="tab" role="tab" data-cat="${c.id}" aria-selected="false">${c.label}</button>`).join('');
  $('#priceTabs').addEventListener('click', e => {
    const b = e.target.closest('.tab'); if (b) renderPrices(b.dataset.cat);
  });
  renderPrices('new');
  if (SAMPLE_PRICES) $('#sampleNote').classList.add('show');

  // 신규비자 카드의 '대행 수수료' 표시
  $$('[data-from]').forEach(el => {
    const p = PRICES.find(x => x.key === el.dataset.from);
    if (p) el.textContent = won(p.fee) + '~';
  });
  // '가격' 버튼 → 해당 탭 열기
  $$('[data-tab]').forEach(a => a.addEventListener('click', () => renderPrices(a.dataset.tab)));
}

/* ---------- Services category tabs ---------- */
function initSvcTabs() {
  const tabs = $$('.svc-tab'); if (!tabs.length) return;
  const show = (k, focus) => tabs.forEach(b => {
    const on = b.dataset.svc === k;
    b.classList.toggle('on', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    $('#svc-' + b.dataset.svc).hidden = !on;
    if (!on) return;
    if (focus) b.focus({ preventScroll: true });
    const row = b.parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft - 18 });
  });
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(b.dataset.svc));
    b.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length].dataset.svc, true);
    });
  });
  show(tabs[0].dataset.svc);
}

/* ---------- Topic auto-select (모든 페이지) ---------- */
function initTopicSelect() {
  // '상담 신청' → 상담분야 자동 선택
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-topic]'); if (!a) return;
    const p = PRICES.find(x => x.name === a.dataset.topic);
    const sel = $('#topicSelect');
    const labels = t('topicCats', { invest: '투자·사업', work: '취업', study: '유학·구직', marriage: '결혼·가족', residence: '거주·영주', overseas: '재외동포·국적', review: '사범심사' });
    const newLabels = t('topicNew', { 'top-tier': 'Top-Tier', 'k-star': 'K-STAR', 'digital-nomad': '디지털노마드 (F-1-D)', oasis: 'OASIS 창업이민', regional: '지역특화형' });
    const main = p && (p.cat ? p : PRICES.find(x => x.key === p.page));
    let label = main && (main.cat === 'new' ? newLabels[main.key] : labels[main.cat]);
    if (label) sel.value = label;
    const msg = $('#contactForm textarea');
    if (!msg.value) msg.value = `[${a.dataset.topic}] ${t('askAbout', '문의드립니다.')}\n`;
  });
}

/* ---------- Detail page price box ---------- */
function initDetailPrice() {
  $$('[data-price-page]').forEach(box => {
    const k = box.dataset.pricePage;
    const rows = PRICES.filter(p => p.key === k || p.page === k);
    box.innerHTML = rows.map(p => `
      <tr>
        <td class="name"><b>${p.name}</b>${p.sub ? `<small>${p.sub}</small>` : ''}</td>
        <td class="fee">${won(p.fee)}<small>~</small></td>
        <td class="note">${p.note || '-'}</td>
        <td class="go"><a href="#contact" data-topic="${p.name}">${t('apply', '상담 신청')}</a></td>
      </tr>`).join('');
  });
  // 상세페이지 상단 요약 가격
  $$('[data-from]').forEach(el => {
    const p = PRICES.find(x => x.key === el.dataset.from);
    if (p) el.textContent = won(p.fee) + '~';
  });
}

/* ---------- Search ---------- */
function initSearch() {
  if (!$('#q')) return;
  const seen = new Set();
  const index = [];
  $$('.gnb .sub a, .gnb .mega-col a').forEach(a => {
    const href = a.getAttribute('href');
    if (seen.has(href)) return; seen.add(href);
    const col = a.closest('.mega-col');
    const group = col ? col.querySelector('b').textContent.trim() : a.closest('li').querySelector(':scope > a').textContent.trim();
    index.push({ t: a.textContent.trim(), href, group });
  });
  const extra = { '/top-tier': '톱티어 탑티어 최우수인재 F-2-T E-7-T D-10-T', '/k-star': '케이스타 이공계 석사 박사 유학생 F-2-7S 영주', '/digital-nomad': '디지털 노마드 워케이션 원격근무 F-1-D', '/oasis-startup': '오아시스 창업 스타트업 기술창업 D-8-4 D-10-2 D-9 무역', '/regional-visa': '지역특화 인구감소 F-2-R E-7-4R F-4-R 광역형', '/pr-5years': '영주권 F-5', '/e7-visa': '취업 비자 회사 E7', '/f61-spouse': '결혼 배우자 F6', '/f4-issue': '동포 F4', '/d9-trade': '무역 경영 D9 D-9-1 D-9-4 D-9-5 개인사업자', '/e74-skilled': '숙련기능 E-7-4 E74 점수제 고용허가 E-9 전환', '/e7s-visa': 'E-7-S 네거티브 고소득 첨단', '/e7m-kcore': 'K-CORE E-7-M 제조업 숙련', '/c3-c4-invitation': 'C-3 C-4 단기 초청 출장 상용 단기취업 사증발급인정서', '/study-visa': '유학 어학연수 D-2 D-4 시간제취업 아르바이트 알바', '/d10-jobseeking': '구직 D-10 D-10-1 졸업 인턴', '/f15-parents': '부모 초청 F-1-5 결혼이민자 부모 출산 육아', '/naturalization': '귀화 일반귀화 간이귀화 국적 취득 F-5', '/h2-to-f4': 'H-2 방문취업 F-4 전환 동포 통합' };
  const norm = s => s.toLowerCase().replace(/[\s\-·()]/g, '');
  const input = $('#q'), box = $('#searchResults');
  let active = -1, results = [];

  const draw = () => {
    box.innerHTML = results.map((r, i) =>
      `<a href="${r.href}" role="option" class="${i === active ? 'active' : ''}">${r.t}<small>${r.group}</small></a>`).join('');
    box.classList.toggle('show', results.length > 0);
  };
  input.addEventListener('input', () => {
    const q = norm(input.value); active = -1;
    results = q ? index.filter(r => norm(r.t + r.group + (extra[r.href] || '')).includes(q)).slice(0, 8) : [];
    if (q && !results.length) results = [{ t: t('searchNone', '찾는 업무가 없나요? 무료상담으로 문의하기'), href: '#contact', group: t('consult', '상담') }];
    draw();
  });
  input.addEventListener('keydown', e => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') { active = (active + 1) % results.length; draw(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { active = (active - 1 + results.length) % results.length; draw(); e.preventDefault(); }
    if (e.key === 'Escape') { results = []; draw(); }
  });
  $('#searchForm').addEventListener('submit', e => {
    e.preventDefault();
    const r = results[active >= 0 ? active : 0];
    if (r) location.href = r.href;
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) box.classList.remove('show'); });
}

/* ---------- Mobile drawer ---------- */
function initGnb() {
  $$('.gnb a').forEach(a => a.addEventListener('click', () => a.blur()));
}
function initDrawer() {
  const drawer = $('#drawer'), btn = $('#menuBtn');
  const group = (label, subs) => `<div class="acc-group"><button type="button">${label}</button><ul>${subs.map(a => `<li><a href="${a.getAttribute('href')}">${a.textContent}</a></li>`).join('')}</ul></div>`;
  $('#drawerMenu').innerHTML = $$('.gnb > li').map(li => {
    if (li.classList.contains('has-mega')) return $$('.mega-col', li).map(col => group(col.querySelector('b').textContent, $$('a', col))).join('');
    const top = li.querySelector(':scope > a');
    const subs = $$('.sub a', li);
    if (!subs.length) return `<div class="acc-group"><button onclick="location.href='${top.getAttribute('href')}'">${top.textContent}</button></div>`;
    return `<div class="acc-group"><button type="button">${top.textContent}</button><ul>${subs.map(a => `<li><a href="${a.getAttribute('href')}">${a.textContent}</a></li>`).join('')}</ul></div>`;
  }).join('');
  $$('#drawerMenu .acc-group > button').forEach(b => b.addEventListener('click', () => b.parentElement.classList.toggle('open')));
  const set = open => {
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', !open);
    btn.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(true));
  drawer.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.closest('a')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

/* ---------- Language switcher ---------- */
function initLang() {
  const sw = $('.langsw'); if (!sw) return;
  const btn = $('.lang', sw);
  btn.addEventListener('click', () => { const o = sw.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  document.addEventListener('click', e => { if (!e.target.closest('.langsw')) { sw.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });
  const panel = $('.drawer-panel');
  if (panel) {
    const row = document.createElement('div'); row.className = 'drawer-lang';
    row.innerHTML = $('.lang-menu', sw).innerHTML;
    panel.appendChild(row);
  }
}

/* ---------- Misc ---------- */
function initMisc() {
  const header = $('#header');
  addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });
  $('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  $$('[data-messenger]').forEach(a => {
    const m = MESSENGERS[a.dataset.messenger];
    if (m && m.url) { a.href = m.url; a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', e => { e.preventDefault(); m && m.qr ? openQr(m) : (location.hash = 'contact'); });
  });

  $('#contactForm').addEventListener('submit', submitContact);

  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));
}

/* ---------- Messenger QR modal ---------- */
function openQr(m) {
  let d = document.getElementById('qrModal');
  if (!d) {
    d = document.createElement('div');
    d.id = 'qrModal'; d.className = 'qr-modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="qr-box"><button type="button" class="qr-close" aria-label="' + t('close', '닫기') + '">×</button><b class="qr-title"></b>' +
      '<img alt="" width="220" height="220"><p>' + t('qrHelp', '휴대폰 카메라나 메신저 앱으로 QR을 스캔해 주세요.<br>모바일에서는 이미지를 길게 눌러 저장한 뒤 앱에서 불러올 수 있습니다.') + '</p>' +
      '<a class="btn btn-ghost" href="tel:+821025181363">' + t('qrCall', '전화로 상담하기') + '</a></div>';
    document.body.appendChild(d);
    const close = () => d.classList.remove('open');
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('.qr-close')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
  d.querySelector('.qr-title').textContent = m.name + ' ' + t('qrTitle', '상담');
  const img = d.querySelector('img'); img.src = m.qr; img.alt = m.name + ' QR';
  d.classList.add('open');
  d.querySelector('.qr-close').focus();
}

/* ---------- Contact form (Formspree) ---------- */
async function submitContact(e) {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button[type=submit]');
  let msg = f.querySelector('.form-msg');
  if (!msg) { msg = document.createElement('p'); msg.className = 'form-msg'; msg.setAttribute('role', 'status'); msg.setAttribute('aria-live', 'polite'); btn.after(msg); }
  msg.className = 'form-msg'; msg.textContent = '';
  if (!f.reportValidity()) return;
  const data = new FormData(f);
  data.append('_subject', '[KOREA VISA GUIDE 상담' + (I18N ? '·' + I18N.code.toUpperCase() : '') + '] ' + f.elements.name.value.trim() + ' · ' + f.elements.topic.value);
  data.append('page', location.href);
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = t('sending', '보내는 중…');
  try {
    const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(res.status);
    f.reset();
    msg.textContent = t('sent', '상담 신청이 접수되었습니다. 확인 후 남겨주신 연락처로 연락드리겠습니다.'); msg.className = 'form-msg ok';
    if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { method: 'consultation_form', service: data.get('topic') });
  } catch (err) {
    msg.textContent = t('failed', '전송에 실패했습니다. {email} 또는 전화(010-2518-1363)·메신저로 문의해 주세요.').replace('{email}', OFFICE_EMAIL); msg.className = 'form-msg err';
  } finally { btn.disabled = false; btn.textContent = label; }
}

/* ---------- Detail TOC scroll-spy ---------- */
function initToc() {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length) return;
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.classList.remove('on'));
    const a = map.get(en.target.id);
    if (a) { a.classList.add('on'); const t = a.parentElement; t.scrollTo({ left: a.offsetLeft - t.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); }
  }), { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) spy.observe(el); });
}

/* ---------- Home welcome popup (free consultation) ---------- */
// 메인 페이지에서만 표시. '오늘 하루 보지 않기'를 누르면 그날(현지 날짜)은 다시 뜨지 않습니다.
function initPopup() {
  if (document.body.classList.contains('detail') || !$('#services')) return;
  const KEY = 'kvg-popup-hide';
  const today = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD
  try { if (localStorage.getItem(KEY) === today) return; } catch (e) {}

  const icon = k => { const q = $(`.quick [data-messenger="${k}"] svg`); return q ? q.outerHTML : ''; };
  const ms = [['kakao', 'KakaoTalk'], ['wechat', 'WeChat'], ['whatsapp', 'WhatsApp'], ['line', 'LINE']];
  const d = document.createElement('div');
  d.className = 'pop'; d.id = 'welcomePop';
  d.innerHTML =
    '<div class="pop-box" role="dialog" aria-modal="true" aria-labelledby="popTitle">' +
      '<button type="button" class="pop-x" aria-label="' + t('close', '닫기') + '">×</button>' +
      '<span class="pop-label">FREE CONSULTATION</span>' +
      '<h2 id="popTitle">' + t('popTitle', '비자 고민, <em>무료로 먼저</em><br>상담받아 보세요') + '</h2>' +
      '<p class="pop-desc">' + t('popDesc', '가능한 체류자격과 진행 절차, 최종 비용까지<br>행정사가 직접 확인해 안내해 드립니다.') + '</p>' +
      '<div class="pop-ms">' + ms.map(([k, n]) => `<a href="#" data-messenger="${k}" class="pm-${k}">${icon(k)}${n}</a>`).join('') + '</div>' +
      '<a class="btn btn-primary pop-cta" href="#contact">' + t('popCta', '무료상담 신청하기') + '</a>' +
      '<a class="pop-tel" href="tel:+821025181363">' + t('popTel', '전화 상담') + ' +82-10-2518-1363</a>' +
      '<div class="pop-foot"><button type="button" class="pop-today">' + t('popToday', '오늘 하루 보지 않기') + '</button><button type="button" class="pop-close">' + t('close', '닫기') + '</button></div>' +
    '</div>';
  document.body.appendChild(d);

  let last = null;
  const close = () => {
    d.classList.remove('open');
    document.documentElement.classList.remove('pop-lock');
    if (last && last.focus) last.focus();
  };
  d.addEventListener('click', e => {
    if (e.target === d || e.target.closest('.pop-x, .pop-close')) close();
    else if (e.target.closest('.pop-today')) { try { localStorage.setItem(KEY, today); } catch (err) {} close(); }
    else if (e.target.closest('.pop-cta')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && d.classList.contains('open')) close(); });
  setTimeout(() => {
    last = document.activeElement;
    d.classList.add('open');
    document.documentElement.classList.add('pop-lock');
    d.querySelector('.pop-x').focus({ preventScroll: true });
  }, 600);
}

initPopup();
initPrices();
initSvcTabs();
initTopicSelect();
initDetailPrice();
initToc();
initSearch();
initDrawer();
initLang();
initGnb();
initMisc();
