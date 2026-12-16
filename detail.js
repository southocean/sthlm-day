// Comic panels plus the little that actually needs saying.
// ov = overlays burned onto the 2x2 art at runtime, Ma Sói style: sound bursts
// and one-line dialogue, drawn as DOM so nothing comes out as garbled AI text.
// x / y are percentages of the picture. Quadrants: 6-45 / 55-94 and 5-46 / 54-95.
const DETAIL = {
  ice: {
    title:'Skating',
    comic:'art/c-ice.webp',
    comicAlt:'Four panels: wobbling, a spectacular fall, helpless laughter, then actually skating.',
    ov:[
      { k:'sfx', t:'WOBBLE', x:26, y:13, r:-8 },
      { k:'say', t:'Done this before', x:24,  y:40 },
      { k:'sfx', t:'WHUMP!', x:74, y:30, r:11, big:1 },
      { k:'say', t:'HA', x:58, y:9 },
      { k:'sfx', t:'HAHAHA', x:26, y:60, r:-5 },
      { k:'sfx', t:'SWISH', x:76, y:86, r:7 }
    ],
    lede:'Rental on site, from skate size 28 up.',
    sections:[
      { h:'Two things that are not obvious', list:[
        'Lace the ankle tight and the toes loose. Nearly every beginner does the opposite and then blames the ice.',
        'Fall forward onto your knees and hands. Backwards is how you meet the back of your own head.'
      ]}
    ]
  },

  dinner: {
    title:'Hotpot',
    comic:'art/c-hotpot.webp',
    comicAlt:'Four panels: the pot comes to the boil, chopsticks converge, one slice is stolen, everyone eats.',
    ov:[
      { k:'sfx', t:'GLUB GLUB', x:26, y:11, r:-4 },
      { k:'sfx', t:'CLACK!', x:74, y:16, r:6, big:1 },
      { k:'say', t:'That one is mine', x:66, y:38 },
      { k:'sfx', t:'YOINK!', x:24, y:58, r:-10, big:1 },
      { k:'say', t:'Betrayal', x:24, y:88 },
      { k:'sfx', t:'SLRRP', x:76, y:88, r:5 }
    ],
    lede:'Chicken and beef. Shopping is handled, come empty handed.',
    sections:[
      { h:'The list, for whoever is buying', list:[
        'Ahead, Asian supermarket: soup base, shabu beef, chicken thigh, fish balls, tofu puffs, dumplings, sesame paste, chilli oil.',
        'On the day, Coop Västertorp, 150 m from the door: napa, enoki, shiitake, spring onion, coriander, noodles, eggs, drinks.'
      ]}
    ]
  },

  // Pre-reveal. reveal.enc.js replaces this whole object at 15:45.
  mystery: {
    title:'???',
    comic:'art/c-detour-a.webp',
    comicAlt:'Four panels: a beanie pulled down over someone’s eyes, a march to the tram, and an arrival somewhere unmarked.',
    ov:[
      { k:'sfx', t:'YOINK!', x:26, y:12, r:-9, big:1 },
      { k:'say', t:'Guys', x:24, y:40 },
      { k:'sfx', t:'HUP HUP', x:74, y:14, r:5 },
      { k:'say', t:'Walk', x:66, y:40 },
      { k:'sfx', t:'DING DING', x:26, y:60, r:-4 },
      { k:'say', t:'Still nothing?', x:66, y:88 }
    ],
    lede:'Clothes you can move in. Nothing loose in your pockets.',
    sections:[]
  }
};
