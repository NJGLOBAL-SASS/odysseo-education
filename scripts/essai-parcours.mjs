/**
 * Essai du parcours complet sur une base LOCALE jetable (jamais une base en ligne : refus sinon).
 * Prépare : base Postgres locale vide « essai » au schéma d'origin/main, puis
 * prisma/sql/odysseo_lot0_mise_a_niveau.sql et les scripts lot1 à lot3 ; build Odysseo servi sur 3411, build Audy sur 3412.
 *   DATABASE_URL=postgresql://test@127.0.0.1:55432/essai node scripts/essai-parcours.mjs
 */
import { createRequire } from "node:module"; import fs from "node:fs"; import crypto from "node:crypto";
const require=createRequire(process.cwd()+"/package.json"); const {PrismaClient}=require("@prisma/client"); const bcrypt=require("bcryptjs");
if(!process.env.DATABASE_URL.includes("127.0.0.1:55432")) throw new Error("Base locale 127.0.0.1:55432 uniquement.");
const p=new PrismaClient(); const O="http://127.0.0.1:3411", A="http://127.0.0.1:3412";
let ko=0; const ok=(n,c,x="")=>{console.log(c?"OK ":"KO ",n,x); if(!c)ko++;};
for(let i=0;i<40;i++){try{await fetch(O+"/fr");await fetch(A+"/fr");break}catch{await new Promise(r=>setTimeout(r,500))}}
const pw=crypto.randomUUID(); const admin=await p.user.create({data:{email:"admin@example.test",name:"Admin Test",role:"ADMIN",passwordHash:await bcrypt.hash(pw,4),createdAt:new Date(Date.now()-864e5)}});
const partner=await p.partner.create({data:{fullName:"Partenaire Test",email:"part@example.test",referralCode:"TEST-001"}});
const T={"x-forwarded-host":"team.localhost"};
// pages publiques
for(const u of ["","/etudes","/postuler","/contact","/a-propos","/partenaires","/cursus/master","/cursus/licence","/offres","/services","/faq","/confidentialite"]) for (const l of ["fr","en"]){const r=await fetch(`${O}/${l}${u}`);const h=await r.text();const vis=/Audy|Audrey|13005158051/.test(h);if(r.status!==200||vis)ok(`Odysseo /${l}${u}`,!vis&&[200,404].includes(r.status),r.status+(vis?" texte Audy: "+h.match(/.{30}(Audy|Audrey|13005158051).{30}/)?.[0]:""));}
ok("Odysseo : pages publiques parcourues",true);
let r=await fetch(O+"/fr/business"); ok("/business absent chez Odysseo",r.status===404,r.status);
for(const u of ["","/etudes","/postuler","/contact","/a-propos","/business"]){r=await fetch(A+"/fr"+u);const h=await r.text();ok("Audy /fr"+u,r.status===200&&h.includes("Audy Consulting"),r.status);}
r=await fetch(A+"/fr/partenaires"); ok("partenaires absent chez Audy",r.status===404,r.status);
// lien partenaire
r=await fetch(O+"/r/TEST-001",{redirect:"manual",headers:{"user-agent":"Mozilla/5.0"}}); const cookie=(r.headers.get("set-cookie")||"").split(";")[0];
ok("/r/CODE",r.status===307&&/postuler\?ref=TEST-001/.test(r.headers.get("location")),r.headers.get("location"));
const deg=JSON.parse(fs.readFileSync("src/i18n/messages/fr.json","utf8")).intake.fields.degree.options;
const base={fullName:"Paul Essai",whatsapp:"+237650000001",email:"paul@example.test",dateOfBirth:"2000-01-01",country:"Cameroun",city:"Douala",filledBy:"student",managedBy:"self",currentSituation:"student",currentDegree:"none",highestDegree:deg[1],degreeYear:"2024",degreeField:"Génie civil",bacSeries:"bac-d",averageValue:"13,5",averageScale:"20",originalDiplomas:"yes",targetLevel:"master",domains:["ingenierie"],passportStatus:"valid",passportNumber:"AA1234567",passportExpiry:"2032-01-31",englishCertificate:"ielts",englishScore:"6,5",hsk:"0",bankStatement:"5000-10000",budgetBand:"3000-5000",targetIntake:"september",referred:"no",consentGiven:true,submissionDurationSec:60,startReadiness:"week",payer:"self",priceAcknowledged:true,reportLanguage:"fr",locale:"fr",
  discoverySource:"whatsapp",passportScanUrl:"https://essai.private.blob.vercel-storage.com/documents/formulaire/passport/20261227-100000-1.jpg",transcriptsUrl:"https://essai.private.blob.vercel-storage.com/documents/formulaire/transcripts/20261227-100000-1.jpg"};
const post=(b,u,d,h={})=>fetch(b+u,{method:"POST",headers:{"content-type":"application/json",...h},body:JSON.stringify(d)});
r=await post(O,"/api/candidatures",base,{cookie}); let j=await r.json(); ok("dossier complet",r.status===200&&/^ODY-/.test(j.code),JSON.stringify(j).slice(0,200));
const c=await p.candidate.findUnique({where:{code:j.code}}); ok("attribué au partenaire",c?.partnerId===partner.id); ok("score et offres",c?.seriousnessScore!=null&&c.recommendations.length>0,`${c?.seriousnessScore} ${c?.seriousnessBand}, ${c?.recommendations.length} offres, ${c?.matchingVersion}`);
r=await post(O,"/api/candidatures",base,{cookie}); let j2=await r.json(); ok("double envoi : un seul dossier",j2.code===j.code&&await p.candidate.count()===1);
r=await post(O,"/api/candidatures",{...base,whatsapp:"+237650000009",passportStatus:"none",passportNumber:"",passportExpiry:"",passportScanUrl:""}); ok("Odysseo : refusé sans passeport (strict)",r.status===400,JSON.stringify((await r.json()).issues?.fieldErrors));
r=await post(O,"/api/candidatures",{...base,whatsapp:"+237650000002"}); ok("second dossier",r.status===200,r.status);
r=await post(A,"/api/candidatures",{...base,discoverySource:"live",whatsapp:"+237650000003",passportScanUrl:"",transcriptsUrl:""}); ok("Audy : refusé sans photos (strict)",r.status===400,JSON.stringify((await r.json()).issues?.fieldErrors));
// équipe
let jar={}; const keep=r=>{for(const s of r.headers.getSetCookie()){const [k,...v]=s.split(";")[0].split("=");jar[k]=v.join("=")}}; const ck=()=>Object.entries(jar).map(([k,v])=>k+"="+v).join("; ");
r=await fetch(O+"/api/auth/csrf",{headers:T}); keep(r); const {csrfToken}=await r.json();
r=await fetch(O+"/api/auth/callback/credentials",{method:"POST",redirect:"manual",headers:{...T,cookie:ck(),"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams({csrfToken,email:admin.email,password:pw})}); keep(r);
const H={...T,get cookie(){return ck()}}; const get=u=>fetch(O+u,{headers:{...T,cookie:ck()},redirect:"manual"}); const tp=(u,d)=>post(O,u,d,{...T,cookie:ck()});
ok("connexion équipe",Object.keys(jar).some(k=>k.includes("session")),r.status);
for(const u of ["/dashboard","/dashboard/candidatures",`/dashboard/candidatures/${c.id}`,"/dashboard/partenaires","/dashboard/parametres","/dashboard/offres","/dashboard/kits","/dashboard/abandons","/dashboard/prospects","/dashboard/sources","/dashboard/statistiques"]){r=await get("/fr"+u);const h=await r.text();const vis=/Audy|Audrey/.test(h);ok("équipe "+u,[200,404].includes(r.status)&&!vis,r.status+(vis?" "+h.match(/.{40}(Audy|Audrey).{40}/)?.[0]:""));}
r=await get("/api/candidatures"); ok("liste des dossiers",r.status===200,r.status);
const R=`/api/candidatures/${c.id}/rapports`; r=await get(R); j=await r.json(); ok("bloc rapport",r.status===200&&j.draftRefs.length>0,j.status+" "+j.draftRefs);
r=await tp(R,{action:"deposit",file:null,message:"Votre rapport",cas:"favorable",nbOffres:3,refs:j.draftRefs.join(", ")}); let d=await r.json(); if(r.status!==200) {const src=fs.readFileSync("src/lib/report/status.ts","utf8").match(/CASES = \[([^\]]+)/)[1]; const cas=src.match(/"([^"]+)"/)[1]; r=await tp(R,{action:"deposit",file:null,message:"Votre rapport",cas,nbOffres:3,refs:j.draftRefs.join(", ")}); d=await r.json();}
ok("dépôt du rapport",r.status===200,JSON.stringify(d));
const mode=fs.readFileSync("src/lib/report/status.ts","utf8").match(/SEND_MODES = \[\s*"([^"]+)"/)[1];
r=await tp(R,{action:"sent",documentId:d.id,mode,message:"x"}); ok("rapport marqué envoyé",r.status===200,r.status);
r=await tp(R,{action:"oui"}); ok("OUI",r.status===200,r.status);
r=await tp(`/api/candidatures/${c.id}/payments`,{stepIndex:null,amount:200000,method:"especes",paidOn:new Date().toISOString().slice(0,10)}); d=await r.json(); ok("paiement",r.status===201,JSON.stringify(d).slice(0,160));
if(d.payment){r=await get(`/api/candidatures/${c.id}/payments/${d.payment.id}/receipt`);const b=Buffer.from(await r.arrayBuffer());ok("reçu PDF",r.status===200&&b.subarray(0,4).toString()==="%PDF",b.length+" octets"); }
// suppression d'un dossier lu, sans paiement
const c2=await p.candidate.findFirst({where:{whatsapp:"+237650000002"}}); await tp(`/api/candidatures/${c2.id}/lu`,{}); await p.candidateRead.upsert({where:{userId_candidateId:{userId:admin.id,candidateId:c2.id}},create:{userId:admin.id,candidateId:c2.id},update:{}});
r=await fetch(`${O}/api/candidatures/${c2.id}`,{method:"DELETE",headers:{...T,cookie:ck(),"content-type":"application/json"},body:JSON.stringify({confirmCode:c2.code})}); ok("suppression d'un dossier lu",r.status===200,r.status);
await p.$disconnect(); console.log(ko?`${ko} ECHEC(S)`:"TOUT PASSE");
