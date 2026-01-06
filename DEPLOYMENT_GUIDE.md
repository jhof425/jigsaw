# 📱 안드로이드 배포 가이드

직소 퍼즐 앱을 안드로이드에 배포하는 방법을 단계별로 안내합니다.

## 방법 1: PWA로 설치 (가장 간단) ⭐ 추천

### 장점
- ✅ 앱스토어 승인 불필요
- ✅ 즉시 배포 가능
- ✅ 자동 업데이트
- ✅ 개발자 계정 불필요

### 단계

1. **웹 호스팅**
   - GitHub Pages, Netlify, Vercel 등에 배포
   - HTTPS 필수!

2. **사용자 설치 방법**
   ```
   1. Chrome 브라우저에서 웹사이트 접속
   2. 메뉴(⋮) → "홈 화면에 추가"
   3. 앱 아이콘이 홈 화면에 추가됨
   4. 앱처럼 실행 가능!
   ```

3. **공유 방법**
   - 웹사이트 URL만 공유하면 됨
   - QR 코드 생성하여 배포

## 방법 2: TWA (Trusted Web Activity)로 APK 생성

### 준비물
- Google Play Console 계정 ($25 일회성 등록비)
- 웹사이트 HTTPS URL

### 단계

#### 1. PWABuilder 사용 (가장 쉬움)

1. **웹사이트 배포**
   ```bash
   # GitHub Pages, Netlify 등에 배포
   ```

2. **PWABuilder 접속**
   - https://www.pwabuilder.com/ 접속
   - 웹사이트 URL 입력
   - "Start" 클릭

3. **Android 패키지 생성**
   - "Publish" 탭 선택
   - "Android" → "Generate" 클릭
   - 필요한 정보 입력:
     - Package ID: `com.yourname.jigsawpuzzle`
     - App name: `직소 퍼즐`
     - Launcher name: `직소 퍼즐`
     - Theme color: `#6366f1`
     - Background color: `#6366f1`
   - "Download" 클릭

4. **APK 파일 받기**
   - ZIP 파일 다운로드
   - 압축 해제하면 APK 파일 포함

#### 2. Android Studio 사용 (고급)

1. **Android Studio 설치**
   - https://developer.android.com/studio 다운로드
   - 설치 및 실행

2. **새 프로젝트 생성**
   ```
   File → New → New Project
   → Empty Activity 선택
   → 프로젝트 이름: JigsawPuzzle
   → Package name: com.yourname.jigsawpuzzle
   → Language: Kotlin
   ```

3. **build.gradle 수정**
   ```gradle
   dependencies {
       implementation 'com.google.androidbrowserhelper:androidbrowserhelper:2.5.0'
   }
   ```

4. **AndroidManifest.xml 수정**
   ```xml
   <activity
       android:name="com.google.androidbrowserhelper.trusted.LauncherActivity"
       android:exported="true">
       <intent-filter>
           <action android:name="android.intent.action.MAIN" />
           <category android:name="android.intent.category.LAUNCHER" />
       </intent-filter>
       <meta-data
           android:name="android.support.customtabs.trusted.DEFAULT_URL"
           android:value="https://your-website-url.com" />
   </activity>
   ```

5. **APK 빌드**
   ```
   Build → Build Bundle(s) / APK(s) → Build APK(s)
   ```

## 방법 3: Google Play 스토어 배포

### 단계

1. **Google Play Console 등록**
   - https://play.google.com/console 접속
   - $25 일회성 등록비 결제
   - 개발자 계정 생성

2. **앱 생성**
   ```
   모든 앱 → 앱 만들기
   - 앱 이름: 직소 퍼즐
   - 기본 언어: 한국어
   - 앱 유형: 게임
   - 카테고리: 퍼즐
   ```

3. **스토어 등록정보 작성**
   - 짧은 설명 (80자)
   - 자세한 설명 (4000자)
   - 스크린샷 (최소 2개)
   - 아이콘 (512x512 PNG)

4. **APK/AAB 업로드**
   ```
   프로덕션 → 새 버전 만들기
   → APK/AAB 업로드
   → 버전 정보 입력
   → 검토 제출
   ```

5. **승인 대기**
   - 보통 1-3일 소요
   - 승인 후 자동 배포

## 광고 설정

### Google AdMob 설정

1. **AdMob 계정 생성**
   - https://admob.google.com/ 접속
   - Google 계정으로 로그인
   - 앱 등록

2. **광고 단위 생성**
   ```
   앱 → 광고 단위 → 광고 단위 추가
   
   배너 광고:
   - 이름: Main Banner
   - 형식: 배너
   
   전면 광고:
   - 이름: Interstitial
   - 형식: 전면
   
   보상형 광고:
   - 이름: Rewarded
   - 형식: 보상형
   ```

3. **광고 단위 ID 복사**
   - 각 광고 단위의 ID 복사
   - `adsense-config.js`에 입력

4. **app-ads.txt 설정** (선택사항)
   ```
   웹사이트 루트에 app-ads.txt 파일 생성:
   google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
   ```

## 수익화 체크리스트

- [ ] AdMob 계정 생성 및 승인
- [ ] 광고 단위 생성 (배너, 전면, 보상형)
- [ ] `adsense-config.js`에 ID 입력
- [ ] `testMode: false`로 변경
- [ ] 광고 정책 준수 확인
- [ ] 개인정보 처리방침 작성
- [ ] 앱에 개인정보 처리방침 링크 추가

## 테스트 방법

### 로컬 테스트
```bash
# HTTP 서버 실행
python -m http.server 8000

# 브라우저에서 접속
http://localhost:8000

# 모바일 테스트
# PC와 같은 WiFi 연결 후
http://[PC-IP]:8000
```

### 실제 기기 테스트
1. APK 파일을 기기로 전송
2. "알 수 없는 출처" 허용
3. APK 설치
4. 앱 실행 및 테스트

## 배포 체크리스트

### 배포 전
- [ ] 모든 기능 테스트 완료
- [ ] 다양한 화면 크기에서 테스트
- [ ] 광고 정상 작동 확인
- [ ] 개인정보 처리방침 작성
- [ ] 이용약관 작성
- [ ] 아이콘 및 스크린샷 준비
- [ ] 버전 번호 설정 (1.0.0)

### 배포 후
- [ ] 사용자 피드백 모니터링
- [ ] 광고 수익 확인
- [ ] 크래시 리포트 확인
- [ ] 정기 업데이트 계획

## 마케팅 전략

### 무료 마케팅
1. **SNS 공유**
   - 인스타그램, 페이스북, 트위터
   - 게임 플레이 영상 제작

2. **커뮤니티 홍보**
   - 안드로이드 앱 커뮤니티
   - 게임 관련 포럼

3. **ASO (앱 스토어 최적화)**
   - 키워드: 퍼즐, 직소퍼즐, 사진퍼즐
   - 매력적인 스크린샷
   - 정기적인 업데이트

### 유료 마케팅 (선택)
- Google Ads
- Facebook Ads
- 인플루언서 협업

## 법적 고려사항

### 필수 문서
1. **개인정보 처리방침**
   - 수집하는 정보: 없음 (로컬 저장만)
   - 광고 관련 정보 수집 명시

2. **이용약관**
   - 서비스 이용 규칙
   - 책임의 한계

3. **저작권**
   - 사용자가 업로드한 사진의 저작권은 사용자에게 있음
   - 앱은 사진을 저장하거나 전송하지 않음

## 문제 해결

### 자주 묻는 질문

**Q: PWA가 설치되지 않아요**
A: HTTPS 필수, manifest.json 확인

**Q: 광고가 표시되지 않아요**
A: AdMob 승인 대기 중일 수 있음 (최대 24시간)

**Q: APK 빌드가 실패해요**
A: JDK 버전 확인, Android SDK 설치 확인

**Q: Play 스토어 승인이 거부되었어요**
A: 거부 사유 확인 후 수정, 재제출

## 추가 리소스

- [PWA 문서](https://web.dev/progressive-web-apps/)
- [TWA 가이드](https://developer.chrome.com/docs/android/trusted-web-activity/)
- [AdMob 시작하기](https://admob.google.com/home/get-started/)
- [Play Console 도움말](https://support.google.com/googleplay/android-developer)

---

**성공적인 배포를 기원합니다! 🚀**



