import* as THREE from 'three';
import { CONFIG } from '../../config.js';
const rc=CONFIG.racket;
const col=CONFIG.colors;
const restAngle=CONFIG.player.armSwing;
export function creatRacketControl({ball,player,camera,scene,getSpinMode}){
    const mouse={x:0.5,y:0.5};
    const swing={activ:false,t:0,power:0,hitDone:false};
    let charging=false;
    let charge=0;
    const batPos=new THREE.Vector3();
    window.addEventListener('mousemove',(e)=>{
        mouse.x=e.clientX/window.innerWidth;
        mouse.y=e.clientY/window.innerHeight;
    });
    window.addEventListener('mousedown',(e)=>{
        if(e.button === 0 && !swing.activ){charging=true;charge=0;}
    });
    function startSwing(){
        swing.activ=true;
        swing.t=0;
        swing.power=charge;
        swing.hitDone=false;
        player.bat.getWorldPosition(batPos);
        for(let i=0;i<rc.trailPoints;i++)batPos.toArray(trailPos,i*3);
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
    const trailPos=new Float32Array(rc.trailPoints*3);
    const trailGeo=new THREE.BufferGeometry();
}