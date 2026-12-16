/* =====================================================================================================
   INVICTA EUROPA — systems data
   Every number the six prototype systems use lives in this file, so you can retune the game without
   touching index.html. Edit values, save, refresh the page.   (Nation tags are the 3-letter keys in map-data.js.)

   HOW EACH TABLE IS USED
   pp ............ political power income
   laws .......... economy laws: share of all factories taken by consumer goods + output bonuses
   buildings ..... construction projects (cost in "build points"; a civilian factory makes construction.perFactory/day); some sit on map tiles
   construction .. building speed, infrastructure bonus, factory cap per project, province building slots, conversion costs
   equipment ..... things military factories can produce: cost in IC per item, raw resources needed per IC
   production .... factory output, efficiency growth, how much of a nation's raw resources the game uses
   research ...... research slots, speed, "ahead of time" penalty, every technology and what it gives
   ideology ...... the four ideologies and how they like each other
   diplomacy ..... opinion modifiers, diplomatic actions, war goals, peace, faction rules
   scenario ...... per start date: ideologies, factions, subjects, guarantees, access, wars at the start
   history ....... optional scripted events (off by default)
   ===================================================================================================== */
window.SYS={

/* ---------------- political power ---------------- */
pp:{ perDay:2.0 },

/* ---------------- economy laws ----------------
   cg = share of ALL factories (civilian + military, rounded down) taken by consumer goods, paid out of the civilian ones
   milOut / buildSpeed = bonuses while the law is active, pp = political power to switch to it,
   tension = world tension (0-100) needed before the law is allowed                              */
laws:[
 {id:'civil',  n:'Civilian Economy',    cg:.40, milOut:0,   buildSpeed:0,   pp:0,   tension:0 },
 {id:'early',  n:'Early Mobilisation',  cg:.30, milOut:.05, buildSpeed:0,   pp:150, tension:20},
 {id:'partial',n:'Partial Mobilisation',cg:.25, milOut:.10, buildSpeed:.05, pp:200, tension:35},
 {id:'war',    n:'War Economy',         cg:.20, milOut:.15, buildSpeed:.10, pp:300, tension:50},
 {id:'total',  n:'Total Mobilisation',  cg:.10, milOut:.20, buildSpeed:.15, pp:400, tension:75}],

/* ---------------- construction ----------------
   Numbers follow Hearts of Iron IV (hoi4.paradoxwikis.com, Construction):
   a civilian factory adds perFactory build points a day (x the construction speed bonus, x 1 + level/5 of the
   province's infrastructure), one project can use at most maxFactories factories, the queue is worked top to bottom. */
construction:{
 perFactory:5,            /* build points per civilian factory per day                                  */
 maxFactories:15,         /* most civilian factories that can work on ONE project                       */
 speedMin:-.70, speedMax:.65, /* construction speed bonus is clamped to this range                      */
 slots:{min:1,max:12,base:2,scale:6,popRef:4000}, /* province slots = base + scale*sqrt(pop/popRef), clamped (pop in thousands) */
 startInfra:{min:1,max:3},/* starting infrastructure level of each province (random per province)       */
 infraBuild:.20,          /* +20% construction speed in a province per infrastructure level               */
 infraMove:.05,           /* +5% division speed through a province per infrastructure level you build    */
 convert:{c2m:4000,m2c:9000}, /* build points to convert a civilian factory to military, and back         */
 deconDays:30,            /* one factory can be torn down in a province every this many days              */
 queueMax:60
},
buildings:[
 /* slot:true   -> uses one of the province's shared building slots (cost is per building)
    tile:true   -> built on one map tile, not in the province as a whole (forts, naval bases)
    max         -> highest level (omitted for slot buildings: the slots limit them)
    cost + step -> the next level of a tile building costs cost + step x its current level
    coastal     -> only in a province / on a tile that touches the sea                                  */
 {id:'civ',  n:'Civilian factory',   cost:10800, slot:true, fx:'+1 civilian factory: builds things'},
 {id:'mil',  n:'Military factory',   cost:7200,  slot:true, fx:'+1 military factory: makes equipment'},
 {id:'dock', n:'Naval dockyard',     cost:6400,  slot:true, coastal:true, fx:'Builds ships (the navy is not in the game yet)'},
 {id:'syn',  n:'Synthetic refinery', cost:14500, slot:true, max:3, oil:2.5, fx:'+oil per day'},
 {id:'infra',n:'Infrastructure',     cost:6000,  max:5,  fx:'+20% construction speed and +5% division speed per level'},
 {id:'air',  n:'Air base',           cost:1250,  max:10, fx:'Level 1+ makes the province an airfield for paradrops'},
 {id:'aa',   n:'Anti-air',           cost:2500,  max:5,  fx:'Air defence (no bombing in the game yet)'},
 {id:'radar',n:'Radar station',      cost:3375,  max:3,  fx:'Detection (no air war in the game yet)'},
 {id:'fort', n:'Land fort',          cost:500, step:500, max:5,  tile:true, fx:'Fortifies one tile; Area Defense can man it'},
 {id:'cfort',n:'Coastal fort',       cost:500, step:500, max:5,  tile:true, coastal:true, fx:'Fortifies one coastal tile against landings'},
 {id:'naval',n:'Naval base',         cost:5000, step:1000, max:10, tile:true, coastal:true, fx:'A port: naval invasions launch from here'}],

/* ---------------- production ----------------
   resScale: a nation's raw resource income (from its provinces) is multiplied by this to get the daily supply
   that factories can use. Raise it to make shortages rarer.                                           */
production:{
 outPerFactory:4.5,      /* IC per military factory per day at 100% efficiency                          */
 effStart:.10,           /* efficiency of a brand-new line                                               */
 effCap:.50,             /* efficiency ceiling (techs raise it)                                          */
 effGrowth:.04,          /* each day efficiency closes this share of the gap to the ceiling             */
 startEff:.30,           /* efficiency of the lines a nation starts with                                 */
 resScale:.06,
 maxLines:10,
 startLines:[['Rifles',.40],['Support equipment',.15],['Artillery',.20],['Trucks',.25]], /* share of military factories */
 startStockDays:1        /* multiplier on the starting equipment stockpile                               */
},
/* cost = IC per ITEM (a division needs thousands of rifles, so rifles are cheap per item);
   res  = raw resource per 1 IC of factory output on that line;  gate = tech needed to start a line     */
equipment:[
 {n:'Rifles',            cost:.03, res:{steel:.30}},
 {n:'Support equipment', cost:.20, res:{steel:.25,alu:.10}},
 {n:'Artillery',         cost:1.5, res:{steel:.50}},
 {n:'Trucks',            cost:1.2, res:{steel:.25,rub:.25,oil:.10}},
 {n:'Medium tanks',      cost:7.0, res:{steel:.45,tung:.08,chrom:.06,oil:.15}, gate:'mt36'},
 {n:'Horses',            cost:.02, res:{}},
 {n:'Mountain gear',     cost:.02, res:{steel:.20}},
 {n:'Landing craft',     cost:6.0, res:{steel:.50,oil:.20}, gate:'mar36'},
 {n:'Transport aircraft',cost:25,  res:{alu:.60,rub:.10,oil:.30}, gate:'par36'}],

/* ---------------- research ---------------- */
research:{
 slots:3,
 buySlot:[{pp:150}],           /* each entry = one extra slot you can buy, in order                       */
 perDay:1.0,                   /* research points per slot per day                                        */
 aheadPenalty:2.0,             /* +200% research time per year a tech is ahead of the calendar            */
 techYear:{'1939':1936,'1941':1939}, /* techs from this year or earlier are known at the start            */
 cats:[['ind','Industry'],['inf','Infantry'],['sup','Support'],['arm','Armour'],['art','Artillery & Motors']]
},
/* fx keys: milOut (+% military factory output) · buildSpeed (+% construction speed) · effCap (+ efficiency ceiling)
   effGain (+% efficiency growth) · resGather (+% raw resource supply) · synOil (+% refinery oil) · spdMech (+% speed of
   motorised & armoured divisions) · atkSoft atkHard def brk org hp (+% to division stats shown in Barracks)        */
modLabels:{milOut:'Military factory output',buildSpeed:'Construction speed',effCap:'Production efficiency ceiling',effGain:'Efficiency growth',resGather:'Resource supply',synOil:'Refinery oil',spdMech:'Motorised/armour speed',atkSoft:'Soft attack',atkHard:'Hard attack',def:'Defence',brk:'Breakthrough',org:'Organisation',hp:'Hit points'},
techs:[
 /* Industry */
 {id:'mt1',n:'Basic Machine Tools',     cat:'ind',year:1936,days:100,req:[],      fx:{}},
 {id:'mt2',n:'Improved Machine Tools',  cat:'ind',year:1939,days:120,req:['mt1'],fx:{milOut:.10}},
 {id:'mt3',n:'Advanced Machine Tools',  cat:'ind',year:1941,days:150,req:['mt2'],fx:{milOut:.10}},
 {id:'al', n:'Assembly Line Production',cat:'ind',year:1939,days:130,req:['mt1'],fx:{effGain:.20,effCap:.10}},
 {id:'cn1',n:'Construction I',          cat:'ind',year:1936,days:90, req:[],      fx:{}},
 {id:'cn2',n:'Construction II',         cat:'ind',year:1939,days:100,req:['cn1'],fx:{buildSpeed:.10}},
 {id:'cn3',n:'Construction III',        cat:'ind',year:1940,days:120,req:['cn2'],fx:{buildSpeed:.10}},
 {id:'ex1',n:'Resource Extraction I',   cat:'ind',year:1936,days:90, req:[],      fx:{}},
 {id:'ex2',n:'Resource Extraction II',  cat:'ind',year:1939,days:110,req:['ex1'],fx:{resGather:.10}},
 {id:'ex3',n:'Resource Extraction III', cat:'ind',year:1941,days:130,req:['ex2'],fx:{resGather:.10}},
 {id:'fr', n:'Fuel Refining',           cat:'ind',year:1939,days:120,req:['ex1'],fx:{synOil:.25}},
 /* Infantry */
 {id:'iw36',n:'Infantry Weapons',       cat:'inf',year:1936,days:80, req:[],      fx:{}},
 {id:'iw39',n:'Infantry Weapons 1939',  cat:'inf',year:1939,days:90, req:['iw36'],fx:{atkSoft:.05,def:.05}},
 {id:'iw41',n:'Infantry Weapons 1941',  cat:'inf',year:1941,days:120,req:['iw39'],fx:{atkSoft:.05,def:.05,hp:.05}},
 {id:'tac', n:'Fire and Movement',      cat:'inf',year:1939,days:100,req:['iw36'],fx:{org:.05,brk:.05}},
 /* Support */
 {id:'sp36',n:'Support Equipment',      cat:'sup',year:1936,days:80, req:[],      fx:{}},
 {id:'sp39',n:'Field Support',          cat:'sup',year:1939,days:90, req:['sp36'],fx:{org:.05}},
 {id:'sp41',n:'Improved Logistics',     cat:'sup',year:1941,days:110,req:['sp39'],fx:{org:.05,hp:.05}},
 /* Armour */
 {id:'lt36',n:'Basic Light Tank',       cat:'arm',year:1936,days:90, req:[],      fx:{}},
 {id:'mt36',n:'Basic Medium Tank',      cat:'arm',year:1936,days:120,req:['lt36'],fx:{},nostart:true},
 {id:'at39',n:'Improved Medium Tank',   cat:'arm',year:1939,days:130,req:['mt36'],fx:{atkHard:.10,def:.05,brk:.05}},
 {id:'at41',n:'Advanced Medium Tank',   cat:'arm',year:1941,days:150,req:['at39'],fx:{atkHard:.10,brk:.10}},
 {id:'mar36',n:'Amphibious Warfare',    cat:'arm',year:1936,days:100,req:[],      fx:{},nostart:true},
 {id:'par36',n:'Airborne Transport',    cat:'arm',year:1936,days:120,req:[],      fx:{},nostart:true},
 /* Artillery & motors */
 {id:'ar36',n:'Artillery',              cat:'art',year:1936,days:80, req:[],      fx:{}},
 {id:'ar39',n:'Improved Artillery',     cat:'art',year:1939,days:100,req:['ar36'],fx:{atkSoft:.10}},
 {id:'ar41',n:'Heavy Artillery',        cat:'art',year:1941,days:120,req:['ar39'],fx:{atkSoft:.10,brk:.05}},
 {id:'mot36',n:'Motorisation',          cat:'art',year:1936,days:90, req:[],      fx:{},nostart:true},
 {id:'mot39',n:'Improved Motorisation', cat:'art',year:1939,days:110,req:['mot36'],fx:{spdMech:.10}},
 {id:'mot41',n:'Mechanised Warfare',    cat:'art',year:1941,days:130,req:['mot39'],fx:{spdMech:.10,def:.05}}],
/* techs a nation already knows on top of the "techYear" rule (tag -> tech ids). Anyone not listed lacks them. */
nationTech:{
 GER:['mt36','mot36','par36','mar36'], SOV:['mt36','mot36','par36'], GBR:['mt36','mot36','mar36'],
 FRA:['mt36','mot36'], FFR:['mt36','mot36'], ITA:['mt36','mot36','par36','mar36'], POL:['mot36'], SWE:['mot36'],
 ESP:[], TUR:[], ROM:[], HUN:[]
},
/* techs everyone starts with even if they are newer than techYear — empty by default */
commonTech:[],

/* ---------------- ideology ---------------- */
ideology:{
 list:[
  {id:'democratic',n:'Democratic', c:'#4f8fd6',freeWar:false},
  {id:'fascism',   n:'Fascism',    c:'#a8693f',freeWar:true},
  {id:'communism', n:'Communism',  c:'#cc3b34',freeWar:true},
  {id:'neutrality',n:'Neutrality', c:'#b9b27a',freeWar:false}],
 /* opinion bonus a nation of ROW-ideology has for a nation of COLUMN-ideology */
 opinion:{
  democratic:{democratic:15, fascism:-25,communism:-20,neutrality:0},
  fascism:   {democratic:-25,fascism:15, communism:-45,neutrality:0},
  communism: {democratic:-20,fascism:-45,communism:15, neutrality:-5},
  neutrality:{democratic:0,  fascism:0,  communism:-5, neutrality:5}},
 mainShare:[.55,.80]   /* ruling party's popularity range (the rest is spread over the other three)          */
},

/* ---------------- diplomacy ---------------- */
diplomacy:{
 opinion:{faction:40,overlord:30,subject:20,guaranteed:25,guarantor:8,war:-60,border:-4,infamyMul:1},
 /* other nations' opinion changes by themselves: modifiers fade at ofsDecay/day, infamy at infamyDecay/day */
 ofsDecay:.08, infamyDecay:.03, tensionDrift:.02,
 accessMinOp:10,                    /* opinion needed before a nation grants military access            */
 freeWarTension:75,                 /* democracies may declare war without a war goal above this tension */
 justify:{days:35,tensionCut:.35},  /* days to justify; high world tension shortens it by up to tensionCut */
 war:{infamyGoal:3,infamyFree:8,tensionGoal:2,tensionFree:5},
 callMinOp:-10,                     /* faction members join their leader's war if they like the leader at least this much */
 defendMinOp:-25,                   /* ... and join a defending member's war above this opinion           */
 guarWill:{democratic:.9,fascism:.6,communism:.7,neutrality:.4}, /* chance a guarantor honours its guarantee  */
 peace:{minDays:14},                /* white peace is only accepted once the war has lasted this long    */
 truceDays:180,                     /* nobody can redeclare war on each other for this long after peace  */
 faction:{createPP:100,joinPP:20,minOp:-5,neutralJoinsAny:true,leaveCoolDays:30},
 /* opinion modifier for pairs: [tagA,tagB,value] (both directions) */
 rivalries:[['GER','POL',-35],['GER','FRA',-40],['GER','GBR',-25],['GER','SOV',-30],['ITA','FRA',-20],['ITA','YUG',-25],['ITA','GRE',-15],
  ['HUN','ROM',-45],['HUN','SVK',-40],['HUN','YUG',-15],['BUL','ROM',-20],['BUL','GRE',-20],['BUL','YUG',-15],['POL','SOV',-40],['POL','LIT',-25],
  ['SOV','FIN',-30],['SOV','ROM',-25],['GRE','TUR',-15],['TUR','BUL',-10],['ESP','FRA',-10],['IRL','GBR',-30],['IRQ','GBR',-10],
  ['SOV','EST',-10],['SOV','LAT',-10],['SOV','LIT',-10],['GER','DEN',-5],['GER','NED',-10],['GER','BEL',-10],['GER','NOR',-5],['GER','LUX',-5],['SOV','POL',-10]],
 friendships:[['GBR','FRA',35],['GBR','POR',45],['GER','ITA',30],['GER','HUN',15],['GER','ESP',15],['ITA','ESP',15],['GBR','GRE',20],['POL','ROM',20],
  ['POL','FRA',15],['POL','GBR',20],['FIN','SWE',25],['SWE','NOR',20],['NOR','DEN',15],['SWE','DEN',15],['BEL','NED',20],['BEL','LUX',20],['FRA','BEL',15],
  ['YUG','GRE',10],['YUG','ROM',15],['EST','LAT',20],['LAT','LIT',20],['EST','FIN',25],['TUR','GBR',10],['SAU','IRQ',5],['GER','SVK',25],['FFR','GBR',40],['FRA','FFR',10]],
 /* The buttons in the Diplomacy window. pp = political power cost, cd = cooldown in days against the same nation. */
 actions:[
  {id:'improve',  n:'Improve relations',        pp:10, cd:1,  d:'HOI4 cost 10 PP. Raises their opinion of you by 12 (fades slowly). The ongoing-boost mechanic is not modelled.'},
  {id:'access',   n:'Request military access',  pp:0,  cd:1,  d:'Lets your divisions cross their land. They agree if their opinion of you is high enough.'},
  {id:'giveaccess',n:'Give military access',    pp:0,  cd:0,  d:'Lets their divisions cross your land (toggle).'},
  {id:'guarantee',n:'Guarantee independence',   pp:15, cd:0,  d:'HOI4: 15 PP, more for each guarantee you already hold, and a minimum world tension per ideology. You may be drawn in if they are attacked; they like you (+35).'},
  {id:'justify',  n:'Justify war goal',         pp:0,  cd:0,  d:'Costs political power every day. Time: core claim 25 days, claimed state about 27, any state 50 (less at high world tension). Democracies need 100% tension and a nation that has raised it; non-aligned need 50%.'},
  {id:'declare',  n:'Declare war',              pp:0,  cd:0,  d:'Needs a ready war goal. If you lead a faction your members are called; the target\'s faction members and guarantors join the defence.'},
  {id:'peace',    n:'Propose white peace',      pp:0,  cd:0,  d:'Ends the whole war for both sides once it has lasted long enough; a truce follows.'},
  {id:'invite',   n:'Invite to faction',        pp:0,  cd:1,  d:'Faction leaders only. They must pass the faction\'s joining rules and the world-tension threshold for their ideology.'},
  {id:'join',     n:'Request to join faction',  pp:0,  cd:1,  d:'Ask this faction leader to take you in. You must pass its joining rules.'},
  {id:'assume',   n:'Assume faction leadership',pp:200,cd:0,  d:'HOI4: 200 PP, 180 days after the faction or leader changed, and 2x the leader\'s manpower or 1.5x its factories if its rules allow it.'}]
},

/* ---------------- factions ---------------- */
factions:{
 unaligned:'#6d7480',
 palette:['#7a5cc0','#3fa58a','#c9953f','#c25a8a','#5aa0b8','#8a9a3c'],
 customName:{democratic:'{n} Defence League',fascism:'{n} Pact',communism:'{n} Union',neutrality:'{n} Bloc'}
},

/* ---------------- scenarios ---------------- */
scenario:{
 '1939':{
  tension:50, startLaw:{GER:'partial',SOV:'early',GBR:'early',FRA:'early',ITA:'early',_:'civil'},
  ideo:{democratic:['GBR','FRA','NED','BEL','LUX','DEN','NOR','SWE','SWI','IRL','FIN','FFR','LBR'],
        fascism:['GER','ITA','ESP','SVK','DAN'],communism:['SOV'],
        neutrality:['POL','POR','YUG','GRE','ROM','HUN','BUL','TUR','EST','LAT','LIT','IRQ','IRN','SAU','YEM','VAT','MON','SMR','AND','LIE','VIC']},
  factions:[{n:'Allies',leader:'GBR',members:['FRA','POL'],col:'#4a86c8'},
            {n:'Axis',leader:'GER',members:['ITA'],col:'#8d6a4c'},
            {n:'Comintern',leader:'SOV',members:[],col:'#c0423a'}],
  subjects:{SVK:'GER'}, guarantees:[['GBR','POL'],['FRA','POL'],['GBR','ROM'],['FRA','ROM'],['GBR','GRE'],['FRA','GRE'],['GBR','TUR']],
  access:[['GER','SVK'],['GBR','POR']], wars:[]
 },
 '1941':{
  tension:85, startLaw:{GER:'war',GBR:'war',SOV:'partial',ITA:'partial',FRA:'civil',_:'early'},
  ideo:{democratic:['GBR','NED','BEL','LUX','DEN','NOR','SWE','SWI','IRL','FIN','FFR','LBR'],
        fascism:['GER','ITA','ESP','SVK','ROM','DAN'],communism:['SOV'],
        neutrality:['POL','POR','YUG','GRE','HUN','BUL','TUR','EST','LAT','LIT','IRQ','IRN','SAU','YEM','VAT','MON','SMR','AND','LIE','VIC','FRA']},
  factions:[{n:'Allies',leader:'GBR',members:['FFR'],col:'#4a86c8'},
            {n:'Axis',leader:'GER',members:['ITA','HUN','ROM'],col:'#8d6a4c'},
            {n:'Comintern',leader:'SOV',members:[],col:'#c0423a'}],
  subjects:{SVK:'GER'}, guarantees:[['GBR','GRE'],['GBR','TUR'],['GBR','POR']],
  access:[['GER','SVK'],['GER','VIC'],['GBR','POR']],
  wars:[{name:'Second World War',att:['GER','ITA'],def:['GBR','FFR']},{name:'Greco-Italian War',att:['ITA'],def:['GRE']}]
 }
},

/* ---------------- scripted history (off by default) ----------------
   Set enabled:true and the world will move by itself on these dates (only AI nations act; if YOU are the aggressor
   the event is skipped). type 'war': a declares war on b.  type 'join': nation g joins the faction named fac.      */
history:{
 enabled:false,
 events:[
  {date:'1939-09-01',type:'war',a:'GER',b:'POL'},
  {date:'1939-09-17',type:'war',a:'SOV',b:'POL'},
  {date:'1940-11-20',type:'join',g:'HUN',fac:'Axis'},
  {date:'1940-11-23',type:'join',g:'ROM',fac:'Axis'},
  {date:'1941-03-01',type:'join',g:'BUL',fac:'Axis'}]
}
};
