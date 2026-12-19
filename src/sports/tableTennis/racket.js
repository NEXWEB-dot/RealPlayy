import* as THREE from 'three';
import { CONFIG } from '../../config.js';
const rc=CONFIG.racket;
const col=CONFIG.colors;
const restAngle=CONFIG.player.armSwing;
const trailPos=new Float32Array(rc.trailPoints*3);
const trailGeo=new THREE.BufferGeometry();
trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPos,3));
export function createRacketControl({ball,player,camera,scene,getSpinMode}){
    const mouse={x:0.5,y:0.5};
    const swing={activ:false,t:0,power:0,hitDone:false};
    let chargiimport* as THREE from 'three';
import { CONFIG } from '../../config.js';
const rc=CONFIG.racket;
const col=CONFIG.colors;
const restAngle=CONFIG.player.armSwing;
const trailPos=new Float32Array(rc.trailPoints*3);
const trailGeo=new THREE.BufferGeometry();
trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPos,3));
export function createRacketControl({ball,player,camera,scene,getSpinMode}){
    const mouse={x:0.5,y:0.5};
    const swing={activ:false,t:0,power:0,hitDone:false};
    let charging=false;
    let charge=0;
    const batPos=new THREE.Vector3();
    const trailPos=new Float32Array(rc.trailPoints*3);
    const trailGeo=new THREE.BufferGeometry();
    trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPos,3));
    window.addEventListener('mousemove',(e)=>{
        mouse.x=e.clientX/window.innerWidth;
        mouse.y=e.clientY/window.innerHeight;
    });
    window.addEventListener('mousedown',(e)=>{
        if(e.button === 0 && !swing.activ){charging=true;charge=0;}
    });
    window.addEventListener('mouseup',(e)=>{
        if(e.button === 0 && charging){
            charging=false;
            startSwing();
        }
    });
    function startSwing(){
        swing.activ=true;
        swing.t=0;
        swing.power=charge;
        swing.hitDone=false;
        player.bat.getWorldPosition(batPos);
        for(let i=0;i<rc.trailPoints;i++)batPos.toArray(trailPos,i*3);
        const lp=player.toLocal(ball.pos);
        const kind=ball.pos.y>CONFIG.anim.smashHeight ? 'smash'
        :(lp.x<-CONFIG.anim.sideSplit ? 'backhand':'forehand');
        player.playStroke(kind,rc.swingTime);
    }
    const bar=document.createElement('div');
    bar.id='power';
    const fill=document.createElement('div');
    bar.appendChild(fill);
    document.body.appendChild(bar);
    const ring=new THREE.Mesh(
        new THREE.RingGeometry(0.05,0.065,24),
        new THREE.MeshBasicMaterial({color:col.reachRing,side:THREE.DoubleSide,transparent:true,opacity:0.9})
    );
    ring.visible=false;
    scene.add(ring);
    function update(dt){
    if (charging && charge<1){
        charge =Math.min(1,charge+dt/rc.chargeTime);

    }
    fill.style.width=`${Math.round(charge*100)}%`;
    const lpNow=player.toLocal(ball.pos);
    const kindNow=ball.pos.y>CONFIG.anim.smashHeight ?'smash':(lpNow.x<-CONFIG.anim.sideSplit ? 'backhand':'forehand');
    player.setCharge(charging?charge:0,kindNow);
    player.setAim(ball.pos.z>0 && ball.vel.z>0 ? ball.pos:null);
    if (swing.activ){
        swing.t+=dt;
        player.bat.getWorldPosition(batPos);
       for(let i=rc.trailPoints-1;i>0;i--){
        trailPos[i*3]=trailPos[(i-1)*3];
        trailPos[i*3+1]=trailPos[(i-1)*3+1];
        trailPos[i*3+2]=trailPos[(i-1)*3+2];        
        };
        batPos.toArray(trailPos,0);
        trailGeo.attributes.position.needsUpdate=true;
        if(!swing.hitDone){
            const dist=batPos.distanceTo(ball.pos);
            if (dist <= rc.reach && player.strokeU()>=CONFIG.anim.windup){
                swing.hitDone=true;
                ball.hit({
                    power:swing.power,
                    spinMode:getSpinMode(),
                    origin:batPos.clone(),
                });
            }
        }
        if(swing.t >= rc.swingTime){
            swing.activ=false;
            charge=0;
        }
    }
    player.bat.getWorldPosition(batPos);
    const reachDist=batPos.distanceTo(ball.pos);
    ring.visible=reachDist <= rc.reach;
    if(ring.visible){
        ring.position.copy(ball.pos);
        ring.lookAt(camera.position);
    }
}
    return{update,swing};}
ng=false;
    let charge=0;
    const batPos=new THREE.Vector3();
    const trailPos=new Float32Array(rc.trailPoints*3);
    const trailGeo=new THREE.BufferGeometry();
    trailGeo.setAttribute('position',new THREE.BufferAttribute(trailPos,3));
    window.addEventListener('mousemove',(e)=>{
        mouse.x=e.clientX/window.innerWidth;
        mouse.y=e.clientY/window.innerHeight;
    });
    window.addEventListener('mousedown',(e)=>{
        if(e.button === 0 && !swing.activ){charging=true;charge=0;}
    });
    window.addEventListener('mouseup',(e)=>{
        if(e.button === 0 && charging){
            charging=false;
            startSwing();
        }
    });
    function startSwing(){
        swing.activ=true;
        swing.t=0;
        swing.power=charge;
        swing.hitDone=false;
        player.bat.getWorldPosition(batPos);
        for(let i=0;i<rc.trailPoints;i++)batPos.toArray(trailPos,i*3);
        const lp=player.toLocal(ball.pos);
        const kind=ball.pos.y>CONFIG.anim.smashHeight ? 'smash'
        :(lp.x<-CONFIG.anim.sideSplit ? 'backhand':'forehand');
        player.playStroke(kind,rc.swingTime);
    }
    const bar=document.createElement('div');
    bar.id='power';
    const fill=document.createElement('div');
    bar.appendChild(fill);
    document.body.appendChild(bar);
    const ring=new THREE.Mesh(
        new THREE.RingGeometry(0.05,0.065,24),
        new THREE.MeshBasicMaterial({color:col.reachRing,side:THREE.DoubleSide,transparent:true,opacity:0.9})
    );
    ring.visible=false;
    scene.add(ring);
    function update(dt){
    if (charging && charge<1){
        charge =Math.min(1,charge+dt/rc.chargeTime);

    }
    fill.style.width=`${Math.round(charge*100)}%`;
    if (swing.activ){
        swing.t+=dt;
        player.bat.getWorldPosition(batPos);
       for(let i=rc.trailPoints-1;i>0;i--){
        trailPos[i*3]=trailPos[(i-1)*3];
        trailPos[i*3+1]=trailPos[(i-1)*3+1];
        trailPos[i*3+2]=trailPos[(i-1)*3+2];        
        };
        batPos.toArray(trailPos,0);
        trailGeo.attributes.position.needsUpdate=true;
        if(!swing.hitDone){
            const dist=batPos.distanceTo(ball.pos);
            if (dist <= rc.reach && player.strokeU()>=CONFIG.anim.windup){
                swing.hitDone=true;
                ball.hit({
                    power:swing.power,
                    spinMode:getSpinMode(),
                    origin:batPos.clone(),
                });
            }
        }
        if(swing.t >= rc.swingTime){
            swing.activ=false;
            charge=0;
        }
    }
    player.bat.getWorldPosition(batPos);
    const reachDist=batPos.distanceTo(ball.pos);
    ring.visible=reachDist <= rc.reach;
    if(ring.visible){
        ring.position.copy(ball.pos);
        ring.lookAt(camera.position);
    }
}
    return{update,swing};}
