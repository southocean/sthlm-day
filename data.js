// The public day. Safe for anyone to read, Zayn included.
// The venue behind stop 2 lives in _private/ and arrives encoded:
//   secret.json -> admin.enc.js   opened by the organisers' gate
//   reveal.json -> reveal.enc.js  opened by the countdown at DAY.revealAt
const DAY = {
  who:'Zayn', dateISO:'2026-12-19', date:'Saturday 19 December',
  lat:59.3326, lng:18.0649, revealAt:'15:45'
};

const STOPS = [
  {
    id:'ice', short:'Skating', n:1, kind:'ice',
    time:'13:15', until:'14:20',
    title:'Skating',
    where:'Kungsträdgården · Jussi Björlings allé 10',
    addr:'Jussi Björlings allé 10, 111 47 Stockholm',
    lat:59.33145, lng:18.07165,
    detail:'ice'
  },
  {
    id:'mystery', short:'???', n:2, kind:'mystery',
    time:'14:20', until:'17:15',
    title:'???',
    where:'Clothes you can move in.',
    addr:null,
    lat:null, lng:null,          // placed somewhere wrong on purpose, see app.js
    detail:'mystery'
  },
  {
    id:'dinner', short:'Hotpot', n:3, kind:'home',
    time:'18:30', until:'late',
    title:'Hotpot at Zayn’s',
    where:'Västertorp',
    addr:'Västertorp, Stockholm',
    lat:59.29132, lng:17.96669,
    detail:'dinner'
  }
];

// Two answers, not five. Stockholmers just turn up.
const FROM = [
  { id:'sthlm',   name:'Stockholm', emoji:'🚇' },
  { id:'uppsala', name:'Uppsala',   emoji:'🚆' }
];

const STN = {
  kungstr:[59.33084,18.07105], tcentralen:[59.33201,18.06161],
  liljeholmen:[59.31078,18.02381], midsommar:[59.30161,18.01100],
  telefonplan:[59.29836,17.99820], hagerstens:[59.29500,17.97792],
  vastertorp:[59.29132,17.96669], rink:[59.33145,18.07165],
  uppsala:[59.85820,17.64620], sthlmcity:[59.33080,18.05900]
};

// Stations named on the map. Nothing from a masked leg.
const STOPMARK = [
  { k:'kungstr',     name:'Kungsträdgården' },
  { k:'liljeholmen', name:'Liljeholmen' },
  { k:'vastertorp',  name:'Västertorp' }
];

// every: [min, max] minutes between departures. Typical Saturday service, not a timetable.
// A masked route is kept off the map and has its endpoints shown as ? until the reveal.
const ROUTES = [
  {
    id:'uppsala', from:'uppsala', title:'Uppsala to the rink', leave:'11:55', arrive:'13:10',
    legs:[
      { mode:'pendel', line:'40', colour:'pendel', from:'Uppsala C', to:'Stockholm City',
        dir:'towards Södertälje', stops:7, mins:56, every:[30,30], via:['uppsala','sthlmcity'] },
      { mode:'walk', from:'Stockholm City', to:'the rink', mins:12, via:['sthlmcity','rink'] }
    ],
    note:'Needs the Uppsala add-on on the SL ticket.'
  },
  {
    id:'to-x', after:'ice', mask:true, title:'Rink to stop 2',
    leave:'14:20', arrive:'15:05',
    board:{ stn:'Kungsträdgården', line:'10', colour:'blue', every:15, anchor:3, walk:8, ride:16, tail:14 },
    legs:[
      { mode:'walk', from:'The rink', to:'Kungsträdgården', mins:8, via:['rink','kungstr'] },
      { mode:'metro', line:'10', colour:'blue', from:'Kungsträdgården', to:'?',
        dir:'towards Hjulsta', stops:8, mins:16, every:[15,15] },
      { mode:'tram', line:'30', colour:'tvar', from:'?', to:'?', stops:2, mins:5, every:[7,15] },
      { mode:'walk', from:'?', to:'?', mins:9 }
    ]
  },
  {
    id:'x-dinner', after:'mystery', mask:true, title:'Stop 2 to Västertorp',
    leave:'17:15', arrive:'18:05',
    legs:[
      { mode:'walk', from:'?', to:'?', mins:9 },
      { mode:'tram', line:'30', colour:'tvar', from:'?', to:'Liljeholmen',
        dir:'Tvärbanan towards Sickla', stops:8, mins:22, every:[7,15] },
      { mode:'metro', line:'14', colour:'red', from:'Liljeholmen', to:'Västertorp',
        dir:'towards Fruängen', stops:4, mins:8, every:[7,10],
        via:['liljeholmen','midsommar','telefonplan','hagerstens','vastertorp'] },
      { mode:'walk', from:'Västertorp', to:'the door', mins:2 }
    ]
  },
  {
    id:'join-dinner', extra:true, title:'Town to dinner',
    legs:[
      { mode:'metro', line:'14', colour:'red', from:'T-Centralen', to:'Västertorp',
        dir:'towards Fruängen', stops:9, mins:16, every:[7,10],
        via:['tcentralen','liljeholmen','midsommar','telefonplan','hagerstens','vastertorp'] },
      { mode:'walk', from:'Västertorp', to:'the door', mins:2 }
    ]
  }
];
