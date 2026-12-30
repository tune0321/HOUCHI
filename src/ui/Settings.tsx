import { lazy, Suspense } from 'react'
import { useGame } from './common'
import { Title } from './Start'
const Dev = import.meta.env.DEV ? lazy(() => import('./Dev').then((m) => ({ default: m.Dev }))) : null
export function Settings(props: {
  temporary: boolean
  fast: boolean
  setFast: (on: boolean) => void
  speed: number
  setSpeed: (n: number) => void
  reset: () => void
}) {
  const { g, update, toast } = useGame()
  return (
    <div className="split">
      <section className="panel">
        <Title>設定</Title>
        <div className="row controls">
          自動ステージ進行
          <button
            aria-pressed={g.auto}
            onClick={() => {
              g.auto = !g.auto
              update()
            }}
          >
            {g.auto ? 'ON' : 'OFF'}
          </button>
        </div>
        <div className="row controls">
          孵化・配合演出のスキップ
          <button
            aria-pressed={g.skip}
            onClick={() => {
              g.skip = !g.skip
              update()
            }}
          >
            {g.skip ? 'ON' : 'OFF'}
          </button>
        </div>
        <h4>セーブデータ</h4>
        {props.temporary ? (
          <p>お試しプレイ中です。画面を閉じるか再読み込みすると、今回の進行状況は消えます。</p>
        ) : (
          <>
            <p>このブラウザに自動保存します。サイトデータを削除すると記録も失われます。</p>
            <button
              onClick={() => {
                update()
                toast('保存処理を実行しました')
              }}
            >
              今すぐ保存
            </button>
          </>
        )}
        <p>
          <small>Eternal Tamer　セーブ形式 v{g.version}</small>
        </p>
      </section>
      <section className="panel">
        <Title>冒険の手引き</Title>
        <h4>狩り場を選ぶ</h4>
        <p>
          目標数を倒すと次のステージが解放されます。進行をOFFにすると同じ場所を周回します。離席中は最後の狩り場で最大12時間戦います。
        </p>
        <h4>強くなる</h4>
        <p>
          レベルごとに能力ポイントを3獲得。新しい装備は「おまかせ最強装備」で装着できます。不要な装備を分解すると強化石を入手できます。
        </p>
        <h4>仲間を集める</h4>
        <p>
          卵を孵化させ、仲間を最大3体編成できます。配合には編成・ロックされていない2体が必要です。最初はスライムとウルフの組み合わせがおすすめです。
        </p>
      </section>
      {Dev && !props.temporary && (
        <Suspense fallback={null}>
          <Dev {...props} />
        </Suspense>
      )}
    </div>
  )
}
