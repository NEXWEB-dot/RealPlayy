import * as THREE from 'three';
import {CONFIG} from '../../config.js';
const {table,net,arena,colors,look}=CONFIG;
function flat(color){
    return new THREE.MeshLambertMaterial({color,flatShading:true});

}
function box(w,h,d,color){
    return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),flat(color));

}
function basic( color){
    return new THREE.MeshBasicMaterial({color});
}
function css(hex){
    return '#'+new THREE.Color(hex).getHexString();
}
function makeBannerTexture(text){
    const c=document.createElement('canvas');
        c.width=512; c.height=128;
        const g=c.getContext('2d');
        g.fillStyle=css(colors.bannerBg);
        g.fillRect(0,0,c.width,c.height);
        g.fillStyle=css(colors.stripeA);
        g.beginPath();
        g.moveTo(0,128);g.lineTo(60,0);g.lineTo(120,0);g.lineTo(60,128);
        g.closePath();g.fill();
        g.fillStyle=css(colors.bannerText);
        g.font='bold 56px sans-serif';
        g.textAlign='center';
        g.textBaseline='middle';
        g.fillText(text,c.width*0.58,c.height/2);
        const t=new THREE.CanvasTexture(c);
        t.colorSpace=THREE.SRGBColorSpace;
        return t;
    
}
export function createArena(){
    const group=new THREE.Group();
    const topY=table.height;
    const floor= new THREE.Mesh(
        new THREE.PlaneGeometry(arena.floorWidth,arena.floorDepth),
        flat(colors.floor)

    );
    floor.rotation.x= -Math.PI/2;
    group.add(floor);
    const bh= arena.barrierHeight;
    const bt=arena.barrierThickness;
    const halfW=arena.floorWidth/2;
    const halfD=arena.floorDepth/2;
    for (const sz of [-1,1]) {
        const wall=box(arena.floorWidth,bh,bt,colors.barrier);
        wall.position.set(0,bh/2,sz*halfD);
        group.add(wall);

    }
    for (const sx of [-1,1]) {
        const wall= box(bt,bh,arena.floorDepth,colors.barrier);
        wall.position.set(sx*halfW,bh/2,0);
        group.add(wall);
    } 
    const top=new THREE.Mesh(
        new THREE.BoxGeometry(table.width,table.thickness,table.length),
        new THREE.MeshPhongMaterial({color:colors.table,shininess:80,flatShading:true})

    );
    top.position.y=topY-table.thickness/2;
    group.add(top);
    const lw=look.lineWidth,ly=topY+0.002;
    for(const sx of[-1,1]){
        const l=new THREE.Mesh(new THREE.BoxGeometry(lw,0.002,table.length),basic(colors.line));
        l.position.set(sx*(table.width/2-lw/2),ly,0);
        group.add(l);
    }
    for(const sz of [-1,1]){
        const l=new THREE.Mesh(new THREE.BoxGeometry(table.width,0.002,lw),basic(colors.line));
        l.position.set(0,ly,sz*(table.length/2-lw/2));
        group.add(l);
    }
    const center=new THREE.Mesh(new THREE.BoxGeometry(lw,0.002,table.length),basic(colors.line));
    center.position.set(0,ly,0);
    group.add(center);
    const ring=new THREE.Mesh(
        new THREE.RingGeometry(look.circleRadius-lw,look.circleRadius,48),
        new THREE.MeshBasicMaterial({color:colors.line,side:THREE.DoubleSide})
    );
    ring.rotation.x=-Math.PI/2;
    ring.position.set(0,topY+0.003,0);
    group.add(ring);
  const baseH=table.height-table.thickness;
  const base=box(table.width-2*look.baseInset,baseH,table.length-2*look.baseInset,colors.legs);
  base.position.set(0,baseH/2,0);
  group.add(base);
  const netW=table.width+net.overhang*2;
  const netMesh=new THREE.Mesh(
    new THREE.BoxGeometry(netW,net.height,net.thickness),
    new THREE.MeshBasicMaterial({color:colors.net,transparent:true,opacity:0.6})
  );
  netMesh.position.set(0,topY+net.height/2,0);
  group.add(netMesh);
  const tape=new THREE.Mesh(
    new THREE.BoxGeometry(netW,0.02,net.thickness*1.5),
    basic(colors.netTape)
  );
  tape.position.set(0,topY+net.height-0.01,0);
  group.add(tape);
  for(const sx of [-1,1]){
    const post=box(0.02,net.height+0.01,0.02,colors.netPost);
    post.position.set(sx*(table.width/2+net.overhang),topY+(net.height+0.01)/2,0);
    group.add(post);
  }
  
   
    const mats=look.sponsors.map(name=>new THREE.MeshBasicMaterial({map:makeBannerTexture(name)}));
    const bw=look.bannerWidth, bhgt=look.bannerHeight;
    function addRow(length,place){
        const n=Math.floor(length/bw);
        const start=-(n*bw)/2+bw/2;
        for (let i=0;i<n;i++){
            const p=new THREE.Mesh(new THREE.PlaneGeometry(bw,bhgt),mats[i%mats.length]);
            place(p,start+i*bw);
            group.add(p);
        }
    }
    addRow(arena.floorWidth,(p,x)=>{
        p.position.set(x,bhgt/2,-halfD+bt/2+0.01);
    });
    addRow(arena.floorDepth,(p,z)=>{
        p.rotation.y=Math.PI/2;
        p.position.set(-halfW+bt/2+0.01,bhgt/2,z);
    });
    addRow(arena.floorDepth,(p,z)=>{
        p.rotation.y=-Math.PI/2;
        p.position.set(halfW-bt/2-0.01,bhgt/2,z);
});
 return group;
}

