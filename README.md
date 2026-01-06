# 🧩 직소 퍼즐 게임

나만의 사진으로 직소 퍼즐을 만들어 즐기는 웹 기반 퍼즐 게임입니다.

## ✨ 주요 기능

### 🎮 게임 모드
- **자유 모드**: 시간 제한 없이 편안하게 퍼즐 맞추기
- **타임어택 모드**: 제한 시간 내에 퍼즐 완성하기

### 🎯 난이도 선택
- **쉬움**: 3×3 (9조각) - 2분
- **보통**: 4×4 (16조각) - 5분
- **어려움**: 5×5 (25조각) - 8분
- **전문가**: 6×6 (36조각) - 10분

### 🌟 게임 기능
- 📸 갤러리에서 사진 선택
- 🖱️ 드래그 앤 드롭으로 퍼즐 조각 배치
- 📱 터치 스크린 완벽 지원
- ⏱️ 실시간 타이머
- 💡 힌트 시스템
- 🏆 점수 및 메달 시스템
- 📊 통계 추적 (플레이 횟수, 최고 기록, 총 점수)
- 🎉 완성 시 축하 애니메이션

### 💰 광고 시스템
- 배너 광고 (메인 화면, 게임 화면)
- 전면 광고 (3게임마다)
- 보상형 광고 (점수 2배 보상)

## 🚀 실행 방법

### 1. 로컬에서 실행

간단한 HTTP 서버로 실행하세요:

#### Python 사용 (Python 3)
```bash
python -m http.server 8000
```

#### Node.js 사용
```bash
npx http-server
```

#### PHP 사용
```bash
php -S localhost:8000
```

그 다음 브라우저에서 `http://localhost:8000` 접속

### 2. 파일 직접 열기
`index.html` 파일을 브라우저에서 직접 열어도 됩니다.

## 📱 안드로이드 앱으로 설치

### PWA (Progressive Web App) 설치
1. Chrome 브라우저에서 웹사이트 접속
2. 메뉴(⋮) → "홈 화면에 추가" 선택
3. 앱처럼 사용 가능!

### APK 빌드 (선택사항)
PWA를 네이티브 앱으로 변환하려면:

1. **TWA (Trusted Web Activity) 사용**
   - Android Studio에서 TWA 프로젝트 생성
   - 웹사이트 URL 설정
   - APK 빌드

2. **PWA Builder 사용** (추천)
   - https://www.pwabuilder.com/ 접속
   - 웹사이트 URL 입력
   - Android 패키지 생성 및 다운로드

## 💰 Google AdSense 설정

### 1. AdSense 계정 생성
1. https://www.google.com/adsense/ 접속
2. 계정 생성 및 승인 대기

### 2. Publisher ID 설정
`adsense-config.js` 파일을 열고 본인의 정보로 수정:

```javascript
const ADSENSE_CONFIG = {
    publisherId: 'ca-pub-XXXXXXXXXXXXXXXX', // 본인의 Publisher ID
    
    adUnits: {
        mainBanner: 'XXXXXXXXXX', // 광고 단위 ID
        gameBanner: 'XXXXXXXXXX',
        interstitial: 'XXXXXXXXXX',
        rewarded: 'XXXXXXXXXX'
    },
    
    settings: {
        testMode: false, // 배포 시 false로 변경
        autoShow: true,
        interstitialFrequency: 3
    }
};
```

### 3. 광고 단위 생성
1. AdSense 대시보드에서 "광고" → "광고 단위" 선택
2. "디스플레이 광고" 생성
3. 생성된 광고 단위 ID를 `adsense-config.js`에 입력

## 🌐 배포 방법

### GitHub Pages
```bash
# 저장소에 푸시
git add .
git commit -m "Initial commit"
git push origin main

# Settings → Pages에서 배포 설정
```

### Netlify
1. https://www.netlify.com/ 접속
2. "New site from Git" 선택
3. 저장소 연결 및 배포

### Vercel
```bash
npm i -g vercel
vercel
```

## 📂 프로젝트 구조

```
jigsaw/
├── index.html           # 메인 HTML
├── styles.css           # 스타일시트
├── app.js              # 게임 로직
├── adsense-config.js   # 광고 설정
├── manifest.json       # PWA 매니페스트
├── service-worker.js   # 서비스 워커
└── README.md          # 문서
```

## 🎨 디자인 특징

- 🌈 그라디언트 배경
- 🎯 모던하고 세련된 UI
- 📱 반응형 디자인
- ✨ 부드러운 애니메이션
- 🎨 직관적인 사용자 경험

## 🔧 기술 스택

- **HTML5**: 구조
- **CSS3**: 스타일링 (Flexbox, Grid, Animations)
- **Vanilla JavaScript**: 게임 로직
- **Canvas API**: 이미지 처리
- **Drag and Drop API**: 퍼즐 조작
- **Local Storage**: 데이터 저장
- **Service Worker**: 오프라인 지원
- **PWA**: 앱 설치 기능

## 📊 수익화 전략

1. **배너 광고**: 지속적인 노출
2. **전면 광고**: 3게임마다 표시
3. **보상형 광고**: 사용자 선택 시 점수 2배
4. **프리미엄 버전**: 광고 제거 옵션 (추가 개발 필요)

## 🔐 개인정보 보호

- 선택한 사진은 브라우저 내에서만 처리
- 서버로 전송되지 않음
- 로컬 스토리지에만 통계 저장

## 📝 라이선스

MIT License - 자유롭게 사용, 수정, 배포 가능

## 🤝 기여

이슈 및 풀 리퀘스트 환영합니다!

## 📞 문의

문제가 있거나 제안사항이 있으시면 이슈를 등록해주세요.

---

**즐거운 퍼즐 게임 되세요! 🧩✨**



