import test from 'node:test'
import assert from 'node:assert/strict'
import {goods,useItem} from '../src/neighbourhood.js'
import {newWallet,loadWallet,saveWallet,swatches} from '../src/shop-stock.js'

for(const [persona,cloth] of ['indigo','red','teal'].entries()){
  test('New Market '+cloth+' survives reload on the correct character',()=>{
    const seen=[null,null,null]
    const playerActors=seen.map((_,i)=>({userData:{setOutfit(color){seen[i]=color}}}))
    const g={...newWallet(),playerActors,persona,outfits:[null,null,null]}
    const bag={[cloth]:1}
    useItem(g,bag,cloth)
    assert.equal(bag[cloth],0)
    assert.equal(seen[persona],goods[cloth][5])
    assert.deepEqual(loadWallet(saveWallet(g)).outfits,seen)
  })
}

test('saved wardrobe accepts tailor colours alongside market dyes and rejects unknown values',()=>{
  const outfits=[goods.indigo[5],swatches[4][1],0x010203]
  assert.notEqual(outfits[0],outfits[1])
  assert.deepEqual(loadWallet(saveWallet({outfits})).outfits,[outfits[0],outfits[1],null])
})
