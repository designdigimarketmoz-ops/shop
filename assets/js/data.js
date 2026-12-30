/* Product catalogue for the design preview.
   Photography: free-to-use images from Unsplash (see the credits in the footer).
   img = 4:5 product photo, fab = 3:4 cloth close-up. */
window.VESPERE_PRODUCTS = [
  { id: 'overcoat', rail: 'r-overcoat', name: 'Vesper Overcoat', cat: 'Outerwear', price: 890, img: 'p-overcoat', fab: 'f-camel-wool', colour: 'Camel', cloth: 'Double-faced wool', tags: ['new', 'best'], featured: 1,
    desc: 'A long wrap coat with a soft notch lapel and a self-tie belt, cut to swing as you walk.' },
  { id: 'lumen', rail: 'r-knit', name: 'Lumen Crew', cat: 'Knitwear', price: 340, img: 'p-knit', fab: 'f-bone-knit', colour: 'Bone', cloth: 'Ribbed knit', tags: ['new', 'best', 'knit'], featured: 2,
    desc: 'A relaxed, ribbed crewneck with long sleeves you can push up, knitted to sit slightly away from the body.' },
  { id: 'nocturne', rail: 'r-dress', name: 'Nocturne Shirt Dress', cat: 'Dresses', price: 460, img: 'p-dress', fab: 'f-slate-linen', colour: 'Slate', cloth: 'Cotton poplin', tags: ['new'], featured: 3,
    desc: 'A belted shirt dress with full, gathered sleeves and a fluid skirt.' },
  { id: 'bleue', rail: 'r-slip-cobalt', name: 'Bleue Slip', cat: 'Dresses', price: 480, img: 'p-slip-cobalt', fab: 'f-pewter-satin', colour: 'Pewter', cloth: 'Silk satin', tags: ['best'], featured: 4,
    desc: 'The collection’s signature slip, bias-cut to the ankle in a satin that catches every change in the light.' },
  { id: 'meridian', rail: 'r-blazer2', name: 'Meridian Blazer', cat: 'Tailoring', price: 620, img: 'p-blazer', fab: 'f-camel-wool', colour: 'Taupe', cloth: 'Wool twill', tags: ['best'], featured: 5,
    desc: 'A relaxed single-breasted blazer with a soft shoulder, worn here with the matching pleated trouser.' },
  { id: 'halo', name: 'Halo Bag', cat: 'Accessories', price: 290, img: 'p-tote', fab: 'f-ink-leather', colour: 'Tan', cloth: 'Grained leather', tags: ['acc', 'best'], featured: 6,
    desc: 'A structured top-handle bag with a zip top, contrast stitching and gold-tone hardware.' },
  { id: 'hour', rail: 'r-shirt', name: 'Hour Shirt', cat: 'Shirting', price: 210, img: 'p-shirt', fab: 'f-plum-satin', colour: 'Aubergine', cloth: 'Satin', tags: ['new', 'best'],
    desc: 'An easy, slightly oversized shirt in deep aubergine satin with a soft point collar.' },
  { id: 'dusk', rail: 'r-trouser', name: 'Dusk Trouser', cat: 'Tailoring', price: 320, img: 'p-trouser', fab: 'f-charcoal-knit', colour: 'Charcoal', cloth: 'Jacquard', tags: ['best'],
    desc: 'A high-rise, wide-leg trouser in a woven chevron jacquard with a drawstring waist.' },
  { id: 'tide', rail: 'r-scarf', name: 'Tide Scarf', cat: 'Accessories', price: 160, img: 'p-scarf', fab: 'f-red-satin', colour: 'Scarlet print', cloth: 'Silk twill', tags: ['new', 'acc'],
    desc: 'A large printed silk square, worn over the hair or knotted at the neck.' },
  { id: 'field', rail: 'r-cardigan', name: 'Field Cardigan', cat: 'Knitwear', price: 380, img: 'p-cardigan', fab: 'f-oxblood-velvet', colour: 'Rosewood', cloth: 'Fair Isle wool', tags: ['knit', 'best'],
    desc: 'A hand-finished Fair Isle cardigan with a patterned yoke and horn-effect buttons.' },
  { id: 'apres', rail: 'r-skirt', name: 'Après Skirt', cat: 'Skirts', price: 340, img: 'p-skirt', fab: 'f-ink-satin', colour: 'Black', cloth: 'Crepe', tags: ['new'],
    desc: 'A flared skirt that opens and closes as you move, falling just above the knee.' },
  { id: 'after', rail: 'r-shirt-night', name: 'After-Hours Shirt', cat: 'Shirting', price: 240, img: 'p-shirt-night', fab: 'f-red-satin', colour: 'Scarlet', cloth: 'Satin', tags: ['new'],
    desc: 'A fluid short-sleeved satin shirt with a camp collar, made to be worn tucked or loose.' }
  ,{ id: 'slip-bone', name: 'Bleue Slip', cat: 'Dresses', price: 480, img: 'p-slip-bone', fab: 'f-bone-satin', colour: 'Bone', cloth: 'Silk satin', tags: [],
    desc: 'The slip cut short in pale bone satin, with fine straps and a gathered bust.' },
  { id: 'slip-ink', name: 'Bleue Slip', cat: 'Dresses', price: 480, img: 'p-slip-ink', fab: 'f-ink-satin', colour: 'Ink', cloth: 'Crepe satin', tags: [],
    desc: 'The slip at full length in near-black ink, with a side split and crossed straps.' },
  { id: 'slip-night', name: 'Bleue Slip', cat: 'Dresses', price: 480, img: 'p-slip-night', fab: 'f-night-silk', colour: 'Midnight', cloth: 'Silk', tags: [],
    desc: 'The slip as a cowl-neck camisole dress in midnight silk, the last colour of the blue hour.' }
];

/* Colourways shown in the slip switcher: [product id, arched photo, tint] */
window.VESPERE_COLOURWAYS = [
  ['bleue', 'c-slip-cobalt', '#DCDDE2'],
  ['slip-bone', 'c-slip-bone', '#EFE9DE'],
  ['slip-ink', 'c-slip-ink', '#DEDBD8'],
  ['slip-night', 'c-slip-night', '#D9DCE8']
];


/* Runway: pieces worn in the "Try the look" section (sold through the same bag).
   Photos are cut from the runway model photographs (Unsplash, credited in the footer). */
window.VESPERE_PIECES = [
  { id: 'rw-ash-coat', name: 'Ash Long Coat', cat: 'Outerwear', price: 820, img: 'p-rw-ash-coat', fab: 'f-charcoal-knit', colour: 'Ash', cloth: 'Wool tweed', sizes: ['XS', 'S', 'M', 'L', 'XL'], desc: 'An ankle-length coat in ash wool tweed with a wide notch lapel, cut to be worn open.' },
  { id: 'rw-ink-tee', name: 'Scoop Tee', cat: 'Jersey', price: 120, img: 'p-rw-ink-tee', fab: 'f-ink-satin', colour: 'Ink', cloth: 'Cotton jersey', sizes: ['XS', 'S', 'M', 'L', 'XL'], desc: 'A soft scoop-neck tee in washed ink jersey.' },
  { id: 'rw-lug-boot', name: 'Lug Ankle Boot', cat: 'Shoes', price: 390, img: 'p-rw-lug-boot', fab: 'f-ink-leather', colour: 'Black', cloth: 'Leather', sizes: ['36', '37', '38', '39', '40', '41'], desc: 'A pull-on ankle boot on a sturdy lug sole.' },
  { id: 'rw-cocoa-tee', name: 'Boxy Tee', cat: 'Jersey', price: 140, img: 'p-rw-cocoa-tee', fab: 'f-camel-wool', colour: 'Cocoa', cloth: 'Heavy cotton', sizes: ['XS', 'S', 'M', 'L', 'XL'], desc: 'A boxy, dropped-shoulder tee in heavy cocoa cotton.' },
  { id: 'rw-ink-trouser', name: 'Wide Trouser', cat: 'Tailoring', price: 290, img: 'p-rw-ink-trouser', fab: 'f-ink-satin', colour: 'Ink', cloth: 'Crepe', sizes: ['XS', 'S', 'M', 'L', 'XL'], desc: 'A high-rise trouser with a long, wide leg that skims the floor.' },
  { id: 'rw-platform', name: 'Platform Sandal', cat: 'Shoes', price: 360, img: 'p-rw-platform', fab: 'f-ink-leather', colour: 'Black', cloth: 'Leather', sizes: ['36', '37', '38', '39', '40', '41'], desc: 'A square-toe sandal on a block heel and low platform.' },
  { id: 'rw-midnight-blazer', name: 'Double-Breasted Blazer', cat: 'Tailoring', price: 640, img: 'p-rw-midnight-blazer', fab: 'f-night-silk', colour: 'Midnight', cloth: 'Wool twill', sizes: ['XS', 'S', 'M', 'L', 'XL'], desc: 'A sharp double-breasted blazer in midnight wool with gilt buttons, long enough to wear as a dress.' },
  { id: 'rw-oxblood-tights', name: 'Opaque Tights', cat: 'Hosiery', price: 45, img: 'p-rw-oxblood-tights', fab: 'f-oxblood-velvet', colour: 'Oxblood', cloth: 'Microfibre', sizes: ['S', 'M', 'L'], desc: 'Opaque tights in deep oxblood.' },
  { id: 'rw-point-boot', name: 'Point Ankle Boot', cat: 'Shoes', price: 420, img: 'p-rw-point-boot', fab: 'f-ink-leather', colour: 'Black', cloth: 'Patent leather', sizes: ['36', '37', '38', '39', '40', '41'], desc: 'A pointed patent ankle boot on a slim block heel.' },
  { id: 'rw-olive-dress', name: 'Sculpted Gown', cat: 'Dresses', price: 980, img: 'p-rw-olive-dress', fab: 'f-camel-wool', colour: 'Olive', cloth: 'Bonded crepe', sizes: ['XS', 'S', 'M', 'L', 'XL'], desc: 'An off-the-shoulder gown with folded, sculpted layers and a high front split.' },
  { id: 'rw-lace-heel', name: 'Lace-Up Heel', cat: 'Shoes', price: 380, img: 'p-rw-lace-heel', fab: 'f-bone-satin', colour: 'Ivory', cloth: 'Satin', sizes: ['36', '37', '38', '39', '40', '41'], desc: 'A pointed ivory heel with ankle ties and a jewelled clasp.' },
  { id: 'rw-lacquer-trench', name: 'Lacquer Trench', cat: 'Outerwear', price: 1150, img: 'p-rw-lacquer-trench', fab: 'f-ink-satin', colour: 'Black', cloth: 'Glazed leather', sizes: ['XS', 'S', 'M', 'L', 'XL'], desc: 'An oversized glazed-leather trench with a back yoke and a self-tie belt.' },
  { id: 'rw-buckle-boot', name: 'Buckle Boot', cat: 'Shoes', price: 450, img: 'p-rw-buckle-boot', fab: 'f-ink-leather', colour: 'Black', cloth: 'Leather', sizes: ['36', '37', '38', '39', '40', '41'], desc: 'A square-toe leather boot with a chunky heel.' },
  { id: 'rw-point-pump', name: 'Point Pump', cat: 'Shoes', price: 340, img: 'p-rw-point-pump', fab: 'f-ink-satin', colour: 'Black', cloth: 'Suede', sizes: ['36', '37', '38', '39', '40', '41'], desc: 'A low pointed pump in black suede.' }
];

/* Runway looks: [model image, name, note, pieces [[id, pin x%, pin y%], ...]] */
window.VESPERE_LOOKS = [
  { img: 'rw-m1', name: 'The Ash Hour', note: 'Long tweed over washed ink.', pieces: [['rw-ash-coat', 66, 58], ['rw-ink-tee', 50, 26], ['rw-lug-boot', 38, 94]] },
  { img: 'rw-m2', name: 'Cocoa & Ink', note: 'A boxy tee and a floor-length line.', pieces: [['rw-cocoa-tee', 55, 26], ['rw-ink-trouser', 46, 64], ['rw-platform', 40, 95]] },
  { img: 'rw-m3', name: 'Midnight Study', note: 'Tailoring worn short, with colour underneath.', pieces: [['rw-midnight-blazer', 58, 32], ['rw-oxblood-tights', 41, 70], ['rw-point-boot', 30, 93]] },
  { img: 'rw-m4', name: 'Olive Gala', note: 'Sculpted crepe for the long evening.', pieces: [['rw-olive-dress', 60, 46], ['rw-lace-heel', 49, 88]] },
  { img: 'rw-m5', name: 'Leaving at Dusk', note: 'Glazed leather, seen on the way out.', pieces: [['rw-lacquer-trench', 50, 44], ['rw-buckle-boot', 38, 94]] },
  { img: 'rw-m6', name: 'Bone Hour', note: 'The slip, worn simply.', pieces: [['slip-bone', 50, 34], ['rw-point-pump', 50, 97]] }
];
