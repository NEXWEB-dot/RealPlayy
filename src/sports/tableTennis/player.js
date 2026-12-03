import * as THREE from 'three';
import {CONFIG  } from '../../config.js';
const cfg= CONFIG.player;
const col= CONFIG.colors;
export function createPlayer(){
    const group=new THREE.Group();
    function addPart(geometry, color,x,x){
        const mesh=new THREE.Mesh(
            geometry,
            new THREE.MeshLambertMaterial({color,flatShading:true})
        );
        mesh.position.set(x,y,0);
        group.add(mesh);
        return mesh;
    }
const legX=cfg.torsoWidth/2-cfg.legWidth/2;
addPart(new THREE.BoxGeometry(cfg.legWidth,cfg.legLength,cfg.legWidth),col.playerBody,legX,cfg.legLength/2);
addPart(new THREE.BoxGeometry(cfg.legWidth,cfg.legLength,cfg.legWidth),col.playerBody,legX,cfg.legLength/2);
addPart(new THREE.BoxGeometry(cfg.torsoWidth,cfg.torsoHeight,cfg.torsoDepth),col.playerBody,0,cfg.legLength+cfg.torsoHeight/2);
addPart(new THREE.SphereGeometry(cfg.headRadius,12,10),col.playerSkin,0,cfg.legLength+cfg.torsoHeight+cfg.headRadius);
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
group.position.x+=dz*cfg.moveSpeed*dt;
group.position.z+=dz*cfg.moveSpeed*dt;
group.position.x=THREE.MathUtils.clamp(group.position.x,-cfg.limitX,cfg.limitX);
group.position.z=THREE.MathUtil.clamp(group.position.z,cfg.minZ,cfg.maxZ);
}
    return{group,update};
}
