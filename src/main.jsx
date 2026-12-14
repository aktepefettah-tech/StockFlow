import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {initial,analyze,move} from './stock.js'
import './style.css'
import {Planner,exportPlan} from './Planner.jsx'
import {Pareto} from './Pareto.jsx'

const paths={
 cart:'M2 3h3l3 13h11l3-9H6M11 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 logo:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 swap:'M3 7h17l-4-4M21 17H4l4 4',
 chart:'M4 20V10m8 10V3m8 17v-6',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',
 add:'M5 12h14M12 5v14',warn:'M10 4Q12 1 14 4L22 19Q23 21 20 21H4Q1 21 2 19ZM12 9v5m0 3v.3',
 wallet:'M20 8V6H5a2 2 0 0 1 0-4h12v4M3 4v14q0 2 2 2h15v-4M21 10h-5a2 2 0 0 0 0 5h5z',
 empty:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M6 6l12 12',
 arrow:'M4 12h16m-6-6 6 6-6 6',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 home:'M3 21V8l9-5 9 5v13H3M7 21V11h10v10M7 15h10',
 close:'M6 6l12 12M6 18 18 6'}
function Icon({id}){return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[id]}/></svg>}
const pages=['Genel bakış','Stok yönetimi','Stok hareketleri','ABC analizi','Sipariş planlama','Raporlar','Ayarlar']
const num=x=>x.toLocaleString('tr-TR',{maximumFractionDigits:2})
const money=x=>num(x)+' ₺'
const status=p=>!p.qty?'Tükendi':p.qty<=p.min?'Kritik':'Yeterli'
const key='stockflow-v2'
function load(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
function Table({heads,rows}){
 return <div className="scroll"><table><thead><tr>{heads.map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table>{!rows.length&&<p>Kayıt bulunamadı.</p>}</div>
}
function App(){
 const [target,pick]=useState(null)
 const [plans,setPlans]=useState(()=>load('stockflow-plans',{}))
 const [data,setData]=useState(()=>load(key,initial))
 const [dark,setDark]=useState(()=>load('sf-dark',false))
 const [page,go]=useState(0),[modal,open]=useState(''),[filter,setFilter]=useState('Tümü'),[query,search]=useState('')
 const [warning,warn]=useState(''),[error,setError]=useState(''),[metric,setMetric]=useState('Değer')
 const {items,logs}=data
 const {rows,total}=analyze(items)
 const value=p=>p.price*p.qty
 const sum=items.reduce((s,p)=>s+value(p),0)
 const groups=['A','B','C'].map(g=>rows.filter(p=>p.group===g).reduce((s,p)=>s+p.share,0))
 const sorted=[...items].sort((a,b)=>score(b)-score(a)).slice(0,6)
 function score(p){return metric==='Değer'?value(p):p.qty}
 function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{warn('Tarayıcıya kaydedilemedi. Değişiklikler yalnızca bu sekmede geçerli.')}}
 function theme(){setDark(!dark);save('sf-dark',!dark)}
 function nav(i,f='Tümü'){go(i);setFilter(f);search('');window.scrollTo(0,0)}
 const editing=modal==='Ürünü düzenle', removing=modal==='Ürünü sil'
 function choose(item,title){pick(item);setError('');open(title)}
 function submit(e){
  e.preventDefault()
  const f=Object.fromEntries(new FormData(e.currentTarget))
  let next
  if(removing){
   const rest={...plans}
   delete rest[target.id]
   setPlans(rest);save('stockflow-plans',rest)
   next={items:items.filter(p=>p.id!==target.id),logs:[{...target,type:'Silindi',date:new Date().toLocaleString('tr-TR')},...logs]}
  }else if(editing||modal==='Yeni ürün'){
   const name=f.name.trim()
   if(!name||items.some(p=>(!editing||p.id!==target.id)&&p.name.toLocaleLowerCase('tr')===name.toLocaleLowerCase('tr')))return setError('Boş veya kayıtlı bir ürün adı girdin.')
   const item={id:editing?target.id:Date.now(),name,price:+f.price,qty:editing?target.qty:+f.qty,min:+f.min,annual:+f.annual}
   next=editing?{items:items.map(p=>p.id===target.id?item:p),logs}:{items:[item,...items],logs:[{...item,type:'Açılış',date:new Date().toLocaleString('tr-TR')},...logs]}
  }else{
   try{next=move(data,+f.id,+f.qty,f.type)}catch(err){return setError(err.message)}
  }
  setData(next);save(key,next);open('');search('');setFilter('Tümü')
 }
 function action(label,icon,primary=false){return <button className={primary?'primary':''} onClick={()=>{setError('');open(label)}}><Icon id={icon}/>{label}</button>}
 const heads=['Ürün adı','Stok (adet)','Minimum','Birim fiyat','Stok değeri','Durum']
 const line=p=>[p.name,num(p.qty),num(p.min),money(p.price),money(value(p)),status(p)]
 const abcHeads=['Ürün adı','Yıllık tüketim (adet)','Yıllık değer','Pay','Birikimli pay','Sınıf']
 const abcRows=rows.map(p=>[p.name,num(p.annual),money(p.cost/100),'%'+num(p.share),'%'+num(p.cumulative),p.group])
 const logHeads=['Ürün adı','İşlem','Miktar (adet)','Tarih']
 const logRows=logs.map(p=>[p.name,p.type,num(p.qty),p.date])
 function download(name,grid){
  const csv=grid.map(r=>r.map(x=>'"'+String(x).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}))
  a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 const cards=[['wallet','Stok değeri',money(sum),'Tümü'],['box','Ürün çeşidi',items.length,'Tümü'],['warn','Kritik stok',items.filter(p=>status(p)==='Kritik').length,'Kritik'],['empty','Tükenen ürün',items.filter(p=>!p.qty).length,'Tükendi']]
 const mode=<button onClick={theme} title={dark?'Açık tema':'Koyu tema'} aria-label={dark?'Açık tema':'Koyu tema'}><Icon id={dark?'sun':'moon'}/></button>
 return <div className={dark?'app dark':'app'}>
 <aside><div className="brand"><b><Icon id="logo"/></b>StockFlow</div><small>ÇALIŞMA ALANI</small>
 <nav>{pages.map((t,i)=><button key={t} onClick={()=>nav(i)} className={page===i?'selected':''}><Icon id={['grid','box','swap','chart','cart','file','settings'][i]}/>{t}</button>)}</nav>
 <div className="depot"><Icon id="home"/><div>Merkez depo<small>Yerel çalışma alanı</small></div></div></aside>
 <main><header><span>StockFlow　 /　 <b>{pages[page]}</b></span>{mode}<div className="avatar">SF</div></header>
 <div className="content"><div className="title"><h1>{pages[page]}</h1>{page<3&&<div className="actions">{items.length>0&&action('Stok hareketi','swap')}{action('Yeni ürün','add',true)}</div>}</div>
 {warning&&<p role="alert">{warning}</p>}
 {page===0&&<>
 <div className="cards">{cards.map(([icon,label,n,f],i)=><button className={'card c'+i} key={label} onClick={()=>nav(1,f)}><i><Icon id={icon}/></i><div>{label}<strong>{n}</strong></div></button>)}</div>
 <div className="graphs"><section><div className="head"><h2>Stok dağılımı</h2><select aria-label="Grafik ölçüsü" value={metric} onChange={e=>setMetric(e.target.value)}><option>Değer</option><option>Adet</option></select></div>
 {sorted.map(p=><div className="bar" key={p.id}><span title={p.name}>{p.name}</span><div><b style={{width:100*score(p)/(score(sorted[0])||1)+'%'}}/></div><em>{metric==='Değer'?money(value(p)):num(p.qty)}</em></div>)}
 {items.length>6&&<small>En yüksek 6 ürün</small>}</section>
 <section><div className="head"><h2>ABC dağılımı</h2><button className="link" onClick={()=>nav(3)}>Analiz <Icon id="arrow"/></button></div>
 <p>Yıllık tüketim değerine göre</p>
 <div className="donutWrap"><div className="ring" style={{background:total?'conic-gradient(#7056ed 0 '+groups[0]+'%, #42a7fe 0 '+(groups[0]+groups[1])+'%, #22c7ac 0)':'var(--line)'}}><div><strong>{rows.filter(p=>p.cost).length}</strong>ürün</div></div>
 <div>{groups.map((g,i)=><div key={i} className="legend"><b style={{background:['#7056ed','#42a7fe','#22c7ac'][i]}}/>{'ABC'[i]} sınıfı <em>%{num(g)}</em></div>)}</div></div></section></div></>}
 {page<2&&<section className="table"><div className="head"><h2>Ürünler</h2>
 <input type="search" placeholder="Ürün ara…" aria-label="Ürün ara" value={query} onChange={e=>search(e.target.value)}/>
 <select aria-label="Durum" value={filter} onChange={e=>setFilter(e.target.value)}>{['Tümü','Kritik','Tükendi','Yeterli'].map(f=><option key={f}>{f}</option>)}</select></div>
 <Table heads={[...heads,'İşlemler']} rows={items.filter(p=>(filter==='Tümü'||status(p)===filter)&&p.name.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr'))).map(p=>[...line(p).slice(0,5),<span className={'badge '+status(p)}>● {status(p)}</span>,<div className="ops"><button onClick={()=>choose(p,'Ürünü düzenle')}>Düzenle</button><button onClick={()=>choose(p,'Ürünü sil')}>Sil</button></div>])}/></section>}
 {(page===0||page===2)&&<section className="table"><div className="head"><h2>{page?'Hareket geçmişi':'Son hareketler'}</h2>{!page&&<button className="link" onClick={()=>nav(2)}>Tümü <Icon id="arrow"/></button>}</div><Table heads={logHeads} rows={page?logRows:logRows.slice(0,4)}/></section>}
 {page===3&&<Pareto rows={rows} total={total}/> }
 {page===3&&<section className="table"><div className="head"><h2>Yıllık tüketim değeri · {money(total)}</h2></div><p>Yıllık tüketim adedi × birim fiyat. Ürünler yüksekten düşüğe sıralanır. Ürün eklenmeden önceki birikimli pay %80’in altındaysa A, %95’in altındaysa B, aksi halde C sınıfına girer. Sıfır değerli ürünler sınıflandırılmaz.</p><Table heads={abcHeads} rows={abcRows}/></section>}
 {page===4&&<Planner items={items} plans={plans} download={download} onSave={v=>{setPlans(v);save('stockflow-plans',v)}}/>}
 {page===5&&<section>{[['Stok listesi',heads,items.map(line)],['Stok hareketleri',logHeads,logRows],['ABC analizi',abcHeads,abcRows],['Sipariş planları',exportPlan(items,plans)[0],exportPlan(items,plans).slice(1)]].map(([name,h,r])=><div className="report" key={name}>{name}<button onClick={()=>download(name,[h,...r])}><Icon id="down"/>CSV indir</button></div>)}</section>}
 {page===6&&<section><div className="report">{dark?'Koyu tema':'Açık tema'}{mode}</div><p>Veriler yalnızca bu tarayıcıda ve bu site adresinde tutulur. Başlangıçtaki altı ürün ve yıllık tüketim adetleri örnektir. Stok giriş ve çıkışları yıllık tüketim tahminini değiştirmez.</p></section>}
 </div></main>
 {modal&&<dialog ref={node=>{if(node&&!node.open)node.showModal()}} onCancel={()=>open('')}><form onSubmit={submit}><div className="head"><h2>{modal}</h2><button type="button" aria-label="Kapat" onClick={()=>open('')}><Icon id="close"/></button></div>
 {removing?<><p><b>{target.name}</b> listeden silinecek. Toplam stoktan {target.qty} adet ({money(value(target))}) düşülecek. Geçmiş hareketler korunacak.</p>
 <div className="actions"><button type="button" onClick={()=>open('')}>Vazgeç</button><button className="danger">Silmeyi onayla</button></div></>:<>
 {editing||modal==='Yeni ürün'?<><label>Ürün adı<input name="name" defaultValue={editing?target.name:""} maxLength="60" required/></label>{[['price','Birim fiyat (₺)'],['min','Minimum stok'],['annual','Yıllık tüketim (adet)']].map(([k,label])=><label key={k}>{label}<input name={k} defaultValue={editing?target[k]:""} type="number" min="0" max="9999999" step={k==='price'?'.01':'1'} required/></label>)}</>:<><label>Ürün<select name="id">{items.map(p=><option key={p.id} value={p.id}>{p.name} ({p.qty} adet)</option>)}</select></label><label>İşlem<select name="type"><option>Giriş</option><option>Çıkış</option></select></label></>}
 {editing?<p>Stok miktarı {target.qty} adet. Miktarı değiştirmek için Stok hareketi kullan.</p>:<label>{modal==='Yeni ürün'?'Açılış stoğu':'Miktar'} (adet)<input name="qty" type="number" min={modal==='Yeni ürün'?0:1} max="999999999" required/></label>}
 {error&&<p role="alert">{error}</p>}<button className="primary">Kaydet</button></>}</form></dialog>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
