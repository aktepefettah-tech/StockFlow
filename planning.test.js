import test from 'node:test'
import assert from 'node:assert/strict'
import {calculate,example,costs} from './src/planning.js'
import {seed} from './src/stock.js'

test('Örnek motor ve eşik kontrolü',()=>{
 const plan=calculate(seed[0],example)
 assert.equal(plan.size,7)
 assert.equal(plan.rop,9)
 assert.equal(plan.due,false)
 assert.equal(calculate({...seed[0],qty:9},example).due,true)
 assert.equal(calculate(seed[0],{...example,lead:18}).rop,13)
})
test('Tam adet en düşük maliyeti verir',()=>{
 for (const item of seed) {
   const p=calculate(item,example)
   for (const q of [p.size-1,p.size+1].filter(q=>q>0))
     assert.ok(p.annualCost.total<=costs(item.annual,example.order,p.holding,q).total)
 }
})
test('Sıfır talep veya fiyat, geçersiz gün, kesirli teslim süresi',()=>{
 assert.equal(calculate({...seed[0],annual:0},example).size,null)
 assert.equal(calculate({...seed[0],price:0},example).rop,9)
 assert.equal(calculate({...seed[0],price:0},example).size,null)
 assert.equal(calculate(seed[0],{...example,days:0}),null)
 assert.equal(calculate(seed[0],{...example,lead:1.5}),null)
})
