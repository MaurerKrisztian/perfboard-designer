var Em=Object.defineProperty;var Tm=(n,t,e)=>t in n?Em(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var re=(n,t,e)=>(Tm(n,typeof t!="symbol"?t+"":t,e),e);import{H as Am,bh as T0,G as Tn,ag as ac,ay as A0,g as Pe,az as Rm,cz as cc,m as Pm,t as Dd,M as Cm,c as R0,d as Lm,dg as Im,bS as Dm,dh as Ha,di as P0,d5 as C0,d4 as ed,u as L0,aJ as Um,bC as fs,bD as lc,d8 as Mh,cL as I0,dj as Nm,de as Om,A as Fm,bA as zm,dk as Bm,b as Hm,cM as Gm,cr as Vm,dl as Wm,an as Xm,ac as nd,cE as km,ah as id,cA as xr,o as Oc,cJ as qm,k as D0,cH as $m,dm as Ym,ca as Zm,dn as jm,cS as Jm,dp as Km}from"./project-storage.748367f1.js";import{a1 as Qm,a2 as tg,a3 as eg,T as ng}from"./lead-parts.1de839df.js";import{k as ig,D as sg,f as rg,a as U0,F as N0,l as og,e as ag,P as Fc,g as cg,r as O0,B as F0,t as lg,u as dg,S as hg,C as ug,v as fg,w as pg,x as yo,y as yh,L as mg,z as gg,j as _g,o as xg}from"./board-holes.931c5ea9.js";/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Ud="160",V3={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},W3={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},vg=0,Sh=1,Mg=2,z0=1,yg=2,Kn=3,Li=0,Le=1,gn=2,Ri=0,er=1,bh=2,wh=3,Eh=4,Sg=5,ji=100,bg=101,wg=102,Th=103,Ah=104,Eg=200,Tg=201,Ag=202,Rg=203,sd=204,rd=205,Pg=206,Cg=207,Lg=208,Ig=209,Dg=210,Ug=211,Ng=212,Og=213,Fg=214,zg=0,Bg=1,Hg=2,Ga=3,Gg=4,Vg=5,Wg=6,Xg=7,B0=0,kg=1,qg=2,Pi=0,$g=1,Yg=2,Zg=3,jg=4,Jg=5,Kg=6,H0=300,ar=301,cr=302,od=303,ad=304,dc=306,cd=1e3,An=1001,ld=1002,Je=1003,Rh=1004,zc=1005,fn=1006,Qg=1007,so=1008,Ci=1009,t1=1010,e1=1011,Nd=1012,G0=1013,Ei=1014,Ti=1015,ro=1016,V0=1017,W0=1018,es=1020,n1=1021,Rn=1023,i1=1024,s1=1025,ns=1026,lr=1027,r1=1028,X0=1029,o1=1030,k0=1031,q0=1033,Bc=33776,Hc=33777,Gc=33778,Vc=33779,Ph=35840,Ch=35841,Lh=35842,Ih=35843,$0=36196,Dh=37492,Uh=37496,Nh=37808,Oh=37809,Fh=37810,zh=37811,Bh=37812,Hh=37813,Gh=37814,Vh=37815,Wh=37816,Xh=37817,kh=37818,qh=37819,$h=37820,Yh=37821,Wc=36492,Zh=36494,jh=36495,a1=36283,Jh=36284,Kh=36285,Qh=36286,X3=2300,k3=2301,Y0=3e3,is=3001,c1=3200,l1=3201,Z0=0,d1=1,_n="",Be="srgb",ri="srgb-linear",Od="display-p3",hc="display-p3-linear",Va="linear",_e="srgb",Wa="rec709",Xa="p3",vs=7680,tu=519,h1=512,u1=513,f1=514,j0=515,p1=516,m1=517,g1=518,_1=519,dd=35044,q3=35048,eu="300 es",hd=1035,ei=2e3,ka=2001;class mr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let nu=1234567;const nr=Math.PI/180,oo=180/Math.PI;function Vn(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ke[n&255]+ke[n>>8&255]+ke[n>>16&255]+ke[n>>24&255]+"-"+ke[t&255]+ke[t>>8&255]+"-"+ke[t>>16&15|64]+ke[t>>24&255]+"-"+ke[e&63|128]+ke[e>>8&255]+"-"+ke[e>>16&255]+ke[e>>24&255]+ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]).toLowerCase()}function Re(n,t,e){return Math.max(t,Math.min(e,n))}function Fd(n,t){return(n%t+t)%t}function x1(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function v1(n,t,e){return n!==t?(e-n)/(t-n):0}function Jr(n,t,e){return(1-e)*n+e*t}function M1(n,t,e,i){return Jr(n,t,1-Math.exp(-e*i))}function y1(n,t=1){return t-Math.abs(Fd(n,t*2)-t)}function S1(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function b1(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function w1(n,t){return n+Math.floor(Math.random()*(t-n+1))}function E1(n,t){return n+Math.random()*(t-n)}function T1(n){return n*(.5-Math.random())}function A1(n){n!==void 0&&(nu=n);let t=nu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function R1(n){return n*nr}function P1(n){return n*oo}function ud(n){return(n&n-1)===0&&n!==0}function C1(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function qa(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function L1(n,t,e,i,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+i)/2),d=o((t+i)/2),h=r((t-i)/2),u=o((t-i)/2),f=r((i-t)/2),p=o((i-t)/2);switch(s){case"XYX":n.set(a*d,c*h,c*u,a*l);break;case"YZY":n.set(c*u,a*d,c*h,a*l);break;case"ZXZ":n.set(c*h,c*u,a*d,a*l);break;case"XZX":n.set(a*d,c*p,c*f,a*l);break;case"YXY":n.set(c*f,a*d,c*p,a*l);break;case"ZYZ":n.set(c*p,c*f,a*d,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Bn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function he(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const $3={DEG2RAD:nr,RAD2DEG:oo,generateUUID:Vn,clamp:Re,euclideanModulo:Fd,mapLinear:x1,inverseLerp:v1,lerp:Jr,damp:M1,pingpong:y1,smoothstep:S1,smootherstep:b1,randInt:w1,randFloat:E1,randFloatSpread:T1,seededRandom:A1,degToRad:R1,radToDeg:P1,isPowerOfTwo:ud,ceilPowerOfTwo:C1,floorPowerOfTwo:qa,setQuaternionFromProperEuler:L1,normalize:he,denormalize:Bn};class J{constructor(t=0,e=0){J.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Re(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class te{constructor(t,e,i,s,r,o,a,c,l){te.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l)}set(t,e,i,s,r,o,a,c,l){const d=this.elements;return d[0]=t,d[1]=s,d[2]=a,d[3]=e,d[4]=r,d[5]=c,d[6]=i,d[7]=o,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],d=i[4],h=i[7],u=i[2],f=i[5],p=i[8],_=s[0],m=s[3],g=s[6],M=s[1],v=s[4],y=s[7],b=s[2],S=s[5],w=s[8];return r[0]=o*_+a*M+c*b,r[3]=o*m+a*v+c*S,r[6]=o*g+a*y+c*w,r[1]=l*_+d*M+h*b,r[4]=l*m+d*v+h*S,r[7]=l*g+d*y+h*w,r[2]=u*_+f*M+p*b,r[5]=u*m+f*v+p*S,r[8]=u*g+f*y+p*w,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8];return e*o*d-e*a*l-i*r*d+i*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=d*o-a*l,u=a*c-d*r,f=l*r-o*c,p=e*h+i*u+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/p;return t[0]=h*_,t[1]=(s*l-d*i)*_,t[2]=(a*i-s*o)*_,t[3]=u*_,t[4]=(d*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=f*_,t[7]=(i*c-l*e)*_,t[8]=(o*e-i*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Xc.makeScale(t,e)),this}rotate(t){return this.premultiply(Xc.makeRotation(-t)),this}translate(t,e){return this.premultiply(Xc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Xc=new te;function J0(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function $a(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function I1(){const n=$a("canvas");return n.style.display="block",n}const iu={};function Kr(n){n in iu||(iu[n]=!0,console.warn(n))}const su=new te().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),ru=new te().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),So={[ri]:{transfer:Va,primaries:Wa,toReference:n=>n,fromReference:n=>n},[Be]:{transfer:_e,primaries:Wa,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[hc]:{transfer:Va,primaries:Xa,toReference:n=>n.applyMatrix3(ru),fromReference:n=>n.applyMatrix3(su)},[Od]:{transfer:_e,primaries:Xa,toReference:n=>n.convertSRGBToLinear().applyMatrix3(ru),fromReference:n=>n.applyMatrix3(su).convertLinearToSRGB()}},D1=new Set([ri,hc]),fe={enabled:!0,_workingColorSpace:ri,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!D1.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,t,e){if(this.enabled===!1||t===e||!t||!e)return n;const i=So[t].toReference,s=So[e].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,t){return this.convert(n,this._workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this._workingColorSpace)},getPrimaries:function(n){return So[n].primaries},getTransfer:function(n){return n===_n?Va:So[n].transfer}};function ir(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function kc(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Ms;class K0{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ms===void 0&&(Ms=$a("canvas")),Ms.width=t.width,Ms.height=t.height;const i=Ms.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Ms}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=$a("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=ir(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ir(e[i]/255)*255):e[i]=ir(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let U1=0;class Q0{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:U1++}),this.uuid=Vn(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(qc(s[o].image)):r.push(qc(s[o]))}else r=qc(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function qc(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?K0.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let N1=0;class Ge extends mr{constructor(t=Ge.DEFAULT_IMAGE,e=Ge.DEFAULT_MAPPING,i=An,s=An,r=fn,o=so,a=Rn,c=Ci,l=Ge.DEFAULT_ANISOTROPY,d=_n){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:N1++}),this.uuid=Vn(),this.name="",this.source=new Q0(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new te,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof d=="string"?this.colorSpace=d:(Kr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=d===is?Be:_n),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==H0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case cd:t.x=t.x-Math.floor(t.x);break;case An:t.x=t.x<0?0:1;break;case ld:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case cd:t.y=t.y-Math.floor(t.y);break;case An:t.y=t.y<0?0:1;break;case ld:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Kr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Be?is:Y0}set encoding(t){Kr("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===is?Be:_n}}Ge.DEFAULT_IMAGE=null;Ge.DEFAULT_MAPPING=H0;Ge.DEFAULT_ANISOTROPY=1;class xe{constructor(t=0,e=0,i=0,s=1){xe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const c=t.elements,l=c[0],d=c[4],h=c[8],u=c[1],f=c[5],p=c[9],_=c[2],m=c[6],g=c[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(p-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(p+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(l+1)/2,y=(f+1)/2,b=(g+1)/2,S=(d+u)/4,w=(h+_)/4,A=(p+m)/4;return v>y&&v>b?v<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(v),s=S/i,r=w/i):y>b?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=S/s,r=A/s):b<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(b),i=w/r,s=A/r),this.set(i,s,r,e),this}let M=Math.sqrt((m-p)*(m-p)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(M)<.001&&(M=1),this.x=(m-p)/M,this.y=(h-_)/M,this.z=(u-d)/M,this.w=Math.acos((l+f+g-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class O1 extends mr{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);const s={width:t,height:e,depth:1};i.encoding!==void 0&&(Kr("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===is?Be:_n),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:fn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new Ge(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(t,e,i=1){(this.width!==t||this.height!==e||this.depth!==i)&&(this.width=t,this.height=e,this.depth=i,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Q0(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class rs extends O1{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class tp extends Ge{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Je,this.minFilter=Je,this.wrapR=An,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class F1 extends Ge{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Je,this.minFilter=Je,this.wrapR=An,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ps{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let c=i[s+0],l=i[s+1],d=i[s+2],h=i[s+3];const u=r[o+0],f=r[o+1],p=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=f,t[e+2]=p,t[e+3]=_;return}if(h!==_||c!==u||l!==f||d!==p){let m=1-a;const g=c*u+l*f+d*p+h*_,M=g>=0?1:-1,v=1-g*g;if(v>Number.EPSILON){const b=Math.sqrt(v),S=Math.atan2(b,g*M);m=Math.sin(m*S)/b,a=Math.sin(a*S)/b}const y=a*M;if(c=c*m+u*y,l=l*m+f*y,d=d*m+p*y,h=h*m+_*y,m===1-a){const b=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=b,l*=b,d*=b,h*=b}}t[e]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],d=i[s+3],h=r[o],u=r[o+1],f=r[o+2],p=r[o+3];return t[e]=a*p+d*h+c*f-l*u,t[e+1]=c*p+d*u+l*h-a*f,t[e+2]=l*p+d*f+a*u-c*h,t[e+3]=d*p-a*h-c*u-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),d=a(s/2),h=a(r/2),u=c(i/2),f=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=u*d*h+l*f*p,this._y=l*f*h-u*d*p,this._z=l*d*p+u*f*h,this._w=l*d*h-u*f*p;break;case"YXZ":this._x=u*d*h+l*f*p,this._y=l*f*h-u*d*p,this._z=l*d*p-u*f*h,this._w=l*d*h+u*f*p;break;case"ZXY":this._x=u*d*h-l*f*p,this._y=l*f*h+u*d*p,this._z=l*d*p+u*f*h,this._w=l*d*h-u*f*p;break;case"ZYX":this._x=u*d*h-l*f*p,this._y=l*f*h+u*d*p,this._z=l*d*p-u*f*h,this._w=l*d*h+u*f*p;break;case"YZX":this._x=u*d*h+l*f*p,this._y=l*f*h+u*d*p,this._z=l*d*p-u*f*h,this._w=l*d*h-u*f*p;break;case"XZY":this._x=u*d*h-l*f*p,this._y=l*f*h-u*d*p,this._z=l*d*p+u*f*h,this._w=l*d*h+u*f*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],d=e[6],h=e[10],u=i+a+h;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(i>a&&i>h){const f=2*Math.sqrt(1+i-a-h);this._w=(d-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>h){const f=2*Math.sqrt(1+a-i-h);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+d)/f}else{const f=2*Math.sqrt(1+h-i-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Re(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,d=e._w;return this._x=i*d+o*a+s*l-r*c,this._y=s*d+o*c+r*a-i*l,this._z=r*d+o*l+i*c-s*a,this._w=o*d-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-e;return this._w=f*o+e*this._w,this._x=f*i+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,a),h=Math.sin((1-e)*d)/l,u=Math.sin(e*d)/l;return this._w=o*h+this._w*u,this._x=i*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=Math.random(),e=Math.sqrt(1-t),i=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),i*Math.sin(r),i*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class x{constructor(t=0,e=0,i=0){x.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ou.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ou.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),d=2*(a*e-r*s),h=2*(r*i-o*e);return this.x=e+c*l+o*h-a*d,this.y=i+c*d+a*l-r*h,this.z=s+c*h+r*d-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return $c.copy(this).projectOnVector(t),this.sub($c)}reflect(t){return this.sub($c.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Re(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,i=Math.sqrt(1-t**2);return this.x=i*Math.cos(e),this.y=i*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const $c=new x,ou=new ps;class oi{constructor(t=new x(1/0,1/0,1/0),e=new x(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(yn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(yn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=yn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,yn):yn.fromBufferAttribute(r,o),yn.applyMatrix4(t.matrixWorld),this.expandByPoint(yn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),bo.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),bo.copy(i.boundingBox)),bo.applyMatrix4(t.matrixWorld),this.union(bo)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,yn),yn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(vr),wo.subVectors(this.max,vr),ys.subVectors(t.a,vr),Ss.subVectors(t.b,vr),bs.subVectors(t.c,vr),di.subVectors(Ss,ys),hi.subVectors(bs,Ss),Ni.subVectors(ys,bs);let e=[0,-di.z,di.y,0,-hi.z,hi.y,0,-Ni.z,Ni.y,di.z,0,-di.x,hi.z,0,-hi.x,Ni.z,0,-Ni.x,-di.y,di.x,0,-hi.y,hi.x,0,-Ni.y,Ni.x,0];return!Yc(e,ys,Ss,bs,wo)||(e=[1,0,0,0,1,0,0,0,1],!Yc(e,ys,Ss,bs,wo))?!1:(Eo.crossVectors(di,hi),e=[Eo.x,Eo.y,Eo.z],Yc(e,ys,Ss,bs,wo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,yn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(yn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(qn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const qn=[new x,new x,new x,new x,new x,new x,new x,new x],yn=new x,bo=new oi,ys=new x,Ss=new x,bs=new x,di=new x,hi=new x,Ni=new x,vr=new x,wo=new x,Eo=new x,Oi=new x;function Yc(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Oi.fromArray(n,r);const a=s.x*Math.abs(Oi.x)+s.y*Math.abs(Oi.y)+s.z*Math.abs(Oi.z),c=t.dot(Oi),l=e.dot(Oi),d=i.dot(Oi);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>a)return!1}return!0}const z1=new oi,Mr=new x,Zc=new x;class ms{constructor(t=new x,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):z1.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Mr.subVectors(t,this.center);const e=Mr.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(Mr,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Zc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Mr.copy(t.center).add(Zc)),this.expandByPoint(Mr.copy(t.center).sub(Zc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const $n=new x,jc=new x,To=new x,ui=new x,Jc=new x,Ao=new x,Kc=new x;class uc{constructor(t=new x,e=new x(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,$n)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=$n.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):($n.copy(this.origin).addScaledVector(this.direction,e),$n.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){jc.copy(t).add(e).multiplyScalar(.5),To.copy(e).sub(t).normalize(),ui.copy(this.origin).sub(jc);const r=t.distanceTo(e)*.5,o=-this.direction.dot(To),a=ui.dot(this.direction),c=-ui.dot(To),l=ui.lengthSq(),d=Math.abs(1-o*o);let h,u,f,p;if(d>0)if(h=o*c-a,u=o*a-c,p=r*d,h>=0)if(u>=-p)if(u<=p){const _=1/d;h*=_,u*=_,f=h*(h+o*u+2*a)+u*(o*h+u+2*c)+l}else u=r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u<=-p?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l):u<=p?(h=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(jc).addScaledVector(To,u),f}intersectSphere(t,e){$n.subVectors(t.center,this.origin);const i=$n.dot(this.direction),s=$n.dot($n)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,c;const l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(i=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),d>=0?(r=(t.min.y-u.y)*d,o=(t.max.y-u.y)*d):(r=(t.max.y-u.y)*d,o=(t.min.y-u.y)*d),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-u.z)*h,c=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,c=(t.min.z-u.z)*h),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,$n)!==null}intersectTriangle(t,e,i,s,r){Jc.subVectors(e,t),Ao.subVectors(i,t),Kc.crossVectors(Jc,Ao);let o=this.direction.dot(Kc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;ui.subVectors(this.origin,t);const c=a*this.direction.dot(Ao.crossVectors(ui,Ao));if(c<0)return null;const l=a*this.direction.dot(Jc.cross(ui));if(l<0||c+l>o)return null;const d=-a*ui.dot(Kc);return d<0?null:this.at(d/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class de{constructor(t,e,i,s,r,o,a,c,l,d,h,u,f,p,_,m){de.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l,d,h,u,f,p,_,m)}set(t,e,i,s,r,o,a,c,l,d,h,u,f,p,_,m){const g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=c,g[2]=l,g[6]=d,g[10]=h,g[14]=u,g[3]=f,g[7]=p,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new de().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/ws.setFromMatrixColumn(t,0).length(),r=1/ws.setFromMatrixColumn(t,1).length(),o=1/ws.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const u=o*d,f=o*h,p=a*d,_=a*h;e[0]=c*d,e[4]=-c*h,e[8]=l,e[1]=f+p*l,e[5]=u-_*l,e[9]=-a*c,e[2]=_-u*l,e[6]=p+f*l,e[10]=o*c}else if(t.order==="YXZ"){const u=c*d,f=c*h,p=l*d,_=l*h;e[0]=u+_*a,e[4]=p*a-f,e[8]=o*l,e[1]=o*h,e[5]=o*d,e[9]=-a,e[2]=f*a-p,e[6]=_+u*a,e[10]=o*c}else if(t.order==="ZXY"){const u=c*d,f=c*h,p=l*d,_=l*h;e[0]=u-_*a,e[4]=-o*h,e[8]=p+f*a,e[1]=f+p*a,e[5]=o*d,e[9]=_-u*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const u=o*d,f=o*h,p=a*d,_=a*h;e[0]=c*d,e[4]=p*l-f,e[8]=u*l+_,e[1]=c*h,e[5]=_*l+u,e[9]=f*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const u=o*c,f=o*l,p=a*c,_=a*l;e[0]=c*d,e[4]=_-u*h,e[8]=p*h+f,e[1]=h,e[5]=o*d,e[9]=-a*d,e[2]=-l*d,e[6]=f*h+p,e[10]=u-_*h}else if(t.order==="XZY"){const u=o*c,f=o*l,p=a*c,_=a*l;e[0]=c*d,e[4]=-h,e[8]=l*d,e[1]=u*h+_,e[5]=o*d,e[9]=f*h-p,e[2]=p*h-f,e[6]=a*d,e[10]=_*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(B1,t,H1)}lookAt(t,e,i){const s=this.elements;return nn.subVectors(t,e),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),fi.crossVectors(i,nn),fi.lengthSq()===0&&(Math.abs(i.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),fi.crossVectors(i,nn)),fi.normalize(),Ro.crossVectors(nn,fi),s[0]=fi.x,s[4]=Ro.x,s[8]=nn.x,s[1]=fi.y,s[5]=Ro.y,s[9]=nn.y,s[2]=fi.z,s[6]=Ro.z,s[10]=nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],d=i[1],h=i[5],u=i[9],f=i[13],p=i[2],_=i[6],m=i[10],g=i[14],M=i[3],v=i[7],y=i[11],b=i[15],S=s[0],w=s[4],A=s[8],E=s[12],T=s[1],L=s[5],N=s[9],B=s[13],I=s[2],O=s[6],G=s[10],K=s[14],Y=s[3],$=s[7],et=s[11],nt=s[15];return r[0]=o*S+a*T+c*I+l*Y,r[4]=o*w+a*L+c*O+l*$,r[8]=o*A+a*N+c*G+l*et,r[12]=o*E+a*B+c*K+l*nt,r[1]=d*S+h*T+u*I+f*Y,r[5]=d*w+h*L+u*O+f*$,r[9]=d*A+h*N+u*G+f*et,r[13]=d*E+h*B+u*K+f*nt,r[2]=p*S+_*T+m*I+g*Y,r[6]=p*w+_*L+m*O+g*$,r[10]=p*A+_*N+m*G+g*et,r[14]=p*E+_*B+m*K+g*nt,r[3]=M*S+v*T+y*I+b*Y,r[7]=M*w+v*L+y*O+b*$,r[11]=M*A+v*N+y*G+b*et,r[15]=M*E+v*B+y*K+b*nt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],d=t[2],h=t[6],u=t[10],f=t[14],p=t[3],_=t[7],m=t[11],g=t[15];return p*(+r*c*h-s*l*h-r*a*u+i*l*u+s*a*f-i*c*f)+_*(+e*c*f-e*l*u+r*o*u-s*o*f+s*l*d-r*c*d)+m*(+e*l*h-e*a*f-r*o*h+i*o*f+r*a*d-i*l*d)+g*(-s*a*d-e*c*h+e*a*u+s*o*h-i*o*u+i*c*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=t[9],u=t[10],f=t[11],p=t[12],_=t[13],m=t[14],g=t[15],M=h*m*l-_*u*l+_*c*f-a*m*f-h*c*g+a*u*g,v=p*u*l-d*m*l-p*c*f+o*m*f+d*c*g-o*u*g,y=d*_*l-p*h*l+p*a*f-o*_*f-d*a*g+o*h*g,b=p*h*c-d*_*c-p*a*u+o*_*u+d*a*m-o*h*m,S=e*M+i*v+s*y+r*b;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const w=1/S;return t[0]=M*w,t[1]=(_*u*r-h*m*r-_*s*f+i*m*f+h*s*g-i*u*g)*w,t[2]=(a*m*r-_*c*r+_*s*l-i*m*l-a*s*g+i*c*g)*w,t[3]=(h*c*r-a*u*r-h*s*l+i*u*l+a*s*f-i*c*f)*w,t[4]=v*w,t[5]=(d*m*r-p*u*r+p*s*f-e*m*f-d*s*g+e*u*g)*w,t[6]=(p*c*r-o*m*r-p*s*l+e*m*l+o*s*g-e*c*g)*w,t[7]=(o*u*r-d*c*r+d*s*l-e*u*l-o*s*f+e*c*f)*w,t[8]=y*w,t[9]=(p*h*r-d*_*r-p*i*f+e*_*f+d*i*g-e*h*g)*w,t[10]=(o*_*r-p*a*r+p*i*l-e*_*l-o*i*g+e*a*g)*w,t[11]=(d*a*r-o*h*r-d*i*l+e*h*l+o*i*f-e*a*f)*w,t[12]=b*w,t[13]=(d*_*s-p*h*s+p*i*u-e*_*u-d*i*m+e*h*m)*w,t[14]=(p*a*s-o*_*s-p*i*c+e*_*c+o*i*m-e*a*m)*w,t[15]=(o*h*s-d*a*s+d*i*c-e*h*c-o*i*u+e*a*u)*w,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,d=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,d*a+i,d*c-s*o,0,l*c-s*a,d*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,d=o+o,h=a+a,u=r*l,f=r*d,p=r*h,_=o*d,m=o*h,g=a*h,M=c*l,v=c*d,y=c*h,b=i.x,S=i.y,w=i.z;return s[0]=(1-(_+g))*b,s[1]=(f+y)*b,s[2]=(p-v)*b,s[3]=0,s[4]=(f-y)*S,s[5]=(1-(u+g))*S,s[6]=(m+M)*S,s[7]=0,s[8]=(p+v)*w,s[9]=(m-M)*w,s[10]=(1-(u+_))*w,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=ws.set(s[0],s[1],s[2]).length();const o=ws.set(s[4],s[5],s[6]).length(),a=ws.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Sn.copy(this);const l=1/r,d=1/o,h=1/a;return Sn.elements[0]*=l,Sn.elements[1]*=l,Sn.elements[2]*=l,Sn.elements[4]*=d,Sn.elements[5]*=d,Sn.elements[6]*=d,Sn.elements[8]*=h,Sn.elements[9]*=h,Sn.elements[10]*=h,e.setFromRotationMatrix(Sn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=ei){const c=this.elements,l=2*r/(e-t),d=2*r/(i-s),h=(e+t)/(e-t),u=(i+s)/(i-s);let f,p;if(a===ei)f=-(o+r)/(o-r),p=-2*o*r/(o-r);else if(a===ka)f=-o/(o-r),p=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=p,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=ei){const c=this.elements,l=1/(e-t),d=1/(i-s),h=1/(o-r),u=(e+t)*l,f=(i+s)*d;let p,_;if(a===ei)p=(o+r)*h,_=-2*h;else if(a===ka)p=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-p,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const ws=new x,Sn=new de,B1=new x(0,0,0),H1=new x(1,1,1),fi=new x,Ro=new x,nn=new x,au=new de,cu=new ps;class fc{constructor(t=0,e=0,i=0,s=fc.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],d=s[9],h=s[2],u=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Re(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Re(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Re(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Re(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Re(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Re(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return au.makeRotationFromQuaternion(t),this.setFromRotationMatrix(au,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return cu.setFromEuler(this),this.setFromQuaternion(cu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}fc.DEFAULT_ORDER="XYZ";class zd{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let G1=0;const lu=new x,Es=new ps,Yn=new de,Po=new x,yr=new x,V1=new x,W1=new ps,du=new x(1,0,0),hu=new x(0,1,0),uu=new x(0,0,1),X1={type:"added"},k1={type:"removed"};class Ce extends mr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:G1++}),this.uuid=Vn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ce.DEFAULT_UP.clone();const t=new x,e=new fc,i=new ps,s=new x(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new de},normalMatrix:{value:new te}}),this.matrix=new de,this.matrixWorld=new de,this.matrixAutoUpdate=Ce.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ce.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new zd,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.multiply(Es),this}rotateOnWorldAxis(t,e){return Es.setFromAxisAngle(t,e),this.quaternion.premultiply(Es),this}rotateX(t){return this.rotateOnAxis(du,t)}rotateY(t){return this.rotateOnAxis(hu,t)}rotateZ(t){return this.rotateOnAxis(uu,t)}translateOnAxis(t,e){return lu.copy(t).applyQuaternion(this.quaternion),this.position.add(lu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(du,t)}translateY(t){return this.translateOnAxis(hu,t)}translateZ(t){return this.translateOnAxis(uu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Yn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Po.copy(t):Po.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),yr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Yn.lookAt(yr,Po,this.up):Yn.lookAt(Po,yr,this.up),this.quaternion.setFromRotationMatrix(Yn),s&&(Yn.extractRotation(s.matrixWorld),Es.setFromRotationMatrix(Yn),this.quaternion.premultiply(Es.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(X1)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(k1)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Yn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Yn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Yn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yr,t,V1),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yr,W1,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++){const r=e[i];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),d=o(t.images),h=o(t.shapes),u=o(t.skeletons),f=o(t.animations),p=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),p.length>0&&(i.nodes=p)}return i.object=s,i;function o(a){const c=[];for(const l in a){const d=a[l];delete d.metadata,c.push(d)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}Ce.DEFAULT_UP=new x(0,1,0);Ce.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ce.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const bn=new x,Zn=new x,Qc=new x,jn=new x,Ts=new x,As=new x,fu=new x,tl=new x,el=new x,nl=new x;let Co=!1;class rn{constructor(t=new x,e=new x,i=new x){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),bn.subVectors(t,e),s.cross(bn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){bn.subVectors(s,e),Zn.subVectors(i,e),Qc.subVectors(t,e);const o=bn.dot(bn),a=bn.dot(Zn),c=bn.dot(Qc),l=Zn.dot(Zn),d=Zn.dot(Qc),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;const u=1/h,f=(l*c-a*d)*u,p=(o*d-a*c)*u;return r.set(1-f-p,p,f)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,jn)===null?!1:jn.x>=0&&jn.y>=0&&jn.x+jn.y<=1}static getUV(t,e,i,s,r,o,a,c){return Co===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Co=!0),this.getInterpolation(t,e,i,s,r,o,a,c)}static getInterpolation(t,e,i,s,r,o,a,c){return this.getBarycoord(t,e,i,s,jn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,jn.x),c.addScaledVector(o,jn.y),c.addScaledVector(a,jn.z),c)}static isFrontFacing(t,e,i,s){return bn.subVectors(i,e),Zn.subVectors(t,e),bn.cross(Zn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return bn.subVectors(this.c,this.b),Zn.subVectors(this.a,this.b),bn.cross(Zn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return rn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return rn.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,i,s,r){return Co===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Co=!0),rn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}getInterpolation(t,e,i,s,r){return rn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return rn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return rn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let o,a;Ts.subVectors(s,i),As.subVectors(r,i),tl.subVectors(t,i);const c=Ts.dot(tl),l=As.dot(tl);if(c<=0&&l<=0)return e.copy(i);el.subVectors(t,s);const d=Ts.dot(el),h=As.dot(el);if(d>=0&&h<=d)return e.copy(s);const u=c*h-d*l;if(u<=0&&c>=0&&d<=0)return o=c/(c-d),e.copy(i).addScaledVector(Ts,o);nl.subVectors(t,r);const f=Ts.dot(nl),p=As.dot(nl);if(p>=0&&f<=p)return e.copy(r);const _=f*l-c*p;if(_<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(i).addScaledVector(As,a);const m=d*p-f*h;if(m<=0&&h-d>=0&&f-p>=0)return fu.subVectors(r,s),a=(h-d)/(h-d+(f-p)),e.copy(s).addScaledVector(fu,a);const g=1/(m+_+u);return o=_*g,a=u*g,e.copy(i).addScaledVector(Ts,o).addScaledVector(As,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const ep={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pi={h:0,s:0,l:0},Lo={h:0,s:0,l:0};function il(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class jt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Be){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,fe.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=fe.workingColorSpace){return this.r=t,this.g=e,this.b=i,fe.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=fe.workingColorSpace){if(t=Fd(t,1),e=Re(e,0,1),i=Re(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=il(o,r,t+1/3),this.g=il(o,r,t),this.b=il(o,r,t-1/3)}return fe.toWorkingColorSpace(this,s),this}setStyle(t,e=Be){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Be){const i=ep[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ir(t.r),this.g=ir(t.g),this.b=ir(t.b),this}copyLinearToSRGB(t){return this.r=kc(t.r),this.g=kc(t.g),this.b=kc(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Be){return fe.fromWorkingColorSpace(qe.copy(this),t),Math.round(Re(qe.r*255,0,255))*65536+Math.round(Re(qe.g*255,0,255))*256+Math.round(Re(qe.b*255,0,255))}getHexString(t=Be){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=fe.workingColorSpace){fe.fromWorkingColorSpace(qe.copy(this),e);const i=qe.r,s=qe.g,r=qe.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const d=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=d<=.5?h/(o+a):h/(2-o-a),o){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=d,t}getRGB(t,e=fe.workingColorSpace){return fe.fromWorkingColorSpace(qe.copy(this),e),t.r=qe.r,t.g=qe.g,t.b=qe.b,t}getStyle(t=Be){fe.fromWorkingColorSpace(qe.copy(this),t);const e=qe.r,i=qe.g,s=qe.b;return t!==Be?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(pi),this.setHSL(pi.h+t,pi.s+e,pi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(pi),t.getHSL(Lo);const i=Jr(pi.h,Lo.h,e),s=Jr(pi.s,Lo.s,e),r=Jr(pi.l,Lo.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const qe=new jt;jt.NAMES=ep;let q1=0;class Wn extends mr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:q1++}),this.uuid=Vn(),this.name="",this.type="Material",this.blending=er,this.side=Li,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=sd,this.blendDst=rd,this.blendEquation=ji,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new jt(0,0,0),this.blendAlpha=0,this.depthFunc=Ga,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=tu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=vs,this.stencilZFail=vs,this.stencilZPass=vs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==er&&(i.blending=this.blending),this.side!==Li&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==sd&&(i.blendSrc=this.blendSrc),this.blendDst!==rd&&(i.blendDst=this.blendDst),this.blendEquation!==ji&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ga&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==tu&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==vs&&(i.stencilFail=this.stencilFail),this.stencilZFail!==vs&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==vs&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class os extends Wn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=B0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Ae=new x,Io=new J;class He{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=dd,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Ti,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Io.fromBufferAttribute(this,e),Io.applyMatrix3(t),this.setXY(e,Io.x,Io.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix3(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyMatrix4(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.applyNormalMatrix(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ae.fromBufferAttribute(this,e),Ae.transformDirection(t),this.setXYZ(e,Ae.x,Ae.y,Ae.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Bn(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=he(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Bn(e,this.array)),e}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Bn(e,this.array)),e}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Bn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Bn(e,this.array)),e}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),i=he(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),i=he(i,this.array),s=he(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=he(e,this.array),i=he(i,this.array),s=he(s,this.array),r=he(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==dd&&(t.usage=this.usage),t}}class np extends He{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class ip extends He{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Bt extends He{constructor(t,e,i){super(new Float32Array(t),e,i)}}let $1=0;const dn=new de,sl=new Ce,Rs=new x,sn=new oi,Sr=new oi,ze=new x;class oe extends mr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$1++}),this.uuid=Vn(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(J0(t)?ip:np)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new te().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return dn.makeRotationFromQuaternion(t),this.applyMatrix4(dn),this}rotateX(t){return dn.makeRotationX(t),this.applyMatrix4(dn),this}rotateY(t){return dn.makeRotationY(t),this.applyMatrix4(dn),this}rotateZ(t){return dn.makeRotationZ(t),this.applyMatrix4(dn),this}translate(t,e,i){return dn.makeTranslation(t,e,i),this.applyMatrix4(dn),this}scale(t,e,i){return dn.makeScale(t,e,i),this.applyMatrix4(dn),this}lookAt(t){return sl.lookAt(t),sl.updateMatrix(),this.applyMatrix4(sl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rs).negate(),this.translate(Rs.x,Rs.y,Rs.z),this}setFromPoints(t){const e=[];for(let i=0,s=t.length;i<s;i++){const r=t[i];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Bt(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new oi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new x(-1/0,-1/0,-1/0),new x(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];sn.setFromBufferAttribute(r),this.morphTargetsRelative?(ze.addVectors(this.boundingBox.min,sn.min),this.boundingBox.expandByPoint(ze),ze.addVectors(this.boundingBox.max,sn.max),this.boundingBox.expandByPoint(ze)):(this.boundingBox.expandByPoint(sn.min),this.boundingBox.expandByPoint(sn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ms);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new x,1/0);return}if(t){const i=this.boundingSphere.center;if(sn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Sr.setFromBufferAttribute(a),this.morphTargetsRelative?(ze.addVectors(sn.min,Sr.min),sn.expandByPoint(ze),ze.addVectors(sn.max,Sr.max),sn.expandByPoint(ze)):(sn.expandByPoint(Sr.min),sn.expandByPoint(Sr.max))}sn.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)ze.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(ze));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,d=a.count;l<d;l++)ze.fromBufferAttribute(a,l),c&&(Rs.fromBufferAttribute(t,l),ze.add(Rs)),s=Math.max(s,i.distanceToSquared(ze))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.array,s=e.position.array,r=e.normal.array,o=e.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new He(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],d=[];for(let T=0;T<a;T++)l[T]=new x,d[T]=new x;const h=new x,u=new x,f=new x,p=new J,_=new J,m=new J,g=new x,M=new x;function v(T,L,N){h.fromArray(s,T*3),u.fromArray(s,L*3),f.fromArray(s,N*3),p.fromArray(o,T*2),_.fromArray(o,L*2),m.fromArray(o,N*2),u.sub(h),f.sub(h),_.sub(p),m.sub(p);const B=1/(_.x*m.y-m.x*_.y);!isFinite(B)||(g.copy(u).multiplyScalar(m.y).addScaledVector(f,-_.y).multiplyScalar(B),M.copy(f).multiplyScalar(_.x).addScaledVector(u,-m.x).multiplyScalar(B),l[T].add(g),l[L].add(g),l[N].add(g),d[T].add(M),d[L].add(M),d[N].add(M))}let y=this.groups;y.length===0&&(y=[{start:0,count:i.length}]);for(let T=0,L=y.length;T<L;++T){const N=y[T],B=N.start,I=N.count;for(let O=B,G=B+I;O<G;O+=3)v(i[O+0],i[O+1],i[O+2])}const b=new x,S=new x,w=new x,A=new x;function E(T){w.fromArray(r,T*3),A.copy(w);const L=l[T];b.copy(L),b.sub(w.multiplyScalar(w.dot(L))).normalize(),S.crossVectors(A,L);const B=S.dot(d[T])<0?-1:1;c[T*4]=b.x,c[T*4+1]=b.y,c[T*4+2]=b.z,c[T*4+3]=B}for(let T=0,L=y.length;T<L;++T){const N=y[T],B=N.start,I=N.count;for(let O=B,G=B+I;O<G;O+=3)E(i[O+0]),E(i[O+1]),E(i[O+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new He(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);const s=new x,r=new x,o=new x,a=new x,c=new x,l=new x,d=new x,h=new x;if(t)for(let u=0,f=t.count;u<f;u+=3){const p=t.getX(u+0),_=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(i,p),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,m),a.add(d),c.add(d),l.add(d),i.setXYZ(p,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=e.count;u<f;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)ze.fromBufferAttribute(t,e),ze.normalize(),t.setXYZ(e,ze.x,ze.y,ze.z)}toNonIndexed(){function t(a,c){const l=a.array,d=a.itemSize,h=a.normalized,u=new l.constructor(c.length*d);let f=0,p=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?f=c[_]*a.data.stride+a.offset:f=c[_]*d;for(let g=0;g<d;g++)u[p++]=l[f++]}return new He(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new oe,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let d=0,h=l.length;d<h;d++){const u=l[d],f=t(u,i);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let h=0,u=l.length;h<u;h++){const f=l[h];d.push(f.toJSON(t.data))}d.length>0&&(s[c]=d,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const s=t.attributes;for(const l in s){const d=s[l];this.setAttribute(l,d.clone(e))}const r=t.morphAttributes;for(const l in r){const d=[],h=r[l];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(e));this.morphAttributes[l]=d}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,d=o.length;l<d;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const pu=new de,Fi=new uc,Do=new ms,mu=new x,Ps=new x,Cs=new x,Ls=new x,rl=new x,Uo=new x,No=new J,Oo=new J,Fo=new J,gu=new x,_u=new x,xu=new x,zo=new x,Bo=new x;class ee extends Ce{constructor(t=new oe,e=new os){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){Uo.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const d=a[c],h=r[c];d!==0&&(rl.fromBufferAttribute(h,t),o?Uo.addScaledVector(rl,d):Uo.addScaledVector(rl.sub(e),d))}e.add(Uo)}return e}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Do.copy(i.boundingSphere),Do.applyMatrix4(r),Fi.copy(t.ray).recast(t.near),!(Do.containsPoint(Fi.origin)===!1&&(Fi.intersectSphere(Do,mu)===null||Fi.origin.distanceToSquared(mu)>(t.far-t.near)**2))&&(pu.copy(r).invert(),Fi.copy(t.ray).applyMatrix4(pu),!(i.boundingBox!==null&&Fi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Fi)))}_computeIntersections(t,e,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,_=u.length;p<_;p++){const m=u[p],g=o[m.materialIndex],M=Math.max(m.start,f.start),v=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,b=v;y<b;y+=3){const S=a.getX(y),w=a.getX(y+1),A=a.getX(y+2);s=Ho(this,g,t,i,l,d,h,S,w,A),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){const M=a.getX(m),v=a.getX(m+1),y=a.getX(m+2);s=Ho(this,o,t,i,l,d,h,M,v,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,_=u.length;p<_;p++){const m=u[p],g=o[m.materialIndex],M=Math.max(m.start,f.start),v=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,b=v;y<b;y+=3){const S=y,w=y+1,A=y+2;s=Ho(this,g,t,i,l,d,h,S,w,A),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const p=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){const M=m,v=m+1,y=m+2;s=Ho(this,o,t,i,l,d,h,M,v,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Y1(n,t,e,i,s,r,o,a){let c;if(t.side===Le?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===Li,a),c===null)return null;Bo.copy(a),Bo.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(Bo);return l<e.near||l>e.far?null:{distance:l,point:Bo.clone(),object:n}}function Ho(n,t,e,i,s,r,o,a,c,l){n.getVertexPosition(a,Ps),n.getVertexPosition(c,Cs),n.getVertexPosition(l,Ls);const d=Y1(n,t,e,i,Ps,Cs,Ls,zo);if(d){s&&(No.fromBufferAttribute(s,a),Oo.fromBufferAttribute(s,c),Fo.fromBufferAttribute(s,l),d.uv=rn.getInterpolation(zo,Ps,Cs,Ls,No,Oo,Fo,new J)),r&&(No.fromBufferAttribute(r,a),Oo.fromBufferAttribute(r,c),Fo.fromBufferAttribute(r,l),d.uv1=rn.getInterpolation(zo,Ps,Cs,Ls,No,Oo,Fo,new J),d.uv2=d.uv1),o&&(gu.fromBufferAttribute(o,a),_u.fromBufferAttribute(o,c),xu.fromBufferAttribute(o,l),d.normal=rn.getInterpolation(zo,Ps,Cs,Ls,gu,_u,xu,new x),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const h={a,b:c,c:l,normal:new x,materialIndex:0};rn.getNormal(Ps,Cs,Ls,h.normal),d.face=h}return d}class mo extends oe{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],d=[],h=[];let u=0,f=0;p("z","y","x",-1,-1,i,e,t,o,r,0),p("z","y","x",1,-1,i,e,-t,o,r,1),p("x","z","y",1,1,t,i,e,s,o,2),p("x","z","y",1,-1,t,i,-e,s,o,3),p("x","y","z",1,-1,t,e,i,s,r,4),p("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new Bt(l,3)),this.setAttribute("normal",new Bt(d,3)),this.setAttribute("uv",new Bt(h,2));function p(_,m,g,M,v,y,b,S,w,A,E){const T=y/w,L=b/A,N=y/2,B=b/2,I=S/2,O=w+1,G=A+1;let K=0,Y=0;const $=new x;for(let et=0;et<G;et++){const nt=et*L-B;for(let mt=0;mt<O;mt++){const Z=mt*T-N;$[_]=Z*M,$[m]=nt*v,$[g]=I,l.push($.x,$.y,$.z),$[_]=0,$[m]=0,$[g]=S>0?1:-1,d.push($.x,$.y,$.z),h.push(mt/w),h.push(1-et/A),K+=1}}for(let et=0;et<A;et++)for(let nt=0;nt<w;nt++){const mt=u+nt+O*et,Z=u+nt+O*(et+1),st=u+(nt+1)+O*(et+1),_t=u+(nt+1)+O*et;c.push(mt,Z,_t),c.push(Z,st,_t),Y+=6}a.addGroup(f,Y,E),f+=Y,u+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mo(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function dr(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function je(n){const t={};for(let e=0;e<n.length;e++){const i=dr(n[e]);for(const s in i)t[s]=i[s]}return t}function Z1(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function sp(n){return n.getRenderTarget()===null?n.outputColorSpace:fe.workingColorSpace}const j1={clone:dr,merge:je};var J1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,K1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class as extends Wn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=J1,this.fragmentShader=K1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=dr(t.uniforms),this.uniformsGroups=Z1(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class rp extends Ce{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new de,this.projectionMatrix=new de,this.projectionMatrixInverse=new de,this.coordinateSystem=ei}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class pn extends rp{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=oo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(nr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return oo*2*Math.atan(Math.tan(nr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(nr*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Is=-90,Ds=1;class Q1 extends Ce{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new pn(Is,Ds,t,e);s.layers=this.layers,this.add(s);const r=new pn(Is,Ds,t,e);r.layers=this.layers,this.add(r);const o=new pn(Is,Ds,t,e);o.layers=this.layers,this.add(o);const a=new pn(Is,Ds,t,e);a.layers=this.layers,this.add(a);const c=new pn(Is,Ds,t,e);c.layers=this.layers,this.add(c);const l=new pn(Is,Ds,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===ei)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===ka)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,c),t.setRenderTarget(i,4,s),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,s),t.render(e,d),t.setRenderTarget(h,u,f),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}}class op extends Ge{constructor(t,e,i,s,r,o,a,c,l,d){t=t!==void 0?t:[],e=e!==void 0?e:ar,super(t,e,i,s,r,o,a,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class t_ extends rs{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];e.encoding!==void 0&&(Kr("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===is?Be:_n),this.texture=new op(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:fn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new mo(5,5,5),r=new as({name:"CubemapFromEquirect",uniforms:dr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Le,blending:Ri});r.uniforms.tEquirect.value=e;const o=new ee(s,r),a=e.minFilter;return e.minFilter===so&&(e.minFilter=fn),new Q1(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}}const ol=new x,e_=new x,n_=new te;class bi{constructor(t=new x(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=ol.subVectors(i,e).cross(e_.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(ol),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||n_.getNormalMatrix(t),s=this.coplanarPoint(ol).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const zi=new ms,Go=new x;class Bd{constructor(t=new bi,e=new bi,i=new bi,s=new bi,r=new bi,o=new bi){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=ei){const i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],d=s[5],h=s[6],u=s[7],f=s[8],p=s[9],_=s[10],m=s[11],g=s[12],M=s[13],v=s[14],y=s[15];if(i[0].setComponents(c-r,u-l,m-f,y-g).normalize(),i[1].setComponents(c+r,u+l,m+f,y+g).normalize(),i[2].setComponents(c+o,u+d,m+p,y+M).normalize(),i[3].setComponents(c-o,u-d,m-p,y-M).normalize(),i[4].setComponents(c-a,u-h,m-_,y-v).normalize(),e===ei)i[5].setComponents(c+a,u+h,m+_,y+v).normalize();else if(e===ka)i[5].setComponents(a,h,_,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),zi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),zi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(zi)}intersectsSprite(t){return zi.center.set(0,0,0),zi.radius=.7071067811865476,zi.applyMatrix4(t.matrixWorld),this.intersectsSphere(zi)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(Go.x=s.normal.x>0?t.max.x:t.min.x,Go.y=s.normal.y>0?t.max.y:t.min.y,Go.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Go)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function ap(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function i_(n,t){const e=t.isWebGL2,i=new WeakMap;function s(l,d){const h=l.array,u=l.usage,f=h.byteLength,p=n.createBuffer();n.bindBuffer(d,p),n.bufferData(d,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=n.FLOAT;else if(h instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(e)_=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=n.SHORT;else if(h instanceof Uint32Array)_=n.UNSIGNED_INT;else if(h instanceof Int32Array)_=n.INT;else if(h instanceof Int8Array)_=n.BYTE;else if(h instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function r(l,d,h){const u=d.array,f=d._updateRange,p=d.updateRanges;if(n.bindBuffer(h,l),f.count===-1&&p.length===0&&n.bufferSubData(h,0,u),p.length!==0){for(let _=0,m=p.length;_<m;_++){const g=p[_];e?n.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count):n.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u.subarray(g.start,g.start+g.count))}d.clearUpdateRanges()}f.count!==-1&&(e?n.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u,f.offset,f.count):n.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u.subarray(f.offset,f.offset+f.count)),f.count=-1),d.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),i.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const d=i.get(l);d&&(n.deleteBuffer(d.buffer),i.delete(l))}function c(l,d){if(l.isGLBufferAttribute){const u=i.get(l);(!u||u.version<l.version)&&i.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const h=i.get(l);if(h===void 0)i.set(l,s(l,d));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(h.buffer,l,d),h.version=l.version}}return{get:o,remove:a,update:c}}class an extends oe{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(i),c=Math.floor(s),l=a+1,d=c+1,h=t/a,u=e/c,f=[],p=[],_=[],m=[];for(let g=0;g<d;g++){const M=g*u-o;for(let v=0;v<l;v++){const y=v*h-r;p.push(y,-M,0),_.push(0,0,1),m.push(v/a),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let M=0;M<a;M++){const v=M+l*g,y=M+l*(g+1),b=M+1+l*(g+1),S=M+1+l*g;f.push(v,y,S),f.push(y,b,S)}this.setIndex(f),this.setAttribute("position",new Bt(p,3)),this.setAttribute("normal",new Bt(_,3)),this.setAttribute("uv",new Bt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new an(t.width,t.height,t.widthSegments,t.heightSegments)}}var s_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,r_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,o_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,a_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,c_=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,l_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,d_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,h_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,u_=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,f_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,p_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,m_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,g_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,__=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,x_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,v_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,M_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,y_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,S_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,b_=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,w_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,E_=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,T_=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,A_=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,R_=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,P_=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,C_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,L_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,I_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,D_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,U_="gl_FragColor = linearToOutputTexel( gl_FragColor );",N_=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,O_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,F_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,z_=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,B_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,H_=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,G_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,V_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,W_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,X_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,k_=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,q_=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,$_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Y_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Z_=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,j_=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,J_=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,K_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Q_=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,t2=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,e2=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,n2=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,i2=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,s2=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,r2=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,o2=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,a2=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,c2=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,l2=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,d2=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,h2=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,u2=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,f2=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,p2=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,m2=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,g2=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_2=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,x2=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,v2=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,M2=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,y2=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,S2=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,b2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,w2=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,E2=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,T2=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,A2=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,R2=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,P2=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,C2=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,L2=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,I2=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,D2=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,U2=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,N2=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,O2=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,F2=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,z2=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,B2=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,H2=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,G2=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,V2=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,W2=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,X2=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,k2=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,q2=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,$2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Y2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Z2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,j2=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,J2=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,K2=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Q2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,tx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,ex=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,nx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const ix=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ox=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ax=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,dx=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,hx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ux=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,fx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,px=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,gx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,_x=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,xx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Mx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yx=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Sx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,wx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ex=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ax=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Rx=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Px=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cx=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lx=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ix=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Dx=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ux=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Nx=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ox=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Kt={alphahash_fragment:s_,alphahash_pars_fragment:r_,alphamap_fragment:o_,alphamap_pars_fragment:a_,alphatest_fragment:c_,alphatest_pars_fragment:l_,aomap_fragment:d_,aomap_pars_fragment:h_,batching_pars_vertex:u_,batching_vertex:f_,begin_vertex:p_,beginnormal_vertex:m_,bsdfs:g_,iridescence_fragment:__,bumpmap_pars_fragment:x_,clipping_planes_fragment:v_,clipping_planes_pars_fragment:M_,clipping_planes_pars_vertex:y_,clipping_planes_vertex:S_,color_fragment:b_,color_pars_fragment:w_,color_pars_vertex:E_,color_vertex:T_,common:A_,cube_uv_reflection_fragment:R_,defaultnormal_vertex:P_,displacementmap_pars_vertex:C_,displacementmap_vertex:L_,emissivemap_fragment:I_,emissivemap_pars_fragment:D_,colorspace_fragment:U_,colorspace_pars_fragment:N_,envmap_fragment:O_,envmap_common_pars_fragment:F_,envmap_pars_fragment:z_,envmap_pars_vertex:B_,envmap_physical_pars_fragment:J_,envmap_vertex:H_,fog_vertex:G_,fog_pars_vertex:V_,fog_fragment:W_,fog_pars_fragment:X_,gradientmap_pars_fragment:k_,lightmap_fragment:q_,lightmap_pars_fragment:$_,lights_lambert_fragment:Y_,lights_lambert_pars_fragment:Z_,lights_pars_begin:j_,lights_toon_fragment:K_,lights_toon_pars_fragment:Q_,lights_phong_fragment:t2,lights_phong_pars_fragment:e2,lights_physical_fragment:n2,lights_physical_pars_fragment:i2,lights_fragment_begin:s2,lights_fragment_maps:r2,lights_fragment_end:o2,logdepthbuf_fragment:a2,logdepthbuf_pars_fragment:c2,logdepthbuf_pars_vertex:l2,logdepthbuf_vertex:d2,map_fragment:h2,map_pars_fragment:u2,map_particle_fragment:f2,map_particle_pars_fragment:p2,metalnessmap_fragment:m2,metalnessmap_pars_fragment:g2,morphcolor_vertex:_2,morphnormal_vertex:x2,morphtarget_pars_vertex:v2,morphtarget_vertex:M2,normal_fragment_begin:y2,normal_fragment_maps:S2,normal_pars_fragment:b2,normal_pars_vertex:w2,normal_vertex:E2,normalmap_pars_fragment:T2,clearcoat_normal_fragment_begin:A2,clearcoat_normal_fragment_maps:R2,clearcoat_pars_fragment:P2,iridescence_pars_fragment:C2,opaque_fragment:L2,packing:I2,premultiplied_alpha_fragment:D2,project_vertex:U2,dithering_fragment:N2,dithering_pars_fragment:O2,roughnessmap_fragment:F2,roughnessmap_pars_fragment:z2,shadowmap_pars_fragment:B2,shadowmap_pars_vertex:H2,shadowmap_vertex:G2,shadowmask_pars_fragment:V2,skinbase_vertex:W2,skinning_pars_vertex:X2,skinning_vertex:k2,skinnormal_vertex:q2,specularmap_fragment:$2,specularmap_pars_fragment:Y2,tonemapping_fragment:Z2,tonemapping_pars_fragment:j2,transmission_fragment:J2,transmission_pars_fragment:K2,uv_pars_fragment:Q2,uv_pars_vertex:tx,uv_vertex:ex,worldpos_vertex:nx,background_vert:ix,background_frag:sx,backgroundCube_vert:rx,backgroundCube_frag:ox,cube_vert:ax,cube_frag:cx,depth_vert:lx,depth_frag:dx,distanceRGBA_vert:hx,distanceRGBA_frag:ux,equirect_vert:fx,equirect_frag:px,linedashed_vert:mx,linedashed_frag:gx,meshbasic_vert:_x,meshbasic_frag:xx,meshlambert_vert:vx,meshlambert_frag:Mx,meshmatcap_vert:yx,meshmatcap_frag:Sx,meshnormal_vert:bx,meshnormal_frag:wx,meshphong_vert:Ex,meshphong_frag:Tx,meshphysical_vert:Ax,meshphysical_frag:Rx,meshtoon_vert:Px,meshtoon_frag:Cx,points_vert:Lx,points_frag:Ix,shadow_vert:Dx,shadow_frag:Ux,sprite_vert:Nx,sprite_frag:Ox},ft={common:{diffuse:{value:new jt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new te}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new te}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new te}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new te},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new te},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new te},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new te}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new te}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new te}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new jt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new jt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0},uvTransform:{value:new te}},sprite:{diffuse:{value:new jt(16777215)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new te},alphaMap:{value:null},alphaMapTransform:{value:new te},alphaTest:{value:0}}},zn={basic:{uniforms:je([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Kt.meshbasic_vert,fragmentShader:Kt.meshbasic_frag},lambert:{uniforms:je([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new jt(0)}}]),vertexShader:Kt.meshlambert_vert,fragmentShader:Kt.meshlambert_frag},phong:{uniforms:je([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new jt(0)},specular:{value:new jt(1118481)},shininess:{value:30}}]),vertexShader:Kt.meshphong_vert,fragmentShader:Kt.meshphong_frag},standard:{uniforms:je([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new jt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag},toon:{uniforms:je([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new jt(0)}}]),vertexShader:Kt.meshtoon_vert,fragmentShader:Kt.meshtoon_frag},matcap:{uniforms:je([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Kt.meshmatcap_vert,fragmentShader:Kt.meshmatcap_frag},points:{uniforms:je([ft.points,ft.fog]),vertexShader:Kt.points_vert,fragmentShader:Kt.points_frag},dashed:{uniforms:je([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Kt.linedashed_vert,fragmentShader:Kt.linedashed_frag},depth:{uniforms:je([ft.common,ft.displacementmap]),vertexShader:Kt.depth_vert,fragmentShader:Kt.depth_frag},normal:{uniforms:je([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Kt.meshnormal_vert,fragmentShader:Kt.meshnormal_frag},sprite:{uniforms:je([ft.sprite,ft.fog]),vertexShader:Kt.sprite_vert,fragmentShader:Kt.sprite_frag},background:{uniforms:{uvTransform:{value:new te},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Kt.background_vert,fragmentShader:Kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Kt.backgroundCube_vert,fragmentShader:Kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Kt.cube_vert,fragmentShader:Kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Kt.equirect_vert,fragmentShader:Kt.equirect_frag},distanceRGBA:{uniforms:je([ft.common,ft.displacementmap,{referencePosition:{value:new x},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Kt.distanceRGBA_vert,fragmentShader:Kt.distanceRGBA_frag},shadow:{uniforms:je([ft.lights,ft.fog,{color:{value:new jt(0)},opacity:{value:1}}]),vertexShader:Kt.shadow_vert,fragmentShader:Kt.shadow_frag}};zn.physical={uniforms:je([zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new te},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new te},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new te},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new te},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new te},sheen:{value:0},sheenColor:{value:new jt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new te},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new te},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new te},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new te},attenuationDistance:{value:0},attenuationColor:{value:new jt(0)},specularColor:{value:new jt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new te},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new te},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new te}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag};const Vo={r:0,b:0,g:0};function Fx(n,t,e,i,s,r,o){const a=new jt(0);let c=r===!0?0:1,l,d,h=null,u=0,f=null;function p(m,g){let M=!1,v=g.isScene===!0?g.background:null;v&&v.isTexture&&(v=(g.backgroundBlurriness>0?e:t).get(v)),v===null?_(a,c):v&&v.isColor&&(_(v,1),M=!0);const y=n.xr.getEnvironmentBlendMode();y==="additive"?i.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||M)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),v&&(v.isCubeTexture||v.mapping===dc)?(d===void 0&&(d=new ee(new mo(1,1,1),new as({name:"BackgroundCubeMaterial",uniforms:dr(zn.backgroundCube.uniforms),vertexShader:zn.backgroundCube.vertexShader,fragmentShader:zn.backgroundCube.fragmentShader,side:Le,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(b,S,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),d.material.uniforms.envMap.value=v,d.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=g.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=g.backgroundIntensity,d.material.toneMapped=fe.getTransfer(v.colorSpace)!==_e,(h!==v||u!==v.version||f!==n.toneMapping)&&(d.material.needsUpdate=!0,h=v,u=v.version,f=n.toneMapping),d.layers.enableAll(),m.unshift(d,d.geometry,d.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new ee(new an(2,2),new as({name:"BackgroundMaterial",uniforms:dr(zn.background.uniforms),vertexShader:zn.background.vertexShader,fragmentShader:zn.background.fragmentShader,side:Li,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=g.backgroundIntensity,l.material.toneMapped=fe.getTransfer(v.colorSpace)!==_e,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,f=n.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function _(m,g){m.getRGB(Vo,sp(n)),i.buffers.color.setClear(Vo.r,Vo.g,Vo.b,g,o)}return{getClearColor:function(){return a},setClearColor:function(m,g=1){a.set(m),c=g,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,_(a,c)},render:p}}function zx(n,t,e,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:t.get("OES_vertex_array_object"),o=i.isWebGL2||r!==null,a={},c=m(null);let l=c,d=!1;function h(I,O,G,K,Y){let $=!1;if(o){const et=_(K,G,O);l!==et&&(l=et,f(l.object)),$=g(I,K,G,Y),$&&M(I,K,G,Y)}else{const et=O.wireframe===!0;(l.geometry!==K.id||l.program!==G.id||l.wireframe!==et)&&(l.geometry=K.id,l.program=G.id,l.wireframe=et,$=!0)}Y!==null&&e.update(Y,n.ELEMENT_ARRAY_BUFFER),($||d)&&(d=!1,A(I,O,G,K),Y!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(Y).buffer))}function u(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function f(I){return i.isWebGL2?n.bindVertexArray(I):r.bindVertexArrayOES(I)}function p(I){return i.isWebGL2?n.deleteVertexArray(I):r.deleteVertexArrayOES(I)}function _(I,O,G){const K=G.wireframe===!0;let Y=a[I.id];Y===void 0&&(Y={},a[I.id]=Y);let $=Y[O.id];$===void 0&&($={},Y[O.id]=$);let et=$[K];return et===void 0&&(et=m(u()),$[K]=et),et}function m(I){const O=[],G=[],K=[];for(let Y=0;Y<s;Y++)O[Y]=0,G[Y]=0,K[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:G,attributeDivisors:K,object:I,attributes:{},index:null}}function g(I,O,G,K){const Y=l.attributes,$=O.attributes;let et=0;const nt=G.getAttributes();for(const mt in nt)if(nt[mt].location>=0){const st=Y[mt];let _t=$[mt];if(_t===void 0&&(mt==="instanceMatrix"&&I.instanceMatrix&&(_t=I.instanceMatrix),mt==="instanceColor"&&I.instanceColor&&(_t=I.instanceColor)),st===void 0||st.attribute!==_t||_t&&st.data!==_t.data)return!0;et++}return l.attributesNum!==et||l.index!==K}function M(I,O,G,K){const Y={},$=O.attributes;let et=0;const nt=G.getAttributes();for(const mt in nt)if(nt[mt].location>=0){let st=$[mt];st===void 0&&(mt==="instanceMatrix"&&I.instanceMatrix&&(st=I.instanceMatrix),mt==="instanceColor"&&I.instanceColor&&(st=I.instanceColor));const _t={};_t.attribute=st,st&&st.data&&(_t.data=st.data),Y[mt]=_t,et++}l.attributes=Y,l.attributesNum=et,l.index=K}function v(){const I=l.newAttributes;for(let O=0,G=I.length;O<G;O++)I[O]=0}function y(I){b(I,0)}function b(I,O){const G=l.newAttributes,K=l.enabledAttributes,Y=l.attributeDivisors;G[I]=1,K[I]===0&&(n.enableVertexAttribArray(I),K[I]=1),Y[I]!==O&&((i.isWebGL2?n:t.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](I,O),Y[I]=O)}function S(){const I=l.newAttributes,O=l.enabledAttributes;for(let G=0,K=O.length;G<K;G++)O[G]!==I[G]&&(n.disableVertexAttribArray(G),O[G]=0)}function w(I,O,G,K,Y,$,et){et===!0?n.vertexAttribIPointer(I,O,G,Y,$):n.vertexAttribPointer(I,O,G,K,Y,$)}function A(I,O,G,K){if(i.isWebGL2===!1&&(I.isInstancedMesh||K.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;v();const Y=K.attributes,$=G.getAttributes(),et=O.defaultAttributeValues;for(const nt in $){const mt=$[nt];if(mt.location>=0){let Z=Y[nt];if(Z===void 0&&(nt==="instanceMatrix"&&I.instanceMatrix&&(Z=I.instanceMatrix),nt==="instanceColor"&&I.instanceColor&&(Z=I.instanceColor)),Z!==void 0){const st=Z.normalized,_t=Z.itemSize,Dt=e.get(Z);if(Dt===void 0)continue;const lt=Dt.buffer,pt=Dt.type,Lt=Dt.bytesPerElement,Mt=i.isWebGL2===!0&&(pt===n.INT||pt===n.UNSIGNED_INT||Z.gpuType===G0);if(Z.isInterleavedBufferAttribute){const yt=Z.data,D=yt.stride,ct=Z.offset;if(yt.isInstancedInterleavedBuffer){for(let tt=0;tt<mt.locationSize;tt++)b(mt.location+tt,yt.meshPerAttribute);I.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=yt.meshPerAttribute*yt.count)}else for(let tt=0;tt<mt.locationSize;tt++)y(mt.location+tt);n.bindBuffer(n.ARRAY_BUFFER,lt);for(let tt=0;tt<mt.locationSize;tt++)w(mt.location+tt,_t/mt.locationSize,pt,st,D*Lt,(ct+_t/mt.locationSize*tt)*Lt,Mt)}else{if(Z.isInstancedBufferAttribute){for(let yt=0;yt<mt.locationSize;yt++)b(mt.location+yt,Z.meshPerAttribute);I.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Z.meshPerAttribute*Z.count)}else for(let yt=0;yt<mt.locationSize;yt++)y(mt.location+yt);n.bindBuffer(n.ARRAY_BUFFER,lt);for(let yt=0;yt<mt.locationSize;yt++)w(mt.location+yt,_t/mt.locationSize,pt,st,_t*Lt,_t/mt.locationSize*yt*Lt,Mt)}}else if(et!==void 0){const st=et[nt];if(st!==void 0)switch(st.length){case 2:n.vertexAttrib2fv(mt.location,st);break;case 3:n.vertexAttrib3fv(mt.location,st);break;case 4:n.vertexAttrib4fv(mt.location,st);break;default:n.vertexAttrib1fv(mt.location,st)}}}}S()}function E(){N();for(const I in a){const O=a[I];for(const G in O){const K=O[G];for(const Y in K)p(K[Y].object),delete K[Y];delete O[G]}delete a[I]}}function T(I){if(a[I.id]===void 0)return;const O=a[I.id];for(const G in O){const K=O[G];for(const Y in K)p(K[Y].object),delete K[Y];delete O[G]}delete a[I.id]}function L(I){for(const O in a){const G=a[O];if(G[I.id]===void 0)continue;const K=G[I.id];for(const Y in K)p(K[Y].object),delete K[Y];delete G[I.id]}}function N(){B(),d=!0,l!==c&&(l=c,f(l.object))}function B(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:h,reset:N,resetDefaultState:B,dispose:E,releaseStatesOfGeometry:T,releaseStatesOfProgram:L,initAttributes:v,enableAttribute:y,disableUnusedAttributes:S}}function Bx(n,t,e,i){const s=i.isWebGL2;let r;function o(d){r=d}function a(d,h){n.drawArrays(r,d,h),e.update(h,r,1)}function c(d,h,u){if(u===0)return;let f,p;if(s)f=n,p="drawArraysInstanced";else if(f=t.get("ANGLE_instanced_arrays"),p="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[p](r,d,h,u),e.update(h,r,u)}function l(d,h,u){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let p=0;p<u;p++)this.render(d[p],h[p]);else{f.multiDrawArraysWEBGL(r,d,0,h,0,u);let p=0;for(let _=0;_<u;_++)p+=h[_];e.update(p,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function Hx(n,t,e){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const w=t.get("EXT_texture_filter_anisotropic");i=n.getParameter(w.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(w){if(w==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";w="mediump"}return w==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let a=e.precision!==void 0?e.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||t.has("WEBGL_draw_buffers"),d=e.logarithmicDepthBuffer===!0,h=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=n.getParameter(n.MAX_TEXTURE_SIZE),p=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),m=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),g=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),v=u>0,y=o||t.has("OES_texture_float"),b=v&&y,S=o?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:d,maxTextures:h,maxVertexTextures:u,maxTextureSize:f,maxCubemapSize:p,maxAttributes:_,maxVertexUniforms:m,maxVaryings:g,maxFragmentUniforms:M,vertexTextures:v,floatFragmentTextures:y,floatVertexTextures:b,maxSamples:S}}function Gx(n){const t=this;let e=null,i=0,s=!1,r=!1;const o=new bi,a=new te,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const f=h.length!==0||u||i!==0||s;return s=u,i=h.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,f){const p=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,g=n.get(h);if(!s||p===null||p.length===0||r&&!m)r?d(null):l();else{const M=r?0:i,v=M*4;let y=g.clippingState||null;c.value=y,y=d(p,u,v,f);for(let b=0;b!==v;++b)y[b]=e[b];g.clippingState=y,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function d(h,u,f,p){const _=h!==null?h.length:0;let m=null;if(_!==0){if(m=c.value,p!==!0||m===null){const g=f+_*4,M=u.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<g)&&(m=new Float32Array(g));for(let v=0,y=f;v!==_;++v,y+=4)o.copy(h[v]).applyMatrix4(M,a),o.normal.toArray(m,y),m[y+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function Vx(n){let t=new WeakMap;function e(o,a){return a===od?o.mapping=ar:a===ad&&(o.mapping=cr),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===od||a===ad)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new t_(c.height/2);return l.fromEquirectangularTexture(n,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class cp extends rp{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=d*this.view.offsetY,c=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const js=4,vu=[.125,.215,.35,.446,.526,.582],Ji=20,al=new cp,Mu=new jt;let cl=null,ll=0,dl=0;const ki=(1+Math.sqrt(5))/2,Us=1/ki,yu=[new x(1,1,1),new x(-1,1,1),new x(1,1,-1),new x(-1,1,-1),new x(0,ki,Us),new x(0,ki,-Us),new x(Us,0,ki),new x(-Us,0,ki),new x(ki,Us,0),new x(-ki,Us,0)];class Su{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){cl=this._renderer.getRenderTarget(),ll=this._renderer.getActiveCubeFace(),dl=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Eu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=wu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(cl,ll,dl),t.scissorTest=!1,Wo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ar||t.mapping===cr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),cl=this._renderer.getRenderTarget(),ll=this._renderer.getActiveCubeFace(),dl=this._renderer.getActiveMipmapLevel();const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:fn,minFilter:fn,generateMipmaps:!1,type:ro,format:Rn,colorSpace:ri,depthBuffer:!1},s=bu(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=bu(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Wx(r)),this._blurMaterial=Xx(r,t,e)}return s}_compileMaterial(t){const e=new ee(this._lodPlanes[0],t);this._renderer.compile(e,al)}_sceneToCubeUV(t,e,i,s){const a=new pn(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(Mu),d.toneMapping=Pi,d.autoClear=!1;const f=new os({name:"PMREM.Background",side:Le,depthWrite:!1,depthTest:!1}),p=new ee(new mo,f);let _=!1;const m=t.background;m?m.isColor&&(f.color.copy(m),t.background=null,_=!0):(f.color.copy(Mu),_=!0);for(let g=0;g<6;g++){const M=g%3;M===0?(a.up.set(0,c[g],0),a.lookAt(l[g],0,0)):M===1?(a.up.set(0,0,c[g]),a.lookAt(0,l[g],0)):(a.up.set(0,c[g],0),a.lookAt(0,0,l[g]));const v=this._cubeSize;Wo(s,M*v,g>2?v:0,v,v),d.setRenderTarget(s),_&&d.render(p,a),d.render(t,a)}p.geometry.dispose(),p.material.dispose(),d.toneMapping=u,d.autoClear=h,t.background=m}_textureToCubeUV(t,e){const i=this._renderer,s=t.mapping===ar||t.mapping===cr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Eu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=wu());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new ee(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Wo(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(o,al)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=yu[(s-1)%yu.length];this._blur(t,s-1,s,r,o)}e.autoClear=i}_blur(t,e,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new ee(this._lodPlanes[s],l),u=l.uniforms,f=this._sizeLods[i]-1,p=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Ji-1),_=r/p,m=isFinite(r)?1+Math.floor(d*_):Ji;m>Ji&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ji}`);const g=[];let M=0;for(let w=0;w<Ji;++w){const A=w/_,E=Math.exp(-A*A/2);g.push(E),w===0?M+=E:w<m&&(M+=2*E)}for(let w=0;w<g.length;w++)g[w]=g[w]/M;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=g,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:v}=this;u.dTheta.value=p,u.mipInt.value=v-i;const y=this._sizeLods[s],b=3*y*(s>v-js?s-v+js:0),S=4*(this._cubeSize-y);Wo(e,b,S,3*y,2*y),c.setRenderTarget(e),c.render(h,al)}}function Wx(n){const t=[],e=[],i=[];let s=n;const r=n-js+1+vu.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let c=1/a;o>n-js?c=vu[o-n+js-1]:o===0&&(c=0),i.push(c);const l=1/(a-2),d=-l,h=1+l,u=[d,d,h,d,h,h,d,d,h,h,d,h],f=6,p=6,_=3,m=2,g=1,M=new Float32Array(_*p*f),v=new Float32Array(m*p*f),y=new Float32Array(g*p*f);for(let S=0;S<f;S++){const w=S%3*2/3-1,A=S>2?0:-1,E=[w,A,0,w+2/3,A,0,w+2/3,A+1,0,w,A,0,w+2/3,A+1,0,w,A+1,0];M.set(E,_*p*S),v.set(u,m*p*S);const T=[S,S,S,S,S,S];y.set(T,g*p*S)}const b=new oe;b.setAttribute("position",new He(M,_)),b.setAttribute("uv",new He(v,m)),b.setAttribute("faceIndex",new He(y,g)),t.push(b),s>js&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function bu(n,t,e){const i=new rs(n,t,e);return i.texture.mapping=dc,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Wo(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function Xx(n,t,e){const i=new Float32Array(Ji),s=new x(0,1,0);return new as({name:"SphericalGaussianBlur",defines:{n:Ji,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Hd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ri,depthTest:!1,depthWrite:!1})}function wu(){return new as({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Hd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ri,depthTest:!1,depthWrite:!1})}function Eu(){return new as({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Hd(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ri,depthTest:!1,depthWrite:!1})}function Hd(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function kx(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===od||c===ad,d=c===ar||c===cr;if(l||d)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let h=t.get(a);return e===null&&(e=new Su(n)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),t.set(a,h),h.texture}else{if(t.has(a))return t.get(a).texture;{const h=a.image;if(l&&h&&h.height>0||d&&h&&s(h)){e===null&&(e=new Su(n));const u=l?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,u),a.addEventListener("dispose",r),u.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let d=0;d<l;d++)a[d]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function qx(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(i){i.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(i){const s=e(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function $x(n,t,e,i){const s={},r=new WeakMap;function o(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const p in u.attributes)t.remove(u.attributes[p]);for(const p in u.morphAttributes){const _=u.morphAttributes[p];for(let m=0,g=_.length;m<g;m++)t.remove(_[m])}u.removeEventListener("dispose",o),delete s[u.id];const f=r.get(u);f&&(t.remove(f),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function c(h){const u=h.attributes;for(const p in u)t.update(u[p],n.ARRAY_BUFFER);const f=h.morphAttributes;for(const p in f){const _=f[p];for(let m=0,g=_.length;m<g;m++)t.update(_[m],n.ARRAY_BUFFER)}}function l(h){const u=[],f=h.index,p=h.attributes.position;let _=0;if(f!==null){const M=f.array;_=f.version;for(let v=0,y=M.length;v<y;v+=3){const b=M[v+0],S=M[v+1],w=M[v+2];u.push(b,S,S,w,w,b)}}else if(p!==void 0){const M=p.array;_=p.version;for(let v=0,y=M.length/3-1;v<y;v+=3){const b=v+0,S=v+1,w=v+2;u.push(b,S,S,w,w,b)}}else return;const m=new(J0(u)?ip:np)(u,1);m.version=_;const g=r.get(h);g&&t.remove(g),r.set(h,m)}function d(h){const u=r.get(h);if(u){const f=h.index;f!==null&&u.version<f.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:d}}function Yx(n,t,e,i){const s=i.isWebGL2;let r;function o(f){r=f}let a,c;function l(f){a=f.type,c=f.bytesPerElement}function d(f,p){n.drawElements(r,p,a,f*c),e.update(p,r,1)}function h(f,p,_){if(_===0)return;let m,g;if(s)m=n,g="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),g="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[g](r,p,a,f*c,_),e.update(p,r,_)}function u(f,p,_){if(_===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<_;g++)this.render(f[g]/c,p[g]);else{m.multiDrawElementsWEBGL(r,p,0,a,f,0,_);let g=0;for(let M=0;M<_;M++)g+=p[M];e.update(g,r,1)}}this.setMode=o,this.setIndex=l,this.render=d,this.renderInstances=h,this.renderMultiDraw=u}function Zx(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function jx(n,t){return n[0]-t[0]}function Jx(n,t){return Math.abs(t[1])-Math.abs(n[1])}function Kx(n,t,e){const i={},s=new Float32Array(8),r=new WeakMap,o=new xe,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,d,h){const u=l.morphTargetInfluences;if(t.isWebGL2===!0){const f=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,p=f!==void 0?f.length:0;let _=r.get(d);if(_===void 0||_.count!==p){let I=function(){N.dispose(),r.delete(d),d.removeEventListener("dispose",I)};_!==void 0&&_.texture.dispose();const M=d.morphAttributes.position!==void 0,v=d.morphAttributes.normal!==void 0,y=d.morphAttributes.color!==void 0,b=d.morphAttributes.position||[],S=d.morphAttributes.normal||[],w=d.morphAttributes.color||[];let A=0;M===!0&&(A=1),v===!0&&(A=2),y===!0&&(A=3);let E=d.attributes.position.count*A,T=1;E>t.maxTextureSize&&(T=Math.ceil(E/t.maxTextureSize),E=t.maxTextureSize);const L=new Float32Array(E*T*4*p),N=new tp(L,E,T,p);N.type=Ti,N.needsUpdate=!0;const B=A*4;for(let O=0;O<p;O++){const G=b[O],K=S[O],Y=w[O],$=E*T*4*O;for(let et=0;et<G.count;et++){const nt=et*B;M===!0&&(o.fromBufferAttribute(G,et),L[$+nt+0]=o.x,L[$+nt+1]=o.y,L[$+nt+2]=o.z,L[$+nt+3]=0),v===!0&&(o.fromBufferAttribute(K,et),L[$+nt+4]=o.x,L[$+nt+5]=o.y,L[$+nt+6]=o.z,L[$+nt+7]=0),y===!0&&(o.fromBufferAttribute(Y,et),L[$+nt+8]=o.x,L[$+nt+9]=o.y,L[$+nt+10]=o.z,L[$+nt+11]=Y.itemSize===4?o.w:1)}}_={count:p,texture:N,size:new J(E,T)},r.set(d,_),d.addEventListener("dispose",I)}let m=0;for(let M=0;M<u.length;M++)m+=u[M];const g=d.morphTargetsRelative?1:1-m;h.getUniforms().setValue(n,"morphTargetBaseInfluence",g),h.getUniforms().setValue(n,"morphTargetInfluences",u),h.getUniforms().setValue(n,"morphTargetsTexture",_.texture,e),h.getUniforms().setValue(n,"morphTargetsTextureSize",_.size)}else{const f=u===void 0?0:u.length;let p=i[d.id];if(p===void 0||p.length!==f){p=[];for(let v=0;v<f;v++)p[v]=[v,0];i[d.id]=p}for(let v=0;v<f;v++){const y=p[v];y[0]=v,y[1]=u[v]}p.sort(Jx);for(let v=0;v<8;v++)v<f&&p[v][1]?(a[v][0]=p[v][0],a[v][1]=p[v][1]):(a[v][0]=Number.MAX_SAFE_INTEGER,a[v][1]=0);a.sort(jx);const _=d.morphAttributes.position,m=d.morphAttributes.normal;let g=0;for(let v=0;v<8;v++){const y=a[v],b=y[0],S=y[1];b!==Number.MAX_SAFE_INTEGER&&S?(_&&d.getAttribute("morphTarget"+v)!==_[b]&&d.setAttribute("morphTarget"+v,_[b]),m&&d.getAttribute("morphNormal"+v)!==m[b]&&d.setAttribute("morphNormal"+v,m[b]),s[v]=S,g+=S):(_&&d.hasAttribute("morphTarget"+v)===!0&&d.deleteAttribute("morphTarget"+v),m&&d.hasAttribute("morphNormal"+v)===!0&&d.deleteAttribute("morphNormal"+v),s[v]=0)}const M=d.morphTargetsRelative?1:1-g;h.getUniforms().setValue(n,"morphTargetBaseInfluence",M),h.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:c}}function Qx(n,t,e,i){let s=new WeakMap;function r(c){const l=i.render.frame,d=c.geometry,h=t.get(c,d);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return h}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}class lp extends Ge{constructor(t,e,i,s,r,o,a,c,l,d){if(d=d!==void 0?d:ns,d!==ns&&d!==lr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===ns&&(i=Ei),i===void 0&&d===lr&&(i=es),super(null,s,r,o,a,c,d,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Je,this.minFilter=c!==void 0?c:Je,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const dp=new Ge,hp=new lp(1,1);hp.compareFunction=j0;const up=new tp,fp=new F1,pp=new op,Tu=[],Au=[],Ru=new Float32Array(16),Pu=new Float32Array(9),Cu=new Float32Array(4);function gr(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=Tu[s];if(r===void 0&&(r=new Float32Array(s),Tu[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function De(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ue(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function pc(n,t){let e=Au[t];e===void 0&&(e=new Int32Array(t),Au[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function tv(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function ev(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2fv(this.addr,t),Ue(e,t)}}function nv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(De(e,t))return;n.uniform3fv(this.addr,t),Ue(e,t)}}function iv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4fv(this.addr,t),Ue(e,t)}}function sv(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ue(e,t)}else{if(De(e,i))return;Cu.set(i),n.uniformMatrix2fv(this.addr,!1,Cu),Ue(e,i)}}function rv(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ue(e,t)}else{if(De(e,i))return;Pu.set(i),n.uniformMatrix3fv(this.addr,!1,Pu),Ue(e,i)}}function ov(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(De(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ue(e,t)}else{if(De(e,i))return;Ru.set(i),n.uniformMatrix4fv(this.addr,!1,Ru),Ue(e,i)}}function av(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function cv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2iv(this.addr,t),Ue(e,t)}}function lv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;n.uniform3iv(this.addr,t),Ue(e,t)}}function dv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4iv(this.addr,t),Ue(e,t)}}function hv(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function uv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(De(e,t))return;n.uniform2uiv(this.addr,t),Ue(e,t)}}function fv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(De(e,t))return;n.uniform3uiv(this.addr,t),Ue(e,t)}}function pv(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(De(e,t))return;n.uniform4uiv(this.addr,t),Ue(e,t)}}function mv(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?hp:dp;e.setTexture2D(t||r,s)}function gv(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||fp,s)}function _v(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||pp,s)}function xv(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||up,s)}function vv(n){switch(n){case 5126:return tv;case 35664:return ev;case 35665:return nv;case 35666:return iv;case 35674:return sv;case 35675:return rv;case 35676:return ov;case 5124:case 35670:return av;case 35667:case 35671:return cv;case 35668:case 35672:return lv;case 35669:case 35673:return dv;case 5125:return hv;case 36294:return uv;case 36295:return fv;case 36296:return pv;case 35678:case 36198:case 36298:case 36306:case 35682:return mv;case 35679:case 36299:case 36307:return gv;case 35680:case 36300:case 36308:case 36293:return _v;case 36289:case 36303:case 36311:case 36292:return xv}}function Mv(n,t){n.uniform1fv(this.addr,t)}function yv(n,t){const e=gr(t,this.size,2);n.uniform2fv(this.addr,e)}function Sv(n,t){const e=gr(t,this.size,3);n.uniform3fv(this.addr,e)}function bv(n,t){const e=gr(t,this.size,4);n.uniform4fv(this.addr,e)}function wv(n,t){const e=gr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Ev(n,t){const e=gr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Tv(n,t){const e=gr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Av(n,t){n.uniform1iv(this.addr,t)}function Rv(n,t){n.uniform2iv(this.addr,t)}function Pv(n,t){n.uniform3iv(this.addr,t)}function Cv(n,t){n.uniform4iv(this.addr,t)}function Lv(n,t){n.uniform1uiv(this.addr,t)}function Iv(n,t){n.uniform2uiv(this.addr,t)}function Dv(n,t){n.uniform3uiv(this.addr,t)}function Uv(n,t){n.uniform4uiv(this.addr,t)}function Nv(n,t,e){const i=this.cache,s=t.length,r=pc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||dp,r[o])}function Ov(n,t,e){const i=this.cache,s=t.length,r=pc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||fp,r[o])}function Fv(n,t,e){const i=this.cache,s=t.length,r=pc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||pp,r[o])}function zv(n,t,e){const i=this.cache,s=t.length,r=pc(e,s);De(i,r)||(n.uniform1iv(this.addr,r),Ue(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||up,r[o])}function Bv(n){switch(n){case 5126:return Mv;case 35664:return yv;case 35665:return Sv;case 35666:return bv;case 35674:return wv;case 35675:return Ev;case 35676:return Tv;case 5124:case 35670:return Av;case 35667:case 35671:return Rv;case 35668:case 35672:return Pv;case 35669:case 35673:return Cv;case 5125:return Lv;case 36294:return Iv;case 36295:return Dv;case 36296:return Uv;case 35678:case 36198:case 36298:case 36306:case 35682:return Nv;case 35679:case 36299:case 36307:return Ov;case 35680:case 36300:case 36308:case 36293:return Fv;case 36289:case 36303:case 36311:case 36292:return zv}}class Hv{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=vv(e.type)}}class Gv{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Bv(e.type)}}class Vv{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],i)}}}const hl=/(\w+)(\])?(\[|\.)?/g;function Lu(n,t){n.seq.push(t),n.map[t.id]=t}function Wv(n,t,e){const i=n.name,s=i.length;for(hl.lastIndex=0;;){const r=hl.exec(i),o=hl.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Lu(e,l===void 0?new Hv(a,n,t):new Gv(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new Vv(a),Lu(e,h)),e=h}}}class Pa{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Wv(r,o,this)}}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&i.push(o)}return i}}function Iu(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const Xv=37297;let kv=0;function qv(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}function $v(n){const t=fe.getPrimaries(fe.workingColorSpace),e=fe.getPrimaries(n);let i;switch(t===e?i="":t===Xa&&e===Wa?i="LinearDisplayP3ToLinearSRGB":t===Wa&&e===Xa&&(i="LinearSRGBToLinearDisplayP3"),n){case ri:case hc:return[i,"LinearTransferOETF"];case Be:case Od:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Du(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+qv(n.getShaderSource(t),o)}else return s}function Yv(n,t){const e=$v(t);return`vec4 ${n}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Zv(n,t){let e;switch(t){case $g:e="Linear";break;case Yg:e="Reinhard";break;case Zg:e="OptimizedCineon";break;case jg:e="ACESFilmic";break;case Kg:e="AgX";break;case Jg:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function jv(n){return[n.extensionDerivatives||!!n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Js).join(`
`)}function Jv(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Js).join(`
`)}function Kv(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Qv(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function Js(n){return n!==""}function Uu(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Nu(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const tM=/^[ \t]*#include +<([\w\d./]+)>/gm;function fd(n){return n.replace(tM,nM)}const eM=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function nM(n,t){let e=Kt[t];if(e===void 0){const i=eM.get(t);if(i!==void 0)e=Kt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return fd(e)}const iM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ou(n){return n.replace(iM,sM)}function sM(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Fu(n){let t="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function rM(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===z0?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===yg?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Kn&&(t="SHADOWMAP_TYPE_VSM"),t}function oM(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case ar:case cr:t="ENVMAP_TYPE_CUBE";break;case dc:t="ENVMAP_TYPE_CUBE_UV";break}return t}function aM(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case cr:t="ENVMAP_MODE_REFRACTION";break}return t}function cM(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case B0:t="ENVMAP_BLENDING_MULTIPLY";break;case kg:t="ENVMAP_BLENDING_MIX";break;case qg:t="ENVMAP_BLENDING_ADD";break}return t}function lM(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function dM(n,t,e,i){const s=n.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=rM(e),l=oM(e),d=aM(e),h=cM(e),u=lM(e),f=e.isWebGL2?"":jv(e),p=Jv(e),_=Kv(r),m=s.createProgram();let g,M,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Js).join(`
`),g.length>0&&(g+=`
`),M=[f,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Js).join(`
`),M.length>0&&(M+=`
`)):(g=[Fu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Js).join(`
`),M=[f,Fu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Pi?"#define TONE_MAPPING":"",e.toneMapping!==Pi?Kt.tonemapping_pars_fragment:"",e.toneMapping!==Pi?Zv("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Kt.colorspace_pars_fragment,Yv("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Js).join(`
`)),o=fd(o),o=Uu(o,e),o=Nu(o,e),a=fd(a),a=Uu(a,e),a=Nu(a,e),o=Ou(o),a=Ou(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,M=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===eu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===eu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+M);const y=v+g+o,b=v+M+a,S=Iu(s,s.VERTEX_SHADER,y),w=Iu(s,s.FRAGMENT_SHADER,b);s.attachShader(m,S),s.attachShader(m,w),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function A(N){if(n.debug.checkShaderErrors){const B=s.getProgramInfoLog(m).trim(),I=s.getShaderInfoLog(S).trim(),O=s.getShaderInfoLog(w).trim();let G=!0,K=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(G=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,S,w);else{const Y=Du(s,S,"vertex"),$=Du(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+B+`
`+Y+`
`+$)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(I===""||O==="")&&(K=!1);K&&(N.diagnostics={runnable:G,programLog:B,vertexShader:{log:I,prefix:g},fragmentShader:{log:O,prefix:M}})}s.deleteShader(S),s.deleteShader(w),E=new Pa(s,m),T=Qv(s,m)}let E;this.getUniforms=function(){return E===void 0&&A(this),E};let T;this.getAttributes=function(){return T===void 0&&A(this),T};let L=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(m,Xv)),L},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=kv++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=S,this.fragmentShader=w,this}let hM=0;class uM{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new fM(t),e.set(t,i)),i}}class fM{constructor(t){this.id=hM++,this.code=t,this.usedTimes=0}}function pM(n,t,e,i,s,r,o){const a=new zd,c=new uM,l=[],d=s.isWebGL2,h=s.logarithmicDepthBuffer,u=s.vertexTextures;let f=s.precision;const p={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(E){return E===0?"uv":`uv${E}`}function m(E,T,L,N,B){const I=N.fog,O=B.geometry,G=E.isMeshStandardMaterial?N.environment:null,K=(E.isMeshStandardMaterial?e:t).get(E.envMap||G),Y=!!K&&K.mapping===dc?K.image.height:null,$=p[E.type];E.precision!==null&&(f=s.getMaxPrecision(E.precision),f!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",f,"instead."));const et=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,nt=et!==void 0?et.length:0;let mt=0;O.morphAttributes.position!==void 0&&(mt=1),O.morphAttributes.normal!==void 0&&(mt=2),O.morphAttributes.color!==void 0&&(mt=3);let Z,st,_t,Dt;if($){const $e=zn[$];Z=$e.vertexShader,st=$e.fragmentShader}else Z=E.vertexShader,st=E.fragmentShader,c.update(E),_t=c.getVertexShaderID(E),Dt=c.getFragmentShaderID(E);const lt=n.getRenderTarget(),pt=B.isInstancedMesh===!0,Lt=B.isBatchedMesh===!0,Mt=!!E.map,yt=!!E.matcap,D=!!K,ct=!!E.aoMap,tt=!!E.lightMap,dt=!!E.bumpMap,Q=!!E.normalMap,It=!!E.displacementMap,ht=!!E.emissiveMap,P=!!E.metalnessMap,R=!!E.roughnessMap,F=E.anisotropy>0,rt=E.clearcoat>0,it=E.iridescence>0,ot=E.sheen>0,Ut=E.transmission>0,gt=F&&!!E.anisotropyMap,Tt=rt&&!!E.clearcoatMap,Ht=rt&&!!E.clearcoatNormalMap,Yt=rt&&!!E.clearcoatRoughnessMap,at=it&&!!E.iridescenceMap,ce=it&&!!E.iridescenceThicknessMap,se=ot&&!!E.sheenColorMap,qt=ot&&!!E.sheenRoughnessMap,Ft=!!E.specularMap,Pt=!!E.specularColorMap,Jt=!!E.specularIntensityMap,le=Ut&&!!E.transmissionMap,Se=Ut&&!!E.thicknessMap,ne=!!E.gradientMap,ut=!!E.alphaMap,U=E.alphaTest>0,xt=!!E.alphaHash,vt=!!E.extensions,Xt=!!O.attributes.uv1,Gt=!!O.attributes.uv2,pe=!!O.attributes.uv3;let me=Pi;return E.toneMapped&&(lt===null||lt.isXRRenderTarget===!0)&&(me=n.toneMapping),{isWebGL2:d,shaderID:$,shaderType:E.type,shaderName:E.name,vertexShader:Z,fragmentShader:st,defines:E.defines,customVertexShaderID:_t,customFragmentShaderID:Dt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:f,batching:Lt,instancing:pt,instancingColor:pt&&B.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:lt===null?n.outputColorSpace:lt.isXRRenderTarget===!0?lt.texture.colorSpace:ri,map:Mt,matcap:yt,envMap:D,envMapMode:D&&K.mapping,envMapCubeUVHeight:Y,aoMap:ct,lightMap:tt,bumpMap:dt,normalMap:Q,displacementMap:u&&It,emissiveMap:ht,normalMapObjectSpace:Q&&E.normalMapType===d1,normalMapTangentSpace:Q&&E.normalMapType===Z0,metalnessMap:P,roughnessMap:R,anisotropy:F,anisotropyMap:gt,clearcoat:rt,clearcoatMap:Tt,clearcoatNormalMap:Ht,clearcoatRoughnessMap:Yt,iridescence:it,iridescenceMap:at,iridescenceThicknessMap:ce,sheen:ot,sheenColorMap:se,sheenRoughnessMap:qt,specularMap:Ft,specularColorMap:Pt,specularIntensityMap:Jt,transmission:Ut,transmissionMap:le,thicknessMap:Se,gradientMap:ne,opaque:E.transparent===!1&&E.blending===er,alphaMap:ut,alphaTest:U,alphaHash:xt,combine:E.combine,mapUv:Mt&&_(E.map.channel),aoMapUv:ct&&_(E.aoMap.channel),lightMapUv:tt&&_(E.lightMap.channel),bumpMapUv:dt&&_(E.bumpMap.channel),normalMapUv:Q&&_(E.normalMap.channel),displacementMapUv:It&&_(E.displacementMap.channel),emissiveMapUv:ht&&_(E.emissiveMap.channel),metalnessMapUv:P&&_(E.metalnessMap.channel),roughnessMapUv:R&&_(E.roughnessMap.channel),anisotropyMapUv:gt&&_(E.anisotropyMap.channel),clearcoatMapUv:Tt&&_(E.clearcoatMap.channel),clearcoatNormalMapUv:Ht&&_(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Yt&&_(E.clearcoatRoughnessMap.channel),iridescenceMapUv:at&&_(E.iridescenceMap.channel),iridescenceThicknessMapUv:ce&&_(E.iridescenceThicknessMap.channel),sheenColorMapUv:se&&_(E.sheenColorMap.channel),sheenRoughnessMapUv:qt&&_(E.sheenRoughnessMap.channel),specularMapUv:Ft&&_(E.specularMap.channel),specularColorMapUv:Pt&&_(E.specularColorMap.channel),specularIntensityMapUv:Jt&&_(E.specularIntensityMap.channel),transmissionMapUv:le&&_(E.transmissionMap.channel),thicknessMapUv:Se&&_(E.thicknessMap.channel),alphaMapUv:ut&&_(E.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Q||F),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,vertexUv1s:Xt,vertexUv2s:Gt,vertexUv3s:pe,pointsUvs:B.isPoints===!0&&!!O.attributes.uv&&(Mt||ut),fog:!!I,useFog:E.fog===!0,fogExp2:I&&I.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:B.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:mt,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:E.dithering,shadowMapEnabled:n.shadowMap.enabled&&L.length>0,shadowMapType:n.shadowMap.type,toneMapping:me,useLegacyLights:n._useLegacyLights,decodeVideoTexture:Mt&&E.map.isVideoTexture===!0&&fe.getTransfer(E.map.colorSpace)===_e,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===gn,flipSided:E.side===Le,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionDerivatives:vt&&E.extensions.derivatives===!0,extensionFragDepth:vt&&E.extensions.fragDepth===!0,extensionDrawBuffers:vt&&E.extensions.drawBuffers===!0,extensionShaderTextureLOD:vt&&E.extensions.shaderTextureLOD===!0,extensionClipCullDistance:vt&&E.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:d||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:d||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:d||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()}}function g(E){const T=[];if(E.shaderID?T.push(E.shaderID):(T.push(E.customVertexShaderID),T.push(E.customFragmentShaderID)),E.defines!==void 0)for(const L in E.defines)T.push(L),T.push(E.defines[L]);return E.isRawShaderMaterial===!1&&(M(T,E),v(T,E),T.push(n.outputColorSpace)),T.push(E.customProgramCacheKey),T.join()}function M(E,T){E.push(T.precision),E.push(T.outputColorSpace),E.push(T.envMapMode),E.push(T.envMapCubeUVHeight),E.push(T.mapUv),E.push(T.alphaMapUv),E.push(T.lightMapUv),E.push(T.aoMapUv),E.push(T.bumpMapUv),E.push(T.normalMapUv),E.push(T.displacementMapUv),E.push(T.emissiveMapUv),E.push(T.metalnessMapUv),E.push(T.roughnessMapUv),E.push(T.anisotropyMapUv),E.push(T.clearcoatMapUv),E.push(T.clearcoatNormalMapUv),E.push(T.clearcoatRoughnessMapUv),E.push(T.iridescenceMapUv),E.push(T.iridescenceThicknessMapUv),E.push(T.sheenColorMapUv),E.push(T.sheenRoughnessMapUv),E.push(T.specularMapUv),E.push(T.specularColorMapUv),E.push(T.specularIntensityMapUv),E.push(T.transmissionMapUv),E.push(T.thicknessMapUv),E.push(T.combine),E.push(T.fogExp2),E.push(T.sizeAttenuation),E.push(T.morphTargetsCount),E.push(T.morphAttributeCount),E.push(T.numDirLights),E.push(T.numPointLights),E.push(T.numSpotLights),E.push(T.numSpotLightMaps),E.push(T.numHemiLights),E.push(T.numRectAreaLights),E.push(T.numDirLightShadows),E.push(T.numPointLightShadows),E.push(T.numSpotLightShadows),E.push(T.numSpotLightShadowsWithMaps),E.push(T.numLightProbes),E.push(T.shadowMapType),E.push(T.toneMapping),E.push(T.numClippingPlanes),E.push(T.numClipIntersection),E.push(T.depthPacking)}function v(E,T){a.disableAll(),T.isWebGL2&&a.enable(0),T.supportsVertexTextures&&a.enable(1),T.instancing&&a.enable(2),T.instancingColor&&a.enable(3),T.matcap&&a.enable(4),T.envMap&&a.enable(5),T.normalMapObjectSpace&&a.enable(6),T.normalMapTangentSpace&&a.enable(7),T.clearcoat&&a.enable(8),T.iridescence&&a.enable(9),T.alphaTest&&a.enable(10),T.vertexColors&&a.enable(11),T.vertexAlphas&&a.enable(12),T.vertexUv1s&&a.enable(13),T.vertexUv2s&&a.enable(14),T.vertexUv3s&&a.enable(15),T.vertexTangents&&a.enable(16),T.anisotropy&&a.enable(17),T.alphaHash&&a.enable(18),T.batching&&a.enable(19),E.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.skinning&&a.enable(4),T.morphTargets&&a.enable(5),T.morphNormals&&a.enable(6),T.morphColors&&a.enable(7),T.premultipliedAlpha&&a.enable(8),T.shadowMapEnabled&&a.enable(9),T.useLegacyLights&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),E.push(a.mask)}function y(E){const T=p[E.type];let L;if(T){const N=zn[T];L=j1.clone(N.uniforms)}else L=E.uniforms;return L}function b(E,T){let L;for(let N=0,B=l.length;N<B;N++){const I=l[N];if(I.cacheKey===T){L=I,++L.usedTimes;break}}return L===void 0&&(L=new dM(n,T,E,r),l.push(L)),L}function S(E){if(--E.usedTimes===0){const T=l.indexOf(E);l[T]=l[l.length-1],l.pop(),E.destroy()}}function w(E){c.remove(E)}function A(){c.dispose()}return{getParameters:m,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:S,releaseShaderCache:w,programs:l,dispose:A}}function mM(){let n=new WeakMap;function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function e(r){n.delete(r)}function i(r,o,a){n.get(r)[o]=a}function s(){n=new WeakMap}return{get:t,remove:e,update:i,dispose:s}}function gM(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function zu(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Bu(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(h,u,f,p,_,m){let g=n[t];return g===void 0?(g={id:h.id,object:h,geometry:u,material:f,groupOrder:p,renderOrder:h.renderOrder,z:_,group:m},n[t]=g):(g.id=h.id,g.object=h,g.geometry=u,g.material=f,g.groupOrder=p,g.renderOrder=h.renderOrder,g.z=_,g.group=m),t++,g}function a(h,u,f,p,_,m){const g=o(h,u,f,p,_,m);f.transmission>0?i.push(g):f.transparent===!0?s.push(g):e.push(g)}function c(h,u,f,p,_,m){const g=o(h,u,f,p,_,m);f.transmission>0?i.unshift(g):f.transparent===!0?s.unshift(g):e.unshift(g)}function l(h,u){e.length>1&&e.sort(h||gM),i.length>1&&i.sort(u||zu),s.length>1&&s.sort(u||zu)}function d(){for(let h=t,u=n.length;h<u;h++){const f=n[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:c,finish:d,sort:l}}function _M(){let n=new WeakMap;function t(i,s){const r=n.get(i);let o;return r===void 0?(o=new Bu,n.set(i,[o])):s>=r.length?(o=new Bu,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function xM(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new x,color:new jt};break;case"SpotLight":e={position:new x,direction:new x,color:new jt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new x,color:new jt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new x,skyColor:new jt,groundColor:new jt};break;case"RectAreaLight":e={color:new jt,position:new x,halfWidth:new x,halfHeight:new x};break}return n[t.id]=e,e}}}function vM(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let MM=0;function yM(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function SM(n,t){const e=new xM,i=vM(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)s.probe.push(new x);const r=new x,o=new de,a=new de;function c(d,h){let u=0,f=0,p=0;for(let N=0;N<9;N++)s.probe[N].set(0,0,0);let _=0,m=0,g=0,M=0,v=0,y=0,b=0,S=0,w=0,A=0,E=0;d.sort(yM);const T=h===!0?Math.PI:1;for(let N=0,B=d.length;N<B;N++){const I=d[N],O=I.color,G=I.intensity,K=I.distance,Y=I.shadow&&I.shadow.map?I.shadow.map.texture:null;if(I.isAmbientLight)u+=O.r*G*T,f+=O.g*G*T,p+=O.b*G*T;else if(I.isLightProbe){for(let $=0;$<9;$++)s.probe[$].addScaledVector(I.sh.coefficients[$],G);E++}else if(I.isDirectionalLight){const $=e.get(I);if($.color.copy(I.color).multiplyScalar(I.intensity*T),I.castShadow){const et=I.shadow,nt=i.get(I);nt.shadowBias=et.bias,nt.shadowNormalBias=et.normalBias,nt.shadowRadius=et.radius,nt.shadowMapSize=et.mapSize,s.directionalShadow[_]=nt,s.directionalShadowMap[_]=Y,s.directionalShadowMatrix[_]=I.shadow.matrix,y++}s.directional[_]=$,_++}else if(I.isSpotLight){const $=e.get(I);$.position.setFromMatrixPosition(I.matrixWorld),$.color.copy(O).multiplyScalar(G*T),$.distance=K,$.coneCos=Math.cos(I.angle),$.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),$.decay=I.decay,s.spot[g]=$;const et=I.shadow;if(I.map&&(s.spotLightMap[w]=I.map,w++,et.updateMatrices(I),I.castShadow&&A++),s.spotLightMatrix[g]=et.matrix,I.castShadow){const nt=i.get(I);nt.shadowBias=et.bias,nt.shadowNormalBias=et.normalBias,nt.shadowRadius=et.radius,nt.shadowMapSize=et.mapSize,s.spotShadow[g]=nt,s.spotShadowMap[g]=Y,S++}g++}else if(I.isRectAreaLight){const $=e.get(I);$.color.copy(O).multiplyScalar(G),$.halfWidth.set(I.width*.5,0,0),$.halfHeight.set(0,I.height*.5,0),s.rectArea[M]=$,M++}else if(I.isPointLight){const $=e.get(I);if($.color.copy(I.color).multiplyScalar(I.intensity*T),$.distance=I.distance,$.decay=I.decay,I.castShadow){const et=I.shadow,nt=i.get(I);nt.shadowBias=et.bias,nt.shadowNormalBias=et.normalBias,nt.shadowRadius=et.radius,nt.shadowMapSize=et.mapSize,nt.shadowCameraNear=et.camera.near,nt.shadowCameraFar=et.camera.far,s.pointShadow[m]=nt,s.pointShadowMap[m]=Y,s.pointShadowMatrix[m]=I.shadow.matrix,b++}s.point[m]=$,m++}else if(I.isHemisphereLight){const $=e.get(I);$.skyColor.copy(I.color).multiplyScalar(G*T),$.groundColor.copy(I.groundColor).multiplyScalar(G*T),s.hemi[v]=$,v++}}M>0&&(t.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=u,s.ambient[1]=f,s.ambient[2]=p;const L=s.hash;(L.directionalLength!==_||L.pointLength!==m||L.spotLength!==g||L.rectAreaLength!==M||L.hemiLength!==v||L.numDirectionalShadows!==y||L.numPointShadows!==b||L.numSpotShadows!==S||L.numSpotMaps!==w||L.numLightProbes!==E)&&(s.directional.length=_,s.spot.length=g,s.rectArea.length=M,s.point.length=m,s.hemi.length=v,s.directionalShadow.length=y,s.directionalShadowMap.length=y,s.pointShadow.length=b,s.pointShadowMap.length=b,s.spotShadow.length=S,s.spotShadowMap.length=S,s.directionalShadowMatrix.length=y,s.pointShadowMatrix.length=b,s.spotLightMatrix.length=S+w-A,s.spotLightMap.length=w,s.numSpotLightShadowsWithMaps=A,s.numLightProbes=E,L.directionalLength=_,L.pointLength=m,L.spotLength=g,L.rectAreaLength=M,L.hemiLength=v,L.numDirectionalShadows=y,L.numPointShadows=b,L.numSpotShadows=S,L.numSpotMaps=w,L.numLightProbes=E,s.version=MM++)}function l(d,h){let u=0,f=0,p=0,_=0,m=0;const g=h.matrixWorldInverse;for(let M=0,v=d.length;M<v;M++){const y=d[M];if(y.isDirectionalLight){const b=s.directional[u];b.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(r),b.direction.transformDirection(g),u++}else if(y.isSpotLight){const b=s.spot[p];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),b.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(r),b.direction.transformDirection(g),p++}else if(y.isRectAreaLight){const b=s.rectArea[_];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),a.identity(),o.copy(y.matrixWorld),o.premultiply(g),a.extractRotation(o),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),_++}else if(y.isPointLight){const b=s.point[f];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){const b=s.hemi[m];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(g),m++}}}return{setup:c,setupView:l,state:s}}function Hu(n,t){const e=new SM(n,t),i=[],s=[];function r(){i.length=0,s.length=0}function o(h){i.push(h)}function a(h){s.push(h)}function c(h){e.setup(i,h)}function l(h){e.setupView(i,h)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:e},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function bM(n,t){let e=new WeakMap;function i(r,o=0){const a=e.get(r);let c;return a===void 0?(c=new Hu(n,t),e.set(r,[c])):o>=a.length?(c=new Hu(n,t),a.push(c)):c=a[o],c}function s(){e=new WeakMap}return{get:i,dispose:s}}class wM extends Wn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=c1,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class EM extends Wn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const TM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,AM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function RM(n,t,e){let i=new Bd;const s=new J,r=new J,o=new xe,a=new wM({depthPacking:l1}),c=new EM,l={},d=e.maxTextureSize,h={[Li]:Le,[Le]:Li,[gn]:gn},u=new as({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:TM,fragmentShader:AM}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const p=new oe;p.setAttribute("position",new He(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new ee(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=z0;let g=this.type;this.render=function(S,w,A){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;const E=n.getRenderTarget(),T=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),N=n.state;N.setBlending(Ri),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);const B=g!==Kn&&this.type===Kn,I=g===Kn&&this.type!==Kn;for(let O=0,G=S.length;O<G;O++){const K=S[O],Y=K.shadow;if(Y===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;s.copy(Y.mapSize);const $=Y.getFrameExtents();if(s.multiply($),r.copy(Y.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/$.x),s.x=r.x*$.x,Y.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/$.y),s.y=r.y*$.y,Y.mapSize.y=r.y)),Y.map===null||B===!0||I===!0){const nt=this.type!==Kn?{minFilter:Je,magFilter:Je}:{};Y.map!==null&&Y.map.dispose(),Y.map=new rs(s.x,s.y,nt),Y.map.texture.name=K.name+".shadowMap",Y.camera.updateProjectionMatrix()}n.setRenderTarget(Y.map),n.clear();const et=Y.getViewportCount();for(let nt=0;nt<et;nt++){const mt=Y.getViewport(nt);o.set(r.x*mt.x,r.y*mt.y,r.x*mt.z,r.y*mt.w),N.viewport(o),Y.updateMatrices(K,nt),i=Y.getFrustum(),y(w,A,Y.camera,K,this.type)}Y.isPointLightShadow!==!0&&this.type===Kn&&M(Y,A),Y.needsUpdate=!1}g=this.type,m.needsUpdate=!1,n.setRenderTarget(E,T,L)};function M(S,w){const A=t.update(_);u.defines.VSM_SAMPLES!==S.blurSamples&&(u.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new rs(s.x,s.y)),u.uniforms.shadow_pass.value=S.map.texture,u.uniforms.resolution.value=S.mapSize,u.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(w,null,A,u,_,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(w,null,A,f,_,null)}function v(S,w,A,E){let T=null;const L=A.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(L!==void 0)T=L;else if(T=A.isPointLight===!0?c:a,n.localClippingEnabled&&w.clipShadows===!0&&Array.isArray(w.clippingPlanes)&&w.clippingPlanes.length!==0||w.displacementMap&&w.displacementScale!==0||w.alphaMap&&w.alphaTest>0||w.map&&w.alphaTest>0){const N=T.uuid,B=w.uuid;let I=l[N];I===void 0&&(I={},l[N]=I);let O=I[B];O===void 0&&(O=T.clone(),I[B]=O,w.addEventListener("dispose",b)),T=O}if(T.visible=w.visible,T.wireframe=w.wireframe,E===Kn?T.side=w.shadowSide!==null?w.shadowSide:w.side:T.side=w.shadowSide!==null?w.shadowSide:h[w.side],T.alphaMap=w.alphaMap,T.alphaTest=w.alphaTest,T.map=w.map,T.clipShadows=w.clipShadows,T.clippingPlanes=w.clippingPlanes,T.clipIntersection=w.clipIntersection,T.displacementMap=w.displacementMap,T.displacementScale=w.displacementScale,T.displacementBias=w.displacementBias,T.wireframeLinewidth=w.wireframeLinewidth,T.linewidth=w.linewidth,A.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const N=n.properties.get(T);N.light=A}return T}function y(S,w,A,E,T){if(S.visible===!1)return;if(S.layers.test(w.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&T===Kn)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,S.matrixWorld);const B=t.update(S),I=S.material;if(Array.isArray(I)){const O=B.groups;for(let G=0,K=O.length;G<K;G++){const Y=O[G],$=I[Y.materialIndex];if($&&$.visible){const et=v(S,$,E,T);S.onBeforeShadow(n,S,w,A,B,et,Y),n.renderBufferDirect(A,null,B,et,S,Y),S.onAfterShadow(n,S,w,A,B,et,Y)}}}else if(I.visible){const O=v(S,I,E,T);S.onBeforeShadow(n,S,w,A,B,O,null),n.renderBufferDirect(A,null,B,O,S,null),S.onAfterShadow(n,S,w,A,B,O,null)}}const N=S.children;for(let B=0,I=N.length;B<I;B++)y(N[B],w,A,E,T)}function b(S){S.target.removeEventListener("dispose",b);for(const A in l){const E=l[A],T=S.target.uuid;T in E&&(E[T].dispose(),delete E[T])}}}function PM(n,t,e){const i=e.isWebGL2;function s(){let U=!1;const xt=new xe;let vt=null;const Xt=new xe(0,0,0,0);return{setMask:function(Gt){vt!==Gt&&!U&&(n.colorMask(Gt,Gt,Gt,Gt),vt=Gt)},setLocked:function(Gt){U=Gt},setClear:function(Gt,pe,me,Oe,$e){$e===!0&&(Gt*=Oe,pe*=Oe,me*=Oe),xt.set(Gt,pe,me,Oe),Xt.equals(xt)===!1&&(n.clearColor(Gt,pe,me,Oe),Xt.copy(xt))},reset:function(){U=!1,vt=null,Xt.set(-1,0,0,0)}}}function r(){let U=!1,xt=null,vt=null,Xt=null;return{setTest:function(Gt){Gt?Lt(n.DEPTH_TEST):Mt(n.DEPTH_TEST)},setMask:function(Gt){xt!==Gt&&!U&&(n.depthMask(Gt),xt=Gt)},setFunc:function(Gt){if(vt!==Gt){switch(Gt){case zg:n.depthFunc(n.NEVER);break;case Bg:n.depthFunc(n.ALWAYS);break;case Hg:n.depthFunc(n.LESS);break;case Ga:n.depthFunc(n.LEQUAL);break;case Gg:n.depthFunc(n.EQUAL);break;case Vg:n.depthFunc(n.GEQUAL);break;case Wg:n.depthFunc(n.GREATER);break;case Xg:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}vt=Gt}},setLocked:function(Gt){U=Gt},setClear:function(Gt){Xt!==Gt&&(n.clearDepth(Gt),Xt=Gt)},reset:function(){U=!1,xt=null,vt=null,Xt=null}}}function o(){let U=!1,xt=null,vt=null,Xt=null,Gt=null,pe=null,me=null,Oe=null,$e=null;return{setTest:function(ge){U||(ge?Lt(n.STENCIL_TEST):Mt(n.STENCIL_TEST))},setMask:function(ge){xt!==ge&&!U&&(n.stencilMask(ge),xt=ge)},setFunc:function(ge,Ye,In){(vt!==ge||Xt!==Ye||Gt!==In)&&(n.stencilFunc(ge,Ye,In),vt=ge,Xt=Ye,Gt=In)},setOp:function(ge,Ye,In){(pe!==ge||me!==Ye||Oe!==In)&&(n.stencilOp(ge,Ye,In),pe=ge,me=Ye,Oe=In)},setLocked:function(ge){U=ge},setClear:function(ge){$e!==ge&&(n.clearStencil(ge),$e=ge)},reset:function(){U=!1,xt=null,vt=null,Xt=null,Gt=null,pe=null,me=null,Oe=null,$e=null}}}const a=new s,c=new r,l=new o,d=new WeakMap,h=new WeakMap;let u={},f={},p=new WeakMap,_=[],m=null,g=!1,M=null,v=null,y=null,b=null,S=null,w=null,A=null,E=new jt(0,0,0),T=0,L=!1,N=null,B=null,I=null,O=null,G=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let Y=!1,$=0;const et=n.getParameter(n.VERSION);et.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(et)[1]),Y=$>=1):et.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(et)[1]),Y=$>=2);let nt=null,mt={};const Z=n.getParameter(n.SCISSOR_BOX),st=n.getParameter(n.VIEWPORT),_t=new xe().fromArray(Z),Dt=new xe().fromArray(st);function lt(U,xt,vt,Xt){const Gt=new Uint8Array(4),pe=n.createTexture();n.bindTexture(U,pe),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let me=0;me<vt;me++)i&&(U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY)?n.texImage3D(xt,0,n.RGBA,1,1,Xt,0,n.RGBA,n.UNSIGNED_BYTE,Gt):n.texImage2D(xt+me,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Gt);return pe}const pt={};pt[n.TEXTURE_2D]=lt(n.TEXTURE_2D,n.TEXTURE_2D,1),pt[n.TEXTURE_CUBE_MAP]=lt(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(pt[n.TEXTURE_2D_ARRAY]=lt(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),pt[n.TEXTURE_3D]=lt(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Lt(n.DEPTH_TEST),c.setFunc(Ga),ht(!1),P(Sh),Lt(n.CULL_FACE),Q(Ri);function Lt(U){u[U]!==!0&&(n.enable(U),u[U]=!0)}function Mt(U){u[U]!==!1&&(n.disable(U),u[U]=!1)}function yt(U,xt){return f[U]!==xt?(n.bindFramebuffer(U,xt),f[U]=xt,i&&(U===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=xt),U===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=xt)),!0):!1}function D(U,xt){let vt=_,Xt=!1;if(U)if(vt=p.get(xt),vt===void 0&&(vt=[],p.set(xt,vt)),U.isWebGLMultipleRenderTargets){const Gt=U.texture;if(vt.length!==Gt.length||vt[0]!==n.COLOR_ATTACHMENT0){for(let pe=0,me=Gt.length;pe<me;pe++)vt[pe]=n.COLOR_ATTACHMENT0+pe;vt.length=Gt.length,Xt=!0}}else vt[0]!==n.COLOR_ATTACHMENT0&&(vt[0]=n.COLOR_ATTACHMENT0,Xt=!0);else vt[0]!==n.BACK&&(vt[0]=n.BACK,Xt=!0);Xt&&(e.isWebGL2?n.drawBuffers(vt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(vt))}function ct(U){return m!==U?(n.useProgram(U),m=U,!0):!1}const tt={[ji]:n.FUNC_ADD,[bg]:n.FUNC_SUBTRACT,[wg]:n.FUNC_REVERSE_SUBTRACT};if(i)tt[Th]=n.MIN,tt[Ah]=n.MAX;else{const U=t.get("EXT_blend_minmax");U!==null&&(tt[Th]=U.MIN_EXT,tt[Ah]=U.MAX_EXT)}const dt={[Eg]:n.ZERO,[Tg]:n.ONE,[Ag]:n.SRC_COLOR,[sd]:n.SRC_ALPHA,[Dg]:n.SRC_ALPHA_SATURATE,[Lg]:n.DST_COLOR,[Pg]:n.DST_ALPHA,[Rg]:n.ONE_MINUS_SRC_COLOR,[rd]:n.ONE_MINUS_SRC_ALPHA,[Ig]:n.ONE_MINUS_DST_COLOR,[Cg]:n.ONE_MINUS_DST_ALPHA,[Ug]:n.CONSTANT_COLOR,[Ng]:n.ONE_MINUS_CONSTANT_COLOR,[Og]:n.CONSTANT_ALPHA,[Fg]:n.ONE_MINUS_CONSTANT_ALPHA};function Q(U,xt,vt,Xt,Gt,pe,me,Oe,$e,ge){if(U===Ri){g===!0&&(Mt(n.BLEND),g=!1);return}if(g===!1&&(Lt(n.BLEND),g=!0),U!==Sg){if(U!==M||ge!==L){if((v!==ji||S!==ji)&&(n.blendEquation(n.FUNC_ADD),v=ji,S=ji),ge)switch(U){case er:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case bh:n.blendFunc(n.ONE,n.ONE);break;case wh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Eh:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case er:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case bh:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case wh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Eh:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}y=null,b=null,w=null,A=null,E.set(0,0,0),T=0,M=U,L=ge}return}Gt=Gt||xt,pe=pe||vt,me=me||Xt,(xt!==v||Gt!==S)&&(n.blendEquationSeparate(tt[xt],tt[Gt]),v=xt,S=Gt),(vt!==y||Xt!==b||pe!==w||me!==A)&&(n.blendFuncSeparate(dt[vt],dt[Xt],dt[pe],dt[me]),y=vt,b=Xt,w=pe,A=me),(Oe.equals(E)===!1||$e!==T)&&(n.blendColor(Oe.r,Oe.g,Oe.b,$e),E.copy(Oe),T=$e),M=U,L=!1}function It(U,xt){U.side===gn?Mt(n.CULL_FACE):Lt(n.CULL_FACE);let vt=U.side===Le;xt&&(vt=!vt),ht(vt),U.blending===er&&U.transparent===!1?Q(Ri):Q(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),c.setFunc(U.depthFunc),c.setTest(U.depthTest),c.setMask(U.depthWrite),a.setMask(U.colorWrite);const Xt=U.stencilWrite;l.setTest(Xt),Xt&&(l.setMask(U.stencilWriteMask),l.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),l.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),F(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Lt(n.SAMPLE_ALPHA_TO_COVERAGE):Mt(n.SAMPLE_ALPHA_TO_COVERAGE)}function ht(U){N!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),N=U)}function P(U){U!==vg?(Lt(n.CULL_FACE),U!==B&&(U===Sh?n.cullFace(n.BACK):U===Mg?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Mt(n.CULL_FACE),B=U}function R(U){U!==I&&(Y&&n.lineWidth(U),I=U)}function F(U,xt,vt){U?(Lt(n.POLYGON_OFFSET_FILL),(O!==xt||G!==vt)&&(n.polygonOffset(xt,vt),O=xt,G=vt)):Mt(n.POLYGON_OFFSET_FILL)}function rt(U){U?Lt(n.SCISSOR_TEST):Mt(n.SCISSOR_TEST)}function it(U){U===void 0&&(U=n.TEXTURE0+K-1),nt!==U&&(n.activeTexture(U),nt=U)}function ot(U,xt,vt){vt===void 0&&(nt===null?vt=n.TEXTURE0+K-1:vt=nt);let Xt=mt[vt];Xt===void 0&&(Xt={type:void 0,texture:void 0},mt[vt]=Xt),(Xt.type!==U||Xt.texture!==xt)&&(nt!==vt&&(n.activeTexture(vt),nt=vt),n.bindTexture(U,xt||pt[U]),Xt.type=U,Xt.texture=xt)}function Ut(){const U=mt[nt];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function gt(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Tt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ht(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Yt(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function at(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ce(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function se(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function qt(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ft(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Pt(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Jt(U){_t.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),_t.copy(U))}function le(U){Dt.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),Dt.copy(U))}function Se(U,xt){let vt=h.get(xt);vt===void 0&&(vt=new WeakMap,h.set(xt,vt));let Xt=vt.get(U);Xt===void 0&&(Xt=n.getUniformBlockIndex(xt,U.name),vt.set(U,Xt))}function ne(U,xt){const Xt=h.get(xt).get(U);d.get(xt)!==Xt&&(n.uniformBlockBinding(xt,Xt,U.__bindingPointIndex),d.set(xt,Xt))}function ut(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},nt=null,mt={},f={},p=new WeakMap,_=[],m=null,g=!1,M=null,v=null,y=null,b=null,S=null,w=null,A=null,E=new jt(0,0,0),T=0,L=!1,N=null,B=null,I=null,O=null,G=null,_t.set(0,0,n.canvas.width,n.canvas.height),Dt.set(0,0,n.canvas.width,n.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:Lt,disable:Mt,bindFramebuffer:yt,drawBuffers:D,useProgram:ct,setBlending:Q,setMaterial:It,setFlipSided:ht,setCullFace:P,setLineWidth:R,setPolygonOffset:F,setScissorTest:rt,activeTexture:it,bindTexture:ot,unbindTexture:Ut,compressedTexImage2D:gt,compressedTexImage3D:Tt,texImage2D:Ft,texImage3D:Pt,updateUBOMapping:Se,uniformBlockBinding:ne,texStorage2D:se,texStorage3D:qt,texSubImage2D:Ht,texSubImage3D:Yt,compressedTexSubImage2D:at,compressedTexSubImage3D:ce,scissor:Jt,viewport:le,reset:ut}}function CM(n,t,e,i,s,r,o){const a=s.isWebGL2,c=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new WeakMap;let h;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(P,R){return f?new OffscreenCanvas(P,R):$a("canvas")}function _(P,R,F,rt){let it=1;if((P.width>rt||P.height>rt)&&(it=rt/Math.max(P.width,P.height)),it<1||R===!0)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap){const ot=R?qa:Math.floor,Ut=ot(it*P.width),gt=ot(it*P.height);h===void 0&&(h=p(Ut,gt));const Tt=F?p(Ut,gt):h;return Tt.width=Ut,Tt.height=gt,Tt.getContext("2d").drawImage(P,0,0,Ut,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+P.width+"x"+P.height+") to ("+Ut+"x"+gt+")."),Tt}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+P.width+"x"+P.height+")."),P;return P}function m(P){return ud(P.width)&&ud(P.height)}function g(P){return a?!1:P.wrapS!==An||P.wrapT!==An||P.minFilter!==Je&&P.minFilter!==fn}function M(P,R){return P.generateMipmaps&&R&&P.minFilter!==Je&&P.minFilter!==fn}function v(P){n.generateMipmap(P)}function y(P,R,F,rt,it=!1){if(a===!1)return R;if(P!==null){if(n[P]!==void 0)return n[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let ot=R;if(R===n.RED&&(F===n.FLOAT&&(ot=n.R32F),F===n.HALF_FLOAT&&(ot=n.R16F),F===n.UNSIGNED_BYTE&&(ot=n.R8)),R===n.RED_INTEGER&&(F===n.UNSIGNED_BYTE&&(ot=n.R8UI),F===n.UNSIGNED_SHORT&&(ot=n.R16UI),F===n.UNSIGNED_INT&&(ot=n.R32UI),F===n.BYTE&&(ot=n.R8I),F===n.SHORT&&(ot=n.R16I),F===n.INT&&(ot=n.R32I)),R===n.RG&&(F===n.FLOAT&&(ot=n.RG32F),F===n.HALF_FLOAT&&(ot=n.RG16F),F===n.UNSIGNED_BYTE&&(ot=n.RG8)),R===n.RGBA){const Ut=it?Va:fe.getTransfer(rt);F===n.FLOAT&&(ot=n.RGBA32F),F===n.HALF_FLOAT&&(ot=n.RGBA16F),F===n.UNSIGNED_BYTE&&(ot=Ut===_e?n.SRGB8_ALPHA8:n.RGBA8),F===n.UNSIGNED_SHORT_4_4_4_4&&(ot=n.RGBA4),F===n.UNSIGNED_SHORT_5_5_5_1&&(ot=n.RGB5_A1)}return(ot===n.R16F||ot===n.R32F||ot===n.RG16F||ot===n.RG32F||ot===n.RGBA16F||ot===n.RGBA32F)&&t.get("EXT_color_buffer_float"),ot}function b(P,R,F){return M(P,F)===!0||P.isFramebufferTexture&&P.minFilter!==Je&&P.minFilter!==fn?Math.log2(Math.max(R.width,R.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?R.mipmaps.length:1}function S(P){return P===Je||P===Rh||P===zc?n.NEAREST:n.LINEAR}function w(P){const R=P.target;R.removeEventListener("dispose",w),E(R),R.isVideoTexture&&d.delete(R)}function A(P){const R=P.target;R.removeEventListener("dispose",A),L(R)}function E(P){const R=i.get(P);if(R.__webglInit===void 0)return;const F=P.source,rt=u.get(F);if(rt){const it=rt[R.__cacheKey];it.usedTimes--,it.usedTimes===0&&T(P),Object.keys(rt).length===0&&u.delete(F)}i.remove(P)}function T(P){const R=i.get(P);n.deleteTexture(R.__webglTexture);const F=P.source,rt=u.get(F);delete rt[R.__cacheKey],o.memory.textures--}function L(P){const R=P.texture,F=i.get(P),rt=i.get(R);if(rt.__webglTexture!==void 0&&(n.deleteTexture(rt.__webglTexture),o.memory.textures--),P.depthTexture&&P.depthTexture.dispose(),P.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(F.__webglFramebuffer[it]))for(let ot=0;ot<F.__webglFramebuffer[it].length;ot++)n.deleteFramebuffer(F.__webglFramebuffer[it][ot]);else n.deleteFramebuffer(F.__webglFramebuffer[it]);F.__webglDepthbuffer&&n.deleteRenderbuffer(F.__webglDepthbuffer[it])}else{if(Array.isArray(F.__webglFramebuffer))for(let it=0;it<F.__webglFramebuffer.length;it++)n.deleteFramebuffer(F.__webglFramebuffer[it]);else n.deleteFramebuffer(F.__webglFramebuffer);if(F.__webglDepthbuffer&&n.deleteRenderbuffer(F.__webglDepthbuffer),F.__webglMultisampledFramebuffer&&n.deleteFramebuffer(F.__webglMultisampledFramebuffer),F.__webglColorRenderbuffer)for(let it=0;it<F.__webglColorRenderbuffer.length;it++)F.__webglColorRenderbuffer[it]&&n.deleteRenderbuffer(F.__webglColorRenderbuffer[it]);F.__webglDepthRenderbuffer&&n.deleteRenderbuffer(F.__webglDepthRenderbuffer)}if(P.isWebGLMultipleRenderTargets)for(let it=0,ot=R.length;it<ot;it++){const Ut=i.get(R[it]);Ut.__webglTexture&&(n.deleteTexture(Ut.__webglTexture),o.memory.textures--),i.remove(R[it])}i.remove(R),i.remove(P)}let N=0;function B(){N=0}function I(){const P=N;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),N+=1,P}function O(P){const R=[];return R.push(P.wrapS),R.push(P.wrapT),R.push(P.wrapR||0),R.push(P.magFilter),R.push(P.minFilter),R.push(P.anisotropy),R.push(P.internalFormat),R.push(P.format),R.push(P.type),R.push(P.generateMipmaps),R.push(P.premultiplyAlpha),R.push(P.flipY),R.push(P.unpackAlignment),R.push(P.colorSpace),R.join()}function G(P,R){const F=i.get(P);if(P.isVideoTexture&&It(P),P.isRenderTargetTexture===!1&&P.version>0&&F.__version!==P.version){const rt=P.image;if(rt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(rt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{_t(F,P,R);return}}e.bindTexture(n.TEXTURE_2D,F.__webglTexture,n.TEXTURE0+R)}function K(P,R){const F=i.get(P);if(P.version>0&&F.__version!==P.version){_t(F,P,R);return}e.bindTexture(n.TEXTURE_2D_ARRAY,F.__webglTexture,n.TEXTURE0+R)}function Y(P,R){const F=i.get(P);if(P.version>0&&F.__version!==P.version){_t(F,P,R);return}e.bindTexture(n.TEXTURE_3D,F.__webglTexture,n.TEXTURE0+R)}function $(P,R){const F=i.get(P);if(P.version>0&&F.__version!==P.version){Dt(F,P,R);return}e.bindTexture(n.TEXTURE_CUBE_MAP,F.__webglTexture,n.TEXTURE0+R)}const et={[cd]:n.REPEAT,[An]:n.CLAMP_TO_EDGE,[ld]:n.MIRRORED_REPEAT},nt={[Je]:n.NEAREST,[Rh]:n.NEAREST_MIPMAP_NEAREST,[zc]:n.NEAREST_MIPMAP_LINEAR,[fn]:n.LINEAR,[Qg]:n.LINEAR_MIPMAP_NEAREST,[so]:n.LINEAR_MIPMAP_LINEAR},mt={[h1]:n.NEVER,[_1]:n.ALWAYS,[u1]:n.LESS,[j0]:n.LEQUAL,[f1]:n.EQUAL,[g1]:n.GEQUAL,[p1]:n.GREATER,[m1]:n.NOTEQUAL};function Z(P,R,F){if(F?(n.texParameteri(P,n.TEXTURE_WRAP_S,et[R.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,et[R.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,et[R.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,nt[R.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,nt[R.minFilter])):(n.texParameteri(P,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(P,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(R.wrapS!==An||R.wrapT!==An)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(P,n.TEXTURE_MAG_FILTER,S(R.magFilter)),n.texParameteri(P,n.TEXTURE_MIN_FILTER,S(R.minFilter)),R.minFilter!==Je&&R.minFilter!==fn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),R.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,mt[R.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const rt=t.get("EXT_texture_filter_anisotropic");if(R.magFilter===Je||R.minFilter!==zc&&R.minFilter!==so||R.type===Ti&&t.has("OES_texture_float_linear")===!1||a===!1&&R.type===ro&&t.has("OES_texture_half_float_linear")===!1)return;(R.anisotropy>1||i.get(R).__currentAnisotropy)&&(n.texParameterf(P,rt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(R.anisotropy,s.getMaxAnisotropy())),i.get(R).__currentAnisotropy=R.anisotropy)}}function st(P,R){let F=!1;P.__webglInit===void 0&&(P.__webglInit=!0,R.addEventListener("dispose",w));const rt=R.source;let it=u.get(rt);it===void 0&&(it={},u.set(rt,it));const ot=O(R);if(ot!==P.__cacheKey){it[ot]===void 0&&(it[ot]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,F=!0),it[ot].usedTimes++;const Ut=it[P.__cacheKey];Ut!==void 0&&(it[P.__cacheKey].usedTimes--,Ut.usedTimes===0&&T(R)),P.__cacheKey=ot,P.__webglTexture=it[ot].texture}return F}function _t(P,R,F){let rt=n.TEXTURE_2D;(R.isDataArrayTexture||R.isCompressedArrayTexture)&&(rt=n.TEXTURE_2D_ARRAY),R.isData3DTexture&&(rt=n.TEXTURE_3D);const it=st(P,R),ot=R.source;e.bindTexture(rt,P.__webglTexture,n.TEXTURE0+F);const Ut=i.get(ot);if(ot.version!==Ut.__version||it===!0){e.activeTexture(n.TEXTURE0+F);const gt=fe.getPrimaries(fe.workingColorSpace),Tt=R.colorSpace===_n?null:fe.getPrimaries(R.colorSpace),Ht=R.colorSpace===_n||gt===Tt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,R.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,R.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ht);const Yt=g(R)&&m(R.image)===!1;let at=_(R.image,Yt,!1,s.maxTextureSize);at=ht(R,at);const ce=m(at)||a,se=r.convert(R.format,R.colorSpace);let qt=r.convert(R.type),Ft=y(R.internalFormat,se,qt,R.colorSpace,R.isVideoTexture);Z(rt,R,ce);let Pt;const Jt=R.mipmaps,le=a&&R.isVideoTexture!==!0&&Ft!==$0,Se=Ut.__version===void 0||it===!0,ne=b(R,at,ce);if(R.isDepthTexture)Ft=n.DEPTH_COMPONENT,a?R.type===Ti?Ft=n.DEPTH_COMPONENT32F:R.type===Ei?Ft=n.DEPTH_COMPONENT24:R.type===es?Ft=n.DEPTH24_STENCIL8:Ft=n.DEPTH_COMPONENT16:R.type===Ti&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),R.format===ns&&Ft===n.DEPTH_COMPONENT&&R.type!==Nd&&R.type!==Ei&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),R.type=Ei,qt=r.convert(R.type)),R.format===lr&&Ft===n.DEPTH_COMPONENT&&(Ft=n.DEPTH_STENCIL,R.type!==es&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),R.type=es,qt=r.convert(R.type))),Se&&(le?e.texStorage2D(n.TEXTURE_2D,1,Ft,at.width,at.height):e.texImage2D(n.TEXTURE_2D,0,Ft,at.width,at.height,0,se,qt,null));else if(R.isDataTexture)if(Jt.length>0&&ce){le&&Se&&e.texStorage2D(n.TEXTURE_2D,ne,Ft,Jt[0].width,Jt[0].height);for(let ut=0,U=Jt.length;ut<U;ut++)Pt=Jt[ut],le?e.texSubImage2D(n.TEXTURE_2D,ut,0,0,Pt.width,Pt.height,se,qt,Pt.data):e.texImage2D(n.TEXTURE_2D,ut,Ft,Pt.width,Pt.height,0,se,qt,Pt.data);R.generateMipmaps=!1}else le?(Se&&e.texStorage2D(n.TEXTURE_2D,ne,Ft,at.width,at.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,at.width,at.height,se,qt,at.data)):e.texImage2D(n.TEXTURE_2D,0,Ft,at.width,at.height,0,se,qt,at.data);else if(R.isCompressedTexture)if(R.isCompressedArrayTexture){le&&Se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ne,Ft,Jt[0].width,Jt[0].height,at.depth);for(let ut=0,U=Jt.length;ut<U;ut++)Pt=Jt[ut],R.format!==Rn?se!==null?le?e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ut,0,0,0,Pt.width,Pt.height,at.depth,se,Pt.data,0,0):e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ut,Ft,Pt.width,Pt.height,at.depth,0,Pt.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):le?e.texSubImage3D(n.TEXTURE_2D_ARRAY,ut,0,0,0,Pt.width,Pt.height,at.depth,se,qt,Pt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,ut,Ft,Pt.width,Pt.height,at.depth,0,se,qt,Pt.data)}else{le&&Se&&e.texStorage2D(n.TEXTURE_2D,ne,Ft,Jt[0].width,Jt[0].height);for(let ut=0,U=Jt.length;ut<U;ut++)Pt=Jt[ut],R.format!==Rn?se!==null?le?e.compressedTexSubImage2D(n.TEXTURE_2D,ut,0,0,Pt.width,Pt.height,se,Pt.data):e.compressedTexImage2D(n.TEXTURE_2D,ut,Ft,Pt.width,Pt.height,0,Pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):le?e.texSubImage2D(n.TEXTURE_2D,ut,0,0,Pt.width,Pt.height,se,qt,Pt.data):e.texImage2D(n.TEXTURE_2D,ut,Ft,Pt.width,Pt.height,0,se,qt,Pt.data)}else if(R.isDataArrayTexture)le?(Se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,ne,Ft,at.width,at.height,at.depth),e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,at.width,at.height,at.depth,se,qt,at.data)):e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ft,at.width,at.height,at.depth,0,se,qt,at.data);else if(R.isData3DTexture)le?(Se&&e.texStorage3D(n.TEXTURE_3D,ne,Ft,at.width,at.height,at.depth),e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,at.width,at.height,at.depth,se,qt,at.data)):e.texImage3D(n.TEXTURE_3D,0,Ft,at.width,at.height,at.depth,0,se,qt,at.data);else if(R.isFramebufferTexture){if(Se)if(le)e.texStorage2D(n.TEXTURE_2D,ne,Ft,at.width,at.height);else{let ut=at.width,U=at.height;for(let xt=0;xt<ne;xt++)e.texImage2D(n.TEXTURE_2D,xt,Ft,ut,U,0,se,qt,null),ut>>=1,U>>=1}}else if(Jt.length>0&&ce){le&&Se&&e.texStorage2D(n.TEXTURE_2D,ne,Ft,Jt[0].width,Jt[0].height);for(let ut=0,U=Jt.length;ut<U;ut++)Pt=Jt[ut],le?e.texSubImage2D(n.TEXTURE_2D,ut,0,0,se,qt,Pt):e.texImage2D(n.TEXTURE_2D,ut,Ft,se,qt,Pt);R.generateMipmaps=!1}else le?(Se&&e.texStorage2D(n.TEXTURE_2D,ne,Ft,at.width,at.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,se,qt,at)):e.texImage2D(n.TEXTURE_2D,0,Ft,se,qt,at);M(R,ce)&&v(rt),Ut.__version=ot.version,R.onUpdate&&R.onUpdate(R)}P.__version=R.version}function Dt(P,R,F){if(R.image.length!==6)return;const rt=st(P,R),it=R.source;e.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+F);const ot=i.get(it);if(it.version!==ot.__version||rt===!0){e.activeTexture(n.TEXTURE0+F);const Ut=fe.getPrimaries(fe.workingColorSpace),gt=R.colorSpace===_n?null:fe.getPrimaries(R.colorSpace),Tt=R.colorSpace===_n||Ut===gt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,R.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,R.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt);const Ht=R.isCompressedTexture||R.image[0].isCompressedTexture,Yt=R.image[0]&&R.image[0].isDataTexture,at=[];for(let ut=0;ut<6;ut++)!Ht&&!Yt?at[ut]=_(R.image[ut],!1,!0,s.maxCubemapSize):at[ut]=Yt?R.image[ut].image:R.image[ut],at[ut]=ht(R,at[ut]);const ce=at[0],se=m(ce)||a,qt=r.convert(R.format,R.colorSpace),Ft=r.convert(R.type),Pt=y(R.internalFormat,qt,Ft,R.colorSpace),Jt=a&&R.isVideoTexture!==!0,le=ot.__version===void 0||rt===!0;let Se=b(R,ce,se);Z(n.TEXTURE_CUBE_MAP,R,se);let ne;if(Ht){Jt&&le&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Se,Pt,ce.width,ce.height);for(let ut=0;ut<6;ut++){ne=at[ut].mipmaps;for(let U=0;U<ne.length;U++){const xt=ne[U];R.format!==Rn?qt!==null?Jt?e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,0,0,xt.width,xt.height,qt,xt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,Pt,xt.width,xt.height,0,xt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Jt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,0,0,xt.width,xt.height,qt,Ft,xt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,Pt,xt.width,xt.height,0,qt,Ft,xt.data)}}}else{ne=R.mipmaps,Jt&&le&&(ne.length>0&&Se++,e.texStorage2D(n.TEXTURE_CUBE_MAP,Se,Pt,at[0].width,at[0].height));for(let ut=0;ut<6;ut++)if(Yt){Jt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,at[ut].width,at[ut].height,qt,Ft,at[ut].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Pt,at[ut].width,at[ut].height,0,qt,Ft,at[ut].data);for(let U=0;U<ne.length;U++){const vt=ne[U].image[ut].image;Jt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,0,0,vt.width,vt.height,qt,Ft,vt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,Pt,vt.width,vt.height,0,qt,Ft,vt.data)}}else{Jt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,qt,Ft,at[ut]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Pt,qt,Ft,at[ut]);for(let U=0;U<ne.length;U++){const xt=ne[U];Jt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,0,0,qt,Ft,xt.image[ut]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,Pt,qt,Ft,xt.image[ut])}}}M(R,se)&&v(n.TEXTURE_CUBE_MAP),ot.__version=it.version,R.onUpdate&&R.onUpdate(R)}P.__version=R.version}function lt(P,R,F,rt,it,ot){const Ut=r.convert(F.format,F.colorSpace),gt=r.convert(F.type),Tt=y(F.internalFormat,Ut,gt,F.colorSpace);if(!i.get(R).__hasExternalTextures){const Yt=Math.max(1,R.width>>ot),at=Math.max(1,R.height>>ot);it===n.TEXTURE_3D||it===n.TEXTURE_2D_ARRAY?e.texImage3D(it,ot,Tt,Yt,at,R.depth,0,Ut,gt,null):e.texImage2D(it,ot,Tt,Yt,at,0,Ut,gt,null)}e.bindFramebuffer(n.FRAMEBUFFER,P),Q(R)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,rt,it,i.get(F).__webglTexture,0,dt(R)):(it===n.TEXTURE_2D||it>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,rt,it,i.get(F).__webglTexture,ot),e.bindFramebuffer(n.FRAMEBUFFER,null)}function pt(P,R,F){if(n.bindRenderbuffer(n.RENDERBUFFER,P),R.depthBuffer&&!R.stencilBuffer){let rt=a===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(F||Q(R)){const it=R.depthTexture;it&&it.isDepthTexture&&(it.type===Ti?rt=n.DEPTH_COMPONENT32F:it.type===Ei&&(rt=n.DEPTH_COMPONENT24));const ot=dt(R);Q(R)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ot,rt,R.width,R.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,ot,rt,R.width,R.height)}else n.renderbufferStorage(n.RENDERBUFFER,rt,R.width,R.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,P)}else if(R.depthBuffer&&R.stencilBuffer){const rt=dt(R);F&&Q(R)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,rt,n.DEPTH24_STENCIL8,R.width,R.height):Q(R)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,rt,n.DEPTH24_STENCIL8,R.width,R.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,P)}else{const rt=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let it=0;it<rt.length;it++){const ot=rt[it],Ut=r.convert(ot.format,ot.colorSpace),gt=r.convert(ot.type),Tt=y(ot.internalFormat,Ut,gt,ot.colorSpace),Ht=dt(R);F&&Q(R)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ht,Tt,R.width,R.height):Q(R)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ht,Tt,R.width,R.height):n.renderbufferStorage(n.RENDERBUFFER,Tt,R.width,R.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Lt(P,R){if(R&&R.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,P),!(R.depthTexture&&R.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(R.depthTexture).__webglTexture||R.depthTexture.image.width!==R.width||R.depthTexture.image.height!==R.height)&&(R.depthTexture.image.width=R.width,R.depthTexture.image.height=R.height,R.depthTexture.needsUpdate=!0),G(R.depthTexture,0);const rt=i.get(R.depthTexture).__webglTexture,it=dt(R);if(R.depthTexture.format===ns)Q(R)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,rt,0,it):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,rt,0);else if(R.depthTexture.format===lr)Q(R)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,rt,0,it):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,rt,0);else throw new Error("Unknown depthTexture format")}function Mt(P){const R=i.get(P),F=P.isWebGLCubeRenderTarget===!0;if(P.depthTexture&&!R.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");Lt(R.__webglFramebuffer,P)}else if(F){R.__webglDepthbuffer=[];for(let rt=0;rt<6;rt++)e.bindFramebuffer(n.FRAMEBUFFER,R.__webglFramebuffer[rt]),R.__webglDepthbuffer[rt]=n.createRenderbuffer(),pt(R.__webglDepthbuffer[rt],P,!1)}else e.bindFramebuffer(n.FRAMEBUFFER,R.__webglFramebuffer),R.__webglDepthbuffer=n.createRenderbuffer(),pt(R.__webglDepthbuffer,P,!1);e.bindFramebuffer(n.FRAMEBUFFER,null)}function yt(P,R,F){const rt=i.get(P);R!==void 0&&lt(rt.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),F!==void 0&&Mt(P)}function D(P){const R=P.texture,F=i.get(P),rt=i.get(R);P.addEventListener("dispose",A),P.isWebGLMultipleRenderTargets!==!0&&(rt.__webglTexture===void 0&&(rt.__webglTexture=n.createTexture()),rt.__version=R.version,o.memory.textures++);const it=P.isWebGLCubeRenderTarget===!0,ot=P.isWebGLMultipleRenderTargets===!0,Ut=m(P)||a;if(it){F.__webglFramebuffer=[];for(let gt=0;gt<6;gt++)if(a&&R.mipmaps&&R.mipmaps.length>0){F.__webglFramebuffer[gt]=[];for(let Tt=0;Tt<R.mipmaps.length;Tt++)F.__webglFramebuffer[gt][Tt]=n.createFramebuffer()}else F.__webglFramebuffer[gt]=n.createFramebuffer()}else{if(a&&R.mipmaps&&R.mipmaps.length>0){F.__webglFramebuffer=[];for(let gt=0;gt<R.mipmaps.length;gt++)F.__webglFramebuffer[gt]=n.createFramebuffer()}else F.__webglFramebuffer=n.createFramebuffer();if(ot)if(s.drawBuffers){const gt=P.texture;for(let Tt=0,Ht=gt.length;Tt<Ht;Tt++){const Yt=i.get(gt[Tt]);Yt.__webglTexture===void 0&&(Yt.__webglTexture=n.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&P.samples>0&&Q(P)===!1){const gt=ot?R:[R];F.__webglMultisampledFramebuffer=n.createFramebuffer(),F.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let Tt=0;Tt<gt.length;Tt++){const Ht=gt[Tt];F.__webglColorRenderbuffer[Tt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,F.__webglColorRenderbuffer[Tt]);const Yt=r.convert(Ht.format,Ht.colorSpace),at=r.convert(Ht.type),ce=y(Ht.internalFormat,Yt,at,Ht.colorSpace,P.isXRRenderTarget===!0),se=dt(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,se,ce,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Tt,n.RENDERBUFFER,F.__webglColorRenderbuffer[Tt])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(F.__webglDepthRenderbuffer=n.createRenderbuffer(),pt(F.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(it){e.bindTexture(n.TEXTURE_CUBE_MAP,rt.__webglTexture),Z(n.TEXTURE_CUBE_MAP,R,Ut);for(let gt=0;gt<6;gt++)if(a&&R.mipmaps&&R.mipmaps.length>0)for(let Tt=0;Tt<R.mipmaps.length;Tt++)lt(F.__webglFramebuffer[gt][Tt],P,R,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,Tt);else lt(F.__webglFramebuffer[gt],P,R,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0);M(R,Ut)&&v(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(ot){const gt=P.texture;for(let Tt=0,Ht=gt.length;Tt<Ht;Tt++){const Yt=gt[Tt],at=i.get(Yt);e.bindTexture(n.TEXTURE_2D,at.__webglTexture),Z(n.TEXTURE_2D,Yt,Ut),lt(F.__webglFramebuffer,P,Yt,n.COLOR_ATTACHMENT0+Tt,n.TEXTURE_2D,0),M(Yt,Ut)&&v(n.TEXTURE_2D)}e.unbindTexture()}else{let gt=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(a?gt=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(gt,rt.__webglTexture),Z(gt,R,Ut),a&&R.mipmaps&&R.mipmaps.length>0)for(let Tt=0;Tt<R.mipmaps.length;Tt++)lt(F.__webglFramebuffer[Tt],P,R,n.COLOR_ATTACHMENT0,gt,Tt);else lt(F.__webglFramebuffer,P,R,n.COLOR_ATTACHMENT0,gt,0);M(R,Ut)&&v(gt),e.unbindTexture()}P.depthBuffer&&Mt(P)}function ct(P){const R=m(P)||a,F=P.isWebGLMultipleRenderTargets===!0?P.texture:[P.texture];for(let rt=0,it=F.length;rt<it;rt++){const ot=F[rt];if(M(ot,R)){const Ut=P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,gt=i.get(ot).__webglTexture;e.bindTexture(Ut,gt),v(Ut),e.unbindTexture()}}}function tt(P){if(a&&P.samples>0&&Q(P)===!1){const R=P.isWebGLMultipleRenderTargets?P.texture:[P.texture],F=P.width,rt=P.height;let it=n.COLOR_BUFFER_BIT;const ot=[],Ut=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,gt=i.get(P),Tt=P.isWebGLMultipleRenderTargets===!0;if(Tt)for(let Ht=0;Ht<R.length;Ht++)e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ht,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ht,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let Ht=0;Ht<R.length;Ht++){ot.push(n.COLOR_ATTACHMENT0+Ht),P.depthBuffer&&ot.push(Ut);const Yt=gt.__ignoreDepthValues!==void 0?gt.__ignoreDepthValues:!1;if(Yt===!1&&(P.depthBuffer&&(it|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&(it|=n.STENCIL_BUFFER_BIT)),Tt&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,gt.__webglColorRenderbuffer[Ht]),Yt===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[Ut]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[Ut])),Tt){const at=i.get(R[Ht]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,at,0)}n.blitFramebuffer(0,0,F,rt,0,0,F,rt,it,n.NEAREST),l&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ot)}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Tt)for(let Ht=0;Ht<R.length;Ht++){e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ht,n.RENDERBUFFER,gt.__webglColorRenderbuffer[Ht]);const Yt=i.get(R[Ht]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ht,n.TEXTURE_2D,Yt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}}function dt(P){return Math.min(s.maxSamples,P.samples)}function Q(P){const R=i.get(P);return a&&P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&R.__useRenderToTexture!==!1}function It(P){const R=o.render.frame;d.get(P)!==R&&(d.set(P,R),P.update())}function ht(P,R){const F=P.colorSpace,rt=P.format,it=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||P.format===hd||F!==ri&&F!==_n&&(fe.getTransfer(F)===_e?a===!1?t.has("EXT_sRGB")===!0&&rt===Rn?(P.format=hd,P.minFilter=fn,P.generateMipmaps=!1):R=K0.sRGBToLinear(R):(rt!==Rn||it!==Ci)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),R}this.allocateTextureUnit=I,this.resetTextureUnits=B,this.setTexture2D=G,this.setTexture2DArray=K,this.setTexture3D=Y,this.setTextureCube=$,this.rebindTextures=yt,this.setupRenderTarget=D,this.updateRenderTargetMipmap=ct,this.updateMultisampleRenderTarget=tt,this.setupDepthRenderbuffer=Mt,this.setupFrameBufferTexture=lt,this.useMultisampledRTT=Q}function LM(n,t,e){const i=e.isWebGL2;function s(r,o=_n){let a;const c=fe.getTransfer(o);if(r===Ci)return n.UNSIGNED_BYTE;if(r===V0)return n.UNSIGNED_SHORT_4_4_4_4;if(r===W0)return n.UNSIGNED_SHORT_5_5_5_1;if(r===t1)return n.BYTE;if(r===e1)return n.SHORT;if(r===Nd)return n.UNSIGNED_SHORT;if(r===G0)return n.INT;if(r===Ei)return n.UNSIGNED_INT;if(r===Ti)return n.FLOAT;if(r===ro)return i?n.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===n1)return n.ALPHA;if(r===Rn)return n.RGBA;if(r===i1)return n.LUMINANCE;if(r===s1)return n.LUMINANCE_ALPHA;if(r===ns)return n.DEPTH_COMPONENT;if(r===lr)return n.DEPTH_STENCIL;if(r===hd)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===r1)return n.RED;if(r===X0)return n.RED_INTEGER;if(r===o1)return n.RG;if(r===k0)return n.RG_INTEGER;if(r===q0)return n.RGBA_INTEGER;if(r===Bc||r===Hc||r===Gc||r===Vc)if(c===_e)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===Bc)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Hc)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Gc)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Vc)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===Bc)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Hc)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Gc)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Vc)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Ph||r===Ch||r===Lh||r===Ih)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===Ph)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Ch)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Lh)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Ih)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===$0)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Dh||r===Uh)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Dh)return c===_e?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Uh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===Nh||r===Oh||r===Fh||r===zh||r===Bh||r===Hh||r===Gh||r===Vh||r===Wh||r===Xh||r===kh||r===qh||r===$h||r===Yh)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(r===Nh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Oh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Fh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===zh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Bh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Hh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===Gh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Vh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===Wh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Xh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===kh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===qh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===$h)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Yh)return c===_e?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Wc||r===Zh||r===jh)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(r===Wc)return c===_e?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Zh)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===jh)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===a1||r===Jh||r===Kh||r===Qh)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(r===Wc)return a.COMPRESSED_RED_RGTC1_EXT;if(r===Jh)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Kh)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Qh)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===es?i?n.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class IM extends pn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class V extends Ce{constructor(){super(),this.isGroup=!0,this.type="Group"}}const DM={type:"move"};class ul{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new V,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new V,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new x,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new x),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new V,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new x,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new x),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,i),g=this._getHandJoint(l,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}const d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,p=.005;l.inputState.pinching&&u>f+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=f-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(DM)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new V;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class UM extends mr{constructor(t,e){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,d=null,h=null,u=null,f=null,p=null;const _=e.getContextAttributes();let m=null,g=null;const M=[],v=[],y=new J;let b=null;const S=new pn;S.layers.enable(1),S.viewport=new xe;const w=new pn;w.layers.enable(2),w.viewport=new xe;const A=[S,w],E=new IM;E.layers.enable(1),E.layers.enable(2);let T=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let st=M[Z];return st===void 0&&(st=new ul,M[Z]=st),st.getTargetRaySpace()},this.getControllerGrip=function(Z){let st=M[Z];return st===void 0&&(st=new ul,M[Z]=st),st.getGripSpace()},this.getHand=function(Z){let st=M[Z];return st===void 0&&(st=new ul,M[Z]=st),st.getHandSpace()};function N(Z){const st=v.indexOf(Z.inputSource);if(st===-1)return;const _t=M[st];_t!==void 0&&(_t.update(Z.inputSource,Z.frame,l||o),_t.dispatchEvent({type:Z.type,data:Z.inputSource}))}function B(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",I);for(let Z=0;Z<M.length;Z++){const st=v[Z];st!==null&&(v[Z]=null,M[Z].disconnect(st))}T=null,L=null,t.setRenderTarget(m),f=null,u=null,h=null,s=null,g=null,mt.stop(),i.isPresenting=!1,t.setPixelRatio(b),t.setSize(y.width,y.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",B),s.addEventListener("inputsourceschange",I),_.xrCompatible!==!0&&await e.makeXRCompatible(),b=t.getPixelRatio(),t.getSize(y),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const st={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,st),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),g=new rs(f.framebufferWidth,f.framebufferHeight,{format:Rn,type:Ci,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil})}else{let st=null,_t=null,Dt=null;_.depth&&(Dt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,st=_.stencil?lr:ns,_t=_.stencil?es:Ei);const lt={colorFormat:e.RGBA8,depthFormat:Dt,scaleFactor:r};h=new XRWebGLBinding(s,e),u=h.createProjectionLayer(lt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),g=new rs(u.textureWidth,u.textureHeight,{format:Rn,type:Ci,depthTexture:new lp(u.textureWidth,u.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,st),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0});const pt=t.properties.get(g);pt.__ignoreDepthValues=u.ignoreDepthValues}g.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),mt.setContext(s),mt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function I(Z){for(let st=0;st<Z.removed.length;st++){const _t=Z.removed[st],Dt=v.indexOf(_t);Dt>=0&&(v[Dt]=null,M[Dt].disconnect(_t))}for(let st=0;st<Z.added.length;st++){const _t=Z.added[st];let Dt=v.indexOf(_t);if(Dt===-1){for(let pt=0;pt<M.length;pt++)if(pt>=v.length){v.push(_t),Dt=pt;break}else if(v[pt]===null){v[pt]=_t,Dt=pt;break}if(Dt===-1)break}const lt=M[Dt];lt&&lt.connect(_t)}}const O=new x,G=new x;function K(Z,st,_t){O.setFromMatrixPosition(st.matrixWorld),G.setFromMatrixPosition(_t.matrixWorld);const Dt=O.distanceTo(G),lt=st.projectionMatrix.elements,pt=_t.projectionMatrix.elements,Lt=lt[14]/(lt[10]-1),Mt=lt[14]/(lt[10]+1),yt=(lt[9]+1)/lt[5],D=(lt[9]-1)/lt[5],ct=(lt[8]-1)/lt[0],tt=(pt[8]+1)/pt[0],dt=Lt*ct,Q=Lt*tt,It=Dt/(-ct+tt),ht=It*-ct;st.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(ht),Z.translateZ(It),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert();const P=Lt+It,R=Mt+It,F=dt-ht,rt=Q+(Dt-ht),it=yt*Mt/R*P,ot=D*Mt/R*P;Z.projectionMatrix.makePerspective(F,rt,it,ot,P,R),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}function Y(Z,st){st===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(st.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;E.near=w.near=S.near=Z.near,E.far=w.far=S.far=Z.far,(T!==E.near||L!==E.far)&&(s.updateRenderState({depthNear:E.near,depthFar:E.far}),T=E.near,L=E.far);const st=Z.parent,_t=E.cameras;Y(E,st);for(let Dt=0;Dt<_t.length;Dt++)Y(_t[Dt],st);_t.length===2?K(E,S,w):E.projectionMatrix.copy(S.projectionMatrix),$(Z,E,st)};function $(Z,st,_t){_t===null?Z.matrix.copy(st.matrixWorld):(Z.matrix.copy(_t.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(st.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(st.projectionMatrix),Z.projectionMatrixInverse.copy(st.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=oo*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return E},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(Z){c=Z,u!==null&&(u.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)};let et=null;function nt(Z,st){if(d=st.getViewerPose(l||o),p=st,d!==null){const _t=d.views;f!==null&&(t.setRenderTargetFramebuffer(g,f.framebuffer),t.setRenderTarget(g));let Dt=!1;_t.length!==E.cameras.length&&(E.cameras.length=0,Dt=!0);for(let lt=0;lt<_t.length;lt++){const pt=_t[lt];let Lt=null;if(f!==null)Lt=f.getViewport(pt);else{const yt=h.getViewSubImage(u,pt);Lt=yt.viewport,lt===0&&(t.setRenderTargetTextures(g,yt.colorTexture,u.ignoreDepthValues?void 0:yt.depthStencilTexture),t.setRenderTarget(g))}let Mt=A[lt];Mt===void 0&&(Mt=new pn,Mt.layers.enable(lt),Mt.viewport=new xe,A[lt]=Mt),Mt.matrix.fromArray(pt.transform.matrix),Mt.matrix.decompose(Mt.position,Mt.quaternion,Mt.scale),Mt.projectionMatrix.fromArray(pt.projectionMatrix),Mt.projectionMatrixInverse.copy(Mt.projectionMatrix).invert(),Mt.viewport.set(Lt.x,Lt.y,Lt.width,Lt.height),lt===0&&(E.matrix.copy(Mt.matrix),E.matrix.decompose(E.position,E.quaternion,E.scale)),Dt===!0&&E.cameras.push(Mt)}}for(let _t=0;_t<M.length;_t++){const Dt=v[_t],lt=M[_t];Dt!==null&&lt!==void 0&&lt.update(Dt,st,l||o)}et&&et(Z,st),st.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:st}),p=null}const mt=new ap;mt.setAnimationLoop(nt),this.setAnimationLoop=function(Z){et=Z},this.dispose=function(){}}}function NM(n,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function i(m,g){g.color.getRGB(m.fogColor.value,sp(n)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,M,v,y){g.isMeshBasicMaterial||g.isMeshLambertMaterial?r(m,g):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),d(m,g)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,y)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?c(m,g,M,v):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Le&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Le&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);const M=t.get(g).envMap;if(M&&(m.envMap.value=M,m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap){m.lightMap.value=g.lightMap;const v=n._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=g.lightMapIntensity*v,e(g.lightMap,m.lightMapTransform)}g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,M,v){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*M,m.scale.value=v*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function d(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),t.get(g).envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,M){m.ior.value=g.ior,g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Le&&m.clearcoatNormalScale.value.negate())),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){const M=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function OM(n,t,e,i){let s={},r={},o=[];const a=e.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(M,v){const y=v.program;i.uniformBlockBinding(M,y)}function l(M,v){let y=s[M.id];y===void 0&&(p(M),y=d(M),s[M.id]=y,M.addEventListener("dispose",m));const b=v.program;i.updateUBOMapping(M,b);const S=t.render.frame;r[M.id]!==S&&(u(M),r[M.id]=S)}function d(M){const v=h();M.__bindingPointIndex=v;const y=n.createBuffer(),b=M.__size,S=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,b,S),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,v,y),y}function h(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){const v=s[M.id],y=M.uniforms,b=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,v);for(let S=0,w=y.length;S<w;S++){const A=Array.isArray(y[S])?y[S]:[y[S]];for(let E=0,T=A.length;E<T;E++){const L=A[E];if(f(L,S,E,b)===!0){const N=L.__offset,B=Array.isArray(L.value)?L.value:[L.value];let I=0;for(let O=0;O<B.length;O++){const G=B[O],K=_(G);typeof G=="number"||typeof G=="boolean"?(L.__data[0]=G,n.bufferSubData(n.UNIFORM_BUFFER,N+I,L.__data)):G.isMatrix3?(L.__data[0]=G.elements[0],L.__data[1]=G.elements[1],L.__data[2]=G.elements[2],L.__data[3]=0,L.__data[4]=G.elements[3],L.__data[5]=G.elements[4],L.__data[6]=G.elements[5],L.__data[7]=0,L.__data[8]=G.elements[6],L.__data[9]=G.elements[7],L.__data[10]=G.elements[8],L.__data[11]=0):(G.toArray(L.__data,I),I+=K.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,N,L.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(M,v,y,b){const S=M.value,w=v+"_"+y;if(b[w]===void 0)return typeof S=="number"||typeof S=="boolean"?b[w]=S:b[w]=S.clone(),!0;{const A=b[w];if(typeof S=="number"||typeof S=="boolean"){if(A!==S)return b[w]=S,!0}else if(A.equals(S)===!1)return A.copy(S),!0}return!1}function p(M){const v=M.uniforms;let y=0;const b=16;for(let w=0,A=v.length;w<A;w++){const E=Array.isArray(v[w])?v[w]:[v[w]];for(let T=0,L=E.length;T<L;T++){const N=E[T],B=Array.isArray(N.value)?N.value:[N.value];for(let I=0,O=B.length;I<O;I++){const G=B[I],K=_(G),Y=y%b;Y!==0&&b-Y<K.boundary&&(y+=b-Y),N.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=y,y+=K.storage}}}const S=y%b;return S>0&&(y+=b-S),M.__size=y,M.__cache={},this}function _(M){const v={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(v.boundary=4,v.storage=4):M.isVector2?(v.boundary=8,v.storage=8):M.isVector3||M.isColor?(v.boundary=16,v.storage=12):M.isVector4?(v.boundary=16,v.storage=16):M.isMatrix3?(v.boundary=48,v.storage=48):M.isMatrix4?(v.boundary=64,v.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),v}function m(M){const v=M.target;v.removeEventListener("dispose",m);const y=o.indexOf(v.__bindingPointIndex);o.splice(y,1),n.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function g(){for(const M in s)n.deleteBuffer(s[M]);o=[],s={},r={}}return{bind:c,update:l,dispose:g}}class FM{constructor(t={}){const{canvas:e=I1(),context:i=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1}=t;this.isWebGLRenderer=!0;let u;i!==null?u=i.getContextAttributes().alpha:u=o;const f=new Uint32Array(4),p=new Int32Array(4);let _=null,m=null;const g=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Be,this._useLegacyLights=!1,this.toneMapping=Pi,this.toneMappingExposure=1;const v=this;let y=!1,b=0,S=0,w=null,A=-1,E=null;const T=new xe,L=new xe;let N=null;const B=new jt(0);let I=0,O=e.width,G=e.height,K=1,Y=null,$=null;const et=new xe(0,0,O,G),nt=new xe(0,0,O,G);let mt=!1;const Z=new Bd;let st=!1,_t=!1,Dt=null;const lt=new de,pt=new J,Lt=new x,Mt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function yt(){return w===null?K:1}let D=i;function ct(C,z){for(let k=0;k<C.length;k++){const q=C[k],W=e.getContext(q,z);if(W!==null)return W}return null}try{const C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Ud}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",U,!1),e.addEventListener("webglcontextcreationerror",xt,!1),D===null){const z=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&z.shift(),D=ct(z,C),D===null)throw ct(z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&D instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),D.getShaderPrecisionFormat===void 0&&(D.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let tt,dt,Q,It,ht,P,R,F,rt,it,ot,Ut,gt,Tt,Ht,Yt,at,ce,se,qt,Ft,Pt,Jt,le;function Se(){tt=new qx(D),dt=new Hx(D,tt,t),tt.init(dt),Pt=new LM(D,tt,dt),Q=new PM(D,tt,dt),It=new Zx(D),ht=new mM,P=new CM(D,tt,Q,ht,dt,Pt,It),R=new Vx(v),F=new kx(v),rt=new i_(D,dt),Jt=new zx(D,tt,rt,dt),it=new $x(D,rt,It,Jt),ot=new Qx(D,it,rt,It),se=new Kx(D,dt,P),Yt=new Gx(ht),Ut=new pM(v,R,F,tt,dt,Jt,Yt),gt=new NM(v,ht),Tt=new _M,Ht=new bM(tt,dt),ce=new Fx(v,R,F,Q,ot,u,c),at=new RM(v,ot,dt),le=new OM(D,It,dt,Q),qt=new Bx(D,tt,It,dt),Ft=new Yx(D,tt,It,dt),It.programs=Ut.programs,v.capabilities=dt,v.extensions=tt,v.properties=ht,v.renderLists=Tt,v.shadowMap=at,v.state=Q,v.info=It}Se();const ne=new UM(v,D);this.xr=ne,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const C=tt.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){const C=tt.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(C){C!==void 0&&(K=C,this.setSize(O,G,!1))},this.getSize=function(C){return C.set(O,G)},this.setSize=function(C,z,k=!0){if(ne.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=C,G=z,e.width=Math.floor(C*K),e.height=Math.floor(z*K),k===!0&&(e.style.width=C+"px",e.style.height=z+"px"),this.setViewport(0,0,C,z)},this.getDrawingBufferSize=function(C){return C.set(O*K,G*K).floor()},this.setDrawingBufferSize=function(C,z,k){O=C,G=z,K=k,e.width=Math.floor(C*k),e.height=Math.floor(z*k),this.setViewport(0,0,C,z)},this.getCurrentViewport=function(C){return C.copy(T)},this.getViewport=function(C){return C.copy(et)},this.setViewport=function(C,z,k,q){C.isVector4?et.set(C.x,C.y,C.z,C.w):et.set(C,z,k,q),Q.viewport(T.copy(et).multiplyScalar(K).floor())},this.getScissor=function(C){return C.copy(nt)},this.setScissor=function(C,z,k,q){C.isVector4?nt.set(C.x,C.y,C.z,C.w):nt.set(C,z,k,q),Q.scissor(L.copy(nt).multiplyScalar(K).floor())},this.getScissorTest=function(){return mt},this.setScissorTest=function(C){Q.setScissorTest(mt=C)},this.setOpaqueSort=function(C){Y=C},this.setTransparentSort=function(C){$=C},this.getClearColor=function(C){return C.copy(ce.getClearColor())},this.setClearColor=function(){ce.setClearColor.apply(ce,arguments)},this.getClearAlpha=function(){return ce.getClearAlpha()},this.setClearAlpha=function(){ce.setClearAlpha.apply(ce,arguments)},this.clear=function(C=!0,z=!0,k=!0){let q=0;if(C){let W=!1;if(w!==null){const wt=w.texture.format;W=wt===q0||wt===k0||wt===X0}if(W){const wt=w.texture.type,Nt=wt===Ci||wt===Ei||wt===Nd||wt===es||wt===V0||wt===W0,Vt=ce.getClearColor(),kt=ce.getClearAlpha(),Qt=Vt.r,$t=Vt.g,Zt=Vt.b;Nt?(f[0]=Qt,f[1]=$t,f[2]=Zt,f[3]=kt,D.clearBufferuiv(D.COLOR,0,f)):(p[0]=Qt,p[1]=$t,p[2]=Zt,p[3]=kt,D.clearBufferiv(D.COLOR,0,p))}else q|=D.COLOR_BUFFER_BIT}z&&(q|=D.DEPTH_BUFFER_BIT),k&&(q|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",U,!1),e.removeEventListener("webglcontextcreationerror",xt,!1),Tt.dispose(),Ht.dispose(),ht.dispose(),R.dispose(),F.dispose(),ot.dispose(),Jt.dispose(),le.dispose(),Ut.dispose(),ne.dispose(),ne.removeEventListener("sessionstart",$e),ne.removeEventListener("sessionend",ge),Dt&&(Dt.dispose(),Dt=null),Ye.stop()};function ut(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function U(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;const C=It.autoReset,z=at.enabled,k=at.autoUpdate,q=at.needsUpdate,W=at.type;Se(),It.autoReset=C,at.enabled=z,at.autoUpdate=k,at.needsUpdate=q,at.type=W}function xt(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function vt(C){const z=C.target;z.removeEventListener("dispose",vt),Xt(z)}function Xt(C){Gt(C),ht.remove(C)}function Gt(C){const z=ht.get(C).programs;z!==void 0&&(z.forEach(function(k){Ut.releaseProgram(k)}),C.isShaderMaterial&&Ut.releaseShaderCache(C))}this.renderBufferDirect=function(C,z,k,q,W,wt){z===null&&(z=Mt);const Nt=W.isMesh&&W.matrixWorld.determinant()<0,Vt=ym(C,z,k,q,W);Q.setMaterial(q,Nt);let kt=k.index,Qt=1;if(q.wireframe===!0){if(kt=it.getWireframeAttribute(k),kt===void 0)return;Qt=2}const $t=k.drawRange,Zt=k.attributes.position;let Te=$t.start*Qt,en=($t.start+$t.count)*Qt;wt!==null&&(Te=Math.max(Te,wt.start*Qt),en=Math.min(en,(wt.start+wt.count)*Qt)),kt!==null?(Te=Math.max(Te,0),en=Math.min(en,kt.count)):Zt!=null&&(Te=Math.max(Te,0),en=Math.min(en,Zt.count));const Fe=en-Te;if(Fe<0||Fe===1/0)return;Jt.setup(W,q,Vt,k,kt);let kn,Me=qt;if(kt!==null&&(kn=rt.get(kt),Me=Ft,Me.setIndex(kn)),W.isMesh)q.wireframe===!0?(Q.setLineWidth(q.wireframeLinewidth*yt()),Me.setMode(D.LINES)):Me.setMode(D.TRIANGLES);else if(W.isLine){let ie=q.linewidth;ie===void 0&&(ie=1),Q.setLineWidth(ie*yt()),W.isLineSegments?Me.setMode(D.LINES):W.isLineLoop?Me.setMode(D.LINE_LOOP):Me.setMode(D.LINE_STRIP)}else W.isPoints?Me.setMode(D.POINTS):W.isSprite&&Me.setMode(D.TRIANGLES);if(W.isBatchedMesh)Me.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else if(W.isInstancedMesh)Me.renderInstances(Te,Fe,W.count);else if(k.isInstancedBufferGeometry){const ie=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,Ic=Math.min(k.instanceCount,ie);Me.renderInstances(Te,Fe,Ic)}else Me.render(Te,Fe)};function pe(C,z,k){C.transparent===!0&&C.side===gn&&C.forceSinglePass===!1?(C.side=Le,C.needsUpdate=!0,Mo(C,z,k),C.side=Li,C.needsUpdate=!0,Mo(C,z,k),C.side=gn):Mo(C,z,k)}this.compile=function(C,z,k=null){k===null&&(k=C),m=Ht.get(k),m.init(),M.push(m),k.traverseVisible(function(W){W.isLight&&W.layers.test(z.layers)&&(m.pushLight(W),W.castShadow&&m.pushShadow(W))}),C!==k&&C.traverseVisible(function(W){W.isLight&&W.layers.test(z.layers)&&(m.pushLight(W),W.castShadow&&m.pushShadow(W))}),m.setupLights(v._useLegacyLights);const q=new Set;return C.traverse(function(W){const wt=W.material;if(wt)if(Array.isArray(wt))for(let Nt=0;Nt<wt.length;Nt++){const Vt=wt[Nt];pe(Vt,k,W),q.add(Vt)}else pe(wt,k,W),q.add(wt)}),M.pop(),m=null,q},this.compileAsync=function(C,z,k=null){const q=this.compile(C,z,k);return new Promise(W=>{function wt(){if(q.forEach(function(Nt){ht.get(Nt).currentProgram.isReady()&&q.delete(Nt)}),q.size===0){W(C);return}setTimeout(wt,10)}tt.get("KHR_parallel_shader_compile")!==null?wt():setTimeout(wt,10)})};let me=null;function Oe(C){me&&me(C)}function $e(){Ye.stop()}function ge(){Ye.start()}const Ye=new ap;Ye.setAnimationLoop(Oe),typeof self<"u"&&Ye.setContext(self),this.setAnimationLoop=function(C){me=C,ne.setAnimationLoop(C),C===null?Ye.stop():Ye.start()},ne.addEventListener("sessionstart",$e),ne.addEventListener("sessionend",ge),this.render=function(C,z){if(z!==void 0&&z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),ne.enabled===!0&&ne.isPresenting===!0&&(ne.cameraAutoUpdate===!0&&ne.updateCamera(z),z=ne.getCamera()),C.isScene===!0&&C.onBeforeRender(v,C,z,w),m=Ht.get(C,M.length),m.init(),M.push(m),lt.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),Z.setFromProjectionMatrix(lt),_t=this.localClippingEnabled,st=Yt.init(this.clippingPlanes,_t),_=Tt.get(C,g.length),_.init(),g.push(_),In(C,z,0,v.sortObjects),_.finish(),v.sortObjects===!0&&_.sort(Y,$),this.info.render.frame++,st===!0&&Yt.beginShadows();const k=m.state.shadowsArray;if(at.render(k,C,z),st===!0&&Yt.endShadows(),this.info.autoReset===!0&&this.info.reset(),ce.render(_,C),m.setupLights(v._useLegacyLights),z.isArrayCamera){const q=z.cameras;for(let W=0,wt=q.length;W<wt;W++){const Nt=q[W];ph(_,C,Nt,Nt.viewport)}}else ph(_,C,z);w!==null&&(P.updateMultisampleRenderTarget(w),P.updateRenderTargetMipmap(w)),C.isScene===!0&&C.onAfterRender(v,C,z),Jt.resetDefaultState(),A=-1,E=null,M.pop(),M.length>0?m=M[M.length-1]:m=null,g.pop(),g.length>0?_=g[g.length-1]:_=null};function In(C,z,k,q){if(C.visible===!1)return;if(C.layers.test(z.layers)){if(C.isGroup)k=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(z);else if(C.isLight)m.pushLight(C),C.castShadow&&m.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||Z.intersectsSprite(C)){q&&Lt.setFromMatrixPosition(C.matrixWorld).applyMatrix4(lt);const Nt=ot.update(C),Vt=C.material;Vt.visible&&_.push(C,Nt,Vt,k,Lt.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||Z.intersectsObject(C))){const Nt=ot.update(C),Vt=C.material;if(q&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),Lt.copy(C.boundingSphere.center)):(Nt.boundingSphere===null&&Nt.computeBoundingSphere(),Lt.copy(Nt.boundingSphere.center)),Lt.applyMatrix4(C.matrixWorld).applyMatrix4(lt)),Array.isArray(Vt)){const kt=Nt.groups;for(let Qt=0,$t=kt.length;Qt<$t;Qt++){const Zt=kt[Qt],Te=Vt[Zt.materialIndex];Te&&Te.visible&&_.push(C,Nt,Te,k,Lt.z,Zt)}}else Vt.visible&&_.push(C,Nt,Vt,k,Lt.z,null)}}const wt=C.children;for(let Nt=0,Vt=wt.length;Nt<Vt;Nt++)In(wt[Nt],z,k,q)}function ph(C,z,k,q){const W=C.opaque,wt=C.transmissive,Nt=C.transparent;m.setupLightsView(k),st===!0&&Yt.setGlobalState(v.clippingPlanes,k),wt.length>0&&Mm(W,wt,z,k),q&&Q.viewport(T.copy(q)),W.length>0&&vo(W,z,k),wt.length>0&&vo(wt,z,k),Nt.length>0&&vo(Nt,z,k),Q.buffers.depth.setTest(!0),Q.buffers.depth.setMask(!0),Q.buffers.color.setMask(!0),Q.setPolygonOffset(!1)}function Mm(C,z,k,q){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;const wt=dt.isWebGL2;Dt===null&&(Dt=new rs(1,1,{generateMipmaps:!0,type:tt.has("EXT_color_buffer_half_float")?ro:Ci,minFilter:so,samples:wt?4:0})),v.getDrawingBufferSize(pt),wt?Dt.setSize(pt.x,pt.y):Dt.setSize(qa(pt.x),qa(pt.y));const Nt=v.getRenderTarget();v.setRenderTarget(Dt),v.getClearColor(B),I=v.getClearAlpha(),I<1&&v.setClearColor(16777215,.5),v.clear();const Vt=v.toneMapping;v.toneMapping=Pi,vo(C,k,q),P.updateMultisampleRenderTarget(Dt),P.updateRenderTargetMipmap(Dt);let kt=!1;for(let Qt=0,$t=z.length;Qt<$t;Qt++){const Zt=z[Qt],Te=Zt.object,en=Zt.geometry,Fe=Zt.material,kn=Zt.group;if(Fe.side===gn&&Te.layers.test(q.layers)){const Me=Fe.side;Fe.side=Le,Fe.needsUpdate=!0,mh(Te,k,q,en,Fe,kn),Fe.side=Me,Fe.needsUpdate=!0,kt=!0}}kt===!0&&(P.updateMultisampleRenderTarget(Dt),P.updateRenderTargetMipmap(Dt)),v.setRenderTarget(Nt),v.setClearColor(B,I),v.toneMapping=Vt}function vo(C,z,k){const q=z.isScene===!0?z.overrideMaterial:null;for(let W=0,wt=C.length;W<wt;W++){const Nt=C[W],Vt=Nt.object,kt=Nt.geometry,Qt=q===null?Nt.material:q,$t=Nt.group;Vt.layers.test(k.layers)&&mh(Vt,z,k,kt,Qt,$t)}}function mh(C,z,k,q,W,wt){C.onBeforeRender(v,z,k,q,W,wt),C.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),W.onBeforeRender(v,z,k,q,C,wt),W.transparent===!0&&W.side===gn&&W.forceSinglePass===!1?(W.side=Le,W.needsUpdate=!0,v.renderBufferDirect(k,z,q,W,C,wt),W.side=Li,W.needsUpdate=!0,v.renderBufferDirect(k,z,q,W,C,wt),W.side=gn):v.renderBufferDirect(k,z,q,W,C,wt),C.onAfterRender(v,z,k,q,W,wt)}function Mo(C,z,k){z.isScene!==!0&&(z=Mt);const q=ht.get(C),W=m.state.lights,wt=m.state.shadowsArray,Nt=W.state.version,Vt=Ut.getParameters(C,W.state,wt,z,k),kt=Ut.getProgramCacheKey(Vt);let Qt=q.programs;q.environment=C.isMeshStandardMaterial?z.environment:null,q.fog=z.fog,q.envMap=(C.isMeshStandardMaterial?F:R).get(C.envMap||q.environment),Qt===void 0&&(C.addEventListener("dispose",vt),Qt=new Map,q.programs=Qt);let $t=Qt.get(kt);if($t!==void 0){if(q.currentProgram===$t&&q.lightsStateVersion===Nt)return _h(C,Vt),$t}else Vt.uniforms=Ut.getUniforms(C),C.onBuild(k,Vt,v),C.onBeforeCompile(Vt,v),$t=Ut.acquireProgram(Vt,kt),Qt.set(kt,$t),q.uniforms=Vt.uniforms;const Zt=q.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Zt.clippingPlanes=Yt.uniform),_h(C,Vt),q.needsLights=bm(C),q.lightsStateVersion=Nt,q.needsLights&&(Zt.ambientLightColor.value=W.state.ambient,Zt.lightProbe.value=W.state.probe,Zt.directionalLights.value=W.state.directional,Zt.directionalLightShadows.value=W.state.directionalShadow,Zt.spotLights.value=W.state.spot,Zt.spotLightShadows.value=W.state.spotShadow,Zt.rectAreaLights.value=W.state.rectArea,Zt.ltc_1.value=W.state.rectAreaLTC1,Zt.ltc_2.value=W.state.rectAreaLTC2,Zt.pointLights.value=W.state.point,Zt.pointLightShadows.value=W.state.pointShadow,Zt.hemisphereLights.value=W.state.hemi,Zt.directionalShadowMap.value=W.state.directionalShadowMap,Zt.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Zt.spotShadowMap.value=W.state.spotShadowMap,Zt.spotLightMatrix.value=W.state.spotLightMatrix,Zt.spotLightMap.value=W.state.spotLightMap,Zt.pointShadowMap.value=W.state.pointShadowMap,Zt.pointShadowMatrix.value=W.state.pointShadowMatrix),q.currentProgram=$t,q.uniformsList=null,$t}function gh(C){if(C.uniformsList===null){const z=C.currentProgram.getUniforms();C.uniformsList=Pa.seqWithValue(z.seq,C.uniforms)}return C.uniformsList}function _h(C,z){const k=ht.get(C);k.outputColorSpace=z.outputColorSpace,k.batching=z.batching,k.instancing=z.instancing,k.instancingColor=z.instancingColor,k.skinning=z.skinning,k.morphTargets=z.morphTargets,k.morphNormals=z.morphNormals,k.morphColors=z.morphColors,k.morphTargetsCount=z.morphTargetsCount,k.numClippingPlanes=z.numClippingPlanes,k.numIntersection=z.numClipIntersection,k.vertexAlphas=z.vertexAlphas,k.vertexTangents=z.vertexTangents,k.toneMapping=z.toneMapping}function ym(C,z,k,q,W){z.isScene!==!0&&(z=Mt),P.resetTextureUnits();const wt=z.fog,Nt=q.isMeshStandardMaterial?z.environment:null,Vt=w===null?v.outputColorSpace:w.isXRRenderTarget===!0?w.texture.colorSpace:ri,kt=(q.isMeshStandardMaterial?F:R).get(q.envMap||Nt),Qt=q.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,$t=!!k.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Zt=!!k.morphAttributes.position,Te=!!k.morphAttributes.normal,en=!!k.morphAttributes.color;let Fe=Pi;q.toneMapped&&(w===null||w.isXRRenderTarget===!0)&&(Fe=v.toneMapping);const kn=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,Me=kn!==void 0?kn.length:0,ie=ht.get(q),Ic=m.state.lights;if(st===!0&&(_t===!0||C!==E)){const ln=C===E&&q.id===A;Yt.setState(q,C,ln)}let be=!1;q.version===ie.__version?(ie.needsLights&&ie.lightsStateVersion!==Ic.state.version||ie.outputColorSpace!==Vt||W.isBatchedMesh&&ie.batching===!1||!W.isBatchedMesh&&ie.batching===!0||W.isInstancedMesh&&ie.instancing===!1||!W.isInstancedMesh&&ie.instancing===!0||W.isSkinnedMesh&&ie.skinning===!1||!W.isSkinnedMesh&&ie.skinning===!0||W.isInstancedMesh&&ie.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&ie.instancingColor===!1&&W.instanceColor!==null||ie.envMap!==kt||q.fog===!0&&ie.fog!==wt||ie.numClippingPlanes!==void 0&&(ie.numClippingPlanes!==Yt.numPlanes||ie.numIntersection!==Yt.numIntersection)||ie.vertexAlphas!==Qt||ie.vertexTangents!==$t||ie.morphTargets!==Zt||ie.morphNormals!==Te||ie.morphColors!==en||ie.toneMapping!==Fe||dt.isWebGL2===!0&&ie.morphTargetsCount!==Me)&&(be=!0):(be=!0,ie.__version=q.version);let Di=ie.currentProgram;be===!0&&(Di=Mo(q,z,W));let xh=!1,_r=!1,Dc=!1;const Xe=Di.getUniforms(),Ui=ie.uniforms;if(Q.useProgram(Di.program)&&(xh=!0,_r=!0,Dc=!0),q.id!==A&&(A=q.id,_r=!0),xh||E!==C){Xe.setValue(D,"projectionMatrix",C.projectionMatrix),Xe.setValue(D,"viewMatrix",C.matrixWorldInverse);const ln=Xe.map.cameraPosition;ln!==void 0&&ln.setValue(D,Lt.setFromMatrixPosition(C.matrixWorld)),dt.logarithmicDepthBuffer&&Xe.setValue(D,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Xe.setValue(D,"isOrthographic",C.isOrthographicCamera===!0),E!==C&&(E=C,_r=!0,Dc=!0)}if(W.isSkinnedMesh){Xe.setOptional(D,W,"bindMatrix"),Xe.setOptional(D,W,"bindMatrixInverse");const ln=W.skeleton;ln&&(dt.floatVertexTextures?(ln.boneTexture===null&&ln.computeBoneTexture(),Xe.setValue(D,"boneTexture",ln.boneTexture,P)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}W.isBatchedMesh&&(Xe.setOptional(D,W,"batchingTexture"),Xe.setValue(D,"batchingTexture",W._matricesTexture,P));const Uc=k.morphAttributes;if((Uc.position!==void 0||Uc.normal!==void 0||Uc.color!==void 0&&dt.isWebGL2===!0)&&se.update(W,k,Di),(_r||ie.receiveShadow!==W.receiveShadow)&&(ie.receiveShadow=W.receiveShadow,Xe.setValue(D,"receiveShadow",W.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(Ui.envMap.value=kt,Ui.flipEnvMap.value=kt.isCubeTexture&&kt.isRenderTargetTexture===!1?-1:1),_r&&(Xe.setValue(D,"toneMappingExposure",v.toneMappingExposure),ie.needsLights&&Sm(Ui,Dc),wt&&q.fog===!0&&gt.refreshFogUniforms(Ui,wt),gt.refreshMaterialUniforms(Ui,q,K,G,Dt),Pa.upload(D,gh(ie),Ui,P)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Pa.upload(D,gh(ie),Ui,P),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Xe.setValue(D,"center",W.center),Xe.setValue(D,"modelViewMatrix",W.modelViewMatrix),Xe.setValue(D,"normalMatrix",W.normalMatrix),Xe.setValue(D,"modelMatrix",W.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){const ln=q.uniformsGroups;for(let Nc=0,wm=ln.length;Nc<wm;Nc++)if(dt.isWebGL2){const vh=ln[Nc];le.update(vh,Di),le.bind(vh,Di)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Di}function Sm(C,z){C.ambientLightColor.needsUpdate=z,C.lightProbe.needsUpdate=z,C.directionalLights.needsUpdate=z,C.directionalLightShadows.needsUpdate=z,C.pointLights.needsUpdate=z,C.pointLightShadows.needsUpdate=z,C.spotLights.needsUpdate=z,C.spotLightShadows.needsUpdate=z,C.rectAreaLights.needsUpdate=z,C.hemisphereLights.needsUpdate=z}function bm(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return w},this.setRenderTargetTextures=function(C,z,k){ht.get(C.texture).__webglTexture=z,ht.get(C.depthTexture).__webglTexture=k;const q=ht.get(C);q.__hasExternalTextures=!0,q.__hasExternalTextures&&(q.__autoAllocateDepthBuffer=k===void 0,q.__autoAllocateDepthBuffer||tt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(C,z){const k=ht.get(C);k.__webglFramebuffer=z,k.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(C,z=0,k=0){w=C,b=z,S=k;let q=!0,W=null,wt=!1,Nt=!1;if(C){const kt=ht.get(C);kt.__useDefaultFramebuffer!==void 0?(Q.bindFramebuffer(D.FRAMEBUFFER,null),q=!1):kt.__webglFramebuffer===void 0?P.setupRenderTarget(C):kt.__hasExternalTextures&&P.rebindTextures(C,ht.get(C.texture).__webglTexture,ht.get(C.depthTexture).__webglTexture);const Qt=C.texture;(Qt.isData3DTexture||Qt.isDataArrayTexture||Qt.isCompressedArrayTexture)&&(Nt=!0);const $t=ht.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray($t[z])?W=$t[z][k]:W=$t[z],wt=!0):dt.isWebGL2&&C.samples>0&&P.useMultisampledRTT(C)===!1?W=ht.get(C).__webglMultisampledFramebuffer:Array.isArray($t)?W=$t[k]:W=$t,T.copy(C.viewport),L.copy(C.scissor),N=C.scissorTest}else T.copy(et).multiplyScalar(K).floor(),L.copy(nt).multiplyScalar(K).floor(),N=mt;if(Q.bindFramebuffer(D.FRAMEBUFFER,W)&&dt.drawBuffers&&q&&Q.drawBuffers(C,W),Q.viewport(T),Q.scissor(L),Q.setScissorTest(N),wt){const kt=ht.get(C.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+z,kt.__webglTexture,k)}else if(Nt){const kt=ht.get(C.texture),Qt=z||0;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,kt.__webglTexture,k||0,Qt)}A=-1},this.readRenderTargetPixels=function(C,z,k,q,W,wt,Nt){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Vt=ht.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Nt!==void 0&&(Vt=Vt[Nt]),Vt){Q.bindFramebuffer(D.FRAMEBUFFER,Vt);try{const kt=C.texture,Qt=kt.format,$t=kt.type;if(Qt!==Rn&&Pt.convert(Qt)!==D.getParameter(D.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Zt=$t===ro&&(tt.has("EXT_color_buffer_half_float")||dt.isWebGL2&&tt.has("EXT_color_buffer_float"));if($t!==Ci&&Pt.convert($t)!==D.getParameter(D.IMPLEMENTATION_COLOR_READ_TYPE)&&!($t===Ti&&(dt.isWebGL2||tt.has("OES_texture_float")||tt.has("WEBGL_color_buffer_float")))&&!Zt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=C.width-q&&k>=0&&k<=C.height-W&&D.readPixels(z,k,q,W,Pt.convert(Qt),Pt.convert($t),wt)}finally{const kt=w!==null?ht.get(w).__webglFramebuffer:null;Q.bindFramebuffer(D.FRAMEBUFFER,kt)}}},this.copyFramebufferToTexture=function(C,z,k=0){const q=Math.pow(2,-k),W=Math.floor(z.image.width*q),wt=Math.floor(z.image.height*q);P.setTexture2D(z,0),D.copyTexSubImage2D(D.TEXTURE_2D,k,0,0,C.x,C.y,W,wt),Q.unbindTexture()},this.copyTextureToTexture=function(C,z,k,q=0){const W=z.image.width,wt=z.image.height,Nt=Pt.convert(k.format),Vt=Pt.convert(k.type);P.setTexture2D(k,0),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,k.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,k.unpackAlignment),z.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,q,C.x,C.y,W,wt,Nt,Vt,z.image.data):z.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,q,C.x,C.y,z.mipmaps[0].width,z.mipmaps[0].height,Nt,z.mipmaps[0].data):D.texSubImage2D(D.TEXTURE_2D,q,C.x,C.y,Nt,Vt,z.image),q===0&&k.generateMipmaps&&D.generateMipmap(D.TEXTURE_2D),Q.unbindTexture()},this.copyTextureToTexture3D=function(C,z,k,q,W=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const wt=C.max.x-C.min.x+1,Nt=C.max.y-C.min.y+1,Vt=C.max.z-C.min.z+1,kt=Pt.convert(q.format),Qt=Pt.convert(q.type);let $t;if(q.isData3DTexture)P.setTexture3D(q,0),$t=D.TEXTURE_3D;else if(q.isDataArrayTexture||q.isCompressedArrayTexture)P.setTexture2DArray(q,0),$t=D.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,q.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,q.unpackAlignment);const Zt=D.getParameter(D.UNPACK_ROW_LENGTH),Te=D.getParameter(D.UNPACK_IMAGE_HEIGHT),en=D.getParameter(D.UNPACK_SKIP_PIXELS),Fe=D.getParameter(D.UNPACK_SKIP_ROWS),kn=D.getParameter(D.UNPACK_SKIP_IMAGES),Me=k.isCompressedTexture?k.mipmaps[W]:k.image;D.pixelStorei(D.UNPACK_ROW_LENGTH,Me.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Me.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,C.min.x),D.pixelStorei(D.UNPACK_SKIP_ROWS,C.min.y),D.pixelStorei(D.UNPACK_SKIP_IMAGES,C.min.z),k.isDataTexture||k.isData3DTexture?D.texSubImage3D($t,W,z.x,z.y,z.z,wt,Nt,Vt,kt,Qt,Me.data):k.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),D.compressedTexSubImage3D($t,W,z.x,z.y,z.z,wt,Nt,Vt,kt,Me.data)):D.texSubImage3D($t,W,z.x,z.y,z.z,wt,Nt,Vt,kt,Qt,Me),D.pixelStorei(D.UNPACK_ROW_LENGTH,Zt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Te),D.pixelStorei(D.UNPACK_SKIP_PIXELS,en),D.pixelStorei(D.UNPACK_SKIP_ROWS,Fe),D.pixelStorei(D.UNPACK_SKIP_IMAGES,kn),W===0&&q.generateMipmaps&&D.generateMipmap($t),Q.unbindTexture()},this.initTexture=function(C){C.isCubeTexture?P.setTextureCube(C,0):C.isData3DTexture?P.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?P.setTexture2DArray(C,0):P.setTexture2D(C,0),Q.unbindTexture()},this.resetState=function(){b=0,S=0,w=null,Q.reset(),Jt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===Od?"display-p3":"srgb",e.unpackColorSpace=fe.workingColorSpace===hc?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Be?is:Y0}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===is?Be:ri}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class zM extends FM{}zM.prototype.isWebGL1Renderer=!0;class Y3 extends Ce{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class BM{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=dd,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=Vn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[i+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Vn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Vn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Ze=new x;class Ya{constructor(t,e,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Ze.fromBufferAttribute(this,e),Ze.applyMatrix4(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ze.fromBufferAttribute(this,e),Ze.applyNormalMatrix(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ze.fromBufferAttribute(this,e),Ze.transformDirection(t),this.setXYZ(e,Ze.x,Ze.y,Ze.z);return this}setX(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=he(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=Bn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=Bn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=Bn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=Bn(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),i=he(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),i=he(i,this.array),s=he(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=he(e,this.array),i=he(i,this.array),s=he(s,this.array),r=he(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new He(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Ya(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class HM extends Wn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new jt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Ns;const br=new x,Os=new x,Fs=new x,zs=new J,wr=new J,mp=new de,Xo=new x,Er=new x,ko=new x,Gu=new J,fl=new J,Vu=new J;class Z3 extends Ce{constructor(t=new HM){if(super(),this.isSprite=!0,this.type="Sprite",Ns===void 0){Ns=new oe;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new BM(e,5);Ns.setIndex([0,1,2,0,2,3]),Ns.setAttribute("position",new Ya(i,3,0,!1)),Ns.setAttribute("uv",new Ya(i,2,3,!1))}this.geometry=Ns,this.material=t,this.center=new J(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Os.setFromMatrixScale(this.matrixWorld),mp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Fs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Os.multiplyScalar(-Fs.z);const i=this.material.rotation;let s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));const o=this.center;qo(Xo.set(-.5,-.5,0),Fs,o,Os,s,r),qo(Er.set(.5,-.5,0),Fs,o,Os,s,r),qo(ko.set(.5,.5,0),Fs,o,Os,s,r),Gu.set(0,0),fl.set(1,0),Vu.set(1,1);let a=t.ray.intersectTriangle(Xo,Er,ko,!1,br);if(a===null&&(qo(Er.set(-.5,.5,0),Fs,o,Os,s,r),fl.set(0,1),a=t.ray.intersectTriangle(Xo,ko,Er,!1,br),a===null))return;const c=t.ray.origin.distanceTo(br);c<t.near||c>t.far||e.push({distance:c,point:br.clone(),uv:rn.getInterpolation(br,Xo,Er,ko,Gu,fl,Vu,new J),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function qo(n,t,e,i,s,r){zs.subVectors(n,e).addScalar(.5).multiply(i),s!==void 0?(wr.x=r*zs.x-s*zs.y,wr.y=s*zs.x+r*zs.y):wr.copy(zs),n.copy(t),n.x+=wr.x,n.y+=wr.y,n.applyMatrix4(mp)}class Wu extends He{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Bs=new de,Xu=new de,$o=[],ku=new oi,GM=new de,Tr=new ee,Ar=new ms;class VM extends ee{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Wu(new Float32Array(i*16),16),this.instanceColor=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,GM)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new oi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Bs),ku.copy(t.boundingBox).applyMatrix4(Bs),this.boundingBox.union(ku)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ms),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Bs),Ar.copy(t.boundingSphere).applyMatrix4(Bs),this.boundingSphere.union(Ar)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){const i=this.matrixWorld,s=this.count;if(Tr.geometry=this.geometry,Tr.material=this.material,Tr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ar.copy(this.boundingSphere),Ar.applyMatrix4(i),t.ray.intersectsSphere(Ar)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Bs),Xu.multiplyMatrices(i,Bs),Tr.matrixWorld=Xu,Tr.raycast(t,$o);for(let o=0,a=$o.length;o<a;o++){const c=$o[o];c.instanceId=r,c.object=this,e.push(c)}$o.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Wu(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class gp extends Wn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new jt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const qu=new x,$u=new x,Yu=new de,pl=new uc,Yo=new ms;class WM extends Ce{constructor(t=new oe,e=new gp){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)qu.fromBufferAttribute(e,s-1),$u.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=qu.distanceTo($u);t.setAttribute("lineDistance",new Bt(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Yo.copy(i.boundingSphere),Yo.applyMatrix4(s),Yo.radius+=r,t.ray.intersectsSphere(Yo)===!1)return;Yu.copy(s).invert(),pl.copy(t.ray).applyMatrix4(Yu);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=new x,d=new x,h=new x,u=new x,f=this.isLineSegments?2:1,p=i.index,m=i.attributes.position;if(p!==null){const g=Math.max(0,o.start),M=Math.min(p.count,o.start+o.count);for(let v=g,y=M-1;v<y;v+=f){const b=p.getX(v),S=p.getX(v+1);if(l.fromBufferAttribute(m,b),d.fromBufferAttribute(m,S),pl.distanceSqToSegment(l,d,u,h)>c)continue;u.applyMatrix4(this.matrixWorld);const A=t.ray.origin.distanceTo(u);A<t.near||A>t.far||e.push({distance:A,point:h.clone().applyMatrix4(this.matrixWorld),index:v,face:null,faceIndex:null,object:this})}}else{const g=Math.max(0,o.start),M=Math.min(m.count,o.start+o.count);for(let v=g,y=M-1;v<y;v+=f){if(l.fromBufferAttribute(m,v),d.fromBufferAttribute(m,v+1),pl.distanceSqToSegment(l,d,u,h)>c)continue;u.applyMatrix4(this.matrixWorld);const S=t.ray.origin.distanceTo(u);S<t.near||S>t.far||e.push({distance:S,point:h.clone().applyMatrix4(this.matrixWorld),index:v,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}const Zu=new x,ju=new x;class XM extends WM{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)Zu.fromBufferAttribute(e,s),ju.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Zu.distanceTo(ju);t.setAttribute("lineDistance",new Bt(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class kM extends Wn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new jt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Ju=new de,pd=new uc,Zo=new ms,jo=new x;class j3 extends Ce{constructor(t=new oe,e=new kM){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Zo.copy(i.boundingSphere),Zo.applyMatrix4(s),Zo.radius+=r,t.ray.intersectsSphere(Zo)===!1)return;Ju.copy(s).invert(),pd.copy(t.ray).applyMatrix4(Ju);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=i.index,h=i.attributes.position;if(l!==null){const u=Math.max(0,o.start),f=Math.min(l.count,o.start+o.count);for(let p=u,_=f;p<_;p++){const m=l.getX(p);jo.fromBufferAttribute(h,m),Ku(jo,m,c,s,t,e,this)}}else{const u=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let p=u,_=f;p<_;p++)jo.fromBufferAttribute(h,p),Ku(jo,p,c,s,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ku(n,t,e,i,s,r,o){const a=pd.distanceSqToPoint(n);if(a<e){const c=new x;pd.closestPointToPoint(n,c),c.applyMatrix4(i);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,object:o})}}class J3 extends Ge{constructor(t,e,i,s,r,o,a,c,l,d,h,u){super(null,o,a,c,l,d,s,r,h,u),this.isCompressedTexture=!0,this.image={width:e,height:i},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}}class qM extends Ge{constructor(t,e,i,s,r,o,a,c,l){super(t,e,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Xn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const i=this.getLengths();let s=0;const r=i.length;let o;e?o=e:o=t*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const d=i[s],u=i[s+1]-d,f=(o-d)/u;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new J:new x);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){const i=new x,s=[],r=[],o=[],a=new x,c=new de;for(let f=0;f<=t;f++){const p=f/t;s[f]=this.getTangentAt(p,new x)}r[0]=new x,o[0]=new x;let l=Number.MAX_VALUE;const d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=l&&(l=d,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),u<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const p=Math.acos(Re(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,p))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(Re(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],f*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Gd extends Xn{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e){const i=e||new J,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*d-f*h+this.aX,l=u*h+f*d+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class $M extends Gd{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Vd(){let n=0,t=0,e=0,i=0;function s(r,o,a,c){n=r,t=a,e=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,d,h){let u=(o-r)/l-(a-r)/(l+d)+(a-o)/d,f=(a-o)/d-(c-o)/(d+h)+(c-a)/h;u*=d,f*=d,s(o,a,u,f)},calc:function(r){const o=r*r,a=o*r;return n+t*r+e*o+i*a}}}const Jo=new x,ml=new Vd,gl=new Vd,_l=new Vd;class YM extends Xn{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new x){const i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,d;this.closed||a>0?l=s[(a-1)%r]:(Jo.subVectors(s[0],s[1]).add(s[0]),l=Jo);const h=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?d=s[(a+2)%r]:(Jo.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Jo),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let p=Math.pow(l.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f);_<1e-4&&(_=1),p<1e-4&&(p=_),m<1e-4&&(m=_),ml.initNonuniformCatmullRom(l.x,h.x,u.x,d.x,p,_,m),gl.initNonuniformCatmullRom(l.y,h.y,u.y,d.y,p,_,m),_l.initNonuniformCatmullRom(l.z,h.z,u.z,d.z,p,_,m)}else this.curveType==="catmullrom"&&(ml.initCatmullRom(l.x,h.x,u.x,d.x,this.tension),gl.initCatmullRom(l.y,h.y,u.y,d.y,this.tension),_l.initCatmullRom(l.z,h.z,u.z,d.z,this.tension));return i.set(ml.calc(c),gl.calc(c),_l.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new x().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Qu(n,t,e,i,s){const r=(i-t)*.5,o=(s-e)*.5,a=n*n,c=n*a;return(2*e-2*i+r+o)*c+(-3*e+3*i-2*r-o)*a+r*n+e}function ZM(n,t){const e=1-n;return e*e*t}function jM(n,t){return 2*(1-n)*n*t}function JM(n,t){return n*n*t}function Qr(n,t,e,i){return ZM(n,t)+jM(n,e)+JM(n,i)}function KM(n,t){const e=1-n;return e*e*e*t}function QM(n,t){const e=1-n;return 3*e*e*n*t}function ty(n,t){return 3*(1-n)*n*n*t}function ey(n,t){return n*n*n*t}function to(n,t,e,i,s){return KM(n,t)+QM(n,e)+ty(n,i)+ey(n,s)}class _p extends Xn{constructor(t=new J,e=new J,i=new J,s=new J){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new J){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(to(t,s.x,r.x,o.x,a.x),to(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class xp extends Xn{constructor(t=new x,e=new x,i=new x,s=new x){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new x){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(to(t,s.x,r.x,o.x,a.x),to(t,s.y,r.y,o.y,a.y),to(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class vp extends Xn{constructor(t=new J,e=new J){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new J){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new J){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ny extends Xn{constructor(t=new x,e=new x){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new x){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new x){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Mp extends Xn{constructor(t=new J,e=new J,i=new J){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new J){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(Qr(t,s.x,r.x,o.x),Qr(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class yp extends Xn{constructor(t=new x,e=new x,i=new x){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new x){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(Qr(t,s.x,r.x,o.x),Qr(t,s.y,r.y,o.y),Qr(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Sp extends Xn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new J){const i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],d=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return i.set(Qu(a,c.x,l.x,d.x,h.x),Qu(a,c.y,l.y,d.y,h.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new J().fromArray(s))}return this}}var md=Object.freeze({__proto__:null,ArcCurve:$M,CatmullRomCurve3:YM,CubicBezierCurve:_p,CubicBezierCurve3:xp,EllipseCurve:Gd,LineCurve:vp,LineCurve3:ny,QuadraticBezierCurve:Mp,QuadraticBezierCurve3:yp,SplineCurve:Sp});class iy extends Xn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new md[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const d=c[l];i&&i.equals(d)||(e.push(d),i=d)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(new md[s.type]().fromJSON(s))}return this}}class Za extends iy{constructor(t){super(),this.type="Path",this.currentPoint=new J,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new vp(this.currentPoint.clone(),new J(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){const r=new Mp(this.currentPoint.clone(),new J(t,e),new J(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,o){const a=new _p(this.currentPoint.clone(),new J(t,e),new J(i,s),new J(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Sp(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,i,s,r,o),this}absarc(t,e,i,s,r,o){return this.absellipse(t,e,i,i,s,r,o),this}ellipse(t,e,i,s,r,o,a,c){const l=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(t+l,e+d,i,s,r,o,a,c),this}absellipse(t,e,i,s,r,o,a,c){const l=new Gd(t,e,i,s,r,o,a,c);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const d=l.getPoint(1);return this.currentPoint.copy(d),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class Wd extends oe{constructor(t=[new J(0,-.5),new J(.5,0),new J(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=Re(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],d=1/e,h=new x,u=new J,f=new x,p=new x,_=new x;let m=0,g=0;for(let M=0;M<=t.length-1;M++)switch(M){case 0:m=t[M+1].x-t[M].x,g=t[M+1].y-t[M].y,f.x=g*1,f.y=-m,f.z=g*0,_.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:m=t[M+1].x-t[M].x,g=t[M+1].y-t[M].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),c.push(f.x,f.y,f.z),_.copy(p)}for(let M=0;M<=e;M++){const v=i+M*d*s,y=Math.sin(v),b=Math.cos(v);for(let S=0;S<=t.length-1;S++){h.x=t[S].x*y,h.y=t[S].y,h.z=t[S].x*b,o.push(h.x,h.y,h.z),u.x=M/e,u.y=S/(t.length-1),a.push(u.x,u.y);const w=c[3*S+0]*y,A=c[3*S+1],E=c[3*S+0]*b;l.push(w,A,E)}}for(let M=0;M<e;M++)for(let v=0;v<t.length-1;v++){const y=v+M*t.length,b=y,S=y+t.length,w=y+t.length+1,A=y+1;r.push(b,S,A),r.push(w,A,S)}this.setIndex(r),this.setAttribute("position",new Bt(o,3)),this.setAttribute("uv",new Bt(a,2)),this.setAttribute("normal",new Bt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Wd(t.points,t.segments,t.phiStart,t.phiLength)}}class mc extends oe{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new x,d=new J;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,u=3;h<=e;h++,u+=3){const f=i+h/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),d.x=(o[u]/t+1)/2,d.y=(o[u+1]/t+1)/2,c.push(d.x,d.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Bt(o,3)),this.setAttribute("normal",new Bt(a,3)),this.setAttribute("uv",new Bt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mc(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class gc extends oe{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const d=[],h=[],u=[],f=[];let p=0;const _=[],m=i/2;let g=0;M(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(d),this.setAttribute("position",new Bt(h,3)),this.setAttribute("normal",new Bt(u,3)),this.setAttribute("uv",new Bt(f,2));function M(){const y=new x,b=new x;let S=0;const w=(e-t)/i;for(let A=0;A<=r;A++){const E=[],T=A/r,L=T*(e-t)+t;for(let N=0;N<=s;N++){const B=N/s,I=B*c+a,O=Math.sin(I),G=Math.cos(I);b.x=L*O,b.y=-T*i+m,b.z=L*G,h.push(b.x,b.y,b.z),y.set(O,w,G).normalize(),u.push(y.x,y.y,y.z),f.push(B,1-T),E.push(p++)}_.push(E)}for(let A=0;A<s;A++)for(let E=0;E<r;E++){const T=_[E][A],L=_[E+1][A],N=_[E+1][A+1],B=_[E][A+1];d.push(T,L,B),d.push(L,N,B),S+=6}l.addGroup(g,S,0),g+=S}function v(y){const b=p,S=new J,w=new x;let A=0;const E=y===!0?t:e,T=y===!0?1:-1;for(let N=1;N<=s;N++)h.push(0,m*T,0),u.push(0,T,0),f.push(.5,.5),p++;const L=p;for(let N=0;N<=s;N++){const I=N/s*c+a,O=Math.cos(I),G=Math.sin(I);w.x=E*G,w.y=m*T,w.z=E*O,h.push(w.x,w.y,w.z),u.push(0,T,0),S.x=O*.5+.5,S.y=G*.5*T+.5,f.push(S.x,S.y),p++}for(let N=0;N<s;N++){const B=b+N,I=L+N;y===!0?d.push(I,I+1,B):d.push(I+1,I,B),A+=3}l.addGroup(g,A,y===!0?1:2),g+=A}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new gc(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const Ko=new x,Qo=new x,xl=new x,ta=new rn;class sy extends oe{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const s=Math.pow(10,4),r=Math.cos(nr*e),o=t.getIndex(),a=t.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],d=["a","b","c"],h=new Array(3),u={},f=[];for(let p=0;p<c;p+=3){o?(l[0]=o.getX(p),l[1]=o.getX(p+1),l[2]=o.getX(p+2)):(l[0]=p,l[1]=p+1,l[2]=p+2);const{a:_,b:m,c:g}=ta;if(_.fromBufferAttribute(a,l[0]),m.fromBufferAttribute(a,l[1]),g.fromBufferAttribute(a,l[2]),ta.getNormal(xl),h[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,h[1]=`${Math.round(m.x*s)},${Math.round(m.y*s)},${Math.round(m.z*s)}`,h[2]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,!(h[0]===h[1]||h[1]===h[2]||h[2]===h[0]))for(let M=0;M<3;M++){const v=(M+1)%3,y=h[M],b=h[v],S=ta[d[M]],w=ta[d[v]],A=`${y}_${b}`,E=`${b}_${y}`;E in u&&u[E]?(xl.dot(u[E].normal)<=r&&(f.push(S.x,S.y,S.z),f.push(w.x,w.y,w.z)),u[E]=null):A in u||(u[A]={index0:l[M],index1:l[v],normal:xl.clone()})}}for(const p in u)if(u[p]){const{index0:_,index1:m}=u[p];Ko.fromBufferAttribute(a,_),Qo.fromBufferAttribute(a,m),f.push(Ko.x,Ko.y,Ko.z),f.push(Qo.x,Qo.y,Qo.z)}this.setAttribute("position",new Bt(f,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Xd extends Za{constructor(t){super(t),this.uuid=Vn(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(new Za().fromJSON(s))}return this}}const ry={triangulate:function(n,t,e=2){const i=t&&t.length,s=i?t[0]*e:n.length;let r=bp(n,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l,d,h,u,f;if(i&&(r=dy(n,t,r,e)),n.length>80*e){a=l=n[0],c=d=n[1];for(let p=e;p<s;p+=e)h=n[p],u=n[p+1],h<a&&(a=h),u<c&&(c=u),h>l&&(l=h),u>d&&(d=u);f=Math.max(l-a,d-c),f=f!==0?32767/f:0}return ao(r,o,e,a,c,f,0),o}};function bp(n,t,e,i,s){let r,o;if(s===yy(n,t,e,i)>0)for(r=t;r<e;r+=i)o=tf(r,n[r],n[r+1],o);else for(r=e-i;r>=t;r-=i)o=tf(r,n[r],n[r+1],o);return o&&_c(o,o.next)&&(lo(o),o=o.next),o}function cs(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(_c(e,e.next)||ye(e.prev,e,e.next)===0)){if(lo(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function ao(n,t,e,i,s,r,o){if(!n)return;!o&&r&&my(n,i,s,r);let a=n,c,l;for(;n.prev!==n.next;){if(c=n.prev,l=n.next,r?ay(n,i,s,r):oy(n)){t.push(c.i/e|0),t.push(n.i/e|0),t.push(l.i/e|0),lo(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=cy(cs(n),t,e),ao(n,t,e,i,s,r,2)):o===2&&ly(n,t,e,i,s,r):ao(cs(n),t,e,i,s,r,1);break}}}function oy(n){const t=n.prev,e=n,i=n.next;if(ye(t,e,i)>=0)return!1;const s=t.x,r=e.x,o=i.x,a=t.y,c=e.y,l=i.y,d=s<r?s<o?s:o:r<o?r:o,h=a<c?a<l?a:l:c<l?c:l,u=s>r?s>o?s:o:r>o?r:o,f=a>c?a>l?a:l:c>l?c:l;let p=i.next;for(;p!==t;){if(p.x>=d&&p.x<=u&&p.y>=h&&p.y<=f&&Ks(s,a,r,c,o,l,p.x,p.y)&&ye(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function ay(n,t,e,i){const s=n.prev,r=n,o=n.next;if(ye(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,d=s.y,h=r.y,u=o.y,f=a<c?a<l?a:l:c<l?c:l,p=d<h?d<u?d:u:h<u?h:u,_=a>c?a>l?a:l:c>l?c:l,m=d>h?d>u?d:u:h>u?h:u,g=gd(f,p,t,e,i),M=gd(_,m,t,e,i);let v=n.prevZ,y=n.nextZ;for(;v&&v.z>=g&&y&&y.z<=M;){if(v.x>=f&&v.x<=_&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&Ks(a,d,c,h,l,u,v.x,v.y)&&ye(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=_&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&Ks(a,d,c,h,l,u,y.x,y.y)&&ye(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=_&&v.y>=p&&v.y<=m&&v!==s&&v!==o&&Ks(a,d,c,h,l,u,v.x,v.y)&&ye(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=_&&y.y>=p&&y.y<=m&&y!==s&&y!==o&&Ks(a,d,c,h,l,u,y.x,y.y)&&ye(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function cy(n,t,e){let i=n;do{const s=i.prev,r=i.next.next;!_c(s,r)&&wp(s,i,i.next,r)&&co(s,r)&&co(r,s)&&(t.push(s.i/e|0),t.push(i.i/e|0),t.push(r.i/e|0),lo(i),lo(i.next),i=n=r),i=i.next}while(i!==n);return cs(i)}function ly(n,t,e,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&xy(o,a)){let c=Ep(o,a);o=cs(o,o.next),c=cs(c,c.next),ao(o,t,e,i,s,r,0),ao(c,t,e,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function dy(n,t,e,i){const s=[];let r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*i,c=r<o-1?t[r+1]*i:n.length,l=bp(n,a,c,i,!1),l===l.next&&(l.steiner=!0),s.push(_y(l));for(s.sort(hy),r=0;r<s.length;r++)e=uy(s[r],e);return e}function hy(n,t){return n.x-t.x}function uy(n,t){const e=fy(n,t);if(!e)return t;const i=Ep(e,n);return cs(i,i.next),cs(e,e.next)}function fy(n,t){let e=t,i=-1/0,s;const r=n.x,o=n.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){const u=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=r&&u>i&&(i=u,s=e.x<e.next.x?e:e.next,u===r))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,c=s.x,l=s.y;let d=1/0,h;e=s;do r>=e.x&&e.x>=c&&r!==e.x&&Ks(o<l?r:i,o,c,l,o<l?i:r,o,e.x,e.y)&&(h=Math.abs(o-e.y)/(r-e.x),co(e,n)&&(h<d||h===d&&(e.x>s.x||e.x===s.x&&py(s,e)))&&(s=e,d=h)),e=e.next;while(e!==a);return s}function py(n,t){return ye(n.prev,n,t.prev)<0&&ye(t.next,n,n.next)<0}function my(n,t,e,i){let s=n;do s.z===0&&(s.z=gd(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,gy(s)}function gy(n){let t,e,i,s,r,o,a,c,l=1;do{for(e=n,n=null,r=null,o=0;e;){for(o++,i=e,a=0,t=0;t<l&&(a++,i=i.nextZ,!!i);t++);for(c=l;a>0||c>0&&i;)a!==0&&(c===0||!i||e.z<=i.z)?(s=e,e=e.nextZ,a--):(s=i,i=i.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;e=i}r.nextZ=null,l*=2}while(o>1);return n}function gd(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function _y(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Ks(n,t,e,i,s,r,o,a){return(s-o)*(t-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(i-a)}function xy(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!vy(n,t)&&(co(n,t)&&co(t,n)&&My(n,t)&&(ye(n.prev,n,t.prev)||ye(n,t.prev,t))||_c(n,t)&&ye(n.prev,n,n.next)>0&&ye(t.prev,t,t.next)>0)}function ye(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function _c(n,t){return n.x===t.x&&n.y===t.y}function wp(n,t,e,i){const s=na(ye(n,t,e)),r=na(ye(n,t,i)),o=na(ye(e,i,n)),a=na(ye(e,i,t));return!!(s!==r&&o!==a||s===0&&ea(n,e,t)||r===0&&ea(n,i,t)||o===0&&ea(e,n,i)||a===0&&ea(e,t,i))}function ea(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function na(n){return n>0?1:n<0?-1:0}function vy(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&wp(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function co(n,t){return ye(n.prev,n,n.next)<0?ye(n,t,n.next)>=0&&ye(n,n.prev,t)>=0:ye(n,t,n.prev)<0||ye(n,n.next,t)<0}function My(n,t){let e=n,i=!1;const s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Ep(n,t){const e=new _d(n.i,n.x,n.y),i=new _d(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function tf(n,t,e,i){const s=new _d(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function lo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function _d(n,t,e){this.i=n,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function yy(n,t,e,i){let s=0;for(let r=t,o=e-i;r<e;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}class Cn{static area(t){const e=t.length;let i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return Cn.area(t)<0}static triangulateShape(t,e){const i=[],s=[],r=[];ef(t),nf(i,t);let o=t.length;e.forEach(ef);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,nf(i,e[c]);const a=ry.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function ef(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function nf(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class xc extends oe{constructor(t=new Xd([new J(.5,.5),new J(-.5,.5),new J(-.5,-.5),new J(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const i=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new Bt(s,3)),this.setAttribute("uv",new Bt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,d=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:f-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const g=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:Sy;let v,y=!1,b,S,w,A;g&&(v=g.getSpacedPoints(d),y=!0,u=!1,b=g.computeFrenetFrames(d,!1),S=new x,w=new x,A=new x),u||(m=0,f=0,p=0,_=0);const E=a.extractPoints(l);let T=E.shape;const L=E.holes;if(!Cn.isClockWise(T)){T=T.reverse();for(let D=0,ct=L.length;D<ct;D++){const tt=L[D];Cn.isClockWise(tt)&&(L[D]=tt.reverse())}}const B=Cn.triangulateShape(T,L),I=T;for(let D=0,ct=L.length;D<ct;D++){const tt=L[D];T=T.concat(tt)}function O(D,ct,tt){return ct||console.error("THREE.ExtrudeGeometry: vec does not exist"),D.clone().addScaledVector(ct,tt)}const G=T.length,K=B.length;function Y(D,ct,tt){let dt,Q,It;const ht=D.x-ct.x,P=D.y-ct.y,R=tt.x-D.x,F=tt.y-D.y,rt=ht*ht+P*P,it=ht*F-P*R;if(Math.abs(it)>Number.EPSILON){const ot=Math.sqrt(rt),Ut=Math.sqrt(R*R+F*F),gt=ct.x-P/ot,Tt=ct.y+ht/ot,Ht=tt.x-F/Ut,Yt=tt.y+R/Ut,at=((Ht-gt)*F-(Yt-Tt)*R)/(ht*F-P*R);dt=gt+ht*at-D.x,Q=Tt+P*at-D.y;const ce=dt*dt+Q*Q;if(ce<=2)return new J(dt,Q);It=Math.sqrt(ce/2)}else{let ot=!1;ht>Number.EPSILON?R>Number.EPSILON&&(ot=!0):ht<-Number.EPSILON?R<-Number.EPSILON&&(ot=!0):Math.sign(P)===Math.sign(F)&&(ot=!0),ot?(dt=-P,Q=ht,It=Math.sqrt(rt)):(dt=ht,Q=P,It=Math.sqrt(rt/2))}return new J(dt/It,Q/It)}const $=[];for(let D=0,ct=I.length,tt=ct-1,dt=D+1;D<ct;D++,tt++,dt++)tt===ct&&(tt=0),dt===ct&&(dt=0),$[D]=Y(I[D],I[tt],I[dt]);const et=[];let nt,mt=$.concat();for(let D=0,ct=L.length;D<ct;D++){const tt=L[D];nt=[];for(let dt=0,Q=tt.length,It=Q-1,ht=dt+1;dt<Q;dt++,It++,ht++)It===Q&&(It=0),ht===Q&&(ht=0),nt[dt]=Y(tt[dt],tt[It],tt[ht]);et.push(nt),mt=mt.concat(nt)}for(let D=0;D<m;D++){const ct=D/m,tt=f*Math.cos(ct*Math.PI/2),dt=p*Math.sin(ct*Math.PI/2)+_;for(let Q=0,It=I.length;Q<It;Q++){const ht=O(I[Q],$[Q],dt);lt(ht.x,ht.y,-tt)}for(let Q=0,It=L.length;Q<It;Q++){const ht=L[Q];nt=et[Q];for(let P=0,R=ht.length;P<R;P++){const F=O(ht[P],nt[P],dt);lt(F.x,F.y,-tt)}}}const Z=p+_;for(let D=0;D<G;D++){const ct=u?O(T[D],mt[D],Z):T[D];y?(w.copy(b.normals[0]).multiplyScalar(ct.x),S.copy(b.binormals[0]).multiplyScalar(ct.y),A.copy(v[0]).add(w).add(S),lt(A.x,A.y,A.z)):lt(ct.x,ct.y,0)}for(let D=1;D<=d;D++)for(let ct=0;ct<G;ct++){const tt=u?O(T[ct],mt[ct],Z):T[ct];y?(w.copy(b.normals[D]).multiplyScalar(tt.x),S.copy(b.binormals[D]).multiplyScalar(tt.y),A.copy(v[D]).add(w).add(S),lt(A.x,A.y,A.z)):lt(tt.x,tt.y,h/d*D)}for(let D=m-1;D>=0;D--){const ct=D/m,tt=f*Math.cos(ct*Math.PI/2),dt=p*Math.sin(ct*Math.PI/2)+_;for(let Q=0,It=I.length;Q<It;Q++){const ht=O(I[Q],$[Q],dt);lt(ht.x,ht.y,h+tt)}for(let Q=0,It=L.length;Q<It;Q++){const ht=L[Q];nt=et[Q];for(let P=0,R=ht.length;P<R;P++){const F=O(ht[P],nt[P],dt);y?lt(F.x,F.y+v[d-1].y,v[d-1].x+tt):lt(F.x,F.y,h+tt)}}}st(),_t();function st(){const D=s.length/3;if(u){let ct=0,tt=G*ct;for(let dt=0;dt<K;dt++){const Q=B[dt];pt(Q[2]+tt,Q[1]+tt,Q[0]+tt)}ct=d+m*2,tt=G*ct;for(let dt=0;dt<K;dt++){const Q=B[dt];pt(Q[0]+tt,Q[1]+tt,Q[2]+tt)}}else{for(let ct=0;ct<K;ct++){const tt=B[ct];pt(tt[2],tt[1],tt[0])}for(let ct=0;ct<K;ct++){const tt=B[ct];pt(tt[0]+G*d,tt[1]+G*d,tt[2]+G*d)}}i.addGroup(D,s.length/3-D,0)}function _t(){const D=s.length/3;let ct=0;Dt(I,ct),ct+=I.length;for(let tt=0,dt=L.length;tt<dt;tt++){const Q=L[tt];Dt(Q,ct),ct+=Q.length}i.addGroup(D,s.length/3-D,1)}function Dt(D,ct){let tt=D.length;for(;--tt>=0;){const dt=tt;let Q=tt-1;Q<0&&(Q=D.length-1);for(let It=0,ht=d+m*2;It<ht;It++){const P=G*It,R=G*(It+1),F=ct+dt+P,rt=ct+Q+P,it=ct+Q+R,ot=ct+dt+R;Lt(F,rt,it,ot)}}}function lt(D,ct,tt){c.push(D),c.push(ct),c.push(tt)}function pt(D,ct,tt){Mt(D),Mt(ct),Mt(tt);const dt=s.length/3,Q=M.generateTopUV(i,s,dt-3,dt-2,dt-1);yt(Q[0]),yt(Q[1]),yt(Q[2])}function Lt(D,ct,tt,dt){Mt(D),Mt(ct),Mt(dt),Mt(ct),Mt(tt),Mt(dt);const Q=s.length/3,It=M.generateSideWallUV(i,s,Q-6,Q-3,Q-2,Q-1);yt(It[0]),yt(It[1]),yt(It[3]),yt(It[1]),yt(It[2]),yt(It[3])}function Mt(D){s.push(c[D*3+0]),s.push(c[D*3+1]),s.push(c[D*3+2])}function yt(D){r.push(D.x),r.push(D.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return by(e,i,t)}static fromJSON(t,e){const i=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];i.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new md[s.type]().fromJSON(s)),new xc(i,t.options)}}const Sy={generateTopUV:function(n,t,e,i,s){const r=t[e*3],o=t[e*3+1],a=t[i*3],c=t[i*3+1],l=t[s*3],d=t[s*3+1];return[new J(r,o),new J(a,c),new J(l,d)]},generateSideWallUV:function(n,t,e,i,s,r){const o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[i*3],d=t[i*3+1],h=t[i*3+2],u=t[s*3],f=t[s*3+1],p=t[s*3+2],_=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(a-d)<Math.abs(o-l)?[new J(o,1-c),new J(l,1-h),new J(u,1-p),new J(_,1-g)]:[new J(a,1-c),new J(d,1-h),new J(f,1-p),new J(m,1-g)]}};function by(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class vc extends oe{constructor(t=.5,e=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],d=[];let h=t;const u=(e-t)/s,f=new x,p=new J;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){const g=r+m/i*o;f.x=h*Math.cos(g),f.y=h*Math.sin(g),c.push(f.x,f.y,f.z),l.push(0,0,1),p.x=(f.x/e+1)/2,p.y=(f.y/e+1)/2,d.push(p.x,p.y)}h+=u}for(let _=0;_<s;_++){const m=_*(i+1);for(let g=0;g<i;g++){const M=g+m,v=M,y=M+i+1,b=M+i+2,S=M+1;a.push(v,y,S),a.push(y,b,S)}}this.setIndex(a),this.setAttribute("position",new Bt(c,3)),this.setAttribute("normal",new Bt(l,3)),this.setAttribute("uv",new Bt(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vc(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Mc extends oe{constructor(t=new Xd([new J(0,.5),new J(-.5,-.5),new J(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let d=0;d<t.length;d++)l(t[d]),this.addGroup(a,c,d),a+=c,c=0;this.setIndex(i),this.setAttribute("position",new Bt(s,3)),this.setAttribute("normal",new Bt(r,3)),this.setAttribute("uv",new Bt(o,2));function l(d){const h=s.length/3,u=d.extractPoints(e);let f=u.shape;const p=u.holes;Cn.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,g=p.length;m<g;m++){const M=p[m];Cn.isClockWise(M)===!0&&(p[m]=M.reverse())}const _=Cn.triangulateShape(f,p);for(let m=0,g=p.length;m<g;m++){const M=p[m];f=f.concat(M)}for(let m=0,g=f.length;m<g;m++){const M=f[m];s.push(M.x,M.y,0),r.push(0,0,1),o.push(M.x,M.y)}for(let m=0,g=_.length;m<g;m++){const M=_[m],v=M[0]+h,y=M[1]+h,b=M[2]+h;i.push(v,y,b),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return wy(e,t)}static fromJSON(t,e){const i=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];i.push(o)}return new Mc(i,t.curveSegments)}}function wy(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}class go extends oe{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const d=[],h=new x,u=new x,f=[],p=[],_=[],m=[];for(let g=0;g<=i;g++){const M=[],v=g/i;let y=0;g===0&&o===0?y=.5/e:g===i&&c===Math.PI&&(y=-.5/e);for(let b=0;b<=e;b++){const S=b/e;h.x=-t*Math.cos(s+S*r)*Math.sin(o+v*a),h.y=t*Math.cos(o+v*a),h.z=t*Math.sin(s+S*r)*Math.sin(o+v*a),p.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),m.push(S+y,1-v),M.push(l++)}d.push(M)}for(let g=0;g<i;g++)for(let M=0;M<e;M++){const v=d[g][M+1],y=d[g][M],b=d[g+1][M],S=d[g+1][M+1];(g!==0||o>0)&&f.push(v,y,S),(g!==i-1||c<Math.PI)&&f.push(y,b,S)}this.setIndex(f),this.setAttribute("position",new Bt(p,3)),this.setAttribute("normal",new Bt(_,3)),this.setAttribute("uv",new Bt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new go(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class K3 extends Wn{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new jt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class Ne extends Wn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new jt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new jt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Z0,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Qi extends Ne{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new J(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Re(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new jt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new jt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new jt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class kd extends Ce{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new jt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class Q3 extends kd{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ce.DEFAULT_UP),this.updateMatrix(),this.groundColor=new jt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const vl=new de,sf=new x,rf=new x;class Tp{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new J(512,512),this.map=null,this.mapPass=null,this.matrix=new de,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Bd,this._frameExtents=new J(1,1),this._viewportCount=1,this._viewports=[new xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;sf.setFromMatrixPosition(t.matrixWorld),e.position.copy(sf),rf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(rf),e.updateMatrixWorld(),vl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(vl),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(vl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const of=new de,Rr=new x,Ml=new x;class Ey extends Tp{constructor(){super(new pn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new J(4,2),this._viewportCount=6,this._viewports=[new xe(2,1,1,1),new xe(0,1,1,1),new xe(3,1,1,1),new xe(1,1,1,1),new xe(3,0,1,1),new xe(1,0,1,1)],this._cubeDirections=[new x(1,0,0),new x(-1,0,0),new x(0,0,1),new x(0,0,-1),new x(0,1,0),new x(0,-1,0)],this._cubeUps=[new x(0,1,0),new x(0,1,0),new x(0,1,0),new x(0,1,0),new x(0,0,1),new x(0,0,-1)]}updateMatrices(t,e=0){const i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),Rr.setFromMatrixPosition(t.matrixWorld),i.position.copy(Rr),Ml.copy(i.position),Ml.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(Ml),i.updateMatrixWorld(),s.makeTranslation(-Rr.x,-Rr.y,-Rr.z),of.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(of)}}class tT extends kd{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new Ey}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Ty extends Tp{constructor(){super(new cp(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class eT extends kd{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ce.DEFAULT_UP),this.updateMatrix(),this.target=new Ce,this.shadow=new Ty}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const qd="\\[\\]\\.:\\/",Ay=new RegExp("["+qd+"]","g"),$d="[^"+qd+"]",Ry="[^"+qd.replace("\\.","")+"]",Py=/((?:WC+[\/:])*)/.source.replace("WC",$d),Cy=/(WCOD+)?/.source.replace("WCOD",Ry),Ly=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",$d),Iy=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",$d),Dy=new RegExp("^"+Py+Cy+Ly+Iy+"$"),Uy=["material","materials","bones","map"];class Ny{constructor(t,e,i){const s=i||ue.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();const i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){const i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}}class ue{constructor(t,e,i){this.path=e,this.parsedPath=i||ue.parseTrackName(e),this.node=ue.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new ue.Composite(t,e,i):new ue(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ay,"")}static parseTrackName(t){const e=Dy.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=i.nodeName.substring(s+1);Uy.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){const i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){const i=function(r){for(let o=0;o<r.length;o++){const a=r[o];if(a.name===e||a.uuid===e)return a;const c=i(a.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node;const e=this.parsedPath,i=e.objectName,s=e.propertyName;let r=e.propertyIndex;if(t||(t=ue.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let d=0;d<t.length;d++)if(t[d].name===l){l=d;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}const o=t[s];if(o===void 0){const l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}ue.Composite=Ny;ue.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ue.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ue.prototype.GetterByBindingType=[ue.prototype._getValue_direct,ue.prototype._getValue_array,ue.prototype._getValue_arrayElement,ue.prototype._getValue_toArray];ue.prototype.SetterByBindingTypeAndVersioning=[[ue.prototype._setValue_direct,ue.prototype._setValue_direct_setNeedsUpdate,ue.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ue.prototype._setValue_array,ue.prototype._setValue_array_setNeedsUpdate,ue.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ue.prototype._setValue_arrayElement,ue.prototype._setValue_arrayElement_setNeedsUpdate,ue.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ue.prototype._setValue_fromArray,ue.prototype._setValue_fromArray_setNeedsUpdate,ue.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Ap{constructor(t){this.value=t}clone(){return new Ap(this.value.clone===void 0?this.value:this.value.clone())}}class nT{constructor(t,e,i=0,s=1/0){this.ray=new uc(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new zd,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,i=[]){return xd(t,this,i,e),i.sort(af),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)xd(t[s],this,i,e);return i.sort(af),i}}function af(n,t){return n.distance-t.distance}function xd(n,t,e,i){if(n.layers.test(t.layers)&&n.raycast(t,e),i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)xd(s[r],t,e,!0)}}class iT{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Re(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ud}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ud);const ai=Math.PI/180,Oy=.001,eo=2**17,yl=n=>(Math.round(n/Oy)%eo+eo)%eo,ia=(n,t,e)=>(yl(n)*eo+yl(t))*eo+yl(e),Fy=1e-7;function zy(n){const t=n.getAttribute("position"),[e,i,s]=[new x,new x,new x],r=[];for(let o=0;o<t.count;o+=3)[e,i,s].forEach((a,c)=>a.fromBufferAttribute(t,o+c)),i.sub(e).cross(s.sub(e)).length()/2>=Fy&&r.push(o,o+1,o+2);return r.length===t.count?n:(n.setIndex(r),n.toNonIndexed())}function gs(n,t=50){var _;const e=zy(n.index?n.toNonIndexed():n),i=e.getAttribute("position"),s=i.count/3,r=new Map,o=[],a=new Map,[c,l,d]=[new x,new x,new x],h=m=>Math.round(m*200+.1234567);for(let m=0;m<s;m++){c.fromBufferAttribute(i,m*3),l.fromBufferAttribute(i,m*3+1),d.fromBufferAttribute(i,m*3+2);const g=[ia(c.x,c.y,c.z),ia(l.x,l.y,l.z),ia(d.x,d.y,d.z)],M=l.clone().sub(c).cross(d.clone().sub(c)),v=M.length()/2;M.divideScalar(v*2);const y=`${h(M.x)},${h(M.y)},${h(M.z)},${h(M.dot(c))}`;let b=r.get(y);b||r.set(y,b={normal:M,area:0}),b.area+=v,o.push(b);for(const S of g){const w=a.get(S);w?w.add(b):a.set(S,new Set([b]))}}const u=new Float32Array(i.count*3),f=Math.cos(t*ai),p=new x;for(let m=0;m<i.count;m++){const g=o[Math.floor(m/3)];p.set(0,0,0);for(const M of(_=a.get(ia(i.getX(m),i.getY(m),i.getZ(m))))!=null?_:[])(M===g||M.normal.dot(g.normal)>f)&&p.addScaledVector(M.normal,M.area);p.normalize().toArray(u,m*3)}return e.setAttribute("normal",new He(u,3)),e}class yc{constructor(){re(this,"positions",[]);re(this,"uvs",[])}triangle(t,e,i,s){for(const r of[t,e,i])this.positions.push(r.x,r.y,r.z),this.uvs.push(...s(r))}quad(t,e,i,s,r){this.triangle(t,e,i,r),this.triangle(t,i,s,r)}geometry(t){const e=new oe;return e.setAttribute("position",new Bt(this.positions,3)),e.setAttribute("uv",new Bt(this.uvs,2)),gs(e,t)}}function _o(n,t,e,i=.15){const s=new x(n/2,t/2,e/2),r=Math.max(0,Math.min(i,s.x*.9,s.y*.9,s.z*.9)),o=[],a=[],c=[],l=[],d={},h=[-1,1];for(const M of h)for(const v of h)for(const y of h)for(const b of[0,1,2]){const S=[M*(s.x-(b===0?0:r)),v*(s.y-(b===1?0:r)),y*(s.z-(b===2?0:r))];d[`${M},${v},${y},${b}`]=o.length/3,o.push(...S),a.push(...[M,v,y].map((T,L)=>L===b?T:0));const[w,A,E]=[S[0]/n,S[1]/t,S[2]/e];c.push(...b===0?[.5-M*E,.5+A]:b===1?[.5+w,.5-v*E]:[.5+y*w,.5+A])}const u=M=>new x().fromArray(o,M*3),f=(...M)=>{const[v,y,b]=[u(M[0]),u(M[1]),u(M[2])],w=y.clone().sub(v).cross(b.clone().sub(v)).dot(v.clone().add(y).add(b))>0?M:[...M].reverse();for(let A=1;A<w.length-1;A++)l.push(w[0],w[A],w[A+1])},p=(M,v)=>d[`${M[0]},${M[1]},${M[2]},${v}`],_=[[-1,-1],[1,-1],[1,1],[-1,1]],m=(M,v,y,b)=>{const S=[0,0,0];return[S[M],S[(M+1)%3],S[(M+2)%3]]=[v,y,b],S},g=new oe;if(r){for(const M of[0,1,2]){const[v,y]=[(M+1)%3,(M+2)%3];for(const b of h)for(const S of h){const[w,A]=[m(M,-1,b,S),m(M,1,b,S)];f(p(w,v),p(A,v),p(A,y),p(w,y))}}for(const M of h)for(const v of h)for(const y of h)f(...[0,1,2].map(b=>p([M,v,y],b)))}return[0,1,2].forEach(M=>[1,-1].forEach((v,y)=>{const b=l.length;f(..._.map(([w,A])=>p(m(M,v,w,A),M)));const S=M+y?b:0;g.addGroup(S,l.length-S,M*2+y)})),g.setAttribute("position",new Bt(o,3)),g.setAttribute("normal",new Bt(a,3)),g.setAttribute("uv",new Bt(c,2)),g.setIndex(l),g}function Rt(n,t,e,i,s,r=8){return Array.from({length:r+1},(o,a)=>{const c=(i+(s-i)*a/r)*ai;return new J(n+Math.cos(c)*e,t+Math.sin(c)*e)})}function ae(n,t=32){return Rt(0,0,n,0,360,t).slice(0,-1)}function X(n,t,e=0,{x:i=0,z:s=0,steps:r=4}={}){const o=n/2,a=t/2,c=Math.min(e,o,a);return c<=0?[new J(i+o,s+a),new J(i-o,s+a),new J(i-o,s-a),new J(i+o,s-a)]:Yd([...Rt(i+o-c,s+a-c,c,0,90,r),...Rt(i-o+c,s+a-c,c,90,180,r),...Rt(i-o+c,s-a+c,c,180,270,r),...Rt(i+o-c,s-a+c,c,270,360,r)])}function By(n,t=6){const e=n/2/Math.cos(Math.PI/t);return Array.from({length:t},(i,s)=>{const r=Math.PI/2+Math.PI/t+s*2*Math.PI/t;return new J(Math.cos(r)*e,Math.sin(r)*e)})}function ja(n,t,e=28){const i=Math.asin(Math.min(1,Math.abs(t)/n))/ai;return t>=0?Rt(0,0,n,180-i,360+i,e):Rt(0,0,n,-i,180+i,e)}function Sc(n,t,e,i=.5){const s=[];for(let r=0;r<t;r++)for(const[o,a]of[[0,n-e],[(1-i)/2,n],[(1+i)/2,n]]){const c=(r+o)/t*Math.PI*2;s.push(new J(Math.cos(c)*a,Math.sin(c)*a))}return s}const Ct=(...n)=>n.map(([t,e])=>new J(t,e));function ls(n,t,e=4){const i=[];return n.forEach((s,r)=>{const o=n[(r+n.length-1)%n.length],a=n[(r+1)%n.length],c=o.clone().sub(s),l=a.clone().sub(s),[d,h]=[c.length(),l.length()];c.normalize(),l.normalize();const u=Math.acos(Math.max(-1,Math.min(1,c.dot(l))))/2;if(u>89.5*ai||u<.001){i.push(s.clone());return}const f=Math.min(t/Math.tan(u),d*.499,h*.499),p=s.clone().addScaledVector(c,f),_=s.clone().addScaledVector(l,f),m=s.clone().addScaledVector(c.clone().add(l).normalize(),f/Math.cos(u)),g=p.clone().sub(m),M=_.clone().sub(m),v=Math.atan2(g.x*M.y-g.y*M.x,g.dot(M));for(let y=0;y<=e;y++)i.push(g.clone().rotateAround(new J,v*y/e).add(m))}),Yd(i)}function Yd(n){return n.filter((t,e)=>t.distanceToSquared(n[(e+n.length-1)%n.length])>1e-8)}const ho=n=>n.reduce((t,e,i)=>{const s=n[(i+1)%n.length];return t+e.x*s.y-s.x*e.y},0)/2;function vd(n,t){if(!t)return n;const e=n.length,i=n.map((c,l)=>n[(l+1)%e].clone().sub(c).normalize()),s=i.map(()=>!1),r=c=>new J(-i[c].y,i[c].x),o=c=>{const[l,d]=[r((c+e-1)%e),r(c)],h=l.clone().add(d);return h.lengthSq()<1e-8?n[c].clone():(h.normalize(),n[c].clone().addScaledVector(h,t/Math.max(.34,h.dot(l))))},a=(c,l)=>{const[d,h]=[c,l].map(f=>n[f].clone().addScaledVector(r(f),t)),u=i[c].cross(i[l]);return Math.abs(u)<1e-4?d.add(h).multiplyScalar(.5):d.clone().addScaledVector(i[c],h.sub(d).cross(i[l])/u)};for(;;){const c=n.map((d,h)=>{let[u,f]=[(h+e-1)%e,h];if(!s[u]&&!s[f])return o(h);for(;s[u];)u=(u+e-1)%e;for(;s[f];)f=(f+1)%e;return a(u,f)}),l=i.flatMap((d,h)=>!s[h]&&c[(h+1)%e].clone().sub(c[h]).dot(d)<-1e-6?[h]:[]);if(!l.length||s.filter(d=>!d).length-l.length<3)return c;for(const d of l)s[d]=!0}}const Ai=(n,t)=>vd(ho(n)>0?n:[...n].reverse(),t);function zt(n,t,{holes:e=[],crease:i=50,openTop:s=!1,openBottom:r=!1}={}){const o=ho(n)>0?n:[...n].reverse(),a=o.map(S=>S.x),c=o.map(S=>S.y),[l,d]=[Math.min(...a),Math.min(...c)],h=Math.max(...a)-l||1,u=Math.max(...c)-d||1,[f,p]=[t[0][0],t[t.length-1][0]],_=S=>[(S.x-l)/h,1-(S.z-d)/u],m=S=>[(S.x-l)/h,(S.y-f)/(p-f||1)],g=new yc,M=(S,w)=>S.map(A=>new x(A.x,w,A.y)),v=t.map(([S,w])=>M(vd(o,w),S));for(let S=1;S<v.length;S++){const[w,A]=[v[S-1],v[S]];for(let E=0;E<o.length;E++){const T=(E+1)%o.length;g.quad(w[E],A[E],A[T],w[T],m)}}const y=e.map(S=>ho(S)>0?[...S].reverse():S);for(const S of y){const[w,A]=[M(S,f),M(S,p)];S.forEach((E,T)=>{const L=(T+1)%S.length;g.quad(w[T],A[T],A[L],w[L],m)})}const b=(S,w)=>{const A=Yd(vd(o,t[S][1])),E=M([...A,...y.flat()],t[S][0]);for(const[T,L,N]of Cn.triangulateShape(A,y))w?g.triangle(E[T],E[N],E[L],_):g.triangle(E[T],E[L],E[N],_)};return s||b(t.length-1,!0),r||b(0,!1),g.geometry(i)}function cn(n,t=[]){const e=ho(n)>0?n:[...n].reverse(),i=e.map(u=>u.x),s=e.map(u=>u.y),[r,o]=[Math.min(...i),Math.min(...s)],a=Math.max(...i)-r||1,c=Math.max(...s)-o||1,l=t.map(u=>ho(u)>0?[...u].reverse():u),d=[...e,...l.flat()].map(u=>new x(u.x,0,u.y)),h=new yc;for(const[u,f,p]of Cn.triangulateShape(e,l))h.triangle(d[u],d[p],d[f],_=>[(_.x-r)/a,1-(_.z-o)/c]);return h.geometry()}function j(n,t,{chamfer:e=.15,base:i=e,...s}={}){const[r,o]=[Math.min(e,t*.45),Math.min(i,t*.45)];return zt(n,[...o>0?[[0,o],[o,0]]:[[0,0]],...r>0?[[t-r,0],[t,r]]:[[t,0]]],s)}function Et(n,{segments:t=32,crease:e=35,from:i=0,sweep:s=360}={}){const r=n.filter(([g,M],v)=>v===0||Math.hypot(g-n[v-1][0],M-n[v-1][1])>1e-6),o=r.slice(1).map(([g,M],v)=>{const[y,b]=[g-r[v][0],M-r[v][1]],S=Math.hypot(y,b);return{length:S,normal:new J(b/S,-y/S)}}),a=r.map(([,g])=>g),c=Math.min(...a),l=Math.max(...a)-c||1,d=Math.cos(e*ai),h=(g,M)=>{const[v,y]=[o[g],o[M]];return!y||v.normal.dot(y.normal)<d?v.normal:v.normal.clone().multiplyScalar(v.length).addScaledVector(y.normal,y.length).normalize()},u=[],f=[],p=[],_=[];o.forEach((g,M)=>{const v=u.length/3,y=[{point:r[M],normal:h(M,M-1)},{point:r[M+1],normal:h(M,M+1)}];for(const{point:[b,S],normal:w}of y)for(let A=0;A<=t;A++){const E=(i+s*A/t)*ai,[T,L]=[Math.sin(E),Math.cos(E)];u.push(b*T,S,b*L),f.push(w.x*T,w.y,w.x*L),p.push(A/t,(S-c)/l)}for(let b=0;b<t;b++){const[S,w,A,E]=[v+b,v+b+1,v+t+1+b,v+t+2+b];r[M][0]>1e-6&&_.push(S,w,E),r[M+1][0]>1e-6&&_.push(S,E,A)}});const m=new oe;return m.setAttribute("position",new Bt(u,3)),m.setAttribute("normal",new Bt(f,3)),m.setAttribute("uv",new Bt(p,2)),m.setIndex(_),m}function St(n,t,{chamfer:e=.12,base:i=e,segments:s=32}={}){const[r,o]=[e,i].map(d=>Math.min(d,n*.6,t*.45)),a=Et([[0,0],[n-o,0],[n,o],[n,t-r],[n-r,t],[0,t]],{segments:s,crease:50}),c=a.getAttribute("position"),l=a.getAttribute("uv");for(let d=0;d<l.count;d++)l.setXY(d,.5+c.getX(d)/n/2,.5-c.getZ(d)/n/2);return a}function we(n,t,e,{chamfer:i=.1,segments:s=32}={}){const r=Math.min(i,(n-t)*.3,e*.3);return Et([[t,r],[t+r,0],[n-r,0],[n,r],[n,e-r],[n-r,e],[t+r,e],[t,e-r],[t,r]],{segments:s,crease:50})}function Rp(n,t,{pitch:e=.75,bore:i=0,segments:s=28}={}){const r=Math.max(1,Math.round((t-.5)/e)),o=(t-.5)/r,a=Math.min(e*.5,n*.2),c=i?[[i,0]]:[[0,0]];c.push([n-a-.05,0],[n-a,.25]);for(let d=0;d<r;d++)c.push([n,.25+(d+.4)*o],[n,.25+(d+.6)*o],[n-a,.25+(d+1)*o]);c.push([n-a-.05,t],i?[i,t]:[0,t]),i&&c.push([i,0]);const l=Et(c,{segments:s,crease:20});return l.userData.outline=!1,l}function Ja(n,t,e,{double:i=!0}={}){const r=n/2*.98,o=Math.tan(30*ai),a=new yc,c=d=>[d.x/n+.5,d.z/n+.5],l=d=>{const h=d/48*Math.PI*2,u=(h*180/Math.PI%60+60)%60-30,f=n/2/Math.cos(u*ai),p=Math.max(0,f-r)*o,_=(m,g)=>new x(Math.sin(h)*m,g,Math.cos(h)*m);return{bottomBore:_(e,0),bottomRim:_(i?r:f,0),low:_(f,i?p:0),high:_(f,t-p),topRim:_(r,t),topBore:_(e,t)}};for(let d=0;d<48;d++){const[h,u]=[l(d),l(d+1)];a.quad(h.low,u.low,u.high,h.high,c),a.quad(h.high,u.high,u.topRim,h.topRim,c),a.quad(h.topRim,u.topRim,u.topBore,h.topBore,c),a.quad(h.bottomBore,u.bottomBore,u.bottomRim,h.bottomRim,c),i&&a.quad(h.bottomRim,u.bottomRim,u.low,h.low,c),e>0&&a.quad(u.bottomBore,h.bottomBore,h.topBore,u.topBore,c)}return a.geometry(28)}function ve(n,t,e=!1,i=5){const[s,r]=[t[0]-n[0],t[1]-n[1]];return Array.from({length:i+1},(o,a)=>{const c=a/i*Math.PI/2,[l,d]=[Math.sin(c),1-Math.cos(c)];return[n[0]+s*(e?d:l),n[1]+r*(e?l:d)]})}function Zd(n,t,e,i=2.6,s=12){return Array.from({length:s+1},(r,o)=>{const a=o/s*Math.PI/2;return[n*Math.cos(a)**(2/i),t+e*Math.sin(a)**(2/i)]})}function bc(n,t,e=50){const i=n.getAttribute("position"),s=new x;for(let r=0;r<i.count;r++)t(s.fromBufferAttribute(i,r)),i.setXYZ(r,s.x,s.y,s.z);return gs(n,e)}function jd(n,t,e,i=10,s=6){const r=[],o=[],a=[];for(let l=0;l<=s;l++)for(let d=0;d<=i;d++){const[h,u]=[d/i,l/s],[f,p]=[(h-.5)*n,(u-.5)*t];if(r.push(f,p,e(f,p)),o.push(h,u),l&&d){const[_,m]=[l*(i+1)+d,l*(i+1)+d-1],[g,M]=[_-i-1,m-i-1];a.push(M,g,_,M,_,m)}}const c=new oe;return c.setAttribute("position",new Bt(r,3)),c.setAttribute("uv",new Bt(o,2)),c.setIndex(a),c.computeVertexNormals(),c}function Jd(n,t,e=5){const i=n.filter((r,o)=>o===0||r.distanceToSquared(n[o-1])>1e-10);if(i.length<3||!t)return i.map(r=>r.clone());const s=[i[0].clone()];for(let r=1;r<i.length-1;r++){const o=i[r],a=i[r-1].clone().sub(o),c=i[r+1].clone().sub(o),[l,d]=[a.length(),c.length()];a.normalize(),c.normalize();const h=Math.acos(Math.max(-1,Math.min(1,a.dot(c))))/2;if(h>88*ai||h<.001){s.push(o.clone());continue}const u=Math.min(t/Math.tan(h),l*(r===1?.95:.5),d*(r===i.length-2?.95:.5)),f=o.clone().addScaledVector(a.clone().add(c).normalize(),u/Math.cos(h)),p=o.clone().addScaledVector(a,u).sub(f),_=o.clone().addScaledVector(c,u).sub(f),m=p.clone().cross(_).normalize(),g=p.angleTo(_);for(let M=0;M<=e;M++)s.push(p.clone().applyAxisAngle(m,g*M/e).add(f))}return s.push(i[i.length-1].clone()),s}function Wt(n,t,e,i=.3){const s=n.map(([f])=>f),r=Jd(s,i,4),o=f=>{let p={distance:1/0,width:n[0][1]};for(let _=1;_<s.length;_++){const m=s[_].clone().sub(s[_-1]),g=Math.max(0,Math.min(1,f.clone().sub(s[_-1]).dot(m)/(m.lengthSq()||1))),M=s[_-1].clone().addScaledVector(m,g).distanceTo(f);M<p.distance-1e-6&&(p={distance:M,width:n[_-1][1]+(n[_][1]-n[_-1][1])*g})}return p.width},a=e.clone().normalize(),c=r.map((f,p)=>{const _=r[Math.max(0,p-1)],m=r[Math.min(r.length-1,p+1)],[g,M]=[f.clone().sub(_).normalize(),m.clone().sub(f).normalize()],v=g.add(M).normalize(),y=v.clone().cross(a).normalize(),b=Math.max(.5,M.lengthSq()?Math.abs(v.dot(M)):1),[S,w]=[a.clone().multiplyScalar(o(f)/2),y.multiplyScalar(t/2/b)];return[f.clone().add(S).add(w),f.clone().sub(S).add(w),f.clone().sub(S).sub(w),f.clone().add(S).sub(w)]}),l=new yc,d=()=>[0,0];for(let f=1;f<c.length;f++)for(let p=0;p<4;p++){const _=(p+1)%4;l.quad(c[f-1][p],c[f-1][_],c[f][_],c[f][p],d)}const[h,u]=[c[0],c[c.length-1]];return l.quad(h[3],h[2],h[1],h[0],d),l.quad(u[0],u[1],u[2],u[3],d),l.geometry(40)}function cf(n){return .25+n*.09}function Md(n,t){return`${Math.round(n)},${Math.round(t)}`}const Hy=Tn,H=Am,sa=H/Hy,Kd=1.6,Ie=-Kd,At=Ie-1.1,Ln=.3,Ka=6,Gy=Ka+At+.9,uo=8.5;class yd{constructor(t){re(this,"width");re(this,"depth");re(this,"gridWidth");re(this,"gridDepth");re(this,"sizeKey");const e=T0(t);this.sizeKey=`${t.cols}x${t.rows}:${e.width}x${e.height}`,this.width=e.width,this.depth=e.height,this.gridWidth=t.cols*H,this.gridDepth=t.rows*H}x(t){return t*sa-this.gridWidth/2}z(t){return t*sa-this.gridDepth/2}point(t,e,i=0){return new x(this.x(t),i,this.z(e))}toPx(t,e){return{x:(t+this.gridWidth/2)/sa,y:(e+this.gridDepth/2)/sa}}}const Vy=new x(0,1,0);function Pp(n){const t=new jt(n),e=.2126*t.r+.7152*t.g+.0722*t.b;return t.multiplyScalar(Math.min(1,.42+.7*e**1.5))}function bt(n){return`#${Pp(n).getHexString()}`}const lf={tin:["#b3b8be",.34],solder:["#cfd4d9",.2],nickel:["#b0aea8",.22],chrome:["#c6cad0",.1],steel:["#999ea5",.36],aluminium:["#b6babf",.4],brass:["#b98f3c",.26],gold:["#cf9c36",.24],copper:["#a85a32",.28]};class df{constructor(t){re(this,"solderedHoles",new Map);re(this,"unitCylinder",new gc(1,1,1,14,1));re(this,"unitSphere",new go(1,16,12));re(this,"materials",new Map);this.frame=t}capture(t){const e=this.solderedHoles;this.solderedHoles=new Map;try{return{built:t(),holes:Array.from(this.solderedHoles.values())}}finally{this.solderedHoles=e}}isShared(t){return t===this.unitCylinder||t===this.unitSphere||t instanceof Wn&&this.materials.get(t.userData.kitKey)===t}isPinMaterial(t){if(Array.isArray(t))return!1;const e=t.userData.kitKey;return(e==="lead"||e==="gold-pin")&&this.materials.get(e)===t}dispose(){for(const t of this.materials.values()){for(const e of Object.values(t))e instanceof Ge&&e.dispose();t.dispose()}this.materials.clear();for(const t of[this.unitCylinder,this.unitSphere])t.dispose()}standard(t,e){let i=this.materials.get(t);return i||(i=new Ne(e),i.userData.kitKey=t,this.materials.set(t,i)),i}get leadMaterial(){return this.standard("lead",{color:"#c3c7cd",metalness:1,roughness:.28})}get goldPinMaterial(){return this.standard("gold-pin",{color:"#d6a642",metalness:1,roughness:.24})}get blackPlasticMaterial(){return this.paint("#1a1c1f",.5)}paint(t,e=.5){return this.standard(`paint:${t}:${e}`,{color:Pp(t),roughness:e,envMapIntensity:.75})}metal(t,e=lf[t][1]){return this.standard(`metal:${t}:${e}`,{color:lf[t][0],metalness:1,roughness:e})}printed(t,e,i,s,r={}){var a;const o=`printed:${t}`;return(a=this.materials.get(o))!=null?a:this.standard(o,{map:Mn(e,i,s),roughness:.5,envMapIntensity:.75,...r})}solder(t,e,i=!1){this.solderedHoles.set(Md(t,e),{px:t,py:e,x:this.frame.x(t),z:this.frame.z(e),top:i})}rod(t,e,i,s){const r=new x().subVectors(e,t),o=r.length();if(o<1e-4)return null;const a=new ee(this.unitCylinder,s);return a.scale.set(i,o,i),a.position.copy(t).addScaledVector(r,.5),a.quaternion.copy(new ps().setFromUnitVectors(Vy,r.normalize())),a.castShadow=!0,a}ball(t,e,i){const s=new ee(this.unitSphere,i);return s.scale.setScalar(e),s.position.copy(t),s.castShadow=!0,s}box(t,e,i,s,r,o){const a=Math.min(t,e,i),c=new ee(_o(t,e,i,o!=null?o:a<.5?0:Math.min(.15,a*.12)),s);return c.position.copy(r),c.castShadow=!0,c.receiveShadow=!0,c}solid(t,e,i=0,s=0,r=0){const o=new ee(t,e);return o.position.set(i,s,r),o.castShadow=!0,o.receiveShadow=!0,o}bentWire(t,e,i,s=e*2.5){return this.solid(ci([Jd(t,s)],e),i)}lead(t,e=Ln){return this.bentWire(t,e,this.leadMaterial,.8)}}function ci(n,t,e=10){const i=[],s=[],r=[],o=Array.from({length:e},(c,l)=>l/e*Math.PI*2);for(const c of n){const l=c.filter((_,m)=>m===0||_.distanceToSquared(c[m-1])>1e-10);if(l.length<2)continue;const d=l.slice(1).map((_,m)=>_.clone().sub(l[m]).normalize()),h=d[0];let u=Math.abs(h.y)<.9?new x(0,1,0):new x(1,0,0);u=u.sub(h.clone().multiplyScalar(u.dot(h))).normalize();let f=h;const p=i.length/3;for(let _=0;_<l.length;_++){const m=d[Math.max(0,_-1)],g=d[Math.min(d.length-1,_)],M=m.clone().add(g);M.lengthSq()<1e-8&&M.copy(g),M.normalize(),u.applyQuaternion(new ps().setFromUnitVectors(f,M)),u.sub(M.clone().multiplyScalar(u.dot(M))).normalize(),f=M;const v=new x().crossVectors(M,u),y=Math.max(.25,M.dot(g)),b=g.clone().sub(m),S=b.lengthSq()>1e-8&&y<.9999?1/y-1:0;S&&b.normalize();for(const w of o){const A=u.clone().multiplyScalar(Math.cos(w)).addScaledVector(v,Math.sin(w));S&&A.addScaledVector(b,A.dot(b)*S);const E=l[_].clone().addScaledVector(A,t);i.push(E.x,E.y,E.z);const T=A.normalize();s.push(T.x,T.y,T.z)}}for(let _=0;_<l.length-1;_++)for(let m=0;m<e;m++){const g=p+_*e+m,M=p+_*e+(m+1)%e,v=g+e,y=M+e;r.push(g,M,v,M,y,v)}for(const[_,m,g]of[[0,d[0].clone().negate(),!0],[l.length-1,d[d.length-1],!1]]){const M=i.length/3;i.push(l[_].x,l[_].y,l[_].z),s.push(m.x,m.y,m.z);for(let v=0;v<e;v++){const y=p+_*e+v;i.push(i[y*3],i[y*3+1],i[y*3+2]),s.push(m.x,m.y,m.z)}for(let v=0;v<e;v++){const y=M+1+v,b=M+1+(v+1)%e;g?r.push(M,b,y):r.push(M,y,b)}}}const a=new oe;return a.setAttribute("position",new Bt(i,3)),a.setAttribute("normal",new Bt(s,3)),a.setIndex(r),a.computeBoundingSphere(),a}function Mn(n,t,e){const i=document.createElement("canvas");i.width=Math.max(2,Math.round(n)),i.height=Math.max(2,Math.round(t));const s=i.getContext("2d");s&&e(s,i.width,i.height);const r=new qM(i);return r.colorSpace=Be,r.anisotropy=8,r}const tn="Inter, Arial, sans-serif";function Ee(n,t,e,i,s="600"){n.font=`${s} 100px ${tn}`;const r=Math.min(i,100*e/Math.max(1,n.measureText(t).width));return n.font=`${s} ${r}px ${tn}`,r}const hf=48;function Qd(n,t,e,i){const s=Mn(t*hf,e*hf,(r,o,a)=>{Ee(r,n,o*.92,a*.8),r.fillStyle=bt(i),r.textAlign="center",r.textBaseline="middle",r.fillText(n,o/2,a/2)});return new Ne({map:s,transparent:!0,roughness:.7,envMapIntensity:.75,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4})}function Ii(n,t,e,i){return new ee(new an(t,e),Qd(n,t,e,i))}function th(n,t,e){const i=2*Math.PI*n,s=Math.min(32,1024/Math.max(i,t));return Mn(i*s,t*s,(r,o,a)=>{r.scale(o/i,a/t),r.translate(i/2,0),e(r,i)})}const ds=([n,t])=>({x:Pe(n),y:Pe(t)}),Wy=n=>[n.ref,n.part,n.value].filter(Boolean).join(" ");function Xy(n){return new Map(Rm(n).map(t=>[t.ref,Wy(t)]))}function ky(n){const{board:t}=n;return{board:t,dots:ig(n.board).map(ds)}}function qy(n){return{points:ac(n).map(ds),holes:A0(n).map(ds)}}function $y(n,t=n.ref){const{x:e,y:i}=ds(n.at);return{label:t,name:n.name,mounting:n.mounting,widthPin:Math.max(2,n.widthPin),heightPin:n.heightPin,rotationAngle:n.rotation,pinDescription:n.pinDescription,category:n.category,left:e,top:i}}function Yy(n,t=n.ref){const e=ds(n.from),i=ds(n.to);return{label:t,definitionId:n.definitionId,value:n.value,color:n.color,startX:e.x,startY:e.y,endX:i.x,endY:i.y}}function Zy(n,t=n.ref){const e=ds(n.at);return{label:t,definitionId:n.definitionId,mounting:n.mounting,upright:n.upright,...n.custom?{custom:n.custom}:{},...n.pinDescription?{pinDescription:n.pinDescription}:{},value:n.value,rotationAngle:n.rotation,anchorX:e.x,anchorY:e.y,rows:n.rows,cols:n.cols}}const on=.015,hr=sg/2,jy=.95;function fo(n,t,e){const i=-n/2,s=-t/2,r=new Xd;return e?(r.moveTo(i+e,s),r.lineTo(i+n-e,s),r.quadraticCurveTo(i+n,s,i+n,s+e),r.lineTo(i+n,s+t-e),r.quadraticCurveTo(i+n,s+t,i+n-e,s+t),r.lineTo(i+e,s+t),r.quadraticCurveTo(i,s+t,i,s+t-e),r.lineTo(i,s+e),r.quadraticCurveTo(i,s,i+e,s),r):(r.moveTo(i,s),r.lineTo(i+n,s),r.lineTo(i+n,s+t),r.lineTo(i,s+t),r.closePath(),r)}function Pn(n,t,e){const i=new VM(n,t,e.length),s=new de;return e.forEach((r,o)=>i.setMatrixAt(o,s.makeTranslation(r.x,r.y,r.z))),i.receiveShadow=!0,i}function Cp(n=0,t=0,e=hr){return new Za().absarc(n,t,e,0,Math.PI*2,!0)}function Jy(n,t,e){const i=cc(t),s=i.rounded?U0:0,r=fo(n.width,n.depth,s);if(i.mounting)for(const{x:d,y:h}of Pm(t))r.holes.push(Cp(d,h,Cm/2));e&&r.holes.push(fo(n.gridWidth,n.gridDepth,0));const o=new xc(r,{depth:Kd,bevelEnabled:!1,curveSegments:10});o.rotateX(Math.PI/2);const a=new Ne({color:i.color,roughness:.78});a.envMapIntensity=.45,a.color.multiplyScalar(.72);const c=[a,new Ne({color:i.sides==="double"?"#817658":"#734d2c",roughness:.9})],l=new ee(o,c);return l.receiveShadow=!0,{slab:l,mask:a}}function Lp(n,t){const e=fo(n,n,t);return e.holes.push(Cp()),new Mc(e,10).rotateX(-Math.PI/2)}function Ky(n,t,e,i){const s=new V,r=Lp(H,0),o=t.map(l=>n.point(l.x,l.y,0));s.add(Pn(r,e,o)),s.add(Pn(r.clone().rotateX(Math.PI),e,o).translateY(Ie));const a=new gc(hr,hr,Kd,20,1,!0),c=new Ne({color:i?"#25251e":"#1d170f",metalness:i?.3:0,roughness:.9,side:Le});return s.add(Pn(a,c,o).translateY(Ie/2)),s}function Qy(n,t,e,i){const s=new V,r=cc(t),o=new Ne({color:N0[r.finish].metal,metalness:.83,roughness:.38,side:gn}),a=[],c=[],l=[];for(const u of e){const f=og(r.pads,...Dd(u))?c:a;for(const p of[on,Ie-on])t.type==="perfboard"&&(p<0||r.sides!=="single")&&f.push(n.point(u.x,u.y,p)),i||l.push(n.point(u.x,u.y,p+Math.sign(p)*.002))}const d=ag(t,r);if(d){const u=fo(d.width,d.height,Fc/2),f=d.centers.map(({x:p,y:_})=>new x(p,Ie-on,_));if(r.sides==="double")for(const{x:p,y:_}of d.centers)f.push(new x(p,on,_));s.add(Pn(new Mc(u).rotateX(-Math.PI/2),o,f))}const h=Fc/2;if(a.length&&s.add(Pn(new vc(hr,h,24).rotateX(-Math.PI/2),o,a)),c.length&&s.add(Pn(Lp(Fc,.08),o,c)),l.length){const u=new os({color:"#040604",side:gn});s.add(Pn(new mc(hr,16).rotateX(-Math.PI/2),u,l))}return s}function uf(n,t,e,i){const{width:s,depth:r}=n,o=Math.min(20,2048/Math.max(s,r)),a=Mn(s*o,r*o,(h,u,f)=>{h.translate(u/2,f/2),h.textAlign="center",h.textBaseline="middle",h.fillStyle=e;for(const p of cg(t,i))h.font=`600 ${p.size*o}px ${tn}`,h.fillText(p.text,p.x*o,p.y*o,p.maxWidth*o)}),c=new an(s,r).rotateX(-Math.PI/2);i&&c.rotateZ(Math.PI);const l=new Ne({map:a,transparent:!0,depthWrite:!1,roughness:.8}),d=new ee(c,l);return d.position.y=i?Ie-on:on,d}function tS(n,t,e){const i=new V,s=cc(t),r=T0(t).bordered,o=r&&t.type==="perfboard",{slab:a,mask:c}=Jy(n,t,o);if(i.add(a),o&&i.add(Ky(n,e,c,s.sides==="double")),i.add(Qy(n,t,e,o)),r&&s.silk!=="none"){const l=rg(s);i.add(uf(n,t,l,!1),uf(n,t,l,!0))}return i}const ff=hg*H,Sl=ug*H,eS=.4;function nS(n,t,e){const i=[];let s=n;for(const r of[...e].sort((o,a)=>o-a))r-Sl/2>s&&i.push([s,r-Sl/2]),s=Math.max(s,r+Sl/2);return t>s&&i.push([s,t]),i}function iS(n,t,e){const i=new V,s=N0[cc(t).finish].metal,r=new Ne({color:s,metalness:1,roughness:.38,side:gn}),o=Ie-on,a=t.strips==="horizontal",c=Array.from(new Set(e.map(h=>a?h.y:h.x))),l=(a?n.gridWidth:n.gridDepth)/2-eS,d=t.cuts.map(([h,u])=>({x:Pe(h),y:Pe(u)}));for(const h of c){const u=d.filter(f=>(a?f.y:f.x)===h).map(f=>a?n.x(f.x):n.z(f.y));for(const[f,p]of nS(-l,l,u)){const _=p-f,m=a?new an(_,ff):new an(ff,_);m.rotateX(Math.PI/2);const g=new ee(m,r),M=(f+p)/2;g.position.set(a?M:n.x(h),o,a?n.z(h):M),g.receiveShadow=!0,i.add(g)}}return i}function sS(n,{board:t,dots:e}){const{frame:i}=n;if(t.type==="breadboard")return oS(i,t);const s=tS(i,t,e);return t.type==="stripboard"&&s.add(iS(i,t,e)),s}const rS=8.5,bl=1.8,pf=1.05;function oS(n,t){const e=R0(t.size),i=new yd({...t,cols:e.cols,rows:e.rows}),s=Lm(t),r=lS(i,t.size,s.length>1),o=new V;return s.forEach(({left:a,top:c,label:l},d)=>{const h=d?r.clone():r;h.position.set(n.x(a*Tn)+i.width/2,0,n.z(c*Tn)+i.depth/2),o.add(h),l&&o.add(cS(i,O0(e,l).filter(u=>u.text===l),h.position))}),o}const aS=n=>n*H/Tn;function cS(n,t,e){const i=new V,s=aS(t[0].size)*1.4,r=Mn(128,128,(a,c,l)=>{a.fillStyle=F0,a.textAlign="center",a.textBaseline="middle",a.font=`${t[0].weight} ${c/1.4}px ${tn}`,a.fillText(t[0].text,c/2,l/2)}),o=new os({map:r,transparent:!0,depthWrite:!1});return i.add(Pn(new an(s,s).rotateX(-Math.PI/2),o,t.map(({x:a,y:c})=>n.point(a,c,on)))),i.position.copy(e),i}function lS(n,t,e){const i=new V,s=R0(t),r=new Ne({color:"#d8d0ba",roughness:.75,envMapIntensity:.5}),o=lg(s,e),a=(p,_)=>{const m=fo(n.width,n.depth,U0);if(_){const[v,y]=[n.x(o.x),n.x(o.x+o.width)],[b,S]=[n.z(o.y),n.z(o.y+o.height)];m.holes.push(new Za([[v,b],[v,S],[y,S],[y,b]].map(([w,A])=>new J(w,A))))}const g=new xc(m,{depth:p,bevelEnabled:!1,curveSegments:6});g.rotateX(Math.PI/2);const M=new ee(g,r);return M.receiveShadow=!0,M},c=a(rS-bl,!1);c.position.y=-bl,i.add(a(bl,!0),c);const l=Im({size:t}).map(([p,_])=>n.point(Pe(p),Pe(_),on+.004));i.add(Pn(new an(pf,pf).rotateX(-Math.PI/2),new os({color:"#2a2926"}),l));const d=Math.min(20,4096/Math.max(n.width,n.depth)),h=H/Tn*d,u=Mn(n.width*d,n.depth*d,p=>{p.textAlign="center",p.textBaseline="middle",p.lineCap="round",p.lineWidth=3.5*h;for(const{from:_,to:m,color:g}of dg(s))p.strokeStyle=g,p.beginPath(),p.moveTo(_.x*h,_.y*h),p.lineTo(m.x*h,m.y*h),p.stroke();for(const{text:_,x:m,y:g,size:M,weight:v,color:y}of O0(s))p.fillStyle=y!=null?y:F0,p.font=`${v} ${M*h}px ${tn}`,p.fillText(_,m*h,g*h)}),f=new ee(new an(n.width,n.depth).rotateX(-Math.PI/2),new os({map:u,transparent:!0,depthWrite:!1}));return f.position.y=on,i.add(f),i}const dS=.5,hS=.45;function uS(n,t){const e=n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22}),i=ci([t.points.map(r=>n.frame.point(r.x,r.y,0))],dS,12);i.scale(1,hS,1);const s=new ee(i,e);s.position.y=Ie-on,s.castShadow=!0;for(const r of t.holes)n.solder(r.x,r.y);return s}function fS(n,t=Array.from(n.solderedHoles.values())){if(t.length===0)return null;const e=[new J(jy,0),new J(.86,.18),new J(.66,.42),new J(.46,.68),new J(.34,.92),new J(0,1)],i=new Wd(e,20).rotateX(Math.PI),s=new Ne({color:"#d7dbe0",metalness:1,roughness:.22}),r=new V,o=new mc(hr+.25,24).rotateX(-Math.PI/2);for(const a of[!1,!0]){const c=t.filter(d=>!!d.top===a);if(!c.length)continue;const l=new V;l.add(Pn(i,s,c.map(d=>new x(d.x,Ie-on,d.z)))),l.add(Pn(o,s,c.map(d=>new x(d.x,on+.004,d.z)))),a&&(l.scale.y=-1,l.position.y=Ie),r.add(l)}return r}const pS=.8,mS=.3,gS=.26,_S=2.6;function mf(n,t){let e=t;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>=e)return[n[i-1].clone().lerp(n[i],s?e/s:0),...n.slice(i)];e-=s}return n.slice(-1)}function xS(n){return n.reduce((t,e,i)=>i?t+e.distanceTo(n[i-1]):0,0)}function vS(n,t){const{frame:e}=n,i=new V,s=n.standard("wire-conductor",{color:"#d0d4d8",metalness:1,roughness:.3}),r=n.standard(`wire:${t.color}`,{color:t.color,roughness:.45}),{line:o,radius:a,joined:c,fitted:l,onPin:d}=t,h=Dm(t.width),u=h?h.diameterMm/2:gS,f=(y,b,S,w)=>{const A=new ee(ci(y,b,w),S);return A.castShadow=!0,A.receiveShadow=!0,A},p=Math.min(pS,xS(o)*mS);let _=o;!c.from&&!l.from&&(_=mf(_,p)),!c.to&&!l.to&&(_=mf([..._].reverse(),p).reverse()),i.add(f([_],a,r,12));for(const[y,b]of[[c.from,o[0]],[c.to,o[o.length-1]]])y&&i.add(n.ball(b,a,r));const m=t.bottom?.4:Ie-1.1,g=[...c.from||l.from?[]:[{hole:o[0],stripped:_[0]}],...c.to||l.to?[]:[{hole:o[o.length-1],stripped:_[_.length-1]}]],M=y=>g[y].hole===o[0]?d.from:d.to,v=g.map(({hole:y,stripped:b},S)=>M(S)?[b,new x(y.x,t.bottom?Ie-u:b.y,y.z)]:[b,new x(y.x,b.y,y.z),new x(y.x,m,y.z)]);for(const y of[l.from,l.to])(y==null?void 0:y.kind)==="screw"&&v.push([y.opening,y.opening.clone().addScaledVector(y.inward,_S)]);v.length&&i.add(f(v,u,s,8));for(const y of[l.from,l.to]){if((y==null?void 0:y.kind)!=="plug")continue;const b=y.pale?n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}):n.blackPlasticMaterial;i.add(n.box(y.across,Math.abs(y.top-y.base),y.deep,b,new x(y.at.x,(y.base+y.top)/2,y.at.z)))}return g.forEach(({hole:y},b)=>{if(M(b))i.add(n.ball(new x(y.x,y.y,y.z),a*1.15,n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22})));else{const S=e.toPx(y.x,y.z);n.solder(Math.round(S.x),Math.round(S.y))}}),i}const Ip=2.5,MS=6,ti=.64;function Dp(n,t=H){const e=({x:o,z:a})=>[Math.round(o/t*100),Math.round(a/t*100)],i=new Set(n.map(o=>e(o).join())),s=(o,a)=>i.has([o,a].join()),r=[];for(const o of[...n].sort((a,c)=>a.z-c.z||a.x-c.x)){const[a,c]=e(o);if(!s(a,c))continue;let l=1,d=1;for(;s(a+l*100,c);)l++;for(;Array.from({length:l},(h,u)=>s(a+u*100,c+d*100)).every(Boolean);)d++;for(let h=0;h<l;h++)for(let u=0;u<d;u++)i.delete([a+h*100,c+u*100].join());r.push({x:o.x+(l-1)*t/2,z:o.z+(d-1)*t/2,cols:l,rows:d})}return r}function Ca(n,t,e,i,s=i){const r=t.clone().sub(n).normalize(),o=new J(-r.y,r.x),a=[n.clone().addScaledVector(r,s)];for(let c=1;c<e;c++){const l=n.clone().lerp(t,c/e);a.push(l.clone().addScaledVector(r,-i),l.clone().addScaledVector(o,i),l.clone().addScaledVector(r,i))}return a.push(t.clone().addScaledVector(r,-s)),a}function eh(n,t,e,i=e,s=H){const r=n*s/2-.02,o=t*s/2-.02,[a,c]=n>=t?[n,1]:[1,t],l=[new J(r,o),new J(-r,o),new J(-r,-o),new J(r,-o)];return l.flatMap((d,h)=>Ca(d,l[(h+1)%4],h%2?c:a,e,i))}function xo(n,{x:t,z:e},i,s=At,r=n.goldPinMaterial){const o=ti/2;return n.solid(zt(X(ti,ti),[[s,o*.55],[s+.5,0],[i-.5,0],[i,o*.55]]),r,t,0,e)}function wc(n,t,{plastic:e=n.blackPlasticMaterial,height:i=Ip}={}){const s=new V;for(const{x:r,z:o,cols:a,rows:c}of Dp(t))s.add(n.solid(j(eh(a,c,.42),i,{chamfer:.12}),e,r,0,o));return s}function yS(n,t,e){const i=Array.from({length:t*e},(r,o)=>({x:o%e*H,z:Math.floor(o/e)*H})),s=wc(n,i);for(const r of i)s.add(xo(n,r,Ip+MS));return s}function Ot(n){var a;const t=(a=n.bodyOutline)!=null?a:n.pinOffsets,e=n.bodyOutline?0:H*.5,i=Math.min(...t.map(c=>c.dx*H))-e,s=Math.max(...t.map(c=>c.dx*H))+e,r=Math.min(...t.map(c=>c.dy*H))-e,o=Math.max(...t.map(c=>c.dy*H))+e;return{left:i,right:s,back:r,front:o,width:s-i,depth:o-r,centerX:(i+s)/2,centerZ:(r+o)/2}}function Ke(n,t,e,i,s=.6,r=.4,o=n.leadMaterial){const a=Math.min(s,r)*.32;return n.solid(zt(X(s,r),[[At,a],[At+.5,0],[i,0]]),o,t,0,e)}function We(n,t,e,i,s=.6,r=.4){for(const o of e)n.add(Ke(t,o.dx*H,o.dy*H,i,s,r))}function vn(n,t,e,i,s,r="#e2e8f0"){const o=Ii(t,e,i,r);o.rotation.x=-Math.PI/2,o.position.copy(s),n.add(o)}const SS="#a8946a",Pr=.05,wl=.64,ra="#eef1f4";class bS{constructor(t){this.ctx=t,t.lineJoin="round",t.lineCap="round"}track(t,...e){this.path(e,"rgba(255,255,255,0.13)",t)}fan(t,e,i,s,r,o=.26){if(!t.length)return;const a=new Set(t.map(f=>Math.round(f.x*10))).size>new Set(t.map(f=>Math.round(f.z*10))).size,c=t.map(f=>a?f.x:f.z),[l,d]=[Math.min(...c),Math.max(...c)],[h,u]=a?[s/2,r/2]:[r/2,s/2];for(const f of t){const p=d>l?(a?f.x:f.z)-(l+d)/2:0,_=(a?e:i)+p/Math.max(1,(d-l)/2)*h*.85,m=a?f.x:f.z,g=a?f.z:f.x,M=a?i+Math.sign(f.z-i)*u:e+Math.sign(f.x-e)*u,v=Math.min(Math.abs(_-m),Math.abs(M-g)),y=M-Math.sign(M-g)*(v+.4),b=[[m,g],[m,y],[_,y+Math.sign(M-g)*v],[_,M]];this.track(o,...b.map(([S,w])=>a?[S,w]:[w,S]))}}text(t,e,i,s,r,{turn:o=0,align:a="center",color:c=ra,weight:l="600"}={}){const{ctx:d}=this;d.save(),d.translate(e,i),d.rotate(o*Math.PI/180),d.fillStyle=bt(c),d.textAlign=a,d.textBaseline="middle",Ee(d,t,s,r,l),d.fillText(t,0,0),d.restore()}frame(t,e,i,s,r=0,o=.15){const{ctx:a}=this;a.save(),a.translate(t,e),a.rotate(r*Math.PI/180),a.strokeStyle=bt(ra),a.lineWidth=o,a.strokeRect(-i/2,-s/2,i,s),a.restore()}line(...t){this.path(t,bt(ra),.16)}disc(t,e,i,s=bt(ra)){this.ctx.fillStyle=s,this.ctx.beginPath(),this.ctx.arc(t,e,i,0,Math.PI*2),this.ctx.fill()}path(t,e,i){const{ctx:s}=this;s.strokeStyle=e,s.lineWidth=i,s.beginPath(),t.forEach(([r,o],a)=>a?s.lineTo(r,o):s.moveTo(r,o)),s.stroke()}}function Ec(n,{key:t,mask:e,outline:i,drills:s=[],thickness:r=Ha,print:o}){const a=new V,c=s.map(({x:y,z:b,r:S})=>Rt(y,b,S,0,360,24).slice(1)),l=n.paint(e,wl),d=j(i,Pr,{chamfer:0,holes:c});a.add(n.solid(j(i,r-2*Pr,{chamfer:0,holes:c,openTop:!0,openBottom:!0}),n.paint(SS,.7),0,Pr-r,0)),a.add(n.solid(d,l,0,-r,0)),a.add(n.solid(j(i,Pr,{chamfer:0,holes:c,openTop:!0,openBottom:!0}),l,0,-Pr,0));const h=i.map(y=>y.x),u=i.map(y=>y.y),[f,p]=[Math.min(...h),Math.min(...u)],_=Math.max(...h)-f,m=Math.max(...u)-p,g=Math.min(48,1800/Math.max(_,m)),M=(y,b,S)=>{y.fillStyle=bt(e),y.fillRect(0,0,b,S),y.scale(b/_,S/m),y.translate(-f,-p),y.font=`600 1px ${tn}`,o==null||o(new bS(y))},v=t?n.printed(`pcb:${t}`,_*g,m*g,M,{roughness:wl}):new Ne({map:Mn(_*g,m*g,M),roughness:wl,envMapIntensity:.75});a.add(n.solid(cn(i,c),v));for(const{x:y,z:b,r:S,ring:w}of s){if(!w)continue;const A=n.metal("gold",.34);a.add(n.solid(cn(ae(S+w,24),[ae(S,24)]),A,y,.02,b)),a.add(n.solid(Et([[S,0],[S,-r]],{segments:24}),A,y,0,b))}return a}const hn="#1f2225",wS="#b4bbc2";function oa(n,t,e){const i=Math.min(.18,t*.2);return Wt([[new x(-.15,t,0),e],[new x(n*.3,t,0),e],[new x(n*.5,i/2+.02,0),e],[new x(n,i/2+.02,0),e]],i,new x(0,0,1),0)}const Cr=(n,t,e)=>j(n,t,e).rotateX(-Math.PI/2).translate(0,0,t);class ur{constructor(t,e){re(this,"marks",[]);re(this,"markSize",(t,e)=>[e*.78,Math.min(t*.32,1.5)]);this.kit=t,this.group=e}at(t,e,i=0,s=0){const r=new V;return r.position.set(t,s,e),r.rotation.y=-i*Math.PI/180,this.group.add(r),r}below(t){const e=new V;return e.rotation.z=Math.PI,e.position.y=-t,this.group.add(e),new ur(this.kit,e)}mark(t,e,i,s,r,o,{turn:a=0,color:c=wS}={}){this.marks.push({text:t,x:e,y:s,z:i,width:r,height:o,turn:a,color:c})}finish(t){if(!this.marks.length)return;const e=.1,i=Math.max(...this.marks.map(u=>u.width)),s=[],r=this.marks.reduce((u,f)=>(s.push(u),u+f.height+e),0),o=Math.min(56,2e3/Math.max(i,r)),a=this.kit.printed(`marks:${t}`,i*o,r*o,(u,f,p)=>{u.scale(f/i,p/r),u.textAlign="center",u.textBaseline="middle",this.marks.forEach((_,m)=>{u.fillStyle=bt(_.color),Ee(u,_.text,_.width*.96,_.height*.9),u.fillText(_.text,_.width/2,s[m]+_.height*.53)})},{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,roughness:.7}),c=[],l=[],d=[];this.marks.forEach((u,f)=>{const p=u.turn*Math.PI/180,[_,m]=[Math.cos(p),Math.sin(p)];for(const[g,M]of[[0,0],[1,0],[1,1],[0,1]]){const[v,y]=[(g-.5)*u.width,(M-.5)*u.height];c.push(u.x+v*_-y*m,u.y+.015,u.z+v*m+y*_),l.push(g*u.width/i,1-(s[f]+M*u.height)/r)}d.push(...[0,2,1,0,3,2].map(g=>f*4+g))});const h=new oe;h.setAttribute("position",new Bt(c,3)),h.setAttribute("normal",new Bt(c.map((u,f)=>f%3===1?1:0),3)),h.setAttribute("uv",new Bt(l,2)),h.setIndex(d),this.group.add(this.kit.solid(h,a))}twoEnded(t,e,i,[s,r,o],a){const c=this.at(t,e,i),l=s*.2;c.add(this.kit.box(s-2*l,o,r,a,new x(0,o/2,0),0));for(const d of[-1,1])c.add(this.kit.box(l,o+.05,r+.05,this.kit.metal("tin"),new x(d*(s-l)/2,o/2+.025,0),.05));return c}resistor(t,e,i=0,s=1.6){this.twoEnded(t,e,i,[s,s*.52,.42],this.kit.paint("#e4e2da",.6)).add(this.kit.box(s*.6,.05,s*.47,this.kit.paint(hn,.6),new x(0,.445,0),0))}capacitor(t,e,i=0,s=1.6){this.twoEnded(t,e,i,[s,s*.52,s*.45],this.kit.paint("#a97c4c",.5))}small(t,e,...i){i.forEach(([s,r],o)=>t[o%t.length]==="r"?this.resistor(s,r,e):this.capacitor(s,r,e))}led(t,e,i,s=0){this.twoEnded(t,e,s,[1.7,.85,.3],this.kit.paint("#e9e6da",.5)).add(this.kit.box(.95,.4,.8,this.kit.standard(`pcb-led:${i}`,{color:i,roughness:.25,emissive:i,emissiveIntensity:.35}),new x(0,.48,0),.1))}colorLed(t,e){const{kit:i}=this,s=this.at(t,e);s.add(i.solid(j(X(5,5,.2),1.5,{chamfer:.08,holes:[ae(1.95,24)]}),i.paint("#eceae2",.5))),s.add(i.solid(St(1.95,1.15,{chamfer:0,segments:24}),i.paint("#e8d9a0",.25)));for(const r of[-1,1])for(const o of[-1,1])s.add(i.box(.5,.3,1,i.metal("tin"),new x(r*2.45,.15,o*1.6),0))}diode(t,e,i=0,[s,r,o]=[4.3,2.6,2.1]){const a=this.at(t,e,i);a.add(this.kit.solid(j(X(s,r),o,{chamfer:.2}),this.kit.paint(hn,.6))),a.add(this.kit.box(s*.12,.03,r-.45,this.kit.paint("#c9ccd0",.6),new x(s*.32,o+.01,0),0));for(const c of[-1,1])a.add(this.kit.box(.5,o*.45,r*.6,this.kit.metal("tin"),new x(c*(s/2+.05),o*.225,0),.05))}chip(t,e,{size:[i,s],height:r=1.45,legs:o,pitch:a,four:c=!1,reach:l=1,legWidth:d=.4,turn:h=0,mark:u}){const{kit:f}=this,p=this.at(t,e,h),_=r*.5;p.add(f.solid(zt(X(i,s),[[.08,.1],[_,0],[r-.08,.08],[r,.16]]),f.paint(hn,.6)));const m=oa(l,_,d);for(const g of c?[0,1,2,3]:[0,2]){const M=new V;M.rotation.y=g*Math.PI/2;for(let v=0;v<o;v++)M.add(f.solid(m,f.metal("tin"),(g%2?s:i)/2,0,(v-(o-1)/2)*a));p.add(M)}this.pinOne(t,e,h,i,s,r),u&&this.mark(u,t,e,r,...this.markSize(i,s),{turn:c?h:h-90})}flatChip(t,e,i,{pads:s=6,height:r=.85,turn:o=0,mark:a}={}){const{kit:c}=this,l=this.at(t,e,o);l.add(c.box(i,r,i,c.paint(hn,.6),new x(0,r/2+.03,0),.05));const d=i*.84/s;for(const h of[0,1,2,3]){const u=new V;u.rotation.y=h*Math.PI/2;for(let f=0;f<s;f++)u.add(c.box(.3,.12,d*.5,c.metal("tin"),new x(i/2-.05,.08,(f-(s-1)/2)*d),0));l.add(u)}this.pinOne(t,e,o,i,i,r+.03),a&&this.mark(a,t,e,r+.03,i*.8,i*.26,{turn:o})}pinOne(t,e,i,s,r,o){const a=i*Math.PI/180,c=Math.min(.75,s*.16),[l,d]=[-s/2+c,-r/2+c];this.mark("\u25CF",t+l*Math.cos(a)-d*Math.sin(a),e+l*Math.sin(a)+d*Math.cos(a),o,c,c,{color:"#7d858d"})}sot(t,e,i=0,s=[2,1],[r,o,a]=[1.4,2.9,1.05]){const{kit:c}=this,l=this.at(t,e,i);l.add(c.solid(j(X(r,o),a,{chamfer:.12}),c.paint(hn,.6)));const d=oa(.6,a*.5,.42);s.forEach((h,u)=>{const f=new V;f.rotation.y=u?0:Math.PI;for(let p=0;p<h;p++)f.add(c.solid(d,c.metal("tin"),r/2,0,h>1?(p/(h-1)-.5)*1.9:0));l.add(f)})}regulator(t,e,i=0,{mark:s,size:[r,o,a]=[3.5,6.5,1.65],legs:c=3}={}){const{kit:l}=this,d=this.at(t,e,i),h=a*.5,u=.6+a*.6,f=o*.71/(c-1);d.add(l.solid(zt(X(r,o),[[.05,.1],[h,0],[a-.15,.1],[a,.25]]),l.paint(hn,.6)));const[p,_]=[oa(u,h,Math.min(.9,f*.42)),oa(u,h,o*.52)];for(let g=0;g<c;g++)d.add(l.solid(p,l.metal("tin"),r/2,0,(g-(c-1)/2)*f));const m=l.solid(_,l.metal("tin"),-r/2,0,0);m.rotation.y=Math.PI,d.add(m),s&&this.mark(s,t,e,a,o*.8,Math.min(1.7,r*.34),{turn:i+90})}sensor(t,e,[i,s,r],o=0){const a=this.at(t,e,o);a.add(this.kit.box(i,.25,s,this.kit.paint("#2c5b46",.5),new x(0,.125,0),0)),a.add(this.kit.solid(j(X(i-.12,s-.12,.2,{steps:2}),r-.25,{chamfer:.08,base:0,holes:[Rt(i*.22,-s*.2,.2,0,360,12).slice(1)]}),this.kit.metal("nickel"),0,.25,0)),a.add(this.kit.box(.5,.05,.5,this.kit.paint("#0b0c0e",.8),new x(i*.22,r-.3,-s*.2),0))}shield(t,e,i,s,r,o=[],a="#4b5057"){const{kit:c}=this,l=this.at(t,e),d=c.metal("nickel",.34);l.add(c.solid(j(X(i,s,.4),r,{chamfer:.28,base:0}),d)),l.add(c.solid(j(X(i+.24,s+.24,.45),r*.42,{chamfer:.08,base:0}),d));const h=Et([[.32,0],[.24,.08],[0,.12]],{segments:10});for(const f of[0,1,2,3]){const p=f%2?i:s,_=(f%2?s:i)/2,m=new V;m.rotation.y=f*Math.PI/2;for(const g of[-.28,.28]){const M=c.solid(h,d,_,r*.68,p*g);M.rotation.z=-Math.PI/2,m.add(M)}l.add(m)}const u=Math.min(1.7,s*.62/Math.max(1,o.length));o.forEach((f,p)=>this.mark(f,t,e+(p-(o.length-1)/2)*u*1.15,r,i*.78,u*(p?.72:1),{color:a}))}crystal(t,e,i=0,[s,r]=[3.2,2.5]){const o=this.at(t,e,i);o.add(this.kit.box(s,.35,r,this.kit.paint("#d8d2c4",.6),new x(0,.175,0),0)),o.add(this.kit.solid(j(X(s-.3,r-.3,.25),.4,{chamfer:.1,base:0}),this.kit.metal("nickel"),0,.33,0))}canCrystal(t,e,i=0,s,[r,o,a]=[11,4.4,3.4]){const c=this.at(t,e,i),l=(d,h)=>X(d,h,h/2,{steps:7});c.add(this.kit.solid(j(X(r+.4,o+.4,.6),.5,{chamfer:.08}),this.kit.paint(hn,.6))),c.add(this.kit.solid(j(l(r,o),.4,{chamfer:.1}),this.kit.metal("nickel"),0,.45,0)),c.add(this.kit.solid(j(l(r-.8,o-.8),a-.8,{chamfer:.35,base:0}),this.kit.metal("nickel"),0,.8,0)),s&&this.mark(s,t,e,a,r*.62,o*.42,{turn:i,color:"#454a50"})}coil(t,e,i,s,r){const{kit:o}=this,a=this.at(t,e),c=i*.36,l=o.paint("#3b3f45",.7);a.add(o.solid(j(X(i,i,i*.14,{steps:1}),s,{chamfer:.2,holes:[ae(i*.43,28)]}),l)),a.add(o.solid(St(i*.43,s-.5,{chamfer:0,segments:28}),o.metal("copper",.4))),a.add(o.solid(St(c,s,{chamfer:.15,base:0,segments:28}),l)),r&&this.mark(r,t,e,s,c*1.5,c*.8,{color:"#d6dade"})}capacitorCan(t,e,i,s,r,o=0){const{kit:a}=this,c=this.at(t,e,o),l=i/2,d=l+.25,h=d*.45,u=Ct([d,d],[-d+h,d],[-d,d-h],[-d,-d+h],[-d+h,-d],[d,-d]);c.add(a.solid(j(u,1.1,{chamfer:.12}),a.paint(hn,.6)));const f=a.metal("aluminium",.34);c.add(a.solid(Et([[l-.05,.9],[l,1.2],[l,1.7],[l-.22,1.95],[l-.22,2.1],[l,2.35],[l,s-.45],[l-.13,s-.13],[l-.45,s],[0,s]],{segments:30,crease:28}),f));const p=Rt(0,0,l-.42,-52,52,12);c.add(a.solid(j(p,.03,{chamfer:0}),a.paint("#24272b",.6),0,s,0));const _=o*Math.PI/180;r&&this.mark(r,t-l*.28*Math.cos(_),e-l*.28*Math.sin(_),s,l*1.1,l*.5,{color:"#33383d"})}button(t,e,i=0,{size:[s,r]=[6,3.5],height:o=2.4,color:a="#1f2225"}={}){const{kit:c}=this,l=this.at(t,e,i),d=o*.62;l.add(c.solid(j(X(s*.94,r,.2),d,{chamfer:.1}),c.metal("nickel"))),l.add(c.solid(j(X(s*.42,r*.44,r*.2),o-d+.1,{chamfer:.14,base:0}),c.paint(a,.5),0,d-.1,0));for(const h of[-1,1])l.add(c.box(.8,.12,r*.4,c.metal("tin"),new x(h*s*.5,.08,0),0))}trimmer(t,e,i=0,[s,r,o]=[9.5,4.9,10]){const{kit:a}=this,c=this.at(t,e,i),l=a.paint("#1f56b3",.42);c.add(a.solid(j(X(s,r,.25),o,{chamfer:.2}),l));const d=a.metal("brass"),h=-s/2+1.7;c.add(a.solid(we(1.45,1.15,.35,{segments:20}),l,h,o-.05,0));for(const u of[0,Math.PI]){const f=a.solid(j(Rt(0,0,1.05,8,172,10),.45,{chamfer:.08,base:0}),d,h,o,0);f.rotation.y=u+.6,c.add(f)}c.add(a.solid(St(1.05,.2,{chamfer:0,segments:20}),d,h,o,0))}smallTrimmer(t,e,i,s,r=25){const{kit:o}=this;this.at(t,e).add(o.solid(j(X(i,i,i*.12),s*.5,{chamfer:.08}),o.paint("#e6e2d6",.5)));const c=this.at(t,e,r,s*.5),[l,d]=[i*.07,i*.27],h=Ct([l,d],[-l,d],[-l,l],[-d,l],[-d,-l],[-l,-l],[-l,-d],[l,-d],[l,-l],[d,-l],[d,l],[l,l]),u=o.metal("nickel");c.add(o.solid(St(i*.42,s*.15,{chamfer:0,segments:24}),u)),c.add(o.solid(j(ae(i*.42,24),s*.35,{chamfer:.08,base:0,holes:[h]}),u,0,s*.15,0))}shell(t,e,i,s,r=0){const{kit:o}=this,a=o.metal("nickel",.26),c=Ai(e,s);t.add(o.solid(Cr(e,i,{chamfer:.05,holes:[c]}),a)),t.add(o.solid(Cr(Ai(e,s*.5),.2,{chamfer:0}).translate(0,0,i-.3),a)),r&&t.add(o.solid(Cr(Ai(e,-r),.3,{chamfer:.06,holes:[c]}),a)),t.add(o.solid(Cr(Ai(e,s*.9),i*.45,{chamfer:0}).translate(0,0,i*.52),o.paint(hn,.6)))}tongue(t,[e,i,s],r,o,a,c=!1){const{kit:l}=this;t.add(l.box(e,i,s,l.paint(hn,.6),new x(0,r,o+s/2),.05));const d=e*.86/a;for(let h=0;h<a;h++)for(const u of c?[-1,1]:[-1])t.add(l.box(d*.55,.05,s*.8,l.metal("gold"),new x((h-(a-1)/2)*d,r+u*i/2,o+s*.5),0))}usb(t,e,i,s=0){const r=this.at(e,i,s),[o,a,c]={micro:[2.6,1,1.9],mini:[3.85,1.6,3.4],c:[3.23,1.6,2.2]}[t];for(const l of[-1,1])r.add(this.kit.box(1.2,.03,c,this.kit.paint("#2b2e32",.6),new x(l*1.75,o+.01,a+c/2),0)),r.add(this.kit.box(.75,.08,c-.35,this.kit.metal("nickel",.26),new x(l*1.75,o+.02,a+c/2+.17),0));if(t==="micro"){const l=ls(Ct([3.7,2.6],[-3.7,2.6],[-3.7,1.35],[-2.85,.05],[2.85,.05],[3.7,1.35]),.35,3);this.shell(r,l,5,.25,.14),this.tongue(r,[4.2,.6,2.4],1.75,.5,5)}else if(t==="mini"){const l=ls(Ct([3.8,3.85],[-3.8,3.85],[-3.8,1.9],[-3.1,1.2],[-3.1,.05],[3.1,.05],[3.1,1.2],[3.8,1.9]),.35,3);this.shell(r,l,9,.3),this.tongue(r,[4.4,1,4.4],2.35,.6,5)}else{const l=X(8.94,3.2,1.6,{z:1.63,steps:7});this.shell(r,l,7.3,.28),this.tongue(r,[6.6,.7,3.4],1.63,.5,8,!0)}}cardSocket(t,e,[i,s,r],{turn:o=0,contacts:a=8,mark:c}={}){const{kit:l}=this,d=this.at(t,e,o),h=l.metal("nickel",.3),u=l.paint(hn,.6),[f,p]=[i/2,s/2],_=Math.min(3.2,f*.5),m=X(i-2.2,r*.5,0,{z:r*.55});d.add(l.solid(Cr(X(i-.5,r-.25,0,{z:(r-.25)/2}),s-.4,{chamfer:0,holes:[m]}),u,0,0,-p+.2)),d.add(l.box(i-2.3,r*.5,.4,u,new x(0,r*.55,p-.6),0)),d.add(l.box(i-2.3,.1,s*.62,l.paint("#33373c",.6),new x(0,r*.32,p*.3),0));const g=[...Ct([f,p],[-f,p],[-f,-p]),...Rt(0,-p,_,180,0,12),...Ct([f,-p])],M=[-1,1].map(v=>X(i*.16,s*.2,0,{x:v*i*.3,z:s*.08}));d.add(l.solid(j(g,.22,{chamfer:.04,holes:M}),h,0,r-.22,0));for(const v of[-1,1]){d.add(l.box(.2,r-.1,s*.94,h,new x(v*(f-.1),(r-.1)/2,0),0)),d.add(l.box(i*.09,.12,s*.17,h,new x(v*i*.3,r-.2,s*.08),0));for(const y of[-1,1])d.add(l.box(1,.14,1.3,l.metal("tin"),new x(v*(f+.3),.08,y*p*.72),0))}for(let v=0;v<a;v++)d.add(l.box(.5,.16,1.1,l.metal("tin"),new x((v-(a-1)/2)*i*.092,.09,p+.35),0));if(c){const v=o*Math.PI/180,y=p*.62;this.mark(c,t-Math.sin(v)*y,e+Math.cos(v)*y,r,i*.62,Math.min(2.2,s*.17),{turn:o,color:"#50565d"})}}aerialSocket(t,e){const{kit:i}=this,s=this.at(t,e);s.add(i.box(2.6,.35,2.6,i.paint("#e6e0d0",.5),new x(0,.175,0),0));for(const r of[-1,1])s.add(i.box(.6,.2,2.4,i.metal("gold"),new x(r*1.35,.1,0),0));s.add(i.solid(we(1,.78,.9,{segments:20}),i.metal("gold"),0,.33,0)),s.add(i.solid(St(.22,.7,{segments:10}),i.metal("gold"),0,.33,0))}header(t,e,i,s,{turn:r=0,above:o=6,color:a}={}){const{kit:c}=this,l=this.at(t,e,r),d=Array.from({length:i*s},(h,u)=>({x:(u%i-(i-1)/2)*H,z:(Math.floor(u/i)-(s-1)/2)*H}));l.add(wc(c,d,{plastic:a?c.paint(a,.5):void 0}));for(const h of d)l.add(xo(c,h,2.5+o,-2.4,c.metal("gold")))}jumper(t,e,i,s=0){const r=this.at(t,e,s,2.6);r.add(this.kit.solid(j(X(2.4,5,.3,{steps:1}),5.6,{chamfer:.25}),this.kit.paint(i,.45))),r.add(this.kit.box(1.5,.1,3.8,this.kit.paint(hn,.7),new x(0,5.58,0),0))}antenna(t,e,i,s,r,o=!1,a=0){const[c,l]=o?[s,i]:[i,s],d=Math.min(.55,c/r*.5),h=this.kit.metal("gold",.36),u=(f,p,_,m)=>{const[g,M,v,y]=o?[p,f,m,_]:[f,p,_,m];this.group.add(this.kit.solid(_o(v,.05,y,0),h,t+g,a+.025,e+M))};for(let f=0;f<r;f++){const p=-c/2+f*c/(r-1);u(p,0,d,l),f<r-1&&u(p+c/(r-1)/2,(f%2?-1:1)*(l-d)/2,c/(r-1)+d,d)}}daughter(t,e,[i,s],{key:r,mask:o="#15171a",turn:a=0,pads:c=0,clear:l=0},d){const{kit:h}=this,u=.8,f=this.at(t,e,a,u);f.add(Ec(h,{key:`on:${r}`,mask:o,outline:X(i,s,.3,{steps:2}),thickness:u}));const p=s-l-1.6;for(let m=0;m<c;m++)for(const g of[-1,1])f.add(h.box(1,u+.06,p/c*.55,h.metal("gold",.36),new x(g*(i/2-.45),-u/2,-s/2+l+.8+p*(m+.5)/c),0));const _=new ur(h,f);d(_),_.finish(`on:${r}`)}radio(t,e,i,{antenna:s=5.5,can:[r,o,a=2.2],marks:c=[],...l}){const[d,h]=i;this.daughter(t,e,i,{...l,clear:s},u=>{u.shield(0,s/2+(h-s-o)*.12,r,o,a,c),u.antenna(0,-h/2+s*.5,d*.8,s*.62,Math.round(d/1.7))})}}const ES="#1f2937",TS=1.1,El=1.2,Xr=1.05,Qa=P0+Ha;function nh(n,t,e,{top:i=Qa+TS,bend:s=0}={}){const r=e?new V:wc(n,t,{height:P0});for(const o of t){const a=(c,l=0)=>new x(o.x,c,o.z+l);e?r.add(n.lead([a(At),a(i),...s?[a(i,s)]:[]])):s?r.add(n.solid(Wt([[a(At),ti*.5],[a(At+.5),ti],[a(i),ti],[a(i,s-Math.sign(s)*.5),ti],[a(i,s),ti*.5]],ti,new x(1,0,0),.6),n.goldPinMaterial)):r.add(xo(n,o,i))}return r}function ih(n,t){const e=new V,i=Et([[.88,0],[.64,.16],[.47,.5],[.34,.68],[0,.68]],{segments:12,crease:60});for(const{x:s,z:r}of t)e.add(n.solid(i,n.metal("solder"),s,0,r));return e}function sh(n,t){for(const{x:e,z:i}of t)n.disc(e,i,1,"#b98f3c")}const Sd=(n,t,e,i)=>({left:n-e/2,right:n+e/2,top:t-i/2,bottom:t+i/2}),AS=(n,t)=>n.left<t.right&&n.right>t.left&&n.top<t.bottom&&n.bottom>t.top,Up=({x:n,z:t})=>Sd(n,t,2.1,2.1);function RS(n,{x:t,z:e},[i,s],r,o,a){const c=r.map(h=>i?[(h.x-t)*i,h.z-e]:[(h.z-e)*s,h.x-t]).filter(([h,u])=>h>.1&&Math.abs(u)<1.5).map(([h])=>h/2),l=Math.min(i?o/2-t*i:a/2-e*s,...c)-El;if(i){const h=t+i*El,u=Math.min(2.7,l-.1);return u<1.2?[]:[{text:n,at:[h,e],align:i>0?"left":"right",...Sd(h+i*u/2,e,u,Xr)}]}const d=e+s*(El+Xr/2);return l<Xr-.05?[]:[{text:n,at:[t,d],align:"center",...Sd(t,d,2.3,Xr)}]}function Np(n,t){const{width:e,depth:i}=Ot(n),s=t.map(Up),r=[];return t.forEach((o,a)=>{var f,p,_,m;const c=(f=n.pinLabels)==null?void 0:f[a];if(!c)return;const{dx:l,dy:d}=(m=(_=(p=n.pinLabelOffsets)==null?void 0:p[a])!=null?_:n.pinLabelOffset)!=null?m:{dx:0,dy:0},h=[[-Math.sign(o.x)||1,0],[0,-Math.sign(o.z)||1]];e/2-Math.abs(o.x)>i/2-Math.abs(o.z)&&h.reverse(),(l||d)&&h.unshift(Math.abs(l)>Math.abs(d)?[Math.sign(l),0]:[0,Math.sign(d)]);const u=h.flatMap(g=>RS(c,o,g,t,e,i)).find(g=>![...s,...r].some(M=>AS(M,g)));u&&r.push(u)}),r}const Op=n=>{const{centerX:t,centerZ:e}=Ot(n);return n.pinOffsets.map(({dx:i,dy:s})=>({x:i*H-t,z:s*H-e}))};function Fp(n,t,e,{key:i,wireLegs:s,upright:r}){var g,M,v;const{centerX:o,centerZ:a,width:c,depth:l}=Ot(t),{overhang:d=0}=e,h=t.pinOffsets.map(({dx:y,dy:b})=>({x:y*H,z:b*H})),u=nh(n,h,s,r?{top:r.bendHeightMm,bend:r.direction*C0}:{}),f=Op(t),p=new V;p.position.set(o,Qa,a),p.add(ih(n,f),Ec(n,{key:i&&[i,...(g=t.pinLabels)!=null?g:[]].join("|"),mask:(M=t.bodyColor)!=null?M:ES,drills:e.drills,outline:X(c,l-d,.5,{z:d/2,steps:2}),print:y=>{var b;if(sh(y,f),(b=e.print)==null||b.call(e,y),!e.unnamed)for(const{text:S,at:[w,A],left:E,right:T,align:L}of Np(t,f))y.text(S,w,A,T-E,Xr,{align:L})}}));const _=new ur(n,p);if((v=e.parts)==null||v.call(e,_),_.finish(i!=null?i:"module"),!r)return u.add(p);const m=new V().add(p);return m.rotation.x=r.direction*Math.PI/2,m.position.set(0,r.bendHeightMm,r.direction*(ed-Qa)),u.add(m)}function gf(n,t,e,i){const s=(a,c)=>Math.min(2.4,c*.5,a*.85/(i.length*.6));let r={x:0,z:0,width:0,depth:0,size:0,turned:!1},o=0;for(const a of new Set([-e/2,...n.map(c=>c.bottom)]))for(const c of new Set([e/2,...n.map(l=>l.top)])){const l=n.filter(h=>h.top<c&&h.bottom>a).sort((h,u)=>h.left-u.left);let d=-t/2;for(const h of[...l,{left:t/2,right:t/2}]){const[u,f]=[h.left-d,c-a];for(const p of[!1,!0]){const _=p?s(f,u):s(u,f),m=_*(p?.75:1)+u*f*1e-5;_>0&&m>o&&(o=m,r={x:(d+h.left)/2,z:(a+c)/2,width:u,depth:f,size:_,turned:p})}d=Math.max(d,h.right)}}return r}function PS(n,t,e){const{width:i,depth:s}=Ot(t),r=Op(t),o=r.map(Up),a=gf([...o,...Np(t,r)],i,s,t.name),c=gf(o,i,s,t.name),l=a.size<Math.min(1,c.size*.75),d=l?c:a;return Fp(n,t,{unnamed:l,print:h=>{const{x:u,z:f,width:p,depth:_,size:m,turned:g}=d;m<.6||(Math.min(p,_)>4&&h.frame(u,f,p-1.2,_-1.2,0,.12),h.text(t.name,u,f,(g?_:p)*.85,m,{turn:g?-90:0,weight:"700"}))}},{wireLegs:e})}const{side:CS,end:zp,socketEnd:_f,proud:Ve}=fg,aa=(n,t,e=2)=>Array.from({length:n},(i,s)=>({x:(s-(n-1)/2)*e,z:t,r:.45,ring:.36})),{red:qi,green:Mi,blue:Tl,amber:$i}=mg,xf=(n,t,e=24)=>n.radio(0,t,[16,e],{key:`esp12:${e}`,mask:"#15304f",antenna:6.4,can:[12.2,e-9.4],marks:["ESP8266","ESP-12","2.4 GHz"],pads:8}),Al=(n,t,e,i,s)=>n.radio(0,t,[e,25],{key:`${i}:${e}`,antenna:6,can:[e-2,16.6,2.6],marks:[i,...s],pads:12}),LS={"arduino-nano":{mask:"#174f86",name:[11.4,1.5],parts(n,t){n.usb("mini",0,-t-Ve),n.chip(0,-4.4,{size:[6.2,6.2],height:1.1,legs:8,pitch:.62,four:!0,reach:.85,legWidth:.32,turn:45,mark:"328P"}),n.small("rcr",0,[-2.9,-10.6],[0,-10.6],[2.9,-10.6]),n.small("cr",90,[-3.5,-8],[3.5,-8]),n.crystal(-2.8,.9,0,[3.2,1.6]),n.capacitor(2.9,.9),n.button(0,4.4,0,{color:"#e9e7df"}),[$i,$i,qi,Mi].forEach((e,i)=>n.led((i-1.5)*2.1,8.4,e,90)),n.header(0,15.9,3,2)}},"arduino-nano-33":{mask:"#0d6079",name:[4.6,1.5],parts(n,t){n.usb("micro",0,-t-Ve),n.led(-3.4,-13.6,Mi,90),n.led(3.4,-13.6,$i,90),n.button(0,-11.4,0,{size:[4.4,3],height:1.8,color:"#e9e7df"}),n.flatChip(0,-5,6.6,{pads:8,mark:"SAMD21"}),n.small("rcrc",90,[-3.2,.6],[-1.1,.6],[1.1,.6],[3.2,.6]),n.flatChip(-2.3,2.6,2.4,{pads:3}),n.crystal(2.2,2.6),n.radio(0,t-7,[8,13.4],{key:"nina",antenna:3.6,can:[7.2,8.6,1.9],marks:["NINA","W102"],turn:180})}},"arduino-micro":{mask:"#0d6f78",name:[8.6,1.5],parts(n,t){n.usb("micro",0,-t-Ve),[$i,$i,Mi].forEach((e,i)=>n.led((i-1)*2.3,-15.4,e,90)),n.regulator(0,-10.6,90),n.flatChip(0,-2.6,6.8,{pads:11,mark:"32U4"}),n.small("crc",90,[-3.4,2.6],[0,2.6],[3.4,2.6]),n.crystal(0,5.4,0,[3.2,2.5]),n.button(0,12.2,0,{size:[5,3],height:1.9,color:"#e9e7df"}),n.header(0,18,3,2)}},"arduino-pro-micro":{mask:"#a82c28",name:[8.2,1.5],parts(n,t){n.usb("micro",0,-t-Ve),n.small("crc",90,[-3.2,-9.6],[0,-9.6],[3.2,-9.6]),n.flatChip(0,-2.6,6,{pads:11,turn:45,mark:"32U4"}),n.crystal(0,4.4,0,[3.2,2.5]),n.small("cc",90,[-3.2,4.4],[3.2,4.4]),n.sot(-2.6,12.2,90),n.led(.6,12.2,Mi,90),n.led(3,12.2,qi,90)}},"stm32-blue-pill":{mask:"#17508f",name:[19.6,1.6],drills:n=>aa(4,n-1.6),parts(n,t){n.usb("micro",0,-t-Ve),n.header(0,-17.6,3,2);for(const e of[-18.87,-16.33])n.jumper(-1.27,e,"#e2b51f",90);n.button(0,-12.4,0,{size:[4.4,3],height:1.8,color:"#e9e7df"}),n.chip(0,-4,{size:[6.2,6.2],height:1.2,legs:12,pitch:.44,four:!0,reach:.85,legWidth:.22,turn:45,mark:"STM32"}),n.small("cc",90,[-3.5,-7.8],[3.5,-7.8]),n.canCrystal(0,3.6,0,"8.000",[8,3.4,2.4]),n.crystal(-2.4,7.8,0,[3.2,1.5]),n.sot(2.4,8,90),n.small("rcr",90,[-3,11.4],[0,11.4],[3,11.4]),n.led(-2.2,15.6,qi),n.led(2.2,15.6,Mi)}},"stm32-black-pill":{mask:"#17191c",name:[17.4,1.6],nameRoom:1.9,drills:n=>aa(4,n-1.6),parts(n,t){n.usb("c",0,-t-Ve);for(const e of[-2.8,0,2.8])n.button(e,-16.2,90,{size:[3.8,2.4],height:1.7,color:e?"#1f2225":"#e9e7df"});n.small("rrr",90,[-2.8,-12.4],[0,-12.4],[2.8,-12.4]),n.flatChip(0,-4.4,6,{pads:12,turn:45,mark:"F411"}),n.crystal(-2.4,2.6),n.crystal(2.4,2.6,0,[3.2,1.5]),n.small("ccrc",90,[-3.3,6.6],[-1.1,6.6],[1.1,6.6],[3.3,6.6]),n.sot(-2.4,11,90),n.led(2.4,11,Tl)}},"teensy-40":{mask:"#17633f",name:[8.6,1.6],drills:n=>aa(5,n-zp,1.75),parts(n,t){n.usb("micro",0,-t-Ve),n.led(-3.3,-12,$i,90),n.small("cr",90,[-1.1,-12],[1.1,-12]),n.led(3.3,-12,qi,90),n.flatChip(0,-4.8,8.4,{pads:0,height:1.1,mark:"RT1062"}),n.small("cccc",90,[-3.3,1.5],[-1.1,1.5],[1.1,1.5],[3.3,1.5]),n.chip(-.6,5,{size:[3.4,3.8],height:1.3,legs:4,pitch:.9,reach:.8,turn:90}),n.crystal(3,5.2,90,[3,1.8]),n.button(0,12.6,0,{size:[5,3],height:1.9,color:"#e9e7df"})}},"seeed-xiao":{mask:"#17191c",name:[8.6,1.3],nameRoom:1.9,parts(n,t){n.usb("c",0,-t-Ve),n.led(-2.4,-2.6,Mi),n.led(2.4,-2.6,Tl),n.shield(0,2.6,7.6,8.6,1.5,["XIAO","Seeed"])}},"raspberry-pi-pico":{mask:"#17693f",name:[15.2,1.7],drills:n=>[...aa(3,n-1.6,1.9),...[-1,1].flatMap(t=>[-1,1].map(e=>({x:t*4.9,z:e*(n-1.6),r:.75,ring:.3})))],print:n=>n.frame(0,1.2,9.4,9.4,0,.12),parts(n,t){n.usb("micro",0,-t-Ve),n.led(-4.4,-18.4,Mi,90),n.button(-1.6,-15.2,0,{size:[4.4,3.4],height:2,color:"#f0eee6"}),n.flatChip(3.6,-13.4,2.6,{pads:5}),n.coil(3.6,-17.4,2.6,1.3),n.chip(-.6,-8.8,{size:[3.9,4.9],height:1.4,legs:4,pitch:1.27,turn:90}),n.small("cc",90,[4.4,-9.4],[4.4,-6.6]),n.flatChip(0,1.2,7,{pads:14,mark:"RP2040"}),n.small("cccc",90,[-3.4,-4.6],[-1.2,-4.6],[1.2,-4.6],[3.4,-4.6]),n.crystal(0,8.2),n.small("rcr",90,[-3.6,8.2],[3.2,8.2],[0,11.6])}},"nodemcu-amica":{mask:"#17191c",name:[5.7,1.6],nameRoom:2,parts(n,t){xf(n,-t+12),n.regulator(-4.4,10.8,0,{size:[3,5,1.6]}),n.flatChip(4.2,10.4,4.6,{pads:7,mark:"CP2102"}),n.small("rcrc",90,[.2,9.2],[.2,12],[7.6,9.2],[7.6,12]);for(const e of[-1,1])n.button(e*5.9,16.2,90,{size:[4,3],height:1.8});n.usb("micro",0,t+Ve,180)}},"nodemcu-lolin-v3":{mask:"#17191c",name:[5.6,1.6],parts(n,t){xf(n,-t+12),n.regulator(-7.4,11.8,0,{size:[3,5,1.6]}),n.chip(2.8,10.9,{size:[3.9,9.9],height:1.6,legs:8,pitch:1.27,turn:90,mark:"CH340G"}),n.small("rcrcrc",90,[-9.4,-12],[-9.4,-8],[-9.4,-4],[9.4,-12],[9.4,-8],[9.4,-4]);for(const e of[-1,1])n.button(e*7.6,17.4,0,{size:[4.6,3.2],height:1.8});n.usb("micro",0,t+Ve,180)}},"esp32-s3-devkitc":{mask:"#17191c",name:[2.6,1.6],nameRoom:1.8,parts(n,t){Al(n,-t+13.5,16.4,"ESP32-S3",["WROOM-1","Wi-Fi  BLE"]),n.flatChip(-4.2,9,4.4,{pads:7,mark:"CP2102N"}),n.regulator(4,9.2),n.colorLed(0,15.6);for(const e of[-1,1])n.button(e*5.2,16,90,{size:[4.2,3],height:1.8});n.small("rcrcr",90,[-7.2,12.8],[-.2,11.8],[.2,7],[2.2,20],[-2.2,20]);for(const e of[-1,1])n.usb("micro",e*4.1,t+Ve,180)}},"esp32-c3-devkitm":{mask:"#17191c",name:[.4,1.6],parts(n,t){n.radio(0,-t+8.6,[13.2,16.6],{key:"esp32-c3",antenna:4.6,can:[12,9.8,2],marks:["ESP32-C3","MINI-1"]}),n.regulator(-4.6,6.4),n.flatChip(4.4,6,4.4,{pads:7,mark:"CP2102N"}),n.colorLed(0,12);for(const e of[-1,1])n.button(e*5.8,13,90,{size:[4.2,3],height:1.8});n.small("rcrc",90,[0,5],[0,7.6],[-6.4,17.4],[6.4,17.4]),n.usb("micro",0,t+Ve,180)}},"esp32-devkit-v1-30":{mask:"#17191c",name:[6.3,1.5],nameRoom:1.8,parts(n,t){Al(n,-t+12.5,16.4,"ESP32",["WROOM-32","Wi-Fi  BT"]),n.regulator(-4.4,11.2,0,{size:[3,5,1.6]}),n.flatChip(4.4,10.8,4.4,{pads:7,mark:"CP2102"}),n.led(.2,10.2,qi,90),n.led(.2,12.7,Tl,90);for(const e of[-1,1])n.button(e*5.9,16.6,90,{size:[4,3],height:1.8});n.usb("micro",0,t+Ve,180)}},"esp32-devkitc-38":{mask:"#17191c",name:[2.2,1.6],parts(n,t){Al(n,-t+12.5,18,"ESP32",["WROOM-32","Wi-Fi  BT"]),n.regulator(-5,9),n.flatChip(4.6,8.6,5,{pads:7,mark:"CP2102N"}),n.small("rcrcrc",90,[-.2,6.6],[-.2,9.6],[-6.6,15],[-3,15],[3,15],[6.6,15]),n.led(0,14.8,qi,90);for(const e of[-1,1])n.button(e*6.8,19.6,0,{size:[5,3.4],height:2});n.usb("micro",0,t+Ve,180)}},"wemos-d1-mini":{mask:"#17488c",name:[0,0],nameRoom:2,parts(n,t){n.radio(0,-t+10.8,[16,21.4],{key:"d1-mini",mask:"#15304f",antenna:5.6,can:[12.2,12.6],marks:["D1 mini","ESP8266"],pads:8});const e=n.below(1.6);e.usb("micro",0,t+Ve,180),e.chip(0,1.4,{size:[3.9,9.9],height:1.6,legs:8,pitch:1.27,turn:90}),e.button(-6.4,8.4,0,{size:[4,3],height:1.8}),e.finish("d1-mini:under")}}};function IS(n,t){const{mask:e,name:i,usb:s,chip:r,button:o,lights:a}=gg(n,t);return{mask:e,name:i,parts(c,l){if(s&&c.usb("micro",0,-l-Ve),r){const{at:d,size:h,turn:u}=r;c.chip(0,d,{size:[h*.8,h*.8],height:1.1,legs:8,pitch:h*.08,four:!0,reach:h*.1,legWidth:h*.042,turn:u})}o!==void 0&&c.button(0,o,0,{size:[5,3],height:1.9}),a!==void 0&&[$i,qi,Mi].forEach((d,h)=>c.led((h-1)*2.3,a,d,90))}}}function DS({name:n,pins:t,span:e}){const i=e/H,s=Math.abs(i-Math.round(i))<.01?pg(n,t.length/2,Math.round(i)):void 0;return s?LS[s]:void 0}function US(n,t,e){var y;const{name:i,pins:s,rotation:r}=t,o=t.span+2*CS,a=t.length+2*zp+_f,c=a/2,l=DS(t),d=l!=null?l:IS(o,a),h=-_f/2,u=s.map(({x:b,z:S})=>({x:b,z:S-h})),{nameRoom:f=yh}=d,p=r%180!==0,_=r<180?1:-1,m=b=>{var E;b.fan(u.filter(({x:T})=>T<0),0,0,o*.3,a*.45),b.fan(u.filter(({x:T})=>T>0),0,0,o*.3,a*.45),sh(b,u),(E=d.print)==null||E.call(d,b,c),s.forEach(({pin:T,label:L=`${T}`},N)=>{const{x:B,z:I}=u[N],O=-Math.sign(B)||1;p?b.text(L,B+O*(yo+.45),I,yh,1,{turn:-r}):b.text(L,B+O*yo,I,Math.min(f,t.span/2-yo-.2),1,{turn:-r,align:B*_>0?"right":"left"})});const[S,w]=d.name,A=S<u[0].z-1.6?o-1.6:Math.max(2,t.span-2*(yo+f)-.4);w&&b.text(i.replace(/\s*\(.*$/,""),0,S,A,w,{turn:r===90||r===180?180:0,weight:"700"})},g=nh(n,s,e),M=new V;M.position.set(0,Qa,h),M.add(ih(n,u),Ec(n,{key:l&&["dev",r,i,...s.map(({label:b})=>b)].join("|"),mask:d.mask,outline:X(o,a,.8,{steps:3}),drills:(y=d.drills)==null?void 0:y.call(d,c),print:m}));const v=new ur(n,M);return d.parts(v,c),v.finish(`dev:${l?i:"plain"}`),g.add(M)}const NS=1.5,ca=.35,OS=1.05,no=2.6;function Bp(n,{x:t,z:e},i,s,r=0){const o=new V;for(const a of[-1,1]){const c=n.solid(_o(.09,no-.7,.8,0),s,a*.36,-(no-.7)/2,0);c.rotation.z=-a*.12,o.add(c)}return o.position.set(t,i,e),o.rotation.y=r,o}const tc=(n,t,{x:e,z:i})=>n.map(s=>X(t,t,0,{x:s.x-e,z:s.z-i}));function Tc(n,t,e=uo,i=!0){const s=new V,r=n.blackPlasticMaterial,o=n.metal("brass",.3),a=t.map(({dx:c,dy:l})=>({x:c*H,z:l*H}));for(const c of Dp(a)){const{x:l,z:d,cols:h,rows:u}=c,f=eh(h,u,.1,.12),p=Array.from({length:h*u},(_,m)=>({x:l+(m%h-(h-1)/2)*H,z:d+(Math.floor(m/h)-(u-1)/2)*H}));s.add(n.solid(j(f,e-no,{chamfer:0,base:.12}),r,l,0,d)),s.add(n.solid(j(f,no-ca,{chamfer:0,holes:tc(p,OS,c)}),r,l,e-no,d)),s.add(n.solid(j(f,ca,{chamfer:.12,base:0,holes:tc(p,NS,c)}),r,l,e-ca,d));for(const _ of p)s.add(Bp(n,_,e-ca-.1,o))}if(i)for(const c of a)s.add(xo(n,c,.3));return s}const Hp="#1d1f22",bd=.55,Rl=3.2,kr=1.55,vf=2.2,Mf=3.02,Hs=.12,Lr=.12,Gp=.68,Vp=1.6,FS=1.15,ec=.95,Jn={thickness:.25,shoulder:1.5,tip:.5,seat:.45};function zS(n,t){const[e,i]=[n/2,t/2];return[...Ct([e,i],[-e,i],[-e,-i]),...Rt(0,-i,ec,180,0,12),...Ct([e,-i])]}function BS({name:n,pins:t,rotation:e},i,s){const r=Math.min(64,1600/Math.max(i,s)),o=e%180!==0,a=e<180?1:-1,c=Mn(i*r,s*r,(l,d,h)=>{l.fillStyle=bt(Hp),l.fillRect(0,0,d,h),l.scale(d/i,h/s),l.translate(i/2,s/2),l.textBaseline="middle";const u=Math.min(2.2,i*(o?.24:.2)),f=o?H*.88:(i-u)/2-.5,p=t.map(({pin:M,x:v,label:y})=>y?v*a>0?`${y}:${M}`:`${M}:${y}`:`${M}`);l.fillStyle=bt("#8b939b");const _=Math.max(.42,Math.min(...p.map(M=>Ee(l,M,f,.6))));l.font=`600 ${_}px ${tn}`,t.forEach(({x:M,z:v},y)=>{const b=Math.sign(M)*(i/2-.4);if(l.save(),o){const S=s/2-.2-Math.min(f,l.measureText(p[y]).width)/2;l.translate(b-Math.sign(M)*_/2,Math.max(-S,Math.min(S,v)))}else l.translate(b,v);l.rotate(-e*Math.PI/180),l.textAlign=o?"center":M*a>0?"right":"left",l.fillText(p[y],0,0,f),l.restore()}),l.rotate(-a*Math.PI/2),l.fillStyle=bt("#bcc3c9"),l.textAlign="center";const m=s-ec-.7,g=Ee(l,n,m,u,"700")<u*.55?n.split(" ")[0]:n;Ee(l,g,m,u,"700"),l.fillText(g,-a*ec/2,0)});return new Ne({map:c,roughness:.62,envMapIntensity:.75})}function HS(n,t){const e=new V,i=Math.max(Vp,t.span-2*Gp),s=t.length+2*FS,r=n.paint(Hp,.62),o=X(i,s),a=zS(i,s),c=_=>Hs*Math.abs(_-kr)/kr,l=Rt(-i/2+1.5,-s/2+.6,.3,0,360,14).slice(1),d=(_,m=c(_))=>[_,m],h=[zt(o,[d(0,Hs+.1),d(.1),d(kr)],{openTop:!0}),zt(o,[d(kr),d(vf)],{openBottom:!0}),zt(a,[d(vf),d(Mf)],{openBottom:!0}),zt(a,[d(Mf),d(Rl-Lr),d(Rl,Hs+Lr)],{holes:[l],openTop:!0,openBottom:!0})];for(const _ of h)e.add(n.solid(_,r,0,bd,0));const[u,f]=[i-2*(Hs+Lr),s-2*(Hs+Lr)],p=cn([...Ct([u/2,f/2],[-u/2,f/2],[-u/2,-f/2]),...Rt(0,-s/2,ec+Hs+Lr,180,0,12).map(_=>_.setY(Math.max(_.y,-f/2))),...Ct([u/2,-f/2])],[l]);return e.add(n.solid(p,BS(t,u,f),0,bd+Rl,0)),e}function GS(n,t){const e=HS(n,t),i=Math.max(Vp,t.span-2*Gp)/2-.4,s=bd+kr,r=[-1,1].map(o=>{const a=c=>new x(o*t.span/2,c,0);return Wt([[new x(o*i,s,0),Jn.shoulder],[a(s),Jn.shoulder],[a(Jn.seat),Jn.shoulder],[a(Jn.seat-.15),Jn.tip],[a(At+.4),Jn.tip],[a(At),Jn.tip*.5]],Jn.thickness,new x(0,0,1),.4)});for(const{x:o,z:a}of t.pins)e.add(n.solid(r[o<0?0:1],n.leadMaterial,0,0,a));return e}const qr=4.2;function VS(n,t){const e=new V,i=n.blackPlasticMaterial,s=n.metal("tin"),[r,o]=[(t.span+H)/2-.02,(t.length+H)/2-.02],a=[new J(r,o),new J(-r,o),new J(-r,-o),new J(r,-o)],c=t.pins.length/2,l=[...Ca(a[0],a[1],1,.12),...Ca(a[1],a[2],c,.12),...Rt(0,-o,.85,180,0,10),...Ca(a[3],a[0],c,.12)],d=t.span-H-.4,h=1.6,u=2*o-2*h,f=d<1?[]:t.length>16?[-1,1].map(g=>X(d,(u-h)/2,.3,{z:g*(u+h)/4})):[X(d,u,.3)],p={x:0,z:0},_=.35,m=2.6;e.add(n.solid(j(l,qr-m,{chamfer:0,base:.12,holes:f}),i)),e.add(n.solid(j(l,m-_,{chamfer:0,holes:[...f,...tc(t.pins,1.2,p)]}),i,0,qr-m,0)),e.add(n.solid(j(l,_,{chamfer:.12,base:0,holes:[...f,...tc(t.pins,1.6,p)]}),i,0,qr-_,0));for(const g of[-1,1])for(const M of[-1,1])e.add(n.solid(_o(.8,.3,.8,0),i,g*(r-.5),.1,M*(o-.5)));for(const g of t.pins)e.add(Bp(n,g,qr-_,s),Ke(n,g.x,g.z,.4,.5,.25));return e}function WS(n){const t=n.rotationAngle%180!==0,[e,i]=t?[n.heightPin,n.widthPin]:[n.widthPin,n.heightPin],s=(e-1)*H,r=(i-1)*H;return{name:n.name,span:s,length:r,rotation:n.rotationAngle,pins:L0({at:[0,0],widthPin:e,heightPin:i,rotation:0}).map(({pin:o,at:[a,c]})=>({pin:o,x:a*H-s/2,z:c*H-r/2,label:n.pinDescription[o]}))}}function XS(n,t){const e=L0({at:Dd({x:t.left,y:t.top}),widthPin:t.widthPin,heightPin:t.heightPin,rotation:t.rotationAngle});if(e.length===0)return null;for(const{at:[l,d]}of e)n.solder(Pe(l),Pe(d));const i=WS(t),s=Um(t.category,t.name),r=s?US(n,i,t.mounting==="wire-legs"):GS(n,i),o=new V().add(r);(t.mounting==="socket"||t.mounting==="removable")&&(r.position.y=s?uo:qr,o.add(s?Tc(n,i.pins.map(({x:l,z:d})=>({dx:l/H,dy:d/H}))):VS(n,i)));const a=e.map(({at:l})=>l[0]),c=e.map(({at:l})=>l[1]);return o.position.copy(n.frame.point(Pe((Math.min(...a)+Math.max(...a))/2),Pe((Math.min(...c)+Math.max(...c))/2))),o.rotation.y=-t.rotationAngle*Math.PI/180,new V().add(o)}const kS=1;function nc(n,t,{length:e,radius:i,body:s}){const r=new V;if(r.add(s),t>=e+kS*2){const o=i+.35,a=(t-e)/2;s.rotation.z=-Math.PI/2,s.position.set(a,o,0),r.add(n.lead([new x(0,At,0),new x(0,o,0),new x(a+.3,o,0)])),r.add(n.lead([new x(t,At,0),new x(t,o,0),new x(a+e-.3,o,0)]))}else{const a=1+e,c=a+Math.min(1.4,Math.max(.9,t/2));s.position.y=1,r.add(n.lead([new x(0,At,0),new x(0,1+.3,0)])),r.add(n.bentWire([new x(0,a-.3,0),new x(0,c,0),new x(t,c,0),new x(t,At,0)],Ln,n.leadMaterial,Math.min(1.3,t/2)))}return r}function qS(n,t){return[[Ln,0],[Ln+.08,.14],...ve([Ln+.22,.26],[n,.26+t],!1,7)]}const wd=(n,t)=>[...n,...n.map(([e,i])=>[e,t-i]).reverse()];function sr(n,t,e,i=28){return n.solid(Et(t,{segments:i,from:180}),e)}const yf=[.19,.359,.522,.815],$S="#4a3a2a",YS={length:6.2,radius:1.2,neck:1.02};function ZS(n,t,e){const{length:i,radius:s,neck:r}=YS,o=e?fs(e,"\u03A9"):void 0,a=o!==void 0&&o>0?Qm(o):void 0,c=a?[a.digit1,a.digit2,a.multiplier,a.tolerance]:yf.map(()=>$S),l=n.printed(`resistor:${c.join()}`,4,512,(u,f,p)=>{u.fillStyle=bt("#d9b27c"),u.fillRect(0,0,f,p),yf.forEach((_,m)=>{u.fillStyle=bt(c[m]),u.fillRect(0,(1-_-.045)*p,f,.09*p)})},{roughness:.38}),d=[...qS(s,.62),[s,1.45],[s-.03,1.6],[r+.05,1.98],[r,2.15]],h=new V;return h.add(sr(n,wd(d,i),l)),nc(n,t,{length:i,radius:s,body:h})}function jS(n,t,e){const i=new V;if(tg(e)){const l=n.printed("diode-glass",4,256,(d,h,u)=>{d.fillStyle=bt("#c8622a"),d.fillRect(0,0,h,u),d.fillStyle=bt("#8f3d18"),d.fillRect(0,u*.36,h,u*.28),d.fillStyle=bt("#15171a"),d.fillRect(0,u*.13,h,u*.15)},{roughness:.12});return i.add(sr(n,wd([[Ln,0],[Ln+.15,.04],...ve([.6,.1],[.95,.6])],4),l)),nc(n,t,{length:4,radius:.95,body:i})}const s=4.4,r=1.15,o=new Ne({roughness:.45,envMapIntensity:.75,map:th(r,s,(a,c)=>{if(a.fillStyle=bt("#26292d"),a.fillRect(-c/2,0,c,s),a.fillStyle=bt("#cdd2d8"),a.fillRect(-c/2,s*.1,c,s*.13),!!e)for(const l of[-1,1]){a.save(),a.translate(l*c/4,s*.62),a.rotate(-Math.PI/2),a.fillStyle=bt("#b4bac1"),a.textAlign="center",a.textBaseline="middle",a.scale(.02,.02);const d=Ee(a,e,s*.62*50,45);a.font=`600 ${d}px ${tn}`,a.fillText(e,0,0),a.restore()}})});return i.add(sr(n,wd([[0,0],[r-.28,0],...ve([r-.28,0],[r,.28]),[r,1]],s),o)),nc(n,t,{length:s,radius:r,body:i})}function JS(n,t){const o=new V,a=n.paint("#3b3733",.55),c=[[0,0],...ve([1.45-.3,0],[1.45,.3]),[1.45,1.15-.12],[1.45-.12,1.15],[.8,1.15]];o.add(sr(n,c,a),sr(n,c.map(([f,p])=>[f,6.6-p]).reverse(),a));const l=Math.round((6.6-2*1.15)/.36),d=(6.6-2*1.15)/l,h=Array.from({length:l*4+1},(f,p)=>[1.45-.34+Math.abs(Math.sin(p/4*Math.PI))*d/2,1.15+p/4*d]),u=sr(n,h,n.standard("enamelled-wire",{color:"#a34e22",metalness:.75,roughness:.3}));return u.geometry.userData.outline=!1,o.add(u),nc(n,t,{length:6.6,radius:1.45,body:o})}function fr(n,t,e,i,s=0){const r=new V,o=t/2,a=Math.min(o,e),c=o-a<.4?0:Math.min(.8,i);for(const[l,d]of[[0,o-a],[t,o+a]]){const h=[new x(l,At,0),new x(l,c,0),new x(d,i,0)];s>0&&h.push(new x(d,i+s,0)),r.add(n.lead(h))}return r}function KS(n,t,e){var m;const i=new V,s=Mh.diameter/2,r=Mh.thickness/2,o=.94,a=2.2+s,c=n.paint("#cf8a3c",.42),l=g=>r*(1-Math.min(1,g/s)**2.6)**(1/2.2),d=Array.from({length:13},(g,M)=>{const v=s*Math.sin(M/12*Math.PI/2);return[v,l(v)]}),h=[...d.map(([g,M])=>[g,-M]),...d.slice(0,-1).reverse()],u=n.solid(Et(h,{segments:40}),c,t/2,a,0);u.rotation.x=Math.PI/2,u.scale.set(1,1,o),i.add(u);const f=Math.min(t/2,1.25);for(const g of[-1,1]){const M=Et([[Ln,0],[Ln+.12,.12],[.62,.9],[.85,1.7]],{segments:14});i.add(n.solid(M,c,t/2+g*f,a-s*o-.35,0))}i.add(fr(n,t,1.25,a-s*.86,.5));const p=e?fs(e,"F"):void 0,_=p!==void 0&&p>0&&(m=eg(p))!=null?m:e;if(_){const g=Qd(_,2.8,1.5,"#3a2410"),M=jd(2.8,1.5,(v,y)=>l(Math.hypot(v,y/o))+.012);for(const v of[1,-1]){const y=new ee(M,g);y.position.set(t/2,a,0),v<0&&(y.rotation.y=Math.PI),i.add(y)}}return i}const Sf="#34618f",bf="#e3eaf2";function Wp(n,t,e,i){const s=new V,r=e.diameter/2,{height:o}=e,a=.5,c=t/2,l=Math.min(.7,r*.22),d=Math.min(1,r*.3),h=i?fs(i,"F"):void 0,u=h!==void 0?lc(h,"F"):i,f=th(r,o,(g,M)=>{g.fillStyle=bt(Sf),g.fillRect(-M/2,0,M,o);const v=M*.17,y=-M/4;g.fillStyle=bt(bf),g.fillRect(y-v/2,0,v,o),g.fillStyle=bt(Sf);const b=Math.max(3,Math.round(o/2.6));for(let w=0;w<b;w++)g.fillRect(y-v*.27,(w+.5)/b*o-.16,v*.54,.32);if(!u)return;const S=Math.min(M*.13,o*.3);for(const w of[0,-M/2,M/2])g.save(),g.translate(w,o*.47),g.rotate(-Math.PI/2),g.scale(S/100,S/100),g.font=`700 100px ${tn}`,g.fillStyle=bt(bf),g.textAlign="center",g.textBaseline="middle",g.fillText(u,0,0,o*.72*100/S),g.restore()}),p=Math.min(2.2,o*.17),_=Et([[r-.75,0],...ve([r-.5,0],[r,.5],!1,4),[r,p-.55],[r-.2,p-.18],[r-.2,p+.18],[r,p+.55],[r,o-l],...ve([r,o-l],[r-l,o],!0,6),[r-d,o],[r-d,o-.12]],{segments:44,from:180,crease:55});s.add(n.solid(_,new Ne({map:f,roughness:.34,envMapIntensity:.75}),c,a,0));const m=n.printed("can-top",256,256,(g,M,v)=>{g.fillStyle="#c9ced4",g.fillRect(0,0,M,v),g.lineCap="round";for(const[y,b,S]of[["#eef1f4",9,2.5],["#6d737b",7,0]]){g.strokeStyle=y,g.lineWidth=b,g.beginPath();for(const w of[-90,30,150]){const A=w*Math.PI/180;g.moveTo(M/2+S,v/2+S),g.lineTo(M/2+S+Math.cos(A)*M*.4,v/2+S+Math.sin(A)*v*.4)}g.stroke()}},{metalness:.9,roughness:.36,envMapIntensity:1});return s.add(n.solid(St(r-d+.05,.4,{chamfer:0,segments:36}),m,c,a+o-.46,0)),s.add(n.solid(St(r-.7,.3,{segments:28}),n.paint("#16181a",.8),c,a+.08,0)),s.add(fr(n,t,e.leadPitch/2,a+.2)),s}function wf(n,t,{map:e,haze:i=.6}={}){const s=new V;if(!t&&!e){const l=new Qi({color:"#c9d6e2",roughness:.4,transparent:!0,opacity:.14,side:Le,depthWrite:!1}),d=new Qi({color:"#1a2229",roughness:.06,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:5,transparent:!0,opacity:.22,depthWrite:!1});return s.add(new ee(n,l),new ee(n,d)),s}const r=new jt(t&&!e?bt(t):"#ffffff"),o={color:r,emissive:r,...e?{map:e,emissiveMap:e}:{},transparent:!0,depthWrite:!1},a=new Qi({...o,emissiveIntensity:.22,roughness:.55,envMapIntensity:.6,opacity:.9,side:Le}),c=new Qi({...o,emissiveIntensity:.12,roughness:.12,clearcoat:1,clearcoatRoughness:.04,opacity:i});return s.add(new ee(n,a),new ee(n,c)),s}function rh(n,t,e={}){const i=n/5,s=n/2,r=1*i,o=5.1*i,a=Nm(n)/2,c=new V,l=Et([[s,.02],[s,r+o],...ve([s,r+o],[0,r+o+s],!0,12)],{segments:40,from:180});c.add(wf(l,t,e));const d=j(e.flat===!1?ja(a,a*.9999,40):ja(a,s,40),r,{chamfer:.12*i,base:.05});return d.rotateY(-Math.PI/2),c.add(wf(d,t,e)),c}function QS(n,t,e,i){const s=new V,r=.42*t,o=(...d)=>{const h=j(Ct(...d.map(([f,p])=>[f*t,-p*t])),r,{chamfer:.04}),u=n.solid(h,i);return u.rotation.x=Math.PI/2,u.position.z=-r/2,u},a=e/t;s.add(o([-a-.35,0],[-a+.35,0],[-a+.45,1.9],[.35,3.1],[.35,3.75],[-a-.1,3.75],[-a-.55,3.1])),s.add(o([a-.3,0],[a+.35,0],[a+.45,3],[a+.1,3.55],[a-.45,3.55],[a-.45,3]));const c=n.solid(Et([[.32,0],[.62,.55],[.7,.55],[.7,0],[.32,0]],{segments:20}),i,-.25*t,3.6*t,0);c.scale.setScalar(t),s.add(c);const l=[new x(-.25,3.85,0),new x(.15,4.65,0),new x(a,4.3,0),new x(a,3.5,0)];return s.add(n.solid(ci([l.map(d=>d.multiplyScalar(t))],.035,5),i)),s}const tb=["#ef4444","#22c55e","#3b82f6"];function Ed(n,t,e,i=5){var u;const s=new V,r=t/2,o=i/5,a=2.2,c=Math.min(r,1.27);s.add(fr(n,t,1.27,a,.9*o));const l=QS(n,o,c,n.metal("tin",.3));l.position.set(r,a+.7*o,0),s.add(l);for(const f of[-1,1])s.add(n.box(Ln*2.9,.3,Ln*1.6,n.metal("tin",.3),new x(r+f*c,a-.65,0)));const d=e==="rgb"?Mn(96,4,(f,p,_)=>tb.forEach((m,g)=>{f.fillStyle=bt(m),f.fillRect(g*p/3,0,p/3,_)})):void 0,h=rh(i,e&&!d?(u=I0(e))!=null?u:e:void 0,d?{map:d,haze:.9}:{});return h.position.set(r,a,0),s.add(h),s}const eb=.06,nb=["#ef4444","#22c55e","#3b82f6"];function oh({kit:n,chip:t,cx:e,length:i,width:s,terminal:r},o,a=.1){for(const c of[-1,1])t.add(n.box(r,o+.04,s+.04,n.leadMaterial,new x(e+c*(i-r)/2,(o+.04)/2,0),a))}function ib(n,t){const{kit:e,chip:i,cx:s,length:r,width:o,terminal:a}=n,c=.55,l=r-2*a;i.add(e.box(r-.1,c,o-.02,e.paint("#e6e6e0",.55),new x(s,c/2,0),.04)),i.add(e.box(l+.12,.08,o-.12,e.paint("#1d2126",.3),new x(s,c+.02,0),.03)),oh(n,c,.08);const d=t?fs(t,"\u03A9"):void 0,h=d!==void 0?ng(d):void 0;if(h){const u=Ii(h,l*.9,o*.75,"#eef2f6");u.rotation.x=-Math.PI/2,u.position.set(s,c+.065,0),i.add(u)}}function sb(n){const{kit:t,chip:e,cx:i,length:s,width:r}=n,o=1;e.add(t.box(s-.1,o,r,t.paint("#b98a55",.45),new x(i,o/2,0),.14)),oh(n,o,.12)}function rb(n,t,e){var p;const{kit:i,chip:s,cx:r,length:o,width:a,terminal:c}=n,l=.4,d=.75,h=o-2*c;s.add(i.box(o-.04,l,a,i.paint("#eceee8",.5),new x(r,l/2,0),.04));for(const _ of[-1,1])s.add(i.box(c,l+.05,a*.86,i.leadMaterial,new x(r+_*(o-c)/2,(l+.05)/2,0),.05));const u=e==="rgb"?nb:[e?(p=I0(e))!=null?p:e:void 0],f=(h-.1)/u.length;u.forEach((_,m)=>{const g=new Qi({color:_?bt(_):"#e9eef2",emissive:_?bt(_):"#000000",emissiveIntensity:.25,roughness:.15,clearcoat:1,transparent:!0,opacity:_?.9:.55}),M=new ee(_o(f,d-l,a-.1,.09),g);M.position.set(r+(m-(u.length-1)/2)*f,(l+d)/2,0),s.add(M)}),s.add(i.box(.16,.04,a*.8,i.paint("#16a34a"),new x(r+t*(h/2-.03),l+.03,0)))}function ob(n,t,e,i){const{kit:s,chip:r,cx:o,length:a,width:c,terminal:l}=n,d=a-2*l,h=.1+(e-.1)*.45,u=zt(X(d,c,.08),[[0,.12],[h-.12,0],[h-.05,0],[e-.18,.09],[e-.1,.16]]);r.add(s.solid(u,s.paint("#24272b",.55),o,.1,0));for(const f of[-1,1]){const p=m=>o+f*m,_=[[new x(p(d/2-.3),h,0),i],[new x(p(d/2+.14),h,0),i],[new x(p(d/2+.2),.08,0),i],[new x(p(a/2),.08,0),i]];r.add(s.solid(Wt(_,.13,new x(0,0,1),.1),s.leadMaterial))}r.add(s.solid(j(X(.36,c-.36),.02,{chamfer:0}),s.paint("#cdd2d8"),o+t*(d/2-.42),e+0,0))}function ab(n,t){const{kit:e,chip:i,cx:s,length:r,width:o}=n;i.add(e.box(r-.1,t,o,e.paint("#3a4046"),new x(s,t/2,0),.06)),oh(n,t)}function cb(n,t,e,i,s){var h;const r=Om[e.smd],o=new V,a={kit:n,chip:o,cx:t/2,length:r.length,width:r.width,terminal:r.terminal},c=((h=e.leadLabels)==null?void 0:h[0])==="K"?-1:1;r.shape==="sod"?ob(a,c,r.height,r.terminalWidth):e.led?rb(a,c,s):e.symbol==="resistor"?ib(a,i):e.symbol==="capacitor"?sb(a):ab(a,r.height);const l=new V;l.add(o),l.rotation.x=Math.PI,l.position.y=Ie-eb;const d=new V;return d.add(l),d}function lb(n,t){const e=new V;return e.add(n.box(Math.max(2,t*.6),2,2,n.blackPlasticMaterial,new x(t/2,1.5,0))),e.add(fr(n,t,Math.max(1,t*.3),.5)),e}function db(n,t){const{frame:e}=n,i=e.point(t.startX,t.startY),s=e.point(t.endX,t.endY),r=i.distanceTo(s);if(r<.01)return null;n.solder(t.startX,t.startY),n.solder(t.endX,t.endY);let o;const a=Fm(t.definitionId),c=a==null?void 0:a.can;if(a!=null&&a.smd)o=cb(n,r,a,t.value,t.color);else if(c)o=Wp(n,r,c,t.value);else switch(t.definitionId){case"resistor":o=ZS(n,r,t.value);break;case"zener-diode":case"schottky-diode":case"diode":o=jS(n,r,t.value);break;case"inductor":o=JS(n,r);break;case"ceramic-capacitor":o=KS(n,r,t.value);break;case"led":o=Ed(n,r,t.color);break;case"led-3mm":o=Ed(n,r,t.color,3);break;default:o=lb(n,r)}return o.position.copy(i),o.rotation.y=-Math.atan2(s.z-i.z,s.x-i.x),o}const hb=(...n)=>Ct(...n.map(([t,e])=>[-e,t]));function Hn(n,t,e){return j(n,t,e).rotateZ(-Math.PI/2)}const ii=(n,t=32)=>Et(n,{segments:t}).rotateZ(-Math.PI/2),ss=(n,t,e,i,s=32)=>ae(n,s).map(r=>new x(t,e+r.x,i+r.y));function ub(n,t,e=.05){return j(Ct(...n.map(([i,s])=>[i,-s])),t,{chamfer:e}).rotateX(Math.PI/2)}const Ac=n=>n.reduce((t,e,i)=>t.add(e.clone().cross(n[(i+1)%n.length])),new x),Gs=n=>n.toArray().map(t=>Math.round(t*1e3)).join();function io(n,t){const[e,i,s]=t.toArray().map(Math.abs),r=e>i&&e>s?0:i>s?1:2,[o,...a]=n.map(d=>d.map(h=>new J(h.getComponent((r+1)%3),h.getComponent((r+2)%3)))),c=n.flat(),l=d=>{for(let h=0;h<3;h++){const[u,f,p]=[d[h],d[(h+1)%3],d[(h+2)%3]],_=c.find(m=>{const g=m.distanceTo(u),M=m.distanceTo(f);return g>1e-6&&M>1e-6&&g+M-u.distanceTo(f)<1e-9});if(_)return[...l([u,_,p]),...l([_,f,p])]}return d};return Cn.triangulateShape(o,a).flatMap(d=>{const[h,u,f]=d.map(p=>c[p]);return l(Ac([h,u,f]).dot(t)>0?[h,u,f]:[h,f,u])})}function fb(n,t){const e=new Map;for(const o of n)o.forEach((a,c)=>{const l=o[(c+1)%3];e.delete(`${Gs(l)} ${Gs(a)}`)||e.set(`${Gs(a)} ${Gs(l)}`,[a,l])});const i=new Map(Array.from(e.values(),o=>[Gs(o[0]),o])),s=[];for(const o of Array.from(i.keys())){const a=[];for(let c=o,l=i.get(c);l;c=Gs(l[1]),l=i.get(c))a.push(l[0]),i.delete(c);a.length&&s.push(a)}const r=o=>Ac(o).dot(t);return s.sort((o,a)=>r(a)-r(o))}function Xp(n,t,e){const i=Ac(n[0]).dot(t)>0?n:n.map(r=>[...r].reverse()),s=i.slice(1).flatMap((r,o)=>r.flatMap((a,c)=>{const l=(c+1)%r.length;return[i[o][c],i[o][l],r[l],i[o][c],r[l],a]}));return e?[...s,...io([n[n.length-1]],t)]:s}function pb(n,t=50){const e=s=>s.reduce((r,o)=>r.add(o),new x).divideScalar(s.length),i=e(n[0]).sub(e(n[n.length-1]));return gs(new oe().setFromPoints(Xp(n,i,!0)),t)}function si(n,t,{floor:e=!1,crease:i=50}={}){const s=new bi().setFromCoplanarPoints(...[0,1,2].map(d=>t[0][Math.floor(t[0].length*d/3)])),r=n.getAttribute("position"),o=[],a=[];for(let d=0;d<r.count;d+=3){const h=[0,1,2].map(u=>new x().fromBufferAttribute(r,d+u));h.every(u=>Math.abs(s.distanceToPoint(u))<.001)?o.push(h):a.push(...h)}const c=o.reduce((d,h)=>d.add(Ac(h)),new x).normalize(),l=[...a,...io([...fb(o,c),t[0]],c),...Xp(t,c,e)];return gs(new oe().setFromPoints(l),i)}const Ef=["front","left","back","right"];function _s({left:n,right:t,back:e,front:i},s,r,o,{gaps:a=[],radius:c=.3,edge:l=.08}={}){const d=y=>typeof o=="number"?o:o[y],h=Ef.map((y,b)=>a.filter(S=>S.side===y).map(({from:S,to:w,top:A})=>({ends:b<2?[Math.max(S,w),Math.min(S,w)]:[Math.min(S,w),Math.max(S,w)],top:A})).sort((S,w)=>(S.ends[0]-w.ends[0])*(b<2?-1:1))),u=y=>{const[b,S,w,A]=[t-y("right"),n+y("left"),i-y("front"),e+y("back")];return[[b,w,-1,-1],[S,w,1,-1],[S,A,1,1],[b,A,-1,1]].flatMap(([E,T,L,N],B)=>{const I=Math.max(0,c-y(Ef[B])),O=h[B].flatMap(({ends:G})=>G).map(G=>B%2?new J(E,G):new J(G,T));return[...Rt(E+L*I,T+N*I,I,B*90,B*90+90,4),...O]})},f=[()=>0,()=>l,y=>d(y)-l,d].map(u),p=h.flatMap(y=>[...Array(5).fill(s),...y.flatMap(({top:b})=>[b,s])]),_=(y,b,S)=>new x(f[y][b].x,S,f[y][b].y),m=(y,b)=>[_(0,y,b-l),_(1,y,b),_(2,y,b),_(3,y,b-l)],g=Array.from(new Set(a.map(({top:y})=>y-l))).sort((y,b)=>y-b),M=p.flatMap((y,b)=>{const S=(b+1)%p.length,w=p[(b+p.length-1)%p.length],A=g.filter(B=>B<y-l-1e-6),[E,T]=[b,S].map(B=>[_(1,B,0),_(0,B,l),...A.map(I=>_(0,B,I)),...m(B,y),...A.map(I=>_(3,B,I)).reverse(),_(3,B,r)]),L=E.slice(1).flatMap((B,I)=>[E[I],B,T[I+1],E[I],T[I+1],T[I]]);if(y===w)return L;const N=_(0,S,0).sub(_(0,b,0)).multiplyScalar(w-y);return[...L,...io([[...m(b,Math.max(y,w)),...m(b,Math.min(y,w)).reverse()]],N)]}),v=(y,b)=>p.map((S,w)=>_(y,w,b));return M.push(...io([v(1,0)],new x(0,-1,0)),...io([v(3,r)],new x(0,1,0))),gs(new oe().setFromPoints(M))}const Rc=n=>n.paint("#292c30",.56),kp="#c2c8ce";function qp(n,t,e,i,s,r,o,a){n.add(t.solid(zt(e,[[0,.06],[.06,0],[s,0]],{holes:[i],openTop:!0}),r,a.x,a.y,a.z)),n.add(t.solid(j(i,s*.55,{chamfer:0}),o,a.x,a.y+s*.45,a.z))}const Tf=64;function $p(n,t,e,i){const s=Mn(n*Tf,t*Tf,(r,o,a)=>{r.scale(o/n,a/t),r.translate(n/2,t/2),r.fillStyle=r.strokeStyle=bt(e),r.textAlign="center",r.textBaseline="middle",i(r)});return new ee(new an(n,t),new Ne({map:s,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,roughness:.7,envMapIntensity:.75}))}function hs(n,t,e,i=kp){const s=n.map(r=>typeof r=="string"?[r,1]:r);return $p(t,e,i,r=>{const o=s.reduce((l,[,d])=>l+d,0),a=Math.min(...s.map(([l,d])=>Ee(r,l,t*.98,e/o*d)/d));let c=-o*a/2;for(const[l,d]of s)Ee(r,l,1/0,a*d),r.fillText(l,0,c+a*d*.53),c+=a*d})}function Gn(n,t,e,i){return n.rotation.x=Math.PI/2,n.position.set(t,e,i),n}const Bi=2.4,$r=4.7,Ir=2.75,Dr=1.4,Af=.07,la=.4;function Rf(n,t){const e=zt(n,[[0,.16],[.16,0],[$r-.3,.05],[$r-.12,.14],[$r,.32]]);return bc(e,i=>{i.z*t<0&&(i.z=0),i.y+=Math.abs(i.z)*(i.y>$r/2?-Af:Af)})}function mb(n){const t=n.trim().split(/\s+/);if(t.length>1)return t.length>3?[t[0],t.slice(1).join(" ")]:t;const e=n.length>5?/^(\d?[a-z]+)(\d.*)$/i.exec(n.trim()):null;return e?[e[1],e[2]]:t}function Yr(n,t){const e=new V,i=Rc(n),s=[...Rt(0,0,Bi,180,360,30),...Ct([Bi,la],[-Bi,la])],r=Ct([Bi,-la],[Bi,0],[2.14,Dr-.42],[1.74,Dr],[-1.74,Dr],[-2.14,Dr-.42],[-Bi,0],[-Bi,-la]);e.add(n.solid(Rf(s,-1),i,H,Ir,0),n.solid(Rf(r,1),i,H,Ir,0));for(const o of[-1,0,1]){const a=H+o*1.27,c=H+o*H;e.add(n.solid(Wt([[new x(a,Ir+.5,0),.4],[new x(a,Ir-.35,0),.4],[new x(c,1.15,0),.4],[new x(c,At+.3,0),.4],[new x(c,At,0),.26]],.5,new x(0,0,1),.45),n.leadMaterial))}if(t){const o=hs(mb(t),3.1,3.2);o.position.set(H,Ir+$r*.52,Dr+.012),e.add(o)}return e}function gb(n,t){const e=new V,i=t.connector==="socket",{centerX:s}=Ot(t),r=i?Tc(n,t.pinOffsets,8.5,!1):n.solid(j(eh(t.pinOffsets.length,1,.39),2.5),n.blackPlasticMaterial);r.rotation.x=Math.PI/2,r.position.set(i?0:s,1.4,1.5),e.add(r);for(const{dx:o}of t.pinOffsets){const a=o*H,c=i?2:10;e.add(n.solid(Wt([[new x(a,At,0),.29],[new x(a,At+.38,0),.64],[new x(a,1.4,0),.64],[new x(a,1.4,c-.4),.64],[new x(a,1.4,c),.29]],.64,new x(1,0,0),.48),n.goldPinMaterial)),i&&(e.add(n.box(1.16,.06,1.53,n.blackPlasticMaterial,new x(a,2.67,2.88))),e.add(n.box(.75,.06,.87,n.metal("brass"),new x(a,2.71,2.75))))}return e}function _b(n,t){const e=new V,{centerX:i}=Ot(t),s=t.id==="phototransistor",r=rh(5,s?"#211e33":void 0,{flat:s});r.position.set(i,2.2,0),e.add(r);for(const{dx:o}of t.pinOffsets){const a=o*H,c=i+(a-i)*.5;e.add(n.lead([new x(a,At,0),new x(a,.48,0),new x(c,2.15,0),new x(c,5.48,0)],.23))}if(e.add(n.box(3.35,.45,1.65,n.metal("tin"),new x(i,5.5,0))),s)e.add(n.box(1.6,.22,1.52,n.paint("#221b33"),new x(i,5.8,0)));else for(const o of[-1,1]){const a=i+o*.81,c=o<0?"#da2037":"#10a449";e.add(n.solid(St(.72,.46),n.paint(c),a,5.85)),e.add(n.box(1.42,.38,1.42,n.paint(c),new x(a,5.79,0))),e.add(n.bentWire([new x(a,6.31,0),new x(a+o*.3,6.8,0),new x(i+o*1.6,5.68,0)],.035,n.metal("gold")))}return e}function xb(n,t){const e=new V,{centerX:i,width:s,depth:r}=Ot(t);We(e,n,t.pinOffsets,2.18),e.add(n.box(s,1.6,r,n.paint("#216956"),new x(i,1.24,0),.12));for(const{dx:o,dy:a}of t.pinOffsets)e.add(n.solid(St(.86,.12),n.metal("solder"),o*H,2.04,a*H));return e.add(n.box(18.9,.8,15.3,n.blackPlasticMaterial,new x(i,2.64,0))),e.add(n.box(19.1,14.5,15.5,n.paint("#146cc7",.39),new x(i,10.29,0),.48)),e.add(n.solid(St(.44,.05),n.paint("#163e75"),i-8,17.54,-6.1)),vn(e,"SONGLE",14,3.45,new x(i,17.56,-3.72)),vn(e,"5V DC    SPDT",12,1.8,new x(i,17.56,0)),vn(e,"SRD-05VDC-SL-C",17,2.5,new x(i,17.56,3.47)),e}function vb(n,t){if(t.id.startsWith("angled-"))return gb(n,t);const e=new V,i=Ot(t),{centerX:s,centerZ:r}=i;switch(t.id){case"tl431":{const o=Yr(n,"TL431");o.position.x=-2*H,e.add(o);break}case"songle-srd-05vdc-sl-c":return xb(n,t);case"phototransistor":case"bicolor-led-2":case"bicolor-led-cc":case"bicolor-led-ca":return _b(n,t);case"test-loop":{e.add(n.solid(St(1.6,2.4,{chamfer:.28}),n.paint("#ce2332"),0,.25)),e.add(n.lead([new x(0,At,0),new x(0,1.7,0)],.35)),e.add(n.bentWire([new x(-1,2.1,0),new x(-1,6,0),new x(1,6,0),new x(1,2.1,0)],.31,n.metal("nickel"),1));break}case"reed-switch":{const o=n.standard("reed-glass",{color:"#91e2c7",opacity:.36,roughness:.12,transparent:!0,depthWrite:!1});e.add(n.solid(St(1.1,14,{chamfer:.62,base:.62}).rotateZ(-Math.PI/2),o,s-7,1.5));for(const a of[-1,1]){const c=s+a*s;e.add(n.lead([new x(c,At,0),new x(c,1.5,0),new x(s+a*4.7,1.5,0)],.3)),e.add(n.box(5.96,.17,.48,n.metal("steel"),new x(s+a*2.32,1.5+a*.15,0))),e.add(n.solid(St(.76,1.3).rotateZ(-Math.PI/2),n.paint("#586c60"),s+a*5.7-.65,1.5))}break}case"a3144":{for(const a of[-1,0,1]){const c=s+a*H,l=s+a*1.27;e.add(n.lead([new x(c,At,0),new x(c,.85,0),new x(l,2.46,0),new x(l,3.6,0)],.22))}e.add(n.box(4.1,3.1,1.57,n.blackPlasticMaterial,new x(s,4.75,0),.29));const o=Ii("3144",3.1,1.28,"#dcdad4");o.position.set(s,4.75,.8),e.add(o);break}case"limit-switch":{We(e,n,t.pinOffsets,2.1,1.1,.38),e.add(n.box(12.8,6.5,5.8,n.blackPlasticMaterial,new x(s-.9,4.4,0),.28)),e.add(n.box(1.48,1.5,3.6,n.paint("#d73527"),new x(s+3,8.28,0),.24)),e.add(n.solid(Wt([[new x(s-5.8,7.3,0),3.15],[new x(s-5.8,8,0),3.15],[new x(s+7.78,9.84,0),3.15],[new x(s+7.78,9.22,0),3.15]],.22,new x(0,0,1),.3),n.metal("steel")));for(const o of[-1,1]){const a=s-.9+o*3.62;e.add(n.solid(St(1.04,.08).rotateX(Math.PI/2),n.metal("brass"),a,4.12,2.88)),e.add(n.solid(St(.73,.08).rotateX(Math.PI/2),n.paint("#111214"),a,4.12,2.94))}break}case"horizontal-trimmer":{const o=i.back+5.33,a=n.paint("#195397");for(const{dx:d}of t.pinOffsets)e.add(n.solid(St(.255,1-At),n.leadMaterial,d*H,At,0));for(const d of[-1,1])for(const h of[-1,1])e.add(n.box(.85,.6,.85,a,new x(s+d*4.23,.3,r+h*4.23),.08));const c=j(X(i.width,i.depth,.24),4.83-.38,{holes:[ae(2.12).map(d=>d.setY(d.y+o-r))]});e.add(n.solid(c,a,s,.38,r)),e.add(n.solid(St(2.12,3.69),n.paint("#113066"),s,.38,o));const l=j(ae(1.98),.76,{holes:[X(3.15,.76,.06)],chamfer:.05});l.rotateY(-28*Math.PI/180),e.add(n.solid(l,n.paint("#fff7e2"),s,4.07,o));break}case"jst-ph-2":{const o=[-1,1].map(a=>({side:"back",from:s+a-.44,to:s+a+.44,top:2}));e.add(n.solid(_s(i,6,1.1,.48,{gaps:o}),n.paint("#ede7d4"),0,.8));for(const a of[-1,1]){const c=s+a*H/2;e.add(n.solid(Wt([[new x(c,At,0),.3],[new x(c,At+.3,0),.5],[new x(c,0,0),.5],[new x(s+a,.77,0),.5],[new x(s+a,5.6,0),.5],[new x(s+a,5.95,0),.26]],.5,new x(0,0,1),.2),n.leadMaterial))}break}default:return null}return e}const pr=2*Math.PI;function ah(n,t,e,i){const s=Array.from({length:t*32+1},(o,a)=>i(a/32)),r=n.standard("enamelled-copper",{color:"#da762f",metalness:.62,roughness:.23});return n.solid(ci([s],e),r)}function Pf(n,t,e=!1){const i=new V,s=we(7.25,3.45,4.8,{chamfer:.75,segments:64}),r=e?8.9:3.85;e&&s.rotateX(Math.PI/2),i.add(n.solid(s,n.paint("#d9af32"),t,e?r:r-2.4,e?-2.4:0));const o=d=>Math.sign(d)*Math.pow(Math.abs(d),.48),a=e?-Math.PI/2+Math.PI/32:Math.PI,c=d=>{const h=a+pr*d/32,u=pr*d+(e?Math.PI/2:0),f=5.35+2.24*o(Math.sin(u)),p=t+f*Math.cos(h),_=f*Math.sin(h),m=-2.73*o(Math.cos(u));return e?new x(p,r+_,m):new x(p,r+m,_)};if(i.add(ah(n,31,.3,c)),e){for(const[d,h]of[[31,0],[0,2*t]]){const u=c(d);i.add(n.bentWire([u,new x(u.x,.76,0),new x(h,.76,0),new x(h,.14,0)],.3,n.metal("copper"),.4)),i.add(n.lead([new x(h,.14,0),new x(h,At,0)],.3))}return i}i.add(n.lead([new x(0,At,0),new x(0,.7,0),c(0)],.3));const l=Array.from({length:24},(d,h)=>{const u=(1-h/23)*Math.PI*.9;return new x(t+t*Math.cos(u),.42,t*Math.sin(u))});return i.add(n.bentWire([c(31),...l,new x(2*t,At,0)],.3,n.metal("copper"),.36)),i}function Mb(n,t,e){const i=new V,{centerX:s,depth:r}=Ot(t),o=t.id==="air-core-inductor",a=t.id==="tvs-diode",c=t.id==="ferrite-bead",l=o?9.45:a?7.5:c?6:t.id==="cement-resistor-5w"?22:35,d=r/2+(r>6?1:.5);for(const h of[-1,1]){const u=s+h*s,f=s+h*l/2;i.add(n.lead([new x(u,At,0),new x(u,d,0),new x(f,d,0)],o?.43:.36))}if(o){i.add(ah(n,9,.43,h=>new x(s+(h-4.5)*1.05,d+2.55*Math.cos(h*pr),2.55*Math.sin(h*pr))));for(const h of[s-l/2,s+l/2])i.add(n.bentWire([new x(h,d,0),new x(h,d+2.55,0)],.43,n.metal("copper")))}else if(a||c){const h=a?St(1.8,l):we(1.75,.49,l);i.add(n.solid(h.rotateZ(-Math.PI/2),n.paint(a?"#202126":"#404145"),s-l/2,d)),a?(i.add(n.solid(St(1.81,.92,{chamfer:.01}).rotateZ(-Math.PI/2),n.paint("#dedddd"),s+2.02,d)),vn(i,"TVS",3.2,1,new x(s-.65,d+1.82,0))):i.add(n.solid(St(.36,l).rotateZ(-Math.PI/2),n.leadMaterial,s-l/2,d))}else{i.add(n.box(l,r,r,n.paint("#eeeade",.88),new x(s,d,0),.45));for(const u of[-1,1])i.add(n.box(.1,r-1.8,r-1.8,n.paint("#d2cbbc"),new x(s+u*l/2,d,0),.04));const h=[t.fallbackLabel,e].filter(Boolean).join("  ");vn(i,h,l-4,3.9,new x(s,d+r/2+.02,0),"#454442")}return i}function yb(n,t,e){const i=new V,{centerX:s,width:r,depth:o}=Ot(t),a=2*s;switch(t.id){case"ir-led":return Ed(n,a,"#283b86");case"supercapacitor":return Wp(n,a,{diameter:r,height:20,leadPitch:5},e);case"toroidal-inductor-upright":return Pf(n,s,!0);case"toroidal-inductor":return Pf(n,s);case"cement-resistor-5w":case"cement-resistor-10w":case"ferrite-bead":case"tvs-diode":case"air-core-inductor":return Mb(n,t,e);case"photodiode":{We(i,n,t.pinOffsets,1.8),i.add(n.box(r,1.6,o,n.paint("#abbfc8",.18),new x(s,1.9,0),.24)),i.add(n.box(5.2,.1,3.9,n.metal("nickel"),new x(s,2.71,0))),i.add(n.box(3.2,.16,3.2,n.paint("#482939",.09),new x(s-.25,2.82,0)));for(let c=-3;c<=3;c++)i.add(n.box(3,.02,.034,n.metal("gold"),new x(s-.25,2.91,c*.38)));i.add(n.bentWire([new x(s+1,2.9,0),new x(s+1.6,3.1,0),new x(s+2.25,2.75,0)],.05,n.metal("gold"))),i.add(n.box(.36,.12,3.65,n.paint("#292730"),new x(s-2.61,2.72,0))),i.add(n.box(5.6,.52,4.4,n.standard("photodiode-window",{transparent:!0,opacity:.16,roughness:.08}),new x(s,2.93,0),.18));break}case"drum-inductor":{i.add(fr(n,a,s,1.6));const c=n.paint("#353539",.75);i.add(n.solid(St(2.4,8),c,s,1.45));for(const l of[.8,8.5])i.add(n.solid(St(4,1.5,{chamfer:.22}),c,s,l));i.add(ah(n,14,.21,l=>new x(s+3.56*Math.cos(l*pr),2.5+l*.415,3.56*Math.sin(l*pr)))),i.add(n.solid(St(.35,.02),n.paint("#c7b9a3"),s-2.08,10,-1.77)),e&&vn(i,e,5,1.65,new x(s,10.02,0));break}case"sip-network":{We(i,n,t.pinOffsets,1.6),i.add(n.box(r,4.6,o,n.paint("#8b3126",.32),new x(s,3.3,0),.42)),i.add(n.solid(St(.48,.02),n.paint("#fff1bd"),0,5.6)),vn(i,"7\xD7R",4,1.35,new x(s,5.63,0));const c=Ii(e||"7\xD7R",13,2.3,"#fff1bd");c.position.set(s,3.3,o/2+.02),i.add(c);break}case"tantalum-capacitor":case"ptc-thermistor":case"pptc":{const c=t.id==="tantalum-capacitor",l=t.id==="pptc",d=c?"#de6b19":l?"#eaa921":"#3396ae";i.add(fr(n,a,s,3.5));const h=c?Et([[0,0],[1.8,0],[2.4,.8],[2.5,2.4],[2.3,4.1],[1.8,5.4],[1.1,6.1],[0,6.4]]).scale(1,1,o/r):St(r/2,o,{chamfer:.8}).translate(0,-o/2,0).rotateX(Math.PI/2).scale(1,l?1.12:1,1),u=c?1.6:l?6.4:6;i.add(n.solid(h,n.paint(d,.33),s,u));const f=Ii(c?"+":t.fallbackLabel,c?1.3:5,1.6,c||l?"#472108":"#efffff");f.position.set(c?s-1.1:s,c?4:u,c?1.66:o/2+.02),i.add(f);break}default:return null}return i}const Vs=5,Pl=2.5,Ws=1.8,Cl=2.45,Sb=1,bb=new x(0,1,0);function wb(n,t){const e=new V,{left:i,right:s,front:r,back:o,centerZ:a}=Ot(t),c=n.metal("tin",.26),[l,...d]=t.pinOffsets.map(({dx:M,dy:v})=>({x:M*H,z:v*H})),h=2,u=2.6,f=d.map(({x:M,z:v})=>({side:v>a?"back":"front",from:M-h/2,to:M+h/2,top:Vs-u}));let p=_s({left:i,right:s,front:-o,back:-r},Vs,1,.8,{gaps:f,radius:.7,edge:.2}).rotateX(Math.PI).translate(0,Vs,0);p=si(p,[ss(Ws+.3,s,Pl,a,28),ss(Ws+.3,i+2,Pl,a,28)],{floor:!0});for(const{x:M,z:v}of d){const y=Math.sign(v-a),b=(w,A)=>X(6+w,2.4+w,.4).map(E=>new x(M+.9+E.x,A,a+y*3.75+E.y));p=si(p,[b(.3,Vs),b(0,Vs-.15),b(0,1)],{floor:!0});const S=[[M-1.7,4.75],[M+2,4.6],[M+3,2.9],[M+3.6,3.5]];e.add(n.solid(Wt(S.map(([w,A])=>[new x(w,2.75,a+y*A),2.7]),.25,bb,.5),c)),e.add(n.box(1.5,2.6,.35,c,new x(M,2.1,v)),Ke(n,M,v,1,.8,.35))}e.add(n.solid(p,n.blackPlasticMaterial),Ke(n,l.x,l.z,.5,.8,.35)),e.add(n.box(s-i-1.8,.3,r-o-1.8,n.blackPlasticMaterial,new x((i+s)/2,.25,a)));const _=.5,m=_+Sb,g=ii([[Ws,0],[Cl,0],[Cl,m-.2],[Cl-.2,m],[Ws+.2,m],[Ws,m-.2],[Ws,0]],36);return e.add(n.solid(g,n.metal("nickel"),s-_,Pl,a)),vn(e,"3.5",4.4,2,new x(i+3.1,Vs+.01,a),"#aeb8c4"),e}const Yp=.4,ch=17.5,Td=26.5,Cf=48.5,La=2.8,yi=Yp+ch/2,Lf=.9,Eb=1.3,Ia=n=>X(ch-2*n,Td-2*n,La-n,{x:-yi,steps:6});function Tb(n,t){const e=new V,[i,s]=t.pinOffsets.map(({dx:p,dy:_})=>({x:p*H,z:_*H})),r=(i.z+s.z)/2,o=i.x-1.4*H,a=o-8,c=a-Cf,l=n.metal("steel",.3),d=n.blackPlasticMaterial,h=Cf-2*Lf;e.add(n.solid(Ab(h),n.printed("battery-9v",1024,1792,(p,_,m)=>Rb(p,_,m,h),{roughness:.38}),c+Lf,0,r));for(const[p,_,m]of[[c,c+.5,l],[a-1.2,a-.9,n.paint("#2a2420",.7)]])e.add(n.solid(Hn(Ia(.12),1.2,{chamfer:.35,holes:[Ia(1.1)]}),l,p,0,r)),e.add(n.solid(Hn(Ia(1),.4,{chamfer:0}),m,_,0,r));e.add(n.solid(ii([[2.9,0],[2.9,2.5]],24),n.metal("nickel"),a-.5,yi,i.z)),e.add(n.solid(j(By(7.6),2.5,{chamfer:0}).rotateZ(-Math.PI/2),n.metal("nickel"),a-.5,yi,s.z));const u=a+Eb,f=1.4;e.add(n.solid(Hn(X(14,24,2.2,{x:-yi}),o-f-u,{chamfer:.5}),d,u,0,r)),e.add(n.solid(Hn(X(10.5,20.5,1.6,{x:-yi}),f+.5,{chamfer:.5,base:0}),d,o-f-.5,0,r));for(const[p,_]of[[i,"#d63a32"],[s,"#232529"]]){const m=(g,M)=>new x(g,M,p.z);e.add(n.solid(we(1.3,.6,1).rotateZ(-Math.PI/2),d,o-.3,yi,p.z)),e.add(n.bentWire([m(o-.5,yi),m(p.x,yi),m(p.x,1)],.65,n.paint(_,.45),2.4)),e.add(n.lead([m(p.x,1.5),m(p.x,At)],.36))}return e}function Ab(n){const t=[new J(-Yp,0),...Ia(0)],e=Hn(t,n,{chamfer:0}),i=[0];t.forEach((a,c)=>i.push(i[c]+a.distanceTo(t[(c+1)%t.length])));const s=i[t.length],r=e.getAttribute("position"),o=[];for(let a=0;a<r.count;a+=3){const c=[0,1,2].map(d=>{const h=new J(-r.getY(a+d),r.getZ(a+d));return i[t.findIndex(u=>u.distanceTo(h)<.001)]/s}),l=Math.max(...c)>.75;c.forEach((d,h)=>o.push(r.getX(a+h)/n,l&&d===0?1:d))}return e.setAttribute("uv",new Bt(o,2)),e}function Rb(n,t,e,i){const s=[ch,Td].map(c=>c-2*La),r=2*(s[0]+s[1])+2*Math.PI*La,o=s[1]/2+Math.PI*La/2+s[0]/2;n.scale(t/i,e/r),n.translate(i/2,r/2),n.fillStyle=bt("#1f2a3a"),n.fillRect(-i/2,-r/2,i,r),n.fillStyle=bt("#e8a33a");for(const c of[-1,1])n.fillRect(-i/2,c*(Td/2-2.6)-.45,i,.9);n.fillStyle=bt("#f1f5f9"),n.textAlign="center",n.textBaseline="middle";const a=(c,l,d,h,u=!1)=>{n.save(),n.translate(l,d),u&&n.rotate(Math.PI),Ee(n,c,40,h,"800"),n.fillText(c,0,h*.04),n.restore()};a("9V",-1.5,0,13),a("9V",-1.5,o,9),a("9V",1.5,-o,9,!0),a("+",i/2-3.6,-H*2.5,4.4),a("\u2212",i/2-3.6,H*2.5,4.4)}const Pb=2.4,Ur=2,Ll=1.2,Il=1.7,da=4.3,ha=7.9,ua=11.3,Cb=20.9;function If(n,t){const e=new V,i=n.metal("nickel"),s=n.paint(t,.4),r=(l,d,...h)=>e.add(n.solid(Et(h,{segments:36}),d,0,l,0));e.add(n.lead([new x(0,At,0),new x(0,.6,0)],.5)),r(0,i,[0,.3],[1.2,.3],[1.7,.7],[1.7,Ll]),e.add(n.solid(we(5.6,1.6,Il-Ll),n.metal("steel",.3),0,Ll,0));const o=n.solid(Ja(10.9,da-Il,1.6),i,0,Il,0);o.rotation.y=Math.PI/6,e.add(o),r(da,s,[0,0],[4.35,0],[4.5,.15],[4.5,2.7],[4.2,3.1],[3.4,3.1],[3.2,ha-da],[0,ha-da]),e.add(n.solid(Lb(Pb,ua-ha,.95),i,0,ha,0));const a=Cb-1.7;r(ua,s,[0,0],[4.7,0],[5,.3],[5,1.4]);const c=j(Sc(5.5,24,.45,.6),a-ua-.6,{chamfer:.4,holes:[ae(2.8,32)]});return c.userData.outline=!1,e.add(n.solid(c,s,0,ua+1.1,0)),r(a,s,[5,0],[5,.7],[4.4,1.4],[3.3,1.7],[2.95,1.7],[2.75,1.5]),r(a,i,[2.75,1.4],[2.75,1.75],[2.6,1.9],[Ur+.15,1.9],[Ur,1.75],[Ur,.6]),r(a,n.paint("#101215",.7),[Ur,.6],[Ur,-7],[0,-7]),e}function Lb(n,t,e){const i=Math.asin(e/n),s=(d,h,u)=>Array.from({length:u},(f,p)=>d+(h-d)*p/u),r=[...s(-Math.PI/2,-i,5),...s(-i,i,10),...s(i,Math.PI/2,5),Math.PI/2].map(d=>{const h=n*Math.sin(d),u=Math.sqrt(Math.max(0,e**2-h**2));return[0,t/2-u,t/2+u,t].map(f=>new x(h,f,n*Math.cos(d)))}),o=[],a=(d,h,u,f)=>o.push(d,h,u,d,u,f),c=d=>new x(d.x,d.y,-d.z),l=d=>new x(-d.x,d.y,-d.z);return r.slice(1).forEach((d,h)=>{const u=r[h];for(const f of[0,2])a(u[f],d[f],d[f+1],u[f+1]),a(l(u[f]),l(d[f]),l(d[f+1]),l(u[f+1]));a(u[1],d[1],c(d[1]),c(u[1])),a(d[2],u[2],c(u[2]),c(d[2]))}),gs(new oe().setFromPoints(o),40)}const Hi=1.5,Df=6,Uf=2.4,Nf=3.7,fa={radius:1.85,depth:.4};function Ib(n,t,e){const i=new V,s=e*Math.sqrt(3),r=n.metal("brass"),o=Math.PI/6,a=n.solid(Ja(s,t,fa.radius),r),c=n.solid(Ja(s,Uf,Hi),n.metal("nickel"),0,Ie-Uf,0);for(const f of[a,c])f.rotation.y=o,i.add(f);i.add(n.solid(Rp(Hi,Df+.3,{pitch:.5}),r,0,-Df,0));const l=t-fa.depth,d=Hi-.26;i.add(n.solid(Et([[Hi,l],[fa.radius,t]].map(([f,p])=>[f,p]).reverse(),{segments:32}),r));const h=Array.from({length:15},(f,p)=>[p%2?d:Hi-.1,l-p*(Nf-fa.depth)/14]),u=n.paint("#5a3a16",.6);return i.add(n.solid(Et([[Hi+.05,l],...h],{segments:24,crease:10}),u)),i.add(n.solid(St(Hi,.2,{chamfer:0}),u,0,t-Nf-.1,0)),i}const Db={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,14],I:[14,4,4,4,4,4,14],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],2:[14,17,1,6,8,16,31],4:[2,6,10,18,31,2,2],6:[6,8,16,30,17,17,14],".":[0,0,0,0,0,12,12],"\xB0":[12,18,12,0,0,0,0]};function Ad(n,t,e,i,s){Array.from(t).forEach((r,o)=>{var a;return(a=Db[r])==null?void 0:a.forEach((c,l)=>{for(let d=0;d<5;d++)c>>4-d&1&&n.fillRect(e+(o*6+d)*s,i+l*s,s*.88,s*.88)})})}function Zp(n,t,[e,i],s,r){const o=Math.min(48,1600/e),a=n.printed(`screen:${t}`,e*o,i*o,r,{roughness:.14,envMapIntensity:.15,emissive:"#ffffff",emissiveIntensity:s});return a.emissiveMap=a.map,n.solid(cn(X(e,i)),a)}const jp=(n,t,e)=>[-1,1].flatMap(i=>[-1,1].map(s=>({x:i*t,z:s*e,r:n,ring:.4}))),Of={drills:jp(1.1,11.6,11.8),parts(n){const{kit:t}=n,e=t.standard("oled-glass",{color:"#07080b",roughness:.08,envMapIntensity:.35}),i=n.at(0,0);i.add(t.box(26.6,.5,18.6,e,new x(0,.3,.95),.08)),i.add(t.box(26.6,.48,14.6,e,new x(0,.79,-1.05),.08)),i.add(t.box(19,.22,1.1,t.paint("#3a4048",.2),new x(0,.66,7.4),0)),i.add(t.solid(Wt([[new x(0,.62,8.5),13],[new x(0,.62,10.5),13],[new x(0,.08,10.9),11],[new x(0,.08,13),11]],.1,new x(1,0,0),.25),t.paint("#a3621f",.35)));const s=Zp(t,"oled",[21.8,11],1,(r,o,a)=>{const c=o/128;r.fillStyle="#030406",r.fillRect(0,0,o,a),r.fillStyle="#f3c63a",Ad(r,"PERFBOARD",3*c,4*c,c);for(const[l,d,h,u]of[[108,4,17,1],[108,10,17,1],[108,4,1,7],[124,4,1,7],[125,6,2,3],[110,6,10,3]])r.fillRect(l*c,d*c,h*c,u*c);r.fillStyle="#5fd0f5",Ad(r,"24.6\xB0C",3*c,21*c,c*2);for(let l=0;l<122;l++){const d=53-Math.round(5*Math.sin(l/11)+3*Math.sin(l/4.3));r.fillRect((3+l)*c,d*c,c,c*1.6)}for(let l=0;l<5;l++)r.fillRect((86+l*8)*c,(36-l*3-l%2*2)*c,5*c,(3+l*3+l%2*2)*c)});s.position.set(0,1.04,-.3),i.add(s)}},Ub={drills:jp(1.5,37.5,15.5),print:n=>n.text("LCD 1602",27.5,16.2,14,1.6),parts(n){const{kit:t}=n,[e,i,s]=[71.3,26.4,6.8],r=X(64.5,14.4,.5),o=t.paint("#1b1d20",.34),a=1.1,c=n.at(0,1);c.add(t.solid(j(X(e,i,.5),s-a,{chamfer:0,base:.1}),o)),c.add(t.solid(j(X(e,i,.5),a,{chamfer:.4,base:0,holes:[r]}),o,0,s-a,0));for(const d of[-1,1])for(const h of[-26,-9,9,26]){const u=t.box(2.6,.5,1.1,o,new x(h,.25,d*(i/2+.25)),0);u.rotation.y=.35,c.add(u)}const l=Zp(t,"lcd",[64.5,14.4],.55,(d,h,u)=>{const f=h/64.5;d.fillStyle=bt("#1737b8"),d.fillRect(0,0,h,u);const p=.62*f;["PERFBOARD","DESIGNER"].forEach((_,m)=>{var g;for(let M=0;M<16;M++){const[v,y]=[(4.3+M*3.52)*f,(1.35+m*6.1)*f];d.fillStyle="#2349d6",d.fillRect(v-p*.15,y-p*.15,p*5.2,p*8.2),d.fillStyle="#f2f6ff",Ad(d,(g=_[M])!=null?g:"",v,y,p)}})});l.position.y=s-a+.05,c.add(l);for(const d of[-1.4,1.4])c.add(t.box(1.6,.35,1,t.metal("tin"),new x(e/2+1,.18,d),0))}};function Pc(n,t,e,i,{cross:s=!1,turn:r=.5}={}){const o=new V,a=Math.min(e*.5,t*.35),c=t*.24,l=Math.asin(c/2/t)*180/Math.PI;if(o.add(n.solid(St(t,e-a,{chamfer:0,segments:24}),i)),s){const[d,h]=[c/2,t*.6],u=Ct([d,h],[-d,h],[-d,d],[-h,d],[-h,-d],[-d,-d],[-d,-h],[d,-h],[d,-d],[h,-d],[h,d],[d,d]);o.add(n.solid(j(ae(t,24),a,{chamfer:t*.12,base:0,holes:[u]}),i,0,e-a,0))}else for(const d of[0,Math.PI]){const h=n.solid(j(Rt(0,0,t,l,180-l,14),a,{chamfer:t*.1,base:0}),i,0,e-a,0);h.rotation.y=d,o.add(h)}return o.rotation.y=r,o}function li(n,t,e,{bore:i=0,pitch:s=.75,metal:r=n.metal("nickel")}={}){const o=new V;return o.add(n.solid(Rp(t,e,{bore:i,pitch:s}),r)),o}function us(n,t,e,i,{washer:s=0,turn:r=.2,metal:o=n.metal("nickel")}={}){const a=new V;s&&a.add(n.solid(we(t*.6,i,s,{chamfer:.08}),n.metal("steel",.3)));const c=n.solid(Ja(t,e,i),o,0,s,0);return c.rotation.y=r,a.add(c),a}function Cc(n,t,e,{neck:i=1.2,teeth:s=18,slot:r=.9,metal:o=n.metal("aluminium",.32)}={}){const a=new V,c=Math.min(3,(e-i)*.45);a.add(n.solid(St(t*.9,i+.1,{chamfer:0}),o));const l=Sc(t,s,t*.08),d=j(l,e-i-c,{chamfer:0,base:.15});d.userData.outline=!1,a.add(n.solid(d,o,0,i,0));const h=l.filter(p=>p.y>r/2),u=h.findIndex((p,_)=>p.distanceTo(h[(_+h.length-1)%h.length])>r),f=[...h.slice(u),...h.slice(0,u)];for(const p of[0,Math.PI]){const _=j(f,c,{chamfer:.2,base:0});_.userData.outline=!1;const m=n.solid(_,o,0,e-c,0);m.rotation.y=p,a.add(m)}return a}function Nb(n,t,e,{flat:i=e*.6,metal:s=n.metal("steel",.3)}={}){const r=new V;return r.add(n.solid(St(t,e-i,{chamfer:0}),s)),r.add(n.solid(j(ja(t,t*.5),i,{chamfer:.15,base:0}),s,0,e-i,0)),r}function Lc(n,t,e,i=.5){const s=e/2,r=At,o=Ct([s,t],[-s,t],[-s,r+s*.6],[-s*.5,r],[s*.5,r],[s,r+s*.6]),a=n.solid(j(o,i,{chamfer:.06,holes:[X(e*.42,1.25,1,{z:-1.45,steps:3})]}),n.leadMaterial);return a.geometry.rotateX(-Math.PI/2).translate(0,0,i/2),a}function lh(n,t,e,i,s,r,o){const a=new x(i.x,.9,i.z),c=new xp(t,t.clone().add(e),a.clone().setY(a.y+s),a);return[n.solid(ci([c.getPoints(24)],r,12),n.paint(o,.4)),n.lead([new x(i.x,1.4,i.z),new x(i.x,At,i.z)])]}const Ob={pole:5.08,height:8.8,opening:[4.1,4.1],entry:3.6,well:1.95,screw:1.72,step:[[-2.35,8.8],[-.95,6.35],[0,6.15]],edge:.22},Fb={pole:2.54,height:7.1,opening:[2.02,2.9],entry:2.9,well:1,screw:.88,step:[[-1.75,7.1],[-.7,4.95],[0,4.8]],edge:.13},Dl=.35;function Jp(n,t){const e=new V,{front:i,back:s,left:r}=Ot(t),[o,a]=t.pinOffsets,c=Math.abs(a.dx-o.dx)===1?Fb:Ob,{pole:l,height:d,opening:[h,u],entry:f,well:p,screw:_,edge:m}=c,g=n.paint("#17935c",.45),M=c.step.map(([G,K])=>[i+G,K]),v=s+(M[0][0]-s)*.52,y=d-m*3.5-_*.75,b=hb([s,0],[s,d],...M,[i,0],[i-1.1,0],[i-1.1,Dl],[s+1.1,Dl],[s+1.1,0]),S=(G,K)=>ae(G,28).map(Y=>new x(l/2+Y.x,K,v+Y.y)),w=(G,K,Y)=>X(G,K).map($=>new x(l/2+$.x,f+$.y,Y)),A=m*2,E=[h-A*1.2,u-A*1.4];let T=Hn(ls(b,m*.6,1),l,{chamfer:m});T=si(T,[S(p+m*.6,d),S(p,d-m*.6),S(p,y)],{floor:!0}),T=si(T,[w(h,u,i),w(...E,i-A),w(...E,i-A*1.6)]);const L=m*1.6,N=Dl+.3,B=f+u*.42,I=[s+(i-s)*.24,s+(i-s)*.7];let O=T;for(const G of I){const K=j(Ct([.1,m*2],[-L,m*2.8],[-L,-m*2.8],[.1,-m*2]),B-N-.1,{chamfer:.06});e.add(n.solid(K,g,r,N,G));const Y=$=>X(m*6.4,B-N).map(et=>new x($,(N+B)/2+et.y,G+et.x));O=si(O,[Y(l),Y(l-L)],{floor:!0})}return t.pinOffsets.forEach(({dx:G},K,{length:Y})=>{const $=G*H;e.add(n.solid(K===Y-1?O:T,g,$-l/2));const et=Pc(n,_,_*.75,n.metal("tin"),{turn:-.75-K*.4});et.position.set($,y,v),e.add(et);const nt=zb(n,E,m*1.5);nt.position.set($,f,i-A*1.6),e.add(nt)}),We(e,n,t.pinOffsets,f-E[1]/2,.8,.7),e}function zb(n,[t,e],i){const s=new V,r=n.metal("nickel"),o=.6,[a,c]=[t-i*2,e-i*2],l=j(X(t+i,e+i),o,{chamfer:0,holes:[X(a,c)]}).rotateX(Math.PI/2);s.add(n.solid(l,r,0,0,-o));const d=pb([-o,-4.8].map(u=>X(a,c).map(f=>new x(f.x,f.y,u))));s.add(n.solid(d,n.paint("#0d2a20",.8)));const h=Wt([[new x(0,.3,0),a*.8],[new x(0,0,-.7),a*.8],[new x(0,0,-3),a*.8]],.3,new x(1,0,0));return s.add(n.solid(h,r,0,c/2-i*.8,-o-.1)),s}const Bb="#1f2225",[mi,pa,Ul,Hb]=["#ff5a4d","#5fe08a","#5aa2ff","#ffc04a"],Zr=(n,...t)=>t.map(([e,i])=>({x:e,z:i,r:n,ring:.4})),gi=(n,t,e)=>Zr(n,[-t,e],[t,e]);function Gb(n,t){const{kit:e}=n,[i,s,r]=[16.1,13.4,25.2],o=n.at(0,t),a=e.metal("nickel",.3),c=e.paint(Bb,.5),l=(f,p,_,m)=>j(f,p,m).rotateX(-Math.PI/2).translate(0,0,_+p),d=X(i,s,.4,{z:s/2+.1}),h=X(i-.7,s-.7,.2,{z:s/2+.1});o.add(e.solid(l(d,r,0,{chamfer:.08,holes:[h]}),a)),o.add(e.solid(l(X(i-.4,s-.4,0,{z:s/2+.1}),.3,r-.4,{chamfer:0}),a));const u=Ct([6,2.2],[6,9.4],[3.2,9.4],[3.2,10.9],[1.7,10.9],[1.7,12],[-1.7,12],[-1.7,10.9],[-3.2,10.9],[-3.2,9.4],[-6,9.4],[-6,2.2]);o.add(e.solid(l(h,11.5,.25,{chamfer:0,holes:[u]}),c)),o.add(e.solid(l(h,.4,11.6,{chamfer:0}),e.paint("#0d0f11",.7)));for(const f of[-1,1]){const p=f>0?"#65d071":"#f2b33d";o.add(e.box(3,1.7,.4,e.standard(`pcb-led:${p}`,{color:p,roughness:.25,emissive:p,emissiveIntensity:.35}),new x(f*5.6,12,.2),.1));for(const _ of[4.2,9.4])o.add(e.solid(Wt([[new x(f*(i/2+.02),_,8.2),1.6],[new x(f*(i/2+.45),_,4.2),1.6],[new x(f*(i/2+.05),_,2.4),1.1]],.15,new x(0,1,0),.4),a));o.add(e.solid(Wt([[new x(f*4.4,s+.12,8),2.4],[new x(f*4.4,s+.5,4),2.4],[new x(f*4.4,s+.14,2.2),1.7]],.15,new x(1,0,0),.4),a))}for(let f=0;f<8;f++){const p=(f-3.5)*1.02;o.add(e.solid(Wt([[new x(p,2.5,1.4),.42],[new x(p,2.7,3),.42],[new x(p,5.4,9.8),.42]],.25,new x(1,0,0),.4),e.metal("gold")))}n.mark("HanRun",0,t+13,s+.1,10,2.6,{color:"#40464e"}),n.mark("HR961160C",0,t+16,s+.1,9,1.6,{color:"#40464e"})}const Vb=n=>n.printed("sim800l",632,556,(t,e,i)=>{t.scale(e/316,i/278);const s=bt("#c63849"),r=bt("#40464e");t.fillStyle=bt("#f5f4ed"),t.fillRect(0,0,316,278),t.fillStyle=s,t.fillRect(0,0,316,12),t.fillRect(0,0,99,73),t.fillStyle="#ffffff",t.font="bold 28px Arial",t.fillText("SIM",22,53),t.fillStyle=r,t.font="bold 36px Arial",t.fillText("SIM800L",128,55),t.fillText("CE",48,173);for(const[o,a,c]of[[19,96,268],[19,112,147],[19,218,119],[19,234,90]])t.fillRect(o,a,c,7);t.lineWidth=10,t.strokeStyle=r,t.stroke(new Path2D("M184 132h32v32h-32Z M255 132h32v32h-32Z M184 204h32v32h-32Z M233 127v49h-50 M280 181h-26v23h-20v36h23v-17h26v17 M217 188h17"))},{roughness:.55});function Wb(n,t){const e=[],i=[],s=[];[[0,14,1],[14,34,8],[34,55,16],[55,75,16],[75,90,16]].forEach(([c,l,d],h)=>{for(let u=0;u<d;u++){const f=e.length/3,p=64/d;for(let _=0;_<=3;_++)for(let m=0;m<=p;m++){const g=(c+(l-c)*_/3)*Math.PI/180,M=(u+m/p+h%2/2)/d*Math.PI*2,[v,y,b,S]=[Math.sin(g),Math.cos(g),Math.cos(M),Math.sin(M)];e.push(n*v*b,t*y,n*v*S);const[w,A]=[d===1?0:m/p*2-1,_/3*2-1],E=.34;if(new x(v*b/n,y/t,v*S/n).normalize().addScaledVector(new x(-S,0,b),w*E).addScaledVector(new x(y*b,-v,y*S),A*E).normalize().toArray(i,i.length),_&&m){const[T,L]=[f+_*(p+1)+m,f+_*(p+1)+m-1],[N,B]=[T-p-1,L-p-1];s.push(B,N,T,B,T,L)}}}});const a=new oe;return a.setAttribute("position",new Bt(e,3)),a.setAttribute("normal",new Bt(i,3)),a.setIndex(s),a}const Ff=(n,t,e)=>({print:i=>i.text(e,0,(n+t)/2+Math.sign(t)*.4,5.4,1.2,{weight:"700"}),parts(i){i.flatChip(0,n,5,{pads:7,height:.9,mark:e}),i.smallTrimmer(0,t,3.4,1.7);const s=-t*1.13;i.small("crc",90,[-1.8,s],[0,s],[1.8,s]);for(const r of[-1.4,1.4])i.resistor(r,n-Math.sign(t)*3.6,0,2)}}),Kp={"oled-ssd1306-i2c":Of,"oled-ssd1306-spi":Of,"lcd-1602":Ub,"mpu6050-gy521":{drills:gi(1.2,8.4,-5.9),print(n){n.text("GY-521",-4.6,2.9,8,1.7,{weight:"700"}),n.line([-1.6,-6.4],[2.6,-6.4],[2,-7]),n.line([2.6,-6.4],[2,-5.8]),n.text("X",3.6,-6.4,1.2,1.1),n.line([-1.6,-6.4],[-1.6,-4.4]),n.text("Y",-2.6,-4.8,1.2,1.1)},parts(n){n.flatChip(0,-1.4,4,{height:.87,mark:"MPU6050"}),n.sot(5.4,1.9,90,[3,2]),n.small("rrcc",0,[-5.2,-3.4],[-5.2,-1.6],[5.2,-3.4],[5.2,-1.6]),n.led(-8.6,1.2,pa,90)}},"bme280-i2c":{drills:gi(1,3.9,-6),print:n=>n.text("BME280",0,2.9,7.6,1.5,{weight:"700"}),parts(n){n.sensor(0,-3,[2.5,2.5,.9]),n.sot(0,.8,90),n.small("rrcc",90,[-3.7,.4],[3.7,.4],[-2.6,-3],[2.6,-3])}},"bmp280-6pin":{drills:gi(1,5.8,-4.2),print:n=>n.text("BMP280",0,1.1,8,1.6,{weight:"700"}),parts(n){n.sensor(0,-3,[2.5,2,.8]),n.small("crrc",90,[-3.6,-1.4],[3.6,-1.4],[-5.4,-1.4],[5.4,-1.4])}},"ads1115-module":{drills:gi(1.2,12.2,-7.2),print:n=>n.text("ADS1115",0,3.6,12,2,{weight:"700"}),parts(n){n.chip(0,-3,{size:[3,3.2],height:.98,legs:5,pitch:.55,reach:.9,legWidth:.26,turn:90,mark:"BOGI"}),n.small("rrrr",0,[-6.5,.4],[-4,.4],[4,.4],[6.5,.4]),n.small("cc",90,[-4,-3],[4,-3])}},"esp-01":{print:n=>n.text("ESP-01",-4.1,4.5,4.6,1.2,{weight:"700"}),parts(n){n.antenna(-1.9,-8.9,7.6,4.8,6,!0),n.flatChip(0,-1.6,4.8,{pads:8,mark:"ESP8266"}),n.crystal(-4.8,-1.9,90,[2.8,2]),n.chip(1.9,3.6,{size:[2.6,3.6],height:1.3,legs:4,pitch:.85,reach:.7,legWidth:.36,turn:90}),n.small("cr",90,[4.2,-3],[4.2,-.6]),n.led(6,-3.4,Ul,90),n.led(6,-.6,mi,90),n.small("cr",0,[-5,2.6],[-2.8,2.6])}},nrf24l01:{print:n=>n.text("nRF24L01+",.4,6.7,9,1.1,{weight:"700"}),parts(n){n.antenna(10.9,0,4.8,12.4,6),n.flatChip(.2,-2,4,{pads:5,mark:"NRF24"}),n.canCrystal(-.5,3.6,0,"16.000",[8.4,3.2,2.4]),n.small("ccr",0,[5.6,-5],[5.6,-3.2],[5.6,-1.2]),n.small("rcc",90,[-4.6,-5],[-4.6,-2.4],[-3,-5.4]),n.capacitor(5.6,1,0,2)}},"hc-05":{print:n=>n.text("HC-05",0,9.2,8,2,{weight:"700"}),parts(n){n.daughter(0,-5.9,[12.7,24.4],{key:"hc-05",mask:"#23694a",pads:11,clear:5},t=>{t.antenna(0,-9.9,9.6,3.2,7),t.flatChip(0,-2,5.6,{pads:9,height:.8,mark:"BC417"}),t.flatChip(0,5.4,4.4,{pads:6,height:.75,mark:"MX29"}),t.crystal(-3.8,9.6,0,[2.6,1.8]),t.small("ccrc",90,[-4.2,-3],[4.2,-3],[4.2,-.4],[2.6,9.6])}),n.sot(-3.8,12.7,90,[3,2]),n.button(3.8,12.6,0,{size:[3.8,2.8],height:1.6}),n.led(0,12.6,mi,90)}},"gps-neo6m":{drills:Zr(1.5,[-10.4,-15.4],[10.4,-15.4],[-10.4,13],[10.4,13]),print:n=>n.text("GY-GPS6MV2",0,12.2,12,1.7,{weight:"700"}),parts(n){n.shield(0,-5.4,12.6,12.2,2.4,["u-blox","NEO-6M","0-001"]);const t=n.at(-4.4,5);t.add(n.kit.solid(St(3.1,1.9,{chamfer:.25}),n.kit.metal("nickel"))),t.add(n.kit.solid(St(2.4,.05,{chamfer:0}),n.kit.metal("steel"),0,1.9,0)),n.aerialSocket(5.9,4.4),n.chip(1.2,5.2,{size:[2.6,3],height:1.3,legs:4,pitch:.7,reach:.6,legWidth:.3,turn:90}),n.sot(6,8.6,90,[3,2]),n.led(-8.4,9.4,mi,90),n.small("rcr",0,[-9,0],[-9,2],[9,0])}},"sim800l-evb":{drills:Zr(2,[-16.55,-10.55],[16.55,-10.55],[-16.55,10.55]),print(n){n.text("SIM800L EVB",-1.7,-6.7,15,2.2,{weight:"700"}),n.text("NET",-2.2,-9.4,2.6,.9),n.text("RING",1.6,-9.4,2.6,.9)},parts(n){const{kit:t}=n;n.shield(-1.6,4,17.5,15.6,2.4),n.at(-1.6,4,0,2.415).add(t.solid(cn(X(15.8,13.9)),Vb(t))),n.aerialSocket(-6.5,-10.8),n.led(-2.2,-11.4,Hb),n.led(1.6,-11.4,pa);for(const s of[8,11.8])n.diode(s,-9.4,90);n.chip(10.4,-.6,{size:[2.6,3],height:1.2,legs:4,pitch:.7,reach:.6,legWidth:.3});const e=n.at(-13.7,1.6,90);e.add(t.solid(j(X(7.3,4.3),3.2,{chamfer:.2}),t.paint("#d39a22",.5)),t.box(1,.03,3.7,t.paint("#7b3d12",.5),new x(-2.6,3.21,0),0));for(const s of[-1,1])e.add(t.box(.4,1.5,2.6,t.metal("tin"),new x(s*3.75,.75,0),.05));n.small("rrcrrcc",0,[-12.3,-6],[-12.3,-4.2],[9,-4.3],[12,-4.3],[8.8,3.4],[11.8,3.4],[11.8,5.4]),n.capacitor(9.6,8.6,90,3.2),n.below(Ha).cardSocket(2.5,-5,[15.6,16,1.5],{contacts:6})}},"w5500-lite":{overhang:3,unnamed:!0,print:n=>n.text("W5500 Lite",0,12.4,12,1.6,{weight:"700"}),parts(n){Gb(n,-14);const t=n.below(Ha);t.chip(0,0,{size:[6.8,6.8],height:1.2,legs:12,pitch:.48,four:!0,reach:.8,legWidth:.24,turn:45,mark:"W5500"}),t.crystal(6.1,3.3,90),t.finish("w5500:under")}},"ds3231-module":{drills:gi(1.5,9,-17),print:n=>n.text("DS3231 RTC",0,13.2,12,1.7,{weight:"700"}),parts(n){const{kit:t}=n,e=n.at(0,-8.2),i=t.metal("steel",.3),s=t.metal("nickel");e.add(t.solid(Et([[0,.25],[7,.25],[7.7,.55],[7.8,1],[7.8,2.7],[7.55,2.95],[6.6,2.95],[6.45,3.05],[0,3.05]],{segments:44}),s)),e.add(t.solid(Wt([[new x(-9.6,.12,0),4],[new x(-8.2,.12,0),4],[new x(-8.15,3.15,0),5],[new x(-4.8,3.2,0),3.2]],.2,new x(0,0,1),.4),i)),e.add(t.solid(Wt([[new x(9.6,.12,0),4],[new x(8.2,.12,0),4],[new x(8.15,3.15,0),5],[new x(6.4,3.2,0),4]],.2,new x(0,0,1),.4),i)),n.mark("CR2032",1,-9.6,3.07,8,1.9,{color:"#4a5057"}),n.mark("3V  +",1,-7,3.07,5,1.7,{color:"#4a5057"}),n.chip(-1.4,4.7,{size:[4.8,8.4],height:2,legs:8,pitch:1.02,reach:.9,legWidth:.42,turn:90,mark:"DS3231SN"}),n.chip(7,4.4,{size:[2.6,3],height:1.3,legs:4,pitch:.7,reach:.6,legWidth:.3,turn:90}),n.small("rrcr",90,[-7.4,9.8],[-5.2,9.8],[5.2,9.8],[7.4,9.8]),n.led(-8.6,4.6,mi,90)}},"microsd-module":{drills:Zr(1.3,[-10.1,-19.1],[10.1,-19.1],[-10.1,13.2],[10.1,13.2]),print:n=>n.text("MicroSD Card",0,13,13,1.8,{weight:"700"}),parts(n){n.cardSocket(0,-12.2,[15,15.6,1.85],{mark:"microSD"}),n.chip(-3.4,3.6,{size:[3.7,7],height:1.45,legs:7,pitch:1,reach:.8,legWidth:.38,turn:90,mark:"LVC125A"}),n.regulator(6.2,3.6,0,{size:[2.6,4.8,1.5]}),n.small("rrrc",90,[-4,8.9],[-1.4,8.9],[1.2,8.9],[4.4,8.9]),n.capacitor(-9.4,3.4,90,2)}},"microsd-mini":{overhang:2,drills:gi(1,7.15,4.8),print:n=>n.frame(0,6.6,11.6,0,0,.12),parts(n){n.cardSocket(0,-3.9,[13,12.2,1.78],{mark:"microSD"}),n.small("rrrc",0,[-4.2,4.6],[-1.45,4.6],[1.3,4.6],[4.05,4.6])}},"lm2596-module":{drills:Zr(1.5,[-17.2,6.3],[17.2,-6.3]),print:n=>n.text("LM2596",8.6,9.1,8,1.5,{weight:"700"}),parts(n){n.capacitorCan(-15.4,0,7.6,7.7,"100",90),n.capacitorCan(15.4,0,7.6,7.7,"220",90),n.coil(-5.9,-3.6,9,5,"470"),n.regulator(5.2,-3.2,90,{mark:"LM2596S",size:[6.4,8.6,4],legs:5}),n.trimmer(-3,6.4),n.diode(5.6,6.4,180),n.small("rcr",90,[10,6.6],[12,6.6],[-9.4,6.6]),n.led(9.8,-8.6,mi)}},"mp1584-module":{print:n=>n.text("MP1584EN",-2,6.6,8,1.3,{weight:"700"}),parts(n){n.coil(4.3,-.8,6.6,3,"8R2"),n.chip(-3.6,-3.2,{size:[3.6,4.4],height:1.4,legs:4,pitch:1.15,reach:.9,turn:90,mark:"1584"}),n.smallTrimmer(-5.2,3,3.6,1.8),n.small("rrc",0,[-1.2,2],[-1.2,3.8],[4.2,4]),n.capacitor(4.2,-6,0,2),n.small("cr",90,[-7.8,-2.8],[.2,-6.6])}},"mt3608-module":{print:n=>n.text("MT3608",.6,6.4,8,1.4,{weight:"700"}),parts(n){n.coil(-7,-.6,6.6,3.2,"220"),n.sot(.4,-4,90,[3,3],[1.6,2.9,1.1]),n.diode(.6,.6),n.trimmer(8.4,1.8),n.capacitor(-12.4,-.6,90,3.2),n.capacitor(13.8,-3.6,90,3.2),n.small("rr",0,[7,-4.6],[10,-4.6])}},"tp4056-module":{print:n=>n.text("TP4056",1,6.7,7,1.4,{weight:"700"}),parts(n){n.usb("micro",-13,0,-90),n.chip(-1.4,.4,{size:[3.9,4.9],height:1.5,legs:4,pitch:1.27,turn:90,mark:"TP4056"}),n.led(-2.2,-6,mi),n.led(1.2,-6,Ul),n.sot(5.6,-3.2,90,[3,3],[1.6,2.9,1.1]),n.chip(5.8,2.4,{size:[2.9,3.2],height:1.1,legs:4,pitch:.65,reach:.8,legWidth:.28,turn:90}),n.small("rrrc",90,[-6.6,-5.6],[-5.4,5.4],[-3.6,5.4],[3,.4])}},a4988:Ff(-2,6,"A4988"),drv8825:Ff(2,-6,"DRV8825"),"relay-module":{print(n){n.text("1 Relay Module",0,19.6,13,1.7,{weight:"700"}),["NO","COM","NC"].forEach((t,e)=>n.text(t,(e-1)*5.08,-14.9,3.6,1.1))},parts(n){const{kit:t}=n,e=zm("screw-terminal-3");if(e){const r=Jp(t,e),o=Ot(e);r.position.set(-o.centerX,0,-o.centerZ),n.at(0,-20.4,180).add(r)}const i=n.at(0,-4.2),s=t.paint("#2159b8",.42);i.add(t.solid(zt(X(15.2,19,.5),[[.1,.1],[.3,0],[1.2,0],[1.3,.12],[14.8,.3],[15.25,.45],[15.5,.9]]),s)),i.add(t.solid(we(.7,.4,.25,{segments:16}),s,5.6,15.45,-7.6)),[["SONGLE",2.3],["SRD-05VDC-SL-C",1.5],["10A 250VAC",1.4],["10A 30VDC",1.4]].forEach(([r,o],a)=>n.mark(`${r}`,0,[-7.6,-5,-2.8,-.9][a],15.5,12,Number(o),{color:"#e8eef8"})),n.chip(-6,11.2,{size:[2.6,3],height:1.3,legs:2,pitch:1.6,reach:.7,legWidth:.5}),n.diode(1.6,9.4,180,[3,1.7,1.3]),n.sot(1.6,13,90),n.led(7.6,9,mi),n.led(7.6,13,pa),n.small("rrr",90,[-2.4,16.4],[0,16.4],[2.4,16.4])}},"dfplayer-mini":{unnamed:!0,print:n=>n.text("DFPlayer Mini",0,9.2,9,1.1,{weight:"700"}),parts(n){n.cardSocket(0,-5,[12.4,10.6,1.8],{mark:"TF"}),n.chip(0,4,{size:[3.7,8.4],height:1.45,legs:8,pitch:1.02,reach:.8,legWidth:.38,turn:90,mark:"YX5200"}),n.led(-2.8,7.6,Ul),n.small("cr",0,[0,7.6],[2.8,7.6])}},"arduino-pro-mini":{drills:Array.from({length:6},(n,t)=>({x:(t-2.5)*2.54,z:-15.1,r:.5,ring:.42})),print:n=>n.text("PRO MINI",0,6.6,8.2,1.5,{weight:"700"}),parts(n){n.button(0,-10.8,0,{size:[4.4,3],height:1.8,color:"#e9e7df"}),n.chip(0,-.8,{size:[6.2,6.2],height:1.1,legs:8,pitch:.62,four:!0,reach:.85,legWidth:.32,turn:45,mark:"328P"}),n.small("cc",90,[-3.4,-6.4],[3.4,-6.4]),n.led(0,-7,pa),n.crystal(0,10.4,0,[3.2,1.6]),n.sot(-2.4,13.6,90),n.led(2.4,13.4,mi)}},"micro-usb-breakout":{drills:gi(1.3,5.7,.1),print:n=>n.text("Micro USB",0,1.4,8,1.5,{weight:"700"}),parts:n=>n.usb("micro",0,-7.6)},"usb-c-power-breakout":{parts(n){n.usb("c",0,-6.15),n.small("rr",0,[0,3.2],[0,4.7])}},"pir-hc-sr501":{drills:gi(1,14,0),parts(n){const{kit:t}=n,e=t.paint("#eeeee7",.42),i=n.at(0,0);i.add(t.solid(j(X(23.6,23.6,1),2.2,{chamfer:.3}),e)),i.add(t.solid(St(11.6,1,{chamfer:.25,base:0,segments:48}),e,0,2.2,0)),i.add(t.solid(Wb(11.2,11),t.paint("#f4f4ee",.38),0,3.1,0))}},"pam8403-module":{print:n=>n.text("PAM8403",.6,-12.6,8,1.3,{weight:"700"}),parts(n){const{kit:t}=n;n.chip(-.8,-7.6,{size:[3.9,8.2],height:1.5,legs:8,pitch:.98,legWidth:.4,turn:90,mark:"PAM8403"}),n.capacitorCan(-.6,0,6,5.4,"470",90),n.capacitor(7,-10,90,2),n.small("rrccr",90,[7,-6.4],[5.2,-2.6],[7,-2.6],[5.2,.6],[7,.6]);const e=n.at(-1.6,9);e.add(t.solid(zt(X(11.6,9.4,.5),[[.4,.1],[.5,0],[8.6,.05],[9,.45]]),t.paint("#17776a",.45))),e.add(t.box(1.2,9.6,9.9,t.metal("nickel"),new x(6.3,4.9,0),.1));for(const r of[-1,1])e.add(t.box(3,.4,.5,t.metal("nickel"),new x(5,9.1,r*3),0));const i=new V;i.add(li(t,3.4,4.6));const s=Cc(t,3,9.8);s.position.y=4.6,i.add(s),i.position.set(6.9,4.7,0),i.rotation.z=-Math.PI/2,e.add(i),n.mark("VOLUME",-2.4,9,9,8,1.7,{color:"#dcebe8"})}}};function Xb(n){return n in Kp}function kb(n,t,e,i,s=!1){return Fp(n,e,Kp[t],{key:t,wireLegs:i,upright:s?Bm(e):void 0})}const Nl={"+":n=>{n.moveTo(-.5,0),n.lineTo(.5,0),n.moveTo(0,-.5),n.lineTo(0,.5)},"\u2212":n=>{n.moveTo(-.5,0),n.lineTo(.5,0)},"~":n=>{n.moveTo(-.55,.15),n.bezierCurveTo(-.3,-.45,.3,.45,.55,-.15)}};function qb(n,t){var f;const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=.5,c=3.2,l=1.35;e.add(n.solid(zt(X(i,s),[[0,.42],[.18,.2],[l-.12,.03],[l-.12,0],[l+.12,0],[l+.12,.03],[c-.32,.26],[c,.62]]),Rc(n),r,a,o));const d=t.pinOffsets.map(({dx:p,dy:_})=>({x:p*H,z:_*H}));for(const{x:p,z:_}of d){const m=Math.sign(p-r),g=a+l;e.add(n.solid(Wt([[new x(r+m*(i/2-.5),g,_),1.15],[new x(p,g,_),1.15],[new x(p,.75,_),1.15],[new x(p,.4,_),.55],[new x(p,At+.4,_),.55],[new x(p,At,_),.34]],.3,new x(0,0,1),.3),n.leadMaterial))}const h=(f=t.pinLabels)!=null?f:[],u=$p(i-1.3,s-1.3,kp,p=>{p.lineWidth=.2,p.lineCap="round",d.forEach(({x:_,z:m},g)=>{var M;p.save(),p.translate((_<r?-1:1)*(i/2-1.35),m-o),p.beginPath(),(M=Nl[h[g]])==null||M.call(Nl,p),p.stroke(),p.restore()}),Ee(p,"DF10M",i-1.9,1.35,"700"),p.fillText("DF10M",0,-.75),p.lineWidth=.16,p.beginPath();for(const[_,m]of[[0,.35],[.95,1.55],[0,2.75],[-.95,1.55]])p.lineTo(_,m);p.closePath(),p.stroke()});return u.rotation.x=-Math.PI/2,u.position.set(r,a+c+.012,o),e.add(u),e}const $b={bottom:1.2,height:9.5,joint:3.9},Nr={radius:5.2,rise:.45},Gi={radius:1.27,depth:2.6};function Yb(n,t){const e=new V,i=Ot(t),{centerX:s,centerZ:r}=i,o=Math.min(i.width,i.depth)/2,{bottom:a,height:c,joint:l}=$b,d=c-Nr.rise,h=(...g)=>{const[M,v,y=0,b=0,S=0]=g;e.add(n.solid(M,v,s+y,a+b,r+S))},u=n.paint("#1a1d22",.3),f=n.paint("#262b33",.72);h(Et([[o-.75,.7],[o-.75,0],[o-.25,0],[o-.05,.25],[o-.05,l-.2],[o-.22,l-.08],[o-.22,l+.08],[o,l+.24],[o,d-.35],[o-.1,d-.1],[o-.32,d],[Nr.radius-.1,d]],{segments:56,crease:55}),u),h(St(o-.7,.3,{chamfer:0}),n.paint("#15171a",.6),0,.5,0),h(Et([[Nr.radius,d-.05],[Nr.radius,c-.2],[Nr.radius-.2,c],[Gi.radius+.18,c],[Gi.radius,c-.18],[Gi.radius,c-Gi.depth],[0,c-Gi.depth]],{segments:48,crease:50}),f),h(St(Gi.radius,.1,{chamfer:0}),n.paint("#08090a",.9),0,c-Gi.depth,0);const[p,_]=[.75,.16],m=Ct([p,_],[_,_],[_,p],[-_,p],[-_,_],[-p,_],[-p,-_],[-_,-_],[-_,-p],[_,-p],[_,-_],[p,-_]);return h(j(m,.07,{chamfer:.02,base:0}),n.paint("#e8edf3",.6),-2.55,c,-2.75),h(we(1.2,1.05,.08,{chamfer:.03,segments:24}),f,-2.55,c-.01,-2.75),t.pinOffsets.forEach(({dx:g,dy:M},v)=>{const y=s+(v===0?-3.25:3.25),b=M*H;e.add(n.lead([new x(g*H,At,b),new x(g*H,.2,b),new x(y,a+.35,r),new x(y,a+.8,r)]))}),e}const Xs=1.2,Or=1.6,Zb=1.4,jb=new x(0,0,1);function zf(n,t,e){const i=new V,s=Ot(t),{left:r,right:o,back:a,width:c,depth:l,centerX:d,centerZ:h}=s,{diameter:u,length:f,plusTowardRight:p}=e,_=n.blackPlasticMaterial,m=Xs+u*.75,g=Xs+u*.36,M=7,v=["front","back"].map(w=>({side:w,from:r+M,to:o-M,top:g}));i.add(n.solid(_s(s,m,Xs,Or,{gaps:v,radius:1,edge:.2}),_));const y=l/p.length,b=Xs+u/2+.3,S=t.id==="battery-18650"?"18650":"1.5V";p.forEach((w,A)=>{const E=a+(A+.5)*y;A&&i.add(n.box(c-2*Or,4,1.2,_,new x(d,Xs+1.9,E-y/2)));const T=Jb(n,e,S,w);T.position.set(d,b,E),i.add(T);for(const L of[-1,1]){const N=Kb(n,u,(c-2*Or-f)/2,L>0===w);N.rotation.y=L>0?Math.PI:0,N.position.set(d+L*(c/2-Or),b,E),i.add(N)}}),p.length>1&&i.add(n.box(.25,3,y,n.metal("nickel"),new x(r+Or+.12,b-1.5,h)));for(const{dx:w,dy:A}of t.pinOffsets)i.add(Ke(n,w*H,A*H,Xs+.3,.8,.4));return i}function Jb(n,{diameter:t,length:e,wrap:i},s,r){const o=t/2,a=e-Zb,c=r?-1:1,l=th(o,a,(m,g)=>{m.fillStyle=bt(i),m.fillRect(-g/2,0,g,a),m.fillStyle=bt("#dfe5ea"),m.fillRect(-g/2,3,g,1.6),m.translate(c*g*.16,a/2),m.rotate(c*Math.PI/2),m.textAlign="center",m.textBaseline="middle";const M=r?`\u2212  ${s}  +`:`+  ${s}  \u2212`;Ee(m,M,a*.7,o*.75,"800"),m.fillText(M,0,0)}),d=new V,h=n.paint(i,.32),u=n.metal("nickel",.3),f=o*.8,p=f+.3,_=o*.38;return d.add(n.solid(Et([[o,.2],[o,a-.2]],{segments:40,from:180}),new Ne({map:l,roughness:.32,envMapIntensity:.75}))),d.add(n.solid(Et([[f,.15],[f,0],[o-.2,0],[o,.2]],{segments:40}),h)),d.add(n.solid(Et([[o,a-.2],[o-.2,a],[f,a],[f,a-.15]],{segments:40}),h)),d.add(n.solid(Et([[0,.15],[p,.15]],{segments:40}),u)),d.add(n.solid(Et([[p,a-.15],[_+.4,a-.15],[_,a+.1],[_,e-.3],[_-.3,e],[0,e]],{segments:40}),u)),d.rotation.z=c*Math.PI/2,d.children.forEach(m=>m.position.y=-e/2),d}function Kb(n,t,e,i){const s=new V,r=n.metal("nickel"),o=-.3*t,a=.25*t-.7;if(s.add(n.box(.4,a-o,t*.6,r,new x(.2,(a+o)/2,0))),i){const c=(l,d)=>new x(l,d,0);s.add(n.solid(Wt([[c(.5,o+.4),5],[c(e-.2,-1),4],[c(e-.2,1),4],[c(.6,a-.4),5]],.35,jb,.8),r))}else{const d=Array.from({length:73},(u,f)=>{const p=f/72,_=p*3*2*Math.PI,m=t*(.21-.08*p);return new x(.6+(e-.8)*p,Math.cos(_)*m,Math.sin(_)*m)}),h=ci([d],.4,7);h.userData.outline=!1,s.add(n.solid(h,r))}return s}const Ol=.26;function Qb(n,t,e){const i=new V,{width:s,depth:r,centerX:o,centerZ:a}=Ot(t),c=1.1,l=5.4,d=1.05,h=n.paint("#d47a2b",.36),u=Array.from({length:7},(_,m)=>{const g=m/6*Math.PI/2;return{across:d*(1-Math.cos(g)),out:d*Math.sin(g)}}),f=[...u.map(({across:_,out:m})=>[d-m,_]).reverse(),...u.map(({across:_,out:m})=>[r-d+m,_])];i.add(Gn(n.solid(zt(X(s,l,1.35,{z:-l/2,steps:6}),f),h),o,c,a-r/2));const p=hs([e||"4.00"],s-2.4,1.9,"#382717");return p.position.set(o,c+l*.54,a+r/2+.012),i.add(p),t.pinOffsets.forEach(({dx:_,dy:m},g)=>{const M=_*H,v=m*H,y=o+(g-1)*2.5;i.add(n.solid(Et([[Ol,0],[Ol+.1,.1],[.5,.5],[.72,.85],[.8,1.2]],{segments:14}),h,y,c-.62,a)),i.add(n.lead([new x(M,At,v),new x(M,.1,v),new x(y,c-.5,a),new x(y,c+.3,a)],Ol))}),i}const ks=1.6,Fr=3.2,Yi=10,tw=4.4,ew=new x(0,0,1);function nw(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=n.blackPlasticMaterial,c=n.metal("nickel"),l=Math.min(i,s)/2,d=r+.4,h=ks+.4,[u,f]=t.pinOffsets.map(({dx:v,dy:y})=>({x:v*H,z:y*H}));e.add(n.solid(j(ae(l,48),ks,{chamfer:.2,base:.1}),a,r,0,o));const p=l-.25;for(const[v,y]of[[32,162],[198,328]]){const b=Rt(d-r,0,Yi+.2,y,v,24);e.add(n.solid(j([...Rt(0,0,p,v,y,24),...b],tw-ks+.1,{chamfer:.15,base:0}),a,r,ks-.1,o))}const _=n.metal("tin",.28);e.add(n.solid(Et([[0,0],[8.8,0],[9,.2],[9,.6]],{segments:48}),_,d,h,o)),e.add(n.solid(Et([[9,.45],[9.4,.45],[9.7,.6]],{segments:48}),a,d,h,o)),e.add(n.solid(Et([[9.55,.4],[9.85,.5],[Yi,.8],[Yi,Fr-.3],[Yi-.3,Fr],[Yi-.9,Fr]],{segments:48}),_,d,h,o));const m=n.printed("coin-cell",1024,1024,iw,{metalness:1,roughness:.3,envMapIntensity:1});e.add(n.solid(cn(ae(Yi-.9,48)),m,d,h+Fr,o));const g=h+Fr+.2,M=6.3;return e.add(n.solid(Wt([[new x(u.x-.7,.4,o),4],[new x(u.x-.7,g+.55,o),4],[new x(u.x+M-1.6,g,o),4],[new x(u.x+M,g+.35,o),1.2]],.35,ew,.5),c)),e.add(Ke(n,u.x,u.z,ks*.5,.6,.4),Ke(n,f.x,f.z,ks*.5,.6,.4)),e}function iw(n,t,e){const i=t/2/(Yi-.9);n.scale(i,i),n.translate(t/2/i,e/2/i),n.fillStyle="#b3b8be",n.fillRect(-t,-e,2*t,2*e),n.strokeStyle="#8d939b",n.lineWidth=.12,n.beginPath(),n.arc(0,0,8.3,0,2*Math.PI),n.stroke(),n.fillStyle="#4a5058",n.textAlign="center",n.textBaseline="middle",n.font=`700 2.9px ${tn}`,n.fillText("CR2032",2.2,-.1),n.font=`700 4px ${tn}`,n.fillText("+",2.2,4)}const Bf=.1,Hf=(n,t)=>X(n,t,t/2,{steps:10});function sw(n,t,e){const i=new V,{width:s,depth:r,centerX:o,centerZ:a}=Ot(t),c=.8,l=3.5,d=.5,h=n.metal("steel",.24);i.add(n.solid(zt(Hf(s,r),[[0,.12],[.08,0],[.2,0],[.25,.07],[.3,0],[d-.08,0],[d,.1]]),h,o,c,a));const u=ve([0,l-.55],[.55,l],!0).map(([p,_])=>[_,p]);i.add(n.solid(zt(Hf(s-1,r-1),[[d-.06,-.24],[d+.06,-.09],[d+.24,0],...u,[l,.66],[l-Bf,.8]]),h,o,c,a));const f=hs([e||"HC-49US"],s*.68,1.6,"#343b43");return f.rotation.x=-Math.PI/2,f.position.set(o,c+l-Bf+.012,a),i.add(f),t.pinOffsets.forEach(({dx:p,dy:_},m)=>{const g=p*H,M=_*H,v=o+(m?2.44:-2.44);i.add(n.solid(St(.7,.4,{chamfer:.15,segments:16}),n.paint("#46564f",.15),v,c-.22,a)),i.add(n.lead([new x(g,At,M),new x(g,.15,M),new x(v,c-.05,a),new x(v,c+.2,a)],.23))}),i}const ic={radius:10.05,flat:7.55,corner:1.6,length:20.2,thick:.5},Qp={radius:9.7,flat:7.25,length:4.9},rw=.3,Da={radius:1,length:8},ow=2.6,zr=1.5,aw={from:1.9,to:3,half:1.93,floor:6.5},ma={radius:1.15,z:8.5},_i=.03,tm="#e0d9c4";function Ua(n,t,e,i=(s,r)=>Rt(0,0,n,s,r,18)){const s=t-e,r=Math.sqrt((n-e)**2-s*s),o=Math.atan2(r,s)*180/Math.PI;return[...Rt(s,r,e,0,o,4),...i(o,180-o).slice(1,-1),...Rt(-s,r,e,180-o,180,4),...Rt(-s,-r,e,180,180+o,4),...i(180+o,360-o).slice(1,-1),...Rt(s,-r,e,360-o,360,4)]}function cw(n){const t=new V,e=(...M)=>t.add(n.solid(...M)),i=n.metal("steel",.32),s=n.paint("#1c1e22",.6),r=n.metal("nickel"),{radius:o,flat:a,corner:c,length:l,thick:d}=ic,h=Ua(o,a,c),u=l-ow;e(zt(h,[[u,0],[l-1.7,0],[l-1.05,.13],[l-.5,.5],[l-.13,1.05],[l,1.7]],{openBottom:!0}),i);const f=h[0].y;e(zt([...h,...Ct([a-zr,-f],[a-zr,f])],[[0,0],[u,0]],{openTop:!0}),i),t.add(n.box(.1,u,f*2,s,new x(a-zr,u/2,0)),n.box(zr,.2,f*2,s,new x(a-zr/2-.1,u-.2,0)));const p=Ct([-6.4,1.9],[-6.4,3],[-8.2,4.1],[-12.2,4.1],[-12.2,1.9]),_=p.map(M=>M.clone().setY(-M.y)),m=new V;m.rotation.z=-Math.PI/2,m.position.x=a-d,m.add(n.solid(j(Ct([0,f],[-u,f],[-u,-f],[0,-f]),d,{chamfer:0,holes:[p,_]}),i));for(const M of[1,-1]){const v=n.solid(j(Ai(M>0?p:_,.02).map(y=>y.clone().setY(y.y-M*1.9)),.3,{chamfer:.05}),i,0,d-.31,M*1.9);v.rotation.x=M*.36,m.add(v)}t.add(m),e(Et([[3.2,0],[3.075,.15],[3.075,1.58],[2.95,1.7],[2.45,1.7],[2.35,1.6],[2.35,.5]],{segments:36,crease:30}),i,0,l,0),e(St(2.4,.4,{chamfer:0}),s,0,l+.15,0);const g=new V;return g.name="Motor shaft",g.userData.movable=!0,g.position.y=l,g.add(n.solid(St(Da.radius,Da.length,{chamfer:.2,base:0,segments:20}),r)),g.add(n.box(.65,5,.1,s,new x(0,5,Da.radius-.04))),t.add(g),t}function lw(n){const t=new V,e=n.paint(tm,.45),i=n.metal("steel",.32),{radius:s,flat:r,length:o}=Qp,{from:a,to:c,half:l,floor:d}=aw,h=(_,m,g={})=>t.add(n.solid(zt(_,m,g),e)),u=Ua(s,r,ic.corner),f=Math.asin(ma.radius/s)*180/Math.PI,p=Ua(s,r,ic.corner,(_,m)=>{const g=_>180?180:0,M=g?-ma.z:ma.z;return[...Rt(0,0,s,_,g+90-f,9),...Rt(0,M,ma.radius,g+360,g+180,12),...Rt(0,0,s,g+90+f,m,9)]});h(p,[[-o,1],[.1-o,.6],[.35-o,.25],[.8-o,0],[-c,0],[_i-c,_i]]),h([...u,...Ct([r,-l],[d,-l],[d,l],[r,l])],[[-c-_i,_i],[-c,0],[-a,0],[_i-a,_i]]),h(u,[[-a-_i,_i],[-a,0],[-1.1,0],[-1,.12],[-.9,0],[.05,0]]),t.add(n.box(.1,c-a,l*2,n.paint("#1c1e22",.6),new x(d+.05,-(a+c)/2,0)));for(const _ of[-1,1]){const m=[[.6,9.9],[-c-.2,9.9],[-c-.2,8.1]].map(([g,M])=>[new x(0,g,_*M),1.9]);t.add(n.solid(Wt(m,.35,new x(1,0,0),.35),i))}return h(Ua(3.5,3,.5),[[-o-1.2,.3],[-o-1.1,.1],[-o-.9,0],[-o+.1,0]],{holes:[ae(1.3,20)]}),t.add(n.solid(St(Da.radius,1.2,{chamfer:.2,base:.2,segments:20}),n.metal("nickel"),0,-o-1,0)),t}function dw(n,t){const e=new V,i=t.pinOffsets.map(({dx:d,dy:h})=>new x(d*H,0,h*H)),s=(i[0].z+i[i.length-1].z)/2,r=rw+ic.flat,o=i[0].x-.9*H,a=new V;a.add(cw(n),lw(n)),a.rotation.z=Math.PI/2,a.position.set(o-Qp.length,r,s),e.add(a);const c=n.metal("brass"),l=n.metal("solder");for(const{x:d,z:h}of i){const u=o-.5,f=d+1.1,p=1.1,_=Ct([u,-p],[f-.5,-p],[f,-p+.5],[f,p-.5],[f-.5,p],[u,p]),m=ae(.5,14).map(g=>g.clone().setX(g.x+d));e.add(n.solid(j(_,.4,{chamfer:.06,holes:[m]}),c,0,r-.2,h)),e.add(n.box(.5,1.3,p*2+.4,n.paint(tm,.45),new x(o+.1,r,h))),e.add(n.solid(St(.3,2,{segments:12}),l,d,r-1.2,h)),e.add(n.solid(Et([[.85,0],[.78,.16],[.6,.34],[.36,.49],[.12,.55],[0,.555]],{segments:20,crease:80}),l,d,r+.19,h)),e.add(...lh(n,new x(d,r-.7,h),new x(.9,-2,0),new x(d,0,h),2.2,.6,"#23262b"))}return e}const Gf=10.7,Nn=6.5,Fl=3.5,ga=3.2,_a=3,zl=1.05,hw=1.8,Vf=new x(0,0,1),uw=new x(1,0,0),xa=.25,Wf=(n,t=0)=>[...Rt(-Nn,0,n,90,270,22),...Ct([-xa,-n]),...t?[...Ct([-xa,-t]),...Rt(-Nn,0,t,270,90,14),...Ct([-xa,t])]:[],...Ct([-xa,n])];function fw(n,t){const e=new V,{left:i,right:s,depth:r,centerZ:o}=Ot(t),a=n.blackPlasticMaterial,c=n.metal("tin"),[l,d,h]=t.pinOffsets.map(({dx:M,dy:v})=>({x:M*H,z:v*H})),u=Hn(X(Gf,r,.8,{x:-Gf/2}),Fl,{chamfer:.2,base:.12}).translate(s-Fl,0,o);e.add(n.solid(si(u,[ss(ga+.3,s,Nn,o,36),ss(ga,s-.3,Nn,o,36),ss(ga,_a,Nn,o,36)],{floor:!0}),a));const f=3.95,p=.6;e.add(n.solid(Hn(Wf(f),s-Fl-p,{base:0,openTop:!0}),a,p,0,o)),e.add(n.solid(Hn(Wf(f-.2,2.3),p-i+.5,{chamfer:0,base:.2}),a,i,0,o));const _=s-hw-_a;e.add(n.solid(ii([[zl,0],[zl,_-.7],...ve([zl,_-.7],[0,_],!0)],24),n.metal("nickel"),_a,Nn,o));const m=Nn-ga+.2;e.add(n.solid(Wt([[new x(s-.7,m,o),1.6],[new x(s-4.5,m+.75,o),1.6],[new x(_a+1,m,o),1.6]],.25,Vf,2),c)),e.add(n.solid(Wt([[new x(l.x,Nn+1.7,o),1.6],[new x(l.x,Nn+1,o),2.6],[new x(l.x,1.6,o),2.6],[new x(l.x,.9,o),.8],[new x(l.x,.4,o),.8]],.35,Vf),c)),e.add(n.solid(ii([[0,-.75],...ve([0,-.75],[1.05,-.45],!1,4),[1.05,.6]],20),c,l.x+.1,Nn,o));const g=4.2;return e.add(n.solid(Wt([[new x(h.x,g,o-f+.6),2.2],[new x(h.x,g,h.z),2.2],[new x(h.x,1.6,h.z),2.2],[new x(h.x,.9,h.z),.8],[new x(h.x,.4,h.z),.8]],.35,uw,.5),c)),e.add(Ke(n,l.x,l.z,.5,.35,.8),Ke(n,d.x,d.z,.5,.35,.8),Ke(n,h.x,h.z,.5,.8,.35)),e}const Xf=5,Bl={body:20,rise:5.4,pitch:2.5,opening:1.5,columns:2.32,square:1.55,slot:3.87,notch:2.4,reach:4.4},pw={body:15.5,rise:5.2,pitch:1.8,opening:1,columns:2.03,square:1.1,slot:3.4,notch:1.6,reach:3},Vi=1;function kf(n,t,e,i,s){const[r,o,a]=[n/2,i,s];return[...Rt(r-a,e-a,a,0,90,4),...Rt(a-r,e-a,a,90,180,4),...Rt(o-r,t+o,o,180,270,3),...Rt(r-o,t+o,o,270,360,3)]}function qf(n,t,e,i,s){const r=new V,{width:o,centerX:a,front:c,back:l}=Ot(t),d=1,h=i>20?Bl:pw,u=n.paint(e,.45),f=(T,L,N,B={})=>r.add(n.solid(j(T,N-L,B),u,a,d+L,0)),p=c-h.reach;f(kf(o,l,p,.5,.12),0,h.body,{chamfer:.3});const _=kf(o,p,c,.12,.7),m=h.rise-h.opening/2,g=h.rise+(Xf-1)*h.pitch+h.opening/2;f(_,0,m,{chamfer:.2,base:.3});const[M,v]=[o/2,o/2-Vi],y=ls(Ct([M,p],[M,c],[-M,c],[-M,p],[-v,p],[-v,c-Vi],[v,c-Vi],[v,p]),.5,3);for(let T=1;T<Xf;T++){const L=m+T*h.pitch;f(y,L-(h.pitch-h.opening),L,{chamfer:.2})}const b=[h.square/2,h.columns-h.square/2,h.columns+h.square/2,h.slot];for(const[T,L]of[[b[0],b[1]],[b[2],b[3]]])for(const N of[-1,1])r.add(n.box(L-T,g-m+.4,Vi-.1,u,new x(a+N*(T+L)/2,d+(m+g)/2,c-Vi/2-.1),.18));const S=Ct([v,p+.4],[v,c-Vi],[-v,c-Vi],[-v,p+.4]);f(_,g,h.body-h.notch,{chamfer:0,base:.2,holes:[S]});const w=[];for(const T of[1,0,-1]){const[L,N]=[T*h.columns+h.square/2,T*h.columns-h.square/2];w.push(...Ct([L,c],[L,p+.4],[N,p+.4],[N,c]))}f([...Rt(M-.7,c-.7,.7,0,90,4),...w,...Rt(.7-M,c-.7,.7,90,180,4),...Ct([-M,p],[M,p])],h.body-h.notch,h.body,{chamfer:.2,base:0});const A=(T,L,N,B,I,O,G=.5)=>r.add(n.box(N,B,I,n.paint(O,G),new x(a+T*o,d+L*h.body,p+I/2-.02)));if(A(0,.49,v*2,h.body*.68,.25,"#0d4450"),A(-.2,.55,o*.34,h.body*.3,.9,"#b9a78a"),A(.22,.62,o*.2,h.body*.2,1,"#17191c"),h===Bl){const T=ls(Ct([7.5,.3],[7.5,-.1],[5.1,-4.5],[4.4,-5],[-4.4,-5],[-5.1,-4.5],[-7.5,-.1],[-7.5,.3]),1,5),L=n.solid(j(T,1.4,{chamfer:.18,holes:[Rt(0,-2.1,1.5,0,345,23)]}),u,a,d+h.body,l);L.rotation.x=Math.PI/2,r.add(L)}const E=Ii(s,o*.6,h.rise*.42,h===Bl?"#7b8794":"#164a78");return E.position.set(a,d+m*.48,c+.012),r.add(E),We(r,n,t.pinOffsets,d+.3,.5,.25),r}function mw(n,t){const e=new V,{width:i,depth:s,left:r,back:o,centerX:a,centerZ:c}=Ot(t),l=.5,d=5,h=d-.35,u=d-1.35,f=n.paint("#b5282e",.42),p=n.paint("#f5efe2",.45),_=(S,w,A=0,E=0)=>{S.position.set(a+A,w,c+E),e.add(S)},m=[...new Set(t.pinOffsets.map(({dx:S})=>S*H-a))].sort((S,w)=>S-w),g=[i-1.4,4.5],M=[1.55,3.9],v=X(i,s,.3,{steps:3});_(n.solid(zt(v,[[0,.24],[.15,.12],[1.2,.12],[1.3,0],[d-l-.22,0],[d-l,.22]],{holes:[X(...g,.2,{steps:2})]}),f),l),_(n.solid(j(X(...g),h-u+.3,{chamfer:0,holes:m.map(S=>X(...M,.15,{x:S,steps:1}))}),f),u-.3),_(n.solid(j(X(g[0]+.2,g[1]+.2),u-l-.5,{chamfer:0}),n.paint("#141618",.6)),l+.4);for(const S of m)_(n.solid(j(X(M[0]-.12,2.5),.3,{chamfer:.05}),p),u-.1,S,.62),_(n.solid(zt(X(1.2,1.6,.35,{steps:3}),[[0,0],[d-u+.2,.06],[d-u+.45,.13],[d-u+.55,.28]]),p),u+.15,S,.88);const y=n.printed(`dip-switch:${m.length}`,i*40,s*40,(S,w,A)=>{S.scale(w/i,A/s),S.fillStyle=bt("#fbeaea"),S.textAlign="center",S.textBaseline="middle",Ee(S,"ON",3,1.35,"700"),S.fillText("ON",m[0]+a-r+.35,1.5),Ee(S,"1",2,1.35,"700"),m.forEach((E,T)=>S.fillText(String(T+1),E+a-r,s-1.4))},{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),b=new ee(cn(X(i,s),[X(...g)]),y);return b.position.set(r+i/2,d+.01,o+s/2),e.add(b),We(e,n,t.pinOffsets,l+.4,.5,.35),e}function gw(n,t){const e=new V,{left:i,right:s,depth:r,centerZ:o}=Ot(t),a=.5,c=11,l=a+c/2,d=i+9.55,h=d+7,u=n.metal("nickel"),f=n.metal("steel",.3),p=n.blackPlasticMaterial,_=n.paint("#7a4b2a",.55),m=new V;m.rotation.z=-Math.PI/2,m.position.set(i,l,o),e.add(m);const g=(b,S=b)=>{const[w,A]=[r/2-S,c/2-b];return ls(Ct([A,-w],[A,w],[A-1,w],[-A,w],[-A,-w],[A-1,-w]),1.6)},M=(b,S,w,A=p,E=.18)=>m.add(n.solid(j(w,S-b,{chamfer:E}),A,0,b,0));M(.45,2.1,g(.35,.65)),M(2.1,2.8,g(.1,.45),_,.05);for(const b of[-3.9,3.9])for(const S of[-2.9,2.9])m.add(n.solid(St(.75,1,{chamfer:0,segments:14}),p,b,2.7,S));m.add(n.solid(St(2.4,1,{chamfer:0,segments:24}),n.paint("#d9d5c6",.5),0,2.7,0)),M(3.4,5.1,g(.35,.65)),M(5.1,5.8,g(.1,.45),_,.05),M(5.8,8.4,g(.35,.65),n.metal("aluminium")),M(8.35,9.55,g(0),u,.25);for(const b of[-1,1]){const S=b*(r/2-.25),w=[[new x(0,9,S),4.6],[new x(0,7.6,S),4.6],[new x(0,6.9,S),3.2],[new x(0,.2,S),3.2],[new x(0,.2,b*(r/2-2.2)),2.4]];m.add(n.solid(Wt(w,.4,new x(1,0,0),.35),f))}m.add(n.solid(Et([[1.7,.45],[1.5,.15],[.6,.15],[.5,.3],[0,.3]].reverse(),{segments:24}),f));const v=li(n,3.5,h-d-.4);v.position.y=d-i+.4;const y=Cc(n,3,s-h+.2,{neck:2});return y.position.y=h-i-.2,y.rotation.y=.35,m.add(v,y,n.solid(St(4.2,.6,{chamfer:.2,base:0}),u,0,d-i-.1,0),n.solid(we(3.2,2.6,.4,{segments:28}),f,0,h-i+.4,0)),We(e,n,t.pinOffsets,a+.4,.4,.9),e}const _w=n=>n.printed("mic-felt",256,256,(t,e,i)=>{t.fillStyle=bt("#1b1d21"),t.fillRect(0,0,e,i);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let o=0;o<3600;o++){const[a,c,l]=[r()*e,r()*i,r()*Math.PI];t.strokeStyle=bt(["#0f1012","#2b2e34","#3a3e46","#16181b"][o%4]),t.lineWidth=.8+r(),t.beginPath(),t.moveTo(a,c),t.lineTo(a+Math.cos(l)*9,c+Math.sin(l)*9),t.stroke()}},{roughness:1,envMapIntensity:.4});function xw(n,t){const e=new V,{centerX:i,centerZ:s}=Ot(t),r=4.85,o=2,a=4.5,c=Et([[3.8,.45],[3.85,.12],...ve([4.05,0],[r,.6],!1,6),[r,.95],[r-.09,1.08],[r-.09,1.2],[r,1.33],[r,a-.5],...ve([r,a-.5],[r-.5,a],!0,6),[3.6,a]],{segments:48,crease:50});e.add(n.solid(c,n.metal("aluminium",.3),i,o,s));const l=Et([[4.12,a-.05],[4.2,a+.12],[4.05,a+.27],[3.4,a+.33],[0,a+.36]],{segments:48,crease:60}),[d,h]=[l.getAttribute("position"),l.getAttribute("uv")];for(let u=0;u<h.count;u++)h.setXY(u,.5+d.getX(u)/8.6,.5-d.getZ(u)/8.6);e.add(n.solid(l,_w(n),i,o,s)),e.add(n.solid(St(3.95,.4,{chamfer:0}),n.paint("#1c7a50",.4),i,o+.3,s));for(const{dx:u,dy:f}of t.pinOffsets){const[p,_]=[u*H,f*H];e.add(Ke(n,p,_,o+.5,.6,.35)),e.add(n.solid(Et([[0,-.34],[.36,-.3],[.55,-.1],[.95,.02],[0,.02]],{segments:16,crease:60}),n.metal("solder"),p,o+.3,_))}return e}const $f="#f6e6d6";function vw(n,t,e){const i=new V,{width:s,depth:r,centerX:o,centerZ:a}=Ot(t),c=.9,l=6.6,d=.7,h=n.paint("#bd2f37",.42),u=X(s,r,.34,{steps:2});i.add(n.solid(zt(u,[[d,0],[l-.3,.03],[l,.33]],{openBottom:!0}),h,o,c,a)),qp(i,n,u,X(s-.8,r-.8,.1,{steps:1}),d,h,n.paint("#7c2f2c",.3),new x(o,c,a));const f=e?fs(e,"F"):void 0,p=f!==void 0?lc(f,"F"):e,_=hs(p?[[p,1.5],"MKS 2"]:[["MKS 2",1.5]],s-1.1,3.6,$f);_.position.set(o,c+l*.52,a+r/2+.012);const m=hs(["WIMA"],s-1.6,1.45,$f);return m.rotation.x=-Math.PI/2,m.position.set(o,c+l+.012,a),i.add(_,m),t.pinOffsets.forEach(({dx:g,dy:M},v)=>{const y=g*H,b=M*H,S=o+(v?2.5:-2.5);i.add(n.lead([new x(y,At,b),new x(y,.2,b),new x(S,c,a),new x(S,c+.5,a)],.27))}),i}function Mw(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=2,c=10,l=18.7,d=7.8,h=(S,w,A=0,E=0)=>{S.position.set(r+A,w,o+E),e.add(S)},u=n.paint("#1d4f94",.45),f=n.metal("steel",.3),p=n.metal("chrome"),_=i/2,m=s/2,g=2.9,M=_-d,v=Ct([_,m],[-_,m],[-_,g],[-_+M,g],[-_+M,-g],[-_,-g],[-_,-m],[_,-m],[_,-g],[_-M,-g],[_-M,g],[_,g]);h(n.solid(zt(v,[[0,.3],[.3,0],[c-a-.4,.05],[c-a,.45]]),u),a);for(const S of[-H,H])h(n.solid(j(X(i-2,.9),.75,{chamfer:.1,base:.1}),u),a-.7,0,S);h(n.solid(zt(X(d*2+.7,d*2+.7,1.6),[[0,.05],[.45,.05],[.75,.35],[l-c-.8,.35],[l-c-.4,.45],[l-c-.12,.72],[l-c,1.15]]),f),c);for(const S of[-1,1]){const w=S*(d+.22),A=[[new x(w-S*.6,14.4,0),5.2],[new x(w,13.2,0),5.2],[new x(w,a-.2,0),5.2],[new x(w-S*1.35,a-.2,0),4.4]];h(n.solid(Wt(A,.45,new x(0,0,1),.4),f),0);for(const E of[-1,1])h(n.solid(St(.62,.3,{chamfer:.12,base:0,segments:16}),f),l-.02,S*6.1,E*6.1)}const y=l+9,b=n.metal("nickel");h(n.solid(St(7,.55,{chamfer:.2,base:0}),b),l-.02),h(li(n,6,y-l,{pitch:1}),l),h(us(n,14,2,5.7,{turn:Math.PI/6}),l+.7),h(n.solid(we(7.6,5.7,.5,{segments:36}),f),l+4.5),h(us(n,14,2.3,5.7,{turn:Math.PI/6+.35}),l+5),h(n.solid(St(3.2,2.7,{chamfer:0}),f),y-.2),h(n.solid(Et([[0,0],[4.3,0],...ve([4.3,0],[4.7,.4],!1,3),...Zd(4.7,2.2,2.2)],{segments:40,crease:40}),p),y+2.4);for(const{dx:S,dy:w}of t.pinOffsets){const A=Lc(n,a+.1,1.9);A.position.set(S*H,0,w*H),e.add(A)}return e}const va=.4,qs=3.6,Dn=7,Br=20,Ma=2.35,$s=2.6,ya=5.2,yw=new x(1,0,0),Sw=new x(0,0,1);function bw(n,t,e){const i=new V,{left:s,right:r,front:o,width:a,depth:c,centerX:l,centerZ:d}=Ot(t),h=n.metal("tin"),u=1.2,f=Dn+$s+.2,p=4.4,_=qs-.7,m=ub([[s,va],[s,f],[s+u,f],[s+u,qs],[l-p,qs],[l-p,_],[l+p,_],[l+p,qs],[r-u,qs],[r-u,f],[r,f],[r,va]],c,.2);i.add(n.solid(m,n.blackPlasticMaterial,0,0,d-c/2)),i.add(ww(ii([[Ma,1],[Ma,Br-1]],32).translate(l-Br/2,Dn,d)));const g=(M,v,y=0)=>new x(M,v,d+y);i.add(n.bentWire([g(l-8,Dn+.4),g(l,Dn-.4,.2),g(l+8,Dn+.3)],.09,h,12));for(const M of[-1,1]){const v=n.solid(ii([[0,0],[$s-.5,0],[$s-.1,.15],[$s,.5],[$s,ya-.2],[$s-.1,ya],[Ma,ya],[Ma,1],[0,1]],32),n.metal("nickel"),l+M*Br/2,Dn,d);v.rotation.y=M>0?Math.PI:0,i.add(v);const y=l+M*(Br-ya)/2,b=qs+.15;for(const w of[-1,1])i.add(n.solid(Wt([[g(y,b),4],[g(y,b,w*1.6),4],[g(y,Dn,w*2.85),4],[g(y,Dn+2.5,w*1.9),4],[g(y,Dn+3.3,w*2.5),4]],.3,yw,1),h));const S=l+M*(Br/2+.45);i.add(n.solid(Wt([[g(y,b),2.8],[g(S,b),2.8],[g(S,Dn+.5),2.8]],.3,Sw),h))}if(e){const M=Ii(e,a*.4,1.6,"#e2e8f0");M.position.set(l,(va+_)/2,o+.01),i.add(M)}for(const{dx:M,dy:v}of t.pinOffsets)i.add(Ke(n,M*H,v*H,va+.3,.8,.5));return i}function ww(n){const t={transparent:!0,depthWrite:!1};return new V().add(new ee(n,new Qi({...t,color:"#b9d3dc",roughness:.3,opacity:.3,side:Le})),new ee(n,new Qi({...t,color:"#41545c",roughness:.05,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:5,opacity:.26})))}function Ew(n,t){const e=new V,{width:i,back:s,front:r,centerX:o}=Ot(t),a=1.2,c=6.95,l=1.6,d=r-l-s,h=-s;e.add(Gn(n.solid(zt(X(i,c,0,{z:-c/2}),[[0,.8],[.7,.14],[h,0],[d-.28,.14],[d,.38]],{crease:46}),n.paint("#1e2125",.38)),o,a,s));const u=1.92,f=.42,p=bc(new go(u,26,20,0,Math.PI),_=>{_.y+=Math.abs(_.y)<1e-6?0:Math.sign(_.y)*f,_.z*=l/u});return e.add(n.solid(p,n.paint("#24282d",.12),o,a+c*.59,r-l)),We(e,n,t.pinOffsets,a+.4,.42,.42),e}const Tw=7,Aw=1.5,Yf=6,Hl=1.5,Zf=2.7,jf={front:.42,back:.75,left:.6,right:.6};function Rw(n,t){const e=new V,i=Ot(t),s=t.pinOffsets.map(({dx:c,dy:l})=>({x:c*H,z:l*H})),r=i.back+jf.back,o=[...[s[0],s[s.length-1]].map(({x:c})=>({side:"back",from:c-Hl/2,to:c+Hl/2,top:Zf})),...["left","right"].map(c=>({side:c,from:r,to:r+Hl,top:Zf}))];e.add(n.solid(_s(i,Tw,Aw,jf,{gaps:o}),n.paint("#e9debd",.5)));const a=zt(X(.64,.64),[[At,.18],[At+.5,0],[Yf-.5,0],[Yf,.18]]);for(const{x:c,z:l}of s)e.add(n.solid(a,n.leadMaterial,c,0,l));return e}const Jf={4:[["1","2","3","A"],["4","5","6","B"],["7","8","9","C"],["*","0","#","D"]],3:[["1","2","3"],["4","5","6"],["7","8","9"],["*","0","#"]]},On=70,Fn=77,Kf=1.1,Pw="#1d2026",Sa=6.5,ba=3,em=.9;function Cw(n){var i;const t=(On-2*Sa-(n-1)*ba)/n,e=(Fn-2*Sa-3*ba)/4;return((i=Jf[n])!=null?i:Jf[4]).flatMap((s,r)=>s.map((o,a)=>({label:o,width:t,depth:e,x:Sa+a*(t+ba)+t/2,z:Sa+r*(e+ba)+e/2})))}function Lw(n,t,e){const i=(s,r,o,a,c)=>{n.beginPath(),n.roundRect(s*t,r*t,o*t,a*t,c*t)};n.fillStyle=bt(Pw),n.fillRect(0,0,On*t,Fn*t),n.strokeStyle=bt("#6b7684"),n.lineWidth=.35*t,i(1.7,1.7,On-3.4,Fn-3.4,1.6),n.stroke(),n.textAlign="center";for(const{label:s,x:r,z:o,width:a,depth:c}of e){const l=/[A-D]/.test(s),d=s==="*"||s==="#";n.fillStyle=bt(l?"#d6453d":d?"#2f6fdb":"#e9ecef"),i(r-a/2,o-c/2,a,c,em),n.fill(),n.fillStyle=bt(l||d?"#ffffff":"#1c1f23"),n.font=`700 ${(s==="*"?9:6.4)*t}px ${tn}`;const{actualBoundingBoxAscent:h,actualBoundingBoxDescent:u}=n.measureText(s);n.fillText(s,r*t,o*t+(h-u)/2)}}function Iw(n,t){const e=new V,i=Ot(t),s=t.pinOffsets.map(({dx:w,dy:A})=>new x(w*H,0,A*H)),r=s.length-4,o=(s[0].x+s[s.length-1].x)/2,a=o-On/2,{back:c}=i,l=.3,d=1.3,h=Cw(r),u=n.printed(`keypad:${r}`,On*16,Fn*16,(w,A)=>Lw(w,A/On,h),{roughness:.62}),f=(w,A,E,T)=>{const L=w.getAttribute("position"),N=w.getAttribute("uv");for(let B=0;B<N.count;B++)N.setXY(B,(L.getX(B)+A)/On,1-(L.getZ(B)+T)/Fn);e.add(n.solid(w,u,a+A,E,c+T))};f(j(X(On,Fn,Kf),d-l-.3,{chamfer:.12}),On/2,l+.3,Fn/2),e.add(n.solid(j(X(On-.3,Fn-.3,Kf),.32,{chamfer:0}),n.paint("#d9d6cd",.7),o,l,c+Fn/2));for(const{x:w,z:A,width:E,depth:T}of h)f(zt(X(E,T,em),[[0,0],[.12,.08],[.28,.35],[.36,.85]]),w,d-.02,A);const p=c+Fn-1,_=-3*H,m=.5*H,g=2.55,M=(w,A)=>Array.from({length:11},(E,T)=>{const L=T/10,N=L*L*(3-2*L);return[new x(0,.45+N*1.05+Math.sin(L*Math.PI)**2*.8+w,p+(_+.6-p)*L),A]}),v=new x(1,0,0);e.add(n.solid(Wt(M(0,(s.length-.4)*H),.16,v,0),n.paint("#56606c",.4),o,0,0));const y=Wt(M(.1,.6),.05,v,0);for(const{x:w}of s)e.add(n.solid(y,n.metal("tin"),w,0,0));const b=j(X(H-.03,m-_,.2,{steps:2}),g,{chamfer:.14,holes:[X(1.15,1.5,0,{z:-(_+m)/2})]}),S=we(.62,.36,1.5,{segments:12});for(const{x:w,z:A}of s)e.add(n.solid(b,n.blackPlasticMaterial,w,l,(_+m)/2)),e.add(n.solid(S,n.metal("gold"),w,l+.1,A)),e.add(n.lead([new x(w,l+g-.8,A),new x(w,At,A)]));return e}const Qf=2.6,Dw=8.3,Uw=8.63,Nw=8.4,Hr=.42;function Ow(n,t){const e=new V,i=Ot(t),{centerX:s,centerZ:r}=i,o=t.pinOffsets.map(({dx:f,dy:p})=>({x:f*H,z:p*H}));e.add(wc(n,o));for(const f of o)e.add(xo(n,f,Nw));const a=n.paint("#2560c4",.42),c=n.metal("gold"),l=i.width/2-.05,d=i.depth/2-.05;let h=_s({left:-l,right:l,back:-d,front:d},Dw-Qf,.4,Hr,{radius:.4});for(const f of[-1,1]){const p=(M,v,y)=>X(M,v,.25).map(b=>new x(b.x,2.5+b.y,f*(d-y)));h=si(h,[p(1.5,2.3,0),p(1.3,2.1,.1),p(1.3,2.1,Hr)]);const _=f*(d-Hr-.12),m=f*.42,g=[[-1.95,_],[-1.27,m],[-.55,_],[.55,_],[1.27,m],[1.95,_]].map(([M,v])=>[new x(M,0,v),4.4]);e.add(n.solid(Wt(g,.15,new x(0,1,0),.4),c,s,5.4,r))}e.add(n.solid(h,a,s,Qf,r));const u=j(X(i.width+.05,i.depth+.25,.45),.9,{chamfer:.12,holes:[X((l-Hr)*2+.2,(d-Hr)*2+.2,.1)]});return e.add(n.solid(u,a,s,Uw-.9,r)),e}function Fw(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=1,c=2.5,l=a+8,d=a+13.5,h=n.paint("#2b4a73",.45),u=n.paint("#e5e7eb",.4),f=n.metal("steel",.3),p=(A,E,T=0,L=0)=>{A.position.set(r+T,E,o+L),e.add(A)},[_,m]=[i/2,s/2];p(n.solid(j(X(i-.2,s-.2,.3),c-a),n.blackPlasticMaterial),a);const g=1.75,M=.5,v=Ct([_,m],[g,m],[g,m-M],[-g,m-M],[-g,m],[-_,m],[-_,-m],[_,-m]);p(n.solid(j(v,l-c,{chamfer:.2,holes:[X(4.5,4.5,.3)]}),h),c),p(n.solid(j(X(4.6,4.6),1,{chamfer:0}),n.paint("#15181c",.7)),l-2.2);for(const A of[-1,1])p(n.box(1.7,1,.3,h,new x),c+.1,A*2.7,-m+.15);const y=m-M/2-.05;p(n.solid(Wt([[new x(0,1.6,y),2.2],[new x(0,4.4,y),2.2],[new x(0,4.9,y),3.1],[new x(0,l+.2,y),3.1],[new x(0,l+.2,2.5),2.4]],.32,new x(1,0,0),.35),f),0);const b=A=>X(A,A,.3,{steps:3}),[S,w]=[d-2.3,d-1.75];p(n.solid(zt(b(3.6),[[0,0],[S-l+1.8,0],[S-l+2,.35],[w-l+1.9,.35],[w-l+2,.12]]),u),l-2),p(n.solid(zt(b(3.6),[[0,.1],[.12,0],[1.4,.04],[1.75,.28]],{holes:[X(2.1,2.1,.2)]}),u),w),p(n.solid(j(X(2.2,2.2),1,{chamfer:0}),n.paint("#cbd0d6",.5)),d-1.4),p(n.solid(j(X(.95,.3,.14),.2,{chamfer:.04}),n.paint("#8b929c",.5)),d-.42),p(n.bentWire([new x(.7,l-.6,2.9),new x(.7,l+.75,2.75),new x(.7,l+.75,1.6)],.22,f,.4),0);for(const{dx:A,dy:E}of t.pinOffsets){const T=A*H,L=E*H,N=new x(r+(A-1)*2.5,a,o+(E+1)*3);e.add(n.solid(Wt([[new x(T,At,L),.3],[new x(T,At+.3,L),.5],[new x(T,0,L),.5],[N,.5],[N.clone().setY(a+.4),.5]],.25,new x(1,0,0),.2),n.leadMaterial))}return e}const zw=2.55,Qn=2.44;function Bw(n,t){n.scale(t/Qn/2,t/Qn/2),n.translate(Qn,Qn);const e=(o,a,c,l)=>{n.fillStyle=bt(l),n.beginPath(),n.arc(o,a,c,0,Math.PI*2),n.fill()};e(0,0,Qn*1.5,"#dfb774"),e(0,0,2.14,"#b9571f"),e(0,0,2.02,"#eadbb9");for(const o of[-1,1])e(o*1.7,0,.27,"#a9a79f"),e(o*1.7,0,.2,"#d3d3cf");const i=7,s=.5,r=o=>Math.min(1.24,Math.sqrt(1.72**2-((o-3)*s)**2));n.strokeStyle=bt("#c25d22"),n.lineWidth=.24,n.lineJoin="round",n.beginPath(),n.moveTo(-Qn*.6,-3*s);for(let o=0;o<i-1;o++){const a=(o%2?-1:1)*Math.min(r(o),r(o+1));n.lineTo(a,(o-3)*s),n.lineTo(a,(o-2)*s)}n.lineTo(Qn*.6,3*s),n.stroke()}function Hw(n,t){const e=new V,{centerX:i,centerZ:s}=Ot(t),r=1.8,o=1.8;e.add(n.solid(St(zw,o,{chamfer:.14,base:.25,segments:44}),n.paint("#dfb774",.5),i,r,s));const a=bc(new vc(0,Qn,44,6).rotateX(-Math.PI/2),l=>{l.y=.24*(1-(Math.hypot(l.x,l.z)/Qn)**5)-.01});e.add(n.solid(a,n.printed("ldr-face",512,512,Bw,{roughness:.14}),i,r+o,s));const c=n.paint("#c9a05c",.4);return t.pinOffsets.forEach(({dx:l,dy:d},h)=>{const u=l*H,f=d*H,p=i+(h?1.7:-1.7);e.add(n.solid(St(.52,.3,{chamfer:.1,base:.18,segments:14}),c,p,r-.16,s)),e.add(n.lead([new x(u,At,f),new x(u,.35,f),new x(p,r-.25,s),new x(p,r+.3,s)],.25))}),e}function nm(n,t,e,i,s,r){const a=n.printed(`lit:${t}:${e}x${i}`,e*28,i*28,(c,l,d)=>{c.fillStyle=bt("#bf1026"),c.fillRect(0,0,l,d),c.scale(l/e,d/i),c.translate(e/2,i/2),c.strokeStyle=bt("#ff3438"),c.lineCap="round",c.globalAlpha=.12;for(let h=12;h>0;h--){c.lineWidth=r*h/12,c.beginPath();for(const[u,f,p,_]of s)c.moveTo(u,f),c.lineTo(p,_);c.stroke()}},{roughness:.5,envMapIntensity:.25,emissive:"#ffffff",emissiveIntensity:.55});return a.emissiveMap=a.map,new ee(cn(X(e,i)),a)}const t0=.3;function im(n,t,e,i,s,r,o,a){const l=i-t0;return n.add(t.solid(zt(e,[[1.1,0],[l-.12,.06],[l,.18]],{openBottom:!0}),r,a.x,a.y,a.z)),qp(n,t,e,Ai(e,.75),1.1,r,t.paint("#c9c3b4",.3),a),n.add(t.solid(j(Ai(e,.16),t0,{chamfer:.07,base:0,holes:s,crease:40}),o,a.x,a.y+l,a.z)),a.y+l+.02}const Gw=7.4,Vw=14.2,sm=1.45,wa=.34,Ww=.16,Xw=-.5,Gl=4.35,Ea=.82;function kw(){const[n,t,e]=[Gw/2,Vw/2,sm],i=wa*.71,s=.4,r=[[-n+i+s,t],[n-i-s,t],[n-i-s/2,t-s/2],[n-e-i,t-e],[-n+e+i,t-e],[-n+i+s/2,t-s/2]],o=[[n,t-i-s],[n,wa/2],[n-e/2+i-wa/2,wa/2],[n-e,e/2+i],[n-e,t-e-i],[n-s/2,t-i-s/2]],a=[[-n+e/2+i,0],[-n+e+i,e/2],[n-e-i,e/2],[n-e/2-i,0],[n-e-i,-e/2],[-n+e+i,-e/2]],c=(_,m,g)=>_.map(([M,v])=>[M*m,v*g]),l=([_,m])=>[Xw+_+m*Ww,-m],d=[r,c(r,1,-1),a,o,c(o,-1,1),c(o,1,-1),c(o,-1,-1)].map(_=>Ct(..._.map(l)));d.push(ae(Ea,20).map(_=>_.set(_.x+Gl,_.y+t-Ea)));const[h,u]=[n-e/2,t-e/2],p=[...[u,0,-u].map(_=>[[-h+e,_],[h-e,_]]),...[-h,h].flatMap(_=>[-1,1].map(m=>[[_,m*e],[_,m*(u-e)]]))].map(([_,m])=>[...l(_),...l(m)]);return p.push([Gl,t-Ea,Gl+.01,t-Ea]),{windows:d,bars:p}}function e0(n,t,e=1){const i=new V,{width:s,depth:r,left:o,centerX:a,centerZ:c}=Ot(t),l=.6,d=7,h=s/e,{windows:u,bars:f}=kw(),p=Array.from({length:e},(m,g)=>o+(g+.5)*h),_=im(i,n,X(s,r),d,p.flatMap(m=>u.map(g=>g.map(M=>M.clone().setX(M.x+m-a)))),n.paint("#ece7df",.5),n.paint("#29282b",.8),new x(a,l,c));for(const m of p){const g=nm(n,"digit",12,r-1,f,sm);g.position.set(m,_,c),i.add(g)}return We(i,n,t.pinOffsets,l+.8,.5,.4),i}const Vl=1.5,Wl=5;function qw(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=.5,c=8,l=1,[d,h]=[i/2,s/2],u=[...new Set(t.pinOffsets.map(({dx:g})=>g*H-r))],f=n.paint("#2a2a2e",.7),p=im(e,n,Ct([-d,-h],[d,-h],[d,h],[-d+l,h],[-d,h-l]),c,u.map(g=>X(Vl,Wl,0,{x:g})),f,f,new x(r,a,o)),_=Wl/2-Vl*.6,m=nm(n,"bargraph",i-1,Wl+.4,u.map(g=>[g,-_,g,_]),Vl);return m.position.set(r,p,o),e.add(m),We(e,n,t.pinOffsets,a+.8,.5,.3),e}function n0(n,t,e){const i=new V,{centerX:s,centerZ:r}=Ot(t),o=(u,f)=>{u.position.set(s,f,r),i.add(u)},a=n.metal("nickel"),c=n.blackPlasticMaterial,l=1.5,d=10.5,h=17.4;o(n.solid(Et([[0,0],[3.8,0],[4.1,.3],[4.1,2.4],[4.6,2.9],[4.6,7.9],...ve([4.6,7.9],[4.1,8.4],!0,3),[3.9,8.4],[3.9,9],[0,9]],{segments:36}),c),l),o(n.solid(j(X(6.6,3.4,.3),.6,{chamfer:.15}),c),l-.45),o(li(n,3.5,h-d),d),o(n.solid(we(5.2,3.4,.45,{segments:32}),n.metal("steel",.3)),d+1.7),o(us(n,10.2,2.1,3.4,{turn:Math.PI/6}),d+2.15),o(n.solid(Et([[0,0],[4.7,0],[5,.25],[5,.9],...ve([5,.9],[4.62,1.5],!0,4),[4.45,1.5],[4.42,1.35],[4.42,.5],[0,.5]],{segments:40}),a),h),o(n.solid(Et([[0,0],[4.3,0],...ve([4.3,3.7],[3.6,4.4],!0,5),[3.45,4.4],[3.35,4.25],...Zd(3.25,4.25,.57,2.3)],{segments:40}),n.paint(e,.3)),h+.55);for(const{dx:u,dy:f}of t.pinOffsets){const p=Lc(n,l-.3,2.4);p.rotation.y=Math.PI/2,p.position.set(u*H,0,f*H),i.add(p)}return i}const Xl=.4,Ta=15,i0=2.92,kl=3,ql=3.2,$w=new x(1,0,0),Yw=new x(0,0,1);function Zw(n,t){const e=new V,{left:i,right:s,front:r,back:o,centerZ:a}=Ot(t),c=n.blackPlasticMaterial,l=n.metal("tin"),d=s-i0,h=i+kl,u=Xl+Ta/2,f=Xl+Ta,p=t.pinOffsets.map(({dx:S,dy:w})=>({x:S*H,z:w*H})),_=2.4,m=8,g=p.map(({x:S,z:w})=>({side:w>a?"back":"front",from:S-_/2,to:S+_/2,top:f-m}));let M=_s({left:h,right:d,front:-o,back:-r},Ta,1.4,1.3,{gaps:g,radius:.8,edge:.3}).rotateX(Math.PI).translate(0,f,0);M=si(M,[ss(ql+.6,d,u,a),ss(ql+.6,h+1,u,a)],{floor:!0});const v=(d+h)/2,y=f-.25,b=(S,w)=>X(d-h-3+S,r-o-3+S,.8).map(A=>new x(v+A.x,w,a+A.y));M=si(M,[b(.3,f),b(0,y)],{floor:!0}),e.add(n.solid(M,c)),e.add(n.box(d-h-2.8,.6,r-o-2.8,c,new x(v,Xl+.5,a))),e.add(n.box(kl+1,Ta*.72,11.4,c,new x(i+(kl+1)/2,u,a),.3)),vn(e,"6.35",9,3.4,new x(v,y+.01,a-1.2),"#9aa5b1"),vn(e,t.id==="phone-jack-stereo"?"STEREO":"MONO",9,2,new x(v,y+.01,a+2),"#9aa5b1");for(const{x:S,z:w}of p){const A=Math.sign(a-w);e.add(n.solid(Wt([[new x(S,7.4,w+A*1.2),1.8],[new x(S,6.4,w),1.8],[new x(S,1.6,w),1.8],[new x(S,.9,w),.9],[new x(S,.4,w),.9]],.35,$w),l)),e.add(Ke(n,S,w,.5,.9,.35))}for(const S of[-1,1])e.add(n.solid(Wt([[new x(d-3,u+S*3.6,a),2.4],[new x(d-7,u+S*2.4,a),2.4],[new x(h+2,u+S*3.4,a),2.4]],.3,Yw,1.5),l));for(const[S,w]of[[li(n,4.35,i0+.6,{bore:ql,pitch:.7}),d-.6],[us(n,11.2,1.5,4.2,{washer:.4}),d]])S.rotation.z=-Math.PI/2,S.position.set(w,u,a),e.add(S);return e}function rm(n,t,e,i,s,r=.1){const o=Math.min(.32,e*.18);return n.solid(Et([[e+r,i],[e,s-o],...ve([e,s-o],[e-o,s],!0,5),[e*.6,s-.02],[0,s-.05]],{segments:36,crease:45}),t)}function om(n,t,e,i,s,r){const o=r?[-1,1].flatMap(a=>[-1,1].map(c=>ae(r.radius,14).map(l=>l.set(l.x+a*r.x,l.y+c*r.z)))):[];return n.solid(j(X(t,e,.4),i,{chamfer:.07,holes:[ae(s,36),...o]}),n.metal("steel",.28))}function jw(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=.6,c=3.1,l=.3,d=n.blackPlasticMaterial,h=(u,f,p=0,_=0)=>{u.position.set(r+p,f,o+_),e.add(u)};h(n.solid(zt(X(i,s,.5),[[0,.15],[.15,0],[1.2,0],[1.3,.12],[c-a-l-.1,.12],[c-a-l,.22]]),d),a);for(const u of[-1,1])for(const f of[-1,1])h(n.solid(zt(X(.9,.9,.2),[[0,.1],[.65,0]]),d),0,u*2.2,f*(s/2-.8));h(om(n,i-.7,s-.7,l,2.72),c-l);for(const u of[-1,1])for(const f of[-2.44,2.44]){const p=u*(i/2-.05),_=[[new x(u*(i/2-.9),c-l/2,0),1.1],[new x(p,c-l/2,0),1.1],[new x(p,1.75,0),1.1],[new x(p-u*.4,1.45,0),.9]];h(n.solid(Wt(_,l-.05,new x(0,0,1),.3),n.metal("steel",.28)),0,0,f)}return h(n.solid(Et([[2.7,2.6],[2.7,3.15],...ve([2.7,3.15],[2.45,3.45],!0,4),[2.2,3.5],[2.05,3.3]],{segments:36}),n.paint("#3a414c",.7)),0),h(rm(n,n.paint("#d9322d",.32),2,3,4.85),0),We(e,n,t.pinOffsets,a+.4),e}function Jw(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=t.pinOffsets.length===4,c=n.blackPlasticMaterial,l=.6,d=a?3.5:4,h=a?4.3:6,u=.25,f=(v,y,b=0,S=0)=>{v.position.set(r+b,y,o+S),e.add(v)},p=d-u-l;f(n.solid(zt(X(i,s,.3),[[0,.12],[.12,0],[1.1,0],[1.18,.1],[p-.1,.1],[p,.2]]),c),l);const _=a?1.75:1.49,m=a?.4:.48,g={x:i/2-.72,z:s/2-.72,radius:m+.1};f(om(n,i-.12,s-.12,u,_+.36,g),d-u);const M=Et([[m+.1,0],[m+.04,u-.06],...Zd(m,u,.17,2,5)],{segments:16,crease:60});for(const v of[-1,1])for(const y of[-1,1])f(n.solid(M,c),d-u,v*g.x,y*g.z),f(n.solid(zt(X(.9,.9,.2),[[0,.12],[l+.05,0]]),c),0,v*(i/2-.65),y*(s/2-.65));f(n.solid(Et([[_+.33,d-u],[_+.33,d-.02],[_+.24,d+.1],[_-.1,d+.1]],{segments:36}),c),0),f(rm(n,a?n.paint("#eee6c9",.45):c,_,d,h,a?.02:.12),0);for(const{dx:v,dy:y}of t.pinOffsets){const b=v*H,S=y*H,w=Math.sign(b-r),A=r+w*(i/2-.4),E=a?o+Math.sign(S-o)*2.25:S,T=a?.75:.65,L=a?[[new x(A,1.35,E),T],[new x(b-w*.35,1.35,E+(S-E)*.6),T],[new x(b+w*.08,.7,S),T],[new x(b,.1,S),T]]:[[new x(A,1,S),T],[new x(b+w*.12,1,S),T],[new x(b+w*.12,.5,S),T],[new x(b,.1,S),T]];e.add(n.solid(Wt([...L,[new x(b,At+.5,S),T],[new x(b,At,S),T*.5]],.3,new x(0,0,1),.25),n.leadMaterial))}return e}const Kw=10,Aa=13,Na=.4,Gr=1.6,$l=Na+6.5,wn=4.15,Qw=new x(0,0,1);function tE(n,t){var y;const e=new V,{left:i,right:s,depth:r,centerZ:o}=Ot(t),a=n.paint((y=t.bodyColor)!=null?y:"#1c1f23",.42),c=n.metal("nickel"),l=n.metal("tin"),d=i+Kw,h=Na+Aa,[u,f]=t.pinOffsets.map(({dx:b,dy:S})=>({x:b*H,z:S*H})),p=r/2-.3,_=_s({left:i,right:d-Gr+.2,front:p,back:-p},Aa-.3,1.2,.8,{gaps:[{side:"left",from:-1.6,to:1.6,top:5}],radius:.5,edge:.25});e.add(n.solid(_.rotateX(Math.PI),a,0,h-.3,o)),e.add(n.box(d-Gr-i-1,.6,p*2-1.7,a,new x((i+d-Gr+1)/2,Na+.5,o))),e.add(n.solid(Hn(X(Aa,r,.7,{x:-Aa/2}),Gr,{chamfer:.3,base:.2}),a,d-Gr,Na,o));const m=s-d,g=.45;e.add(n.solid(ii([[wn+.6,-.1],[wn+.6,.7],[wn+.4,.9],[wn,.9],[wn,m-.35],[wn-.2,m],[wn-g+.1,m],[wn-g,m-.1],[wn-g,0]],40),c,d,$l,o));const M=1.7,v=.7;e.add(n.solid(ii([[wn-g,0],[wn-g,.01],[M+.25,.01],[M,-.24],[M,-8],[0,-8]],32),a,s-v,$l,o)),e.add(n.solid(ii([[1.62,-7],[1.62,-.5],[1.5,-.4],[1.35,-.4],[1.25,-.5],[1.25,-7]],24),l,s-v,$l,o)),e.add(n.solid(Wt([[new x(u.x,8,o),2.4],[new x(u.x,1.7,o),2.4],[new x(u.x,1,o),.81],[new x(u.x,.4,o),.81]],.3,Qw),l));for(const{x:b,z:S}of[u,f])e.add(Ke(n,b,S,.5,.3,.81));return e}function eE(n,t,{height:e,rating:i,inline:s}){var f;const r=new V,{centerX:o,centerZ:a,width:c,depth:l}=Ot(t),d=zt(X(c,l,.6),[[0,.2],[.3,0],[e-.4,0],[e,.4]]);r.add(n.solid(d,n.paint((f=t.bodyColor)!=null?f:"#292a2d",.52),o,0,a));const h=(p,_,m,g,M)=>vn(r,p,_,m,new x(g,e+.02,M)),u=a+(s?-2.7:0);return h("Hi-Link",14,3.8,o,u-2.2),h(i,15,2,o,u+1.5),h(t.fallbackLabel,15,2.4,o,u+4),t.pinOffsets.forEach(({dx:p,dy:_},m)=>{const g=p*H,M=_*H;r.add(n.solid(St(.4,.1-At),n.leadMaterial,g,At,M)),t.pinLabels&&h(t.pinLabels[m],2.4,1.5,s?g:g-Math.sign(g-o)*2,s?a+5:M)}),r}const am="#1c548c",nE="#e6eff8",iE={base:.4,joint:1.05,top:11.9},Rd=.7,sE=n=>Mn(1140,510,(t,e,i)=>{t.fillStyle=bt(am),t.fillRect(0,0,e,i);const s=Rd/.0508;t.scale(e/(404-2*s),i/(199-2*s)),t.translate(-s,-s),t.fillStyle=t.strokeStyle=bt(nE),t.font=`700 38px ${tn}`,t.fillText("G5V-2",44,72),t.font=`500 23px ${tn}`,t.fillText(n,46,106,300),t.fillRect(20,136,12,40),t.lineWidth=3.5,t.strokeRect(58,144,32,20);const r=(...o)=>{t.beginPath(),o.forEach(([a,c])=>t.lineTo(a,c)),t.stroke()};r([40,154],[58,154]),r([90,154],[108,154]);for(const o of[136,226])r([o,154],[o+28,154],[o+54,141]),r([o+46,138],[o+74,138]),r([o+46,166],[o+74,166])});function rE(n,t,e){const i=new V,{width:s,depth:r,centerX:o,centerZ:a}=Ot(t),{base:c,joint:l,top:d}=iE,h=n.paint(am,.42),u=n.paint("#17191d",.35),f=X(s,r,.85),p=zt(f,[[l,.12],[l+.12,0],[l+.7,0],[l+.82,.1],[d-.65,.2],[d-.3,.27],[d-.1,.42],[d,Rd]],{openTop:!0}),_=new Ne({map:sE(e?`DPDT  ${e}`:"DPDT"),roughness:.42,envMapIntensity:.75});i.add(n.solid(p,h,o,0,a),n.solid(cn(Ai(f,Rd)),_,o,d,a)),i.add(n.solid(zt(X(s-.5,r-.5,.5),[[c,.1],[c+.1,0],[l+.05,0]]),u,o,0,a));for(const M of[-1,1])for(const v of[-1,1])i.add(n.solid(St(.55,c+.05,{segments:16}),u,o+M*(s/2-1.6),0,a+v*(r/2-3.6)));const[m,g]=[o+s/2-1.9,a-r/2+1.9];return i.add(n.solid(we(.62,.28,.35,{segments:20}),h,m,d-.05,g)),i.add(n.solid(St(.3,.12,{chamfer:0,segments:12}),u,m,d,g)),We(i,n,t.pinOffsets,c+.3,.6,.35),i}const wi=2.4,oE=H/2,Yl=.42,cm=[["#ff1f1f",-.33,-.16,[-1.75,4.75]],["#0fbf3f",0,.36,[1.02,4.7]],["#1f5cff",.33,-.16,[1.88,4.5]]],s0=.95,Qe=.72;function aE(n,t){n.scale(t/Qe/2,t/Qe/2),n.translate(Qe,Qe),n.fillStyle=bt("#5d6168"),n.fillRect(-Qe,-Qe,Qe*2,Qe*2);for(const[e,i,s]of cm){const r=n.createRadialGradient(i,s,.2,i*1.6,s*1.6,.8);r.addColorStop(0,bt(e)),r.addColorStop(1,`${bt(e)}00`),n.fillStyle=r,n.fillRect(-Qe,-Qe,Qe*2,Qe*2)}}function cE(n,t,e,i,s){const r=t.metal("tin",.3),o=(...d)=>n.add(Gn(t.solid(j(Ct(...d.map(([h,u])=>[i*h,-u])),Yl,{chamfer:.04}),r),e,wi,-Yl/2));o([-.9,.5],[-.37,.5],[-.3,2.2],[.2,3.3],[.2,4.15],[-.9,4.15],[-1,3.3],[-.95,2.2]),o([-2.16,.5],[-1.65,.5],[-1.6,3.4],[-1.46,4.2],[-1.46,4.75],[-2.1,4.75],[-2.1,3.4]),o([.38,.5],[.89,.5],[.95,3.2],[1.3,4],[1.3,4.7],[.72,4.7],[.72,4],[.44,3.2]),o([1.65,.5],[2.16,.5],[2.14,4.5],[1.62,4.5]);const a=new x(e-i*.35,wi+4.05,0);n.add(t.solid(Et([[0,0],[.82,0],[s0+.08,.62],[s0,.62],[Qe,.12]],{segments:28}),r,a.x,a.y,a.z));const c=t.printed("rgb-cup",128,128,aE,{roughness:.3,emissive:"#ffffff",emissiveIntensity:.25});c.emissiveMap=c.map,n.add(t.solid(St(Qe,.1,{chamfer:0,segments:28}),c,a.x,a.y+.1,a.z));const l=cm.map(([d,h,u,[f,p]])=>{const _=t.standard(`rgb-die:${d}`,{color:bt(d),emissive:bt(d),emissiveIntensity:.5,roughness:.3}),m=new x(a.x+i*h,a.y+.28,u);n.add(t.box(.4,.18,.4,_,m,0));const g=new x(e+i*f,wi+p,0);return new yp(m,m.clone().lerp(g,.45).setY(wi+6),g).getPoints(9)});n.add(t.solid(ci(l,.03,5),t.metal("gold"))),s&&n.add(t.box(.76,.76,.14,t.paint("#3c4048",.25),new x(e-i*.38,wi+3.4,Yl/2+.05),.03))}function lE(n,t){var a;const e=new V,i=t.pinOffsets,s=(a=t.pinLabels)!=null?a:[],r=i.reduce((c,{dx:l})=>c+l*H,0)/i.length;i.forEach(({dx:c,dy:l},d)=>{const h=c*H,u=l*H,f=r+(d-1.5)*oE;e.add(n.lead([new x(h,At,u),new x(h,.45,u),new x(f,wi-.3,0),new x(f,wi+.7,0)],.27))}),cE(e,n,r,s[2]==="GND"?-1:1,s.includes("DIN"));const o=rh(5);return o.position.set(r,wi,0),e.add(o),e}const Zi=8.5,Oa=11.5*Math.PI/180,Vr=n=>.2+Math.hypot(n,1.5)*Math.tan(Oa)-.14*Math.sin(n/Zi*Math.PI)**2;function r0(n,t,e){return j(n,t,{chamfer:e}).rotateX(-Math.PI/2).translate(0,0,t/2)}function dE(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=1.5,c=12.5,l=14.5,d=n.blackPlasticMaterial,h=n.paint("#eef2f5",.5),u=(y,b,S=0,w=0)=>(y.position.set(r+S,b,o+w),e.add(y),y),f=X(17.7,11.9,.5);u(n.solid(zt(X(18.6,12.6,.5),[[0,.35],[.35,0],[6.6,0]]),d),a),u(n.solid(j(X(1,10,.3),1,{chamfer:0,base:.15}),d),a-.8),u(n.solid(j(X(19,13,.4),c-8,{chamfer:.15,holes:[f]}),d),8.05),u(n.solid(zt(X(i,s,1.2),[[0,.15],[.15,0],[1.1,0],[1.5,.12],[1.8,.4],[2,.8]],{holes:[f]}),d),c);const p=Ct([9.2,12.4],[10.1,12.4],[10.1,11.5],[10.35,11.3],[10.35,10.9],[9.7,9.4],[9.2,9.2]);for(const y of[-1,1]){u(n.solid(r0(p.map(b=>b.clone().setX(b.x*y)),6.4,.12),d),0);for(const b of[-6,6])u(n.box(1,6,.5,d,new x),9,b,y*6.6)}const _=new V,m=Array.from({length:23},(y,b)=>(b-11)/11*(Zi-.45)).map(y=>[y,Vr(y)]),g=y=>[[y*(Zi-.12),Vr(Zi)-.12],[y*Zi,Vr(Zi)-.42],[y*(Zi-.35),-3.4]];_.add(n.solid(r0(Ct(...m,...g(1),[0,-4],...[...g(-1)].reverse()),11.4,.28),n.paint("#26292e",.42)));const M=n.solid(j(X(.65,3.9,.3),.14,{chamfer:0}),h,-4.6,Vr(4.6)-.03,0);M.rotation.z=-Oa;const v=n.solid(j(ae(1.8,32),.14,{chamfer:0,holes:[ae(1.25,32)]}),h,4.6,Vr(4.6)-.03,0);v.rotation.z=Oa,_.add(M,v),_.rotation.z=Oa,u(_,l-.1);for(const{dx:y,dy:b}of t.pinOffsets){const S=Lc(n,a+.1,2.8,.8);S.rotation.y=Math.PI/2,S.position.set(y*H,0,b*H),e.add(S)}return e}function hE(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=.5,c=7,l=c+5,d=13,h=n.metal("nickel"),u=n.metal("steel",.3),f=n.blackPlasticMaterial,p=(b,S,w=0,A=0)=>{b.position.set(r+w,S,o+A),e.add(b)};p(n.solid(j(X(i-1.1,s-1.1,.5),3.9),f),a),p(n.solid(j(X(i-1.4,s-.7,.4),1.9),f),a+4.05);for(const b of[-1,1])p(n.solid(j(X(i-4.2,1.6,.2),1.9),f),a,0,b*(s/2-.8));const _=.6,m=i/2-_/2,g=c-_/2,M=new x(0,0,1),v=(b,S)=>new x(b,S,0);p(n.solid(Wt([[v(-m,3.6),s-1.4],[v(-m,5.4),s-1.4],[v(-m,5.7),s],[v(-m,g),s],[v(m,g),s],[v(m,5.7),s],[v(m,5.4),s-1.4],[v(m,3.6),s-1.4]],_,M,.55),u),0);for(const b of[-1,1]){for(const[S,w,A]of[[-4.4,2.2,.38],[0,2.6,.2],[4.4,2.2,.38]])p(n.solid(Wt([[v(b*m,3.8),w],[v(b*m,A),w],[v(b*(m-1.5),A),w*.8]],_-.2,M,.35),u),0,0,S);for(const S of[-1,1])p(n.solid(St(.6,.25,{chamfer:.1,base:0,segments:14}),u),c-.02,b*(i/2-1.45),S*(s/2-1.45))}p(n.solid(St(4.2,.55,{chamfer:.2,base:0}),h),c-.02),p(li(n,3.5,l-c),c);const y=Cc(n,3,d+.2,{neck:5.4});y.rotation.y=-.4,p(y,l-.2),p(n.solid(we(3.2,2.6,.4,{segments:28}),u),l+.3);for(const{dx:b,dy:S}of t.pinOffsets){const w=b*H,A=S*H,E=o+Math.sign(A-o)*(s/2-.5);e.add(n.solid(Wt([[new x(w,1.6,E),1.1],[new x(w,1.6,A),1.1],[new x(w,.9,A),1.1],[new x(w,.4,A),.8],[new x(w,At+.5,A),.8],[new x(w,At,A),.4]],.4,new x(1,0,0),.4),n.leadMaterial))}return e}function uE(n,t){const e=new V,{width:i,centerX:s,centerZ:r}=Ot(t),o=i/2,a=(w,A,E=0,T=0)=>(w.position.set(s+E,A,r+T),e.add(w),w),c=n.paint("#e2d8bc",.55),l=n.paint("#24272c",.5),d=n.metal("steel",.3),h=2,u=4.4,f=9,p=19;a(n.solid(Et([[0,.5],[o-2,.5],[o-1.8,0],[o-.9,0],...ve([o-.9,0],[o-.5,.4],!1,3),[o-.5,2.2],[o-1.1,2.4],[o-1.1,7.4]],{segments:56}),c),h);const _=4,m=11;for(let w=0;w<_;w++){const A=45+w*360/_,E=[...Rt(0,0,o,A+m,A+90-m,16),...Rt(0,0,o-1,A+90-m,A+m,16)];a(n.solid(j(E,f-u,{chamfer:.15}),l),u);const T=n.solid(j(X(1.2,3.4,.35),3.4,{chamfer:.25}),c,o-1.3,0,0),L=new V;L.add(T),L.rotation.y=-A*Math.PI/180,a(L,4.6)}const[g,M,v]=[8.7,12.3,p-.7];a(n.solid(Et([[o-1.6,f-.3],[o,f-.3],[o,f],[o-.25,f+.3],[o-.25,p-.8],...ve([o-.25,p-.8],[o-1,p],!0,4),[M+.1,p],[M,v-1.2]],{segments:56,crease:40}),l),0),a(n.solid(Et([[g,v-1.2],[g,p-.1],[g-.1,p],[0,p]],{segments:40}),l),0);const y=Array.from({length:12},(w,A)=>{const E=(A*30+21.3)*Math.PI/180;return ae(.75,10).map(T=>T.set(T.x+Math.cos(E)*10.45,T.y+Math.sin(E)*10.45))});a(n.solid(j(ae(M+.05,56),.9,{chamfer:0,holes:[...y,ae(g-.05,40)]}),l),v-.9),a(n.solid(j(ae(M,40),.3,{chamfer:0}),n.paint("#101214",.8)),v-1.2),a(n.solid(j(X(2.8,3.2,.5),2.2,{chamfer:.35,base:0}),l),v-.3,0,-10.8),a(n.solid(we(8.2,4.7,.5,{segments:40}),d),p);const b=Wt([[new x(7.4,.25,0),1.6],[new x(10.45,.25,0),1.6],[new x(10.45,-1.1,0),1.1]],.48,new x(0,0,1),.35);a(n.solid(b,d),p).rotation.y=38.7*Math.PI/180;const S=p+9.5;a(li(n,4.75,S-p,{pitch:.95}),p),a(n.solid(we(7.3,4.6,.45,{segments:36}),d),p+3.4),a(us(n,14,2.4,4.6,{turn:Math.PI/6}),p+3.85),a(n.solid(we(3.7,2.8,.5,{segments:28}),d),S),a(Nb(n,3,15.2,{flat:11.5,metal:n.metal("aluminium",.32)}),S-.2).rotation.y=Math.PI/2;for(const{dx:w,dy:A}of t.pinOffsets){const E=w*H,T=A*H,L=new V;L.add(Lc(n,h+.6,1.6),n.solid(j(X(2.5,1.4,.3,{steps:1}),.9,{chamfer:0,base:.15}),c,0,h-.05,0)),L.position.set(E,0,T),L.rotation.y=-Math.atan2(T-r,E-s),e.add(L)}return e}const fE=5,pE=n=>Object.values(n).some(t=>t instanceof Ge);function mE(n,t){const e=pE(n),i=t.reduce((m,g)=>m+g.geometry.getAttribute("position").count,0),s=new Float32Array(i*3),r=new Float32Array(i*3),o=e?new Float32Array(i*2):void 0,a=[],c=[],l=new x,d=new x,h=new x,u=new te;let f=0;for(const{geometry:m,start:g,count:M,matrix:v}of t){const y=m.getAttribute("position"),b=m.getAttribute("normal"),S=m.getAttribute("uv");u.getNormalMatrix(v),d.setScalar(1/0),h.setScalar(-1/0);for(let T=0;T<y.count;T++)l.fromBufferAttribute(y,T).applyMatrix4(v).toArray(s,(f+T)*3),d.min(l),h.max(l),l.fromBufferAttribute(b,T).applyMatrix3(u).normalize().toArray(r,(f+T)*3),o&&S&&([o[(f+T)*2],o[(f+T)*2+1]]=[S.getX(T),S.getY(T)]);const w=a.length,A=T=>f+(m.index?m.index.getX(T):T),E=v.determinant()<0;for(let T=g;T<g+M;T+=3)E?a.push(A(T),A(T+2),A(T+1)):a.push(A(T),A(T+1),A(T+2));m.userData.outline!==!1&&h.distanceTo(d)>=fE&&c.push([w,a.length-w]),f+=y.count}const p=new oe;p.setAttribute("position",new He(s,3)),p.setAttribute("normal",new He(r,3)),o&&p.setAttribute("uv",new He(o,2)),p.setIndex(i>65535?new He(new Uint32Array(a),1):new He(new Uint16Array(a),1));const _=new ee(p,n);return _.castShadow=!0,_.receiveShadow=!0,_.userData.outlined=c,_}function gE(n){var i;const{geometry:t}=n,e=t.index;return e?((i=n.userData.outlined)!=null?i:[]).map(([s,r])=>{const o=new oe;return o.setAttribute("position",t.getAttribute("position")),o.setIndex(Array.from({length:r},(a,c)=>e.getX(s+c))),o}):[]}function dh(n){const t=new Map,e=(s,r)=>{const o=t.get(s);o?o.push(r):t.set(s,[r])},i=(s,r)=>{var o,a;for(const c of[...s.children]){if(c.userData.movable){dh(c);continue}c.updateMatrix();const l=r.clone().multiply(c.matrix),d=c;i(c,l);const h=d.isMesh&&!d.isInstancedMesh&&d.geometry.getAttribute("normal")&&![d.material].flat().some(u=>u.transparent);if(h){const{geometry:u,material:f}=d,p=((o=u.index)!=null?o:u.getAttribute("position")).count;if(Array.isArray(f)){const _=u.groups.length?u.groups:[{start:0,count:p,materialIndex:0}];for(const m of _){const g=f[(a=m.materialIndex)!=null?a:0];g&&e(g,{geometry:u,start:m.start,count:Math.min(m.count,p-m.start),matrix:l})}}else e(f,{geometry:u,start:0,count:p,matrix:l})}(h||!d.isMesh)&&!c.children.length&&c.removeFromParent()}};i(n,new de);for(const[s,r]of t)n.add(mE(s,r));return n}const _E=["#6d3d1e","#cf2f2a","#ee8a22"],rr={foot:.6,cover:4.4,ears:16.5,gears:19,top:23.3},xn={length:22.5,width:12,corner:.7},Un={end:16.1,hole:13.9,radius:1,slot:.6},Fa={radius:5.9,height:4,cup:3},xi={radius:2.8,x:6.4,height:3.4},Pd={hub:3.5,root:2.75,length:15,tip:1.75,bottom:28.4,thick:1.4,top:30.2};function xE(){const[n,t,e]=[xn.length/2,xn.width/2,.9],i=Math.asin(Un.slot/Un.radius)*180/Math.PI;return[...Ct([n,t],[n,-t]),...Rt(Un.end-e,e-t,e,-90,0,4),...Ct([Un.end,-Un.slot]),...Rt(Un.hole,0,Un.radius,360-i,i,18),...Ct([Un.end,Un.slot]),...Rt(Un.end-e,t-e,e,0,90,4)]}function vE(n,t,e){const i=new V,s=(...g)=>i.add(n.solid(...g)),r=X(xn.length,xn.width,xn.corner),{foot:o,cover:a,ears:c,gears:l,top:d}=rr;s(zt(r,[[o,.4],[o+.15,.12],[o+.4,0],[a-.12,0],[a,.14]],{openTop:!0}),e),s(zt(r,[[a,.14],[a+.12,0],[l-.12,0],[l,.14]],{openTop:!0,openBottom:!0}),e),s(zt(r,[[l,.14],[l+.12,0],[d-.4,0],[d-.15,.12],[d,.4]],{openBottom:!0}),e);for(const g of[1,-1]){const M=n.solid(j(xE(),l-c,{chamfer:.3}),e,0,c,0);M.rotation.y=g>0?0:Math.PI,i.add(M);for(const v of[-4.4,3.4]){const y=n.solid(j(Ct([0,0],[g*3.4,0],[0,3.4]),1),e,g*xn.length/2,c+.05,v);y.rotation.x=Math.PI/2,i.add(y)}}const{radius:h,height:u,cup:f}=Fa;s(Et([[h,0],[h,u-.4],[h-.12,u-.12],[h-.4,u],[h-.8,u],[h-1,u-.1],[h-1.05,u-.3],[h-1.05,f+.15],[h-1.25,f],[2.5,f],[2.5,f-1.4]],{segments:48,crease:50}),e,t,d,0);const p=(xi.x**2+h**2-xi.radius**2)/(2*xi.x),[_,m]=[Math.acos((p-xi.x)/xi.radius),Math.acos(p/h)].map(g=>g*180/Math.PI);return s(j([...Rt(xi.x,0,xi.radius,-_,_,24),...Rt(0,0,h,m,-m,8).slice(1,-1)],xi.height,{chamfer:.3,base:0,openBottom:!0}),e,t,d,0),s(j(X(6.6,8.4,.4),.25,{chamfer:.1,base:0,openBottom:!0}),e,xn.length/2-4.4,d,0),i}function ME(n,t){const e=new V,i=(d,h,u)=>n.standard(d,{color:bt(h),emissive:bt(h),emissiveIntensity:.15,transparent:!0,...u}),s=i("servo-inside","#1440b8",{roughness:.5,opacity:.94,side:Le,depthWrite:!1}),r=i("servo-outside","#1c55dc",{roughness:.1,opacity:.6}),{geometry:o,userData:a}=dh(vE(n,t,new os)).children[0],[c,l]=[new ee(o,s),new ee(o,r)];return l.userData.outlined=a.outlined,e.add(c,l),e}const yE=n=>n.printed("servo-sticker",560,480,(t,e,i)=>{t.fillStyle=bt("#7a3b96"),t.fillRect(0,0,e,i),t.strokeStyle=t.fillStyle=bt("#f4f1f7"),t.lineWidth=7,t.strokeRect(24,24,e-48,i-48),t.textAlign="center",t.textBaseline="middle",Ee(t,"MICRO SERVO",e*.76,90,"700"),t.fillText("MICRO SERVO",e/2,i*.2),Ee(t,"9 g",e*.76,84,"700"),t.fillText("9 g",e/2,i*.82),t.fillStyle=bt("#15161a"),t.fillRect(24,i*.32,e-48,i*.35),t.fillStyle=bt("#f4f1f7"),Ee(t,"SG90",e*.7,170,"800"),t.fillText("SG90",e/2,i*.505)},{roughness:.4,polygonOffset:!0,polygonOffsetFactor:-2});function SE(n,t){const e=new V,{hub:i,root:s,length:r,tip:o,thick:a,top:c,bottom:l}=Pd,d=(s-o)/r,[h,u,f]=[1+d*d,-2*s*d,s*s-i*i],p=(-u+Math.sqrt(u*u-4*h*f))/(2*h),_=Math.atan2(s-d*p,p)*180/Math.PI,m=Math.atan(d)*180/Math.PI,g=[...Rt(0,0,i,_,360-_,30),...Rt(r,0,o,m-90,90-m,12)],M=ae(1.7,24),v=[0,1,2,3,4].map(S=>ae(.55,14).map(w=>w.clone().setX(w.x+4.48+S*2.54))),y=c-l;e.add(n.solid(j(g,a,{chamfer:.15,holes:[M,...v]}),t,0,y-a-.2,0)),e.add(n.solid(j(ae(i,36),y,{chamfer:.25,base:.15,holes:[M]}),t)),e.add(n.solid(St(1.75,.5,{chamfer:0}),t,0,.3,0));const b=Pc(n,1.35,.8,n.metal("steel",.3),{cross:!0,turn:0});return b.position.y=.8,e.add(b),e}function bE(n,t){const e=new V,i=n.paint("#16245a",.4),s=n.paint("#5f93f5",.5),r=n.metal("steel",.3);e.add(n.solid(St(4.7,11,{chamfer:.5}),i,5.2,5.2,0)),e.add(n.solid(St(4.6,7),i,t,5.5,0)),e.add(n.box(15,.8,9.5,i,new x(1.5,3.6,0)));for(const[o,a,c,l]of[[5.2,17.4,1.6,10],[1.4,17.6,3.2,24],[t,19.4,4.6,32],[t+6.4,20.8,2,14]]){const d=j(Sc(c,l,.5),1.4,{chamfer:0});d.userData.outline=!1,e.add(n.solid(d,s,o,a,0))}for(const o of[-1,1])for(const a of[-1,1]){const[c,l]=[o*(xn.length/2-1.5),a*(xn.width/2-1.5)];e.add(n.solid(St(.5,15,{chamfer:0,segments:10}),s,c,rr.foot+.2,l));const d=Pc(n,.95,.55,r,{cross:!0,turn:o*a*.5});d.rotation.x=Math.PI,d.position.set(c,rr.foot+.3,l),e.add(d)}return e}function wE(n,t){const e=new V,i=t.pinOffsets.map(({dx:p,dy:_})=>new x(p*H,0,_*H)),s=(i[0].z+i[i.length-1].z)/2,r=i[0].x-3*H,o=r-xn.length/2,a=Fa.radius-xn.length/2,c=n.paint("#e9ecef",.4),l=new V;l.position.set(o,0,s),e.add(l),l.add(bE(n,a),ME(n,a));const d=n.solid(cn(X(13.8,11.4,.5)),yE(n),0,10.6,xn.width/2+.05);d.rotation.x=Math.PI/2,l.add(d);const h=j(Sc(2.35,21,.25),Pd.bottom-rr.top-Fa.cup+1.4,{chamfer:0});h.userData.outline=!1,l.add(n.solid(h,c,a,rr.top+Fa.cup-1.2,0));const u=SE(n,c);u.position.set(a,Pd.bottom,0),l.add(u);const f=.55;return i.forEach((p,_)=>{var g;const m=new x(r-1.5,rr.foot+2,s+(_-(i.length-1)/2)*f*2);e.add(...lh(n,m,new x(6.5,0,0),p,2.6,f,(g=_E[_])!=null?g:"#6b7280"))}),e}function EE(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=.5,c=4.5,l=.95,d=.3,h=.5,u=n.metal("tin",.3),f=n.blackPlasticMaterial,p=(E,T,L=0,N=0)=>{E.position.set(r+L,T,o+N),e.add(E)},[_,m]=[i/2,s/2];p(n.solid(j(X(i-2*d,s-2*d),c-a-.75,{chamfer:.05}),f),a);const g=X(6.7,2.3,.35);p(n.solid(j(X(i-2*h+.2,s-2*h+.2),d,{chamfer:0,holes:[g]}),u),c-d-.01);for(const E of[-1,1]){const[T,L]=[-(c-h),E*(m-h)],N=(Y,$=!1)=>{const et=Rt(T,L,Y,180,180-E*90,5);return $?et.reverse():et},B=[...N(h),...Ct([-l,E*m],[-l,E*(m-d)]),...N(h-d,!0)],I=i-2*h+.1,O=n.solid(j(B,I,{chamfer:0}).rotateZ(-Math.PI/2).translate(-I/2,0,0),u);p(O,0);const G=E*(_-d/2),K=c-d/2;p(n.solid(Wt([[new x(E*(_-h-.1),K,0),s-2*h],[new x(G,K,0),s-2*h],[new x(G,l,0),s-2*h]],d,new x(0,0,1),h-d/2),u),0);for(const Y of[-2.9,2.9]){const $=E*(m-d/2);p(n.solid(Wt([[new x(0,1.4,$),1.1],[new x(0,a-.12,$),1.1],[new x(0,a-.12,E*(m-1)),.9]],d-.06,new x(1,0,0),.25),u),0,Y)}}const M=new V;M.name="Slide handle",M.userData.movable=!0,e.add(M);const v=n.paint("#23272e",.5),y=-1.72,b=4,S=.62;M.userData.travel=-2*y;const w=Ct([-1.42,0],[-1.22,2.7],[1.22,2.7],[1.42,0]),A=(E,T,L)=>{E.position.set(r+L,T,o),M.add(E)};A(n.solid(j(w,1.95,{chamfer:.1}).rotateX(-Math.PI/2).translate(0,0,.975),v),c-.3,y);for(let E=0;E<b;E++)A(n.box(.4,.6,1.8,v,new x,.1),c+2.45,y+(E-(b-1)/2)*S);return We(e,n,t.pinOffsets,a+.2),e}const o0=1.2,TE=.8,Zl=6,or={low:[.676,-.43],high:[.847,-.225]},mn={rim:.835,throat:.27,depth:.33,cap:.32},a0=8;function Cd(n){const t=(n-mn.throat)/(mn.rim-mn.throat),e=Math.max(0,1-Math.abs(n-.625)/.03)+Math.max(0,1-Math.abs(n-.73)/.02)*.6;return-.015-mn.depth*(1-t)**1.25+e*.012}function AE(n){const t=[mn.throat,.33,.38,.43,.5,.57,.595,.61,.625,.64,.655,.68,.71,.72,.73,.74,.75,.79,mn.rim],e=[[-22.5,0],[-11,0],[-4.5,0],[-2,.75],[0,1],[2,.75],[4.5,0],[11,0]],i=e.length*a0,s=[],r=[];t.forEach((a,c)=>{const l=.016*Math.max(0,Math.min(1,(a-.33)/.1,(.79-a)/.08));for(let d=0;d<i;d++){const[h,u]=e[d%e.length],f=((Math.floor(d/e.length)+.5)*360/a0+h)*Math.PI/180;if(s.push(Math.sin(f)*a*n,(Cd(a)+l*u)*n,Math.cos(f)*a*n),c===0)continue;const[p,_]=[c*i+d,c*i+(d+1)%i];r.push(p-i,p,_-i,p,_,_-i)}});const o=new oe;return o.setAttribute("position",new Bt(s,3)),o.setIndex(r),o.computeVertexNormals(),o}function RE(n){const[t,e]=or.high,i=e-or.low[1],s=[...Rt(0,0,t*n,80,100,6),...Rt(0,0,(t-.032)*n,100,80,6)],r=j(s,i*n,{chamfer:0}),o=r.getAttribute("position");for(let a=0;a<o.count;a++){const[c,l,d]=[o.getX(a),o.getY(a),o.getZ(a)],h=1-(t-or.low[0])*(i*n-l)/i/Math.hypot(c,d);o.setXYZ(a,c*h,l,d*h)}return gs(r)}function PE(n,t,e){const i=new V,s=n.metal("steel",.3),r=[[.835,-.245],[.888,-.18],[.91,-.06],[.93,-.045],[.975,-.045],[.985,-.06],[.995,-.06],[1,-.05],[1,-.012],[.988,0],[.905,0],[.885,-.012],[.86,-.17],[.81,-.225],[.835,-.245]],o=[[.38,-.5],[.6,-.5],[.635,-.48],[.68,-.43],[.655,-.41],[.615,-.455],[.59,-.472],[.38,-.472],[.38,-.5]];for(const c of[r,o])i.add(n.solid(Et(t(c),{segments:56,crease:40}),s));const a=RE(e);for(let c=0;c<Zl;c++){const l=n.solid(a,s,0,or.low[1]*e,0),d=c/Zl*Math.PI*2;l.rotation.y=d;const h=n.solid(Et([[.032*e,0],[.028*e,.016*e],[0,.024*e]],{segments:14,crease:80}),s),u=d+Math.PI/Zl;h.position.set(Math.sin(u)*.55*e,-.472*e,Math.cos(u)*.55*e),i.add(l,...c%2?[h]:[])}return i}function CE(n,t,e){const i=new V,s=n.paint("#2a2d31",.85),r=n.paint("#3a3d42",.6),o=n.paint("#a8692c",.8),a=[mn.throat,.4,.55,.7,mn.rim].map(u=>[u,Cd(u)-.02]);i.add(n.solid(AE(e),s)),i.add(n.solid(Et(t([[.2,-.5],[.2,-.36],...a,[.93,-.02]]),{segments:48,crease:60}),s));const c=Array.from({length:9},(u,f)=>{const p=f/8*Math.PI;return[.87+Math.cos(p)*.036,.003+Math.sin(p)*.036]});i.add(n.solid(Et(t([[.93,0],[.925,.012],[.906,.012],...c,[.82,-.012]]),{segments:56,crease:50}),r));const l=Cd(mn.cap),d=Array.from({length:9},(u,f)=>{const p=f/8*88*Math.PI/180;return[Math.cos(p)*(mn.cap-.03),l+.025+Math.sin(p)*.095]});i.add(n.solid(Et(t([[mn.cap+.01,l-.005],[mn.cap-.02,l+.012],...d,[0,l+.12]]),{segments:48,crease:50}),n.paint("#1b1c1f",.38)));const h=Array.from({length:11},(u,f)=>[.2+f*.043,-.375+(f%2?.016:-.016)]);for(const u of[[...h].reverse(),h.map(([f,p])=>[f,p-.012])]){const f=Et(t(u),{segments:40,crease:20});f.userData.outline=!1,i.add(n.solid(f,o))}return i}function LE(n,t){const e=new V,{width:i,centerX:s,centerZ:r}=Ot(t),o=i/2,a=o0+o*TE,c=E=>E.map(([T,L])=>[T*o,L*o]),l=new V;l.position.set(s,a,r),l.add(PE(n,c,o),CE(n,c,o)),e.add(l);const d=n.metal("steel",.3),h=[[.47,.06],[.5,.19],[.46,.051]];let u=o0;h.forEach(([E,T],L)=>{e.add(n.solid(St(E*o,T*o,{chamfer:.25,segments:48}),L===1?n.paint("#2f3237",.6):d,s,u,r)),u+=T*o});const[f,p]=t.pinOffsets.map(({dx:E,dy:T})=>new x(E*H,0,T*H)),[_,m]=[(f.x+p.x)/2,Math.abs(p.x-f.x)],g=a-o*.2,M=4.2,v=f.z,y=n.solid(j(X(m+7,M,.5),.8,{chamfer:.08}),n.paint("#7d4a22",.55),_,g-M/2,v+1);y.rotation.x=-Math.PI/2,e.add(y);const b=E=>{const[[T,L],[N,B]]=[or.low,or.high];return new x(_,E,r-(T+(N-T)*((E-a)/o-L)/(B-L))*o-.2)},S=[new x(_,g-1.4,v+.8),b(g-1.4),b(g-3.2)];e.add(n.solid(Wt(S.map(E=>[E,3]),.4,new x(1,0,0)),d));const w=n.metal("brass"),A=n.paint("#f0ead8",.6);for(const{x:E,z:T}of[f,p]){const L=n.solid(j(Ct([-1.1,1.5],[-1.1,-.6],[-.4,-1.8],[.4,-1.8],[1.1,-.6],[1.1,1.5]),.3,{chamfer:.05}),w,E,g-1.9,T+.2);L.rotation.x=-Math.PI/2,e.add(L);const N=n.solid(we(.7,.35,.2,{segments:16}),w,E,g-1.5,T-.05);N.rotation.x=-Math.PI/2,e.add(N,Ke(n,E,T,g-3,.8,.3));for(const B of E===f.x?[!1,!0]:[!1])e.add(n.box(B?.28:1.3,B?1.3:.28,.06,A,new x(E+(E<_?-2.2:2.2),g-M/2,T+.19)))}return e}const IE=["#2f6fdb","#f28bb0","#f2c623","#f08a24","#d63a32"],lm={foot:.5,rim:19.2,plate:20.1,end:30.5},En=14,Ki={x:17.5,radius:3.5,hole:2.1},DE={z:-8,radius:2.5,flat:1.5,round:24},un={half:7.3,face:En+3.5,foot:2.6,slot:16.2,lintel:18.4,slotHalf:3.7,wall:1.2},UE=[[17,33],[39,56],[124,141],[147,163],[197,215],[221,243],[251,289],[297,319],[325,343]],c0=(n,t)=>Math.asin(n/t)*180/Math.PI;function NE(){const n=En-.01,t=c0(Ki.radius,n),e=c0(un.half-.2,n),i=un.face-un.wall-.1;return[...Rt(Ki.x,0,Ki.radius,-90,90,16),...Rt(0,0,n,t,90-e,10),...Ct([6,14],[6,i],[-6,i],[-6,14]),...Rt(0,0,n,90+e,180-t,10),...Rt(-Ki.x,0,Ki.radius,90,270,16),...Rt(0,0,n,180+t,360-t,36)]}function OE(n){const t=new V,e=n.paint("#2a6fd6",.38),{half:i,face:s,foot:r,slot:o,lintel:a,slotHalf:c,wall:l}=un,d=(u,f,p,_=0,m=0)=>t.add(n.solid(j(u,p-f,{chamfer:_,base:m}),e,0,f,0)),h=u=>Rt(u*(i-.8),s-.8,.8,u>0?0:90,u>0?90:180,4);return d([...Ct([i,9]),...h(1),...h(-1),...Ct([-i,9])],r,o,0,.3),d(X((i+1.4)*2,4,.4,{z:10.8}),r,o-1,.25),d([...Ct([i-l,9],[i,9]),...h(1),...Ct([c,s],[c,s-l],[i-l,s-l])],o,a),d([...Ct([-i,9],[l-i,9],[l-i,s-l],[-c,s-l],[-c,s]),...h(-1)],o,a),d([...Ct([i-l,9],[i,9]),...h(1),...h(-1),...Ct([-i,9],[l-i,9],[l-i,s-l],[i-l,s-l])],a,lm.plate+.2,.25),t}const FE=n=>n.printed("stepper-print",520,360,(t,e,i)=>{t.fillStyle=bt("#9a8148"),t.textAlign="center",t.textBaseline="middle",["STEP MOTOR","28BYJ-48","5V DC"].forEach((s,r)=>{Ee(t,s,e*.96,i*.25,"500"),t.fillText(s,e/2,i*(.19+r*.31))})},{transparent:!0,depthWrite:!1,roughness:.6,polygonOffset:!0,polygonOffsetFactor:-4});function zE(n,t){const e=new V,i=t.pinOffsets.map(({dx:S,dy:w})=>new x(S*H,0,w*H)),s=new x((i[0].x+i[i.length-1].x)/2,0,i[0].z-1.4*H-un.face),r=new V;r.position.copy(s),e.add(r);const o=(...S)=>r.add(n.solid(...S)),a=n.metal("steel",.34),c=n.paint("#17191c",.7),l=n.metal("brass"),{foot:d,rim:h,plate:u,end:f}=lm;o(Et([[0,d],...ve([En-1.4,d],[En-.2,d+1.1],!1,6),[En-.2,d+1.3],[En,d+1.5],[En,h]],{segments:72,crease:50}),a);const p=[-1,1].flatMap(S=>[ae(Ki.hole,24).map(w=>w.clone().setX(w.x+S*Ki.x)),X(.7,1.7,0,{x:S*12.4})]);o(j(NE(),u-h,{chamfer:.12,base:0,holes:p}),a,0,h,0),o(St(En-.05,.2,{chamfer:0}),c,0,h-.25,0);for(const[S,w]of UE){const A=Math.ceil((w-S)/5);o(j([...Rt(0,0,En+.06,S,w,A),...Rt(0,0,En-.95,w,S,A)],u-h+.6,{chamfer:.22,base:.05}),a,0,h-.3,0)}for(const[S,w]of[[3.4,-3.6],[4.6,1],[-1.7,.6],[.9,4.1]])o(Et([[.42,0],[.36,.14],[0,.2]],{segments:12,crease:80}),a,S,u,w);const{z:_,radius:m,flat:g,round:M}=DE;o(Et([[5.1,0],[4.7,.2],[4.5,.5],[4.5,1.1],[4.2,1.35],[3.6,1.35],[3.4,1.2],[3.4,0]],{segments:40,crease:60}),a,0,u,_),o(St(3.45,.9,{chamfer:0}),n.paint("#e4e6e6",.5),0,u,_),o(St(m,M-u,{chamfer:.1}),l,0,u,_);const v=Math.acos(g/m)*180/Math.PI,y=[...Rt(0,0,m,v,180-v,10),...Rt(0,0,m,180+v,360-v,10)];o(j(y,f-M,{chamfer:.35,base:0,holes:[ae(.5,14)]}),l,0,M,_),o(Et([[.5,.5],[0,0]],{segments:14}),l,0,f-.5,_),r.add(OE(n)),r.add(n.box((un.half-un.wall)*2,3.2,.4,c,new x(0,un.slot+1.2,un.face-un.wall-1))),vn(r,"28BYJ-48",11.6,2.8,new x(0,u+.02,8.9),"#59626d");const b=n.solid(jd(13,9,S=>Math.sqrt((En+.03)**2-S*S),12,1),FE(n),0,10.4,0);return b.rotation.y=Math.PI,r.add(b),i.forEach((S,w)=>{var E;const A=new x((w-(i.length-1)/2)*1.25,un.slot+.75,un.face-1.8).add(s);e.add(...lh(n,A,new x(0,1,S.z-A.z+.3),S,9,.55,(E=IE[w])!=null?E:"#6b7280"))}),e}const l0=.27;function BE(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=4.7,c=1.95,l=2.1,d=n.paint("#8f9aa6",.34),h=Array.from({length:23},(p,_)=>{const m=(_/22-.5)*Math.PI,g=m<0?.76:1;return[Math.cos(m)**g,Math.sign(m)*Math.abs(Math.sin(m))**g*(m<0?l:c)]}),u=n.solid(Et(h,{segments:40}),d,r,a,o);u.scale.set(i/2,1,s/2),e.add(u);const f=n.solid(new go(1,28,5,0,Math.PI*2,0,.44).rotateX(.3),n.paint("#236eb4",.3),r,a,o);f.scale.set(i/2,c,s/2).multiplyScalar(1.012),e.add(f);for(const{dx:p,dy:_}of t.pinOffsets){const m=p*H,g=_*H;e.add(n.solid(Et([[l0,0],[.37,.12],[.44,.6],[.46,1.1],[.38,1.7],[0,2]],{segments:16}),d,m,1.9,o)),e.add(n.lead([new x(m,At,g),new x(m,2.4,g)],l0))}return e}const hh=(...n)=>Ct(...n.map(([t,e])=>[t,-e]),...n.map(([t,e])=>[-t,-e]).reverse()),sc=(n,t,e=28)=>ae(n,e).map(i=>i.setY(i.y-t));function dm(n,t,{cx:e,cz:i,width:s,bottom:r,body:o,tab:a,thickness:c,plate:l,notch:[d,h],value:u}){const f=Rc(t),p=i-c/2,_=s/2,m=1.3,g=o+a,M=.55,v=l/2,y=_-.14,b=sc(1.88,g-2.85),S=N=>hh([y,N],[y,o+.15],[y-d,o+.15],[y-d,o+.15+h],[y,o+.15+h],[y,g-M],[y-M,g]),w=t.metal("tin");n.add(Gn(t.solid(j(S(m),v+.02,{base:.12,chamfer:0,holes:[b]}),w),e,r,p)),n.add(Gn(t.solid(j(S(o-.6),l-v-.02,{base:0,chamfer:.12,holes:[b]}),w),e,r,p+v+.02));const A=c-v,E=.95,T=zt(X(s,o,0,{z:-o/2}),[[0,.05],[.05,0],[A-.55,.16],[A-.42,.2],[A,.62]],{holes:[sc(E,1.75,20)]}),L=.13;if(n.add(Gn(t.solid(bc(T,N=>{N.z<-o/2&&(N.z+=N.y*L)}),f),e,r,p+v)),n.add(Gn(t.solid(St(E,A-.12,{chamfer:.28,base:0,segments:20}),f),e,r+1.75,p+v)),n.add(t.box(s-.1,m,v,f,new x(e,r+m/2,p+v/2+.03),.1)),u){const N=hs([u],s*.8,Math.min(2.4,s*.19));N.position.set(e,r+o*.56,p+c+.012),n.add(N)}}function hm(n,t,e,i,s,r){const[o,a]=[i/2,s/2],c=j(hh([a*.6,At],[a,At+.4],[a,.45],[o,.95],[o,e+.6]),r,{chamfer:.05});return Gn(n.solid(c,n.leadMaterial),t,0,-r/2)}function Ys(n,t){const e=new V,i=3.5;dm(e,n,{cx:H,cz:0,width:10,bottom:i,body:9.2,tab:6.4,thickness:4.5,plate:1.3,notch:[.7,1.25],value:t});for(let s=0;s<3;s++)e.add(hm(n,s*H,i,1.35,.8,.5));return e}function HE(n,t,e){const i=new V,{centerX:s,centerZ:r,width:o,depth:a}=Ot(t),c=5.5,l=t.pinOffsets,d=l.length>5;dm(i,n,d?{cx:s,cz:r,width:o,bottom:c,body:10.6,tab:6.9,thickness:a,plate:1.6,notch:[1.1,2.2],value:e}:{cx:s,cz:r,width:o-.3,bottom:c,body:9.2,tab:6.4,thickness:a,plate:1.3,notch:[.7,1.25],value:e});const[h,u]=d?[1.27,.72]:[1.7,.9];return l.forEach(({dx:f,dy:p},_)=>{const m=f*H,g=p*H,M=s+(_-(l.length-1)/2)*h;i.add(n.solid(Wt([[new x(M,c+.5,r),u],[new x(M,c-.9,r),u],[new x(m,1.3,g),u],[new x(m,At+.35,g),u],[new x(m,At,g),u*.6]],.5,new x(1,0,0),.7),n.leadMaterial))}),i}function GE(n,t){const e=new V,i=7.9,s=10.9,r=3,o=3,a=H,c=Rc(n),l=sc(1.6,s-3.75),d=zt(X(i,s,0,{z:-s/2}),[[0,.12],[.12,0],[r-.5,.12],[r-.38,.17],[r,.55]],{holes:[l]});e.add(Gn(n.solid(d,c),a,o,-r/2));const[h,u,f]=[2.9,2.2,s-.6];e.add(Gn(n.solid(j(hh([h,u],[h,f]),.3,{chamfer:.06,holes:[sc(1.5,s-3.75)]}),n.metal("tin")),a,o,-r/2-.07));for(let p=0;p<3;p++)e.add(hm(n,p*H,o,1.1,.75,.5));if(t){const p=hs([t],i*.82,1.7);p.position.set(a,o+s*.29,r/2+.012),e.add(p)}return e}function VE(n,t){const e=new V,{width:i,depth:s,centerX:r,centerZ:o}=Ot(t),a=.6,c=a+9.5,l=c+7,d=n.paint("#1d4f94",.42),h=n.metal("steel",.3),u=n.metal("chrome"),f=(T,L,N=0,B=0)=>(T.position.set(r+N,L,o+B),e.add(T),T),p=.5,_=i-2*p;f(n.solid(j(X(_,s-.1,.35),1.9,{chamfer:.2}),d),a),f(n.solid(zt(X(_,s-.7,.3),[[0,0],[c-a-2.3,.12]]),d),a+1.8);for(const T of[-1,1])f(n.solid(j(X(3.4,1.2,.2),c-a-2.3,{chamfer:.15}),d),a+1.8,0,T*(s/2-.7));const m=i/2-p/2,g=c-p/2,M=a-.2,v=Math.min(5.6,s*.62),y=new x(0,0,1),b=T=>[[new x(T*m,g,0),s],[new x(T*m,c-1.5,0),s],[new x(T*m,c-1.8,0),v],[new x(T*m,M,0),v],[new x(T*(m-.55),M,0),v]];f(n.solid(Wt([...b(-1).reverse(),...b(1)],p,y,.5),h),0);for(const T of[-1,1]){const L=n.solid(Et([[1.1,0],[.75,.22],[0,.22]],{segments:18}),h);L.rotation.z=-T*Math.PI/2,f(L,4.6,T*(i/2-.02))}const S=n.metal("nickel");f(n.solid(St(3.9,.5,{chamfer:.18,base:0}),S),c-.02),f(li(n,3,l-c,{bore:2.35,pitch:.8}),c),f(n.solid(we(4.5,2.9,.45,{segments:32}),h),c+1.9),f(us(n,8,1.9,2.9,{turn:Math.PI/6}),c+2.35);const w=l-1.7,A=11.6,E=new V;return E.add(n.solid(Et([[1.25,0],[1.1,1.6],[1.12,4],[1.42,A-2],[1.45,A-1.45],...ve([1.45,A-1.45],[0,A],!0,7)],{segments:24}),u)),E.add(n.ball(new x,2.25,u)),E.rotation.z=-.32,f(E,w),We(e,n,t.pinOffsets,a+.3,.9,.5),e}const ni={bottom:1.2,top:26.4,half:15.8,leg:5.2,stack:17,plates:17},xs={x:13.6,z:10.4,thick:1,bar:2.4},um={low:ni.bottom+ni.leg+.05,middle:13.9,high:ni.top-ni.leg-xs.thick-.05},Qs=xs.x-.65,Wr=.2,Ld=.8,po={width:15.2,depth:21};function WE(n){const t=new V,{bottom:e,half:i,leg:s,stack:r,plates:o}=ni,a=n.standard("transformer-core",{color:"#4a4d52",metalness:.75,roughness:.42}),c=ni.top-e,l=c-s,d=r/o,h=(p,_=0,m=1)=>{const g=j(p,d,{chamfer:.13}),M=g.clone();M.userData={outline:!1};for(let v=_;v<_+m;v++){const y=n.solid(v===0||v===o-1?g:M,a,v*d-r/2,e,0);y.rotation.z=-Math.PI/2,t.add(y)}};h(Ct([0,-i],[0,i],[-l,i],[-l,i-s],[-s,i-s],[-s,s],[-l,s],[-l,-s],[-s,-s],[-s,s-i],[-l,s-i],[-l,-i]),0,o);const u=(p,_)=>X(s,_-p,0,{x:s/2-c,z:(p+_)/2});for(const p of[0,o-1])h(u(-i,i),p);const f=po.depth/2-.1;h(u(f,i),1,o-2),h(u(-i,-f),1,o-2),t.add(n.box(r-d*2,s-.13,f*2,a,new x(0,ni.top-s/2,0)));for(const p of[-1,1]){const _=n.solid(St(.5,r-1,{segments:12}),a,(r-1)/2,e+l,p*(i-.28));_.rotation.z=Math.PI/2,t.add(_)}return t}const fm=n=>n.z*.8;function XE(n){const{x:t,z:e}=xs,i=s=>n.filter(r=>r.x*s>0).map(fm).sort((r,o)=>(r-o)*s).flatMap(r=>[[t,r-s*.5],[t-.95,r-s*.5],[t-.95,r+s*.5],[t,r+s*.5]].map(([o,a])=>[o*s,a]));return Ct([t,-e],...i(1),[t,e],[-t,e],...i(-1),[-t,-e])}function kE(n){const t=2*Math.round(n/.9);return zt(X(Qs*2,xs.z*2-.6,3.6,{steps:6}),Array.from({length:t+1},(e,i)=>[n*i/t,(i%2?0:.05)+.25*(2*i/t-1)**4]))}function qE(n,t){const e=Math.sign(n.x),i=-Math.sign(n.z),s=e*(Qs+Wr),r=fm(n),o=xs.bar-Wr-.05,a=Ld/2+Wr+.04,c=Array.from({length:27},(d,h)=>{const u=i*(Math.PI/2+e*h/10*Math.PI*2);return new x(n.x+Math.cos(u)*a,o-h/10*Wr*2.1,n.z+Math.sin(u)*a)}),l=Jd([new x(s-e*.5,t+.7,r+i*1.8),new x(s,t,r),new x(s,um.low,r),new x(s,o,c[0].z),c[0]],.4);return ci([[...l,...c.slice(1)]],Wr,8)}function $E(n,t){const e=new V,i=n.paint("#1d1f23",.45),s=n.paint("#e0a92e",.3),r=n.metal("copper"),{low:o,middle:a,high:c}=um,{thick:l,bar:d}=xs,h=j(XE(t),l,{chamfer:.2});for(const u of[o,a,c])e.add(n.solid(h,i,0,u,0));for(const[u,f,p]of[[o+l,a,-2],[a+l,c,2]]){e.add(n.solid(kE(f-u),s,0,u,0));for(const _ of[-1,1])e.add(n.box(.14,f-u-.4,6,s,new x(_*Qs,(u+f)/2,_*p),.04))}for(const u of[-1,1]){const f=ni.stack/2+.3,p=u*(f+Qs)/2;e.add(n.box(Qs-f,o+.2-d,25.8,i,new x(p,(d+o+.2)/2,0),.2));for(const _ of[-12.1,12.1])e.add(n.box(Qs-f-.6,d+.4,1.4,i,new x(p,(d+.4)/2,_),.2))}for(const u of t)e.add(n.solid(qE(u,(u.x<0?o:a)+l+1),r));return e}const YE=n=>Mn(po.width*32,po.depth*32,(t,e,i)=>{t.fillStyle=bt("#c8ccd1"),t.fillRect(0,0,e,i),t.fillStyle=bt("#30343a"),t.textAlign="center",t.textBaseline="middle",Ee(t,"EI 30/23",e*.8,i*.2,"700"),t.fillText("EI 30/23",e/2,i*.24),n&&(Ee(t,n,e*.86,i*.17),t.fillText(n,e/2,i*.5)),Ee(t,"PRI",e*.24,i*.12,"700"),t.fillText("PRI",e*.19,i*.78),t.fillText("SEC",e*.8,i*.78)});function ZE(n,t,e){const i=new V,{centerX:s,centerZ:r}=Ot(t),o=new V;o.position.set(s,0,r);const a=t.pinOffsets.map(({dx:l,dy:d})=>new x(l*H-s,0,d*H-r)),c=new Ne({map:YE(e),roughness:.55,envMapIntensity:.75});return o.add(WE(n),$E(n,a),n.solid(cn(X(po.width,po.depth,.8)),c,0,ni.top+.05,0)),i.add(o),We(i,n,t.pinOffsets,xs.bar+.5,Ld,Ld),i}function jE(n,t,e){const i=new V,{left:s,width:r,depth:o,centerX:a,centerZ:c,front:l}=Ot(t),d=.5,h=d+10,u=n.paint("#1a63ad",.42),f=n.metal("brass"),p=.22,_=.35,m=1.55,g=1.1,M=s+2.15,v=zt(X(r,o,_,{steps:3}),[[0,.1],[.1,0],[h-d-p,0],[h-d,p]],{openTop:!0});i.add(n.solid(v,u,a,d,c));const y=ae(m,28).map(L=>L.setX(L.x+M-a)),b=X(r-2*p+.01,o-2*p+.01,_-p,{steps:3});i.add(n.solid(cn(b,[y]),u,a,h,c)),i.add(n.solid(Et([[m,0],[m,-g],[0,-g]],{segments:28}),u,M,h,c)),i.add(n.solid(j(X(r-1.1,o-1.1),.5,{chamfer:0}),n.paint("#2c3946",.35),a,d-.03,c));for(const L of[-1,1])for(const N of[-1,1]){const B=zt(X(.9,.7),[[0,.1],[.55,0]]);i.add(n.solid(B,u,a+L*(r/2-.6),0,c+N*(o/2-.5)))}const S=Pc(n,1.28,.95,f,{turn:.7});S.position.set(M,h-1.05,c),i.add(S,n.solid(St(1.45,.12,{segments:24}),f,M,h-g,c));const w=n.printed("trimmer-top",280,224,(L,N,B)=>{L.strokeStyle=L.fillStyle=bt("#e6f1fb"),Ee(L,"3296W",N*.94,B*.34,"700"),L.textAlign="center",L.textBaseline="middle",L.fillText("3296W",N/2,B*.3),L.lineWidth=B*.05,L.beginPath(),L.moveTo(N*.16,B*.72),L.lineTo(N*.84,B*.72),L.moveTo(N*.72,B*.6),L.lineTo(N*.84,B*.72),L.lineTo(N*.72,B*.84),L.stroke()},{transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4}),A=new ee(new an(4.5,3.6),w);A.rotation.x=-Math.PI/2,A.position.set(a+1.95,h+.012,c),i.add(A);const E=e?fs(e,"\u03A9"):void 0,T=Ii(E!==void 0?lc(E,"\u03A9"):e||"3296",r*.8,2.4,"#eef5fc");return T.position.set(a,d+6.2,l+.012),i.add(T),We(i,n,t.pinOffsets,d+.5),i}const jl=20,d0=2.5,h0=1.9;function JE(n,t){const e=new V,i=8;e.add(n.solid(Et([[i+.25,0],[i+.25,.7],[i,.95],[i,t-.45],[i-.14,t-.12],[i-.45,t],[i-.8,t-.1],[i-.95,t-.4],[i-.95,t-1.3]],{segments:44,crease:40}),n.metal("aluminium",.3)));const s=n.printed("sr04-mesh",384,384,(r,o,a)=>{const c=r.createRadialGradient(o/2,a/2,0,o/2,a/2,o/2);c.addColorStop(0,bt("#54595f")),c.addColorStop(.45,bt("#2a2d31")),c.addColorStop(1,bt("#101214")),r.fillStyle=c,r.fillRect(0,0,o,a),r.strokeStyle=bt("#b9bfc6"),r.lineWidth=o/190;for(let l=1;l<30;l++){const d=l*o/30;r.beginPath(),r.moveTo(d,0),r.lineTo(d,a),r.moveTo(0,d),r.lineTo(o,d),r.stroke()}},{roughness:.45,metalness:.3});return e.add(n.solid(cn(ae(i-.9,40)),s,0,t-1.2,0)),e}function KE(n,t,e){var u,f;const{centerX:i,width:s,front:r}=Ot(t),o=t.pinOffsets.map(({dx:p,dy:_})=>({x:p*H,z:_*H})),a=nh(n,o,e,{top:d0+h0,bend:C0}),c=new V;c.position.set(i,d0+jl/2,ed),c.rotation.x=Math.PI/2;const l=o.map(({x:p})=>({x:p-i,z:jl/2-h0})),d=(u=t.pinLabels)!=null?u:[];c.add(ih(n,l),Ec(n,{key:["hc-sr04",...d].join("|"),mask:(f=t.bodyColor)!=null?f:"#1a4fa0",outline:X(s,jl,.4,{steps:2}),drills:[-1,1].flatMap(p=>[-1,1].map(_=>({x:p*20.9,z:_*8.4,r:.95,ring:.35}))),print:p=>{sh(p,l),p.text("HC-SR04",0,.4,8.6,2,{weight:"700"}),l.forEach(({x:_,z:m},g)=>{var M;return p.text((M=d[g])!=null?M:"",_,m-1.8,2.3,1)}),p.text("T",-20.9,0,2.4,2,{weight:"700"}),p.text("R",20.9,0,2.4,2,{weight:"700"})}}));const h=new ur(n,c);for(const p of[-1,1])h.at(p*13,0).add(JE(n,r-ed));return h.canCrystal(0,-5.4,0,"4.000",[8.8,3.6,3]),h.small("rc",90,[-3.4,3.6],[3.4,3.6]),h.finish("hc-sr04"),a.add(c)}function QE(n,t,e,i){var s;if(!e)return null;if(e.hiLink)return eE(n,e,e.hiLink);if(e.spacerHeightMm)return Ib(n,e.spacerHeightMm,Ot(e).width/2);if(Xb(t.definitionId))return kb(n,t.definitionId,e,t.mounting==="wire-legs",t.upright);switch(t.definitionId){case"hc-sr04":return KE(n,e,t.mounting==="wire-legs");case"bridge-rectifier":return qb(n,e);case"tda2030a":case"tda2050":case"lm1875":case"tda2003":case"tda7297":return HE(n,e,t.value||e.fallbackLabel);case"speaker-28":case"speaker-40":return LE(n,e);case"rca-jack-black":case"rca-jack-red":case"rca-jack-white":return tE(n,e);case"phone-jack-mono":case"phone-jack-stereo":return Zw(n,e);case"potentiometer-dual":return gw(n,e);case"transformer-ei30":return ZE(n,e,t.value);case"screw-terminal-2":case"screw-terminal-3":case"screw-terminal-254-2":case"screw-terminal-254-3":case"screw-terminal-254-4":return Jp(n,e);case"push-button":return jw(n,e);case"slide-switch":return EE(n,e);case"trimmer":return jE(n,e,t.value);case"female-header":return Tc(n,i);case"jumper-cap":return Ow(n,e);case"buzzer":return Yb(n,e);case"relay-dpdt":return rE(n,e,t.value);case"rgb-led-cathode":case"rgb-led-anode":case"ws2812d-f5":return lE(n,e);case"crystal-hc49":return sw(n,e,t.value);case"ceramic-resonator":return Qb(n,e,t.value);case"ldr":return Hw(n,e);case"thermistor":return BE(n,e);case"film-capacitor":return vw(n,e,t.value);case"dip-switch-2":case"dip-switch-4":case"dip-switch-8":return mw(n,e);case"seven-segment-cc":case"seven-segment-ca":return e0(n,e);case"fuse-holder":return bw(n,e,t.value);case"rotary-encoder":return hE(n,e);case"dc-barrel-jack":return fw(n,e);case"tactile-6x6":case"tactile-2pin-6mm":return Jw(n,e);case"latching-switch":return Fw(n,e);case"toggle-spdt":case"toggle-dpdt":return VE(n,e);case"footswitch-3pdt":return Mw(n,e);case"rocker-switch":return dE(n,e);case"panel-button-red":return n0(n,e,"#d32f2f");case"panel-button-black":return n0(n,e,"#2a2e34");case"rotary-switch-1p12t":case"rotary-switch-2p6t":case"rotary-switch-3p4t":case"rotary-switch-4p3t":return uE(n,e);case"keypad-4x4":case"keypad-3x4":return Iw(n,e);case"battery-9v":return Tb(n,e);case"servo-sg90":return wE(n,e);case"dc-motor-130":return dw(n,e);case"stepper-28byj48":return zE(n,e);case"binding-post-red":return If(n,"#c62828");case"binding-post-black":return If(n,"#23262b");case"led-bargraph-10":return qw(n,e);case"seven-segment-4-cc":case"seven-segment-4-ca":return e0(n,e,4);case"ir-receiver":return Ew(n,e);case"dht22":return qf(n,e,"#dadddc",25,"DHT22");case"dht11":return qf(n,e,"#3d8fd1",15.5,"DHT11");case"electret-mic":return xw(n,e);case"audio-jack-3-5mm":return wb(n,e);case"jst-xh-2":case"jst-xh-3":case"jst-xh-4":case"jst-xh-5":return Rw(n,e);case"coin-cell-holder":return nw(n,e);case"battery-2xaa":return zf(n,e,{diameter:14.5,length:50.5,wrap:"#2f7d4a",plusTowardRight:[!1,!0]});case"battery-18650":return zf(n,e,{diameter:18.6,length:65,wrap:"#2563a6",plusTowardRight:[!1]});default:return(s=yb(n,e,t.value))!=null?s:vb(n,e)}}const ts=6.76,u0=.6,Zs=5.7,Ra=5.84,f0=5.05,za=-3.6,Si=2.4,jr=1,pm=1,Wi=Si+jr+pm,Jl=2.3*H-za,t3=7,mm=[-140,-40,28,152];function e3(){return[...Rt(0,0,Ra,180,360,60).map((i,s)=>{const r=180+s*3;return mm.some(a=>Math.abs((r-a+540)%360-180)<12)?i.multiplyScalar(1-.55/Ra):i}),...Rt(Ra-.4,ts-u0-.4,.4,0,90,3),...Rt(-Ra+.4,ts-u0-.4,.4,90,180,3)]}function n3(n,t,e,i,s,r,{width:o=2.1,reach:a=1.5,thick:c=.35}={}){const l=Wt([[new x(e,i,0),o],[new x(e,s,0),o],[new x(e-a,s,0),o*.8]],c,new x(0,0,1),.3),d=n.solid(l,t);return d.rotation.y=-r*Math.PI/180,d}function i3(n,t,e){return ls(Ct(...[[t-1,e+1],[t+1,e+1],[t+1,e-.5],[n+.5,.5],[n+.5,At+.5],[n+.3,At],[n-.3,At],[n-.5,At+.5],[n-.5,.5],[t-1,e-.5]].map(([r,o])=>[r,ts-o])),.7,5)}function s3(n,t){const e=new V,i=2*H,s=n.metal("steel",.3),r=n.metal("nickel"),o=new V;o.rotation.x=Math.PI/2,o.position.set(i,ts,za),e.add(o),o.add(n.solid(Et([[0,.3],[1.5,.3],[1.85,0],...ve([Zs-.7,0],[Zs,.7]),[Zs,Si],[Zs-.5,Si]],{segments:48}),s)),o.add(n.solid(j(e3(),jr,{chamfer:.05}),n.paint("#7a4b2a",.55),0,Si,0)),o.add(n.solid(j(ja(f0,4.1,40),pm,{chamfer:.22,base:0}),r,0,Si+jr,0));for(const p of mm)o.add(n3(n,s,Zs-.17,Si-.6,Wi+.16,p));o.add(n.solid(j(X(.7,1.9,.2),1.2,{chamfer:.12,base:0}),r,f0-.42,Wi-.1,0)),o.add(n.solid(St(4.1,.5,{chamfer:.2,base:0}),r,0,Wi,0));const a=li(n,3.5,Jl-Wi);a.position.y=Wi;const c=n.solid(we(5.2,3.4,.45),s,0,Wi+1.75,0),l=us(n,9.6,1.8,3.4,{turn:.32});l.position.y=Wi+2.2;const d=Cc(n,3,t3+.2);d.position.y=Jl-.2,d.rotation.y=.45,o.add(a,c,l,d,n.solid(we(3.25,2.6,.4,{segments:28}),s,0,Jl+.3,0));const h=Et([[.85,0],[.85,.12],...ve([.75,.2],[.3,.42],!0,4),[0,.3]],{segments:16});for(const p of[-1,0,1]){const _=p*4.45,m=p?2.45:3.4,g=n.solid(j(i3(p*2*H,_,m),.4,{chamfer:.06}),n.leadMaterial,0,Si+jr,0);o.add(g),p&&o.add(n.solid(h,n.metal("tin"),_,Si+jr+.35,ts-m))}const u=t?fs(t,"\u03A9"):void 0,f=u!==void 0?lc(u,"\u03A9"):t;if(f){const m=Qd(f,6.4,1.7,"#23262b"),g=new ee(jd(6.4,1.7,v=>Math.sqrt(Zs**2-v**2)+.015,12,1),m);g.rotation.x=-Math.PI/2,g.position.set(i,ts,za+1.52);const M=new ee(new an(6.4,1.7),m);M.rotation.y=Math.PI,M.position.set(i,ts+3.1,za-.012),e.add(g,M)}return e}function r3(n,t){const e=new V,i=t.map(({dx:u})=>u*H),s=t.map(({dy:u})=>u*H),[r,o]=[Math.min(...i),Math.max(...i)],[a,c]=[Math.min(...s),Math.max(...s)],l=1,d=3,h=zt(X(o-r+2.2,c-a+2.2,.35),[[0,.15],[.15,0],[d-.4,.08],[d-.12,.2],[d,.45]]);return e.add(n.solid(h,n.paint("#5a6068",.6),(r+o)/2,l,(a+c)/2)),t.forEach((u,f)=>e.add(n.lead([new x(i[f],At,s[f]),new x(i[f],l+.2,s[f])]))),e}function o3(n,t){var a;const e=Hm(t),i=t.mounting==="bottom",s=e?Gm(e,t.rows,t.cols):[{dx:0,dy:0}];if(e){const c=Dd({x:t.anchorX,y:t.anchorY}),l=Vm(e,{at:c,rotation:t.rotationAngle,rows:t.rows,cols:t.cols});for(const d of l.pins)n.solder(Pe(d.x),Pe(d.y),i)}else n.solder(t.anchorX,t.anchorY);const r=Wm(t);let o;switch(r){case"transistor":o=Yr(n,t.value);break;case"mosfet":o=Ys(n,t.value);break;case"power-transistor":o=Ys(n,t.value);break;case"regulator-7805":o=Ys(n,t.value||"7805");break;case"regulator-lm317":o=Ys(n,t.value||"LM317");break;case"regulator-ld1117":o=Ys(n,t.value||"1117");break;case"regulator-7809":case"regulator-7812":case"regulator-7815":case"regulator-7905":case"regulator-7912":case"regulator-7915":o=Ys(n,t.value||(e==null?void 0:e.fallbackLabel));break;case"transistor-to126":o=GE(n,t.value);break;case"regulator-78l05":o=Yr(n,t.value||"78L05");break;case"ds18b20":o=Yr(n,t.value||"DS18B20");break;case"lm35":o=Yr(n,t.value||"LM35");break;case"potentiometer":o=s3(n,t.value);break;case"header-pins":o=yS(n,t.rows,t.cols);break;default:o=r===Xm&&e?PS(n,e,t.mounting==="wire-legs"):(a=QE(n,{...t,definitionId:r},e,s))!=null?a:r3(n,s)}if(t.mounting==="removable"){const c=Tc(n,s);o.position.y=uo,c.add(o),o=c}return o.position.copy(n.frame.point(t.anchorX,t.anchorY)),i&&(o.scale.y=-1,o.position.y=Ie),o.rotation.y=-t.rotationAngle*Math.PI/180,o}const Xi=2.4,a3={pin:[2.5,16.5],socket:[8.5,20.5],jst:[1.6,10]},c3=3.6,l3=3.6,d3=2.9,rc=3,gm=1,Id=3,p0=10,m0=3.5,h3=2.5,g0="#777676",Kl=.15,u3=1.5,f3=.7,p3=14*2.54/50,_0=6,m3=.3,oc=.3,g3=n=>.9+.65*n,_3=.004,vi=([n,t])=>`${n},${t}`,tr=(n,t)=>n[0]===t[0]&&n[1]===t[1];function _m(n,t){return t.map(([e,i])=>({x:n.x(Pe(e)),z:n.z(Pe(i))}))}function xm(n,t){return vm(_m(n,t))}function vm(n,t=p3){const e=n.filter((s,r,o)=>r===0||Math.hypot(s.x-o[r-1].x,s.z-o[r-1].z)>1e-6);if(e.length<3)return e;const i=[e[0]];for(let s=1;s<e.length-1;s++){const[r,o,a]=[e[s-1],e[s],e[s+1]],c=Math.hypot(o.x-r.x,o.z-r.z),l=Math.hypot(a.x-o.x,a.z-o.z),d=Math.min(t,c/2,l/2),h={x:o.x-(o.x-r.x)/c*d,z:o.z-(o.z-r.z)/c*d},u={x:o.x+(a.x-o.x)/l*d,z:o.z+(a.z-o.z)/l*d};for(let f=0;f<=_0;f++){const p=f/_0;i.push({x:h.x*(1-p)*(1-p)+o.x*2*(1-p)*p+u.x*p*p,z:h.z*(1-p)*(1-p)+o.z*2*(1-p)*p+u.z*p*p})}}return i.push(e[e.length-1]),i}function x3(n){const t=[{...n[0],s:0}];let e=0;for(let i=1;i<n.length;i++){const s=n[i-1],r=n[i],o=Math.hypot(r.x-s.x,r.z-s.z);if(o<1e-6)continue;const a=Math.max(1,Math.ceil(o/m3));for(let c=1;c<=a;c++){const l=c/a;t.push({x:s.x+(r.x-s.x)*l,z:s.z+(r.z-s.z)*l,s:e+o*l})}e+=o}return t}const fh=class{constructor(){re(this,"cells",new Map);re(this,"stamp",0);re(this,"seen",new WeakMap)}add(t,e,i){for(let s=1;s<e.length;s++){const r=e[s-1],o=e[s],a={ax:r.x,az:r.z,ah:r.h,bx:o.x,bz:o.z,bh:o.h,radius:i,wire:t},c=i;for(const l of this.cellsAround(Math.min(r.x,o.x)-c,Math.min(r.z,o.z)-c,Math.max(r.x,o.x)+c,Math.max(r.z,o.z)+c)){const d=this.cells.get(l);d?d.push(a):this.cells.set(l,[a])}}}*cellsAround(t,e,i,s){const r=fh.CELL;for(let o=Math.floor(t/r);o<=Math.floor(i/r);o++)for(let a=Math.floor(e/r);a<=Math.floor(s/r);a++)yield`${o},${a}`}near(t,e,i,s){var o;const r=++this.stamp;for(const a of this.cellsAround(t-i,e-i,t+i,e+i))for(const c of(o=this.cells.get(a))!=null?o:[])this.seen.get(c)!==r&&(this.seen.set(c,r),s(c))}};let Ba=fh;re(Ba,"CELL",2);function v3(n,t,e){const i=n.bx-n.ax,s=n.bz-n.az,r=i*i+s*s,o=r?Math.max(0,Math.min(1,((t-n.ax)*i+(e-n.az)*s)/r)):0;return{distance:Math.hypot(t-(n.ax+i*o),e-(n.az+s*o)),height:n.ah+(n.bh-n.ah)*o}}function M3(n){if(n.length<3)return n;const t=new Uint8Array(n.length);t[0]=t[n.length-1]=1;const e=[[0,n.length-1]],i=new x,s=new x;for(;e.length;){const[r,o]=e.pop();i.subVectors(n[o],n[r]);const a=i.lengthSq();let c=-1,l=_3;for(let d=r+1;d<o;d++){s.subVectors(n[d],n[r]);const h=a?Math.max(0,Math.min(1,s.dot(i)/a)):0,u=s.addScaledVector(i,-h).length();u>l&&([c,l]=[d,u])}c>0&&(t[c]=1,e.push([r,c],[c,o]))}return n.filter((r,o)=>t[o])}function uh(n){const t=ac(n);return t.slice(1).map((e,i)=>[t[i],e])}function y3(n,[t,e]){return(e[0]-t[0])*(n[1]-t[1])-(e[1]-t[1])*(n[0]-t[0])!==0?!1:Math.min(t[0],e[0])<=n[0]&&n[0]<=Math.max(t[0],e[0])&&Math.min(t[1],e[1])<=n[1]&&n[1]<=Math.max(t[1],e[1])}const S3=([n,t],[e,i])=>(t[0]-n[0])*(i[1]-e[1])-(t[1]-n[1])*(i[0]-e[0])===0;function Ql(n,t){const e=uh(n);return t==="from"?e[0]:e[e.length-1]}function b3(n,t){return tr(n.from,t)||tr(n.to,t)?[]:uh(n).filter(e=>y3(t,e))}function w3(n,t){var p,_,m,g,M;const e=nd(n),i=v=>new Set(v.flatMap(y=>y.pins.map(b=>vi(b.at)))),s=i(e),r=i(e.filter(v=>v.side!=="bottom")),o=km(n),a=n.wires.map((v,y)=>({wire:v,index:y})).filter(({wire:v})=>!id(v)),c=new Map;for(const{wire:v,index:y}of a)for(const b of["from","to"]){const S=vi(v[b]);c.set(S,[...(p=c.get(S))!=null?p:[],{index:y,end:b}])}const l=new Set(s);for(const v of n.wires)if(id(v))for(const y of A0(v))l.add(vi(y));const d=v=>{var y,b;return`${xr(v)}|${((y=v.color)!=null?y:g0).toLowerCase()}|${(b=v.width)!=null?b:Oc}`},h=v=>{var b;const y=(b=c.get(v))!=null?b:[];return y.length===2&&y[0].index!==y[1].index&&!l.has(v)&&d(n.wires[y[0].index])===d(n.wires[y[1].index])},u=[];for(const v of[!1,!0]){const y=new Ba;let b=0;const S=a.filter(({wire:A})=>xr(A)===v),w=A=>!v&&qm(A,n.board);for(const{wire:A,index:E}of[...S.filter(({wire:T})=>!w(T)),...S.filter(({wire:T})=>w(T))]){const T=(_=A.width)!=null?_:Oc,L=cf(T),N=w(A),B=N?E3(o[E],t,n):{},I=x3(N?T3(t,A,B):xm(t,ac(A))),O=I[I.length-1].s,G=lt=>!D0(n.board,A[lt])&&s.has(vi(A[lt])),K=N?A3(I,M0(B.from,L,G("from")),M0(B.to,L,G("to"))):I.map(()=>L),Y=K.slice(),$=[];for(const lt of N?[]:["from","to"]){const pt=A[lt],Lt=Ql(A,lt),Mt=lt==="from"?Lt[1]:Lt[0],yt=Mt[0]-pt[0],D=Mt[1]-pt[1];for(const ct of a){if(ct.index>=E||xr(ct.wire)!==v)continue;const tt=b3(ct.wire,pt),dt=["from","to"].filter(P=>tr(ct.wire[P],pt)).map(P=>Ql(ct.wire,P)),Q=[...tt,...dt];if(!Q.length)continue;const It=Q.map(([P,R])=>{if(dt.length){const it=tr(P,pt)?R:P;if(yt*(it[0]-pt[0])+D*(it[1]-pt[1])<=0)return 1}const F=R[0]-P[0],rt=R[1]-P[1];return Math.abs(yt*rt-D*F)/(Math.hypot(yt,D)*Math.hypot(F,rt))});if(It.includes(0))continue;const ht=Math.min(6,(L+cf((m=ct.wire.width)!=null?m:Oc)+Kl+.3)/Math.max(.25,Math.min(...It)));$.push(lt==="from"?{wire:ct.index,from:0,to:ht}:{wire:ct.index,from:O-ht,to:O})}}I.forEach((lt,pt)=>{y.near(lt.x,lt.z,L+b+Kl,Lt=>{if($.some(ct=>ct.wire===Lt.wire&&lt.s>=ct.from&&lt.s<=ct.to))return;const Mt=L+Lt.radius+Kl,{distance:yt,height:D}=v3(Lt,lt.x,lt.z);yt>=Mt||(Y[pt]=Math.max(Y[pt],D+Math.sqrt(Mt*Mt-yt*yt)))})});for(const lt of uh(A)){const[pt,Lt]=lt,Mt=Math.max(Math.abs(Lt[0]-pt[0]),Math.abs(Lt[1]-pt[1]));for(let yt=0;yt<=Mt;yt++){const D=[pt[0]+(Lt[0]-pt[0])*yt/Mt,pt[1]+(Lt[1]-pt[1])*yt/Mt];if(!Number.isInteger(D[0])||!Number.isInteger(D[1])||tr(D,A.from)||tr(D,A.to))continue;const ct=vi(D),tt=((g=c.get(ct))!=null?g:[]).filter(ht=>ht.index!==E);if(!((v?s:r).has(ct)||tt.some(ht=>{const P=n.wires[ht.index];return!(ht.index>E&&xr(P)===v&&S3(Ql(P,ht.end),lt))})))continue;const Q=t.x(Pe(D[0])),It=t.z(Pe(D[1]));I.forEach((ht,P)=>{Math.hypot(ht.x-Q,ht.z-It)<=f3&&(Y[P]=Math.max(Y[P],u3+L))})}}const et=Y.slice();Y.forEach((lt,pt)=>{const Lt=lt-K[pt];if(Lt<=1e-4)return;const Mt=g3(Lt);for(let yt=pt-1;yt>=0&&I[pt].s-I[yt].s<oc+Mt;yt--)et[yt]=Math.max(et[yt],K[yt]+Lt*S0(I[pt].s-I[yt].s,Mt));for(let yt=pt+1;yt<I.length&&I[yt].s-I[pt].s<oc+Mt;yt++)et[yt]=Math.max(et[yt],K[yt]+Lt*S0(I[yt].s-I[pt].s,Mt))}),y.add(E,I.map((lt,pt)=>({x:lt.x,z:lt.z,h:et[pt]})),L),b=Math.max(b,L);const nt=I.map((lt,pt)=>new x(lt.x,v?Ie-et[pt]:et[pt],lt.z));N&&R3(nt,B,t,L);const mt=M3(nt),Z={from:h(vi(A.from)),to:h(vi(A.to))},st=N?P3(mt,B):mt,_t=lt=>v?s.has(vi(A[lt])):N&&G(lt),Dt={from:_t("from"),to:_t("to")};u.push({index:E,line:st,radius:L,color:(M=A.color)!=null?M:g0,width:T,bottom:v,joined:Z,fitted:B,onPin:Dt})}}const f=new Map(u.map(v=>[v.index,v]));for(const[v,y]of c){if(!h(v))continue;const b=y.map(({index:A,end:E})=>{const T=f.get(A).line;return E==="from"?T[0]:T[T.length-1]}),w=xr(n.wires[y[0].index])?Math.min(...b.map(A=>A.y)):Math.max(...b.map(A=>A.y));for(const A of b)A.y=w}return u.sort((v,y)=>v.index-y.index)}function E3(n={},t,e){const i=s=>D0(e.board,s.at)?0:Ka;return{...n.from?{from:x0(n.from,t,i(n.from))}:{},...n.to?{to:x0(n.to,t,i(n.to))}:{}}}function x0(n,t,e){var l,d;const[i,s]=(l=n.facing)!=null?l:[0,1];if(n.kind==="screw"||n.sidePlugLength){const h=(d=n.reach)!=null?d:1,u=n.definitionId.startsWith("screw-terminal-254")?d3:l3,f=new x(t.x(Pe(n.at[0]+i*h)),u+e,t.z(Pe(n.at[1]+s*h))),p=new x(-i,0,-s);if(n.sidePlugLength){const _=n.sidePlugLength;return f.y=1.4+e,{kind:"plug",bottom:n.bottom,side:{opening:f,inward:p},pale:!1,at:f.clone().addScaledVector(p,_/2),base:f.y-Xi/2,top:f.y+Xi/2,across:i?_:Xi,deep:s?_:Xi}}return{kind:"screw",opening:f,inward:p}}const[r,o]=a3[n.kind],a=n.kind==="jst"?c3:Xi,c=Math.abs(i)>Math.abs(s);return{kind:"plug",bottom:n.bottom,at:new x(t.x(Pe(n.at[0])),e,t.z(Pe(n.at[1]))),base:r+e,top:o+e,across:c?a:Xi,deep:c?Xi:a,pale:n.kind==="jst"}}function T3(n,t,e){var o,a;const i=_m(n,ac(t)),s=((o=e.to)==null?void 0:o.kind)==="plug"?e.to.side:e.to,r=((a=e.from)==null?void 0:a.kind)==="plug"?e.from.side:e.from;return s&&i.splice(i.length-1,1,...v0(s,i[i.length-2])),r&&i.splice(0,1,...v0(r,i[1]).reverse()),vm(i,h3)}function v0(n,t){const e={x:n.opening.x,z:n.opening.z};if(t){const i=t.x-e.x,s=t.z-e.z,r=-(i*n.inward.x+s*n.inward.z),o=Math.abs(i*n.inward.z-s*n.inward.x);if(r>.5&&o<.05)return[e]}return[{x:e.x-n.inward.x*rc,z:e.z-n.inward.z*rc},e]}function M0(n,t,e=!1){return(n==null?void 0:n.kind)==="plug"&&n.side?{height:n.side.opening.y,hold:rc}:(n==null?void 0:n.kind)==="plug"?{height:n.top+gm+Id,hold:Id}:(n==null?void 0:n.kind)==="screw"?{height:n.opening.y,hold:rc}:e?{height:Gy,hold:m0}:{height:t,hold:m0}}function A3(n,t,e){const i=n[n.length-1].s,s=Math.min(1,i*.8/Math.max(1e-6,t.hold+e.hold)),r=t.hold*s,o=i-e.hold*s;return n.map(({s:a})=>{const c=o>r?Math.min(1,Math.max(0,(a-r)/(o-r))):a>=o?1:0;return t.height+(e.height-t.height)*c*c*(3-2*c)})}function R3(n,t,e,i){const s=a=>(a==null?void 0:a.kind)==="plug"&&!!a.bottom,r=s(t.from),o=s(t.to);if(!(!r&&!o)){for(const a of[t.from,t.to])(a==null?void 0:a.kind)!=="plug"||!a.bottom||(a.top=Ie-a.top,a.base=Ie-a.base);r||n.reverse();for(const a of n){if(!(r&&o)&&(Math.abs(a.x)>e.width/2+i||Math.abs(a.z)>e.depth/2+i))break;a.y=Ie-a.y}r||n.reverse()}}function P3(n,t){var i,s;let e=n;return((i=t.from)==null?void 0:i.kind)==="plug"&&!t.from.side&&(e=y0(e,t.from)),((s=t.to)==null?void 0:s.kind)==="plug"&&!t.to.side&&(e=y0([...e].reverse(),t.to).reverse()),e}function y0(n,t){const e=new x(t.at.x,t.top,t.at.z),i=t.bottom?-1:1,s=new x(t.at.x,t.top+i*gm,t.at.z),r=C3(n,Id),o=r[0],a=r.length>1?r[1].clone().sub(o):new x(o.x-e.x,0,o.z-e.z);a.lengthSq()<1e-9&&a.set(1,0,0),a.normalize();const c=s.distanceTo(o)*.39,l=s.clone().add(new x(0,i*c,0)),d=o.clone().addScaledVector(a,-c),h=[];for(let u=1;u<p0;u++){const f=u/p0,p=1-f;h.push(s.clone().multiplyScalar(p*p*p).addScaledVector(l,3*p*p*f).addScaledVector(d,3*p*f*f).addScaledVector(o,f*f*f))}return[e,s,...h,...r]}function C3(n,t){let e=t;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>e)return[n[i-1].clone().lerp(n[i],e/s),...n.slice(i)];e-=s}return[n[n.length-1].clone()]}function S0(n,t){if(n<=oc)return 1;const e=(n-oc)/t;return e>=1?0:(1+Math.cos(Math.PI*e))/2}function sT(n,t,e){return xm(n,t).map(i=>new x(i.x,e,i.z))}function L3(n,t=()=>!1){const e=new Set,i=new Set;n.traverse(r=>{const o=r;if(!(!o.geometry||!o.material||o.userData.mark)){t(o.geometry)||e.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:[o.material])t(a)||i.add(a)}});const s=new Set;for(const r of i){const o=r;for(const a of Object.keys(o)){const c=o[a];c instanceof Ge&&s.add(c)}r.dispose()}e.forEach(r=>r.dispose()),s.forEach(r=>r.dispose())}const I3=.13;function D3(n){const t=[];for(const i of gE(n)){const s=new sy(i,30);t.push(...Array.from(s.getAttribute("position").array)),s.dispose()}if(!t.length)return;const e=new oe;return e.setAttribute("position",new Bt(t,3)),e}function b0(n,t){const e=new Map,i=a=>{let c=e.get(a);return c||(c=a.clone(),c.transparent=!0,c.opacity=a.opacity*I3,c.depthWrite=!1,e.set(a,c)),c},s=[];n.traverse(a=>{const c=a;c.isMesh&&!c.userData.mark&&!t(c.material)&&s.push(c)});const r=new gp({color:"#cbd5e1",transparent:!0,opacity:.6}),o=s.map(a=>{const{material:c,castShadow:l}=a;a.material=Array.isArray(c)?c.map(i):i(c),a.castShadow=!1,a.userData.glass=!0;let d;const h=D3(a);return h&&(d=new XM(h,r),d.userData.mark=!0,d.raycast=()=>{},a.add(d)),()=>{a.material=c,a.castShadow=l,delete a.userData.glass,d==null||d.removeFromParent(),d==null||d.geometry.dispose()}});return()=>{o.forEach(a=>a()),e.forEach(a=>a.dispose()),r.dispose()}}const w0=xg;function td(n,...t){const e={...n};for(const i of["ref","instanceId",...t])delete e[i];return e}function E0(n){switch(n.kind){case"ic":return{key:`ic:${JSON.stringify(td(n.entry,"at"))}`,at:n.entry.at};case"standard-component":{const{from:t,to:e}=n.entry;return{key:`standard:${JSON.stringify({...td(n.entry,"from","to"),span:[e[0]-t[0],e[1]-t[1]]})}`,at:t}}case"advanced-component":return{key:`advanced:${JSON.stringify(td(n.entry,"at"))}`,at:n.entry.at}}}function U3(n,t,e){switch(t.kind){case"ic":return XS(n,$y(t.entry,e));case"standard-component":return db(n,Yy(t.entry,e));case"advanced-component":return o3(n,Zy(t.entry,e))}}function N3(n,t,e=t.entry.ref){const i=U3(n,t,e);return i&&dh(i)}const O3=n=>{var t;return(t=n.entry.instanceId)!=null?t:`ref:${n.entry.ref}`};function F3(n){n.traverse(t=>{const e=t.material;t.castShadow=!(e&&!Array.isArray(e)&&e.transparent)})}class rT{constructor(){re(this,"root",new V);re(this,"frame",new yd({type:"perfboard",cols:0,rows:0}));re(this,"kit",new df(this.frame));re(this,"boardKey","");re(this,"boardGroup");re(this,"parts",[]);re(this,"partsGroup",new V);re(this,"wireKey","");re(this,"wires",[]);re(this,"wiresGroup",new V);re(this,"solderPathsGroup",new V);re(this,"jointsKey","");re(this,"joints");re(this,"boardPx",{width:0,height:0});re(this,"sockets",{headers:new Set,socket:new Map,users:new Map});this.root.name="Perfboard",this.partsGroup.name="Parts",this.wiresGroup.name="Wires",this.solderPathsGroup.name="Solder paths",this.root.add(this.partsGroup,this.wiresGroup,this.solderPathsGroup)}get partCount(){return this.parts.length}get wireCount(){return this.wires.filter(t=>!t.key.startsWith("solder:")).length}get sceneKit(){return this.kit}update(t,e=[]){let i=!1;const s=new yd(t.board);s.sizeKey!==this.frame.sizeKey&&(this.clear(),this.frame=s,this.kit=new df(this.frame),i=!0);const r=JSON.stringify(t.board);return r!==this.boardKey&&(this.boardKey=r,this.boardGroup&&this.dispose3d(this.boardGroup),this.boardGroup=sS(this.kit,ky(t)),this.boardGroup.name="Board",this.root.add(this.boardGroup),i=!0),this.boardPx={width:t.board.cols*Tn,height:t.board.rows*Tn},this.updateParts(t)&&(i=!0),this.updateWires(t)&&(i=!0),this.updateJoints()&&(i=!0),this.updateGlass(new Set(e))&&(i=!0),i}updateParts(t){const e=$m(t),i=nd(t);this.sockets=Ym(t,i);const s=Zm(t,i),r=jm(t,s),o=_g(t).map(f=>(f.kind!=="standard-component"&&(f.entry={...f.entry,mounting:r.get(f.entry.ref)}),{part:f,...E0(f),identity:O3(f)})),a=new Set(this.parts),c=new Map;for(const f of o){const p=this.parts.find(_=>a.has(_)&&_.identity===f.identity&&_.key===f.key);p&&(c.set(f,p),a.delete(p))}for(const f of o){if(c.has(f))continue;const p=this.parts.find(_=>a.has(_)&&_.key===f.key);p&&(c.set(f,p),a.delete(p))}let l=a.size>0;for(const f of a)this.disposePart(f);let d;const h=f=>{var p;return(p=(d!=null?d:d=Xy(t)).get(f))!=null?p:f},u=[];for(const f of o){let p=c.get(f);if(!p){const{built:g,holes:M}=this.kit.capture(()=>N3(this.kit,f.part,h(f.part.entry.ref))),v=new V;g&&v.add(g),F3(v),this.partsGroup.add(v),p={key:f.key,builtAt:f.at,at:f.at,holder:v,holes:M,ref:"",identity:f.identity,bounds:new oi,lift:0},p.bounds.setFromObject(v),l=!0}if(p.at[0]!==f.at[0]||p.at[1]!==f.at[1]){const g=new x((f.at[0]-p.at[0])*H,0,(f.at[1]-p.at[1])*H);p.holder.position.add(g),p.bounds.translate(g),p.at=f.at,l=!0}const _=f.part.entry.ref,m=e.has(_)?Ka:s.has(_)?uo:0;if(p.lift!==m){const g=new x(0,m-p.lift,0);p.holder.position.add(g),p.bounds.translate(g),p.lift=m,l=!0}p.ref!==f.part.entry.ref&&(p.ref=f.part.entry.ref,p.holder.name=h(p.ref)),p.identity=f.identity,p.bottom=w0(f.part),p.holder.userData.pick={kind:"part",ref:p.ref},u.push(p)}return this.parts=u,l}updateGlass(t){let e=!1;for(const i of this.parts){const s=t.has(i.ref)&&!i.bottom;s!==!!i.glass&&(s?i.glass=b0(i.holder,r=>this.kit.isPinMaterial(r)):this.makeSolid(i),e=!0)}return e}makeSolid(t){var e;(e=t.glass)==null||e.call(t),t.glass=void 0}disposePart(t){this.makeSolid(t),this.dispose3d(t.holder)}solidCopy(){const t=this.parts.filter(i=>i.glass);t.forEach(i=>this.makeSolid(i));const e=this.root.clone();for(const i of t)i.glass=b0(i.holder,s=>this.kit.isPinMaterial(s));return e}partHoles(t){const e=t.at[0]-t.builtAt[0],i=t.at[1]-t.builtAt[1];return!e&&!i?t.holes:t.holes.map(s=>({...s,px:s.px+e*Tn,py:s.py+i*Tn,x:s.x+e*H,z:s.z+i*H}))}updateWires(t){var c;const e=this.parts.flatMap(l=>this.partHoles(l).map(d=>(l.bottom?"bottom:":"")+Md(d.px,d.py))).sort(),i=`${JSON.stringify(t.wires)}|${e.join(";")}`;if(i===this.wireKey)return!1;this.wireKey=i;const s=w3(t,this.frame),r=new Map(s.map(l=>[l.index,l])),o=new Map;for(const l of this.wires)o.set(l.key,[...(c=o.get(l.key))!=null?c:[],l]);const a=[];t.wires.forEach((l,d)=>{var m,g,M;const h=r.get(d),u=id(l)?qy(l):void 0,f=u?()=>uS(this.kit,u):h?()=>vS(this.kit,h):void 0;if(!f)return;const p=u?`solder:${JSON.stringify(u.points)}`:`jumper:${h==null?void 0:h.color}:${h==null?void 0:h.radius}:${h==null?void 0:h.joined.from}:${h==null?void 0:h.joined.to}:${JSON.stringify(h==null?void 0:h.onPin)}:${JSON.stringify((m=h==null?void 0:h.fitted)!=null?m:{})}:`+((g=h==null?void 0:h.line.map(v=>`${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`).join(" "))!=null?g:"");let _=(M=o.get(p))==null?void 0:M.shift();if(!_){const{built:v,holes:y}=this.kit.capture(f);(u?this.solderPathsGroup:this.wiresGroup).add(v),_={key:p,object:v,holes:y,index:d,bounds:new oi().setFromObject(v)}}_.index=d,_.object.userData.pick={kind:"wire",index:d},a.push(_)});for(const l of o.values())for(const d of l)this.dispose3d(d.object);return this.wires=a,!0}updateJoints(){var o;const t=new Map;if(this.boardKey.includes('"breadboard"'))return this.joints?(this.dispose3d(this.joints),this.joints=void 0,this.jointsKey="",!0):!1;const{width:e,height:i}=this.boardPx,s=a=>{var l;if(a.px<=0||a.py<=0||a.px>=e||a.py>=i)return;const c=Md(a.px,a.py);(l=t.get(c))!=null&&l.top||t.set(c,a)};for(const a of this.parts)for(const c of this.partHoles(a))s(c);for(const a of this.wires.flatMap(c=>c.holes))s(a);const r=Array.from(t,([a,c])=>c.top?`top:${a}`:a).sort().join(";");return r===this.jointsKey?!1:(this.jointsKey=r,this.joints&&this.dispose3d(this.joints),this.joints=(o=fS(this.kit,Array.from(t.values())))!=null?o:void 0,this.joints&&(this.joints.name="Solder joints",this.root.add(this.joints)),!0)}pickTargets(){return[...this.parts.map(t=>({object:t.holder,bounds:t.bounds,item:{kind:"part",ref:t.ref},bottom:t.bottom,glass:!!t.glass})),...this.wires.map(t=>({object:t.object,bounds:t.bounds,item:{kind:"wire",index:t.index}}))]}liftAt([t,e]){const{width:i,height:s}=this.boardPx,[r,o]=[t*Tn,e*Tn];return r>=0&&o>=0&&r<i&&o<s?0:Ka}liftFor(t){if(w0(t)||t.kind==="advanced-component"&&t.entry.cornerMount)return 0;const e=this.liftAt(E0(t).at);if(e||t.kind==="advanced-component"&&Jm(t.entry))return e;const[i]=nd({placedIcs:t.kind==="ic"?[t.entry]:[],placedStandardComponents:t.kind==="standard-component"?[t.entry]:[],placedAdvancedComponents:t.kind==="advanced-component"?[t.entry]:[]});return(i==null?void 0:i.known)&&Km(this.sockets,i.pins)?uo:0}partLift(t){var e,i;return(i=(e=this.parts.find(s=>s.ref===t))==null?void 0:e.lift)!=null?i:0}partObject(t){var e;return(e=this.parts.find(i=>i.ref===t))==null?void 0:e.holder}partIsUnder(t){var e;return!!((e=this.parts.find(i=>i.ref===t))!=null&&e.bottom)}partBounds(t){var e;return(e=this.parts.find(i=>i.ref===t))==null?void 0:e.bounds}wireObject(t){var e;return(e=this.wires.find(i=>i.index===t))==null?void 0:e.object}partBoxes(){return this.parts.map(t=>({ref:t.ref,bounds:t.bounds}))}isPinMaterial(t){return this.kit.isPinMaterial(t)}dispose3d(t){t.removeFromParent(),L3(t,e=>this.kit.isShared(e))}clear(){for(const t of this.parts)this.disposePart(t);for(const t of this.wires)this.dispose3d(t.object);for(const t of[this.boardGroup,this.joints])t&&this.dispose3d(t);this.parts=[],this.wires=[],this.boardGroup=this.joints=void 0,this.boardKey=this.wireKey=this.jointsKey="",this.kit.dispose()}dispose(){this.clear(),this.root.removeFromParent()}}export{Ne as $,bh as A,Ie as B,mc as C,gn as D,rT as E,Bt as F,V as G,J as H,VM as I,Wn as J,Y3 as K,tn as L,os as M,pn as N,eT as O,H as P,jg as Q,vc as R,go as S,Ge as T,yg as U,x as V,FM as W,Su as X,Q3 as Y,bi as Z,mo as _,ee as a,K3 as a0,uc as a1,mr as a2,V3 as a3,W3 as a4,ps as a5,iT as a6,$3 as a7,Ap as a8,J3 as a9,Q0 as aa,_n as ab,Rn as ac,ue as ad,X3 as ae,k3 as af,Je as ag,Rh as ah,zc as ai,fn as aj,Qg as ak,so as al,An as am,cd as an,ld as ao,N3 as b,de as c,oe as d,as as e,sT as f,jt as g,Mn as h,w0 as i,an as j,Le as k,qM as l,Be as m,HM as n,j3 as o,E0 as p,He as q,q3 as r,nT as s,ci as t,tT as u,w3 as v,cf as w,oi as x,Z3 as y,Hy as z};
