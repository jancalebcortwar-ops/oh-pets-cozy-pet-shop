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
