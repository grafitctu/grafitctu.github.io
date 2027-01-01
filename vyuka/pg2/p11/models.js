(function(root){'use strict';
function finite(v,a,b){if(!Number.isFinite(v)||v<a||v>b)throw RangeError('range');return v;}
const api={
 pressure(p,ratio){finite(p,.00002,2);finite(ratio,1,100);const level=20*Math.log10(p/.00002),change=-20*Math.log10(ratio);return {p,p2:p/ratio,level,change,atDistance:level+change};},
 frame(physics,ai,draw,fps){[physics,ai,draw].forEach(v=>finite(v,0,100));finite(fps,1,240);const total=physics+ai+draw,budget=1000/fps;return {total,budget,remaining:budget-total};},
 fabric(mass,area,thickness){finite(mass,.01,10000);finite(area,.01,1000000);finite(thickness,.01,1000);const areaSI=area/10000,volume=areaSI*thickness/1000;return {areaSI,volume,areal:mass/areaSI,density:(mass/1000)/volume};}
};if(typeof module!=='undefined')module.exports=api;else root.GrafitWeek11Models=api;
})(typeof globalThis!=='undefined'?globalThis:this);
