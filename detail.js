// Comic pages plus the little that actually needs saying.
// Panels are laid out by vendor-comic-layout.js: slanted shared cut lines, a
// different page shape per seed, each panel cropped around its subject box.
// cap = caption box, sfx = starburst, say = speech bubble. Panels reveal in order.
const DETAIL = {
  ice: {
    title:'Skating',
    lede:'Free with your own skates. Rental 100 kr an hour, 50 kr up to 19.',
    panels:[
      { img:'art/p-ice1.webp', sfx:'WOBBLE', say:'Done this before' },
      { img:'art/p-ice2.webp', sfx:'WHUMP!', weight:1.3 },
      { img:'art/p-ice3.webp', sfx:'HAHAHA' },
      { img:'art/p-ice4.webp', sfx:'SWISH', weight:1.7, cap:'Twenty minutes later' }
    ],
    alt:'Four panels: wobbling, a fall, helpless laughter, then actually skating.',
    sections:[
      { h:'Numbers', list:[
        'Rental 100 kr, 50 kr up to and including 19. Sharpening 150 kr.',
        'Rental Sat 10:00 to 20:00, ice until 21:00. Helmets lent out, required under 18.',
        'Busiest roughly 13:00 to 17:00 at weekends, which is when we are there. The rental queue is the bottleneck, not the ice.'
      ]},
      { h:'Two things that are not obvious', list:[
        'Ankle tight, toes loose. Most beginners do the reverse and blame the ice.',
        'Fall forwards onto knees and hands.'
      ]}
    ],
    tutorial:[
      { h:'Standing up',
        panels:[
          { box:[.14,0,.86,1], img:'art/p-st11.webp', sfx:'WHOA!', fx:'br', cap:'Stiff legs lose.' },
          { box:[.14,0,.86,1], img:'art/p-st12.webp', say:'Knees over toes', cap:'Bend deep. Hands low.', weight:1.7 },
          { box:[.14,0,.86,1], img:'art/p-st13.webp', sfx:'WHUMP!', fx:'mr', cap:'Fall forwards, not back.' },
          { box:[.14,0,.86,1], img:'art/p-st14.webp', sfx:'HUP', fx:'bl', cap:'Hands on the knee. Push.' }
        ],
        alt:'Four panels: stiff legs tipping backwards, a deep bent stance, a forward fall, getting up off one knee.' },
      { h:'Moving',
        panels:[
          { box:[.14,0,.86,1], img:'art/p-st21.webp', cap:'Heels together, toes out.' },
          { box:[.14,0,.86,1], img:'art/p-st22.webp', sfx:'TAP TAP', fx:'br', cap:'March on the spot.' },
          { box:[.14,0,.86,1], img:'art/p-st23.webp', sfx:'SHHK!', fx:'br', cap:'Push sideways, not back.', weight:1.7 },
          { box:[.14,0,.86,1], img:'art/p-st24.webp', sfx:'SWISH', fx:'bl', cap:'Feet together. Glide.' }
        ],
        alt:'Four panels: a V stance, marching on the spot, a sideways push, a long glide.' },
      { h:'Stopping',
        panels:[
          { box:[.14,0,.86,1], img:'art/p-st31.webp', sfx:'EEEK!', fx:'br', cap:'The barrier is not a brake.' },
          { box:[.14,0,.86,1], img:'art/p-st32.webp', sfx:'SKRRSH!', fx:'mr', cap:'Toes in, heels wide.', weight:1.7 },
          { box:[.14,0,.86,1], img:'art/p-st33.webp', cap:'Hold it a few metres.' },
          { box:[.14,0,.86,1], img:'art/p-st34.webp', sfx:'TA-DA', fx:'bl', cap:'Stopped. On purpose.' }
        ],
        alt:'Four panels: heading for the barrier too fast, a snowplough, slowing, stopped.' }
    ],
    videos:[
      { t:'Ten tips for absolute beginners', by:'How To Inline Skate', len:'2:54', url:'https://www.youtube.com/watch?v=-vKYvvJ_-Hg' },
      { t:'Learn to ice skate as an adult', by:'Steep Hill', len:'4:22', url:'https://www.youtube.com/watch?v=_swwD7G8qto' },
      { t:'Top 5 tips for beginners', by:'Ice Coach Online', len:'2:46', url:'https://www.youtube.com/watch?v=TGw9nqJg34A' },
      { t:'Top tips for your first time', by:'Coach Julia', len:'11:33', url:'https://www.youtube.com/watch?v=j6f6lQ8E7S8' }
    ]
  },

  dinner: {
    title:'Hotpot',
    lede:'Chicken and beef, split broth.',
    panels:[
      { img:'art/p-hp1.webp', sfx:'GLUB GLUB', cap:'Ahead · soup base · shabu beef · chicken thigh · fish balls · tofu puffs · dumplings · sesame paste · chilli oil' },
      { img:'art/p-hp2.webp', sfx:'CLACK!', weight:1.3 },
      { img:'art/p-hp3.webp', sfx:'YOINK!', say:'Mine' },
      { img:'art/p-hp4.webp', sfx:'SLRRP', weight:1.7, cap:'On the day at Coop · napa · enoki · shiitake · spring onion · coriander · noodles · eggs · drinks' }
    ],
    alt:'Four panels: the pot boils, chopsticks converge, a slice is stolen, everyone eats.',
    check:[
      { h:'Asian supermarket, ahead of the day',
        items:['Soup base, split pot','Shabu beef, sliced','Chicken thigh, sliced','Fish balls','Tofu puffs','Dumplings','Sesame paste','Chilli oil'] },
      { h:'Coop Västertorp, 150 m from the door',
        items:['Napa cabbage','Enoki','Shiitake','Spring onion','Coriander','Noodles','Eggs','Drinks'] }
    ]
  },

  // Pre-reveal. reveal.enc.js replaces this whole object when the countdown runs out.
  mystery: {
    title:'???',
    lede:'Clothes you can move in.',
    panels:[
      { img:'art/p-da1.webp', sfx:'YOINK!', say:'Guys' },
      { img:'art/p-da2.webp', sfx:'HUP HUP', weight:1.3 },
      { img:'art/p-da3.webp', sfx:'DING DING' },
      { img:'art/p-da4.webp', sfx:'…', weight:1.7, cap:'Still not telling you' }
    ],
    alt:'Four panels: a beanie pulled down over someone’s eyes, a march to the tram, an arrival somewhere unmarked.',
    sections:[]
  }
};
