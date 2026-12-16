// The public day. Everything here is safe for anyone to read, guest of honour included.
// The real version of the masked stop lives in _private/secret.json and is folded in
// by the admin gate. Edit this file to change the public site.

const DAY = {
  who:    'Alex',                 // TODO the friend's name
  dateISO:'2026-12-19',
  date:   'Saturday 19 December',
  city:   'Stockholm',
  tagline:'One day, four stops, one of them we are not telling you about yet.',
  note:   'Dress for standing outside for a while: it is December and part of this is on ice. Shoes you can walk and move in. Nothing you mind carrying all day.'
};

// kind: meet · eat · ice · mystery · home
// Times are the time you should BE there, not the time you leave the last place.
const STOPS = [
  {
    id:'meet', short:'T-Centralen', n:1, kind:'meet',
    time:'11:30', until:'11:45',
    title:'T-Centralen',
    where:'Main hall, under the big clock',
    addr:'T-Centralen, Klarabergsgatan, Stockholm',
    lat:59.33189, lng:18.06094,
    blurb:'Everybody lands here. If your train is late, message the group and go straight to stop 2, we will not be far.',
    chips:['Metro, bus and all trains', 'Indoors, warm', 'Toilets before we start']
  },
  {
    id:'lunch', short:'Lunch', n:2, kind:'eat',
    time:'11:45', until:'12:45',
    title:'Lunch in the city',
    where:'Five minutes from T-Centralen',
    addr:'Sergels torg, Stockholm',
    lat:59.33255, lng:18.06361,
    blurb:'Proper lunch, not a snack. The next few hours do not have a food stop in them, so eat like you mean it.',
    chips:['About an hour', 'Sitting down', 'Last real food until dinner']
  },
  {
    id:'ice', short:'Skating', n:3, kind:'ice',
    time:'13:05', until:'14:10',
    title:'Ice skating, Kungsträdgården',
    where:'Jussi Björlings allé 10',
    addr:'Jussi Björlings allé 10, 111 47 Stockholm',
    lat:59.33145, lng:18.07165,
    blurb:'Open air rink in the middle of town. Skates are rented on site, so turn up with warm socks and nothing in your hands. We are on the ice for a solid hour and then we move, so keep an eye on the time.',
    chips:['Skate rental on site', 'Gloves, hat, warm socks', 'Outdoors, bring a jacket you can skate in', 'We leave at 14:20 sharp']
  },
  {
    id:'mystery', short:'???', n:4, kind:'mystery',
    time:'14:20', until:'17:15',
    title:'The detour',
    where:'West of the city · we all travel there together',
    addr:null,
    lat:59.35189, lng:17.96677,   // only used to draw the vague area, never shown
    vague:2200,                   // metres: the "somewhere in here" circle
    blurb:'This is the part we are keeping. You do not need to bring anything, book anything or know anything. Just stay with the group when we leave the rink, because this one has a clock on it and we cannot wait for stragglers.',
    chips:['Indoors and warm', 'About 45 minutes to get there', 'Sneakers and clothes you can move in', 'Empty pockets: no keys, phone or jewellery on you', 'Nothing to pay, it is handled', 'Done by 17:15']
  },
  {
    id:'dinner', short:'Dinner', n:5, kind:'home',
    time:'17:55', until:'late',
    title:'Dinner at home',
    where:'TODO address',          // fill in once you have it
    addr:'Stockholm',
    lat:59.3251, lng:18.0710,      // TODO real coordinates
    blurb:'Back indoors, shoes off, food on. Stay as long as you like. If you have to leave after the detour instead of coming to dinner, tell Nam in the morning so we can count plates.',
    chips:['Shoes off', 'Food and drink sorted', 'No end time']
  }
];

// The travel between stops, shown as the thin rows in the timeline.
const HOPS = [
  { after:'meet',   mins:0,  text:'Walk together from the hall.' },
  { after:'lunch',  mins:9,  text:'Walk down to Kungsträdgården, about 9 minutes.' },
  { after:'ice',    mins:45, text:'Public transport across town, roughly 45 minutes with the changes. Stay together.' },
  { after:'mystery',mins:40, text:'Back in towards town for dinner, about 40 minutes.' }
];

const FAQ = [
  { q:'Do I need to bring anything?', a:'Warm clothes, gloves and a hat for the rink, socks you can skate in, and a card for lunch. That is it. No equipment, no booking, nothing to print.' },
  { q:'What should I wear?', a:'Layers, and sneakers or flat shoes you can move in. No heels, no open shoes. You will be outdoors on ice in the middle of the day and indoors later.' },
  { q:'Can I turn up late?', a:'Yes until 14:00. After that no: the detour has a fixed start and a door that closes, and if you miss the group leaving the rink you cannot join us there.' },
  { q:'Can I leave early?', a:'Any time before 14:20, or after 17:15. Not in between, you will be somewhere that is hard to leave halfway.' },
  { q:'What is the detour?', a:'Not telling. It is indoors, it is warm, it is about 45 minutes away, it costs you nothing and you are back by 17:15. You can plan your evening around that.' },
  { q:'Is this a surprise party?', a:'What an odd question.' }
];
