import { useEffect, useState } from 'react';
import { installState, onInstallChange, promptInstall, isIOS } from '../lib/pwa.js';

const ICON = `${import.meta.env.BASE_URL}icon-192.png`;

/**
 * [앱 설치] 버튼: 크롬·엣지면 바로 설치 창을 띄우고, 설치 창을 띄울 수 없는 브라우저(아이폰 사파리,
 * 이미 설치했거나 설치를 지원하지 않는 경우)에서는 직접 설치하는 방법을 알려 준다.
 * 설치한 앱으로 열었을 때는 보이지 않는다.
 */
export default function InstallButton({ className = '' }) {
  const [st, setSt] = useState(installState);
  const [help, setHelp] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => onInstallChange(() => setSt(installState())), []);

  if (st.installed && !done) return null;

  async function click() {
    if (st.canPrompt) {
      if (await promptInstall()) setDone(true);
      return;
    }
    setHelp(true);
  }

  return (
    <>
      <button type="button" className={`btn install-btn ${className}`} onClick={click} disabled={done}>
        <img src={ICON} alt="" width="22" height="22" />
        {done ? '설치했어요' : '앱 설치'}
      </button>
      {help && (
        <div className="modal-back" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={() => setHelp(false)}>
          <div className="modal stack install-help" onClick={(e) => e.stopPropagation()}>
            <h2 id="install-title" style={{ margin: 0 }}>
              <img src={ICON} alt="" width="28" height="28" style={{ verticalAlign: 'middle', marginRight: 8 }} />앱 설치
            </h2>
            {isIOS() ? (
              <ol className="m-list">
                <li>사파리 아래쪽(아이패드는 위쪽)의 <b>공유 버튼</b>(네모에서 화살표가 나온 모양)을 눌러요.</li>
                <li><b>홈 화면에 추가</b>를 누르고 <b>추가</b>를 눌러요.</li>
                <li>홈 화면의 <b>단원평가</b> 아이콘으로 열면 앱처럼 써요.</li>
              </ol>
            ) : (
              <>
                <p className="muted" style={{ margin: 0 }}>지금은 설치 창을 바로 띄울 수 없어요. 크롬에서 이렇게 설치해 주세요.</p>
                <ol className="m-list">
                  <li>크롬 주소창 오른쪽의 <b>설치 아이콘</b>(모니터에 아래 화살표)을 누르거나,</li>
                  <li>오른쪽 위 <b>⋮ 메뉴</b>에서 <b>「온라인 단원평가 설치」</b>(또는 <b>앱 설치</b>)를 눌러요. 메뉴 이름은 크롬 버전에 따라 조금 달라요. 태블릿·휴대폰은 <b>⋮ → 홈 화면에 추가 → 설치</b>.</li>
                  <li>이미 설치했다면 바탕화면·홈 화면의 <b>단원평가</b> 아이콘으로 열면 돼요.</li>
                </ol>
                <p className="small muted" style={{ margin: 0 }}>크롬이나 엣지에서 열어야 설치할 수 있어요. (네이버 앱·카카오톡 안에서 열었다면 크롬으로 다시 열어 주세요)</p>
              </>
            )}
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn primary" onClick={() => setHelp(false)}>확인</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
