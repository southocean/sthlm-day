// The public day. Safe for anyone to read, Zayn included.
// The venue behind stop 2 lives in _private/ and arrives encoded:
//   secret.json -> admin.enc.js   opened by the organisers' gate
//   reveal.json -> reveal.enc.js  opens itself at DAY.revealAt
const DAY = {
  who:    'Zayn',
  dateISO:'2026-12-19',
  date:   'Saturday 19 December',
  lat: 59.3326, lng: 18.0649,
  tagline:'Three stops. One of them you find out about on the day.',
  revealAt:'15:45'
};

const STOPS = [
  {
    id:'ice', short:'Skating', n:1, kind:'ice',
    time:'13:15', until:'14:30',
    title:'Skating',
    where:'Kungsträdgården · Jussi Björlings allé 10',
    addr:'Jussi Björlings allé 10, 111 47 Stockholm',
    lat:59.33145, lng:18.07165,
    blurb:'Rental on site. We leave at 14:30.',
    detail:'ice'
  },
  {
    id:'mystery', short:'???', n:2, kind:'mystery',
    time:'14:30', until:'17:15',
    title:'???',
    where:'Norra Ulvsunda, then a short walk',
    addr:null,
    lat:59.34650, lng:17.97520,   // deliberately off. the real one is in the blobs
    blurb:'Clothes you can move in, and empty pockets.',
    detail:'mystery'
  },
  {
    id:'dinner', short:'Hotpot', n:3, kind:'home',
    time:'18:30', until:'late',
    title:'Hotpot at Zayn’s',
    where:'Västertorp',
    addr:'Västertorp, Stockholm',
    lat:59.29132, lng:17.96669,
    blurb:'Chicken and beef. Shopping is handled.',
    detail:'dinner'
  }
];

const PEOPLE = [
  { id:'zayn', name:'Zayn', emoji:'🏠', home:'Västertorp', tag:'Dinner is at yours',
    attends:['ice','mystery','dinner'],
    getting:[
      ['12:52','Red line 14 towards Mörby, Västertorp to T-Centralen. 9 stops.'],
      ['13:08','Walk down to the rink.'],
      ['13:15','There.']
    ] },
  { id:'nam', name:'Nam', emoji:'🚆', home:'Uppsala', tag:'Host',
    attends:['ice','mystery','dinner'],
    getting:[
      ['10:45','Lunch in Uppsala with YX.'],
      ['11:55','Pendeltåg 40 from Uppsala C. 56 min.'],
      ['12:51','Stockholm City.'],
      ['13:05','There.']
    ] },
  { id:'yx', name:'YX', emoji:'🚆', home:'Uppsala', tag:'With Nam',
    attends:['ice','mystery','dinner'],
    getting:[
      ['10:45','Lunch in Uppsala with Nam.'],
      ['11:55','Pendeltåg 40. Needs the Uppsala add-on.'],
      ['12:51','Stockholm City.'],
      ['13:10','There.']
    ] },
  { id:'truc', name:'Trúc', emoji:'🚇', home:'Liljeholmen', tag:'Shortest trip',
    attends:['ice','mystery','dinner'],
    getting:[
      ['13:00','Red line 14 towards Mörby, Liljeholmen to T-Centralen. 3 stops.'],
      ['13:07','Walk down to the rink.'],
      ['13:15','There.']
    ] },
  { id:'biom', name:'Bị Ốm', emoji:'🍲', home:'Studentbacken 25', tag:'Dinner only',
    attends:['dinner'],
    getting:[
      ['18:00','Red line 13, Gärdet to T-Centralen.'],
      ['18:08','Change to 14 towards Fruängen.'],
      ['18:30','Västertorp.']
    ] }
];

// ── transport ────────────────────────────────────────────────────────────────
const STN = {
  tcentralen:[59.33201,18.06161], fridhemsplan:[59.33295,18.03105],
  kristineberg:[59.33256,18.00411], alvik:[59.33340,17.98158],
  johannesfred:[59.34275,17.96972], nulvsunda:[59.35028,17.96206],
  essingen:[59.32477,17.99306], grondal:[59.31583,18.01064],
  trekanten:[59.31420,18.01811], liljeholmen:[59.31078,18.02381],
  midsommar:[59.30161,18.01100], telefonplan:[59.29836,17.99820],
  hagerstens:[59.29500,17.97792], vastertorp:[59.29132,17.96669],
  rink:[59.33145,18.07165]
};

// Stations worth naming on the map.
const STOPMARK = [
  { k:'nulvsunda', name:'Norra Ulvsunda' },
  { k:'alvik',     name:'Alvik' },
  { k:'tcentralen',name:'T-Centralen' }
];

// every: [min, max] minutes between departures. Typical service, not a timetable.
const ROUTES = [
  {
    id:'to-x', after:'ice', title:'Rink to stop 2', leave:'14:30', arrive:'15:10',
    legs:[
      { mode:'walk', from:'The rink', to:'T-Centralen', mins:9, via:['rink','tcentralen'] },
      { mode:'metro', line:'17 / 18 / 19', colour:'green', from:'T-Centralen', to:'Alvik',
        dir:'any westbound green', stops:7, mins:13, every:[3,5],
        via:['tcentralen','fridhemsplan','kristineberg','alvik'] },
      { mode:'tram', line:'30 / 31', colour:'tvar', from:'Alvik', to:'Norra Ulvsunda',
        dir:'Tvärbanan north', stops:2, mins:5, every:[5,8],
        via:['alvik','johannesfred','nulvsunda'] },
      { mode:'walk', from:'Norra Ulvsunda', to:'there', mins:5 }
    ]
  },
  {
    id:'x-dinner', after:'mystery', title:'Stop 2 to Västertorp', leave:'17:15', arrive:'18:05',
    legs:[
      { mode:'walk', from:'There', to:'Norra Ulvsunda', mins:5 },
      { mode:'tram', line:'30 / 31', colour:'tvar', from:'Norra Ulvsunda', to:'Liljeholmen',
        dir:'Tvärbanan south', stops:6, mins:20, every:[5,8],
        via:['nulvsunda','johannesfred','alvik','essingen','grondal','trekanten','liljeholmen'] },
      { mode:'metro', line:'14', colour:'red', from:'Liljeholmen', to:'Västertorp',
        dir:'towards Fruängen', stops:4, mins:8, every:[7,10],
        via:['liljeholmen','midsommar','telefonplan','hagerstens','vastertorp'] },
      { mode:'walk', from:'Västertorp', to:'the door', mins:2 }
    ]
  },
  {
    id:'join-dinner', extra:true, title:'Straight to dinner from town',
    legs:[
      { mode:'metro', line:'14', colour:'red', from:'T-Centralen', to:'Västertorp',
        dir:'towards Fruängen', stops:9, mins:16, every:[7,10],
        via:['tcentralen','liljeholmen','midsommar','telefonplan','hagerstens','vastertorp'] },
      { mode:'walk', from:'Västertorp', to:'the door', mins:2 }
    ]
  }
];
