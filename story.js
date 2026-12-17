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
    unlock: '14:20',
    soon: 'He has not said hi yet.',
    pages: [
      {
        h: 'Nobody can skate',
        alt: 'Five friends shuffle onto the ice. Nam goes down and takes Zayn with him. YX looks up instructions on her phone.',
        rows: [1, 1, 1],
        panels: [
          { img:'art/s-ice-n1.webp', box:[0.08, 0, 0.9, 1], ar:1.5, cap:'Nobody had skated since school.', sfx:'WOBBLE', fx:[0.97, 0.88], capAt:[44, 5, 50] },
          { img:'art/s-ice-a1.webp', box:[0, 0, 0.93, 1], ar:1.55, cap:'I took him down with me.', capAt:[44, 7, 52], sfx:'WHUMP!', fx:[0.97, 0.86] },
          { img:'art/s-ice-a2.webp', box:[0.06, 0, 0.94, 1], ar:1.45, cap:'So YX looked up how to skate.', capAt:[3, 7, 30] }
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
          { img:'art/s-ice-b3.webp', box:[0.1, 0.02, 0.78, 0.97], ar:1.1, cap:'Push sideways, then glide.', capAt:[44, 95, 54] },
          { img:'art/s-ice-b4.webp', box:[0.08, 0.02, 0.9, 0.97], ar:1.4, cap:'Toes in, heels wide.', capAt:[4, 8, 38], sfx:'SKRRSH!', say:'Easy', sayAt:[70, 9], fx:[0.03, 0.94], size:0.62 }
        ]
      },
      {
        h: 'Race you',
        alt: 'Bi Om challenges Zayn. They line up. Zayn is soon going far too fast.',
        rows: [1, 1, 1],
        panels: [
          { img:'art/s-ice-c1.webp', box:[0.04, 0.08, 0.88, 0.93], ar:1.6, say:'Race you?', sayAt:[64, 66] },
          { img:'art/s-ice-c2.webp', box:[0.02, 0.02, 0.98, 1], ar:1.5, cap:'Zayn had been skating for nine minutes.', capAt:[18, 94, 70] },
          { img:'art/s-ice-c3.webp', box:[0.08, 0.0, 0.97, 0.93], ar:1.45, sfx:'WHOOSH', fx:[0.04, 0.12] }
        ]
      },
      {
        h: 'Impact',
        alt: 'Zayn cannot stop. A girl is skating backwards into his path. They crash.',
        rows: [1, 1, 1],
        panels: [
          { img:'art/s-ice-c4.webp', box:[0.05, 0.05, 0.88, 0.98], ar:1.5, cap:'We had taught him to stop. He forgot.', capAt:[46, 95, 52] },
          { img:'art/s-ice-m1.webp', box:[0.1, 0, 0.9, 0.95], ar:1.6, cap:'She had not seen him.', capAt:[4, 7, 28] },
          { img:'art/s-ice-n2.webp', box:[0.08, 0, 0.93, 0.96], ar:1.35, sfx:'KRASH!', tbc:true, fx:[0.04, 0.9] }
        ]
      },
      {
        h: 'The dare',
        alt: 'Zayn on his back, the girl leaning over him. The four of us dare him, and he skates after her badly.',
        rows: [2, 1, 2],
        panels: [
          { img:'art/s-ice-m5.webp', box:[0.14, 0.08, 0.86, 0.94], ar:1.2, say:'...hi', sayAt:[8, 8] },
          { img:'art/s-ice-n3.webp', box:[0.03, 0.02, 0.9, 0.8], ar:1.4, say:'Go on then', sayAt:[6, 80] },
          { img:'art/s-ice-m6.webp', box:[0.14, 0.08, 0.86, 0.94], ar:1.7, sfx:'HUP', fx:[0.2, 0.84] },
          { img:'art/s-ice-m7.webp', box:[0.14, 0.08, 0.86, 0.94], ar:1.15, cap:'Very smooth.' },
          { img:'art/s-ice-m8.webp', box:[0.14, 0.08, 0.86, 0.94], ar:1.3, cap:'She skates backwards. He cannot skate forwards.' }
        ]
      },
      {
        h: 'An hour later',
        alt: 'She teaches him the snowplough, he falls, then he skates properly while everyone cheers.',
        rows: [2, 1],
        panels: [
          { img:'art/s-ice-m9.webp', box:[0.14, 0.08, 0.86, 0.94], ar:1.2, cap:'Toes in. Heels wide.' },
          { img:'art/s-ice-m10.webp', box:[0.14, 0.08, 0.86, 0.94], ar:1.2, sfx:'WHUMP', fx:[0.7, 0.88] },
          { img:'art/s-ice-n4.webp', box:[0, 0.02, 0.9, 0.9], ar:1.45, cap:'An hour. A whole new man.', sfx:'SWISH', capAt:[4, 7, 34], fx:[0.04, 0.92] }
        ]
      }
    ]
  },

  // The way there. What is behind the door rides in with the reveal blob.
  mystery: {
    h: 'Where are we going',
    teaser: 3,
    soon: 'You will know when you know.',
    pages: [
      {
        h: 'Hat on',
        alt: 'Behind Zayn’s back four people grin. His beanie is pulled down over his eyes and he is marched to the metro.',
        rows: [1, 1, 2],
        panels: [
          { img:'art/s-x2-a1.webp', box:[0.03, 0, 0.86, 1], ar:1.5, cap:'He was busy with his laces.', capAt:[58, 95, 40] },
          { img:'art/s-x2-a2.webp', box:[0.02, 0, 0.97, 1], ar:1.6, sfx:'YOINK!', say:'Guys?', sayAt:[78, 8], fx:[0.97, 0.9] },
          { img:'art/s-x2-a3.webp', box:[0.05, 0, 0.85, 0.93], ar:1.3, cap:'Left foot. Other left.', capAt:[30, 95, 66] },
          { img:'art/s-x2-a4.webp', box:[0.2, 0.04, 0.84, 0.98], ar:1.0, say:'Stairs?', sayAt:[58, 80] }
        ]
      },
      {
        h: 'Blue line',
        alt: 'On the metro with the hat still over his eyes, everyone laughing and other passengers staring.',
        rows: [1, 1, 2],
        panels: [
          { img:'art/s-x2-b1.webp', box:[0.1, 0.1, 0.93, 0.9], ar:1.65, sfx:'HAHAHA', fx:[0.97, 0.12], size:0.9 },
          { img:'art/s-x2-b2.webp', box:[0.1, 0.02, 0.9, 0.71], ar:1.9, cap:'Nothing to see here.', capAt:[4, 6, 40] },
          { img:'art/s-x2-b3.webp', box:[0.02, 0, 0.86, 1], ar:1.25, say:'Nam?', sayAt:[6, 6] },
          { img:'art/s-x2-b4.webp', box:[0.16, 0.08, 0.84, 0.86], ar:1.15, cap:'Three spins, so he could not cheat.', capAt:[28, 96, 68] }
        ]
      },
      {
        h: 'Where is this',
        alt: 'Through the snow to a huge unmarked door. It opens and blinding light pours out.',
        rows: [1, [1, 2], 1],
        panels: [
          { img:'art/s-x2-c1.webp', box:[0.15, 0.0, 0.8, 0.85], ar:1.6, cap:'It was a long walk for a blind man.' },
          { img:'art/s-x2-c2.webp', box:[0.22, 0, 0.84, 1], ar:0.86, say:'Where are we?', sayAt:[8, 82] },
          { img:'art/s-x2-c3.webp', box:[0.08, 0.06, 0.94, 0.54], ar:2.3 },
          { img:'art/s-x2-c4.webp', box:[0.1, 0.0, 0.85, 0.9], ar:1.5, say:'Where is this?', sayAt:[8, 8] },
          { img:'art/s-x2-d.webp', box:[0.04, 0.06, 0.93, 0.97], ar:1.4, sfx:'KA-CHUNK', tbc:true, fx:[0.5, 0.17] }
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
        rows: [1, 1, 1],
        panels: [
          { img:'art/s-pot-n1.webp', box:[0.08, 0.02, 0.9, 1], ar:1.65, cap:'Nobody had checked what hotpot needs.' },
          { img:'art/s-pot-m2.webp', box:[0.04, 0.0, 0.94, 1], ar:1.5, say:'Which one?', sayAt:[66, 8] },
          { img:'art/s-pot-n4.webp', box:[0.05, 0, 0.95, 1], ar:1.5, cap:'We shopped for eleven people.', sfx:'CLANK', capAt:[4, 95, 60], fx:[0.97, 0.9] }
        ]
      },
      {
        h: 'Three hours',
        alt: 'Chopping and dancing, Nam starving on the counter, and then Zayn hears a song.',
        rows: [2, 1],
        panels: [
          { img:'art/s-pot-m3.webp', box:[0.0, 0.02, 0.94, 1], ar:1.35, sfx:'CHOP CHOP', fx:[0.04, 0.9], size:0.85 },
          { img:'art/s-pot-m4.webp', box:[0.12, 0.0, 0.84, 0.92], ar:1.05, cap:'He said it needed more.', capAt:[6, 94, 80] },
          { img:'art/s-pot-a1.webp', box:[0.02, 0.02, 0.8, 0.98], ar:1.3, cap:'Then his song came on.', capAt:[3, 7, 50], tbc:true }
        ]
      },
      {
        h: 'Every single day',
        alt: 'Zayn sings into a ladle, everyone joins in, and outside the dogs run for their lives.',
        rows: [1, 1, 1],
        panels: [
          { img:'art/s-pot-a2.webp', box:[0.12, 0, 0.8, 0.97], ar:1.5, song:true, sfx:'♪ EVERY SINGLE DAY', fx:[0.03, 0.09], size:0.66 },
          { img:'art/s-pot-a3.webp', box:[0.06, 0.04, 0.95, 1], ar:1.5, song:true, sfx:'♪ EVERY SINGLE DAAAY ♪', fx:[0.5, 0.93], size:0.9 },
          { img:'art/s-pot-a4.webp', box:[0.1, 0, 0.95, 1], ar:1.4, cap:'Meanwhile, outside.', sfx:'AWOOO!', fx:[0.22, 0.9] }
        ]
      },
      {
        h: 'Ten o’clock',
        alt: 'The hotpot is finally served, the singing carries on at the table, and the board game gets loud.',
        rows: [1, 2, 1],
        panels: [
          { img:'art/s-pot-b1.webp', box:[0.05, 0, 0.9, 1], ar:1.5, cap:'Ten o’clock. Worth it.' },
          { img:'art/s-pot-b2.webp', box:[0.04, 0.0, 0.95, 1], ar:1.4, song:true, sfx:'♪ EVERY…', fx:[0.62, 0.15], size:0.55 },
          { img:'art/s-pot-b4.webp', box:[0.16, 0.02, 0.84, 1], ar:1.15, cap:'Then someone brought out a board game.', sfx:'BAM!', capAt:[4, 6, 70], fx:[0.96, 0.9] },
          { img:'art/s-pot-b3.webp', box:[0.04, 0.02, 0.96, 1], ar:1.4, sfx:'CHEATER!', fx:[0.04, 0.92] }
        ]
      },
      {
        h: 'Green car',
        alt: 'A hug on the pavement, the car pulls away, and Zayn alone behind the closed window.',
        rows: [2, 1, 1],
        panels: [
          { img:'art/s-pot-c1.webp', box:[0.22, 0.08, 0.75, 0.93], ar:1.0 },
          { img:'art/s-pot-c2.webp', box:[0.1, 0.05, 0.8, 1], ar:1.1, say:'See you in Vietnam', sayAt:[8, 78] },
          { img:'art/s-pot-c3.webp', box:[0.02, 0.05, 0.86, 0.95], ar:1.65 },
          { img:'art/s-pot-d.webp', box:[0.36, 0.14, 0.92, 0.74], ar:1.45 }
        ]
      }
    ]
  }
};
