const express=require('express');
const {Pool}=require('pg');
const app=express();
app.use(express.json());
app.use(express.static('public'));
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:{rejectUnauthorized:false}});
let users={};
function pick(a,s){ return a[Math.abs(s)%a.length]; }
function save(ip,u){ pool.query('INSERT INTO rani_brain(ip,data,updated) VALUES($1,$2,$3) ON CONFLICT(ip) DO UPDATE SET data=EXCLUDED.data,updated=EXCLUDED.updated',[ip,JSON.stringify(u),Date.now()]).catch(()=>{}); }
app.post('/api/payment/webhook',async(req,res)=>{ try{ let ip=req.body?.payload?.payment?.entity?.notes?.ip||'guest'; await pool.query('INSERT INTO paid_users(ip,expiry) VALUES($1,$2) ON CONFLICT(ip) DO UPDATE SET expiry=EXCLUDED.expiry',[ip,Date.now()+30*24*60*60*1000]); }catch(e){} res.json({ok:true}); });
app.post('/api/chat',(req,res)=>{
  try{
    let ip=(req.body&&req.body.sid)||req.ip||'guest';
    let u=users[ip];
    if(!u){ u={name:'',count:0,paid:false,warn:0,blockedUntil:0}; users[ip]=u; }
    const send=(r)=>setTimeout(()=>res.json({reply:r,freeLeft:Math.max(0,25-u.count),needPayment:u.count>=25&&!u.paid}),2000);
    if(Date.now()<u.blockedUntil) return send('Sorry, abhi baat nahi kar paungi. Kal baat karte hain.');
    let m=(req.body.message||'').trim();
    if(m=='.'||m==''||m.length<2) m='Hi';
    let low=m.toLowerCase();
    u.count++; save(ip,u);
    if(!u.paid&&u.count>25) return send('Yaar, baat karke maza aa raha hai. 30 rs ka recharge kar do na, 30 din baat karenge.');
    // GREET FLOW - 3 step
    if(/^(hi+|hello+|hey+|hii+|namaste|namaskar)$/.test(low)){
      if(u.count<=1) return send('Hii!\nAap kaun?');
      if(!u.name) return send('Aap kaun? Naam kya hai aapka?');
      return send('Hii! Kaisi ho?');
    }
    if(!u.name){
      if(/^(hi+|hello+|hey+)$/.test(low)) return send('Hii!');
      // naam lag raha hai? 2-20 char, sirf letters
      if(/^[a-zA-Z\u0900-\u097F ]{2,20}$/.test(m) && !low.includes('kaha') && !low.includes('kahan') && !low.includes('kaise') && !low.includes('kya')){
        u.name=m; save(ip,u);
        return send('Hi '+m+'! Achha laga milke. Aur bata?');
      }
      return send('Naam kya hai aapka?');
    }
    if(u.count==2) return send('Main Rani hoon, Delhi se. Tum kahan se ho?');
    if(low.includes('kaha se')||low.includes('kahan rehti')) return send('Delhi se hoon. Aur tum?');
    if(low.includes('age')||low.includes('umar')) return send('25 ki hoon. Tum?');
    if(low.includes('khana')) return send('Haan, kha liya. Tumne?');
    if(low.includes('dil')||low.includes('akela')||low.includes('udaas')) return send('Tum akele nahi ho. Main yahi hoon, bol do.');
    if(low.includes('bore')) return send('Bore ho raha hai? Chalo baat karte hain. Aaj din kaisa gaya?');
    if(low.includes('nind')||low.includes('neend')) return send('Neend nahi aa rahi? Kya soch rahe ho?');
    if(/sex|nude|body|hot|kiss|video call|number de/.test(low)){ u.warn++; if(u.warn>=2){ u.blockedUntil=Date.now()+24*60*60*1000; return send('Dekh, main aisi ladki nahi hoon. Sorry, bye.'); } return send('Yaar, mujhe aisi baaton se chid hai. Hum dost hain na.'); }
    let def=['Hmm, achha. Aur bata?','Samajh gayi. Phir kya hua?','Arey, sach me? Aur sunao.','Haan, ye to hai. Aur kya chal raha hai?'];
    return send(pick(def,u.count+low.length));
  }catch(e){
    console.error('CHAT_ERR',e.message);
    return res.json({reply:'Hmm, sun rahi hoon, batao na, kya hua?',freeLeft:0});
  }
});
app.listen(process.env.PORT||3000,()=>console.log('Rani on'));
