const fs=require('fs'),z=require('zlib');
module.exports=f=>{const b=z.gunzipSync(fs.readFileSync(f));const n=b.readUInt32LE(4);const j=JSON.parse(b.toString('utf8',8,8+n));const o={meta:j.meta};let base=8+n;const T={Uint32Array,Float32Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Int8Array,Float64Array};
j.arrays.forEach(a=>{const C=T[a.type],s=base+a.offset,l=a.length*C.BYTES_PER_ELEMENT;o[a.name]=new C(b.buffer.slice(b.byteOffset+s,b.byteOffset+s+l));});o.hdr=j.arrays;return o;};
