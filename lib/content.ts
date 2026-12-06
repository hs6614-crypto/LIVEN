import { database, type Database } from "./database";
import { notifyNewQuote } from "./notify";
import { del, head } from "@vercel/blob";

export type PortfolioItem = {
  id: string;
  title: string;
  category: string;
  location: string;
  completedAt: string;
  summary: string;
  beforeSrc?: string;
  afterSrc?: string;
  splitSrc?: string;
  source: "seed" | "custom";
  sortOrder: number;
};

export type ReviewItem = {
  id: string;
  author: string;
  rating: number;
  content: string;
  source: string;
  sourceUrl?: string;
  sourceType: "manual" | "daangn";
  createdAt: string;
  sortOrder: number;
  highlight: string;
};

export type ReviewImage = {
  id: string;
  src: string;
  label: string;
  sortOrder: number;
};

export type QuoteRequest = {
  id: string;
  status: "new" | "contacted" | "done";
  createdAt: string;
  answers: Record<string, unknown>;
  photos: string[];
};

export type ReviewDisplaySettings = {
  featuredReviewId: string;
  randomReview: boolean;
};


type PortfolioRow = {
  id: string;
  title: string;
  category: string;
  location: string;
  completed_at: string;
  summary: string;
  before_key: string;
  after_key: string;
  split_src: string;
  sort_order: number;
  created_at: number;
};

type ReviewRow = {
  id: string;
  author: string;
  rating: number;
  content: string;
  source: string;
  source_url: string;
  source_type: "manual" | "daangn";
  sort_order: number;
  created_at: number;
  highlight: string;
};

type ReviewDisplayRow = {
  featured_review_id: string;
  random_review: number;
};

const runtimeEnv = { get DB() { return process.env.TURSO_DATABASE_URL ? database : undefined; }, get ADMIN_PIN() { return process.env.ADMIN_PIN; } };
const demoAdminPin = "0215";
const maxImageBytes = 10 * 1024 * 1024;

export const seedPortfolio: PortfolioItem[] = [
  { id: "seed-bathroom", title: "욕실 디테일 청소", category: "욕실 청소", location: "", completedAt: "대표 사례", splitSrc: "/assets/portfolio-bathroom.jpg", summary: "물때, 유리 얼룩, 타일 오염을 장비와 약품으로 단계별 제거", source: "seed", sortOrder: 0 },
  { id: "seed-aircon", title: "벽걸이 에어컨 분해 세척", category: "에어컨 청소", location: "", completedAt: "대표 사례", splitSrc: "/assets/portfolio-aircon.jpg", summary: "송풍구 먼지와 곰팡이 흔적을 분해 세척으로 정리", source: "seed", sortOrder: 1 },
  { id: "seed-kitchen", title: "주방 후드 및 상판 집중 케어", category: "주방·후드 청소", location: "", completedAt: "대표 사례", splitSrc: "/assets/portfolio-kitchen.jpg", summary: "후드 필터 기름때와 타일 오염을 집중 제거", source: "seed", sortOrder: 2 },
  { id: "seed-window", title: "창문 외창 청소", category: "외창 청소", location: "", completedAt: "대표 사례", splitSrc: "/assets/portfolio-window.jpg", summary: "유리창 바깥면의 물때와 오염을 장비와 약품을 사용하여 단계별 제거", source: "seed", sortOrder: 3 },
  { id: "seed-frame", title: "창틀 청소", category: "창틀 청소", location: "", completedAt: "대표 사례", splitSrc: "/assets/portfolio-frame.jpg", summary: "창틀에 쌓인 오염 및 분진을 장비와 약품으로 단계별 제거", source: "seed", sortOrder: 4 },
];

export const seedReviews: ReviewItem[] = [
  {
    "id": "seed-review-1",
    "author": "smo*******",
    "rating": 5,
    "source": "Threads",
    "sourceType": "manual",
    "createdAt": "2026-11-27",
    "content": "스레드 눈팅만해서 처음 글 써보는데 이렇게 반말로 하는게 맞지?\n아니.. 이번에 신혼집 매수했는데 짐 있을 때 봐서 그런가 집이 깨끗해보였거든?\n짐을 빼고 봤더니 벽지에 곰팡이부터해서 집 상태가 너무 안좋더라고..\n입주청소만하고 바로 들어가려고 했는데 도배를 해야되나 뭐를 해야되나 진짜 머리가 아프더라고..\n근데 잔금날 청소 당일이여서 집확인하고 있는데 청소팀이 들어오더라고\n취소하고 날을 다시 잡아야되나 고민 많이했는데 사장님이 집을 한번 쓱 둘러보시더니 말씀하시더라고\n\"특별히 신경쓰이시는 부분이 있으세요?\"\n그래서 상황을 설명했는데 일단 청소 진행해보시고 상태봐서 보수할 부분을 결정해보라고 하시는거야\n오염이 심해서 추가금 나오면 어쩌나 걱정도 했는데 추가금 얘기도 없으셔서 내가 먼저 추가금 없는지 물어봤는데\n이정도 오염으로는 추가 요금은 없다네ㅎ\n전입신고랑 이것저것 해야될게 많아서 믿고 맡기고 볼일 보고 있었는데 단톡방을 개설하더니 팀원분들 전체 초대하셔가지고 작업 과정을 실시간으로 안내해주시더라고\n신뢰도가 급상승하더라ㅋㅋ\n그렇게 시간이 지나서 작업이 곧 끝난다는 얘기듣고 후다닥 집으로 갔는데..\n엥? 여기가 아까 그 집이 맞다고?\n싶을 정도로 집이 반짝반짝하더라고ㅋㅋ\n오염 하나하나 지우기위해 얼마나 고생하셨는지 느껴져서 너무 감사하더라..\n지우지 못한 오염에 대해 아쉬워하시는 모습까지 진짜 청소에 얼마나 진심인지 느껴지더라고\n보수해야할 곳이 많다고 생각했는데 화장실 타일만 부분적으로 교체하면 문제없을거 같아서 진짜 사장님한테 너무 감사해서 후기 어디 올려주면 도움되냐고 물어봤잖아ㅋㅋ\n진짜 대박나셔서 오래오래 해주셨으면 좋겠어서 적는 내돈내산 찐후기야\n처음에 예약할땐 청소 비용이 너무 비싼거 아닌가 싶었는데 직접 받아보니깐 너무 저렴하게 받는거 같은 느낌도 들더라..\n입주청소가 고민인 사람 있으면 진짜 고민하지말고 날짜 맞으면 무조건 했으면 좋겠어!",
    "highlight": "오염이 심해서 추가금 나오면 어쩌나 걱정도 했는데 … 이정도 오염으로는 추가 요금은 없다네ㅎ\n단톡방을 개설하더니 팀원분들 전체 초대하셔가지고 작업 과정을 실시간으로 안내해주시더라고. 신뢰도가 급상승하더라ㅋㅋ\n엥? 여기가 아까 그 집이 맞다고? 싶을 정도로 집이 반짝반짝하더라고ㅋㅋ",
    "sortOrder": 0
  },
  {
    "id": "seed-review-2",
    "author": "wan************",
    "rating": 5,
    "source": "Threads",
    "sourceType": "manual",
    "createdAt": "2026-12-03",
    "content": "이사하느라 정신없어서 이제야 글 올려\n나 진짜 입주청소 맡겼다가 데인 적이 한두 번이 아니라 이번에는 엄청 신중하게 알아보고 결정했는데 드디어 제대로 된 업체 찾은 것 같아ㅠㅠ\n전에 살던 분이 고양이를 키우셨던 집이라 곳곳에 고양이 털도 많고 냄새도 꽤 심했어..\n수납공간은 또 어찌나 많은지 전체적으로 묵은 때도 많아서 걱정이 한가득이었음.\n근데 주방 걸레받이 안쪽에 공사 폐기물이 한가득이고 천장에는 도배풀이 너풀너풀 매달려 있더라ㅋㅋㅋㅋ\n진짜 이런 곳까지 청소해 주신다고? 싶을 정도로 보이지 않는 곳까지 하나하나 꼼꼼하게 해주시는데 이전에 맡겼던 업체들이랑 너무 비교되는 거야ㅠㅠ\n거실 뷰가 좋아서 외창까지 요청했는데 집이 이렇게 달라 보일 수 있나 싶더라ㅋㅋㅋ\n그동안 입주청소에 데인 기억 때문에 걱정이 많았는데 이번에는 업체 알아보느라 고생한 보람이 있었어!!\n진작 이런 업체를 알았으면 얼마나 좋았을까 싶음ㅠㅠ",
    "highlight": "전에 살던 분이 고양이를 키우셨던 집이라 곳곳에 고양이 털도 많고 냄새도 꽤 심했어..\n진짜 이런 곳까지 청소해 주신다고? 싶을 정도로 보이지 않는 곳까지 하나하나 꼼꼼하게 해주시는데 이전에 맡겼던 업체들이랑 너무 비교되는 거야ㅠㅠ\n거실 뷰가 좋아서 외창까지 요청했는데 집이 이렇게 달라 보일 수 있나 싶더라ㅋㅋㅋ",
    "sortOrder": 1
  },
  {
    "id": "seed-review-3",
    "author": "_on*******",
    "rating": 5,
    "source": "Threads",
    "sourceType": "manual",
    "createdAt": "2026-09-16",
    "content": "이제야 정신차리고 쓰는 스레드 입주청소 후기\n요즘 입주청소로 말이 많던데... 힘들게 정한 내돈내산 후기 써볼께\n9/4일날했고 결론은 대만족👍\n일단 작년 실패후기부터 간단하게 말하면 난 신혼집 처음 들어가는게 자취도해본적없는 쌩 독립이라 입주청소를 어떻게 하는지 구하는지도 모르고 일주일전에 숨고통해서 고름..\n가격 낮게부름+추가금파티 베란다장 곰팡이제거만해도 10만원 추가금 불렀으나 곰팡이는 없어지지않았고 as요청했는데 별 달라진게 없어서 내가 두번 더 락스칠해서 없앰..\n21평집을 한달넘게 계속 쓸고 닦고.. 진짜 다시는 생각하고싶지 않음..\n그래서 난 이번엔 절대 실패없다는 생각으로 스레드, 지인추천, 인스타광고 등 10군데정도 견적받음.\n그중에서 상담방식이나 대화가 깔끔하고 구체적으로 말해주고 일 진행상황을 알 수 있고 믿음이 가는곳으로 정함 (느낌이 8할이긴 했어..)😎\n궁금한점은 물어보면 바로바로 알려주셨고 청소 전날 연락주시고 시작시간 정하고 입주청소 진행함\n청소는 9시부터 시작했고 일단 들어오시면서부터 모든곳 구석구석 찍으면서 하자체크해주시고 하나하나 알려주셨음\n나는 외창탈거 청소도 요청했는데 우리집 창이 틀이 주저앉아서 탈거불가.. 창 청소를 못하나 했는데 기계+대표님 손으로 계속 닦아주셨음\n끝나는거 기다리면서 봤는데 안방은 저러다 유리가 없어지는거 아닌가 할정도로 닦고계셨음ㅋㅋㅋ\n9개월정도 비어있던 집이라 안방 화장실에서 개큰 곰팡이파티 난관이있어서 예정시간보다 3시간정도 더 걸렸다고 해주셨었음🥲\n시간이 늦어져도 사소한곳까지 빠지는곳 없는지 체크해주시고 미흡한부분 있으면 바로바로 닦아주시고 끝까지 닦고 닦고 가주셨음\n카톡으로 중간중간 청소하는 과정 사진 영상 보내주시고 특이사항생기면 바로 말해주시고 솔직히 기다리는거말곤 내가 딱히 할게없었음..\n결벽증이 있나 싶을정도로 청소에 진심인사람인데 내가 해야하는 모든 일들을 대신해주신 정도라 너무 만족함😍\n거의 새집 수준으로 깨끗하게해주셨고 대표님 번창해서 다음에 이사갈때도 입주청소 맡기겠다고 말씀드렸음\n내돈내산 경험으로 다른사람한테 추천해도 욕 안먹고 고맙다는 소리 들을거같은 업체임\n(이미 지인들한테는 추천하고다님🤣)\n문득 쓰고싶어서 쓴 아무런 대가없는 내돈내산 후기임",
    "highlight": "카톡으로 중간중간 청소하는 과정 사진 영상 보내주시고 특이사항생기면 바로 말해주시고 솔직히 기다리는거말곤 내가 딱히 할게없었음..\n거의 새집 수준으로 깨끗하게해주셨고 대표님 번창해서 다음에 이사갈때도 입주청소 맡기겠다고 말씀드렸음\n내돈내산 경험으로 다른사람한테 추천해도 욕 안먹고 고맙다는 소리 들을거같은 업체임",
    "sortOrder": 2
  },
  {
    "id": "seed-review-4",
    "author": "eun*********",
    "rating": 5,
    "source": "Threads",
    "sourceType": "manual",
    "createdAt": "2026-08-08",
    "content": "나 진짜 구세주 만났잖아..진짜 찐 내돈내산 후기이벤트면 나 진짜 길다가 코깨짐\n입주청소 4일앞두고 기존 예약한 업체에서 파토내고 다른곳 소개시켜준다고 했는데 거긴 잠수타고 급하게 피드올리고 견적받고 오케이했는데 솔직히 반신반의였어 여태 입주청소 진짜 맘에 든적도없고 항상 골머리 앓았는데 전날 보내주신 문자부터 내 심금을 울림ㅠㅠㅠㅠ\n날이 너무 더워서 점심쯤 커피도 드리고 진짜 너무작지만 식사하시라고 식사비도 챙겨서 갔는데 사장님,직원분들 인상도 너무 좋으시고 믿음이 확가더라? 소통오류때문에 인테리어 후 청소견적이 원래 견적보다 더 나오는건데 사장님이 그냥 추가없이 원래 금액대로 진행해주신다고ㅠ중간중간 링크로 사진업로드,카톡사진,동영상보내주셔,,\n저녁6시쯤 시부모님이 궁금하시다구 같이 구경가자하셔서 갔는데 마무리 된곳만 하나하나 손으로 만져서 분진없다고 보여주시고 우리 시어머님 진짜 꼼꼼하신분인데 보시더니 너무 좋아하셧엌ㅋㅋㅋㅋㅋ\n근데 저녁8시가 넘도록 끝났다고 연락이 없으신거야\n오전9시30분에 시작하셔서 밤 9시넘어서 연락오셨어 끝났다고..구축+인테리어+오래된오염 때문에 열심히 하셨는데 안지워지는 부분은 마음에 걸리셨나봐ㅠ그게 느껴지니까 안지워진 부분은 진짜 보이지도 않더라ㅋㅋㅋㅋㅋㅋ아!청소하시다가 인테리어 하자도 꼼꼼히 다 찍어서 보내주셨어ㅠㅠㅠㅠ\n돌쟁이아기랑 강아지도 있어서 입주청소 더 고민이였는데 남편도 너무 잘알아봤다고 맘에든대ㅠㅠ진작에 왜 사장님이 눈에 띄지않았던걸까,,돈쭐나셨으면 좋겠어 증말\n명함보니까 에어컨청소도 하신다는데 올여름지나면 또 연락드릴꺼야 무조건!!!!!!!!!!!입주청소 고민인 사람들은 진짜 꼭 연락드려봐ㅠ내가 먼저 리뷰써도되냐고 여쭤봄ㅋㅋㅋㅋㅋㅋ진짜 개강추야ㅠ",
    "highlight": "입주청소 4일앞두고 기존 예약한 업체에서 파토내고 … 급하게 피드올리고 견적받고 오케이했는데 솔직히 반신반의였어\n마무리 된곳만 하나하나 손으로 만져서 분진없다고 보여주시고 우리 시어머님 진짜 꼼꼼하신분인데 보시더니 너무 좋아하셧엌ㅋㅋㅋㅋㅋ\n청소하시다가 인테리어 하자도 꼼꼼히 다 찍어서 보내주셨어ㅠㅠㅠㅠ",
    "sortOrder": 3
  }
];

export const seedReviewImages: ReviewImage[] = [
  {
    "id": "seed-review-image-01",
    "src": "/reviews/review-01.jpg",
    "label": "당근 후기",
    "sortOrder": 0
  },
  {
    "id": "seed-review-image-02",
    "src": "/reviews/review-02.jpg",
    "label": "당근 후기",
    "sortOrder": 1
  },
  {
    "id": "seed-review-image-03",
    "src": "/reviews/review-03.jpg",
    "label": "당근 후기",
    "sortOrder": 2
  },
  {
    "id": "seed-review-image-04",
    "src": "/reviews/review-04.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 3
  },
  {
    "id": "seed-review-image-05",
    "src": "/reviews/review-05.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 4
  },
  {
    "id": "seed-review-image-06",
    "src": "/reviews/review-06.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 5
  },
  {
    "id": "seed-review-image-07",
    "src": "/reviews/review-07.jpg",
    "label": "당근 후기",
    "sortOrder": 6
  },
  {
    "id": "seed-review-image-08",
    "src": "/reviews/review-08.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 7
  },
  {
    "id": "seed-review-image-09",
    "src": "/reviews/review-09.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 8
  },
  {
    "id": "seed-review-image-10",
    "src": "/reviews/review-10.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 9
  },
  {
    "id": "seed-review-image-11",
    "src": "/reviews/review-11.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 10
  },
  {
    "id": "seed-review-image-12",
    "src": "/reviews/review-12.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 11
  },
  {
    "id": "seed-review-image-13",
    "src": "/reviews/review-13.jpg",
    "label": "당근 후기",
    "sortOrder": 12
  },
  {
    "id": "seed-review-image-14",
    "src": "/reviews/review-14.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 13
  },
  {
    "id": "seed-review-image-15",
    "src": "/reviews/review-15.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 14
  },
  {
    "id": "seed-review-image-16",
    "src": "/reviews/review-16.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 15
  },
  {
    "id": "seed-review-image-17",
    "src": "/reviews/review-17.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 16
  },
  {
    "id": "seed-review-image-18",
    "src": "/reviews/review-18.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 17
  },
  {
    "id": "seed-review-image-19",
    "src": "/reviews/review-19.jpg",
    "label": "당근 후기",
    "sortOrder": 18
  },
  {
    "id": "seed-review-image-20",
    "src": "/reviews/review-20.jpg",
    "label": "당근 후기",
    "sortOrder": 19
  },
  {
    "id": "seed-review-image-21",
    "src": "/reviews/review-21.jpg",
    "label": "당근 후기",
    "sortOrder": 20
  },
  {
    "id": "seed-review-image-22",
    "src": "/reviews/review-22.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 21
  },
  {
    "id": "seed-review-image-23",
    "src": "/reviews/review-23.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 22
  },
  {
    "id": "seed-review-image-24",
    "src": "/reviews/review-24.jpg",
    "label": "당근 후기",
    "sortOrder": 23
  },
  {
    "id": "seed-review-image-25",
    "src": "/reviews/review-25.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 24
  },
  {
    "id": "seed-review-image-26",
    "src": "/reviews/review-26.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 25
  },
  {
    "id": "seed-review-image-27",
    "src": "/reviews/review-27.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 26
  },
  {
    "id": "seed-review-image-28",
    "src": "/reviews/review-28.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 27
  },
  {
    "id": "seed-review-image-29",
    "src": "/reviews/review-29.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 28
  },
  {
    "id": "seed-review-image-30",
    "src": "/reviews/review-30.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 29
  },
  {
    "id": "seed-review-image-31",
    "src": "/reviews/review-31.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 30
  },
  {
    "id": "seed-review-image-32",
    "src": "/reviews/review-32.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 31
  },
  {
    "id": "seed-review-image-33",
    "src": "/reviews/review-33.jpg",
    "label": "당근 후기",
    "sortOrder": 32
  },
  {
    "id": "seed-review-image-34",
    "src": "/reviews/review-34.jpg",
    "label": "당근 후기",
    "sortOrder": 33
  },
  {
    "id": "seed-review-image-35",
    "src": "/reviews/review-35.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 34
  },
  {
    "id": "seed-review-image-36",
    "src": "/reviews/review-36.jpg",
    "label": "당근 후기",
    "sortOrder": 35
  },
  {
    "id": "seed-review-image-37",
    "src": "/reviews/review-37.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 36
  },
  {
    "id": "seed-review-image-38",
    "src": "/reviews/review-38.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 37
  },
  {
    "id": "seed-review-image-39",
    "src": "/reviews/review-39.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 38
  },
  {
    "id": "seed-review-image-40",
    "src": "/reviews/review-40.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 39
  },
  {
    "id": "seed-review-image-41",
    "src": "/reviews/review-41.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 40
  },
  {
    "id": "seed-review-image-42",
    "src": "/reviews/review-42.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 41
  },
  {
    "id": "seed-review-image-43",
    "src": "/reviews/review-43.jpg",
    "label": "당근 후기",
    "sortOrder": 42
  },
  {
    "id": "seed-review-image-44",
    "src": "/reviews/review-44.jpg",
    "label": "당근 후기",
    "sortOrder": 43
  },
  {
    "id": "seed-review-image-45",
    "src": "/reviews/review-45.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 44
  },
  {
    "id": "seed-review-image-46",
    "src": "/reviews/review-46.jpg",
    "label": "당근 후기",
    "sortOrder": 45
  },
  {
    "id": "seed-review-image-47",
    "src": "/reviews/review-47.jpg",
    "label": "당근 후기",
    "sortOrder": 46
  },
  {
    "id": "seed-review-image-48",
    "src": "/reviews/review-48.jpg",
    "label": "당근 후기",
    "sortOrder": 47
  },
  {
    "id": "seed-review-image-49",
    "src": "/reviews/review-49.jpg",
    "label": "당근 후기",
    "sortOrder": 48
  },
  {
    "id": "seed-review-image-50",
    "src": "/reviews/review-50.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 49
  },
  {
    "id": "seed-review-image-51",
    "src": "/reviews/review-51.jpg",
    "label": "클리닝매니저 인증 후기",
    "sortOrder": 50
  },
  {
    "id": "seed-review-image-52",
    "src": "/reviews/review-52.jpg",
    "label": "당근 후기",
    "sortOrder": 51
  }
];

export async function listPortfolioItems() {
  const db = runtimeEnv.DB;
  if (!db) return seedPortfolio;

  try {
    await ensureSchema(db);
    const result = await db
      .prepare(
        `SELECT id, title, category, location, completed_at, summary, before_key, after_key, split_src, sort_order, created_at
         FROM portfolio_items
         ORDER BY sort_order ASC, created_at DESC
         LIMIT 30`,
      )
      .all<PortfolioRow>();

    return (result.results ?? []).map(toPortfolioItem);
  } catch {
    return seedPortfolio;
  }
}

export async function listReviews() {
  const { reviews, settings } = await listReviewsForAdmin();
  if (reviews.length < 2) return reviews;

  const selectedId = settings.randomReview
    ? reviews[Math.floor(Math.random() * reviews.length)]?.id
    : settings.featuredReviewId;
  const selectedIndex = reviews.findIndex((review) => review.id === selectedId);
  if (selectedIndex <= 0) return reviews;

  const selected = reviews[selectedIndex];
  return [selected, ...reviews.slice(0, selectedIndex), ...reviews.slice(selectedIndex + 1)];
}

export async function listReviewsForAdmin(): Promise<{
  reviews: ReviewItem[];
  settings: ReviewDisplaySettings;
}> {
  const db = runtimeEnv.DB;
  if (!db) return { reviews: seedReviews, settings: defaultReviewSettings };

  try {
    await ensureSchema(db);
    const result = await db
      .prepare(
        `SELECT id, author, rating, content, source, source_url, source_type, sort_order, created_at, highlight
         FROM reviews
         ORDER BY sort_order ASC, created_at DESC
         LIMIT 30`,
      )
      .all<ReviewRow>();

    const settings = await getReviewDisplaySettings(db);
    return {
      reviews: (result.results ?? []).map(toReviewItem),
      settings,
    };
  } catch {
    return { reviews: seedReviews, settings: defaultReviewSettings };
  }
}

export async function createPortfolioItem(formData: FormData) {
  const db = requireDb();
  await ensureSchema(db);

  const title = requireText(formData, "title");
  const category = requireText(formData, "category");
  const location = optionalText(formData, "location");
  const completedAt =
    optionalText(formData, "completedAt") || new Date().toISOString().slice(0, 10);
  const summary = requireText(formData, "summary");
  const before = await imageUrl(formData, "before", true);
  const after = await imageUrl(formData, "after", true);
  const id = crypto.randomUUID();
  const beforeKey = before!;
  const afterKey = after!;
  const now = Date.now();

  await db.batch([
    db.prepare("UPDATE portfolio_items SET sort_order = sort_order + 1"),
    db.prepare(
      `INSERT INTO portfolio_items
       (id, title, category, location, completed_at, summary, before_key, after_key, split_src, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', 0, ?)`,
    )
    .bind(
      id,
      title,
      category,
      location,
      completedAt,
      summary,
      beforeKey,
      afterKey,
      now,
    ),
  ]);

  return {
    id,
    title,
    category,
    location,
    completedAt,
    summary,
    beforeSrc: mediaPath(beforeKey),
    afterSrc: mediaPath(afterKey),
    source: "custom" as const,
    sortOrder: 0,
  };
}

export async function updatePortfolioItem(formData: FormData) {
  const db = requireDb();
  await ensureSchema(db);

  const id = requireText(formData, "id");
  const existing = await db
    .prepare("SELECT before_key, after_key, split_src, sort_order, created_at FROM portfolio_items WHERE id = ?")
    .bind(id)
    .first<{ before_key: string; after_key: string; split_src: string; sort_order: number; created_at: number }>();
  if (!existing) throw new Error("수정할 포트폴리오를 찾지 못했습니다.");

  const title = requireText(formData, "title");
  const category = requireText(formData, "category");
  const location = optionalText(formData, "location");
  const completedAt = optionalText(formData, "completedAt") || new Date().toISOString().slice(0, 10);
  const summary = requireText(formData, "summary");
  const before = await imageUrl(formData, "before");
  const after = await imageUrl(formData, "after");
  if (existing.split_src && Boolean(before) !== Boolean(after)) {
    throw new Error("기본 비교 사진을 교체할 때는 작업 전/후 이미지를 모두 선택해 주세요.");
  }
  const beforeKey = before ? before : existing.before_key;
  const afterKey = after ? after : existing.after_key;
  const splitSrc = before && after ? "" : existing.split_src;

  await db.prepare(
    `UPDATE portfolio_items SET title = ?, category = ?, location = ?, completed_at = ?,
     summary = ?, before_key = ?, after_key = ?, split_src = ? WHERE id = ?`,
  ).bind(title, category, location, completedAt, summary, beforeKey, afterKey, splitSrc, id).run();

  if (before && existing.before_key !== beforeKey) await deleteImage(existing.before_key);
  if (after && existing.after_key !== afterKey) await deleteImage(existing.after_key);
  return toPortfolioItem({ id, title, category, location, completed_at: completedAt, summary, before_key: beforeKey, after_key: afterKey, split_src: splitSrc, sort_order: existing.sort_order, created_at: existing.created_at });
}

export async function deletePortfolioItem(idValue: unknown) {
  const id = cleanString(idValue);
  if (!id) throw new Error("삭제할 포트폴리오를 선택해 주세요.");
  const db = requireDb();
  await ensureSchema(db);
  const existing = await db.prepare("SELECT before_key, after_key FROM portfolio_items WHERE id = ?").bind(id).first<{ before_key: string; after_key: string }>();
  if (!existing) throw new Error("삭제할 포트폴리오를 찾지 못했습니다.");
  await db.prepare("DELETE FROM portfolio_items WHERE id = ?").bind(id).run();
  await Promise.all(
    [existing.before_key, existing.after_key]
      .filter(Boolean)
      .map((key) => deleteImage(key)),
  );
}

export async function createReviewItem(payload: unknown) {
  const db = requireDb();
  await ensureSchema(db);

  if (!payload || typeof payload !== "object") {
    throw new Error("후기 내용을 확인해 주세요.");
  }

  const value = payload as Record<string, unknown>;
  const author = cleanString(value.author);
  const content = cleanString(value.content);
  const rating = Number(value.rating);
  const source = cleanString(value.source) || "관리자 직접 게시";
  const sourceUrl = cleanString(value.sourceUrl);
  const sourceType = value.sourceType === "daangn" ? "daangn" : "manual";
  const highlight = cleanString(value.highlight);

  if (!author) throw new Error("작성자를 입력해 주세요.");
  if (!content) throw new Error("후기 내용을 입력해 주세요.");
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    throw new Error("평점은 1점에서 5점 사이여야 합니다.");
  }

  const id = crypto.randomUUID();
  const now = Date.now();
  await db.batch([
    db.prepare("UPDATE reviews SET sort_order = sort_order + 1"),
    db.prepare(
      `INSERT INTO reviews
       (id, author, rating, content, source, source_url, source_type, sort_order, created_at, highlight)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
    )
    .bind(id, author, rating, content, source, sourceUrl, sourceType, now, highlight),
  ]);

  return {
    id,
    author,
    rating,
    content,
    source,
    sourceUrl,
    sourceType,
    createdAt: new Date(now).toISOString(),
    sortOrder: 0,
    highlight,
  };
}

export async function updateContentOrder(kindValue: unknown, idsValue: unknown) {
  const kind = kindValue === "portfolio" || kindValue === "review" || kindValue === "reviewImage" ? kindValue : "";
  const ids = Array.isArray(idsValue)
    ? idsValue.map(cleanString).filter(Boolean)
    : [];
  if (!kind || !ids.length || ids.length > 500 || new Set(ids).size !== ids.length) {
    throw new Error("변경할 콘텐츠 순서를 확인해 주세요.");
  }

  const db = requireDb();
  await ensureSchema(db);
  const table = kind === "portfolio" ? "portfolio_items" : kind === "review" ? "reviews" : "review_images";
  await db.batch(
    ids.map((id, index) => db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`).bind(index, id)),
  );
}

export async function updateReviewItem(payload: unknown) {
  const value = reviewPayload(payload, true);
  const db = requireDb();
  await ensureSchema(db);
  const result = await db.prepare(
    `UPDATE reviews SET author = ?, rating = ?, content = ?, source = ?, source_url = ?, source_type = ?, highlight = ? WHERE id = ?`,
  ).bind(value.author, value.rating, value.content, value.source, value.sourceUrl, value.sourceType, value.highlight, value.id).run();
  if (!result.meta.changes) throw new Error("수정할 후기를 찾지 못했습니다.");
}

export async function deleteReviewItem(idValue: unknown) {
  const id = cleanString(idValue);
  if (!id) throw new Error("삭제할 후기를 선택해 주세요.");
  const db = requireDb();
  await ensureSchema(db);
  const result = await db.prepare("DELETE FROM reviews WHERE id = ?").bind(id).run();
  if (!result.meta.changes) throw new Error("삭제할 후기를 찾지 못했습니다.");
}

export async function updateReviewDisplaySettings(payload: unknown) {
  if (!payload || typeof payload !== "object") throw new Error("후기 표시 설정을 확인해 주세요.");
  const value = payload as Record<string, unknown>;
  const featuredReviewId = cleanString(value.featuredReviewId);
  const randomReview = value.randomReview === true;
  const db = requireDb();
  await ensureSchema(db);
  await db.prepare(
    `INSERT INTO site_settings (id, featured_review_id, random_review)
     VALUES ('review_display', ?, ?)
     ON CONFLICT(id) DO UPDATE SET featured_review_id = excluded.featured_review_id, random_review = excluded.random_review`,
  ).bind(featuredReviewId, randomReview ? 1 : 0).run();
  return { featuredReviewId, randomReview };
}


type ReviewImageRow = { id: string; src: string; label: string; sort_order: number };
type QuoteRow = { id: string; status: string; created_at: number; answers: string; photos: string };

export async function listReviewImages(): Promise<ReviewImage[]> {
  const db = runtimeEnv.DB;
  if (!db) return seedReviewImages;
  try {
    await ensureSchema(db);
    const result = await db.prepare(
      "SELECT id, src, label, sort_order FROM review_images ORDER BY sort_order ASC, created_at DESC LIMIT 300",
    ).all<ReviewImageRow>();
    return (result.results ?? []).map((row) => ({ id: row.id, src: row.src, label: row.label, sortOrder: row.sort_order }));
  } catch {
    return seedReviewImages;
  }
}

export async function createReviewImages(payload: unknown) {
  if (!payload || typeof payload !== "object") throw new Error("후기 이미지를 확인해 주세요.");
  const value = payload as Record<string, unknown>;
  const label = cleanString(value.label) || "고객 후기";
  const srcs = Array.isArray(value.srcs) ? value.srcs.map(cleanString).filter(Boolean) : [];
  if (!srcs.length || srcs.length > 30) throw new Error("후기 이미지는 한 번에 1~30장까지 올릴 수 있습니다.");
  for (const src of srcs) await verifyBlobImage(src, "reviews/");
  const db = requireDb();
  await ensureSchema(db);
  const now = Date.now();
  await db.batch([
    db.prepare("UPDATE review_images SET sort_order = sort_order + ?").bind(srcs.length),
    ...srcs.map((src, index) => db.prepare(
      "INSERT INTO review_images (id, src, label, sort_order, created_at) VALUES (?, ?, ?, ?, ?)",
    ).bind(crypto.randomUUID(), src, label, index, now)),
  ]);
}

export async function deleteReviewImage(idValue: unknown) {
  const id = cleanString(idValue);
  if (!id) throw new Error("삭제할 후기 이미지를 선택해 주세요.");
  const db = requireDb();
  await ensureSchema(db);
  const existing = await db.prepare("SELECT src FROM review_images WHERE id = ?").bind(id).first<{ src: string }>();
  if (!existing) throw new Error("삭제할 후기 이미지를 찾지 못했습니다.");
  await db.prepare("DELETE FROM review_images WHERE id = ?").bind(id).run();
  await deleteImage(existing.src);
}

const quoteFieldLimit = 2000;

export async function createQuoteRequest(payload: unknown) {
  if (!payload || typeof payload !== "object") throw new Error("견적 내용을 확인해 주세요.");
  const value = payload as Record<string, unknown>;
  const rawAnswers = value.answers;
  if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) throw new Error("견적 내용을 확인해 주세요.");
  const answers: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(rawAnswers as Record<string, unknown>).slice(0, 60)) {
    if (!/^[a-zA-Z]{1,40}$/.test(key)) continue;
    if (typeof item === "string") answers[key] = item.trim().slice(0, quoteFieldLimit);
    else if (typeof item === "number" && Number.isFinite(item)) answers[key] = item;
    else if (typeof item === "boolean") answers[key] = item;
    else if (Array.isArray(item)) answers[key] = item.filter((v) => typeof v === "string").slice(0, 30).map((v) => (v as string).slice(0, 100));
  }
  const name = typeof answers.name === "string" ? answers.name : "";
  const phone = typeof answers.phone === "string" ? answers.phone : "";
  if (!name) throw new Error("이름을 입력해 주세요.");
  if (!/^[0-9\-\s+]{9,20}$/.test(phone)) throw new Error("연락처를 정확히 입력해 주세요.");
  if (answers.agree !== true) throw new Error("개인정보 수집·이용에 동의해 주세요.");
  const photos = Array.isArray(value.photos) ? value.photos.map(cleanString).filter(Boolean).slice(0, 15) : [];
  for (const src of photos) await verifyBlobImage(src, "quotes/");
  const db = requireDb();
  await ensureSchema(db);
  const id = crypto.randomUUID();
  await db.prepare(
    "INSERT INTO quote_requests (id, status, created_at, answers, photos) VALUES (?, 'new', ?, ?, ?)",
  ).bind(id, Date.now(), JSON.stringify(answers), JSON.stringify(photos)).run();
  await notifyNewQuote(answers, photos.length);
  return { id };
}

export async function listQuoteRequests(): Promise<QuoteRequest[]> {
  const db = requireDb();
  await ensureSchema(db);
  const result = await db.prepare(
    "SELECT id, status, created_at, answers, photos FROM quote_requests ORDER BY created_at DESC LIMIT 200",
  ).all<QuoteRow>();
  return (result.results ?? []).map((row) => ({
    id: row.id,
    status: row.status === "contacted" || row.status === "done" ? row.status : "new",
    createdAt: new Date(row.created_at).toISOString(),
    answers: safeJson<Record<string, unknown>>(row.answers, {}),
    photos: safeJson<string[]>(row.photos, []),
  }));
}

export async function updateQuoteStatus(payload: unknown) {
  if (!payload || typeof payload !== "object") throw new Error("변경할 견적을 확인해 주세요.");
  const value = payload as Record<string, unknown>;
  const id = cleanString(value.id);
  const status = value.status === "contacted" || value.status === "done" ? value.status : "new";
  if (!id) throw new Error("변경할 견적을 선택해 주세요.");
  const db = requireDb();
  await ensureSchema(db);
  await db.prepare("UPDATE quote_requests SET status = ? WHERE id = ?").bind(status, id).run();
}

export async function deleteQuoteRequest(idValue: unknown) {
  const id = cleanString(idValue);
  if (!id) throw new Error("삭제할 견적을 선택해 주세요.");
  const db = requireDb();
  await ensureSchema(db);
  const existing = await db.prepare("SELECT photos FROM quote_requests WHERE id = ?").bind(id).first<{ photos: string }>();
  if (!existing) throw new Error("삭제할 견적을 찾지 못했습니다.");
  await db.prepare("DELETE FROM quote_requests WHERE id = ?").bind(id).run();
  await Promise.all(safeJson<string[]>(existing.photos, []).map((src) => deleteImage(src).catch(() => undefined)));
}

export async function listUnsyncedQuoteRequests(): Promise<QuoteRequest[]> {
  const db = requireDb();
  await ensureSchema(db);
  const result = await db.prepare(
    "SELECT id, status, created_at, answers, photos FROM quote_requests WHERE synced_at IS NULL ORDER BY created_at ASC LIMIT 50",
  ).all<QuoteRow>();
  return (result.results ?? []).map((row) => ({
    id: row.id,
    status: row.status === "contacted" || row.status === "done" ? row.status : "new",
    createdAt: new Date(row.created_at).toISOString(),
    answers: safeJson<Record<string, unknown>>(row.answers, {}),
    photos: safeJson<string[]>(row.photos, []),
  }));
}

export async function markQuoteSynced(idValue: unknown, officeIdValue: unknown) {
  const id = cleanString(idValue);
  if (!id) throw new Error("견적을 선택해 주세요.");
  const db = requireDb();
  await ensureSchema(db);
  await db.prepare("UPDATE quote_requests SET synced_at = ?, office_id = ? WHERE id = ?").bind(Date.now(), cleanString(officeIdValue), id).run();
}

// LIVEN OFFICE 연동 점검용: 최근 요청이 홈페이지까지 왔는지 기록합니다.
export async function recordOfficeAttempt(info: { ok: boolean; reason: string; agent: string; keyLength: number }) {
  const db = runtimeEnv.DB;
  if (!db) return;
  try {
    await db.prepare(
      "CREATE TABLE IF NOT EXISTS office_sync_log (at INTEGER NOT NULL, ok INTEGER NOT NULL, reason TEXT NOT NULL, agent TEXT NOT NULL, key_length INTEGER NOT NULL)",
    ).run();
    await db.prepare("INSERT INTO office_sync_log (at, ok, reason, agent, key_length) VALUES (?, ?, ?, ?, ?)")
      .bind(Date.now(), info.ok ? 1 : 0, info.reason.slice(0, 200), info.agent.slice(0, 200), info.keyLength).run();
    await db.prepare("DELETE FROM office_sync_log WHERE at < ?").bind(Date.now() - 7 * 24 * 3600 * 1000).run();
  } catch {
    // 기록 실패는 무시합니다.
  }
}

export async function listOfficeAttempts() {
  const db = requireDb();
  try {
    const result = await db.prepare("SELECT at, ok, reason, agent, key_length FROM office_sync_log ORDER BY at DESC LIMIT 20").all();
    return result.results ?? [];
  } catch {
    return [];
  }
}

function safeJson<T>(value: string, fallback: T): T {
  try { return JSON.parse(value) as T; } catch { return fallback; }
}


export async function verifyAdminRequest(request: Request) {
  const incomingPin = request.headers.get("x-admin-pin")?.trim() ?? "";
  const db = runtimeEnv.DB;

  if (db) {
    await ensureSchema(db);
    const saved = await db.prepare(
      "SELECT pin_hash, pin_salt FROM admin_settings WHERE id = 'primary'",
    ).first<{ pin_hash: string; pin_salt: string }>();
    if (saved) {
      const incomingHash = await hashAdminPin(incomingPin, saved.pin_salt);
      if (incomingHash === saved.pin_hash) return;
      throw new Error("관리자 코드가 올바르지 않습니다.");
    }
  }

  const configuredPin = cleanString(runtimeEnv.ADMIN_PIN) || (process.env.NODE_ENV === "production" ? "" : demoAdminPin);

  if (!configuredPin || incomingPin !== configuredPin) {
    throw new Error("관리자 코드가 올바르지 않습니다.");
  }
}

export async function updateAdminPin(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    throw new Error("새 관리자 코드를 확인해 주세요.");
  }
  const value = payload as Record<string, unknown>;
  const newPin = cleanString(value.newPin);
  const confirmPin = cleanString(value.confirmPin);
  if (!/^\d{4,20}$/.test(newPin)) {
    throw new Error("관리자 코드는 숫자 4~20자리로 입력해 주세요.");
  }
  if (newPin !== confirmPin) {
    throw new Error("새 관리자 코드가 서로 일치하지 않습니다.");
  }

  const db = requireDb();
  await ensureSchema(db);
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = bytesToHex(saltBytes);
  const pinHash = await hashAdminPin(newPin, salt);
  await db.prepare(
    `INSERT INTO admin_settings (id, pin_hash, pin_salt, updated_at)
     VALUES ('primary', ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET pin_hash = excluded.pin_hash, pin_salt = excluded.pin_salt, updated_at = excluded.updated_at`,
  ).bind(pinHash, salt, Date.now()).run();
}

async function ensureSchema(db: Database) {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS portfolio_items (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        location TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        summary TEXT NOT NULL,
        before_key TEXT NOT NULL,
        after_key TEXT NOT NULL,
        split_src TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
    ),
    db.prepare(
      `CREATE INDEX IF NOT EXISTS portfolio_items_created_at_idx
       ON portfolio_items (created_at)`,
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        author TEXT NOT NULL,
        rating REAL NOT NULL,
        content TEXT NOT NULL,
        source TEXT NOT NULL,
        source_url TEXT NOT NULL DEFAULT '',
        source_type TEXT NOT NULL DEFAULT 'manual',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
    ),
    db.prepare(
      `CREATE INDEX IF NOT EXISTS reviews_created_at_idx
       ON reviews (created_at)`,
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS site_settings (
        id TEXT PRIMARY KEY,
        featured_review_id TEXT NOT NULL DEFAULT '',
        random_review INTEGER NOT NULL DEFAULT 0
      )`,
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS review_images (
        id TEXT PRIMARY KEY,
        src TEXT NOT NULL,
        label TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS quote_requests (
        id TEXT PRIMARY KEY,
        status TEXT NOT NULL DEFAULT 'new',
        created_at INTEGER NOT NULL,
        answers TEXT NOT NULL,
        photos TEXT NOT NULL DEFAULT '[]'
      )`,
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS admin_settings (
        id TEXT PRIMARY KEY,
        pin_hash TEXT NOT NULL,
        pin_salt TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      )`,
    ),
  ]);

  await ensureColumn(db, "portfolio_items", "split_src", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(db, "portfolio_items", "sort_order", "INTEGER NOT NULL DEFAULT 0");
  await ensureColumn(db, "reviews", "sort_order", "INTEGER NOT NULL DEFAULT 0");
  await ensureColumn(db, "reviews", "highlight", "TEXT NOT NULL DEFAULT ''");
  await ensureColumn(db, "quote_requests", "synced_at", "INTEGER");
  await ensureColumn(db, "quote_requests", "office_id", "TEXT NOT NULL DEFAULT ''");
  await ensureSeedContent(db);
}

async function ensureColumn(
  db: Database,
  table: "portfolio_items" | "reviews" | "review_images" | "quote_requests",
  column: string,
  definition: string,
) {
  const columns = await db.prepare(`PRAGMA table_info(${table})`).all<{ name: string }>();
  if ((columns.results ?? []).some((item) => item.name === column)) return;
  await db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`).run();
}

async function ensureSeedContent(db: Database) {
  const seeded = await db.prepare(
    "SELECT id FROM site_settings WHERE id = 'seed_content_v1'",
  ).first<{ id: string }>();
  if (seeded) return;

  const portfolioCount = await db.prepare(
    "SELECT COUNT(*) AS count FROM portfolio_items",
  ).first<{ count: number }>();
  const reviewCount = await db.prepare(
    "SELECT COUNT(*) AS count FROM reviews",
  ).first<{ count: number }>();

  const portfolioOffset = Number(portfolioCount?.count ?? 0);
  const reviewOffset = Number(reviewCount?.count ?? 0);
  const statements = [
    ...seedPortfolio.map((item, index) => db.prepare(
      `INSERT OR IGNORE INTO portfolio_items
       (id, title, category, location, completed_at, summary, before_key, after_key, split_src, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, '', '', ?, ?, 0)`,
    ).bind(
      item.id,
      item.title,
      item.category,
      item.location,
      item.completedAt,
      item.summary,
      item.splitSrc ?? "",
      portfolioOffset + index,
    )),
    ...seedReviews.map((review, index) => db.prepare(
      `INSERT OR IGNORE INTO reviews
       (id, author, rating, content, source, source_url, source_type, sort_order, created_at, highlight)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(
      review.id,
      review.author,
      review.rating,
      review.content,
      review.source,
      review.sourceUrl ?? "",
      review.sourceType,
      reviewOffset + index,
      Date.parse(review.createdAt) || 0,
      review.highlight,
    )),
    ...seedReviewImages.map((image) => db.prepare(
      "INSERT OR IGNORE INTO review_images (id, src, label, sort_order, created_at) VALUES (?, ?, ?, ?, 0)",
    ).bind(image.id, image.src, image.label, image.sortOrder)),
    db.prepare(
      `INSERT OR IGNORE INTO site_settings (id, featured_review_id, random_review)
       VALUES ('seed_content_v1', '', 0)`,
    ),
  ];
  await db.batch(statements);
}

const defaultReviewSettings: ReviewDisplaySettings = {
  featuredReviewId: "seed-review-1",
  randomReview: false,
};

async function getReviewDisplaySettings(db: Database) {
  const row = await db.prepare(
    "SELECT featured_review_id, random_review FROM site_settings WHERE id = 'review_display'",
  ).first<ReviewDisplayRow>();
  return row
    ? { featuredReviewId: row.featured_review_id, randomReview: Boolean(row.random_review) }
    : defaultReviewSettings;
}

function requireDb() {
  if (!runtimeEnv.DB) {
    throw new Error("Turso 데이터베이스 연결이 필요합니다.");
  }
  return runtimeEnv.DB;
}


function toPortfolioItem(row: PortfolioRow): PortfolioItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    location: row.location,
    completedAt: row.completed_at,
    summary: row.summary,
    beforeSrc: row.before_key ? mediaPath(row.before_key) : undefined,
    afterSrc: row.after_key ? mediaPath(row.after_key) : undefined,
    splitSrc: row.split_src || undefined,
    source: row.id.startsWith("seed-") ? "seed" : "custom",
    sortOrder: row.sort_order,
  };
}

function toReviewItem(row: ReviewRow): ReviewItem {
  return {
    id: row.id,
    author: row.author,
    rating: row.rating,
    content: row.content,
    source: row.source,
    sourceUrl: row.source_url,
    sourceType: row.source_type,
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : "",
    sortOrder: row.sort_order,
    highlight: row.highlight ?? "",
  };
}

async function hashAdminPin(pin: string, saltHex: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: 120_000,
      salt: hexToBytes(saltHex),
    },
    key,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(value: string) {
  if (!/^[0-9a-f]{32}$/i.test(value)) {
    throw new Error("저장된 관리자 코드 형식이 올바르지 않습니다.");
  }
  return Uint8Array.from(value.match(/.{2}/g) ?? [], (pair) => Number.parseInt(pair, 16));
}


function requireText(formData: FormData, key: string) {
  const value = optionalText(formData, key);
  if (!value) throw new Error("필수 입력값을 확인해 주세요.");
  return value;
}

function optionalText(formData: FormData, key: string) {
  return cleanString(formData.get(key));
}

function cleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function reviewPayload(payload: unknown, requireId = false) {
  if (!payload || typeof payload !== "object") throw new Error("후기 내용을 확인해 주세요.");
  const value = payload as Record<string, unknown>;
  const id = cleanString(value.id);
  const author = cleanString(value.author);
  const content = cleanString(value.content);
  const rating = Number(value.rating);
  const source = cleanString(value.source) || "관리자 직접 게시";
  const sourceUrl = cleanString(value.sourceUrl);
  const sourceType = value.sourceType === "daangn" ? "daangn" as const : "manual" as const;
  const highlight = cleanString(value.highlight);
  if (requireId && !id) throw new Error("수정할 후기를 선택해 주세요.");
  if (!author) throw new Error("작성자를 입력해 주세요.");
  if (!content) throw new Error("후기 내용을 입력해 주세요.");
  if (!Number.isFinite(rating) || rating < 1 || rating > 5) throw new Error("평점은 1점에서 5점 사이여야 합니다.");
  return { id, author, content, rating, source, sourceUrl, sourceType, highlight };
}

async function imageUrl(formData: FormData, key: string, required = false) {
  const value = cleanString(formData.get(key));
  if (!value && !required) return null;
  if (!value) throw new Error("작업 전/후 이미지를 모두 선택해 주세요.");
  await verifyBlobImage(value, "portfolio/");
  return value;
}
async function verifyBlobImage(value: string, prefix: "portfolio/" | "reviews/" | "quotes/") {
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("업로드한 이미지 경로가 올바르지 않습니다."); }
  const storeId = process.env.BLOB_READ_WRITE_TOKEN?.split("_")[3]?.toLowerCase();
  if (!storeId || url.protocol !== "https:" || url.hostname !== storeId + ".public.blob.vercel-storage.com" || !url.pathname.startsWith("/" + prefix)) throw new Error("업로드한 이미지 경로가 올바르지 않습니다.");
  const file = await head(value);
  const allowed = prefix === "quotes/" ? ["image/jpeg", "image/png", "image/webp", "application/pdf"] : ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.contentType) || file.size > maxImageBytes) throw new Error("이미지 형식 또는 크기를 확인해 주세요.");
}
async function deleteImage(url: string) {
  if (url.startsWith("https://")) await del(url);
}
function mediaPath(key: string) { return key; }
