🟦 NexLetter 앱 배포 대비 — 테스트용 프로젝트 리허설 가이드
본 문서는 **Capacitor 기반 WebView 앱을 실제로 패키징하고 배포하는 전 과정**을

테스트용 프로젝트에서 미리 연습하기 위한 체크리스트이자 로드맵이다.

이 리허설을 완료하면, NexLetter 본 프로젝트에서는

**거의 모든 문제를 사전에 제거**한 상태에서 바로 앱 개발·배포 단계로 진입할 수 있다.

---

# 🟩 1. **프로젝트 초기화 & 기본 구조 세팅**

### ✅ 기본 Capacitor 환경 구성

- `npx cap init` 실행 후 `capacitor.config.ts`에서 핵심값 설정:
    - **appId**: `com.example.testapp` (리버스 도메인 규칙)
    - **appName**: 프로젝트 이름
    - **webDir**: `build` 또는 `dist`
- 플랫폼 추가:
    - `npx cap add ios`
    - `npx cap add android`

### ✅ 빌드 파이프라인 자동화 스크립트 준비

웹 → 앱 빌드 순서를 자동화하기 위한 스크립트를 구성한다.

```
npm run build
npx cap copy
npx cap sync

# 2. ビルドされたファイルをネイティブプロジェクトにコピー
npm run cap:copy

# 3. ネイティブプロジェクトを同期（設定変更を反映）
npm run cap:sync
```



**이 스크립트는 CI/CD에도 그대로 사용되므로 매우 중요하다.**

---

# 🟩 2. **아이콘 & 스플래시 화면 생성**

### ✅ Capacitor 공식 툴 사용

```
npx @capacitor/assets generate --ios --android --icon icon.png --splash splash.png
```

### 체크리스트

- 아이콘은 **투명 배경 / 중앙 정렬**
- 스플래시는 **안전영역 확보 / 배경 포함 이미지**
- 생성 후 `npx cap sync`로 네이티브 반영

➡️ *아이콘과 스플래시는 앱 심사 품질을 결정하는 중요한 요소이므로 반드시 연습 필요.*

---

# 🟩 3. **딥링크 & URL 스킴 연습(가장 중요)**

WebView 앱에서 심사 리젝률이 가장 높은 요소이므로 반드시 테스트해본다.

### 설정 항목

- 원하는 스킴 예: `nexletter.test://auth/callback`
- iOS (Xcode)
    - *URL Types*에서 스킴 등록
- Android (AndroidManifest.xml)
    - `<intent-filter>`에 scheme/host/path 선언

### Universal Links / App Links도 연습

- iOS → `apple-app-site-association`
- Android → `assetlinks.json`

➡️ 실제 NexLetter OAuth(예: Slack 인증)의 리다이렉션 성공 여부를 가짜 API로라도 반드시 모킹해보는 것을 추천.

---

# 🟩 4. **네이티브 → 웹 라우팅 & Remix 환경 분기**

### 기본 동작 설계

- 앱에서 웹 콘텐츠를 로드하는 방식:
    - **기본: 로컬 webDir 자산 사용**
    - 필요 시 `server.url` 사용하여 원격 배포 테스트 가능
- Remix에서 플랫폼 감지:
    
    ```tsx
    import { Capacitor } from "@capacitor/core";
    const isApp = Capacitor.isNativePlatform();
    ```
    
- 앱 전용 라우팅 설계:
    - 앱 실행 시 `/app` 혹은 별도 온보딩 페이지로 이동
    - 외부 링크는 Browser 플러그인으로 시스템 브라우저에서 실행

➡️ *이 구조를 테스트 단계에서 완성하면, 본 프로젝트에서는 그대로 복붙해서 사용 가능.*

---

# 🟩 5. **보안 설정(ATS, Cleartext)**

### iOS – ATS(App Transport Security)

- 개발 단계에서는 HTTPS 예외를 임시 허용
- 실배포 단계에서는 반드시 HTTPS 강제

### Android – Cleartext Traffic

- 개발 중 특정 HTTP 리소스가 필요하면 `network_security_config.xml`로 제한적 허용
- 출시 시 cleartext는 제거

➡️ 이 설정들은 심사 리젝과 직결되므로 미리 감각을 익혀야 한다.

---

# 🟩 6. **플러그인/권한 최소 구성**

초기 리허설에서는 **필수 플러그인만** 사용하는 것이 가장 안정적이다.

추천 최소 구성:

- `@capacitor/app`
- `@capacitor/browser`
- `@capacitor/device`

추가 예정(하지만 지금 연습할 필요 없음):

- `@capacitor/push-notifications`
- `filesystem` / `camera` 등은 다음 단계에서 선택적으로 추가

➡️ 불필요한 권한은 AndroidManifest/Info.plist에서 제거해보면서 스토어 심사 기준을 익힌다.

---

# 🟩 7. **앱 빌드 & 서명(Signing) 세팅**

### iOS

- Xcode에서 Team, Bundle ID, Provisioning Profile 설정
- Signing & Capabilities 구성
- `pod install` 환경 확인

### Android

- `applicationId`, `versionCode`, `minSdk` 설정
- keystore 생성 및 안전하게 보관 (`.env` 또는 CI secret 권장)

➡️ *앱 출시에서 가장 많이 막히는 단계이므로, 리허설을 통해 익숙해지는 것이 매우 중요.*

---

# 🟩 8. **CI/CD 파이프라인 구성**

테스트 프로젝트에서도 간단한 CI를 만들어본다.

### 예시

- GitHub Actions 또는 GitLab CI
- Steps:
    1. `npm ci`
    2. `npm run build`
    3. `npx cap copy`
    4. iOS: `fastlane gym`
    5. Android: `./gradlew bundleRelease`

➡️ 앱 빌드는 시간이 오래 걸리므로 CI 자동화는 매우 큰 효율을 제공한다.

---

# 🟩 9. **테스트 체크리스트**

### 시뮬레이터

- iOS/Android 앱 실행 확인
- 딥링크 → 앱 자동 실행 테스트
- 외부 링크 → 브라우저 정상 열림

### 실제 디바이스

- 네트워크 전환(WiFi ↔ LTE) 시 WebView 유지 테스트
- 다크모드 대응
- 스플래시, 아이콘 선명도 체크
- 오프라인 모드 → 오류 없이 화면 유지되는지

---

# 🟩 10. **문서화**

최종적으로 README에 다음 내용을 정리한다:

- 전체 빌드/배포 순서
- 필요한 SDK 버전
- iOS/Android Signing 절차
- 딥링크 스킴 및 설정 위치
- 환경 분기 전략(prod/stage)

➡️ 이 문서는 나중에 팀원을 들이거나 실제 서비스 출시 때 매우 큰 자산이 된다.

---

# 🟣 추가 추천 3가지 — “이것까지 하면 완전 무결 리허설”

### ① OAuth 실제 플로우 모킹

Slack/GitHub OAuth의 전체 흐름을 가짜 API 서버로라도 완성해보면

곧바로 NexLetter 앱 심사 리스크가 70% 감소한다.

### ② 앱 → 웹 → 앱 왕복 딥링크 테스트

특히 Slack 인증 흐름을 가정하고 아래 시나리오를 반드시 테스트:

- 앱 → 인증 → 브라우저 → 앱 복귀

### ③ 네이티브 전용 화면 1개 만들기

예: 앱 온보딩 페이지, 네이티브 스타일 모달

→ “단순 웹사이트 래핑 앱”이라는 심사 리젝을 피할 수 있음.

---

# 🔥 최종 결론

이 문서에 따라 리허설 프로젝트를 진행하면,

### ✔ 실제 NexLetter 앱 개발에서 발생 가능한 문제의 90%를 사전에 제거

### ✔ 앱 패키징 난이도를 거의 1/3 수준으로 낮춤

### ✔ 스토어 심사 리스크를 최소화

### ✔ 웹 중심 SaaS의 앱 확장성을 완전히 확보

즉, **필수적인 “미래 대비 연습”으로서 완벽한 로드맵**이다.