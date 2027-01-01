import { useCallback, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import TopBar from '../components/TopBar.jsx';
import Loading from '../components/Loading.jsx';
import { useTeacher } from '../components/TeacherAuth.jsx';
import StudentLogin from './student/StudentLogin.jsx';
import TeacherLoginForm from './teacher/TeacherLoginForm.jsx';
import AlreadyLoggedIn from '../components/AlreadyLoggedIn.jsx';
import ManualDialog from './Manual.jsx';
import InstallButton from '../components/InstallButton.jsx';
import heroImg from '../assets/hero.webp';

const TABS = [
  ['student', '학생 로그인'],
  ['teacher', '교사 로그인'],
];

/** 첫 화면: 학생 / 교사 로그인 */
export default function Home() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'teacher' ? 'teacher' : 'student';
  const { teacher, loading } = useTeacher();
  const [manual, setManual] = useState(false);
  const closeManual = useCallback(() => setManual(false), []);

  if (tab === 'teacher' && loading) return <Loading />;

  return (
    <>
      <TopBar />
      <div className="container narrow home">
        <div className="home-hero">
          <div className="home-brand">
            <img className="hero-img" src={heroImg} alt="" width="900" height="604" />
            <h1 className="home-title">온라인 단원평가</h1>
          </div>
        </div>
        <div className="login-tabs" role="tablist">
          {TABS.map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              className={tab === k ? 'active' : ''}
              onClick={() => setParams(k === 'teacher' ? { tab: 'teacher' } : {}, { replace: true })}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === 'teacher' ? (teacher ? <AlreadyLoggedIn /> : <TeacherLoginForm />) : <StudentLogin />}
        {/* 사용설명서 · 앱 설치 (설치한 앱으로 열면 앱 설치 버튼은 숨김) */}
        <div className="home-actions">
          <button type="button" className="btn manual-btn" onClick={() => setManual(true)}>📖 사용설명서</button>
          <InstallButton />
        </div>
        {manual && <ManualDialog initial={tab} onClose={closeManual} />}
        {tab === 'teacher' && (
          <div className="teacher-link"><Link to="/admin">관리자 로그인 →</Link></div>
        )}
        <footer className="maker">만든이: 강형권 선생님</footer>
      </div>
    </>
  );
}
