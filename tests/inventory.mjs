import assert from 'node:assert/strict';
import {createTown,validate} from '../world.js';
import {setup,stock} from '../market.js';
import {analyze,materialize} from '../lore.js';
import {exchange,distribute,gift,ids} from '../exchange.js';
const d=createTown();setup(d);assert.ok(d.people.every(p=>ids(p).length));validate(d);
const entries=[
 {content:'姓名：林小舟\n林小舟的随身物品：铜钥匙两把、干粮三份、纸船'},
 {content:'姓名：阿青\n背包：无'},
 {content:'姓名：白鹭\n物品：想买罗盘和绳索'},
 {content:'物品名：纸船\n持有者：林小舟\n数量：2\n单价：11'},
 {content:'item_name: 短刀\nowner: {{user}}'},
 {content:'物品名：旧瓷碗'},
 {content:'姓名：白鹭\n装备：松果',disable:true},
 {content:'姓名：云栖\nsignature_item: (旧)指南针 (故人赠送)。'},
 {content:'姓名：石墩\n她替村长保管一篓鱼，想去买罗盘。'},
 {content:'姓名：白鹭\n白鹭的物品登记：伤药五包、麻绳半捆、空竹筒两个'},
];
const g=analyze('岛',{entries});g.fillBags=false;
const t=materialize(g);setup(t);validate(t);
const [p,q,r,u,v]=t.people;
assert.deepEqual(stock(t,p),[['铜钥匙',2],['干粮',3],['纸船',2]]);
assert.deepEqual(stock(t,t.player),[['短刀',1]]);
assert.deepEqual(stock(t,r),[['伤药',5],['空竹筒',2]]);assert.deepEqual(stock(t,u),[['指南针',1]]);
assert.deepEqual(ids(q),[]);assert.deepEqual(ids(v),[]);
for(const line of ['以后把铜钥匙递给你。','我把铜钥匙递给你吗？','明天把铜钥匙送给你','我把铜钥匙卖给你','我不会送你铜钥匙','你把铜钥匙递给我','我把铜钥匙递给你<gift>{"name":"铜钥匙","qty":3}</gift>','我把铜钥匙递给你<gift>bad</gift>','我把短刀送给你'])assert.equal(gift(t,p,line).offer,undefined,line);
const offer=gift(t,p,'我把两把铜钥匙递给你。').offer;assert.deepEqual(offer,{id:10000,qty:2});p.offer=offer;
assert.equal(t.relics[2][1],11);const before=JSON.stringify(t);
assert.ok(exchange(t,p,10000,2,'receive',()=>false));assert.deepEqual(t,JSON.parse(before));
assert.equal(exchange(t,p,10000,2,'receive',()=>true),'');assert.ok(exchange(t,p,10000,2,'receive',()=>true));
assert.equal(distribute(t,g.items),0);setup(t);assert.equal(p.bag[10000],0);
assert.equal(t.player.bag[10000],2);assert.ok(exchange(t,p,10002,1,'buy',()=>true));t.market.enabled=true;setup(t);
const total=t.player.cash+p.cash;
assert.equal(exchange(t,p,10002,2,'buy',()=>true),'');assert.equal(t.player.cash,138);assert.equal(total,p.cash+t.player.cash);
assert.equal(exchange(t,p,10002,2,'sell',()=>true),'');assert.equal(total,p.cash+t.player.cash);
t.player.cash=0;assert.ok(exchange(t,p,10002,1,'buy',()=>true));assert.equal(p.bag[10002],2);
assert.ok(exchange(t,p,10002,-1,'sell',()=>true));validate(JSON.parse(JSON.stringify(t)));
console.log('PASS assignments, disabled and unowned entries, quantities, no duplicate, rollback, balances, stale gifts, reload')
