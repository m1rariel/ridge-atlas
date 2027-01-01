import{s as I,m as Q,M as C,S as D,P as L,F as x,B as _,C as j,D as F,c as z,a as g}from"./scene-C5ikaow3.js";const T=["M330 986 Q290 940 402 896 T422 804 L495 762 468 744 538 713 528 689 573 658 553 621 575 591 547 567 555 540 506 507 519 479 491 437 500 410","M355 942 Q512 919 567 777 T718 607 Q799 543 691 481 L581 419 514 409 464 454 370 505 Q302 514 332 547 T315 601 Q233 649 276 712 T328 849 Z","M82 755 Q153 690 225 692 T336 624 L358 551 412 495 416 456 458 446 463 419 500 410 547 382 569 406 611 397 654 423 662 487 Q733 503 761 554 L829 574 Q885 582 961 646"];function y(t,n){const e=Math.sin(t*127.1+n*311.7)*43758.5453;return e-Math.floor(e)}function B(t,n){const e=Math.floor(t),a=Math.floor(n),i=g.smootherstep(t-e,0,1),h=g.smootherstep(n-a,0,1);return g.lerp(g.lerp(y(e,a),y(e+1,a),i),g.lerp(y(e,a+1),y(e+1,a+1),i),h)}function X(t,n,e){const a=t-.5,i=n-.41,h=Math.hypot(a,i),p=Math.atan2(a,i),u=h*(1+.25*Math.cos(p*5+e+h*4)+.14*Math.cos(p*9-e*3));let l=Math.pow(Math.max(0,1-u*1.8),2);e===1&&(l=.87*Math.exp(-Math.pow((h-.25)*6,2))*(.61+.36*Math.sin(p*3))+.36*l),e===2&&(l=l*.8+.52*Math.exp(-Math.pow((i-.05*Math.cos(a*14))*10,2)));let m=4,c=.36;for(let f=0;f<6;f++)l+=c*(.58-Math.abs(B(t*m+e*35,n*m)*2-1)),m*=2.12,c*=.53;return .05+Math.max(.005,l)*.62}function Z(t,n){const e=new Path2D(T[n]);t.lineCap=t.lineJoin="round",t.strokeStyle="#5d280f",t.lineWidth=12,t.stroke(e),t.strokeStyle="#ff5413",t.lineWidth=8,t.stroke(e),t.beginPath(),t.arc(500,410,14,0,Math.PI*2),t.fillStyle="#ff5413",t.fill(),t.lineWidth=5,t.strokeStyle="white",t.stroke()}function E(t,n){t.width=t.height=1e3;const e=t.getContext("2d");for(let a=0;a<1e3;a+=4)for(let i=0;i<1e3;i+=4){const h=X(a/1e3,i/1e3,n);e.fillStyle="hsl(69 16% "+(27+Math.floor(h*30)*2.6)+"%)",e.fillRect(a,i,4,4)}Z(e,n)}function G(t,n){let e=0,a=0,i=0,h=0,p=0,u=0;const l=I(t,r=>{const o=Q.matches?1:1-Math.exp(-r*.012);h+=(e-h)*o,p+=(a-p)*o,u+=(i-u)*o;const s=Q.matches?0:Math.sin(u*Math.PI)*.41;return d.rotation.set(.9+p,-.32+h+s+u*.26,0,"XYZ"),d.scale.setScalar(Math.min(l.camera.right*.66,.81)*(1-Math.abs(s)*.24)),w.uniforms.route.value=u,Math.abs(h-e)+Math.abs(p-a)+Math.abs(u-i)>5e-4},n),m=new L(2,2,240,240);m.rotateX(-Math.PI/2);const c=m.attributes.position,f=[];for(let r=0;r<c.count;r++)for(let o=0;o<3;o++)f.push(X((c.getX(r)+1)/2,(c.getZ(r)+1)/2,o));m.setAttribute("heights",new x(f,3));const M=new _,b=[],S=[],k=[];for(let r=0;r<4;r++)for(let o=0;o<=240;o++){const s=[o,240+o*241,c.count-1-o,(240-o)*241][r],v=b.length/3;b.push(c.getX(s),0,c.getZ(s),c.getX(s),0,c.getZ(s)),S.push(...f.slice(3*s,3*s+3),-.095,-.095,-.095),o&&k.push(v-2,v-1,v,v,v-1,v+1)}M.setAttribute("position",new x(b,3)),M.setAttribute("heights",new x(S,3)),M.setIndex(k);const P=T.map((r,o)=>{const s=document.createElement("canvas");return s.width=s.height=1e3,Z(s.getContext("2d"),o),new j(s)}),w=new D({uniforms:{route:{value:0},paths:{value:P}},side:F,vertexShader:`
      attribute vec3 heights;
      uniform float route;
      varying vec2 coord;
      varying vec3 point;
      varying vec3 weights;
      void main() {
        weights = max(vec3(0.),1.-abs(vec3(0.,1.,2.)-route));
        point = position;
        point.y = dot(heights, weights);
        coord = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(point,1.);
      }`,fragmentShader:`
      uniform sampler2D paths[3];
      varying vec3 point;
      varying vec2 coord;
      varying vec3 weights;
      void main() {
        vec3 normal = normalize(cross(dFdx(point),dFdy(point)));
        float sun = max(0.,dot(normal, normalize(vec3(-.9,.76,-.2))));
        float h = point.y;
        vec3 moss = mix(vec3(.12,.19,.13),vec3(.65,.67,.42),smoothstep(.07,.42,h));
        vec3 rock = mix(moss,vec3(.96,.95,.83),smoothstep(.33,.61,h));
        vec3 color = rock*(.49+sun*.88) + vec3(.07,.068,.05);
        float line = abs(fract(h*33.-.5)-.5);
        color *= .69 + .31*smoothstep(0.,max(.055,fwidth(h*33.)),line);
        vec4 trail = weights.x*texture2D(paths[0],coord)+weights.y*texture2D(paths[1],coord)+weights.z*texture2D(paths[2],coord);
        gl_FragColor = vec4(mix(color,trail.rgb,trail.a),1.);
      }`}),d=new C(m,w),A=new D({uniforms:{route:w.uniforms.route},side:F,vertexShader:w.vertexShader,fragmentShader:`
      varying vec3 point;
      void main(){
        vec3 color = mix(vec3(.13,.15,.10),vec3(.38,.36,.26),smoothstep(-.12,.23,point.y));
        color *= .87+.13*cos(point.y*190.);
        gl_FragColor = vec4(color,1.);
      }`});return d.add(new C(M,A)),d.position.y=-.075,l.scene.add(d),{move(r,o,s){i=z(r/2)*2,e=o,a=s,l.invalidate()},dispose(){P.forEach(r=>r.dispose()),l.dispose()}}}export{E as fallback,G as relief};
