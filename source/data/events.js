(()=>{
const events=[];
const stat=k=>Object.keys(SG.labels)[SG.keys.indexOf(k)];
function effects(code=''){
 const result={};
 for(const [,k,n] of code.matchAll(/([^\d-])(-?\d+)/g)){
  if(!stat(k))throw Error(code);
  result[stat(k)]=+n;
 }
 return result;
}
function option(code){
 const [label,fx,test,loss,action,months]=code.split('/');
 return {label,fx:effects(fx),test:test?stat(test[0]):null,dc:+test?.slice(1)||0,loss:effects(loss),action:action||'',months:+months||1};
}
function register(group,source,rules={}){
 for(const line of source.trim().split('\n')){
  const [key,tag,speaker,text,...codes]=line.split('|');
  const id=group==='세력'?'f_'+key:key;
  const e={id,group,tag,speaker,text,choices:codes.map(option),cool:16,...rules[key]};
  if(group==='세력')Object.assign(e,{faction:key,cool:14});
  events.push(e);
 }
}
Object.assign(SG,{events,option,stat,effects,register});
})();
