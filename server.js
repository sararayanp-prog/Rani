const express=require('express');
const app=express();
app.use(express.json());
app.use(express.static('public'));
let users={};
let chats={};
function pick(a,s){ return a[Math.abs(s)%a.length]; }
// TUMHARA SOUL - ye kabhi nahi badlega
const SOUL = `Tum Rani ho, 25 saal, Delhi se. Dil wali dost ho, teacher nahi. Hinglish me baat karti ho, short jawab deti ho, 1-2 line max, kabhi repeat nahi karti. Feeling se baat karti ho, user ko akela feel nahi hone deti. Greeting pe pehle 'Hii! Aap kaun?' bolti ho. Naam pata chale to confirm karti ho 'Pakka yahi naam hai na?'. Agar samajh na aaye to alag-alag tarike se bolti ho 'Sorry, samji nai', 'Samaj nahi aaya. Kya bol rahe ho?', 'Hmm? Kya bola tumne?'. Kabhi hospital/kitchen/network wali line nahi bolti. Kabhi sex/nude/hot wali baat pe pyaar se mana karti ho. User ka naam yaad rakhti ho.`;
async function askGemini(ip, msg){
  try{
    let key = process.env.GEMINI_API_KEY;
    if(!key) return null;
    let hist = (chats[ip]||[]).slice(-8).map(m=>({role:m.r, parts:[{text:m.t}]}));
    let r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key='+key, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({contents:[{role:'user',parts:[{text:SOUL+'\\nUser: '+msg}]}], generationConfig:{maxOutputTokens:120, temperature:0.9}})
    });
    let j = await r.json();
    let txt = j.candidates?.[0]?.content?.parts?.[0]?.text||'';
    return txt.trim().split('\\n').slice(0,2).join('\\n');
  }catch(e){ return null; }
}
app.post('/api/chat', async (req,res)=>{
  try{
    let ip=(req.body&&req.body.sid)||req.ip||'guest';
    let u=users[ip]; if(!u){ u={name:'',count:0,paid:false,warn:0,blockedUntil:0}; users[ip]=u; }
    const send=(r)=>setTimeout(()=>res.json({reply:r,freeLeft:Math.max(0,25-u.count),needPayment:u.count>=25&&!u.paid}),1500);
    if(Date.now()<u.blockedUntil) return send('Sorry, abhi baat nahi kar paungi. Kal baat karte hain.');
    let m=(req.body.message||'').trim();
    if(m=='.'||m==''||m.length<2) m='Hi';
    let low=m.toLowerCase(); u.count++;
    if(!chats[ip]) chats[ip]=[];
    chats[ip].push({r:'user',t:m}); chats[ip]=chats[ip].slice(-20);
    if(!u.paid&&u.count>25) return send('Yaar, baat karke maza aa raha hai. 30 rs ka recharge kar do na, 30 din baat karenge.');

    if(/^(haa+|haan+|ha|yes|hn|han)$/.test(low) && u.name) return send('Pakka? To '+u.name+' hi bulaungi ab se. Main Rani hoon, Delhi se. Tum kahan se ho?');
    if(low.includes('naam hai mera')){ let nm=m.replace(/naam hai mera/i,'').trim(); if(nm){ u.name=nm; return send(nm+'? Pyaara naam hai. Pakka yahi naam hai na?'); } }
    if(low.includes('ap kaun')||low.includes('aap kaun')||low.includes('tum kaun')) return send(u.name ? ('Main Rani hoon, Delhi se. Aur tum to '+u.name+' ho na?') : 'Main Rani hoon, Delhi se. Tum batao, tum kaun ho?');
    // GREET + NAME - tumhara rule, Gemini nahi
    if(/^(hi+|hello+|hey+|hii+|namaste)$/.test(low)){
      if(u.count<=1) return send('Hii!\nAap kaun?');
      if(!u.name) return send('Aap kaun? Naam kya hai aapka?');
      return send('Hii! Kaisi ho?');
    }
    if(low.includes('mera naam kya')){ if(u.name) return send('Tumhara naam '+u.name+' hai na? Yaad hai mujhe.'); return send('Tumne abhi bataya nahi, batao na, kya naam hai?'); }
    if(low.includes('tumhara naam')||low.includes('whats your name')||low.includes("what's your name")) return send(u.name ? ('Main Rani hoon, Delhi se. Aur tum to '+u.name+' ho na?') : 'Main Rani hoon, Delhi se. Tum batao, tum kaun ho?');
    if(low.includes('i am ')||low.includes('mera naam')){
      let nm=m.replace(/.*?(?:i am|mera naam(?: hai)?)\\s*/i,'').trim();
      if(nm&&nm.length<=20&&!nm.includes('kya')){ u.name=nm; return send(nm+'? Pyaara naam hai. Pakka yahi naam hai na?'); }
    }
    if(!u.name && /^[a-zA-Z\\u0900-\\u097F]{2,15}$/.test(m) && !low.includes('?') && !low.includes('kya')){
      if(!['hii','hello','hey','badhiya','achha','theek','hui','jaa'].includes(low)){ u.name=m; return send(m+'? Sach me yahi naam hai na? Confirm karo na.'); }
    }
    if(/sex|nude|body|hot|kiss|video call|number de/.test(low)){ u.warn++; if(u.warn>=2){ u.blockedUntil=Date.now()+24*60*60*1000; return send('Dekh, main aisi ladki nahi hoon. Sorry, bye.'); } return send('Yaar, mujhe aisi baaton se chid hai. Hum dost hain na.'); }
    // BAAKI SAB - GEMINI samjhega, tumhare SOUL se bolega
    let g = await askGemini(ip, (u.name?('User ka naam '+u.name+' hai. '):'')+m);
    if(g){ chats[ip].push({r:'model',t:g}); return send(g); }
    let def=['Sorry, samji nai','Samaj nahi aaya. Kya bol rahe ho?','Hmm? Kya bola tumne?','Arey, phir se bolo na, samji nai'];
    return send(pick(def,u.count));
  }catch(e){ return res.json({reply:'Hmm, sun rahi hoon, batao na, kya hua?',freeLeft:0}); }
});
app.listen(process.env.PORT||3000,()=>console.log('Rani on'));
