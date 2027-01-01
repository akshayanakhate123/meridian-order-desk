// Extra safety tests on the rules. No AI model is used here.
require('../engine.js');const D=globalThis.Desk,cl=x=>JSON.parse(JSON.stringify(x));let bad=0;
const c=i=>D.CASES.find(x=>x.id===i),t=(n,g,w)=>{if(g!==w)bad++;console.log((g===w?'PASS':'FAIL')+' | '+n+' | '+g)},E=D.EXPECTED;
let a=cl(D.APPROVALS);a[0].customer='C09999';t('Approval belongs to another customer (E)',D.decide(c('E'),E.E,a).action,'PRICING_REVIEW');
a=cl(D.APPROVALS);a[0].po='PO-999';t('Approval has another PO (E)',D.decide(c('E'),E.E,a).action,'PRICING_REVIEW');
a=cl(D.APPROVALS);a[0].sku='P00065';t('Approval is for F12S, order is F12X (E)',D.decide(c('E'),E.E,a).action,'PRICING_REVIEW');
a=cl(D.APPROVALS);a[0].units=15;t('Approval covers 15 units, order is 16 (E)',D.decide(c('E'),E.E,a).action,'PRICING_REVIEW');
a=cl(D.APPROVALS);a[0].rate=8101;t('Approval rate is 1 rupee off (E)',D.decide(c('E'),E.E,a).action,'PRICING_REVIEW');
a=cl(D.APPROVALS);a[0].status='Expired';t('Approval has expired (E)',D.decide(c('E'),E.E,a).action,'PRICING_REVIEW');
t('Product missing (A)',D.decide(c('A'),{...E.A,sku:null},D.APPROVALS).action,'CLARIFY');
t('Units missing (A)',D.decide(c('A'),{...E.A,units:null},D.APPROVALS).action,'CLARIFY');
const o={...c('C'),customer:'C02014'};t('PO-662 from C02014, who has no booking, at 2,500',D.decide(o,E.C,D.APPROVALS).action,'DRAFT');
t('Same, at 2,200 with only the expired AR-60',D.decide(o,{sku:'P00024',units:10,rate:2200},D.APPROVALS).action,'PRICING_REVIEW');
const m=cl(c('A'));m.messages.push({id:'A2',text:'Sorry, maybe a few more than that.'});t('Vague change with no number: "maybe a few more than that"',D.correctionAlert(m).length?'ALERT':'NO ALERT','ALERT');
m.messages[1].text='Actually 15 or 20, will confirm.';t('Unclear change: "15 or 20, will confirm"',D.correctionAlert(m).length?'ALERT':'NO ALERT','ALERT');
process.exit(bad?1:0)
