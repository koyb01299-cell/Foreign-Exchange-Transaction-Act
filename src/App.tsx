import { useState } from 'react'
import { build, buildFromIds, buildExam, buildOXPractice, getCalcIds } from './lib/quiz'
import { Store } from './lib/storage'
import { QMETA } from './data/questions'
import { CARDS } from './data/cards'
import { BottomNav } from './components/shared'
import Home from './components/Home'
import Setup from './components/Setup'
import ExamIntro from './components/ExamIntro'
import ExamPaper from './components/ExamPaper'
import Quiz from './components/Quiz'
import Result from './components/Result'
import Bank from './components/Bank'
import Stats from './components/Stats'
import SubjectExam from './components/SubjectExam'
import Cards from './components/Cards'
import type { Area, Filters, Question, QuizResult, Screen } from './types'

const DEFAULT_FILTERS: Filters = { src: 'all', area: 'all', type: 'all', count: '20', order: 'random' }

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [quizQuestions, setQuizQuestions] = useState<Question[]>(() => build(DEFAULT_FILTERS))
  const [examQuestions, setExamQuestions] = useState<Question[]>([])
  const [result, setResult] = useState<QuizResult | null>(null)
  const [subjectArea, setSubjectArea] = useState<Area>('1')

  function startSubject(area: Area) {
    setSubjectArea(area)
    setScreen('subject')
  }

  function startWithFilters(partial: Partial<Filters>) {
    const list = build({ ...DEFAULT_FILTERS, ...partial })
    if (!list.length) {
      alert('해당 조건의 문제가 없어요.')
      return
    }
    setQuizQuestions(list)
    setScreen('quiz')
  }
  function startWrong() {
    const ids = Store.wrongIds()
    if (!ids.length) {
      alert('아직 틀린 문제가 없어요. 먼저 문제를 풀어보세요!')
      return
    }
    setQuizQuestions(buildFromIds(ids))
    setScreen('quiz')
  }
  function startCalc() {
    setQuizQuestions(buildFromIds(getCalcIds()))
    setScreen('quiz')
  }
  function startOX() {
    setQuizQuestions(buildOXPractice(20))
    setScreen('quiz')
  }
  function makeExam() {
    setExamQuestions(buildExam())
    setScreen('exam')
  }
  function solveExam() {
    setQuizQuestions(examQuestions)
    setScreen('quiz')
  }
  function finishQuiz(r: QuizResult) {
    setResult(r)
    setScreen('result')
  }
  function retryWrong() {
    const ids = Store.wrongIds()
    if (!ids.length) {
      alert('틀린 문제가 없어요!')
      setScreen('home')
      return
    }
    setQuizQuestions(buildFromIds(ids))
    setScreen('quiz')
  }

  const navActive: 'home' | 'bank' | 'stats' =
    screen === 'bank' ? 'bank' : screen === 'stats' ? 'stats' : 'home'
  const showChrome = screen !== 'paper'

  return (
    <>
      {showChrome && (
        <header className="topbar">
          <div className="topbar-in">
            <span className="tb-mark">外</span>
            <div className="tb-title">
              외국환업무 학습·평가
              <small>
                1·2·3차 평가 대비 · 문제 {QMETA.total} · 카드 {CARDS.length}
              </small>
            </div>
          </div>
        </header>
      )}

      <main className="wrap">
        {screen === 'home' && (
          <Home
            onExam={makeExam}
            onStartFilters={startWithFilters}
            onWrong={startWrong}
            onOX={startOX}
            onCalc={startCalc}
            onSubject={startSubject}
            onCards={() => setScreen('cards')}
            onNav={setScreen}
          />
        )}
        {screen === 'setup' && (
          <Setup onStartFilters={(f) => startWithFilters(f)} onBack={() => setScreen('home')} />
        )}
        {screen === 'exam' && (
          <ExamIntro
            questions={examQuestions}
            onSolve={solveExam}
            onPaper={() => setScreen('paper')}
            onRegen={makeExam}
            onHome={() => setScreen('home')}
          />
        )}
        {screen === 'paper' && (
          <ExamPaper questions={examQuestions} onBack={() => setScreen('exam')} />
        )}
        {screen === 'quiz' && (
          <Quiz questions={quizQuestions} onFinish={finishQuiz} onQuit={() => setScreen('home')} />
        )}
        {screen === 'result' && result && (
          <Result result={result} onRetryWrong={retryWrong} onHome={() => setScreen('home')} />
        )}
        {screen === 'bank' && <Bank />}
        {screen === 'stats' && <Stats />}
        {screen === 'subject' && (
          <SubjectExam area={subjectArea} onHome={() => setScreen('home')} />
        )}
        {screen === 'cards' && <Cards onHome={() => setScreen('home')} />}
      </main>

      {showChrome && <BottomNav active={navActive} onNav={(k) => setScreen(k)} />}
    </>
  )
}
