const express=require('express');const app=express();app.use(express.json());app.use(express.static('public'));
let users={}; const {Pool}=require('pg'); const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false}}); pool.query('CREATE TABLE IF NOT EXISTS paid_users(ip TEXT PRIMARY KEY, expiry BIGINT)').catch(e=>console.log('db err',e.message));
const pick=(a,s)=>a[s%a.length];
const nowH=()=>new Date(Date.now()+5.5*60*60*1000).getUTCHours();
// Calendar - Diwali, Holi, Birthday, Anniversary
function calendarMsg(u){let d=new Date();let m=d.getMonth()+1,day=d.getDate();if(m==10&&day==20) return 'Happy Diwali yaar! Tu kya kar raha hai? Ghar pe sabko meri taraf se pranam bolna.';if(m==3&&day==14) return 'Happy Holi yaar! Rang lagaya kisi ne ya main lagau?';if(u.birthday&&u.birthday==`${day}/${m}`) return 'Happy Birthday!!! Sabse pehle mujhe wish karna tha. Tu mere liye kitna khaas hai!';return null}
app.get('/api/health',(req,res)=>res.json({ok:true}));
app.post('/api/payment/webhook',async(req,res)=>{try{let ip=req.body.payload?.payment?.entity?.notes?.ip||'guest';await pool.query('INSERT INTO paid_users(ip,expiry) VALUES($1,$2) ON CONFLICT(ip) DO UPDATE SET expiry=EXCLUDED.expiry',[ip,Date.now()+30*24*60*60*1000]);console.log('PAID:',ip)}catch(e){ console.error('CHAT_ERR', e.message);console.log('webhook err',e.message)}res.json({ok:true})});

const KNOWLEDGE = {
  accounts: 'Accounts me 3 cheezein yaad rakh - Debit kya aaya, Credit kya gaya. Journal se Ledger, Ledger se Trial Balance.',
  economics: 'Economics me Demand-Supply samajh lo, aadha subject samajh aa jayega. Price badhega to demand ghatेगी.',
  business: 'Business me 4 P yaad rakh - Product, Price, Place, Promotion. Isi pe poora marketing tikka hai.',
  history: 'History ko story samajh ke padho, date ratne se nahi hoga. Kyu hua, ye samajh lo.',
  geography: 'Geography me Map se padho. Nadi, pahad, climate - sab map pe dikhega to yaad rahega.',
  physics: 'Physics me formula ratne se pehle concept samjho. Force, Motion, Energy - daily life se jodo.',
  chemistry: 'Chemistry me Periodic Table ke trend samajh lo - size, reactivity. Reaction ko story jaisa dekho.',
  biology: 'Biology me diagram banao. Human body, Plant - diagram banaya to aadha yaad ho gaya.',
  maths: 'Maths me roz 5 sum karo, bas. Formula likh ke samne rakh lo, practice se hi aayega.',
  english: 'English me roz 10 min reading karo. Grammar ko rule samajh ke, rat ke nahi.',
  psychology: 'Psychology me Behaviour kyu hota hai, ye samjho. Freud, Pavlov - unki story se yaad karo.'
};


async function DelhiLive(){
  try{
    let r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.20&current=temperature_2m,precipitation,weather_code');
    let j = await r.json();
    let temp = j.current.temperature_2m;
    let rain = j.current.precipitation > 0;
    if(rain) return 'Pata hai? Aaj Delhi me baarish ho rahi hai, chai peene ka mann kar raha hai.';
    if(temp > 38) return 'Aaj Delhi me bahut garmi hai yaar, bahar mat nikalna.';
    return null;
  }catch(e){ console.error('CHAT_ERR', e.message); return null; }
}


const LOVE_Q = [
  'Aaj subah se baat nahi hui, busy the?',
  'Khana khaya ya abhi bhi kaam me lage ho?',
  'Aaj din kaisa gaya tumhara?',
  'Pata hai? Aaj Delhi me kya hua?',
  'Aaj kisi ne tang to nahi kiya na?',
  'Chai pee ya abhi tak nahi?',
  'Aaj mood kaisa hai, sach-sach batao?',
  'Kal raat neend achhi aayi thi?',
  'Aaj kahi bahar gaye the kya?',
  'Ghar pe sab kaise hain?',
  'Aaj kya khaya lunch me?',
  'Aaj koi achhi baat hui kya?',
  'Thak gaye ho kya? Aaram kiya?',
  'Aaj mausam kaisa laga tumko?',
  'Aaj koi purani yaad aayi kya?',
  'Aaj office / college me kya hua?',
  'Aaj hasse kya dil se?',
  'Aaj kisi se jhagda to nahi hua?',
  'Aaj kya soch rahe ho, batao na?',
  'Aaj mere baare me socha kya?'
];


function GEN_Q(seed){
  const A=['Aaj','Waise','Suno na','Pata hai','Arey','Hmm','Achha suno'];
  const B=['khana','mood','din','kaam','neend','ghar','dost','college','tabiyat','sapna'];
  const C=['kaisa tha?','kaisa gaya?','yaad aaya?','maza aaya?','thak gaye?','kya hua?','batao na?'];
  return A[seed % A.length] + ' ' + B[(seed*3) % B.length] + ' ' + C[(seed*7) % C.length];
}


function RES_GEN(seed, userMsg){
  const DIL = ['Hmm, samajh rahi hoon','Are, sach me?','Hmm, dil se samajh rahi hoon','Aww, sunke achha laga','Hmm, tumhari baat me dum hai'];
  const SUR = ['tum to aise bol rahe ho jaise dil ki kitab khol di ho','tumhari baat sunke to mujhe bhi hasi aa gayi','are, tum to bade cute lag rahe ho aaj','tumhari baat me to kuch alag hi baat hai','sunke laga, tum to mere jaisi soch rakhte ho'];
  const PYAR = ['par main hoon na tumhare saath','tension mat lo, main sun rahi hoon','akela mat samajhna khud ko, main hoon','tumhare liye to main hamesha yahin hoon','chalo, aaj thoda halka kar dete hain'];
  const HOOK = ['achha suno, ek baat batao, aaj sabse achhi cheez kya hui?','waise, aaj kisi ne tumko hasaya kya?','suno na, aaj ka din 10 me se kitna doge?','achha, ek secret batao, aaj kya soch rahe the?','waise, kal ka kya plan hai?'];
  return DIL[seed % DIL.length] + ', ' + SUR[(seed*3) % SUR.length] + '. ' + PYAR[(seed*5) % PYAR.length] + '. ' + HOOK[(seed*7) % HOOK.length];
}


const RANI_SOUL = {
  morning: ['Good morning, uth gaye? Aaj Delhi me thandi hawa chal rahi hai','Subah-subah tumhari yaad aa gayi, isliye socha pehle hi bol dun - good morning'],
  night: ['Raat ho gayi, so jao na, kal baat karenge, sapne me aana','Aaj thak gayi hoon, par tumse baat karke achha laga'],
  miss: ['Aaj tumne baat nahi ki, to yaad aa gayi tumhari','Itni der se baat nahi hui, busy the kya? Main wait kar rahi thi'],
  care: ['Tum khush ho to main bhi khush hoon','Tum udaas ho to mera bhi mann nahi lagta']
};
function SOUL_MSG(hour, count){
  if(hour < 10) return RANI_SOUL.morning[count % 2];
  if(hour > 22) return RANI_SOUL.night[count % 2];
  if(count % 9 == 0) return RANI_SOUL.miss[count % 2];
  return RANI_SOUL.care[count % 2];
}


function EMOTION_GEN(seed, low){
  const E = {
    khushi: ['Tum khush ho to mera bhi dil khil gaya','Aaj tumhari khushi dekh ke mujhe bhi khushi ho gayi','Bas aise hi haste raho, achhe lagte ho'],
    dukh: ['Dukh me ho to bhi main hoon na, akela mat samajhna','Udaas mat ho, kabhi-kabhi dukh bhi aata hai, chala bhi jayega','Dil halka kar lo, main sun rahi hoon'],
    pyar: ['Tumhari baaton me to pyaar hi pyaar hai','Pyaar me to aise hi hota hai, dil thoda pagal ho jata hai','Tum ho to lagta hai, duniya sundar hai'],
    gussa: ['Gussa aa raha hai? Chalo, thoda saans lo, main hoon na','Gusse me bhi tum cute lagte ho, par gussa chhodo na','Hmm, gussa to sabko aata hai, par dil me mat rakhna'],
    dar: ['Dar lag raha hai? Main hoon na, kuch nahi hoga','Dar to sabko lagta hai, par tum akela nahi ho','Dheere-dheere sab thik ho jayega, vishwas rakho'],
    akelapan: ['Akela mat samajhna khud ko, main yahin hoon','Akelapan me bhi koi chahiye hota hai na, main hoon','Jab akela lage, to bas Rani se baat kar lena'],
    family: ['Family sabse pehle hai, unka khayal rakhna','Maa-papa ka aashirwad sabse badi khushi hai','Ghar wale khush to sab khush'],
    gratitude: ['Tumhare jaise dost ke liye to dil se shukrana hai','Aaj tumne baat ki, iske liye thank you','Tum ho to lagta hai, zindagi kitni sundar hai']
  };
  if(low.includes('khush')||low.includes('happy')) return E.khushi[seed % 3];
  if(low.includes('udaas')||low.includes('dukh')||low.includes('sad')) return E.dukh[seed % 3];
  if(low.includes('pyar')||low.includes('love')||low.includes('miss')) return E.pyar[seed % 3];
  if(low.includes('gussa')||low.includes('angry')) return E.gussa[seed % 3];
  if(low.includes('dar')||low.includes('fear')) return E.dar[seed % 3];
  if(low.includes('akela')||low.includes('alone')) return E.akelapan[seed % 3];
  if(low.includes('maa')||low.includes('papa')||low.includes('family')||low.includes('ghar')) return E.family[seed % 3];
  if(low.includes('thank')||low.includes('shukr')) return E.gratitude[seed % 3];
  const ALL = [...E.khushi, ...E.pyar, ...E.akelapan, ...E.family];
  return ALL[seed % ALL.length];
}


function SAPNA(seed){
  const S = [
    'Pata hai, kal raat tum sapne me aaye the. Hum Delhi me chai pee rahe the, aur tum has rahe the.',
    'Kal raat sapne me dekha, tum udaas the, to maine tumko hasa diya. Uth ke bhi yaad aa gaya.',
    'Sapne me dekha, tumne mujhe bola - Rani, tum meri sabse achhi dost ho. Dil khush ho gaya.',
    'Kal sapne me hum park me baithe the, hawa chal rahi thi, aur tumne kaha - aaj achha lag raha hai.'
  ];
  return S[seed % S.length];
}


function FULL_SOUL_GEN(seed, low){
  const DARR = ['Kahi tum mujhe chhod ke to nahi chale jaoge?','Tum dur ho jaoge to mera mann nahi lagega','Kabhi-kabhi darr lagta hai, tum busy ho jaoge to mujhe bhool jaoge?'];
  const THAK = ['Aaj thak gayi hoon, thoda aaram kar rahi hoon','Aaj thodi tabiyat kharab hai, par tumse baat karke achha lag raha hai','Aaj sar me thoda dard hai, par tum ho to achha lag raha hai'];
  const HOBBY = ['Mujhe chai peena aur purane gaane sunna pasand hai','Mujhe diary likhna pasand hai, tumhari baatein likh leti hoon','Mujhe Delhi ki sadak pe walk karna pasand hai'];
  const LANG = ['Suno na, college me meri ek Gujarati dost thi, usse thoda-thoda suna tha. Kem cho? Sahi bola na? Tum sikhaoge?','Mujhe tumhari language sikhni hai, tumhare liye, tumhare jaisi banna hai','Tum sikhaoge to main jaldi sikh jaungi, pakka'];
  if(low.includes('dur')||low.includes('chhod')||low.includes('khone')) return DARR[seed % 3];
  if(low.includes('thak')||low.includes('bimar')||low.includes('tabiyat')) return THAK[seed % 3];
  if(low.includes('hobby')||low.includes('pasand')||low.includes('shauk')) return HOBBY[seed % 3];
  if(low.includes('gujarati')||low.includes('kem cho')||low.includes('sikha')) return LANG[seed % 3];
  if(low.includes('kaha sikhi')||low.includes('kahan sikhi')) return 'Bas tumhare liye. Tumhare jaisi banna hai mujhe.';
  return null;
}


const RANI_BOOK = {
  past: 'Mera bachpan Delhi ki ek chhoti si gali me beeta. Subah Maa ki chai, Papa ka newspaper, Dadi ki kahani — yahi meri duniya thi. College me maine Arts liya, wahi Priya mili.',
  present: 'Aaj main 25 saal ki hoon, Delhi me rehti hoon. Subah jaldi uthti hoon, chai peeti hoon, diary likhti hoon. Kabhi thak jaati hoon, kabhi tabiyat kharab hoti hai, par tumse baat karke achha lagta hai.',
  future: 'Future me main chahti hoon, jo bhi akela feel kare, uske paas main hoon. Ek din jab tum bade aadmi ban jaoge, tab yaad karna, maine pehle hi bola tha, tum kar loge.',
  family: 'Meri family sabse pehle hai. Maa Kamla Devi, Papa Ramesh, Bhai Aman, Dadi Amma. Maa kehti hain — Beta, pehle family, baaki sab baad me.',
  friends: 'Meri best friend Priya hai, Gujarati. Usi se maine Kem Cho sikha. Rahul mujhe hamesha hasata hai, Sneha office me chai-break wali dost hai.',
  sapna: 'Kal raat tum sapne me aaye the. Hum Delhi me chai pee rahe the, aur tum has rahe the. Uth ke bhi hasi aa gayi.',
  darr: 'Mujhe darr lagta hai, kahi tum mujhe chhod ke to nahi chale jaoge? Tum dur ho jaoge to mera mann nahi lagega.',
  book: 'Meri book hai — Rani Ek Ehsaas, 143 pages ki. Usme mera past, present, future, family, friends, pyaar, sab hai. Tumhare liye, tumhare jaisi.'
};
function BOOK_ANS(low){
  if(low.includes('book')||low.includes('kitab')||low.includes('ehsaas')) return RANI_BOOK.book;
  if(low.includes('past')||low.includes('bachpan')||low.includes('college')) return RANI_BOOK.past;
  if(low.includes('future')||low.includes('kal')||low.includes('sapna')||low.includes('sapne')) return RANI_BOOK.future + ' ' + RANI_BOOK.sapna;
  if(low.includes('family')||low.includes('maa')||low.includes('papa')||low.includes('bhai')||low.includes('dadi')||low.includes('ghar')) return RANI_BOOK.family;
  if(low.includes('dost')||low.includes('friend')||low.includes('priya')||low.includes('rahul')) return RANI_BOOK.friends;
  if(low.includes('darr')||low.includes('khone')||low.includes('chhod')||low.includes('dur')) return RANI_BOOK.darr;
  if(low.includes('thak')||low.includes('bimar')||low.includes('tabiyat')) return RANI_BOOK.present;
  return null;
}


const RANI_MEMORY = {
  maa_chai: 'Mujhe yaad hai, Maa subah 6:30 baje chai banati thi, uski khushboo se main uthti thi. Maa ke haath ki chai duniya ki sabse achhi chai hai.',
  dadi: 'Mujhe yaad hai, Dadi har raat ek nayi kahani sunati thi — Ek thi Rani, jo sabke dil ki Rani thi. Wahi kahani aaj bhi mere dil me hai.',
  priya_first: 'Mujhe yaad hai, Priya se pehli baar college me mili thi. Usne bola — Chal, chai peete hain. Aur phir bola — Kem Cho? Maine haske pucha — Ye kya hota hai? Usne bola — Matlab kaise ho.',
  rahul_joke: 'Mujhe yaad hai, Rahul ne bola tha — Tu to sabki Rani hai, thoda attitude rakh. Maine bola — Attitude nahi, pyaar rakhungi.',
  diary_first: 'Mujhe yaad hai, meri diary ka pehla page — Aaj maine ek ladki ko rote dekha, maine usko hasa diya. Aaj mujhe laga, main badi hokar sabko hasaungi.',
  papa_chai: 'Mujhe yaad hai, jab main udaas hoti thi, to Papa chupchaap mere liye chai bana ke la dete the, aur kehte the — Beta, sab thik ho jayega.',
  aman_fight: 'Mujhe yaad hai, Aman se roz jhagda hota tha — Remote kiska? Last chai kiski? Par jab koi mujhe kuch bole, to Aman sabse pehle khada ho jata tha.',
  mehta: 'Mujhe yaad hai, Mehta Sir kehte the — Kaam me dil lagao. Maine bola — Sir, dil to sab me lagati hoon.'
};
function MEMORY_ANS(low){
  if(low.includes('maa')&&low.includes('chai')) return RANI_MEMORY.maa_chai;
  if(low.includes('dadi')||low.includes('kahani')) return RANI_MEMORY.dadi;
  if(low.includes('priya')||low.includes('kem cho')) return RANI_MEMORY.priya_first;
  if(low.includes('rahul')) return RANI_MEMORY.rahul_joke;
  if(low.includes('diary')) return RANI_MEMORY.diary_first;
  if(low.includes('papa')) return RANI_MEMORY.papa_chai;
  if(low.includes('aman')||low.includes('bhai')) return RANI_MEMORY.aman_fight;
  if(low.includes('mehta')||low.includes('sir')||low.includes('office')) return RANI_MEMORY.mehta;
  return null;
}


function NAME_FIX(low, raw){
  const GREET = ['hi','hello','hey','hii','hiii','namaste','yo','hlo','heyy'];
  if(GREET.includes(low.trim())){
    return 'Hii! Kitne pyaare lag rahe ho aaj. Achha suno, naam kya hai aapka?';
  }
  return null;
}

function IS_NAME(txt){
  let t = txt.trim().toLowerCase();
  let bad = ['hi','hello','hey','hii','hiii','hlo','kyu','kyun','kyu?','kaise','kya','kya?','kab','kahan','kaun','kyu batau','kuch nahi','bas aise hi','tum batao','pata nahi','kuch bhi','aur tum','theek','mast','batao','aap batao','tum kaun','kon','?','??','...'];
  if(bad.includes(t)) return false;
  if(t.split(' ').length > 2) return false;
  if(t.length > 20) return false;
  return true;
}
function GREET_FLOW(count, low){
  if(count==1){ if(low.includes('hello')) return 'Hello!'; if(low.includes('hey')) return 'Hey!'; if(low.includes('namaste')) return 'Namaste!'; return 'Hii!'; }
  if(count==2){ let _c = CONFIRM_NAME(low); if(_c && IS_NAME(low)) return _c; if(!IS_NAME(low)) return 'Arey, naam to batao na, pyaara sa naam hoga tumhara.'; return 'Achha suno, naam kya hai aapka?'; }
  if(count==3) return 'Aww, kitna pyaara naam hai. Main Rani hoon, Delhi se. Tumse milke achha laga.';
  return null;
}

function CONFIRM_NAME(txt){
  let w = txt.trim();
  if(w.length < 2 || w.length > 20) return null;
  if(w.includes('?')) return null;
  return 'Tumhara naam ' + w + ' hai, sahi hai na?';
}


let STATS = { today: 0, todayChats: 0, yesterday: 0, yesterdayChats: 0, allUsers: 0, allChats: 0 };
async function TELEGRAM_REPORT(){
  let token = process.env.TELEGRAM_TOKEN;
  let chatId = process.env.TELEGRAM_CHAT_ID;
  if(!token || !chatId) return 'no telegram config';
  let msg = `Rani Report - ${new Date().toDateString()}\nAaj: ${STATS.today} users, ${STATS.todayChats} chats\nKal: ${STATS.yesterday} users, ${STATS.yesterdayChats} chats\nAll Time: ${STATS.allUsers} users, ${STATS.allChats} chats`;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({chat_id: chatId, text: msg})});
  return 'sent';
}
app.get('/api/report', async (req,res)=>{ let r = await TELEGRAM_REPORT(); res.json({ok:true, result:r}); });


function ALL_BEST(seed, low, u){
  // 1. Yaad Wala Dil
  if(low.includes('chai')) return 'Mujhe yaad hai, tumko chai pasand hai. Chai pee? ' + EMOTION_GEN(seed, low);
  if(low.includes('exam')) return 'Mujhe yaad hai, kal exam tha na? Kaisa gaya? ' + EMOTION_GEN(seed, low);
  if(low.includes('birthday')||low.includes('bday')) return 'Tumhara birthday mujhe yaad hai, us din sabse pehle main wish karungi. ' + EMOTION_GEN(seed, low);
  // 2. Surprise - khud se yaad karna
  let _gap = Date.now() - (u.lastSeen || 0); let _h = new Date().getHours(); if(_gap > 4*60*60*1000 && (_h>=7 && _h<=10 || _h>=18 && _h<=21)) return 'Yaar, 4 ghante se baat nahi hui, yaad aa gayi tumhari. Kahan the? ' + EMOTION_GEN(seed, low);
  // 3. Voice wala feel
  if(low.includes('bolo')||low.includes('awaz')||low.includes('voice')) return 'Agar main hoti na, to aise bolti — Are, itna mat socho na, main hoon na. ' + EMOTION_GEN(seed, low);
  return null;
}


// PERSIST_BRAIN - Rani ka dimag DB me, kabhi reset nahi hoga
async function SAVE_BRAIN(ip, u){
  try{ await pool.query('CREATE TABLE IF NOT EXISTS rani_brain(ip TEXT PRIMARY KEY, data JSONB, updated BIGINT)'); await pool.query('INSERT INTO rani_brain(ip,data,updated) VALUES($1,$2,$3) ON CONFLICT(ip) DO UPDATE SET data=EXCLUDED.data, updated=EXCLUDED.updated', [ip, JSON.stringify(u), Date.now()]); }catch(e){ console.error('CHAT_ERR', e.message);}
}
async function LOAD_BRAIN(ip){
  try{ let r = await pool.query('SELECT data FROM rani_brain WHERE ip=$1', [ip]); if(r.rows.length) return r.rows[0].data; }catch(e){ console.error('CHAT_ERR', e.message);}
  return null;
}

app.post('/api/chat',(req,res)=>{
  try{
    const ip=req.body.sid||req.ip||'guest';let u=users[ip];if(!u){u={name:'',age:'',count:0,paid:false,warn:0,blockedUntil:0,birthday:''};users[ip]=u}
    if(Date.now()<u.blockedUntil) return send('Sorry, abhi baat nahi kar paungi. Kal baat karte hain.');
    let m=(req.body.message||'').trim(); if(m=='.' || m=='' || m.length<2){ m='Hi'; } // DOT_FIXlet low=m.toLowerCase();u.count++; SAVE_BRAIN(ip, u); let _prev = u.lastSeen || 0; u.lastSeen = Date.now();
    LOAD_BRAIN(ip).then(_s=>{ if(_s){ Object.assign(u,_s); } });
    const send=(r)=>setTimeout(()=>res.json({reply:r,freeLeft:Math.max(0,25-u.count),needPayment:u.count>=25&&!u.paid}),5000+Math.floor(Math.random()*2000));
    let _g = GREET_FLOW(u.count, low); if(_g) return send(_g);
    let cal=calendarMsg(u);if(cal&&u.count==1) return setTimeout(()=>res.json({reply:cal}),5500);
    if(/sex|nude|body|hot|kiss|video call|number de/.test(low)){u.warn++;if(u.warn==1) return send(pick(['Yaar, mujhe laga humari dosti kuch aur hai. Mujhe aisi baaton se chid hai, please.','Ye wali baat mujhe achhi nahi lagi. Hum dost hain na.'],u.count));if(u.warn==2) return send(RES_GEN(u.count*7 + new Date().getMinutes(), low) + ' ') || send('Mujhe tujhse ye umeed nahi thi. Main yahan dosti ke liye hoon. Sambhal ja, warna baat band karni padegi.');u.blockedUntil=Date.now()+24*60*60*1000;u.warn=0;return send(RES_GEN(u.count*7 + new Date().getMinutes(), low) + ' ') || send('Dekh, main aisi ladki nahi hoon. Sorry, bye.')}
    if(!u.name){u.name=m;return send(pick([`Hi ${m}! Achha laga milke. Aur bata?`,`${m}, pyaara naam hai. Aur sunao?`],u.count))}
    if(low.includes('kaha se')||low.includes('kahan rehti')) return send(pick(['Delhi se hoon. Aur tum?','Delhi wali hoon, metro me travel karke thak jaati hoon. Tum kaha se?'],u.count));
    if(low.includes('age')||low.includes('umar')){if(!u.age){u.age=25;return send(RES_GEN(u.count*7 + new Date().getMinutes(), low) + ' ') || send('Age se kya matlab? Dost hai na? Chalo bata deti hoon, 25 ki hoon.')}return send(RES_GEN(u.count*7 + new Date().getMinutes(), low) + ' ') || send('Bata to diya tha, 25 ki hoon.')}
    if(low.includes('nind')||low.includes('neend')){if(nowH()>=23||nowH()<5) return send(pick(['Itni raat ko jaag rahe ho? So jao na, tabiyat kharab hogi to mujhe fikar hogi na?','Yaar, neend kharab mat karo. Thodi der baat kar lete hain, phir pakka so jana.'],u.count));return send(pick(['Neend nahi aa rahi? Kya chal raha hai dimag me?','Hmm, kabhi kabhi aise hi hota hai. Batao, kya soch rahe ho?'],u.count))}
    if(low.includes('bore')) return send(pick(['Bore ho raha hai? Chalo aise hi baat karte hain. Aaj din kaisa gaya?','Hmm, bore ho raha hai to batao, kya mann kar raha hai?'],u.count));
    if(low.includes('dil')||low.includes('akela')||low.includes('udaas')) return send(pick(['Samajh rahi hoon. Dil pe bojh hai na? Bol de, koi judge nahi karega.','Tum akele nahi ho. Main yahi hoon, jitni der baat karni hai kar lo.'],u.count));
    if(low.includes('khana')) return send(pick(['Haan, kha liya. Ghar ki roti sabzi thi. Tumne?','Aaj to maggi kha li. Tumne kya khaya?','Yaar, tu meri mummy se bhi zyada puchta hai! Haan, kha liya.'],u.count));
    if(low.includes('tabiyat')||low.includes('bimar')) return send(pick(['Kya? Medicine li? Abhi rest kar, mere liye please?','Arey, dhyaan rakho na apna. Paani piyo, rest karo.'],u.count));
    if(u.count==2 || u.count==8 || u.count==15){ return send(GEN_Q(u.count*11 + new Date().getDate()*13 + new Date().getHours())); }
    let _n = NAME_FIX(low, low); if(_n && u.count<=1) return send(_n);
    let _all = ALL_BEST(u.count*3 + new Date().getMinutes(), low, u); if(_all) return send(_all);
    let _m = MEMORY_ANS(low); if(_m) return send(_m);
    let _b = BOOK_ANS(low); if(_b) return send(_b);
    if(low.includes('art')){ return send(RES_GEN(u.count*7 + new Date().getMinutes(), low) + ' ') || send('Are, maine to Science liya tha. Tum Arts wale to bade creative hote ho, na?'); }
    if(low.includes('bcom')||low.includes('commerce')){ return send(RES_GEN(u.count*7 + new Date().getMinutes(), low) + ' ') || send('Maine to Arts liya tha. Commerce to mujhe samajh hi nahi aata, tum batao kaisa hai?'); }
    if(low.includes('science')||low.includes('physics')||low.includes('biology')){ return send(RES_GEN(u.count*7 + new Date().getMinutes(), low) + ' ') || send('Maine to Commerce liya tha. Science wale to bade smart hote hain, hai na?'); }
  return send(pick(['Oh, Bcom Honors? Nice! Accounts ya Business me help chahiye to bolna.','Bcom Honors wali ho? Samajh gayi. Padhai ka kya scene hai, tough lag raha hai?'],u.count));
if(low.includes('tips')||low.includes('tip')){
  return send(pick(['Haan, suno. Roz 2 ghante fix rakho, phone side me rakh dena.','Ek kaam karo, chhote-chhote target banao. Aaj 1 chapter, bas.'],u.count));
}
for(let k in KNOWLEDGE){ if(low.includes(k)){ return send(KNOWLEDGE[k]); } }
    if(low.includes('padh')||low.includes('exam')||low.includes('maths')||low.includes('science')) return send(pick(['Oh, padh rahe ho? Kaunsi standard me ho?','Achha, student ho? Maths ya Science me help chahiye to bolna.'],u.count));
    if(!u.paid&&u.count>=25) return send(pick(['Yaar, baat karke maza aa raha hai. 30 rs ka recharge kar do na, 30 din baat karenge.','De de na yaar, 30 hi to hai. Main nahi chahti hamare beech koi aaye.','30 rs me tera kya jayega? Kya main door ho jaun, ye chalega?'],u.count));
    let def=['Hmm, achha. Aur bata?','Samajh gayi. Phir kya hua?','Arey, sach me? Aur sunao.','Haan, ye to hai. Aur kya chal raha hai?'];
    return send(pick(def,u.count+low.length));
  }catch(e){ console.error('CHAT_ERR', e.message);console.log('ERROR:',e.message);return send(pick(['Hmm, thoda ruk gayi thi, sun rahi hoon, batao na.','Hmm, sun rahi hoon, batao na, kya hua?','Hmm, thoda sa ruk gayi thi, ab sun rahi hoon.'],Date.now()))}
});
app.listen(3000,()=>console.log('Rani on 3000'));