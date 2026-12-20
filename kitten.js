// Coordinates are sprite pixels, with the floor at y = 0.
(()=>{
 const strip=document.querySelector('#playground'), c=strip.getContext('2d');
 const target=document.querySelector('#pet');
 const colors={w:'#fff9eb',s:'#ebdcd4',g:'#a29791',d:'#706564',b:'#45302f',
   p:'#ff9caa',r:'#e55c80',a:'#ffbc41',y:'#ffe799',o:'#ff901c',f:'#e55b12',h:'#ff527b'};
 const half=[
   '..dd........',
   '..dgd.......',
   '..dpgd......',
   '..dppgd..ddg',
   '..dppsggdggw',
   '..dpswggdwww',
   '..dwswsgwwww',
   '.gswwwwwwwwg',
   '..wwwwwwwwgg',
   '.wwwwbbbbwgg',
   '.wwwbwbbbagd',
   'wwwwbabbawgd',
   '.wwwbayyawgg',
   'wwwppwwwsggp',
   '.swwwwwwwwwb',
   'wwwwwwwwwbbp',
   '.swwwwwwwwbr',
   '...swwwwwwww',
   '.....sswwwww'
 ];
 const ball=['..aaa..','.ayyaa.','ayyaaao','aaaaooo','oaoooof','.oooof.','..fff..'];
 const heart=['.hh.hh.','hphhhhh','hhhhhhh','.hhhhh.','..hhh..','...h...'];
 function rect(x,y,w,h,k){
   c.fillStyle=colors[k];c.fillRect(Math.round(x),Math.round(y),w,h);
 }
 function art(rows,x,y){
   rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(k!=='.')rect(x+i,y+j,1,1,k)}));
 }
 function oval(x,y,a,b,k){
   for(let i=-b;i<=b;i++){
     const r=Math.round(a*Math.sqrt(1-(i/(b+.3))**2));
     rect(x-r,y+i,2*r+1,1,k);
   }
 }
 function face(x,y,blink){
   c.save();c.translate(x,y);
   for(const side of [-1,1]){
     c.save();c.scale(side,1);art(half,-12,0);
     if(blink){
       rect(-8,9,5,4,'w');rect(-8,11,5,1,'b');rect(-7,10,3,1,'b');
     }
     rect(-14,13,4,1,'g');rect(-13,15,3,1,'g');
     c.restore();
   }
   c.restore();
 }
 function kitten(t,walk,distance,swat,happy){
   const stride=16,step=distance/stride;
   const bob=.58*Math.sin(step*4*Math.PI)*walk;
   const head=3+5*walk,top=-35+4*walk+bob+swat*3;
   // Bend the tail gradually from the base to the tip.
   for(let i=0;i<19;i++){
     const x=-9-6*Math.sin(i*.16)-i*.24+Math.sin(t*2.1-i*.055)*i*.18;
     const y=-3-i-3*walk;
     oval(x,y,i>15?2:3,3,'d');oval(x,y-1,2,2,i%7<3?'d':'g');
   }
   function leg(i){
     const front=i>=2,near=i%2;
     const phase=(step+near*.5+(front ? .77:0))%1;
     // Each paw stays planted through the support phase, then arcs forward.
     const swing=Math.max(0,(phase-.58)/.42);
     const offset=phase<.58 ? (.29-phase)*stride : (smooth(swing)-.5)*.58*stride;
     const lift=3.4*Math.sin(Math.PI*swing)*walk;
     const hip=(front?8:-9)+(near?1:-1);
     const rest=[-8,-7,-2,6][i];
     const foot=rest+(hip+offset-rest)*walk+(i===3?9*swat:0);
     const shade=near?'w':'s';
     for(let j=0;j<=8;j++){
       const u=j/8;
       const bend=Math.sin(Math.PI*u)*(front?-1:1.8)*walk;
       oval(hip*walk+rest*(1-walk)+(foot-hip)*walk*u+bend+(i===3?9*swat*u:0),
            -10+(8-lift)*u,2,2,shade);
     }
     oval(foot+walk,-2-lift,3,1,shade);
   }
   leg(0);leg(2);
   oval(-2,-10-3*walk+bob,Math.round(11+2*walk),Math.round(9-2*walk),'s');
   oval(-5,-12-3*walk+bob,8,5,'g');
   oval(-9,-13+bob,3,4,'d');
   oval(-7,-5-7*walk,6,4,'s');
   leg(1);leg(3);
   oval(head-2,top+22,8,7,'w');
   rect(head-6,top+18,13,2,'r');rect(head-4,top+18,9,1,'p');
   oval(head,top+21,2,2,'a');rect(head-1,top+20,2,2,'y');
   face(head,top,happy||t%3.25<.14);
 }
 const resolution=4;
 let width,active=false,begin=0,tapped=-5000,id,unit;
 function size(){
   unit=Math.max(1.3,Math.min(3.6,innerHeight*.0036,innerWidth/118));
   width=document.documentElement.clientWidth/unit;
   strip.width=Math.round(width*resolution);
   strip.height=64*resolution;strip.style.height=64*unit+'px';
   target.style.width=44*unit+'px';target.style.height=40*unit+'px';
 }
 function paint(now){
   // Walk in from outside the viewport. Turn around only after leaving it.
   const left=-25,right=width+25,perch=23+(width-46)*.32;
   const speed=Math.max(23,width/11),ramp=.68;
   const arrive=(perch-left)/speed+ramp/2;
   const cycle=arrive+5+(right-perch)/speed+ramp/2;
   const t=reduced.matches?arrive+1:Math.max(0,(now-begin)/1000);
   const flip=Math.floor(t/cycle)%2;
   const lap=t%cycle-arrive;
   const remaining=Math.max(0,-lap,lap-5);
   const travel=speed*(remaining<ramp ? remaining**2/(2*ramp) : remaining-ramp/2);
   const walk=smooth(remaining/ramp);
   const x=perch+(lap<0?-travel:travel);
   const hit=lap-3.8;
   const love=(now-tapped)/1000;
   c.setTransform(resolution,0,0,resolution,0,0);c.clearRect(0,0,width+1,64);
   c.translate(flip?width:0,61);if(flip)c.scale(-1,1);
   if(lap>=1.8&&lap<6.2){
     const start=perch+21;
     const u=Math.abs(hit)/2;
     const bx=start+(width+5-start)*(hit<0?u:u*(1.6-.6*u));
     const bounce=hit<0?0:Math.abs(Math.sin(hit*6))*Math.max(0,12-hit*8);
     art(ball,bx-3,-7-bounce);
   }
   c.translate(Math.round(x*resolution)/resolution,0);
   kitten(t,walk,x-left,Math.max(0,1-Math.abs(hit)/.36),love<.6);
   if(love<1.25){
     for(let j=0;j<3;j++){
       const u=(love-j*.1)/.95;
       if(u<0||u>1)continue;
       c.globalAlpha=1-smooth((u-.65)/.35);
       art(heart,(j-1)*(9+5*u)-2,-40-(reduced.matches?2:17*u)+j%2*4);
     }
     c.globalAlpha=1;
   }
   target.style.transform='translateX('+(((flip?width-x:x)-22)*unit)+'px)';
   if(active&&(!reduced.matches||love<1.25))id=requestAnimationFrame(paint);
 }
 function visibility(){
   const show=document.documentElement.scrollHeight-innerHeight-scrollY<=4;
   if(show===active)return;
   active=show;target.hidden=strip.hidden=!show;
   cancelAnimationFrame(id);
   if(show){tapped=-5000;size();begin=performance.now();paint(begin)}
 }
 target.onclick=()=>{tapped=performance.now();cancelAnimationFrame(id);paint(tapped)};
 addEventListener('scroll',visibility,{passive:true});
 let resizeId;
 addEventListener('resize',()=>{
   if(resizeId)return;
   resizeId=requestAnimationFrame(()=>{
     resizeId=0;
     if(!document.documentElement.clientWidth||!innerHeight)return;
     const wasActive=active;
     visibility();
     if(wasActive&&active){size();cancelAnimationFrame(id);paint(performance.now())}
   });
 });
 reduced.addEventListener('change',()=>{if(active){cancelAnimationFrame(id);paint(performance.now())}});
 visibility();
})();
