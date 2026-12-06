import {ownerShop,shopDetails,rejectShopAuthorityFields} from './shop-management.mjs';
import {themeAssetColors,renderThemeAsset} from './theme-assets.mjs';
import {CATALOG_CONFIG as catalogConfig} from '../web/shop-pricing-config.mjs?v=20261017-final';
import {shopOfferApi} from './shop-offers.mjs';
import {createApplicationImageStorage} from './image-storage.mjs';
import {openApplicationDatabase} from './database.mjs';
import {withTransaction} from './db-utils.mjs';
import {listModels,getModel,archivedModel} from './catalog-read.mjs';
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';
import { randomUUID, randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { config } from '../lib/config.ts';
import { migrateAsync } from './migrate.mjs';
import {securitySettings,adminAuthRoutes} from './admin-auth.mjs';
import {adminApi} from './admin-api.mjs';
import {discover} from './discovery.mjs';
import {querySimulatedStock} from './simulated-stock.mjs';
import { sampleData, categories } from '../lib/seed.ts';
import { availability,rank,compareBest,distanceKm,isOpen } from '../lib/rules.ts';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dataDir=path.resolve(root,process.env.VERCEL==='1'?path.join(os.tmpdir(),'nearbuy-vercel'):process.env.LOCAL_DATA_DIR||'.local');
mkdirSync(dataDir,{recursive:true});mkdirSync(path.join(dataDir,'uploads'),{recursive:true});
const seedDb=path.join(root,'local','seed.sqlite'),liveDb=path.join(dataDir,'stock.sqlite');
if(process.env.VERCEL==='1'&&existsSync(seedDb)){let needCopy=false;try{if(!existsSync(liveDb))needCopy=true;else if(statSync(liveDb).size<1000000||statSync(liveDb).mtimeMs<statSync(seedDb).mtimeMs)needCopy=true;}catch{needCopy=true;}if(needCopy)try{copyFileSync(seedDb,liveDb);}catch{}}
const imageStorage=createApplicationImageStorage({directory:path.join(dataDir,'uploads')});
const db=openApplicationDatabase({dataDir});
if(db.kind==='sqlite')await db.exec(process.env.VERCEL==='1'?'PRAGMA journal_mode=MEMORY;':'PRAGMA journal_mode=WAL;');
await db.exec(readFileSync(path.join(root,'local','schema.sql'),'utf8'));
await migrateAsync(db);
const id=()=>randomUUID(),now=()=>new Date().toISOString(),hash=s=>createHash('sha256').update(s).digest('hex');
const all=(sql,...args)=>db.prepare(sql).all(...args),one=(sql,...args)=>db.prepare(sql).get(...args),run=(sql,...args)=>db.prepare(sql).run(...args);
function transaction(fn){return withTransaction(db,fn);}
function fail(status,message){throw Object.assign(new Error(message),{status});}
function text(v,max=200){if(typeof v!=='string'||!v.trim()||v.length>max)fail(400,`Please enter valid text (up to ${max} characters).`);return v.trim();}
async function audit(actor,kind,target,details={},connection=db){const fields='id,actor_id,kind,target_id,details,created_at';await connection.prepare(`INSERT INTO admin_actions(${fields}) VALUES (?,?,?,?,?,?)`).run(id(),actor,kind,target,JSON.stringify(details),now());}
async function insert(table,entry,connection=db){const fields=Object.keys(entry);await connection.prepare(`INSERT OR IGNORE INTO ${table} (${fields.join(',')}) VALUES (${fields.map(()=>'?').join(',')})`).run(...Object.values(entry));}
async function seed(actor='system'){await transaction(async tx=>{for(const [table,entries] of Object.entries(sampleData()))for(const entry of entries){const value=table==='shops'&&entry.status==='verified'?{...entry,status:'active'}:entry;await tx.prepare(`INSERT OR IGNORE INTO ${table} (${Object.keys(value).join(',')}) VALUES (${Object.keys(value).map(()=>'?').join(',')})`).run(...Object.values(value));}await tx.prepare('INSERT INTO admin_actions(id,actor_id,kind,target_id,details,created_at) VALUES (?,?,?,?,?,?)').run(id(),actor,'seed','sample-data',JSON.stringify({shops:20,products:80}),now());});}
if(!await one('SELECT id FROM categories LIMIT 1')){if(process.env.SEED_SAMPLE_DATA!=='0'&&process.env.SEED_SAMPLE_DATA!=='false'){await seed();}for(const category of categories)await insert('categories',category);}
const security=securitySettings(dataDir);
export function createRateLimiter({readLimit=60,writeLimit=15,windowMs=60000,burstLimit=15,burstWindowMs=2000,violationLimit=3,violationWindowMs=120000,blockDurationMs=300000,now=()=>Date.now()}={}){
 const buckets=new Map(),bursts=new Map(),violations=new Map(),blockedIps=new Map(),suspiciousHitsByIp=new Map();
 let totalAllowed=0,suspiciousHits=0,checks=0;
 function recordSuspicious(ip){suspiciousHits++;suspiciousHitsByIp.set(ip,(suspiciousHitsByIp.get(ip)||0)+1);}
 function prune(t){
  for(const [k,list] of buckets){const fresh=list.filter(ts=>ts>t-windowMs);if(fresh.length)buckets.set(k,fresh);else buckets.delete(k);}
  for(const [k,list] of bursts){const fresh=list.filter(ts=>ts>t-burstWindowMs);if(fresh.length)bursts.set(k,fresh);else bursts.delete(k);}
  for(const [k,list] of violations){const fresh=list.filter(ts=>ts>t-violationWindowMs);if(fresh.length)violations.set(k,fresh);else violations.delete(k);}
  for(const [k,entry] of blockedIps){if(t>=entry.blockedUntil)blockedIps.delete(k);}
 }
 function check(ip,bucket='read'){
  const t=now();
  if(++checks%500===0)prune(t);
  const activeBlock=blockedIps.get(ip);
  if(activeBlock){
   if(t<activeBlock.blockedUntil){recordSuspicious(ip);return {allowed:false,status:429,retryAfter:Math.max(1,Math.ceil((activeBlock.blockedUntil-t)/1000)),reason:activeBlock.reason,blocked:true};}
   blockedIps.delete(ip);
  }
  const burstList=(bursts.get(ip)||[]).filter(ts=>ts>t-burstWindowMs);
  burstList.push(t);
  bursts.set(ip,burstList);
  if(burstList.length>burstLimit){
   blockedIps.set(ip,{blockedUntil:t+blockDurationMs,blockedAt:t,reason:'burst_spam'});
   recordSuspicious(ip);
   return {allowed:false,status:429,retryAfter:Math.max(1,Math.ceil(blockDurationMs/1000)),reason:'burst_spam',blocked:true};
  }
  const limit=bucket==='write'?writeLimit:readLimit,key=`${ip}:${bucket}`;
  const timestamps=(buckets.get(key)||[]).filter(ts=>ts>t-windowMs);
  if(timestamps.length>=limit){
   buckets.set(key,timestamps);
   recordSuspicious(ip);
   const vList=(violations.get(ip)||[]).filter(ts=>ts>t-violationWindowMs);
   vList.push(t);
   violations.set(ip,vList);
   if(vList.length>=violationLimit){
    blockedIps.set(ip,{blockedUntil:t+blockDurationMs,blockedAt:t,reason:'repeated_violations'});
    return {allowed:false,status:429,retryAfter:Math.max(1,Math.ceil(blockDurationMs/1000)),reason:'repeated_violations',blocked:true};
   }
   return {allowed:false,status:429,retryAfter:Math.max(1,Math.ceil((timestamps[0]+windowMs-t)/1000)),reason:'rate_limit_exceeded',blocked:false};
  }
  timestamps.push(t);
  buckets.set(key,timestamps);
  totalAllowed++;
  return {allowed:true,remaining:limit-timestamps.length,limit};
 }
 function getStats(){
  const t=now(),activeBlockedIps=[];
  for(const [ip,entry] of blockedIps){
   if(t<entry.blockedUntil)activeBlockedIps.push({ip,reason:entry.reason,blockedAt:new Date(entry.blockedAt).toISOString(),blockedUntil:new Date(entry.blockedUntil).toISOString(),retryAfterSeconds:Math.max(1,Math.ceil((entry.blockedUntil-t)/1000))});
   else blockedIps.delete(ip);
  }
  return {activeBlockedIps,suspiciousHitCounts:{total:suspiciousHits,byIp:Object.fromEntries(suspiciousHitsByIp)},totalAllowedRequests:totalAllowed};
 }
 return {check,getStats};
}
export const rateLimiter=createRateLimiter();
async function rate(key,max=30,seconds=3600){const k=hash(key+':'+Math.floor(Date.now()/(seconds*1000)));await run('INSERT INTO rate_limits VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1',k,new Date(Date.now()+seconds*1000).toISOString());if((await one('SELECT count FROM rate_limits WHERE id=?',k)).count>max)fail(429,'Too many requests. Please try again later.');}
async function current(req){
 const token=req.headers.cookie?.match(/(?:^|; )nearby_session=([^;]+)/)?.[1];
 if(!token)return null;
 const tokenDigest=hash(token);
 const u=await one("SELECT users.id,users.email,users.role FROM users JOIN sessions ON sessions.user_id=users.id WHERE sessions.id=? AND sessions.expires_at>? AND users.deleted_at IS NULL AND users.role IN ('owner','shop') AND users.status='active'",tokenDigest,now());
 return u?{...u,userId:u.id,displayName:u.email}:null;
}
async function user(req){const u=await current(req);if(!u)fail(401,'Sign in to manage your shop.');return u;}
async function owned(req,shopId){return ownerShop(db,await user(req),shopId,{editable:true});}
async function dataset(){const tables=await Promise.all(['shops','products','listings','categories','reviews'].map(async t=>[t,await all(`SELECT * FROM ${t} WHERE deleted_at IS NULL`)]));tables.push(['reports',await all('SELECT * FROM reports')]);return Object.fromEntries(tables);}
function enrich(d,origin=null){const shops=new Map(d.shops.map(s=>[s.id,s])),products=new Map(d.products.map(p=>[p.id,p]));return d.listings.map(l=>{const shop=shops.get(l.shop_id),product=products.get(l.product_id);if(!shop||!product)return null;const distance=origin&&shop.lat!==null&&shop.lng!==null?distanceKm(origin,shop):null,reviews=d.reviews.filter(r=>r.shop_id===shop.id),rating=reviews.length?reviews.reduce((a,r)=>a+r.rating,0)/reviews.length:null;return {...l,shop,product,distance,rating,reviewCount:reviews.length,open:shop.hours?isOpen(shop.hours):null,availability:availability(l,d.reports),rank:rank(l,distance??50,rating,reviews.length,d.reports)};}).filter(Boolean).sort(compareBest);}
function publicListings(d,origin){return enrich(d,origin).filter(l=>l.shop.status==='active'&&!l.availability.hidden);}
function json(res,data,status=200,cookie,cacheControl='no-store'){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':cacheControl,...(cookie?{'Set-Cookie':cookie}:{})});res.end(JSON.stringify(data));}
function cookie(name,value,maxAge){return `${name}=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${process.env.COOKIE_SECURE==='1'||process.env.VERCEL==='1'?'; Secure':''}`;}
async function event(actor,before,after,kind,connection=db){await connection.prepare('INSERT INTO listing_events VALUES (?,?,?,?,?,?,?)').run(id(),after.id,actor,kind,JSON.stringify(before),JSON.stringify(after),now());}
function validListing(b){if(!['in_stock','low_stock','out_of_stock'].includes(b.status_reported))fail(400,'Choose a stock status.');if(!config.currencies.includes(b.currency))fail(400,'Choose INR or USD.');if(!Number.isFinite(Number(b.price_min))||Number(b.price_min)<=0||Number(b.price_min)>1e9)fail(400,'Enter a positive price.');if(b.price_max!==''&&b.price_max!=null&&(!Number.isFinite(Number(b.price_max))||Number(b.price_max)<Number(b.price_min)))fail(400,'Maximum price must be at least the minimum price.');if(b.quantity!==''&&b.quantity!=null&&(!Number.isInteger(Number(b.quantity))||Number(b.quantity)<0))fail(400,'Quantity must be a non-negative whole number.');}
async function createShop(req,b){const u=await current(req),details=await shopDetails(db,b);const shop={id:id(),owner_id:u?.id||null,city:config.city,lat:null,lng:null,phone:null,pincode:null,hours:null,photos:'[]',categories:'[]',...details,status:'pending',verification_status:'unverified',verified_at:null};await transaction(async tx=>{await insert('shops',shop,tx);await audit(u?.id||'visitor','shop_submit',shop.id,{visitor:!u},tx);});return shop;}

async function handleApi(req,res,url,b){const route=url.pathname.slice(5),p=url.searchParams,ip=(process.env.VERCEL==='1'||process.env.TRUST_PROXY==='1'?String(req.headers['x-forwarded-for']||'').split(',')[0].trim():'')||req.socket?.remoteAddress||'unknown';
 if(req.method==='GET'&&route==='admin/rate-limit-stats'){
  let authStatus=null,authData=null,authCookie;
  try{await adminApi({db,req,res,url,body:b,json:(_res,data,status=200,c)=>{authStatus=status;authData=data;authCookie=c;}});}catch(e){if(e.status!==404)throw e;authStatus=404;}
  if(authStatus&&authStatus!==404)return json(res,authData,authStatus,authCookie);
  return json(res,rateLimiter.getStats());
 }
 if(process.env.ENABLE_RATE_LIMIT==='1'||!process.env.NODE_TEST_CONTEXT){
  const rl=rateLimiter.check(ip,req.method==='GET'||req.method==='HEAD'?'read':'write');
  if(!rl.allowed){res.writeHead(429,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Retry-After':String(rl.retryAfter)});res.end(JSON.stringify({error:'Too many requests. Please try again later.',retryAfter:rl.retryAfter,reason:rl.reason}));return;}
 }
 if(route==='admin'||route.startsWith('admin/')){if(await adminAuthRoutes({db,req,res,route,body:b,settings:security,json,rate}))return;return await adminApi({db,req,res,url,body:b,json});}
 if(route.startsWith('shop/')){const owner=await user(req);await rate('shop-offers:'+owner.id,catalogConfig.shopRequestLimit);return shopOfferApi({db,req,res,url,body:b,user:owner,json});}
 if(req.method==='GET'){
  if(route==='runtime')return json(res,{release:'20261017-final',features:{catalogues:true,shopPrices:true,themeTokens:true,componentSystem:true,buyerDesign:true,workspaceDesign:true,adminDesign:true,groupedCatalog:!!(await one('SELECT id FROM catalog_products WHERE deleted_at IS NULL LIMIT 1'))}},200,undefined,'public, max-age=300, stale-while-revalidate=600');
  if(route==='session')return json(res,{user:await current(req),config,ownerAutoApproval:false});
  if(route==='shops')return json(res,{shops:await all("SELECT * FROM shops WHERE status='active' AND deleted_at IS NULL AND sample=0 ORDER BY area,name")});
  if(route==='simulation'||route==='catalogue-assignments')return json(res,await querySimulatedStock(db,dataDir,p));
  if(route==='models'||route==='products')return json(res,await listModels(db,p));
  if(route.startsWith('models/')){const productId=decodeURIComponent(route.slice(7)),model=await getModel(db,productId,p.get('shop')||'')||await archivedModel(db,productId);if(!model)fail(404,'Product not found.');return json(res,model);}
  if(route.startsWith('catalog-shops/')){const shopId=decodeURIComponent(route.slice(14)),shop=await one("SELECT * FROM shops WHERE id=? AND status='active' AND deleted_at IS NULL",shopId);if(!shop)fail(404,'Shop not found.');const filter=new URLSearchParams(p);filter.set('shop',shopId);const [result,categories]=await Promise.all([listModels(db,filter),all("SELECT c.id,c.name,count(DISTINCT v.product_id) AS count FROM offers o JOIN catalog_variants v ON v.id=o.variant_id JOIN categories c ON c.id=(SELECT category_id FROM catalog_products WHERE id=v.product_id) WHERE o.shop_id=? AND o.approval_status='approved' AND v.deleted_at IS NULL GROUP BY c.id ORDER BY c.name",shopId)]);return json(res,{shop,models:result.models,categories,categoryName:categories.find(c=>c.id===p.get('category'))?.name||null});}
  if(route==='catalogue')return json(res,await all('SELECT * FROM products WHERE deleted_at IS NULL AND canonical_id IS NULL'));
  if(route==='search'){const result=await discover(db,p),q=(p.get('q')||'').slice(0,150);if(q){await rate('search:'+ip,600);await insert('search_logs',{id:id(),query:q,results_count:result.listings.length,zero_result:result.listings.length?0:1,kind:'search',created_at:now()});}return json(res,result);}
  if(route.startsWith('shops/')){const d=await dataset(),s=d.shops.find(s=>s.id===route.slice(6)&&s.status==='active');if(!s)fail(404,'Shop not found.');return json(res,{shop:s,listings:enrich(d).filter(l=>l.shop_id===s.id)});}
  if(route.startsWith('products/')){const d=await dataset(),product=d.products.find(v=>v.id===route.slice(9));if(!product)fail(404,'Product not found.');return json(res,{product,listings:publicListings(d).filter(l=>l.product_id===product.id)});}
  if(route==='owner'){const u=await user(req);const d=await dataset(),ownerShops=d.shops.filter(s=>s.owner_id===u.id);const counts=await all('SELECT shop_id,kind,sum(count) AS count FROM shop_counts WHERE day>=? GROUP BY shop_id,kind',new Date(Date.now()-7*86400000).toISOString().slice(0,10));return json(res,{shops:ownerShops,listings:enrich(d).filter(l=>l.shop.owner_id===u.id),products:d.products,categories:d.categories,counts:counts.filter(c=>d.shops.some(s=>s.id===c.shop_id&&s.owner_id===u.id))});}
  fail(404,'Endpoint not found.');
 }
 if(req.method!=='POST')fail(405,'Method not allowed.');
 if(route==='auth/signup'||route==='auth/login'){await rate('auth:'+ip,20);const email=text(b.email,200).toLowerCase(),password=text(b.password,128);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<10)fail(400,'Use a valid email and a password of at least 10 characters.');let u=await one('SELECT * FROM users WHERE email=? AND deleted_at IS NULL',email);if(route.endsWith('signup')){if(u)fail(409,'An account with this email already exists. Sign in instead.');const salt=randomBytes(16).toString('hex');const entry={id:id(),email,password_hash:salt+':'+scryptSync(password,salt,64).toString('hex'),role:'owner',created_at:now()};await insert('users',entry);u=entry;}else{const [salt,h]=u?.password_hash?.split(':')??[];if(!u||!h||Buffer.from(h,'hex').length!==64||!timingSafeEqual(Buffer.from(h,'hex'),scryptSync(password,salt,64)))fail(401,'Email or password is incorrect.');}if(!['owner','shop'].includes(u.role))fail(403,'Use the separate administrator sign-in for this account.');if(u.status&&u.status!=='active')fail(403,'Your shop account is awaiting approval or suspended.');const token=randomBytes(32).toString('hex');await insert('sessions',{id:hash(token),user_id:u.id,expires_at:new Date(Date.now()+7*86400000).toISOString()});return json(res,{ok:true,role:'owner',user:{id:u.id,email:u.email,role:u.role}},200,cookie('nearby_session',token,7*86400));}
 if(route==='auth/logout'){const t=req.headers.cookie?.match(/(?:^|; )nearby_session=([^;]+)/)?.[1];if(t){const tokenDigest=hash(t);await run('DELETE FROM sessions WHERE id=?',tokenDigest);await audit('owner','owner_logout',tokenDigest);}return json(res,{ok:true},200,cookie('nearby_session','',0));}
 if(route==='shop-details'){const u=await user(req);let shop;await transaction(async tx=>{const before=await ownerShop(tx,u,b.shop_id,{editable:true}),values=await shopDetails(tx,b,before),keys=Object.keys(values);if(!keys.length)fail(400,'Choose shop details to update.');await tx.prepare('UPDATE shops SET '+keys.map(k=>k+'=?').join(',')+',updated_at=? WHERE id=?').run(...keys.map(k=>values[k]),now(),before.id);await audit(u.id,'owner_shop_details',before.id,{fields:keys},tx);shop=await tx.prepare('SELECT * FROM shops WHERE id=?').get(before.id);});return json(res,{ok:true,shop});}
 if(route==='shop-resubmit'){const u=await user(req);rejectShopAuthorityFields(b);let shop;await transaction(async tx=>{const before=await ownerShop(tx,u,b.shop_id,{editable:true});if(before.status!=='rejected')fail(409,'Only a rejected listing can be submitted for another review.');await shopDetails(tx,{name:before.name,address:before.address,area:before.area},before);await tx.prepare("UPDATE shops SET status='pending',updated_at=? WHERE id=?").run(now(),before.id);await audit(u.id,'shop_resubmitted',before.id,{},tx);shop=await tx.prepare('SELECT * FROM shops WHERE id=?').get(before.id);});return json(res,{ok:true,shop});}
 if(route==='shops'){const owner=await current(req);await rate('shop:'+(owner?.id||ip),10,86400);return json(res,{ok:true,shop:await createShop(req,b)});}
 if(route==='listings'){const u=await user(req);await owned(req,b.shop_id);validListing(b);if(!await one('SELECT id FROM products WHERE id=? AND deleted_at IS NULL AND canonical_id IS NULL',b.product_id))fail(400,'Choose a catalogue product.');if(await one('SELECT id FROM listings WHERE shop_id=? AND product_id=? AND deleted_at IS NULL',b.shop_id,b.product_id))fail(409,'This product is already listed. Edit it instead.');const listing={id:id(),shop_id:b.shop_id,product_id:b.product_id,price_min:Number(b.price_min),price_max:b.price_max?Number(b.price_max):null,currency:b.currency,negotiable:b.negotiable?1:0,quantity:b.quantity===''||b.quantity==null?null:Number(b.quantity),status_reported:b.status_reported,last_confirmed_at:now(),confirmed_by:'owner'};await transaction(async tx=>{await insert('listings',listing,tx);await event(u.id,null,listing,'create',tx);});return json(res,{ok:true});}
 if(route==='confirm'){const u=await user(req);await owned(req,b.shop_id);if(b.status&&!['in_stock','low_stock','out_of_stock'].includes(b.status))fail(400,'Invalid status.');const ls=(await all('SELECT * FROM listings WHERE shop_id=? AND deleted_at IS NULL',b.shop_id)).filter(l=>!b.listing_id||l.id===b.listing_id);await transaction(async tx=>{for(const l of ls){const next={...l,status_reported:b.status??l.status_reported,last_confirmed_at:now(),confirmed_by:'owner'};await tx.prepare('UPDATE listings SET status_reported=?,last_confirmed_at=?,confirmed_by=? WHERE id=?').run(next.status_reported,next.last_confirmed_at,'owner',l.id);await event(u.id,l,next,'confirm',tx);}});return json(res,{ok:true,count:ls.length});}
 if(route==='listing-edit'){const u=await user(req),l=await one('SELECT * FROM listings WHERE id=? AND deleted_at IS NULL',b.id);if(!l)fail(404,'Listing not found.');await owned(req,l.shop_id);validListing(b);const after={...l,...b,last_confirmed_at:now(),confirmed_by:'owner'};await transaction(async tx=>{await tx.prepare('UPDATE listings SET price_min=?,price_max=?,currency=?,negotiable=?,quantity=?,status_reported=?,last_confirmed_at=?,confirmed_by=? WHERE id=?').run(Number(b.price_min),b.price_max?Number(b.price_max):null,b.currency,b.negotiable?1:0,b.quantity===''||b.quantity==null?null:Number(b.quantity),b.status_reported,after.last_confirmed_at,'owner',l.id);await event(u.id,l,after,'edit',tx);});return json(res,{ok:true});}
 if(route==='reports'){await rate('report:'+ip,20);const l=await one('SELECT * FROM listings WHERE id=? AND deleted_at IS NULL',b.listing_id);if(!l)fail(404,'Listing not found.');if(!['available','out_of_stock','wrong_price','closed','wrong_product'].includes(b.kind))fail(400,'Choose a report type.');const token=req.headers.cookie?.match(/(?:^|; )nearby_device=([^;]+)/)?.[1]??id(),device=hash('device:'+token),ipHash=hash('ip:'+ip);if(await one('SELECT id FROM reports WHERE listing_id=? AND kind=? AND (device_hash=? OR ip_hash=?) AND created_at>?',l.id,b.kind,device,ipHash,new Date(Date.now()-48*3600000).toISOString()))fail(409,'Your report has already been counted.');await insert('reports',{id:id(),listing_id:l.id,kind:b.kind,device_hash:device,ip_hash:ipHash,created_at:now()});return json(res,{ok:true},200,cookie('nearby_device',token,31536000));}
 if(route==='shop-view'||route==='direction-tap'){await rate('direction:'+ip,100);const s=await one('SELECT id FROM shops WHERE id=? AND status=? AND deleted_at IS NULL',b.shop_id,'active');if(s)await run('INSERT INTO shop_counts(shop_id,day,kind,count) VALUES (?,?,?,1) ON CONFLICT(shop_id,day,kind) DO UPDATE SET count=count+1',s.id,now().slice(0,10),route==='shop-view'?'views':'direction_taps');return json(res,{ok:true});}
 if(route==='upload'){await user(req);await rate('upload:'+ip,30);if(typeof b.image!=='string'||!b.image.startsWith('data:image/jpeg;base64,'))fail(400,'Use a JPEG image.');const image=Buffer.from(b.image.split(',')[1],'base64');if(image.length>650000||image[0]!==255||image[1]!==216)fail(400,'Image must be a JPEG under 650 KB.');const asset=await imageStorage.upload(image,id()+'.jpg');return json(res,{url:asset.url});}
 fail(404,'Endpoint not found.');
}
const mime={'.mjs':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.ttf':'font/ttf','.webp':'image/webp'};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const port=Number(process.env.PORT||3000);
const allowedHosts=new Set(['localhost:'+port,'127.0.0.1:'+port,...[process.env.RENDER_EXTERNAL_HOSTNAME||'',...(process.env.ALLOWED_HOSTS||'').split(',')].map(value=>value.trim().toLowerCase()).filter(Boolean)]);
const requestProtocol=req=>String(req.headers['x-forwarded-proto']||'http').split(',')[0].trim().toLowerCase()==='https'?'https:':'http:';
const requestOrigin=req=>requestProtocol(req)+'//'+req.headers.host;
const staticCache=new Map();
function getStaticAsset(full,isThemeRendered){const mtime=statSync(full).mtimeMs,cached=staticCache.get(full);if(cached&&cached.mtime===mtime)return cached.content;let content=readFileSync(full);if(isThemeRendered){const tokens=readFileSync(path.join(root,'web','tokens.css'),'utf8');content=Buffer.from(renderThemeAsset(content.toString('utf8'),themeAssetColors(tokens)));}staticCache.set(full,{mtime,content});return content;}
let cachedHtmlTemplate=null,cachedHtmlMtime=0;
function getHtmlTemplate(){const indexPath=path.join(root,'web','index.html'),tokensPath=path.join(root,'web','tokens.css');const mtime=statSync(indexPath).mtimeMs+statSync(tokensPath).mtimeMs;if(cachedHtmlTemplate&&cachedHtmlMtime===mtime)return cachedHtmlTemplate;const raw=readFileSync(indexPath,'utf8'),tokens=readFileSync(tokensPath,'utf8');cachedHtmlTemplate=renderThemeAsset(raw,themeAssetColors(tokens));cachedHtmlMtime=mtime;return cachedHtmlTemplate;}
export async function applicationHandler(req,res){try{const host=String(req.headers.host||'').toLowerCase();if(process.env.VERCEL!=='1'&&!allowedHosts.has(host)&&!host.endsWith('.vercel.app')&&!process.env.VERCEL_URL?.toLowerCase().startsWith(host))fail(403,'Use the configured website address.');const url=new URL(req.url,`http://127.0.0.1:${port}`);res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://tile.openstreetmap.org; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'");if(url.pathname==='/healthz'&&req.method==='GET'){await one('SELECT 1');res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});return res.end('ok');}if(url.pathname.startsWith('/api/')){let body={};if(req.method==='POST'){const origin=req.headers.origin;let parsedOrigin;try{parsedOrigin=new URL(origin);}catch{}if(!parsedOrigin||parsedOrigin.host.toLowerCase()!==host||parsedOrigin.protocol!==requestProtocol(req))fail(403,'Invalid request origin.');if(!req.headers['content-type']?.startsWith('application/json'))fail(415,'Send JSON.');const chunks=[];let size=0;for await(const c of req){size+=c.length;if(size>1000000)fail(413,'Request too large.');chunks.push(c);}try{body=JSON.parse(Buffer.concat(chunks).toString()||'{}');}catch{fail(400,'Invalid JSON.');}if(!body||typeof body!=='object'||Array.isArray(body))fail(400,'Send a JSON object.');}return await handleApi(req,res,url,body);}
 if(!['GET','HEAD'].includes(req.method))fail(405,'Method not allowed.');
 if(security.legacyAdminPath&&url.pathname===security.legacyAdminPath){res.writeHead(301,{Location:'/control'+url.search});return res.end();}
 if(url.pathname==='/admin')fail(404,'Admin is available only at your private local URL.');
 const allowed={'/buyer.css':'web/buyer.css','/workspace.css':'web/workspace.css','/admin.css':'web/admin.css','/components.css':'web/components.css','/tokens.css':'web/tokens.css','/fonts/Inter-Regular.ttf':'web/fonts/Inter-Regular.ttf','/fonts/Inter-SemiBold.ttf':'web/fonts/Inter-SemiBold.ttf','/fonts/Inter-Bold.ttf':'web/fonts/Inter-Bold.ttf','/catalog-admin-ui.mjs':'web/catalog-admin-ui.mjs','/admin-shop-tools.mjs':'web/admin-shop-tools.mjs','/shop-status.mjs':'web/shop-status.mjs','/shop-workspace-view.mjs':'web/shop-workspace-view.mjs','/shop-model-ui.mjs':'web/shop-model-ui.mjs','/catalog-ui.mjs':'web/catalog-ui.mjs','/variant-selection.mjs':'web/variant-selection.mjs','/theme.js':'web/theme.js','/shop-pricing.mjs':'web/shop-pricing.mjs','/shop-pricing-config.mjs':'web/shop-pricing-config.mjs','/simulation.mjs':'web/simulation.mjs','/public-content.mjs':'web/public-content.mjs','/admin.mjs':'web/admin.mjs','/icons.mjs':'web/icons.mjs','/maps.mjs':'web/maps.mjs','/app.js':'web/app.js','/styles.css':'web/styles.css','/sw.js':'web/sw.js','/manifest.webmanifest':'web/manifest.webmanifest','/icon.svg':'web/icon.svg','/logo.png':'web/logo.png','/dark-background.png':'web/dark-background.png','/light-background.png':'web/light-background.png','/light-background-2.png':'web/light-background-2.png','/images/owner-shop-light.png':'web/images/owner-shop-light.png','/images/owner-shop-dark.png':'web/images/owner-shop-dark.png'};let file=allowed[url.pathname];if(url.pathname.startsWith('/images/')){const decoded=decodeURIComponent(url.pathname);if(/^\/images\/[a-z0-9_/ -]+\.(webp|svg|png|jpg|jpeg)$/i.test(decoded))file=path.join('web',decoded.slice(1));}if(url.pathname.startsWith('/uploads/')){if(!/^\/uploads\/[a-f0-9-]+\.jpg$/.test(url.pathname))fail(404,'Image not found.');const stored=await imageStorage.read(path.basename(url.pathname));if(!stored)fail(404,'Image not found.');res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=300'});return res.end(stored);}if(file){const full=path.join(root,file);if(!existsSync(full))fail(404,'File not found.');const ext=path.extname(full),noCache=url.pathname==='/sw.js'||['.css','.js','.mjs'].includes(ext);res.writeHead(200,{'Content-Type':mime[ext]??'application/octet-stream','Cache-Control':noCache?'no-store, no-cache, must-revalidate':'public, max-age=86400, stale-while-revalidate=604800'});return res.end(getStaticAsset(full,['/icon.svg','/manifest.webmanifest'].includes(url.pathname)));}
 let modelSeo=null,archivedPage=null;
 if(url.pathname.startsWith('/products/')){const identifier=decodeURIComponent(url.pathname.slice('/products/'.length)),old=await one('SELECT m.variant_id,p.slug FROM catalog_legacy_map m JOIN catalog_products p ON p.id=m.product_id WHERE m.legacy_id=? OR m.legacy_slug=?',identifier,identifier);if(old){const selection=new URLSearchParams(url.searchParams);selection.set('variant',old.variant_id);res.writeHead(301,{Location:'/products/'+encodeURIComponent(old.slug)+'?'+selection});return res.end();}const model=await getModel(db,identifier);if(model){if(identifier!==model.product.slug){res.writeHead(301,{Location:'/products/'+encodeURIComponent(model.product.slug)+url.search});return res.end();}modelSeo=model;}else archivedPage=await archivedModel(db,identifier);}
 let html=getHtmlTemplate(),title='Nearbuy · Jammu',description='Find electronics in nearby Jammu shops. Check prices and stock confirmation times before you go.',ssr='';if(url.pathname.startsWith('/products/')){const p=await one('SELECT * FROM products WHERE id=? AND deleted_at IS NULL',url.pathname.split('/')[2]);if(p){title=p.name+' in Jammu · Nearbuy';const ls=publicListings(await dataset()).filter(l=>l.product_id===p.id);ssr=`<h1>${escape(p.name)}</h1><p>${escape(JSON.parse(p.specs||'{}').summary||'Specifications: Not available')}</p>${ls.map(l=>`<article><h2>${escape(l.shop.name)}</h2><p>${escape(l.currency)} ${l.price_min} · ${escape(l.availability.label)} · ${escape(l.availability.confirmation)}${l.sample?' · Sample data':''}</p><a href="/shops/${l.shop_id}">View shop</a></article>`).join('')}`;}}if(url.pathname.startsWith('/shops/')){const s=await one('SELECT * FROM shops WHERE id=? AND status=? AND deleted_at IS NULL',url.pathname.split('/')[2],'active');if(s){title=s.name+' · Nearbuy';ssr=`<h1>${escape(s.name)}</h1><p>${escape(s.address)}</p>`;}}if(url.pathname===security.adminPath){res.setHeader('X-Robots-Tag','noindex, nofollow');html=html.replace('</head>','<meta name="admin-base" content="'+security.adminPath+'"><meta name="robots" content="noindex,nofollow"></head>');}
 if(url.pathname==='/simulation'){res.writeHead(302,{Location:'/catalogues'+url.search});return res.end();}
 if(url.pathname==='/catalogues'){res.setHeader('X-Robots-Tag','noindex, nofollow');title='Store catalogues - Nearbuy';description='Explore Jammu store catalogues and market indicative prices.';ssr='<h1>Store catalogues</h1><p>Compare product variants and indicative store prices. Contact the store to confirm availability.</p>';html=html.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>');}
 if(modelSeo){const p=modelSeo.product,prices=modelSeo.offers.filter(o=>o.in_stock).map(o=>o.price),canonical=requestOrigin(req)+'/products/'+encodeURIComponent(p.slug),structured={"@context":"https://schema.org","@type":"ProductGroup",name:p.brand+' '+p.model_name,brand:{"@type":"Brand",name:p.brand},productGroupID:p.id,url:canonical,...(prices.length?{offers:{"@type":"AggregateOffer",priceCurrency:'INR',lowPrice:Math.min(...prices),highPrice:Math.max(...prices),offerCount:modelSeo.offers.length}}:{})};title=p.brand+' '+p.model_name+' - Nearbuy';html=html.replace('</head>','<link rel="canonical" href="'+escape(canonical)+'"><script type="application/ld+json">'+JSON.stringify(structured).replaceAll('<','\\u003c')+'</script></head>');ssr='<h1>'+escape(p.brand+' '+p.model_name)+'</h1>';}
 if(archivedPage){res.setHeader('X-Robots-Tag','noindex, follow');html=html.replace('</head>','<meta name="robots" content="noindex,follow"></head>');title='No longer listed - Nearbuy';ssr='<h1>No longer listed</h1><p>'+escape(archivedPage.name)+'</p>'+archivedPage.similar.map(p=>'<a href="/products/'+escape(p.slug)+'">'+escape(p.name)+'</a>').join('')+'<a href="/search?category='+escape(archivedPage.category)+'">Browse category</a>';}
 const productExists=url.pathname.startsWith('/products/')&&await one('SELECT id FROM products WHERE id=? AND deleted_at IS NULL',url.pathname.split('/')[2]),shopExists=url.pathname.startsWith('/shops/')&&await one("SELECT id FROM shops WHERE id=? AND status='active' AND deleted_at IS NULL",url.pathname.split('/')[2]);const validPage=['/','/catalogues','/search','/shops','/owner','/join','/about','/availability','/privacy','/terms','/contact','/for-shops','/owner-guide','/report-problem',security.adminPath].includes(url.pathname)||!!productExists||!!shopExists;const runtimePayload={release:'20261017-final',features:{catalogues:true,shopPrices:true,themeTokens:true,componentSystem:true,buyerDesign:true,workspaceDesign:true,adminDesign:true,groupedCatalog:true},stats:{models:165,shops:32,categories:11}};html=html.replace('</head>','<script id="nearby-runtime" type="application/json">'+JSON.stringify(runtimePayload).replaceAll('<','\\u003c')+'</script></head>').replace('{{TITLE}}',escape(title)).replace('{{DESCRIPTION}}',escape(description)).replace('{{SSR}}',ssr);res.writeHead(archivedPage?410:modelSeo?200:validPage?200:404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, no-cache, must-revalidate'});res.end(html);
 }catch(e){if(!e.status)console.error(e);if(res.headersSent){res.end();return;}json(res,{error:e.status?e.message:'Something went wrong. Please retry.'},e.status||500);}}
const server=http.createServer(applicationHandler);
let closing=false;
function shutdown(){if(closing)return;closing=true;server.close(()=>{try{db.exec('PRAGMA wal_checkpoint(PASSIVE)');db.close();}finally{process.exit(0);}});server.closeIdleConnections();setTimeout(()=>{server.closeAllConnections();},1500).unref();}
const listenHost=process.env.HOST||'127.0.0.1';
export function startLocalServer(){
 process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);process.on('message',message=>{if(message?.type==='shutdown')shutdown();});
 server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'This port is already in use. Set PORT to a free local port.':error.message);db.close();process.exitCode=1;});
 server.listen(port,listenHost,()=>console.log(`Nearbuy running at http://${listenHost}:${port}\nSQLite data: ${dataDir}/stock.sqlite\nPrivate admin setup: run node scripts/admin-url.mjs. No default admin password.`));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))startLocalServer();
