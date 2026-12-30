import {Fusion,Book} from './ui/Fusion'
import {Orbit,BookOpen} from 'lucide-react'
import {Pets,Eggs} from './ui/Pets'
import {PawPrint,Egg} from 'lucide-react'
import {Equipment} from './ui/Equipment'
import {Shield} from 'lucide-react'
import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Swords,UserRound,Settings,Coins,Gem} from 'lucide-react'
import '@fontsource/cinzel-decorative/latin-700.css'
import {create,type Game} from './engine/state'
import {stats} from './engine/stats'
import {load,save} from './engine/save'
import {simulate} from './engine/combat'
import {config,jobs} from './data/world'
import {Start,Title} from './ui/Start'
import {Battle} from './ui/Battle'
import {Character} from './ui/Character'
import {Context,Bar,num} from './ui/common'
import './ui/game.css'
function Play({g}:{g:Game}){
 const [tab,go]=useState(0),[,refresh]=useState(0),[message,setMessage]=useState(''),[failed,fail]=useState(false)
 const timer=useRef(0)
 function toast(s:string){setMessage(s);clearTimeout(timer.current);timer.current=window.setTimeout(()=>setMessage(''),2100)}
 function persist(){try{save(g)}catch{fail(true)}}
 function update(){persist();refresh(v=>v+1)}
 useEffect(()=>{
  g.last=Date.now();persist()
  const tick=()=>{
   const n=Math.floor((Date.now()-g.last)/250)
   if(n>0){simulate(g,n*.25);g.last+=n*250;refresh(v=>v+1)}
  }
  const interval=setInterval(tick,125),autosave=setInterval(persist,2500)
  window.addEventListener('pagehide',persist)
  return ()=>{clearInterval(interval);clearInterval(autosave);window.removeEventListener('pagehide',persist)}
 },[g])
 const p=stats(g)
 const notice=g.events.findLast(e=>e.type==='notice'&&g.time-e.at<2)?.value
 const rare=g.events.findLast(e=>e.type==='rare'&&g.time-e.at<3)
 const pages=[<Battle/>,<Character/>,<Equipment/>,<Pets/>,<Eggs/>,<Fusion/>,<Book/>,<section className="panel"><Title>設定</Title><p>セーブ先　このブラウザ（自動保存）</p><button onClick={()=>{g.auto=!g.auto;update()}}>自動進行　{g.auto?'ON':'OFF'}</button></section>]
 const nav=[['戦闘',Swords],['キャラクター',UserRound],['装備',Shield],['モンスター',PawPrint],['孵化',Egg],['配合',Orbit],['図鑑',BookOpen],['設定',Settings]] as const
 return <Context.Provider value={{g,go,update,toast}}><main className="game"><div className="wrap">
 <header className="hud"><div className="profile"><div className="avatar" style={{backgroundImage:'url(/art/class'+g.job+'.webp)'}}/><div><small>Lv.{g.lv}　{jobs[g.job].name}</small><h3>{g.name}</h3><b>戦闘力　{num(p.power)}</b></div></div>
 <div className="bars"><Bar label="HP" val={g.hp} max={p.hp}/><Bar label="MP" val={g.mp} max={p.mp}/><Bar label="EXP" val={g.xp} max={config.xp(g.lv)}/></div>
 <div className="money"><span><Coins/>{num(g.gold)} G</span><span title="強化石"><Gem/>{num(g.dust)}</span></div></header>
 {failed&&<p role="alert">保存できません。ブラウザの空き容量と設定をご確認ください。</p>}
 {pages[tab]}</div>
 <nav>{nav.map(([label,Icon],i)=><button key={i} aria-pressed={tab===i} onClick={()=>{go(i);window.scrollTo(0,0)}}><Icon/>{label}{(i===1&&g.points>0||i===4&&Object.keys(g.eggs).length>0)&&<i/>}</button>)}</nav>
 {rare&&<div key={rare.id} className="rare">✦　{rare.value}　✦</div>}{(message||notice)&&<div className="toast">{message||notice}</div>}
 </main></Context.Provider>
}
function App(){
 const [game,set]=useState(()=>{try{return load()}catch{return 'invalid'}})
 if(typeof game==='string')return <p>セーブデータを読み込めません。保存設定またはバージョンをご確認ください。既存のデータは保護されています。</p>
 return game?<Play g={game}/>:<Start start={(n,j)=>set(create(n,j))}/>
}
createRoot(document.getElementById('root')!).render(<App/>)
