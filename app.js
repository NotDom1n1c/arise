/* ============================================================
   LEVEL UP — Solo Training System
   Fully client-side gamified fitness prototype.
   All features work; state persists in localStorage (arise_*).
   ============================================================ */
(() => {
"use strict";

/* ---------- tiny helpers ---------- */
const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const app = $("#app");
const tabbar = $("#tabbar");
const clamp = (n,a,b)=>Math.max(a,Math.min(b,n));
const rnd = (a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const todayStr = () => new Date().toISOString().slice(0,10);
const pretty = n => n.toLocaleString("en-US");

/* ---------- SVG icon set ---------- */
const ICONS = {
  dumbbell:'<path d="M6.5 6.5v11M17.5 6.5v11M4 9v6M20 9v6M6.5 12h11"/>',
  target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  bars:'<path d="M5 20v-6M12 20V4M19 20v-9"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="M4 12.5l5 5 11-11"/>',
  share:'<path d="M12 15V3M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  camera:'<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.2"/>',
  flame:'<path d="M12 3c1 3-2 4-2 7a2 2 0 0 0 4 0c0 4 3 3 3 7a5 5 0 0 1-10 0c0-5 5-6 5-14z"/>',
  bolt:'<path d="M13 3L5 13h5l-1 8 8-11h-5z"/>',
  trophy:'<path d="M8 4h8v4a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M10 15h4M9 20h6M12 12v3"/>',
  heart:'<path d="M12 20s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7-2.5C19 10.6 12 20 12 20z"/>',
  run:'<circle cx="14" cy="5" r="2"/><path d="M6 20l3-5 3 2 1-4 3 3h2M9 12l2-3 3 1"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M3 12h2M19 12h2M4.5 19.5L6 18M18 6l1.5-1.5"/>',
  home:'<path d="M4 11l8-7 8 7M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  edit:'<path d="M4 20h4L18 10l-4-4L4 16z"/>',
  kettle:'<path d="M9 6a3 3 0 0 1 6 0M7 7h10l1.5 10a3 3 0 0 1-3 3.5H8.5a3 3 0 0 1-3-3.5z"/>',
  medal:'<circle cx="12" cy="14" r="5"/><path d="M9 4l3 5 3-5"/>',
  shield:'<path d="M12 3l7 3v6c0 5-7 9-7 9s-7-4-7-9V6z"/>',
  eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
  brain:'<path d="M9 6a3 3 0 0 0-3 3 3 3 0 0 0-1 5.5A3 3 0 0 0 9 18M15 6a3 3 0 0 1 3 3 3 3 0 0 1 1 5.5A3 3 0 0 1 15 18M12 5v14"/>',
  cross:'<path d="M9.5 3h5v6h6v5h-6v6h-5v-6h-6V9h6z"/>',
  droplet:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  boot:'<path d="M8 3v9l-3 2v6h13v-3l-6-2V3z"/><path d="M5 20h14"/>',
  strength:'<path d="M4 12h3M17 12h3M7 8v8M17 8v8M7 12h10"/>',
  swords:'<path d="M6 3l7 7-3 3-7-7V3zM18 3l-7 7 3 3 7-7V3zM4 15l3 3M20 15l-3 3"/>',
  gem:'<path d="M12 3l7 6-7 12L5 9z"/><path d="M5 9h14M9.5 9L12 3l2.5 6"/>',
};
const svg = (name, cls="") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||""}</svg>`;

/* ============================================================
   DATA
   ============================================================ */
const RANKS = [
  {r:"E",  min:1,  color:"var(--r-E)"},
  {r:"D",  min:10, color:"var(--r-D)"},
  {r:"C",  min:20, color:"var(--r-C)"},
  {r:"B",  min:35, color:"var(--r-B)"},
  {r:"A",  min:50, color:"var(--r-A)"},
  {r:"S",  min:70, color:"var(--r-S)"},
  {r:"SS", min:90, color:"var(--r-SS)"},
  {r:"SSS",min:99, color:"var(--r-SSS)"},
];
const rankFor = lvl => RANKS.slice().reverse().find(x=>lvl>=x.min) || RANKS[0];

const STATS = [
  {k:"STR", name:"Strength",     icon:"strength"},
  {k:"VIT", name:"Vitality",     icon:"heart"},
  {k:"AGI", name:"Agility",      icon:"boot"},
  {k:"INT", name:"Intelligence", icon:"gem"},
  {k:"PER", name:"Perception",   icon:"eye"},
];

/* exercise → which stats it feeds (small passive gains) */
const EX_STAT = {
  "Push-Up":["STR"], "Sit-Up":["VIT"], "Squat":["STR","AGI"], "Dumbbell Curl":["STR"],
  "Pull-Up":["STR"], "Plank":["VIT"], "Burpee":["AGI","VIT"], "Lunge":["AGI"],
  "Deadlift":["STR","VIT"], "Bench Press":["STR"], "Overhead Press":["STR"],
  "Barbell Row":["STR"], "Run":["AGI","VIT"], "Dip":["STR"], "Hammer Curl":["STR"],
  "Mountain Climber":["AGI"], "Pistol Squat":["AGI","STR"], "Hanging Leg Raise":["VIT"],
};

/* ---------- Workout plan templates ---------- */
/* art = css gradient stand-ins (self-contained, no external images) */
const gradArt = (a,b) => `background:linear-gradient(160deg,${a},${b});`;
const PLANS = [
  {
    id:"basic-quest", name:"Basic Quest", rank:"E",
    desc:"The legendary hero routine — 100 push-ups, 100 sit-ups, 100 squats & a 10 km run. Every single day.",
    tags:["Bodyweight","Endurance"], art:gradArt("#243b6b","#0a1330"),
    days:[
      {name:"The Only Day", tag:"DAILY", ex:[
        {name:"Push-Up", type:"count", target:100, unit:"reps"},
        {name:"Sit-Up", type:"count", target:100, unit:"reps"},
        {name:"Squat", type:"count", target:100, unit:"reps"},
        {name:"Run", type:"count", target:10, unit:"km", step:1},
      ]},
    ]
  },
  {
    id:"adaptive-fighter", name:"Adaptive Fighter Physique", rank:"C",
    desc:"Three-day routine mixing weighted dips, pull-ups, pistol squats and explosive calisthenics.",
    tags:["Calisthenics","3 days"], art:gradArt("#2a3352","#0c1226"),
    days:[
      {name:"Push", tag:"DAY 1", ex:[
        {name:"Dip", type:"sets", target:4, reps:"8-12"},
        {name:"Push-Up", type:"count", target:60, unit:"reps"},
        {name:"Overhead Press", type:"sets", target:3, reps:"8"},
        {name:"Plank", type:"count", target:120, unit:"sec", step:10},
      ]},
      {name:"Pull", tag:"DAY 2", ex:[
        {name:"Pull-Up", type:"sets", target:5, reps:"5-8"},
        {name:"Barbell Row", type:"sets", target:4, reps:"8"},
        {name:"Hammer Curl", type:"sets", target:3, reps:"12"},
        {name:"Hanging Leg Raise", type:"count", target:40, unit:"reps"},
      ]},
      {name:"Legs", tag:"DAY 3", ex:[
        {name:"Pistol Squat", type:"count", target:20, unit:"reps"},
        {name:"Squat", type:"count", target:80, unit:"reps"},
        {name:"Lunge", type:"count", target:40, unit:"reps"},
        {name:"Burpee", type:"count", target:30, unit:"reps"},
      ]},
    ]
  },
  {
    id:"black-sword", name:"Black Sword Strength", rank:"B",
    desc:"Full-body barbell focus built around deadlifts, presses and heavy compound movements.",
    tags:["Barbell","Strength"], art:gradArt("#3a2540","#120a1f"),
    days:[
      {name:"Heavy A", tag:"DAY 1", ex:[
        {name:"Deadlift", type:"sets", target:5, reps:"5"},
        {name:"Bench Press", type:"sets", target:5, reps:"5"},
        {name:"Barbell Row", type:"sets", target:3, reps:"8"},
      ]},
      {name:"Heavy B", tag:"DAY 2", ex:[
        {name:"Squat", type:"sets", target:5, reps:"5"},
        {name:"Overhead Press", type:"sets", target:5, reps:"5"},
        {name:"Pull-Up", type:"sets", target:4, reps:"6-8"},
      ]},
    ]
  },
  {
    id:"shadow-compound", name:"Shadow Compound Split", rank:"A",
    desc:"Three-day barbell split: Day 1 deadlift & rows, Day 2 bench & press, Day 3 squat & legs.",
    tags:["Barbell","3 days"], art:gradArt("#22304f","#0a1122"),
    days:[
      {name:"Pull", tag:"DAY 1", ex:[
        {name:"Deadlift", type:"sets", target:4, reps:"6"},
        {name:"Barbell Row", type:"sets", target:4, reps:"8"},
        {name:"Hammer Curl", type:"sets", target:3, reps:"12"},
      ]},
      {name:"Push", tag:"DAY 2", ex:[
        {name:"Bench Press", type:"sets", target:4, reps:"8"},
        {name:"Overhead Press", type:"sets", target:4, reps:"8"},
        {name:"Dip", type:"sets", target:3, reps:"10"},
      ]},
      {name:"Legs", tag:"DAY 3", ex:[
        {name:"Squat", type:"sets", target:5, reps:"6"},
        {name:"Lunge", type:"count", target:40, unit:"reps"},
        {name:"Mountain Climber", type:"count", target:60, unit:"reps"},
      ]},
    ]
  },
];

/* ---------- Achievements (32) ---------- */
const ACH = [
  {id:"beta",    name:"Beta Player",   icon:"shield", hidden:false, check:()=>true},
  {id:"awaken",  name:"The Awakening", icon:"bolt",   hidden:false, check:s=>s.day>=1},
  {id:"first",   name:"First Quest",   icon:"target", hidden:false, check:s=>s.totals.quests>=1},
  {id:"vol1",    name:"Total Volume",  icon:"kettle", hidden:false, check:s=>s.totals.volume>=1000},
  {id:"work5",   name:"Total Workout", icon:"flame",  hidden:false, check:s=>s.totals.workouts>=5},
  {id:"str10",   name:"Iron Body",     icon:"dumbbell",hidden:false,check:s=>s.stats.STR>=10},
  {id:"streak3", name:"On A Roll",     icon:"flame",  hidden:false, check:s=>s.streak>=3},
  {id:"streak7", name:"Unbroken",      icon:"flame",  hidden:false, check:s=>s.streak>=7},
  {id:"streak30",name:"Iron Will",     icon:"shield", hidden:true,  check:s=>s.streak>=30},
  {id:"lvl10",   name:"D-Rank Hunter", icon:"medal",  hidden:false, check:s=>s.level>=10},
  {id:"lvl25",   name:"C-Rank Hunter", icon:"medal",  hidden:true,  check:s=>s.level>=25},
  {id:"lvl50",   name:"A-Rank Hunter", icon:"medal",  hidden:true,  check:s=>s.level>=50},
  {id:"lvl99",   name:"National Rank", icon:"trophy", hidden:true,  check:s=>s.level>=99},
  {id:"reps500", name:"500 Reps",      icon:"bolt",   hidden:false, check:s=>s.totals.reps>=500},
  {id:"reps5k",  name:"5,000 Reps",    icon:"bolt",   hidden:true,  check:s=>s.totals.reps>=5000},
  {id:"push1k",  name:"Thousand Fists",icon:"dumbbell",hidden:true, check:s=>(s.exReps["Push-Up"]||0)>=1000},
  {id:"pic",     name:"Progress Diary",icon:"camera", hidden:false, check:s=>s.photos.length>=1},
  {id:"clear",   name:"Full Clear",    icon:"check",  hidden:false, check:s=>s.totals.clears>=1},
  {id:"nutri",   name:"Meal Prep",     icon:"heart",  hidden:true,  check:s=>!!s.nutritionViewed},
  {id:"points",  name:"Path Chosen",   icon:"user",   hidden:true,  check:s=>s.totals.allocated>=15},
  {id:"work25",  name:"Grind Master",  icon:"flame",  hidden:true,  check:s=>s.totals.workouts>=25},
  {id:"vol10k",  name:"Ten Tonne",     icon:"kettle", hidden:true,  check:s=>s.totals.volume>=10000},
  {id:"agi15",   name:"Fleetfoot",     icon:"run",    hidden:true,  check:s=>s.stats.AGI>=15},
  {id:"vit15",   name:"Undying",       icon:"heart",  hidden:true,  check:s=>s.stats.VIT>=15},
  {id:"str25",   name:"Monarch's Might",icon:"dumbbell",hidden:true,check:s=>s.stats.STR>=25},
  {id:"day50",   name:"Fifty Days",    icon:"clock",  hidden:true,  check:s=>s.day>=50},
  {id:"day90",   name:"Ninety Days",   icon:"clock",  hidden:true,  check:s=>s.day>=90},
  {id:"allplans",name:"Explorer",      icon:"target", hidden:true,  check:s=>Object.keys(s.startedPlans||{}).length>=3},
  {id:"quests10",name:"Quest Veteran", icon:"target", hidden:true,  check:s=>s.totals.quests>=10},
  {id:"share",   name:"Show Off",      icon:"share",  hidden:true,  check:s=>!!s.shared},
  {id:"rankS",   name:"S-Rank Ascended",icon:"trophy",hidden:true,  check:s=>s.level>=70},
  {id:"maxstat", name:"Perfect Form",  icon:"medal",  hidden:true,  check:s=>STATS.every(x=>s.stats[x.k]>=20)},
];

/* ---------- Onboarding questions ---------- */
const Q = [
  {id:"goal", type:"choice", q:"What is your objective, Player?", sub:"This shapes your entire training arc.",
   opts:[
     {v:"muscle", label:"Build Muscle", desc:"Grow size & hypertrophy", icon:"dumbbell"},
     {v:"strength", label:"Pure Strength", desc:"Get as strong as possible", icon:"bolt"},
     {v:"lose", label:"Lose Weight", desc:"Cut fat, stay lean", icon:"flame"},
     {v:"maintain", label:"Stay Consistent", desc:"Maintain & build the habit", icon:"heart"},
   ]},
  {id:"experience", type:"choice", q:"What is your current rank?", sub:"Be honest — the System calibrates to you.",
   opts:[
     {v:"beginner", label:"E-Rank · Newcomer", desc:"New or returning to training", icon:"user"},
     {v:"intermediate", label:"C-Rank · Trained", desc:"6+ months consistent", icon:"medal"},
     {v:"advanced", label:"S-Rank · Veteran", desc:"Years of serious training", icon:"trophy"},
   ]},
  {id:"location", type:"choice", q:"Where will you train?", sub:"Your dungeon determines your gear.",
   opts:[
     {v:"home_bw", label:"Home · Bodyweight", desc:"No equipment needed", icon:"home"},
     {v:"home_db", label:"Home · Dumbbells", desc:"Adjustable weights available", icon:"kettle"},
     {v:"gym", label:"Full Gym", desc:"Barbells & machines", icon:"dumbbell"},
   ]},
  {id:"equipment", type:"equip", q:"What gear do you have?", sub:"The System fits your quests to the weights you actually own."},
  {id:"days", type:"choice", q:"How many days per week?", sub:"Consistency beats intensity.",
   opts:[
     {v:3, label:"3 Days", desc:"Balanced & sustainable", icon:"clock"},
     {v:4, label:"4 Days", desc:"Solid progression", icon:"clock"},
     {v:5, label:"5 Days", desc:"Serious commitment", icon:"clock"},
     {v:6, label:"6 Days", desc:"Maximum grind", icon:"flame"},
   ]},
  {id:"stats", type:"form", q:"Log your vitals.", sub:"Used to calibrate stats & your nutrition plan."},
];

/* ============================================================
   STATE
   ============================================================ */
const KEY = "arise_state_v1";
const defaultState = () => ({
  onboarded:false, onbStep:0,
  profile:{ name:"Player", sex:"male", age:22, height:178, weight:75, goalWeight:80, goal:"muscle", experience:"beginner", location:"home_bw", days:4,
    equipment:{ dumbbellMax:0, barbell:false, bench:false, pullup:false, kettlebell:false, bands:false } },
  level:1, xp:0, day:1, streak:0, lastActive:null,
  stats:{STR:10,VIT:10,AGI:10,INT:10,PER:10}, statPoints:0,
  totals:{ reps:0, volume:0, workouts:0, quests:0, clears:0, allocated:0 },
  exReps:{}, // per-exercise lifetime reps
  activePlan:"basic-quest",
  planDayIndex:0,
  startedPlans:{},
  customQuests:[],
  dailyQuest:null,
  nutrition:null, nutritionViewed:false,
  photos:[],
  achievements:{}, // id: true
  shared:false,
  settings:{ sound:true, notifications:true, unit:"metric" },
});

let S = load();
function load(){
  try{ const raw = localStorage.getItem(KEY); if(raw){ return Object.assign(defaultState(), JSON.parse(raw)); } }
  catch(e){}
  return defaultState();
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }

/* ============================================================
   GAME ENGINE
   ============================================================ */
const xpToNext = lvl => Math.round(90 * Math.pow(1.11, lvl-1));

function addXP(amount){
  amount = Math.round(amount);
  S.xp += amount;
  const levelsGained = [];
  while(S.xp >= xpToNext(S.level)){
    S.xp -= xpToNext(S.level);
    S.level++;
    S.statPoints += 1;              // modest: 1 ability point per level (not mass)
    levelsGained.push(S.level);
  }
  return {amount, levelsGained};
}

/* derived RPG resources (unlimited, scale with stats + level) */
function hpFor(){ return 100 + S.stats.VIT*40 + S.level*15; }
function mpFor(){ return 50 + S.stats.INT*20 + S.stats.PER*10 + S.level*5; }
function fatigueFor(){ return clamp(Math.round((S.today?.reps||0)/12), 0, 100); }

function grantStatFromExercise(name, reps){
  const keys = EX_STAT[name];
  if(!keys) return;
  // small passive stat drift: 1 point per ~40 accumulated reps of that category
  S._statBuf = S._statBuf || {};
  keys.forEach(k=>{
    S._statBuf[k] = (S._statBuf[k]||0) + reps;
    while(S._statBuf[k] >= 45){ S._statBuf[k]-=45; S.stats[k]++; }
  });
}

function checkAchievements(){
  const unlocked = [];
  ACH.forEach(a=>{
    if(!S.achievements[a.id] && a.check(S)){
      S.achievements[a.id] = true;
      unlocked.push(a);
    }
  });
  return unlocked;
}

/* day / streak roll — called on app open */
function rollDay(){
  const t = todayStr();
  if(S.lastActive === t) return;
  if(S.lastActive){
    const prev = new Date(S.lastActive), now = new Date(t);
    const diff = Math.round((now-prev)/86400000);
    if(diff === 1){ /* streak continues once they train today */ }
    else if(diff > 1){ S.streak = 0; } // missed a day → reset streak
  }
  // advance in-game day counter for demo purposes on new calendar day
  if(S.lastActive) S.day += 1;
  S.lastActive = t;
  // ensure a fresh daily quest exists
  ensureDailyQuest(true);
  save();
}

/* ---------- Nutrition (Mifflin-St Jeor) ---------- */
function computeNutrition(){
  const p = S.profile;
  const kg = p.weight, cm = p.height, age = p.age;
  const s = p.sex==="male" ? 5 : -161;
  const bmr = 10*kg + 6.25*cm - 5*age + s;
  const act = {3:1.375,4:1.46,5:1.55,6:1.7}[p.days] || 1.46;
  let cals = bmr*act;
  const adj = {muscle:320, strength:160, lose:-450, maintain:0}[p.goal] || 0;
  cals += adj;
  cals = Math.round(cals/10)*10;
  const proteinPerKg = p.goal==="lose"?2.2:(p.goal==="maintain"?1.8:2.0);
  const protein = Math.round(kg*proteinPerKg);
  const fat = Math.round(cals*0.25/9);
  const carbs = Math.round((cals - protein*4 - fat*9)/4);
  return {calories:cals, protein, carbs:Math.max(carbs,0), fat, bmr:Math.round(bmr)};
}

/* ---------- Plan generation from onboarding ---------- */
function generatePlan(){
  const p = S.profile;
  // choose a base template that best matches location + experience
  let base;
  if(p.location==="gym") base = p.experience==="advanced" ? "shadow-compound" : "black-sword";
  else if(p.location==="home_db") base = "adaptive-fighter";
  else base = p.experience==="beginner" ? "basic-quest" : "adaptive-fighter";
  S.activePlan = base;
  S.startedPlans[base] = true;
  S.nutrition = computeNutrition();
  ensureDailyQuest(true);
}

/* ---------- Weight prescription (fits quests to your gear) ---------- */
/* barbell working-set weight as a fraction of bodyweight, by experience */
const LIFT_RATIO = {
  "Deadlift":[1.0,1.4,1.8], "Squat":[0.75,1.05,1.4], "Bench Press":[0.5,0.75,1.0],
  "Overhead Press":[0.35,0.5,0.65], "Barbell Row":[0.5,0.7,0.9],
};
/* isolation moves prescribed directly as a dumbbell weight per hand */
const ISO_DB = { "Dumbbell Curl":[8,12,16], "Hammer Curl":[8,12,16] };
function expIdx(){ return {beginner:0,intermediate:1,advanced:2}[S.profile.experience] ?? 0; }
const round2_5 = n => Math.max(0, Math.round(n/2.5)*2.5);

/* is this exercise loaded with weight (when done as sets)? */
function isWeighted(name){ return !!(LIFT_RATIO[name] || ISO_DB[name]); }

/* prescribe a working weight (kg) for one weighted exercise, given your gear */
function prescribeWeight(name){
  const p = S.profile, eq = p.equipment||{}, i = expIdx();
  if(!isWeighted(name)) return 0;
  if(ISO_DB[name]){                    // curls → dumbbell per hand
    let w = ISO_DB[name][i];
    if(eq.dumbbellMax) w = Math.min(w, eq.dumbbellMax);
    return round2_5(w);
  }
  const ratio = LIFT_RATIO[name][i];
  if(p.location==="gym" && eq.barbell!==false){
    return round2_5(p.weight*ratio);   // full barbell load from bodyweight ratio
  }
  // home with dumbbells → per-hand load, capped by what you own
  let w = round2_5(p.weight*ratio*0.42);
  if(eq.dumbbellMax) w = Math.min(w, eq.dumbbellMax);
  return round2_5(w) || (eq.dumbbellMax||0);
}
/* pull a rep target out of a "8", "8-12", "5-8" string */
function repsFrom(str, fallback=8){
  if(str==null) return fallback;
  const m = String(str).match(/\d+/g);
  if(!m) return fallback;
  return m.length>1 ? Math.round((+m[0]+ +m[1])/2) : +m[0];
}

/* build a runtime exercise object (with prescription) from a plan/quest definition */
function makeEx(def){
  const type = def.type || "count";
  if(type==="sets"){
    const weighted = isWeighted(def.name);
    return {
      name:def.name, type:"sets", unit:"sets", target:def.target,
      reps:def.reps, pr:repsFrom(def.reps), weighted,
      pw: weighted ? prescribeWeight(def.name) : 0,
      done:0, sets:[]
    };
  }
  return {
    name:def.name, type:"count", unit:def.unit||"reps", target:def.target,
    step:def.step||(def.unit==="sec"?10:1), done:0, sets:[]
  };
}
/* progress count that works for both count (reps) and sets exercises */
function progressN(ex){ return ex.type==="count" ? Math.min(ex.done,ex.target) : (ex.sets?ex.sets.length:0); }

/* ---------- Daily quest — pulled from your ACTIVE plan's next day ---------- */
function ensureDailyQuest(force){
  const t = todayStr();
  if(!force && S.dailyQuest && S.dailyQuest.date === t && S.dailyQuest.planId) return;
  const plan = PLANS.find(x=>x.id===S.activePlan) || PLANS[0];
  const dayIdx = (S.planDayIndex||0) % plan.days.length;
  const day = plan.days[dayIdx];
  const ex = day.ex.map(makeEx);
  const now = new Date();
  const deadline = new Date(now); deadline.setHours(23,59,59,0);
  S.dailyQuest = {
    date:t, title:`${plan.name} — ${day.name}`,
    planId:plan.id, dayIdx, ex, completed:false, deadline:deadline.getTime()
  };
}

/* ---------- Weekly Gate — one boss workout a week, built from YOUR training ---------- */
const BOSSES = ["Stone Sentinel","Marrow Wyrm","The Drowned Titan","Ember Lich","Pale Stag","Gatekeeper of Ash","The Thousand-Eyed","Iron Matriarch","Frost Colossus","Hollow Monarch","Rust Hydra","The Silent Choir"];
const GRADES = ["S","A","B","C","D","E"];
const GRADE_XP = {S:500,A:400,B:280,C:180,D:100,E:40};
function weekKey(d=new Date()){
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(),0,1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t-y0)/864e5+1)/7)).padStart(2,'0')}`;
}
function gateEndsAt(){ const d=new Date(); const add=(8-(d.getDay()||7))%7||7; d.setDate(d.getDate()+add); d.setHours(0,0,0,0); return d.getTime(); }
function hashStr(s){ let h=2166136261; for(const c of s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
/* every exercise the player could know: plans + own quests, with their definition */
function knownExercises(){
  const m = {};
  PLANS.forEach(p=>p.days.forEach(d=>d.ex.forEach(e=>{ if(!m[e.name]) m[e.name]=e; })));
  (S.customQuests||[]).forEach(q=>q.ex.forEach(e=>{ if(e.name && !m[e.name]) m[e.name]=e; }));
  return m;
}
function ensureGate(){
  const wk = weekKey();
  if(S.gate && S.gate.week===wk) return S.gate;
  const known = knownExercises();
  // the most-trained movements are the boss's weak points; fill with today's quest if history is thin
  let names = Object.keys(S.exReps||{}).filter(n=>known[n]).sort((a,b)=>(S.exReps[b]||0)-(S.exReps[a]||0)).slice(0,3);
  ensureDailyQuest();
  for(const e of S.dailyQuest.ex){ if(names.length>=3) break; if(!names.includes(e.name)) names.push(e.name); }
  const rk = rankFor(S.level).r; const gr = GRADES.includes(rk) ? rk : "S";
  const ex = names.map(n=>{
    const def = known[n] || S.dailyQuest.ex.find(e=>e.name===n) || {name:n, type:"count", target:30};
    if((def.type||"count")==="sets"){
      const e = makeEx({...def, target:5, reps:"5"});
      const pr = (S.prs||{})[n];
      if(e.weighted && pr) e.pw = Math.max(2.5, Math.round(pr*0.9/2.5)*2.5);
      return e;
    }
    const best = (S.best||{})[n] || def.target || 30;
    const target = def.unit==="km" ? Math.max(best+1, Math.ceil(best*1.25)) : Math.max(10, Math.round(best*1.25/5)*5);
    return makeEx({...def, type:"count", target});
  });
  const par = Math.round(ex.reduce((a,e)=> a + (e.type==="sets" ? e.target*150 : e.unit==="km" ? e.target*420 : e.unit==="sec" ? e.target*1.3 : e.target*3.2), 0));
  S.gate = { week:wk, boss:BOSSES[hashStr(wk+S.profile.name)%BOSSES.length], rank:gr, ex, par, best:null, tries:0 };
  save();
  return S.gate;
}
function gradeFor(pct, secs, par){
  if(pct>=1) return secs<=par ? "S" : "A";
  return pct>=0.8?"B":pct>=0.6?"C":pct>=0.4?"D":"E";
}
function startGateSession(){
  const g = ensureGate();
  session = { title:`${g.rank}-Rank Gate · ${g.boss}`, source:"gate", ex:g.ex.map(cloneEx), idx:0, started:Date.now() };
  openSub({name:"logger"});
}
function renderGateCard(){
  const g = ensureGate();
  const left = Math.max(0, gateEndsAt()-Date.now());
  const days = Math.floor(left/864e5), hrs = Math.floor(left%864e5/36e5);
  const hist = (S.gateLog||[]).slice(-8);
  return `<div class="section-title">Weekly Gate</div>
    <div class="gate-card r-${g.rank}">
      <div class="gate-top">
        <div class="gate-rank">${g.rank}</div>
        <div><div class="gate-boss">${escapeHtml(g.boss)}</div>
        <div class="faint" style="font-family:var(--font-hud);font-size:12px;letter-spacing:.08em">CLOSES IN ${days}D ${hrs}H · PAR ${Math.round(g.par/60)} MIN</div></div>
        ${g.best?`<div class="gate-grade g-${g.best}" title="Best grade this week">${g.best}</div>`:''}
      </div>
      ${has3D()?`<div class="gate-pic" data-portrait="${escapeHtml(g.boss)}"></div>`:""}
      ${g.ex.map(e=>`<div class="noti-line"><span class="box">${svg('bolt')}</span><div>${e.name} <b>${e.target}</b> ${e.type==='sets'?`sets × 5${e.weighted&&e.pw?` @ ${e.pw}kg`:''}`:e.unit}</div></div>`).join("")}
      <p class="faint" style="font-size:12px;margin:8px 2px 0">Built from what you train most. Full clear under par = S.</p>
      <button class="btn btn-primary" style="margin-top:12px" data-act="start-gate">${g.best?'Re-enter Gate':'Enter Gate'}</button>
      ${hist.length?`<div class="gate-hist">${hist.map(h=>`<span class="g-${h.grade}" title="${h.week} · ${escapeHtml(h.boss)}">${h.grade}</span>`).join("")}</div>`:''}
    </div>`;
}

/* ---------- Save file: export / import (localStorage alone can be wiped by the phone) ---------- */
function backupName(){ return `level-up-save-${todayStr()}.json`; }
async function exportSave(){
  const data = JSON.stringify({app:"level-up", v:1, exported:new Date().toISOString(), state:S});
  const file = new File([data], backupName(), {type:"application/json"});
  S.lastBackup = Date.now(); save();
  try{
    if(navigator.canShare && navigator.canShare({files:[file]}) && matchMedia("(pointer:coarse)").matches){
      await navigator.share({files:[file], title:"LEVEL UP save"});
      toast("Save Exported","Keep it somewhere safe (Drive, Files, mail).","good"); render(); return;
    }
  }catch(e){ if(e && e.name==="AbortError"){ S.lastBackup=null; save(); return; } }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file); a.download = backupName();
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
  toast("Save Exported", backupName(), "good"); render();
}
function importSave(){
  const inp = document.createElement("input");
  inp.type="file"; inp.accept="application/json,.json";
  inp.onchange = ()=>{
    const f = inp.files[0]; if(!f) return;
    f.text().then(txt=>{
      let o; try{ o = JSON.parse(txt); }catch(e){ toast("Not a Save File","That file is not valid JSON.","warn"); return; }
      const st = o && (o.state || o);
      if(!st || typeof st.level!=="number" || !st.profile || !st.stats){ toast("Not a Save File","No LEVEL UP progress found in it.","warn"); return; }
      const when = o.exported ? new Date(o.exported).toLocaleDateString() : "unknown date";
      showOverlay(`<div class="ov-card">
        <div class="ov-sub" style="color:var(--warn)">Load Save</div>
        <div style="font-family:var(--font-display);font-weight:900;font-size:22px;margin:8px 0">REPLACE PROGRESS?</div>
        <p class="muted">Now: <b>Lv.${S.level}</b> · Day ${S.day} · ${S.totals.workouts} workouts<br>File (${escapeHtml(when)}): <b>Lv.${st.level}</b> · Day ${st.day} · ${(st.totals||{}).workouts||0} workouts</p>
        <div class="btn-row" style="margin-top:16px">
          <button class="btn btn-ghost" data-ov-close>Cancel</button>
          <button class="btn btn-primary" id="confirm-import">Load</button>
        </div></div>`);
      $("#confirm-import").onclick=()=>{
        S = Object.assign(defaultState(), st); save();
        session=null; subview=null; currentTab="home"; closeOverlay();
        if(S.onboarded){ rollDay(); ensureDailyQuest(); }
        render(); toast("Save Loaded", `Welcome back, ${S.profile.name}. Lv.${S.level}.`, "good");
      };
    });
  };
  inp.click();
}
function backupDue(){ return (S.totals.workouts||0)>=3 && (!S.lastBackup || Date.now()-S.lastBackup > 14*864e5); }

/* ============================================================
   NOTIFICATION SYSTEM (toasts) + OVERLAYS
   ============================================================ */
const toastLayer = $("#toast-layer");
function toast(title, body, kind="", ms=3200){
  const el = document.createElement("div");
  el.className = "toast "+kind;
  el.innerHTML = `<div class="ti">!</div><div><div class="th">${title}</div>${body?`<div class="tb">${body}</div>`:""}</div>`;
  toastLayer.appendChild(el);
  beep(kind);
  setTimeout(()=>{ el.classList.add("out"); setTimeout(()=>el.remove(),320); }, ms);
}

const overlayLayer = $("#overlay-layer");
function showOverlay(html){
  overlayLayer.innerHTML = html;
  overlayLayer.classList.remove("hidden");
}
function closeOverlay(){ overlayLayer.classList.add("hidden"); overlayLayer.innerHTML=""; }
overlayLayer.addEventListener("click", e=>{
  if(e.target === overlayLayer || e.target.closest("[data-ov-close]")) closeOverlay();
});

function levelUpOverlay(from, to, statGain){
  const lines = [];
  for(let l=from+1;l<=to;l++) lines.push(`LEVEL UP! → Lv.${l}`);
  const rk = rankFor(to);
  showOverlay(`
    <div class="ov-card">
      <div class="ov-sub">Notification</div>
      <div class="ov-lvl"><span class="arrow">▲</span> LVL ${to}</div>
      <div class="ov-sub" style="color:${rk.color}">${rk.r}-RANK</div>
      <div class="ov-lines">
        ${lines.slice(-6).map((l,i)=>`<div class="l" style="animation-delay:${i*0.08}s"><span>${l}</span><span class="up">▲</span></div>`).join("")}
        <div class="l" style="animation-delay:${lines.length*0.08}s"><span>Stat Points</span><span class="up">+${statGain}</span></div>
      </div>
      <button class="btn btn-primary ov-close" data-ov-close>Level Up</button>
    </div>`);
  beep("good");
}

/* tiny WebAudio blip */
let AC;
function beep(kind){
  if(!S.settings.sound) return;
  try{
    AC = AC || new (window.AudioContext||window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    const f = kind==="bad"?180: kind==="good"?720: kind==="warn"?420: 540;
    o.type="sine"; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.06, AC.currentTime+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime+0.22);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime+0.24);
  }catch(e){}
}

/* ============================================================
   ROUTER
   ============================================================ */
let currentTab = "home";
let subview = null; // {name, ...params}

const TABS = [
  {id:"training", label:"Train",   icon:"dumbbell"},
  {id:"home",     label:"Quest",   icon:"target"},
  {id:"stats",    label:"Status",  icon:"bars"},
  {id:"profile",  label:"Player",  icon:"user"},
];

function renderTabbar(){
  if(!S.onboarded){ tabbar.classList.add("hidden"); return; }
  tabbar.classList.remove("hidden");
  tabbar.innerHTML = TABS.map(t=>`
    <button class="tab ${currentTab===t.id&&!subview?'active':''}" data-tab="${t.id}">
      ${svg(t.icon)}<span>${t.label}</span>
    </button>`).join("");
}

function openSub(v){ subview = v; render(); window.scrollTo?.(0,0); app.scrollTop=0; }
function closeSub(){ subview = null; render(); }

function render(){
  renderTabbar();
  let html;
  if(!S.onboarded){ html = renderOnboarding(); }
  else if(subview){ html = renderSubview(); }
  else {
    html = ({home:renderHome, training:renderTraining, stats:renderStats, profile:renderProfile}[currentTab]||renderHome)();
  }
  app.innerHTML = html;
  app.scrollTop = subview||!S.onboarded ? 0 : app.scrollTop;
  afterRender();
}

/* ============================================================
   ONBOARDING
   ============================================================ */
let onbAnswers = {};
function renderOnboarding(){
  const step = S.onbStep;
  if(step === 0) return onbAwaken();
  const qi = step-1;
  if(qi >= Q.length) return onbComplete();
  const q = Q[qi];
  const pct = Math.round((step)/(Q.length+1)*100);
  let body;
  if(q.type==="choice"){
    body = `<div class="opts">${q.opts.map(o=>`
      <button class="opt ${onbAnswers[q.id]===o.v?'sel':''}" data-act="onb-pick" data-q="${q.id}" data-val="${o.v}">
        <span class="ic">${svg(o.icon)}</span>
        <span><b>${o.label}</b><small>${o.desc}</small></span>
      </button>`).join("")}</div>`;
  } else if(q.type==="form"){
    const p = S.profile;
    body = `
      <div class="two-col">
        <div class="field"><label>Sex</label>
          <select id="f-sex"><option value="male" ${p.sex==='male'?'selected':''}>Male</option><option value="female" ${p.sex==='female'?'selected':''}>Female</option></select></div>
        <div class="field"><label>Age</label><input id="f-age" type="number" value="${p.age}" min="12" max="90"></div>
      </div>
      <div class="two-col">
        <div class="field"><label>Height (cm)</label><input id="f-height" type="number" value="${p.height}" min="120" max="230"></div>
        <div class="field"><label>Weight (kg)</label><input id="f-weight" type="number" value="${p.weight}" min="35" max="200"></div>
      </div>
      <div class="field"><label>Goal weight (kg)</label><input id="f-goalw" type="number" value="${p.goalWeight}" min="35" max="200"></div>
      <div class="field"><label>Hunter name</label><input id="f-name" type="text" value="${p.name}" maxlength="16" placeholder="Your name"></div>
    `;
  } else if(q.type==="equip"){
    const loc = onbAnswers.location || S.profile.location;
    const eq = S.profile.equipment || {};
    const dbDefault = eq.dumbbellMax || (loc==="gym"?40:16);
    const showDb = loc==="home_db" || loc==="gym";
    const chk = (id,label,on) => `
      <button class="opt eq-toggle ${on?'sel':''}" data-act="eq-toggle" data-k="${id}" style="padding:13px 16px">
        <span class="ic">${on?svg('check'):''}</span><span><b>${label}</b></span></button>`;
    body = `
      ${loc==="home_bw" ? `<p class="onb-sub" style="margin-top:-8px">Bodyweight mode — tell the System any extras you have. Quests stay bodyweight unless you add gear.</p>` : ""}
      ${showDb ? `<div class="field"><label>Heaviest dumbbell per hand (kg)</label>
        <input id="eq-dbmax" type="number" inputmode="numeric" value="${dbDefault}" min="1" max="100" step="1"></div>` : ""}
      <div class="opts">
        ${chk("pullup","Pull-up bar", eq.pullup)}
        ${chk("bench","Weight bench", eq.bench)}
        ${chk("kettlebell","Kettlebell", eq.kettlebell)}
        ${chk("bands","Resistance bands", eq.bands)}
        ${loc==="gym" ? chk("barbell","Barbell & plates", eq.barbell!==false) : ""}
      </div>`;
  }
  const canNext = q.type==="form" || q.type==="equip" || onbAnswers[q.id]!==undefined;
  return `<div class="onb">
    <div class="onb-top">
      <button class="round-btn" style="width:40px;height:40px" data-act="onb-back">${svg('back')}</button>
      <span class="eyebrow">System Calibration</span>
      <span class="faint" style="font-family:var(--font-hud)">${step}/${Q.length}</span>
    </div>
    <div class="onb-progress"><i style="width:${pct}%"></i></div>
    <div class="onb-body">
      <div class="onb-q">${q.q}</div>
      <div class="onb-sub">${q.sub}</div>
      ${body}
    </div>
    <div class="onb-foot">
      <button class="btn btn-primary" data-act="onb-next" ${canNext?'':'disabled'}>${qi===Q.length-1?'Awaken':'Continue'}</button>
    </div>
  </div>`;
}
function onbAwaken(){
  return `<div class="awaken">
    <div class="badge-lg">
      <div class="pulse-ring"></div><div class="pulse-ring" style="animation-delay:1.1s"></div>
      <div class="rank-badge" style="width:100px;height:112px;font-size:34px">E</div>
    </div>
    <div class="eyebrow">Notification</div>
    <h1>YOUR<br><span class="accent">AWAKENING</span><br>STARTS HERE</h1>
    <div class="noti-window" style="max-width:340px;margin:16px auto 22px;text-align:left">
      <div class="noti-head"><span class="bang">!</span><span class="htxt">NOTIFICATION</span></div>
      <div class="noti-line"><span class="box">${svg('check')}</span><div>[You have acquired the qualifications to be a <span class="accent">Player</span>.]</div></div>
      <div class="noti-line"><span class="box">${svg('check')}</span><div>[Will you accept?]</div></div>
    </div>
    <button class="btn btn-primary" style="max-width:260px" data-act="onb-begin">${svg('bolt')} Accept &amp; Begin</button>
  </div>`;
}
function onbComplete(){
  return `<div class="awaken">
    <div class="badge-lg"><div class="pulse-ring"></div><div class="rank-badge" style="width:100px;height:112px;font-size:34px">E</div></div>
    <div class="eyebrow">Player Registered</div>
    <h1 style="font-size:30px">WELCOME,<br><span class="accent">${escapeHtml(S.profile.name.toUpperCase())}</span></h1>
    <p class="muted" style="max-width:300px;margin:14px auto 22px">Your personal training arc has been generated by the System. Your first Daily Quest awaits.</p>
    <button class="btn btn-primary" style="max-width:260px" data-act="onb-finish">Enter the System</button>
  </div>`;
}

/* ============================================================
   HOME / QUEST
   ============================================================ */
/* ---------- the 3D stage (js/stage.js). Without WebGL every screen works as before. ---------- */
const RANK_HEX = {E:"#8a97ad",D:"#7fb0c9",C:"#41c7b7",B:"#ffcf5a",A:"#5be08a",S:"#7aa8ff",SS:"#63e6ff",SSS:"#ff5a6e"};
const has3D = () => !!(window.Stage && window.Stage.ok);
function hunterOpts(x){ const rk=rankFor(S.level).r; return {stats:S.stats, rank:rk, sex:S.profile.sex, colour:RANK_HEX[rk], ...x}; }
function gateHp(){ const tot=session.ex.reduce((a,e)=>a+e.target,0), got=session.ex.reduce((a,e)=>a+progressN(e),0); return tot?Math.max(0,1-got/tot):1; }
function mountStage(){
  if(!has3D()) return;
  const el=$("[data-stage]"); if(!el){ Stage.unmount(); return; }
  Stage.snd.on = !!S.settings.sound;
  const m=el.dataset.stage;
  if(m==="fight") Stage.mount(el,"fight",hunterOpts({boss:S.gate.boss, hp:gateHp(), onHit:popHit, onKill:()=>{ const b=$("#boss-bar"); b&&b.classList.add("down"); }}));
  else if(m==="train") Stage.mount(el,"train",hunterOpts({ex:Stage.exKey(session.ex[session.idx].name)}));
  else Stage.mount(el,"idle",hunterOpts(m==="hero"?{off:.17,d:4.1,y:.95}:{d:4.3,y:.95}));
  const p=$("[data-portrait]"); if(p && !p.dataset.done){ p.dataset.done=1; Stage.portrait(p.dataset.portrait).then(u=>{ p.style.backgroundImage=`url(${u})`; p.classList.add("in"); }); }
}
addEventListener("stage-ready",()=>{ if(S.onboarded) render(); });
function popHit(n){ const el=$("[data-stage]"); if(!el) return; const d=document.createElement("span"); d.className="hit-pop"; d.textContent="−"+n; d.style.left=(50+Math.random()*18)+"%"; el.append(d); setTimeout(()=>d.remove(),800); }
/* a logged repetition moves the hunter */
function stageRep(n){
  if(!has3D() || !session || n<=0) return;
  if(session.source==="gate"){ const h=gateHp(); Stage.rep(n,h); const b=$("#boss-bar"); if(b){ b.querySelector("i").style.width=(h*100)+"%"; b.querySelector("b").textContent=Math.ceil(h*100)+"%"; } }
  else Stage.rep(n);
}

/* ---------- camera counter ---------- */
let camN = 0, wake = null;
const canCam = ex => ex.unit!=="km" && ex.unit!=="sec" && !!navigator.mediaDevices;
const CAM_HINT = {"push-up":"Phone on the floor in front of you, screen up at your face.","sit-up":"Phone at your side, so your upper body is in the picture.","pull-up":"Phone below the bar, leaning, so your head is in the picture."};
function say(t){ if(!S.settings.sound || !window.speechSynthesis) return; try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang="en-US"; u.rate=1.25; speechSynthesis.speak(u); }catch(e){} }
function camBtn(ex){ return canCam(ex) ? `<button class="cam-btn" data-act="cam">${svg('camera')} Count with camera</button>` : ""; }
function camBox(){ return `<div class="rc" id="rc"><div class="rc-num" id="rc-num"></div><div class="rc-msg" id="rc-msg"></div><div class="rc-track"><i id="rc-dot"></i></div><button class="rc-x" data-act="cam-off" aria-label="Stop camera">${svg('x')}</button></div>`; }
async function camOn(){
  const ex=session.ex[session.idx]; camN=0; session.cam=true; render(); $("#rc")?.scrollIntoView({block:"center"});
  try{ wake = await navigator.wakeLock?.request("screen"); }catch(e){}
  try{
    await RepCam.open($("#rc"),{
      rep:n=>{ camN++; if(ex.type==="sets"){ const i=$("#set-r"); if(i) i.value=camN; ex._lastR=camN; stageRep(session.source==="gate"?0:1); beep(); } else { addReps(1); beep("good"); } const b=$("#rc-num"); if(b) b.textContent=camN; say(String(ex.type==="sets"?camN:ex.done)); },
      state:(ev,k)=>{ const m=$("#rc-msg"), d=$("#rc-dot"), box=$("#rc"); if(!m) return;
        if(ev==="ready"){ say("Go"); beep("good"); } if(ev==="short") say("Deeper");
        box.dataset.s=k.state; const hint=CAM_HINT[window.Stage&&Stage.exKey?Stage.exKey(ex.name):""]||"Step back until your whole body is in the picture.";
        m.textContent = k.state==="move"?`${hint} Then hold the start position.` : k.state==="hold"?"Hold still" : ev==="short"?"Not deep enough, that one did not count" : k.n?"":"Go. The first repetition teaches me your range.";
        if(ev==="short"){ m.dataset.keep=Date.now(); } else if(m.dataset.keep && Date.now()-m.dataset.keep<1400){ m.textContent="Not deep enough, that one did not count"; }
        d.style.transform=`scaleX(${k.state==="hold"?k.hold:k.state==="count"?clamp(k.s,0,1):0})`; },
      end:()=>camOff()
    });
  }catch(e){ camOff(); toast("No Camera", !window.isSecureContext?"The camera only works on the https page or the installed app.":e.name==="NotAllowedError"?"Camera access was refused. Allow it in the browser, or tap to count.":"No camera found on this device. Tap to count.","warn",5200); }
}
function camOff(){ window.RepCam&&RepCam.close(); try{ wake&&wake.release(); }catch(e){} wake=null; if(session){ session.cam=false; if(subview&&subview.name==="logger") render(); } }

/* Quest tab: the hunter stands in the header */
function heroStage(){
  if(!has3D()) return statusStrip();
  const rk=rankFor(S.level), need=xpToNext(S.level), pct=Math.round(S.xp/need*100);
  return `<div class="topbar"><div class="brand"><span class="logo">${svg('bolt')}</span> LEVEL UP</div>
    <div class="hp-mini"><span class="streak-pill">${svg('flame')} ${S.streak}</span></div></div>
  <div class="stage hero" data-stage="hero" style="--rc:${rk.color}">
    <div class="hero-txt"><div class="hero-rank">${rk.r}</div><div class="hero-lvl"><small>LEVEL</small>${S.level}</div><div class="hero-day">Day ${S.day}</div></div>
  </div>
  <div class="hero-xp"><div class="lbl"><span>XP</span><span>${pretty(S.xp)} / ${pretty(need)}</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>`;
}

function statusStrip(){
  const rk = rankFor(S.level);
  const need = xpToNext(S.level);
  const pct = Math.round(S.xp/need*100);
  return `
  <div class="topbar">
    <div class="brand"><span class="logo">${svg('bolt')}</span> LEVEL UP</div>
    <div class="hp-mini">
      <span class="streak-pill">${svg('flame')} ${S.streak}</span>
    </div>
  </div>
  <div class="level-hero">
    <div class="rank-badge" style="border-color:${rk.color};color:#fff">${rk.r}</div>
    <div class="lvl-info">
      <div class="lvl-num">LVL <span>${S.level}</span></div>
      <div class="day">Day ${S.day} · ${rk.r}-Rank Hunter</div>
      <div class="xp-row">
        <div class="lbl"><span>XP</span><span>${pretty(S.xp)} / ${pretty(need)}</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
      </div>
    </div>
  </div>`;
}

function renderHome(){
  ensureDailyQuest();
  const dq = S.dailyQuest;
  const totalT = dq.ex.reduce((a,e)=>a+e.target,0);
  const totalD = dq.ex.reduce((a,e)=>a+progressN(e),0);
  const qpct = Math.round(totalD/totalT*100);
  const remaining = timeLeft(dq.deadline);
  const rk = rankFor(S.level);
  return `<div>${heroStage()}
    <div class="screen" style="padding-top:6px">
      <div class="section-title">Daily Quest</div>
      <div class="noti-window">
        <div class="noti-head"><span class="bang">!</span><span class="htxt">NOTIFICATION</span></div>
        <div class="noti-line"><span class="box">${svg('check')}</span>
          <div>[Daily Quest: <span class="accent">${dq.title}</span> has arrived.]</div></div>
        ${dq.ex.map(e=>{
          const pn = progressN(e), done = pn>=e.target;
          const suffix = e.type==='sets'
            ? `sets${e.weighted&&e.pw?` @ ${e.pw}kg`:''}`
            : e.unit;
          return `<div class="noti-line ${done?'done':''}"><span class="box">${svg('check')}</span>
            <div>${e.name} <b>[${pn}/${e.target}]</b> ${suffix}</div></div>`;
        }).join("")}
        <div style="margin:12px 4px 0" class="bar"><i style="width:${qpct}%"></i></div>
        <div class="warn-note">${svg('clock')}
          <div><b>WARNING</b> — Failure to complete the quest before reset incurs a penalty.
          <div class="timer" style="margin-top:4px;color:var(--warn)">${remaining}</div></div></div>
      </div>
      ${dq.completed
        ? `<button class="btn" style="margin-top:16px" disabled>${svg('check')} Quest Complete</button>`
        : `<button class="btn btn-primary" style="margin-top:16px" data-act="start-quest">Start Quest</button>`}

      ${renderGateCard()}

      ${backupDue()?`<div class="sys-window backup-nag" style="margin-top:16px">
        <div class="sys-head"><span class="dot">!</span> Save File</div>
        <p style="margin:8px 0 10px;color:var(--glow);font-family:var(--font-hud)">"Your progress lives only on this device. ${S.lastBackup?'Last backup '+Math.floor((Date.now()-S.lastBackup)/864e5)+' days ago.':'It has never been backed up.'}"</p>
        <button class="btn btn-ghost btn-sm" data-act="export-save">${svg('share')} Back up now</button>
      </div>`:''}

      <div class="section-title">Today's Rewards</div>
      <div class="stat-grid">
        <div class="stat-tile accent"><div class="k">XP Earned Today</div><div class="v">+${pretty(S.today?.xp||0)}</div></div>
        <div class="stat-tile"><div class="k">Streak</div><div class="v">${S.streak} <small>days</small></div></div>
        <div class="stat-tile"><div class="k">Current Rank</div><div class="v" style="color:${rk.color}">${rk.r}</div></div>
        <div class="stat-tile"><div class="k">Total Workouts</div><div class="v">${S.totals.workouts}</div></div>
      </div>

      ${renderCustomList()}

      <div class="section-title">Active Plan</div>
      ${miniPlanCard(PLANS.find(p=>p.id===S.activePlan))}
    </div>
  </div>`;
}
function renderCustomList(){
  const list = S.customQuests||[];
  return `<div class="section-title">My Quests
      <button class="btn btn-sm btn-ghost" style="margin-left:auto;width:auto" data-act="new-custom">${svg('plus')} New</button></div>
    ${list.length ? list.map(q=>`
      <div class="custom-card">
        <div class="cc-info">
          <div class="cc-name">${escapeHtml(q.name)}</div>
          <div class="cc-sub">${q.ex.map(e=>escapeHtml(e.name)).join(' · ')}</div>
        </div>
        <button class="btn btn-primary btn-sm" style="width:auto" data-act="start-custom" data-id="${q.id}">Start</button>
        <button class="round-btn" style="width:40px;height:40px;flex:none" data-act="del-custom" data-id="${q.id}">${svg('x')}</button>
      </div>`).join("")
    : `<div class="empty">No custom quests yet. Tap <b>New</b> to build your own objective.</div>`}`;
}
function miniPlanCard(p){
  if(!p) return "";
  return `<div class="plan-card wide" data-act="open-plan" data-plan="${p.id}" style="min-height:130px">
    <div class="art" style="${p.art}"></div>
    <span class="plan-badge">Active · ${p.rank}</span>
    <div class="pc-body">
      <div class="pc-name">${p.name}</div>
      <div class="pc-desc">${p.desc}</div>
      <div class="pc-tags">${p.tags.map(t=>`<span class="chip">${t}</span>`).join("")}</div>
    </div></div>`;
}

/* ============================================================
   TRAINING
   ============================================================ */
function renderTraining(){
  return `<div>${statusStrip()}
    <div class="screen" style="padding-top:6px">
      <div class="section-title">Training Programs</div>
      <p class="muted" style="margin:-4px 0 14px;font-size:13.5px">Choose your arc. The System adapts each routine to your gear and rank.</p>
      <div class="plan-grid">
        ${PLANS.map(p=>`
          <div class="plan-card ${p.id===S.activePlan?'active-plan':''}" data-act="open-plan" data-plan="${p.id}">
            <div class="art" style="${p.art}"></div>
            ${p.id===S.activePlan?'<span class="plan-badge">Active</span>':`<span class="plan-badge" style="background:rgba(20,34,60,.85);color:var(--ink-dim)">${p.rank}</span>`}
            <div class="pc-body">
              <div class="pc-name">${p.name}</div>
              <div class="pc-desc">${p.desc}</div>
            </div>
          </div>`).join("")}
      </div>
    </div></div>`;
}

function renderPlanDetail(){
  const p = PLANS.find(x=>x.id===subview.plan);
  if(!p) return renderTraining();
  return `<div class="screen">
    <div class="onb-top" style="margin-bottom:12px">
      <button class="round-btn" style="width:40px;height:40px" data-act="sub-back">${svg('back')}</button>
      <span class="eyebrow">Program</span><span style="width:40px"></span>
    </div>
    <div class="plan-card" style="min-height:170px;margin-bottom:8px">
      <div class="art" style="${p.art}"></div>
      <span class="plan-badge" style="background:rgba(20,34,60,.85);color:var(--ink)">${p.rank}-Rank</span>
      <div class="pc-body"><div class="pc-name" style="font-size:22px">${p.name}</div>
        <div class="pc-tags">${p.tags.map(t=>`<span class="chip">${t}</span>`).join("")}</div></div>
    </div>
    <p class="muted" style="font-size:14px">${p.desc}</p>
    ${p.id!==S.activePlan?`<button class="btn btn-ghost" data-act="set-active" data-plan="${p.id}">Set as Active Plan</button>`:`<div class="points-pill" style="margin:6px 0">${svg('check')} Active Plan</div>`}
    ${p.days.map((d,di)=>`
      <div class="day-block">
        <div class="day-head"><span>${d.name}</span><span class="dtag">${d.tag}</span></div>
        ${d.ex.map(e=>{
          let es;
          if(e.type==='sets'){
            const w = isWeighted(e.name) ? prescribeWeight(e.name) : 0;
            es = `${e.target} × ${e.reps||''}${w?` · ${w}kg`:(isWeighted(e.name)?'':' · BW')}`;
          } else es = `${e.target} ${e.unit}`;
          return `<div class="ex-row"><span class="en">${e.name}</span><span class="es">${es}</span></div>`;
        }).join("")}
        <div style="padding:12px 15px"><button class="btn btn-primary btn-sm" style="width:100%" data-act="start-session" data-plan="${p.id}" data-day="${di}">${svg('bolt')} Start ${d.name}</button></div>
      </div>`).join("")}
    <div class="spacer"></div>
  </div>`;
}

/* ============================================================
   LOGGER / ACTIVE SESSION
   ============================================================ */
// session shape: {title, source:'quest'|'plan'|'custom', ex:[...], idx}
let session = null;

/* ---------- Custom quest builder ---------- */
let draft = null;
function newDraft(){ draft = { name:"", ex:[{name:"", type:"count", target:50, reps:8}] }; }
function readDraft(){
  if(!draft) return;
  const nm=$("#cb-name"); if(nm) draft.name=nm.value;
  draft.ex.forEach((ex,i)=>{
    const n=$("#cb-n-"+i), ty=$("#cb-t-"+i), tg=$("#cb-g-"+i), rp=$("#cb-r-"+i);
    if(n) ex.name=n.value;
    if(ty) ex.type=ty.value;
    if(tg) ex.target=Math.max(1, parseInt(tg.value)||1);
    if(rp) ex.reps=Math.max(1, parseInt(rp.value)||8);
  });
}
function renderCustomBuilder(){
  if(!draft) newDraft();
  return `<div class="screen">
    <div class="onb-top" style="margin-bottom:12px">
      <button class="round-btn" style="width:40px;height:40px" data-act="cb-back">${svg('back')}</button>
      <span class="eyebrow">Custom Quest</span><span style="width:40px"></span>
    </div>
    <div class="onb-q" style="font-size:22px">Forge a Quest</div>
    <p class="muted" style="margin:2px 0 16px;font-size:13.5px">Build your own objective — add exercises and targets, then start it any time. Known lifts get a prescribed weight automatically.</p>
    <div class="field"><label>Quest name</label><input id="cb-name" type="text" maxlength="28" value="${escapeHtml(draft.name)}" placeholder="e.g. Shadow Cardio"></div>
    ${draft.ex.map((ex,i)=>`
      <div class="cb-ex">
        <div class="cb-ex-head"><span>Exercise ${i+1}</span>${draft.ex.length>1?`<button class="link" data-act="cb-del" data-i="${i}">Remove</button>`:''}</div>
        <div class="field"><input id="cb-n-${i}" type="text" maxlength="24" value="${escapeHtml(ex.name)}" placeholder="Exercise name (e.g. Push-Up)"></div>
        <div class="two-col">
          <div class="field"><label>Type</label><select id="cb-t-${i}">
            <option value="count" ${ex.type==='count'?'selected':''}>Reps</option>
            <option value="sets" ${ex.type==='sets'?'selected':''}>Sets</option></select></div>
          <div class="field"><label>${ex.type==='sets'?'Number of sets':'Target reps'}</label>
            <input id="cb-g-${i}" type="number" inputmode="numeric" value="${ex.target}" min="1"></div>
        </div>
        ${ex.type==='sets'?`<div class="field"><label>Reps per set</label><input id="cb-r-${i}" type="number" inputmode="numeric" value="${ex.reps||8}" min="1"></div>`:''}
      </div>`).join("")}
    <button class="btn btn-ghost" data-act="cb-add">${svg('plus')} Add exercise</button>
    <button class="btn btn-primary" style="margin-top:12px" data-act="cb-save">${svg('check')} Save Quest</button>
    <div class="spacer"></div>
  </div>`;
}
function saveDraft(){
  readDraft();
  const name = (draft.name||"").trim() || "Custom Quest";
  const ex = draft.ex.filter(e=>e.name.trim() && e.target>0).map(e=>({
    name:e.name.trim(), type:e.type, target:e.target,
    unit: e.type==='count'?'reps':'sets',
    reps: e.type==='sets'? String(e.reps||8) : undefined
  }));
  if(!ex.length){ toast("Add an exercise","Give at least one exercise a name and target.","warn"); return; }
  S.customQuests = S.customQuests||[];
  S.customQuests.unshift({ id:"cq"+Date.now(), name, ex });
  save(); draft=null; subview=null; currentTab="home"; render();
  toast("Quest Forged", name, "good");
}

const cloneEx = e => JSON.parse(JSON.stringify(e));
function startQuestSession(){
  ensureDailyQuest();
  const dq = S.dailyQuest;
  session = { title: dq.title, source:"quest", ex: dq.ex.map(cloneEx), idx:0 };
  openSub({name:"logger"});
}
function startPlanSession(planId, dayIdx){
  const p = PLANS.find(x=>x.id===planId); if(!p) return;
  const d = p.days[dayIdx];
  session = { title:`${p.name} · ${d.name}`, source:"plan", planId, ex: d.ex.map(makeEx), idx:0 };
  S.startedPlans[planId]=true;
  openSub({name:"logger"});
}
function startCustomSession(id){
  const q = (S.customQuests||[]).find(x=>x.id===id); if(!q) return;
  session = { title:q.name, source:"custom", customId:id, ex:q.ex.map(makeEx), idx:0 };
  openSub({name:"logger"});
}

function renderLogger(){
  if(!session) return renderHome();
  const ex = session.ex[session.idx];
  const cleared = isCleared(ex);
  const allCleared = session.ex.every(isCleared);
  return `<div class="logger">
    <div class="onb-top">
      <button class="round-btn" style="width:40px;height:40px" data-act="logger-exit">${svg('back')}</button>
      <span class="eyebrow">Quest Active</span>
      <button class="round-btn" style="width:40px;height:40px" data-act="logger-exit">${svg('x')}</button>
    </div>
    <div class="center" style="margin:6px 0 2px">
      <div style="font-family:var(--font-hud);font-weight:700;color:var(--glow);letter-spacing:.05em">${session.title}</div>
    </div>
    <div class="ex-nav">
      ${session.ex.map((e,i)=>`<button class="ex-pill ${i===session.idx?'on':''} ${isCleared(e)?'cleared':''}" data-act="ex-select" data-i="${i}">${isCleared(e)?'✓ ':''}${e.name}</button>`).join("")}
    </div>
    ${has3D() ? (session.source==="gate"
      ? `<div class="stage fight" data-stage="fight"><div class="boss-bar" id="boss-bar"><div><span>${escapeHtml(S.gate.boss)}</span><b>${Math.ceil(gateHp()*100)}%</b></div><em><i style="width:${gateHp()*100}%"></i></em></div></div>`
      : `<div class="stage train" data-stage="train"></div>`) : ""}
    ${ex.type==='count'?renderCounter(ex):renderSets(ex)}
    <div class="divider"></div>
    <div class="btn-row">
      ${session.idx>0?`<button class="btn btn-ghost" data-act="ex-prev">Prev</button>`:''}
      ${session.idx<session.ex.length-1?`<button class="btn btn-ghost" data-act="ex-next">Next Exercise</button>`:''}
    </div>
    <button class="btn ${allCleared?'btn-primary':''}" style="margin-top:12px" data-act="finish-session">
      ${allCleared?svg('check')+' Complete Quest':'Finish Early'}
    </button>
  </div>`;
}
function renderCounter(ex){
  const cleared = ex.done>=ex.target;
  const pct = clamp(Math.round(ex.done/ex.target*100),0,100);
  return `<div class="rep-counter">
    <div class="big" id="rep-big"><span>${ex.done}</span> / ${ex.target}</div>
    <div class="tgt">${ex.name.toUpperCase()} · ${ex.unit}</div>
    <div class="bar" style="max-width:240px;margin:14px auto 0"><i id="rep-bar" style="width:${pct}%"></i></div>
    ${session.cam?camBox():`<button class="tap-btn" data-act="tap" id="tap-btn">${cleared?'DONE':'+'+ex.step}<br><span style="font-size:12px;font-weight:600;opacity:.8">${cleared?'✓ cleared':'TAP'}</span></button>`}
    <div class="step-row">
      <button class="round-btn" data-act="rep-minus">−${ex.step}</button>
      <button class="round-btn" data-act="rep-plus5">+5</button>
      <button class="round-btn" data-act="rep-plus10">+10</button>
      <button class="round-btn" data-act="rep-max">MAX</button>
    </div>
    ${session.cam?"":camBtn(ex)}
  </div>`;
}
function renderSets(ex){
  const done = ex.sets.length;
  const cleared = done>=ex.target;
  const pw = ex.pw||0, pr = ex.pr || (ex.reps?repsFrom(ex.reps):8);
  const wVal = (ex._lastW!=null?ex._lastW:(pw||""));
  const rVal = (ex._lastR!=null?ex._lastR:pr);
  const presc = ex.weighted
    ? `${pw?pw+' kg':'add weight'} × ${pr} reps`
    : `Bodyweight × ${pr} reps`;
  return `<div class="log-ex">
    <div class="center" style="margin:6px 0">
      <div class="rep-counter" style="padding:8px">
        <div class="big"><span>${done}</span> / ${ex.target}</div>
        <div class="tgt">${ex.name.toUpperCase()} · SETS</div>
      </div>
    </div>
    ${session.cam?camBox():""}
    <div class="presc-row">${svg('bolt')} System prescribes: <b>${presc}</b></div>
    <div class="entry-row">
      ${ex.weighted?`<div class="field"><label>Weight (kg)</label><input id="set-w" type="number" inputmode="decimal" value="${wVal}" placeholder="${pw||0}"></div>`:``}
      <div class="field"><label>Reps done</label><input id="set-r" type="number" inputmode="numeric" value="${rVal}" placeholder="${pr}"></div>
    </div>
    <button class="btn ${cleared?'':'btn-primary'}" data-act="log-set">${cleared?'Add Extra Set':svg('check')+' Complete Set'}</button>
    ${session.cam?"":camBtn(ex)}
    <div class="set-list">
      ${ex.sets.map((s,i)=>`<div class="set-chip"><span class="sx">Set ${i+1}</span><span>${s.w?s.w+' kg × ':''}${s.r} reps</span><span class="faint">${Math.round(s.w*s.r)||s.r} vol</span></div>`).join("")}
    </div>
  </div>`;
}
function isCleared(ex){ return ex.type==='count' ? ex.done>=ex.target : ex.sets.length>=ex.target; }

/* live-patch the counter without full re-render (keeps tap snappy) */
function patchCounter(){
  const ex = session.ex[session.idx];
  const big = $("#rep-big"); if(big) big.innerHTML = `<span>${ex.done}</span> / ${ex.target}`;
  const bar = $("#rep-bar"); if(bar) bar.style.width = clamp(Math.round(ex.done/ex.target*100),0,100)+"%";
  const tap = $("#tap-btn");
  if(tap && ex.done>=ex.target) tap.innerHTML = `DONE<br><span style="font-size:12px;font-weight:600;opacity:.8">✓ cleared</span>`;
  // refresh the pill cleared state
  const pill = $$(".ex-pill")[session.idx];
  if(pill && ex.done>=ex.target && !pill.classList.contains("cleared")){ pill.classList.add("cleared"); pill.textContent="✓ "+ex.name; }
}

function addReps(n){
  const ex = session.ex[session.idx];
  const before = ex.done;
  ex.done = clamp(ex.done + n, 0, ex.target + (ex.unit==='reps'?200:50));
  const gained = Math.max(0, Math.min(ex.done,ex.target) - Math.min(before,ex.target));
  if(gained>0 && n>0) accrueWork(ex.name, gained, 0);
  if(ex.done>before) stageRep(ex.unit==='reps'?ex.done-before:1);
  const wasCleared = before>=ex.target, nowCleared = ex.done>=ex.target;
  patchCounter();
  if(nowCleared && !wasCleared){
    toast("Objective Cleared", `${ex.name}: ${ex.target} ${ex.unit} complete.`, "good");
    postProgress();
  }
}

function logSet(){
  const ex = session.ex[session.idx];
  const w = parseFloat($("#set-w")?.value)||0;
  const r = parseInt($("#set-r")?.value)||0;
  if(r<=0){ toast("Invalid Set","Enter the reps you completed.","warn"); return; }
  ex.sets.push({w,r}); ex._lastW=w; ex._lastR=r;
  accrueWork(ex.name, r, w*r); camN=0; setTimeout(()=>stageRep(session&&session.source==='gate'?r:Math.min(r,6)),60);
  // PR check
  const key = ex.name;
  S.prs = S.prs||{};
  if(w>0 && (!S.prs[key] || w>S.prs[key])){ S.prs[key]=w; toast("New Personal Record!",`${ex.name}: ${w} kg`, "good"); }
  const cleared = ex.sets.length>=ex.target;
  save();
  render(); // sets view re-render is fine
  if(cleared){ toast("Objective Cleared", `${ex.name}: ${ex.target} sets done.`, "good"); postProgress(); }
}

/* accrue reps/volume/xp incrementally as user logs */
function accrueWork(name, reps, volume){
  S.totals.reps += reps;
  S.totals.volume += Math.round(volume);
  S.exReps[name] = (S.exReps[name]||0) + reps;
  grantStatFromExercise(name, reps);
  S.today = S.today || {date:todayStr(), xp:0, reps:0};
  if(S.today.date!==todayStr()) S.today={date:todayStr(),xp:0,reps:0};
  S.today.reps = (S.today.reps||0) + reps;
  save();
}

function postProgress(){
  const un = checkAchievements();
  un.slice(0,2).forEach(a=>toast("Achievement Unlocked", a.name, "good"));
  if(un.length>2) toast("Achievements Unlocked", `And ${un.length-2} more. See them on your Player page.`, "good");
  save();
}

function finishSession(){
  const totalReps = session.ex.reduce((a,e)=> a + (e.type==='count'? Math.min(e.done,e.target) : e.sets.reduce((x,s)=>x+s.r,0)), 0);
  const allCleared = session.ex.every(isCleared);
  // XP: base per rep + completion bonus
  let xp = Math.round(totalReps*1.2);
  if(allCleared) xp += 60;
  const before = S.level;
  S.totals.workouts += 1;
  if(session.source==="quest"){
    S.dailyQuest.ex = session.ex.map(cloneEx);   // persist full progress (reps + sets)
    S.totals.quests += 1;
    if(allCleared){
      S.totals.clears += 1; S.dailyQuest.completed = true;
      S.streak += 1;
      S.planDayIndex = (S.planDayIndex||0) + 1;   // next training day becomes tomorrow's quest
    }
  } else if(session.source==="custom" && allCleared){
    S.totals.quests += 1; S.totals.clears += 1;
  }
  // best single-session count per exercise (the Gate scales from this)
  S.best = S.best || {};
  session.ex.forEach(e=>{ if(e.type==='count' && e.done>(S.best[e.name]||0)) S.best[e.name]=e.done; });
  let gateGrade = null;
  if(session.source==="gate"){
    const g = ensureGate();
    const tot = session.ex.reduce((a,e)=>a+e.target,0), got = session.ex.reduce((a,e)=>a+progressN(e),0);
    const secs = Math.round((Date.now()-(session.started||Date.now()))/1000);
    gateGrade = gradeFor(tot?got/tot:0, secs, g.par);
    g.tries = (g.tries||0)+1;
    const better = !g.best || GRADES.indexOf(gateGrade) < GRADES.indexOf(g.best);
    if(better){
      // only the improvement over the old grade pays out, so re-entering can't farm XP
      const mult = 1 + GRADES.slice().reverse().indexOf(g.rank)*0.25;
      xp += Math.round((GRADE_XP[gateGrade] - (g.best?GRADE_XP[g.best]:0)) * mult);
      g.best = gateGrade;
      S.gateLog = (S.gateLog||[]).filter(h=>h.week!==g.week);
      S.gateLog.push({week:g.week, boss:g.boss, rank:g.rank, grade:gateGrade, secs});
      if(S.gateLog.length>52) S.gateLog = S.gateLog.slice(-52);
    }
    S.totals.gates = (S.totals.gates||0) + (allCleared?1:0);
  }
  const res = addXP(xp);
  S.today = S.today||{date:todayStr(),xp:0};
  if(S.today.date!==todayStr()) S.today={date:todayStr(),xp:0};
  S.today.xp += res.amount;
  const statGain = res.levelsGained.length*1;
  postProgress();
  save();
  // result screen
  subview = {name:"result", xp:res.amount, reps:totalReps, allCleared, from:before, to:S.level, levels:res.levelsGained, statGain, gate:gateGrade};
  render();
  if(res.levelsGained.length){ setTimeout(()=>levelUpOverlay(before, S.level, statGain), 400); }
}

function renderResult(){
  const r = subview;
  const rk = rankFor(S.level);
  return `<div class="logger">
    <div class="center" style="margin-top:14px">
      <div class="eyebrow">${r.allCleared?'Quest Complete':'Session Logged'}</div>
      <div style="font-family:var(--font-display);font-weight:900;font-size:30px;margin-top:4px">${r.allCleared?'FULL CLEAR':'GOOD WORK'}</div>
      ${r.gate?`<div class="gate-result g-${r.gate}"><span>GATE GRADE</span><b>${r.gate}</b></div>`:''}
    </div>
    <div class="reward-grid">
      <div class="reward-tile"><div class="rv">+${pretty(r.xp)}</div><div class="rk">XP Gained</div></div>
      <div class="reward-tile"><div class="rv">${pretty(r.reps)}</div><div class="rk">Reps Logged</div></div>
      <div class="reward-tile"><div class="rv" style="color:${rk.color}">${rk.r}</div><div class="rk">Rank</div></div>
      <div class="reward-tile"><div class="rv">${r.levels.length?'+'+r.levels.length:'—'}</div><div class="rk">Levels ${r.levels.length?'Gained':''}</div></div>
    </div>
    ${r.statGain?`<div class="points-pill" style="margin:0 auto 14px;display:flex;width:max-content">${svg('plus')} ${r.statGain} stat points to allocate</div>`:''}
    <div class="sys-window" style="margin-bottom:14px">
      <div class="sys-head"><span class="dot">i</span> System Message</div>
      <p style="margin:10px 0 0;color:var(--glow);font-family:var(--font-hud)">${r.allCleared?r.gate?'"The gate is closed. The boss will not return this week."':'"You have cleared the Daily Quest. The penalty zone has been avoided. Keep leveling up."':'"Progress recorded. Complete every objective to clear the quest and grow your streak."'}</p>
    </div>
    <div class="btn-row">
      <button class="btn btn-ghost" data-act="share-result">${svg('share')} Share</button>
      <button class="btn btn-primary" data-act="result-done">Continue</button>
    </div>
  </div>`;
}

/* ============================================================
   STATS / NUTRITION
   ============================================================ */
function renderStats(){
  if(!S.nutrition) S.nutrition = computeNutrition();
  S.nutritionViewed = true;
  const n = S.nutrition;
  const p = S.profile;
  return `<div>${statusStrip()}
    <div class="screen" style="padding-top:6px">
      <div class="section-title">Nutrition Plan</div>
      <div class="cal-hero">
        <div style="font-size:24px">${svg('flame','')}</div>
        <div class="ck">Your Calorie Goal</div>
        <div class="cv">${pretty(n.calories)}</div>
        <div class="faint" style="font-family:var(--font-hud)">kcal per day · goal: ${goalLabel(p.goal)}</div>
      </div>
      <div class="macro-row">
        <div class="macro"><div class="mi">🥩</div><div class="mk">Protein</div><div class="mv">${n.protein}g</div></div>
        <div class="macro"><div class="mi">🍚</div><div class="mk">Carbs</div><div class="mv">${n.carbs}g</div></div>
        <div class="macro"><div class="mi">🥑</div><div class="mk">Fat</div><div class="mv">${n.fat}g</div></div>
      </div>

      <div class="section-title">Weight Target</div>
      <div class="panel">${weightChart(p.weight, p.goalWeight)}</div>

      <div class="section-title">Progression</div>
      <div class="stat-grid">
        <div class="stat-tile accent"><div class="k">Total XP</div><div class="v">${pretty(lifetimeXP())}</div></div>
        <div class="stat-tile"><div class="k">Total Reps</div><div class="v">${pretty(S.totals.reps)}</div></div>
        <div class="stat-tile"><div class="k">Total Volume</div><div class="v">${pretty(S.totals.volume)}<small> kg</small></div></div>
        <div class="stat-tile"><div class="k">Workouts</div><div class="v">${S.totals.workouts}</div></div>
      </div>

      <div class="section-title">Top Lifts</div>
      <div class="panel">${topLifts()}</div>
      <div class="spacer"></div>
    </div></div>`;
}
function goalLabel(g){ return {muscle:"Build Muscle",strength:"Strength",lose:"Lose Weight",maintain:"Maintain"}[g]||g; }
function lifetimeXP(){
  // xp already spent leveling + current
  let total = S.xp;
  for(let l=1;l<S.level;l++) total += xpToNext(l);
  return total;
}
function weightChart(cur, goal){
  const w=320,h=140,pad=24;
  const weeks=12;
  const pts=[];
  for(let i=0;i<=weeks;i++){ const t=i/weeks; const eased=t*t*(3-2*t); pts.push(cur+(goal-cur)*eased); }
  const min=Math.min(cur,goal)-2, max=Math.max(cur,goal)+2;
  const X=i=>pad+(w-2*pad)*(i/weeks);
  const Y=v=>h-pad-(h-2*pad)*((v-min)/(max-min));
  const line=pts.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ");
  const area=`${line} L${X(weeks)} ${h-pad} L${X(0)} ${h-pad} Z`;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a5a"/><stop offset="1" stop-color="#5be08a"/></linearGradient>
    <linearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82ff55"/><stop offset="1" stop-color="#3b82ff00"/></linearGradient></defs>
    <path d="${area}" fill="url(#wa)"/>
    <path d="${line}" fill="none" stroke="url(#wg)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="${X(0)}" cy="${Y(cur)}" r="4" fill="#ff8a5a"/>
    <circle cx="${X(weeks)}" cy="${Y(goal)}" r="4" fill="#5be08a"/>
    <text x="${X(0)}" y="${Y(cur)-10}" fill="#ffb08a" font-size="12" font-family="Rajdhani">${cur}kg</text>
    <text x="${X(weeks)}" y="${Y(goal)-10}" fill="#8af0b0" font-size="12" font-family="Rajdhani" text-anchor="end">${goal}kg</text>
  </svg>`;
}
function topLifts(){
  const entries = Object.entries(S.exReps||{}).sort((a,b)=>b[1]-a[1]).slice(0,5);
  if(!entries.length) return `<div class="empty">No lifts logged yet. Complete a quest to populate your stats.</div>`;
  const max = entries[0][1];
  return entries.map(([n,v])=>`
    <div style="margin:9px 0"><div style="display:flex;justify-content:space-between;font-family:var(--font-hud);font-size:13px;margin-bottom:5px"><span>${n}</span><span class="muted">${pretty(v)} reps</span></div>
    <div class="bar thin"><i style="width:${Math.round(v/max*100)}%"></i></div></div>`).join("");
}

/* ============================================================
   PROFILE / STATUS WINDOW
   ============================================================ */
function renderStatusWindow(){
  const rk = rankFor(S.level);
  const hp = hpFor(), mp = mpFor(), fat = fatigueFor(), ap = S.statPoints;
  return `<div class="status-window">
    <span class="cnr tl"></span><span class="cnr tr"></span><span class="cnr bl"></span><span class="cnr br"></span>
    <div class="sw-title">STATUS</div>
    ${has3D()?`<div class="stage status" data-stage="status"></div>`:""}
    <div class="sw-head">
      <div class="sw-level"><b>${S.level}</b><span>LEVEL</span></div>
      <div class="sw-jt">
        <div class="row"><i>Name</i><b>${escapeHtml(S.profile.name)}</b></div>
        <div class="row"><i>Job</i><b>${jobFor()}</b></div>
        <div class="row"><i>Title</i><b>${titleFor()}</b></div>
        <div class="row"><i>Rank</i><b style="color:${rk.color}">${rk.r}</b></div>
      </div>
    </div>
    <div class="sw-panel">
      <div class="sw-bar-row">
        <span class="sw-bico">${svg('cross')}<small>HP</small></span>
        <span class="sw-track hp"><i style="width:100%"></i></span>
        <span class="sw-val">${pretty(hp)}/${pretty(hp)}</span>
      </div>
      <div class="sw-bar-row">
        <span class="sw-bico">${svg('droplet')}<small>MP</small></span>
        <span class="sw-track mp"><i style="width:100%"></i></span>
        <span class="sw-val">${pretty(mp)}/${pretty(mp)}</span>
      </div>
      <div class="sw-fatigue">${svg('gear')} FATIGUE: <b>${fat}</b></div>
    </div>
    <div class="sw-panel">
      <div class="sw-stats">
        ${STATS.map(st=>`<div class="sw-stat">
          <span class="si">${svg(st.icon)}</span>
          <span class="sk">${st.k}:</span>
          <span class="sv">${S.stats[st.k]}</span>
          <button class="sp" data-act="alloc" data-stat="${st.k}" ${ap?'':'disabled'}>+</button>
        </div>`).join("")}
        <div class="sw-ap ${ap?'hot':''}"><small>Available Ability Points</small><b>${ap}</b></div>
      </div>
    </div>
  </div>`;
}

function renderProfile(){
  const rk = rankFor(S.level);
  const unlocked = ACH.filter(a=>S.achievements[a.id]).length;
  return `<div>${statusStrip()}
    <div class="screen" style="padding-top:6px">
      ${renderStatusWindow()}

      <div class="section-title">Rank Ladder</div>
      <div class="rank-ladder">
        ${RANKS.map(r=>{
          const reached=S.level>=r.min, cur=rankFor(S.level).r===r.r;
          return `<div class="rank-hex ${cur?'cur':reached?'reached':''}" style="${cur?`color:${r.color};border-color:${r.color}`:''}">${r.r}</div>`;
        }).join("")}
      </div>

      <div class="section-title">Progress Photos</div>
      <div class="photo-grid">
        ${S.photos.map((src,i)=>`<div class="photo-cell"><img src="${src}" alt=""><button class="del" data-act="del-photo" data-i="${i}">${svg('x')}</button></div>`).join("")}
        <button class="photo-add" data-act="add-photo">${svg('camera')}</button>
      </div>

      <div class="section-title">Achievements <span class="faint" style="margin-left:auto;font-family:var(--font-hud)">${unlocked}/${ACH.length}</span></div>
      <div class="ach-grid">
        ${ACH.map(a=>{
          const got=S.achievements[a.id];
          const label = got? a.name : (a.hidden?"Unknown":a.name);
          return `<div class="ach ${got?'unlocked':'locked'}">
            <div class="hex" ${got?`style="color:${rankFor(S.level).color}"`:''}>${got?svg(a.icon,''):'<span class="q">?</span>'}</div>
            <div class="name">${label}</div></div>`;
        }).join("")}
      </div>

      <div class="section-title">Settings</div>
      <div class="panel" style="padding:4px 16px">
        <div class="settings-row"><span>Sound effects</span><button class="switch ${S.settings.sound?'on':''}" data-act="toggle" data-k="sound"></button></div>
        <div class="settings-row" style="border:none"><span>System notifications</span><button class="switch ${S.settings.notifications?'on':''}" data-act="toggle" data-k="notifications"></button></div>
      </div>

      <div class="section-title">Save File</div>
      <div class="panel">
        <p class="muted" style="margin:0 0 12px;font-size:13px">Progress is stored on this device only. Export a save file and keep it in Drive, Files or your mail, so a cleared browser or a new phone loses nothing.</p>
        <div class="btn-row">
          <button class="btn btn-ghost" data-act="export-save">${svg('share')} Export save</button>
          <button class="btn btn-ghost" data-act="import-save">${svg('plus')} Load save</button>
        </div>
        <p class="faint" style="font-size:12px;margin:8px 2px 0">${S.lastBackup?'Last backup: '+new Date(S.lastBackup).toLocaleDateString():'No backup yet.'}</p>
      </div>

      <div class="section-title" style="color:var(--warn)">Test Tools</div>
      <div class="panel" style="border-color:rgba(255,181,71,.3)">
        <p class="muted" style="margin:0 0 12px;font-size:13px">This is a test build — reset your data any time.</p>
        <button class="btn btn-ghost" data-act="reset-progress">${svg('gear')} Reset Stats &amp; Quests</button>
        <p class="faint" style="font-size:12px;margin:8px 2px">Wipes level, XP, stats, streak, quests &amp; achievements. Keeps your profile &amp; plan.</p>
        <button class="btn btn-danger" style="margin-top:6px" data-act="reset">${svg('x')} Full Reset (re-onboard)</button>
        <p class="faint" style="font-size:12px;margin:8px 2px 2px">Erases everything and starts the awakening over.</p>
      </div>
      <div class="spacer"></div><div class="spacer"></div>
    </div></div>`;
}
function jobFor(){ const g=S.profile.goal; return {muscle:"Berserker",strength:"Tank",lose:"Assassin",maintain:"Ranger"}[g]||"Player"; }
function titleFor(){
  if(S.level>=99) return "Monarch";
  if(S.level>=70) return "Shadow Sovereign";
  if(S.level>=50) return "Elite Hunter";
  if(S.level>=20) return "Rising Hunter";
  if(S.streak>=7) return "The Relentless";
  return "The Awakened";
}

/* ============================================================
   SUBVIEW ROUTER
   ============================================================ */
function renderSubview(){
  switch(subview.name){
    case "plan": return renderPlanDetail();
    case "logger": return renderLogger();
    case "result": return renderResult();
    case "custom-builder": return renderCustomBuilder();
    default: return renderHome();
  }
}

/* ============================================================
   EVENT DELEGATION
   ============================================================ */
document.addEventListener("click", e=>{
  const t = e.target.closest("[data-act]");
  if(!t) return;
  const act = t.dataset.act;
  switch(act){
    /* onboarding */
    case "onb-begin": S.onbStep=1; save(); render(); break;
    case "onb-back":
      if(S.onbStep>0){ S.onbStep--; save(); render(); } break;
    case "onb-pick":
      onbAnswers[t.dataset.q] = coerce(t.dataset.val);
      applyAnswer(t.dataset.q, coerce(t.dataset.val));
      render(); break;
    case "onb-next": onbNext(); break;
    case "onb-finish": go("home"); break;
    case "eq-toggle": { readEquip(); const k=t.dataset.k; const eq=S.profile.equipment||(S.profile.equipment={}); eq[k]=!eq[k]; render(); break; }

    /* tabs */
    /* plans */
    case "open-plan": openSub({name:"plan", plan:t.dataset.plan}); break;
    case "sub-back": closeSub(); break;
    case "set-active": S.activePlan=t.dataset.plan; S.startedPlans[t.dataset.plan]=true; S.planDayIndex=0; ensureDailyQuest(true); save(); toast("Plan Updated","Daily Quest now follows this plan.","good"); render(); break;
    case "start-session": startPlanSession(t.dataset.plan, +t.dataset.day); break;

    /* quest */
    case "start-quest": startQuestSession(); break;
    case "start-gate": startGateSession(); break;
    case "export-save": exportSave(); break;
    case "import-save": importSave(); break;
    case "logger-exit": exitLogger(); break;
    case "cam": camOn(); break;
    case "cam-off": camOff(); break;
    case "ex-select": camOff(); session.idx=+t.dataset.i; render(); break;
    case "ex-prev": camOff(); session.idx=Math.max(0,session.idx-1); render(); break;
    case "ex-next": camOff(); session.idx=Math.min(session.ex.length-1,session.idx+1); render(); break;
    case "tap": { const ex=session.ex[session.idx]; addReps(ex.step||1); pulseTap(); break; }
    case "rep-minus": addReps(-(session.ex[session.idx].step||1)); break;
    case "rep-plus5": addReps(5); break;
    case "rep-plus10": addReps(10); break;
    case "rep-max": { const ex=session.ex[session.idx]; addReps(ex.target-ex.done); break; }
    case "log-set": logSet(); break;
    case "finish-session": camOff(); finishSession(); break;
    case "result-done": session=null; go("home"); break;
    case "share-result": doShare(); break;

    /* custom quests */
    case "new-custom": newDraft(); openSub({name:"custom-builder"}); break;
    case "cb-back": readDraft(); draft=null; closeSub(); break;
    case "cb-add": readDraft(); draft.ex.push({name:"",type:"count",target:30,reps:8}); render(); break;
    case "cb-del": readDraft(); draft.ex.splice(+t.dataset.i,1); render(); break;
    case "cb-save": saveDraft(); break;
    case "start-custom": startCustomSession(t.dataset.id); break;
    case "del-custom": S.customQuests=(S.customQuests||[]).filter(q=>q.id!==t.dataset.id); save(); render(); break;

    /* profile */
    case "alloc": allocStat(t.dataset.stat); break;
    case "add-photo": $("#photo-input").click(); break;
    case "del-photo": S.photos.splice(+t.dataset.i,1); save(); render(); break;
    case "toggle": S.settings[t.dataset.k]=!S.settings[t.dataset.k]; save(); render(); break;
    case "reset": doReset(); break;
    case "reset-progress": resetProgress(); break;
  }
});

/* tab bar */
tabbar.addEventListener("click", e=>{
  const t=e.target.closest("[data-tab]"); if(!t) return;
  if(session && subview && subview.name==="logger"){ /* allow leaving */ }
  go(t.dataset.tab);
});

function coerce(v){ return /^-?\d+$/.test(v)? parseInt(v) : v; }
function applyAnswer(id,val){
  if(id==="goal") S.profile.goal=val;
  if(id==="experience") S.profile.experience=val;
  if(id==="location"){
    S.profile.location=val;
    const eq = S.profile.equipment || (S.profile.equipment={});
    eq.barbell = (val==="gym");            // gym → barbell available by default
    if(val==="home_bw") eq.dumbbellMax = 0;
    else if(!eq.dumbbellMax) eq.dumbbellMax = (val==="gym"?40:16);
  }
  if(id==="days") S.profile.days=val;
}
function readEquip(){
  const eq = S.profile.equipment || (S.profile.equipment={});
  const dm = $("#eq-dbmax");
  if(dm) eq.dumbbellMax = clamp(parseInt(dm.value)||0, 0, 100);
}
function onbNext(){
  const qi = S.onbStep-1;
  const q = Q[qi];
  if(q && q.type==="form"){ readForm(); }
  else if(q && q.type==="equip"){ readEquip(); }
  else if(q && onbAnswers[q.id]===undefined){ return; }
  S.onbStep++;
  if(S.onbStep-1 >= Q.length){ finalizeOnboarding(); return; }
  save(); render();
}
function readForm(){
  const g=(id)=>$("#"+id);
  if(g("f-sex")) S.profile.sex=g("f-sex").value;
  if(g("f-age")) S.profile.age=clamp(parseInt(g("f-age").value)||22,12,90);
  if(g("f-height")) S.profile.height=clamp(parseInt(g("f-height").value)||178,120,230);
  if(g("f-weight")) S.profile.weight=clamp(parseInt(g("f-weight").value)||75,35,200);
  if(g("f-goalw")) S.profile.goalWeight=clamp(parseInt(g("f-goalw").value)||80,35,200);
  if(g("f-name")){ const nm=g("f-name").value.trim(); if(nm) S.profile.name=nm.slice(0,16); }
}
function finalizeOnboarding(){
  generatePlan();
  save();
  render(); // shows onbComplete (onbStep beyond questions but not onboarded)
}
// hook onb-finish -> set onboarded
function go(tab){ // redefine to set onboarded on first entry
  if(!S.onboarded){ S.onboarded=true; S.day=Math.max(1,S.day); rollDay(); save(); }
  const moved=currentTab!==tab||subview; currentTab=tab; subview=null; render(); if(moved){ app.style.scrollBehavior='auto'; app.scrollTop=0; app.style.scrollBehavior=''; }
}

/* onboarding form live-persist on input */
app.addEventListener("input", e=>{
  const el=e.target;
  if(!el.id) return;
  if(el.id.startsWith("f-")) readForm();
  else if(el.id==="eq-dbmax") readEquip();
  else if(el.id.startsWith("cb-")){
    readDraft();
    if(el.id.startsWith("cb-t-")) render();   // type changed → show/hide reps-per-set
  }
});

/* logger exit */
function exitLogger(){
  window.RepCam&&RepCam.close();
  // persist quest progress
  if(session && session.source==="quest" && S.dailyQuest){
    S.dailyQuest.ex = session.ex.map(cloneEx);
    save();
  }
  session=null; closeSub();
  currentTab = "home"; render();
}

function allocStat(k){
  if(S.statPoints<=0) return;
  S.stats[k]++; S.statPoints--; S.totals.allocated++;
  postProgress();
  render();
  beep();
}

function doShare(){
  S.shared=true; postProgress(); save();
  const rk=rankFor(S.level);
  toast("Shared", "Your progress card was copied to share.", "good");
  // build a text summary + try clipboard
  const txt = `⚔️ LEVEL UP — ${S.profile.name}\n${rk.r}-Rank · LVL ${S.level} · Day ${S.day}\nStreak: ${S.streak} 🔥 · ${S.totals.workouts} workouts\n#SoloTraining`;
  navigator.clipboard?.writeText(txt).catch(()=>{});
}

function doReset(){
  showOverlay(`<div class="ov-card">
    <div class="ov-sub" style="color:var(--bad)">Warning</div>
    <div style="font-family:var(--font-display);font-weight:900;font-size:26px;margin:8px 0">FULL RESET?</div>
    <p class="muted">Everything — profile, level, photos, custom quests — is erased and the awakening starts over. This cannot be undone.</p>
    <div class="btn-row" style="margin-top:16px">
      <button class="btn btn-ghost" data-ov-close>Cancel</button>
      <button class="btn btn-danger" id="confirm-reset">Full Reset</button>
    </div></div>`);
  $("#confirm-reset").onclick=()=>{
    localStorage.removeItem(KEY); S=defaultState(); onbAnswers={}; session=null; subview=null; currentTab="home";
    closeOverlay(); render();
  };
}
function resetProgress(){
  showOverlay(`<div class="ov-card">
    <div class="ov-sub" style="color:var(--warn)">Warning</div>
    <div style="font-family:var(--font-display);font-weight:900;font-size:24px;margin:8px 0">RESET STATS &amp; QUESTS?</div>
    <p class="muted">Level, XP, stats, streak, quests and achievements go back to zero. Your profile, plan and gear stay.</p>
    <div class="btn-row" style="margin-top:16px">
      <button class="btn btn-ghost" data-ov-close>Cancel</button>
      <button class="btn btn-danger" id="confirm-rp">Reset</button>
    </div></div>`);
  $("#confirm-rp").onclick=()=>{
    const d = defaultState();
    Object.assign(S, {
      level:d.level, xp:d.xp, day:d.day, streak:d.streak, lastActive:null,
      stats:{...d.stats}, statPoints:0, totals:{...d.totals}, exReps:{}, prs:{},
      achievements:{}, dailyQuest:null, planDayIndex:0, today:{date:todayStr(),xp:0,reps:0},
      gate:null, gateLog:[], best:{},
      _statBuf:{}, shared:false
    });
    ensureDailyQuest(true);
    session=null; subview=null; currentTab="home";
    closeOverlay(); render();
    toast("System Reset","Stats & quests wiped. Profile kept.","good");
  };
}

/* photo upload with canvas compression */
$("#photo-input").addEventListener("change", e=>{
  const file=e.target.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=ev=>{
    const img=new Image();
    img.onload=()=>{
      const max=640, scale=Math.min(1,max/Math.max(img.width,img.height));
      const c=document.createElement("canvas");
      c.width=img.width*scale; c.height=img.height*scale;
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      let data;
      try{ data=c.toDataURL("image/jpeg",0.72);}catch(err){ data=ev.target.result; }
      S.photos.unshift(data);
      if(S.photos.length>9) S.photos=S.photos.slice(0,9);
      try{ save(); }catch(err){ S.photos.shift(); toast("Storage Full","Remove a photo to add more.","warn"); }
      postProgress();
      toast("Progress Logged","New photo added to your diary.","good");
      render();
    };
    img.src=ev.target.result;
  };
  reader.readAsDataURL(file);
  e.target.value="";
});

/* ============================================================
   AFTER-RENDER wiring (things delegation can't do cleanly)
   ============================================================ */
function afterRender(){
  mountStage();
  if(window.RepCam && RepCam.on){ const b=$('#rc'); if(b){ RepCam.attach(b); const n=$('#rc-num'); if(n&&camN) n.textContent=camN; } else camOff(); }
  // live countdown timer on home
  if(currentTab==="home" && !subview){ startTimer(); } else { stopTimer(); }
}
function pulseTap(){
  const b=$("#tap-btn"); if(!b) return;
  b.animate([{transform:"scale(.9)"},{transform:"scale(1)"}],{duration:140,easing:"ease-out"});
}

/* countdown */
let timerId=null;
function startTimer(){
  stopTimer();
  timerId=setInterval(()=>{
    const el=$(".warn-note .timer"); if(!el){ stopTimer(); return; }
    if(S.dailyQuest) el.textContent = timeLeft(S.dailyQuest.deadline);
  },1000);
}
function stopTimer(){ if(timerId){ clearInterval(timerId); timerId=null; } }
function timeLeft(deadline){
  let ms=deadline-Date.now(); if(ms<0) ms=0;
  const h=Math.floor(ms/3600000), m=Math.floor(ms%3600000/60000), s=Math.floor(ms%60000/1000);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

/* ============================================================
   UTIL
   ============================================================ */
function escapeHtml(str){ return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

/* ============================================================
   BACKGROUND FX — drifting lightning sparks
   ============================================================ */
(function fx(){
  const cv=$("#fx-canvas"); if(!cv) return;
  const ctx=cv.getContext("2d");
  let w,h,sparks=[];
  function resize(){ w=cv.width=innerWidth; h=cv.height=innerHeight;
    sparks=Array.from({length:Math.min(40,Math.round(w*h/28000))},()=>mk()); }
  function mk(){ return {x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.6+0.4,vy:Math.random()*0.4+0.1,a:Math.random()*0.5+0.2}; }
  function loop(){
    ctx.clearRect(0,0,w,h);
    for(const s of sparks){
      s.y-=s.vy; if(s.y<-4){ s.y=h+4; s.x=Math.random()*w; }
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,7);
      ctx.fillStyle=`rgba(120,200,255,${s.a})`; ctx.shadowBlur=8; ctx.shadowColor="rgba(90,180,255,.8)"; ctx.fill();
    }
    ctx.shadowBlur=0;
    requestAnimationFrame(loop);
  }
  addEventListener("resize",resize); resize(); loop();
})();

/* ============================================================
   BOOT
   ============================================================ */
function boot(){
  try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){}
  if(S.onboarded){ rollDay(); ensureDailyQuest(); }
  // fresh "today" bucket
  if(!S.today || S.today.date!==todayStr()) S.today={date:todayStr(),xp:0};
  render();
  if(S.onboarded){
    setTimeout(()=>{
      toast("System Online", `Welcome back, ${S.profile.name}. Day ${S.day} — Lv.${S.level}.`, "");
    }, 500);
  }
}
boot();

})();
