import * as THREE from 'three';
import { CONFIG } from '../../config.js';

const bc = CONFIG.bot;
const an = CONFIG.anim;
const tb = CONFIG.table;
const nt = CONFIG.net;
const bl = CONFIG.ball;
const g = CONFIG.physics.gravity;
const area = Math.PI * bl.radius * bl.radius;
const k = (0.5 * bl.airdensity * bl.dragCoeff * area) / bl.mass;

export function createBot({ ball, body }) {
    const home = new THREE.Vector3(0, 0, CONFIG.opponent.z);
    const batPos = new THREE.Vector3();
    const restOffset = new THREE.Vector3(0, 0, 0.4);   
    let seenFor = 0;
    let cooldown = 0;
    let swinging = false;
    let swingT = 0;
    let hitDone = false;
    let willMiss = false;
    let missX = 0;
    function predict() {
        const p = ball.pos.clone();
        const v = ball.vel.clone();
        const dt = 0.01;
        for (let t = 0; t < 2.5; t += dt) {
            v.y-=g*dt;
                        v.addScaledVector(v, -k * v.length() * dt);
            p.addScaledVector(v,dt);
            if (v.y<0 && p.y-bl.radius<tb.height &&
                Math.abs(p.x)<=tb.width/2 && Math.abs(p.z)<= tb.length/ 2){
                    p.y=tb.height + bl.radius;
                    v.y=-v.y*bl.restitution;
                }
                if (p.z<=bc.interceptZ && v.z<0)return p.clone ();
        
        }
        return null;
    }

    function update(dt) {
        cooldown = Math.max(0, cooldown - dt);
        const coming = ball.vel.z < -bc.comingSpeed;
        seenFor = coming ? seenFor + dt : 0;
        if (!coming) {                                  
            missX = (Math.random() * 2 - 1) * bc.aimError;
            willMiss = Math.random() < bc.missChance;
        }
        body.bat.getWorldPosition(batPos);
        if (!swinging) restOffset.copy(batPos).sub(body.group.position);
        const dist = batPos.distanceTo(ball.pos);
        const goal=home.clone();
        if(coming && seenFor >=bc.reaction){
            const hit=predict();
            if(hit){
                goal.x=hit.x - restOffset.x+missX;
                goal.z=hit.z-restOffset.z;
            }
        }
        goal.x=THREE.MathUtils.clamp(goal.x,-bc.limitX,bc.limitX);
        goal.z=THREE.MathUtils.clamp(goal.z,bc.zFar,bc.zNear);
        const pos=body.group.position;
        const gx=goal.x-pos.x;
        const gz=goal.z-pos.z;
        const gd=Math.hypot(gx,gz);
        if(gd>1e-4){
            const step=Math.min(gd,bc.moveSpeed*dt);
            pos.x +=(gx/gd)*step;
            pos.z+=(gz/gd)*step;
        }
        if(coming && !swinging && cooldown ===0 && dist <bc.reach){
            const lp=body.toLocal(ball.pos);
            const kind=ball.pos.y>an.smashHeight ? 'smash'
            :(lp.x <-an.sideSplit ? 'backhand':'forehand');
            body.playStroke(kind,bc.swingTime);
            swinging=true;
            swingT=0;
            hitDone=false;
        }
        if(swinging){
            swingT+=dt;
                       if (!hitDone && swingT / bc.swingTime >= an.windup && dist < bc.hitReach) {
                hitDone=true;
                cooldown=bc.cooldown;
                if(!willMiss)hitBall();
            }
            if(swingT >=bc.swingTime)swinging=false;
        }
    }
    function hitBall() {
        const p = ball.pos;
        const tx = THREE.MathUtils.randFloatSpread(tb.width - 2 * bc.edgeMargin);   
        const tz = THREE.MathUtils.randFloat(bc.targetNear, bc.targetFar);          
        const T = bc.flightTime;
         const vx=(tx-p.x)/T;
        const vz=(tz-p.z)/T;
        const ty=tb.height+bl.radius;
        let vy=(ty-p.y+0.5 *g*T*T)/T;
        const tNet=(0-p.z)/vz;
        const yNet=p.y+vy*tNet-0.5*g*tNet*tNet;
        const need=tb.height+nt.height+bl.radius+bc.netClearance;
        if(yNet<need)vy+=(need-yNet)/tNet;
        ball.vel.set(vx,vy,vz*bc.dragFix);
        ball.spin.set(bc.spinRate*Math.random(),0,0);
    }
    return { update };
}
