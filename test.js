const assert=require('node:assert/strict'), M=require('./motion');
const f=M.track([[0,0],[2,8]],M.linear);
assert.equal(f(-1),0);assert.equal(f(.5),2);assert.equal(f(3),8);
assert.throws(()=>M.track([[1,0],[1,3]]));assert.deepEqual(M.jump(0),M.jump(1));
assert.equal(M.jump(.5).height,118);
for(let i=0;i<1000;i++){const m=M.jump(i/1000);assert.ok(Math.abs(m.sx*m.sy-1)<1e-10 && m.height>=0)}
console.log('PASS');
