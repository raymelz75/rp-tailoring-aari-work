/* RP Tailoring and Aari Work — product catalogue (demo data, no backend).
   price/mrp in rupees. options.values can be plain strings or { v: label, add: extra rupees }.
   pos = focal point for card crops, zoom = two focal points for the "detail" views on the product page. */
window.RP_CATS = {
  aari: { name: 'Aari Work', page: 'aari-work.html', blurb: 'Hand-done aari, maggam & zardosi blouses' },
  saree: { name: 'Saree Hub', page: 'saree-hub.html', blurb: 'Kanchipuram, soft silk & everyday sarees' },
  boutique: { name: 'Boutique', page: 'boutique.html', blurb: 'Lehengas, salwar suits, kurtas & kids wear' },
  stitching: { name: 'Custom Stitching', page: 'boutique.html', blurb: 'Bring your fabric, we stitch it to fit' }
};

(function () {
  var SIZES = { label: 'Size', values: ['32', '34', '36', '38', '40', '42', 'Custom fit'], def: 6 };
  var DRESS = { label: 'Size', values: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom fit'], def: 6 };
  var SAREE = { label: 'Blouse', values: ['Saree only', { v: 'With blouse stitching', add: 850 }, { v: 'With aari work blouse', add: 2999 }], def: 0 };

  window.RP_PRODUCTS = [
    {
      id: 'ruby-bridal-aari-blouse', name: 'Ruby Bridal Aari Work Blouse', cat: 'aari', type: 'blouse bridal',
      price: 6499, mrp: 7999, badge: 'Bestseller', ready: false, pos: '50% 28%', zoom: ['50% 58%', '26% 74%'],
      short: 'A ruby silk bridal blouse covered in hand-done aari work: gold zari, kundan stones and bead clusters on the sleeves and neckline.',
      details: ['Hand-done aari with zari, kundan and beads', 'Elbow-length sleeves with a heavy border', 'Fully lined, with hook or zip closure', 'Stitched to your measurements'],
      fabric: 'Pure silk outer with soft cotton lining. Dry clean only, and store folded in a muslin cloth.',
      time: 'Made to order in 14–18 days. Ask us about express bridal orders.',
      options: SIZES
    },
    {
      id: 'pista-peacock-aari-blouse', name: 'Pista Green Peacock Aari Blouse', cat: 'aari', type: 'blouse',
      price: 4299, mrp: 4999, badge: 'New', ready: false, pos: '50% 26%', zoom: ['46% 50%', '62% 78%'],
      short: 'Soft pista-green silk with a peacock and vine aari design in antique gold. It pairs well with mustard, orange or pink silk sarees.',
      details: ['Peacock and vine motif in antique zari', 'Bead and sequin highlights', 'Back-neck design included', 'Stitched to your measurements'],
      fabric: 'Art silk with cotton lining. Dry clean recommended.',
      time: 'Made to order in 8–10 days.',
      options: SIZES
    },
    {
      id: 'maroon-velvet-bridal-blouse', name: 'Maroon Velvet Zardosi Bridal Blouse', cat: 'aari', type: 'blouse bridal velvet',
      price: 7499, mrp: 8999, badge: 'Bridal', ready: false, pos: '40% 50%', zoom: ['42% 44%', '46% 72%'],
      short: 'Rich maroon velvet with a deep back neck and heavy zardosi and stone work, made to stand out at the muhurtham and the reception.',
      details: ['Zardosi, cut-dana and stone work', 'Deep back neck with dori and latkans', 'Velvet body with silk lining', 'Stitched to your measurements'],
      fabric: 'Micro velvet with silk lining. Dry clean only.',
      time: 'Made to order in 18–21 days.',
      options: SIZES
    },
    {
      id: 'rani-pink-maggam-blouse', name: 'Rani Pink Maggam Work Blouse', cat: 'aari', type: 'blouse maggam',
      price: 3999, mrp: 4599, ready: false, pos: '50% 40%', zoom: ['52% 66%', '28% 84%'],
      short: 'Rani pink silk blouse with maggam work in gold and green, a festive favourite for weddings, poojas and family functions.',
      details: ['Maggam work on the sleeves and neckline', 'Contrast green and gold zari', 'Front or back opening, as you prefer', 'Stitched to your measurements'],
      fabric: 'Silk cotton with cotton lining.',
      time: 'Made to order in 7–10 days.',
      options: SIZES
    },
    {
      id: 'kanchipuram-silk-rose-mint', name: 'Kanchipuram Silk Saree, Rose & Mint', cat: 'saree', type: 'saree sari silk kanchipuram pattu',
      price: 14500, mrp: 16900, badge: 'Bestseller', ready: true, pos: '50% 28%', zoom: ['50% 45%', '50% 86%'],
      short: 'Kanchipuram silk in rose pink and mint with zari checks and a contrast pallu. Comes with an unstitched blouse piece.',
      details: ['Silk with woven zari', '6.3 m including the blouse piece', 'Contrast pallu and border', 'Add blouse stitching below'],
      fabric: 'Pure silk. Dry clean only. Wrap it in cotton and refold it every few months.',
      time: 'Ready to take home. Blouse stitching adds 7–10 days.',
      options: SAREE
    },
    {
      id: 'sea-green-soft-silk-saree', name: 'Sea Green Soft Silk Saree', cat: 'saree', type: 'saree sari soft silk',
      price: 3250, mrp: 3900, ready: true, pos: '50% 24%', zoom: ['50% 56%', '74% 76%'],
      short: 'Light, easy-drape soft silk in sea green with a fine zari border, comfortable for long functions and office celebrations.',
      details: ['Lightweight soft silk', '6.2 m including the blouse piece', 'Fine zari border and pallu', 'Easy to drape and carry'],
      fabric: 'Soft silk. Dry clean the first time, then gentle hand wash.',
      time: 'Ready to take home. Blouse stitching adds 7–10 days.',
      options: SAREE
    },
    {
      id: 'purple-silk-korvai-saree', name: 'Purple Silk Saree with Korvai Border', cat: 'saree', type: 'saree sari silk temple',
      price: 8900, mrp: 9900, badge: 'New', ready: true, pos: '50% 34%', zoom: ['48% 55%', '55% 86%'],
      short: 'Deep purple silk with a contrast orange korvai border and a rich pallu, the classic temple-saree look.',
      details: ['Contrast korvai border', 'Rich woven pallu', '6.3 m including the blouse piece', 'Great for weddings and temple visits'],
      fabric: 'Silk. Dry clean only.',
      time: 'Ready to take home. Blouse stitching adds 7–10 days.',
      options: SAREE
    },
    {
      id: 'mustard-art-silk-saree', name: 'Mustard Art Silk Saree, Pink Border', cat: 'saree', type: 'saree sari art silk',
      price: 2450, mrp: 2950, ready: true, pos: '50% 28%', zoom: ['50% 50%', '50% 88%'],
      short: 'A bright mustard art silk saree with a pink zari border, easy on the budget and big on festive colour.',
      details: ['Art silk with a zari border', '6.2 m including the blouse piece', 'Contrast pink pallu', 'Light and easy to manage'],
      fabric: 'Art silk. Gentle hand wash or dry clean.',
      time: 'Ready to take home. Blouse stitching adds 7–10 days.',
      options: SAREE
    },
    {
      id: 'wine-bridal-lehenga', name: 'Wine Red Bridal Lehenga', cat: 'boutique', type: 'lehenga bridal',
      price: 18999, mrp: 22500, badge: 'Bridal', ready: false, pos: '50% 28%', zoom: ['50% 38%', '50% 82%'],
      short: 'A full-flare bridal lehenga in wine red with all-over zari and sequin work, a matching blouse and a net dupatta.',
      details: ['All-over zari and sequin embroidery', 'Can-can lined, full flare', 'Matching blouse and net dupatta', 'Fitted to your measurements'],
      fabric: 'Raw silk lehenga, net dupatta. Dry clean only.',
      time: 'Made to order in 21–25 days.',
      options: DRESS
    },
    {
      id: 'blush-pink-lehenga', name: 'Blush Pink Embroidered Lehenga', cat: 'boutique', type: 'lehenga reception engagement',
      price: 12499, mrp: 13999, badge: 'New', ready: false, pos: '50% 26%', zoom: ['50% 40%', '50% 80%'],
      short: 'Soft blush pink with tonal thread and sequin embroidery, made for engagements, receptions and sangeet nights.',
      details: ['Tonal thread and sequin work', 'Soft net dupatta with a scalloped edge', 'Padded blouse with a back tie-up', 'Fitted to your measurements'],
      fabric: 'Georgette lehenga with a net dupatta. Dry clean only.',
      time: 'Made to order in 15–18 days.',
      options: DRESS
    },
    {
      id: 'wine-velvet-salwar-suit', name: 'Wine Velvet Embroidered Salwar Suit', cat: 'boutique', type: 'salwar suit churidar velvet',
      price: 4850, mrp: 5600, ready: false, pos: '50% 34%', zoom: ['50% 42%', '40% 72%'],
      short: 'A wine velvet kurta with tonal embroidery, straight pants and a matching dupatta, warm and elegant for evening functions.',
      details: ['Velvet kurta with embroidered yoke', 'Straight pants with side pockets', 'Matching embroidered dupatta', 'Fitted to your measurements'],
      fabric: 'Velvet kurta with cotton lining. Dry clean only.',
      time: 'Made to order in 7–10 days.',
      options: DRESS
    },
    {
      id: 'ivory-block-print-kurta-set', name: 'Ivory Block-Print Kurta Set', cat: 'boutique', type: 'kurta kurti set cotton daily',
      price: 1799, mrp: 2199, ready: true, pos: '50% 28%', zoom: ['50% 40%', '50% 72%'],
      short: 'Breathable ivory cotton with hand-block floral prints, a straight kurta and matching pants for everyday comfort.',
      details: ['Hand-block printed cotton', 'Straight kurta with a round neck', 'Matching straight pants', 'Free alteration for a better fit'],
      fabric: 'Pure cotton. Machine wash cold and dry in shade.',
      time: 'Ready to take home. Alterations take 1–2 days.',
      options: DRESS
    },
    {
      id: 'kids-pattu-pavadai', name: 'Kids Pattu Pavadai, Red & Gold', cat: 'boutique', type: 'kids girls pattu pavadai silk',
      price: 1650, mrp: 1950, ready: false, pos: '50% 40%', zoom: ['50% 56%', '50% 82%'],
      short: 'A traditional red silk pattu pavadai with a gold border and puff-sleeve blouse, made for festivals, poojas and family photos.',
      details: ['Silk skirt with a wide zari border', 'Puff-sleeve blouse with lining', 'Elastic or tie-up waist', 'Sizes from 1 to 10 years'],
      fabric: 'Art silk with cotton lining. Gentle hand wash.',
      time: 'Made to order in 5–7 days.',
      options: { label: 'Age', values: ['1–2 yrs', '3–4 yrs', '5–6 yrs', '7–8 yrs', '9–10 yrs', 'Custom fit'], def: 5 }
    },
    {
      id: 'designer-blouse-stitching', name: 'Designer Blouse Stitching', cat: 'stitching', type: 'blouse stitching tailoring service',
      price: 850, mrp: 0, badge: 'Service', ready: false, pos: '50% 40%', zoom: ['46% 50%', '50% 80%'],
      short: 'Bring your fabric and get a perfectly fitted blouse, whether simple lined, princess cut or a designer back neck with dori and latkans.',
      details: ['Measurements taken at our studio', 'Lining, hooks and finishing included', 'Trial fitting before final finishing', 'Small alterations free within 7 days'],
      fabric: 'You bring the fabric. We can also source lining and latkans for you.',
      time: 'Ready in 5–7 days. Ask about express stitching.',
      options: { label: 'Style', values: ['Simple lined blouse', { v: 'Princess cut', add: 400 }, { v: 'Designer back neck + latkans', add: 800 }], def: 0 }
    },
    {
      id: 'kurti-salwar-stitching', name: 'Kurti & Salwar Stitching', cat: 'stitching', type: 'kurti salwar churidar stitching tailoring service',
      price: 650, mrp: 0, badge: 'Service', ready: false, pos: '50% 28%', zoom: ['50% 42%', '50% 70%'],
      short: 'Kurtis, salwars, churidars and anarkalis stitched to your measurements from your own fabric, neatly finished and easy to wear.',
      details: ['Measurements taken at our studio', 'Choice of neck and sleeve styles', 'Piping, pockets and finishing included', 'Small alterations free within 7 days'],
      fabric: 'You bring the fabric. We suggest the right lining if needed.',
      time: 'Ready in 4–6 days.',
      options: { label: 'Style', values: ['Kurti only', { v: 'Kurti + salwar', add: 350 }, { v: 'Anarkali / umbrella cut', add: 700 }], def: 0 }
    }
  ];
})();
