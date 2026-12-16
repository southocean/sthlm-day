// The public day. Everything here is safe for anyone to read, guest of honour included.
// The real version of the masked stop lives in _private/secret.json and is folded in
// by the admin gate. Edit this file to change the public site.

const DAY = {
  who:    'Alex',                 // TODO the friend's name
  dateISO:'2026-12-19',
  date:   'Saturday 19 December',
  city:   'Stockholm',
  tagline:'One day, four stops, one of them we are not telling you about yet.',
  note:   'Eat lunch before you come: the first food we put on is dinner. Dress for standing outside for a while, it is December and part of this is on ice. Shoes you can walk and move in, and nothing you mind carrying all day.'
};

// kind: meet · ice · mystery · home
// Times are the time you should BE there, not the time you leave the last place.
const STOPS = [
  {
    id:'meet', short:'T-Centralen', n:1, kind:'meet',
    time:'13:00', until:'13:10',
    title:'T-Centralen',
    where:'Main hall, under the big clock',
    addr:'T-Centralen, Klarabergsgatan, Stockholm',
    lat:59.33189, lng:18.06094,
    blurb:'Everybody lands here. Ten minutes and then we walk, so do not be the person still buying a coffee at ten past.',
    chips:['Uppsala crew: pendeltåg 40, it takes 56 min', 'Pendeltåg arrives at Stockholm City, straight up into T-Centralen', 'Toilets before we start']
  },
  {
    id:'ice', short:'Skating', n:2, kind:'ice',
    time:'13:20', until:'14:30',
    title:'Ice skating, Kungsträdgården',
    where:'Jussi Björlings allé 10',
    addr:'Jussi Björlings allé 10, 111 47 Stockholm',
    lat:59.33145, lng:18.07165,
    blurb:'Open air rink in the middle of town. Skates are rented on site, so turn up with warm socks and nothing in your hands. Boots on first, so we are actually on the ice by half past and get a full hour.',
    chips:['Skate rental on site', 'Gloves, hat, warm socks', 'A full hour on the ice', 'We leave at 14:30 sharp']
  },
  {
    id:'mystery', short:'???', n:3, kind:'mystery',
    time:'14:30', until:'17:15',
    title:'The detour',
    where:'West of the city · we all travel there together',
    addr:null,
    lat:59.35189, lng:17.96677,   // only used to draw the vague area, never shown
    vague:2200,                   // metres: the "somewhere in here" circle
    blurb:'This is the part we are keeping. You do not need to bring anything, book anything or know anything. Cars are booked from the rink, so stay with the group when we leave: this one has a clock on it and we cannot wait for stragglers.',
    chips:['Indoors and warm', 'Cars are booked, about 20 minutes', 'Sneakers and clothes you can move in', 'Empty pockets: no keys, phone or jewellery on you', 'Nothing to pay, it is handled', 'Done by 17:15']
  },
  {
    id:'dinner', short:'Hotpot', n:4, kind:'home',
    time:'18:05', until:'late',
    title:'Hotpot at home',
    where:'Västertorp · two minutes from the metro',
    addr:'Västertorp, Stockholm',
    lat:59.29400, lng:17.96660,   // the station, not the door
    blurb:'Red line towards Fruängen, get off at Västertorp. Shoes off, pot on, everything cooks at the table so it keeps going as long as people keep eating. The exact door is in the group chat, not on this page.',
    chips:['Hotpot, so come hungry', 'Shoes off', 'Shopping is handled, bring nothing', 'No end time']
  }
];

// The travel between stops, shown as the thin rows in the timeline.
const HOPS = [
  { after:'meet',    mins:10, text:'Walk down to Kungsträdgården together, about 10 minutes.' },
  { after:'ice',     mins:20, text:'Cars from the rink. Two or three of them, booked in advance. We all leave at once.' },
  { after:'mystery', mins:45, text:'Public transport back in towards Västertorp, about 45 minutes.' }
];

// Side branches: things a few people do, running alongside the main plan.
const BRANCH = [
  { after:'mystery', icon:'🍲', title:'The hotpot run',
    text:'Two of us go ahead to Västertorp and do the fresh shopping, so the broth is already on when the rest of you walk in. Volunteer to Nam if you want to be one of them, otherwise do nothing.' }
];

const FAQ = [
  { q:'Do I need to bring anything?', a:'Warm clothes, gloves and a hat for the rink, and socks you can skate in. No food, no equipment, no booking, nothing to print.' },
  { q:'What about lunch?', a:'Eat before you come. We start at 13:00 and the next food is dinner, so turn up fed. The Uppsala crew are eating at home first and taking a train in.' },
  { q:'What should I wear?', a:'Layers, and sneakers or flat shoes you can move in. No heels, no open shoes. You will be outdoors on ice in the middle of the day and indoors later.' },
  { q:'Can I turn up late?', a:'Yes until 14:15, straight to the rink. After that no: the detour has a fixed start and a door that closes, and if you miss the cars leaving at 14:30 you cannot join us there.' },
  { q:'Can I leave early?', a:'Any time before 14:30, or after 17:15. Not in between, you will be somewhere that is hard to leave halfway.' },
  { q:'What is the detour?', a:'Not telling. It is indoors, it is warm, it is about 20 minutes away by car, it costs you nothing and you are back by 17:15. You can plan your evening around that.' },
  { q:'Is this a surprise party?', a:'What an odd question.' }
];

// ── transport ────────────────────────────────────────────────────────────────
// Station coordinates from OpenStreetMap. The map draws these station to station,
// so the lines are schematic, not a GPS trace of the track.
const STN = {
  tcentralen:   [59.33201, 18.06161],
  fridhemsplan: [59.33295, 18.03105],
  kristineberg: [59.33256, 18.00411],
  alvik:        [59.33340, 17.98158],
  johannesfred: [59.34275, 17.96972],
  nulvsunda:    [59.35028, 17.96206],
  essingen:     [59.32477, 17.99306],
  grondal:      [59.31583, 18.01064],
  trekanten:    [59.31420, 18.01811],
  liljeholmen:  [59.31078, 18.02381],
  midsommar:    [59.30161, 18.01100],
  telefonplan:  [59.29836, 17.99820],
  hagerstens:   [59.29500, 17.97792],
  vastertorp:   [59.29132, 17.96669],
  rink:         [59.33145, 18.07165]
};

// mode: walk | metro | tram | pendel
// every: [min, max] minutes between departures. Typical service, NOT a timetable:
// always check the SL app on the day. Waiting time is counted as 1 min at best and
// a full headway at worst, which is what gives each route its fast and slow figure.
const ROUTES = [
  {
    id:'to-town', before:'meet',
    title:'Uppsala to town', from:'Uppsala C', to:'T-Centralen',
    legs:[
      { mode:'pendel', line:'40', from:'Uppsala C', to:'Stockholm City', mins:56, every:[30,30],
        note:'Needs the Uppsala add-on on top of an SL ticket.' },
      { mode:'walk', from:'Stockholm City', to:'T-Centralen, main hall', mins:4,
        note:'Same building, just up the escalators.' }
    ]
  },
  {
    id:'to-rink', after:'meet',
    title:'To the rink', from:'T-Centralen', to:'Kungsträdgården',
    legs:[ { mode:'walk', from:'T-Centralen', to:'Jussi Björlings allé 10', mins:10,
             via:['tcentralen','rink'] } ]
  },
  {
    id:'join-dinner', extra:true,
    title:'Joining dinner straight from town', from:'T-Centralen', to:'Västertorp',
    legs:[
      { mode:'metro', line:'14', colour:'red', from:'T-Centralen', to:'Västertorp',
        dir:'towards Fruängen', stops:9, mins:16, every:[7,10],
        via:['tcentralen','liljeholmen','midsommar','telefonplan','hagerstens','vastertorp'] },
      { mode:'walk', from:'Västertorp station', to:'the door', mins:2,
        note:'The flat is 110 metres from the platform.' }
    ]
  }
];
