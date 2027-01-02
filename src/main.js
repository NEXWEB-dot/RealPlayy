import './style.css'
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { findblanks } from './core/fillcheck.js';
import { createRenderer } from './core/renderer.js';
import { createLoop } from './core/loop.js';
import { createArena } from './sports/tableTennis/arena.js';
import { createBall } from './sports/tableTennis/ball.js';
import {createPlayer}from'./sports/tableTennis/player.js';
import{createRacketControl}from'./sports/tableTennis/racket.js';
import {createBot}from'./sports/tableTennis/bot.js'
const blanks = findblanks(CONFIG)
if (blanks.length > 0) {
    document.body.innerHTML = `<pre style="color:#fff;padding:16px;font:16px monospace">Fill in these values in src/config.js:\n\n${blanks.join('\n')}</pre>`;
    throw new Error(`Unfilled config values:${blanks.join(',')}`)
}
const canvas = document.querySelector('#game');
const renderer = createRenderer(canvas);
const scene = new THREE.Scene();
scene.background = new THREE.Color(CONFIG.renderer.clearColor);
const camera = new THREE.PerspectiveCamera(
    CONFIG.camera.fov,
    window.innerWidth / window.innerHeight,
    CONFIG.camera.near,
    CONFIG.camera.far
);
camera.position.set(0, CONFIG.camera.height, CONFIG.player.startZ + CONFIG.camera.distance);
camera.lookAt(0, CONFIG.camera.lookAtHeight, CONFIG.camera.lookAtZ);
scene.add(createArena());
const hemi = new THREE.HemisphereLight(CONFIG.lights.skyColor, CONFIG.lights.groundColor, CONFIG.lights.hemiStrenght);
scene.add(hemi);
const sun = new THREE.DirectionalLight(CONFIG.lights.sunColor, CONFIG.lights.sunStrenght);
sun.position.set(4, 8, 3);
scene.add(sun);
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
const ball = createBall();
scene.add(ball.mesh, ball.shadow);
const player=createPlayer();
scene.add(player.group);
const opponent=createPlayer({
    controlled:false,
    facing:true,
    bodyColor:CONFIG.colors.opponentBody,
    startZ:CONFIG.opponent.z,
number:CONFIG.opponent.number
});
        
scene.add(opponent.group);
const bot=createBot({ball,body:opponent});
let spinMode='none';
const racketControl=createRacketControl({ball,player,camera,scene,getSpinMode:()=>spinMode});
let acc=0;
function update(dt) {
    acc += Math.min(dt, 0.1);
    while (acc >= CONFIG.physics.step) {
        ball.step(CONFIG.physics.step);
        acc -= CONFIG.physics.step;
    }
    ball.syncMesh(acc / CONFIG.physics.step);
    const sdt=Math.min(dt,0.1);
    player.update(sdt);
    const targetX=player.group.position.x*CONFIG.camera.followFactor;
    const t=1 - Math.exp(-CONFIG.camera.followSpeed*sdt);
    camera.position.x+=(targetX-camera.position.x)*t;
    camera.lookAt(camera.position.x,CONFIG.camera.lookAtHeight,CONFIG.camera.lookAtZ);
    racketControl.update(sdt);
    player.animate(sdt,ball.pos);
    opponent.animate(sdt,ball.pos);
    bot.update(sdt);
}
window.addEventListener('keydown', (e) => {
    if (e.code === 'Digit1') spinMode = 'top';
    if (e.code === 'Digit2') spinMode = 'back';
    if (e.code === 'Digit3') spinMode = 'side';
    if (e.code === 'Digit0') spinMode = 'none';
    if (e.code === 'Space') {
        ball.launch();
        const w = CONFIG.spin.debugRate;
        if (spinMode === 'top') ball.spin.set(w, 0, 0);
        if (spinMode === 'back') ball.spin.set(-w, 0, 0);
        if (spinMode === 'side') ball.spin.set(0, w, 0);
    }
    if (e.code === 'KeyT') ball.dropTest(0.30)
});
createLoop(update, () => renderer.render(scene, camera));
