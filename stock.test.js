import test from 'node:test'
import assert from 'node:assert/strict'
import {initial, seed, analyze, move} from './src/stock.js'

test('Stok değeri ve yıllık tüketim değeri ayrı hesaplanır',()=>{
  const {rows,total}=analyze(seed)
  assert.equal(seed.reduce((sum,p)=>sum+p.price*p.qty,0),97200)
  assert.equal(total,879500)
  assert.deepEqual(rows.map(p=>p.group),['A','A','A','B','B','C'])
  assert.equal(rows[2].cumulative.toFixed(2),'84.99')
  assert.equal(rows.at(-1).cumulative,100)
})
test('Tam yüzde 80 ve 95 sonrasında yeni sınıfa geçilir',()=>{
  const items=[80,15,5,0].map(annual=>({annual,price:1}))
  assert.deepEqual(analyze(items).rows.map(r=>r.group),['A','B','C','—'])
  assert.equal(analyze([items[3]]).rows[0].share,0)
  assert.equal(analyze([]).total,0)
})
test('Stok çıkışı miktarı ve geçmişi günceller, yıllık tüketimi değiştirmez',()=>{
  const next=move(initial,1,12,'Çıkış')
  assert.equal(next.items[0].qty,0)
  assert.equal(next.logs.length,initial.logs.length+1)
  assert.equal(analyze(next.items).total,analyze(initial.items).total)
  assert.equal(move(next,1,4,'Giriş').items[0].qty,4)
  assert.equal(initial.items[0].qty,12)
})
test('Fazla çıkış, negatif ve kesirli adet reddedilir',()=>{
  for(const n of [13,-1,0,1.5]) assert.throws(()=>move(initial,1,n,'Çıkış'))
})
