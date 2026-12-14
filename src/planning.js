// Tüm günler iş günü, maliyetler Türk lirası cinsindendir.
export const example = {order:250, rate:20, days:250, lead:10, safety:5}

export function costs(demand, order, holding, size) {
  const ordering = demand * order / size
  const carrying = holding * size / 2
  return {ordering, carrying, total:ordering+carrying}
}

export function calculate(item, settings) {
  const {order, rate, days, lead, safety} = settings
  if (![order,rate,days,lead,safety].every(Number.isFinite) ||
      order<=0 || rate<=0 || !Number.isInteger(days) || days<1 || days>366 ||
      !Number.isInteger(lead) || lead<0 || !Number.isInteger(safety) || safety<0) return null

  const daily = item.annual / days
  const rop = Math.ceil(item.annual * lead / days) + safety
  const holding = item.price * rate / 100
  const due = item.qty <= rop
  const raw = holding>0 && item.annual>0 ? Math.sqrt(2*item.annual*order/holding) : null
  if (!raw) return {daily,rop,holding,due,size:null}
  // Tam adetle sipariş için minimumun iki komşusunu maliyetlerine göre karşılaştır.
  const small = Math.max(1,Math.floor(raw))
  const large = Math.ceil(raw)
  const at = q=>costs(item.annual,order,holding,q)
  const size = at(small).total<=at(large).total ? small : large
  return {daily,rop,holding,due,size,raw,annualCost:at(size)}
}

