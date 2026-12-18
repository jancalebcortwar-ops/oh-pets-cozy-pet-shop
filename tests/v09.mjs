import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,clockStep,upgrade8} from '../src/game.ts'
import {dirtStep,wipe} from '../src/daily.ts'
test('New balance, migrated balance, 78 ten-minute steps and closing freeze',()=>{
 const g=fresh('Sunny')
 assert.equal(g.cash,200000)
 g.cash=51677
 assert.equal(upgrade8(JSON.parse(JSON.stringify(g))).cash,51677)
 clockStep(g,100)
 assert.equal(g.minutes,480)
 g.phase='Open'
 for(let i=1;i<=78;i++){
 assert.equal(clockStep(g,5),i===78)
 assert.equal(g.minutes,480+i*10)}
 const usage=g.log.lightTime
 clockStep(g,700)
 assert.equal(g.log.lightTime,usage)
 assert.equal(g.phase,'Closing')
})
test('Dirt respects hours, cap and cleaning cooldown',()=>{
 const g=fresh('Morning')
 dirtStep(g,600)
 g.phase='Open'
 dirtStep(g,119)
 assert.equal(g.dirt.length,0)
 for(let i=0;i<10;i++)dirtStep(g,241)
 assert.equal(g.dirt.length,3)
 g.dirtIn=1
 wipe(g,g.dirt[0],65535)
 dirtStep(g,119)
 assert.equal(g.dirt.length,2)
})
