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
