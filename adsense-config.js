// Google AdSense 설정 파일
// 실제 배포 시 본인의 AdSense Publisher ID로 교체하세요

const ADSENSE_CONFIG = {
    // 본인의 Google AdSense Publisher ID를 여기에 입력
    publisherId: 'ca-pub-XXXXXXXXXXXXXXXX', // 실제 ID로 교체 필요
    
    // 광고 단위 ID들
    adUnits: {
        mainBanner: 'XXXXXXXXXX', // 메인 화면 배너 광고
        gameBanner: 'XXXXXXXXXX', // 게임 화면 배너 광고
        interstitial: 'XXXXXXXXXX', // 전면 광고
        rewarded: 'XXXXXXXXXX' // 보상형 광고
    },
    
    // 광고 설정
    settings: {
        testMode: true, // 개발 중에는 true, 배포 시 false
        autoShow: true,
        interstitialFrequency: 3 // 3게임마다 전면 광고 표시
    }
};

// AdSense 스크립트 로드
function loadAdSense() {
    if (ADSENSE_CONFIG.publisherId === 'ca-pub-XXXXXXXXXXXXXXXX') {
        console.warn('⚠️ AdSense Publisher ID가 설정되지 않았습니다. adsense-config.js 파일에서 실제 ID로 교체하세요.');
        return;
    }
    
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CONFIG.publisherId}`;
    script.crossOrigin = 'anonymous';
    document.head.appendChild(script);
    
    script.onload = () => {
        console.log('✅ AdSense 로드 완료');
        initializeAds();
    };
    
    script.onerror = () => {
        console.error('❌ AdSense 로드 실패');
    };
}

// 광고 초기화
function initializeAds() {
    // 메인 배너 광고
    createBannerAd('mainAdBanner', ADSENSE_CONFIG.adUnits.mainBanner);
    
    // 게임 배너 광고
    createBannerAd('gameAdBanner', ADSENSE_CONFIG.adUnits.gameBanner);
}

// 배너 광고 생성
function createBannerAd(containerId, adSlot) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    // 테스트 모드일 경우 플레이스홀더 유지
    if (ADSENSE_CONFIG.settings.testMode) {
        console.log(`📢 테스트 모드: ${containerId} 광고 플레이스홀더 표시`);
        return;
    }
    
    // 실제 광고 코드
    container.innerHTML = `
        <ins class="adsbygoogle"
             style="display:block"
             data-ad-client="${ADSENSE_CONFIG.publisherId}"
             data-ad-slot="${adSlot}"
             data-ad-format="auto"
             data-full-width-responsive="true"></ins>
    `;
    
    try {
        (adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
        console.error('광고 로드 오류:', e);
    }
}

// 전면 광고 표시
function showInterstitialAd(callback) {
    if (ADSENSE_CONFIG.settings.testMode) {
        console.log('📢 테스트 모드: 전면 광고 시뮬레이션');
        setTimeout(() => {
            if (callback) callback();
        }, 1000);
        return;
    }
    
    // 실제 전면 광고 로직
    // AdMob의 경우 별도 SDK 필요
    console.log('전면 광고 표시');
    if (callback) callback();
}

// 보상형 광고 표시
function showRewardedAdWithCallback(onRewarded) {
    if (ADSENSE_CONFIG.settings.testMode) {
        console.log('📢 테스트 모드: 보상형 광고 시뮬레이션');
        const userWatched = confirm('광고를 시청하시겠습니까?\n(테스트 모드)');
        if (userWatched && onRewarded) {
            setTimeout(() => {
                onRewarded();
                alert('✨ 보상을 받았습니다!');
            }, 1000);
        }
        return;
    }
    
    // 실제 보상형 광고 로직
    console.log('보상형 광고 표시');
    if (onRewarded) onRewarded();
}

// 게임 완료 횟수에 따른 전면 광고 표시
let gameCompletionCount = 0;

function onGameComplete() {
    gameCompletionCount++;
    
    if (gameCompletionCount % ADSENSE_CONFIG.settings.interstitialFrequency === 0) {
        showInterstitialAd(() => {
            console.log('전면 광고 완료');
        });
    }
}

// 페이지 로드 시 AdSense 초기화
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAdSense);
} else {
    loadAdSense();
}

// 전역으로 내보내기
window.AdSenseManager = {
    showInterstitial: showInterstitialAd,
    showRewarded: showRewardedAdWithCallback,
    onGameComplete: onGameComplete
};



