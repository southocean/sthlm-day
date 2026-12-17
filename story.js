/* The day as a comic. Each chapter opens with a couple of pages you can read
   now; the rest unlocks when that part of the day is actually over, so the
   story arrives roughly when the memory does.

   A page is {h, panels[], alt}. A panel is {img, cap, say, sfx, fx, weight}.
   fx picks where the sound effect lands: bl br ml mr tl tr c. */

const STORY = {

  ice: {
    h: 'Five on the ice',
    teaser: 2,
    unlock: '14:20',
    soon: 'He has not met her yet.',
    pages: [
      {
        h: 'Nobody can skate',
        alt: 'Five friends wobbling onto the ice, two of them going down, Zayn picking up speed.',
        panels: [
          { img:'art/s-ice-1-1.webp', cap:'Nobody had skated since school.', sfx:'WOBBLE', fx:'mr' },
          { img:'art/s-ice-1-2.webp', cap:'He took me down with him.', sfx:'WHUMP!', fx:'br', weight:1.3 },
          { img:'art/s-ice-1-3.webp', sfx:'HAHAHA', fx:'tr' },
          { img:'art/s-ice-1-4.webp', cap:'Zayn found a speed nobody asked for.', sfx:'WHOOSH', fx:'bl', weight:1.5 }
        ]
      },
      {
        h: 'Impact',
        alt: 'Zayn hurtling toward a girl skating backwards, the crash, and the two of them on the ice.',
        panels: [
          { img:'art/s-ice-2-1.webp', cap:'He could not stop. She could.', weight:1.4 },
          { img:'art/s-ice-2-2.webp', sfx:'KRASH!', fx:'c', weight:1.6 },
          { img:'art/s-ice-2-3.webp', say:'...hi' }
        ]
      },
      {
        h: 'The dare',
        alt: 'The four of us daring Zayn from the barrier, and Zayn skating over to her badly.',
        panels: [
          { img:'art/s-ice-3-1.webp', say:'Go on then' },
          { img:'art/s-ice-3-2.webp', sfx:'HUP', fx:'br' },
          { img:'art/s-ice-3-3.webp', sfx:'SKRT', fx:'bl', weight:1.3 },
          { img:'art/s-ice-3-4.webp', cap:'She skates backwards. He cannot skate forwards.', weight:1.5 },
          { img:'art/s-ice-3-5.webp', sfx:'HAHA', fx:'tr' }
        ]
      },
      {
        h: 'An hour later',
        alt: 'She teaches the snowplough, Zayn fails twice, then skates properly.',
        panels: [
          { img:'art/s-ice-4-1.webp', sfx:'SKRRSH', fx:'mr' },
          { img:'art/s-ice-4-2.webp', sfx:'WHUMP', fx:'br' },
          { img:'art/s-ice-4-3.webp', sfx:'SHHK', fx:'bl' },
          { img:'art/s-ice-4-4.webp', cap:'An hour. A whole new man.', sfx:'SWISH', fx:'tr', weight:1.7 }
        ]
      }
    ]
  },

  mystery: {
    h: 'Two names',
    teaser: 0,
    soon: 'You will know when you know.',
    pages: []          // the real pages ride in with the reveal, not in plain sight
  },

  dinner: {
    h: 'Hotpot, eventually',
    teaser: 2,
    unlock: '22:00',
    soon: 'The fries have not happened yet.',
    pages: [
      {
        h: 'Coop, 18:40',
        alt: 'Five people lost in a supermarket aisle with a trolley far too full.',
        panels: [
          { img:'art/s-pot-1-1.webp', cap:'Nobody had checked what hotpot actually needs.', weight:1.4 },
          { img:'art/s-pot-1-2.webp', say:'Which one' },
          { img:'art/s-pot-1-3.webp', sfx:'RING', fx:'tr' },
          { img:'art/s-pot-1-4.webp', cap:'We shopped for eleven people.', sfx:'CLANK', fx:'br', weight:1.3 }
        ]
      },
      {
        h: 'Three hours',
        alt: 'Music on, chopping and dancing, the clock running away, and finally a full table.',
        panels: [
          { img:'art/s-pot-2-1.webp', sfx:'UNTZ UNTZ', fx:'tr' },
          { img:'art/s-pot-2-2.webp', sfx:'CHOP CHOP', fx:'bl', weight:1.4 },
          { img:'art/s-pot-2-3.webp', cap:'Dinner was at half six. In theory.' },
          { img:'art/s-pot-2-4.webp', cap:'He said it needed more.' },
          { img:'art/s-pot-2-6.webp', cap:'Ten o’clock. Worth it.', sfx:'TADAA', fx:'br', weight:1.6 }
        ]
      },
      {
        h: 'Five necks, one fry',
        alt: 'Eating, dancing in chairs, and everyone pretending the fry broke their necks.',
        panels: [
          { img:'art/s-pot-3-1.webp', sfx:'SLURP', fx:'mr' },
          { img:'art/s-pot-3-2.webp', sfx:'UNTZ', fx:'tl' },
          { img:'art/s-pot-3-3.webp', sfx:'CRRRUNCH', fx:'br', weight:1.3 },
          { img:'art/s-pot-3-4.webp', cap:'Five necks. One fry.', sfx:'KRAK!', fx:'c', weight:1.7 }
        ]
      },
      {
        h: 'Green car',
        alt: 'A board game, a taxi outside, goodbyes on the pavement, and the car pulling away.',
        panels: [
          { img:'art/s-pot-4-1.webp', cap:'Then it went quiet.' },
          { img:'art/s-pot-4-3.webp' },
          { img:'art/s-pot-4-4.webp', weight:1.3 },
          { img:'art/s-pot-4-5.webp' },
          { img:'art/s-pot-4-6.webp', cap:'See you in Vietnam.', weight:1.8 }
        ]
      }
    ]
  }
};
