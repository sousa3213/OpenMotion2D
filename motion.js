const Motion = (() => {
  const linear = x => x;
  const smooth = x => x*x*(3-2*x);
  function track(keys, ease=smooth) {
    if (!keys.length || keys.some(([t,v],i)=> !Number.isFinite(t)||!Number.isFinite(v)||(i && t<=keys[i-1][0]))) throw Error('Expected increasing numeric keyframes');
    const frames=keys.map(([t,v])=>[t,v]);
    return time => {
      if (!Number.isFinite(time)) throw Error('Invalid time');
      if(time<=frames[0][0]) return frames[0][1];
      for(let i=1;i<frames.length;i++) {
        const [a,x]=frames[i-1], [b,y]=frames[i];
        if(time<=b) return x+(y-x)*ease((time-a)/(b-a));
      }
      return frames[frames.length-1][1];
    };
  }
  const lift=track([[0,0],[.22,0],[.5,118],[.78,0],[.86,10],[.94,0]]);
  const stretch=track([[0,1],[.18,.69],[.27,1.28],[.5,.98],[.75,1.2],[.79,.65],[.87,1.09],[1,1]]);
  function jump(t){
    const p=t-Math.floor(t), sy=stretch(p)*(1+.025*Math.sin(2*Math.PI*p));
    return {height:lift(p),sx:1/sy,sy,eye:Math.min(1,.06+Math.abs(p-.12)*35)};
  }
  return {linear,smooth,track,jump};
})();
if(typeof module!=='undefined') module.exports=Motion;
