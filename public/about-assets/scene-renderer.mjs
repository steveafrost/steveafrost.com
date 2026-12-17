import {WebGLRenderer,Container,Graphics,GraphicsContext} from '../river-assets/vendor/pixi-8.22.0-animals.mjs';
import {scenePatch,crossingAt,riderPose,advanceLean,steamAt,steamCurve,steamParcelCount,pedalRadius,riderDimensions,wheelbase,bottomBracket} from './scene-model.mjs?v=double-speed-rider-1';

export async function createAboutScene(host, {Renderer = WebGLRenderer} = {}) {
  const renderer=new Renderer(); let stage=null,disposed=false;
  const contexts=new Set();
  function graphic(context) {contexts.add(context);const g=new Graphics(context);g.eventMode='none';return g;}
  function shape(build) {const context=new GraphicsContext();build(context);return graphic(context);}
  function halfWidth(points) {
    return t=>{
      if(t<=points[0][0])return points[0][1];
      for(let i=1;i<points.length;i++)if(t<=points[i][0]){const [x0,h0]=points[i-1],[x1,h1]=points[i],u=(t-x0)/(x1-x0),s=u*u*(3-2*u);return h0+(h1-h0)*s;}
      return points[points.length-1][1];
    };
  }
  function limbProfile(color, points, {cap=.12,highlight=null,shadow=null,extra=null}={}) {
    const h=halfWidth(points),start=h(cap),end=h(1-cap),steps=8;
    return shape(c=>{
      c.moveTo(0,0);
      for(let i=1;i<=4;i++){const a=Math.PI+i*Math.PI/8;c.lineTo(cap+cap*Math.cos(a),start*Math.sin(a));}
      for(let i=1;i<=steps;i++){const x=cap+(1-2*cap)*i/steps;c.lineTo(x,-h(x));}
      for(let i=1;i<=4;i++){const a=-Math.PI/2+i*Math.PI/8;c.lineTo(1-cap+cap*Math.cos(a),end*Math.sin(a));}
      for(let i=1;i<=steps;i++){const x=1-cap-(1-2*cap)*i/steps;c.lineTo(x,h(x));}
      for(let i=1;i<=4;i++){const a=Math.PI/2+i*Math.PI/8;c.lineTo(cap+cap*Math.cos(a),start*Math.sin(a));}
      c.closePath().fill(color);
      if(highlight){
        c.moveTo(.14,-h(.14)*.8);
        for(let i=1;i<=steps;i++){const x=.14+.72*i/steps;c.lineTo(x,-h(x)*.8);}
        for(let i=steps;i>=0;i--){const x=.14+.72*i/steps;c.lineTo(x,-h(x)*.24);}
        c.closePath().fill({color:highlight,alpha:.72});
      }
      if(shadow){
        c.moveTo(.18,h(.18)*.34);
        for(let i=1;i<=steps;i++){const x=.18+.68*i/steps;c.lineTo(x,h(x)*.34);}
        for(let i=steps;i>=0;i--){const x=.18+.68*i/steps;c.lineTo(x,h(x)*.8);}
        c.closePath().fill({color:shadow,alpha:.52});
      }
      if(extra)extra(c,h);
    });
  }
  function handShape({skin,highlight,shadow}) {
    return shape(c=>{
      c.moveTo(-1.05,-.7).quadraticCurveTo(-1.25,.05,-.85,.8).quadraticCurveTo(-.35,1.2,.45,1.15).quadraticCurveTo(1.15,1.05,1.45,.55).quadraticCurveTo(1.7,.1,1.35,-.25).quadraticCurveTo(1.0,-.7,.25,-.85).quadraticCurveTo(-.5,-.95,-1.05,-.7).closePath().fill(skin);
      c.moveTo(-.65,-.55).quadraticCurveTo(-.1,-.75,.55,-.55).quadraticCurveTo(1.0,-.4,1.2,-.1).quadraticCurveTo(.75,-.25,.15,-.35).quadraticCurveTo(-.35,-.4,-.65,-.55).closePath().fill({color:highlight,alpha:.7});
      c.moveTo(.15,-.15).quadraticCurveTo(.65,.05,.98,.45).stroke({width:.32,color:shadow,alpha:.75,cap:'round'});
      c.moveTo(.45,-.25).quadraticCurveTo(.95,-.05,1.25,.35).stroke({width:.3,color:shadow,alpha:.6,cap:'round'});
      c.moveTo(-.55,.55).quadraticCurveTo(-.1,.75,.35,.7).stroke({width:.28,color:shadow,alpha:.55,cap:'round'});
    });
  }
  function shoeShape() {
    return shape(c=>{
      c.moveTo(.02,-.72).quadraticCurveTo(.04,-1.25,.18,-1.28).lineTo(.55,-1.12).quadraticCurveTo(.85,-.72,1,-.18).quadraticCurveTo(1.06,.12,.96,.45).lineTo(.9,.95).quadraticCurveTo(.86,1.18,.62,1.15).lineTo(.2,1.06).quadraticCurveTo(.04,.98,.02,.72).closePath().fill(0x173932);
      c.moveTo(.06,.8).lineTo(.92,.72).lineTo(.9,.98).quadraticCurveTo(.86,1.2,.62,1.15).lineTo(.2,1.06).quadraticCurveTo(.05,.98,.04,.8).closePath().fill(0x0f2724);
      c.moveTo(.16,-1.02).lineTo(.5,-.88).quadraticCurveTo(.74,-.62,.88,-.18).lineTo(.78,-.12).quadraticCurveTo(.64,-.48,.44,-.68).lineTo(.14,-.8).closePath().fill({color:0x315b4c,alpha:.85});
      c.moveTo(.76,-.3).quadraticCurveTo(.86,-.1,.84,.2).stroke({width:.35,color:0x527766,alpha:.65,cap:'round'});
    });
  }
  try {
    await renderer.init({width:scenePatch.width,height:scenePatch.height,resolution:1,antialias:true,backgroundAlpha:0,skipExtensionImports:true,gcActive:false,powerPreference:'low-power'});
    if(disposed) return null;
    stage=new Container();stage.position.set(-scenePatch.x,-scenePatch.y);stage.eventMode='none';stage.interactiveChildren=false;
    const canvas=renderer.canvas;canvas.setAttribute('aria-hidden','true');canvas.className='about-pixi-canvas';host.append(canvas);
    const bike=new Container();bike.eventMode='none';stage.addChild(bike);

    // Wheel geometry is shared by both wheels. Outer radius remains 10.85 so
    // the rendered tire still meets the curved deck computed by scene-model.
    const wheelContext=new GraphicsContext()
      .circle(0,0,10).stroke({width:1.7,color:0x163b36})
      .circle(0,0,9.35).stroke({width:.5,color:0x4f6c5d,alpha:.85})
      .circle(0,0,8.4).stroke({width:.65,color:0x9eaa94,alpha:.9});
    for(let i=0;i<8;i++){const a=i*Math.PI/4;wheelContext.moveTo(0,0).lineTo(Math.cos(a)*8.35,Math.sin(a)*8.35).stroke({width:.55,color:0x5f7769});}
    wheelContext.circle(0,0,1.55).fill(0x1d433d).circle(0,0,.6).fill(0xd9bd80).circle(7.5,0,.8).fill(0xd9bd80);
    const rear=graphic(wheelContext),front=graphic(wheelContext);front.x=wheelbase;bike.addChild(rear,front);

    // Tube layering: dark outline, painted mid-tone, then a narrow lit ridge.
    const frame=shape(c=>{
      const tubes=()=>c.moveTo(0,0).lineTo(8,-18.5).lineTo(14,0).lineTo(0,0)
        .moveTo(8,-18.5).lineTo(26.8,-19).lineTo(14,0)
        .moveTo(26.8,-19).lineTo(33,0)
        .moveTo(8,-18.5).lineTo(7.75,-20.2);
      c.moveTo(0,-1.2).lineTo(14,-2.6).moveTo(0,1.2).lineTo(14,2.6).stroke({width:.55,color:0x3b594c,alpha:.8});
      tubes().stroke({width:2.2,color:0x173f3a,cap:'round',join:'round'});
      tubes().stroke({width:1.35,color:0x2d5d52,cap:'round',join:'round'});
      tubes().stroke({width:.42,color:0x739381,cap:'round',join:'round',alpha:.55});
      c.moveTo(2.4,-19.9).quadraticCurveTo(3.64,-22.1,7.23,-21.9).quadraticCurveTo(10.98,-21.8,13,-20.5).quadraticCurveTo(12.85,-19.8,11.91,-19.6).quadraticCurveTo(7.7,-20,3.13,-19.3).quadraticCurveTo(2.47,-19.3,2.4,-19.9).closePath().fill(0x163b36);
      c.moveTo(3.64,-21.1).quadraticCurveTo(5.67,-21.7,7.86,-21.6).stroke({width:.5,color:0x6e907d,cap:'round',alpha:.65});
      // Flat bar in side projection: stem and clamp head-on, then the
      // backswept grip stub and brake lever are the visible projections.
      c.moveTo(26.8,-19).lineTo(27.8,-21.75).stroke({width:2.2,color:0x173f3a,cap:'round'});
      c.moveTo(26.85,-19.1).lineTo(27.65,-21.45).stroke({width:.9,color:0x2d5d52,cap:'round'});
      c.circle(27.85,-21.95,.95).fill(0x173f3a).circle(27.72,-22.03,.42).fill({color:0x739381,alpha:.7});
      // Foreshortened far grip peeks past the clamp, as on the parked bike.
      c.moveTo(27.85,-21.95).lineTo(28.95,-22.1).stroke({width:1.55,color:0x173f3a,cap:'round'});
      c.moveTo(27.92,-21.97).lineTo(28.85,-22.09).stroke({width:.78,color:0x2d5d52,cap:'round'});
      c.circle(28.98,-22.11,.46).fill(0x6f7f6d);
      const bar=()=>c.moveTo(27.85,-21.95).lineTo(26.35,-22.52);
      bar().stroke({width:2,color:0x173f3a,cap:'round'});
      bar().stroke({width:1.1,color:0x2d5d52,cap:'round'});
      c.moveTo(27.12,-22.24).lineTo(26.48,-22.47).stroke({width:1.35,color:0x9a8a5f,cap:'round',alpha:.92});
      c.circle(26.3,-22.54,.55).fill(0x9a8a5f);
      c.moveTo(27.55,-22.05).lineTo(28.85,-21.18).quadraticCurveTo(29.25,-20.95,29.65,-21.2).stroke({width:.72,color:0x173f3a,cap:'round'});
      c.moveTo(27.75,-22.02).lineTo(28.75,-21.32).stroke({width:.32,color:0x739381,cap:'round',alpha:.75});
    });
    bike.addChild(frame);

    // Fixed limb geometry; transforms change each frame, never clear/rebuild.
    // Every limb spans x=0..1 so segment() can scale the profile to any link.
    const farUpper=limbProfile(0x506f66,[[0,2.2],[.18,2.35],[.5,2.2],[.8,1.9],[1,1.65]],{cap:.14,highlight:0x66857a,shadow:0x3f5d55});
    const farLower=limbProfile(0xd7a373,[[0,1.55],[.22,1.72],[.5,1.58],[.78,1.3],[1,1]],{cap:.11,highlight:0xe3b184,shadow:0xb5835a});
    const farUpperArm=limbProfile(0xb56234,[[0,1.65],[.2,1.75],[.55,1.55],[1,1.25]],{cap:.15,highlight:0xcb7a46,shadow:0x934a25});
    const farForearm=limbProfile(0xd1a074,[[0,1.35],[.25,1.45],[.6,1.2],[1,.95]],{cap:.14,highlight:0xdeb48c,shadow:0xb1845c});
    const farHand=handShape({skin:0xd1a074,highlight:0xddb28a,shadow:0xb1845c});

    const pelvis=shape(c=>{
      c.moveTo(-4,1.6).bezierCurveTo(-4.4,.6,-4.1,-.9,-3,-1.8).bezierCurveTo(-1.6,-2.7,.4,-2.6,1.8,-1.8).bezierCurveTo(3.2,-1,3.9,.3,3.7,1.6).bezierCurveTo(3.4,2.6,2.2,3,.7,2.9).bezierCurveTo(-1.1,2.8,-2.9,2.5,-4,1.6).closePath().fill(0x274f4b);
      c.moveTo(-3.4,.8).bezierCurveTo(-3.6,0,-3.1,-1,-2.1,-1.5).bezierCurveTo(-1,-2.1,.5,-2.1,1.5,-1.5).bezierCurveTo(.4,-1.6,-1.2,-1.5,-2.2,-.7).bezierCurveTo(-2.9,-.2,-3.2,.4,-3.4,.8).closePath().fill({color:0x3f7063,alpha:.75});
      c.moveTo(-2.9,1.9).bezierCurveTo(-1.2,2.5,.8,2.5,2.4,2).bezierCurveTo(3,1.5,3.2,.9,3.1,.4).bezierCurveTo(2.2,1.2,.4,1.7,-1.4,1.7).bezierCurveTo(-2.1,1.7,-2.6,1.75,-2.9,1.9).closePath().fill({color:0x173936,alpha:.6});
    });
    pelvis.position.set(riderDimensions.hip.x,riderDimensions.hip.y);pelvis.scale.set(.85);
    const torso=shape(c=>{
      c.moveTo(0,-2.2)
        .bezierCurveTo(0,-3.15,.06,-3.7,.18,-3.85)
        .bezierCurveTo(.32,-4,.44,-3.55,.55,-3.55)
        .bezierCurveTo(.7,-3.55,.86,-3.75,.97,-2.9)
        .bezierCurveTo(1,-2.72,1,-2.6,1,-2.4)
        .bezierCurveTo(1,-1.65,1,-1,1,-.35)
        .bezierCurveTo(.97,.55,.91,1.5,.84,2.4)
        .bezierCurveTo(.79,3.15,.71,3.7,.58,3.72)
        .bezierCurveTo(.45,3.74,.35,3.25,.25,3.35)
        .bezierCurveTo(.15,3.45,.07,3.05,0,2.25)
        .bezierCurveTo(0,1.4,0,-1.2,0,-2.2).closePath().fill(0xd97532);
      // Painted back light, chest shadow, hem shade, shoulder light and coat folds.
      c.moveTo(.07,-2.5).bezierCurveTo(.08,-3.05,.14,-3.35,.23,-3.48).bezierCurveTo(.36,-3.6,.46,-3.18,.56,-3.18).bezierCurveTo(.69,-3.18,.82,-3.2,.92,-2.55).bezierCurveTo(.82,-2.62,.69,-2.5,.59,-2.38).bezierCurveTo(.45,-2.58,.29,-2.65,.16,-2.5).closePath().fill({color:0xf0a05c,alpha:.67});
      c.moveTo(.93,-.35).bezierCurveTo(.88,.6,.83,1.55,.77,2.42).bezierCurveTo(.72,3.1,.65,3.55,.57,3.55).bezierCurveTo(.63,2.9,.7,2,.76,1.15).bezierCurveTo(.81,.45,.86,-.25,.89,-.85).bezierCurveTo(.92,-.5,.93,-.4,.93,-.35).closePath().fill({color:0xb25427,alpha:.52});
      c.moveTo(.02,2.25).bezierCurveTo(.07,2.95,.15,3.3,.25,3.25).bezierCurveTo(.32,2.85,.36,2.25,.33,1.65).bezierCurveTo(.23,1.85,.11,1.95,.02,2.25).closePath().fill({color:0xae4f26,alpha:.48});
      c.moveTo(.94,-2.2).bezierCurveTo(.99,-1.9,.99,-1.2,.98,-.55).bezierCurveTo(.93,.25,.88,1.05,.82,1.75).bezierCurveTo(.79,1.05,.83,.25,.86,-.5).bezierCurveTo(.87,-1.25,.87,-1.95,.94,-2.2).closePath().fill({color:0xf1ac6c,alpha:.5});
      c.moveTo(.79,-2.55).quadraticCurveTo(.74,-1.5,.77,-.25).stroke({width:.34,color:0xb55629,alpha:.45,cap:'round'});
      c.moveTo(.64,1.8).quadraticCurveTo(.56,2.3,.55,2.85).stroke({width:.34,color:0xb55629,alpha:.38,cap:'round'});
      for(const [x,y,a] of [[.26,-2,.38],[.58,-.85,.3],[.42,1.15,.34],[.72,2.15,.28],[.18,-.9,.25]])c.circle(x,y,.16).fill({color:0xf1b57e,alpha:a});
    });
    const upperArm=limbProfile(0xe48741,[[0,1.7],[.22,1.82],[.55,1.58],[.82,1.35],[1,1.25]],{cap:.15,highlight:0xf2a25e,shadow:0xc16828,extra:(c,h)=>{
      c.moveTo(.88,-h(.88)*.94).lineTo(.97,-h(.97)*.82).lineTo(.97,h(.97)*.82).lineTo(.88,h(.88)*.94).closePath().fill({color:0xc66a2c,alpha:.4});
      c.moveTo(.34,-h(.34)*.72).quadraticCurveTo(.5,-h(.5)*.12,.39,h(.39)*.42).stroke({width:.34,color:0xb65b26,alpha:.5,cap:'round'});
    }});
    const forearm=limbProfile(0xe2af7c,[[0,1.4],[.22,1.52],[.5,1.36],[.78,1.08],[1,.9]],{cap:.14,highlight:0xf0c89b,shadow:0xbf8a5f});
    const hand=handShape({skin:0xe2af7c,highlight:0xf0c89b,shadow:0xbf8a5f});
    const neck=limbProfile(0xe2af7c,[[0,1.5],[.45,1.4],[1,1.25]],{cap:.17,highlight:0xefc697,shadow:0xbe8b60});
    const nearUpper=limbProfile(0x274f4b,[[0,2.35],[.16,2.5],[.5,2.32],[.8,1.95],[1,1.68]],{cap:.14,highlight:0x3f7063,shadow:0x173936});
    const nearLower=limbProfile(0xe2af7c,[[0,1.62],[.2,1.84],[.48,1.7],[.78,1.38],[1,1.05]],{cap:.11,highlight:0xf0c89b,shadow:0xbf8a5f});

    const head=shape(c=>{
      c.moveTo(-2.9,-.9).bezierCurveTo(-3.1,-2.9,-1.6,-4.05,.35,-4.05).bezierCurveTo(2.15,-4.05,3.4,-2.9,3.55,-1.1).bezierCurveTo(3.65,-.35,3.55,.55,3.2,1.2).bezierCurveTo(2.9,1.8,2.5,2.5,1.65,2.95).bezierCurveTo(.8,3.4,-.35,3.35,-1.25,2.85).bezierCurveTo(-2.25,2.3,-2.85,1.2,-2.9,-.9).closePath().fill(0xc48d5f);
      c.moveTo(-2.45,-.9).bezierCurveTo(-2.55,-2.55,-1.3,-3.6,.35,-3.6).bezierCurveTo(1.9,-3.6,3,-2.55,3.15,-1).bezierCurveTo(3.2,-.3,3.05,.4,2.8,1).bezierCurveTo(2.35,2,1.55,2.75,.55,2.85).bezierCurveTo(-.65,2.9,-1.9,2.1,-2.25,1.05).bezierCurveTo(-2.45,.5,-2.45,-.4,-2.45,-1).closePath().fill(0xe4b382);
      c.moveTo(3.15,.15).bezierCurveTo(3.65,.16,4.15,.4,4.2,.78).bezierCurveTo(4.2,1.05,3.9,1.25,3.45,1.25).bezierCurveTo(3.35,.85,3.25,.45,3.15,.15).closePath().fill(0xe4b382);
      c.moveTo(3.55,.35).quadraticCurveTo(3.95,.5,4.05,.72).stroke({width:.3,color:0xf1c79a,alpha:.65,cap:'round'});
      c.moveTo(-2.65,-1.5).bezierCurveTo(-3.35,-.4,-3.25,1.35,-2.25,2.45).bezierCurveTo(-2.05,1.85,-1.85,1.25,-1.65,.65).bezierCurveTo(-1.8,.1,-1.95,-.65,-1.75,-1.45).closePath().fill(0x223b36);
      c.circle(-1.35,.55,.72).fill(0xd19a6d).moveTo(-1.55,.25).quadraticCurveTo(-1.15,.35,-1.35,.75).stroke({width:.3,color:0xa97550,alpha:.65,cap:'round'});
      c.moveTo(2.25,.18).quadraticCurveTo(2.58,0,2.95,.16).stroke({width:.52,color:0x24413c,cap:'round'});
      c.moveTo(2.05,-.38).quadraticCurveTo(2.5,-.52,2.95,-.35).stroke({width:.3,color:0x6d5a45,alpha:.55,cap:'round'});
      c.moveTo(2.95,1.65).quadraticCurveTo(2.6,1.8,2.25,1.72).stroke({width:.35,color:0x9f6a49,alpha:.6,cap:'round'});
      c.moveTo(-3.35,-1.05).bezierCurveTo(-3.55,-3.35,-1.95,-5.2,.35,-5.25).bezierCurveTo(2.35,-5.3,3.8,-4,3.95,-1.95).bezierCurveTo(4.05,-1.55,4.4,-1.3,4.75,-1.1).lineTo(3.95,-.55).bezierCurveTo(2.15,-1.55,-.85,-1.6,-3.35,-1.05).closePath().fill(0x164d52);
      c.moveTo(-2.95,-1.55).bezierCurveTo(-2.85,-3.25,-1.65,-4.55,.35,-4.6).bezierCurveTo(-1.1,-4,-2.25,-2.9,-2.55,-1.5).closePath().fill({color:0x2e6e66,alpha:.9});
      c.moveTo(-1.6,-4.55).quadraticCurveTo(-.9,-4.95,-.1,-5).stroke({width:.34,color:0x0f383d,alpha:.65,cap:'round'});
      c.moveTo(.9,-4.9).quadraticCurveTo(1.65,-4.65,2.2,-4.15).stroke({width:.34,color:0x0f383d,alpha:.6,cap:'round'});
      c.moveTo(-3.15,-1).bezierCurveTo(-1.25,-1.85,1.35,-1.8,3.75,-1.05).stroke({width:.52,color:0xe4d3a5,alpha:.8,cap:'round'});
      c.moveTo(3.65,-1.95).lineTo(4.85,-1.05).lineTo(3.75,-.55).closePath().fill(0x123f42);
    });

    const crank=shape(c=>{
      c.circle(0,0,4.15).fill({color:0x163b36,alpha:.2}).stroke({width:.85,color:0x173f3a});
      c.circle(0,0,3.35).stroke({width:.45,color:0xb7b79a,alpha:.72});
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;c.circle(Math.cos(a)*2.55,Math.sin(a)*2.55,.42).fill(0xd4c9a2);}
      c.moveTo(-pedalRadius,0).lineTo(pedalRadius,0).stroke({width:1.45,color:0x173f3a,cap:'round'});
      c.moveTo(-pedalRadius,0).lineTo(pedalRadius,0).stroke({width:.55,color:0xb9ad86,cap:'round',alpha:.82});
      c.circle(-pedalRadius,0,.88).fill(0x173f3a).circle(pedalRadius,0,.88).fill(0x173f3a);
      c.circle(-pedalRadius,0,.34).fill(0xd4c9a2).circle(pedalRadius,0,.34).fill(0xd4c9a2);
      c.circle(0,0,2.1).fill(0x163d36).circle(0,0,.8).fill(0xd9bd80);
    });
    crank.x=bottomBracket.x;
    const farShoe=shoeShape(),nearShoe=shoeShape();
    bike.addChild(farUpper,farLower,farShoe,farUpperArm,farForearm,farHand,pelvis,torso,upperArm,forearm,hand,neck,head,crank,nearUpper,nearLower,nearShoe);

    const steam=new Container();steam.eventMode='none';stage.addChild(steam);
    const steamContext=new GraphicsContext();
    for(const command of steamCurve())steamContext[command.action](...command.args);
    steamContext.closePath().fill(0xf7eedb);
    const parcels=Array.from({length:steamParcelCount},()=>{const parcel=graphic(steamContext);steam.addChild(parcel);return parcel;});
    const screen=new Container();screen.eventMode='none';stage.addChild(screen);
    const cursor=shape(c=>c.rect(0,0,1.1,5).fill({color:0xc7d4ba,alpha:.6}));cursor.position.set(681,444);screen.addChild(cursor);
    const line=shape(c=>c.moveTo(638,433).lineTo(674,434).stroke({color:0xc7d4ba,width:1,alpha:.23}));screen.addChild(line);
    const lean={value:0,velocity:0};const options={container:stage,clear:true},headOffset=riderDimensions.head;
    function segment(g,a,b) {g.position.set(a.x,a.y);g.rotation=Math.atan2(b.y-a.y,b.x-a.x);g.scale.x=Math.hypot(b.x-a.x,b.y-a.y);}
    function gripHand(g,elbow,handPoint) {
      g.position.set(handPoint.x,handPoint.y);
      g.rotation=Math.atan2(handPoint.y-elbow.y,handPoint.x-elbow.x)+.16;
      g.scale.set(.85);
    }
    function draw(time,dt,zones) {
      if(disposed)return;
      const pose=crossingAt(time);bike.visible=zones.bridge&&pose.visible;
      if(bike.visible){bike.position.set(pose.rear.x,pose.rear.y);bike.rotation=pose.angle;bike.alpha=pose.alpha;rear.rotation=pose.rearWheel;front.rotation=pose.frontWheel;crank.rotation=pose.crank;
        const body=riderPose(pose.crank,advanceLean(lean,-pose.angle*8,dt));
        segment(farUpper,body.hip,body.farKnee);segment(farLower,body.farKnee,body.farFoot);
        segment(farUpperArm,body.shoulder,body.farElbow);segment(farForearm,body.farElbow,body.farHand);gripHand(farHand,body.farElbow,body.farHand);
        segment(torso,body.hip,body.shoulder);
        segment(nearUpper,body.hip,body.nearKnee);segment(nearLower,body.nearKnee,body.nearFoot);
        segment(upperArm,body.shoulder,body.elbow);segment(forearm,body.elbow,body.hand);gripHand(hand,body.elbow,body.hand);
        const headCenter={x:body.shoulder.x+headOffset.x,y:body.shoulder.y+headOffset.y};
        segment(neck,body.shoulder,headCenter);
        head.position.set(headCenter.x,headCenter.y);head.rotation=-pose.angle*.3+.03*Math.sin(pose.crank*2+.4);
        const tilt=.12*Math.sin(pose.crank);
        segment(nearShoe,body.nearFoot,{x:body.nearFoot.x+Math.cos(tilt)*4.2,y:body.nearFoot.y+Math.sin(tilt)*4.2});
        segment(farShoe,body.farFoot,{x:body.farFoot.x+Math.cos(-tilt)*4.2,y:body.farFoot.y+Math.sin(-tilt)*4.2});
      }
      steam.visible=screen.visible=zones.desk;
      if(zones.desk){for(let i=0;i<parcels.length;i++){const p=steamAt(time,i),parcel=parcels[i];parcel.position.set(p.x,p.y);parcel.scale.set(p.scaleX,p.scaleY);parcel.alpha=p.alpha;}
        cursor.alpha=.25+.25*(1+Math.sin(time*1.6));line.alpha=.4+.2*Math.sin(time*.65);}
      renderer.render(options);
    }
    function destroy(){if(disposed)return;disposed=true;canvas.remove();stage.destroy({children:true});for(const context of contexts)context.destroy();renderer.destroy();}
    canvas.addEventListener('webglcontextlost',()=>{canvas.style.visibility='hidden';},{once:true});
    return {draw,destroy,canvas};
  } catch(error) {if(stage)stage.destroy({children:true});for(const context of contexts)context.destroy();try{renderer.destroy();}catch{} throw error;}
}
