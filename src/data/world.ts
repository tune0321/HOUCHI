export const jobs = [
 {name:'タンク',en:'Guardian',summary:'堅牢な盾で攻撃を受け止める',tag:'高耐久・反射', hp:325,mp:65,atk:22,def:13,speed:.87,crit:6,dodge:3},
 {name:'弓使い',en:'Ranger',summary:'素早い連射で敵を射抜く',tag:'高速攻撃・会心',hp:205,mp:85,atk:17,def:6,speed:1.44,crit:16,dodge:15},
 {name:'魔法使い',en:'Mage',summary:'強力な魔法で敵を一掃する',tag:'高火力・範囲攻撃',hp:165,mp:135,atk:32,def:4,speed:.94,crit:9,dodge:6}
]
export const names = ['スライム','ゴブリン','ウルフ','グリフォン','フェアリー','トレント','森の守護鹿','ナイトバット','ゴーレム','水晶蛇','炎の精霊','ドラゴン','フェニックス','雪ペンギン','イエティ','氷狐','古代の騎士','ミミック','黄金獅子','海月','マーメイド','リヴァイアサン','ペガサス','雷鳥','大天使','魔将','堕天使','古代龍','聖獣','星霊鹿','スライムウルフ','フレイムウルフ','紅蓮龍','鋼鉄龍','混沌の神獣','変異竜']
export const areas = ['始まりの草原','精霊の森','忘却の洞窟','灼熱の火山','氷結の雪原','古代遺跡','深海神殿','天空都市','魔界','神々の領域']
export const pools = [[0,1,2,3],[4,5,2,6],[7,1,8,9],[10,8,11,12],[13,2,14,15],[17,16,8,18],[19,9,20,21],[22,23,3,24],[7,25,11,26],[29,28,27,24]]
export const titles=['風渡る丘','青葉の林道','水晶の谷','王の門','主の玉座']
export const slots=['武器','頭','胴体','腕','足','ネックレス','指輪','マント']
export const bases=['剣','兜','鎧','手甲','靴','首飾り','指輪','外套']
export const prefix=['若葉','妖精','黒曜','紅蓮','氷晶','遺跡','深海','天空','魔王','神域']
export const ranks=['一般','高級','希少','英雄','伝説','神話','超越']
export const colors=['#f5f5f5','#66e59a','#6fbaff','#cf8cff','#ffad58','#ff6578','#83fffc']
export const eggRanks = [0,2,3,4,5]
export const config={
  xp:(lv:number)=>Math.round(35*lv**1.63+18*lv),
  needed:(n:number)=> n%5===4?1:10+Math.floor(n*.7),
  rarity:[53,27,13,5,1.65,.32,.03],
  bag:240, stable:400, offline:43200,
  firstGear:2, firstEggs:[3,6,9],
}
export const stages=Array.from({length:50},(_,i)=>{
 const area=Math.floor(i/5), part=i%5,boss=part===4
 const ids=[[0,1],[1,2],[0,2],[2,3],[3]][part].map(x=>pools[area][x])
 const slot=(area*3+part)%8
 const mult=boss?4:1
 return {i,area,part,boss,ids,code:(area+1)+'-'+(part+1),title:titles[part],need:config.needed(i),
 hp:Math.round(54*1.142**i*mult),atk:Math.ceil(10*1.095**i*(boss?1.35:1)),power:Math.round(240*1.091**i*(boss?1.4:1)),
 xp:Math.round(14*1.119**i*mult),gold:Math.round(21*1.103**i*mult),itemChance:boss?38:12+part,eggChance:boss?14:4+part*.45,
 slot,special:prefix[area]+'の'+bases[slot],egg:Math.min(4,Math.floor(area/2)+(boss?1:0))}
})
export type Stage=typeof stages[number]
