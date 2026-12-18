import * as THREE from 'three';
import { CONFIG } from '../../config.js';
const cfg = CONFIG.player;
const col = CONFIG.colors;
const op = CONFIG.opponent;
const an = CONFIG.anim;
export function createPlayer(opts = {}) {
    const group = new THREE.Group(); 
    const bodyColor = opts.bodyColor ?? col.playerBody;
    const hairColor = opts.hairColor ?? col.playerHair;
    function addPart(parent, geometry, color, x, y, z = 0) {
        const mesh = new THREE.Mesh(
            geometry,
            new THREE.MeshLambertMaterial({ color, flatShading: true })
        );
        mesh.position.set(x, y, z);
        parent.add(mesh);
        geometry.computeBoundingBox();
        const size = geometry.boundingBox.getSize(new THREE.Vector3());
        const shell = new THREE.Mesh(
            geometry,
            new THREE.MeshBasicMaterial({ color: col.outline, side: THREE.BackSide })
        );
        shell.scale.set(
            (size.x + 2 * cfg.outlineWidth) / size.x,
            (size.y + 2 * cfg.outlineWidth) / size.y,
            (size.z + 2 * cfg.outlineWidth) / size.z
        );
        mesh.add(shell);
        return mesh;
    }
    const rig = new THREE.Group();
    group.add(rig);
    const legX = cfg.torsoWidth /2 - cfg.legWidth /2;
    const legs = [];
    for (const s of [-1, 1]) {         
        const pivot = new THREE.Group();
        pivot.position.set(s * legX, cfg.legLength,0);
        rig.add(pivot);
        addPart(pivot, new THREE.BoxGeometry(cfg.legWidth, cfg.legLength, cfg.legWidth), bodyColor, 0, -cfg.legLength / 2);
        addPart(pivot, new THREE.BoxGeometry(cfg.legWidth * 1.3, an.shoeHeight, an.shoeLength), col.shoe,
            0, -cfg.legLength + an.shoeHeight / 2, -(an.shoeLength - cfg.legWidth) / 2);
        legs.push(pivot);
    }
    const leftLeg = legs[0];
    const rightLeg = legs[1];

    const spine = new THREE.Group(); 
    spine.position.set(0, cfg.legLength, 0);
    rig.add(spine);
    addPart(spine, new THREE.BoxGeometry(cfg.torsoWidth, cfg.torsoHeight, cfg.torsoDepth), bodyColor, 0, cfg.torsoHeight / 2);

    const head = new THREE.Group();    // pivot at the neck, so the head can turn
    head.position.set(0, cfg.torsoHeight, 0);
    spine.add(head);
    addPart(head, new THREE.SphereGeometry(cfg.headRadius, 12, 10), col.playerSkin, 0, cfg.headRadius);
    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.headRadius + cfg.outlineWidth, 12, 10, 0, Math.PI * 2, 0, Math.PI * cfg.hairCover),
        new THREE.MeshLambertMaterial({ color: hairColor, flatShading: true })
    );
    hair.position.set(0, cfg.headRadius, 0);
    head.add(hair);
    for (const s of [-1, 1]) {
        const eye = new THREE.Mesh(
            new THREE.SphereGeometry(cfg.eyeRadius, 8, 6),
            new THREE.MeshBasicMaterial({ color: col.eye })
        );
        eye.position.set(s * cfg.headRadius * 0.35, cfg.headRadius * 0.9, -cfg.headRadius * 0.9);
        head.add(eye);
    }

    function makeArm(s, withRacket) {
        const pivot = new THREE.Group();
        pivot.position.set(s * (cfg.torsoWidth / 2 + cfg.armWidth / 2), cfg.torsoHeight - cfg.armWidth / 2, 0);
        spine.add(pivot);
        addPart(pivot, new THREE.BoxGeometry(cfg.armWidth, cfg.armLength, cfg.armWidth), col.playerSkin, 0, -cfg.armLength / 2);
        let bat = null;
        if (withRacket) {
            const racket = new THREE.Group();
            racket.position.set(0, -cfg.armLength, 0);
            pivot.add(racket);
            addPart(racket, new THREE.BoxGeometry(cfg.racketHandleWidth, cfg.racketHandleLength, cfg.racketHandleWidth), col.racketWood, 0, -cfg.racketHandleLength / 2);
            bat = addPart(racket, new THREE.CylinderGeometry(cfg.racketRadius, cfg.racketRadius, cfg.racketThickness, 16), col.racketRubber, 0, -cfg.racketHandleLength - cfg.racketRadius);
            bat.rotation.z = Math.PI / 2;
        }
        return { pivot, bat };
    }
    const right = makeArm(1, true);
    const left = makeArm(-1, false);
    const armPivot = right.pivot;
    const bat = right.bat;
    const restAngle = cfg.armSwing;
    armPivot.rotation.x = restAngle;
    left.pivot.rotation.x = restAngle;
    const dotGeo = new THREE.CircleGeometry(op.panelDotRadius, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: col.panelDot, side: THREE.DoubleSide });
    const midY = cfg.torsoHeight / 2;
    for (let r = 0; r < op.panelRows; r++) {
        for (let c = 0; c < op.panelCols; c++) {
            const dot = new THREE.Mesh(dotGeo, dotMat);
            dot.position.set(
                (c - (op.panelCols - 1) / 2) * op.panelGap,
                midY + ((op.panelRows - 1) / 2 - r) * op.panelGap,
                -cfg.torsoDepth / 2 - 0.002
            );
            dot.rotation.y = Math.PI;
            spine.add(dot);
        }
    }
    if (opts.number !== undefined) {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const g = canvas.getContext('2d');
        g.fillStyle = '#ffffff';
        g.font = 'bold 100px Arial';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(String(opts.number), 64, 70);
        const plate = new THREE.Mesh(
            new THREE.PlaneGeometry(0.25, 0.25),
            new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true })
        );
        plate.position.set(0, midY, cfg.torsoDepth / 2 + 0.002);
        spine.add(plate);
    }
    const keys = {};
    if (opts.controlled !== false) {
        window.addEventListener('keydown', (e) => { keys[e.code] = true; });
        window.addEventListener('keyup', (e) => { keys[e.code] = false; });
        window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    }
    group.position.set(0, 0, opts.startZ ?? cfg.startZ);
    group.rotation.y = opts.facing ? Math.PI : 0;
    function update(dt) {
        let dx = 0;
        let dz = 0;
        if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) dx += 1;
        if (keys['KeyW'] || keys['ArrowUp']) dz -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) dz += 1;
        if (dx !== 0 && dz !== 0) {
            const len = Math.hypot(dx, dz);
            dx /= len;
            dz /= len;
        }
        group.position.x += dx * cfg.moveSpeed * dt;
        group.position.z += dz * cfg.moveSpeed * dt;
        group.position.x = THREE.MathUtils.clamp(group.position.x, -cfg.limitX, cfg.limitX);
        group.position.z = THREE.MathUtils.clamp(group.position.z, cfg.minZ, cfg.maxZ);
    }
    function startSwing(){
        swing.activ=true;
        swing.t=0;
        swing.power=ChannelMergerNode;
        swing.hitDone=false;
        player.bat.getWorldPosition(batPos);
        for(let i=0; i<rc.trailPoints;i++)batPos.toArray(trailPos,i*3);
        const lp=player.toLocal(ball.pos);
        const kind=ball.ps.y>CONFIG.anim.smashHeight ? 'smash'
        :(lp.x<-CONFIG.anim.sideSplit ? 'backhand':'forehand');
        player.playStroke(kind,rc.swingTime);
    }
    const lerp = THREE.MathUtils.lerp;
    const ease = (t) => t * t * (3 - 2 * t);
    const lastPos = group.position.clone();
    let phase = 0;                      
    let fwd = 0;                        
    let side = 0;                       
    let speed = 0;
    let idleT=0;
    const stroke = { active: false, kind: 'forehand', t: 0, dur: 0.2 };
    function playStroke(kind, duration) {
        stroke.active = true;
        stroke.kind = kind;
        stroke.t = 0;
        stroke.dur = duration;
    }
    function strokeU() { return stroke.active ? stroke.t / stroke.dur : 0; }
    function toLocal(point) { group.updateMatrixWorld(true); return group.worldToLocal(point.clone()); }
    function animate(dt, lookAtPoint) {
        dt = Math.max(dt, 1e-4);
        const dx = group.position.x - lastPos.x;
        const dz = group.position.z - lastPos.z;
        lastPos.copy(group.position);
        const c = Math.cos(group.rotation.y);
        const s = Math.sin(group.rotation.y);
        const lx = dx * c - dz * s;
        const lz = dx * s + dz * c;
        const k = Math.min(1, dt * an.smooth);
        fwd += (-lz / dt - fwd) * k;
        side += (lx / dt - side) * k;
        speed = Math.hypot(fwd, side);
        const run = Math.min(1, speed / an.fullSpeed);   // 0 = standing, 1 = full run
        idleT += dt;
        if (stroke.active) {
            stroke.t += dt;
            if (stroke.t >= stroke.dur) stroke.active = false;
        }
        phase +=dt*speed*an.stepRate;
        const amp=an.legSwing*run;
        leftLeg.rotation.x=Math.sin(phase)*amp;
        rightLeg.rotation.x=-Math.sin(phase)*amp;
        rightLeg.rotation.z=-an.stanceSplay;
        rightLeg.rotation.z=an.stanceSplay;
        if(!stroke.active){
            left.pivot.rotation.x=restAngle+rightLeg.rotation.x*an.armSwing/an.legSwing;
        }
        const leanK=Math.min(1,dt*an.leanFollow);
        const leanFwd=THREE.MathUtils.clamp(fwd/an.fullSpeed,-1,1)*an.leanForward;
        const leanSide=THREE.MathUtils.clamp(side/an.fullSpeed,-1,1)*an.leanSide;
        spine.rotation.x+=(-leanFwd-spine.rotation.x)*leanK;
        spine.rotation.z+=(-leanSide-spine.rotation.z)*leanK;
        rig.position.y=Math.abs(Math.sin(phase))*an.bobRun*run;
        spine.scale.y=1+Math.sin(idleT*an.breathSpeed)*an.breath;
        let yaw=0;
        if(lookAtPoint){
            const p=toLocal(lookAtPoint);
            yaw=THREE.MathUtils.clamp(-Math.atan2(p.x,-p.z)-an.headTurn,an.headTurn);

        }
        head.rotation.y+=(yaw-head.rotation.y)*leanK;
        if(stroke.active){
            const u=strokeU();
            const pose=an.strokes[stroke.kind];
            let x,z,tw;
            if(u<an.windup){
                const e=ease(u/an.windup);
                x=lerp(restAngle,pose.back.x,e);
                z=lerp(0,pose.back.twist,e);
            }else{
                const e=ease((u-an.windup)/(1-an.windup));
                x=lerp(pose.back.x,pose.follow.x,e);
                z=lerp(pose.back.z,pose.follow.z,e);
                tw=lerp(pose.back.twist,pose.follow.twist,e);
            }
            const r=Math.min(1,dt*an.recover);
            armPivot.rotation.order='ZXY';
            armPivot.rotation.x=x;
           armPivot.rotation.z+=(0-armPivot.rotation.x)*r;
           armPivot.rotation.y+=(0-spine.rotation.y)*r;
           spine.rotation.y+=(0-spine.rotation.y)*r;
           left.pivot.rotation.z+=(0-left.pivot.rotation.z)*r;
        }

    }

    return { group, update, animate, playStroke, strokeU, toLocal, armPivot, bat };
}
