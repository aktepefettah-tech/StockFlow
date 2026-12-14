# StockFlow | Stok yönetimi ve sipariş planlama

- **Canlı Demo (Netlify):** https://imaginative-frangipane-f04daf.netlify.app/
- **GitHub Deposu:** https://github.com/aktepefettah-tech/StockFlow

StockFlow, küçük bir deponun stok takibini ve satın alma kararlarını örnek verilerle gösteren bir web uygulamasıdır. Hangi ürünlerin yıllık tüketim değerinde en büyük payı tuttuğunu, ne zaman ve kaç adet sipariş verilmesinin uygun olabileceğini hesaplar.

![Genel bakış ve stok tablosu](dashboard.png)

## Kurulum

Node.js 22.12+ ve npm ile proje klasöründe aşağıdaki komutları sırayla çalıştırın.

```bash
npm ci
npm run dev
```

Terminalde gösterilen yerel adresi açın. Testler için ayrı bir terminalde `npm test`, üretim derlemesi için `npm run build` çalıştırın. Vercel gibi statik yayın ortamlarında derleme çıktısı `dist` klasörüdür.

## Özellikler

- Ürün ekleme, düzenleme, onayla silme ve ürün adına göre arama
- Stok giriş ve çıkış geçmişi, yetersiz miktarda çıkış kontrolü
- Ürün bazında minimum stok uyarıları ve tükenen ürün filtresi
- ABC sınıflandırması, Pareto grafiği, ekonomik sipariş miktarı ve yeniden sipariş noktası
- Stok, hareket, ABC ve sipariş planı raporlarını CSV olarak indirme
- Açık ve koyu tema

## Örnek inceleme

**Mevcut stok değeri** eldeki adet ile birim fiyat çarpımlarının toplamıdır. İlk altı üründe 97.200 TL’dir. Sıfır adetli ürünler tükenmiş, sıfırdan büyük ve minimuma eşit veya düşük olanlar kritik sayılır.

**ABC analizi** yıllık tüketim adediyle birim fiyatı çarpar ve ürünleri büyükten küçüğe sıralar. Sınıfı belirlerken ürün eklenmeden önceki birikimli pay kullanılır. Bu pay %80’in altındaysa A, %80’den başlayıp %95’e kadar B, %95 ve üzerinde C atanır. Sıfır değerli ürünler sınıflandırılmaz. Örneklerde ilk üç ürünün payı 747.500 / 879.500 ≈ %84,99’dur. Bu yüzden A grubunun payı %80’i aşabilir.

![ABC analizi ve Pareto grafiği](pareto.png)

**Sipariş planlama** ekranında ürün seçip parametreleri değiştirin. Sonuçlar anında güncellenir. Ürün değiştirmeden önce planı kaydedin. CSV dosyasında henüz kaydedilmemiş ürünlerin örnek parametreleri ayrıca işaretlenir.

| Ölçü | Formül | Elektrik motoru örneği |
| --- | --- | --- |
| Yıllık birim elde bulundurma maliyeti H | Birim fiyat × yıllık oran | 5.000 TL × %20 = 1.000 TL |
| Ekonomik sipariş miktarı (EOQ) | √(2 × yıllık talep × sipariş maliyeti / H) | √(2 × 100 × 250 / 1.000) ≈ 7,07 adet |
| Yeniden sipariş noktası (ROP) | Günlük talep × teslim süresi + emniyet stoğu | 100 / 250 × 10 + 5 = 9 adet |

EOQ’nun komşu pozitif tam sayıları için yıllık sipariş ve çevrim stoğu maliyetleri karşılaştırılır. Örnekte 7 adet seçilir. ROP yukarı yuvarlanır ve ürün kartındaki minimum stoktan bağımsızdır. Örnek motorda teslim süresi 18 iş gününe çıkarsa ROP 13 adede yükselir. Eldeki 12 adet bu durumda sipariş uyarısı oluşturur.

![Sipariş planlama ve maliyet eğrisi](planning.png)

## Varsayımlar ve sınırlar

- İlk altı ürün ve planlama parametreleri örnektir. Yıllık tüketim elle girilir ve stok çıkışlarıyla otomatik değişmez.
- Talep ve teslim süresi sabit kabul edilir. Model açık siparişleri, karşılanmamış talebi ve miktar indirimlerini izlemez. Uygulama sipariş oluşturmaz.
- Veriler tarayıcının localStorage alanında, kullanılan adrese ve profile özel tutulur. Yerel kayıtlar yayımlanan siteye taşınmaz. Tarayıcı verileri temizlenirse kayıtlar kaybolabilir. Çok kullanıcılı eşitleme yoktur.

## Teknik yapı ve doğrulama

React, Vite, JavaScript, CSS, SVG ve localStorage kullanıldı. Stok ve ABC mantığı `src/stock.js`, sipariş hesaplamaları `src/planning.js`, grafik ve planlama ekranları `src/Pareto.jsx` ile `src/Planner.jsx` içindedir.

`npm test` stok hareketlerini, sınıflandırma eşiklerini, örnek toplamları, sipariş maliyeti karşılaştırmalarını ve geçersiz girdileri sınar. Tarayıcıda ürün oluşturma, düzenleme, silme, tema, plan kaydı ve CSV indirme akışları da kontrol edildi.

## Yapay zekâ kullanımı

ChatGPT ile proje fikri, sayfalar ve ürün veri modeli planlandı. React bileşenleri, CSS stilleri, örnek veriler, hesaplama fonksiyonları, testler ve bu dokümantasyon yapay zekâ desteğiyle hazırlandı. Beklenen sonuçlar örnek verilerle hesaplandı ve testlerde uygulamanın ürettiği değerlerle karşılaştırıldı.

## Kaynak

[Fundamentals of Operations Management, 8.5 ve 8.7](https://ecampusontario.pressbooks.pub/fundamentalsopsmgmt/open/download?type=print_pdf#page=276)
