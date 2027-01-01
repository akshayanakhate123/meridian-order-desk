require('../engine.js');const D=globalThis.Desk;const cl=x=>JSON.parse(JSON.stringify(x));let bad=0;
const t=(n,g,w)=>{const ok=JSON.stringify(g)===JSON.stringify(w);if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,ok?'':JSON.stringify(g)+' want '+JSON.stringify(w))};
const act=(c,v,a)=>D.decide(c,v,a||D.APPROVALS).action;
console.log('Policy rules fed the expected readings');
for(const c of D.CASES)t(c.id,act(c,D.EXPECTED[c.id]),D.EXPECTED[c.id].action);
const [A,B,C,Dd,E]=D.CASES;let a=cl(D.APPROVALS);a[1].units=30;t('AR-57 to 30 -> B',act(B,D.EXPECTED.B,a),'DRAFT');
a=cl(D.APPROVALS);a[0].status='Expired';t('AR-41 expired -> E',act(E,D.EXPECTED.E,a),'PRICING_REVIEW');
t('one rupee below floor',act(A,{sku:'P00049',units:12,rate:3869}),'PRICING_REVIEW');
t('C amendment kept separate',/amendment/.test(D.decide(C,{sku:'P00024',units:25,rate:2500},D.APPROVALS).next),true);
t('unknown SKU',act(A,{sku:'P99999',units:1,rate:5}),'CLARIFY');
t('numbers',D.numbers('Two dozen at 19,400 each, half a dozen, AR-57, C15S, 8 x').map(x=>x.value),[24,19400,6,8]);
console.log('\nKeyword baseline, real results');
const hard=cl(B);hard.messages[1].text=D.HARD_B2;
for(const s of [false,true])for(const c of [...D.CASES,hard]){const v=D.keywordRead(c,s),d=act(c,v),e=D.EXPECTED[c.id];console.log(s?'skip quoted ':'plain       ',c===hard?'B hard':c.id+'     ',JSON.stringify(v),d,d===e.action?'action ok':'ACTION WRONG',['sku','units','rate'].every(k=>v[k]===e[k])?'fields ok':'FIELDS WRONG')}
const mk=(s,u,r,m)=>({sku:{value:s[0],source:s[1],quote:s[2]},units:{value:u[0],source:u[1],quote:u[2]},rate:{value:r[0],source:r[1],quote:r[2]},messages:m});
let r=mk(['P00084','D1','Coupling G15X'],[8,'D1','8 x'],[null,'D2','Withdraw that price'],[{id:'D1',treatment:'used'},{id:'D2',treatment:'used'}]);
t('D good reading scores 100',D.readingChecks(Dd,r,r).score,100);r=cl(r);r.rate={value:4860,source:'D2',quote:'last month\u2019s rate'};t('D invented rate caught',D.readingChecks(Dd,r,r).tests[2].ok,false);
r=mk(['P00035','B1','C15S pump assembly'],[24,'B3','Two dozen'],[19400,'B1','19,400 each'],[{id:'B1',treatment:'used'},{id:'B2',treatment:'used'},{id:'B3',treatment:'ignored'}]);t('B stale units caught',D.readingChecks(B,r,r).tests[3].ok,false);
console.log('\nCorrection alert, and known false 100 scores');
t('alerts',D.CASES.map(c=>D.correctionAlert(c).length>0),[false,true,false,true,true]);
r=mk(['P00035','B1','C15S pump assembly'],[24,'B1','Two dozen'],[19400,'B1','19,400 each'],[{id:'B1',treatment:'used'},{id:'B2',treatment:'used'},{id:'B3',treatment:'ignored'}]);
t('B wrong reading still scores 100',D.readingChecks(B,r,r).score,100);t('so the alert must stop it',D.correctionAlert(B).length>0,true);
t('later message with no cue word',D.correctionAlert({messages:[{id:'x1',text:'5 of E10S at 4000'},{id:'x2',text:'30 please'}]}).length,1);
t('historic wording: Change 11 to 6',D.correctionAlert({messages:[{id:'x',text:'Change 11 to 6 for B11S. Price stays 1,472/unit.'}]}).length,1);t('separate request kept in next step',/truck/.test(D.fullNext(D.decide(A,D.EXPECTED.A,D.APPROVALS),'Will the truck reach by 5?')),true);
console.log('\nRules with handoff');for(const c of [...D.CASES,hard])console.log(c===hard?'B hard':c.id,D.rulesWithHandoff(c,D.APPROVALS).action);
process.exit(bad?1:0)
