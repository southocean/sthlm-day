// The public day. Everything here is safe for anyone to read, Zayn included.
// The detour's real content lives in _private/ and arrives encoded:
//   secret.json  -> admin.enc.js   opened by the organisers' gate
//   reveal.json  -> reveal.enc.js  opens itself at 15:45 on the day
const DAY = {
  who:    'Zayn',
  dateISO:'2026-12-19',
  date:   'Saturday 19 December',
  city:   'Stockholm',
  lat: 59.3326, lng: 18.0649,
  tagline:'One day, three stops, one of them we are not telling you about yet.',
  revealAt:'15:45'
};

// kind: ice · mystery · home
const STOPS = [
  {
    id:'ice', short:'Skating', n:1, kind:'ice',
    time:'13:15', until:'14:30',
    title:'Ice skating, Kungsträdgården',
    where:'Jussi Björlings allé 10 · this is where we all meet',
    addr:'Jussi Björlings allé 10, 111 47 Stockholm',
    lat:59.33145, lng:18.07165,
    blurb:'Come straight here, no need to go via T-Centralen. Boots on first so we are actually on the ice by half past and get a full hour. Skates are rented at the rink.',
    chips:['Meet at the rink, not the station', 'Skate rental on site', 'A full hour on the ice', 'We leave at 14:30 sharp'],
    detail:'ice'
  },
  {
    id:'mystery', short:'???', n:2, kind:'mystery',
    time:'14:30', until:'17:15',
    title:'The detour',
    where:'We all travel there together',
    addr:null,
    lat:59.35189, lng:17.96677,
    vague:2200,
    blurb:'This is the part we are keeping. You do not need to bring anything, book anything or know anything. Stay with the group when we leave the rink: this one has a clock on it and we cannot wait for stragglers.',
    chips:['Indoors and warm', 'Sneakers and clothes you can move in', 'Empty pockets: no keys, phone or jewellery on you', 'Nothing to pay, it is handled', 'Done by 17:15'],
    detail:'mystery'
  },
  {
    id:'dinner', short:'Hotpot', n:3, kind:'home',
    time:'18:30', until:'late',
    title:'Hotpot at Zayn’s',
    where:'Västertorp · two minutes from the metro',
    addr:'Västertorp, Stockholm',
    lat:59.29132, lng:17.96669,
    blurb:'Red line towards Fruängen, off at Västertorp. Shoes off, pot on. Chicken and beef, everything cooks at the table, so it keeps going as long as people keep eating.',
    chips:['Chicken and beef', 'Shoes off', 'Shopping is handled, bring nothing', 'No end time'],
    detail:'dinner'
  }
];

const HOPS = [
  { after:'ice',     mins:35, text:'We travel together. Count heads before we move.' },
  { after:'mystery', mins:45, text:'Public transport back out to Västertorp.' }
];

const BRANCH = [
  { after:'mystery', icon:'🍲', title:'The hotpot run',
    text:'Two of us go ahead to Västertorp and do the fresh shopping, so the broth is already on when the rest of you walk in. Volunteer to Nam if you want to be one of them, otherwise do nothing.' }
];

// ── who is coming ────────────────────────────────────────────────────────────
// Everyone picks themselves on the way in and gets their own run-up. Nobody's
// version shows the detour: that is the gate's job, and the clock's.
const PEOPLE = [
  {
    id:'zayn', name:'Zayn', emoji:'🏠', home:'Västertorp', lat:59.29132, lng:17.96669,
    tag:'Dinner is at yours',
    attends:['ice','mystery','dinner'],
    getting:[
      ['12:45','Out the door. You are closest and you will still be last, we both know it.'],
      ['12:52','Red line 14 towards Mörby centrum, Västertorp to T-Centralen. 9 stops, 16 min.'],
      ['13:08','Up at T-Centralen, walk down to the rink. 10 min.'],
      ['13:15','At the rink.']
    ],
    after:['17:15','Home with everyone else. You do not have to cook, you have to open the door.']
  },
  {
    id:'nam', name:'Nam', emoji:'🚆', home:'Uppsala', lat:59.8586, lng:17.6460,
    tag:'Host. Be there first.',
    attends:['ice','mystery','dinner'],
    getting:[
      ['10:45','Lunch in Uppsala with YX. Early, because pendeltåg is slow.'],
      ['11:40','Leave the restaurant whatever is still on the table.'],
      ['11:55','Pendeltåg 40 towards Stockholm. 56 min, roughly every half hour.'],
      ['12:51','Stockholm City, which is underneath Stockholm C.'],
      ['13:05','At the rink. You are the host, so you are early.']
    ]
  },
  {
    id:'yx', name:'YX', emoji:'🚆', home:'Uppsala', lat:59.8586, lng:17.6460,
    tag:'Travelling with Nam',
    attends:['ice','mystery','dinner'],
    getting:[
      ['10:45','Lunch in Uppsala with Nam.'],
      ['11:55','Pendeltåg 40 from Uppsala C. 56 min. Needs the Uppsala add-on on top of an SL ticket.'],
      ['12:51','Stockholm City. Follow Nam, he has done the walk.'],
      ['13:10','At the rink.']
    ]
  },
  {
    id:'truc', name:'Trúc', emoji:'🚇', home:'Liljeholmen', lat:59.31078, lng:18.02381,
    tag:'Shortest trip of anyone',
    attends:['ice','mystery','dinner'],
    getting:[
      ['12:55','Out the door.'],
      ['13:00','Red line 14 towards Mörby centrum, Liljeholmen to T-Centralen. 3 stops, 7 min.'],
      ['13:07','Walk down to the rink. 10 min.'],
      ['13:15','At the rink.']
    ]
  },
  {
    id:'biom', name:'Bị Ốm', emoji:'🍲', home:'Studentbacken 25, Gärdet', lat:59.34882, lng:18.09615,
    tag:'Dinner only',
    attends:['dinner'],
    getting:[
      ['17:50','Out the door. Walk to Gärdet, about 6 min.'],
      ['18:00','Red line 13 from Gärdet to T-Centralen. 6 min.'],
      ['18:08','Change at T-Centralen to red line 14 towards Fruängen. 16 min.'],
      ['18:26','Västertorp. The flat is 110 m from the platform.'],
      ['18:30','Walk in. The pot will already be going.']
    ],
    note:'You are skipping the daytime, so you miss nothing except cold feet. Come hungry.'
  }
];

// ── transport ────────────────────────────────────────────────────────────────
const STN = {
  tcentralen:   [59.33201, 18.06161],
  liljeholmen:  [59.31078, 18.02381],
  midsommar:    [59.30161, 18.01100],
  telefonplan:  [59.29836, 17.99820],
  hagerstens:   [59.29500, 17.97792],
  vastertorp:   [59.29132, 17.96669],
  rink:         [59.33145, 18.07165]
};

const ROUTES = [
  {
    id:'join-dinner', extra:true,
    title:'Getting to dinner from town', from:'T-Centralen', to:'Västertorp',
    legs:[
      { mode:'metro', line:'14', colour:'red', from:'T-Centralen', to:'Västertorp',
        dir:'towards Fruängen', stops:9, mins:16, every:[7,10],
        via:['tcentralen','liljeholmen','midsommar','telefonplan','hagerstens','vastertorp'] },
      { mode:'walk', from:'Västertorp station', to:'the door', mins:2,
        note:'The flat is 110 metres from the platform.' }
    ]
  },
  {
    id:'to-rink', extra:true,
    title:'Getting to the rink from T-Centralen', from:'T-Centralen', to:'Kungsträdgården',
    legs:[ { mode:'walk', from:'T-Centralen', to:'Jussi Björlings allé 10', mins:10,
             via:['tcentralen','rink'] } ]
  }
];

const FAQ = [
  { q:'Where do we meet?', a:'At the rink, Jussi Björlings allé 10, at 13:15. Not at Central station. Pick yourself at the top of this page and you get your own door to door times.' },
  { q:'Do I need to bring anything?', a:'Warm clothes, gloves and a hat for the rink, and socks you can skate in. No food, no equipment, no booking, nothing to print.' },
  { q:'Can I turn up late?', a:'Yes until 14:15, straight to the rink. After that no: the detour has a fixed start and a door that closes, and if you miss us leaving at 14:30 you cannot join us there.' },
  { q:'Can I leave early?', a:'Any time before 14:30, or after 17:15. Not in between, you will be somewhere that is hard to leave halfway.' },
  { q:'What is the detour?', a:'Not telling. It is indoors, it is warm, it costs you nothing and you are back by 17:15. You can plan your evening around that.' },
  { q:'Is this a surprise party?', a:'What an odd question.' }
];
