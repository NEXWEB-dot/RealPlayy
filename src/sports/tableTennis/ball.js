import * as THREE from 'three';
import {CONFIG  } from '../../config.js';
const {table,physics,ball:cfg,machine,net,spin:cfgSpin,racket:rc}=CONFIG;
export function createBall(){
const pos=new THREE.Vector3();
const vel=new THREE.Vector3();
const spin=new THREE.Vector3();
const prevPos=new THREE.Vector3();
const magnus=new THREE.Vector3();
let bounceCount=0
const mesh= new THREE.Mesh(
    new THREE.SphereGeometry(cfg.radius,12,13),
    new THREE.MeshLambertMaterial({color:cfg.color,flatShading:true})
);


const area=Math.PI * cfg.radius * cfg.radius;
const k = (0.5 * cfg.airdensity * cfg.dragCoeff * area) / cfg.mass;
function overTable(){
    return Math.abs(pos.x)<=table.width /2 && Math.abs(pos.z)<=table.length /2;
}

   const shadow=new THREE.Mesh(
        new THREE.CircleGeometry(cfg.radius * 1.3,16),
        new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.35})
    );
    shadow.rotation.x=-Math.PI/2;
    function applyTableFriction(){
        const r=cfg.radius;
        const slipX=vel.x+spin.z*r;
        const slipZ=vel.z-spin.x*r;
        const dvx=-cfgSpin.tableGrip*slipX;
        const dvz=-cfgSpin.tableGrip*slipZ;
        vel.x+=dvx;
        vel.z+=dvz;
        spin.x-=1.5*dvz/r;
        spin.z+=1.5*dvx/r;
    }
    function sweptNetHit(){
    if (prevPos.z*pos.z>0)return false;
    const dz=pos.z-prevPos.z;
    if(dz===0)return false;
    const t=(0-prevPos.z)/dz;
    const cx=prevPos.x+(pos.x-prevPos.x)*t;
    const cy=prevPos.y+(pos.y-prevPos.y)*t;
    const halfW=table.width/2+net.overhang;
    const netTop=table.height+net.height;
    if(Math.abs(cx)<halfW && cy-cfg.radius<netTop && cy>table.height){
        const side=prevPos.z>0?1:-1;
        pos.set(cx,cy,side*(cfg.radius+net.thickness/2));
                prevPos.copy(pos);
        vel.z=-vel.z*net.restitution;
        spin.multiplyScalar(0.5);
        return true;
    }
    return false;

    }
function step(dt){
    prevPos.copy(pos);
    const prevY=pos.y;
    vel.y -=physics.gravity * dt;
    vel.addScaledVector(vel,-k * vel.length () * dt);
    magnus.crossVectors(spin,vel);
    vel.addScaledVector(magnus,cfgSpin.magnusCoeff*dt);
    pos.addScaledVector (vel,dt);
     spin.multiplyScalar(Math.exp(-cfgSpin.decayPerSec*dt));
    if (prevY - cfg.radius >= table.height - 0.0001 && pos.y-cfg.radius < table.height && overTable()){
        const before=vel.length();
        const impact=-vel.y;
        pos.y=table.height + cfg.radius;
        if(impact>cfg.restSpeed){
        vel.y=-vel.y * cfg.restitution;
        applyTableFriction();
        bounceCount++;
        console.log(`bounce ${bounceCount}:speed ${before.toFixed(2)}-> ${(vel.length().toFixed(2))} m/s,spin ${spin.length().toFixed(0)} rad/s`);   
    }else{
        vel.y=0;
    }
     }
     if (pos.y - cfg.radius < 0 && vel.y < 0) {
        const impact = -vel.y;
        pos.y = cfg.radius;
        if (impact > cfg.restSpeed) {
            vel.y = -vel.y * cfg.floorRestitution;
        } else {
            vel.y = 0;
            vel.x *= 0.9;
            vel.z *= 0.9;
        }
    }
        sweptNetHit();
}
    function launch(){
        pos.set(machine.start.x, machine.start.y,machine.start.z);
                prevPos.copy(pos);
        vel.set(machine.velocity.x,machine.velocity.y,machine.velocity.z);
        spin.set(0,0,0);
        bounceCount=0;
         }
        function hit({power,spinMode,origin}){
            const speed=THREE.MathUtils.lerp(rc.minSpeed,rc.maxSpeed,power);
            const heightAdjust = Math.max(0, (pos.y - table.height - 0.25) * 1.8);
            const lift=THREE.MathUtils.lerp(rc.liftMin,rc.liftMax,power) - heightAdjust;
            const side=(Math.random()*2-1)*(rc.sideSpeed * 0.25);
            vel.set(side,lift,-speed);
            spin.set(0,0,0);
            const w=rc.spinRate;
            if(spinMode ==='top')spin.set(-w,0,0);
            if(spinMode ==='back')spin.set(w,0,0);
            if(spinMode ==='side')spin.set(0,w,0);
            bounceCount=0;
         }
   
    function dropTest(height){
        const savedPos=pos.clone();
        const savedVel=vel.clone();
        const savedSpin=spin.clone();
        pos.set(0, table.height+cfg.radius+height,0.5);
    vel.set(0,0,0);
    spin.set(0,0,0)
    let bounced=false;
    let apex=0;
    for(let t=0; t<3;t+=physics.step){
        step(physics.step);
        if(vel.y >0 )bounced=true;
        if(bounced){
            apex=Math.max(apex,pos.y-cfg.radius-table.height);
            if(vel.y<=0)break;
        }
    }
    console.log(`Drop test:Dropped from${(height * 100).toFixed(1)}cm,bounced back to ${(apex*100).toFixed(1)}cm`);
    pos.copy(savedPos);
    vel.copy(savedVel);
    spin.copy(savedSpin);
    return apex;
    }
     function syncMesh(alpha = 1) {
        mesh.position.lerpVectors(prevPos, pos, alpha);
        const onTable = Math.abs(mesh.position.x) <= table.width / 2
            && Math.abs(mesh.position.z) <= table.length / 2
            && mesh.position.y > table.height;
        shadow.position.set(mesh.position.x, (onTable ? table.height : 0) + 0.004, mesh.position.z);
    }
    launch();
    syncMesh();
    return{mesh,shadow,step,launch,spin,dropTest,syncMesh,pos,vel,hit};
}
