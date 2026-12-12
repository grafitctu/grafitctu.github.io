/* GRAFIT teaching calculations; these are neither GPU measurements nor material acquisition. */
(function(root){'use strict';
 function gbuffer(w,h,attachments,bits,depth,fps){
  if(![w,h,attachments,bits,depth,fps].every(Number.isFinite)||![w,h,attachments,bits,depth,fps].every(Number.isInteger)||w<1||w>8192||h<1||h>8192||attachments<1||attachments>8||![32,64,128].includes(bits)||![0,24,32].includes(depth)||fps<1||fps>1000)throw new RangeError('Outside model bounds');
  const frame=w*h*(attachments*bits+depth)/8;return{frameBytes:frame,mib:frame/1048576,writeReadBytesPerSecond:2*frame*fps};
 }
 function energy(r,t){if(![r,t].every(Number.isFinite)||r<0||t<0||r>1||t>1||r+t>1+1e-12)throw new RangeError('Passive fractions must lie in [0,1] and sum to at most 1');return{a:Math.max(0,1-r-t),absorbance:t===0?Infinity:-Math.log10(t)};}
 const api={gbuffer,energy};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.GrafitWeek08Models=api;
})(typeof globalThis!=='undefined'?globalThis:this);
