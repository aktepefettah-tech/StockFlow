// Yıllık tüketim adetleri ve başlangıç hareketleri örnek veridir.
export const seed=[
 ['Elektrik motoru',12,5,5000,100],['Bilyalı rulman',18,20,450,250],
 ['Tahrik kayışı',35,15,180,300],['Basınç sensörü',4,6,1200,50],
 ['Çelik mil',22,10,750,180],['Altıgen vida',500,100,3,6000]
].map(([name,qty,min,price,annual],i)=>({id:i+1,name,qty,min,price,annual}))
export const initial={items:seed,logs:[2,4,1,3,5,6].map(id=>({...seed[id-1],type:'Açılış',date:'Örnek veri'}))}
export function analyze(items){
 const rows=items.map(p=>({...p,cost:Math.round(p.annual*p.price*100)})).sort((a,b)=>b.cost-a.cost)
 const total=rows.reduce((s,p)=>s+p.cost,0)
 let sum=0
 for(const p of rows){
   // Eşiği geçen ürün başladığı sınıfa aittir.
   p.group=!p.cost?'—':sum<total*.8?'A':sum<total*.95?'B':'C'
   sum+=p.cost
   p.share=total?100*p.cost/total:0
   p.cumulative=total?100*sum/total:0
 }
 return {rows,total:total/100}
}
export function move(data,id,qty,type){
 const p=data.items.find(x=>x.id===id)
 const next=p.qty+(type==='Giriş'?qty:-qty)
 if(!Number.isSafeInteger(qty)||qty<1||next<0||next>999999999)throw Error('Stok miktarını kontrol et. Çıkış mevcut stoktan fazla olamaz.')
 return {items:data.items.map(x=>x.id===id?{...x,qty:next}:x),logs:[{...p,type,qty,date:new Date().toLocaleString('tr-TR')},...data.logs]}
}
