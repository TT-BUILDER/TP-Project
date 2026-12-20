import { actionStop, EfM, fpsdelta, fpsFrameCount, GLOBAL_PASSED_FRAME_COUNTER, HlM, randInt, ScWidth, TextSize, toFadeStage, VisualDeltaVector} from "./EngineMain.mjs";
import { BGMvolumeInstantChange } from "./EngineMain.mjs";
import { SEvolumeInstantChange } from "./EngineMain.mjs";
import { randFloat } from "./EngineMain.mjs";
import { radians } from "./EngineMain.mjs";
import { degrees } from "./EngineMain.mjs";
import { fadeIn } from "./EngineMain.mjs";
import { playerCamera } from "./EngineMain.mjs";
import { renderCamera } from "./EngineMain.mjs";
import { screenSetOffsetRand } from "./EngineMain.mjs";
import { screenSetOffset } from "./EngineMain.mjs";
import { player } from "./EngineMain.mjs";
import { plaAttackAABB } from "./EngineMain.mjs";
import { nowStatus } from "./EngineMain.mjs";
import { EnM } from "./EngineMain.mjs";
import { AuM } from "./EngineMain.mjs";
import { SEvolume,BGMvolume } from "./EngineMain.mjs";
import { SEM } from "./EngineMain.mjs";
import { img } from "./EngineMain.mjs";
import { IR } from "./EngineMain.mjs";
import { VecDirList } from "./EngineMain.mjs";
import { mapWidth } from "./EngineMain.mjs";
import { mapHeight } from "./EngineMain.mjs";
import { NowBoss } from "./EngineMain.mjs";
import { deltaVector } from "./EngineMain.mjs";
import { DebugMode } from "./EngineMain.mjs";
import { isPause } from "./EngineMain.mjs";
import { textRenderRequestList } from "./EngineMain.mjs";
import { BtoCRatioX } from "./EngineMain.mjs";
import { BtoCRatioY } from "./EngineMain.mjs";
import { enableGoStageList } from "./EngineMain.mjs";
import { mapDescriptionList } from "./EngineMain.mjs";
import { sendSCRequest } from "./EngineMain.mjs";
import { mod } from "./EngineMain.mjs";

import { setContext } from "./UI.mjs";
import { setTextBuffer } from "./UI.mjs";
import { setTextStyle } from "./UI.mjs";
import { setTextSize } from "./UI.mjs";
import { clearTextBuffer } from "./UI.mjs";
import { deleteTextBuffer } from "./UI.mjs";
import { renderUI } from "./UI.mjs";
import { renderText } from "./UI.mjs";
import { rendertxtBuffer } from "./UI.mjs";
import { getStr } from "./UI.mjs";
import { putStr } from "./UI.mjs";
import { textWrite } from "./UI.mjs";

import { TILESIZE } from "./TileRender.mjs";
import { showTILESIZE } from "./TileRender.mjs";

let NowCanvas;
let NowCTX;
export let isNowBossAnimation = false;
const maxFallSpeed = 16

export function setIsNowBossAnimationF(flag){
    isNowBossAnimation = !!flag;
}
export function NowCanvasContext(canvas,context){
    NowCanvas = canvas;
    NowCTX = context;
}
export function dotProduct(Pos1,Pos2){
    return (Pos1[0]*Pos2[0]+Pos1[1]*Pos2[1]);
}
/**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     * @param {Number} px ポジションX
     * @param {Number} py ポジションY
     * @param {Number} sx サイズX
     * @param {Number} sy サイズY
     * @returns {Boolean} 当たったかどうかをブール値で返す
     */
export function hitWallCheck(ColMap,TILESIZE,px,py,sx,sy){
    const ltx = Math.floor((px-(sx/2))/TILESIZE);
    const rtx = Math.floor((px+(sx/2)-1)/TILESIZE);
    const uty = Math.floor((py-(sy/2))/TILESIZE);
    const dty = Math.floor((py+(sy/2)-1)/TILESIZE);

    for (let iy = uty; iy <= dty; iy++){

        //undefine回避
        if (ColMap.length <= iy || iy < 0) return 1;

        for (let ix = ltx; ix <= rtx; ix++){

            //undefine回避
            if (ColMap[iy].length <= ix || ix < 0) return 1;

            if (ColMap[iy][ix] > 0) {
                return 1;
            }
        } 
    }
    return 0;

}
export function vectorNormalizer(vx,vy){
    const dist = Math.hypot(vx,vy);//(vx**2+vy**2)**0.5;
    if (dist <= 0){
        return [0,0];
    } else {
        return [vx/dist,vy/dist];
    }
}

export const SIN = (deg) => Math.sin(deg*Math.PI/180);
export const COS = (deg) => Math.cos(deg*Math.PI/180);
export const ATAN2 = (dx,dy) => degrees(Math.atan2(dy,dx));
export const get8dirFromVec = (dx,dy) => {
    const rawDeg = Math.floor((ATAN2(player.px-this.px,player.py-this.py)+360)%360);
    return Math.floor((toPlaDeg+112.5)%360/45);
};
/**
 * @param {Array} vec 回転させたいベクトル
 * @param {Number} degree 回転させたい角度
 * @returns {Array} 回転後のベクトル
 */
export function vectorRotation(vec,degree){
    const sinVal = SIN(degree);
    const cosVal = COS(degree);
    //console.log(`sin value : ${sinVal}`);
    //console.log(`cos value : ${cosVal}`);
    return [
        vec[0]*cosVal-vec[1]*sinVal,
        vec[0]*sinVal+vec[1]*cosVal
    ];
}

//This function was build by VS code's AI.
/**
 * 回転した長方形同士の当たり判定。rotation は度数法で指定する。
 * @param {Object} me {px, py, w, h, rotation} を持つ長方形
 * @param {Object} tar {px, py, w, h, rotation} を持つ長方形
 * @returns {boolean} 重なっている場合は true
 */
export function checkHitOBB(me,tar){
    const meAngle = me.rotation * Math.PI / 180;
    const tarAngle = tar.rotation * Math.PI / 180;
    const meAxes = [
        [Math.cos(meAngle),Math.sin(meAngle)],
        [-Math.sin(meAngle),Math.cos(meAngle)]
    ];
    const tarAxes = [
        [Math.cos(tarAngle),Math.sin(tarAngle)],
        [-Math.sin(tarAngle),Math.cos(tarAngle)]
    ];
    const dx = tar.px-me.px;
    const dy = tar.py-me.py;
    const meHalfW = Math.abs(me.w)/2;
    const meHalfH = Math.abs(me.h)/2;
    const tarHalfW = Math.abs(tar.w)/2;
    const tarHalfH = Math.abs(tar.h)/2;

    for (const axis of [...meAxes,...tarAxes]){
        const distance = Math.abs(dx*axis[0]+dy*axis[1]);
        const meRadius =
            meHalfW*Math.abs(meAxes[0][0]*axis[0]+meAxes[0][1]*axis[1])+
            meHalfH*Math.abs(meAxes[1][0]*axis[0]+meAxes[1][1]*axis[1]);
        const tarRadius =
            tarHalfW*Math.abs(tarAxes[0][0]*axis[0]+tarAxes[0][1]*axis[1])+
            tarHalfH*Math.abs(tarAxes[1][0]*axis[0]+tarAxes[1][1]*axis[1]);

        if (distance >= meRadius+tarRadius) return false;
    }
    return true;
}

/**
 * @param {Object} tar 相手となるSpriteオブジェクト
 * @param {Object} me 自分のSpriteオブジェクト
 * @returns 
 */
function hitCheck(tar,me){
    const OBBcheck = checkHitOBB(
        {
            px:me.px,
            py:me.py,
            w:me.BBsx,
            h:me.BBsy,
            rotation:me.myImg.roll
        },
        {
            px:tar.px,
            py:tar.py,
            w:tar.BBsx,
            h:tar.BBsy,
            rotation:tar.myImg.roll
        }
    );
    if ( OBBcheck && (tar.pz-(tar.BBsz/2) <= me.pz && me.pz-(me.BBsz/2) <= tar.pz)
    ){
        return 1
    } else { 
        return 0
    }
    /*
    if (
        Math.abs(tar.px-me.px) < (me.BBsx+tar.BBsx)/2 && 
        Math.abs(tar.py-me.py) < (me.BBsy+tar.BBsy)/2 && 
        //Math.abs(tpz-pz) < (sz+tsz)/2
        (tar.pz-(tar.BBsz/2) <= me.pz && me.pz-(me.BBsz/2) <= tar.pz)
    ){
        return 1
    } else { 
        return 0
    }
    */
}

export class imgData {
    /**
     * 画像データの保持をする構造体
     * @param {Image} imgD 画像本体
     * @param {Number} trimSX トリミング開始位置X
     * @param {Number} trimSY トリミング開始位置Y
     * @param {Number} trimEX トリミング終了位置X
     * @param {Number} trimEY トリミング終了位置Y
     * @param {Number} sizeX 描画サイズX
     * @param {Number} sizeY 描画サイズY
     * @param {Number} rad 回転角度
     */
    constructor(imgD,trimSX = 0,trimSY = 0,trimEX = imgD.width,trimEY = imgD.height,sizeX = imgD.width,sizeY = imgD.height,rad = 0){
        this.imageData = imgD;
        this.trimStX = trimSX;
        this.trimStY = trimSY;
        this.trimSizeX = trimEX;
        this.trimSizeY = trimEY;
        this.sizeX = sizeX;
        this.sizeY = sizeY;
        this.roll = rad;
    }
    /*
    setAnimIndex(csX,csY){
        this.charSizeX = csX;
        this.charSizeY = csY;
        this.charIndexX = Math.floor(this.imageData.width/csX);
        this.charIndexY = Math.floor(this.imageData.height/csY);
        return [this.charIndexX,this.charIndexY];

    }
    */
    /**
     * 描画サイズの設定
     * @param {Number} sx 描画サイズX
     * @param {Number} sy 描画サイズY
     */
    setSize(sx,sy){
        this.sizeX = sx;
        this.sizeY = sy;
    }
    /**
     * トリミング設定
     * @param {Number} trimSX トリミング開始位置X
     * @param {Number} trimSY トリミング開始位置Y
     * @param {Number} sizeX トリミングサイズX
     * @param {Number} sizeY トリミングサイズY
     */
    setTrim(trimSX,trimSY,sizeX,sizeY){
        this.trimStX = trimSX;
        this.trimStY = trimSY;
        this.trimSizeX = sizeX;
        this.trimSizeY = sizeY;
    }
    /**
     * 画像描画
     * @param {Number} px 描画位置X
     * @param {Number} py 描画位置Y
     */
    render(px,py,alpha = 1.0,grayscaleRatio){
        const resGA = IR.ctx.globalAlpha;
        const glaSC = IR.ctx.filter;

        IR.ctx.filter = `grayscale(${100*grayscaleRatio}%)`;
        IR.ctx.globalAlpha = alpha;
        IR.renderImg(
            this.imageData,
            px,
            py,
            this.roll,
            this.sizeX,
            this.sizeY,
            this.trimStX,
            this.trimStY,
            this.trimSizeX,
            this.trimSizeY
        )
        IR.ctx.globalAlpha = resGA;
        IR.ctx.filter = glaSC;
    }
    /**
     * レンダリングする画像の設定（トリミング位置は自動で全体へと決定）
     * @param {Image} imgData 画像本体
     */
    setImage(imgData){
        this.imageData = imgData;
        this.setSize(this.imageData.width,this.imageData.height);
        this.setTrim(0,0,this.imageData.width,this.imageData.height);
    }
    fillRect(style,px,py,w,h,alpha = 1.0){
        const Galpha = IR.ctx.globalAlpha;
        IR.ctx.globalAlpha = alpha;

        IR.fillRect(
            style,
            px,
            py,
            this.roll,
            w,
            h
        );

        IR.ctx.globalAlpha = Galpha;
        
    }
}

export class EnemyManager {
    constructor(Max = 100){
        this.spriteList = [];
        this.EnFlag = true;

        for (let i = 0; i < Max; i++){
            this.spriteList.push(new Enemy(0,0,0,0,0,"Enemy"));
        }

        //this.spriteNameList = [];
    }
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} pz ポジションｚ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type タイプ
     * @param {Number} vx ベクトルX
     * @param {Number} vy ベクトルY
     * @param {Number} vz ベクトルZ
     * @param {Number} MemLength そのエネミーが保持できる固有メモリ。中身を直接記述もできる。
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHP）
     * @returns {Number} スポーンしたNPCの配列上のインデックス
     */
    spawnNPC(px,py,pz,sx,sy,sz,type,vx = 0,vy = 0,vz = 0,MemLength = [],MHP = 1,HP = MHP){
        if (this.EnFlag){
            const availableNPCidx = this.spriteList.findIndex(npc => !npc.active);

            if (availableNPCidx >= 0){
                const availableNPC = this.spriteList[availableNPCidx];
                console.log(`enemy idx:${availableNPCidx}`);
                availableNPC.activate(px,py,pz,sx,sy,sz,type,vx,vy,vz,MemLength,MHP,HP,availableNPCidx);
            } else {
                console.warn("Full of Enemy!");
            }
            
            return availableNPCidx;

        } else {
            console.warn("Enemy is Disabled!");
            return -1;
        }
    }
    Disable(){
        this.EnFlag = false;
        console.log("Enemy Disabled");
        let Unactivate = this.spriteList.filter(
            function(npc){
                return npc.active == true;
        });
        for (let i = 0; i < Unactivate.length; i++){
            Unactivate[i].Unactivate(false);
        }
    }
    Enable(){
        this.EnFlag = true;
        console.log("Enemy Enabled");
    }


}
export class EffectManager {
    constructor(Max = 100){
        this.spriteList = [];
        this.EfFlag = true;

        for (let i = 0; i < Max; i++){
            this.spriteList.push(new Effect(0,0,0,0,0,"effect"));
        }

        //this.spriteNameList = [];
    }
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} pz ポジションｚ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type タイプ
     * @param {Number} vx ベクトルX
     * @param {Number} vy ベクトルY
     * @param {Number} vz ベクトルZ
     * @param {Number} MemLength そのエネミーが保持できる固有メモリ。中身を直接記述もできる。
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHP）
     * @returns {Number} スポーンしたNPCの配列上のインデックス
     */
    spawnNPC(px,py,pz,sx,sy,sz,type,vx = 0,vy = 0,vz = 0,MemLength = [],MHP = 1,HP = MHP){
        if (this.EfFlag){
            const availableEffectIDX = this.spriteList.findIndex(npc => !npc.active);


            if (availableEffectIDX >= 0) {
                const availableEffect = this.spriteList[availableEffectIDX];
                availableEffect.activate(px,py,pz,sx,sy,sz,type,vx,vy,vz,MemLength,HP,availableEffectIDX);
            } else {
                console.warn("Full of Effect!");
            }

            return availableEffectIDX;

        } else {
            console.warn("Effect is Disabled!");
            return -1;
        }
    }
    Disable(){
        this.EfFlag = false;
        console.log("Effect Disabled");
        let Unactivate = this.spriteList.filter(
            function(npc){
                return npc.active == true;
        });
        for (let i = 0; i < Unactivate.length; i++){
            Unactivate[i].Unactivate();
        }
    }
    Enable(){
        this.EfFlag = true;
        console.log("Effect Enabled");
    }


}
export class HealerManager {
    constructor(Max = 100){
        this.spriteList = [];
        this.HlFlag = true;

        for (let i = 0; i < Max; i++){
            this.spriteList.push(new Healer(0,0,0,0,0,"effect"));
        }

        //this.spriteNameList = [];
    }
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} pz ポジションｚ
     * @param {Number} vx ベクトルX
     * @param {Number} vy ベクトルY
     * @returns {Number} スポーンしたNPCの配列上のインデックス
     */
    spawnNPC(px,py,pz,vx = 0,vy = 0){
        if (this.HlFlag){
            const availableHealerIDX = this.spriteList.findIndex(npc => !npc.active);


            if (availableHealerIDX >= 0) {
                const availableHealer = this.spriteList[availableHealerIDX];
                availableHealer.activate(px,py,pz,vx,vy);
            } else {
                console.warn("Full of Healer!");
            }

            return availableHealerIDX;

        } else {
            console.warn("Healer is Disabled!");
            return -1;
        }
    }
    Disable(){
        this.HlFlag = false;
        console.log("Healer Disabled");
        let Unactivate = this.spriteList.filter(
            function(npc){
                return npc.active == true;
        });
        for (let i = 0; i < Unactivate.length; i++){
            Unactivate[i].Unactivate();
        }
    }
    Enable(){
        this.HlFlag = true;
        console.log("Healer Enabled");
    } 
}

export class sprite {
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type タイプ
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHPHP）
     */
    constructor(px,py,sx,sy,sz,type,MHP = 1,HP = MHP,MST = 1,ST = MST,SPD = 4){
        this.px = px;
        this.py = py;
        this.pz = 0;
        this.visualPX = 0;
        this.visualPY = 0;
        this.gravity = 1.125;
        this.waterGravity = this.gravity*0.75;
        this.slowDownV = 2;
        this.collisionHitMinus = 0;
        if (type === "player") this.collisionHitMinus = TILESIZE/4;
        this.sx = sx;
        this.sy = sy;
        this.sz = sz;

        this.BBsx = this.sx*0.8;
        this.BBsy = this.sy*0.8;
        this.BBsz = this.sz*0.8;

        //基本的にmyImgのrollプロパティと同期する。
        this.OBBrotation = 0;

        this.idx = null;

        this.defaultSX = this.sx;
        this.defaultSY = this.sy;
        this.defaultSZ = this.sz;
        this.type = type;
        this.MaxHp = MHP;
        this.hp = HP;
        this.MaxStamina = MST;
        this.stamina = ST;
        this.Speed = SPD;
        this.state = 0;
        this.collisionFlag = 1;
        //U D L R
        this.collisionState = 0;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.speedLim = false;
        this.ovx = 0;
        this.ovy = 0;
        this.ovz = 0;
        this.inWater = false;
        this.waterRegist = 1;
        this.nonDamage = false;
        this.VLOCK = false;
        this.OVLOCK = false;
        this.EVLOCK = false;
        this.ZVLOCK = false;
        //ダメージ関係
        this.invincible = false;
        //デバッグ用。誰もいじってはならない。
        this.debugInvincible = false;
        //不可視
        this.invisible = false;
        //フレーム単位
        this.invincibleTime = 0;
        this.maxInvincibleTime = 25;
        this.stop = false;
        this.showflag = true;
        this.direction = 0;
        this.renderShadow = true;
        this.myImg = new imgData(img.imgList["null"]);

        this.unitGraphicSizeX = this.myImg.imageData.width;
        this.unitGraphicSizeY = this.myImg.imageData.height;

        this.imgAlpha = 1.0;
        //AuMの渡してくるハンドラをしまう
        this.myAudioHandlers = {
            damage : null,
            attack : null
        };

        this.animationTick = 0;
        this.animationFrame = 0;
        if (type == "player") this.animationFrame = "standing";
        this.animationState = null;
        this.animCountDone = false;
    }

    /**
     * 
     * @param {String} sID サウンドキー
     * @param {String} handleID ハンドラID
     * @param {Nmuber} vol 音量 (0.0 ～ 1.0)
     * @param {Nmuber} pan パン (-1.0 ～ 1.0)
     * @param {Boolean} loop ループするか
     */
    async soundPlay(sID,handleID,vol,pan = null,loop = false){

        const panValue = pan == null ?
            Math.min(1,Math.max(-1,2*(this.px + renderCamera.camX + this.visualPX - ScWidth/2)/ScWidth)) :
            pan;
        
        this.myAudioHandlers[`${handleID}${this.idx != null ? `-${this.idx}` : ''}`] = await SEM.play(
            sID,
            {
                volume:vol,
                pan:panValue,
                loop:loop
            }
        );
        //console.log(this.myAudioHandlers[handleID]);

    }
    soundStop(handleID = null){

        if (handleID != null){
            //console.log(`stp => type:${this.type},idx:${this.idx},id:${handleID}${this.idx != null ? `-${this.idx}` : ''}`);
            const handlerKey = `${handleID}${this.idx != null ? `-${this.idx}` : ''}`;
            const handler = this.myAudioHandlers[handlerKey];
            if (handler != null) {
                SEM.stop(handler);
                delete this.myAudioHandlers[handlerKey];
            }
        } else {
            /*
            Object.values(this.myAudioHandlers).forEach(handle => {
                if (handle != null) {
                    console.log(handle);
                    SEM.stop(handle);
                }
            });
            */
            for (const key in this.myAudioHandlers){
                const handler = this.myAudioHandlers[key];
                if (handler != null){
                    SEM.stop(handler);
                    delete this.myAudioHandlers[key];
                    //this.myAudioHandlers[key] = null;
                }
            }
        }
        
        //this.myAudioHandlers[`${handleID}${this.idx != null ? `-${this.idx}` : ''}`] = null;
        
    }
    setSoundPan(handleID,pan = null){

        const panValue = pan == null ?
            Math.min(1,Math.max(-1,2*(this.px + renderCamera.camX + this.visualPX - ScWidth/2)/ScWidth)) :
            pan;
        
        SEM.setPan(this.myAudioHandlers[`${handleID}${this.idx != null ? `-${this.idx}` : ''}`],panValue);

    }
    setSoundVolume(handleID,vol = SEvolume/100){
        SEM.setVolume(this.myAudioHandlers[`${handleID}${this.idx != null ? `-${this.idx}` : ''}`],vol);
    }

    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHPHP）
     */
    initalize(px,py,sx,sy,sz,MHP = 1,HP = MHP,MST = 1,ST = MST,SPD = 4){
        this.px = px;
        this.py = py;
        this.pz = 0;
        this.visualPX = 0;
        this.visualPY = 0;
        this.gravity = 1.125;
        this.waterGravity = this.gravity*0.75;
        this.slowDownV = 2;
        this.collisionHitMinus = 0;
        if (this.type === "player") this.collisionHitMinus = TILESIZE/4;
        this.sx = sx;
        this.sy = sy;
        this.sz = sz;
        this.defaultSX = this.sx;
        this.defaultSY = this.sy;
        this.defaultSZ = this.sz;
        this.MaxHp = MHP;
        this.hp = HP;
        this.MaxStamina = MST;
        this.stamina = ST;
        this.Speed = SPD;
        this.state = 0;
        this.collisionFlag = 1;
        //U D L R
        this.collisionState = 0;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.ovx = 0;
        this.ovy = 0;
        this.ovz = 0;
        this.inWater = false;
        this.waterRegist = 1;
        this.nonDamage = false;
        this.VLOCK = false;
        this.OVLOCK = false;
        this.EVLOCK = false;
        this.ZVLOCK = false;
        //ダメージ関係
        this.invincible = false;
        //不可視
        this.invisible = false;
        //フレーム単位
        this.invincibleTime = 0;
        this.maxInvincibleTime = 32;
        this.direction = 0;
        this.myImg = new imgData(img.imgList["null"]);
        this.imgAlpha = 1.0;
        this.grayscaleRatio = 0.0;

        this.animationTick = 0;
        this.animationFrame = 0;
        if (this.type == "player") this.animationFrame = "standing";
        this.animationState = null;
        this.animCountDone = false;
        
    }

    setVisulaPos(px = 0, py = 0){
        this.visualPX = px;
        this.visualPY = py;
    }

    clearAnimTick(){
        this.animationTick = 0;
        this.animCountDone = false;
    }
    
    countAnimTick(count){
        if (this.animCountDone) this.clearAnimTick();
        if (this.animationTick >= count){
            this.animCountDone = true;
            this.animationTick = 0;
            return true;
        } else {
            this.animCountDone = false;
            this.animationTick++;
            return false;
        }
    }

    changeAnimState(state){
        this.animationFrame = 0;
        this.animationState = state;
    }

    clearAnimState(){
        this.animationFrame = 0;
        this.animationState = null;
    }

    setAlpha(aplha){
        this.imgAlpha = Math.max(0,Math.min(1,aplha));
    }

    /**
     * 
     * @param {Number} CamX どのカメラを基準に描くかX（未使用）
     * @param {Number} CamY どのカメラを基準に描くかY（未使用）
     * @param {String} style カラースタイル。
     * @param {boolean} ShowHP HPを表示するかどうか（デバッグ）
     * @param {boolean} ShowShadow 影を表示するかどうか
     * @param {boolean} showImg 画像を表示するかどうか
     * @param {Number} imgStX 画像の切り取り開始点X
     * @param {Number} imgStY 画像の切り取り開始点Y
     * @param {Number} imgSX 画像の切り取りサイズX
     * @param {Number} imgSY 画像の切り取りサイズY
     */
    RenderMyself(CamX,CamY,style,ShowHP = false,showImg = true,imgStX = this.myImg.trimStX,imgStY = this.myImg.trimStY,imgSX = this.myImg.trimSizeX, imgSY = this.myImg.trimSizeY){
        
        if (!actionStop && !isPause){
            this.invincibleTime--;
            if (this.invincibleTime <= 0){
                this.invincible = false;
                this.invincibleTime = 0;
            }
        }

        const RenSprX = this.px + renderCamera.camX + this.visualPX;
        const RenSprY = this.py + renderCamera.camY + this.pz + this.visualPY;
        
        //影
        if (this.renderShadow) {
            NowCTX.beginPath();
            let Alpha = 25;//+this.pz*0.2;
            if (Alpha < 0) Alpha = 0;
            let cx = (this.sx*0.7);//-(this.pz*-0.01);
            let cy = (this.sy/3);//-(this.pz*-0.01);
            if (cx < 0) cx = 0; if (cy < 0) cy = 0;
            NowCTX.fillStyle = `rgb( 0 0 0 / ${Alpha}%)`;
            NowCTX.ellipse(
                this.px+renderCamera.camX+this.visualPX,
                this.py+renderCamera.camY+this.visualPY+this.sy/2,
                cx,
                cy,
                0,
                0,
                Math.PI*2);
            NowCTX.fill();
            NowCTX.closePath();
        }
        //本体を描くかどうか
        if (this.showflag && this.invincibleTime % 4 <= 1 && !this.invisible) {
            if(showImg){
                this.myImg.setTrim(imgStX,imgStY,imgSX,imgSY);
                //this.myImg.setSize(this.sx,Math.max(this.sz,this.sy));
                const resSizeX = this.myImg.sizeX;
                const resSizeY = this.myImg.sizeY;
                this.myImg.setSize(this.sx,this.sz);
                this.myImg.render(
                    RenSprX,
                    RenSprY-(this.sz/2)+(this.sy/2),
                    this.imgAlpha,
                    this.grayscaleRatio
                );
                this.myImg.setSize(resSizeX,resSizeY);
            }
            //NowCTX.arc(32,32,32,0,Math.PI*2,false);
            if (DebugMode) {
                
                NowCTX.fillStyle = "red";

                NowCTX.textAlign = "center";
                NowCTX.textBaseline = "middle";
                NowCTX.font = `${14*deltaVector}px monospace`;
                NowCTX.fillText(`HP:${this.hp},Dir:${this.direction}`,RenSprX,RenSprY+this.sy+(10*deltaVector));
                NowCTX.fillText(`vx:${this.vx.toFixed(2)},vy:${this.vy.toFixed(2)},vz:${this.vz.toFixed(2)}`,RenSprX,RenSprY+this.sy+(25*deltaVector));
                NowCTX.fillText(`px:${this.px.toFixed(2)},py:${this.py.toFixed(2)},pz:${this.pz.toFixed(2)}`,RenSprX,RenSprY+this.sy+(40*deltaVector));

                //バウンドボックスの描画
                let RestoreAplha = NowCTX.globalAlpha;
                NowCTX.globalAlpha = 0.25;
                NowCTX.fillStyle = style;
                /*
                NowCTX.fillRect(
                    (RenSprX-(this.BBsx/2)),
                    (RenSprY-(this.BBsy/2))-this.pz,
                    this.BBsx,
                    this.BBsy
                );
                */

                this.myImg.fillRect(
                    style,
                    RenSprX,
                    RenSprY-this.pz,
                    this.BBsx,
                    this.BBsy,
                    0.25
                );

                //↓有効化したら面白いヨ
                //this.myImg.roll++;

                //グラフィック範囲を描画
                /*
                NowCTX.fillStyle = "cyan";
                NowCTX.fillRect(
                    (RenSprX-(this.sx/2)),
                    (RenSprY-this.sz+(this.sy/2)),
                    this.sx,
                    this.sz
                );
                */
                
                this.myImg.fillRect(
                    "rgb(0,255,255,25%)",
                    RenSprX,
                    RenSprY-(this.sz/2)+(this.sy/2),
                    this.sx,
                    this.sz
                );
                
                NowCTX.globalAlpha = RestoreAplha;
            }
        }
        
        //HP
        if (ShowHP) {
            //NowCTX.fillStyle = "white";
            
            NowCTX.fillStyle = "red";
            
            NowCTX.fillRect(
                RenSprX-(this.sx*0.6),
                RenSprY-this.sz*0.6-12*deltaVector,
                this.sx*1.2,
                6*deltaVector
            );
            NowCTX.fillStyle = "rgb(0, 255, 0)";
            NowCTX.fillRect(
                RenSprX-(this.sx*0.6),
                RenSprY-this.sz*0.6-12*deltaVector,
                (this.sx*1.2)*(this.hp/this.MaxHp),
                6*deltaVector
            );
            NowCTX.fillStyle = "red";
            NowCTX.fillRect(
                RenSprX-(this.sx*0.6),
                RenSprY-this.sz*0.6-21*deltaVector,
                this.sx*1.2,
                6*deltaVector
            );
            NowCTX.fillStyle = "rgb(0, 128, 255)";
            NowCTX.fillRect(
                RenSprX-(this.sx*0.6),
                RenSprY-this.sz*0.6-21*deltaVector,
                (this.sx*1.2)*(this.stamina/this.MaxStamina),
                6*deltaVector
            );
            
        }
            
        
    }

    setRenderShadow(flag){
        this.renderShadow = !!flag;
    }

    setGravity(gravity){
        this.gravity = gravity;
        this.waterGravity = gravity*0.75;
    }
    /**
     * 上方向（Z軸）へジャンプする
     * @param {Number} jump ジャンプの強さ
     */
    ZAxisJump(jump){
        if (this.inWater) {
            this.vz = jump*0.71;
        } else {
            this.vz = jump;
        }
    }
    ZAxisFall(){

        //二乗するといい感じになる
        if (this.inWater){
            this.vz += this.waterGravity*fpsdelta*this.waterRegist*this.waterRegist;
        } else {
            this.vz += this.gravity*fpsdelta*this.waterRegist*this.waterRegist;
        }
        if (this.vz > maxFallSpeed){
            this.vz = maxFallSpeed;
            //console.log("Maximam fallSpeed!");
        }
        
        let dvz = (this.vz+this.ovz)*deltaVector;
        if (this.inWater){
            dvz = dvz*this.waterRegist;
        }

        if ( this.pz+dvz < 0) {
            this.pz += dvz;
        } else {
            this.collisionState = this.collisionState | 0b10000;
            this.pz = 0;
            this.vz = 0;
        }
    }

    //外部からの呼び出しは想定されていない
    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     * @param {Number} px ポジションX
     * @param {Number} py ポジションY
     * @returns {Boolean} 当たったかどうかをブール値で返す
     */
    doCollision(ColMap,TILESIZE,px,py,minus){

        const ltx = Math.floor((px-(this.sx/2)+minus)/TILESIZE);
        const rtx = Math.floor((px+(this.sx/2)-1-minus)/TILESIZE);
        const uty = Math.floor((py-(this.sy/2)+minus)/TILESIZE);
        const dty = Math.floor((py+(this.sy/2)-1-minus)/TILESIZE);

        for (let iy = uty; iy <= dty; iy++){

            //undefine回避
            if (ColMap.length <= iy || iy < 0) return 1;

            for (let ix = ltx; ix <= rtx; ix++){

                //undefine回避
                if (ColMap[iy].length <= ix || ix < 0) return 1;

                if (ColMap[iy][ix] > 0) {
                    return 1;
                }
            } 
        }
        return 0;
    }

    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     * @param {Vector} vx 移動ベクトルX
     * @param {Vector} vy 移動ベクトルY
     */
    move(ColMap,TILESIZE,vx = this.vx,vy = this.vy,fallOK = true){
        
        if (!this.stop) {


            //当たり判定ステートの初期化
            //Floor, Top, Left, Right, Bottom
            //F + UDLR
            this.collisionState = 0;


            let [advx,advy] = [(vx+this.ovx)*deltaVector,(vy+this.ovy)*deltaVector];
            //if (this.type == "player") console.log(`MyVec : ${[Math.floor(vx*100)/100,Math.floor(vy*100)/100]} , OtherVec : ${[Math.floor(this.ovx*100)/100,Math.floor(this.ovy*100)/100]}`);
            if (this.inWater){
                this.waterRegist = 0.5;
                [advx,advy] = [advx*this.waterRegist,advy*this.waterRegist];
            } else {
            this.waterRegist = 1;

            }
            //this.collisionHitMinus = TILESIZE/4*(this.type == "player" && this.direction%2 == 1);

            //ベクトルX分動かす
            this.px = this.px + advx;
            //コリジョンXチェック
            if (this.collisionFlag) {
                if (this.doCollision(ColMap,TILESIZE,this.px,this.py,this.collisionHitMinus)) {
                    if ((vx+this.ovx) < 0) {
                        const ltx = Math.floor((this.px-(this.sx/2))/TILESIZE);
                        this.px = (ltx+1)*TILESIZE+(this.sx/2)-this.collisionHitMinus;
                        this.collisionState = this.collisionState | 0b00010;
                        this.vx = 0;
                    } else if ((vx+this.ovx) > 0) {
                        const rtx = Math.ceil((this.px+(this.sx/2))/TILESIZE);
                        this.px = (rtx-1)*TILESIZE-(this.sx/2)+this.collisionHitMinus;
                        this.collisionState = this.collisionState | 0b00001;
                        this.vx = 0;
                    }
                }
            }

            //ベクトルY分動かす
            this.py = this.py + advy;
            //コリジョンYチェック
            if (this.collisionFlag){
                if (this.doCollision(ColMap,TILESIZE,this.px,this.py,this.collisionHitMinus)) {
                    if ((vy+this.ovy) < 0) {
                        const uty = Math.floor((this.py-(this.sy/2))/TILESIZE);
                        this.py = (uty+1)*TILESIZE+(this.sy/2)-this.collisionHitMinus;
                        this.collisionState = this.collisionState | 0b01000;
                        this.vy = 0;
                    } else if ((vy+this.ovy) > 0) {
                        const dty = Math.ceil((this.py+(this.sy/2))/TILESIZE);
                        this.py = (dty-1)*TILESIZE-(this.sy/2)+this.collisionHitMinus;
                        this.collisionState = this.collisionState | 0b00100;
                        this.vy = 0;
                    }
                }
            }

            if (fallOK) this.ZAxisFall();

            this.setStaminaRelative(0.2);
            //this.updateAnimSumByClock();

            //外部強制ベクトルの初期化
            this.ovx = 0;
            this.ovy = 0;
            this.ovz = 0;
            


        }

    }

    /**
     * @param {Number} rvx 加算するベクターX
     * @param {Number} rvy 加算するベクターY
     * @param {Number} rvz 加算するベクターZ
     */
    addVector(rvx,rvy,rvz = 0){
        this.vx += rvx;
        this.vy += rvy;
        this.vz += rvz;
    }
    setSlowDownV(vec){
        this.slowDownV = vec;
    }

    setVectorNoLimit(vx,vy,vz = this.vz,smooth = false,smoothSpeed = 2){
        if (!smooth){
            this.vx = vx;
            this.vy = vy;
            this.vz = vz;
        } else {
            this.vx += fadeIn(this.vx,vx,smoothSpeed);
            this.vy += fadeIn(this.vy,vy,smoothSpeed);
            //this.vz += fadeIn(this.vz,vz,smoothSpeed);
            this.vz = vz;
        }
        if (Math.round(this.vx*10) == 0) this.vx = 0;
        if (Math.round(this.vy*10) == 0) this.vy = 0;
        if (Math.round(this.vz*10) == 0) this.vz = 0;
        
        if (this.speedLim && Math.hypot(this.vx,this.vy) > this.Speed/5*2){
            const [vx,vy] = vectorNormalizer(this.vx,this.vy);

            this.vx = vx*this.Speed/5*2;
            this.vy = vy*this.Speed/5*2;

        }
    }

    setSpeedLim(flag){
        this.speedLim = !!flag;
    }

    /**
     * @param {Number} vx セットするベクターX
     * @param {Number} vy セットするベクターY
     * @param {Number} vz セットするベクターZ
     * @param {Boolean} smooth スムージングフラグ
     * @param {Number} smoothSpeed スムージング係数(fadein関数の引数)
     */
    setVector(vx,vy,vz = this.vz,smooth = false,smoothSpeed = 2){
        if (!this.VLOCK && !this.EVLOCK && !this.ZVLOCK) {
            this.setVectorNoLimit(vx,vy,vz,smooth,smoothSpeed);
        }
    }

    setOtherVector(vx,vy,vz = 0){
        this.ovx = vx;
        this.ovy = vy;
        this.ovz = vz;
    }
    
    slowDown(slowDownSpeed = this.slowDownV){
        if (!this.VLOCK && !this.EVLOCK && !this.ZVLOCK) {
            this.vx += fadeIn(this.vx,0,slowDownSpeed);
            this.vy += fadeIn(this.vy,0,slowDownSpeed);
            if (Math.round(this.vx) == 0) this.vx = 0;
            if (Math.round(this.vy) == 0) this.vy = 0;
            /*
            if (Math.round(this.vx) > 0){
                this.vx -= this.slowDownV;
            } else if (Math.round(this.vx) < 0) {
                this.vx += this.slowDownV;
            } else {
                this.vx = 0;
            }
            if (Math.round(this.vy) > 0){
                this.vy -= this.slowDownV;
            } else if (Math.round(this.vy) < 0) {
                this.vy += this.slowDownV;
            } else {
                this.vy = 0;
            }
            */
        }
    }
    /**
     * @param {Number} px ポジションX
     * @param {Number} py ポジションY
     * @param {Number} pz ポジションZ
     */
    setPos(px = this.px,py = this.py,pz = this.pz){
        this.px = px;
        this.py = py;
        this.pz = pz;
    }
    setSize(sx,sy,sz = this.sz,BBsx = sx*0.8,BBsy = sy*0.8,BBsz = sz*0.8){
        this.sx = sx;
        this.sy = sy;
        this.sz = sz;
        this.BBsx = BBsx;
        this.BBsy = BBsy;
        this.BBsz = BBsz;
    }
    setCollision(CF){
        this.collisionFlag = CF;
    }
    /**
     * @param {Number} tpx 相手のポジションX
     * @param {Number} tpy 相手のポジションY
     * @param {Number} tpz 相手のポジションZ
     * @param {Number} tsx 相手のサイズX
     * @param {Number} tsy 相手のサイズY
     * @param {Number} tsz 相手のサイズZ
     * @param {Number} px 自身のポジションX
     * @param {Number} py 自身のポジションY
     * @param {Number} pz 自身のポジションZ
     * @param {Number} sx 自身のサイズX
     * @param {Number} sy 自身のサイズY
     * @param {Number} sz 自身のサイズZ
     * @returns boolean
     */
    hitCheck(tpx,tpy,tpz,tsx,tsy,tsz,px = this.px,py = this.py,pz = this.pz,sx = this.BBsx,sy = this.BBsy,sz = this.BBsz){
        
        if (
            Math.abs(tpx-px) < (sx+tsx)/2 && 
            Math.abs(tpy-py) < (sy+tsy)/2 && 
            //Math.abs(tpz-pz) < (sz+tsz)/2
            ((tpz-tsz)/2 <= pz && (pz-sz)/2 <= tpz)
            
        ){
            return 1
        } else { 
            return 0
        }
        /*
        const OBBcheck = checkHitOBB(
            {
                px:px,
                py:py,
                w:sx,
                h:sy,
                rotation:0
            },
            {
                px:tpx,
                py:tpy,
                w:tsx,
                h:tsy,
                rotation:0
            }
        );
        if ( OBBcheck && ((tpz-tsz)/2 <= pz && (pz-sz)/2 <= tpz)
        ){
            return 1
        } else { 
            return 0
        }
        */
        
    }

    /**
     * @param {Number} di 与えるダメージ。負の数だと回復する。
     * @param {number} tx ノックバックさせる側X
     * @param {number} ty ノックバックさせる側Y
     * @param {boolean} slip スリップダメージかどうか
     * @param {boolean} nkockback ノックバックフラグ
     */
    damage(di = 1,tx = 0,ty = 0,slip = false,nkockback = true){
        if ((!this.invincible && !this.nonDamage) || slip){
            //HPを減算
            if (!this.debugInvincible) this.hp = this.hp - di

            //無敵時間初期化
            if (this.invincibleTime <= 0) this.invincibleTime = this.maxInvincibleTime;

            //HPを０以上へ
            if (this.hp <= 0) this.hp = 0;

            this.animationState = `damaging${slip ? "_slip" : ""}`;

            if (!slip){
                
                let vx = this.px-tx;
                let vy = this.py-ty;

                const dist = Math.hypot(vx,vy);

                if (di > 0){
                    //無敵時間初期化
                    this.invincible = true;
                }
                //ノックバック処理
                if (nkockback && !this.debugInvincible) {
                    
                    if (dist <= 0){

                        [vx,vy] = vectorRotation([1,0],randInt(0,359));

                    } else {
                        vx = vx/dist;
                        vy = vy/dist;
                    }

                    
                    this.setVectorNoLimit(
                        vx*TILESIZE/11,
                        vy*TILESIZE/11
                    );
                    
                    this.ZAxisJump(-4);
                    
                    //this.setVectorNoLimit(this.vx*-1,this.vy*-1);
                    this.VLOCK = true;
                    
                }
            }
        }
    
    }

    heal(hip){
        this.hp += hip;
        if (this.hp + hip > this.MaxHp) this.hp = this.MaxHp;

    }

    SetStamina(st,mst = this.MaxStamina){
        this.MaxStamina = mst;
        this.stamina = st;
    }
    setStaminaRelative(add){
        this.stamina += add;
        this.stamina = Math.min(this.MaxStamina,Math.max(0,this.stamina));
    }

    hurtSprite(obj,tx,ty,di = 1,slip = false,nkockBack = true){
        if (typeof(obj) === "object" && obj instanceof Boss){
            obj.damage(di,tx,ty,slip,nkockBack);
        } else {
            
            console.error(`sprite.hurtSprite() : Object not found.`);
        }
    }

}

export class Enemy extends sprite {
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type タイプ
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHP）
     */
    constructor(px,py,sx,sy,sz,type,MHP = 1,HP = MHP,active = false){
        super(px,py,sx,sy,sz,type,MHP,HP);
        this.active = active;
        this.idx = null;
        this.swordHitF = false;
        this.unitGraphicSizeX = 0;
        this.unitGraphicSizeY = 0;
        //waitメソッド用の変数
        this.waitFrameC = 0;
        this.waitFinished = true;
        this.initalized = false;
        this.myImg = new imgData(img.imgList["null"]);
        this.active = active;
    }
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} pz ポジションｚ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type タイプ
     * @param {Number} vx ベクトルX
     * @param {Number} vy ベクトルY
     * @param {Number} vz ベクトルZ
     * @param {Number} Memory そのエネミーが保持できる固有メモリ。中身を直接記述もできる。
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHP）
     */
    activate(px,py,pz,sx,sy,sz,type,vx = 0,vy = 0,vz = 0,Memory = [],MHP = 1,HP = MHP,idx){
        
        
        //const [tvx,tvy] = vectorRotation([1,0],randInt(0,359));
        //HlM.spawnNPC(this.px,this.py,this.pz,TILESIZE/4,TILESIZE/4,TILESIZE/4,tvx,tvy,randInt(-2,-4));

        this.active = true;

        this.idx = idx;

        //console.log(`gen => type:${this.type},idx:${this.idx}`);

        this.px = px;
        this.py = py;
        this.pz = pz;
        this.setSize(sx,sy,sz);
        /*
        this.sx = sx;
        this.sy = sy;
        this.sz = sz;
        */
        
        this.visualPX = 0;
        this.visualPY = 0;
        this.gravity = 1.125;
        this.waterGravity = this.gravity*0.75;

        this.type = type;
        this.MaxHp = MHP;
        this.hp = HP;
        this.MaxStamina = 1;
        this.stamina = 1;
        this.Speed = 4;
        this.animationFrame = 0;
        this.animationState = 0;
        this.state = 0;
        this.collisionFlag = 1;
        //U D L R
        this.collisionState = 0;
        this.vx = vx;
        this.vy = vy;
        this.vz = vz;
        this.VLOCK = false;
        this.OVLOCK = false;
        this.EVLOCK = false;
        this.ZVLOCK = false;
        this.nonDamage = false;
        this.initalized = false;

        this.inWater = false;

        //固有の配列を取得
        this.memory = Memory;
        
        this.stop = false;
        this.showflag = true;
        this.direction = 0;
        this.renderShadow = true;
        this.myImg = new imgData(img.imgList["null"]);
        this.showShadow = true;

        this.setAlpha(1);
        this.clearAnimState();
        this.clearAnimTick();
        this.waitFrameReset();

        //console.log([this.vx,this.vy]);

    }
    Unactivate(spawnHealOrb = true){
        this.active = false;
        //配列をサヨナラ
        this.memory = [];
        //this.soundStop();
        if (spawnHealOrb){
            const [vx,vy] = vectorRotation([4,0],randInt(0,359));
            HlM.spawnNPC(this.px,this.py,this.pz,vx,vy);
        }
        this.idx = null;
        this.soundStop();
    }
    
    /**
     * 現在のフレームカウント値を0にする
     */
    waitFrameReset(){
        this.waitFrameC = 0;
        this.waitFinished = false;
    }
    /**
     * Frameで設定した分が経過したら1を返す。
     * @param {Number} Frame 測定したいフレーム数
     * @returns {Boolean} 設定したフレームが経過したかどうか
     */
    waitFrame(Frame = 0){
        //ウェイトをかける意味よ
        if (Frame == 0) return 1;
        //もしフレームのリセットをかけていなかったらリセットする。
        if (this.waitFinished) this.waitFrameReset();
        if (this.waitFrameC <= Frame) {
            this.waitFrameC++;
            this.waitFinished = false;
            return 0;
        } else {
            this.waitFinished = true;
            return 1;
        }
    }
    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     */
    EnMove(ColMap,TILESIZE,fallOK = true,nkockBack = false){

        if (!this.initalized) this.initalized = true;

        this.move(ColMap,TILESIZE,this.vx,this.vy,fallOK);
        
        if (nkockBack && this.hitCheck(
            player.px,
            player.py,
            player.pz,
            player.sx,
            player.sy,
            player.sz
        )) {
            if (!this.swordHitF){
                //this.setVectorNoLimit(-this.vx,-this.vy);
                //this.ZAxisJump(-4);
                //this.VLOCK = true;
                this.damage(0,plaAttackAABB.px,plaAttackAABB.py);
                console.log("ouch! hit!");
            }
            this.swordHitF = true;
        } else {
            this.swordHitF = false;
        }

        if (nkockBack && this.vz >= 0) {
            this.VLOCK = false;
        }
        
        //console.log([this.vx,this.vy]);
    }
    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     */
    EnemyAction(ColMap,TILESIZE,idx = null){
        let noDamage = true;

        switch (this.type) {
            // DONE - 小さい岩。
            case "rocks":
                noDamage = false;
                if (!this.initalized) {
                    this.myImg.setImage(img.imgList["NPC_rock_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 16;
                    this.myImg.trimSizeY = 16;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    
                }

                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    //player.damage(1,this.px,this.py);
                }

                if ( (this.collisionState & 0b10000) === 0b10000 ) {
                    this.Unactivate(false);
                }
                
                this.EnMove(ColMap,TILESIZE);
                
                break;
            // DONE - 地を滑る岩。
            case "stone":
                
                if (this.collisionState & 0b10000 == 0b10000) {
                    this.ZAxisJump(randInt(-4,-6));
                }
                if (this.vz >= 0){
                    this.VLOCK = false;
                }

                if (!this.initalized) {
                    this.myImg.setImage(img.imgList["NPC_stone_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 32;
                    this.myImg.trimSizeY = 32;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    this.setSize(
                        this.sx,
                        this.sy,
                        this.sz,
                        this.sx*0.7,
                        this.sy*0.7,
                        this.sz*0.7,
                    );
                    this.soundPlay(
                        "npc_stoneMoving",
                        "moving",
                        SEvolume/200,
                        null,
                        true
                    );
                }

                if (this.memory.length < 2){
                    console.warn("Enemy.rock : Vector memory is not exist.");
                    //0~1をroundで丸めて符号生成、それに0~1に4をかけてベクトルの大きさを決める。
                    this.memory.unshift(randFloat(-5,5));
                    this.memory.unshift(randFloat(-5,5));
                    
                }
                
                if (this.memory.length < 4){
                    //console.warn("Enemy.rock : collision counter is not exist.");
                    //ぶつかって壊れる回数
                    this.memory.unshift(12);
                    //攻撃で壊れる回数（没）
                    this.memory.push(2);
                    //console.log(this.memory);
                }

                if (this.waitFrame(2)){

                    if (this.vx < 0) {
                        this.myImg.trimStX += this.unitGraphicSizeX;
                    } else {
                        this.myImg.trimStX -= this.unitGraphicSizeX;
                    }
                    this.myImg.trimStX = mod(this.myImg.trimStX,128);
                }

                this.setVector(this.memory[1],this.memory[2]);

                if ((this.collisionState & 0b1100) > 0) /* Up or Down */ {
                    this.setVector(this.vx,-1*this.vy);
                    this.memory[0]--;
                }
                if ((this.collisionState & 0b0011) > 0) /* Left or Right */ {
                    this.setVector(-1*this.vx,this.vy);
                    this.memory[0]--;
                }
                
                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                }
                /*
                if (this.hitCheck(plaAttackAABB.px,plaAttackAABB.py,plaAttackAABB.pz,plaAttackAABB.sx,plaAttackAABB.sy,plaAttackAABB.sz)){
                    this.memory[3]--;

                    this.damage();
                    
                    //console.log([this.vx,this.vy]);
                    const scale = Math.hypot(this.vx,this.vy)*0.75;
                    let [tvx,tvy] = vectorNormalizer(this.px-player.px,this.py-player.py);
                    if (dotProduct([tvx,tvy],[this.px-player.px,this.py-player.py]) >= 0){
                        this.setVector(tvx*scale,tvy*scale);
                    } else {
                        this.setVector(-tvx*scale,-tvy*scale);
                    }

                    //console.log(scale);

                }
                */

                [this.memory[1],this.memory[2]] = [this.vx,this.vy];

                if (this.memory[0] <= 0 || this.memory[3] <= 0){
                    this.soundStop("moving");
                    if (this.memory[3] <= 0) {
                        this.Unactivate(true);
                    } else {
                        this.Unactivate(false);
                    }
                }

                this.EnMove(ColMap,TILESIZE);

                this.setSoundPan("moving");

                break;
            // DONE - 落ちてくる岩
            case "fallRock":
                
                if (this.memory[0]){
                    this.setPos(this.px,this.py,-360);
                    this.memory[0] = 0;
                }
                if (!this.initalized){
                    this.myImg.setImage(img.imgList["NPC_fallRock_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 64;
                    this.myImg.trimSizeY = 64;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    
                }
                this.EnMove(ColMap,TILESIZE);
                
                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                }

                if ( this.collisionState  > 0 ) {
                    for (let i = 0; i<4; i++){
                        EnM.spawnNPC(
                            this.px,
                            this.py,
                            0,
                            TILESIZE/2,
                            TILESIZE/2,
                            TILESIZE/2,
                            "rocks",
                            randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                            randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                            -4-Math.random()*2
                        )
                    }
                    this.Unactivate(false);
                }

                break;
            // DONE - 投げられた雪玉
            case "throwSnow":
                
                if (!this.initalized){

                    this.myImg.setImage(img.imgList["NPC_snowBall_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 32;
                    this.myImg.trimSizeY = 32;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;

                    this.initalized = true;
                    
                    this.soundPlay(
                        "boss_snowBallThrowing",
                        "died",
                        SEvolume/100
                    );
                }
                this.EnMove(ColMap,TILESIZE);

                this.setGravity(0.2);

                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                }

                if ( this.collisionState > 0 ) {
                    for (let i = 0; i<4; i++){
                        EfM.spawnNPC(
                            this.px,
                            this.py,
                            0,
                            TILESIZE/3,
                            TILESIZE/3,
                            TILESIZE/3,
                            "particle_snow",
                            randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                            randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                            -4-Math.random()*2
                        )
                    }
                    this.Unactivate((randInt(0,2) > 1));
                    
                    this.soundPlay(
                        "npc_friendyIce_BallRolling",
                        "died",
                        SEvolume/100
                    );

                }

                if (Math.hypot(this.vx,this.vy) >= 3){
                    //ふざけない
                    //this.animationState = "YA-HOO!";
                    this.animationState = "shooting";
                } else {
                    this.animationState = "stable";
                }

                switch (this.animationState) {
                    case "YA-HOO!":
                    case "shooting":
                        if (fpsFrameCount%2==0){
                            if (this.animationFrame == 2){
                                this.animationFrame = 1;
                            } else {
                                this.animationFrame = 2;
                            }
                        }
                        break;
                    case "stable":
                        this.animationFrame = 0;
                        break;
                    default:
                        console.warn("something happened at npc throwSnow");
                        this.animationFrame = 0;
                        break;
                }

                this.myImg.trimStX = this.animationFrame*this.unitGraphicSizeX;

                break;
            // DONE - 投げられて転がってくる雪玉
            case "rollingSnow":
                noDamage = false;
                if (!this.initalized){

                    this.myImg.setImage(img.imgList["NPC_snowBall_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 32;
                    this.myImg.trimSizeY = 32;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;

                    this.memory.push(this.vx);
                    this.memory.push(this.vy);
                    this.memory.push(this.Speed*0.8);

                    this.initalized = true;
                    
                    this.soundPlay(
                        "npc_snowBallRolling",
                        "roll",
                        SEvolume/100,
                        null,
                        true
                    );
                }
                this.setSoundPan("roll");

                this.setGravity(0.2);

                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                }
                if (this.hitCheck(
                    plaAttackAABB.px,
                    plaAttackAABB.py,
                    plaAttackAABB.pz,
                    plaAttackAABB.sx,
                    plaAttackAABB.sy,
                    plaAttackAABB.sz
                )) {
                    this.soundStop("roll");
                    this.Unactivate();
                }

                if ( (this.collisionState & 0b1111) > 0) {
                    if ((this.collisionState & 0b1100) > 0) {
                        this.setVectorNoLimit(this.memory[0],this.memory[1]*-1);
                        
                    } else if ((this.collisionState & 0b0011) > 0) {
                        this.setVectorNoLimit(this.memory[0]*-1,this.memory[1]);
                        
                    }

                    if (this.pz >= 0){
                        [this.vx,this.vy] = vectorNormalizer(this.vx,this.vy);
                        this.vx = this.vx*this.memory[2];
                        this.vy = this.vy*this.memory[2];
                    }

                    this.memory[0] = this.vx;
                    this.memory[1] = this.vy;
                    
                    
                    
                    /*
                    if ((this.collisionState & 0b1100) > 0){

                        this.setVectorNoLimit(this.vx,-1*this.vy);

                    }
                    if ((this.collisionState & 0b0011) > 0){

                        this.setVectorNoLimit(-1*this.vx,this.vy);

                    }
                    */
                    
                    EfM.spawnNPC(
                        this.px,
                        this.py,
                        0,
                        TILESIZE/3,
                        TILESIZE/3,
                        TILESIZE/3,
                        "particle_snow",
                        randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                        randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                        -4-Math.random()*2
                    )
                    
                }

                if (Math.hypot(this.vx,this.vy) >= 3){
                    //ふざけない
                    //this.animationState = "YA-HOO!";
                    this.animationState = "shooting";
                } else {
                    this.animationState = "stable";
                }

                switch (this.animationState) {
                    case "YA-HOO!":
                    case "shooting":
                        if (fpsFrameCount%2==0){
                            if (this.animationFrame == 2){
                                this.animationFrame = 1;
                            } else {
                                this.animationFrame = 2;
                            }
                        }
                        break;
                    case "stable":
                        this.animationFrame = 0;
                        break;
                    default:
                        console.warn("something happened at npc throwSnow");
                        this.animationFrame = 0;
                        break;
                }

                this.myImg.trimStX = this.animationFrame*this.unitGraphicSizeX;

                this.EnMove(ColMap,TILESIZE);
                break;
            // DONE - 落ちてくるツララ
            case "icicle":
                
                if (!this.initalized){

                    this.myImg.setImage(img.imgList["NPC_icicle_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 32;
                    this.myImg.trimSizeY = 128;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;

                    this.initalized = true;
                }
                if (this.memory[0]){
                    this.setPos(this.px,this.py,-360);
                    this.memory[0] = 0;
                }
                this.EnMove(ColMap,TILESIZE);
                this.setGravity(0.5);
                
                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                }

                if ( this.collisionState  > 0 ) {
                    for (let i = 0; i<4; i++){
                        EfM.spawnNPC(
                            this.px,
                            this.py,
                            0,
                            TILESIZE/2,
                            TILESIZE/2,
                            TILESIZE,
                            "particle_ice",
                            randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                            randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                            -4-Math.random()*2
                        )
                    }
                    this.Unactivate(false);
                    
                    // う　る　さ　い
                    this.soundPlay(
                        "npc_icicleBreak",
                        "died",
                        SEvolume/150
                    );
                    
                }
                break;
            // DONE - 敵にあてれる氷
            case "friendly_ice":
                noDamage = false;
                if (this.memory.length < 1){
                    this.memory.unshift(0);
                    this.memory.unshift(0);
                    this.memory.unshift(0);
                    this.memory.unshift(0);
                    this.memory.unshift(0);
                }
                
                if (!this.initalized){

                    this.myImg.setImage(img.imgList["NPC_snowBall_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 32;
                    this.myImg.trimSizeY = 32;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;

                    this.initalized = true;
                }

                const distX = Math.abs(this.px - player.px);
                const distY = Math.abs(this.py - player.py);    
                const nowDist = Math.hypot(distX,distY);//(distX**2+distY**2)**0.5
                const lastDist = Math.hypot(this.memory[3],this.memory[4]);//(this.memory[3]**2+this.memory[4]**2)**0.5;

                if (this.hitCheck(
                    player.px,
                    player.py,
                    player.pz,
                    player.sx,
                    player.sy,
                    player.sz
                ) && nowDist < lastDist){

                    this.setVector(
                        player.vx*2,
                        player.vy*2
                    );
                    this.soundPlay(
                        "npc_friendyIce_BallRolling",
                        "died",
                        SEvolume/100
                    );

                    //不安定だから消すゾ
                    if (false && this.sz < TILESIZE*2){
                        this.setSize(
                            this.sx+(this.sx*0.01),
                            this.sy+(this.sy*0.01),
                            this.sz+(this.sz*0.01),
                        );
                        const playerVecLen = Math.hypot(player.vx*2,player.vy*2);
                        let randX = 0;
                        let randY = 0;
                        let tryCount = 0;
                        while (tryCount < 65536 && hitWallCheck(ColMap,TILESIZE,this.px + randX,this.py + randY,this.sx,this.sy)){
                            
                            randX = randFloat(-playerVecLen,playerVecLen);
                            randY = randFloat(-playerVecLen,playerVecLen);
                            tryCount++;
                        }
                        if (tryCount >= 65536){
                            console.warn("too many while loop!");
                        }
                        this.vx += randX;
                        this.vy += randY;
                    }
                    
                }
                this.memory[3] = distX;
                this.memory[4] = distY;

                this.setGravity(0.5)

                //斬撃に当たったかチェック
                if (this.hitCheck(
                        plaAttackAABB.px,
                        plaAttackAABB.py,
                        plaAttackAABB.pz,
                        plaAttackAABB.sx,
                        plaAttackAABB.sy,
                        plaAttackAABB.sz
                ) && this.pz >= 0){
                
                    let dist = Math.hypot(this.px-player.px,this.py-player.py);//((this.px-player.px)**2+(this.py-player.py)**2)**0.5
                
                    this.setVector(
                        (this.px-player.px)/dist*6*(1.5*this.sx/TILESIZE),
                        (this.py-player.py)/dist*6*(1.5*this.sy/TILESIZE)
                    );
                    this.soundPlay(
                        "npc_friendyIce_BallRolling",
                        "died",
                        SEvolume/100
                    );
                
                    this.memory[1] = this.vx;
                    this.memory[2] = this.vy;
                    this.ZAxisJump(-4);
                    this.memory[0] = plaAttackAABB.direction;
                    
                    if (this.sx >= TILESIZE*2/3){
                        EfM.spawnNPC(
                            this.px,
                            this.py,
                            0,
                            TILESIZE/2,
                            TILESIZE/2,
                            TILESIZE/2,
                            "particle_snow",
                            randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                            randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                            -4-Math.random()*2
                        )
                        this.setSize(
                            this.sx-(this.sx*0.075),
                            this.sy-(this.sy*0.075),
                            this.sz-(this.sz*0.075),
                        );
                    } else {
                        for (let i = 0; i<4; i++){
                            EfM.spawnNPC(
                                this.px,
                                this.py,
                                0,
                                TILESIZE/2,
                                TILESIZE/2,
                                TILESIZE/2,
                                "particle_snow",
                                randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                                randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                                -4-Math.random()*2
                            )
                        }
                        this.Unactivate(false);
                        this.soundPlay(
                            "npc_friendyIce_BallRolling",
                            "died",
                            SEvolume/100
                        );
                    }
                }

                if (this.sx < TILESIZE*2/3){
                    for (let i = 0; i<4; i++){
                        EfM.spawnNPC(
                            this.px,
                            this.py,
                            0,
                            TILESIZE/2,
                            TILESIZE/2,
                            TILESIZE/2,
                            "particle_snow",
                            randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                            randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                            -4-Math.random()*2
                        )
                    }
                    this.Unactivate();
                }
                this.slowDown(12);
                /*
                if(Math.abs(this.vx) < 0.5) this.vx = 0;
                if(Math.abs(this.vy) < 0.5) this.vy = 0;
                */
                
                if (this.pz < 0){
                    this.setVector(
                        this.memory[1],
                        this.memory[2]
                    );
                }

                if ((this.collisionState & 0b1100) > 0) /* Up or Down */ {
                    this.setVector(this.vx,-1*this.vy);
                    
                }
                if ((this.collisionState & 0b0011) > 0) /* Left or Right */ {
                    this.setVector(-1*this.vx,this.vy);
                    
                }

                this.memory[1] = this.vx;
                this.memory[2] = this.vy;

                //ボスにダメージを与える
                if (NowBoss instanceof Boss){
                    if (this.hitCheck(
                            NowBoss.px,
                            NowBoss.py,
                            NowBoss.pz,
                            NowBoss.sx,
                            NowBoss.sy,
                            NowBoss.sz
                        ) && !NowBoss.invisible){
                        if (!NowBoss.nonDamage) {
                            /*
                            NowBoss.damage(nowStatus.AP,0,0,false,false);
                            NowBoss.lastBossState = NowBoss.BossState;
                            NowBoss.BossState = "damage";
                            */
                            NowBoss.takehurt(nowStatus.AP,0,0,false,false);

                            for (let i = 0; i<4; i++){
                                EfM.spawnNPC(
                                    this.px,
                                    this.py,
                                    0,
                                    TILESIZE/2,
                                    TILESIZE/2,
                                    TILESIZE/2,
                                    "particle_snow",
                                    randFloat(-4,4)+Math.sign(this.vx)*Math.random()*Math.abs(this.vx),
                                    randFloat(-4,4)+Math.sign(this.vy)*Math.random()*Math.abs(this.vy),
                                    -4-Math.random()*2
                                )
                            }
                            this.Unactivate();
                        } else {
                            this.setVector(
                                Math.sign(this.px-NowBoss.px)*Math.abs(this.vx),
                                Math.sign(this.py-NowBoss.py)*Math.abs(this.vy)
                            );
                            this.memory[1] = this.vx;
                            this.memory[2] = this.vy;
                        }
                    }
                }
                
                if (Math.hypot(this.vx,this.vy) >= 3){
                    //ふざけない
                    //this.animationState = "YA-HOO!";
                    this.animationState = "shooting";
                } else {
                    this.animationState = "stable";
                }

                switch (this.animationState) {
                    case "YA-HOO!":
                    case "shooting":
                        if (fpsFrameCount%2==0){
                            if (this.animationFrame == 2){
                                this.animationFrame = 1;
                            } else {
                                this.animationFrame = 2;
                            }
                        }
                        break;
                    case "stable":
                        this.animationFrame = 0;
                        break;
                    default:
                        console.warn("something happened at npc throwSnow");
                        this.animationFrame = 0;
                        break;
                }

                this.myImg.trimStX = this.animationFrame*this.unitGraphicSizeX;


                this.EnMove(ColMap,TILESIZE);

                break;
            //地面から生える根っこ
            case "root_spear":

                const isSpawnByBoss = (typeof(this.memory[3]) === "string" && typeof(NowBoss.BossMemory["rootC"]) === "number" && NowBoss.BossMemory["rootC"] > 0);

                const dist = ((this.px-player.px)**2+(this.py-player.py)**2)**0.5;
                //メモリ初期化
                /*
                    idx 0 ... 伸び具合
                    idx 1 ... 縮みフラグ
                    idx 2 ... 元の大きさ
                    (idx 3 ... ボス召喚フラグ)
                */
                if (this.memory.length < 3){
                    this.maxInvincibleTime = 30;
                    this.MaxHp = 3;
                    this.hp = this.MaxHp;
                    //元のサイズ
                    this.memory.unshift(this.sy);
                    //長さステート
                    this.memory.unshift(-1);
                    //現状フラグ
                    this.memory.unshift(1);
                } else {
                
                    if (this.memory[1] == -1 || dist < TILESIZE*4 || isNowBossAnimation) {
                        if (this.memory[0] < 24) {
                            if(this.memory[0] == 0){
                                for (let i = 0; i<4; i++){
                                    EfM.spawnNPC(
                                        this.px,
                                        this.py,
                                        this.pz,
                                        this.sx/2,
                                        this.sx/2,
                                        this.sx/2,
                                        "particle_leef",
                                        randFloat(-3,3),
                                        randFloat(-3,3),
                                        -12
                                    )
                                }
                            }
                            this.memory[0]++;
                        } else {
                            this.memory[1] = 0;
                        }
                    } else {
                        //this.memory[1] = 1;
                        if (this.memory[0] > 0) {
                            this.memory[0]--;
                        } else {
                            //this.Unactivate();
                        }
                    }
                }

                //伸び縮み調整
                this.setSize(this.sx,this.sy,TILESIZE/4*this.memory[0]);
                //this.setSize(this.sx,Math.min(this.memory[2],this.sz));

                this.EnMove(ColMap,TILESIZE);

                //プレイヤーに当たった判定
                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                    //console.log("hit");
                    if (!player.EVLOCK) {
                        player.setVectorNoLimit(
                            VecDirList[player.direction][0]*-4,
                            VecDirList[player.direction][1]*-4
                        );
                        if(player.pz >= 0 && player.hp > 0) {
                            player.ZAxisJump(-4);
                            player.setPos(player.px,player.py,-1);
                        }
                    }
                    player.EVLOCK = true;
                }
                if (player.EVLOCK && player.pz >= 0) {
                    player.EVLOCK = false;
                }
                //プレイヤー攻撃ヒット判定
                if (this.hitCheck(
                    plaAttackAABB.px,
                    plaAttackAABB.py,
                    plaAttackAABB.pz,
                    plaAttackAABB.sx,
                    plaAttackAABB.sy,
                    plaAttackAABB.sz,
                )) {
                    
                    if (isSpawnByBoss && !NowBoss.nonDamage){
                        
                        this.damage(1,this.px,this.py,false,false);
                        if (this.hp <= 0){
                            for (let i = 0; i<2; i++){
                                EfM.spawnNPC(
                                    this.px,
                                    this.py,
                                    this.pz,
                                    this.sx/2,
                                    this.sx/2,
                                    this.sx/2,
                                    "particle_leef",
                                    randFloat(-3,3),
                                    randFloat(-3,3),
                                    -12
                                )
                            }
                            if (isSpawnByBoss){
                                NowBoss.BossMemory["rootC"]--;
                                console.log("spawned by Boss!");
                            }
                            this.Unactivate();
                        }
                    } else {
                        if (!player.EVLOCK) {
                            player.setVectorNoLimit(
                                VecDirList[player.direction][0]*-4,
                                VecDirList[player.direction][1]*-4
                            );
                            if(player.pz >= 0 && player.hp > 0) {
                                player.ZAxisJump(-4);
                                player.setPos(player.px,player.py,-1);
                            }
                        }
                        player.EVLOCK = true;
                    }
                }
                
                //ボスからの自滅命令受け取り
                if (isSpawnByBoss && typeof(NowBoss.BossMemory["toDeleteRoot"]) === "boolean" && NowBoss.BossMemory["toDeleteRoot"] == true){
                    for (let i = 0; i<2; i++){
                        EfM.spawnNPC(
                            this.px,
                            this.py,
                            this.pz,
                            this.sx/2,
                            this.sx/2,
                            this.sx/2,
                            "particle_leef",
                            randFloat(-3,3),
                            randFloat(-3,3),
                            -12
                        )
                    }
                    if ( isSpawnByBoss ){
                        NowBoss.BossMemory["rootC"]--;
                    }
                    this.Unactivate(false);

                }
                

                break;
            //フルーツたち
            case "wood_fruit":
                noDamage = false;
                if (!this.initalized){
                    this.memory.push(0);
                    this.setGravity(0.5);
                    this.initalized = true;
                }    

                //if (this.waitFrame(60)) this.memory[0] = 1;

                //if (this.memory[0]) 
                this.EnMove(ColMap,TILESIZE,true,true);

                if (this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                }

                if ( (this.collisionState & 0b10000) > 0 ) {
                    for (let i = 0; i<4; i++){
                        EfM.spawnNPC(
                            this.px,
                            this.py,
                            this.pz,
                            this.sx/2,
                            this.sx/2,
                            this.sx/2,
                            "particle_fruit",
                            randFloat(-4,4),
                            randFloat(-4,4),
                            -12
                        );
                    }
                    this.Unactivate(false);
                }

                this.slowDown(12);

                break;
            //跳ね返る木
            case "wood_boingWood":
                noDamage = false;
                if (!this.initalized){
                    
                    //this.memory.push(0);
                    this.MaxHp = 2;
                    this.hp = this.MaxHp;
                    this.setGravity(0.3);
                    this.initalized = true;
                }

                this.EnMove(ColMap,TILESIZE);

                const [vx,vy] = vectorNormalizer(player.px-this.px,player.py-this.py);

                if (this.collisionState & 0b10000){

                    if (randInt(0,100) < 75 || player.pz < 0) {
                        this.setVectorNoLimit(this.vx+(vx*randInt(3,5)),this.vy+(vy*randInt(3,5)));
                    } else {
                        if (randInt(0,2) > 0){
                            this.setVectorNoLimit(this.vx+(vx*8),this.vy+(vy*8));
                        } else {
                            this.setVectorNoLimit(this.vx+(vx*11),this.vy+(vy*11));
                        }
                    }
                    
                    this.ZAxisJump(-5);

                }
                if (this.collisionState & 0b11){
                    this.setVectorNoLimit(-this.vx,this.vy);
                }
                if (this.collisionState & 0b1100){
                    this.setVectorNoLimit(this.vx,-this.vy);
                }

                if (this.hitCheck(
                    plaAttackAABB.px,
                    plaAttackAABB.py,
                    plaAttackAABB.pz,
                    plaAttackAABB.sx,
                    plaAttackAABB.sy,
                    plaAttackAABB.sz
                )) {
                    this.damage(1,plaAttackAABB.px,plaAttackAABB.py);
                }

                if (this.hp <= 0){
                    if (!this.memory[0]){
                        
                        for (let i = 0; i<2; i++){
                            const [vx,vy] = [randFloat(-1,1),randFloat(-1,1)];
            
                            EnM.spawnNPC(
                                this.px,
                                this.py,
                                this.pz,
                                this.sx*0.75,
                                this.sy*0.75,
                                this.sz*0.75,
                                "wood_boingWood",
                                vx*5,
                                vy*5,
                                -8,
                                [true]
                            );
                        }
                    }
                    this.Unactivate();
                }

                //const scale = Math.hypot(this.vx,this.vy) > 5 ? 5 : Math.hypot(this.vx,this.vy);
                const scale = 4;

                const [nvx,nvy] = vectorNormalizer(this.vx,this.vy);
                this.setVectorNoLimit(nvx*scale,nvy*scale);

                if (this.hitCheck(
                    player.px,
                    player.py,
                    player.pz,
                    player.BBsx,
                    player.BBsy,
                    player.BBsz
                )){
                    player.damage(1,this.px,this.py);
                }
                
                break;
            //ハリセンボン
            case "water_pufferfish":
                this.EnMove(ColMap,TILESIZE,true,false);

                const spawnBubble = (px,py,pz = randInt(this.pz-4,this.pz-TILESIZE)) => {
                    EfM.spawnNPC(
                        px,
                        py,
                        pz,
                        TILESIZE/2,
                        TILESIZE/2,
                        TILESIZE/2,
                        "particle_bubble",
                        randFloat(-1,1),
                        randFloat(-1,1),
                        0
                    );
                };

                if (this.hp <= 0 && (this.collisionState & 0b10000) > 0){
                    this.Unactivate();
                    for (let i = 0; i<4; i++){
                        spawnBubble(
                            randInt(this.px-(this.sx/2) , this.px+(this.sx/2)),
                            randInt(this.py-(this.sy/2) , this.py+(this.sy/2)),
                            randInt(this.pz-(this.sz/2) , this.pz+(this.sz/2))
                        )
                    }
                }

                if (this.memory.length < 1){
                    this.inWater = true;
                    this.memory.unshift(Math.hypot(this.vx,this.vy));
                    this.memory.unshift(this.vy);
                    this.memory.unshift(this.vx);
                }

                if (this.hp > 0 && this.hitCheck(player.px,player.py,player.pz,player.sx,player.sy,player.sz)){
                    player.damage(1,this.px,this.py);
                }

                if (this.hp > 0 && this.hitCheck(plaAttackAABB.px,plaAttackAABB.py,plaAttackAABB.pz,plaAttackAABB.sx,plaAttackAABB.sy,plaAttackAABB.sz)){
                    
                    const dist = Math.hypot(this.px-player.px,this.py-player.py);

                    this.damage(1,this.px,this.py,false,false);
                    this.ZAxisJump(-2);

                    this.setVectorNoLimit(this.memory[2]*(this.px-player.px)/dist , this.memory[2]*(this.py-player.py)/dist);
                    [this.memory[0],this.memory[1]] = [this.vx,this.vy];
                }

                if ((this.collisionState & 0b1100) > 0) /* Up or Down */ {
                    this.memory[1] = -1*this.memory[1];
                    //this.setVector(this.vx,-1*this.vy);
                }
                if ((this.collisionState & 0b0011) > 0) /* Left or Right */ {
                    this.memory[0] = -1*this.memory[0];
                    //this.setVector(-1*this.vx,this.vy);
                }

                this.setVector(this.memory[0],this.memory[1]);

                /*
                    //ボスにダメージを与える
                    if (typeof(NowBoss) == "object"){
                        if (this.hitCheck(
                                NowBoss.px,
                                NowBoss.py,
                                NowBoss.pz,
                                NowBoss.sx,
                                NowBoss.sy,
                                NowBoss.sz
                            ) && !NowBoss.invisible){
                            if (!NowBoss.nonDamage) {
                                
                                NowBoss.damage(nowStatus.AP,0,0,false,false);
                                NowBoss.lastBossState = NowBoss.BossState;
                                NowBoss.BossState = "damage";
                                this.Unactivate();
                            } else {
                                this.setVector(
                                    Math.sign(this.px-NowBoss.px)*Math.abs(this.vx),
                                    Math.sign(this.py-NowBoss.py)*Math.abs(this.vy)
                                );
                                this.memory[1] = this.vx;
                                this.memory[2] = this.vy;
                            }
                        }
                    }
                */

                break;
            // DONE - ビームちゃん
            case "beam":
                noDamage = false;
                if (this.memory.length < 5){
                    console.error("enemy beam : not enough memory data.");
                    this.Unactivate();
                    //this.memory.unshift(Math.floor((ATAN2(player.px-this.px,player.py-this.py)+360)%360));
                } else {
                    if (!this.initalized){

                        this.setRenderShadow(false);
                        this.myImg.setImage(img.imgList["NPC_beam"]);
                        this.myImg.trimStX = 0;
                        this.myImg.trimStY = 0;
                        this.myImg.trimSizeX = 160;
                        this.myImg.trimSizeY = 64;
                        this.unitGraphicSizeX = this.myImg.trimSizeX;
                        this.unitGraphicSizeY = this.myImg.trimSizeY;

                        //償還時のデフォルト座標を記憶 [5],[6]
                        this.memory.push(this.px);
                        this.memory.push(this.py);
                        /*
                        this.defaultSX = this.sx;
                        this.defaultSY = this.sy;
                        this.defaultSZ = this.sz;
                        */
                        this.sx = this.defaultSX;
                        this.sy = this.defaultSY;
                        this.sz = this.defaultSZ;
                        
                        this.showShadow = false;
                        
                        //待機終わったか？ [7]
                        this.memory.push(30);

                        this.myImg.roll = this.memory[0];
                        //console.log(this.memory);
                        
                        //手動プロパティ書き換え
                        //（本来はthis.EnMoveメソッドを使う）
                        this.setSize(0,0,0);
                        this.initalized = true;
                    }

                    if (this.memory[7] > 0) {
                        this.memory[7]--;

                        if (this.memory[7]%4 > 1 ) {
                            this.setAlpha(1); 
                        } else {
                            this.setAlpha(0);
                        }

                        this.setSize(
                            this.defaultSX+2000,
                            TILESIZE/4,
                            TILESIZE/4
                        );

                        const [rvx,rvy] = vectorRotation([this.sx/2,0],this.memory[0]);

                        this.setPos(
                            this.memory[5]+rvx,
                            this.memory[6]+rvy
                        );

                    } else {

                        this.setAlpha(1);

                        if (this.memory[3] > 0) {
                            this.memory[3]--;
                        } else {
                            this.Unactivate(false);
                        }

                        this.EnMove(ColMap,TILESIZE,true,false);

                        const timeDiv = ( this.memory[4]-this.memory[3] ) / this.memory[4];
                        const multLen = 2000*timeDiv;

                        this.setSize(
                            this.defaultSX+( multLen ),
                            this.defaultSY-(this.defaultSY*timeDiv*0.8),
                            this.defaultSZ-(this.defaultSZ*timeDiv*0.8)
                        );

                        const [rvx,rvy] = vectorRotation([this.sx/2,0],this.memory[0]);

                        this.setPos(
                            this.memory[5]+rvx,
                            this.memory[6]+rvy
                        );

                        const plaHit = checkHitOBB(
                            {
                                px:this.px,
                                py:this.py,
                                w:this.BBsx,
                                h:this.BBsy,
                                rotation:this.myImg.roll
                            },
                            {
                                px:player.px,
                                py:player.py,
                                w:player.BBsx,
                                h:player.BBsy,
                                rotation:player.myImg.roll
                            }
                        );

                        if ( player.animationState != "damaging" && plaHit && (this.pz - this.sz/2 <= player.pz && player.pz - player.sz/2 < this.pz)){
                            
                            player.damage(0.0625,player.px,player.py,true,false)

                            console.log("player hit!");

                        }
                        
                    }
                
                }
                break;
            // DONE - ビーム打つマシン
            case "beamHead":
                if (this.memory.length < 4){
                    console.error("enemy beam : not enough memory data.");
                    this.Unactivate();
                    //this.memory.unshift(Math.floor((ATAN2(player.px-this.px,player.py-this.py)+360)%360));
                } else {
                    if (!this.initalized){

                        this.myImg.setImage(img.imgList["NPC_beamHead"]);
                        this.myImg.trimStX = 0;
                        this.myImg.trimStY = 0;
                        this.myImg.trimSizeX = 64;
                        this.myImg.trimSizeY = 64;
                        this.unitGraphicSizeX = this.myImg.trimSizeX;
                        this.unitGraphicSizeY = this.myImg.trimSizeY;

                        //伸びの限界時間+1フレームぶんを設定 [4]
                        this.memory.push(61);
                        //設定した伸びマックス値 [5]
                        this.memory.push(this.memory[4]-1);
                        this.defaultSX = this.sx;
                        this.defaultSY = this.sy;
                        this.defaultSZ = this.sz;
                        //償還時のデフォルト座標を記憶 [6],[7],[8]
                        this.memory.push(this.px);
                        this.memory.push(this.py);
                        this.memory.push(this.pz);
                        //ビームを召喚したかどうか [9]
                        this.memory.push(0);
                        //消える際の分厚さ [10]
                        this.memory.push(0);

                        //手動プロパティ書き換え
                        //（本来はthis.EnMoveメソッドを使う）
                        this.initalized = true;

                    }

                    if (fpsFrameCount%5 == 0) {
                        this.myImg.trimStX += this.unitGraphicSizeX;
                        this.myImg.trimStX = mod(this.myImg.trimStX,this.myImg.sizeX);
                    }
                    
                    if (this.memory[4] > 0) {
                        this.memory[4]--;
                    } else {

                        //ビームが残る時間
                        const beamMaxFrame = 30;

                        if (this.memory[9] <= 0){

                            if (!this.memory[0]) this.memory[0] = Math.floor((ATAN2(player.px-this.px,player.py-this.py)+360)%360);

                            const [tvx,tvy] = vectorRotation([this.sx*0.6,0],this.memory[0]);

                            const idx = EnM.spawnNPC(
                                this.px + tvx,
                                this.py + tvy,
                                this.pz,
                                0,
                                0,
                                0,
                                "beam",
                                0,
                                0,
                                0,
                                [this.memory[0],0,0,beamMaxFrame+1,beamMaxFrame]
                            );

                            EnM.spriteList[idx].defaultSX = this.defaultSX*0.75;
                            EnM.spriteList[idx].defaultSY = this.defaultSY*0.75;
                            EnM.spriteList[idx].defaultSZ = this.defaultSZ*0.75;

                            this.memory[9] = 1;

                        } else if (this.memory[9] == 1) {
                            if (this.waitFrame(beamMaxFrame+45)) {
                                this.memory[9] = 2;
                            }
                        } else {
                            if (this.sy <= 0){
                                this.Unactivate(false);
                            } else {
                                
                                //this.myImg.roll = 0;

                                const timeDiv = (this.memory[10])/15;

                                this.setSize(
                                    this.defaultSX + this.defaultSX*SIN(90*timeDiv),
                                    this.defaultSY - this.defaultSY*SIN(90*timeDiv),
                                    this.defaultSZ - this.defaultSZ*SIN(90*timeDiv)
                                );
                                this.memory[10]++;
                            }
                        }
                        
                    }

                    const timeDiv = (this.memory[5] - this.memory[4])/this.memory[5];

                    this.setPos(
                        this.memory[6] + ( this.memory[1] - this.memory[6] ) * SIN(90*timeDiv),
                        this.memory[7] + ( this.memory[2] - this.memory[7] ) * SIN(90*timeDiv),
                        this.memory[8] + ( this.memory[3] - this.memory[8] ) * SIN(90*timeDiv)
                        
                    );



                }
                break;
            // DONE - 光の塔
            case "brightTower":
                noDamage = false;
                if (this.memory.length < 1){
        
                    this.sx = this.defaultSX;
                    this.sy = this.defaultSY;
                    this.sz = this.defaultSZ;

                    this.showShadow = false;

                    this.memory.push(this.defaultSX*0.75);
                    this.memory.push(this.memory[0]);
                    this.memory.push(1);
                }
                if (!this.initalized){

                    this.setRenderShadow(false);
                    this.myImg.setImage(img.imgList["NPC_brightTower"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 64;
                    this.myImg.trimSizeY = 160;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    
                    this.setSize(0,0,0);
                    //手動プロパティ書き換え
                    //（本来はthis.EnMoveメソッドを使う）
                    this.initalized = true;
                } else {
                    //変数定義の重複回避の苦肉の策

                    const timeDiv = (this.memory[0] - this.memory[1])/this.memory[0];

                    this.setSize(
                        this.defaultSX - (this.defaultSX*SIN(90*timeDiv)),
                        this.defaultSY - (this.defaultSY*SIN(90*timeDiv)),
                        this.defaultSZ + (this.defaultSZ*10*SIN(90*timeDiv))
                    );

                    if (this.memory[2] >= 1) {
                        this.memory[2] = 0;
                        this.setAlpha(0);
                    } else {
                        this.memory[2] = 1;
                        this.setAlpha(1);
                    }

                    this.memory[1]--;
                    if (this.memory[1] <= 0) {
                        this.Unactivate(false);
                    }

                    const plaHit = checkHitOBB(
                        {
                            px:this.px,
                            py:this.py,
                            w:this.BBsx,
                            h:this.BBsy,
                            rotation:this.myImg.roll
                        },
                        {
                            px:player.px,
                            py:player.py,
                            w:player.BBsx,
                            h:player.BBsy,
                            rotation:player.myImg.roll
                        }
                    );

                    if ( player.animationState != "damaging" && plaHit && (this.memory[1] >= this.memory[0]/3) && (this.pz - this.sz/2 <= player.pz && player.pz - player.sz/2 < this.pz)){
                        
                        player.damage(0.1,player.px,player.py,true,false)

                        console.log("player hit!");

                    }
                }
                break;
            // DONE - 光の塔召喚くん
            case "brightSummoner":
                if (this.memory.length < 3){

                    this.defaultSX = this.sx;
                    this.defaultSY = this.sy;
                    this.defaultSZ = this.sz;
                    
                    this.memory.unshift(30);
                    this.memory.unshift(this.memory[0]);
                }
                if (!this.initalized){

                    this.myImg.setImage(img.imgList["NPC_brightTowerHead"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 48;
                    this.myImg.trimSizeY = 48;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    
                    this.setSize(0,0,0);
                    //手動プロパティ書き換え
                    //（本来はthis.EnMoveメソッドを使う）
                    this.initalized = true;
                } else {

                    const timeDiv = (this.memory[0] - this.memory[1])/this.memory[0];

                    this.setSize(
                        this.defaultSX*SIN(90*timeDiv),
                        this.defaultSY*SIN(90*timeDiv),
                        this.defaultSZ*SIN(90*timeDiv),
                    );

                    this.memory[1]--;
                    if (this.memory[1] <= 0){
                        if(this.waitFrame(this.memory[2])) {
                            this.Unactivate(false);
                            const idx = EnM.spawnNPC(
                                this.px,
                                this.py,
                                0,
                                0,
                                0,
                                0,
                                "brightTower"
                            );

                            EnM.spriteList[idx].defaultSX = this.defaultSX/3*2;
                            EnM.spriteList[idx].defaultSY = this.defaultSY/3*2;
                            EnM.spriteList[idx].defaultSZ = this.defaultSZ/3*2;

                        } else {
                            this.memory[1] = 0;
                        }
                    }

                }
                break;
            //バ～リアッ！
            case "boss_final_barrier":
                noDamage = false;
                if (this.memory.length < 1){
                    console.error("Enemy : boss_final_barrier : this.memory was invaild");
                    this.Unactivate();
                }
                if (!this.initalized){
                    //点滅の位相 [1]
                    this.memory.push(0);
                    //耐える回数 [2]
                    this.memory.push(2);
                    //dist from player [3]
                    this.memory.push(0);
                    //ダメージ点滅 [4]
                    this.memory.push(0);
                    this.setSize(
                        this.sx,
                        this.sy,
                        this.sz
                    );
                    //各バリアバリアーのステータス [5]
                    this.memory.push(
                        Array.from(
                            { length : 4 },
                            () => {
                                return {
                                    active:true,
                                    delete:false
                                };
                            }
                        )
                    );
                    for (let i = 0; i<4; i++){
                        EnM.spawnNPC(
                            mapWidth*TILESIZE/6 + mapWidth*TILESIZE/1.5*((i&1)>0),
                            mapHeight*TILESIZE/4 + mapHeight*TILESIZE*0.5*((i&2)>0),
                            this.pz,
                            TILESIZE*1.5,
                            TILESIZE*1.5,
                            TILESIZE*1.5,
                            "boss_final_barrier_defender",
                            0,
                            0,
                            0,
                            [this.memory[5][i]]
                        );
                    }
                    this.initalized = true;
                    //console.log(this.memory[5]);
                }

                this.setPos(
                    this.memory[0].px,
                    this.memory[0].py+2,
                    this.memory[0].pz
                );
                this.visualPY = TILESIZE/-4;
                /*
                if (this.memory[4] <= 0 && this.memory[3] < (this.sx+Math.min(plaAttackAABB.sx,plaAttackAABB.sy))/2 ) {
                    this.memory[2]--;
                    this.memory[4] = 13;

                    const [vx,vy] = vectorNormalizer(player.px-this.px,player.py-this.py);
                    player.setVectorNoLimit(vx*TILESIZE/14,vy*TILESIZE/14,-6);
                    if (player.pz >= 0) player.setPos(player.px,player.py,-1);
                    player.ZVLOCK = true;
                }
                */
                if (this.hitCheck(
                    player.px,
                    player.py,
                    player.pz,
                    player.BBsx,
                    player.BBsy,
                    player.BBsz,
                    this.px,
                    this.py,
                    this.pz,
                    this.sx,
                    this.sy,
                    this.sz
                )){
                    
                    player.setVectorNoLimit(player.vx*-1,player.vy*-1,(player.pz-this.pz)/6);
                    player.VLOCK = true;
                    if (player.pz >= 0) player.setPos(player.px,player.py,-1);
                    //console.log("hit");
                }
                
                if (Math.round(this.memory[4])%2 == 0){
                    this.setAlpha(0.25 + 0.25*(SIN(this.memory[1])**2));
                } else {
                    this.setAlpha(0);
                }

                //0より大きい値なら1減らす
                this.memory[4] = this.memory[4] - (this.memory[4]>0)*0.5;

                //console.log(this.memory[4]);

                //加算と縛り
                this.memory[1] = ( this.memory[1] + 4 )%180;
                
                /*
                if (!this.memory[5].some( obj => obj.active == true)){
                    this.memory[0].active = false;
                    this.Unactivate();
                }
                */
                const allivebarrierCount = this.memory[5].filter( obj => obj.active == true ).length;

                if (allivebarrierCount <= 0 || this.memory[0].delete){
                    this.memory[0].active = false;
                    this.Unactivate();
                } else if (allivebarrierCount <= 2){
                    this.memory[0].halfOut = true;
                }

                break;
            //
            case "boss_final_barrier_defender":
                noDamage = false;
                if (!this.initalized){
                    //点滅の位相 [1]
                    this.memory.push(0);
                    //耐える回数 [2]
                    this.memory.push(2);
                    //dist from player [3]
                    this.memory.push(0);
                    //ダメージ点滅 [4]
                    this.memory.push(0);
                    //ビームを放ってよいか（0：よい） [5]
                    this.memory.push(0);
                    //plaAttackAABBのactive値 [6]
                    this.memory.push(false);
                    //beamMaxFrame [7]
                    this.memory.push(30);
                    this.setSize(
                        this.sx,
                        this.sy,
                        this.sz
                    );
                    this.pz = 0;
                    this.defaultSX = this.sx;
                    this.defaultSY = this.sy;
                    this.defaultSZ = this.sz;
                    this.setGravity(0.5);
                    this.initalized = true;
                }

                this.memory[3] = Math.hypot(
                    ((plaAttackAABB.px)-(this.px)),
                    ((plaAttackAABB.py)-(this.py)),
                    ((plaAttackAABB.pz)-(this.pz)),
                );
                
                
                
                this.visualPY = TILESIZE/-4;

                if (this.memory[4] <= 0 && this.memory[3] < (this.sx+Math.min(plaAttackAABB.sx,plaAttackAABB.sy))/2 ) {
                    if (this.memory[5] - this.memory[7]*2 > 0){
                        this.memory[2]--;
                        this.memory[4] = 13;
                        
                        this.soundPlay(
                            "boss_barrier_defender_hit",
                            "damage",
                            SEvolume/100
                        );
                        
                    } else {
                        player.setVectorNoLimit(player.vx*-1,player.vy*-1,(player.pz-this.pz)/6);
                        player.VLOCK = true;
                        if (player.pz >= 0) player.setPos(player.px,player.py,-1);
                        
                        this.soundPlay(
                            "pla_noDamaged",
                            "noDamaged",
                            SEvolume/100
                        );

                    }
                }

                if (this.hitCheck(
                    player.px,
                    player.py,
                    player.pz,
                    player.BBsx,
                    player.BBsy,
                    player.BBsz,
                    this.px,
                    this.py,
                    this.pz,
                    this.sx,
                    this.sy,
                    this.sz
                )){
                    //player.setVectorNoLimit(player.vx*-2,player.vy*-2,(player.pz-this.pz)/6);
                    player.setVectorNoLimit(player.vx*-2,player.vy*-2,(player.pz-this.pz)/6);
                    player.VLOCK = true;
                    if (player.pz >= 0) player.setPos(player.px,player.py,-1);
                    //console.log("hit");
                }
                
                if (Math.round(this.memory[4])%2 == 0){
                    this.setAlpha(0.25 + 0.25*(SIN(this.memory[1])**2));
                } else {
                    this.setAlpha(0);
                }

                this.memory[5]--;
                if (this.memory[5] < 0) this.memory[5] = 0;

                if (
                    this.memory[5] <= 0 &&
                    Math.hypot(player.px-this.px,player.py-this.py) <= TILESIZE*3.5
                ){

                    const beamMaxFrame = 30;

                    const dir = Math.floor((ATAN2(player.px-this.px,player.py-this.py)+360)%360);

                    const [tvx,tvy] = vectorRotation([this.sx*0.6,0],dir);

                    const idx = EnM.spawnNPC(
                        this.px + tvx,
                        this.py + tvy,
                        this.pz,
                        0,
                        0,
                        0,
                        "beam",
                        0,
                        0,
                        0,
                        [dir,0,0,this.memory[7]+1,this.memory[7]]
                    );

                    EnM.spriteList[idx].defaultSX = this.defaultSX*0.75;
                    EnM.spriteList[idx].defaultSY = this.defaultSY*0.75;
                    EnM.spriteList[idx].defaultSZ = this.defaultSZ*0.75;

                    this.memory[5] = this.memory[7]*4;
                }

                //0より大きい値なら1減らす
                this.memory[4] = this.memory[4] - (this.memory[4]>0)*0.5;

                //加算と縛り
                this.memory[1] = ( this.memory[1] + 4 )%180;
                
                if (this.memory[2] <= 0 || this.memory[0].delete){
                    this.memory[0].active = false;
                    this.soundPlay(
                        "boss_barrier_defender_break",
                        "died",
                        SEvolume/100
                    );
                    this.Unactivate();
                }

                if (
                    this.pz >= 0 && 
                    Math.hypot(this.px-player.px,this.py-player.py) <= TILESIZE*3 
                    //this.memory[5] - this.memory[7]*2 > 0
                ){
                    const [vx,vy] = vectorNormalizer(this.px-player.px,this.py-player.py);
                    this.setVector(this.Speed*vx*0.5,this.Speed*vy*0.5,randInt(-2,-3));
                    
                }
                this.memory[6] = plaAttackAABB.active;

                this.EnMove(ColMap,TILESIZE);

                if ((this.collisionState & 0b10000) > 0){
                    this.setVectorNoLimit(0,0);
                }

                break;
            //
            default:
                this.Unactivate();
                console.error(`Error : Undefined Enemy's property "type": "${this.type}"`)
        }

        if (
            noDamage &&
            this.hitCheck(
                plaAttackAABB.px,
                plaAttackAABB.py,
                plaAttackAABB.pz,
                plaAttackAABB.sx,
                plaAttackAABB.sy,
                plaAttackAABB.sz
            )
        ){
            this.soundPlay(
                "pla_noDamaged",
                "damage",
                SEvolume/100
            );
        }

    }

}

export class Effect extends sprite {
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type タイプ
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHP）
     */
    constructor(px,py,sx,sy,sz,type,MHP = 1,HP = MHP,active = false){
        super(px,py,sx,sy,sz,type,MHP,HP);
        this.active = active;
        this.idx = null;
        this.swordHitF = false;
        this.unitGraphicSizeX = 0;
        this.unitGraphicSizeY = 0;
        //waitメソッド用の変数
        this.waitFrameC = 0;
        this.waitFinished = true;
        this.initalized = false;
        this.myImg = new imgData(img.imgList["null"]);
        this.active = active;
    }
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} pz ポジションｚ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type タイプ
     * @param {Number} vx ベクトルX
     * @param {Number} vy ベクトルY
     * @param {Number} vz ベクトルZ
     * @param {Number} Memory そのエネミーが保持できる固有メモリ。中身を直接記述もできる。
     * @param {Number} MHP マックスＨＰ（デフォルトは１）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHP）
     */
    activate(px,py,pz,sx,sy,sz,type,vx = 0,vy = 0,vz = 0,Memory = [],MHP = 1,HP = MHP,idx){
        
        this.active = true;
        this.idx = idx;
        
        this.px = px;
        this.py = py;
        this.pz = pz;
        this.setSize(sx,sy,sz);
        /*
        this.sx = sx;
        this.sy = sy;
        this.sz = sz;
        */
        
        this.visualPX = 0;
        this.visualPY = 0;
        this.gravity = 1.125;
        this.waterGravity = this.gravity*0.75;
        
        this.type = type;
        this.MaxHp = MHP;
        this.hp = HP;
        this.MaxStamina = 1;
        this.stamina = 1;
        this.Speed = 4;
        this.animationFrame = 0;
        this.animationState = 0;
        this.state = 0;
        this.collisionFlag = 1;
        //U D L R
        this.collisionState = 0;
        this.vx = vx;
        this.vy = vy;
        this.vz = vz;
        this.nonDamage = false;
        this.initalized = false;

        this.inWater = false;

        this.grayscaleRatio = 0.0;

        //固有の配列を取得
        this.memory = Memory;
        this.stop = false;
        this.showflag = true;
        this.direction = 0;
        this.renderShadow = true;
        this.myImg = new imgData(img.imgList["null"]);
        //console.log([this.vx,this.vy]);

    }
    Unactivate(){
        this.active = false;
        //配列をサヨナラ
        this.memory = [];
        this.idx = null;
    }
    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     */
    EfMove(ColMap,TILESIZE,fallOK = true){
        if (!this.initalized) this.initalized = true;
        this.move(ColMap,TILESIZE,this.vx,this.vy,fallOK);
        //console.log([this.vx,this.vy]);
    }
    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     */
    EffectAction(ColMap,TILESIZE,idx = null){
        switch (this.type) {
            case "sword":
                    if (this.state <= 0) {
                        this.myImg.setImage(img.imgList["SwordEffect"]);
                        this.myImg.roll = 0;
                        this.state = 1;
                        //console.log("State 0 is done");
                    } else if (this.state == 1) {
                            this.setSlowDownV(8);
                            this.setCollision(0);
                            this.state = 2;
                            this.direction = player.direction;
                            this.setVector(VecDirList[this.direction][0]*12,VecDirList[this.direction][1]*12);
                            this.myImg.roll = 45*this.direction;
                            /*
                        switch (player.direction) {
                            case 0:
                                this.myImg.roll = 0;
                                this.setVector(0,-12);
                                break;
                            case 1:
                                this.myImg.roll = 45;
                                this.setVector(8.4,-8.4);
                                break;
                            case 2:
                                this.myImg.roll = 90;
                                this.setVector(12,0);
                                break;
                            case 3:
                                this.myImg.roll = 135;
                                this.setVector(8.4,8.4);
                                break;
                            case 4:
                                this.myImg.roll = 180;
                                this.setVector(0,12);
                                break;
                            case 5:
                                this.myImg.roll = 225;
                                this.setVector(-8.4,8.4);
                                break;
                            case 6:
                                this.myImg.roll = 270;
                                this.setVector(-12,0);
                                break;
                            case 7:
                                this.myImg.roll = 315;
                                this.setVector(-8.4,-8.4);
                                break;
                            default:
                            this.state = 0;
                        }
                        */
                        //console.log("State 1 is done");
                    } else if (this.state == 2) {
                        //消滅するときの速度
                        const breakSpeed = 5;
                        this.EfMove(ColMap,TILESIZE);
                        this.slowDown();
                        if ((Math.abs(this.vx)**2+Math.abs(this.vy)**2) <= breakSpeed**2 ) this.state = 3;
                        //console.log(`Effect Vec ${[this.vx,this.vy]}`);
                    } else {
                        this.Unactivate()
                        //console.log("State 2 is done. I die.");
                        
                    }
                break;
            case "particle_rock":
                if (!this.initalized) {
                    this.myImg.setImage(img.imgList["NPC_rock_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 16;
                    this.myImg.trimSizeY = 16;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    
                    this.initalized = true;
                }
                this.setGravity(1);
                this.EfMove(ColMap,TILESIZE);

                if ( (this.collisionState & 0b10000) === 0b10000 ) {
                    this.Unactivate();
                }
                break;
            case "particle_snow":
                if (!this.initalized){

                    this.myImg.setImage(img.imgList["NPC_snowEffect_assets"]);
                    this.myImg.trimSizeX = 16;
                    this.myImg.trimSizeY = 16;
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    

                    this.initalized = true;
                }
                this.EfMove(ColMap,TILESIZE);

                if (this.collisionState & 0b10000){
                    this.Unactivate();
                }

                break;
            //素直にグラフィック描いてそれを表示したほうが楽
            case "boss_snow_rightHand":
                if (!this.initalized){
                    this.myImg.setImage(img.imgList["snowBoss_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 160;
                    this.myImg.trimSizeX = 16;
                    this.myImg.trimSizeY = 16;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    this.clearAnimState();
                    this.clearAnimTick();
                    //このオブジェクトのみmemoryプロパティがオブジェクトになる。
                    this.memory = {
                        adx:0,
                        ady:0,
                        adz:0,
                        boss:null,
                        setCorrect(){
                            //console.log(`before:${[this.adx,this.ady]}`);
                            const [vx,vy] = vectorRotation([this.adx,this.ady],this.boss.direction*45);
                            //console.log(`after:${[vx,vy]}`);
                            this.adx = vx + this.boss.px;
                            this.ady = vy + this.boss.py + this.boss.pz/2;
                            this.adz += this.boss.pz - this.boss.sz/8;
                        },
                        animDiv:12,
                    };
                    this.memory.boss = NowBoss;
                    this.animationState = "normal";
                    this.initalized = true;
                }

                //spriteオブジェクト プロパティ
                //this.px
                //this.py
                //this.sx
                //this.sy
                //this.direction

                //console.log([this.memory.adx,this.memory.ady,this.memory.adz,this.memory.boss.direction]);
                
                this.memory.adx = 0;
                this.memory.ady = 0;
                this.memory.adz = 0;

                if (this.memory.boss.BossState == 3) {
                    this.animationState = `throwing-${this.memory.boss.animationFrame}`;
                } else if (this.memory.boss.BossState == "died") {
                    this.animationState = "died";
                } else {
                    this.animationState = "normal";
                }

                switch (this.animationState){
                    case "normal":
                        this.memory.adx = this.memory.boss.sx*0.5;
                        this.memory.ady = this.memory.boss.sy*-0.125;
                        this.memory.setCorrect();
                        //console.log([this.memory.adx,this.memory.ady,this.memory.adz,this.memory.boss.direction]);
                        this.setPos(this.memory.adx,this.memory.ady+16,this.memory.adz);
                        
                        this.myImg.trimStY = 160;
                        
                        break;
                    case "throwing-1":
                    case "throwing-2":
                        this.memory.adx = 4 + this.memory.boss.sx*0.5;
                        this.memory.ady = this.memory.boss.sy*0.25;
                        this.memory.adz = this.memory.boss.sz*-0.125;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 176;
                        
                        break;
                    case "throwing-3":
                        this.memory.adx = 4 + this.memory.boss.sx*0.6;
                        this.memory.ady = this.memory.boss.sy*0.5;
                        this.memory.adz = this.memory.boss.sz*-0.5;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 176;
                        
                        break;
                    case "throwing-4":
                    case "throwing-5":
                    case "throwing-6":
                    case "throwing-7":
                    case "throwing-8":
                        this.memory.adx = 4 + this.memory.boss.sx*0.7;
                        this.memory.ady = this.memory.boss.sy*0.6;
                        this.memory.adz = this.memory.boss.sz*-0.6;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 176;
                        
                        break;
                    case "throwing-9":
                        this.memory.adx = 4 + this.memory.boss.sx*0.5;
                        this.memory.ady = this.memory.boss.sy*-0.3;
                        this.memory.adz = this.memory.boss.sz*-0.4;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 192;
                        
                        break;
                    case "throwing-10":
                    case "throwing-11":
                    case "throwing-12":
                    case "throwing-13":
                    case "throwing-14":
                    case "throwing-15":
                    case "throwing-0":
                        this.memory.adx = 4 + this.memory.boss.sx*0.3;
                        this.memory.ady = this.memory.boss.sy*-0.5;
                        this.memory.adz = this.memory.boss.sz*0.125;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 192;
                        
                        break;
                    case "died":
                        for (let i = 0; i<5; i++){
                            EfM.spawnNPC(
                                this.px,
                                this.py,
                                this.pz,
                                TILESIZE*4/5,
                                TILESIZE*4/5,
                                TILESIZE*4/5,
                                "particle_snow",
                                randFloat(-TILESIZE/3,TILESIZE/3)/2,
                                randFloat(-TILESIZE/3,TILESIZE/3)/2,
                                randFloat(-TILESIZE/2,0)/2
                            );
                        }
                        this.Unactivate();
                        break;
                    case null:
                        console.error("animationState is not initalized");
                        break;
                    case undefined:
                        console.error("animationState is happened an Error!");
                        break;
                    default:
                        console.error(`snowBossRightHand : unkown animationState : ${this.animationState}`);
                        this.animationState = undefined;
                        break;
                    
                }

                if (this.animationState != "died"){
                    this.direction = Math.floor(this.memory.boss.direction/2);
                    this.myImg.trimStX = this.unitGraphicSizeX*this.direction;
                }
                break;
            case "boss_snow_leftHand":
                if (!this.initalized){
                    this.myImg.setImage(img.imgList["snowBoss_assets"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 208;
                    this.myImg.trimSizeX = 16;
                    this.myImg.trimSizeY = 16;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    //このオブジェクトのみmemoryプロパティがオブジェクトになる。
                    this.memory = {
                        adx:0,
                        ady:0,
                        adz:0,
                        boss:null,
                        setCorrect(){
                            [this.adx,this.ady] = vectorRotation([this.adx,this.ady],this.boss.direction*45);
                            this.adx += this.boss.px;
                            this.ady += this.boss.py + this.boss.pz/2;
                            this.adz += this.boss.pz - this.boss.sz/8;
                        },
                        animDiv:11,
                    };
                    this.memory.boss = NowBoss;
                    this.animationState = "normal";
                    this.initalized = true;
                }

                //spriteオブジェクト プロパティ
                //this.px
                //this.py
                //this.sx
                //this.sy
                //this.direction
                
                this.memory.adx = 0;
                this.memory.ady = 0;
                this.memory.adz = 0;

                if (this.memory.boss.BossState == 3) {
                    this.animationState = `throwing-${this.memory.boss.animationFrame}`;
                } else if (this.memory.boss.BossState == "died") {
                    this.animationState = "died";
                } else {
                    this.animationState = "normal";
                }

                switch (this.animationState){
                    case "normal":
                        this.memory.adx = this.memory.boss.sx*-0.5;
                        this.memory.ady = this.memory.boss.sy*-0.125;
                        this.memory.setCorrect();
                        this.setPos(this.memory.adx,this.memory.ady+16,this.memory.adz);
                        
                        this.myImg.trimStY = 208;

                        break;
                    case "throwing-1":
                    case "throwing-2":
                        this.memory.adx = this.memory.boss.sx*-0.4;
                        this.memory.ady = this.memory.boss.sy*-0.3;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 208;

                        break;
                    case "throwing-3":
                        this.memory.adx = this.memory.boss.sx*-0.5;
                        this.memory.ady = this.memory.boss.sy*-0.125;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 208;

                        break;
                    case "throwing-4":
                    case "throwing-5":
                    case "throwing-6":
                    case "throwing-7":
                    case "throwing-8":
                        this.memory.adx = this.memory.boss.sx*-0.3;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 208;

                        break;
                    case "throwing-9":
                        this.memory.adx = this.memory.boss.sx*-0.5;
                        this.memory.ady = this.memory.boss.sy*-0.125;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 208;

                        break;
                    case "throwing-10":
                    case "throwing-11":
                    case "throwing-12":
                    case "throwing-13":
                    case "throwing-14":
                    case "throwing-15":
                    case "throwing-0":
                        this.memory.adx = this.memory.boss.sx*-0.6;
                        this.memory.ady = this.memory.boss.sy*-0.3;
                        this.memory.setCorrect();
                        this.px += fadeIn(this.px,this.memory.adx,this.memory.animDiv);
                        this.py += fadeIn(this.py,this.memory.ady+16,this.memory.animDiv);
                        this.pz += fadeIn(this.pz,this.memory.adz,this.memory.animDiv);
                        
                        this.myImg.trimStY = 208;

                        break;
                    case "died":
                        for (let i = 0; i<5; i++){
                            EfM.spawnNPC(
                                this.px,
                                this.py,
                                this.pz,
                                TILESIZE*4/5,
                                TILESIZE*4/5,
                                TILESIZE*4/5,
                                "particle_snow",
                                randFloat(-TILESIZE/3,TILESIZE/3)/2,
                                randFloat(-TILESIZE/3,TILESIZE/3)/2,
                                randFloat(-TILESIZE/2,0)/2
                            );
                        }
                        this.Unactivate();
                        break;
                    case null:
                        console.error("animationState is not initalized");
                        break;
                    case undefined:
                        console.error("animationState is happened an Error!");
                        break;
                    default:
                        console.error(`snowBossRightHand : unkown animationState : ${this.animationState}`);
                        this.animationState = undefined;
                        break;
                }

                if (this.animationState != "died"){
                    this.direction = Math.floor(mod(this.memory.boss.direction+1,8)/2);
                    this.myImg.trimStX = this.unitGraphicSizeX*this.direction;
                }
                break;
            case "particle_ice":
                if (!this.initalized){

                    this.myImg.setImage(img.imgList["NPC_iceEffect_assets"]);
                    this.myImg.trimSizeX = 16;
                    this.myImg.trimSizeY = 32;
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    

                    this.initalized = true;
                }
                this.EfMove(ColMap,TILESIZE);

                if (this.collisionState & 0b10000){
                    this.Unactivate();
                }

                break;
            case "boss_snow_frozen":
                if (!this.initalized){
                    this.myImg.setImage(img.imgList["snowBoss_assets"]);
                    this.myImg.trimSizeX = 48;
                    this.myImg.trimSizeY = 80;
                    //this.unitGraphicSizeX = this.myImg.trimSizeX;
                    //this.unitGraphicSizeY = this.myImg.trimSizeY;
                    this.myImg.trimStX = 288;
                    this.myImg.trimStY = 80;

                    this.setRenderShadow(true);

                    this.initalized = true;
                }

                /* just do nothing */

                break;
            case "particle_leef":
                this.setCollision(false);
                this.slowDown(6);
                this.vx += randFloat(-2,2);
                this.vy += randFloat(-2,2);
                this.EfMove(ColMap,TILESIZE);
                if (this.pz >= 0){
                    this.Unactivate();
                }
                if (this.vz > 1) this.vz = 2;
                break;
            case "particle_bubble":
                this.setCollision(false);
                this.slowDown(12);
                this.vx += randFloat(-1,1);
                this.vy += randFloat(-1,1);
                this.vz -= 0.25;
                if (this.vz <= -(this.gravity**2)) this.vz = -(this.gravity**2);
                this.pz += this.vz;
                this.EfMove(ColMap,TILESIZE,false);
                if (this.pz < -700){
                    this.Unactivate();
                }
                break;
            case "boss_wood_leef":
                if (this.memory.length < 1){
                    this.memory.unshift(this.sx/NowBoss.sx);
                    this.memory.unshift(this.sy/NowBoss.sy);
                    this.memory.unshift(this.sz/NowBoss.sz);
                    this.memory.unshift(this.pz);
                }
                if (typeof(NowBoss) === "object" ){
                    this.pz = this.memory[0] + NowBoss.pz;
                    this.setSize(
                        NowBoss.sx*this.memory[3],
                        NowBoss.sy*this.memory[2],
                        NowBoss.sz*this.memory[1]
                    );
                } else {
                    this.Unactivate();
                }
                this.fallOK = false;
                //this.pz = NowBoss.pz+showTILESIZE*8;
                break;
            //使用不可（めんどくさい）
            case "died_wood_boss":
                const xDist = player.px-this.px;
                const yDist = player.py-this.py;
                const xSign = Math.sign(xDist);
                const ySign = Math.sign(yDist);
                const xSize = (player.sx + this.sx)/2;
                const ySize = (player.sy + this.sy)/2;
                
                //X,Yどちらも範囲内
                if (Math.abs(xDist) < xSize && Math.abs(yDist) < ySize){
                    
                    player.px -= player.vx
                    player.vx = 0;
                    
                    if (xSign < 0){
                        player.px -= xSize - Math.abs(xDist);
                    } else {
                        player.px += xSize - Math.abs(xDist);
                    }
                    
                    player.py -= player.vy;
                    player.vy = 0;
                    
                    if (ySign < 0){
                        player.py -= ySize - Math.abs(yDist);
                    } else {
                        player.py += ySize - Math.abs(yDist);
                    }
                    
                }
                break;
            case "particle_fruit":
                this.EfMove(ColMap,TILESIZE);

                if (this.collisionState & 0b10000){
                    this.Unactivate();
                }

                break;
            case "WarpHole":
                
                if (!this.initalized) {
                    this.myImg.setImage(img.imgList["gate"]);
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    this.myImg.trimSizeX = 64;
                    this.myImg.trimSizeY = 64;
                    this.unitGraphicSizeX = this.myImg.trimSizeX;
                    this.unitGraphicSizeY = this.myImg.trimSizeY;
                    
                    this.initalized = true;
                }
                
                const myStage = this.memory/10;
                //プレイヤーの距離に応じて透明度を設定
                const dist = -this.sx + ((player.px-this.px)**2+(player.py-this.py)**2)**0.5;
                const alpha = Math.ceil( 255 / Math.max(1, Math.min(255,2*(dist / (this.sx)) ) ) );

                //npc.memory = [ <ステージ名> , <注釈> , <遊べるかどうか> ]
                
                const canGo = this.memory[2];

                //"Ef:WarpHole,<インデックス値>"として、{ [テキスト] , [ワールドx座標] , [ワールドy座標] , [RGBAカラー]}のフォーマットでリクエストをスタックする。
                textRenderRequestList[`Ef:${this.type},${this.memory[0]},1`] = [this.memory[0], this.px-TextSize*4.5, this.py+this.sy, [255,255,255,alpha]];
                textRenderRequestList[`Ef:${this.type},${this.memory[0]},2`] = [this.memory[1], this.px-TextSize*(this.memory[1].length*0.6), this.py+this.sy+TextSize, [255,0,0,alpha]];
                
                if ((DebugMode || canGo)) {
                    this.grayscaleRatio = 0.0;
                } else {
                    this.grayscaleRatio = 1.0;
                }

                if ((DebugMode || canGo) && this.hitCheck(
                    player.px,
                    player.py,
                    player.pz,
                    player.sx/2,
                    player.sy/2,
                    player.sz/2
                )){
                    //stageChangeRequest = [`Map_${myStage}`,[1,1,1,254],[0,0,6,-6]];
                    sendSCRequest([this.memory[3],[1,1,254,1],[0,0,-3,3]]);
                }

                /*

                //ラストステージ以外なら
                if (myStage != 5){
                    
                    //遊べるステージか？
                    const canGo = enableGoStageList[myStage-1];

                    //"Ef:WarpHole,<インデックス値>"として、{ [テキスト] , [ワールドx座標] , [ワールドy座標] , [RGBAカラー]}のフォーマットでリクエストをスタックする。
                    textRenderRequestList[`Ef:${this.type},${idx},1`] = [`${myStage}ステージ入口`, this.px-TextSize*4.5, this.py+this.sy, [255,255,255,alpha]];
                    textRenderRequestList[`Ef:${this.type},${idx},2`] = [mapDescriptionList[`Map_${myStage}`], this.px-TextSize*(mapDescriptionList[`Map_${myStage}`].length*0.6), this.py+this.sy+TextSize, [255,0,0,alpha]];
                    
                    if (canGo != 1) {
                        this.grayscaleRatio = 1.0;
                    } else {
                        this.grayscaleRatio = 0.0;
                    }

                    if (canGo == 1 && this.hitCheck(
                        player.px,
                        player.py,
                        player.pz,
                        player.sx/2,
                        player.sy/2,
                        player.sz/2
                    )){
                        //stageChangeRequest = [`Map_${myStage}`,[1,1,1,254],[0,0,6,-6]];
                        sendSCRequest([`Map_${myStage}`,[1,1,254,1],[0,0,-3,3]]);
                    }
                } else {
                    const canGo = enableGoStageList[4];

                    if (canGo != 1) {
                        this.grayscaleRatio = 1.0;
                    } else {
                        this.grayscaleRatio = 0.0;
                    }

                    textRenderRequestList[`Ef:${this.type},${idx},1`] = [`ラスボスステージ入口`, this.px-TextSize*7, this.py+this.sy, [255,255,255,alpha]];
                    textRenderRequestList[`Ef:${this.type},${idx},2`] = [mapDescriptionList[`final`], this.px-TextSize*(mapDescriptionList[`final`].length*0.6), this.py+this.sy+TextSize, [255,0,0,alpha]];
                    if (canGo != 1){
                        
                    }
                    if (canGo == 1 && this.hitCheck(
                        player.px,
                        player.py,
                        player.pz,
                        player.sx/2,
                        player.sy/2,
                        player.sz/2
                    )){
                        //stageChangeRequest = [`Map_${myStage}`,[1,1,1,254],[0,0,6,-6]];
                        sendSCRequest([`final`,[1,1,254,1],[0,0,-3,3]]);
                    }
                }
                //renderText(`${this.memory/10}ステージ`,this.px-TextSize*4,this.py-this.sy);
                */
            
                break;
            case "test":
                
                //説明用の何も影響しないスプライト

                this.grayscaleRatio = 1.0;
                
                this.sx = TILESIZE;
                this.sy = TILESIZE;
                this.sz = TILESIZE;

                //"Ef:WarpHole,<インデックス値>"として、{ [テキスト] , [ワールドx座標] , [ワールドy座標] , [RGBAカラー]}のフォーマットでリクエストをスタックする。
                textRenderRequestList[`Ef:${this.type},${idx},1`] = ["まだグラフィック全然がありません！！", this.px-TextSize*12, this.py+this.sy, [224,128,128,255]];
                textRenderRequestList[`Ef:${this.type},${idx},2`] = ["そのため、足りないところは「NULL」とおいています！！", this.px-TextSize*17, this.py+(this.sy*1.5), [224,128,128,255]];
                        
                break;
            default:
                this.Unactivate();
                console.error(`Error : Undefined Enemy's property "type": "${this.type}"`)
        }


    }

}

//要作成
export class Healer extends sprite {
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     */
    constructor(px,py,sx,sy,sz){
        super(px,py,sx,sy,sz,"healer",1,1);
        this.active = false;
        this.swordHitF = false;
        this.myImg = new imgData(img.imgList["null"]);
        this.myImg.trimStX = 0;
        this.myImg.trimStY = 0;
        this.myImg.trimSizeX = 32;
        this.myImg.trimSizeY = 32;
        this.unitGraphicSizeX = 0;
        this.unitGraphicSizeY = 0;
        this.initalized = false;
    }

    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} pz ポジションｚ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {Number} vx ベクトルX
     * @param {Number} vy ベクトルY
     * @param {Number} vz ベクトルZ
     */
    activate(px,py,pz,vx = 0,vy = 0,vz = randInt(-7,-9)){
        
        this.active = true;
        
        this.px = px;
        this.py = py;
        this.pz = pz-1;
        this.setSize(TILESIZE/2,TILESIZE/2,TILESIZE/2);
        this.speedLim = false;
        /*
        this.sx = sx;
        this.sy = sy;
        this.sz = sz;
        */
        
        this.visualPX = 0;
        this.visualPY = 0;
        this.gravity = 1.125;
        this.waterGravity = this.gravity*0.75;
        
        this.MaxStamina = 1;
        this.stamina = 1;
        this.Speed = player.Speed*2;
        this.animationFrame = 0;
        this.animationState = 0;
        this.state = 0;
        this.collisionFlag = 1;
        //U D L R
        this.collisionState = 0;
        this.vx = vx;
        this.vy = vy;
        this.vz = vz;
        this.nonDamage = false;
        this.initalized = false;

        this.inWater = false;

        this.grayscaleRatio = 0.0;

        this.stop = false;
        this.showflag = true;
        this.direction = 0;
        this.renderShadow = true;

    }
    Unactivate(){
        this.active = false;
    }
    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     */
    HlMove(ColMap,TILESIZE,fallOK = true){
        if (!this.initalized) {
            this.initalized = true;
            this.speedLim = true;
        }
        
        //this.slowDown(16);

        let [vx,vy] = [this.vx,this.vy];

        if (this.pz >= 0){

            [vx,vy] = [player.px-this.px,player.py-this.py];

            const dist = Math.hypot(this.vx,this.vy);

            //const scale = Math.min(Math.min(TILESIZE/3,Math.max(0.5,1/dist)),dist);
            const scale = Math.min(TILESIZE/2,Math.max(0.5,10/dist));
            [vx,vy] = vectorNormalizer(vx,vy);
            vx = vx*scale;
            vy = vy*scale;

            //console.log([vx,vy,this.vz]);

        }

        this.setVectorNoLimit(vx,vy,this.vz,true,16);

        this.move(ColMap,TILESIZE);

        if (this.hitCheck(
            player.px,
            player.py,
            player.pz,
            player.sx,
            player.sy,
            player.sz
        )){

            player.heal(0.5);
            player.soundPlay(
                "pla_healing",
                "healing",
                SEvolume/100
            );
            this.Unactivate();

        }
        
    }
}

export class Boss extends Enemy {
    /**
     * @param {Number} px ポジションｘ
     * @param {Number} py ポジションｙ　
     * @param {Number} sx サイズｘ
     * @param {Number} sy サイズｙ
     * @param {Number} sz サイズｚ
     * @param {String} type ボスのタイプ
     * @param {Number} MHP マックスＨＰ（デフォルトは１００）
     * @param {Number} HP 名の通りＨＰ（デフォルトはMHP）
     */
    constructor(px,py,sx,sy,sz,type,MHP = 100,HP = MHP){
        super(px,py,sx,sy,sz,type,MHP,HP,true);
        this.maxInvincibleTime = 30;
        this.defaultSX = this.sx;
        this.defaultSY = this.sy;
        this.defaultSZ = this.sz;
        this.allive = true;
        this.fallOK = true;
        //waitメソッド用の変数
        this.waitFrameC = 0;
        this.waitFinished = true;
        this.BossState = 0;
        this.lastBossState = 0;
        this.BossMemory = {};
        this.giveDamage = true;
        this.unitGraphicSizeX = 0;
        this.unitGraphicSizeY = 0;

        this.doNkockBack = true;
        this.doSlipDamage = false;
        this.playerHurtPoint = 1;

        //リクエストを保存しておく。達成したら消去。
        //{ targetFrame:[tf] , nowFrame[nf] , bool:[b] , uy:[u] , dy:[d]}で保存する。
        this.asyncVibRequest = [];
        //forループ的な使い方を想定
        this.forList = {
            "i" : 0,
            "j" : 0,
            "ix" : 0,
            "iy" : 0
        };
        this.BossAnimation = false;
    }

    clearForList(){
        this.forList = {
            "i" : 0,
            "j" : 0,
            "ix" : 0,
            "iy" : 0
        };
    }
    clearMemory(){
        this.BossMemory = {};
    }
    /**
     * 現在のフレームカウント値を0にする
     */
    waitFrameReset(){
        this.waitFrameC = 0;
        this.waitFinished = false;
    }
    /**
     * Frameで設定した分が経過したら1を返す。
     * @param {Number} Frame 測定したいフレーム数
     * @returns {Boolean} 設定したフレームが経過したかどうか
     */
    waitFrame(Frame = 0){
        //もしフレームのリセットをかけていなかったらリセットする。
        if (this.waitFinished) this.waitFrameReset();
        if (this.waitFrameC <= Frame) {
            this.waitFrameC++;
            this.waitFinished = false;
            return 0;
        } else {
            this.waitFinished = true;
            return 1;
        }
    }
    /**
     * ブリモーション。ただずらすだけ
     * @param {Number} UY 上方向
     * @param {Number} DY 下方向
     */
    vibrate(UY,DY = UY){
        
        //ブリモーション
        if (fpsFrameCount%3 == 0){
            this.fallOK = false;
            if (this.visualPY > 0){
                this.visualPY = UY*VisualDeltaVector*2;
            } else {
                this.visualPY = DY*VisualDeltaVector*2;
            }
        }
        /*
        //ブリモーション
        if (fpsFrameCount%2 == 0){
            this.fallOK = false;
            if (this.pz > 0){
                this.pz = UY*VisualDeltaVector;
            } else {
                this.pz = DY*VisualDeltaVector;
            }
        }
        */
    }
    vibrateAsync(UY,DY,didD){
        if (fpsFrameCount%3 == 0){
            if (didD){
                this.visualPY += UY*VisualDeltaVector*2;
            } else {
                this.visualPY += DY*VisualDeltaVector*2;
            }
        }
    }

    //非同期振動処理
    doAsyncVibrateRequest(){

        this.asyncVibRequest.forEach( (item) => {
            
            //item = {nf:nowFrame , tf:targetFrame , bool:isEnded , uy:VibScaleUp , dy:VibScaleDown};

            item.nf++;
            if (item.nf > item.tf){
                item.bool = true;
                item.func?.();
            } else {
                item.didDown = !item.didDown;
                this.vibrateAsync(item.uy,item.dy,item.didDown);
            }
            
        });

        this.asyncVibRequest = this.asyncVibRequest.filter( (item) => item.bool == false);

    }
    /**非同期振動処理のリクエスト送信
     * @param {Number} frame 待機フレーム数
     * @param {Number} UY 上方ゆれ
     * @param {Number} DY 下方ゆれ
     * @param {Function} callback コールバック（割り込み）
     */
    sendVibrateRequest(frame,UY,DY = UY,callback = null){

        this.asyncVibRequest.push(
            {
                tf : frame,
                nf : 0,
                bool : false,
                uy : UY,
                dy : DY,
                didDown : false,
                func:callback
            }
        );

    }

    BossInit(){
        
        
        this.clearForList();
        this.clearMemory();
        this.clearAnimState();
        this.clearAnimTick();
        this.hp = this.MaxHp;
        isNowBossAnimation = true;

        switch(this.type){
            case "Rock":
                this.myImg.setImage(img.imgList["rockBoss_assets"]);
                this.myImg.trimStX = 80;
                this.myImg.trimStY = 0;
                this.myImg.trimSizeX = 80;
                this.myImg.trimSizeY = 48;
                this.unitGraphicSizeX = this.myImg.trimSizeX;
                this.unitGraphicSizeY = this.myImg.trimSizeY;
                break;
            case "Snow":
                this.myImg.setImage(img.imgList["snowBoss_assets"]);
                this.myImg.trimStX = 0;
                this.myImg.trimStY = 0;
                this.myImg.trimSizeX = 48;
                this.myImg.trimSizeY = 80;
                this.unitGraphicSizeX = this.myImg.trimSizeX;
                this.unitGraphicSizeY = this.myImg.trimSizeY;
                break;
            case "final":

                this.BossMemory.sharedValue = {};
                this.BossMemory.sharedValue.px = this.px;
                this.BossMemory.sharedValue.py = this.py;
                this.BossMemory.sharedValue.pz = this.pz;
                this.BossMemory.sharedValue.active = false;
                this.BossMemory.sharedValue.delete = false;
                this.BossMemory.sharedValue.halfOut = false;

                
                break;
            default:
                console.error(`BossInit : Boss Type error : unknown type ${this.type}`);
                
                break;
        }
        //this.BossState++;
    }
    
    takehurt(di,tx,ty,slip = false,nkockBack = false){
        if (!this.nonDamage && !this.invincible){
            this.lastBossState = this.BossState;
            this.damage(nowStatus.AP,0,0,slip,nkockBack);
            this.BossState = "damage";
            this.myAudioHandlers.damage = SEM.play(
                "boss_damaged",{
                volume : SEvolume/100,
                pan : 0.0,
                loop : false
            });
        }
    }

    /**
     * @param {Array} ColMap コリジョンマップ
     * @param {Number} TILESIZE 1タイル当たりのピクセル数
     */
    BossAction(ColMap,TILESIZE){

        this.visualPX = 0;
        this.visualPY = 0;

        this.giveDamage = true;
        let moveOK = true;
        this.fallOK = false;
        let noDamageMotion = false;

        //死ぬときはthis.alliveをfalseにすると勝手に処理してくれるよ

        //各分岐
        if (this.type == "Rock"){
            this.nonDamage = true;
            switch (this.BossState) {
                //初期化
                case 0:
                    this.setPos(this.px,this.py,-360);
                    this.BossInit();
                    this.animationState = "waiting";
                    this.BossState++;
                    //ぶつかった回数メモリ
                    this.forList["j"] = 0;
                    //汎用メモリ
                    this.forList["i"] = 0;
                    //ダメージ回数
                    this.BossMemory["damageCount"] = 0;
                    this.BossMemory["wallDist"] = 0;
                    this.BossMemory["lastWallDist"] = 0;
                    break;
                //落下
                case 1:
                    this.animationState = "waiting";
                    this.fallOK = true;
                    if (this.collisionState && 0b10000 == 0b10000) {
                        this.BossState++;
                    }
                    break;
                //落下衝撃
                case 2:
                    this.animationState = "waiting";
                    //forループの代替案
                    if ( this.forList["i"]<30 ) {
                        screenSetOffsetRand(6,6);
                    } else if (this.forList["i"]<60) {
                        screenSetOffsetRand(2,2);
                    } else {
                        screenSetOffset(0,0)
                    }
                    if (this.forList["i"]>120) {
                        this.BossState++;
                    }
                    this.forList["i"]++;
                    break;
                //アニメーション終了
                case 3:
                    this.animationState = "waiting";
                    //isNowBossAnimation = false;
                    setIsNowBossAnimationF(false);
                    this.waitFrameReset();
                    this.BossState++;
                    //this.BossState = 8;
                    break;
                //謎待機＆いろいろ初期化
                case 4:
                    this.animationState = "waiting";
                    //this.nonDamage = false;
                    if (this.waitFrame(60)){
                        this.BossState++;
                    } else if (this.waitFrameC == 1) {
                        //攻撃する回数
                        this.BossMemory["attackNum"] = randInt(2,6);
                        //ぶつかった回数メモリ
                        this.forList["j"] = 0;
                        //汎用メモリ
                        this.forList["i"] = 0;
                        //ダメージ回数
                        this.BossMemory["damageCount"] = 0;
                        this.BossMemory["wallDist"] = 0;
                        this.BossMemory["lastWallDist"] = 0;
                        console.log(this.BossMemory);
                    }
                    break;
                //ブリつけ中＆突進方向の決定
                case 5:
                    this.animationState = "waiting";
                    if (this.forList["i"] < 120){
                        this.vibrate(-1,2);
                        this.forList["i"]++;
                    } else {
                        let distance = ((player.px - this.px)**2+(player.py - this.py)**2)**0.5;
                        if (distance <= 0) {
                            this.BossMemory["tarX"] = Math.random();
                            this.BossMemory["tarY"] = Math.random();
                        }/* else if ((this.BossMemory["wallDist"] - this.BossMemory["lastWallDist"]) <= 5) {
                            this.BossMemory["tarX"] = -1*(player.px - this.px)/distance;
                            this.BossMemory["tarY"] = -1*(player.py - this.py)/distance;
                        } */else {
                            this.BossMemory["tarX"] = (player.px - this.px)/distance;
                            this.BossMemory["tarY"] = (player.py - this.py)/distance;
                        }
                        //突進スピード
                        this.BossState++;
                        
                        this.soundPlay(
                            "npc_stoneMoving",
                            "moving",
                            SEvolume/100,
                            null,
                            true
                        );

                        this.BossMemory["MultSpeed"] = 4;
                        this.BossMemory["lastWallDist"] = this.BossMemory["wallDist"];
                        //console.log([this.BossMemory["tarX"],this.BossMemory["tarY"]]);
                    }
                    break;
                //突進じゃぁ
                case 6:
                    this.animationState = "running";
                    if ((this.collisionState & 0b01111) < 1){
                        this.setVector(
                            this.BossMemory["tarX"]*this.BossMemory["MultSpeed"],
                            this.BossMemory["tarY"]*this.BossMemory["MultSpeed"]
                        );
                        if (this.waitFrame(2)){
                            if (this.vx > 0) {
                                this.animationFrame--;
                            } else {
                                this.animationFrame++;
                            }
                            this.animationFrame = mod(this.animationFrame,8);
                        }
                        this.BossMemory["wallDist"]++;
                        this.setSoundPan("moving");
                    } else {

                        this.soundStop("moving");

                        this.soundPlay(
                            "rockBossCollied",
                            "Collied",
                            SEvolume/200,
                            null
                        );

                        for (let i = 0; i<6+Math.round(Math.random()*8); i++){
                            let npcVX = 0;
                            let npcVY = 0;
                            let spX = this.px;
                            let spY = this.py;
                            if ((this.collisionState & 0b01100) == 0b1000) {
                                spY -= this.sy/2+2
                                npcVY = 1;
                            } else if ((this.collisionState & 0b01100) == 0b0100) {
                                spY += this.sy/2-2
                                npcVY = -1;
                            } else {
                                npcVY = Math.sign(Math.random()-0.5);
                            }
                            if ((this.collisionState & 0b00011) == 0b0010) {
                                spX -= this.sx/2+2
                                npcVX = 1;
                            } else if ((this.collisionState & 0b00011) == 0b0001) {
                                spX += this.sx/2-2
                                npcVX = -1;
                            } else {
                                npcVX = Math.sign(Math.random()-0.5);
                            }
                            let StspX = this.px + npcVX*(TILESIZE/2);
                            let StspY = this.py + npcVY*(TILESIZE/2);
                            npcVX *= Math.ceil((randFloat(3,4.5)));
                            npcVY *= Math.ceil((randFloat(3,4.5)));
                            //console.log([npcVX,npcVY]);
                            
                            if (i % 3 == 0) {
                                EnM.spawnNPC(
                                    StspX,
                                    StspY,
                                    0,
                                    TILESIZE,
                                    TILESIZE,
                                    TILESIZE,
                                    "stone",
                                    npcVX/(2-Math.random()),
                                    npcVY/(2-Math.random()),
                                    -8+(Math.random()*-7),
                                    [npcVX/(2-Math.random()),npcVY/(2-Math.random())]
                                );
                            } else {
                                EnM.spawnNPC(
                                    spX,
                                    spY,
                                    0,
                                    TILESIZE/2,
                                    TILESIZE/2,
                                    TILESIZE/2,
                                    "rocks",
                                    npcVX,
                                    npcVY,
                                    -8+(Math.random()*-7)
                                );
                            }
                        }
                        //ぶつかった回数のインクリメント
                        this.forList["j"]++;
                        this.forList["i"] = 0;
                        this.BossState++;
                    }
                    break;
                //壁にゲキトツ
                case 7:
                    this.animationState = "weekPoint";
                    this.nonDamage = false;
                    this.setVector(0,0,0);
                    if (this.forList["i"] < 30){
                        screenSetOffsetRand(5,5);
                        this.vibrate(-1,2);
                    } else {
                        screenSetOffsetRand(2,2);
                    }
                    if (this.forList["i"] > 59){
                        if (this.forList["j"] < this.BossMemory["attackNum"]){
                            this.BossState = 5;
                        } else {
                            if (randInt(0,1) > 0){
                                console.log("Body Press!");
                                //飛び上がり
                                this.BossState = 8;
                                this.forList["i"] = 0;
                                break;
                            } else {
                                console.log("roll Attack!");
                                //高速回転
                                if (
                                    //左の空きチェック
                                    hitWallCheck(
                                        ColMap,
                                        TILESIZE,
                                        this.px-(this.sx/2),
                                        this.py,
                                        this.sx,
                                        this.sy
                                    ) && 
                                    //右の空きチェック
                                    hitWallCheck(
                                        ColMap,
                                        TILESIZE,
                                        this.px+(this.sx/2),
                                        this.py,
                                        this.sx,
                                        this.sy
                                    ) && 
                                    //下の空きチェック
                                    hitWallCheck(
                                        ColMap,
                                        TILESIZE,
                                        this.px,
                                        this.py+(this.sy/2),
                                        this.sx,
                                        this.sy
                                    ) && 
                                    //上の空きチェック
                                    hitWallCheck(
                                        ColMap,
                                        TILESIZE,
                                        this.px,
                                        this.py-(this.sy/2),
                                        this.sx,
                                        this.sy
                                    )
                                ) {
                                    this.BossState = 11;
                                } else {
                                    this.BossState = 8;
                                }
                                this.forList["i"] = 0;
                                break;
                            }
                            
                        }
                    }
                    this.forList["i"]++;
                    break;
                //上方へと飛び上がる（case 8 ～ case 10）
                case 8:
                    this.animationState = "waiting";
                    if (this.forList["i"] < 30) {
                        this.vibrate(-1,2);
                    } else {
                        if (this.pz < -1024){
                            this.showflag = false;
                            this.BossState++;
                            this.forList["i"] = 0;
                            break;
                        } else {
                            this.pz -= 24
                        }

                    }
                    this.forList["i"]++;
                    break;
                //落下～振動
                case 9:
                    this.animationState = "waiting";
                    console.log(this.forList.i);
                    if (this.pz < 0) {
                        if (this.pz > -600) {
                            this.showflag = true;
                            this.setPos(this.px,this.py,this.pz+10);
                        } else {
                            this.setPos(player.px,player.py,this.pz+5);
                        }
                    } else {
                        this.pz = 0;
                        let [tpx,tpy] = [0,0];
                        if (this.forList["i"] == 0) {
                            
                            this.soundPlay(
                                "rockBossBreak",
                                `earthquake`,
                                SEvolume/200,
                                null
                            );

                        } else if (this.forList["i"] < 3+((this.hp <= this.MaxHp/2)*2)) {
                            [tpx,tpy] = [
                                    randFloat(player.px-(TILESIZE*8),player.px+(TILESIZE*8)),
                                    randFloat(player.py-(TILESIZE*8),player.py+(TILESIZE*8))
                                ]
                            while (
                                    hitWallCheck(ColMap,TILESIZE,tpx,tpy,TILESIZE*1.5,TILESIZE*1.5) || 
                                    (
                                        Math.abs(this.px+this.sx)*2 < Math.abs(tpx-this.px) && 
                                        Math.abs(this.py+this.sy)*2 < Math.abs(tpy-this.py)
                                    )
                                ){
                                [tpx,tpy] = [
                                        randFloat(player.px-(TILESIZE*8),player.px+(TILESIZE*8)),
                                        randFloat(player.py-(TILESIZE*8),player.py+(TILESIZE*8))
                                    ]
                            }
                            EnM.spawnNPC(
                                tpx,
                                tpy,
                                -600,
                                TILESIZE*2,
                                TILESIZE,
                                TILESIZE*2,
                                "fallRock"
                            );
                        } else
                        if (this.forList["i"] < 22){
                            screenSetOffsetRand(8,8);
                        } else
                        if (this.forList["i"] < 45){
                            screenSetOffsetRand(6,6);
                        } else
                        if (this.forList["i"] < 75){
                            screenSetOffsetRand(3,3);
                        } else {
                            if (hitWallCheck(ColMap,TILESIZE,this.px,this.py,this.sx,this.sy)){
                                //飛び上がり
                                this.BossState = 8;
                                this.forList["i"] = 0;
                            } else {
                                this.BossState++;
                            }
                            this.forList["i"] = 0;
                        }
                        this.forList["i"]++;
                    }
                    break;
                //スタン、case4（いろいろ初期化）へ
                case 10:
                    this.animationState = "weekPoint";
                    this.nonDamage = false;
                    this.setVector(0,0,0);
                    if (this.forList["i"]<260){
                        if (this.forList["i"]<300){
                            if ((this.forList["i"]%30) >= 15){
                                this.pz = 3*VisualDeltaVector;
                            } else {
                                this.pz = 0;
                            }
                        }
                    } else {
                        this.BossState = 4;
                    }
                    this.forList["i"]++;
                    break;
                //高速回転（case 11 ～ case 13 ）ブリをかける
                case 11:
                    this.animationState = "waiting";
                    if (this.forList["i"] > 30) {
                        this.vibrate(-1,2);
                        this.animationState = "running";
                        if (this.forList["i"] > 60) {

                            //高速回転アニメーション

                            if (this.forList["i"] > 90) {
                                let distance = ((player.px - this.px)**2+(player.py - this.py)**2)**0.5;
                                if (distance <= 0) {
                                    this.vx = Math.random();
                                    this.vy = Math.random();
                                } else {
                                    this.vx = (player.px - this.px)/distance;
                                    this.vy = (player.py - this.py)/distance;
                                }
                                this.vx *= 4
                                this.vy *= 4
                                this.BossState++;
                                this.forList["i"] = 0;
                            }
                        }
                        if (this.waitFrame(2)){
                            if (this.vx > 0) {
                                this.animationFrame--;
                            } else {
                                this.animationFrame++;
                            }
                            this.animationFrame = mod(this.animationFrame,8);
                        }
                    }
                    this.forList["i"]++;
                    break;
                //じんわり追いかける
                case 12:
                    this.animationState = "waiting";
                    if ((this.collisionState & 0b01111) < 1){
                        this.animationState = "running";
                        
                        //右を向いている度合い
                        let Rightness = 0;
                        //正面を向いている度合い
                        let Frontness = 0;
                        //ボスからプレイヤーへのびるベクトル[=>PB]
                        let VecPB = [player.px-this.px,player.py-this.py];
                        //90度右へ回転させた移動ベクトル
                        let RightVec = [this.vy,-1*this.vx];
                        //
                        let degree = 2;
                        let sin = Math.sin(radians(degree));
                        let cos = Math.cos(radians(degree));

                        //ベクトル[=>PB]と自身の移動ベクトルの内積
                        Frontness = dotProduct(VecPB,[this.vx,this.vy]);
                        //ベクトル[=>PB]と自身の移動ベクトルを右へ垂直に回転させたものの内積
                        Rightness = dotProduct(VecPB,RightVec);

                        //自身の移動ベクトルに回転行列をかける
                        if (Rightness >= 0) {
                            //回転行列そのまま
                            let tempVX = this.vx;
                            this.vx = this.vy*sin+this.vx*cos;
                            this.vy = this.vy*cos+tempVX*-1*sin;
                        } else {
                            //回転行列をちょっとかえる
                            let tempVX = this.vx;
                            this.vx = this.vy*-1*sin+this.vx*cos;
                            this.vy = this.vy*cos+tempVX*sin;
                        }

                    } else {
                        this.setVector(0,0,0);
                        //ゲキトツ処理
                        for (let i = 0; i<6+Math.round(Math.random()*8); i++){
                            let npcVX = 0;
                            let npcVY = 0;
                            let spX = this.px;
                            let spY = this.py;
                            if ((this.collisionState & 0b01100) == 0b1000) {
                                spY -= this.sy/2+2
                                npcVY = 1;
                            } else if ((this.collisionState & 0b01100) == 0b0100) {
                                spY += this.sy/2-2
                                npcVY = -1;
                            } else {
                                npcVY = Math.sign(Math.random()-0.5);
                            }
                            if ((this.collisionState & 0b00011) == 0b0010) {
                                spX -= this.sx/2+2
                                npcVX = 1;
                            } else if ((this.collisionState & 0b00011) == 0b0001) {
                                spX += this.sx/2-2
                                npcVX = -1;
                            } else {
                                npcVX = Math.sign(Math.random()-0.5);
                            }
                            npcVX *= Math.ceil((randFloat(3,4.5)));
                            npcVY *= Math.ceil((randFloat(3,4.5)));
                            console.log([npcVX,npcVY]);
                            EnM.spawnNPC(
                                spX,
                                spY,
                                0,
                                TILESIZE/2,
                                TILESIZE/2,
                                TILESIZE/2,
                                "rocks",
                                npcVX,
                                npcVY,
                                -8+(Math.random()*-7)
                            );
                        }
                        //ぶつかった回数のインクリメント
                        this.forList["j"]++;
                        this.forList["i"] = 0;
                        this.setVector(-this.vx,-this.vy);
                        this.BossState++;
                    }
                    break;
                //ゲキトツモーション
                case 13:
                    this.animationState = "weekPoint";
                    this.setVector(0,0,0,true,8);
                    this.nonDamage = false;
                    if (this.forList["i"]<360){
                        this.pz = 0;
                        if (this.forList["i"] < 22){
                            screenSetOffsetRand(8,8);
                        } else if (this.forList["i"] < 45){
                            screenSetOffsetRand(6,6);
                        } else if (this.forList["i"] < 75){
                            screenSetOffsetRand(3,3);
                        } else if (this.forList["i"] < 375){
                            if ((this.forList["i"]%30) >= 15){
                                this.pz = 3;
                            } else {
                                this.pz = 0;
                            }
                        }
                    } else {
                        this.BossState = 4;
                    }
                    this.forList["i"]++;
                    break;
                //ダメージ（ノーモーション）
                case "damage":
                    this.animationState = "angry";
                    this.BossMemory["damageCount"]++;
                    console.log(this.BossMemory["damageCount"]);
                    if (
                        this.BossMemory["damageCount"]%
                        (2 - (this.hp < this.MaxHp/2)) == 0)
                        {
                            //console.log("go attack");
                            this.BossState = 4;
                    } else {
                        //console.log("go last");
                        this.BossState = this.lastBossState;

                    }
                    break;
                //死モーション
                case "died":
                    this.animationState = "angry";
                    this.vibrate(-2,2);
                    if (!(Object.hasOwn(this.BossMemory,"soundIdx"))) this.BossMemory.soundIdx = 0;
                    if (!(Object.hasOwn(this.forList,"breakSecC"))) this.forList.breakSecC = 0;
                    if (this.waitFrame(420)){
                        renderCamera.setVibCamera(-8,8,80);
                        this.allive = false;
                        for (let i = 0; i<16; i++){
                            EfM.spawnNPC(
                                this.px,
                                this.py,
                                0,
                                TILESIZE*randFloat(0.25,0.75),
                                TILESIZE*randFloat(0.25,0.75),
                                TILESIZE*randFloat(0.25,0.75),
                                "particle_rock",
                                randFloat(-6,6),
                                randFloat(-6,6),
                                randFloat(-3,-8)*2
                            );
                        }
                        this.soundPlay(
                            "rockBossBreak",
                            "died",
                            SEvolume/100
                        )
                    } else {
                        this.forList.breakSecC++;
                    }
                    //おおよそ1.2秒
                    if (this.forList.breakSecC >= 80){
                        this.forList.breakSecC = 0;
                        this.soundPlay(
                            "rockBossBreaking",
                            `rockBossBreaking-${this.BossMemory.soundIdx}`,
                            SEvolume/100
                        );
                    }
                    if (this.waitFrameC > 60) {
                        if (this.waitFrameC%3 == 0){
                            EfM.spawnNPC(
                                this.px,
                                this.py,
                                0,
                                TILESIZE*randFloat(0.25,0.75),
                                TILESIZE*randFloat(0.25,0.75),
                                TILESIZE*randFloat(0.25,0.75),
                                "particle_rock",
                                randFloat(-3,3)*3,
                                randFloat(-3,3)*3,
                                randFloat(-2,-4)*3
                            )
                        }
                    }
                    break;
                //異常終了
                default:
                    console.error(`Error BossSate is : ${this.BossState} Unkown State `);
                    this.BossState = 0;
                    this.clearForList();
                    this.clearMemory();
                    this.setVector(0,0,0);
                    break;
            }

            switch (this.animationState){
                case "waiting":
                    this.myImg.trimStX = this.unitGraphicSizeX;
                    this.myImg.trimStY = 0;
                    break;
                case "running":
                    this.myImg.trimStX = this.unitGraphicSizeX;
                    this.myImg.trimStY = this.animationFrame*this.unitGraphicSizeY;
                    break;
                case "weekPoint":
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = 0;
                    break;
                case "angry":
                    this.myImg.trimStX = this.unitGraphicSizeX*2;
                    this.myImg.trimStY = 0;
                    break;
                default:
                    console.error(`unknown animationState : ${this.animationState}`);
            }
            if (this.animationState == "waiting"){
            } else if (this.animationState == "running"){
            }

        } else if (this.type == "Snow"){
            this.nonDamage = true;
            
            let autoDirSet = true;

            switch (this.BossState) {
                //初期化
                case 0:
                    this.BossInit();
                    this.BossState++;
                    console.log("Snow Boss Init end");
                    EfM.spawnNPC(
                        this.px,
                        this.py,
                        this.pz,
                        TILESIZE/2,
                        TILESIZE/2,
                        TILESIZE/2,
                        "boss_snow_rightHand"
                    );
                    EfM.spawnNPC(
                        this.px,
                        this.py,
                        this.pz,
                        TILESIZE/2,
                        TILESIZE/2,
                        TILESIZE/2,
                        "boss_snow_leftHand"
                    );
                    break;
                //登場アニメーション
                case 1:
                    console.log("Snow Boss Animation");
                    this.BossState = 4;
                    break;
                //アニメーション終了
                case 2:
                    console.log("Snow Boss Animation end");
                    this.BossState++;
                    this.waitFrameReset();
                    this.animationFrame = 0;
                    this.BossMemory["throwCounter"] = 20 - ((this.hp <= this.MaxHp/2)*5);
                    break;
                //通常モーション
                case 3:
                    this.nonDamage = false;
                    /*
                    //氷でのダメージ
                    const tNPC = EnM.spriteList.find(npc => npc.type == "friendly_ice");
                    if (typeof(tNPC) == "object") {
                        if (this.hitCheck(
                                tNPC.px,
                                tNPC.py,
                                tNPC.pz,
                                tNPC.sx,
                                tNPC.sy,
                                tNPC.sz
                                ) && !this.nonDamage) {
                                this.damage(nowStatus.AP,false,false);
                                this.lastBossState = this.BossState;
                                this.BossState = "damage";
                                
                            }
                    } else {
                        for (let i = 0; i<tNPC.length; i++){
                            if (this.hitCheck(
                                tNPC[i].px,
                                tNPC[i].py,
                                tNPC[i].pz,
                                tNPC[i].sx,
                                tNPC[i].sy,
                                tNPC[i].sz
                                ) && !this.nonDamage) {
                                this.damage(nowStatus.AP,false,false);
                                this.lastBossState = this.BossState;
                                this.BossState = "damage";
                                break;
                            }
                        }
                    }
                    console.log(`friendly_ice found : ${typeof(tNPC)}`);
                    console.log(tNPC);
                    */
                    this.waitFrame(160);
                    const cycle = Math.floor(80-((this.hp <= this.MaxHp/2)*32));
                    //const cycle = Math.floor(64);
                    if (this.waitFrameC%(cycle/16) == 0){
                        if (this.animationFrame < 15){
                            this.animationFrame++;
                        } else {
                            this.animationFrame = 0;
                        }
                        console.log(`now animationFrame : ${this.animationFrame}`);
                        
                        if (this.animationFrame == 9){
                            
                            const [vx,vy] = vectorRotation([ this.sx*0.7 , this.sy*0.6 ],this.direction*45);
                    
                            const dist =Math.hypot(this.px+vx-player.px,this.py+vy-player.py);
                    
                            //これを有効にすると移動後の位置にあててくるようになる
                            if (false && this.hp <= this.MaxHp/2){
                                
                                EnM.spawnNPC(
                                    this.px + vx,
                                    this.py + vy + this.pz/2,
                                    this.sz*-0.725 + this.pz,
                                    TILESIZE,
                                    TILESIZE,
                                    TILESIZE,
                                    "throwSnow",
                                    (player.px-(this.px+vx))/dist*6.5+player.vx,
                                    (player.py-(this.py+vy))/dist*6.5+player.vy,
                                    randFloat(-0.9,-1.1)*dist/(TILESIZE*2.2)
                                );
                            } else {

                                EnM.spawnNPC(
                                    this.px + vx,
                                    this.py + vy + this.pz/2,
                                    this.sz*-0.725 + this.pz,
                                    TILESIZE,
                                    TILESIZE,
                                    TILESIZE,
                                    (randInt(0,5) < 2) ? "throwSnow" : "rollingSnow",
                                    (player.px-(this.px+vx))/dist*6.5,
                                    (player.py-(this.py+vy))/dist*6.5,
                                    randFloat(-0.9,-1.1)*dist/(TILESIZE*2.2)
                                );
                            }

                            console.log("throw!");
                            this.BossMemory["throwCounter"]--;
                        }
                    }

                    if (
                            this.BossMemory["throwCounter"] <= 0 ||
                            ((player.px-this.px)**2+(player.py-this.py)**2)**0.5 < this.sx*1.3
                        ){
                        this.BossState = 4;
                        this.waitFrameReset();
                    }
                    //console.log([this.waitFrameC,this.waitFinished]);
                    //this.BossState++;
                    break;
                //地団駄ふむぜ
                case 4:
                    autoDirSet = false;
                    this.direction = 4;
                    this.myImg.trimStX = this.unitGraphicSizeX;
                    this.myImg.trimStY = this.unitGraphicSizeY;
                    if (this.waitFrame(120)) {
                        this.waitFrameReset();
                        this.BossState++;
                        this.setGravity(0.5);
                        this.ZAxisJump(-8);
                    }
                    if (this.waitFrameC >= 60){
                        this.vibrate(-1,2);
                    }
                    
                    break;
                //ジャンプ！
                case 5:
                    autoDirSet = false;
                    this.direction = 4;
                    this.myImg.trimStX = this.unitGraphicSizeX;
                    this.myImg.trimStY = this.unitGraphicSizeY;
                    this.fallOK = true;
                    this.waitFrameReset();
                    if (this.vz >= -2) setIsNowBossAnimationF(false);
                    if (this.collisionState & 0b10000){
                        this.BossState++;
                    }
                    break;
                //ツララシャワー
                case 6:
                    autoDirSet = false;
                    this.direction = 4;
                    this.myImg.trimStX = this.unitGraphicSizeX;
                    this.myImg.trimStY = this.unitGraphicSizeY;
                    if(this.waitFrame(75)){
                        if(randInt((this.hp <= this.MaxHp/2)*2,5) == 5){
                            this.waitFrameReset();
                            this.BossState = 7;
                        } else {
                            this.waitFrameReset();
                            this.BossState = 2;
                        }
                    }
                    if (this.waitFrameC < 30){
                        let [tpx,tpy] = [0,0];
                        if (this.waitFrameC%(5-(this.hp <= this.MaxHp/2)) == 0){
                            [tpx,tpy] = [
                                    randInt(player.px-(TILESIZE*8),player.px+(TILESIZE*7)),
                                    randInt(player.py-(TILESIZE*8),player.py+(TILESIZE*7))
                                ]
                            while (hitWallCheck(ColMap,TILESIZE,tpx,tpy,TILESIZE*1.5,TILESIZE*1.5)){
                                [tpx,tpy] = [
                                        randInt(player.px-(TILESIZE*8),player.px+(TILESIZE*7)),
                                        randInt(player.py-(TILESIZE*8),player.py+(TILESIZE*7))
                                    ]
                            }
                            EnM.spawnNPC(
                                tpx,
                                tpy,
                                0,
                                TILESIZE,
                                TILESIZE,
                                TILESIZE*4,
                                "icicle",
                                0,
                                0,
                                0,
                                [1]
                            );
                        }
                        if (this.waitFrameC == 0){
                            EnM.spawnNPC(
                                player.px,
                                player.py,
                                0,
                                TILESIZE,
                                TILESIZE,
                                TILESIZE*4,
                                "icicle",
                                0,
                                0,
                                0,
                                [1]
                            );
                            while (
                                hitWallCheck(ColMap,TILESIZE,tpx,tpy,TILESIZE*1.5,TILESIZE*1.5) ||
                                this.hitCheck(tpx,tpy,0,TILESIZE*2,TILESIZE*2,TILESIZE*2)
                            ){
                                [tpx,tpy] = [
                                        randInt(0,mapWidth*TILESIZE),
                                        randInt(0,mapHeight*TILESIZE)
                                    ]
                            }
                            EnM.spawnNPC(
                                tpx,
                                tpy,
                                -360,
                                TILESIZE,
                                TILESIZE,
                                TILESIZE,
                                "friendly_ice"
                            );
                        }
                        screenSetOffsetRand(-4,4);
                    } else if(this.waitFrameC < 60){
                        screenSetOffsetRand(-2,2);
                    }
                    break;
                //雪玉爆裂
                case 7:
                    if (this.waitFrame(120)){
                        
                        this.waitFrameReset();
                        this.BossState = 2;
                    }
                    if (this.waitFrameC < 90){
                        this.vibrate(-1,2);
                    } else if (this.waitFrameC == 90) {
                        let dist = ((this.px-player.px)**2+(this.py-player.py)**2)**0.5;
                        //let deg = degrees(Math.asin((player.py-this.py)/dist));
                        //console.log(deg);
                        for (let i = 0; i<12; i++){
                            /*
                            EnM.spawnNPC(
                                this.px,
                                this.py,
                                0,
                                TILESIZE*2/3,
                                TILESIZE*2/3,
                                TILESIZE*2/3,
                                "throwSnow",
                                Math.cos(radians(30*i+15))*dist/TILESIZE,
                                Math.sin(radians(30*i+15))*dist/TILESIZE,
                                -randFloat(0.5,1)*dist/(TILESIZE*3)
                            )
                            EnM.spawnNPC(
                                this.px,
                                this.py,
                                0,
                                TILESIZE*2/3,
                                TILESIZE*2/3,
                                TILESIZE*2/3,
                                "throwSnow",
                                Math.cos(radians(30*i+15))*dist/TILESIZE,
                                Math.sin(radians(30*i+15))*dist/TILESIZE,
                                -randFloat(1,1.5)*dist/(TILESIZE*3)
                            )
                            */
                            EnM.spawnNPC(
                                this.px,
                                this.py,
                                0,
                                TILESIZE*2/3,
                                TILESIZE*2/3,
                                TILESIZE*2/3,
                                "throwSnow",
                                randFloat(-0.5,0,5)+Math.cos(radians(30*i))*dist/TILESIZE,
                                randFloat(-0.5,0,5)+Math.sin(radians(30*i))*dist/TILESIZE,
                                -randFloat(0.75,1.25)*dist/(TILESIZE*3)
                            )
                        }
                    }
                    break;
                case "damage":
                    autoDirSet = false;
                    this.direction = 4;
                    this.myImg.trimStX = 0;
                    this.myImg.trimStY = this.unitGraphicSizeY;
                    this.BossState = 4;
                    this.waitFrameReset();
                    break;
                case "died":
                    autoDirSet = false;
                    this.direction = 4;
                    if (!(Object.hasOwn(this.BossMemory,"doDieAnim"))) this.BossMemory.doDieAnim = false;
                    if (!(Object.hasOwn(this.BossMemory,"didDieAnim"))) this.BossMemory.didDieAnim = false;
                    if (!this.BossMemory.doDieAnim) {
                        this.animationFrame = 0;
                        this.BossMemory.doDieAnim = true;
                        this.BossMemory.SEidx = 0;
                    }
                    this.vibrate(-1,2);
                    this.myImg.trimStX = this.unitGraphicSizeX*(2+this.animationFrame);
                    this.myImg.trimStY = this.unitGraphicSizeY;
                    const constantDieC = 300;
                    
                    //BGMvolumeInstantChange(0.2);

                    if (this.waitFrame(45)){
                        
                        this.soundPlay(
                            "boss_snowBossFrozing",
                            `boss_snowBossFrozing-${this.BossMemory.SEidx}`,
                            SEvolume/100
                        );

                        if (!this.BossMemory.didDieAnim) {
                            this.animationFrame++;
                        } else {
                            this.allive = false;
                            
                            EfM.spawnNPC(
                                this.px,
                                this.py,
                                this.pz,
                                this.sx,
                                this.sy,
                                this.sz,
                                "boss_snow_frozen"
                            );
                        
                        }
                    }
                    if (this.animationFrame >= 5){
                        this.BossMemory.didDieAnim = true;
                        this.animationFrame = 4;
                    }

                    break;
                //異常終了
                default:
                    console.error(`Error BossSate is : "${this.BossState}" Unkown State `);
                    this.BossState = 0;
                    this.clearForList();
                    this.clearMemory();
                    this.setVector(0,0,0);
                    break;
            }
            
            if (autoDirSet) {
                /*
                const rawDeg = ATAN2(player.px-this.px,player.py-this.py);
                const toPlaDeg = (rawdeg + 360)%360
                */
                //真右の時に0なので気を付ける。
                const toPlaDeg = Math.floor((ATAN2(player.px-this.px,player.py-this.py)+360)%360);
                //console.log(`degree is ${toPlaDeg}`);
                //console.log(`dir is ${Math.floor(((toPlaDeg+22.5)%360)/45)}`);
                
                //なぜ112.5なのかはしらん。67.5（90 - 22.5）だと思うんだけどなぁ…
                this.direction = Math.floor((toPlaDeg+112.5)%360/45);
                
                //console.log(this.direction);

                this.myImg.trimStX = this.unitGraphicSizeX*this.direction;
                this.myImg.trimStY = 0;
            }


        } else if (this.type == "Wood"){
            this.nonDamage = true;

            //護衛根っこ召喚関数
            const spawnRootAround = (num,std,edd,px = this.px,py = this.py,sx = this.sx,sy = this.sy) => {
                this.BossMemory["rootN"] = num;
                this.BossMemory["rootC"] = this.BossMemory["rootN"]+1;
                for (let i = 0; i<this.BossMemory["rootN"]+1; i++){
                    let rad = radians(std+((edd-std)/this.BossMemory["rootN"]*i));
                    EnM.spawnNPC(
                        px+((sx+TILESIZE)*Math.cos(rad)),
                        py+((sy+TILESIZE)*Math.sin(rad)),
                        0,
                        TILESIZE,
                        TILESIZE,
                        TILESIZE/4,
                        "root_spear",
                        0,
                        0,
                        0,
                        ["Boss"]
                    );
                }
                this.BossMemory["rootN"]++;
            };

            //根っこ召喚関数
            const spawnRoot = (px,py) => {
                EnM.spawnNPC(
                    px,
                    py,
                    0,
                    TILESIZE,
                    TILESIZE,
                    TILESIZE/4,
                    "root_spear"
                );
            };
            
            //フルーツ召喚関数
            const spawnFruit = (px,py,pz = TILESIZE*-16) => {
                EnM.spawnNPC(
                    px,
                    py,
                    pz,
                    TILESIZE,
                    TILESIZE,
                    TILESIZE,
                    "wood_fruit"
                );
            };

            const spawnBoingWood = (x,y,size = TILESIZE*1.5,random = true) => {
                        
                const [vx,vy] = random ?
                    [randFloat(-1,1),randFloat(-1,1)] :
                    vectorNormalizer(player.px-x,player.py-y);

                EnM.spawnNPC(
                    x,
                    y,
                    0,
                    size,
                    size,
                    size,
                    "wood_boingWood",
                    vx*5,
                    vy*5,
                    -8,
                    [false]
                );
            };

            switch (this.BossState) {
                //初期化
                case 0:
                    this.waitFrameReset();
                    this.BossInit();
                    this.forList["rt"] = 30;
                    //葉っぱ召喚
                    EfM.spawnNPC(
                        this.px,
                        this.py+1,
                        -this.sz+this.sz/8,
                        this.sx*4,
                        this.sy,
                        this.sz*2,
                        "boss_wood_leef"
                    );

                    //spawnBoingWood(this.px,this.py);

                    this.BossState++;
                    console.log("wood Boss Init end");
                    break;
                //登場アニメーション
                case 1:
                    spawnRootAround(10,-15,195);
                    this.BossMemory["toDeleteRoot"] = false;

                    //根っこ召喚テスト
                    //spawnRoot(this.px,this.py+TILESIZE*14);
                    //フルーツ召喚テスト
                    //spawnFruit(player.px,player.py+TILESIZE*2);

                    console.log("wood Boss Animation");
                    this.BossState = 1.5;
                    break;
                case 1.5:
                    if (this.waitFrame(150)) {
                        setIsNowBossAnimationF(false);
                        this.BossState = 3;
                    }
                    break;
                //
                case 2:
                    this.nonDamage = false;

                    if (!this.BossMemory["randLoop"] || this.BossMemory["randLoop"] <= 0) this.BossMemory["randLoop"] = randInt(15,24);
                    if (!this.BossMemory["spawnC"] || this.BossMemory["spawnC"] <= 0) this.BossMemory["spawnC"] = 0;
                    
                    if (this.waitFrame(15)){
                        
                        spawnFruit(
                            player.px + randInt(TILESIZE*-6,TILESIZE*6),
                            player.py + randInt(TILESIZE*-5,TILESIZE*5)
                        );

                        this.BossMemory["spawnC"]++;

                        if (this.BossMemory["spawnC"] >= this.BossMemory["randLoop"]){
                            this.BossState++;
                            this.BossMemory["spawnC"] = -1;
                            this.BossMemory["randLoop"] = -1;
                            this.BossMemory["asyncTimer"] = 0;
                            this.BossMemory["asyncTimerLim"] = randInt(300,480);
                        }
                    
                    }

                    //以下のコードは完全に謎。消していいかも？
                    /*
                    if (this.BossMemory["rootC"] >= this.BossMemory["rootN"]){
                        this.BossState++;
                    };
                    */
                    //this.BossState++;
                    break;
                //待機＆たまに攻撃とか…
                case 3:
                    this.nonDamage = false;

                    this.BossMemory["asyncTimer"]++;

                    if (this.BossMemory["asyncTimer"] >= this.BossMemory["asyncTimerLim"]){

                        const pattern = randInt(0,1);

                        if (pattern == 0){

                            //リンゴ雨
                            this.BossState = 2;

                        } else if (pattern == 1){

                            //丸太くん
                            const loop = randInt(1,2);
                            for (let i = 0; i<loop; i++){
                                spawnBoingWood(this.px,this.py);
                            }

                        }
                        
                        this.BossMemory["asyncTimer"] = 0;
                        this.BossMemory["asyncTimerLim"] = randInt(300,480);

                    }


                    break;
                case "damage":
                    this.BossMemory["toDeleteRoot"] = true;
                    this.nonDamage = true;
                    const [vx,vy] = vectorNormalizer(player.px-this.px,player.py-this.py);
                    player.setVectorNoLimit(vx*TILESIZE/8,vy*TILESIZE/8,-6);
                    player.setPos(player.px,player.py,-1);
                    player.ZVLOCK = true;
                    this.BossState = this.lastBossState;
                    const loop = randInt(1,2);
                    for (let i = 0; i<loop; i++){
                        spawnBoingWood(this.px,this.py);
                    }
                    
                    break;
                case "died":
                    this.BossMemory["toDeleteRoot"] = true;
                    this.vibrate(-2,2);
                    if (this.waitFrame(480)){
                        this.allive = false;
                        /*
                        EfM.spawnNPC(
                            this.px,
                            this.py,
                            this.pz,
                            this.sx,
                            this.sy,
                            this.sz/8,
                            "died_wood_boss"
                        );*/
                        for (let i = 0; i<20; i++){
                            EfM.spawnNPC(
                                randInt(this.px-this.defaultSX,this.px+this.defaultSX),
                                randInt(this.py-this.defaultSY,this.py+this.defaultSY),
                                0,
                                TILESIZE/2,
                                TILESIZE/2,
                                TILESIZE/2,
                                "particle_leef",
                                randFloat(-12,12),
                                randFloat(-12,12),
                                -18
                                
                            );
                            EfM.spawnNPC(
                                randInt(this.px-this.defaultSX*2,this.px+this.defaultSX*2),
                                randInt(this.py-this.defaultSY,this.py+this.defaultSY),
                                randInt(-this.sz,-this.sz-this.sz/3),
                                TILESIZE/2,
                                TILESIZE/2,
                                TILESIZE/2,
                                "particle_leef",
                                randFloat(-8,8),
                                randFloat(-8,8),
                                -16
                                
                            );
                        }

                    } else {
                        if (this.waitFrameC%5 == 0){
                            EfM.spawnNPC(
                                randInt(this.px-this.sx*2,this.px+this.sx*2),
                                randInt(this.py-this.sy,this.py+this.sy),
                                -this.sz,
                                TILESIZE/2,
                                TILESIZE/2,
                                TILESIZE/2,
                                "particle_leef",
                                randFloat(-3,3),
                                randFloat(-3,3),
                                4
                            );
                        }
                        if (this.waitFrameC > 60){
                            this.setSize(
                                this.defaultSX*(420-(this.waitFrameC-60))/420,
                                this.defaultSY*(420-(this.waitFrameC-60))/420,
                                this.defaultSZ
                            );
                        }
                    }

                    break;
                default:
                    console.error(`Error BossSate is : "${this.BossState}" Unkown State `);
                    this.BossState = 0;
                    this.clearForList();
                    this.clearMemory();
                    this.setVector(0,0,0);
                    break;
            }

            //根っこが消えたらスポーンしなおす
            if (
                typeof(this.BossMemory["rootC"]) === "number" &&
                this.BossMemory["rootC"] <= 0 &&
                this.BossState != "died"){
                if (typeof(this.forList["rt"]) != "number" || this.forList["rt"] <= 0){
                    //もし「rt」がなかったら生成
                    this.forList["rt"] = 30;
                }

                //「rt」が0になるまでカウントダウン（すなわち30フレーム後）

                if (this.forList["rt"] > 0){
                    this.forList["rt"]--;
                    this.vibrate(-2,2);
                    //console.log(`forlist : ${this.forList["rt"]}`);
                }
                if (this.forList["rt"] <= 0) {
                    spawnRootAround(10,-15,195);
                    this.BossMemory["toDeleteRoot"] = false;
                    this.forList["rt"] = 30;
                }
            }
        } else
        //未使用、没アイデアのボス    
        if (this.type == "Water"){
            
            /*  召喚には EngineMain.mjs内のinitやmain等処理がひと段落ついたところで 
                await mainStage.changeStage("Map_4");
                を呼び出せば遊べはする。グラフィックとかないけど。調整もしてないけど。
            */
            
            this.nonDamage = true;
            this.inWater = true;
            this.BossMemory["autoDirSetter"] = true;

            //フルオートディレクション設定マンを動かすフラグ
            if (!("autoDirSetter" in this.BossMemory)){
                this.BossMemory["autoDirSetter"] = true;
            }
            
            //「どこ行けばええねん」を保存する
            if (!("sectorMoveTo" in this.BossMemory)){
                this.BossMemory["sectorMoveTo"] = -1;
            }

            //回転系統の保持
            if (!("rollSpeed" in this.BossMemory) || !("rollDir" in this.BossMemory) || !("rollingTime" in this.BossMemory)) {
                this.BossMemory["rollSpeed"] = 0;
                this.BossMemory["rollDir"] = 0;
                this.BossMemory["rollingTime"] = 0;
            }

            //未使用
            if ("degree" in this.BossMemory && "pos" in this.BossMemory) {
                this.BossMemory["degree"] += 0.5;
                this.BossMemory["pos"][0] = (mapWidth*TILESIZE/2)+((mapWidth-3)*TILESIZE/2)*Math.cos(radians(this.BossMemory["degree"]));
                this.BossMemory["pos"][1] = (mapHeight*TILESIZE/2)+((mapHeight-3)*TILESIZE/2)*Math.sin(radians(this.BossMemory["degree"]));
            } else {
                this.BossMemory["degree"] = 0;
                this.BossMemory["pos"] = [0,0];
            }

            //ダメージカウンタ
            if (!("damageC" in this.BossMemory)){
                this.BossMemory["damageC"] = 0;
            }

            //ハリセンボンよいでよ
            const spawnPufferFish = (px,py,vx,vy) => {
                EnM.spawnNPC(
                    px,
                    py,
                    0,
                    TILESIZE,
                    TILESIZE,
                    TILESIZE,
                    "water_pufferfish",
                    vx,
                    vy,
                    0,
                    [],
                    randInt(2,3)
                );

            };

            //セクターげっちゅ
            const getSector = (px,py) => {
                //セクター分け
                // 0 | 1
                // --+--
                // 2 | 3
                return 2*(py>mapHeight*TILESIZE/2) + (px>mapWidth*TILESIZE/2);
            };

            const spawnBubble = (px,py,pz = randInt(this.pz-4,this.pz-TILESIZE)) => {
                EfM.spawnNPC(
                    px,
                    py,
                    pz,
                    TILESIZE/2,
                    TILESIZE/2,
                    TILESIZE/2,
                    "particle_bubble",
                    randFloat(-1,1),
                    randFloat(-1,1),
                    0
                );
            };

            switch (this.BossState) {
                //初期化
                case 0:
                    this.BossInit();
                    this.BossState++;
                    console.log("Water Boss Init end");
                    this.BossMemory["SneezeC"] = 0;
                    break;
                //謎
                case 1:
                    console.log("Water Boss Animation");
                    //ハリセンボンのテスト
                    //spawnPufferFish(player.px+(6*TILESIZE),player.py+(2*TILESIZE),-2,0);
                    this.BossState++;
                    //this.BossState = "damage";
                    break;
                //基本待機モーション
                case 2:
                    this.nonDamage = false;
                    //this.invisible = !this.invisible;

                    //120フレーム(2sec)たったらくしゃみモーションへ
                    if (this.waitFrame(120)){
                        //HPが半分以上なら4回、半分以下なら5回くしゃみをする。風邪か？
                        if (this.BossMemory["SneezeC"] <= (4 + (this.hp <= this.MaxHp/2)) ){
                            //くしゃみ

                            this.forList.i = 0;

                            this.BossState = 10;
                            this.BossMemory["SneezeC"]++;
                        } else {

                            this.forList.i = 0;

                            //特殊攻撃
                            if (randInt(0,10) <= 7){
                                //地面からドーン！
                                this.BossState = 3;
                                //this.BossState = 11;
                            } else {
                                //うおお吸い込むぜぇぇぇ！
                                this.BossState = 11;
                            }
                            this.BossMemory["SneezeC"] = 0;
                        }
                    } else {
                        this.vibrate(-1,1);
                    }

                    break;
                
                //ジャンプ！
                case 3:
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    this.ZAxisJump(-12);
                    this.BossState++;
                    break;
                //着地と同時に透明化
                case 4:
                    this.fallOK = true;
                    if ((this.collisionState & 0b10000) > 0){
                        this.BossState++;
                    }
                    break;
                //逃げ
                case 5:
                    this.giveDamage = false;
                    this.invisible = true;
                    this.setCollision(false);
                    /*
                    this.setVector(
                        this.BossMemory["pos"][0]-this.px,
                        this.BossMemory["pos"][1]-this.py,
                        0,
                        true,
                        160
                    );
                    */
                    this.setVector(
                        -0.5*player.Speed*Math.sign(0.5*mapWidth*TILESIZE-this.px),
                        -0.5*player.Speed*Math.sign(0.5*mapHeight*TILESIZE-this.py),
                        0,
                        true,
                        12
                    );
                    //console.log(`befvec : ${this.vx},${this.vy}`);
                    this.setVectorNoLimit(
                        Math.max(Math.min(this.vx,player.Speed),-player.Speed),
                        Math.max(Math.min(this.vy,player.Speed),-player.Speed)
                    );
                    //画面外に出たら点対称側から出現する
                    if (this.px < -this.sx || this.px > mapWidth*TILESIZE+this.sx || this.py < -this.sy || this.py > mapHeight*TILESIZE+this.sy){
                        let [tpx,tpy] = [0,0];
                        tpx = (this.px<mapWidth*TILESIZE*0.5)*mapWidth*TILESIZE;
                        tpy = (this.py<mapHeight*TILESIZE*0.5)*mapHeight*TILESIZE;
                        this.setPos(tpx,tpy);
                        this.setVectorNoLimit(0,0,0);
                        this.BossState++;
                    }
                    //console.log(`vec : ${this.vx},${this.vy}`);
                    break;
                //待機
                case 6:
                    this.giveDamage = false;
                    this.invisible = true;
                    //三秒間まってやる
                    if (this.waitFrame(180)) {
                        this.BossState++;
                        this.forList.i = 0;
                    }
                    break;
                //プレイヤー追っかけ、一定時間たったらとまり、姿を現す。
                case 7:
                    this.giveDamage = false;
                    this.invisible = true;
                    //900フレーム(15秒)後に出現モーション
                    if (this.forList.i > 900) {
                        if (this.waitFrame(60)){
                            //60フレーム(1秒)後に出現
                            this.ZAxisJump(-14);
                            this.invisible = false;
                            this.forList.i = 0;
                            this.BossState++;
                        } else {
                            this.setVectorNoLimit(0,0,0);
                            this.vibrate(-2,2);
                        }
                    } else {
                        this.forList.i++;
                        //console.log(this.forList.i);
                        //追っかけ～
                        this.setVector(
                            0.5*player.Speed*Math.sign(player.px-this.px),
                            0.5*player.Speed*Math.sign(player.py-this.py),
                            0,
                            true,
                            (64-32*(this.MaxHp/2>this.hp))
                        );
                        this.setVectorNoLimit(
                            Math.max(Math.min(this.vx,player.Speed),-player.Speed),
                            Math.max(Math.min(this.vy,player.Speed),-player.Speed)
                        );
                    }
                    break;
                //ジャンプして出現するモーション
                case 8:
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    //地に着いたら次へ
                    this.fallOK = true;
                    if (this.collisionState & 0b10000) this.BossState++;

                    break;
                //微待機、壁に埋まってたらもう一回飛べ
                case 9:
                    
                    //this.nonDamage = false;
                    
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    if (this.waitFrame(120)){
                        if (hitWallCheck(ColMap,TILESIZE,this.px,this.py,this.sx,this.sy)){
                            //壁に埋まっているので再トライ
                            this.BossState = 3;
                        } else {
                            this.BossState = 2;
                        }
                    } else {
                        //if (this.waitFrameC < 60) this.vibrate(-2,2);
                    }
                    break;
                
                //くしゃみモーション
                case 10:

                    if (this.forList.i == 0){
                        /*
                            '3 way' basics vector list
                            -> [-0.5,-0.86] , [0,-1] , [0.5,-0.86]

                            '4 way' basics vector list
                            -> [-0.71,-0.71] , [-0.38,-0.92] , [0.38,-0.92] , [0.71,-0.71]
                        
                        const TwayShotVecList = [
                            [-0.5,-0.86],
                            [0,-1],
                            [0.5,-0.86]
                        ];
                        const FwayShotVecList = [
                            [-0.71,-0.71],
                            [-0.38,-0.92],
                            [0.38,-0.92],
                            [0.71,-0.71]
                        ];

                        */

                        const [nvx,nvy] = vectorNormalizer(player.px-this.px,player.py-this.py);
                        
                        console.log(`vec${[nvx,nvy]}`);

                        //HPが半分未満なら
                        if (this.hp < this.MaxHp/2){

                            for(let deg = -45; deg<=45; deg+=30){
                                const [vx,vy] = vectorRotation([nvx,nvy],deg);
                                //console.log(`tar vector: ${[vx,vy]}`);
                                spawnPufferFish(
                                    this.px,
                                    this.py,
                                    2*vx,
                                    2*vy
                                );
                            }

                        } else {

                            for(let deg = -40; deg<=40; deg+=40){
                                const [vx,vy] = vectorRotation([nvx,nvy],deg);
                                //console.log(`tar vector: ${[vx,vy]}`);
                                spawnPufferFish(
                                    this.px,
                                    this.py,
                                    2*vx,
                                    2*vy
                                );
                            }

                        }
                        
                    }

                    //30フレーム(0.5sec)たったらちょっと(120フレーム：2sec)待つ
                    if (this.forList.i >= 150){
                        this.forList.i = 0;
                        this.BossState = 2;
                    } else if (this.forList.i < 30)  {
                        
                        if (this.forList.i<15){
                            this.vibrate(-4,3);
                        } else {
                            this.vibrate(-2,2);
                        }

                    }
                    this.forList.i++;

                    break;
                
                //回転、竜巻を起こす処理
                case 11:
                    const plaSector = getSector(player.px,player.py);
                    const mySector = getSector(this.px,this.py);

                    console.log(`mySector:${mySector},plaSector:${plaSector}`);

                    this.BossMemory["sectorMoveTo"] = plaSector;
                    if (plaSector == mySector) {
                        this.BossState = 16;
                    } else {
                        this.BossState++;
                    }
                    break;
                //ジャンプ！
                case 12:
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    this.ZAxisJump(-12);
                    this.BossState++;
                    break;
                //着地と同時に透明化
                case 13:
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    this.fallOK = true;
                    if ((this.collisionState & 0b10000) > 0){
                        
                        //X座標の指定の剰余演算は、getSector関数の戻り値0~3のうち右にいるときのみ奇数IDを出力するためである。
                        //Y座標の指定の比較演算は、getSector関数の戻り値0~3のうち下にいるときのみ2以上のIDを出力するためである。
                        this.setPos(
                            (mapWidth*TILESIZE/4) + ( (this.BossMemory["sectorMoveTo"]%2) *mapWidth*TILESIZE/2),
                            (mapHeight*TILESIZE/4) + ( (this.BossMemory["sectorMoveTo"]>=2) *mapHeight*TILESIZE/2)
                        );

                        this.BossState++;
                    }
                    break;
                //ジャンプ！
                case 14:
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    this.giveDamage = false;
                    this.ZAxisJump(-12);
                    this.BossState++;
                    break;
                //ジャンプして出現するモーション
                case 15:
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    //地に着いたら次へ
                    this.fallOK = true;
                    this.giveDamage = false;
                    //console.log(this.collisionState.toString(2));
                    if (this.collisionState & 0b10000) this.BossState++;

                    break;
                //微待機
                case 15:
                    
                    //this.nonDamage = false;
                    
                    this.BossMemory["autoDirSetter"] = false;
                    this.direction = 2;
                    //15フレーム(0.5sec)
                    if (this.waitFrame(30)){
                        this.BossState++;
                    }
                    break;
                //吸引メインプログラム
                case 16:
                    //console.log("end");
                    //自動向き調整君をオフ
                    this.BossMemory["autoDirSetter"] = false;

                    //660フレーム(11sec)経つまでは回転！（HPが半分以下の時は300フレーム(5sec)追加）それ以後は減速
                    if (this.BossMemory["rollingTime"] < ( 660 + 300*(this.hp < this.MaxHp/2) )){
                        //6フレーム(0.1sec)ごとにロールスピードが36未満なら速度アップ
                        if (this.BossMemory["rollSpeed"] < 36 && fpsFrameCount%15 == 0){
                            //console.log("roll.");
                            this.BossMemory["rollSpeed"]++;
                        }
                    } else {
                        //6フレーム(0.1sec)ごとにロールスピードが36未満なら速度ダウン
                        if (this.BossMemory["rollSpeed"] > 0 && fpsFrameCount%15 == 0){
                            //console.log("roll.");
                            this.BossMemory["rollSpeed"]--;
                            //減速しきったら次へ
                            if (this.BossMemory["rollSpeed"] <= 0){
                                this.BossMemory["rollSpeed"] = 0;
                                this.BossMemory["rollDir"] = 0;
                                this.BossMemory["rollingTime"] = 0;
                                this.forList.i = 0;
                                this.BossState++;
                            }
                        }
                    }
                    this.BossMemory["rollingTime"]++;
                    
                    /*
                        if (this.BossMemory["rollSpeed"] < 6){
                            this.nonDamage = false;
                        }
                    */

                    //しょうもない最適化
                    let tempRD = this.BossMemory["rollDir"];

                    tempRD += this.BossMemory["rollSpeed"];
                    tempRD = mod(tempRD,360);

                    if (tempRD < 45 || tempRD >= 315){
                        
                        //U
                        this.direction = 0;

                    } else if (tempRD >= 45 && tempRD < 135){
                        
                        //R
                        this.direction = 1;

                    } else if (tempRD >= 135 && tempRD < 225){
                        
                        //D
                        this.direction = 2;

                    } else /*if (tempRD >= 225 && tempRD < 315)*/{
                        
                        //L
                        this.direction = 3;

                    }

                    this.BossMemory["rollDir"] = tempRD;

                    //吸引強度
                    const suctionMult = 0.5*Math.ceil(this.BossMemory["rollSpeed"]/6);
                    console.log(suctionMult);
                        
                    
                    //相手から自分への正規化ベクトル君
                    //[nx , ny , dist]の配列を返す。distが0ならすべての値が0になる
                    const getNormVec = (tarpx,tarpy) => {
                    
                        const distX = this.px-tarpx;
                        const distY = this.py-tarpy;
                        //const dist = ((distX)**2+(distY)**2)**0.5;
                        const dist = Math.hypot(distX,distY);
                        
                        if (dist > 0) {
                            return [distX/dist,distY/dist,dist];
                        } else {
                            return [0,0,0];
                        }

                    }

                    let [nvx,nvy] = getNormVec(player.px,player.py);


                    //敵を自分のもとへｼｭｳｰｰｰｰｯｯ!!　超！！エキサイティン！！
                    player.setOtherVector(nvx*suctionMult,nvy*suctionMult);

                    const activeNPC = EnM.spriteList.filter( (npc) => {return npc.active === true;} );

                    for(let i = 0; i<activeNPC.length; i++){
                        [nvx,nvy] = getNormVec(activeNPC[i].px,activeNPC[i].py);
                        activeNPC[i].setOtherVector(nvx*suctionMult,nvy*suctionMult);
                    }

                    break;
                //スタン
                case 17:
                    this.nonDamage = false;
                    //480フレーム(8sec)ほどスタン
                    if (this.forList.i < 480){
                        
                        //呼吸を切らしたようなモーション
                        if (this.forList.i%60 < 30){
                            this.pz = -2;
                        } else {
                            this.pz = 2;
                        }

                    } else {
                        this.BossState = 2;
                    }
                    this.forList.i++;
                    break;
                case "damage":

                    //基本待機以外でダメージカウント２回未満ならカウントアップしてもとへ戻す
                    if (this.lastBossState != 2 && this.BossMemory["damageC"] < 2){

                        this.BossMemory["damageC"]++;

                        console.log(`damageC : ${this.BossMemory["damageC"]}`);
                        //console.log(`last:${this.lastBossState}`);
                        this.BossState = this.lastBossState;
                        break;
                    } else if (this.waitFrame(this.maxInvincibleTime+15)){
                        
                        this.forList.i = 0;
                        
                        this.BossMemory["damageC"] = 0;

                        //特殊攻撃
                        if (randInt(0,10) <= 7){
                            //地面からドーン！
                            this.BossState = 3;
                        } else {
                            //うおお吸い込むぜぇぇぇ！
                            this.BossState = 11;
                        }
                        this.BossMemory["SneezeC"] = 0;
                        
                    }
                    break;
                case "died":

                    //240フレーム(4sec)後に消滅
                    if (this.waitFrame(240)){

                        this.allive = false;

                        for (let i = 0; i<15; i++){
                            spawnBubble(
                                randInt(this.px-(this.sx/2) , this.px+(this.sx/2)),
                                randInt(this.py-(this.sy/2) , this.py+(this.sy/2)),
                                randInt(this.pz-(this.sz/2) , this.pz+(this.sz/2))
                            )
                        }

                    } else if (this.waitFrameC < 180){
                        //3秒間は震える
                        this.vibrate(-2,2);
                        //点滅
                        this.invisible = !this.invisible;
                    } else {
                        this.invisible = false;
                    }

                    break;
                default:
                    console.error(`Error BossSate is : "${this.BossState}" Unkown State `);
                    this.BossState = 0;
                    this.clearForList();
                    this.clearMemory();
                    this.setVector(0,0,0);
                    break;
            }

            //フルオートディレクション設定マン
            if (this.BossMemory["autoDirSetter"]){
                //vx,vy = 0,0のときは自然とDになる
                //横ベクトルのほうが勢いあるか？
                if (Math.abs(this.vx) > Math.abs(this.vy)) {
                    if (Math.sign(this.vx) < 0){
                        
                        //L
                        this.direction = 3;

                    } else {
                        
                        //R
                        this.direction = 1;

                    }
                } else {
                    if (Math.sign(this.vy) < 0){
                        
                        //U
                        this.direction = 0;

                    } else {
                        
                        //D
                        this.direction = 2;

                    }
                }
            }

            //directionを2で割った余りが0（すなわち0か2）なら縦方向
            if (this.direction%2 == 0){
                this.sx = this.defaultSY;
                this.sy = this.defaultSX;
            } else {
                this.sx = this.defaultSX;
                this.sy = this.defaultSY;
            }

        } else if (this.type == "final"){

            //console.log(this.BossMemory);

            this.nonDamage = false;
            this.doNkockBack = false;

            let nowHeight = -4*TILESIZE;

            //ビーム発射！
            const shotBeam = (px,py,thickness,fixedDir = true) => {

                EnM.spawnNPC(
                    this.px,
                    this.py,
                    this.pz,
                    thickness,
                    thickness,
                    thickness,
                    "beamHead",
                    0,
                    0,
                    0,
                    [fixedDir,px,py,0]
                );

                //console.log(rotation);

            };
            //光の塔召喚！
            const summonBrightTower = (px,py,radius,semiWait = 30) => {
                
                EnM.spawnNPC(
                    px,
                    py,
                    0,
                    radius*1.5,
                    radius*1.5,
                    radius,
                    "brightSummoner",
                    0,
                    0,
                    0,
                    [semiWait]
                );

            };
            //十字型にビーム発射！
            const shotBeamCross = (px,py,radius,thickness,rotation) => {
                
                for (let i = 0; i<4; i++) {

                    const [avx,avy] = vectorRotation([radius,0],(rotation+i*90)%360);

                    const rot = Math.floor((ATAN2(player.px-(px+avx),player.py-(py+avy))+360)%360);

                    EnM.spawnNPC(
                        this.px,
                        this.py,
                        this.pz,
                        thickness,
                        thickness,
                        thickness,
                        "beamHead",
                        0,
                        0,
                        0,
                        [rot,px+avx,py+avy,0]
                    );
                    
                }
            };
            const summonBrightTowerCircle = (px,py,radius,circleRadius,semiWait = 30) => {

                /**
                 * 半径rの円O上に隙間なく半径r0の円Rを並べる際の個数とかを調べてくれるヨ
                 * @param {Number} r 全体円O
                 * @param {Number} r0 小さい円R
                 * @returns {Object} { exactCount : 理論値 , maxCount : 可能な数 , adjustR0 : 隙間をなくす場合の半径r0}
                 */
                function getCircleArrangement(r, r0) {
                    
                    if (r0 <= 0 || r <= 0 || r0 > r) {
                        return { maxCount: 0, exactCount: 0, adjustedR0: 0 };
                    }

                    //理論上の個数
                    const exactCount = Math.PI / Math.asin(r0 / r);

                    //浮動小数点誤差対策として微小な値を足す
                    const maxCount = Math.floor(exactCount + 1e-10);

                    //maxCount個並べる場合に逆算した理想の半径 r0
                    const adjustedR0 = r * Math.sin(Math.PI / maxCount);

                    return {
                        exactCount, // 計算上の個数
                        maxCount,   // 配置可能な最大整数個
                        adjustedR0  // 隙間をなくす場合の円Rの半径
                    };
                }

                const res = getCircleArrangement(circleRadius,radius);
                const add = 360/res.maxCount/2;

                for (let i = 0; i<res.maxCount; i++){
                    
                    const [avx,avy] = vectorRotation([circleRadius,0],i*(360/res.maxCount)+add);
                    
                    summonBrightTower(
                        px+avx,
                        py+avy,
                        //res.adjustedR0*1.5,//radius,
                        radius*1.5,
                        semiWait
                    );
                }

            };
            //バリア展開！
            const summonbarrier = () => {

                if (this.BossMemory.sharedValue.active == true) return;

                this.BossMemory.autoSummon = false;

                this.BossMemory.sharedValue = {};
                this.BossMemory.sharedValue.px = this.px;
                this.BossMemory.sharedValue.py = this.py;
                this.BossMemory.sharedValue.pz = this.pz;
                this.BossMemory.sharedValue.active = true;
                this.BossMemory.sharedValue.delete = false;
                this.BossMemory.sharedValue.halfOut = false;

                const maxSize = Math.max(this.sx,this.sy,this.sz)*1.5;

                const eIDX = EnM.spawnNPC(
                    this.px,
                    this.py,
                    this.pz,
                    maxSize,
                    maxSize,
                    maxSize,
                    "boss_final_barrier",
                    0,
                    0,
                    0,
                    [this.BossMemory.sharedValue],
                    15
                );

                this.BossMemory.barrier = {
                    idx:eIDX,
                    obj:EnM.spriteList[eIDX]
                };

            };

            let vertWaving = true;
            let vertWavingPxMult = 0.5;
            let vertWavingSpMult = 1.5;
            let horiWaving = true;
            let horiWavingPxMult = 0.5;
            let horiWavingSpMult = 2;

            const sinWaveVal = (sp,mul) => mul*SIN(sp*Number(GLOBAL_PASSED_FRAME_COUNTER)%360);
            const cosWaveVal = (sp,mul) => mul*COS(sp*Number(GLOBAL_PASSED_FRAME_COUNTER)%360);

            const isHPhalf = this.hp <= this.MaxHp/2;

            switch (this.BossState){

                case 0:
                    this.setPos(this.px,this.py);
                    this.BossInit();
                    this.forList.i = 0;
                    summonbarrier();
                    this.BossState = 0.5;
                    break;
                case 0.5:
                    //無理くそ特殊処理
                    if (this.waitFrame(150)) {
                        this.BossState = 5;
                        setIsNowBossAnimationF(false);
                    }
                    break;
                //単純なビーム
                case 1:
                    if (this.waitFrame(150 - 45*(isHPhalf || this.BossMemory.sharedValue.halfOut))){
                        
                        for (let i = 0; i<1+(isHPhalf || !this.BossMemory.sharedValue.active); i++){
                            shotBeam(
                                randFloat(player.px-TILESIZE*4,player.px+TILESIZE*4),
                                randFloat(player.py-TILESIZE*4,player.py+TILESIZE*4),
                                TILESIZE*2,
                                false
                            );
                        }

                        this.forList.i++;
                        if(this.forList.i >= 6){
                            this.forList.i = 0;
                            this.BossState = 2;
                        }
                    }
                    break;
                //ブリモーション
                case 2:
                    if (this.waitFrame(120)){
                        this.BossState = 3;
                    } else {
                        this.vibrate(-2,2);
                    }
                    break;
                //十字ビーム
                case 3:
                    if (this.waitFrame(120)){
                        shotBeamCross(
                            player.px,
                            player.py,
                            TILESIZE*3,
                            TILESIZE*1.5,
                            randInt(0,89)
                        );
                        
                        this.forList.i++;
                        if(this.forList.i >= 10){
                            this.forList.i = 0;
                            this.BossState = 1;// + 2*Math.round(Math.random());
                        }

                    }
                    break;
                //円状に光の塔
                case 4:

                    if (this.forList.j == 0){

                        if (this.waitFrame(150)) this.forList.j = 1;
                        
                        
                    } else {
                        
                        if (this.waitFrame(120)){
                            
                            summonBrightTowerCircle(
                                player.px,
                                player.py,
                                TILESIZE*0.75,
                                TILESIZE*3
                            );

                            summonBrightTower(
                                player.px,
                                player.py,
                                TILESIZE
                            );
                            
                            this.forList.i++;
                            if(this.forList.i >= 4){
                                this.forList.i = 0;
                                this.forList.j = 0;
                                this.BossState = 1;
                            }

                        

                        }
                        
                    }
                    break;
                //雑にぽこぽこなんかずどーーん
                case 5:

                    if (this.forList.j == 0){

                        if (this.waitFrame(60)) this.forList.j = 1;
                        
                        
                    } else {
                        
                        if (this.waitFrame(12)){
                            
                            summonBrightTower(
                                randInt(player.px-TILESIZE*5,player.px+TILESIZE*5),
                                randInt(player.py-TILESIZE*4,player.py+TILESIZE*4),
                                TILESIZE,
                                120
                            );
                            
                            this.forList.i++;

                            if(this.forList.i >= 100){
                                this.forList.i = 0;
                                this.forList.j = 0;
                                this.BossState = 1;
                            } else if (isHPhalf && this.forList.i%4 == 2 && this.forList.i >= 25){
                                shotBeam(
                                    randInt(player.px-TILESIZE*4,player.px+TILESIZE*4),
                                    randInt(player.py-TILESIZE*3,player.py+TILESIZE*3),
                                    TILESIZE*1.5
                                )
                            }

                        

                        }
                        
                    }

                    break;
                case "damage":

                    //summonbarrier();

                    this.BossMemory.damaged = true;

                    if (!this.BossMemory.autoSummon) this.sendVibrateRequest(60,-4,4,summonbarrier);

                    if (typeof(this.BossMemory.damageC) != "number"){
                        this.BossMemory.damageC = 0;
                    }
                    this.BossMemory.damageC++;
                    if (this.BossMemory.damageC < 3){
                        this.BossState = this.lastBossState;
                        this.BossMemory.damageC++;
                    } else {
                        this.forList.i = 0;
                        this.forList.j = 0;
                        this.BossState = isHPhalf ? 5 : 4;
                    }

                    console.log(this.BossMemory.damageC);
                    
                    break;
                case "died":

                    break;
                default:
                    console.error(`Error BossSate is : ${this.BossState} Unkown State `);
                    this.BossState = 0;
                    this.clearForList();
                    this.clearMemory();
                    this.setVector(0,0,0);
                    break;
            }

            if (this.BossMemory.sharedValue.active){
                noDamageMotion = true;
                this.BossMemory.autoBarrierSummonerC = -1;
            } else {
                nowHeight = TILESIZE/-2;
                this.BossMemory.autoBarrierSummonerC = 300;
            }

            if (this.BossMemory.autoBarrierSummonerC >= 0)this.BossMemory.autoBarrierSummonerC--;
            if (this.BossMemory.autoBarrierSummonerC == 0){
                this.sendVibrateRequest(60,-4,4,summonbarrier);
                this.BossMemory.autoSummon = true;
            }

            //console.log(fadeIn(this.pz,nowHeight,12));

            this.setPos(
                this.px+cosWaveVal(vertWavingSpMult,vertWavingPxMult*VisualDeltaVector),
                this.py+sinWaveVal(horiWavingSpMult,horiWavingPxMult*VisualDeltaVector)
            );

            if (this.BossState < 1){
                this.pz = this.pz+fadeIn(this.pz,nowHeight,18)+cosWaveVal(2,0.75*VisualDeltaVector);
            } else {
                this.pz = this.pz+fadeIn(this.pz,nowHeight,12)+cosWaveVal(2,0.75*VisualDeltaVector);
            }

            //if (this.pz > TILESIZE/16) this.pz = 0;
            

            this.BossMemory.sharedValue.px = this.px;
            this.BossMemory.sharedValue.py = this.py;
            this.BossMemory.sharedValue.pz = this.pz;

            

            if (this.hitCheck(
                player.px,
                player.py,
                player.pz,
                player.BBsx,
                player.BBsy,
                player.BBsz,
                this.px,
                this.py,
                this.pz,
                this.sx*0.75,
                this.sy*0.75,
                this.BBsz
            )) {
                const [vx,vy] = vectorNormalizer((player.px-this.px),(player.py-this.py));
                player.setVectorNoLimit(
                    vx*TILESIZE/11,
                    vy*TILESIZE/11
                );

                player.ZAxisJump(-4);
                player.VLOCK = true;

            }

        }
        //console.log(this.BossState);



        if (moveOK){
            this.EnMove(ColMap,TILESIZE,this.fallOK);
        }

        if (!isNowBossAnimation){

            let hitFlag = false;

            if (!noDamageMotion){
                
                hitFlag = this.hitCheck(
                    plaAttackAABB.px,
                    plaAttackAABB.py,
                    plaAttackAABB.pz,
                    plaAttackAABB.sx,
                    plaAttackAABB.sy,
                    plaAttackAABB.sz
                );

                //斬撃に当たったか
                if ( hitFlag == 1 && !this.invisible) {
                    if (!this.nonDamage && !this.invincible){
                        /*
                        this.lastBossState = this.BossState;
                        this.damage(nowStatus.AP,0,0,false,false);
                        this.BossState = "damage";
                        this.myAudioHandlers.damage = SEM.play(
                            "boss_damaged",{
                            volume : SEvolume/100,
                            pan : 0.0,
                            loop : false
                        });
                        */
                        this.takehurt(nowStatus.AP,0,0,false,false);
                        //this.sendVibrateRequest(30,-3,3);
                    } else {
                        this.soundPlay(
                            "pla_noDamaged",
                            "damage",
                            SEvolume/100
                        );
                        /*
                        this.myAudioHandlers.damage = SEM.play(
                            "pla_noDamaged",{
                            volume : SEvolume/100,
                            pan : 0.0,
                            loop : false
                        });
                        */
                        this.sendVibrateRequest(30,-1,1);
                    }
                }
            }
            hitFlag = this.hitCheck(
                player.px,
                player.py,
                player.pz,
                player.BBsx,
                player.BBsy,
                player.BBsz,
                this.px,
                this.py,
                this.pz,
                this.sx*0.75,
                this.sy*0.75,
                this.sz*0.75
            );

            if (this.hp <= 0){
                this.BossState = "died";
                EnM.Disable();
                setIsNowBossAnimationF(true);
            } else if (hitFlag && this.giveDamage){
                player.damage(this.playerHurtPoint,this.px,this.py,this.doSlipDamage,this.doNkockBack);
                /*
                if (!player.EVLOCK) {
                    player.setVectorNoLimit(
                        Math.sign(player.px-this.px)*Math.abs(player.vx)*2/3,
                        Math.sign(player.py-this.py)*Math.abs(player.vy)*2/3
                    );
                    if(player.pz >= 0) {
                        player.ZAxisJump(-4);
                        player.setPos(player.px,player.py,-1);
                    }
                }
                */
                player.EVLOCK = true;
            }
            if (player.EVLOCK && player.pz >= 0) {
                player.EVLOCK = false;
            }

        }

        this.doAsyncVibrateRequest();
        
    }

}