//たった一人でこの量のエンジンをくみ上げた私に称賛を。
/*
    Project start at 2026 / 05 ...?
    Release on 2026 / 12 / 01
    All Rights Reserved By Tomechan!
*/

//"use strict";
import { Images } from "./ImgLoader.mjs";                                   //イメージクラス
import { fetchJSON } from "./FetchJSON.mjs";                                //JSONファイルの読み取り関数
//タイルレンダリング
import { showTILESIZE, TileRender } from "./TileRender.mjs";                //タイルレンダークラス
import { TILESIZE } from "./TileRender.mjs";                                //タイルサイズ定数
import { imgRender } from "./ImgRender.mjs";                                //イメージレンダー
//スプライト、NPC
import { Healer, HealerManager, NowCanvasContext, setIsNowBossAnimationF, sprite } from "./Sprite.mjs";                    //スプライトクラス
import { Enemy } from "./Sprite.mjs";                                       //エネミークラス
import { EnemyManager } from "./Sprite.mjs";                                //エネミーマネジメントクラス
import { Effect } from "./Sprite.mjs";                                      //エフェクトクラス
import { EffectManager } from "./Sprite.mjs";                               //エフェクトマネジメントクラス
import { Boss } from "./Sprite.mjs";                                        //ボスクラス
import { isNowBossAnimation } from "./Sprite.mjs";                          //ボスアニメーションフラグ
import { hitWallCheck } from "./Sprite.mjs";

//UI描画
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
import { clearConfig } from "./UI.mjs";

//ポリゴン描画関係（めっちゃ不要）
import { TexRen } from "./TriRender.mjs";
import { setContextForBuf } from "./TriRender.mjs";
import { clearZBuffer } from "./TriRender.mjs";
import { renderZBuffer } from "./TriRender.mjs";

/*
import { audio } from "./audioPlayer.mjs";                                 //オーディオクラス
import { audioCTX } from "./audioPlayer.mjs";                               //オーディオコンテキスト
*/
import { audio } from "./AudioPlay.mjs";                                 //オーディオクラス


//読み込みフラグオン
let loading = 1;

//日本語モードですか？
let isJP = true;


const ORGmodeTXTstyle = window.getComputedStyle(document.querySelector(".ORG-MODE-shown")).display;
const FPSmodeTXTstyle = window.getComputedStyle(document.querySelector(".FPS-MODE-shown")).display;
//console.log(ORGmodeTXTstyle);
//console.log(FPSmodeTXTstyle);

//デバッグモードの切り替え
const debugButton = document.getElementById("debugButton");
//無敵化ボタン
const playerInvincibleButton = document.getElementById("playerInvincible");
//カメラモードのセレクト
const cameraFurtureTestingButton = document.getElementById("cameraTest");
//
const speakerSwicthElm = document.getElementById("speakerSwitch");
//console.log(speakerSwicthElm.id);

export let fps = 0;
export let frameDelta = 16.67;
let lastFrameTime = 0;
export let fpsFrameCount = 0;
let fpsElapsed = 0;
let fpsSampleStart = 0;
//あまりにも過剰な性能
export let GLOBAL_PASSED_FRAME_COUNTER = 0n;


//export let DebugMode = true;
export let DebugMode = false;
//以下、製品版はconstにしておく変数
let cameraMode = 0; //0はだいたい追従
let playerDebugInvincibleF = true; //falseは当たり前だがnot無敵

//BGMいる？
let onBGM = true;
let onSE = true;

//ボリューム
export let BGMvolume = 40;
export let SEvolume = 50;
let lastBGMvolume = BGMvolume;
let lastSEvolume = SEvolume;
let instantBGMvolChange = 0;
let instantSEvolChange = 0;

export function BGMvolumeInstantChange(value){
    instantBGMvolChange = Math.min(1,Math.max(-1,value));
}
export function SEvolumeInstantChange(value){
    instantSEvolChange = Math.min(1,Math.max(-1,value));
}


//入れるステージリスト
export let enableGoStageList = [1,1,1,0,1];

const CRT_Effect = false;

export let actionStop = false;
export let renderStop = false;

export const TextSize = 28;

//固定値、コンストラクタ取得

const FINC = document.getElementById("GameCanvas");
const fctx = FINC.getContext("2d");

//const canvas = document.createElement("canvas");
const canvas = document.getElementById("GameCanvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });

canvas.width = FINC.width;
canvas.height = FINC.height;
const initCanvasHeight = FINC.height;                     //初期キャンバスのサイズ高さ
const initCanvasWidth = FINC.width;                       //初期キャンバスのサイズ幅
//FINC.width = FINC.width*2/3;
//FINC.height = FINC.height*2/3;
ctx.fillStyle = "rgb(0,0,0)";
ctx.font = `${TextSize}px monospace`;
ctx.textBaseline = "hanging";
ctx.textAlign = "left";
ctx.textBaseline = "top";
ctx.fillText("Now Loading... Please wait a moment.",0,0);
ctx.fillText("State : getting variable's memory spaces",0,TextSize);
export let textRenderRequestList = {};

const canvasDefaultMult = 1;                                //デフォルト拡大値
let canvasMult = canvasDefaultMult;                         //キャンバスの拡大比

const ScreenB = document.createElement("canvas");           //スクリーンバッファ取得
const ScB = ScreenB.getContext("2d");                       //2Dメソッド取得
ScB.font = `${TextSize}px monospace`;
ScB.textBaseline = "middle";
const BufferRatio = 3/4;
export const ScWidth = 960;                                       //バッファ横サイズ
export const ScHeight = ScWidth*BufferRatio;                       //バッファ縦サイズ
export let BtoCRatioX = canvas.width/ScWidth;
export let BtoCRatioY = canvas.height/ScHeight;
let CtoBRatioX = ScWidth/canvas.width;
let CtoBRatioY = ScHeight/canvas.height;
ScreenB.height = ScHeight;                                  //バッファ縦サイズ初期化
ScreenB.width = ScWidth;                                    //バッファ横サイズ初期化


const baseTXTBufX = 19;
const baseTXTBufY = 7;

//UI関連初期化
setContext(canvas,ctx);
//setContext(ScreenB,ScB);
setTextBuffer(baseTXTBufX,baseTXTBufY,TextSize);
setTextStyle("monospace","start","alphabetic");


//スプライトの描画先の設定
NowCanvasContext(ScreenB,ScB);

//ドットくっきり～
ctx.imageSmoothingEnabled = false;

//プレイヤーの基本移動速度

//                  クラス定義

//キー入力を持つためだけの構造体
class key {
    constructor(){
        this.key = {
            "KeyW" : false ,
            "KeyA" : false ,
            "KeyS" : false ,
            "KeyD" : false ,
            "KeyZ" : false ,
            "KeyX" : false ,
            "KeyC" : false ,
            "KeyQ" : false ,
            "KeyE" : false ,
            "KeyF" : false ,
            "KeyV" : false ,
            "Space" : false ,
            "ShiftLeft" : false ,
            "ArrowUp" : false ,
            "ArrowDown" : false ,
            "ArrowLeft" : false ,
            "ArrowRight" : false ,
            "Desision" : false
        }
    }
}
//ユーザーのキー情報を更新するクラス
class usrKey {
    constructor(){
        this.lastkeyLeft = false;
        this.lastkeyRight = false;
        this.lastkeyUp = false;
        this.lastkeyDown = false;
        this.pulsekeyLeft = false;
        this.pulsekeyRight = false;
        this.pulsekeyUp = false;
        this.pulsekeyDown = false;

        this.keyLeft = false;
        this.keyRight = false;
        this.keyUp = false;
        this.keyDown = false;
        this.keyJump = false;
        
        this.lastkeyA_button = false;
        this.lastkeyB_button = false;
        this.lastkeyC_button = false;
        this.pulsekeyA_button = false;
        this.pulsekeyB_button = false;
        this.pulsekeyC_button = false;
        
        this.keyA_button = false;
        this.keyB_button = false;
        this.keyC_button = false;
        this.keyQuit = false;
        
        this.lastkeyPause = false;
        this.pulsekeyPause = false;
        this.keyPause = false;

        this.lastDesisionKey = false;
        this.pulseDesisionKey = false;
        this.DesisionKey = false;
    }
    pulseSet(){
        if (this.keyA_button && !this.lastkeyA_button){
            this.pulsekeyA_button = true;
        } else {
            this.pulsekeyA_button = false;
        }
        if (this.keyB_button && !this.lastkeyB_button){
            this.pulsekeyB_button = true;
        } else {
            this.pulsekeyB_button = false;
        }
        if (this.keyC_button && !this.lastkeyC_button){
            this.pulsekeyC_button = true;
        } else {
            this.pulsekeyC_button = false;
        }
        if (this.keyPause && !this.lastkeyPause){
            this.pulsekeyPause = true;
        } else {
            this.pulsekeyPause = false;
        }

        if (this.DesisionKey && !this.lastDesisionKey){
            this.pulseDesisionKey = true;
        } else {
            this.pulseDesisionKey = false;
        }

        if (this.keyLeft && !this.lastkeyLeft){
            this.pulseKeyLeft = true;
        } else {
            this.pulseKeyLeft = false;
        }
        if (this.keyRight && !this.lastkeyRight){
            this.pulseKeyRight = true;
        } else {
            this.pulseKeyRight = false;
        }
        if (this.keyUp && !this.lastkeyUp){
            this.pulseKeyUp = true;
        } else {
            this.pulseKeyUp = false;
        }
        if (this.keyDown && !this.lastkeyDown){
            this.pulseKeyDown = true;
        } else {
            this.pulseKeyDown = false;
        }

        this.lastkeyLeft = this.keyLeft;
        this.lastkeyRight = this.keyRight;
        this.lastkeyUp = this.keyUp;
        this.lastkeyDown = this.keyDown;

        this.lastkeyA_button = this.keyA_button;
        this.lastkeyB_button = this.keyB_button;
        this.lastkeyC_button = this.keyC_button;
        this.lastkeyPause = this.keyPause;

        this.lastDesisionKey = this.DesisionKey;
    }
}
//カメラ座標を保持する構造体
class camera {
    constructor(){
        //カメラ基本情報
        this.camX = 0;
        this.camY = 0;
        this.farZ = 1;
        //カメラオフセット
        this.offX = 0;
        this.OffY = 0;
        //バイブレートエフェクト関連
        this.vibMX = 0;
        this.vibMY = 0;
        this.vibmX = 0;
        this.vibmY = 0;
        //フレームカウンタ
        this.frameC = 0;
        this.frameN = 0;
        this.frameF = 1;

        //UIテキスト関連
        /**
         * データは[テキスト , パラメータ]の構造で、パラメータはJSON形式である。
         * 使えるパラメータ：
         * @param {Boolean} plaLock プレイヤーをロックするかどうか
         * @param {Boolean} hasUIBox UIボックスを使用するか
         * @param {Number} type エフェクトタイプ
         * @param {Boolean} isFadeIn フェードインして表示するか
         * @param {Boolean} isFadeOut フェードアウトして表示するか
        */
        this.requestList = [];
        /**
         * 表示するテキストがそのままキー名になる
         * @param {Number} state
         * @param {Number} R
         * @param {Number} G
         * @param {Number} B
         * @param {Number} A
         * @param {Number} vR
         * @param {Number} vG
         * @param {Number} vB
         * @param {Number} vA
         */
        this.processingList = {};

        //バッファスクリーンレイヤ関連（上層レイヤー）
        this.scR = 255;
        this.scG = 255;
        this.scB = 255;
        this.scA = 255;
        //RGBA非同期カラー変更加算値
        this.asyncFadeVR = 0;
        this.asyncFadeVG = 0;
        this.asyncFadeVB = 0;
        this.asyncFadeVA = 0;
        //RGBA非同期カラー変更を勝手に終了していいか
        this.asyncFadeVZeroclearF = true;
        //RGBA非同期カラー変更終了の通知
        this.asyncInterruptR = false;
        this.asyncInterruptG = false;
        this.asyncInterruptB = false;
        this.asyncInterruptA = false;
        //RGBA非同期カラー変更終了の通知を待っているかどうか
        this.asyncInterruptWaitingR = false;
        this.asyncInterruptWaitingG = false;
        this.asyncInterruptWaitingB = false;
        this.asyncInterruptWaitingA = false;

        //オーバーレイカラー（下層レイヤー）
        this.BGRayColor = {
            "R" : 255,
            "G" : 255,
            "B" : 255,
            "A" : 0
        };

        //スクリーンエフェクト関連
        this.effectMode = 0;
        this.e_valX = 0;
        this.e_valY = 0;
        this.e_valZ = 0;
        this.e_valW = 0;
        this.e_valU = 0;
        this.e_valV = 0;
        this.ScHScrBuffer = [];
        this.ScWScrBuffer = [];
        for (let i = 0; i<ScHeight; i++){
            this.ScHScrBuffer.push(0);
        }
        for (let i = 0; i<ScWidth; i++){
            this.ScWScrBuffer.push(0);
        }
    }

    setVibCamera(maxX,maxY,frame,minX = -maxX, minY = -maxY){
        this.vibMX = maxX;
        this.vibMY = maxY;
        this.vibmX = minX;
        this.vibmY = minY;
        this.frameN = frame;
        this.frameC - 0;
        this.frameF = 0;
    }

    VibCamera(){
        if (this.frameF != 0) {
            this.frameC = 0;
            this.vibMX = 0;
            this.vibMY = 0;
            this.vibmX = 0;
            this.vibmY = 0;
        } else {
            this.frameC++;
        }

        if (this.frameC >= this.frameN){
            this.frameF = 1;
        } else {
            screenSetOffsetRand(
                Math.round(this.vibMX*((this.frameN-this.frameC)/this.frameN)),
                Math.round(this.vibMY*((this.frameN-this.frameC)/this.frameN)),
                Math.round(this.vibmX*((this.frameN-this.frameC)/this.frameN)),
                Math.round(this.vibmY*((this.frameN-this.frameC)/this.frameN))
            );
        }
        /*
        console.log(`
                FC : ${this.frameC},
                FN : ${this.frameN},
                FC/FN : ${(this.frameN-this.frameC)/this.frameN},
            `)
        */
    }

    setCameraEffect(mode, x = this.e_valX, y = this.e_valY, z = this.e_valZ, w = this.e_valW, u = this.e_valU, v = this.e_valV){
        this.effectMode = mode;
        this.e_valX = x;
        this.e_valY = y;
        this.e_valZ = z;
        this.e_valW = w;
        this.e_valU = u;
        this.e_valV = v;

    }

    /**
     * バッファスクリーン全体にかかるカラーレイヤ（以下バッファスクリーンレイヤ）の調整。
     * すべてcharサイズ(1 Byte)である。
     * @param {Number} R レッド
     * @param {Number} G グリーン
     * @param {Number} B ブルー
     * @param {Number} A 透明度。高ければ高いほど透過する
     */
    setScreenColor(R,G,B,A){
        /*
            this.scR = mod(R,255);
            this.scG = mod(G,255);
            this.scB = mod(B,255);
            this.scA = mod(A,255);
        */

        this.scR = Math.min(255,Math.max(0,R));
        this.scG = Math.min(255,Math.max(0,G));
        this.scB = Math.min(255,Math.max(0,B));
        this.scA = Math.min(255,Math.max(0,A));

        
    }
    
    setBGRayColor(R,G,B,A){
    
        this.BGRayColor.R = Math.min(255,Math.max(0,R));
        this.BGRayColor.G = Math.min(255,Math.max(0,G));
        this.BGRayColor.B = Math.min(255,Math.max(0,B));
        this.BGRayColor.A = Math.min(255,Math.max(0,A));
        
    }
    
    /**
     * バッファスクリーンカラーの成分の変化を実数値で変化させる
     * @param {Number} vR 変化ベクトルレッド
     * @param {Number} vG 変化ベクトルグリーン
     * @param {Number} vB 変化ベクトルブルー
     * @param {Number} vA 変化ベクトル透明度
     */
    setScreenColorRelative(vR = 0, vG = 0, vB = 0, vA = 0){
        
        this.scR += vR;
        this.scG += vG;
        this.scB += vB;
        this.scA += vA;
        
        /*
            this.scR = mod(this.scR,255);
            this.scG = mod(this.scG,255);
            this.scB = mod(this.scB,255);
            this.scA = mod(this.scA,255);
        */
        
        this.scR = Math.min(255,Math.max(0,this.scR));
        this.scG = Math.min(255,Math.max(0,this.scG));
        this.scB = Math.min(255,Math.max(0,this.scB));
        this.scA = Math.min(255,Math.max(0,this.scA));

    }

    setBGRayColorRelative(vR = 0, vG = 0, vB = 0, vA = 0){
        
        this.BGRayColor.R += vR;
        this.BGRayColor.G += vG;
        this.BGRayColor.B += vB;
        this.BGRayColor.A += vA;
        
        this.BGRayColor.R = Math.min(255,Math.max(0,this.BGRayColor.R));
        this.BGRayColor.G = Math.min(255,Math.max(0,this.BGRayColor.G));
        this.BGRayColor.B = Math.min(255,Math.max(0,this.BGRayColor.B));
        this.BGRayColor.A = Math.min(255,Math.max(0,this.BGRayColor.A));

    }

    /**
     * 
     * @param {Hex} IF  [RGBA]の4bitのフラグデータ
     * @param {Hex} IWF [RGBA]の4bitのフラグデータ
     */
    setAsyncInterruptFlag(IF,IWF){
        
        //純粋な真偽値にするために二重否定を使う。( !!(1) == true , !!(0) == false のため)

        this.asyncInterruptR = !!(0b1000 & IF);
        this.asyncInterruptG = !!(0b0100 & IF);
        this.asyncInterruptB = !!(0b0010 & IF);
        this.asyncInterruptA = !!(0b0001 & IF);
        
        this.asyncInterruptWaitingR = !!(0b1000 & IWF);
        this.asyncInterruptWaitingG = !!(0b0100 & IWF);
        this.asyncInterruptWaitingB = !!(0b0010 & IWF);
        this.asyncInterruptWaitingA = !!(0b0001 & IWF);

    }
    
    /**
     * バッファスクリーンカラーの成分の変化を固定実数値で非同期的に変化させる
     * @param {Number} R 変化ベクトルレッド
     * @param {Number} G 変化ベクトルグリーン
     * @param {Number} B 変化ベクトルブルー
     * @param {Number} A 変化ベクトル透明度
     * @param {Boolean} byMaxF いずれかが255か0で変化を終了させるかフラグ。デフォルトはtrue。
     * @param {Boolean} keepNow 現在の通知状態や通知待ち状態を保持する。falseなら手動指定。
     * @param {Boolean} IWF_R 非同期処理の通知待ちか？
     * @param {Boolean} IWF_G 非同期処理の通知待ちか？
     * @param {Boolean} IWF_B 非同期処理の通知待ちか？
     * @param {Boolean} IWF_A 非同期処理の通知待ちか？
     * @param {Boolean} IF_R 非同期処理の通知オンか？
     * @param {Boolean} IF_G 非同期処理の通知オンか？
     * @param {Boolean} IF_B 非同期処理の通知オンか？
     * @param {Boolean} IF_A 非同期処理の通知オンか？
     */
    setAsyncFadeScreenColor(R,G,B,A,byMaxF = true, keepNow = true, IWF_R = true, IWF_G = true, IWF_B = true, IWF_A = true, IF_R = false, IF_G = false, IF_B = false, IF_A = false){
        
        this.asyncFadeVZeroclearF = byMaxF;

        this.asyncFadeVR = R;
        this.asyncFadeVG = G;
        this.asyncFadeVB = B;
        this.asyncFadeVA = A;

        if (!keepNow){
            this.asyncInterruptR = IF_R;
            this.asyncInterruptWaitingR = IWF_R;

            this.asyncInterruptG = IF_G;
            this.asyncInterruptWaitingG = IWF_G;

            this.asyncInterruptB = IF_B;
            this.asyncInterruptWaitingB = IWF_B;

            this.asyncInterruptA = IF_A;
            this.asyncInterruptWaitingA = IWF_A;
        }
    }

    doCameraEffect(x = this.e_valX, y = this.e_valY, z = this.e_valZ, w = this.e_valW, u = this.e_valU, v = this.e_valV){

        this.e_valX = x;
        this.e_valY = y;
        this.e_valZ = z;
        this.e_valW = w;
        this.e_valU = u;
        this.e_valV = v;

        if (this.effectMode == 1){
            /* 
                effectMode == 2 => 縦波揺れ
                X ... 周波数
                Y ... 振幅
                Z ... ノイズ強度
                W ... 位相
                U ... 位相速度
            */
            for (let i = 0; i<ScHeight; i++){
                this.ScHScrBuffer[i] = this.e_valY*Math.sin(this.e_valX*radians(i+this.e_valW))+randFloat(-this.e_valZ,this.e_valZ);
            }
            
            this.e_valW += this.e_valU;
            this.e_valW = mod(this.e_valW,360/this.e_valX);
            //console.log(this.e_valW);

        } else if (this.effectMode == 2){
            /* 
                effectMode == 2 => 横波揺れ
                X ... 周波数
                Y ... 振幅
                Z ... ノイズ強度
                W ... 位相
                U ... 位相速度
            */
            for (let i = 0; i<ScWidth; i++){
                this.ScWScrBuffer[i] = this.e_valY*Math.sin(this.e_valX*radians(i+this.e_valW))+randFloat(-this.e_valZ,this.e_valZ);
            }
            
            this.e_valW += this.e_valU;
            this.e_valW = mod(this.e_valW,360);

        }

        /*
        if (
            this.asyncFadeVZeroclearF && 
            (
                //いずれかの色が最大値(255)か最小値(0)をとったらtrue
                (this.scR >= 255 || this.scR <= 0) || 
                (this.scG >= 255 || this.scG <= 0) || 
                (this.scB >= 255 || this.scB <= 0) || 
                (this.scA >= 255 || this.scA <= 0)
            )
        ){
            this.setAsyncFadeScreenColor(0,0,0,0,true);
        }
        */
        
        if (this.asyncFadeVZeroclearF){

            //各色が最大値(255)か最小値(0)をとったらtrue
            if (this.scR >= 255 || this.scR <= 0) {
                this.setAsyncFadeScreenColor(
                    0,
                    this.asyncFadeVG,
                    this.asyncFadeVB,
                    this.asyncFadeVA,
                    this.asyncFadeVZeroclearF,
                    true
                );

                if (!this.asyncInterruptR && this.asyncInterruptWaitingR) {
                    console.log(`R Interrupt! IF:${this.asyncInterruptR},IWF:${this.asyncInterruptWaitingR}`);
                    this.asyncInterruptR = true;
                    this.asyncInterruptWaitingR = false;
                } else {
                    this.asyncInterruptR = false;
                    this.asyncInterruptWaitingR = false;
                }

            }

            if (this.scG >= 255 || this.scG <= 0) {
                this.setAsyncFadeScreenColor(
                    this.asyncFadeVR,
                    0,
                    this.asyncFadeVB,
                    this.asyncFadeVA,
                    this.asyncFadeVZeroclearF,
                    true
                );

                if (!this.asyncInterruptG && this.asyncInterruptWaitingG) {
                    console.log(`G Interrupt! IF:${this.asyncInterruptG},IWF:${this.asyncInterruptWaitingG}`);
                    this.asyncInterruptG = true;
                    this.asyncInterruptWaitingG = false;
                } else {
                    this.asyncInterruptG = false;
                    this.asyncInterruptWaitingG = false;
                }

            }

            if (this.scB >= 255 || this.scB <= 0) {
                this.setAsyncFadeScreenColor(
                    this.asyncFadeVR,
                    this.asyncFadeVG,
                    0,
                    this.asyncFadeVA,
                    this.asyncFadeVZeroclearF,
                    true
                );

                if (!this.asyncInterruptB && this.asyncInterruptWaitingB) {
                    console.log(`B Interrupt! IF:${this.asyncInterruptB},IWF:${this.asyncInterruptWaitingB}`);
                    this.asyncInterruptB = true;
                    this.asyncInterruptWaitingB = false;
                } else {
                    this.asyncInterruptB = false;
                    this.asyncInterruptWaitingB = false;
                }

            }

            if (this.scA >= 255 || this.scA <= 0) {
                this.setAsyncFadeScreenColor(
                    this.asyncFadeVR,
                    this.asyncFadeVG,
                    this.asyncFadeVB,
                    0,
                    this.asyncFadeVZeroclearF,
                    true
                );

                if (!this.asyncInterruptA && this.asyncInterruptWaitingA) {
                    console.log(`A Interrupt! IF:${this.asyncInterruptA},IWF:${this.asyncInterruptWaitingA}`);
                    this.asyncInterruptA = true;
                    this.asyncInterruptWaitingA = false;
                } else {
                    this.asyncInterruptA = false;
                    this.asyncInterruptWaitingA = false;
                }

            }

        }

        

        this.setScreenColorRelative(
            this.asyncFadeVR,
            this.asyncFadeVG,
            this.asyncFadeVB,
            this.asyncFadeVA
        )

    }

    //おそらく未使用メソッド
    /**
     * 
     * @param {String} text 
     * @param {Object} option 
     * @param {Boolean} [option.plaLock=false] プレイヤーをロックするかどうか
     * @param {Boolean} [option.hasUIBox=false] UIボックスを使用するか
     * @param {Number} [option.type=0] エフェクトタイプ
     * @param {Boolean} [option.isFadeIn=true] フェードインして表示するか
     * @param {Boolean} [option.isFadeOut=true] フェードアウトして表示するか
     */
    addTextRequest(text, option = {}){
        const {
            plaLock = false,
            hasUIBox = false,
            type = 0,
            isFadeIn = true,
            isFadeOut = true
        } = option;


    }
}
class stage {
    constructor(ST){
        this.StType = ST;
        this.StageFrameC = {
            "Default" : 0,
            "stopPlayer" : 0,
            "bubbleRepeat" : 0
        };
        this.StageFrameCountingF = {
            "Default" : false,
            "stopPlayer" : false,
            "bubbleRepeat" : false
        };
    }

    setCountEvent(eventName){
        this.StageFrameC[eventName] = 0;
        this.StageFrameCountingF[eventName] = false;
    }

    /**
     * @param {Number} frame カウントするフレーム数
     * @param {String} en カウントするイベントキー
     * @returns 
     */
    countFrame(frame,en = "Default"){
        let cf = this.StageFrameCountingF[en];
        let c = this.StageFrameC[en];
        if (!cf) {
            cf = true;
            c = frame;
        } else {
            c--;
        }
        if (c == 0) {
            cf = false;
            c = 0;
            this.StageFrameCountingF[en] = cf;
            this.StageFrameC[en] = c;
            return 1;
        } else {
            this.StageFrameCountingF[en] = cf;
            this.StageFrameC[en] = c;
            return 0;
        }

    }

    deleteCount(en = "Default"){
        delete this.StageFrameC[en];
        delete this.StageFrameCountingF[en];
    }
    /**
     * @param {Number} frame カウントするフレーム数
     * @returns {Number} 1なら動ける
     */
    stopPlayerByFrame(frame){
        if (!this.countFrame(frame,"stopPlayer")) {
            player.stop = true;
            return 0;
        } else {
            player.stop = false;
            return 1;
        }
    }

    stopPlayer(flag){
        player.stop = flag;
    }

    /**
     * @param {String} name MapsやMapCollisionsに格納してあるキーの名前。ステージタイプになる
     */
    async changeStage(name){
        await setStage(name);
        this.StType = name;
    }

}
class status {
    /**
     * @param {number} AP 攻撃力
     * @param {number} MP MP
     * @param {number} DP 防御力
     * @param {number} SPD すばやさ
     * @param {number} STM スタミナ
     * @param {number} MHP HP
     */
    constructor(AP = 0,MP = 0,DP = 0,SPD = 0,STM = 0,MHP = 0){
        //Attack Power
        this.AP = AP;
        //Magic Power
        this.MP = MP;
        //Difence Power
        this.DP = DP;
        //Speed
        this.SPD = SPD;
        //Stamina
        this.STM = STM;
        //Max HP
        this.MHP = MHP;
        
    }

    setStatus(AP,MP,DP,SPD,STM,MHP){
        //Attack Power
        this.AP = AP;
        //Magic Power
        this.MP = MP;
        //Difence Power
        this.DP = DP;
        //Speed
        this.SPD = SPD;
        //Stamina
        this.STM = STM;
        //Max HP
        this.MHP = MHP;
    }

}
class Pad {
    constructor(){
        //このspx,spyプロパティはスクリーン座標(GameCanvas上での座標)を指すので注意
        this.spx = 0;
        this.spy = 0;
        this.sx = 0;
        this.sy = 0;
        //Touched Normalized Vector N (タッチされた場所を指す正規化ベクトル)
        this.tnvx = 0;
        this.tnvy = 0;
        //タッチのブール値
        this.touched = false;
        this.lastTouched = false;
        this.pulseTouched = false;
        //"circle" , "square"のいずれか。circleはsxを直径として扱う。
        this.shape = "circle";
        //RGBA
        this.color = [128,128,128,128];

    }

    colorChange(R,G,B,A){

        this.color = [mod(R,256),mod(G,256),mod(B,256),mod(A,256)];

    }

    setTouchedState(){

        if (!this.lastTouched && this.touched){
            this.pulseTouched = true;
        } else {
            this.pulseTouched = false;
        }
        this.lastTouched = this.touched;

    }

}

//初期化（プロミスオブジェクトだとグローバルにならないため入れれない）

//マップ、コリジョンの辞書
export const Maps = {};
export const MapCollisions = {};
export const MapJSONs = {};

//ユーザーがアクションを起こしたかどうか
export let isUserGesture = "yet";

//今ロードされているマップ、コリジョンデータ
let NowMap;
let NowMapCollision;
let NowMapJSON;
export let mapDescriptionList = {};
export let NowBoss;

let showHP = false;

//不要。デバッグ用
let frameC = 0;
let frame = 0;

//キー入力関連
const Keys = {};
const lastKeys = {};

export const VecDirList = [
    [0,-1],
    [0.7,-0.7],
    [1,0],
    [0.7,0.7],
    [0,1],
    [-0.7,0.7],
    [-1,0],
    [-0.7,-0.7],
]

export const img = new Images();                                 //イメージインスタンス
export const IR = new imgRender(ScreenB,ScB);                    //イメージレンダークラス
//なにもない（null）に割り当てる画像の読み込み
await img.AddImg("null","./assets/tiles/nullImage.png");


const TexImg = new Images();
const TrR = new TexRen(TexImg);
setContextForBuf(canvas,ctx);


//マネージャー系
export const EnM = new EnemyManager(100);
export const EfM = new EffectManager(200);
export const HlM = new HealerManager(200);
const TR = new TileRender(ScreenB,ScB);                     //タイルレンダーインスタンス
export const AuM = new audio();                             //オーディオインスタンス
const audioInfo = {};
export const SEM = new audio();                             //効果音インスタンス

//拡大率変更
//TR.TILESIZEUpdate(80,32);
TR.TILESIZEUpdate(80,32);
//マップ、移動時のデルタベクトル
export let VisualDeltaVector = TILESIZE/showTILESIZE;
export let deltaVector = VisualDeltaVector*(16.6/25);
export let fpsdelta = (16.6/25);
export let mapWidth = 0;
export let mapHeight = 0;
//キー入力
export const keyInput = new key();                                 //キー入力の保持
const playerKey = new usrKey();                             //ユーザーのキー保持

//マウス、操作方法を管理する
export let keyConfig = 0;
export let mouseClick = false;
export let mouseX = 0;
export let mouseY = 0;

let setting = false;

//レンダリングする際のカメラオブジェクト
export const playerCamera = new camera();                          //プレイヤーカメラ座標の保持
export const bossCamera = new camera();
export const renderCamera = new camera();                          //レンダリング座標

let lastCameraX = 0;
let lastCameraY = 0;

export const mainStage = new stage("Map_1");
let stageChangeRequest = null;

//DebugStage.setCountEvent("stopPlayer");
//let test = 0;

//クリアしたかフラグ兼クリアモーションのステート
let stageClear = 0;
let stageClearTime = 0;

let jsonData = undefined;

//ポーズフラグ
export let isPause = false;
export let toFadeStage = false;

//ステージセレクト関連
let isStageSelect = 0;
let stageNum = 0;

//プレイヤー単位基本サイズ
const plSizeX = TILESIZE;
const plSizeY = TILESIZE;
const plSizeZ = TILESIZE*1.5;
//プレイヤーの基本移動スピード
let playerBaseAcs = 0;
//ポーズ中のカーソルの位置
let pauseCursorItem = 0;

//プレイヤーオブジェクト
export let nowStatus = new status(0,0,0,0,0,0);
//export const knightStatus =     new status(24,15,18,18,50,60);
export const archerStatus =     new status(15,20,15,24,38,50);
export const magicianStatus =   new status(12,42,10,20,32,45);
export const knightStatus =     new status(5,5,18,18,50,12);
export let player = new sprite(
    0,
    0,
    plSizeX,
    plSizeY,
    plSizeZ,
    "player",
    knightStatus.MHP,
    knightStatus.MHP,
    knightStatus.STM,
    knightStatus.STM,
    knightStatus.SPD
);
let playerUnder = new sprite(
    0,
    0,
    plSizeX,
    plSizeY,
    plSizeZ,
    "player",
    knightStatus.MHP,
    knightStatus.MHP,
    knightStatus.STM,
    knightStatus.STM,
    knightStatus.SPD
);

/*
const movePad = { "x": 0 , "y": 0 , "sx": showTILESIZE , "sy": showTILESIZE , "color" : [128,128,128,128] , "shape" : "circle"};
const jumpPad = { "x": 0 , "y": 0 , "sx": showTILESIZE , "sy": showTILESIZE , "color" : [128,128,128,128] , "shape" : "circle"};
const stepPad = { "x": 0 , "y": 0 , "sx": showTILESIZE , "sy": showTILESIZE , "color" : [128,128,128,128] , "shape" : "circle"};
const attackPad = { "x": 0 , "y": 0 , "sx": showTILESIZE , "sy": showTILESIZE , "color" : [128,128,128,128] , "shape" : "circle"};
*/


let lastPlayerState = null;

//効果音ハンドラたち
let seHandler_pla_damaged = null;
let seHandler_pla_step = null;
let seHandler_pla_jump = null;
let seHandler_pla_attack = null;
let seHandler_pla_healing = null;

let seHandler_NowBoss_damaged = null;
let seHandler_NowBoss_action = null;

let BGM_Handler = null;

//最適化変数
let tempDir = 0;

//プレイヤーのグラフィックのトリミング位置の保存
let playerImgTrimStX = 0;
let playerImgTrimStY = 0;
let playerLegImgTrimStX = 0;
let playerLegImgTrimStY = 0;
//プレイヤーのグラフィック基本単位
const UnitPlayerGSizeX = 32;
const UnitPlayerGSizeY = 48;

//タッチ操作用のMapオブジェクト
const activePointers = new Map();

//タッチパッドオブジェクト
const movePad = new Pad();
const jumpPad = new Pad();
const stepPad = new Pad();
const attackPad = new Pad();

/*  0...standing
    1...walking
    2...running
    3...jumping
    4...attacking
    5...damaging
*/
//ステータス関連
export const plaAttackAABB = new sprite(player.px,player.py,0,0,0,"PlaAtAABB");

//              時間がかかる初期化
function waitForCanvasClick() {
    return new Promise((resolve) => {
        canvas.addEventListener('click', (event) => {
        // クリックされた座標も取得して返す
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        resolve({ x, y, event });
        }, { once: true });
    });
}
Promise.all([

    
    setShowingHowToPlay(),
    console.log("initalizing start!"),

    //むちゃくそ強引な実行（カッコをつけて無理やり関数化して実行する）
    //(()=>[])(),
    (async () => {
        try {

            ctx.fillStyle = "rgb(255,255,255)";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "rgb(0,0,0)";
            ctx.fillText("Now Loading... Please wait a moment.",0,0);
            ctx.fillText("State : Loading Map data asstes",0,TextSize);
            
            /*
            const MDpromise = await Promise.all([
                //デバッグステージのデータ読み込み（「Debug」として追加）
                //マップデータはJSONファイルから先に読む（TileRenderクラスのnewLoadMapメソッドがJSONファイルを利用するため）
                MapJSONs["Map_1"] = await fetchJSON("./assets/maps/Map1.json"),
                MapJSONs["Map_2"] = await fetchJSON("./assets/maps/Map2.json"),
                MapJSONs["Map_3"] = await fetchJSON("./assets/maps/Map3.json"),
                MapJSONs["Map_4"] = await fetchJSON("./assets/maps/Map4.json"),
                MapJSONs["GrandFloor"] = await fetchJSON("./assets/maps/Map5.json"),
                MapJSONs["water_debug"] = await fetchJSON("./assets/maps/Map7.json"),
                MapJSONs["Debug"] = await fetchJSON("./assets/maps/Debug1.json"),
                MapJSONs["Debug2"] = await fetchJSON("./assets/maps/Debug2.json"),

                mapDescriptionList["Map_1"] = MapJSONs["Map_1"].Description,
                Maps["Map_1"] = TR.newLoadMap(MapJSONs["Map_1"],"./assets/maps/Map1.txt"),
                MapCollisions["Map_1"] = TR.newLoadMap(MapJSONs["Map_1"],"./assets/maps/Map1_C.txt"),
                
                mapDescriptionList["Map_2"] = MapJSONs["Map_2"].Description,
                Maps["Map_2"] = TR.newLoadMap(MapJSONs["Map_2"],"./assets/maps/Map2.txt"),
                MapCollisions["Map_2"] = TR.newLoadMap(MapJSONs["Map_2"],"./assets/maps/Map2_C.txt"),

                mapDescriptionList["Map_3"] = MapJSONs["Map_3"].Description,
                Maps["Map_3"] = TR.newLoadMap(MapJSONs["Map_3"],"./assets/maps/Map3.txt"),
                MapCollisions["Map_3"] = TR.newLoadMap(MapJSONs["Map_3"],"./assets/maps/Map3_C.txt"),
                
                mapDescriptionList["Map_4"] = MapJSONs["Map_4"].Description,
                Maps["Map_4"] = TR.newLoadMap(MapJSONs["Map_4"],"./assets/maps/Map4.txt"),
                MapCollisions["Map_4"] = TR.newLoadMap(MapJSONs["Map_4"],"./assets/maps/Map4_C.txt"),
                
                Maps["GrandFloor"] = TR.newLoadMap(MapJSONs["GrandFloor"],"./assets/maps/Map5.txt"),
                MapCollisions["GrandFloor"] = TR.newLoadMap(MapJSONs["GrandFloor"],"./assets/maps/Map5_C.txt"),
                
                mapDescriptionList["water_debug"] = MapJSONs["water_debug"].Description,
                Maps["water_debug"] = TR.newLoadMap(MapJSONs["water_debug"],"./assets/maps/Map7.txt"),
                MapCollisions["water_debug"] = TR.newLoadMap(MapJSONs["water_debug"],"./assets/maps/Map7_C.txt"),
                
                //water_debug

                Maps["Debug"] = TR.newLoadMap(MapJSONs["Debug"],"./assets/maps/Debug1.txt"),
                MapCollisions["Debug"] = TR.newLoadMap(MapJSONs["Debug"],"./assets/maps/Debug1_C.txt"),
                
                Maps["Debug2"] = TR.newLoadMap(MapJSONs["Debug2"],"./assets/maps/Debug2.txt"),
                MapCollisions["Debug2"] = TR.newLoadMap(MapJSONs["Debug2"],"./assets/maps/Debug2_C.txt"),
            ]);
            */

            await Promise.all([
                //デバッグステージのデータ読み込み（「Debug」として追加）
                //マップデータはJSONファイルから先に読む（TileRenderクラスのnewLoadMapメソッドがJSONファイルを利用するため）
                MapJSONs["Map_1"] = await fetchJSON("./assets/maps/Map1.json"),
                MapJSONs["Map_2"] = await fetchJSON("./assets/maps/Map2.json"),
                MapJSONs["Map_3"] = await fetchJSON("./assets/maps/Map3.json"),
                MapJSONs["Map_4"] = await fetchJSON("./assets/maps/Map4.json"),
                MapJSONs["final"] = await fetchJSON("./assets/maps/Map6.json"),
                MapJSONs["GrandFloor"] = await fetchJSON("./assets/maps/Map5.json"),
                MapJSONs["water_debug"] = await fetchJSON("./assets/maps/Map7.json"),
                MapJSONs["Debug"] = await fetchJSON("./assets/maps/Debug1.json"),
                MapJSONs["Debug2"] = await fetchJSON("./assets/maps/Debug2.json"),
                
                mapDescriptionList["Map_1"] = MapJSONs["Map_1"].Description,
                TR.newLoadMap(MapJSONs["Map_1"],"./assets/maps/Map1.txt").then(res => Maps["Map_1"] = res),
                TR.newLoadMap(MapJSONs["Map_1"],"./assets/maps/Map1_C.txt").then(res => MapCollisions["Map_1"] = res),
                
                mapDescriptionList["Map_2"] = MapJSONs["Map_2"].Description,
                TR.newLoadMap(MapJSONs["Map_2"],"./assets/maps/Map2.txt").then(res => Maps["Map_2"] = res),
                TR.newLoadMap(MapJSONs["Map_2"],"./assets/maps/Map2_C.txt").then(res => MapCollisions["Map_2"] = res),

                mapDescriptionList["Map_3"] = MapJSONs["Map_3"].Description,
                TR.newLoadMap(MapJSONs["Map_3"],"./assets/maps/Map3.txt").then(res => Maps["Map_3"] = res),
                TR.newLoadMap(MapJSONs["Map_3"],"./assets/maps/Map3_C.txt").then(res => MapCollisions["Map_3"] = res),
                
                mapDescriptionList["Map_4"] = MapJSONs["Map_4"].Description,
                TR.newLoadMap(MapJSONs["Map_4"],"./assets/maps/Map4.txt").then(res => Maps["Map_4"] = res),
                TR.newLoadMap(MapJSONs["Map_4"],"./assets/maps/Map4_C.txt").then(res => MapCollisions["Map_4"] = res),
                
                mapDescriptionList["final"] = MapJSONs["final"].Description,
                TR.newLoadMap(MapJSONs["final"],"./assets/maps/Map6.txt").then(res => Maps["final"] = res),
                TR.newLoadMap(MapJSONs["final"],"./assets/maps/Map6_C.txt").then(res => MapCollisions["final"] = res),
                
                TR.newLoadMap(MapJSONs["GrandFloor"],"./assets/maps/Map5.txt").then(res => Maps["GrandFloor"] = res),
                TR.newLoadMap(MapJSONs["GrandFloor"],"./assets/maps/Map5_C.txt").then(res => MapCollisions["GrandFloor"] = res),
                
                mapDescriptionList["water_debug"] = MapJSONs["water_debug"].Description,
                TR.newLoadMap(MapJSONs["water_debug"],"./assets/maps/Map7.txt").then(res => Maps["water_debug"] = res),
                TR.newLoadMap(MapJSONs["water_debug"],"./assets/maps/Map7_C.txt").then(res => MapCollisions["water_debug"] = res),
                
                //water_debug

                TR.newLoadMap(MapJSONs["Debug"],"./assets/maps/Debug1.txt").then(res => Maps["Debug"] = res),
                TR.newLoadMap(MapJSONs["Debug"],"./assets/maps/Debug1_C.txt").then(res => MapCollisions["Debug"] = res),
                
                TR.newLoadMap(MapJSONs["Debug2"],"./assets/maps/Debug2.txt").then(res => Maps["Debug2"] = res),
                TR.newLoadMap(MapJSONs["Debug2"],"./assets/maps/Debug2_C.txt").then(res => MapCollisions["Debug2"] = res),
                
            ]);

            ctx.fillStyle = "rgb(255,255,255)";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "rgb(0,0,0)";
            ctx.fillText("Now Loading... Please wait a moment.",0,0);
            ctx.fillText("State : Loading image asstes",0,TextSize);

            //画像データたちを読み込む
            await Promise.all([
                img.AddImg("MapTip_Debug","./assets/tiles/testTiles1.png"),
                img.AddImg("MapTile_1","./assets/tiles/GenericTiles.png"),
                img.AddImg("MapTile_2","./assets/tiles/test1.png"),
                img.AddImg("MapTile_Rock","./assets/tiles/RockTile.png"),
                img.AddImg("MapTile_Snow","./assets/tiles/SnowTile_v3.png"),
                
                img.AddImg("SwordEffect","./assets/effects/TestEffect.png"),
                
                img.AddImg("HUD","./assets/imgs/HUD.png"),

                img.AddImg("stageSelectSelector","./assets/imgs/warpHole_Selectorpng.png"),

                img.AddImg("gate","./assets/imgs/THE_GATE.png"),

                img.AddImg("player_assets1","./assets/imgs/player_walk_v2.png"),

                img.AddImg("rockBoss_assets","./assets/imgs/Rock_Boss.png"),
                img.AddImg("NPC_stone_assets","./assets/imgs/stone.png"),
                img.AddImg("NPC_rock_assets","./assets/imgs/rock.png"),
                img.AddImg("NPC_fallRock_assets","./assets/imgs/fallRock.png"),
                
                img.AddImg("snowBoss_assets","./assets/imgs/Snow_Boss.png"),
                img.AddImg("NPC_snowBall_assets","./assets/imgs/snowBalls.png"),
                img.AddImg("NPC_snowEffect_assets","./assets/imgs/snowEffect.png"),
                img.AddImg("NPC_icicle_assets","./assets/imgs/Icicle.png"),
                img.AddImg("NPC_iceEffect_assets","./assets/imgs/IceEffect.png"),

                img.AddImg("NPC_beamHead","./assets/imgs/beamHead.png"),
                img.AddImg("NPC_beam","./assets/imgs/beam.png"),
                img.AddImg("NPC_brightTowerHead","./assets/imgs/beamHead2.png"),
                img.AddImg("NPC_brightTower","./assets/imgs/beam2.png"),
                
                TexImg.AddImg("testTex","./assets/tiles/nullImage.png")
            ]);
            
            //タイルチップデータの読み込み
            TR.newLoadImg(img.imgList["MapTile_2"]);

            ctx.fillStyle = "rgb(255,255,255)";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "rgb(0,0,0)";
            ctx.fillText("Now Loading... Please wait a moment.",0,0);
            ctx.fillText("State : Loading music and SE asstes",0,TextSize);
            
            
            await Promise.all([

                AuM.AddAudioFromInfo("Map1_Battle","./assets/sounds/BGM/ReleaseV/map1_battle_info.json","./assets/sounds/BGM/ReleaseV/"),
                //AuM.AddAudioFromInfo("Map2_Peace","./assets/sounds/BGM/map2_peace_info.json","./assets/sounds/BGM/"),
                //AuM.AddAudioFromInfo("Map2_Battle","./assets/sounds/BGM/map2_battle_info.json","./assets/sounds/BGM/"),
                AuM.AddAudioFromInfo("Map2_Battle","./assets/sounds/BGM/ReleaseV/map2_battle_info.json","./assets/sounds/BGM/ReleaseV/"),
                AuM.AddAudioFromInfo("Credit","./assets/sounds/BGM/ReleaseV/CreditIdea_info.json","./assets/sounds/BGM/ReleaseV/"),
                AuM.AddAudioFromInfo("GrandFloor","./assets/sounds/BGM/ReleaseV/grandFloor_info.json","./assets/sounds/BGM/ReleaseV/"),
                
                SEM.AddAudioFromInfo("pla_step" , "./assets/sounds/SE/pla_step_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("pla_jump" , "./assets/sounds/SE/pla_jump_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("pla_noDamaged" , "./assets/sounds/SE/pla_noDamaged_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("pla_damaged" , "./assets/sounds/SE/pla_damaged_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("pla_damaged_slip" , "./assets/sounds/SE/pla_damaged_slip_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("boss_damaged" , "./assets/sounds/SE/boss_damaged_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("pla_attack" , "./assets/sounds/SE/pla_attack_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("pla_healing" , "./assets/sounds/SE/pla_healing_info.json" , "./assets/sounds/SE/"),

                SEM.AddAudioFromInfo("npc_stoneMoving" , "./assets/sounds/SE/stoneMoving_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("npc_friendyIce_BallRolling" , "./assets/sounds/SE/snowBallRolling_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("npc_snowBallRolling" , "./assets/sounds/SE/snowBallRollingLoop_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("npc_icicleBreak" , "./assets/sounds/SE/IcicleBreak_info.json" , "./assets/sounds/SE/"),
                
                SEM.AddAudioFromInfo("rockBossBreaking" , "./assets/sounds/SE/rockBossBreaking_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("rockBossBreak" , "./assets/sounds/SE/rockBossBreak_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("rockBossCollied" , "./assets/sounds/SE/rockBossCollied_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("boss_snowBallThrowing" , "./assets/sounds/SE/snowBallThrowing_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("boss_snowBossFrozing" , "./assets/sounds/SE/snowBossFrozing_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("boss_barrier_defender_break" , "./assets/sounds/SE/boss_barrier_defender_break_info.json" , "./assets/sounds/SE/"),
                SEM.AddAudioFromInfo("boss_barrier_defender_hit" , "./assets/sounds/SE/boss_barrier_defender_hit_info.json" , "./assets/sounds/SE/"),

            ]);

            ctx.fillStyle = "rgb(255,255,255)";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "rgb(0,0,0)";
            ctx.fillText("Now Loading... Please wait a moment.",0,0);
            ctx.fillText("State : Adding eventlistener.",0,TextSize);

            //どちらもKeys[]にキーを収納している。
            //KeyDownイベント時に押されたキーを格納
            document.addEventListener("keydown", (event) => {

                if (isUserGesture == "yet") {
                    isUserGesture = "action";
                }

                Keys[event.code] = true;

                //スペースキーによるスクロール防止（めちゃ強制的）
                event.preventDefault();

                //console.log("pressed event.key : "+event.key);
                //console.log("pressed event.code : "+event.code);

            });
            //KeyUpイベント時に話されたキーを格納
            document.addEventListener("keyup", (event) => {

                Keys[event.code] = false;

                //console.log("Unpressed : "+event.key);

            });
            //VS code's AI
            window.addEventListener("pointerdown", () => {
                if (isUserGesture == "yet") {
                    isUserGesture = "action";
                }
            }, { passive: true });

            //VS code's AI
            window.addEventListener("touchstart", () => {
                if (isUserGesture == "yet") {
                    isUserGesture = "action";
                }
            }, { passive: true });

            //VS code's AI
            window.addEventListener("mousedown", (e) => {
                if (isUserGesture == "yet") {
                    isUserGesture = "action";
                }
                
                const rectP = canvas.getBoundingClientRect();
                mouseClick = true;
                mouseX = e.clientX - rectP.left;
                mouseY = e.clientY - rectP.top;
                

            }, { passive: true });
            window.addEventListener("mouseup", () => {
                mouseClick = false;
            }, { passive: true });
            window.addEventListener("mouseleave", () => {
                mouseClick = false;
            }, { passive: true });

            debugButton.addEventListener("click" , () =>{
                DebugMode = !DebugMode;
                debugButton.textContent = DebugMode ? 
                    "デバッグモード：オン" :
                    "デバッグモード：オフ";
            });
            playerInvincibleButton.addEventListener("click" , () =>{
                playerDebugInvincibleF = !playerDebugInvincibleF;
                player.debugInvincible = playerDebugInvincibleF;
                playerInvincibleButton.textContent = playerDebugInvincibleF ? 
                    "無敵モード：オン" :
                    "無敵モード：オフ";
            });
            cameraFurtureTestingButton.addEventListener("click" , () =>{
                cameraMode = cameraMode == 0 ? 1 : 0;
                cameraFurtureTestingButton.textContent = cameraMode == 1 ? 
                    "カメラモード：完全追従" :
                    "カメラモード：だいたい追従";
            });
            speakerSwicthElm.addEventListener("click" , () => {
                if (onBGM || onSE){
                    onBGM = false;
                    onSE = false;
                    speakerSwicthElm.className = "speakerSwitchOff";
                    speakerSwicthElm.innerText = "サウンド：オフ"
                    lastBGMvolume = BGMvolume;
                    lastSEvolume = SEvolume;
                    BGMvolume = 0;
                    SEvolume = 0;
                    
                    SEM.stopAll();
                } else {
                    onBGM = true;
                    onSE = true;
                    speakerSwicthElm.className = "speakerSwitchOn";
                    speakerSwicthElm.innerText = "サウンド：オン"
                    BGMvolume = lastBGMvolume;
                    SEvolume = lastSEvolume;
                    
                }
            });

            //スマホ用のイベントリスナー
            canvas.addEventListener('pointerdown', (e) => {
            
                // ポインタ情報を追加 (指のIDをキーにする)
                activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                //showTestMassage("pointerdown");
            });
            canvas.addEventListener('pointermove', (e) => {
            
                // 触れているポインタの位置を更新
                if (activePointers.has(e.pointerId)) {
                    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                }
                //showTestMassage("pointermove");
            });

            canvas.addEventListener('pointerup', (e) => {
            
                activePointers.delete(e.pointerId);
                //showTestMassage("pointerup");
            });

            canvas.addEventListener('pointercancel', (e) => {
            
                activePointers.delete(e.pointerId);
                //showTestMassage("pointercancel");
            });

            ctx.fillStyle = "rgb(255,255,255)";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "rgb(0,0,0)";
            ctx.fillText("Now Loading... Please wait a moment.",0,0);
            ctx.fillText("State : Promise Process End!",0,TextSize);
            
            //読み込み完了
            loading = 0;

            //読み込み処理の完了をPromise.allに通知
            return "initalize done";


        } catch(error) {
            //例外を再スローしてPromise.allを失敗させる
            throw new Error(`error ${error}`);
            
        }
    })()
])
//成功時(resolve)の処理
.then(async (value) => {
    
    //スマホチェック
    
    const ua = navigator.userAgent;
    if (ua.indexOf('iPhone') > 0 || (ua.indexOf('Android') > 0 && ua.indexOf('Mobile') > 0)) {
        //スマホ
        ctx.fillStyle = "rgb(255,255,255)";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle = "rgb(0,0,0)";
        ctx.fillText("Can't play on smartphone.",0,0);
        ctx.fillText("スマートフォン、またはタブレットは対応していません。",0,TextSize*4);
        ctx.fillText("State : not supported device",0,TextSize);
    } else {
        
        //PC・タブレット
        
        // メインの操作手段が「指（タッチ）」かどうかを判定
        const hasNoPhysicalKeyboard = window.matchMedia('(pointer: coarse)').matches;

        if (hasNoPhysicalKeyboard) {
            
            ctx.fillStyle = "rgb(255,255,255)";
            ctx.fillRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle = "rgb(0,0,0)";
            ctx.fillText("Can't play without pysical keybord.",0,0);
            ctx.fillText("本ゲームはキーボード操作になります。",0,TextSize*4);
            ctx.fillText("If everything looks good, please click on the game screen.",0,TextSize);
            ctx.fillText("問題のない場合はゲーム画面をクリックしてください。",0,TextSize*5);

            console.log('キャンバスのクリックを待っています...');
            const clickData = await waitForCanvasClick(canvas);
            
            //if (window.onload) window.onload();
            //console.log(value);
            //初期化を開始し、メインループスタート
            init();

        } else {
            
            //if (window.onload) window.onload();
            //console.log(value);
            //初期化を開始し、メインループスタート
            init();
        }

    }


})
//失敗時(reject)の処理
.catch((value) => {
    ctx.fillStyle = "rgb(255,255,255)";
    ctx.fillRect(0,0,canvas.width,TextSize);
    ctx.fillStyle = "rgb(255,0,0)";
    ctx.fillText("Loading is falid.",0,0);
    console.error(value);
})


//試験的
function showTestMassage(text){

    console.log(`Event "${text}"`);

    if (activePointers.size == 0) console.log("    null");

    for (const [k,v] of activePointers){
        console.log(`    id:${k} , pos at:( ${v.x} , ${v.y} )`);
    }
}

//                  関数群

export function changeViewMult(mult = 1){
    TR.TILESIZEUpdate(32*mult,32);
    VisualDeltaVector = TILESIZE/showTILESIZE;
    applyDeltaVector();
}
function applyDeltaVector(deltaTime = frameDelta){
    deltaVector = VisualDeltaVector*(Math.round(deltaTime)/25);
}
/**
 * Cの上にTarCを重ねる
 * @param {Array} C RGBAの配列。範囲はすべて0~255
 * @param {Array} TarC RGBAの配列。範囲はすべて0~255
 * @param {Number} div 0~1の割合でCにどのくらいTarCを混ぜるか決める
 */
export function colorMerge(C,TarC,div){
    return [
        C[0] + div*(TarC[0]-C[0]),
        C[1] + div*(TarC[1]-C[1]),
        C[2] + div*(TarC[2]-C[2]),
        C[3] + div*(TarC[3]-C[3])
    ];
}
/**
 * Cの上にTarCを重ねる
 * @param {Array} C RGBAの配列。範囲はすべて0~255
 * @param {Array} TarC RGBAの配列。範囲はすべて0~255
 */
export function colorMergeWithAlpha(C,TarC){
    const CA = C[3]/255;
    const TCA = TarC[3]/255;
    const resA = CA + TCA*(1-CA);

    return [
        Math.floor( (C[0]*CA) + ( (TarC[0]*TCA) * (1 - CA) ) ),
        Math.floor( (C[1]*CA) + ( (TarC[1]*TCA) * (1 - CA) ) ),
        Math.floor( (C[2]*CA) + ( (TarC[2]*TCA) * (1 - CA) ) ),
        Math.floor(resA*255)
    ];

}
//ラジアン変換関数
export function radians(degrees){
    return (Math.PI/180)*degrees;
}
export function degrees(radians){
    return (180/Math.PI)*radians;
}
//ランダム整数値マシ～ン
export function randInt(start,end){
    return Math.floor(Math.random()*(end-start)+start);
}
export function randFloat(start,end){
    return Math.random()*(end-start)+start;
}
//自然数まるめマシ～ン
export function mod(num,div){
    return Math.floor(num - div*Math.floor(num/div));
}
export function screenSetOffsetRand(maxX,maxY,minX = -maxX,minY = -maxY){
    renderCamera.offX += randInt(minX,maxX);
    renderCamera.OffY += randInt(minY,maxY);
}
export function screenSetOffset(px = 0,py = 0){
    renderCamera.offX = px;
    renderCamera.OffY = py;
}

async function init (){

    //ステージの呼び出し
    await mainStage.changeStage("GrandFloor");
    //await mainStage.changeStage("water_debug");
    //await mainStage.changeStage("Map_1");
    //await mainStage.changeStage("final");
    //player.setPos(9/2*TILESIZE,8/2*TILESIZE);
    //NowBoss.setPos(TR.MapWidth/3*TILESIZE,TR.MapHeight/3*TILESIZE,0)

    // requestAnimationFrame による描画ループ
    requestAnimationFrame(loop);
    console.log("Program Start");
    /*
    EnM.spawnNPC(player.px+TILESIZE*2,player.py,TILESIZE,TILESIZE,0xFF,
            Math.sign(Math.random()-0.5)*8*Math.random(),
            Math.sign(Math.random()-0.5)*8*Math.random(),
            -8-8*Math.random()
    );
    */
    //リサイズイベント設定
    //window.addEventListener( "resize" , function(){ ResizeCanvas()});
    
}

//written by VS code's AI
function loop(timestamp){
    main(timestamp);
    requestAnimationFrame(loop);
}

//メインループ
async function main(timestamp = performance.now()){

    showHP = DebugMode;
    
    /* FPS Counting feature was built by VS code's AI */

        if (lastFrameTime === 0) {
            lastFrameTime = timestamp;
            fpsSampleStart = timestamp;
        }

        const elapsed = Math.min(30.0, timestamp - lastFrameTime);
        lastFrameTime = timestamp;
        frameDelta = elapsed;

        fpsFrameCount += 1;
        fpsElapsed += elapsed;
        if (timestamp - fpsSampleStart >= 1000) {
            fps = (fpsFrameCount * 1000) / fpsElapsed;
            fpsFrameCount = 0;
            fpsElapsed = 0;
            fpsSampleStart = timestamp;
        }

        if (isUserGesture == "action") {
        isUserGesture = "done";
        }
        
    /* Until there */

    //changeViewMult();
    //applyDeltaVector();

    screenSetOffset(0,0);
    //キー入力
    getkey();

    setShowingHowToPlay();

    GLOBAL_PASSED_FRAME_COUNTER++;

    if (
        !isNowBossAnimation &&
        playerKey.pulsekeyPause && !toFadeStage
    ){
        
        if (mainStage.StType == "GrandFloor" || typeof(NowBoss) === "object") isPause = !isPause;
    }

    if (!onBGM || !onSE){
        BGMvolume = 0;
        SEvolume = 0;
    }

    AuM.setVolume(BGM_Handler,BGMvolume/100);    

    if (!actionStop && !isPause && isStageSelect <= 0){
        //プレイヤーの処理
        if (!isNowBossAnimation) plyayerAction();
        //ボスの処理
        bossAction();
        
        //エネミーの処理
        enemyAction();
        
        if (!isNowBossAnimation){
            //回復オーブの処理
            HealerAction();
        }

        //エフェクトの処理
        EffectAction();
        //ステージギミック
        StageGimmick();

    }
    //ステージ変更リクエストの処理
    executeSCRequest();
    if (!renderStop){
        //バッファへ書き込み
        RenderBufferCorrect();
        //バッファの中身描画
        RenderCanvas();
    }

    if (isStageSelect){

        stageSelect();

    }

    /*
    TrR.renTri(
        [0,0,0,0,0],
        [50,0,0,1,0],
        [0,50,0,0,1],
        "testTex"
    );
    */

    /*

    TrR.setParam(canvas.width/1000,canvas.height/1000);
    //TrR.setRotate(frame%360,frame%360,0);
    TrR.setRotate(0,0,frame%360);

    let v1 = TrR.viewConvertion([5,5,50000,1]);
    let v2 = TrR.viewConvertion([10,5,50000,1]);
    let v3 = TrR.viewConvertion([5,10,50000,1]);

    v1 = TrR.screenProject(v1);
    v1.concat([0,0]);
    v2 = TrR.screenProject(v2);
    v2.concat([1,0]);
    v3 = TrR.screenProject(v3);
    v3.concat([0,1]);


    //console.log(v1);

    TrR.renTri(
        v1,
        v2,
        v3,
        "testTex"
    );

    renderZBuffer();
    clearZBuffer();
    */
}

function StageGimmick(){
    if (mainStage.StType == "Map_3"){
        if ( "Map_3" in mainStage.StageFrameC &&  "Map_3" in mainStage.StageFrameCountingF ){
            if (mainStage.countFrame(20,"Map_3")){
                let [x,y] = [randInt(0,TR.MapWidth*TILESIZE),randInt(0,TR.MapHeight*TILESIZE)];
                while (hitWallCheck(TR.NowCollision,TILESIZE,x,y)){
                    [x,y] = [randInt(0,TR.MapWidth*TILESIZE),randInt(0,TR.MapHeight*TILESIZE)];
                }
                EfM.spawnNPC(
                    x,
                    y,
                    -1000*deltaVector,
                    TILESIZE/2,
                    TILESIZE/2,
                    TILESIZE/2,
                    "particle_leef",
                    randFloat(-3,3),
                    randFloat(-3,3),
                    -12
                );
            }
        } else {
            mainStage.setCountEvent("Map_3");
        }
    }
}

function playerSelect(key){
    //let [MHP,MST,SPD] = [0,0,0];
    if (key == "KNIGHT") {
        nowStatus.setStatus(
            knightStatus.AP,
            knightStatus.MP,
            knightStatus.DP,
            knightStatus.SPD,
            knightStatus.STM,
            knightStatus.MHP
        )
    } else if (key == "MAGICIAN") {
        nowStatus.setStatus(
            magicianStatus.AP,
            magicianStatus.MP,
            magicianStatus.DP,
            magicianStatus.SPD,
            magicianStatus.STM,
            magicianStatus.MHP
        )
    } else if (key == "ARCHER") {
        nowStatus.setStatus(
            archerStatus.AP,
            archerStatus.MP,
            archerStatus.DP,
            archerStatus.SPD,
            archerStatus.STM,
            archerStatus.MHP
        )
    }
    
    //初期化
    player.initalize(
        NowMapJSON["Position"][0]*(TILESIZE/showTILESIZE),
        NowMapJSON["Position"][1]*(TILESIZE/showTILESIZE),
        plSizeX,
        plSizeY,
        plSizeZ,
        nowStatus.MHP,
        nowStatus.MHP,
        nowStatus.STM,
        nowStatus.STM,
        nowStatus.SPD
    );
    player.clearAnimTick();
    player.clearAnimState();
    
    playerUnder.initalize(
        player.px,
        player.py,
        player.sx,
        player.sy,
        player.sz,
        1,
        1,
        1,
        1,
        1
    );
    playerUnder.clearAnimTick();
    playerUnder.clearAnimState();
    
    player.myImg.setImage(img.imgList["player_assets1"]);
    playerUnder.myImg.setImage(img.imgList["player_assets1"]);
    
    playerCameraSet();
    //player.nonDamage = true;
    player.setSpeedLim(true);
    //player.debugInvincible = playerDebugInvincibleF;
    //player.hp = 1;
    //player.setCollision(false);
    //renderCamera.setCameraEffect(1,4,2,0,0,2);
}
export function sendSCRequest(request){
    if (stageChangeRequest == null){
        stageChangeRequest = request;
    }
}
async function executeSCRequest() {
    if (stageChangeRequest != null) {
        if (typeof(stageChangeRequest) == "string"){
            if (renderCamera.scA >= 255){
                actionStop = false;
                const name = stageChangeRequest;
                stageChangeRequest = null;
                mainStage.changeStage(name);
            } else {
                actionStop = true;
            }
        } else {
            const c = stageChangeRequest[1];
            const vc = stageChangeRequest[2];
            stageChangeRequest = stageChangeRequest[0];
            renderCamera.setScreenColor(c[0],c[1],c[2],c[3]);
            renderCamera.setAsyncFadeScreenColor(vc[0],vc[1],vc[2],vc[3]);
        }
    }
}

/**
 * @param {String} stageName 辞書に格納されているキー
 */
async function setStage(stageName){

    setIsNowBossAnimationF(true);

    //フェードインをセット
    renderCamera.setScreenColor(0,0,1,254);
    renderCamera.setAsyncFadeScreenColor(0,0,6,-6);
    //IF_R,IF_G,IF_B,IF_Aすべてfalse、IWF_R,IWF_G,IWF_Bはfalse、IWF_Aはtrue
    renderCamera.setAsyncInterruptFlag( 0b0000 , 0b0001 );

    //カメラエフェクトのリセット
    renderCamera.setCameraEffect(0,0,0,0,0,0);
    renderCamera.setBGRayColor(0,0,0,0);

    stageClear = 0;

    //BGMの強制停止
    void AuM.stopAll();
    void SEM.stopAll();

    //NPCをすべて停止
    EnM.Disable();
    EfM.Disable();
    HlM.Disable();

    let loadCorrect = false;
    let BossCorrect = false;

    //マップデータの読み込み
    try {
        NowMap = Maps[stageName];
        NowMapCollision = MapCollisions[stageName];
        NowMapJSON = MapJSONs[stageName];
        TR.setMapData(NowMap,NowMapCollision);
        mapWidth = TR.MapWidth;
        mapHeight = TR.MapHeight;

        if (Object.hasOwn(NowMapJSON,"BGcolor")){
            TR.setBGcolor(NowMapJSON["BGcolor"][0],NowMapJSON["BGcolor"][1],NowMapJSON["BGcolor"][2]);
        } else {
            TR.setBGcolor(0,0,0);
        }

        loadCorrect = true;

    } catch (error) {
        console.error(`Error : ${error} undefined Map key : ${stageName}`);
        loadCorrect = false;
    }

    if (loadCorrect){
    
        playerSelect("KNIGHT");
        
        /*
        player.initalize(
            NowMapJSON["Position"][0]*(TILESIZE/showTILESIZE),
            NowMapJSON["Position"][1]*(TILESIZE/showTILESIZE),
            plSize,
            plSize,
            45);
        */
        
        player.setSlowDownV(3);
        player.setGravity(0.7);
        EnM.Enable();
        EfM.Enable();
        HlM.Enable();


        /* effectMode = 1 => 横波揺れ
            X ... 周波数
            Y ... 振幅
            Z ... ノイズ強度
            W ... 位相
            U ... 位相速度    
        */
        //メインホールのみ専用のスプライトを召喚

        if (stageName == "GrandFloor"){

            TR.newLoadImg(img.imgList["MapTile_2"]);

            const warpHolePoint = [
                [768,160,"Map_1"],
                [576,160,"Map_2"],
                [384,160,"Map_3"],
                //[832,192],
            ];

            //npc.memory = [ <ステージ名> , <注釈> , <遊べるかどうか> , <ステージキー>]
            for (let i = 0; i<warpHolePoint.length; i++){
                EfM.spawnNPC(
                    warpHolePoint[i][0]*VisualDeltaVector,
                    warpHolePoint[i][1]*VisualDeltaVector,
                    0,
                    TILESIZE*2,
                    TILESIZE*2,
                    TILESIZE*2,
                    "WarpHole",
                    0,
                    0,
                    0,
                    [MapJSONs[warpHolePoint[i][2]]["stageTitle"],MapJSONs[warpHolePoint[i][2]]["Description"],MapJSONs[warpHolePoint[i][2]]["enable"],warpHolePoint[i][2]]
                );
            }
            //ラスボス専用（仮）のワープホール "final"
            EfM.spawnNPC(
                    144*VisualDeltaVector,
                    208*VisualDeltaVector,
                    0,
                    TILESIZE*3,
                    TILESIZE*3,
                    TILESIZE*3,
                    "WarpHole",
                    0,
                    0,
                    0,
                    [MapJSONs["final"]["stageTitle"],MapJSONs["final"]["Description"],MapJSONs["final"]["enable"],"final"]
                );
            EfM.spawnNPC(
                    480*VisualDeltaVector,
                    1168*VisualDeltaVector,
                    0,
                    TILESIZE*3,
                    TILESIZE*3,
                    TILESIZE*3,
                    "test"
            )
            //[496,160]
        } else if (stageName == "Map_1"){
            TR.newLoadImg(img.imgList["MapTile_Rock"]);
            renderCamera.setCameraEffect(1,3,1,0,0,1);
            renderCamera.setBGRayColor(255,16,0,16);
        } else if (stageName == "Map_2"){
            TR.newLoadImg(img.imgList["MapTile_Snow"]);
            renderCamera.setBGRayColor(0,128,255,16);
        } else if (stageName == "Map_4"){
            renderCamera.setCameraEffect(1,1.5,3,1,0,2.5);
            renderCamera.setBGRayColor(0,127,255,64);
        }

        if (NowMapJSON["isThereBoss"] == true) {
            //ボスのjsonからBGMパスを読んで、BGMの再生を開始する。
            try {
                const temp = await fetchJSON(NowMapJSON["BossPass"]); 
                NowBoss = new Boss(
                    temp["Position"][0]*(TILESIZE/showTILESIZE),
                    temp["Position"][1]*(TILESIZE/showTILESIZE),
                    plSizeX*temp["sizeX"],
                    plSizeX*temp["sizeY"],
                    plSizeX*temp["sizeZ"],
                    temp["Name"],
                    //temp["status"][5]
                    temp["HP"]
                );
                if (temp["BGM"] != null) {

                    //VS code's AI
                    // AudioContext の resume がユーザー入力待ちになる場合でも、
                    // その間にボス生成やステージ設定を続けられるように非同期処理を待たない。
                    if (onBGM) {
                        /*
                        void AuM.play(temp["BGM"], {
                            volume : BGMvolume/100,
                            pan : 0.0,
                            loop: true
                        });
                        */
                        BGM_Handler = await AuM.play(temp["BGM"], {
                            volume : BGMvolume/100,
                            pan : 0.0,
                            loop: true
                        });
                        console.log(BGM_Handler);

                    } else {
                        BGM_Handler = null;
                        AuM.stopAll();

                    }
                }

                BossCorrect = true;

            } catch (e) {
                console.error(`Error : ${e} Not Found Pass : ${NowMapJSON["BossPass"]}`);
                
                playerCameraSet(0);
                lastCameraX = playerCamera.camX;
                lastCameraY = playerCamera.camY;

                BossCorrect = false;

            }
        } else {
            //
            NowBoss = 0;
            if (stageName == "GrandFloor"){
                BGM_Handler = await AuM.play("GrandFloor", {
                    volume : BGMvolume/100,
                    pan : 0.0,
                    loop: true
                });
            }
            /*
            void AuM.play(｛BGMキー｝, {
                volume : 1,
                pan : 0.0,
                loop: true
            });
            */
            
            
            setIsNowBossAnimationF(false);

        }

        playerCameraSet(0);
        lastCameraX = playerCamera.camX;
        lastCameraY = playerCamera.camY;
    } else {
        console.error("map loading failed. can't play.");
        actionStop = true;
        renderStop = true;
        ctx.fillStyle = "rgb(255,255,255)";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle = "rgb(255,0,0)";
        ctx.fillText("Map Loading failed! マップの読み込みに失敗しました！",0,0);
        ctx.fillText("State : map JSON was not found",0,TextSize);

    }

}
function stageSelect(){
    
    const ScB_Width = ScreenB.width;
    const ScB_Height = ScreenB.height;

    ScB.save();
    ScB.fillStyle = "rgb(0,0,0,0.5)";
    ScB.fillRect(0,0,ScB_Width,ScB_Height);



    ScB.restore();

}
//canvasのサイズをウィンドウに合わせて変える関数
function ResizeCanvas(){
    //canvas.width = window.innerWidth
    //canvas.height = window.innerHeight

    if ( window.innerWidth < initCanvasWidth && window.innerWidth < window.innerHeight ) {
        canvasMult = window.innerWidth / initCanvasWidth;
    } else if( window.innerHeight < initCanvasHeight && window.innerHeight < window.innerWidth ) {
        canvasMult = window.innerHeight / initCanvasHeight;
    } else {
        canvasMult = canvasDefaultMult;
    }

    //FINC.width = initCanvasWidth * canvasMult;
    //FINC.height = initCanvasHeight * canvasMult;

    canvas.width = initCanvasWidth * canvasMult;
    canvas.height = initCanvasHeight * canvasMult;

    BtoCRatioX = canvas.width/ScWidth;
    BtoCRatioY = canvas.height/ScHeight;
    CtoBRatioX = ScWidth/canvas.width;
    CtoBRatioY = ScHeight/canvas.height;
    
    //ドットくっきり～
    ctx.imageSmoothingEnabled = false;

}
//未使用の描画関数
/*
    function RenderBuffer(){
        //ドットくっきり～
        ScB.imageSmoothingEnabled = false;
        
        renderCamera.VibCamera();

        //バッファキャンバスのクリア
        //ScB.globalAlpha = 0.5;
        ScB.fillStyle = "rgb(0,0,0)";
        ScB.fillRect(0,0,ScWidth,ScHeight);

        //各自描画処理
        //ステージの描画
        RenderStage();
        //エネミーの描画；
        RenderEnemy();
        //エフェクトの描画
        RenderEffect();
        if (NowBoss != 0){
            console.log("sort!");
            if (NowBoss.py <= player.py) {
                //ボスの描画
                RenderBoss();
                //プレイヤーの描画
                RenderPlayer();
            } else {
                //プレイヤーの描画
                RenderPlayer();
                //ボスの描画
                RenderBoss();
            }
        } else {
            //プレイヤーの描画
            RenderPlayer();
        }
        
    }
*/
function playerRendering(){
    playerUnder.RenderMyself(
        renderCamera.camX,
        renderCamera.camY,
        "green",
        showHP,
        true,
        playerLegImgTrimStX+(UnitPlayerGSizeX*4),
        playerLegImgTrimStY,
        UnitPlayerGSizeX,
        UnitPlayerGSizeY
    );
    
    player.RenderMyself(
        renderCamera.camX,
        renderCamera.camY,
        "green",
        showHP,
        true,
        playerImgTrimStX,
        playerImgTrimStY,
        UnitPlayerGSizeX,
        UnitPlayerGSizeY
    );
}
//正しい順番で描くマン
function RenderBufferCorrect(){
    //ドットくっきり～
    ScB.imageSmoothingEnabled = false;
    
    renderCamera.VibCamera();

    //バッファキャンバスのクリア
    //ScB.globalAlpha = 0.5;
    /*
    ScB.fillStyle = "rgb(0,0,0)";
    ScB.fillRect(0,0,ScWidth,ScHeight);
    */
    TR.clearScreenWithBGC();
    //各自描画処理
    //ステージの描画
    RenderStage(true);

    let order = [
        ["Player",-1,player.py],
        ["PlayerA",-1,plaAttackAABB.py]
    ];
    //各データは [ タイプ , インデックス , Y座標値 ] で格納される
    //インデックスの関係ないものは-1をインデックス値にもつ

    const AcEn = EnM.spriteList.filter(
        function(npc){
            return npc.active === true;
        });
    if (AcEn.length > 0) {
        for (let i = 0; i<AcEn.length; i++){
            order.push(["Enemy",i,AcEn[i].py]);
        }
    }
    const AcEf = EfM.spriteList.filter(
        function(npc){
            return npc.active === true;
        });
    if (AcEf.length > 0) {
        for (let i = 0; i<AcEf.length; i++){
            order.push(["Effect",i,AcEf[i].py]);
        }
    }
    const AcHl = HlM.spriteList.filter(
        function(npc){
            return npc.active === true;
        });
    if (AcHl.length > 0) {
        for (let i = 0; i<AcHl.length; i++){
            order.push(["Healer",i,AcHl[i].py]);
        }
    }
    if (NowBoss != 0) {
        order.push(["Boss",-1,NowBoss.py]);
    }
    if (Array.isArray(order)){
        order.sort((a,b) => a[2] - b[2]);

        for (let i = 0; i<order.length; i++){
            let column = order[i];
            if (column[0] == "Player"){
                //player.RenderMyself(renderCamera.camX,renderCamera.camY,"green",showHP);
                playerRendering();
            } else if (column[0] == "PlayerA"){
                plaAttackAABB.RenderMyself(renderCamera.camX,renderCamera.camY,"rgb(0, 255, 0)",false,true);
            } else if (column[0] == "Enemy"){
                const npc = AcEn[column[1]];
                npc.RenderMyself(renderCamera.camX,renderCamera.camY,"red",false);
            } else if (column[0] == "Effect"){
                const npc = AcEf[column[1]];
                npc.RenderMyself(renderCamera.camX,renderCamera.camY,"blue",false);
            } else if (column[0] == "Healer"){
                const npc = AcHl[column[1]];
                npc.RenderMyself(renderCamera.camX,renderCamera.camY,"purple",false);
            } else if (column[0] == "Boss"){
                if (NowBoss.nonDamage) {
                    NowBoss.RenderMyself(renderCamera.camX,renderCamera.camY,"green",showHP);
                } else {
                    NowBoss.RenderMyself(renderCamera.camX,renderCamera.camY,"yellow",showHP);
                }
            } else {
                console.error(`Error! : unknown Rendering Type! ${column[0]} at ${i}`);
            }
        }


    } else {
        console.error("Error! : order.length is not enough!");
    }
    
}
//HUD描画
function renderHUD(){
    const playerHPdiv = player.hp/player.MaxHp;
    const playerSTdiv = player.stamina/player.MaxStamina;
    
    ScB.fillStyle = "rgb(160,0,0)";
    ScB.fillRect(
        284,
        ScreenB.height*0.86,
        570,
        40
    );
    ScB.fillRect(
        284,
        ScreenB.height*0.930,
        570,
        48
    );
    ScB.fillStyle = "rgb(0,96,223)";
    //上段、スタミナ
    ScB.fillRect(
        284,
        ScreenB.height*0.86,
        570*playerSTdiv,
        40
    );
    //下段、HP
    ScB.fillStyle = "rgb(0,223,0)";
    ScB.fillRect(
        284,
        ScreenB.height*0.930,
        570*playerHPdiv,
        48
    );

    if (NowBoss != 0){
        const bossHPdiv = NowBoss.hp/NowBoss.MaxHp;

        ScB.fillStyle = "rgb(160,0,0)";
        ScB.fillRect(
            ScreenB.width*0.1,
            ScreenB.height*0.025,
            ScreenB.width*0.8,
            TILESIZE/2
        );
        //下段、HP
        ScB.fillStyle = "rgb(0,223,0)";
        ScB.fillRect(
            ScreenB.width*0.1,
            ScreenB.height*0.025,
            ScreenB.width*0.8*bossHPdiv,
            TILESIZE/2
        );
    }

    const nowHUDtype = "HUD";
    ScB.drawImage(
        img.imgList[nowHUDtype],
        0,
        0,
        img.imgList[nowHUDtype].width,
        img.imgList[nowHUDtype].height,
        0,
        ScreenB.height*0.615,
        img.imgList[nowHUDtype].width*1.19,
        img.imgList[nowHUDtype].height*1.19
    );
}
//バッファの内容を転送する関数
function RenderCanvas(){

    //モーションブラー定数(0~1)
    ctx.globalAlpha = 1;
    //バッファの内容を実際のcanvasへ転送

    //HUD描画
    renderHUD();
    
    if (renderCamera.effectMode == 1){
        for (let ri = 0; ri<ScHeight; ri++){
            //console.log(`line : ${ri}, val : ${Math.round(renderCamera.ScHScrBuffer[ri])}`);
            ctx.drawImage(
                ScreenB,
                Math.round(renderCamera.ScHScrBuffer[ri]),ri,ScWidth,1,
                0,BtoCRatioY*ri,canvas.width,BtoCRatioY
            );
        }
    } else if (renderCamera.effectMode == 2){
        for (let ri = 0; ri<ScWidth; ri++){
            //console.log(`line : ${ri}, val : ${Math.round(renderCamera.ScHScrBuffer[ri])}`);
            ctx.drawImage(
                ScreenB,
                ri,Math.round(renderCamera.ScWScrBuffer[ri]),1,ScHeight,
                BtoCRatioX*ri,0,BtoCRatioX,canvas.height
            );
        }
    } else {
        ctx.drawImage(ScreenB,0,0,ScWidth,ScHeight,0,0,canvas.width,canvas.height);
    }


    if (!isPause) renderCamera.doCameraEffect();

    
    //スクリーンカラーレイヤとオーバーカラーのブレンドと貼り付け
    //現在のスタイルを退避
    const restore = ctx.fillStyle;
    let {R=255,G=255,B=255,A=0} = renderCamera.BGRayColor;

    ctx.save();

    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(${R},${G},${B},${A/255})`;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle = `rgba(${renderCamera.scR},${renderCamera.scG},${renderCamera.scB},${(renderCamera.scA)/255})`;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    //復元
    ctx.fillStyle = restore;

    //BGM関連のメッセージ
    const txtSize = 20*canvasMult;
    const lineSize = 28*canvasMult;
    ctx.font = `${txtSize}px monospace`;
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    /*
        if (DebugMode) {
            ctx.fillText(`This is debug. keyCFG : ${keyConfig}`, canvas.width / 2, canvas.height - lineSize*3);
            ctx.fillText(`This is debug. IntrWaitList : ${[     renderCamera.asyncInterruptWaitingR,    renderCamera.asyncInterruptWaitingG,    renderCamera.asyncInterruptWaitingB,    renderCamera.asyncInterruptWaitingA ]}`, canvas.width / 2, canvas.height - lineSize*7);
            ctx.fillText(`This is debug. InterruptList : ${[    renderCamera.asyncInterruptR,           renderCamera.asyncInterruptG,           renderCamera.asyncInterruptB,           renderCamera.asyncInterruptA        ]}`, canvas.width / 2, canvas.height - lineSize*6);
            ctx.fillText(`This is debug. asyncFadeVRGBA : ${[   renderCamera.asyncFadeVR,               renderCamera.asyncFadeVG,               renderCamera.asyncFadeVB,               renderCamera.asyncFadeVA            ]}`, canvas.width / 2, canvas.height - lineSize*5);
            ctx.fillText(`This is debug. BGRay : ${[            renderCamera.BGRayColor.R,              renderCamera.BGRayColor.G,              renderCamera.BGRayColor.B,              renderCamera.BGRayColor.A           ]}`, canvas.width / 2, canvas.height - lineSize*3);
            ctx.fillText(`This is debug. RGBA : ${[             renderCamera.scR,                       renderCamera.scG,                       renderCamera.scB,                       renderCamera.scA                    ]}`, canvas.width / 2, canvas.height - lineSize*4);
        }
    */
    
    if (onBGM && onSE) {
        if (isUserGesture == "yet" || isUserGesture == "action"){
            ctx.fillText("画面をクリックするか、操作をしてください。", canvas.width / 2, canvas.height - lineSize*2);
        } else {
            if (DebugMode) ctx.fillText("サウンドプログラムは正常動作しています。", canvas.width / 2, canvas.height - lineSize*2);
        }
    } else {
        //ctx.fillText("The BGM Program is Disabled.", canvas.width / 2, canvas.height - lineSize);
        if (DebugMode) ctx.fillText("サウンドプログラムが無効になっています。", canvas.width / 2, canvas.height - lineSize*2);
    }
    ctx.textBaseline = "top";
    ctx.textAlign = "start";
    if (keyConfig == 0){
        ctx.fillText("キーモード：ORG",0,0);
    } else {
        ctx.fillText("キーモード：FPS",0,0);
    }


    executeTextRenRecuest();
    //ポーズ画面の描画
    if (isPause || toFadeStage){
        //Unit size of quad of Canvas（キャンバス四分の一を１単位とする）
        const UCX = canvas.width/4;
        const UCY = canvas.height/4;
        const tsx = 3*UCX/(baseTXTBufX);
        const tsy = 2*UCY/(baseTXTBufY);
        setTextSize(Math.min(tsx,tsy)); 
        
        //テキストバッファのクリア
        clearTextBuffer();
        clearConfig();

        if (isPause){
            //ポーズ中なら外枠を描く
            renderUI(
                UCX/2,
                UCY,
                UCX*3,
                UCY*2,
                [0,0,0,192],
                true,
                TextSize/4,
                [255,255,255,255]
            );
        }

        if (setting == 0){
            
            const moddedPCI = mod(pauseCursorItem,4);

            //フツーのポーズメニュー
            if (isPause){
                //カーソル移動
                if (playerKey.pulseKeyDown || playerKey.pulseKeyRight){
                    pauseCursorItem++;
                } else if (playerKey.pulseKeyUp || playerKey.pulseKeyLeft){
                    pauseCursorItem--;
                }

                
                textWrite(2,6,"キーコンフィグ");
                textWrite(12,6,"サウンド");
                textWrite(1,5,"Fキーで決定");

                //メインホール外ではpauseCursorItemは0~3の間になり、
                //メインホール内ではpauseCursorItemは2~3の間になるので、
                //４で割った剰余から２を引いた値（0~1）でキーコンフィグかサウンドメニューか決める。
                if (moddedPCI-2 == 0) {
                    textWrite(1,6,"▶");
                    if (playerKey.pulseDesisionKey){
                        setting = 1;
                    }
                } else if (moddedPCI-2 == 1){
                    textWrite(11,6,"▶");
                    
                    if (playerKey.pulseDesisionKey){
                        setting = 2;
                    }
                    
                }
                
            }
            if (mainStage.StType == "GrandFloor"){
                //メインホールのとき
                if (isPause) {
                    const startX = Math.floor(baseTXTBufX/3);
                    const startY = 3;
                    if (moddedPCI == 1) pauseCursorItem = 3;
                    if (moddedPCI == 0) pauseCursorItem = 2;
                    textWrite(startX,startY,"ポーズ中……");
                }
            } else {
                //メインホールでないとき
                if (isPause) {
                    const startX = Math.floor(baseTXTBufX/6);
                    const startY = 1;
                    textWrite(startX,startY,"メインホールへもどりますか？");
                    textWrite(startX,startY+1,"もどる");
                    textWrite(startX,startY+2,"たたかう");

                    if (moddedPCI < 2) textWrite(startX-1,startY+1+(moddedPCI%2),"▶");

                    if (playerKey.pulseDesisionKey){
                        if (moddedPCI == 0){
                            
                            actionStop = true;
                            isPause = false;
                            toFadeStage = true;
                            
                            renderCamera.setScreenColor(0,0,254,1);
                            renderCamera.setAsyncFadeScreenColor(0,0,-3,3);
                            renderCamera.setAsyncInterruptFlag( 0b0000 , 0b0001 );
                            
                            //mainStage.changeStage("GrandFloor");
                        } else if (moddedPCI == 1) {
                            isPause = false;
                        }
                    }
                } else if (toFadeStage){
                    //if (renderCamera.scA >= 255){
                    if (renderCamera.asyncInterruptA){
                        actionStop = false;
                        toFadeStage = false;
                        mainStage.changeStage("GrandFloor");
                    }
                }

            }

        } else if (setting == 1) {
            //カーソル移動
            if (playerKey.pulseKeyDown || playerKey.pulseKeyLeft){
                pauseCursorItem++;
            } else if (playerKey.pulseKeyUp || playerKey.pulseKeyRight){
                pauseCursorItem--;
            }
            pauseCursorItem = mod(pauseCursorItem,3);
            textWrite(0,0,"＜キーコンフィグ＞");
            textWrite(2,1,"FPSモード");
            textWrite(2,3,"ORGモード");
            textWrite(2,5,"もどる");
            textWrite(1,6,"Fキーで決定");
            
            if (keyConfig == 0){
                textWrite(10,6,"現在：ORG");
            } else {
                textWrite(10,6,"現在：FPS");
            }
            if (pauseCursorItem == 0){
                textWrite(1,1,"▶");
                
                textWrite(9,0,"移動………WASD");
                textWrite(9,1,"攻撃………マウス");
                //textWrite(9,2,"　　マウスクリック");
                textWrite(9,3,"ジャンプ…スペース");
                textWrite(9,4,"ステップ…");
                textWrite(9,5,"　シフト＋スペース");
                textWrite(9,6,"ポーズ……P,R");

                if (playerKey.pulseDesisionKey){
                    keyConfig = 1;
                }
            } else if (pauseCursorItem == 1){
                textWrite(1,3,"▶");
                
                textWrite(9,0,"移動………WASD,");
                textWrite(9,1,"　　　矢印キー");
                textWrite(9,2,"攻撃………Z");
                textWrite(9,3,"ジャンプ…X");
                textWrite(9,4,"ステップ…C");
                textWrite(9,5,"ポーズ……スペース");
                
                if (playerKey.pulseDesisionKey){
                    keyConfig = 0;
                }
            } else if (pauseCursorItem == 2){
                textWrite(1,5,"▶");
                if (playerKey.pulseDesisionKey){
                    setting = 0;
                    pauseCursorItem = 0;
                }
            }
        } else if (setting == 2) {
            
            textWrite(3,5,"もどる");
            textWrite(1,6,"Fキーで決定");
            
            if (onBGM && onSE){
                
                //カーソル移動
                if (playerKey.pulseKeyDown){
                    pauseCursorItem++;
                } else if (playerKey.pulseKeyUp){
                    pauseCursorItem--;
                }
                pauseCursorItem = mod(pauseCursorItem,3);
                textWrite(1,0,"＜　サウンド　＞");
                textWrite(3,1,"BGM:Vol");
                textWrite(3,3,"SE :Vol");
                textWrite(9,5,"移動キーで音量変更");
                
                //textWrite(8,6,"");
                
                if (pauseCursorItem == 0){
                    textWrite(1,1,"▶");
                    
                    if (playerKey.pulseKeyLeft){
                        //if (BGMvolume>0) BGMvolume -= 0.1;
                        BGMvolume = BGMvolume>0 ? BGMvolume-10 : 0;
                    } else if (playerKey.pulseKeyRight){
                        //if (BGMvolume<1) BGMvolume += 0.1;
                        BGMvolume = BGMvolume<100 ? BGMvolume+10 : 100;
                    }
                } else if (pauseCursorItem == 1){
                    textWrite(1,3,"▶");

                    if (playerKey.pulseKeyLeft){
                        //if (SEvolume>0) SEvolume -= 0.1;
                        SEvolume = SEvolume>0 ? SEvolume-10 : 0;
                    } else if (playerKey.pulseKeyRight){
                        //if (SEvolume<1) SEvolume += 0.1;
                        SEvolume = SEvolume<100 ? SEvolume+10 : 100;
                    }
                } else if (pauseCursorItem == 2){
                    textWrite(1,5,"▶");
                    if (playerKey.pulseDesisionKey){
                        setting = 0;
                    }
                }
                
                textWrite(11,1,String(BGMvolume));
                textWrite(11,3,String(SEvolume));
                if (DebugMode){
                    textWrite(11,1,String(BGMvolume));
                    textWrite(12,2,"rlV");
                    textWrite(1,2,String(Math.round(BGMvolume/100)));
                    textWrite(11,3,String(SEvolume));
                    textWrite(12,4,"rlV");
                    textWrite(4,3,String(Math.round(SEvolume/100)));

                }



            } else {
                //textWrite(3,3,"BGM又はSEがオフです。");
                textWrite(4,3,"サウンドがオフです。");
                
                textWrite(1,5,"▶");
                if (playerKey.pulseDesisionKey){
                    setting = 0;
                }
            }
            

            

        }
        
        //バッファのレンダリング
        //rendertxtBuffer(tsx/4+(UCX/2),tsy/2+UCY,tsx,tsy);
        rendertxtBuffer(UCX/2,UCY,tsx,tsy);



    }
    /*
    lastBGMvolume = BGMvolume;
    lastSEvolume = SEvolume;
    */
    if (DebugMode){
        //それっぽい見た目のFPSカウンタ
        const uts = TextSize*2/3;
        const rectWidth = uts*7;
        ctx.fillStyle = "black";
        ctx.fillRect(canvas.width-rectWidth,0,rectWidth,uts*3);
        ctx.font = `${uts}px monospace`;
        ctx.textBaseline = "top";
        ctx.textAlign = "start";
        ctx.fillStyle = "rgb(0, 160, 0)";
        ctx.fillText(`FPS:${Math.round(fps*10)/10}`,canvas.width-rectWidth,0);
        ctx.fillText(`Delta:${Math.round(frameDelta*10)/10}`,canvas.width-rectWidth,uts);
        if (fps >= 58) {
            ctx.fillText("STATE : GOOD",canvas.width-rectWidth,uts*2);
        } else if (fps >= 45) {
            ctx.fillText("STATE : OUCH",canvas.width-rectWidth,uts*2);
        } else if (fps >= 30) {
            ctx.fillText("STATE : POOP",canvas.width-rectWidth,uts*2);
        } else {
            //Fワード使うなあほ
            //ctx.fillText("STATE : FUCK",canvas.width-rectWidth,uts*2);
            ctx.fillText("STATE : DAMN",canvas.width-rectWidth,uts*2);
        }
        //ctx.fillText(`FrmCo:${Math.round(fpsFrameCount*10)/10}`,canvas.width-rectWidth,uts*2);
    }
    ctx.restore();

    if (CRT_Effect){

        // 2. バッファと出力用のImageDataを取得
        const srcData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const destImageData = fctx.createImageData(FINC.width, FINC.height);
        const destData = destImageData.data;

        // パラメータ調整
        const rgbOffset = 1;      // RGBずらしのピクセル幅（色収差）
        const scanlineDarkness = 0.6; // 走査線の暗さ（0.0で真っ黒、1.0で変化なし）

        for (let y = 0; y < canvas.height; y++) {
                // 走査線のエフェクト倍率（1行おき、または2行おきに暗くする）
                const isScanline = (y % 3 === 0);
                const intensity = isScanline ? scanlineDarkness : 1.0;

                for (let x = 0; x < canvas.width; x++) {
                    const destIndex = (y * canvas.width + x) * 4;

                    // --- 加工①: RGBずらし (色収差) ---
                    // 赤(R)は左から、青(B)は右からピクセルを引っ張ってくる（画面端の境界チェック付き）
                    const rX = Math.max(0, x - rgbOffset);
                    const bX = Math.min(canvas.width - 1, x + rgbOffset);

                    const rIndex = (y * canvas.width + rX) * 4;
                    const gIndex = destIndex; // 緑(G)はそのまま
                    const bIndex = (y * canvas.width + bX) * 4;

                    // --- 加工②: 走査線の適用とピクセル書き込み ---
                    destData[destIndex]     = srcData[rIndex] * intensity;     // R
                    destData[destIndex + 1] = srcData[gIndex + 1] * intensity; // G
                    destData[destIndex + 2] = srcData[bIndex + 2] * intensity; // B
                    destData[destIndex + 3] = srcData[destIndex + 3];          // A (アルファはそのまま)
                }
            

        }
        // 3. 加工後のデータを表示用Canvasに書き込む
        fctx.putImageData(destImageData, 0, 0);
    
    } else {
        fctx.drawImage(canvas,0,0,FINC.width,FINC.height);
    }

}
function setShowingHowToPlay(){
    //操作方法更新
    const FPSelm = document.querySelectorAll(".FPS-MODE-shown");
    const ORGelm = document.querySelectorAll(".ORG-MODE-shown");

    FPSelm.forEach( elm => {
        if (keyConfig == 1){
            //FPS-MODE enable
            elm.style.display = FPSmodeTXTstyle;
        } else {
            //FPS-MODE disable
            elm.style.display = "none";
        }
    });

    ORGelm.forEach( elm => {
        if (keyConfig == 0){
            //ORG-MODE enable
            elm.style.display = ORGmodeTXTstyle;
        } else {
            //ORG-MODE disable
            elm.style.display = "none";
        }
    });
}
function executeTextRenRecuest(){
    for (const k in textRenderRequestList){
        //データ構造は[テキスト,X座標,Y座標,カラー]
        const req = textRenderRequestList[k];
        renderText(req[0],BtoCRatioX*(req[1]+renderCamera.camX),BtoCRatioY*(req[2]+renderCamera.camY),req[3]);
    }
    textRenderRequestList = {};
}
/*
function RenderPlayer(){

    player.RenderMyself(renderCamera.camX,renderCamera.camY,"green",DebugMode);
    plaAttackAABB.RenderMyself(renderCamera.camX,renderCamera.camY,"rgb(0,255,255)",DebugMode,false,true);
    
    //console.log([player.px,player.py,player.sx,player.sy]);
}
function RenderEnemy(){
    let AcEn = EnM.spriteList.filter(
        function(npc){
            return npc.active === true;
        })
    for (let i = 0; i < AcEn.length; i++) {
        let npc = AcEn[i];
        
        npc.RenderMyself(renderCamera.camX,renderCamera.camY,"red",DebugMode);
        
    }
}
function RenderEffect(){
    let AcEf = EfM.spriteList.filter(
        function(npc){
            return npc.active === true;
        })
    for (let i = 0; i < AcEf.length; i++) {
        let npc = AcEf[i];
        
        npc.RenderMyself(renderCamera.camX,renderCamera.camY,"red",DebugMode);
        
    }
}
function RenderBoss(){
    if (NowBoss != 0) {
        if (NowBoss.nonDamage) {
            NowBoss.RenderMyself(renderCamera.camX,renderCamera.camY,"green",DebugMode,true);
        } else {
            NowBoss.RenderMyself(renderCamera.camX,renderCamera.camY,"yellow",DebugMode,true);
        }
    }
}
*/
function RenderStage(smooth) {

    frameC++;

    if (frameC >= 120) {
        frameC = 0;
    }

    frame++;

    if (!isPause){
        //cameraSet(frameC,0);
        //console.log([player.px,player.py]);
        //if (!keyInput.key["KeyC"]) {
        playerCameraSet(0);
        bossCameraSet(0);
        const [camX,camY] = !isNowBossAnimation ? 
            [playerCamera.camX, playerCamera.camY] :
            [bossCamera.camX, bossCamera.camY];
        if (smooth){
            lastCameraX += fadeIn(lastCameraX,camX,8);
            lastCameraY += fadeIn(lastCameraY,camY,8);
        } else {
            lastCameraX = camX;
            lastCameraY = camY;
        }
        //}
        RenderCameraSet(lastCameraX,lastCameraY);
    }
    TR.RenderMap(renderCamera.camX,renderCamera.camY,DebugMode,Math.floor(frameC/30));

    //ScB.drawImage(Image.ImgList.get("tile-0"),0,0)

}
/**
 * フェードイン関数
 * @param {Number} a 変更前の値
 * @param {Number} b 変更したい値
 * @param {Number} speed 変化率（分母の値）
 * @return {Number} 変化度合い
 */
export function fadeIn(a,b,speed){
    if (Math.round(b-a) == 0){
        return 0;
    } else {
        return (b-a)/(speed/(frameDelta/25));
    }
}
/**
 * @param {Number} cameraX 基準にしたいカメラの座標Xを入れる
 * @param {Number} cameraY 基準にしたいカメラの座標Yを入れる 
 */
function RenderCameraSet(cameraX = playerCamera.camX , cameraY = playerCamera.camY){
    renderCamera.camX = Math.round(-1*cameraX)+renderCamera.offX;
    renderCamera.camY = Math.round(-1*cameraY)+renderCamera.OffY;
}
function playerCameraSet(smooth = 0){

    //renderCamera.offX += fadeIn(renderCamera.offX,(-TILESIZE*player.vx*2/3),4);
    //renderCamera.OffY += fadeIn(renderCamera.OffY,(-TILESIZE*player.vy*2/3),4);
    /*
    const TarX = (3*player.vx + player.px)-(ScreenB.width/2);
    const TarY = cameraMode == 1 ?
        (player.pz + 3*player.vy + player.py)-(ScreenB.height/2) :
        (player.vy + player.py)-(ScreenB.height/2);
    */
    const TarX = (10*player.vx + player.px)-(ScreenB.width/2);
    const TarY = cameraMode == 1 ?
        (player.pz + 10*player.vy + player.py)-(ScreenB.height/2) :
        (player.vy + player.py)-(ScreenB.height/2);
    
    if (!smooth) {
        playerCamera.camX = TarX;
        playerCamera.camY = TarY;
    } else {
        playerCamera.camX += fadeIn(playerCamera.camX,TarX,4);
        playerCamera.camY += fadeIn(playerCamera.camY,TarY,4);
    }
    
}
function bossCameraSet(smooth = false){

    if (NowBoss != 0){

        const TarX = NowBoss.px-(ScreenB.width/2);
        /*
        const TarY = cameraMode == 1 ?
            (NowBoss.pz + NowBoss.py)-(ScreenB.height/2) :
            NowBoss.py-(ScreenB.height/2);
        */
        const TarY = (NowBoss.pz + NowBoss.py)-(ScreenB.height/2);
        
        if (!smooth) {
            bossCamera.camX = TarX;
            bossCamera.camY = TarY;
        } else {
            bossCamera.camX += fadeIn(bossCamera.camX,TarX,4);
            bossCamera.camY += fadeIn(bossCamera.camY,TarY,4);
        }
        
    }

}
//多分スマホ操作はお蔵入りかも（いろいろつらい）
function setPadTouched(){

    //初期化
    movePad.touched = false;
    jumpPad.touched = false;
    stepPad.touched = false;
    attackPad.touched = false;

    //実際のタッチ処理
    for (const pos of activePointers.values){

        //それぞれの距離
        const mpd = Math.hypot((movePad.spx-pos.x) , (movePad.spy-pos.y));
        const jpd = Math.hypot((jumpPad.spx-pos.x) , (jumpPad.spy-pos.y));
        const spd = Math.hypot((stepPad.spx-pos.x) , (stepPad.spy-pos.y));
        const apd = Math.hypot((attackPad.spx-pos.x) , (attackPad.spy-pos.y));

        //movePad(移動用パッド)に触れているか？
        if (!movePad.touched){
            if (movePad.sx/2 >= mpd){
                movePad.touched = true;
                movePad.tnvx = pos.x/movePad.sx;
                movePad.tnvy = pos.y/movePad.sx;
            } else {
                movePad.touched = false;
                movePad.tnvx = 0;
                movePad.tnvy = 0;
            }
        }
        
        if (!jumpPad.touched){
            if (jumpPad.sx/2 >= spd){
                jumpPad.touched = true;
                jumpPad.tnvx = pos.x/jumpPad.sx;
                jumpPad.tnvy = pos.y/jumpPad.sx;
            } else {
                jumpPad.touched = false;
                jumpPad.tnvx = 0;
                jumpPad.tnvy = 0;
            }
        }

        if (!stepPad.touched){
            if (stepPad.sx/2 >= jpd){
                stepPad.touched = true;
                stepPad.tnvx = pos.x/stepPad.sx;
                stepPad.tnvy = pos.y/stepPad.sx;
            } else {
                stepPad.touched = false;
                stepPad.tnvx = 0;
                stepPad.tnvy = 0;
            }
        }

        if (!attackPad.touched){
            if (attackPad.sx/2 >= apd){
                attackPad.touched = true;
                attackPad.tnvx = pos.x/attackPad.sx;
                attackPad.tnvy = pos.y/attackPad.sx;
            } else {
                attackPad.touched = false;
                attackPad.tnvx = 0;
                attackPad.tnvy = 0;
            }
        }

    }

    movePad.setTouchedState();
    jumpPad.setTouchedState();
    stepPad.setTouchedState();
    attackPad.setTouchedState();

}
function padConvert(){

}
//キー入力を受け取る関数　　keyInputオブジェクトのプロパティをいじる。
function getkey() {

    keyInput.key["Desision"] = Keys["KeyF"];

    if (keyConfig == 0){

        //両腕中心（タクトモード）

        if ((Keys["KeyW"] | Keys["ArrowUp"]) == true) {
            keyInput.key["KeyW"] = true;
        } else {
            keyInput.key["KeyW"] = false;
        }
        if ((Keys["KeyA"] | Keys["ArrowLeft"]) == true) {
            keyInput.key["KeyA"] = true;
        } else {
            keyInput.key["KeyA"] = false;
        }
        if ((Keys["KeyS"] | Keys["ArrowDown"]) == true) {
            keyInput.key["KeyS"] = true;
        } else {
            keyInput.key["KeyS"] = false;
        }
        if ((Keys["KeyD"] | Keys["ArrowRight"]) == true) {
            keyInput.key["KeyD"] = true;
        } else {
            keyInput.key["KeyD"] = false;
        }

        if (Keys["KeyZ"] == true) {
            keyInput.key["KeyZ"] = true;
        } else {
            keyInput.key["KeyZ"] = false;
        }
        if (Keys["KeyX"] == true) {
            keyInput.key["KeyX"] = true;
        } else {
            keyInput.key["KeyX"] = false;
        }
        if (Keys["KeyC"] == true) {
            keyInput.key["KeyC"] = true;
        } else {
            keyInput.key["KeyC"] = false;
        }

        if (Keys["Space"] == true) {
            keyInput.key["Space"] = true;
        } else {
            keyInput.key["Space"] = false;
        }
        if (Keys["KeyQ"] == true) {
            keyInput.key["KeyQ"] = true;
        } else {
            keyInput.key["KeyQ"] = false;
        }
    } else if (keyConfig == 1) {

        //WASD中心（タカトモード）

        if (Keys["KeyW"] == true) {
            keyInput.key["KeyW"] = true;
        } else {
            keyInput.key["KeyW"] = false;
        }
        if (Keys["KeyA"] == true) {
            keyInput.key["KeyA"] = true;
        } else {
            keyInput.key["KeyA"] = false;
        }
        if (Keys["KeyS"] == true) {
            keyInput.key["KeyS"] = true;
        } else {
            keyInput.key["KeyS"] = false;
        }
        if (Keys["KeyD"] == true) {
            keyInput.key["KeyD"] = true;
        } else {
            keyInput.key["KeyD"] = false;
        }

        if ((mouseClick/* | Keys["KeyV"] | Keys["KeyF"]*/) == true) {
            keyInput.key["KeyZ"] = true;
        } else {
            keyInput.key["KeyZ"] = false;
        }
        if (Keys["Space"] == true) {
            keyInput.key["KeyX"] = true;
        } else {
            keyInput.key["KeyX"] = false;
        }
        if ((Keys["ShiftLeft"] & Keys["Space"]) == true) {
            keyInput.key["KeyC"] = true;
        } else {
            keyInput.key["KeyC"] = false;
        }

        if ((Keys["KeyP"] | Keys["KeyR"])== true) {
            keyInput.key["Space"] = true;
        } else {
            keyInput.key["Space"] = false;
        }
        /*
        if (Keys["KeyQ"] == true) {
            keyInput.key["KeyQ"] = true;
        } else {
            keyInput.key["KeyQ"] = false;
        }
        */
    } else {
        
    }
    keyConvert();
}
//プレイヤーのキー入力を更新する
function keyConvert(){
    playerKey.keyLeft = keyInput.key["KeyA"];
    playerKey.keyRight = keyInput.key["KeyD"];
    playerKey.keyUp = keyInput.key["KeyW"];
    playerKey.keyDown = keyInput.key["KeyS"];
    playerKey.keyA_button = keyInput.key["KeyZ"];
    playerKey.keyB_button = keyInput.key["KeyX"];
    playerKey.keyC_button = keyInput.key["KeyC"];
    playerKey.keyPause = keyInput.key["Space"];
    playerKey.DesisionKey = keyInput.key["Desision"];
    playerKey.pulseSet();
    //console.log(Keys);
}
function plyayerAction(){

    const nowPlaDir = player.direction;

    let keyPressed = true;

    let spd = 8;
    let staminaDecreaseMult = 0.2;
    playerBaseAcs = player.Speed/5;

    const spawnBubble = (px,py,pz) => {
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

    if (mainStage.StType == "Map_2"){
        spd = 14;
    } else if (mainStage.StType == "Map_4"){
        spd = 10;
        player.inWater = true;
        //playerBaseAcs = playerBaseAcs*2;
        staminaDecreaseMult = 0.25;
        
        if (mainStage.countFrame(90,"bubbleRepeat")){

            spawnBubble(player.px , player.py , player.pz-(player.sz/2))

        }
    }


    if (!isNowBossAnimation && player.hp > 0){// || true){

        if (player.pz < 0) spd *= 3;

        if (playerKey.keyRight && playerKey.keyUp) {
            player.setVector(playerBaseAcs*0.7,playerBaseAcs*-0.7,player.vz,true,spd);
            player.direction = 1;
        } else if (playerKey.keyRight && playerKey.keyDown) {
            player.setVector(playerBaseAcs*0.7,playerBaseAcs*0.7,player.vz,true,spd);
            player.direction = 3;
        } else if (playerKey.keyLeft && playerKey.keyDown) {
            player.setVector(playerBaseAcs*-0.7,playerBaseAcs*0.7,player.vz,true,spd);
            player.direction = 5;
        } else if (playerKey.keyLeft && playerKey.keyUp) {
            player.setVector(playerBaseAcs*-0.7,playerBaseAcs*-0.7,player.vz,true,spd);
            player.direction = 7;
        } else if (playerKey.keyLeft) {
            player.setVector(playerBaseAcs*-1,0,player.vz,true,spd);
            if (Math.abs(player.vy) < 0.5) player.vy = 0;
            player.direction = 6;
        } else if (playerKey.keyRight) {
            player.setVector(playerBaseAcs,0,player.vz,true,spd);
            if (Math.abs(player.vy) < 0.5) player.vy = 0;
            player.direction = 2;
        }else if (playerKey.keyUp) {
            player.setVector(0,playerBaseAcs*-1,player.vz,true,spd);
            if (Math.abs(player.vx) < 0.5) player.vx = 0;
            player.direction = 0;
        } else if (playerKey.keyDown) {
            player.setVector(0,playerBaseAcs,player.vz,true,spd);
            if (Math.abs(player.vx) < 0.5) player.vx = 0;
            player.direction = 4;
        } else {
            keyPressed = false;
            player.slowDown(spd);
        }


        //playerのアニメーション関連のデバッグ用
        //console.log(`player.animationState : ${player.animationState}`);
        //console.log(`trimSX : ${playerImgTrimStX}, trimSY : ${playerImgTrimStY}`);
        
        //playerUnderのアニメーション関連のデバッグ用
        //console.log(`playerUnder.animationState : ${playerUnder.animationState}`);
        //console.log(`trimSX : ${playerLegImgTrimStX}, trimSY : ${playerLegImgTrimStY}`);
        
        if (player.animationState == "standing" || player.animationState == "running" || player.animationState == null){
            if (keyPressed){
                player.animationState = "running";
            } else {
                player.animationState = "standing";
            }
        }

        //四方向で返してくれる関数
        const quadDir = () => {
            //X,Y成分両方とも0.0625以下なら-1を返す。
            if (Math.abs(player.vx)+Math.abs(player.vy) <= 0.0625) return -1;
            if (Math.abs(player.vx)<Math.abs(player.vy)){
                if (player.vy < 0){
                    return 0;
                } else {
                    return 2;
                }
            } else {
                if (player.vx < 0){
                    return 3;
                } else {
                    return 1;
                }
            }
        };

        if (
            playerKey.pulsekeyC_button &&
            player.stamina >= player.MaxStamina*staminaDecreaseMult &&
            ((player.pz >= -3 && player.animationState != "stepping") ||
            (player.vz <= 3 && player.animationState == "jumping"))
        ) {
            //バックステップ（要修正）
            //console.log("executed");

            if (player.pz >= -3) {
                player.setPos(player.px,player.py,-1);
                player.ZAxisJump(-6);
                player.setStaminaRelative(-player.MaxStamina*staminaDecreaseMult);
            } else {
                player.ZAxisJump(-4);
                player.setStaminaRelative(-player.MaxStamina*staminaDecreaseMult*1.5);
            }
            player.setVector(2*playerBaseAcs*VecDirList[player.direction][0],2*playerBaseAcs*VecDirList[player.direction][1]);
            
            player.VLOCK = true;
            player.changeAnimState("stepping");
            
            player.soundPlay(
                "pla_step",
                "step",
                SEvolume/100
            );
            /*
            seHandler_pla_step = SEM.play("pla_step",{
                volume : SEvolume/100,
                pan : 0.0,
                loop : false
            });
            */

        } else {
            if (player.vz >= 0) {
                player.VLOCK = false;
            }
            if (player.pz >= 0) {
                player.ZVLOCK = false;
            }
            if (playerKey.pulsekeyB_button && player.pz >= -3) {
                //ジャンプ
                player.setPos(player.px,player.py,-1);
                player.ZAxisJump(-9);
                player.setVectorNoLimit(player.vx*1.25,player.vy*1.25);
                player.changeAnimState("jumping");
                
                player.soundPlay(
                    "pla_jump",
                    "jump",
                    SEvolume/100
                );
                /*
                seHandler_pla_jump = SEM.play("pla_jump",{
                    volume : SEvolume/100,
                    pan : 0.0,
                    loop : false
                });
                */
            }
        }
        
        //攻撃モーション
        if (playerKey.pulsekeyA_button && player.animationState != "attacking") {
            
            player.soundPlay(
                "pla_attack",
                "attack",
                SEvolume/100
            );
            /*
            seHandler_pla_attack = SEM.play("pla_attack",{
                volume : SEvolume/100,
                pan : 0.0,
                loop : false
            });
            */
            const SwordEffectidx = EfM.spawnNPC(
                player.px+(VecDirList[player.direction][0]*player.sx/2),
                player.py+(VecDirList[player.direction][1]*player.sy/2),
                player.pz,
                player.sx*2,player.sx*3/2,player.sz,"sword"
            );
            
            EfM.spriteList[SwordEffectidx].setGravity(0);

            player.changeAnimState("attacking");
        }

        /*  アニメーション処理  */

        //グラフィック実装時に書き換え必須！！！

        //tempDirに何もベクトル制限がなければquadDirの戻り値を入れる。
        if (quadDir() >= 0 && !player.VLOCK && !player.EVLOCK && !player.OVLOCK && !player.ZVLOCK) tempDir = quadDir();
        
        if (player.direction != nowPlaDir ){
            
        }
        plaAttackAABB.setSize(0,0);
        
        //playerUnderのアニメーション処理
        if (player.pz < 0){
            //ジャンプ中
            /*
                if (player.pz >= 0){
                    playerUnder.clearAnimTick();
                    if (tempDir <= 0){
                        player.changeAnimState("standing");
                    } else {
                        player.changeAnimState("running");
                    }
                } else {
                    playerLegImgTrimStX = 0;

                    if (tempDir >= 0){
                        playerLegImgTrimStY = tempDir*UnitPlayerGSizeY+(UnitPlayerGSizeY*8);
                    } else {
                        playerLegImgTrimStY = 0;
                    }
                }
            */

            //U方向はアセットの先頭を指す
            playerLegImgTrimStX = 0;

            if (tempDir >= 0){
                //V方向は8枚分だけ下のアセットの向きの合うやつを指す
                playerLegImgTrimStY = tempDir*UnitPlayerGSizeY+(UnitPlayerGSizeY*8);
            } else {
                //WHAT
                playerLegImgTrimStY = 0;
            }

        } else if (keyPressed){
            //移動キーが押されている
            if (playerUnder.countAnimTick(5+(player.inWater*5))){
                if (playerUnder.animationFrame >= 3){
                    playerUnder.animationFrame = 0;
                } else {
                    playerUnder.animationFrame++;
                }
            }

            //U方向はアセットの先頭からanimationFrameだけずらしたものを指す
            playerLegImgTrimStX = playerUnder.animationFrame*UnitPlayerGSizeX;

            if (tempDir >= 0){
                //V方向はアセットの向きの合うやつを指す
                playerLegImgTrimStY = tempDir*UnitPlayerGSizeY;
            } else {
                playerLegImgTrimStY = 0;
            }
        } else {
            //移動キーが押されていない
            playerUnder.animationFrame = 0;
            playerUnder.clearAnimTick();
            playerLegImgTrimStX = playerUnder.animationFrame*UnitPlayerGSizeX;

            if (tempDir >= 0){
                //V方向はアセットの向きの合うやつを指す
                playerLegImgTrimStY = tempDir*UnitPlayerGSizeY;
            } else {
                playerLegImgTrimStY = 0;
            }
        }

        if (player.animationState == "attacking") /*attacking*/ {
            //攻撃判定の設定
            
            if (player.animationFrame < 6){
                plaAttackAABB.setSize(
                    TILESIZE*2+(TILESIZE/4)*(Math.abs(VecDirList[player.direction][0])),//+10*(Math.abs(VecDirList[player.direction][1])),
                    TILESIZE*2+(TILESIZE/4)*(Math.abs(VecDirList[player.direction][1])),//+10*(Math.abs(VecDirList[player.direction][0])),
                    TILESIZE*2.5,
                    TILESIZE*2+(TILESIZE/4)*(Math.abs(VecDirList[player.direction][0])),
                    TILESIZE*2+(TILESIZE/4)*(Math.abs(VecDirList[player.direction][1])),
                    TILESIZE*2.5
                );

            }

            //基本は5フレームごとにアニメーションする。
            if (player.countAnimTick(4+(player.inWater*5))){
                if (player.animationFrame >= 3){
                    player.clearAnimTick();
                    if (quadDir() <= 0){
                        player.changeAnimState("standing");
                    } else {
                        player.changeAnimState("running");
                    }
                } else {
                    //グラフィック更新
                    player.animationFrame++;
                }
            }

            playerImgTrimStX = player.animationFrame*UnitPlayerGSizeX;

            if (tempDir >= 0){
                playerImgTrimStY = tempDir*UnitPlayerGSizeY+(UnitPlayerGSizeY*4);
            } else {
                playerImgTrimStY = 0;
            }

        } else if (player.animationState == "damaging") /*Damaging*/ {

            player.soundPlay(
                "pla_damaged",
                "damage",
                SEvolume/100
            );
            /*
            seHandler_pla_damaged = SEM.play("pla_damaged" , {
                volume : SEvolume/100,
                pan : 0.0,
                loop : false
            });
            */
            player.animationState = lastPlayerState;
            
        } else if (player.animationState == "damaging_slip") /*Damaging*/ {

            player.soundPlay(
                "pla_damaged_slip",
                "damage_slip",
                SEvolume/100
            );
            /*
            seHandler_pla_damaged = SEM.play("pla_damaged" , {
                volume : SEvolume/100,
                pan : 0.0,
                loop : false
            });
            */
            player.animationState = lastPlayerState;
            
        } else if (player.animationState == "toReset") /*Set to 1 or 2*/ {
            player.changeAnimState("running");
        } else if (player.animationState == "standing" || player.animationState == "running" || player.animationState == "jumping" || player.animationState == "stepping") /*Others*/ {
            //"sanding","running","jumping"のいずれかのとき
            playerImgTrimStX = playerLegImgTrimStX;
            playerImgTrimStY = playerLegImgTrimStY;
            if (player.pz >= 0 && (player.animationState == "jumping" || player.animationState == "stepping")) {
                player.changeAnimState("running");
            }
        } else {
            console.error(`Illegal Player Animation State : ${player.animationState}`);
            player.changeAnimState("toReset");
        }

        //console.log(`plaAABB size sx : ${plaAttackAABB.sx}, sy : ${plaAttackAABB.sy}`);
        //console.log(`animState : ${player.animationState}`);
        //console.log(`animFrame : ${player.animationFrame}`);
        //console.log(`player's speed : ${((player.vx)**2+(player.vy)**2)**0.5}, vz is ${player.vz}`);
        //console.log(`VLOCK is ${player.VLOCK}`);

    } else {
        player.setVectorNoLimit(0,0,0);
        player.setGravity(0);
    }
    //console.log(`player's vec: ${[player.vx,player.vy]}`);

    player.move(NowMapCollision,TILESIZE);
    playerUnder.setPos(player.px,player.py,player.pz);

    if (player.hp > 0){// || player.pz < 0){
        //setStage("Debug2");
        
        if (player.animationState == "attacking" && lastPlayerState != "attacking") {
            plaAttackAABB.setAlpha(0.5);
            plaAttackAABB.setPos(
                player.px+(VecDirList[player.direction][0]*plaAttackAABB.sx/2),
                player.py+(VecDirList[player.direction][1]*plaAttackAABB.sy/2),
                player.pz
            );
            plaAttackAABB.active = true;

            plaAttackAABB.direction = player.direction;
        } else {
            plaAttackAABB.active = false;
            plaAttackAABB.setAlpha(0);
            plaAttackAABB.setPos(65536*deltaVector,65536*deltaVector,65536*deltaVector);
        }
        
    } else {

        tempDir = Math.floor(fpsFrameCount/7.5)%4;

        //歩きアニメーションをし続ける
        if (playerUnder.countAnimTick(5+(player.inWater*5))){
            if (playerUnder.animationFrame >= 3){
                playerUnder.animationFrame = 0;
            } else {
                playerUnder.animationFrame++;
            }
        }
        playerLegImgTrimStX = playerUnder.animationFrame*UnitPlayerGSizeX;
        if (tempDir >= 0){
            //V方向はアセットの向きの合うやつを指す
            playerLegImgTrimStY = tempDir*UnitPlayerGSizeY;
        } else {
            playerLegImgTrimStY = 0;
        }
        playerImgTrimStX = playerLegImgTrimStX;
        playerImgTrimStY = playerLegImgTrimStY;
        
        
        if (!toFadeStage) {
            HlM.Disable();
            renderCamera.setScreenColor(254,0,0,1);
            renderCamera.setAsyncFadeScreenColor(-3,0,0,2);
            renderCamera.setAsyncInterruptFlag( 0b0000 , 0b0001 );
            toFadeStage = true;
            
            player.soundPlay(
                "pla_damaged",
                "damage",
                SEvolume/100
            );

        } else {
            
            renderCamera.setCameraEffect(
                1,
                1.5+(renderCamera.scA/128),
                renderCamera.scA/10,
                1,
                renderCamera.e_valW,
                2+(renderCamera.scA/255)
            );
            
            //if (renderCamera.scA >= 255){
            if (renderCamera.asyncInterruptA){
                actionStop = false;
                toFadeStage = false;
                mainStage.changeStage("GrandFloor");
            }
        }
        
    }

    /*
        //デバッグ用の機能
        let debugScaler = 1+3*(Math.random());
        if (playerKey.keyPause){

            EnM.spawnNPC(player.px,player.py,
                TILESIZE*debugScaler,
                TILESIZE*debugScaler,
                0xFF,
                Math.sign(Math.random()-0.5)*8*Math.random(),
                Math.sign(Math.random()-0.5)*8*Math.random(),
                -8-8*Math.random()
            );
            //setStage("Debug");

        }
    */

    //console.log(player.collisionState.toString(2).padStart(8,"0"));

    lastPlayerState = player.animationState;

}
function bossAction(){
    if (NowBoss != 0) {
        NowBoss.BossAction(NowMapCollision,TILESIZE);
        //ボスが死んでたら
        if (!NowBoss.allive) {
            NowBoss = 0;
            stageClear = 1;

            //クリアした時間の記録
            stageClearTime = lastFrameTime;

            console.log("Boss Died! YaY!!");
        }
    } else {

        if (lastFrameTime - stageClearTime >= 1000){
            setIsNowBossAnimationF(false);
        }
        
        //2000ミリ秒(2秒)経過して、かつ未初期化なら
        if (lastFrameTime - stageClearTime > 2000 && stageClear == 1){

            stageClear++;

            renderCamera.setScreenColor(0,0,254,1);
            renderCamera.setAsyncFadeScreenColor(0,0,-2,2);
            
            renderCamera.setAsyncInterruptFlag( 0b0000 , 0b0001 );


        } else {
            if (renderCamera.asyncInterruptA && stageClear) {

                mainStage.changeStage("GrandFloor");
            }
        }
        
    }
}
function EffectAction(){
    let AcEf = EfM.spriteList.filter(
        function(npc){
            return npc.active == true;
        })
    for (let i = 0; i<AcEf.length; i++){
        let npc = AcEf[i];

        npc.EffectAction(NowMapCollision,TILESIZE,i);
    }
}
function enemyAction(){

    //アクティブなエネミーのみ抽出
    let AcEn = EnM.spriteList.filter(
        function(npc){
            return npc.active === true;
        })
    //console.log(AcEn.length);
    //抽出したやつらのプログラムを実行
    for (let i = 0; i < AcEn.length; i++) {
        let npc = AcEn[i];
        //本来はdoEnemyAction()が入る。
        if (NowBoss != 0 && NowBoss.BossState == "died") {
            npc.Unactivate();
        } else {
            npc.EnemyAction(NowMapCollision,TILESIZE,i);
        }

    }

}
function HealerAction(){
    
    //アクティブなやつのみ抽出
    let AcHl = HlM.spriteList.filter(
        function(npc){
            return npc.active === true;
        });
    //console.log(AcEn.length);
    //抽出したやつらのプログラムを実行
    for (let i = 0; i < AcHl.length; i++) {
        let npc = AcHl[i];
        npc.HlMove(NowMapCollision,TILESIZE,i);

    }

}