import React, {useState} from 'react'

const fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2})
const colors={A:'#7457ef',B:'#379ef7',C:'#17b79f','—':'#999'}
export function Pareto({rows,total}){
 const [active,setActive]=useState(null)
 if(!total)return <section><h2>Pareto grafiği</h2><p>Grafik için en az bir ürünün yıllık tüketimi ve birim fiyatı sıfırdan büyük olmalı.</p></section>
 const picked=rows.find(p=>p.id===active)||rows[0]
 const w=Math.max(920,160+rows.length*124)
 const step=(w-160)/rows.length
 const x=i=>94+step*(i+.5)
 const y=n=>253-n*2.15
 const max=rows[0].cost/100
 const limit=rows.findIndex(r=>r.cumulative>=80)+1
 return <section className="pareto">
  <div className="head"><h2>Pareto grafiği</h2><div className="keys">
  {['A','B','C'].map(g=><span key={g}><i style={{background:colors[g]}}/>{g} sınıfı</span>)}<span><i/>Birikimli pay</span></div></div>
  <p>İlk <b>{limit} ürün</b> yıllık tüketim değerinin <b>%{fmt(rows[limit-1].cumulative)}</b> kadarını oluşturuyor.</p>
  <div className="scroll"><svg viewBox={'0 0 '+w+' 312'} style={{width:'100%',minWidth:w}} role="group" aria-label="Yıllık değer ve birikimli pay">
   <text x="4" y="19">Yıllık değer (₺)</text><text x={w-6} y="19" textAnchor="end">Birikimli pay</text>
   {[0,25,50,75,100].map(n=><g key={n}>
    <text x="84" y={y(n)+4} textAnchor="end">{fmt(max*n/100)}</text>
    <line x1="94" x2={w-66} y1={y(n)} y2={y(n)} stroke="var(--line)"/>
    <text x={w-54} y={y(n)+4}>%{n}</text>
   </g>)}
   {rows.map((p,i)=><g key={p.id} className="column" tabIndex="0" role="button" aria-label={p.name+' '+fmt(p.cost/100)+' TL'} onKeyDown={e=>{if(['Enter',' '].includes(e.key))setActive(p.id)}} onMouseEnter={()=>setActive(p.id)} onFocus={()=>setActive(p.id)} onClick={()=>setActive(p.id)}>
   <rect x={x(i)-step/2} y="31" width={step} height="268" fill="transparent"/>
   <rect x={x(i)-28} y={y(100*p.cost/rows[0].cost)} width="56" height={215*p.cost/rows[0].cost} fill={colors[p.group]} rx="5" opacity={picked.id===p.id?1:.8}/>
   <text textAnchor="middle" x={x(i)} y="277">{p.name.length>17?p.name.slice(0,15)+'…':p.name}</text>
   </g>)}
   <g pointerEvents="none">
   {[80,95].map(n=><line key={n} x1="94" x2={w-66} y1={y(n)} y2={y(n)} stroke="var(--muted)" opacity=".55" strokeDasharray="5 6"/>)}
   <polyline points={rows.map((p,i)=>x(i)+','+y(p.cumulative)).join(' ')} fill="none" stroke="var(--curve)" strokeWidth="3"/>
   {rows.map((p,i)=><circle key={i} cx={x(i)} cy={y(p.cumulative)} r="5" fill="var(--curve)" stroke="var(--paper)" strokeWidth="2"/>)}
   </g>
  </svg></div>
  <div className="detail"><b>{picked.name}</b><span>Yıllık değer <b>{fmt(picked.cost/100)} ₺</b></span><span>Pay <b>%{fmt(picked.share)}</b></span><span>Birikimli <b>%{fmt(picked.cumulative)}</b></span></div>
  <p>Kesikli çizgiler %80 ve %95 sınırlarını gösterir. Ayrıntılar için bir sütun seç.</p>
 </section>
}
