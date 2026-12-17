/* The day as a comic. Each chapter opens with a teaser you can read now and
   ends it on "To be continued"; the rest unlocks when that part of the day is
   actually over, so the story arrives roughly when the memory does.

   A page is {h, rows[], panels[], alt}. rows = the cells in each row: 2 is two
   panels side by side, [1,2] is one tall panel beside a stack of two.
   A panel is {img, box, ar, cap, say, sfx, fx}.
     box  what must stay visible, [x0, y0, x1, y1] as fractions of the art. The
          art has scenery on every side, so the panel can be any shape around it.
     ar   the shape it is shown at, width / height
     fx   where the sound effect lands: bl br ml mr tl tr c, or [x, y] 0..1
     song the sound effect is singing, not crashing
     tbc  the "To be continued" tag, on the teaser's last panel */

const STORY = {

  ice: {
    h: 'Five on the ice',
    teaser: 5,
    unlock: '13:15',
    soon: 'He has not said hi yet.',
    pages: [
      {
        h: 'Nobody can skate',
        alt: 'Five friends shuffle onto the ice. Nam goes down and takes Zayn with him. YX looks up instructions on her phone.',
        rows: [1, 2],
        panels: [
          { img:'art/s-ice-n1.webp', box:[0.08, 0, 0.9, 1], ar:1.3, cap:'Nobody had skated since school.', sfx:'WOBBLE', fx:[0.97, 0.88], capAt:[50, 5, 45] },
          { img:'art/s-ice-a1.webp', box:[0, 0, 0.93, 1], ar:1.45, sfx:'WHUMP!', cap:'Down we went.', capAt:[42, 6, 54], fx:[0.04, 0.94], size:0.6 },
          { img:'art/s-ice-a2.webp', box:[0.1, 0, 0.9, 1], ar:1.2, cap:'YX looked it up.', capAt:[4, 96, 70] }
        ]
      },
      {
        h: 'Lesson one: standing',
        alt: 'Nam bends his knees, Truc falls forwards on purpose, Zayn gets up off one knee.',
        rows: [1, 2],
        panels: [
          { img:'art/s-ice-a3.webp', box:[0.15, 0.02, 0.73, 0.97], ar:1.5, cap:'Bend your knees. More. Hands low.' },
          { img:'art/s-ice-a4.webp', box:[0.17, 0, 0.82, 0.82], ar:1.25, cap:'Fall forwards.', capAt:[5, 7, 60] },
          { img:'art/s-ice-b1.webp', box:[0.19, 0, 0.7, 0.97], ar:0.86, cap:'One knee up. Push.', capAt:[6, 10, 38], sfx:'HUP', fx:[0.22, 0.62] }
        ]
      },
      {
        h: 'Lesson two: moving',
        alt: 'YX and Nam march like penguins, YX pushes sideways and glides, Bi Om stops perfectly.',
        rows: [2, 1],
        panels: [
          { img:'art/s-ice-b2.webp', box:[0.17, 0.02, 0.82, 0.93], ar:1.1, cap:'Heels together, toes out. March.', capAt:[42, 95, 56] },
          { img:'art/s-ice-b3.webp', box:[0.1, 0.02, 0.78, 0.97], ar:1.1, cap:'Push sideways, then glide.', capAt:[40, 95, 54] },
          { img:'art/s-ice-b4.webp', box:[0.08, 0.02, 0.9, 0.97], ar:1.4, cap:'Toes in, heels wide.', capAt:[4, 8, 38], sfx:'SKRRSH!', say:'Easy', sayAt:[70, 9], fx:[0.03, 0.94], size:0.62 }
        ]
      },
      {
        h: 'Race you',
        alt: 'Bi Om challenges Zayn. They line up. Zayn is soon going far too fast.',
        rows: [2, 1],
        panels: [
          { img:'art/s-ice-c1.webp', box:[0.04, 0.08, 0.88, 0.93], ar:1.4, say:'Race you?', sayAt:[60, 72] },
          { img:'art/s-ice-c2.webp', box:[0.02, 0.02, 0.98, 1], ar:1.5, cap:'Nine minutes of practice.', capAt:[14, 96, 80] },
          { img:'art/s-ice-c3.webp', box:[0.08, 0.0, 0.97, 0.93], ar:1.3, sfx:'WHOOSH', fx:[0.04, 0.12] }
        ]
      },
      {
        h: 'Impact',
        alt: 'Zayn cannot stop. A girl is skating backwards into his path. They crash.',
        rows: [2, 1],
        panels: [
          { img:'art/s-ice-c4.webp', box:[0.05, 0.05, 0.88, 0.98], ar:1.3, say:'How do I stop?!', sayAt:[60, 80] },
          { img:'art/s-ice-m1.webp', box:[0.2, 0, 0.82, 0.97], ar:1.05, capAt:[6, 94, 90], cap:'Her back was turned.' },
          { img:'art/s-ice-n2.webp', box:[0.08, 0, 0.93, 0.96], ar:1.25, sfx:'KRASH!', tbc:true, fx:[0.04, 0.9] }
        ]
      },
      {
        h: '...hi',
        alt: 'Zayn lies on his back on the ice. She reaches out a hand. The four of us point at him: ask her to teach you.',
        rows: [1, 1],
        panels: [
          { img:'art/s-ice-m5.webp', box:[0.22, 0.14, 0.78, 0.86], ar:1.4, say:'...hi', sayAt:[8, 14] },
          { img:'art/s-ice-n3.webp', box:[0.03, 0.02, 0.9, 0.8], ar:1.55, say:'Ask her to teach you!', sayAt:[6, 80] }
        ]
      },
      {
        h: 'The real lesson',
        alt: 'She glides on one leg. She pulls him along by both hands. Then he glides alone and everyone cheers.',
        rows: [2, 1],
        panels: [
          { img:'art/s-ice-e1.webp', box:[0.17, 0.12, 0.84, 0.98], ar:1.2, cap:'She was very good.', capAt:[6, 95, 88] },
          { img:'art/s-ice-m8.webp', box:[0.2, 0.12, 0.8, 0.94], ar:1.15, cap:'He was not.', capAt:[6, 95, 60] },
          { img:'art/s-ice-n4.webp', box:[0, 0.02, 0.9, 0.9], ar:1.45, cap:'An hour. A whole new man.', sfx:'SWISH', capAt:[4, 7, 34], fx:[0.04, 0.92] }
        ]
      },
      {
        h: 'Small talk',
        alt: 'She pushes him along from behind while he leans back on her hands. Four heads peek over the boards. Both are going to Hanoi for New Year, and she blushes.',
        rows: [1, 2],
        panels: [
          { img:'art/s-ice-s1b.webp', box:[0.18, 0.25, 0.74, 0.85], ar:1.5, say:'Hanoi for New Year. You?', sayAt:[6, 6] },
          { img:'art/s-ice-e3.webp', box:[0.22, 0.2, 0.66, 0.74], ar:1.1 },
          { img:'art/s-ice-s2b.webp', box:[0.24, 0.22, 0.86, 0.82], ar:1.25, say:'Same!', sayAt:[6, 8] }
        ]
      },
      {
        h: '...',
        alt: 'She freezes with her hands out. He falls flat on his back. Nobody says anything.',
        shards: [[[0, 0], [100, 0], [100, 82], [0, 58]], [[0, 58], [100, 82], [100, 138], [0, 138]]],
        panels: [
          { img:'art/s-ice-s3.webp', box:[0.17, 0.1, 0.85, 0.8], ar:1.3 },
          { img:'art/s-ice-s4b.webp', box:[0.16, 0.2, 0.84, 0.92], ar:1.4 }
        ]
      },
      {
        h: 'Smooth',
        alt: 'The four behind the boards crack up first. Then Zayn and the girl laugh too.',
        shards: [[[0, 0], [100, 0], [100, 60], [0, 76]], [[0, 76], [100, 60], [100, 140], [0, 140]]],
        panels: [
          { img:'art/s-ice-s9c.webp', box:[0.1, 0.18, 0.94, 0.86], ar:1.45, sfx:'PFFFT', fx:[0.97, 0.06], size:0.8 },
          { img:'art/s-ice-s5.webp', box:[0.1, 0.0, 0.76, 0.92], ar:1.45, sfx:'HAHAHA', fx:[0.5, 0.97], size:0.8 }
        ]
      },
      {
        h: 'Off she went',
        alt: 'She pulls him up, then glides away backwards, waving.',
        rows: [1, 1],
        panels: [
          { img:'art/s-ice-s6.webp', box:[0.07, 0.04, 0.88, 0.98], ar:1.5 },
          { img:'art/s-ice-s7.webp', box:[0.22, 0.12, 0.72, 0.84], ar:1.5, say:'See you in Hanoi!', sayAt:[66, 10] }
        ]
      },
      {
        h: 'One question',
        alt: 'Zayn sits on the ice, bright red, while four people melt behind him. Then they ask her name, and he realises he never did.',
        rows: [1, 1],
        panels: [
          { img:'art/s-ice-s8.webp', box:[0.2, 0.1, 0.8, 0.99], ar:1.5, sfx:'AWWWW', song:true, fx:[0.04, 0.1], size:0.8 },
          { img:'art/s-ice-e9.webp', box:[0.06, 0.06, 0.95, 0.98], ar:1.45, say:'What’s her name?', sayAt:[5, 80] }
        ]
      }
    ]
  },

  // The way there. What is behind the door rides in with the reveal blob.
  mystery: {
    h: 'Where are we going',
    ride: '14:20',
    soon: 'You will know when you know.',
    // Until the ride starts, only this.
    tease: [
      {
        h: 'The laces',
        alt: 'Zayn ties his laces on a bench. Behind his back, four people grin.',
        rows: [1],
        panels: [
          { img:'art/s-x2-a1.webp', box:[0.03, 0, 0.86, 0.8], ar:1.25, cap:'He was busy with his laces.', capAt:[4, 94, 36], tbc:true }
        ]
      }
    ],
    pages: [
      {
        h: 'Hat on',
        alt: 'Behind Zayn’s back four people grin. His beanie is pulled down over his eyes and he is marched to the metro.',
        rows: [1, 1, 2],
        panels: [
          { img:'art/s-x2-a1.webp', box:[0.03, 0, 0.86, 0.8], ar:1.85, cap:'He was busy with his laces.', capAt:[60, 94, 38] },
          { img:'art/s-x2-a2.webp', box:[0.02, 0, 0.97, 0.82], ar:1.85, sfx:'YOINK!', say:'Guys?', sayAt:[78, 8], fx:[0.97, 0.9], size:0.8 },
          { img:'art/s-x2-a3.webp', box:[0.05, 0, 0.85, 0.93], ar:1.4, cap:'Left foot. Other left.', capAt:[30, 95, 66] },
          { img:'art/s-x2-a4.webp', box:[0.2, 0.04, 0.84, 0.98], ar:1.2, say:'Stairs?', sayAt:[58, 80] }
        ]
      },
      {
        h: 'Blue line',
        alt: 'On the metro with the hat still over his eyes, everyone laughing and other passengers staring.',
        rows: [1, 1, 2],
        panels: [
          { img:'art/s-x2-b1.webp', box:[0.1, 0.1, 0.93, 0.9], ar:1.9, sfx:'HAHAHA', fx:[0.97, 0.12], size:0.9 },
          { img:'art/s-x2-b2.webp', box:[0.1, 0.02, 0.9, 0.71], ar:2.05, cap:'Nothing to see here.', capAt:[58, 5, 38] },
          { img:'art/s-x2-b3.webp', box:[0.02, 0, 0.86, 1], ar:1.4, say:'Nam?', sayAt:[6, 6] },
          { img:'art/s-x2-b4.webp', box:[0.16, 0.08, 0.84, 0.86], ar:1.25, cap:'Three spins, so he could not cheat.', capAt:[28, 96, 68] }
        ]
      },
      {
        h: 'Where is this',
        alt: 'Through the snow to a huge unmarked door. It opens and blinding light pours out.',
        rows: [1, [1, 2], 1],
        panels: [
          { img:'art/s-x2-c1.webp', box:[0.12, 0.0, 0.85, 0.8], ar:2.0, cap:'A long, blind walk.', capAt:[3, 95, 60] },
          { img:'art/s-x2-c2.webp', box:[0.05, 0, 0.95, 1], ar:1.3, say:'Where are we?', sayAt:[8, 82] },
          { img:'art/s-x2-c3.webp', box:[0.08, 0.06, 0.94, 0.54], ar:2.5 },
          { img:'art/s-x2-c4.webp', box:[0.1, 0.0, 0.85, 0.9], ar:1.7, say:'Where is this?', sayAt:[6, 6] },
          { img:'art/s-x2-d.webp', box:[0.04, 0.06, 0.93, 0.97], ar:1.68, sfx:'KA-CHUNK', tbc:true, fx:[0.5, 0.17] }
        ]
      }
    ]
  },

  dinner: {
    h: 'Hotpot, eventually',
    teaser: 2,
    unlock: '22:00',
    soon: 'You know which song.',
    pages: [
      {
        h: 'Coop, 18:40',
        alt: 'Five people lost in a supermarket, a phone call for help, and a trolley far too full.',
        rows: [2, 1],
        panels: [
          { img:'art/s-pot-n1.webp', box:[0.08, 0.0, 0.9, 1], ar:1.35, cap:'What does hotpot need?', capAt:[6, 95, 88] },
          { img:'art/s-pot-m2.webp', box:[0.04, 0.0, 0.94, 1], ar:1.3, say:'Which one?', sayAt:[60, 80] },
          { img:'art/s-pot-n4.webp', box:[0.05, 0, 0.95, 1], ar:1.33, cap:'We shopped for eleven people.', sfx:'CLANK', capAt:[4, 95, 60], fx:[0.97, 0.9], size:0.8 }
        ]
      },
      {
        h: 'Three hours',
        alt: 'Chopping and dancing, Nam starving on the counter, and then Zayn hears a song.',
        rows: [2, 1],
        panels: [
          { img:'art/s-pot-m3.webp', box:[0.0, 0.02, 0.94, 1], ar:1.35, sfx:'CHOP CHOP', fx:[0.04, 0.9], size:0.85 },
          { img:'art/s-pot-m4.webp', box:[0.12, 0.0, 0.84, 0.92], ar:1.05, say:'Needs more', sayAt:[60, 80] },
          { img:'art/s-pot-a1.webp', box:[0.02, 0.02, 0.8, 0.98], ar:1.3, cap:'Then his song came on.', capAt:[3, 7, 50], tbc:true }
        ]
      },
      {
        h: 'Every single day',
        alt: 'Zayn sings into a ladle, everyone joins in, and outside the dogs run for their lives.',
        shards: [[[0, 0], [40, 0], [50, 46], [0, 54]], [[40, 0], [100, 0], [100, 60], [60, 50], [64, 42], [50, 46]], [[0, 54], [50, 46], [64, 42], [60, 50], [100, 60], [100, 142], [0, 142]]],
        panels: [
          { img:'art/s-pot-a2.webp', box:[0.16, 0, 0.76, 1], ar:1.0, song:true, sfx:'♪ EVERY SINGLE DAY', fx:[0.03, 0.07], size:0.9 },
          { img:'art/s-pot-a3.webp', box:[0.06, 0.04, 0.95, 1], ar:1.3, song:true, sfx:'♪ THE WORLD IS MY BUFFEEE ♪', fx:[0.4, 1.02], size:1.6 },
          { img:'art/s-pot-a5.webp', box:[0.14, 0.1, 0.95, 0.97], ar:1.3, cap:'Meanwhile, outside.', capAt:[4, 96, 60], sfx:'AWOOO!', fx:[0.97, 0.9] }
        ]
      },
      {
        h: 'Ten o’clock',
        alt: 'The hotpot is finally served, and the singing carries on at the table.',
        rows: [1, 1],
        panels: [
          { img:'art/s-pot-b1.webp', box:[0.05, 0, 0.9, 1], ar:1.5, cap:'Ten o’clock. Worth it.', capAt:[4, 95, 60] },
          { img:'art/s-pot-b2.webp', box:[0.04, 0.0, 0.95, 1], ar:1.5, song:true, sfx:'♪ EVERY…', fx:[0.7, 0.14], size:0.7 }
        ]
      },
      {
        h: 'Game night',
        alt: 'A board game comes out and gets loud.',
        shards: [[[0, 0], [100, 0], [100, 50], [80, 67], [74, 54], [46, 58], [41, 70], [0, 54]], [[0, 54], [41, 70], [46, 58], [74, 54], [80, 67], [100, 50], [100, 143], [0, 143]]],
        panels: [
          { img:'art/s-pot-b4.webp', box:[0.1, 0.02, 0.9, 1], ar:1.3, sfx:'BAM!', fx:[0.96, 0.14] },
          { img:'art/s-pot-b3.webp', box:[0.04, 0.0, 0.96, 0.96], ar:1.5, sfx:'CHEATER!', fx:[0.04, 0.95] }
        ]
      },
      {
        h: 'Green car',
        alt: 'A hug on the pavement, the car pulls away, and Zayn alone behind the closed window.',
        rows: [2, 1, 1],
        panels: [
          { img:'art/s-pot-c1.webp', box:[0.22, 0.08, 0.75, 0.93], ar:1.15 },
          { img:'art/s-pot-c2.webp', box:[0.1, 0.05, 0.8, 1], ar:1.3, say:'See you in Vietnam', sayAt:[8, 78] },
          { img:'art/s-pot-c3.webp', box:[0.02, 0.08, 0.86, 0.88], ar:1.9 },
          { img:'art/s-pot-d2.webp', box:[0.28, 0.08, 0.74, 0.66], ar:1.8 }
        ]
      }
    ]
  }
};
