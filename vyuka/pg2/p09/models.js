(function(root){'use strict';
function pathfind(kind='astar',terrain=4){
 if(!['astar','dijkstra','bfs'].includes(kind)||!Number.isInteger(terrain)||terrain<1||terrain>9)throw Error('Invalid inputs');
 const w=12,h=8,start=0,goal=95,wall=new Set([16,28,40,52,64,76]),mud=new Set([5,6,7,8,9,10]);
 const frontier=[start],cost=new Map([[start,0]]),parent=new Map(),closed=new Set();let serial=0;const order=new Map([[start,serial++]]);
 const heuristic=id=>Math.abs(id%w-goal%w)+Math.abs(Math.floor(id/w)-Math.floor(goal/w));
 while(frontier.length){if(kind!=='bfs')frontier.sort((a,b)=>(cost.get(a)+(kind==='astar'?heuristic(a):0))-(cost.get(b)+(kind==='astar'?heuristic(b):0))||order.get(a)-order.get(b));const a=frontier.shift();if(closed.has(a))continue;closed.add(a);if(a===goal)break;const x=a%w,y=Math.floor(a/w);for(const b of [x+1<w?a+1:-1,y+1<h?a+w:-1,x>0?a-1:-1,y>0?a-w:-1]){if(b<0||wall.has(b))continue;const n=cost.get(a)+(mud.has(b)?terrain:1);if(kind==='bfs'&&cost.has(b))continue;if(!cost.has(b)||n<cost.get(b)){cost.set(b,n);parent.set(b,a);if(!frontier.includes(b)){frontier.push(b);order.set(b,serial++);}}}}
 const path=[];if(cost.has(goal)){let p=goal;path.push(p);while(p!==start){p=parent.get(p);path.push(p);}path.reverse();}
 return{w,h,start,goal,wall:[...wall],mud:[...mud],path,cost:cost.get(goal),expanded:closed.size,visited:[...closed]};
}
function quality(shift=0,bias=0){if(!Number.isInteger(shift)||shift<0||shift>15||!Number.isInteger(bias)||bias< -100||bias>100)throw Error('Invalid inputs');const original=[30,30,30,220,220,220,70,70,70,170,170,170,40,40,200,200];const modified=original.map((_,i)=>Math.min(255,Math.max(0,original[(i-shift+16)%16]+bias)));const mse=original.reduce((s,x,i)=>s+(x-modified[i])**2,0)/16;return{original,modified,mse,psnr:mse===0?Infinity:10*Math.log10(255**2/mse)};}
const api={pathfind,quality};if(typeof module!=='undefined')module.exports=api;root.GrafitWeek09Models=api;
})(typeof globalThis!=='undefined'?globalThis:this);
