// 사이트 설정. 내용(글·세션·사진)은 content/ 폴더의 YAML 파일에서 고칩니다.

export default {
  // 이미지 넣는 방식
  //   'inline' : 키비주얼·로고를 HTML 안에 넣습니다. 파일 하나만 붙여 넣으면 끝나지만 용량이 큽니다.
  //   'url'    : assetBaseUrl 아래에 올려 둔 파일을 주소로 불러옵니다. HTML이 가벼워집니다.
  // 환경변수 C4K_ASSET_BASE 를 주면 'url' 방식으로 빌드합니다.
  //   예) C4K_ASSET_BASE=https://example.org/conference/assets npm run build
  assets: process.env.C4K_ASSET_BASE ? 'url' : 'inline',
  assetBaseUrl: (process.env.C4K_ASSET_BASE || '').replace(/\/+$/, ''),

  // 행사 사진. 사진은 HTML에 넣지 않고 주소로 불러옵니다.
  //   npm run photos 가 images/ 의 원본을 줄여 photos/ 에 만듭니다(파일 이름은 내용에서 만든 해시).
  //   baseUrl 은 그 photos/ 폴더가 올라가 있는 주소입니다. 기본값은 이 저장소를 jsDelivr 로 내보내는 주소라서
  //   photos/ 를 GitHub main 브랜치에 올리면 바로 보입니다. 다른 곳(믹스온 파일함 등)에 올렸다면
  //   C4K_PHOTO_BASE=https://…/photos npm run build 처럼 주소를 바꿔 빌드합니다.
  //   미리보기(npm run dev)는 이 값과 상관없이 내 컴퓨터의 photos/ 를 씁니다.
  photos: {
    baseUrl: (process.env.C4K_PHOTO_BASE || 'https://cdn.jsdelivr.net/gh/Code-for-Korea/c4k-conference@main/photos').replace(/\/+$/, ''),
  },

  // 믹스온에 만든 페이지 주소. 페이지끼리 서로 이 주소로 연결합니다.
  pages: {
    conference2026: '/pages/conference-2026',
    about: '/pages/civic-tech-conference',
  },

  // 만들 페이지. false 로 둔 페이지는 dist/ 와 미리보기에 만들지 않습니다.
  // 소개 페이지는 지난 회차 기록을 정리한 뒤 true 로 바꿔 발행합니다.
  // (true 로 바꿀 때 content/conference-2026.yaml 의 archive.show 도 함께 켜야 2026 페이지에서 소개 페이지로 이어집니다)
  publish: {
    about: false,
  },

  // 코드포코리아 누리집 안의 다른 주소
  links: {
    home: 'https://codefor.kr/',
    c4kAbout: 'https://codefor.kr/pages/597',
    meetHack: 'https://codefor.kr/boards/meet-hack',
    contactEmail: 'contact@codefor.kr',
  },
};
