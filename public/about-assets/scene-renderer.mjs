import {WebGLRenderer,Container,Graphics,GraphicsContext} from '../river-assets/vendor/pixi-8.22.0-animals.mjs';
import {scenePatch,crossingAt,riderPose,advanceLean,steamAt,steamCurve,steamParcelCount,pedalRadius} from './scene-model.mjs?v=half-speed-steam-6';

export async function createAboutScene(host, {Renderer = WebGLRenderer} = {}) {
  const renderer=new Renderer(); let stage=null,disposed=false;
  const contexts=new Set();
  function graphic(context) {contexts.add(context);const g=new Graphics(context);g.eventMode='none';return g;}
  function shape(build) {const context=new GraphicsContext();build(context);return graphic(context);}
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
    const rear=graphic(wheelContext),front=graphic(wheelContext);front.x=42;bike.addChild(rear,front);

    // Tube layering: dark outline, painted mid-tone, then a narrow lit ridge.
    const frame=shape(c=>{
      const tubes=()=>c.moveTo(0,0).lineTo(12,-19).lineTo(22,0).lineTo(0,0)
        .moveTo(12,-19).lineTo(34,-19).lineTo(22,0)
        .moveTo(34,-19).lineTo(42,0)
        .moveTo(12,-19).lineTo(12.5,-22.3);
      c.moveTo(0,-1.4).lineTo(22,-3.2).moveTo(0,1.4).lineTo(22,3.2).stroke({width:.55,color:0x3b594c,alpha:.8});
      tubes().stroke({width:2.2,color:0x173f3a,cap:'round',join:'round'});
      tubes().stroke({width:1.35,color:0x2d5d52,cap:'round',join:'round'});
      tubes().stroke({width:.42,color:0x739381,cap:'round',join:'round',alpha:.55});
      c.moveTo(5.2,-21.5).quadraticCurveTo(6.8,-23.7,11.4,-23.5).quadraticCurveTo(16.2,-23.4,18.8,-22.1).quadraticCurveTo(18.6,-21.4,17.4,-21.2).quadraticCurveTo(12,-21.6,6.4,-20.9).quadraticCurveTo(5.3,-20.9,5.2,-21.5).closePath().fill(0x163b36);
      c.moveTo(6.8,-22.7).quadraticCurveTo(9.4,-23.3,12.2,-23.2).stroke({width:.5,color:0x6e907d,cap:'round',alpha:.65});
      const bar=()=>c.moveTo(34,-19).lineTo(36,-22.2).quadraticCurveTo(37.8,-23.4,40,-22.5).quadraticCurveTo(42.2,-21.7,43,-20.2);
      bar().stroke({width:2,color:0x173f3a,cap:'round',join:'round'});
      bar().stroke({width:1.2,color:0x2d5d52,cap:'round',join:'round'});
      c.moveTo(38.9,-22.6).lineTo(41.4,-22.1).stroke({width:1.35,color:0x9a8a5f,cap:'round',alpha:.9});
    });
    bike.addChild(frame);

    // Fixed limb geometry; transforms change each frame, never clear/rebuild.
    // All limb paths span x=0..1 so segment() can scale them to link lengths.
    function limb(color,width,{rx=.08,highlight=null,shadow=null,extra=null}={}) {
      const h=width/2;
      return shape(c=>{
        c.moveTo(0,0).quadraticCurveTo(0,-h,rx,-h).lineTo(1-rx,-h).quadraticCurveTo(1,-h,1,0).quadraticCurveTo(1,h,1-rx,h).lineTo(rx,h).quadraticCurveTo(0,h,0,0).closePath().fill(color);
        if(highlight) c.moveTo(rx*.8,-h*.68).lineTo(1-rx*.7,-h*.68).lineTo(1-rx*.7,-h*.25).lineTo(rx*.8,-h*.25).closePath().fill({color:highlight,alpha:.78});
        if(shadow) c.moveTo(rx*.8,h*.28).lineTo(1-rx*.7,h*.28).lineTo(1-rx*.9,h*.8).lineTo(rx*.8,h*.8).closePath().fill({color:shadow,alpha:.58});
        if(extra) extra(c,h);
      });
    }
    const farUpper=limb(0x6a8a78,4,{rx:.08,shadow:0x587668});
    const farLower=limb(0xdba573,3,{rx:.1,shadow:0xbd875a});
    const nearUpper=limb(0x274f4b,4,{rx:.08,highlight:0x3d6a5e,shadow:0x1a3b38});
    const nearLower=limb(0xe2af7c,3,{rx:.1,highlight:0xf0c89b,shadow:0xbf8a5f});
    const upperArm=limb(0xe48741,4,{rx:.09,highlight:0xf2a25e,shadow:0xc16828});
    const forearm=limb(0xe2af7c,3,{rx:.1,highlight:0xf0c89b,shadow:0xbf8a5f});

    const torso=limb(0xd97532,8,{rx:.12,highlight:0xed9250,shadow:0xad5128,extra:c=>{
      // Warm shoulder patch, coat creases, and a few painted flecks.
      c.moveTo(0.08,-3.3).lineTo(0.84,-3.4).lineTo(0.8,-2.35).lineTo(0.08,-2.5).closePath().fill({color:0xe68d47,alpha:.85});
      c.moveTo(0.3,-2.1).lineTo(0.34,-2.2).lineTo(0.37,1.6).lineTo(0.32,2.2).closePath().fill({color:0xb6562b,alpha:.62});
      c.moveTo(0.54,0.5).lineTo(0.58,0.4).lineTo(0.6,3.1).lineTo(0.54,3.45).closePath().fill({color:0xac4c25,alpha:.5});
      c.moveTo(0.16,2.6).lineTo(0.9,2.7).lineTo(0.86,3.55).lineTo(0.17,3.5).closePath().fill({color:0xa94b25,alpha:.55});
      c.moveTo(0.85,-3.05).lineTo(0.95,-1.95).lineTo(0.86,-1.65).lineTo(0.78,-2.8).closePath().fill({color:0xf0b777,alpha:.55});
      for(const [x,y] of [[0.24,-1.8],[0.61,-0.9],[0.42,1.25],[0.74,2.15]]) c.moveTo(x,y-.22).lineTo(x+.02,y).lineTo(x,y+.22).lineTo(x-.02,y).closePath().fill({color:0xeab27c,alpha:.48});
    }});
    const neck=limb(0xe2af7c,3,{rx:.12,highlight:0xefc697,shadow:0xbf8a5f});

    const head=shape(c=>{
      c.circle(0,0,4.6).fill(0xc48d5f).circle(-.25,-.2,4.25).fill(0xe4b382);
      c.moveTo(-4.3,-1.2).bezierCurveTo(-4.7,.8,-3.9,2.6,-2.5,3.4).bezierCurveTo(-2.3,2.2,-2.1,.8,-2.4,-.6).closePath().fill(0x223b36);
      c.moveTo(4,-.2).quadraticCurveTo(5.15,.15,4.95,.85).quadraticCurveTo(4.65,1.35,4.05,1.45).closePath().fill(0xe4b382);
      c.circle(-1.55,.55,.85).fill(0xce9669).circle(-1.55,.55,.34).fill(0xb07a52);
      c.moveTo(2.55,.15).lineTo(3.75,.05).stroke({width:.55,color:0x24413c,cap:'round'});
      c.moveTo(-5,-.7).bezierCurveTo(-5.2,-6.8,4.4,-7.2,5.1,-1.6).quadraticCurveTo(5.6,-1,6,-.8).lineTo(5,-.55).bezierCurveTo(2,-2,-2.2,-2,-5,-.7).closePath().fill(0x164d52);
      c.moveTo(-4.2,-1.6).bezierCurveTo(-4.1,-4.6,-1.9,-6.1,.6,-6.1).bezierCurveTo(-1.4,-5.3,-3,-3.9,-3.4,-1.5).closePath().fill({color:0x2e6e66,alpha:.85});
      c.moveTo(-4.5,-1.2).bezierCurveTo(-2,-2.6,1.8,-2.5,4.7,-1.3).stroke({width:.6,color:0xe4d3a5,alpha:.75,cap:'round'});
      c.moveTo(4.4,-1.9).lineTo(6.1,-1).lineTo(4.5,-.6).closePath().fill(0x123f42);
    });

    const crank=shape(c=>{
      c.circle(0,0,4.5).fill({color:0x163b36,alpha:.12}).stroke({width:.9,color:0x173f3a});
      c.circle(0,0,3.2).stroke({width:.5,color:0xb7b79a,alpha:.75});
      for(let i=0;i<5;i++){const a=i*Math.PI*2/5;c.circle(Math.cos(a)*2.55,Math.sin(a)*2.55,.42).fill(0xd4c9a2);}
      c.moveTo(-pedalRadius,0).lineTo(pedalRadius,0).stroke({width:2.7,color:0x173f3a,cap:'round'});
      c.moveTo(-pedalRadius,0).lineTo(pedalRadius,0).stroke({width:1.5,color:0xd4c9a2,cap:'round'});
      c.circle(0,0,2.1).fill(0x163d36).circle(0,0,.8).fill(0xd9bd80);
    });
    crank.x=22;

    function shoe() {
      return shape(c=>{
        c.moveTo(.02,-.8).quadraticCurveTo(.03,-1.4,.16,-1.35).lineTo(.5,-1.05).quadraticCurveTo(.8,-.65,.95,-.15).quadraticCurveTo(1,.1,.97,.55).lineTo(.9,1.15).quadraticCurveTo(.86,1.5,.62,1.5).lineTo(.18,1.45).quadraticCurveTo(.04,1.4,.02,1.15).closePath().fill(0x173932);
        c.moveTo(.08,1).lineTo(.92,.85).lineTo(.89,1.3).quadraticCurveTo(.85,1.52,.62,1.5).lineTo(.18,1.45).quadraticCurveTo(.06,1.4,.05,1.2).closePath().fill(0x0f2724);
        c.moveTo(.18,-1).lineTo(.5,-.8).quadraticCurveTo(.7,-.55,.82,-.2).lineTo(.74,-.12).quadraticCurveTo(.62,-.45,.45,-.65).lineTo(.16,-.8).closePath().fill({color:0x315b4c,alpha:.85});
      });
    }
    const farShoe=shoe(),nearShoe=shoe();
    bike.addChild(farUpper,farLower,farShoe,torso,upperArm,forearm,neck,head,nearUpper,nearLower,nearShoe,crank);

    const steam=new Container();steam.eventMode='none';stage.addChild(steam);
    const steamContext=new GraphicsContext();
    for(const command of steamCurve())steamContext[command.action](...command.args);
    steamContext.closePath().fill(0xf7eedb);
    const parcels=Array.from({length:steamParcelCount},()=>{const parcel=graphic(steamContext);steam.addChild(parcel);return parcel;});
    const screen=new Container();screen.eventMode='none';stage.addChild(screen);
    // Interior of the illustrated laptop screen; leave existing text/art intact.
    const cursor=shape(c=>c.rect(0,0,1.1,5).fill({color:0xc7d4ba,alpha:.6}));cursor.position.set(681,444);screen.addChild(cursor);
    const line=shape(c=>c.moveTo(638,433).lineTo(674,434).stroke({color:0xc7d4ba,width:1,alpha:.23}));screen.addChild(line);
    const lean={value:0,velocity:0}; const options={container:stage,clear:true};
    function segment(g,a,b) {g.position.set(a.x,a.y);g.rotation=Math.atan2(b.y-a.y,b.x-a.x);g.scale.x=Math.hypot(b.x-a.x,b.y-a.y);}
    function draw(time,dt,zones) {
      if(disposed)return;
      const pose=crossingAt(time);bike.visible=zones.bridge&&pose.visible;
      if(bike.visible){bike.position.set(pose.rear.x,pose.rear.y);bike.rotation=pose.angle;bike.alpha=pose.alpha;rear.rotation=pose.rearWheel;front.rotation=pose.frontWheel;crank.rotation=pose.crank;
        const body=riderPose(pose.crank,advanceLean(lean,-pose.angle*8,dt));
        segment(farUpper,body.hip,body.farKnee);segment(farLower,body.farKnee,body.farFoot);segment(nearUpper,body.hip,body.nearKnee);segment(nearLower,body.nearKnee,body.nearFoot);
        segment(torso,body.hip,body.shoulder);segment(upperArm,body.shoulder,body.elbow);segment(forearm,body.elbow,body.hand);segment(neck,body.shoulder,{x:body.shoulder.x+3,y:body.shoulder.y-8});head.position.set(body.shoulder.x+3,body.shoulder.y-8);head.rotation=-pose.angle*.3+.03*Math.sin(pose.crank*2+.4);
        const tilt=.12*Math.sin(pose.crank);
        segment(nearShoe,body.nearFoot,{x:body.nearFoot.x+Math.cos(tilt)*4,y:body.nearFoot.y+Math.sin(tilt)*4});
        segment(farShoe,body.farFoot,{x:body.farFoot.x+Math.cos(-tilt)*4,y:body.farFoot.y+Math.sin(-tilt)*4});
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
