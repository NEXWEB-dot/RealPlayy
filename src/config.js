import {FILL_ME  } from './core/fillcheck.js';
export const CONFIG={
    renderer:{
        maxPixelRatio:1.5, 
        clearColor:0x0b0e13
    },


    //Camera Angels
    camera:{
        fov:55,
        near:1,
        far:110,
        height:3.6,
        distance:1.8,
        lookAtHeight:0.80,
        lookAtZ:0,
        followFactor:0.4,
        followSpeed:6,
    },
    //Dimensions
    table: { 
        length:2.74,
        width:1.525,
        height:0.76,
        thickness:0.05
    },
    net: {
        height:0.1525,
        overhang:0.1525,
        thickness:0.01,
        restitution:0.3,
    },

    player:{
        startZ:2.2,
        moveSpeed:3.6,
        limitX:2.1,
        minZ:1.9,
        maxZ:3.3,
        legLength:0.8,
        legWidth:0.07,
        torsoHeight:0.4,
        torsoWidth:0.3,
        torsoDepth:0.44,
        headRadius:0.13,
        hairCover:0.6,
        armLength:0.55,
        armWidth:0.06,
        racketHandLength:0.1,
        racketHandleWidth:0.026,
        racketRadius:0.087,
        racketThickness:0.015,
        outlineWidth:0.01,
        eyeRadius:0.03,
    },
    arena:{
         floorWidth:15,
    floorDepth:12,
    barrierHeight:1,
    barrierThickness:0.2,
    },
    lights:{
        skyColor:0xffffff,
        groundColor:0x556677,
        hemiStrenght:1.2,
        sunColor:0xffffff,
        sunStrenght:1.6,
    },
    // M2 Section
    // Physics
    physics:{
        step:0.0084,
        gravity:9.81,
    },
    //ball
    ball:{
        radius:0.02,
        mass:0.0027,
        restitution:0.9,
        restSpeed:0.2,
        floorRestitution:0.5,
        dragCoeff:0.4,
        airdensity:1.2,
        color:0xffffff,
    },
   
    machine:{
        start:{x:0,y:0.95,z:-1},
        velocity:{x:0,y:1.5,z:4}
    },
    look:{
        lineWidth:0.02,
        circleRadius:0.15,
        baseInset:0.1,
        bannerWidth:2.4,
        bannerHeight:0.6,
        sponsors:['REALPLAYY','Climbly.co'],
    },
    //M3 Section
     spin:{
        magnusCoeff:0.0058,
        decayPerSec:0.3,
        tableGrip:0.4,
        debugRate:500,
    },
    colors:{
        stripeA:0xd02a8c,
        stripeB:0xffffff,
          bannerBg:0x1b1740,
        floor:0xe8604c,
        table:0x1f5fd6,
        line:0xf4f4f4,
        net:0xf4f4f4,
        netTape:0xffffff,
        netPost:0x222222,
        bannerText:0xffffff,
        legs:0x232323,
        barrier:0x111111,
        playerBody:0x111111,
        playerSkin:0xf1c27d,
        playerHair:0x2a1a10,
        racketRubber:0xd8232a,
        racketWood:0xc58a4a,
        outline:0x0a0a0a,
        eye:0x111111
    }
};