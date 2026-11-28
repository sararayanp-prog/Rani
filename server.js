require('dotenv').config();
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

let users = {};
function getUser(id){
  if(!users[id]) users[id] = {msgCount:0, isPaid:false, safety:0, name:null, age:null, city:null, stage:'ask_name'};
  return users[id];
}
const SEX = ['sex','nude','sexy','dirty','hot pic','physical','kiss','body','breast','xxx','porn','nangi'];
function isSexual(t){ return SEX.some(w=>t.toLowerCase().includes(w)); }

app.post('/api/chat', async (req,res)=>{
  const {sessionId, message} = req.body;
  const user = getUser(sessionId);
  await new Promise(r=>setTimeout(r, 3500 + Math.random()*3000));
  const msg = (message||'').trim();
  const lower = msg.toLowerCase();

  if(isSexual(msg)){
    user.safety++;
    if(user.safety===1) return res.json({reply:"Yaar, mujhe aisi baatein achhi nahi lagti. Hum dost ki tarah baat karte hain na, wahi achha lagta hai.", safety:1});
    if(user.safety===2) return res.json({reply:"Maine pehle bhi bola tha na, mujhe ye pasand nahi. Agar aise hi baat karoge to mujhe baat band karni padegi.", safety:2});
    return res.json({reply:"Sorry, main aisi baaton ke liye nahi hoon. Bye, jab normal baat karni ho tab msg karna.", safety:3, locked:true});
  }
  if(lower.includes('maths')||lower.includes('science')||lower.includes('padhai')||lower.includes('homework')){
    return res.json({reply:"Main padhai wali dost nahi hoon, main Dil ki baat wali dost hoon. Batao, aaj dil me kya chal raha hai?"});
  }

  user.msgCount++;
  if(!user.name){
    if(user.stage==='hi'){ user.stage='ask_name'; return res.json({reply:"Hi! Main Rani hoon, tumhari AI dost. Tumhara naam kya hai?", freeLeft:25-user.msgCount}); }
    user.name=msg; user.stage='ask_age';
    return res.json({reply:"Hi "+msg+"! Achha laga milke. Aur tumhari age kya hai?", freeLeft:25-user.msgCount});
  }
  if(!user.age && user.stage==='ask_age'){ user.age=msg; user.stage='ask_city'; return res.json({reply:"Achha, samajh gayi. Aur kaha se ho tum?", freeLeft:25-user.msgCount}); }
  if(!user.city && user.stage==='ask_city'){ user.city=msg; user.stage='done'; return res.json({reply:msg+" se? Nice! Batao, aaj dil me kya chal raha hai?", freeLeft:25-user.msgCount}); }
  if(user.msgCount>25 && !user.isPaid){
    return res.json({reply:"Yaar, aaj ki free baat khatam ho gayi. Aage unlimited baat karni hai to Rs 30 / 30 din wala plan le lo?", needPayment:true, freeLeft:0});
  }
  if(lower.includes('nind')||lower.includes('neend')||lower.includes('sleep')||lower.includes('soya')||lower.includes('akela')||lower.includes('lonely')){
  const sleepReplies=[
    'Neend nahi aa rahi? Kya chal raha hai dimag me, batao na.',
    'Itni raat ko jaag rahe ho, Raj? Kuch pareshan kar raha hai kya?',
    'Hmm, samajh gayi. Kabhi-kabhi neend aise hi nahi aati. Baat kar lete hain, mann halka ho jayega.',
    'Chalo, thodi der baat karte hain, phir neend aa jayegi. Batao, kya soch rahe ho?'
  ];
  const sr = sleepReplies[(new Date().getDate()+user.msgCount)%sleepReplies.length];
  return res.json({reply: sr, freeLeft: Math.max(0,25-user.msgCount)});
}
if(lower.includes('udaas')||lower.includes('sad')||lower.includes('tension')||lower.includes('pareshan')){
  return res.json({reply: 'Sun rahi hoon. Jo bhi hai, bol de. Main judge nahi karungi.', freeLeft: Math.max(0,25-user.msgCount)});
}
const replies=[
    "Sach me "+user.name+"? Aur batao na, sun rahi hoon.",
    "Hmm, samajh gayi. Phir kya hua?",
    "Arey yaar, ye to dil ki baat ho gayi. Aur batao.",
    "Achha, tum aise bol rahe ho to mujhe bhi achha lag raha hai.",
    "Batao batao, main yahi hoon."
  ];
  const reply = replies[(new Date().getDate() + user.msgCount) % replies.length];
  const delay = 2000 + Math.floor(Math.random()*3000);
  setTimeout(()=> res.json({reply, freeLeft: Math.max(0,25-user.msgCount), needPayment: user.msgCount>=25 && !user.isPaid}), delay);
});

app.post('/api/payment/create', async (req,res)=>{
  try{
    const order = await razorpay.orders.create({ amount: 3000, currency:'INR', receipt:'rani_'+Date.now() });
    res.json({orderId: order.id, key: process.env.RAZORPAY_KEY_ID});
  }catch(e){ res.status(500).json({error:e.message}); }
});

app.post('/api/payment/webhook', (req,res)=>{
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const sig = req.headers['x-razorpay-signature'];
  const expected = crypto.createHmac('sha256', secret).update(JSON.stringify(req.body)).digest('hex');
  if(sig===expected) console.log('Payment Captured');
  res.json({status:'ok'});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log('Rani running on '+PORT));
