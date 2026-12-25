(function(root){
  'use strict';
  function integer(v,a,b){if(!Number.isInteger(v)||v<a||v>b)throw new RangeError('Outside model bounds');return v;}
  function network(kind,n){integer(n,2,16);if(!['mesh','listen','dedicated'].includes(kind))throw new RangeError('Unknown topology');
    const nodes=Array.from({length:n},(_,i)=>({x:250+185*Math.cos(2*Math.PI*i/n),y:210+175*Math.sin(2*Math.PI*i/n),label:String(i+1)}));
    if(kind==='dedicated')nodes.push({x:250,y:210,label:'S'});
    const edges=[];if(kind==='mesh'){for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);}
    else for(let i=kind==='listen'?1:0;i<n;i++)edges.push([kind==='listen'?0:n,i]);
    return {nodes,edges,connections:edges.length,players:n};
  }
  function lora(d,k,r,bits){integer(d,16,4096);integer(k,16,4096);integer(r,1,Math.min(d,k));if(![16,32].includes(bits))throw new RangeError('Precision');
    const full=d*k,adapter=r*(d+k),bytes=bits/8;return{full,adapter,percent:100*adapter/full,baseBytes:full*bytes,adapterBytes:adapter*bytes,totalBytes:(full+adapter)*bytes};
  }
  const api={network,lora};if(typeof module==='object')module.exports=api;else root.GrafitWeek10Models=api;
})(typeof globalThis==='object'?globalThis:this);
