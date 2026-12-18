(function(){
var KEY="kharcha-tx", CATS=["Food","Travel","Study","Shopping","Bills","Fun","Pocket money","Other"];
var tx=[], filter="all";
var $=function(id){return document.getElementById(id)};
var fmt=function(n){return "₹"+Math.round(n).toLocaleString("en-IN")};
var today=new Date().toISOString().slice(0,10);

function load(){
  try{var r=localStorage.getItem(KEY); if(r){var p=JSON.parse(r); if(Array.isArray(p)) return p;}}catch(e){}
  return [
    {id:1,type:"in",amt:5000,cat:"Pocket money",date:today,note:"Monthly allowance"},
    {id:2,type:"out",amt:180,cat:"Food",date:today,note:"Canteen lunch"},
    {id:3,type:"out",amt:450,cat:"Study",date:today,note:"Notebooks and pens"},
    {id:4,type:"out",amt:120,cat:"Travel",date:today,note:"Bus pass top-up"}
  ];
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tx))}catch(e){}}

CATS.forEach(function(c){var o=document.createElement("option");o.value=o.textContent=c;$("cat").appendChild(o)});
$("date").value=today;

function render(){
  var inc=0,exp=0,by={};
  tx.forEach(function(t){ if(t.type==="in")inc+=t.amt; else {exp+=t.amt; by[t.cat]=(by[t.cat]||0)+t.amt;} });
  $("bal").textContent=fmt(inc-exp); $("inc").textContent=fmt(inc); $("exp").textContent=fmt(exp);

  var cats=$("cats"); cats.textContent="";
  var keys=Object.keys(by).sort(function(a,b){return by[b]-by[a]});
  if(!keys.length){var e=document.createElement("div");e.className="empty";e.textContent="No expenses yet. Add one to see the breakdown.";cats.appendChild(e);}
  keys.forEach(function(k){
    var row=document.createElement("div");row.className="cat";
    var n=document.createElement("span");n.textContent=k;
    var b=document.createElement("div");b.className="bar";var i=document.createElement("i");i.style.width=(by[k]/exp*100)+"%";b.appendChild(i);
    var v=document.createElement("span");v.textContent=fmt(by[k]);
    row.append(n,b,v);cats.appendChild(row);
  });

  var ul=$("list"); ul.textContent="";
  var items=tx.filter(function(t){return filter==="all"||t.type===filter}).sort(function(a,b){return b.date.localeCompare(a.date)||b.id-a.id});
  if(!items.length){var li=document.createElement("li");li.className="empty";li.textContent="Nothing here yet. Add your first transaction.";ul.appendChild(li);}
  items.forEach(function(t){
    var li=document.createElement("li");li.className="tx";
    var d=document.createElement("div");d.textContent=t.note||t.cat;
    var s=document.createElement("small");s.textContent=t.cat+", "+t.date;d.appendChild(s);
    var a=document.createElement("span");a.className="amt "+t.type;a.textContent=(t.type==="in"?"+":"−")+fmt(t.amt);
    var x=document.createElement("button");x.className="del";x.type="button";x.textContent="×";x.setAttribute("aria-label","Delete transaction");
    x.onclick=function(){tx=tx.filter(function(z){return z.id!==t.id});save();render();};
    li.append(d,a,x);ul.appendChild(li);
  });
}

$("add").onclick=function(){
  var amt=parseFloat($("amt").value);
  if(!(amt>0)){$("err").textContent="Enter an amount greater than 0.";$("amt").focus();return;}
  $("err").textContent="";
  tx.push({id:Date.now(),type:document.querySelector('input[name="type"]:checked').value,amt:amt,cat:$("cat").value,date:$("date").value||today,note:$("note").value.trim()});
  $("amt").value="";$("note").value="";
  save();render();
};
$("filters").onclick=function(e){
  var f=e.target.getAttribute("data-f"); if(!f)return;
  filter=f;
  Array.prototype.forEach.call($("filters").children,function(b){b.setAttribute("aria-pressed",b.getAttribute("data-f")===f)});
  render();
};
$("theme").onclick=function(){
  var r=document.documentElement,dark=r.getAttribute("data-theme")?r.getAttribute("data-theme")==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
  r.setAttribute("data-theme",dark?"light":"dark");
  $("theme").textContent=dark?"Dark mode":"Light mode";
};
tx=load();render();
})();
