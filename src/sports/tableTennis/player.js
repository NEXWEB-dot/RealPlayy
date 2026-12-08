import * as THREE from 'three';
import {CONFIG  } from '../../config.js';
const cfg= CONFIG.player;
const col= CONFIG.colors;
export function createPlayer(){
    const group=new THREE.Group();
    function addPart(parent,geometry, color,x,y,z=0){
        const mesh=new THREE.Mesh(
            geometry,
            new THREE.MeshLambertMaterial({color,flatShading:true})
        );
        mesh.position.set(x,y,z);
        parent.add(mesh);
        geometry.computeBoundingBox();
        const size=geometry.boundingBox.getSize(new THREE.Vector3());
        const shell= new THREE.Mesh(
            geometry,
            new THREE.MeshBasicMaterial({color:col.outline,side:THREE.BackSide})
        );
        shell.scale.set (
            (size.x+2*cfg.outlineWidth)/size.x,
            (size.y+2*cfg.outlineWidth)/size.y,
            (size.z+2*cfg.outlineWidth)/size.z
        );
        mesh.add(shell);
        return mesh;
    }
const legX=cfg.torsoWidth/2-cfg.legWidth/2;
const shoulderY=cfg.legLength+cfg.torsoHeight;
const headY=cfg.legLength+cfg.torsoHeight+cfg.headRadius;
addPart(group,new THREE.BoxGeometry(cfg.legWidth,cfg.legLength,cfg.legWidth),col.playerBody,legX,cfg.legLength/2);
addPart(group,new THREE.BoxGeometry(cfg.legWidth,cfg.legLength,cfg.legWidth),col.playerBody,-legX,cfg.legLength/2);
addPart(group,new THREE.BoxGeometry(cfg.torsoWidth,cfg.torsoHeight,cfg.torsoDepth),col.playerBody,0,cfg.legLength+cfg.torsoHeight/2);
addPart(group,new THREE.SphereGeometry(cfg.headRadius,12,10),col.playerSkin,0,cfg.legLength+cfg.torsoHeight+cfg.headRadius);
const hair=new THREE.Mesh(
    new THREE.SphereGeometry(cfg.headRadius+cfg.outlineWidth,12,10,0,Math.PI*2,0,Math.PI*cfg.hairCover),
    new THREE.MeshLambertMaterial({color:col.playerHair,flatShading:true})
);
hair.position.set(0, headY,0);
group.add(hair);
for (const side of [-1,1]){
    const eye=new THREE.Mesh(
        new THREE.SphereGeometry(cfg.eyeRadius,8,6),
        new THREE.MeshBasicMaterial({color:col.eye})
    );
    eye.position.set(side*cfg.headRadius*0.35,headY-cfg.headRadius*0.1,-cfg.headRadius*0.9);
    group.add(eye);
}
const armPivot=new THREE.Group();
armPivot.position.set(cfg.torsoWidth/2+cfg.armWidth/2,shoulderY-cfg.armWidth/2,0);
group.add(armPivot);
addPart(armPivot,new THREE.BoxGeometry(cfg.armWidth,cfg.armLength,cfg.armWidth),col.playerSkin,0,-cfg.armLength/2);
const racket=new THREE.Group();
racket.position.set(0,-cfg.armLength,0);
armPivot.add(racket);
addPart(racket,new THREE.BoxGeometry(cfg.racketHandleWidth,cfg.racketHandleLength,cfg.racketHandleWidth) ,col.racketWood,0,-cfg.racketHandleLength/2);
const bat=addPart(racket,new THREE.CylinderGeometry(cfg.racketRadius,cfg.racketRadius,cfg.racketThickness,16),col.racketRubber,0,-cfg.racketHandleLength-cfg.racketRadius);
bat.rotation.z=Math.PI/2;
armPivot.rotation.x=cfg.armSwing;
const keys={};
window.addEventListener('keydown',(e)=>{keys[e.code]=true;});
window.addEventListener('keyup',(e)=>{keys[e.code]=false;});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
group.position.set(0,0,cfg.startZ);
function update(dt){
    let dx=0;
    let dz=0;
    if(keys['KeyA'] || keys['ArrowLeft'])dx-=1;
    if (keys['KeyD'] || keys['ArrowRight'])dx+=1;
    if(keys['KeyW'] || keys['ArrowUp'])dz-=1;
    if(keys['KeyS'] || keys['ArrowDown'])dz+=1;


if (dx !==0 && dz !==0){
    const len=Math.hypot(dx,dz);
    dx /=len;
    dz /=len;
}
group.position.x +=dx*cfg.moveSpeed*dt;
group.position.z+=dz*cfg.moveSpeed*dt;
group.position.x=THREE.MathUtils.clamp(group.position.x,-cfg.limitX,cfg.limitX);
group.position.z=THREE.MathUtils.clamp(group.position.z,cfg.minZ,cfg.maxZ);
}
    return{group,update};
}
