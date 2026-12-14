import React,{useState} from 'react'
import {calculate, costs, example} from './planning.js'
import './planner.css'

const fields=[
  ['order','Sipariş başına maliyet','₺',0.01,99999999,0.01],
  ['rate','Yıllık elde bulundurma oranı','%',0.01,1000,0.01],
  ['days','Yıllık çalışma süresi','iş günü',1,366,1],
  ['lead','Teslim süresi','iş günü',0,3650,1],
  ['safety','Emniyet stoğu','adet',0,999999999,1]
]
const fmt=(v,d=2)=>v.toLocaleString('tr-TR',{maximumFractionDigits:d})
const money=v=>fmt(v)+' ₺'
const label=(item,plan)=>!item.annual?'Talep yok':plan.due?'Sipariş eşiğinde':'Eşiğin üzerinde'
const parameters=(draft)=>Object.fromEntries(fields.map(([key])=>[key,draft[key]===''?NaN:Number(draft[key])]))

export function exportPlan(items,plans){
 const header=['Ürün','Mevcut stok','Yıllık talep','Birim fiyat (TL)','Sipariş maliyeti (TL)','Yıllık oran (%)','Yıllık iş günü','Teslim (iş günü)','Emniyet stoğu','EOQ (adet)','ROP (adet)','Durum','Parametre kaynağı']
 return [header,...items.map(p=>{
   const settings=plans[p.id]||example
   const plan=calculate(p,settings)
   return [p.name,p.qty,p.annual,p.price,...fields.map(([k])=>settings[k]),plan.size??'—',plan.rop,label(p,plan),plans[p.id]?'Kayıtlı':'Örnek'].map(x=>typeof x==='number'?String(x).replace('.',','):x)
 })]
}

function CostGraph({item,plan,order}){
 const {size,holding,annualCost}=plan
 const start=Math.max(1,Math.floor(size*.3)),end=Math.max(6,Math.ceil(size*2.5))
 const steps=Math.min(end-start,120)
 const sizes=[...new Set([...Array.from({length:steps+1},(_,i)=>Math.round(start+(end-start)*i/steps)),size])].sort((a,b)=>a-b)
 const points=sizes.map(q=>({q,...costs(item.annual,order,holding,q)}))
 const top=Math.max(...points.map(p=>p.total))*1.08
 const x=q=>89+(q-start)/(end-start)*585, y=c=>211-178*c/top
 const lines=[['ordering','Sipariş','#3e9bef'],['carrying','Elde bulundurma','#19b497'],['total','Toplam','#795bee']]
 const compact=v=>v>=1e6?Intl.NumberFormat('tr-TR',{notation:'compact',maximumFractionDigits:1}).format(v):fmt(v,v>=100?0:2)
 return <section className="costGraph">
  <div className="head"><h2>Yıllık maliyet eğrisi</h2><div className="curveKeys">{lines.map(([k,text,color])=><span key={k}><i style={{background:color}}/>{text}</span>)}</div></div>
  <div className="scroll"><svg viewBox="0 0 710 258" role="img" aria-label={'En düşük maliyetli tam sipariş miktarı '+size+' adet'}>
   <text x="6" y="17">Yıllık maliyet (₺)</text>
   {[0,.25,.5,.75,1].map(f=><g key={f}><text x="78" y={y(f*top)+4} textAnchor="end">{compact(f*top)}</text><line x1="89" x2="674" y1={y(f*top)} y2={y(f*top)} stroke="var(--line)"/></g>)}
   {Array.from({length:6},(_,i)=>Math.round(start+(end-start)*i/5)).map(q=><text key={q} x={x(q)} y="230" textAnchor="middle">{compact(q)}</text>)}
   <text x="380" y="254" textAnchor="middle">Sipariş miktarı (adet)</text>
   {lines.map(([k,,color])=><polyline key={k} fill="none" stroke={color} strokeWidth={k==='total'?3.5:2.4} points={points.map(p=>x(p.q)+','+y(p[k])).join(' ')}/>)}
   <line x1={x(size)} x2={x(size)} y1={y(annualCost.total)} y2="211" stroke="var(--purple)" strokeDasharray="5 4"/>
   <circle cx={x(size)} cy={y(annualCost.total)} r="6" fill="#7758f4" stroke="var(--paper)" strokeWidth="2"/>
   <text textAnchor={size===start?'start':'middle'} x={x(size)} y={y(annualCost.total)-14} style={{fill:'var(--purple)',fontWeight:700}}>EOQ · {fmt(size)}</text>
  </svg></div>
  <div className="expense">{lines.map(([key,title])=><div key={key}>{title}<b>{money(annualCost[key])}</b></div>)}</div>
  <p>Satın alma ve sabit emniyet stoğu maliyetleri eğriye dahil edilmedi.</p>
 </section>
}

function Editor({item,saved,commit}){
 const [draft,setDraft]=useState(saved||example)
 const settings=parameters(draft)
 const valid=fields.every(([k,,,min,max,step])=>settings[k]>=min&&settings[k]<=max&&(step===1||Math.abs(settings[k]*100-Math.round(settings[k]*100))<0.00001))
 const plan=valid?calculate(item,settings):null
 const changed=fields.some(([k])=>settings[k]!== (saved||example)[k])
 return <div className="model">
  <section className="inputs">
   <div className="head"><h2>Planlama verileri</h2><span>{changed?'Taslak':saved?'Kayıtlı':'Örnek'}</span></div>
   <form onSubmit={e=>{e.preventDefault();if(plan)commit(settings)}}>
    {fields.map(([k,name,unit,min,max,step])=><label key={k}>{name}
     <div><input aria-label={name} name={k} type="number" min={min} max={max} step={step} required value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/><span>{unit}</span></div></label>)}
    <button className="primary" disabled={!plan||(!changed&&!!saved)}>{!changed&&saved?'Plan kaydedildi':'Planı kaydet'}</button>
    <button type="button" className="link" onClick={()=>setDraft(saved||example)}>{saved?'Kayıtlı değerlere dön':'Örnek değerlere dön'}</button>
   </form>
   <p>Sonuçlar anında güncellenir. Ürün değiştirmeden önce planı kaydet. CSV dosyası kayıtlı planları, kaydı olmayan ürünlerde örnek değerleri kullanır. Kaydetmek sipariş oluşturmaz.</p>
  </section>
  {!plan?<section role="alert">Maliyet ve oran pozitif olmalı, en fazla iki ondalık basamak girilmeli. Yıllık iş günü 1–366 arasında, teslim süresi ve emniyet stoğu sıfır veya pozitif tam sayı olmalı.</section>:
   <div className="results" aria-live="polite">
    <div className="planCards">
     <section><div className="planTitle">Ekonomik sipariş miktarı <b>EOQ</b></div>
      <strong>{plan.size?fmt(plan.size)+' adet':'—'}</strong>
      <p>{plan.size?'Yılda yaklaşık '+fmt(item.annual/plan.size)+' sipariş':'Hesaplama için pozitif fiyat ve talep gerekli.'}</p></section>
     <section><div className="planTitle">Yeniden sipariş noktası <b>ROP</b></div>
      <strong>{fmt(plan.rop)} adet</strong><p>Günlük talep · {fmt(plan.daily,4)} adet</p></section>
    </div>
    <div className={'decision '+(plan.due&&item.annual?'due':'')}>
     <b>{!item.annual?'Yıllık talep girilmedi.':plan.due?'Sipariş eşiğine ulaşıldı.':'Stok eşiğin üzerinde.'}</b>{' '}
     {item.annual>0&&(plan.due?(plan.size?'Açık sipariş yoksa '+fmt(plan.size)+' adetlik siparişi değerlendir.':'Sipariş miktarı için birim fiyat gir.'):fmt(item.qty-plan.rop)+' adet daha tüketildiğinde eşiğe ulaşılır.')}
    </div>
    {plan.size&&<CostGraph item={item} plan={plan} order={settings.order}/>}
    <section className="math"><details><summary>Nasıl hesaplanıyor?</summary>
     <p>Yıllık birim elde bulundurma maliyeti = {money(item.price)} × %{fmt(settings.rate)} = {fmt(plan.holding,6)} ₺.</p>
     {plan.size&&<p>EOQ = √(2 × {fmt(item.annual)} × {fmt(settings.order)} / {fmt(plan.holding,6)}) ≈ {fmt(plan.raw,4)}. Komşu tam adetlerden yıllık maliyeti düşük olan seçilir.</p>}
     <p>ROP = ({fmt(item.annual)} / {fmt(settings.days)}) × {fmt(settings.lead)} + {fmt(settings.safety)}. Sonuç yukarı yuvarlanır. Bu eşik, stok kartındaki minimumdan bağımsızdır.</p>
     <p>Modelde talep ve teslim süresi sabittir. Miktar indirimi, açık sipariş ve karşılanmamış talep hesaba katılmaz. Yıllık maliyet = (yıllık talep / sipariş miktarı) × sipariş maliyeti + (sipariş miktarı / 2) × yıllık birim elde bulundurma maliyeti.</p>
    </details></section>
   </div>}
 </div>
}

export function Planner({items,plans,onSave,download}){
 const [selected,select]=useState(items[0]?.id)
 const item=items.find(p=>p.id===selected)||items[0]
 if(!item)return <section>Planlama için önce Stok yönetimi ekranından bir ürün ekle.</section>
 return <>
  <section className="itemStrip">
   <label>Ürün<select aria-label="Planlanacak ürün" value={item.id} onChange={e=>select(Number(e.target.value))}>{items.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
   <div>Mevcut stok<b>{fmt(item.qty)} adet</b></div><div>Yıllık talep<b>{fmt(item.annual)} adet</b></div><div>Birim fiyat<b>{money(item.price)}</b></div>
   <button title="Kayıtlı planlar ve örnek değerler" onClick={()=>download('Sipariş planları',exportPlan(items,plans))}>Planları indir (CSV)</button>
  </section>
  <Editor key={item.id} item={item} saved={plans[item.id]} commit={v=>onSave({...plans,[item.id]:v})}/>
 </>
}

