import { useState } from 'react';
import FileDrop from '../../components/FileDrop.jsx';
import { createExam } from '../../lib/db.js';
import { classTarget } from '../../lib/school.js';

/** 평가 묶음 파일(.json)을 읽어 확인한다 → [{meta, questions, keys, pages}] */
export async function readBundle(file) {
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error('평가 묶음 파일을 읽지 못했어요. 받은 .json 파일을 그대로 올려 주세요.');
  }
  if (data?.format !== 'unit-test-bundle' || !Array.isArray(data.exams)) throw new Error('평가 묶음 파일이 아니에요.');
  for (const e of data.exams) {
    if (!e?.meta?.title || !Array.isArray(e.questions) || !e.keys || !Array.isArray(e.pages) || !e.pages.length) {
      throw new Error('평가 묶음 파일이 손상됐어요.');
    }
  }
  return data;
}

const total = (e) => e.questions.reduce((a, q) => a + (Number(q.points) || 0), 0);

/**
 * 평가 묶음 가져오기: 여러 평가(문제지·문항·정답·배점)를 한 번에 내 반 평가로 만든다.
 * 이미 같은 제목의 평가가 있으면 처음에는 고르지 않는다.
 */
export default function BundleImport({ owner, myExams = [], onClose }) {
  const [bundle, setBundle] = useState(null);
  const [pick, setPick] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState(null);
  const target = classTarget(owner);
  const titles = new Set(myExams.map((e) => e.title));

  async function onFile(f) {
    setError('');
    setDone(null);
    try {
      const b = await readBundle(f);
      setBundle(b);
      setPick(Object.fromEntries(b.exams.map((e, i) => [i, !titles.has(e.meta.title)])));
    } catch (err) {
      setBundle(null);
      setError(err.message);
    }
  }

  async function run() {
    const list = bundle.exams.filter((_, i) => pick[i]);
    const made = [];
    try {
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        setBusy(`${i + 1}/${list.length} 저장 중… ${e.meta.title}`);
        await createExam({
          meta: { ...e.meta, grade: target.grade, classes: target.classes },
          questions: e.questions,
          keys: e.keys,
          pages: e.pages,
          owner,
        });
        made.push(e.meta.title);
      }
      setDone(made);
    } catch (err) {
      setError(`${made.length}개를 만든 뒤 오류가 났어요: ${err.message} — 남은 평가는 다시 가져오기를 눌러 주세요.`);
      setPick((p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v && !made.includes(bundle.exams[k].meta.title)])));
    } finally {
      setBusy('');
    }
  }

  const n = Object.values(pick).filter(Boolean).length;
  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-labelledby="bundle-title" onClick={busy ? undefined : onClose}>
      <div className="modal stack shared-modal" onClick={(ev) => ev.stopPropagation()}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 id="bundle-title" style={{ margin: 0 }}>📦 평가 묶음 가져오기</h2>
          <button type="button" className="manual-close" onClick={onClose} disabled={!!busy} aria-label="닫기">✕</button>
        </div>
        {!target ? (
          <div className="alert warn">선생님 반(학년·반)이 정해진 계정에서만 가져올 수 있어요.</div>
        ) : (
          <>
            <p className="muted" style={{ margin: 0 }}>
              받은 <b>평가 묶음 파일(.json)</b>을 올리면 문제지·문항·정답·배점이 들어간 평가가 <b>{target.grade}학년 {target.classes[0]}반</b> 평가로 한꺼번에 만들어져요.
              모두 <b>개시 전</b> 상태라 확인한 뒤 시험 개시를 누르면 돼요.
            </p>
            <FileDrop accept=".json,application/json" onFile={onFile} label="평가 묶음 파일" hint="받은 .json 파일을 끌어다 놓거나 눌러서 고르세요" compact />
            {error && <div className="alert error">{error}</div>}
            {bundle && !done && (
              <>
                <div className="table-wrap">
                  <table className="data">
                    <thead>
                      <tr><th className="c">가져오기</th><th>과목</th><th>평가 제목</th><th className="c">문항</th><th className="c">총점</th></tr>
                    </thead>
                    <tbody>
                      {bundle.exams.map((e, i) => (
                        <tr key={i}>
                          <td className="c">
                            <input type="checkbox" checked={!!pick[i]} onChange={(ev) => setPick({ ...pick, [i]: ev.target.checked })} aria-label={`${e.meta.title} 가져오기`} disabled={!!busy} />
                          </td>
                          <td className="nowrap">{e.meta.subject}</td>
                          <td>
                            {e.meta.title}
                            {titles.has(e.meta.title) && <div className="small" style={{ color: 'var(--warn)' }}>이미 같은 제목의 평가가 있어요</div>}
                          </td>
                          <td className="c">{e.questions.length}</td>
                          <td className="c">{total(e)}점</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  {busy && <span className="muted">{busy}</span>}
                  <button type="button" className="btn primary" onClick={run} disabled={!n || !!busy}>{busy ? '가져오는 중…' : `${n}개 가져오기`}</button>
                </div>
              </>
            )}
            {done && (
              <div className="alert success">
                {done.length}개 평가를 만들었어요. 목록에서 하나씩 열어 문제지·정답을 확인한 뒤 <b>시험 개시</b>를 눌러 주세요.
                <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}><button type="button" className="btn primary" onClick={onClose}>닫기</button></div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
