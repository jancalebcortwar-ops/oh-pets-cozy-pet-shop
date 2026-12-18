import test from "node:test"
import assert from "node:assert/strict"
import {fresh,legacyShop,upgrade8,level,threshold,required,place,fixture,transfer,closeDay,tomorrow,pay,scan,ticket} from "../src/game.ts"
test("legacy progress remains at the same level through repeated loads",()=>{
 for(let l=1;l<=40;l++){
 const g=legacyShop("Peach");g.xp=100*(l-1)+73
 const v=upgrade8(g)
 assert.equal(level(v),l);assert.equal(v.xp,threshold(l)+Math.floor(.73*required(l)))
 assert.deepEqual(upgrade8(structuredClone(v)),v)
 assert.equal(g.revision,7)
 }
})
test("only fresh stock earns XP; ten days of ten sales give gradual progression",()=>{
 const g=fresh("Daybreak"),f=fixture(19,0,2)
 assert.ok(place(g,f));g.boxes=[{sku:0,n:6,credits:6}]
 transfer(g,f,0,0)
 for(let i=0;i<10;i++){transfer(g,f,0,0,true);transfer(g,f,0,0)}
 assert.equal(g.xp,2)
 for(let d=0;d<10;d++){
 g.phase="Open"
 for(let i=0;i<10;i++){const q=ticket(g,[0],0,.9);g.queue.push(q);scan(q,0,1);assert.ok(pay(g,q))}
 g.phase="Closing";closeDay(g);tomorrow(g)
 }
 assert.equal(g.xp,652);assert.equal(level(g),4)
})
import {adjust,band,newMarket} from "../src/pricing.ts"
import {goods,reserve} from "../src/game.ts"
import {inspect,enter} from "../src/demand.ts"
test("market moves preserve manual labels and captured prices",()=>{
 const g=fresh("Blue")
 assert.equal(g.prices[0],17600)
 reserve(g,[0],0);adjust(g,0,1,9000);adjust(g,0,1,9000)
 assert.equal(band(g,0),2)
 newMarket(g,goods.map(a=>a.price),()=>0)
 assert.equal(g.prices[0],20800);assert.equal(g.prices[3],20482)
 assert.equal(g.queue[0].total,17600)
 adjust(g,0,0,9000);assert.equal(g.prices[0],17248)
})
test("140 percent is refused and cheap stock can sell",()=>{
 const g=fresh("Mint"),f=fixture(19,0,2);place(g,f)
 f.bins[0]={sku:0,n:2}
 for(const price of [22400,14400]){
 g.prices[0]=price;const v=enter(g,0)
 v.list=[{sku:0,n:1,limit:25000,picked:[],alternatives:[]}]
 assert.equal(inspect(g,v,f).length,price===22400?0:1)
 }
})
import {improve,capacity,rowCapacity,stow,thirdSlot,checkoutAnchor} from "../src/game.ts"
test("Live move, upgrades, inventory and storage survive reload",()=>{
 const g=fresh("Fern"),f=fixture(19,0,2)
 g.phase="Open";assert.ok(place(g,f));assert.ok(!improve(g,f))
 g.boxes=[{sku:0,n:4}]
 assert.ok(transfer(g,f,0,0));assert.ok(!stow(g,1))
 g.cash=500000;g.xp=threshold(18)
 for(const n of [12,20,30,40]){assert.ok(improve(g,f));assert.equal(capacity(f),n)}
 assert.equal(rowCapacity(f,0),14)
 assert.ok(place(g,{...f,x:1},1))
 const s=upgrade8(g)
 assert.deepEqual(s.fixtures[1],{...f,x:1})
 assert.ok(transfer(s,s.fixtures[1],0,0,true));assert.ok(stow(s,1))
 const cash=s.cash
 assert.ok(place(s,s.stored[0]));assert.equal(s.cash,cash)
 assert.equal(s.fixtures[1].tier,5)
})
test("Starter till has room for three and anchors turn behind desk",()=>{
 const g=fresh("Fern"),f=g.fixtures[0]
 assert.ok(thirdSlot(g))
 for(let r=0;r<4;r++){const a=checkoutAnchor({...f,x:0,z:0,r});assert.deepEqual([a.x,a.z],[[0,1.04], [1.04,0],[0,-1.04],[-1.04,0]][r])}
})
import {applyDesign,appeal,accents} from "../src/design.ts"
test("Decor ownership survives storage, save and reapplication, with capped attraction",()=>{
 const g=fresh("Berry")
 assert.equal(appeal(g),0)
 assert.ok(!applyDesign(g,27,1))
 assert.ok(applyDesign(g,21,1))
 assert.ok(applyDesign(g,20,1))
 assert.ok(applyDesign(g,21,1))
 assert.equal(g.cash,92500)
 assert.ok(place(g,fixture(29,0,2)));assert.ok(place(g,fixture(29,1,2)))
 assert.equal(appeal(g),3)
 assert.ok(stow(g,1));assert.equal(appeal(g),2)
 const h=upgrade8(JSON.parse(JSON.stringify(g)))
 assert.ok(applyDesign(h,31,1));assert.equal(appeal(h),7)
 accents.forEach((_,i)=>h.fixtures.push(fixture(i+29,0,0)))
 assert.equal(appeal(h),30)
})
