var Uh=Object.defineProperty;var Nh=(n,e,t)=>e in n?Uh(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var et=(n,e,t)=>(Nh(n,typeof e!="symbol"?e+"":e,t),t);import{G as Un,cK as Oh,ax as ar,aS as Ml,g as Gt,aV as Fh,a as Bh,cL as zh,cM as Hh,cN as Gh,t as yl,k as Vh,u as Sl,bM as li,cO as Wh,cP as kh,bN as cr,cQ as bl,cR as Xh,cS as qh,cT as ra,cU as Zh,w as Yh,cV as $h,cF as Kh,cW as Jh,aG as jh,as as fo,cX as Qh,ay as po,cY as Yi,cZ as ed,c as El,c_ as td,c$ as nd,ci as id,d0 as sd,d1 as rd,d2 as od}from"./part-mentions.6606f805.js";/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const No="160",Qv={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},eM={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ad=0,oa=1,cd=2,wl=1,ld=2,bn=3,Hn=0,kt=1,Rt=2,Fn=0,Oi=1,aa=2,ca=3,la=4,hd=5,Kn=100,dd=101,ud=102,ha=103,da=104,fd=200,pd=201,md=202,gd=203,mo=204,go=205,_d=206,xd=207,vd=208,Md=209,yd=210,Sd=211,bd=212,Ed=213,wd=214,Td=0,Ad=1,Rd=2,Ks=3,Cd=4,Pd=5,Ld=6,Dd=7,Tl=0,Id=1,Ud=2,Bn=0,Nd=1,Od=2,Fd=3,Bd=4,zd=5,Hd=6,Al=300,Bi=301,zi=302,_o=303,xo=304,lr=306,vo=1e3,cn=1001,Mo=1002,Ht=1003,ua=1004,br=1005,Qt=1006,Gd=1007,cs=1008,zn=1009,Vd=1010,Wd=1011,Oo=1012,Rl=1013,Nn=1014,On=1015,ls=1016,Cl=1017,Pl=1018,jn=1020,kd=1021,ln=1023,Xd=1024,qd=1025,Qn=1026,Hi=1027,Zd=1028,Ll=1029,Yd=1030,Dl=1031,Il=1033,Er=33776,wr=33777,Tr=33778,Ar=33779,fa=35840,pa=35841,ma=35842,ga=35843,Ul=36196,_a=37492,xa=37496,va=37808,Ma=37809,ya=37810,Sa=37811,ba=37812,Ea=37813,wa=37814,Ta=37815,Aa=37816,Ra=37817,Ca=37818,Pa=37819,La=37820,Da=37821,Rr=36492,Ia=36494,Ua=36495,$d=36283,Na=36284,Oa=36285,Fa=36286,tM=2300,nM=2301,Nl=3e3,ei=3001,Kd=3200,Jd=3201,Ol=0,jd=1,tn="",wt="srgb",wn="srgb-linear",Fo="display-p3",hr="display-p3-linear",Js="linear",ht="srgb",js="rec709",Qs="p3",ui=7680,Ba=519,Qd=512,eu=513,tu=514,Fl=515,nu=516,iu=517,su=518,ru=519,za=35044,Ha="300 es",yo=1035,En=2e3,er=2001;class Vi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const i=this._listeners[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const Dt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Ga=1234567;const ns=Math.PI/180,hs=180/Math.PI;function hi(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Dt[n&255]+Dt[n>>8&255]+Dt[n>>16&255]+Dt[n>>24&255]+"-"+Dt[e&255]+Dt[e>>8&255]+"-"+Dt[e>>16&15|64]+Dt[e>>24&255]+"-"+Dt[t&63|128]+Dt[t>>8&255]+"-"+Dt[t>>16&255]+Dt[t>>24&255]+Dt[i&255]+Dt[i>>8&255]+Dt[i>>16&255]+Dt[i>>24&255]).toLowerCase()}function xt(n,e,t){return Math.max(e,Math.min(t,n))}function Bo(n,e){return(n%e+e)%e}function ou(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function au(n,e,t){return n!==e?(t-n)/(e-n):0}function is(n,e,t){return(1-t)*n+t*e}function cu(n,e,t,i){return is(n,e,1-Math.exp(-t*i))}function lu(n,e=1){return e-Math.abs(Bo(n,e*2)-e)}function hu(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function du(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function uu(n,e){return n+Math.floor(Math.random()*(e-n+1))}function fu(n,e){return n+Math.random()*(e-n)}function pu(n){return n*(.5-Math.random())}function mu(n){n!==void 0&&(Ga=n);let e=Ga+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function gu(n){return n*ns}function _u(n){return n*hs}function So(n){return(n&n-1)===0&&n!==0}function xu(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function tr(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function vu(n,e,t,i,s){const r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+i)/2),d=o((e+i)/2),h=r((e-i)/2),u=o((e-i)/2),f=r((i-e)/2),g=o((i-e)/2);switch(s){case"XYX":n.set(a*d,c*h,c*u,a*l);break;case"YZY":n.set(c*u,a*d,c*h,a*l);break;case"ZXZ":n.set(c*h,c*u,a*d,a*l);break;case"XZX":n.set(a*d,c*g,c*f,a*l);break;case"YXY":n.set(c*f,a*d,c*g,a*l);break;case"ZYZ":n.set(c*g,c*f,a*d,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Li(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Bt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const iM={DEG2RAD:ns,RAD2DEG:hs,generateUUID:hi,clamp:xt,euclideanModulo:Bo,mapLinear:ou,inverseLerp:au,lerp:is,damp:cu,pingpong:lu,smoothstep:hu,smootherstep:du,randInt:uu,randFloat:fu,randFloatSpread:pu,seededRandom:mu,degToRad:gu,radToDeg:_u,isPowerOfTwo:So,ceilPowerOfTwo:xu,floorPowerOfTwo:tr,setQuaternionFromProperEuler:vu,normalize:Bt,denormalize:Li};class te{constructor(e=0,t=0){te.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(xt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ze{constructor(e,t,i,s,r,o,a,c,l){Ze.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l)}set(e,t,i,s,r,o,a,c,l){const d=this.elements;return d[0]=e,d[1]=s,d[2]=a,d[3]=t,d[4]=r,d[5]=c,d[6]=i,d[7]=o,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],d=i[4],h=i[7],u=i[2],f=i[5],g=i[8],_=s[0],m=s[3],p=s[6],M=s[1],x=s[4],y=s[7],T=s[2],E=s[5],A=s[8];return r[0]=o*_+a*M+c*T,r[3]=o*m+a*x+c*E,r[6]=o*p+a*y+c*A,r[1]=l*_+d*M+h*T,r[4]=l*m+d*x+h*E,r[7]=l*p+d*y+h*A,r[2]=u*_+f*M+g*T,r[5]=u*m+f*x+g*E,r[8]=u*p+f*y+g*A,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8];return t*o*d-t*a*l-i*r*d+i*a*c+s*r*l-s*o*c}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8],h=d*o-a*l,u=a*c-d*r,f=l*r-o*c,g=t*h+i*u+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=h*_,e[1]=(s*l-d*i)*_,e[2]=(a*i-s*o)*_,e[3]=u*_,e[4]=(d*t-s*c)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(i*c-l*t)*_,e[8]=(o*t-i*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Cr.makeScale(e,t)),this}rotate(e){return this.premultiply(Cr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Cr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Cr=new Ze;function Bl(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function nr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Mu(){const n=nr("canvas");return n.style.display="block",n}const Va={};function ss(n){n in Va||(Va[n]=!0,console.warn(n))}const Wa=new Ze().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),ka=new Ze().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Ms={[wn]:{transfer:Js,primaries:js,toReference:n=>n,fromReference:n=>n},[wt]:{transfer:ht,primaries:js,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[hr]:{transfer:Js,primaries:Qs,toReference:n=>n.applyMatrix3(ka),fromReference:n=>n.applyMatrix3(Wa)},[Fo]:{transfer:ht,primaries:Qs,toReference:n=>n.convertSRGBToLinear().applyMatrix3(ka),fromReference:n=>n.applyMatrix3(Wa).convertLinearToSRGB()}},yu=new Set([wn,hr]),it={enabled:!0,_workingColorSpace:wn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!yu.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,e,t){if(this.enabled===!1||e===t||!e||!t)return n;const i=Ms[e].toReference,s=Ms[t].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,e){return this.convert(n,this._workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this._workingColorSpace)},getPrimaries:function(n){return Ms[n].primaries},getTransfer:function(n){return n===tn?Js:Ms[n].transfer}};function Fi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Pr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let fi;class zl{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{fi===void 0&&(fi=nr("canvas")),fi.width=e.width,fi.height=e.height;const i=fi.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=fi}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=nr("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Fi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Fi(t[i]/255)*255):t[i]=Fi(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let Su=0;class Hl{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=hi(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Lr(s[o].image)):r.push(Lr(s[o]))}else r=Lr(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function Lr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?zl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let bu=0;class Nt extends Vi{constructor(e=Nt.DEFAULT_IMAGE,t=Nt.DEFAULT_MAPPING,i=cn,s=cn,r=Qt,o=cs,a=ln,c=zn,l=Nt.DEFAULT_ANISOTROPY,d=tn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:bu++}),this.uuid=hi(),this.name="",this.source=new Hl(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new te(0,0),this.repeat=new te(1,1),this.center=new te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ze,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof d=="string"?this.colorSpace=d:(ss("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=d===ei?wt:tn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Al)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case vo:e.x=e.x-Math.floor(e.x);break;case cn:e.x=e.x<0?0:1;break;case Mo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case vo:e.y=e.y-Math.floor(e.y);break;case cn:e.y=e.y<0?0:1;break;case Mo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return ss("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===wt?ei:Nl}set encoding(e){ss("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===ei?wt:tn}}Nt.DEFAULT_IMAGE=null;Nt.DEFAULT_MAPPING=Al;Nt.DEFAULT_ANISOTROPY=1;class dt{constructor(e=0,t=0,i=0,s=1){dt.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const c=e.elements,l=c[0],d=c[4],h=c[8],u=c[1],f=c[5],g=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(l+1)/2,y=(f+1)/2,T=(p+1)/2,E=(d+u)/4,A=(h+_)/4,D=(g+m)/4;return x>y&&x>T?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=E/i,r=A/i):y>T?y<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),i=E/s,r=D/s):T<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),i=A/r,s=D/r),this.set(i,s,r,t),this}let M=Math.sqrt((m-g)*(m-g)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(h-_)/M,this.z=(u-d)/M,this.w=Math.acos((l+f+p-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Eu extends Vi{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new dt(0,0,e,t),this.scissorTest=!1,this.viewport=new dt(0,0,e,t);const s={width:e,height:t,depth:1};i.encoding!==void 0&&(ss("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===ei?wt:tn),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Qt,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new Nt(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(e,t,i=1){(this.width!==e||this.height!==t||this.depth!==i)&&(this.width=e,this.height=t,this.depth=i,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new Hl(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ri extends Eu{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class Gl extends Nt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ht,this.minFilter=Ht,this.wrapR=cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class wu extends Nt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ht,this.minFilter=Ht,this.wrapR=cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class di{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let c=i[s+0],l=i[s+1],d=i[s+2],h=i[s+3];const u=r[o+0],f=r[o+1],g=r[o+2],_=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=d,e[t+3]=h;return}if(a===1){e[t+0]=u,e[t+1]=f,e[t+2]=g,e[t+3]=_;return}if(h!==_||c!==u||l!==f||d!==g){let m=1-a;const p=c*u+l*f+d*g+h*_,M=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const T=Math.sqrt(x),E=Math.atan2(T,p*M);m=Math.sin(m*E)/T,a=Math.sin(a*E)/T}const y=a*M;if(c=c*m+u*y,l=l*m+f*y,d=d*m+g*y,h=h*m+_*y,m===1-a){const T=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=T,l*=T,d*=T,h*=T}}e[t]=c,e[t+1]=l,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],d=i[s+3],h=r[o],u=r[o+1],f=r[o+2],g=r[o+3];return e[t]=a*g+d*h+c*f-l*u,e[t+1]=c*g+d*u+l*h-a*f,e[t+2]=l*g+d*f+a*u-c*h,e[t+3]=d*g-a*h-c*u-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(i/2),d=a(s/2),h=a(r/2),u=c(i/2),f=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=u*d*h+l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h-u*f*g;break;case"YXZ":this._x=u*d*h+l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h+u*f*g;break;case"ZXY":this._x=u*d*h-l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h-u*f*g;break;case"ZYX":this._x=u*d*h-l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h+u*f*g;break;case"YZX":this._x=u*d*h+l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h-u*f*g;break;case"XZY":this._x=u*d*h-l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],d=t[6],h=t[10],u=i+a+h;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(i>a&&i>h){const f=2*Math.sqrt(1+i-a-h);this._w=(d-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>h){const f=2*Math.sqrt(1+a-i-h);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+d)/f}else{const f=2*Math.sqrt(1+h-i-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xt(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,d=t._w;return this._x=i*d+o*a+s*l-r*c,this._y=s*d+o*c+r*a-i*l,this._z=r*d+o*l+i*c-s*a,this._w=o*d-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*e._w+i*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-t;return this._w=f*o+t*this._w,this._x=f*i+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,a),h=Math.sin((1-t)*d)/l,u=Math.sin(t*d)/l;return this._w=o*h+this._w*u,this._x=i*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=Math.random(),t=Math.sqrt(1-e),i=Math.sqrt(e),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(t*Math.cos(s),i*Math.sin(r),i*Math.cos(r),t*Math.sin(s))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class v{constructor(e=0,t=0,i=0){v.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xa.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xa.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*i),d=2*(a*t-r*s),h=2*(r*i-o*t);return this.x=t+c*l+o*h-a*d,this.y=i+c*d+a*l-r*h,this.z=s+c*h+r*d-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Dr.copy(this).projectOnVector(e),this.sub(Dr)}reflect(e){return this.sub(Dr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(xt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,i=Math.sqrt(1-e**2);return this.x=i*Math.cos(t),this.y=i*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Dr=new v,Xa=new di;class Tn{constructor(e=new v(1/0,1/0,1/0),t=new v(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(nn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(nn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=nn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,nn):nn.fromBufferAttribute(r,o),nn.applyMatrix4(e.matrixWorld),this.expandByPoint(nn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),ys.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ys.copy(i.boundingBox)),ys.applyMatrix4(e.matrixWorld),this.union(ys)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,nn),nn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter($i),Ss.subVectors(this.max,$i),pi.subVectors(e.a,$i),mi.subVectors(e.b,$i),gi.subVectors(e.c,$i),Rn.subVectors(mi,pi),Cn.subVectors(gi,mi),kn.subVectors(pi,gi);let t=[0,-Rn.z,Rn.y,0,-Cn.z,Cn.y,0,-kn.z,kn.y,Rn.z,0,-Rn.x,Cn.z,0,-Cn.x,kn.z,0,-kn.x,-Rn.y,Rn.x,0,-Cn.y,Cn.x,0,-kn.y,kn.x,0];return!Ir(t,pi,mi,gi,Ss)||(t=[1,0,0,0,1,0,0,0,1],!Ir(t,pi,mi,gi,Ss))?!1:(bs.crossVectors(Rn,Cn),t=[bs.x,bs.y,bs.z],Ir(t,pi,mi,gi,Ss))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,nn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(nn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(xn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),xn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),xn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),xn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),xn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),xn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),xn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),xn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(xn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const xn=[new v,new v,new v,new v,new v,new v,new v,new v],nn=new v,ys=new Tn,pi=new v,mi=new v,gi=new v,Rn=new v,Cn=new v,kn=new v,$i=new v,Ss=new v,bs=new v,Xn=new v;function Ir(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Xn.fromArray(n,r);const a=s.x*Math.abs(Xn.x)+s.y*Math.abs(Xn.y)+s.z*Math.abs(Xn.z),c=e.dot(Xn),l=t.dot(Xn),d=i.dot(Xn);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>a)return!1}return!0}const Tu=new Tn,Ki=new v,Ur=new v;class _s{constructor(e=new v,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):Tu.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ki.subVectors(e,this.center);const t=Ki.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Ki,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ur.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ki.copy(e.center).add(Ur)),this.expandByPoint(Ki.copy(e.center).sub(Ur))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const vn=new v,Nr=new v,Es=new v,Pn=new v,Or=new v,ws=new v,Fr=new v;class Vl{constructor(e=new v,t=new v(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,vn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=vn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(vn.copy(this.origin).addScaledVector(this.direction,t),vn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Nr.copy(e).add(t).multiplyScalar(.5),Es.copy(t).sub(e).normalize(),Pn.copy(this.origin).sub(Nr);const r=e.distanceTo(t)*.5,o=-this.direction.dot(Es),a=Pn.dot(this.direction),c=-Pn.dot(Es),l=Pn.lengthSq(),d=Math.abs(1-o*o);let h,u,f,g;if(d>0)if(h=o*c-a,u=o*a-c,g=r*d,h>=0)if(u>=-g)if(u<=g){const _=1/d;h*=_,u*=_,f=h*(h+o*u+2*a)+u*(o*h+u+2*c)+l}else u=r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u<=-g?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l):u<=g?(h=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Nr).addScaledVector(Es,u),f}intersectSphere(e,t){vn.subVectors(e.center,this.origin);const i=vn.dot(this.direction),s=vn.dot(vn)-i*i,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,c;const l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(e.min.x-u.x)*l,s=(e.max.x-u.x)*l):(i=(e.max.x-u.x)*l,s=(e.min.x-u.x)*l),d>=0?(r=(e.min.y-u.y)*d,o=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,o=(e.min.y-u.y)*d),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(e.min.z-u.z)*h,c=(e.max.z-u.z)*h):(a=(e.max.z-u.z)*h,c=(e.min.z-u.z)*h),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,vn)!==null}intersectTriangle(e,t,i,s,r){Or.subVectors(t,e),ws.subVectors(i,e),Fr.crossVectors(Or,ws);let o=this.direction.dot(Fr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Pn.subVectors(this.origin,e);const c=a*this.direction.dot(ws.crossVectors(Pn,ws));if(c<0)return null;const l=a*this.direction.dot(Or.cross(Pn));if(l<0||c+l>o)return null;const d=-a*Pn.dot(Fr);return d<0?null:this.at(d/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ct{constructor(e,t,i,s,r,o,a,c,l,d,h,u,f,g,_,m){ct.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l,d,h,u,f,g,_,m)}set(e,t,i,s,r,o,a,c,l,d,h,u,f,g,_,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=d,p[10]=h,p[14]=u,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ct().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,s=1/_i.setFromMatrixColumn(e,0).length(),r=1/_i.setFromMatrixColumn(e,1).length(),o=1/_i.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const u=o*d,f=o*h,g=a*d,_=a*h;t[0]=c*d,t[4]=-c*h,t[8]=l,t[1]=f+g*l,t[5]=u-_*l,t[9]=-a*c,t[2]=_-u*l,t[6]=g+f*l,t[10]=o*c}else if(e.order==="YXZ"){const u=c*d,f=c*h,g=l*d,_=l*h;t[0]=u+_*a,t[4]=g*a-f,t[8]=o*l,t[1]=o*h,t[5]=o*d,t[9]=-a,t[2]=f*a-g,t[6]=_+u*a,t[10]=o*c}else if(e.order==="ZXY"){const u=c*d,f=c*h,g=l*d,_=l*h;t[0]=u-_*a,t[4]=-o*h,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*d,t[9]=_-u*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){const u=o*d,f=o*h,g=a*d,_=a*h;t[0]=c*d,t[4]=g*l-f,t[8]=u*l+_,t[1]=c*h,t[5]=_*l+u,t[9]=f*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){const u=o*c,f=o*l,g=a*c,_=a*l;t[0]=c*d,t[4]=_-u*h,t[8]=g*h+f,t[1]=h,t[5]=o*d,t[9]=-a*d,t[2]=-l*d,t[6]=f*h+g,t[10]=u-_*h}else if(e.order==="XZY"){const u=o*c,f=o*l,g=a*c,_=a*l;t[0]=c*d,t[4]=-h,t[8]=l*d,t[1]=u*h+_,t[5]=o*d,t[9]=f*h-g,t[2]=g*h-f,t[6]=a*d,t[10]=_*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Au,e,Ru)}lookAt(e,t,i){const s=this.elements;return Yt.subVectors(e,t),Yt.lengthSq()===0&&(Yt.z=1),Yt.normalize(),Ln.crossVectors(i,Yt),Ln.lengthSq()===0&&(Math.abs(i.z)===1?Yt.x+=1e-4:Yt.z+=1e-4,Yt.normalize(),Ln.crossVectors(i,Yt)),Ln.normalize(),Ts.crossVectors(Yt,Ln),s[0]=Ln.x,s[4]=Ts.x,s[8]=Yt.x,s[1]=Ln.y,s[5]=Ts.y,s[9]=Yt.y,s[2]=Ln.z,s[6]=Ts.z,s[10]=Yt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],d=i[1],h=i[5],u=i[9],f=i[13],g=i[2],_=i[6],m=i[10],p=i[14],M=i[3],x=i[7],y=i[11],T=i[15],E=s[0],A=s[4],D=s[8],S=s[12],w=s[1],I=s[5],B=s[9],q=s[13],P=s[2],N=s[6],z=s[10],K=s[14],H=s[3],k=s[7],J=s[11],j=s[15];return r[0]=o*E+a*w+c*P+l*H,r[4]=o*A+a*I+c*N+l*k,r[8]=o*D+a*B+c*z+l*J,r[12]=o*S+a*q+c*K+l*j,r[1]=d*E+h*w+u*P+f*H,r[5]=d*A+h*I+u*N+f*k,r[9]=d*D+h*B+u*z+f*J,r[13]=d*S+h*q+u*K+f*j,r[2]=g*E+_*w+m*P+p*H,r[6]=g*A+_*I+m*N+p*k,r[10]=g*D+_*B+m*z+p*J,r[14]=g*S+_*q+m*K+p*j,r[3]=M*E+x*w+y*P+T*H,r[7]=M*A+x*I+y*N+T*k,r[11]=M*D+x*B+y*z+T*J,r[15]=M*S+x*q+y*K+T*j,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],d=e[2],h=e[6],u=e[10],f=e[14],g=e[3],_=e[7],m=e[11],p=e[15];return g*(+r*c*h-s*l*h-r*a*u+i*l*u+s*a*f-i*c*f)+_*(+t*c*f-t*l*u+r*o*u-s*o*f+s*l*d-r*c*d)+m*(+t*l*h-t*a*f-r*o*h+i*o*f+r*a*d-i*l*d)+p*(-s*a*d-t*c*h+t*a*u+s*o*h-i*o*u+i*c*d)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8],h=e[9],u=e[10],f=e[11],g=e[12],_=e[13],m=e[14],p=e[15],M=h*m*l-_*u*l+_*c*f-a*m*f-h*c*p+a*u*p,x=g*u*l-d*m*l-g*c*f+o*m*f+d*c*p-o*u*p,y=d*_*l-g*h*l+g*a*f-o*_*f-d*a*p+o*h*p,T=g*h*c-d*_*c-g*a*u+o*_*u+d*a*m-o*h*m,E=t*M+i*x+s*y+r*T;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/E;return e[0]=M*A,e[1]=(_*u*r-h*m*r-_*s*f+i*m*f+h*s*p-i*u*p)*A,e[2]=(a*m*r-_*c*r+_*s*l-i*m*l-a*s*p+i*c*p)*A,e[3]=(h*c*r-a*u*r-h*s*l+i*u*l+a*s*f-i*c*f)*A,e[4]=x*A,e[5]=(d*m*r-g*u*r+g*s*f-t*m*f-d*s*p+t*u*p)*A,e[6]=(g*c*r-o*m*r-g*s*l+t*m*l+o*s*p-t*c*p)*A,e[7]=(o*u*r-d*c*r+d*s*l-t*u*l-o*s*f+t*c*f)*A,e[8]=y*A,e[9]=(g*h*r-d*_*r-g*i*f+t*_*f+d*i*p-t*h*p)*A,e[10]=(o*_*r-g*a*r+g*i*l-t*_*l-o*i*p+t*a*p)*A,e[11]=(d*a*r-o*h*r-d*i*l+t*h*l+o*i*f-t*a*f)*A,e[12]=T*A,e[13]=(d*_*s-g*h*s+g*i*u-t*_*u-d*i*m+t*h*m)*A,e[14]=(g*a*s-o*_*s-g*i*c+t*_*c+o*i*m-t*a*m)*A,e[15]=(o*h*s-d*a*s+d*i*c-t*h*c-o*i*u+t*a*u)*A,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,c=e.z,l=r*o,d=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,d*a+i,d*c-s*o,0,l*c-s*a,d*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,d=o+o,h=a+a,u=r*l,f=r*d,g=r*h,_=o*d,m=o*h,p=a*h,M=c*l,x=c*d,y=c*h,T=i.x,E=i.y,A=i.z;return s[0]=(1-(_+p))*T,s[1]=(f+y)*T,s[2]=(g-x)*T,s[3]=0,s[4]=(f-y)*E,s[5]=(1-(u+p))*E,s[6]=(m+M)*E,s[7]=0,s[8]=(g+x)*A,s[9]=(m-M)*A,s[10]=(1-(u+_))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;let r=_i.set(s[0],s[1],s[2]).length();const o=_i.set(s[4],s[5],s[6]).length(),a=_i.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],sn.copy(this);const l=1/r,d=1/o,h=1/a;return sn.elements[0]*=l,sn.elements[1]*=l,sn.elements[2]*=l,sn.elements[4]*=d,sn.elements[5]*=d,sn.elements[6]*=d,sn.elements[8]*=h,sn.elements[9]*=h,sn.elements[10]*=h,t.setFromRotationMatrix(sn),i.x=r,i.y=o,i.z=a,this}makePerspective(e,t,i,s,r,o,a=En){const c=this.elements,l=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),u=(i+s)/(i-s);let f,g;if(a===En)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===er)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=En){const c=this.elements,l=1/(t-e),d=1/(i-s),h=1/(o-r),u=(t+e)*l,f=(i+s)*d;let g,_;if(a===En)g=(o+r)*h,_=-2*h;else if(a===er)g=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const _i=new v,sn=new ct,Au=new v(0,0,0),Ru=new v(1,1,1),Ln=new v,Ts=new v,Yt=new v,qa=new ct,Za=new di;class dr{constructor(e=0,t=0,i=0,s=dr.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],d=s[9],h=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(xt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-xt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(xt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-xt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(xt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-xt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return qa.makeRotationFromQuaternion(e),this.setFromRotationMatrix(qa,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Za.setFromEuler(this),this.setFromQuaternion(Za,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}dr.DEFAULT_ORDER="XYZ";class zo{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Cu=0;const Ya=new v,xi=new di,Mn=new ct,As=new v,Ji=new v,Pu=new v,Lu=new di,$a=new v(1,0,0),Ka=new v(0,1,0),Ja=new v(0,0,1),Du={type:"added"},Iu={type:"removed"};class Ct extends Vi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Cu++}),this.uuid=hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ct.DEFAULT_UP.clone();const e=new v,t=new dr,i=new di,s=new v(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ct},normalMatrix:{value:new Ze}}),this.matrix=new ct,this.matrixWorld=new ct,this.matrixAutoUpdate=Ct.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new zo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return xi.setFromAxisAngle(e,t),this.quaternion.multiply(xi),this}rotateOnWorldAxis(e,t){return xi.setFromAxisAngle(e,t),this.quaternion.premultiply(xi),this}rotateX(e){return this.rotateOnAxis($a,e)}rotateY(e){return this.rotateOnAxis(Ka,e)}rotateZ(e){return this.rotateOnAxis(Ja,e)}translateOnAxis(e,t){return Ya.copy(e).applyQuaternion(this.quaternion),this.position.add(Ya.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis($a,e)}translateY(e){return this.translateOnAxis(Ka,e)}translateZ(e){return this.translateOnAxis(Ja,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Mn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?As.copy(e):As.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Ji.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Mn.lookAt(Ji,As,this.up):Mn.lookAt(As,Ji,this.up),this.quaternion.setFromRotationMatrix(Mn),s&&(Mn.extractRotation(s.matrixWorld),xi.setFromRotationMatrix(Mn),this.quaternion.premultiply(xi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(Du)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Iu)),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Mn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Mn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Mn),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ji,e,Pu),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ji,Lu,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++){const r=t[i];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){const a=o(e.geometries),c=o(e.materials),l=o(e.textures),d=o(e.images),h=o(e.shapes),u=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){const c=[];for(const l in a){const d=a[l];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}}Ct.DEFAULT_UP=new v(0,1,0);Ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const rn=new v,yn=new v,Br=new v,Sn=new v,vi=new v,Mi=new v,ja=new v,zr=new v,Hr=new v,Gr=new v;let Rs=!1;class an{constructor(e=new v,t=new v,i=new v){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),rn.subVectors(e,t),s.cross(rn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){rn.subVectors(s,t),yn.subVectors(i,t),Br.subVectors(e,t);const o=rn.dot(rn),a=rn.dot(yn),c=rn.dot(Br),l=yn.dot(yn),d=yn.dot(Br),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;const u=1/h,f=(l*c-a*d)*u,g=(o*d-a*c)*u;return r.set(1-f-g,g,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,Sn)===null?!1:Sn.x>=0&&Sn.y>=0&&Sn.x+Sn.y<=1}static getUV(e,t,i,s,r,o,a,c){return Rs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Rs=!0),this.getInterpolation(e,t,i,s,r,o,a,c)}static getInterpolation(e,t,i,s,r,o,a,c){return this.getBarycoord(e,t,i,s,Sn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Sn.x),c.addScaledVector(o,Sn.y),c.addScaledVector(a,Sn.z),c)}static isFrontFacing(e,t,i,s){return rn.subVectors(i,t),yn.subVectors(e,t),rn.cross(yn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return rn.subVectors(this.c,this.b),yn.subVectors(this.a,this.b),rn.cross(yn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return an.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return an.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,i,s,r){return Rs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Rs=!0),an.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}getInterpolation(e,t,i,s,r){return an.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return an.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return an.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let o,a;vi.subVectors(s,i),Mi.subVectors(r,i),zr.subVectors(e,i);const c=vi.dot(zr),l=Mi.dot(zr);if(c<=0&&l<=0)return t.copy(i);Hr.subVectors(e,s);const d=vi.dot(Hr),h=Mi.dot(Hr);if(d>=0&&h<=d)return t.copy(s);const u=c*h-d*l;if(u<=0&&c>=0&&d<=0)return o=c/(c-d),t.copy(i).addScaledVector(vi,o);Gr.subVectors(e,r);const f=vi.dot(Gr),g=Mi.dot(Gr);if(g>=0&&f<=g)return t.copy(r);const _=f*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(i).addScaledVector(Mi,a);const m=d*g-f*h;if(m<=0&&h-d>=0&&f-g>=0)return ja.subVectors(r,s),a=(h-d)/(h-d+(f-g)),t.copy(s).addScaledVector(ja,a);const p=1/(m+_+u);return o=_*p,a=u*p,t.copy(i).addScaledVector(vi,o).addScaledVector(Mi,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const Wl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Dn={h:0,s:0,l:0},Cs={h:0,s:0,l:0};function Vr(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class $e{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=wt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,it.toWorkingColorSpace(this,t),this}setRGB(e,t,i,s=it.workingColorSpace){return this.r=e,this.g=t,this.b=i,it.toWorkingColorSpace(this,s),this}setHSL(e,t,i,s=it.workingColorSpace){if(e=Bo(e,1),t=xt(t,0,1),i=xt(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Vr(o,r,e+1/3),this.g=Vr(o,r,e),this.b=Vr(o,r,e-1/3)}return it.toWorkingColorSpace(this,s),this}setStyle(e,t=wt){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=wt){const i=Wl[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Fi(e.r),this.g=Fi(e.g),this.b=Fi(e.b),this}copyLinearToSRGB(e){return this.r=Pr(e.r),this.g=Pr(e.g),this.b=Pr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=wt){return it.fromWorkingColorSpace(It.copy(this),e),Math.round(xt(It.r*255,0,255))*65536+Math.round(xt(It.g*255,0,255))*256+Math.round(xt(It.b*255,0,255))}getHexString(e=wt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=it.workingColorSpace){it.fromWorkingColorSpace(It.copy(this),t);const i=It.r,s=It.g,r=It.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const d=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=d<=.5?h/(o+a):h/(2-o-a),o){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=d,e}getRGB(e,t=it.workingColorSpace){return it.fromWorkingColorSpace(It.copy(this),t),e.r=It.r,e.g=It.g,e.b=It.b,e}getStyle(e=wt){it.fromWorkingColorSpace(It.copy(this),e);const t=It.r,i=It.g,s=It.b;return e!==wt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Dn),this.setHSL(Dn.h+e,Dn.s+t,Dn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Dn),e.getHSL(Cs);const i=is(Dn.h,Cs.h,t),s=is(Dn.s,Cs.s,t),r=is(Dn.l,Cs.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const It=new $e;$e.NAMES=Wl;let Uu=0;class Wi extends Vi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Uu++}),this.uuid=hi(),this.name="",this.type="Material",this.blending=Oi,this.side=Hn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=mo,this.blendDst=go,this.blendEquation=Kn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ba,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ui,this.stencilZFail=ui,this.stencilZPass=ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Oi&&(i.blending=this.blending),this.side!==Hn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==mo&&(i.blendSrc=this.blendSrc),this.blendDst!==go&&(i.blendDst=this.blendDst),this.blendEquation!==Kn&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Ks&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ba&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ui&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ui&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ui&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class ds extends Wi{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Tl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const _t=new v,Ps=new te;class hn{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=za,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=On,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Ps.fromBufferAttribute(this,t),Ps.applyMatrix3(e),this.setXY(t,Ps.x,Ps.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)_t.fromBufferAttribute(this,t),_t.applyMatrix3(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)_t.fromBufferAttribute(this,t),_t.applyMatrix4(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)_t.fromBufferAttribute(this,t),_t.applyNormalMatrix(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)_t.fromBufferAttribute(this,t),_t.transformDirection(e),this.setXYZ(t,_t.x,_t.y,_t.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Li(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Bt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Li(t,this.array)),t}setX(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Li(t,this.array)),t}setY(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Li(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Li(t,this.array)),t}setW(e,t){return this.normalized&&(t=Bt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),i=Bt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),i=Bt(i,this.array),s=Bt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Bt(t,this.array),i=Bt(i,this.array),s=Bt(s,this.array),r=Bt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==za&&(e.usage=this.usage),e}}class kl extends hn{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class Xl extends hn{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class lt extends hn{constructor(e,t,i){super(new Float32Array(e),t,i)}}let Nu=0;const jt=new ct,Wr=new Ct,yi=new v,$t=new Tn,ji=new Tn,Et=new v;class qt extends Vi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Nu++}),this.uuid=hi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Bl(e)?Xl:kl)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Ze().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return jt.makeRotationFromQuaternion(e),this.applyMatrix4(jt),this}rotateX(e){return jt.makeRotationX(e),this.applyMatrix4(jt),this}rotateY(e){return jt.makeRotationY(e),this.applyMatrix4(jt),this}rotateZ(e){return jt.makeRotationZ(e),this.applyMatrix4(jt),this}translate(e,t,i){return jt.makeTranslation(e,t,i),this.applyMatrix4(jt),this}scale(e,t,i){return jt.makeScale(e,t,i),this.applyMatrix4(jt),this}lookAt(e){return Wr.lookAt(e),Wr.updateMatrix(),this.applyMatrix4(Wr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(yi).negate(),this.translate(yi.x,yi.y,yi.z),this}setFromPoints(e){const t=[];for(let i=0,s=e.length;i<s;i++){const r=e[i];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new lt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Tn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new v(-1/0,-1/0,-1/0),new v(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];$t.setFromBufferAttribute(r),this.morphTargetsRelative?(Et.addVectors(this.boundingBox.min,$t.min),this.boundingBox.expandByPoint(Et),Et.addVectors(this.boundingBox.max,$t.max),this.boundingBox.expandByPoint(Et)):(this.boundingBox.expandByPoint($t.min),this.boundingBox.expandByPoint($t.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new _s);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new v,1/0);return}if(e){const i=this.boundingSphere.center;if($t.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const a=t[r];ji.setFromBufferAttribute(a),this.morphTargetsRelative?(Et.addVectors($t.min,ji.min),$t.expandByPoint(Et),Et.addVectors($t.max,ji.max),$t.expandByPoint(Et)):($t.expandByPoint(ji.min),$t.expandByPoint(ji.max))}$t.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)Et.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Et));if(t)for(let r=0,o=t.length;r<o;r++){const a=t[r],c=this.morphTargetsRelative;for(let l=0,d=a.count;l<d;l++)Et.fromBufferAttribute(a,l),c&&(yi.fromBufferAttribute(e,l),Et.add(yi)),s=Math.max(s,i.distanceToSquared(Et))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.array,s=t.position.array,r=t.normal.array,o=t.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new hn(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],d=[];for(let w=0;w<a;w++)l[w]=new v,d[w]=new v;const h=new v,u=new v,f=new v,g=new te,_=new te,m=new te,p=new v,M=new v;function x(w,I,B){h.fromArray(s,w*3),u.fromArray(s,I*3),f.fromArray(s,B*3),g.fromArray(o,w*2),_.fromArray(o,I*2),m.fromArray(o,B*2),u.sub(h),f.sub(h),_.sub(g),m.sub(g);const q=1/(_.x*m.y-m.x*_.y);!isFinite(q)||(p.copy(u).multiplyScalar(m.y).addScaledVector(f,-_.y).multiplyScalar(q),M.copy(f).multiplyScalar(_.x).addScaledVector(u,-m.x).multiplyScalar(q),l[w].add(p),l[I].add(p),l[B].add(p),d[w].add(M),d[I].add(M),d[B].add(M))}let y=this.groups;y.length===0&&(y=[{start:0,count:i.length}]);for(let w=0,I=y.length;w<I;++w){const B=y[w],q=B.start,P=B.count;for(let N=q,z=q+P;N<z;N+=3)x(i[N+0],i[N+1],i[N+2])}const T=new v,E=new v,A=new v,D=new v;function S(w){A.fromArray(r,w*3),D.copy(A);const I=l[w];T.copy(I),T.sub(A.multiplyScalar(A.dot(I))).normalize(),E.crossVectors(D,I);const q=E.dot(d[w])<0?-1:1;c[w*4]=T.x,c[w*4+1]=T.y,c[w*4+2]=T.z,c[w*4+3]=q}for(let w=0,I=y.length;w<I;++w){const B=y[w],q=B.start,P=B.count;for(let N=q,z=q+P;N<z;N+=3)S(i[N+0]),S(i[N+1]),S(i[N+2])}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new hn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);const s=new v,r=new v,o=new v,a=new v,c=new v,l=new v,d=new v,h=new v;if(e)for(let u=0,f=e.count;u<f;u+=3){const g=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(i,g),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,m),a.add(d),c.add(d),l.add(d),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Et.fromBufferAttribute(e,t),Et.normalize(),e.setXYZ(t,Et.x,Et.y,Et.z)}toNonIndexed(){function e(a,c){const l=a.array,d=a.itemSize,h=a.normalized,u=new l.constructor(c.length*d);let f=0,g=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?f=c[_]*a.data.stride+a.offset:f=c[_]*d;for(let p=0;p<d;p++)u[g++]=l[f++]}return new hn(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new qt,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=e(c,i);t.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let d=0,h=l.length;d<h;d++){const u=l[d],f=e(u,i);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const c in i){const l=i[c];e.data.attributes[c]=l.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let h=0,u=l.length;h<u;h++){const f=l[h];d.push(f.toJSON(e.data))}d.length>0&&(s[c]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone(t));const s=e.attributes;for(const l in s){const d=s[l];this.setAttribute(l,d.clone(t))}const r=e.morphAttributes;for(const l in r){const d=[],h=r[l];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(t));this.morphAttributes[l]=d}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let l=0,d=o.length;l<d;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Qa=new ct,qn=new Vl,Ls=new _s,ec=new v,Si=new v,bi=new v,Ei=new v,kr=new v,Ds=new v,Is=new te,Us=new te,Ns=new te,tc=new v,nc=new v,ic=new v,Os=new v,Fs=new v;class Se extends Ct{constructor(e=new qt,t=new ds){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);const a=this.morphTargetInfluences;if(r&&a){Ds.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const d=a[c],h=r[c];d!==0&&(kr.fromBufferAttribute(h,e),o?Ds.addScaledVector(kr,d):Ds.addScaledVector(kr.sub(t),d))}t.add(Ds)}return t}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ls.copy(i.boundingSphere),Ls.applyMatrix4(r),qn.copy(e.ray).recast(e.near),!(Ls.containsPoint(qn.origin)===!1&&(qn.intersectSphere(Ls,ec)===null||qn.origin.distanceToSquared(ec)>(e.far-e.near)**2))&&(Qa.copy(r).invert(),qn.copy(e.ray).applyMatrix4(Qa),!(i.boundingBox!==null&&qn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,qn)))}_computeIntersections(e,t,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=o[m.materialIndex],M=Math.max(m.start,f.start),x=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,T=x;y<T;y+=3){const E=a.getX(y),A=a.getX(y+1),D=a.getX(y+2);s=Bs(this,p,e,i,l,d,h,E,A,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const M=a.getX(m),x=a.getX(m+1),y=a.getX(m+2);s=Bs(this,o,e,i,l,d,h,M,x,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=o[m.materialIndex],M=Math.max(m.start,f.start),x=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,T=x;y<T;y+=3){const E=y,A=y+1,D=y+2;s=Bs(this,p,e,i,l,d,h,E,A,D),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const M=m,x=m+1,y=m+2;s=Bs(this,o,e,i,l,d,h,M,x,y),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function Ou(n,e,t,i,s,r,o,a){let c;if(e.side===kt?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,e.side===Hn,a),c===null)return null;Fs.copy(a),Fs.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(Fs);return l<t.near||l>t.far?null:{distance:l,point:Fs.clone(),object:n}}function Bs(n,e,t,i,s,r,o,a,c,l){n.getVertexPosition(a,Si),n.getVertexPosition(c,bi),n.getVertexPosition(l,Ei);const d=Ou(n,e,t,i,Si,bi,Ei,Os);if(d){s&&(Is.fromBufferAttribute(s,a),Us.fromBufferAttribute(s,c),Ns.fromBufferAttribute(s,l),d.uv=an.getInterpolation(Os,Si,bi,Ei,Is,Us,Ns,new te)),r&&(Is.fromBufferAttribute(r,a),Us.fromBufferAttribute(r,c),Ns.fromBufferAttribute(r,l),d.uv1=an.getInterpolation(Os,Si,bi,Ei,Is,Us,Ns,new te),d.uv2=d.uv1),o&&(tc.fromBufferAttribute(o,a),nc.fromBufferAttribute(o,c),ic.fromBufferAttribute(o,l),d.normal=an.getInterpolation(Os,Si,bi,Ei,tc,nc,ic,new v),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const h={a,b:c,c:l,normal:new v,materialIndex:0};an.getNormal(Si,bi,Ei,h.normal),d.face=h}return d}class ki extends qt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],d=[],h=[];let u=0,f=0;g("z","y","x",-1,-1,i,t,e,o,r,0),g("z","y","x",1,-1,i,t,-e,o,r,1),g("x","z","y",1,1,e,i,t,s,o,2),g("x","z","y",1,-1,e,i,-t,s,o,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new lt(l,3)),this.setAttribute("normal",new lt(d,3)),this.setAttribute("uv",new lt(h,2));function g(_,m,p,M,x,y,T,E,A,D,S){const w=y/A,I=T/D,B=y/2,q=T/2,P=E/2,N=A+1,z=D+1;let K=0,H=0;const k=new v;for(let J=0;J<z;J++){const j=J*I-q;for(let ue=0;ue<N;ue++){const X=ue*w-B;k[_]=X*M,k[m]=j*x,k[p]=P,l.push(k.x,k.y,k.z),k[_]=0,k[m]=0,k[p]=E>0?1:-1,d.push(k.x,k.y,k.z),h.push(ue/A),h.push(1-J/D),K+=1}}for(let J=0;J<D;J++)for(let j=0;j<A;j++){const ue=u+j+N*J,X=u+j+N*(J+1),Q=u+(j+1)+N*(J+1),me=u+(j+1)+N*J;c.push(ue,X,me),c.push(X,Q,me),H+=6}a.addGroup(f,H,S),f+=H,u+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ki(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function Gi(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function zt(n){const e={};for(let t=0;t<n.length;t++){const i=Gi(n[t]);for(const s in i)e[s]=i[s]}return e}function Fu(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function ql(n){return n.getRenderTarget()===null?n.outputColorSpace:it.workingColorSpace}const Bu={clone:Gi,merge:zt};var zu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Hu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class oi extends Wi{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=zu,this.fragmentShader=Hu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Gi(e.uniforms),this.uniformsGroups=Fu(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class Zl extends Ct{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ct,this.projectionMatrix=new ct,this.projectionMatrixInverse=new ct,this.coordinateSystem=En}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class en extends Zl{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=hs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ns*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return hs*2*Math.atan(Math.tan(ns*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ns*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const wi=-90,Ti=1;class Gu extends Ct{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new en(wi,Ti,e,t);s.layers=this.layers,this.add(s);const r=new en(wi,Ti,e,t);r.layers=this.layers,this.add(r);const o=new en(wi,Ti,e,t);o.layers=this.layers,this.add(o);const a=new en(wi,Ti,e,t);a.layers=this.layers,this.add(a);const c=new en(wi,Ti,e,t);c.layers=this.layers,this.add(c);const l=new en(wi,Ti,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,c]=t;for(const l of t)this.remove(l);if(e===En)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===er)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,o),e.setRenderTarget(i,2,s),e.render(t,a),e.setRenderTarget(i,3,s),e.render(t,c),e.setRenderTarget(i,4,s),e.render(t,l),i.texture.generateMipmaps=_,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,u,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Yl extends Nt{constructor(e,t,i,s,r,o,a,c,l,d){e=e!==void 0?e:[],t=t!==void 0?t:Bi,super(e,t,i,s,r,o,a,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Vu extends ri{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];t.encoding!==void 0&&(ss("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===ei?wt:tn),this.texture=new Yl(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:Qt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ki(5,5,5),r=new oi({name:"CubemapFromEquirect",uniforms:Gi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:kt,blending:Fn});r.uniforms.tEquirect.value=t;const o=new Se(s,r),a=t.minFilter;return t.minFilter===cs&&(t.minFilter=Qt),new Gu(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,i,s){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}}const Xr=new v,Wu=new v,ku=new Ze;class Yn{constructor(e=new v(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=Xr.subVectors(i,t).cross(Wu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(Xr),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||ku.getNormalMatrix(e),s=this.coplanarPoint(Xr).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Zn=new _s,zs=new v;class Ho{constructor(e=new Yn,t=new Yn,i=new Yn,s=new Yn,r=new Yn,o=new Yn){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=En){const i=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],d=s[5],h=s[6],u=s[7],f=s[8],g=s[9],_=s[10],m=s[11],p=s[12],M=s[13],x=s[14],y=s[15];if(i[0].setComponents(c-r,u-l,m-f,y-p).normalize(),i[1].setComponents(c+r,u+l,m+f,y+p).normalize(),i[2].setComponents(c+o,u+d,m+g,y+M).normalize(),i[3].setComponents(c-o,u-d,m-g,y-M).normalize(),i[4].setComponents(c-a,u-h,m-_,y-x).normalize(),t===En)i[5].setComponents(c+a,u+h,m+_,y+x).normalize();else if(t===er)i[5].setComponents(a,h,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Zn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Zn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Zn)}intersectsSprite(e){return Zn.center.set(0,0,0),Zn.radius=.7071067811865476,Zn.applyMatrix4(e.matrixWorld),this.intersectsSphere(Zn)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(zs.x=s.normal.x>0?e.max.x:e.min.x,zs.y=s.normal.y>0?e.max.y:e.min.y,zs.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(zs)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function $l(){let n=null,e=!1,t=null,i=null;function s(r,o){t(r,o),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Xu(n,e){const t=e.isWebGL2,i=new WeakMap;function s(l,d){const h=l.array,u=l.usage,f=h.byteLength,g=n.createBuffer();n.bindBuffer(d,g),n.bufferData(d,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=n.FLOAT;else if(h instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(t)_=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=n.SHORT;else if(h instanceof Uint32Array)_=n.UNSIGNED_INT;else if(h instanceof Int32Array)_=n.INT;else if(h instanceof Int8Array)_=n.BYTE;else if(h instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function r(l,d,h){const u=d.array,f=d._updateRange,g=d.updateRanges;if(n.bindBuffer(h,l),f.count===-1&&g.length===0&&n.bufferSubData(h,0,u),g.length!==0){for(let _=0,m=g.length;_<m;_++){const p=g[_];t?n.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count):n.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u.subarray(p.start,p.start+p.count))}d.clearUpdateRanges()}f.count!==-1&&(t?n.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u,f.offset,f.count):n.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u.subarray(f.offset,f.offset+f.count)),f.count=-1),d.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),i.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const d=i.get(l);d&&(n.deleteBuffer(d.buffer),i.delete(l))}function c(l,d){if(l.isGLBufferAttribute){const u=i.get(l);(!u||u.version<l.version)&&i.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const h=i.get(l);if(h===void 0)i.set(l,s(l,d));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(h.buffer,l,d),h.version=l.version}}return{get:o,remove:a,update:c}}class mn extends qt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,o=t/2,a=Math.floor(i),c=Math.floor(s),l=a+1,d=c+1,h=e/a,u=t/c,f=[],g=[],_=[],m=[];for(let p=0;p<d;p++){const M=p*u-o;for(let x=0;x<l;x++){const y=x*h-r;g.push(y,-M,0),_.push(0,0,1),m.push(x/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let M=0;M<a;M++){const x=M+l*p,y=M+l*(p+1),T=M+1+l*(p+1),E=M+1+l*p;f.push(x,y,E),f.push(y,T,E)}this.setIndex(f),this.setAttribute("position",new lt(g,3)),this.setAttribute("normal",new lt(_,3)),this.setAttribute("uv",new lt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new mn(e.width,e.height,e.widthSegments,e.heightSegments)}}var qu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zu=`#ifdef USE_ALPHAHASH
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
#endif`,Yu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$u=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ku=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Ju=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ju=`#ifdef USE_AOMAP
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
#endif`,Qu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ef=`#ifdef USE_BATCHING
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
#endif`,tf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,nf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,of=`#ifdef USE_IRIDESCENCE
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
#endif`,af=`#ifdef USE_BUMPMAP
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
#endif`,cf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,lf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,df=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,uf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ff=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,pf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,mf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,gf=`#define PI 3.141592653589793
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
} // validated`,_f=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,xf=`vec3 transformedNormal = objectNormal;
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
#endif`,vf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Mf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Sf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,bf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ef=`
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
}`,wf=`#ifdef USE_ENVMAP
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
#endif`,Tf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Af=`#ifdef USE_ENVMAP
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
#endif`,Rf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cf=`#ifdef USE_ENVMAP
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
#endif`,Pf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Lf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Df=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,If=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Uf=`#ifdef USE_GRADIENTMAP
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
}`,Nf=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Of=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ff=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Bf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,zf=`uniform bool receiveShadow;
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
#endif`,Hf=`#ifdef USE_ENVMAP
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
#endif`,Gf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Vf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Wf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,kf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Xf=`PhysicalMaterial material;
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
#endif`,qf=`struct PhysicalMaterial {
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
}`,Zf=`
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
#endif`,Yf=`#if defined( RE_IndirectDiffuse )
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
#endif`,$f=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Kf=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Jf=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jf=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Qf=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,ep=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,np=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,ip=`#if defined( USE_POINTS_UV )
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
#endif`,sp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,rp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,op=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ap=`#ifdef USE_MORPHNORMALS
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
#endif`,cp=`#ifdef USE_MORPHTARGETS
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
#endif`,lp=`#ifdef USE_MORPHTARGETS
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
#endif`,hp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,dp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,up=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mp=`#ifdef USE_NORMALMAP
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
#endif`,gp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_p=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,xp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,vp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Mp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,yp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Sp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ep=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,wp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Tp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ap=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Rp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Cp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Pp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Lp=`float getShadowMask() {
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
}`,Dp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Ip=`#ifdef USE_SKINNING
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
#endif`,Up=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Np=`#ifdef USE_SKINNING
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
#endif`,Op=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Fp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Bp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Hp=`#ifdef USE_TRANSMISSION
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
#endif`,Gp=`#ifdef USE_TRANSMISSION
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
#endif`,Vp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,kp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Xp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const qp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Zp=`uniform sampler2D t2D;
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
}`,Yp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$p=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Kp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jp=`#include <common>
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
}`,Qp=`#if DEPTH_PACKING == 3200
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
}`,em=`#define DISTANCE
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
}`,tm=`#define DISTANCE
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
}`,nm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,im=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sm=`uniform float scale;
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
}`,rm=`uniform vec3 diffuse;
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
}`,om=`#include <common>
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
}`,am=`uniform vec3 diffuse;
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
}`,cm=`#define LAMBERT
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
}`,lm=`#define LAMBERT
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
}`,hm=`#define MATCAP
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
}`,dm=`#define MATCAP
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
}`,um=`#define NORMAL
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
}`,fm=`#define NORMAL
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
}`,pm=`#define PHONG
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
}`,mm=`#define PHONG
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
}`,gm=`#define STANDARD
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
}`,_m=`#define STANDARD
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
}`,xm=`#define TOON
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
}`,vm=`#define TOON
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
}`,Mm=`uniform float size;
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
}`,ym=`uniform vec3 diffuse;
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
}`,Sm=`#include <common>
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
}`,bm=`uniform vec3 color;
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
}`,Em=`uniform float rotation;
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
}`,wm=`uniform vec3 diffuse;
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
}`,We={alphahash_fragment:qu,alphahash_pars_fragment:Zu,alphamap_fragment:Yu,alphamap_pars_fragment:$u,alphatest_fragment:Ku,alphatest_pars_fragment:Ju,aomap_fragment:ju,aomap_pars_fragment:Qu,batching_pars_vertex:ef,batching_vertex:tf,begin_vertex:nf,beginnormal_vertex:sf,bsdfs:rf,iridescence_fragment:of,bumpmap_pars_fragment:af,clipping_planes_fragment:cf,clipping_planes_pars_fragment:lf,clipping_planes_pars_vertex:hf,clipping_planes_vertex:df,color_fragment:uf,color_pars_fragment:ff,color_pars_vertex:pf,color_vertex:mf,common:gf,cube_uv_reflection_fragment:_f,defaultnormal_vertex:xf,displacementmap_pars_vertex:vf,displacementmap_vertex:Mf,emissivemap_fragment:yf,emissivemap_pars_fragment:Sf,colorspace_fragment:bf,colorspace_pars_fragment:Ef,envmap_fragment:wf,envmap_common_pars_fragment:Tf,envmap_pars_fragment:Af,envmap_pars_vertex:Rf,envmap_physical_pars_fragment:Hf,envmap_vertex:Cf,fog_vertex:Pf,fog_pars_vertex:Lf,fog_fragment:Df,fog_pars_fragment:If,gradientmap_pars_fragment:Uf,lightmap_fragment:Nf,lightmap_pars_fragment:Of,lights_lambert_fragment:Ff,lights_lambert_pars_fragment:Bf,lights_pars_begin:zf,lights_toon_fragment:Gf,lights_toon_pars_fragment:Vf,lights_phong_fragment:Wf,lights_phong_pars_fragment:kf,lights_physical_fragment:Xf,lights_physical_pars_fragment:qf,lights_fragment_begin:Zf,lights_fragment_maps:Yf,lights_fragment_end:$f,logdepthbuf_fragment:Kf,logdepthbuf_pars_fragment:Jf,logdepthbuf_pars_vertex:jf,logdepthbuf_vertex:Qf,map_fragment:ep,map_pars_fragment:tp,map_particle_fragment:np,map_particle_pars_fragment:ip,metalnessmap_fragment:sp,metalnessmap_pars_fragment:rp,morphcolor_vertex:op,morphnormal_vertex:ap,morphtarget_pars_vertex:cp,morphtarget_vertex:lp,normal_fragment_begin:hp,normal_fragment_maps:dp,normal_pars_fragment:up,normal_pars_vertex:fp,normal_vertex:pp,normalmap_pars_fragment:mp,clearcoat_normal_fragment_begin:gp,clearcoat_normal_fragment_maps:_p,clearcoat_pars_fragment:xp,iridescence_pars_fragment:vp,opaque_fragment:Mp,packing:yp,premultiplied_alpha_fragment:Sp,project_vertex:bp,dithering_fragment:Ep,dithering_pars_fragment:wp,roughnessmap_fragment:Tp,roughnessmap_pars_fragment:Ap,shadowmap_pars_fragment:Rp,shadowmap_pars_vertex:Cp,shadowmap_vertex:Pp,shadowmask_pars_fragment:Lp,skinbase_vertex:Dp,skinning_pars_vertex:Ip,skinning_vertex:Up,skinnormal_vertex:Np,specularmap_fragment:Op,specularmap_pars_fragment:Fp,tonemapping_fragment:Bp,tonemapping_pars_fragment:zp,transmission_fragment:Hp,transmission_pars_fragment:Gp,uv_pars_fragment:Vp,uv_pars_vertex:Wp,uv_vertex:kp,worldpos_vertex:Xp,background_vert:qp,background_frag:Zp,backgroundCube_vert:Yp,backgroundCube_frag:$p,cube_vert:Kp,cube_frag:Jp,depth_vert:jp,depth_frag:Qp,distanceRGBA_vert:em,distanceRGBA_frag:tm,equirect_vert:nm,equirect_frag:im,linedashed_vert:sm,linedashed_frag:rm,meshbasic_vert:om,meshbasic_frag:am,meshlambert_vert:cm,meshlambert_frag:lm,meshmatcap_vert:hm,meshmatcap_frag:dm,meshnormal_vert:um,meshnormal_frag:fm,meshphong_vert:pm,meshphong_frag:mm,meshphysical_vert:gm,meshphysical_frag:_m,meshtoon_vert:xm,meshtoon_frag:vm,points_vert:Mm,points_frag:ym,shadow_vert:Sm,shadow_frag:bm,sprite_vert:Em,sprite_frag:wm},pe={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ze}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ze},normalScale:{value:new te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0},uvTransform:{value:new Ze}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ze},alphaMap:{value:null},alphaMapTransform:{value:new Ze},alphaTest:{value:0}}},fn={basic:{uniforms:zt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.fog]),vertexShader:We.meshbasic_vert,fragmentShader:We.meshbasic_frag},lambert:{uniforms:zt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new $e(0)}}]),vertexShader:We.meshlambert_vert,fragmentShader:We.meshlambert_frag},phong:{uniforms:zt([pe.common,pe.specularmap,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,pe.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30}}]),vertexShader:We.meshphong_vert,fragmentShader:We.meshphong_frag},standard:{uniforms:zt([pe.common,pe.envmap,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.roughnessmap,pe.metalnessmap,pe.fog,pe.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag},toon:{uniforms:zt([pe.common,pe.aomap,pe.lightmap,pe.emissivemap,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.gradientmap,pe.fog,pe.lights,{emissive:{value:new $e(0)}}]),vertexShader:We.meshtoon_vert,fragmentShader:We.meshtoon_frag},matcap:{uniforms:zt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,pe.fog,{matcap:{value:null}}]),vertexShader:We.meshmatcap_vert,fragmentShader:We.meshmatcap_frag},points:{uniforms:zt([pe.points,pe.fog]),vertexShader:We.points_vert,fragmentShader:We.points_frag},dashed:{uniforms:zt([pe.common,pe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:We.linedashed_vert,fragmentShader:We.linedashed_frag},depth:{uniforms:zt([pe.common,pe.displacementmap]),vertexShader:We.depth_vert,fragmentShader:We.depth_frag},normal:{uniforms:zt([pe.common,pe.bumpmap,pe.normalmap,pe.displacementmap,{opacity:{value:1}}]),vertexShader:We.meshnormal_vert,fragmentShader:We.meshnormal_frag},sprite:{uniforms:zt([pe.sprite,pe.fog]),vertexShader:We.sprite_vert,fragmentShader:We.sprite_frag},background:{uniforms:{uvTransform:{value:new Ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:We.background_vert,fragmentShader:We.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:We.backgroundCube_vert,fragmentShader:We.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:We.cube_vert,fragmentShader:We.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:We.equirect_vert,fragmentShader:We.equirect_frag},distanceRGBA:{uniforms:zt([pe.common,pe.displacementmap,{referencePosition:{value:new v},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:We.distanceRGBA_vert,fragmentShader:We.distanceRGBA_frag},shadow:{uniforms:zt([pe.lights,pe.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:We.shadow_vert,fragmentShader:We.shadow_frag}};fn.physical={uniforms:zt([fn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ze},clearcoatNormalScale:{value:new te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ze},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ze},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ze},transmissionSamplerSize:{value:new te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ze},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ze},anisotropyVector:{value:new te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ze}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag};const Hs={r:0,b:0,g:0};function Tm(n,e,t,i,s,r,o){const a=new $e(0);let c=r===!0?0:1,l,d,h=null,u=0,f=null;function g(m,p){let M=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?t:e).get(x)),x===null?_(a,c):x&&x.isColor&&(_(x,1),M=!0);const y=n.xr.getEnvironmentBlendMode();y==="additive"?i.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||M)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),x&&(x.isCubeTexture||x.mapping===lr)?(d===void 0&&(d=new Se(new ki(1,1,1),new oi({name:"BackgroundCubeMaterial",uniforms:Gi(fn.backgroundCube.uniforms),vertexShader:fn.backgroundCube.vertexShader,fragmentShader:fn.backgroundCube.fragmentShader,side:kt,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(T,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,d.material.toneMapped=it.getTransfer(x.colorSpace)!==ht,(h!==x||u!==x.version||f!==n.toneMapping)&&(d.material.needsUpdate=!0,h=x,u=x.version,f=n.toneMapping),d.layers.enableAll(),m.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Se(new mn(2,2),new oi({name:"BackgroundMaterial",uniforms:Gi(fn.background.uniforms),vertexShader:fn.background.vertexShader,fragmentShader:fn.background.fragmentShader,side:Hn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,l.material.toneMapped=it.getTransfer(x.colorSpace)!==ht,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,f=n.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function _(m,p){m.getRGB(Hs,ql(n)),i.buffers.color.setClear(Hs.r,Hs.g,Hs.b,p,o)}return{getClearColor:function(){return a},setClearColor:function(m,p=1){a.set(m),c=p,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,_(a,c)},render:g}}function Am(n,e,t,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:e.get("OES_vertex_array_object"),o=i.isWebGL2||r!==null,a={},c=m(null);let l=c,d=!1;function h(P,N,z,K,H){let k=!1;if(o){const J=_(K,z,N);l!==J&&(l=J,f(l.object)),k=p(P,K,z,H),k&&M(P,K,z,H)}else{const J=N.wireframe===!0;(l.geometry!==K.id||l.program!==z.id||l.wireframe!==J)&&(l.geometry=K.id,l.program=z.id,l.wireframe=J,k=!0)}H!==null&&t.update(H,n.ELEMENT_ARRAY_BUFFER),(k||d)&&(d=!1,D(P,N,z,K),H!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function u(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function f(P){return i.isWebGL2?n.bindVertexArray(P):r.bindVertexArrayOES(P)}function g(P){return i.isWebGL2?n.deleteVertexArray(P):r.deleteVertexArrayOES(P)}function _(P,N,z){const K=z.wireframe===!0;let H=a[P.id];H===void 0&&(H={},a[P.id]=H);let k=H[N.id];k===void 0&&(k={},H[N.id]=k);let J=k[K];return J===void 0&&(J=m(u()),k[K]=J),J}function m(P){const N=[],z=[],K=[];for(let H=0;H<s;H++)N[H]=0,z[H]=0,K[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:z,attributeDivisors:K,object:P,attributes:{},index:null}}function p(P,N,z,K){const H=l.attributes,k=N.attributes;let J=0;const j=z.getAttributes();for(const ue in j)if(j[ue].location>=0){const Q=H[ue];let me=k[ue];if(me===void 0&&(ue==="instanceMatrix"&&P.instanceMatrix&&(me=P.instanceMatrix),ue==="instanceColor"&&P.instanceColor&&(me=P.instanceColor)),Q===void 0||Q.attribute!==me||me&&Q.data!==me.data)return!0;J++}return l.attributesNum!==J||l.index!==K}function M(P,N,z,K){const H={},k=N.attributes;let J=0;const j=z.getAttributes();for(const ue in j)if(j[ue].location>=0){let Q=k[ue];Q===void 0&&(ue==="instanceMatrix"&&P.instanceMatrix&&(Q=P.instanceMatrix),ue==="instanceColor"&&P.instanceColor&&(Q=P.instanceColor));const me={};me.attribute=Q,Q&&Q.data&&(me.data=Q.data),H[ue]=me,J++}l.attributes=H,l.attributesNum=J,l.index=K}function x(){const P=l.newAttributes;for(let N=0,z=P.length;N<z;N++)P[N]=0}function y(P){T(P,0)}function T(P,N){const z=l.newAttributes,K=l.enabledAttributes,H=l.attributeDivisors;z[P]=1,K[P]===0&&(n.enableVertexAttribArray(P),K[P]=1),H[P]!==N&&((i.isWebGL2?n:e.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](P,N),H[P]=N)}function E(){const P=l.newAttributes,N=l.enabledAttributes;for(let z=0,K=N.length;z<K;z++)N[z]!==P[z]&&(n.disableVertexAttribArray(z),N[z]=0)}function A(P,N,z,K,H,k,J){J===!0?n.vertexAttribIPointer(P,N,z,H,k):n.vertexAttribPointer(P,N,z,K,H,k)}function D(P,N,z,K){if(i.isWebGL2===!1&&(P.isInstancedMesh||K.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;x();const H=K.attributes,k=z.getAttributes(),J=N.defaultAttributeValues;for(const j in k){const ue=k[j];if(ue.location>=0){let X=H[j];if(X===void 0&&(j==="instanceMatrix"&&P.instanceMatrix&&(X=P.instanceMatrix),j==="instanceColor"&&P.instanceColor&&(X=P.instanceColor)),X!==void 0){const Q=X.normalized,me=X.itemSize,ae=t.get(X);if(ae===void 0)continue;const ee=ae.buffer,ye=ae.type,Te=ae.bytesPerElement,ce=i.isWebGL2===!0&&(ye===n.INT||ye===n.UNSIGNED_INT||X.gpuType===Rl);if(X.isInterleavedBufferAttribute){const Re=X.data,L=Re.stride,he=X.offset;if(Re.isInstancedInterleavedBuffer){for(let $=0;$<ue.locationSize;$++)T(ue.location+$,Re.meshPerAttribute);P.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Re.meshPerAttribute*Re.count)}else for(let $=0;$<ue.locationSize;$++)y(ue.location+$);n.bindBuffer(n.ARRAY_BUFFER,ee);for(let $=0;$<ue.locationSize;$++)A(ue.location+$,me/ue.locationSize,ye,Q,L*Te,(he+me/ue.locationSize*$)*Te,ce)}else{if(X.isInstancedBufferAttribute){for(let Re=0;Re<ue.locationSize;Re++)T(ue.location+Re,X.meshPerAttribute);P.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let Re=0;Re<ue.locationSize;Re++)y(ue.location+Re);n.bindBuffer(n.ARRAY_BUFFER,ee);for(let Re=0;Re<ue.locationSize;Re++)A(ue.location+Re,me/ue.locationSize,ye,Q,me*Te,me/ue.locationSize*Re*Te,ce)}}else if(J!==void 0){const Q=J[j];if(Q!==void 0)switch(Q.length){case 2:n.vertexAttrib2fv(ue.location,Q);break;case 3:n.vertexAttrib3fv(ue.location,Q);break;case 4:n.vertexAttrib4fv(ue.location,Q);break;default:n.vertexAttrib1fv(ue.location,Q)}}}}E()}function S(){B();for(const P in a){const N=a[P];for(const z in N){const K=N[z];for(const H in K)g(K[H].object),delete K[H];delete N[z]}delete a[P]}}function w(P){if(a[P.id]===void 0)return;const N=a[P.id];for(const z in N){const K=N[z];for(const H in K)g(K[H].object),delete K[H];delete N[z]}delete a[P.id]}function I(P){for(const N in a){const z=a[N];if(z[P.id]===void 0)continue;const K=z[P.id];for(const H in K)g(K[H].object),delete K[H];delete z[P.id]}}function B(){q(),d=!0,l!==c&&(l=c,f(l.object))}function q(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:h,reset:B,resetDefaultState:q,dispose:S,releaseStatesOfGeometry:w,releaseStatesOfProgram:I,initAttributes:x,enableAttribute:y,disableUnusedAttributes:E}}function Rm(n,e,t,i){const s=i.isWebGL2;let r;function o(d){r=d}function a(d,h){n.drawArrays(r,d,h),t.update(h,r,1)}function c(d,h,u){if(u===0)return;let f,g;if(s)f=n,g="drawArraysInstanced";else if(f=e.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[g](r,d,h,u),t.update(h,r,u)}function l(d,h,u){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<u;g++)this.render(d[g],h[g]);else{f.multiDrawArraysWEBGL(r,d,0,h,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_];t.update(g,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function Cm(n,e,t){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const A=e.get("EXT_texture_filter_anisotropic");i=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let a=t.precision!==void 0?t.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||e.has("WEBGL_draw_buffers"),d=t.logarithmicDepthBuffer===!0,h=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),m=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),p=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),x=u>0,y=o||e.has("OES_texture_float"),T=x&&y,E=o?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:d,maxTextures:h,maxVertexTextures:u,maxTextureSize:f,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:M,vertexTextures:x,floatFragmentTextures:y,floatVertexTextures:T,maxSamples:E}}function Pm(n){const e=this;let t=null,i=0,s=!1,r=!1;const o=new Yn,a=new Ze,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const f=h.length!==0||u||i!==0||s;return s=u,i=h.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,f){const g=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,p=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?d(null):l();else{const M=r?0:i,x=M*4;let y=p.clippingState||null;c.value=y,y=d(g,u,x,f);for(let T=0;T!==x;++T)y[T]=t[T];p.clippingState=y,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,u,f,g){const _=h!==null?h.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const p=f+_*4,M=u.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,y=f;x!==_;++x,y+=4)o.copy(h[x]).applyMatrix4(M,a),o.normal.toArray(m,y),m[y+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function Lm(n){let e=new WeakMap;function t(o,a){return a===_o?o.mapping=Bi:a===xo&&(o.mapping=zi),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===_o||a===xo)if(e.has(o)){const c=e.get(o).texture;return t(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new Vu(c.height/2);return l.fromEquirectangularTexture(n,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}class Kl extends Zl{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,o=i+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=d*this.view.offsetY,c=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const Di=4,sc=[.125,.215,.35,.446,.526,.582],Jn=20,qr=new Kl,rc=new $e;let Zr=null,Yr=0,$r=0;const $n=(1+Math.sqrt(5))/2,Ai=1/$n,oc=[new v(1,1,1),new v(-1,1,1),new v(1,1,-1),new v(-1,1,-1),new v(0,$n,Ai),new v(0,$n,-Ai),new v(Ai,0,$n),new v(-Ai,0,$n),new v($n,Ai,0),new v(-$n,Ai,0)];class ac{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100){Zr=this._renderer.getRenderTarget(),Yr=this._renderer.getActiveCubeFace(),$r=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,i,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=hc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=lc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Zr,Yr,$r),e.scissorTest=!1,Gs(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Bi||e.mapping===zi?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Zr=this._renderer.getRenderTarget(),Yr=this._renderer.getActiveCubeFace(),$r=this._renderer.getActiveMipmapLevel();const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Qt,minFilter:Qt,generateMipmaps:!1,type:ls,format:ln,colorSpace:wn,depthBuffer:!1},s=cc(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=cc(e,t,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Dm(r)),this._blurMaterial=Im(r,e,t)}return s}_compileMaterial(e){const t=new Se(this._lodPlanes[0],e);this._renderer.compile(t,qr)}_sceneToCubeUV(e,t,i,s){const a=new en(90,1,t,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(rc),d.toneMapping=Bn,d.autoClear=!1;const f=new ds({name:"PMREM.Background",side:kt,depthWrite:!1,depthTest:!1}),g=new Se(new ki,f);let _=!1;const m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,_=!0):(f.color.copy(rc),_=!0);for(let p=0;p<6;p++){const M=p%3;M===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):M===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));const x=this._cubeSize;Gs(s,M*x,p>2?x:0,x,x),d.setRenderTarget(s),_&&d.render(g,a),d.render(e,a)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=u,d.autoClear=h,e.background=m}_textureToCubeUV(e,t){const i=this._renderer,s=e.mapping===Bi||e.mapping===zi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=hc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=lc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new Se(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;const c=this._cubeSize;Gs(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(o,qr)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=oc[(s-1)%oc.length];this._blur(e,s-1,s,r,o)}t.autoClear=i}_blur(e,t,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,s,"latitudinal",r),this._halfBlur(o,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new Se(this._lodPlanes[s],l),u=l.uniforms,f=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*Jn-1),_=r/g,m=isFinite(r)?1+Math.floor(d*_):Jn;m>Jn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Jn}`);const p=[];let M=0;for(let A=0;A<Jn;++A){const D=A/_,S=Math.exp(-D*D/2);p.push(S),A===0?M+=S:A<m&&(M+=2*S)}for(let A=0;A<p.length;A++)p[A]=p[A]/M;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:x}=this;u.dTheta.value=g,u.mipInt.value=x-i;const y=this._sizeLods[s],T=3*y*(s>x-Di?s-x+Di:0),E=4*(this._cubeSize-y);Gs(t,T,E,3*y,2*y),c.setRenderTarget(t),c.render(h,qr)}}function Dm(n){const e=[],t=[],i=[];let s=n;const r=n-Di+1+sc.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);t.push(a);let c=1/a;o>n-Di?c=sc[o-n+Di-1]:o===0&&(c=0),i.push(c);const l=1/(a-2),d=-l,h=1+l,u=[d,d,h,d,h,h,d,d,h,h,d,h],f=6,g=6,_=3,m=2,p=1,M=new Float32Array(_*g*f),x=new Float32Array(m*g*f),y=new Float32Array(p*g*f);for(let E=0;E<f;E++){const A=E%3*2/3-1,D=E>2?0:-1,S=[A,D,0,A+2/3,D,0,A+2/3,D+1,0,A,D,0,A+2/3,D+1,0,A,D+1,0];M.set(S,_*g*E),x.set(u,m*g*E);const w=[E,E,E,E,E,E];y.set(w,p*g*E)}const T=new qt;T.setAttribute("position",new hn(M,_)),T.setAttribute("uv",new hn(x,m)),T.setAttribute("faceIndex",new hn(y,p)),e.push(T),s>Di&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function cc(n,e,t){const i=new ri(n,e,t);return i.texture.mapping=lr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Gs(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function Im(n,e,t){const i=new Float32Array(Jn),s=new v(0,1,0);return new oi({name:"SphericalGaussianBlur",defines:{n:Jn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Go(),fragmentShader:`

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
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function lc(){return new oi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Go(),fragmentShader:`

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
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function hc(){return new oi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Go(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Fn,depthTest:!1,depthWrite:!1})}function Go(){return`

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
	`}function Um(n){let e=new WeakMap,t=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===_o||c===xo,d=c===Bi||c===zi;if(l||d)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let h=e.get(a);return t===null&&(t=new ac(n)),h=l?t.fromEquirectangular(a,h):t.fromCubemap(a,h),e.set(a,h),h.texture}else{if(e.has(a))return e.get(a).texture;{const h=a.image;if(l&&h&&h.height>0||d&&h&&s(h)){t===null&&(t=new ac(n));const u=l?t.fromEquirectangular(a):t.fromCubemap(a);return e.set(a,u),a.addEventListener("dispose",r),u.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let d=0;d<l;d++)a[d]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:o}}function Nm(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(i){i.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(i){const s=t(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function Om(n,e,t,i){const s={},r=new WeakMap;function o(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);for(const g in u.morphAttributes){const _=u.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)e.remove(_[m])}u.removeEventListener("dispose",o),delete s[u.id];const f=r.get(u);f&&(e.remove(f),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,t.memory.geometries++),u}function c(h){const u=h.attributes;for(const g in u)e.update(u[g],n.ARRAY_BUFFER);const f=h.morphAttributes;for(const g in f){const _=f[g];for(let m=0,p=_.length;m<p;m++)e.update(_[m],n.ARRAY_BUFFER)}}function l(h){const u=[],f=h.index,g=h.attributes.position;let _=0;if(f!==null){const M=f.array;_=f.version;for(let x=0,y=M.length;x<y;x+=3){const T=M[x+0],E=M[x+1],A=M[x+2];u.push(T,E,E,A,A,T)}}else if(g!==void 0){const M=g.array;_=g.version;for(let x=0,y=M.length/3-1;x<y;x+=3){const T=x+0,E=x+1,A=x+2;u.push(T,E,E,A,A,T)}}else return;const m=new(Bl(u)?Xl:kl)(u,1);m.version=_;const p=r.get(h);p&&e.remove(p),r.set(h,m)}function d(h){const u=r.get(h);if(u){const f=h.index;f!==null&&u.version<f.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:d}}function Fm(n,e,t,i){const s=i.isWebGL2;let r;function o(f){r=f}let a,c;function l(f){a=f.type,c=f.bytesPerElement}function d(f,g){n.drawElements(r,g,a,f*c),t.update(g,r,1)}function h(f,g,_){if(_===0)return;let m,p;if(s)m=n,p="drawElementsInstanced";else if(m=e.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,a,f*c,_),t.update(g,r,_)}function u(f,g,_){if(_===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<_;p++)this.render(f[p]/c,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,a,f,0,_);let p=0;for(let M=0;M<_;M++)p+=g[M];t.update(p,r,1)}}this.setMode=o,this.setIndex=l,this.render=d,this.renderInstances=h,this.renderMultiDraw=u}function Bm(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function zm(n,e){return n[0]-e[0]}function Hm(n,e){return Math.abs(e[1])-Math.abs(n[1])}function Gm(n,e,t){const i={},s=new Float32Array(8),r=new WeakMap,o=new dt,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,d,h){const u=l.morphTargetInfluences;if(e.isWebGL2===!0){const f=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=f!==void 0?f.length:0;let _=r.get(d);if(_===void 0||_.count!==g){let P=function(){B.dispose(),r.delete(d),d.removeEventListener("dispose",P)};_!==void 0&&_.texture.dispose();const M=d.morphAttributes.position!==void 0,x=d.morphAttributes.normal!==void 0,y=d.morphAttributes.color!==void 0,T=d.morphAttributes.position||[],E=d.morphAttributes.normal||[],A=d.morphAttributes.color||[];let D=0;M===!0&&(D=1),x===!0&&(D=2),y===!0&&(D=3);let S=d.attributes.position.count*D,w=1;S>e.maxTextureSize&&(w=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);const I=new Float32Array(S*w*4*g),B=new Gl(I,S,w,g);B.type=On,B.needsUpdate=!0;const q=D*4;for(let N=0;N<g;N++){const z=T[N],K=E[N],H=A[N],k=S*w*4*N;for(let J=0;J<z.count;J++){const j=J*q;M===!0&&(o.fromBufferAttribute(z,J),I[k+j+0]=o.x,I[k+j+1]=o.y,I[k+j+2]=o.z,I[k+j+3]=0),x===!0&&(o.fromBufferAttribute(K,J),I[k+j+4]=o.x,I[k+j+5]=o.y,I[k+j+6]=o.z,I[k+j+7]=0),y===!0&&(o.fromBufferAttribute(H,J),I[k+j+8]=o.x,I[k+j+9]=o.y,I[k+j+10]=o.z,I[k+j+11]=H.itemSize===4?o.w:1)}}_={count:g,texture:B,size:new te(S,w)},r.set(d,_),d.addEventListener("dispose",P)}let m=0;for(let M=0;M<u.length;M++)m+=u[M];const p=d.morphTargetsRelative?1:1-m;h.getUniforms().setValue(n,"morphTargetBaseInfluence",p),h.getUniforms().setValue(n,"morphTargetInfluences",u),h.getUniforms().setValue(n,"morphTargetsTexture",_.texture,t),h.getUniforms().setValue(n,"morphTargetsTextureSize",_.size)}else{const f=u===void 0?0:u.length;let g=i[d.id];if(g===void 0||g.length!==f){g=[];for(let x=0;x<f;x++)g[x]=[x,0];i[d.id]=g}for(let x=0;x<f;x++){const y=g[x];y[0]=x,y[1]=u[x]}g.sort(Hm);for(let x=0;x<8;x++)x<f&&g[x][1]?(a[x][0]=g[x][0],a[x][1]=g[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(zm);const _=d.morphAttributes.position,m=d.morphAttributes.normal;let p=0;for(let x=0;x<8;x++){const y=a[x],T=y[0],E=y[1];T!==Number.MAX_SAFE_INTEGER&&E?(_&&d.getAttribute("morphTarget"+x)!==_[T]&&d.setAttribute("morphTarget"+x,_[T]),m&&d.getAttribute("morphNormal"+x)!==m[T]&&d.setAttribute("morphNormal"+x,m[T]),s[x]=E,p+=E):(_&&d.hasAttribute("morphTarget"+x)===!0&&d.deleteAttribute("morphTarget"+x),m&&d.hasAttribute("morphNormal"+x)===!0&&d.deleteAttribute("morphNormal"+x),s[x]=0)}const M=d.morphTargetsRelative?1:1-p;h.getUniforms().setValue(n,"morphTargetBaseInfluence",M),h.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:c}}function Vm(n,e,t,i){let s=new WeakMap;function r(c){const l=i.render.frame,d=c.geometry,h=e.get(c,d);if(s.get(h)!==l&&(e.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return h}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}class Jl extends Nt{constructor(e,t,i,s,r,o,a,c,l,d){if(d=d!==void 0?d:Qn,d!==Qn&&d!==Hi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===Qn&&(i=Nn),i===void 0&&d===Hi&&(i=jn),super(null,s,r,o,a,c,d,i,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:Ht,this.minFilter=c!==void 0?c:Ht,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const jl=new Nt,Ql=new Jl(1,1);Ql.compareFunction=Fl;const eh=new Gl,th=new wu,nh=new Yl,dc=[],uc=[],fc=new Float32Array(16),pc=new Float32Array(9),mc=new Float32Array(4);function Xi(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=dc[s];if(r===void 0&&(r=new Float32Array(s),dc[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Mt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function yt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function ur(n,e){let t=uc[e];t===void 0&&(t=new Int32Array(e),uc[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Wm(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function km(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2fv(this.addr,e),yt(t,e)}}function Xm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Mt(t,e))return;n.uniform3fv(this.addr,e),yt(t,e)}}function qm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4fv(this.addr,e),yt(t,e)}}function Zm(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),yt(t,e)}else{if(Mt(t,i))return;mc.set(i),n.uniformMatrix2fv(this.addr,!1,mc),yt(t,i)}}function Ym(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),yt(t,e)}else{if(Mt(t,i))return;pc.set(i),n.uniformMatrix3fv(this.addr,!1,pc),yt(t,i)}}function $m(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Mt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),yt(t,e)}else{if(Mt(t,i))return;fc.set(i),n.uniformMatrix4fv(this.addr,!1,fc),yt(t,i)}}function Km(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function Jm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2iv(this.addr,e),yt(t,e)}}function jm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3iv(this.addr,e),yt(t,e)}}function Qm(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4iv(this.addr,e),yt(t,e)}}function e0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function t0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Mt(t,e))return;n.uniform2uiv(this.addr,e),yt(t,e)}}function n0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Mt(t,e))return;n.uniform3uiv(this.addr,e),yt(t,e)}}function i0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Mt(t,e))return;n.uniform4uiv(this.addr,e),yt(t,e)}}function s0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?Ql:jl;t.setTexture2D(e||r,s)}function r0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||th,s)}function o0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||nh,s)}function a0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||eh,s)}function c0(n){switch(n){case 5126:return Wm;case 35664:return km;case 35665:return Xm;case 35666:return qm;case 35674:return Zm;case 35675:return Ym;case 35676:return $m;case 5124:case 35670:return Km;case 35667:case 35671:return Jm;case 35668:case 35672:return jm;case 35669:case 35673:return Qm;case 5125:return e0;case 36294:return t0;case 36295:return n0;case 36296:return i0;case 35678:case 36198:case 36298:case 36306:case 35682:return s0;case 35679:case 36299:case 36307:return r0;case 35680:case 36300:case 36308:case 36293:return o0;case 36289:case 36303:case 36311:case 36292:return a0}}function l0(n,e){n.uniform1fv(this.addr,e)}function h0(n,e){const t=Xi(e,this.size,2);n.uniform2fv(this.addr,t)}function d0(n,e){const t=Xi(e,this.size,3);n.uniform3fv(this.addr,t)}function u0(n,e){const t=Xi(e,this.size,4);n.uniform4fv(this.addr,t)}function f0(n,e){const t=Xi(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function p0(n,e){const t=Xi(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function m0(n,e){const t=Xi(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function g0(n,e){n.uniform1iv(this.addr,e)}function _0(n,e){n.uniform2iv(this.addr,e)}function x0(n,e){n.uniform3iv(this.addr,e)}function v0(n,e){n.uniform4iv(this.addr,e)}function M0(n,e){n.uniform1uiv(this.addr,e)}function y0(n,e){n.uniform2uiv(this.addr,e)}function S0(n,e){n.uniform3uiv(this.addr,e)}function b0(n,e){n.uniform4uiv(this.addr,e)}function E0(n,e,t){const i=this.cache,s=e.length,r=ur(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),yt(i,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||jl,r[o])}function w0(n,e,t){const i=this.cache,s=e.length,r=ur(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),yt(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||th,r[o])}function T0(n,e,t){const i=this.cache,s=e.length,r=ur(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),yt(i,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||nh,r[o])}function A0(n,e,t){const i=this.cache,s=e.length,r=ur(t,s);Mt(i,r)||(n.uniform1iv(this.addr,r),yt(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||eh,r[o])}function R0(n){switch(n){case 5126:return l0;case 35664:return h0;case 35665:return d0;case 35666:return u0;case 35674:return f0;case 35675:return p0;case 35676:return m0;case 5124:case 35670:return g0;case 35667:case 35671:return _0;case 35668:case 35672:return x0;case 35669:case 35673:return v0;case 5125:return M0;case 36294:return y0;case 36295:return S0;case 36296:return b0;case 35678:case 36198:case 36298:case 36306:case 35682:return E0;case 35679:case 36299:case 36307:return w0;case 35680:case 36300:case 36308:case 36293:return T0;case 36289:case 36303:case 36311:case 36292:return A0}}class C0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=c0(t.type)}}class P0{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=R0(t.type)}}class L0{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(e,t[a.id],i)}}}const Kr=/(\w+)(\])?(\[|\.)?/g;function gc(n,e){n.seq.push(e),n.map[e.id]=e}function D0(n,e,t){const i=n.name,s=i.length;for(Kr.lastIndex=0;;){const r=Kr.exec(i),o=Kr.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){gc(t,l===void 0?new C0(a,n,e):new P0(a,n,e));break}else{let h=t.map[a];h===void 0&&(h=new L0(a),gc(t,h)),t=h}}}class Zs{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);D0(r,o,this)}}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){const a=t[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&i.push(o)}return i}}function _c(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const I0=37297;let U0=0;function N0(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}function O0(n){const e=it.getPrimaries(it.workingColorSpace),t=it.getPrimaries(n);let i;switch(e===t?i="":e===Qs&&t===js?i="LinearDisplayP3ToLinearSRGB":e===js&&t===Qs&&(i="LinearSRGBToLinearDisplayP3"),n){case wn:case hr:return[i,"LinearTransferOETF"];case wt:case Fo:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function xc(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=n.getShaderInfoLog(e).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+N0(n.getShaderSource(e),o)}else return s}function F0(n,e){const t=O0(e);return`vec4 ${n}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function B0(n,e){let t;switch(e){case Nd:t="Linear";break;case Od:t="Reinhard";break;case Fd:t="OptimizedCineon";break;case Bd:t="ACESFilmic";break;case Hd:t="AgX";break;case zd:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function z0(n){return[n.extensionDerivatives||!!n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Ii).join(`
`)}function H0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Ii).join(`
`)}function G0(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function V0(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Ii(n){return n!==""}function vc(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Mc(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const W0=/^[ \t]*#include +<([\w\d./]+)>/gm;function bo(n){return n.replace(W0,X0)}const k0=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function X0(n,e){let t=We[e];if(t===void 0){const i=k0.get(e);if(i!==void 0)t=We[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return bo(t)}const q0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function yc(n){return n.replace(q0,Z0)}function Z0(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Sc(n){let e="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Y0(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===wl?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===ld?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===bn&&(e="SHADOWMAP_TYPE_VSM"),e}function $0(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Bi:case zi:e="ENVMAP_TYPE_CUBE";break;case lr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function K0(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case zi:e="ENVMAP_MODE_REFRACTION";break}return e}function J0(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Tl:e="ENVMAP_BLENDING_MULTIPLY";break;case Id:e="ENVMAP_BLENDING_MIX";break;case Ud:e="ENVMAP_BLENDING_ADD";break}return e}function j0(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function Q0(n,e,t,i){const s=n.getContext(),r=t.defines;let o=t.vertexShader,a=t.fragmentShader;const c=Y0(t),l=$0(t),d=K0(t),h=J0(t),u=j0(t),f=t.isWebGL2?"":z0(t),g=H0(t),_=G0(r),m=s.createProgram();let p,M,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(Ii).join(`
`),p.length>0&&(p+=`
`),M=[f,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(Ii).join(`
`),M.length>0&&(M+=`
`)):(p=[Sc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ii).join(`
`),M=[f,Sc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Bn?"#define TONE_MAPPING":"",t.toneMapping!==Bn?We.tonemapping_pars_fragment:"",t.toneMapping!==Bn?B0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",We.colorspace_pars_fragment,F0("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ii).join(`
`)),o=bo(o),o=vc(o,t),o=Mc(o,t),a=bo(a),a=vc(a,t),a=Mc(a,t),o=yc(o),a=yc(a),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,M=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===Ha?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ha?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+M);const y=x+p+o,T=x+M+a,E=_c(s,s.VERTEX_SHADER,y),A=_c(s,s.FRAGMENT_SHADER,T);s.attachShader(m,E),s.attachShader(m,A),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function D(B){if(n.debug.checkShaderErrors){const q=s.getProgramInfoLog(m).trim(),P=s.getShaderInfoLog(E).trim(),N=s.getShaderInfoLog(A).trim();let z=!0,K=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(z=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,E,A);else{const H=xc(s,E,"vertex"),k=xc(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+q+`
`+H+`
`+k)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(P===""||N==="")&&(K=!1);K&&(B.diagnostics={runnable:z,programLog:q,vertexShader:{log:P,prefix:p},fragmentShader:{log:N,prefix:M}})}s.deleteShader(E),s.deleteShader(A),S=new Zs(s,m),w=V0(s,m)}let S;this.getUniforms=function(){return S===void 0&&D(this),S};let w;this.getAttributes=function(){return w===void 0&&D(this),w};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(m,I0)),I},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=U0++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=E,this.fragmentShader=A,this}let eg=0;class tg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new ng(e),t.set(e,i)),i}}class ng{constructor(e){this.id=eg++,this.code=e,this.usedTimes=0}}function ig(n,e,t,i,s,r,o){const a=new zo,c=new tg,l=[],d=s.isWebGL2,h=s.logarithmicDepthBuffer,u=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return S===0?"uv":`uv${S}`}function m(S,w,I,B,q){const P=B.fog,N=q.geometry,z=S.isMeshStandardMaterial?B.environment:null,K=(S.isMeshStandardMaterial?t:e).get(S.envMap||z),H=!!K&&K.mapping===lr?K.image.height:null,k=g[S.type];S.precision!==null&&(f=s.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const J=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,j=J!==void 0?J.length:0;let ue=0;N.morphAttributes.position!==void 0&&(ue=1),N.morphAttributes.normal!==void 0&&(ue=2),N.morphAttributes.color!==void 0&&(ue=3);let X,Q,me,ae;if(k){const Ot=fn[k];X=Ot.vertexShader,Q=Ot.fragmentShader}else X=S.vertexShader,Q=S.fragmentShader,c.update(S),me=c.getVertexShaderID(S),ae=c.getFragmentShaderID(S);const ee=n.getRenderTarget(),ye=q.isInstancedMesh===!0,Te=q.isBatchedMesh===!0,ce=!!S.map,Re=!!S.matcap,L=!!K,he=!!S.aoMap,$=!!S.lightMap,oe=!!S.bumpMap,Y=!!S.normalMap,Me=!!S.displacementMap,de=!!S.emissiveMap,R=!!S.metalnessMap,b=!!S.roughnessMap,O=S.anisotropy>0,ne=S.clearcoat>0,se=S.iridescence>0,ie=S.sheen>0,Ae=S.transmission>0,ge=O&&!!S.anisotropyMap,Ee=ne&&!!S.clearcoatMap,Le=ne&&!!S.clearcoatNormalMap,He=ne&&!!S.clearcoatRoughnessMap,re=se&&!!S.iridescenceMap,Ke=se&&!!S.iridescenceThicknessMap,Ye=ie&&!!S.sheenColorMap,Fe=ie&&!!S.sheenRoughnessMap,Pe=!!S.specularMap,we=!!S.specularColorMap,Ve=!!S.specularIntensityMap,je=Ae&&!!S.transmissionMap,pt=Ae&&!!S.thicknessMap,Xe=!!S.gradientMap,fe=!!S.alphaMap,U=S.alphaTest>0,_e=!!S.alphaHash,xe=!!S.extensions,Ue=!!N.attributes.uv1,De=!!N.attributes.uv2,st=!!N.attributes.uv3;let rt=Bn;return S.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(rt=n.toneMapping),{isWebGL2:d,shaderID:k,shaderType:S.type,shaderName:S.name,vertexShader:X,fragmentShader:Q,defines:S.defines,customVertexShaderID:me,customFragmentShaderID:ae,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Te,instancing:ye,instancingColor:ye&&q.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:ee===null?n.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:wn,map:ce,matcap:Re,envMap:L,envMapMode:L&&K.mapping,envMapCubeUVHeight:H,aoMap:he,lightMap:$,bumpMap:oe,normalMap:Y,displacementMap:u&&Me,emissiveMap:de,normalMapObjectSpace:Y&&S.normalMapType===jd,normalMapTangentSpace:Y&&S.normalMapType===Ol,metalnessMap:R,roughnessMap:b,anisotropy:O,anisotropyMap:ge,clearcoat:ne,clearcoatMap:Ee,clearcoatNormalMap:Le,clearcoatRoughnessMap:He,iridescence:se,iridescenceMap:re,iridescenceThicknessMap:Ke,sheen:ie,sheenColorMap:Ye,sheenRoughnessMap:Fe,specularMap:Pe,specularColorMap:we,specularIntensityMap:Ve,transmission:Ae,transmissionMap:je,thicknessMap:pt,gradientMap:Xe,opaque:S.transparent===!1&&S.blending===Oi,alphaMap:fe,alphaTest:U,alphaHash:_e,combine:S.combine,mapUv:ce&&_(S.map.channel),aoMapUv:he&&_(S.aoMap.channel),lightMapUv:$&&_(S.lightMap.channel),bumpMapUv:oe&&_(S.bumpMap.channel),normalMapUv:Y&&_(S.normalMap.channel),displacementMapUv:Me&&_(S.displacementMap.channel),emissiveMapUv:de&&_(S.emissiveMap.channel),metalnessMapUv:R&&_(S.metalnessMap.channel),roughnessMapUv:b&&_(S.roughnessMap.channel),anisotropyMapUv:ge&&_(S.anisotropyMap.channel),clearcoatMapUv:Ee&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Le&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:He&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:re&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:Ke&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Ye&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:Fe&&_(S.sheenRoughnessMap.channel),specularMapUv:Pe&&_(S.specularMap.channel),specularColorMapUv:we&&_(S.specularColorMap.channel),specularIntensityMapUv:Ve&&_(S.specularIntensityMap.channel),transmissionMapUv:je&&_(S.transmissionMap.channel),thicknessMapUv:pt&&_(S.thicknessMap.channel),alphaMapUv:fe&&_(S.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Y||O),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:Ue,vertexUv2s:De,vertexUv3s:st,pointsUvs:q.isPoints===!0&&!!N.attributes.uv&&(ce||fe),fog:!!P,useFog:S.fog===!0,fogExp2:P&&P.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:q.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:ue,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:rt,useLegacyLights:n._useLegacyLights,decodeVideoTexture:ce&&S.map.isVideoTexture===!0&&it.getTransfer(S.map.colorSpace)===ht,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Rt,flipSided:S.side===kt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionDerivatives:xe&&S.extensions.derivatives===!0,extensionFragDepth:xe&&S.extensions.fragDepth===!0,extensionDrawBuffers:xe&&S.extensions.drawBuffers===!0,extensionShaderTextureLOD:xe&&S.extensions.shaderTextureLOD===!0,extensionClipCullDistance:xe&&S.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:d||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:d||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:d||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()}}function p(S){const w=[];if(S.shaderID?w.push(S.shaderID):(w.push(S.customVertexShaderID),w.push(S.customFragmentShaderID)),S.defines!==void 0)for(const I in S.defines)w.push(I),w.push(S.defines[I]);return S.isRawShaderMaterial===!1&&(M(w,S),x(w,S),w.push(n.outputColorSpace)),w.push(S.customProgramCacheKey),w.join()}function M(S,w){S.push(w.precision),S.push(w.outputColorSpace),S.push(w.envMapMode),S.push(w.envMapCubeUVHeight),S.push(w.mapUv),S.push(w.alphaMapUv),S.push(w.lightMapUv),S.push(w.aoMapUv),S.push(w.bumpMapUv),S.push(w.normalMapUv),S.push(w.displacementMapUv),S.push(w.emissiveMapUv),S.push(w.metalnessMapUv),S.push(w.roughnessMapUv),S.push(w.anisotropyMapUv),S.push(w.clearcoatMapUv),S.push(w.clearcoatNormalMapUv),S.push(w.clearcoatRoughnessMapUv),S.push(w.iridescenceMapUv),S.push(w.iridescenceThicknessMapUv),S.push(w.sheenColorMapUv),S.push(w.sheenRoughnessMapUv),S.push(w.specularMapUv),S.push(w.specularColorMapUv),S.push(w.specularIntensityMapUv),S.push(w.transmissionMapUv),S.push(w.thicknessMapUv),S.push(w.combine),S.push(w.fogExp2),S.push(w.sizeAttenuation),S.push(w.morphTargetsCount),S.push(w.morphAttributeCount),S.push(w.numDirLights),S.push(w.numPointLights),S.push(w.numSpotLights),S.push(w.numSpotLightMaps),S.push(w.numHemiLights),S.push(w.numRectAreaLights),S.push(w.numDirLightShadows),S.push(w.numPointLightShadows),S.push(w.numSpotLightShadows),S.push(w.numSpotLightShadowsWithMaps),S.push(w.numLightProbes),S.push(w.shadowMapType),S.push(w.toneMapping),S.push(w.numClippingPlanes),S.push(w.numClipIntersection),S.push(w.depthPacking)}function x(S,w){a.disableAll(),w.isWebGL2&&a.enable(0),w.supportsVertexTextures&&a.enable(1),w.instancing&&a.enable(2),w.instancingColor&&a.enable(3),w.matcap&&a.enable(4),w.envMap&&a.enable(5),w.normalMapObjectSpace&&a.enable(6),w.normalMapTangentSpace&&a.enable(7),w.clearcoat&&a.enable(8),w.iridescence&&a.enable(9),w.alphaTest&&a.enable(10),w.vertexColors&&a.enable(11),w.vertexAlphas&&a.enable(12),w.vertexUv1s&&a.enable(13),w.vertexUv2s&&a.enable(14),w.vertexUv3s&&a.enable(15),w.vertexTangents&&a.enable(16),w.anisotropy&&a.enable(17),w.alphaHash&&a.enable(18),w.batching&&a.enable(19),S.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.skinning&&a.enable(4),w.morphTargets&&a.enable(5),w.morphNormals&&a.enable(6),w.morphColors&&a.enable(7),w.premultipliedAlpha&&a.enable(8),w.shadowMapEnabled&&a.enable(9),w.useLegacyLights&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),S.push(a.mask)}function y(S){const w=g[S.type];let I;if(w){const B=fn[w];I=Bu.clone(B.uniforms)}else I=S.uniforms;return I}function T(S,w){let I;for(let B=0,q=l.length;B<q;B++){const P=l[B];if(P.cacheKey===w){I=P,++I.usedTimes;break}}return I===void 0&&(I=new Q0(n,w,S,r),l.push(I)),I}function E(S){if(--S.usedTimes===0){const w=l.indexOf(S);l[w]=l[l.length-1],l.pop(),S.destroy()}}function A(S){c.remove(S)}function D(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:T,releaseProgram:E,releaseShaderCache:A,programs:l,dispose:D}}function sg(){let n=new WeakMap;function e(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function t(r){n.delete(r)}function i(r,o,a){n.get(r)[o]=a}function s(){n=new WeakMap}return{get:e,remove:t,update:i,dispose:s}}function rg(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function bc(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Ec(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(h,u,f,g,_,m){let p=n[e];return p===void 0?(p={id:h.id,object:h,geometry:u,material:f,groupOrder:g,renderOrder:h.renderOrder,z:_,group:m},n[e]=p):(p.id=h.id,p.object=h,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=_,p.group=m),e++,p}function a(h,u,f,g,_,m){const p=o(h,u,f,g,_,m);f.transmission>0?i.push(p):f.transparent===!0?s.push(p):t.push(p)}function c(h,u,f,g,_,m){const p=o(h,u,f,g,_,m);f.transmission>0?i.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function l(h,u){t.length>1&&t.sort(h||rg),i.length>1&&i.sort(u||bc),s.length>1&&s.sort(u||bc)}function d(){for(let h=e,u=n.length;h<u;h++){const f=n[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:a,unshift:c,finish:d,sort:l}}function og(){let n=new WeakMap;function e(i,s){const r=n.get(i);let o;return r===void 0?(o=new Ec,n.set(i,[o])):s>=r.length?(o=new Ec,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function ag(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new v,color:new $e};break;case"SpotLight":t={position:new v,direction:new v,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new v,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new v,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new v,halfWidth:new v,halfHeight:new v};break}return n[e.id]=t,t}}}function cg(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let lg=0;function hg(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function dg(n,e){const t=new ag,i=cg(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)s.probe.push(new v);const r=new v,o=new ct,a=new ct;function c(d,h){let u=0,f=0,g=0;for(let B=0;B<9;B++)s.probe[B].set(0,0,0);let _=0,m=0,p=0,M=0,x=0,y=0,T=0,E=0,A=0,D=0,S=0;d.sort(hg);const w=h===!0?Math.PI:1;for(let B=0,q=d.length;B<q;B++){const P=d[B],N=P.color,z=P.intensity,K=P.distance,H=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)u+=N.r*z*w,f+=N.g*z*w,g+=N.b*z*w;else if(P.isLightProbe){for(let k=0;k<9;k++)s.probe[k].addScaledVector(P.sh.coefficients[k],z);S++}else if(P.isDirectionalLight){const k=t.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity*w),P.castShadow){const J=P.shadow,j=i.get(P);j.shadowBias=J.bias,j.shadowNormalBias=J.normalBias,j.shadowRadius=J.radius,j.shadowMapSize=J.mapSize,s.directionalShadow[_]=j,s.directionalShadowMap[_]=H,s.directionalShadowMatrix[_]=P.shadow.matrix,y++}s.directional[_]=k,_++}else if(P.isSpotLight){const k=t.get(P);k.position.setFromMatrixPosition(P.matrixWorld),k.color.copy(N).multiplyScalar(z*w),k.distance=K,k.coneCos=Math.cos(P.angle),k.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),k.decay=P.decay,s.spot[p]=k;const J=P.shadow;if(P.map&&(s.spotLightMap[A]=P.map,A++,J.updateMatrices(P),P.castShadow&&D++),s.spotLightMatrix[p]=J.matrix,P.castShadow){const j=i.get(P);j.shadowBias=J.bias,j.shadowNormalBias=J.normalBias,j.shadowRadius=J.radius,j.shadowMapSize=J.mapSize,s.spotShadow[p]=j,s.spotShadowMap[p]=H,E++}p++}else if(P.isRectAreaLight){const k=t.get(P);k.color.copy(N).multiplyScalar(z),k.halfWidth.set(P.width*.5,0,0),k.halfHeight.set(0,P.height*.5,0),s.rectArea[M]=k,M++}else if(P.isPointLight){const k=t.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity*w),k.distance=P.distance,k.decay=P.decay,P.castShadow){const J=P.shadow,j=i.get(P);j.shadowBias=J.bias,j.shadowNormalBias=J.normalBias,j.shadowRadius=J.radius,j.shadowMapSize=J.mapSize,j.shadowCameraNear=J.camera.near,j.shadowCameraFar=J.camera.far,s.pointShadow[m]=j,s.pointShadowMap[m]=H,s.pointShadowMatrix[m]=P.shadow.matrix,T++}s.point[m]=k,m++}else if(P.isHemisphereLight){const k=t.get(P);k.skyColor.copy(P.color).multiplyScalar(z*w),k.groundColor.copy(P.groundColor).multiplyScalar(z*w),s.hemi[x]=k,x++}}M>0&&(e.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=pe.LTC_FLOAT_1,s.rectAreaLTC2=pe.LTC_FLOAT_2):(s.rectAreaLTC1=pe.LTC_HALF_1,s.rectAreaLTC2=pe.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=pe.LTC_FLOAT_1,s.rectAreaLTC2=pe.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=pe.LTC_HALF_1,s.rectAreaLTC2=pe.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=u,s.ambient[1]=f,s.ambient[2]=g;const I=s.hash;(I.directionalLength!==_||I.pointLength!==m||I.spotLength!==p||I.rectAreaLength!==M||I.hemiLength!==x||I.numDirectionalShadows!==y||I.numPointShadows!==T||I.numSpotShadows!==E||I.numSpotMaps!==A||I.numLightProbes!==S)&&(s.directional.length=_,s.spot.length=p,s.rectArea.length=M,s.point.length=m,s.hemi.length=x,s.directionalShadow.length=y,s.directionalShadowMap.length=y,s.pointShadow.length=T,s.pointShadowMap.length=T,s.spotShadow.length=E,s.spotShadowMap.length=E,s.directionalShadowMatrix.length=y,s.pointShadowMatrix.length=T,s.spotLightMatrix.length=E+A-D,s.spotLightMap.length=A,s.numSpotLightShadowsWithMaps=D,s.numLightProbes=S,I.directionalLength=_,I.pointLength=m,I.spotLength=p,I.rectAreaLength=M,I.hemiLength=x,I.numDirectionalShadows=y,I.numPointShadows=T,I.numSpotShadows=E,I.numSpotMaps=A,I.numLightProbes=S,s.version=lg++)}function l(d,h){let u=0,f=0,g=0,_=0,m=0;const p=h.matrixWorldInverse;for(let M=0,x=d.length;M<x;M++){const y=d[M];if(y.isDirectionalLight){const T=s.directional[u];T.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(r),T.direction.transformDirection(p),u++}else if(y.isSpotLight){const T=s.spot[g];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),T.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),T.direction.sub(r),T.direction.transformDirection(p),g++}else if(y.isRectAreaLight){const T=s.rectArea[_];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),a.identity(),o.copy(y.matrixWorld),o.premultiply(p),a.extractRotation(o),T.halfWidth.set(y.width*.5,0,0),T.halfHeight.set(0,y.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),_++}else if(y.isPointLight){const T=s.point[f];T.position.setFromMatrixPosition(y.matrixWorld),T.position.applyMatrix4(p),f++}else if(y.isHemisphereLight){const T=s.hemi[m];T.direction.setFromMatrixPosition(y.matrixWorld),T.direction.transformDirection(p),m++}}}return{setup:c,setupView:l,state:s}}function wc(n,e){const t=new dg(n,e),i=[],s=[];function r(){i.length=0,s.length=0}function o(h){i.push(h)}function a(h){s.push(h)}function c(h){t.setup(i,h)}function l(h){t.setupView(i,h)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:t},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function ug(n,e){let t=new WeakMap;function i(r,o=0){const a=t.get(r);let c;return a===void 0?(c=new wc(n,e),t.set(r,[c])):o>=a.length?(c=new wc(n,e),a.push(c)):c=a[o],c}function s(){t=new WeakMap}return{get:i,dispose:s}}class fg extends Wi{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Kd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class pg extends Wi{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const mg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gg=`uniform sampler2D shadow_pass;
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
}`;function _g(n,e,t){let i=new Ho;const s=new te,r=new te,o=new dt,a=new fg({depthPacking:Jd}),c=new pg,l={},d=t.maxTextureSize,h={[Hn]:kt,[kt]:Hn,[Rt]:Rt},u=new oi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new te},radius:{value:4}},vertexShader:mg,fragmentShader:gg}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new qt;g.setAttribute("position",new hn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Se(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=wl;let p=this.type;this.render=function(E,A,D){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||E.length===0)return;const S=n.getRenderTarget(),w=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),B=n.state;B.setBlending(Fn),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const q=p!==bn&&this.type===bn,P=p===bn&&this.type!==bn;for(let N=0,z=E.length;N<z;N++){const K=E[N],H=K.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const k=H.getFrameExtents();if(s.multiply(k),r.copy(H.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/k.x),s.x=r.x*k.x,H.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/k.y),s.y=r.y*k.y,H.mapSize.y=r.y)),H.map===null||q===!0||P===!0){const j=this.type!==bn?{minFilter:Ht,magFilter:Ht}:{};H.map!==null&&H.map.dispose(),H.map=new ri(s.x,s.y,j),H.map.texture.name=K.name+".shadowMap",H.camera.updateProjectionMatrix()}n.setRenderTarget(H.map),n.clear();const J=H.getViewportCount();for(let j=0;j<J;j++){const ue=H.getViewport(j);o.set(r.x*ue.x,r.y*ue.y,r.x*ue.z,r.y*ue.w),B.viewport(o),H.updateMatrices(K,j),i=H.getFrustum(),y(A,D,H.camera,K,this.type)}H.isPointLightShadow!==!0&&this.type===bn&&M(H,D),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(S,w,I)};function M(E,A){const D=e.update(_);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,f.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new ri(s.x,s.y)),u.uniforms.shadow_pass.value=E.map.texture,u.uniforms.resolution.value=E.mapSize,u.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(A,null,D,u,_,null),f.uniforms.shadow_pass.value=E.mapPass.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(A,null,D,f,_,null)}function x(E,A,D,S){let w=null;const I=D.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(I!==void 0)w=I;else if(w=D.isPointLight===!0?c:a,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const B=w.uuid,q=A.uuid;let P=l[B];P===void 0&&(P={},l[B]=P);let N=P[q];N===void 0&&(N=w.clone(),P[q]=N,A.addEventListener("dispose",T)),w=N}if(w.visible=A.visible,w.wireframe=A.wireframe,S===bn?w.side=A.shadowSide!==null?A.shadowSide:A.side:w.side=A.shadowSide!==null?A.shadowSide:h[A.side],w.alphaMap=A.alphaMap,w.alphaTest=A.alphaTest,w.map=A.map,w.clipShadows=A.clipShadows,w.clippingPlanes=A.clippingPlanes,w.clipIntersection=A.clipIntersection,w.displacementMap=A.displacementMap,w.displacementScale=A.displacementScale,w.displacementBias=A.displacementBias,w.wireframeLinewidth=A.wireframeLinewidth,w.linewidth=A.linewidth,D.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const B=n.properties.get(w);B.light=D}return w}function y(E,A,D,S,w){if(E.visible===!1)return;if(E.layers.test(A.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&w===bn)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,E.matrixWorld);const q=e.update(E),P=E.material;if(Array.isArray(P)){const N=q.groups;for(let z=0,K=N.length;z<K;z++){const H=N[z],k=P[H.materialIndex];if(k&&k.visible){const J=x(E,k,S,w);E.onBeforeShadow(n,E,A,D,q,J,H),n.renderBufferDirect(D,null,q,J,E,H),E.onAfterShadow(n,E,A,D,q,J,H)}}}else if(P.visible){const N=x(E,P,S,w);E.onBeforeShadow(n,E,A,D,q,N,null),n.renderBufferDirect(D,null,q,N,E,null),E.onAfterShadow(n,E,A,D,q,N,null)}}const B=E.children;for(let q=0,P=B.length;q<P;q++)y(B[q],A,D,S,w)}function T(E){E.target.removeEventListener("dispose",T);for(const D in l){const S=l[D],w=E.target.uuid;w in S&&(S[w].dispose(),delete S[w])}}}function xg(n,e,t){const i=t.isWebGL2;function s(){let U=!1;const _e=new dt;let xe=null;const Ue=new dt(0,0,0,0);return{setMask:function(De){xe!==De&&!U&&(n.colorMask(De,De,De,De),xe=De)},setLocked:function(De){U=De},setClear:function(De,st,rt,St,Ot){Ot===!0&&(De*=St,st*=St,rt*=St),_e.set(De,st,rt,St),Ue.equals(_e)===!1&&(n.clearColor(De,st,rt,St),Ue.copy(_e))},reset:function(){U=!1,xe=null,Ue.set(-1,0,0,0)}}}function r(){let U=!1,_e=null,xe=null,Ue=null;return{setTest:function(De){De?Te(n.DEPTH_TEST):ce(n.DEPTH_TEST)},setMask:function(De){_e!==De&&!U&&(n.depthMask(De),_e=De)},setFunc:function(De){if(xe!==De){switch(De){case Td:n.depthFunc(n.NEVER);break;case Ad:n.depthFunc(n.ALWAYS);break;case Rd:n.depthFunc(n.LESS);break;case Ks:n.depthFunc(n.LEQUAL);break;case Cd:n.depthFunc(n.EQUAL);break;case Pd:n.depthFunc(n.GEQUAL);break;case Ld:n.depthFunc(n.GREATER);break;case Dd:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}xe=De}},setLocked:function(De){U=De},setClear:function(De){Ue!==De&&(n.clearDepth(De),Ue=De)},reset:function(){U=!1,_e=null,xe=null,Ue=null}}}function o(){let U=!1,_e=null,xe=null,Ue=null,De=null,st=null,rt=null,St=null,Ot=null;return{setTest:function(ot){U||(ot?Te(n.STENCIL_TEST):ce(n.STENCIL_TEST))},setMask:function(ot){_e!==ot&&!U&&(n.stencilMask(ot),_e=ot)},setFunc:function(ot,Ft,un){(xe!==ot||Ue!==Ft||De!==un)&&(n.stencilFunc(ot,Ft,un),xe=ot,Ue=Ft,De=un)},setOp:function(ot,Ft,un){(st!==ot||rt!==Ft||St!==un)&&(n.stencilOp(ot,Ft,un),st=ot,rt=Ft,St=un)},setLocked:function(ot){U=ot},setClear:function(ot){Ot!==ot&&(n.clearStencil(ot),Ot=ot)},reset:function(){U=!1,_e=null,xe=null,Ue=null,De=null,st=null,rt=null,St=null,Ot=null}}}const a=new s,c=new r,l=new o,d=new WeakMap,h=new WeakMap;let u={},f={},g=new WeakMap,_=[],m=null,p=!1,M=null,x=null,y=null,T=null,E=null,A=null,D=null,S=new $e(0,0,0),w=0,I=!1,B=null,q=null,P=null,N=null,z=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,k=0;const J=n.getParameter(n.VERSION);J.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(J)[1]),H=k>=1):J.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),H=k>=2);let j=null,ue={};const X=n.getParameter(n.SCISSOR_BOX),Q=n.getParameter(n.VIEWPORT),me=new dt().fromArray(X),ae=new dt().fromArray(Q);function ee(U,_e,xe,Ue){const De=new Uint8Array(4),st=n.createTexture();n.bindTexture(U,st),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let rt=0;rt<xe;rt++)i&&(U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY)?n.texImage3D(_e,0,n.RGBA,1,1,Ue,0,n.RGBA,n.UNSIGNED_BYTE,De):n.texImage2D(_e+rt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,De);return st}const ye={};ye[n.TEXTURE_2D]=ee(n.TEXTURE_2D,n.TEXTURE_2D,1),ye[n.TEXTURE_CUBE_MAP]=ee(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(ye[n.TEXTURE_2D_ARRAY]=ee(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ye[n.TEXTURE_3D]=ee(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Te(n.DEPTH_TEST),c.setFunc(Ks),de(!1),R(oa),Te(n.CULL_FACE),Y(Fn);function Te(U){u[U]!==!0&&(n.enable(U),u[U]=!0)}function ce(U){u[U]!==!1&&(n.disable(U),u[U]=!1)}function Re(U,_e){return f[U]!==_e?(n.bindFramebuffer(U,_e),f[U]=_e,i&&(U===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=_e),U===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=_e)),!0):!1}function L(U,_e){let xe=_,Ue=!1;if(U)if(xe=g.get(_e),xe===void 0&&(xe=[],g.set(_e,xe)),U.isWebGLMultipleRenderTargets){const De=U.texture;if(xe.length!==De.length||xe[0]!==n.COLOR_ATTACHMENT0){for(let st=0,rt=De.length;st<rt;st++)xe[st]=n.COLOR_ATTACHMENT0+st;xe.length=De.length,Ue=!0}}else xe[0]!==n.COLOR_ATTACHMENT0&&(xe[0]=n.COLOR_ATTACHMENT0,Ue=!0);else xe[0]!==n.BACK&&(xe[0]=n.BACK,Ue=!0);Ue&&(t.isWebGL2?n.drawBuffers(xe):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(xe))}function he(U){return m!==U?(n.useProgram(U),m=U,!0):!1}const $={[Kn]:n.FUNC_ADD,[dd]:n.FUNC_SUBTRACT,[ud]:n.FUNC_REVERSE_SUBTRACT};if(i)$[ha]=n.MIN,$[da]=n.MAX;else{const U=e.get("EXT_blend_minmax");U!==null&&($[ha]=U.MIN_EXT,$[da]=U.MAX_EXT)}const oe={[fd]:n.ZERO,[pd]:n.ONE,[md]:n.SRC_COLOR,[mo]:n.SRC_ALPHA,[yd]:n.SRC_ALPHA_SATURATE,[vd]:n.DST_COLOR,[_d]:n.DST_ALPHA,[gd]:n.ONE_MINUS_SRC_COLOR,[go]:n.ONE_MINUS_SRC_ALPHA,[Md]:n.ONE_MINUS_DST_COLOR,[xd]:n.ONE_MINUS_DST_ALPHA,[Sd]:n.CONSTANT_COLOR,[bd]:n.ONE_MINUS_CONSTANT_COLOR,[Ed]:n.CONSTANT_ALPHA,[wd]:n.ONE_MINUS_CONSTANT_ALPHA};function Y(U,_e,xe,Ue,De,st,rt,St,Ot,ot){if(U===Fn){p===!0&&(ce(n.BLEND),p=!1);return}if(p===!1&&(Te(n.BLEND),p=!0),U!==hd){if(U!==M||ot!==I){if((x!==Kn||E!==Kn)&&(n.blendEquation(n.FUNC_ADD),x=Kn,E=Kn),ot)switch(U){case Oi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case aa:n.blendFunc(n.ONE,n.ONE);break;case ca:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case la:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Oi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case aa:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case ca:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case la:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}y=null,T=null,A=null,D=null,S.set(0,0,0),w=0,M=U,I=ot}return}De=De||_e,st=st||xe,rt=rt||Ue,(_e!==x||De!==E)&&(n.blendEquationSeparate($[_e],$[De]),x=_e,E=De),(xe!==y||Ue!==T||st!==A||rt!==D)&&(n.blendFuncSeparate(oe[xe],oe[Ue],oe[st],oe[rt]),y=xe,T=Ue,A=st,D=rt),(St.equals(S)===!1||Ot!==w)&&(n.blendColor(St.r,St.g,St.b,Ot),S.copy(St),w=Ot),M=U,I=!1}function Me(U,_e){U.side===Rt?ce(n.CULL_FACE):Te(n.CULL_FACE);let xe=U.side===kt;_e&&(xe=!xe),de(xe),U.blending===Oi&&U.transparent===!1?Y(Fn):Y(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),c.setFunc(U.depthFunc),c.setTest(U.depthTest),c.setMask(U.depthWrite),a.setMask(U.colorWrite);const Ue=U.stencilWrite;l.setTest(Ue),Ue&&(l.setMask(U.stencilWriteMask),l.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),l.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),O(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Te(n.SAMPLE_ALPHA_TO_COVERAGE):ce(n.SAMPLE_ALPHA_TO_COVERAGE)}function de(U){B!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),B=U)}function R(U){U!==ad?(Te(n.CULL_FACE),U!==q&&(U===oa?n.cullFace(n.BACK):U===cd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ce(n.CULL_FACE),q=U}function b(U){U!==P&&(H&&n.lineWidth(U),P=U)}function O(U,_e,xe){U?(Te(n.POLYGON_OFFSET_FILL),(N!==_e||z!==xe)&&(n.polygonOffset(_e,xe),N=_e,z=xe)):ce(n.POLYGON_OFFSET_FILL)}function ne(U){U?Te(n.SCISSOR_TEST):ce(n.SCISSOR_TEST)}function se(U){U===void 0&&(U=n.TEXTURE0+K-1),j!==U&&(n.activeTexture(U),j=U)}function ie(U,_e,xe){xe===void 0&&(j===null?xe=n.TEXTURE0+K-1:xe=j);let Ue=ue[xe];Ue===void 0&&(Ue={type:void 0,texture:void 0},ue[xe]=Ue),(Ue.type!==U||Ue.texture!==_e)&&(j!==xe&&(n.activeTexture(xe),j=xe),n.bindTexture(U,_e||ye[U]),Ue.type=U,Ue.texture=_e)}function Ae(){const U=ue[j];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function ge(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ee(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Le(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function He(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function re(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ke(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ye(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Fe(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Pe(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function we(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ve(U){me.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),me.copy(U))}function je(U){ae.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),ae.copy(U))}function pt(U,_e){let xe=h.get(_e);xe===void 0&&(xe=new WeakMap,h.set(_e,xe));let Ue=xe.get(U);Ue===void 0&&(Ue=n.getUniformBlockIndex(_e,U.name),xe.set(U,Ue))}function Xe(U,_e){const Ue=h.get(_e).get(U);d.get(_e)!==Ue&&(n.uniformBlockBinding(_e,Ue,U.__bindingPointIndex),d.set(_e,Ue))}function fe(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},j=null,ue={},f={},g=new WeakMap,_=[],m=null,p=!1,M=null,x=null,y=null,T=null,E=null,A=null,D=null,S=new $e(0,0,0),w=0,I=!1,B=null,q=null,P=null,N=null,z=null,me.set(0,0,n.canvas.width,n.canvas.height),ae.set(0,0,n.canvas.width,n.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:Te,disable:ce,bindFramebuffer:Re,drawBuffers:L,useProgram:he,setBlending:Y,setMaterial:Me,setFlipSided:de,setCullFace:R,setLineWidth:b,setPolygonOffset:O,setScissorTest:ne,activeTexture:se,bindTexture:ie,unbindTexture:Ae,compressedTexImage2D:ge,compressedTexImage3D:Ee,texImage2D:Pe,texImage3D:we,updateUBOMapping:pt,uniformBlockBinding:Xe,texStorage2D:Ye,texStorage3D:Fe,texSubImage2D:Le,texSubImage3D:He,compressedTexSubImage2D:re,compressedTexSubImage3D:Ke,scissor:Ve,viewport:je,reset:fe}}function vg(n,e,t,i,s,r,o){const a=s.isWebGL2,c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new WeakMap;let h;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,b){return f?new OffscreenCanvas(R,b):nr("canvas")}function _(R,b,O,ne){let se=1;if((R.width>ne||R.height>ne)&&(se=ne/Math.max(R.width,R.height)),se<1||b===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){const ie=b?tr:Math.floor,Ae=ie(se*R.width),ge=ie(se*R.height);h===void 0&&(h=g(Ae,ge));const Ee=O?g(Ae,ge):h;return Ee.width=Ae,Ee.height=ge,Ee.getContext("2d").drawImage(R,0,0,Ae,ge),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+Ae+"x"+ge+")."),Ee}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function m(R){return So(R.width)&&So(R.height)}function p(R){return a?!1:R.wrapS!==cn||R.wrapT!==cn||R.minFilter!==Ht&&R.minFilter!==Qt}function M(R,b){return R.generateMipmaps&&b&&R.minFilter!==Ht&&R.minFilter!==Qt}function x(R){n.generateMipmap(R)}function y(R,b,O,ne,se=!1){if(a===!1)return b;if(R!==null){if(n[R]!==void 0)return n[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ie=b;if(b===n.RED&&(O===n.FLOAT&&(ie=n.R32F),O===n.HALF_FLOAT&&(ie=n.R16F),O===n.UNSIGNED_BYTE&&(ie=n.R8)),b===n.RED_INTEGER&&(O===n.UNSIGNED_BYTE&&(ie=n.R8UI),O===n.UNSIGNED_SHORT&&(ie=n.R16UI),O===n.UNSIGNED_INT&&(ie=n.R32UI),O===n.BYTE&&(ie=n.R8I),O===n.SHORT&&(ie=n.R16I),O===n.INT&&(ie=n.R32I)),b===n.RG&&(O===n.FLOAT&&(ie=n.RG32F),O===n.HALF_FLOAT&&(ie=n.RG16F),O===n.UNSIGNED_BYTE&&(ie=n.RG8)),b===n.RGBA){const Ae=se?Js:it.getTransfer(ne);O===n.FLOAT&&(ie=n.RGBA32F),O===n.HALF_FLOAT&&(ie=n.RGBA16F),O===n.UNSIGNED_BYTE&&(ie=Ae===ht?n.SRGB8_ALPHA8:n.RGBA8),O===n.UNSIGNED_SHORT_4_4_4_4&&(ie=n.RGBA4),O===n.UNSIGNED_SHORT_5_5_5_1&&(ie=n.RGB5_A1)}return(ie===n.R16F||ie===n.R32F||ie===n.RG16F||ie===n.RG32F||ie===n.RGBA16F||ie===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function T(R,b,O){return M(R,O)===!0||R.isFramebufferTexture&&R.minFilter!==Ht&&R.minFilter!==Qt?Math.log2(Math.max(b.width,b.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?b.mipmaps.length:1}function E(R){return R===Ht||R===ua||R===br?n.NEAREST:n.LINEAR}function A(R){const b=R.target;b.removeEventListener("dispose",A),S(b),b.isVideoTexture&&d.delete(b)}function D(R){const b=R.target;b.removeEventListener("dispose",D),I(b)}function S(R){const b=i.get(R);if(b.__webglInit===void 0)return;const O=R.source,ne=u.get(O);if(ne){const se=ne[b.__cacheKey];se.usedTimes--,se.usedTimes===0&&w(R),Object.keys(ne).length===0&&u.delete(O)}i.remove(R)}function w(R){const b=i.get(R);n.deleteTexture(b.__webglTexture);const O=R.source,ne=u.get(O);delete ne[b.__cacheKey],o.memory.textures--}function I(R){const b=R.texture,O=i.get(R),ne=i.get(b);if(ne.__webglTexture!==void 0&&(n.deleteTexture(ne.__webglTexture),o.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let se=0;se<6;se++){if(Array.isArray(O.__webglFramebuffer[se]))for(let ie=0;ie<O.__webglFramebuffer[se].length;ie++)n.deleteFramebuffer(O.__webglFramebuffer[se][ie]);else n.deleteFramebuffer(O.__webglFramebuffer[se]);O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer[se])}else{if(Array.isArray(O.__webglFramebuffer))for(let se=0;se<O.__webglFramebuffer.length;se++)n.deleteFramebuffer(O.__webglFramebuffer[se]);else n.deleteFramebuffer(O.__webglFramebuffer);if(O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer),O.__webglMultisampledFramebuffer&&n.deleteFramebuffer(O.__webglMultisampledFramebuffer),O.__webglColorRenderbuffer)for(let se=0;se<O.__webglColorRenderbuffer.length;se++)O.__webglColorRenderbuffer[se]&&n.deleteRenderbuffer(O.__webglColorRenderbuffer[se]);O.__webglDepthRenderbuffer&&n.deleteRenderbuffer(O.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let se=0,ie=b.length;se<ie;se++){const Ae=i.get(b[se]);Ae.__webglTexture&&(n.deleteTexture(Ae.__webglTexture),o.memory.textures--),i.remove(b[se])}i.remove(b),i.remove(R)}let B=0;function q(){B=0}function P(){const R=B;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),B+=1,R}function N(R){const b=[];return b.push(R.wrapS),b.push(R.wrapT),b.push(R.wrapR||0),b.push(R.magFilter),b.push(R.minFilter),b.push(R.anisotropy),b.push(R.internalFormat),b.push(R.format),b.push(R.type),b.push(R.generateMipmaps),b.push(R.premultiplyAlpha),b.push(R.flipY),b.push(R.unpackAlignment),b.push(R.colorSpace),b.join()}function z(R,b){const O=i.get(R);if(R.isVideoTexture&&Me(R),R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){const ne=R.image;if(ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{me(O,R,b);return}}t.bindTexture(n.TEXTURE_2D,O.__webglTexture,n.TEXTURE0+b)}function K(R,b){const O=i.get(R);if(R.version>0&&O.__version!==R.version){me(O,R,b);return}t.bindTexture(n.TEXTURE_2D_ARRAY,O.__webglTexture,n.TEXTURE0+b)}function H(R,b){const O=i.get(R);if(R.version>0&&O.__version!==R.version){me(O,R,b);return}t.bindTexture(n.TEXTURE_3D,O.__webglTexture,n.TEXTURE0+b)}function k(R,b){const O=i.get(R);if(R.version>0&&O.__version!==R.version){ae(O,R,b);return}t.bindTexture(n.TEXTURE_CUBE_MAP,O.__webglTexture,n.TEXTURE0+b)}const J={[vo]:n.REPEAT,[cn]:n.CLAMP_TO_EDGE,[Mo]:n.MIRRORED_REPEAT},j={[Ht]:n.NEAREST,[ua]:n.NEAREST_MIPMAP_NEAREST,[br]:n.NEAREST_MIPMAP_LINEAR,[Qt]:n.LINEAR,[Gd]:n.LINEAR_MIPMAP_NEAREST,[cs]:n.LINEAR_MIPMAP_LINEAR},ue={[Qd]:n.NEVER,[ru]:n.ALWAYS,[eu]:n.LESS,[Fl]:n.LEQUAL,[tu]:n.EQUAL,[su]:n.GEQUAL,[nu]:n.GREATER,[iu]:n.NOTEQUAL};function X(R,b,O){if(O?(n.texParameteri(R,n.TEXTURE_WRAP_S,J[b.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,J[b.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,J[b.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,j[b.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,j[b.minFilter])):(n.texParameteri(R,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(R,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(b.wrapS!==cn||b.wrapT!==cn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(R,n.TEXTURE_MAG_FILTER,E(b.magFilter)),n.texParameteri(R,n.TEXTURE_MIN_FILTER,E(b.minFilter)),b.minFilter!==Ht&&b.minFilter!==Qt&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),b.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,ue[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){const ne=e.get("EXT_texture_filter_anisotropic");if(b.magFilter===Ht||b.minFilter!==br&&b.minFilter!==cs||b.type===On&&e.has("OES_texture_float_linear")===!1||a===!1&&b.type===ls&&e.has("OES_texture_half_float_linear")===!1)return;(b.anisotropy>1||i.get(b).__currentAnisotropy)&&(n.texParameterf(R,ne.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy)}}function Q(R,b){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,b.addEventListener("dispose",A));const ne=b.source;let se=u.get(ne);se===void 0&&(se={},u.set(ne,se));const ie=N(b);if(ie!==R.__cacheKey){se[ie]===void 0&&(se[ie]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,O=!0),se[ie].usedTimes++;const Ae=se[R.__cacheKey];Ae!==void 0&&(se[R.__cacheKey].usedTimes--,Ae.usedTimes===0&&w(b)),R.__cacheKey=ie,R.__webglTexture=se[ie].texture}return O}function me(R,b,O){let ne=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(ne=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(ne=n.TEXTURE_3D);const se=Q(R,b),ie=b.source;t.bindTexture(ne,R.__webglTexture,n.TEXTURE0+O);const Ae=i.get(ie);if(ie.version!==Ae.__version||se===!0){t.activeTexture(n.TEXTURE0+O);const ge=it.getPrimaries(it.workingColorSpace),Ee=b.colorSpace===tn?null:it.getPrimaries(b.colorSpace),Le=b.colorSpace===tn||ge===Ee?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Le);const He=p(b)&&m(b.image)===!1;let re=_(b.image,He,!1,s.maxTextureSize);re=de(b,re);const Ke=m(re)||a,Ye=r.convert(b.format,b.colorSpace);let Fe=r.convert(b.type),Pe=y(b.internalFormat,Ye,Fe,b.colorSpace,b.isVideoTexture);X(ne,b,Ke);let we;const Ve=b.mipmaps,je=a&&b.isVideoTexture!==!0&&Pe!==Ul,pt=Ae.__version===void 0||se===!0,Xe=T(b,re,Ke);if(b.isDepthTexture)Pe=n.DEPTH_COMPONENT,a?b.type===On?Pe=n.DEPTH_COMPONENT32F:b.type===Nn?Pe=n.DEPTH_COMPONENT24:b.type===jn?Pe=n.DEPTH24_STENCIL8:Pe=n.DEPTH_COMPONENT16:b.type===On&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),b.format===Qn&&Pe===n.DEPTH_COMPONENT&&b.type!==Oo&&b.type!==Nn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),b.type=Nn,Fe=r.convert(b.type)),b.format===Hi&&Pe===n.DEPTH_COMPONENT&&(Pe=n.DEPTH_STENCIL,b.type!==jn&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),b.type=jn,Fe=r.convert(b.type))),pt&&(je?t.texStorage2D(n.TEXTURE_2D,1,Pe,re.width,re.height):t.texImage2D(n.TEXTURE_2D,0,Pe,re.width,re.height,0,Ye,Fe,null));else if(b.isDataTexture)if(Ve.length>0&&Ke){je&&pt&&t.texStorage2D(n.TEXTURE_2D,Xe,Pe,Ve[0].width,Ve[0].height);for(let fe=0,U=Ve.length;fe<U;fe++)we=Ve[fe],je?t.texSubImage2D(n.TEXTURE_2D,fe,0,0,we.width,we.height,Ye,Fe,we.data):t.texImage2D(n.TEXTURE_2D,fe,Pe,we.width,we.height,0,Ye,Fe,we.data);b.generateMipmaps=!1}else je?(pt&&t.texStorage2D(n.TEXTURE_2D,Xe,Pe,re.width,re.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,re.width,re.height,Ye,Fe,re.data)):t.texImage2D(n.TEXTURE_2D,0,Pe,re.width,re.height,0,Ye,Fe,re.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){je&&pt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Xe,Pe,Ve[0].width,Ve[0].height,re.depth);for(let fe=0,U=Ve.length;fe<U;fe++)we=Ve[fe],b.format!==ln?Ye!==null?je?t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,fe,0,0,0,we.width,we.height,re.depth,Ye,we.data,0,0):t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,fe,Pe,we.width,we.height,re.depth,0,we.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):je?t.texSubImage3D(n.TEXTURE_2D_ARRAY,fe,0,0,0,we.width,we.height,re.depth,Ye,Fe,we.data):t.texImage3D(n.TEXTURE_2D_ARRAY,fe,Pe,we.width,we.height,re.depth,0,Ye,Fe,we.data)}else{je&&pt&&t.texStorage2D(n.TEXTURE_2D,Xe,Pe,Ve[0].width,Ve[0].height);for(let fe=0,U=Ve.length;fe<U;fe++)we=Ve[fe],b.format!==ln?Ye!==null?je?t.compressedTexSubImage2D(n.TEXTURE_2D,fe,0,0,we.width,we.height,Ye,we.data):t.compressedTexImage2D(n.TEXTURE_2D,fe,Pe,we.width,we.height,0,we.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):je?t.texSubImage2D(n.TEXTURE_2D,fe,0,0,we.width,we.height,Ye,Fe,we.data):t.texImage2D(n.TEXTURE_2D,fe,Pe,we.width,we.height,0,Ye,Fe,we.data)}else if(b.isDataArrayTexture)je?(pt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,Xe,Pe,re.width,re.height,re.depth),t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,Ye,Fe,re.data)):t.texImage3D(n.TEXTURE_2D_ARRAY,0,Pe,re.width,re.height,re.depth,0,Ye,Fe,re.data);else if(b.isData3DTexture)je?(pt&&t.texStorage3D(n.TEXTURE_3D,Xe,Pe,re.width,re.height,re.depth),t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,Ye,Fe,re.data)):t.texImage3D(n.TEXTURE_3D,0,Pe,re.width,re.height,re.depth,0,Ye,Fe,re.data);else if(b.isFramebufferTexture){if(pt)if(je)t.texStorage2D(n.TEXTURE_2D,Xe,Pe,re.width,re.height);else{let fe=re.width,U=re.height;for(let _e=0;_e<Xe;_e++)t.texImage2D(n.TEXTURE_2D,_e,Pe,fe,U,0,Ye,Fe,null),fe>>=1,U>>=1}}else if(Ve.length>0&&Ke){je&&pt&&t.texStorage2D(n.TEXTURE_2D,Xe,Pe,Ve[0].width,Ve[0].height);for(let fe=0,U=Ve.length;fe<U;fe++)we=Ve[fe],je?t.texSubImage2D(n.TEXTURE_2D,fe,0,0,Ye,Fe,we):t.texImage2D(n.TEXTURE_2D,fe,Pe,Ye,Fe,we);b.generateMipmaps=!1}else je?(pt&&t.texStorage2D(n.TEXTURE_2D,Xe,Pe,re.width,re.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,Ye,Fe,re)):t.texImage2D(n.TEXTURE_2D,0,Pe,Ye,Fe,re);M(b,Ke)&&x(ne),Ae.__version=ie.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function ae(R,b,O){if(b.image.length!==6)return;const ne=Q(R,b),se=b.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+O);const ie=i.get(se);if(se.version!==ie.__version||ne===!0){t.activeTexture(n.TEXTURE0+O);const Ae=it.getPrimaries(it.workingColorSpace),ge=b.colorSpace===tn?null:it.getPrimaries(b.colorSpace),Ee=b.colorSpace===tn||Ae===ge?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ee);const Le=b.isCompressedTexture||b.image[0].isCompressedTexture,He=b.image[0]&&b.image[0].isDataTexture,re=[];for(let fe=0;fe<6;fe++)!Le&&!He?re[fe]=_(b.image[fe],!1,!0,s.maxCubemapSize):re[fe]=He?b.image[fe].image:b.image[fe],re[fe]=de(b,re[fe]);const Ke=re[0],Ye=m(Ke)||a,Fe=r.convert(b.format,b.colorSpace),Pe=r.convert(b.type),we=y(b.internalFormat,Fe,Pe,b.colorSpace),Ve=a&&b.isVideoTexture!==!0,je=ie.__version===void 0||ne===!0;let pt=T(b,Ke,Ye);X(n.TEXTURE_CUBE_MAP,b,Ye);let Xe;if(Le){Ve&&je&&t.texStorage2D(n.TEXTURE_CUBE_MAP,pt,we,Ke.width,Ke.height);for(let fe=0;fe<6;fe++){Xe=re[fe].mipmaps;for(let U=0;U<Xe.length;U++){const _e=Xe[U];b.format!==ln?Fe!==null?Ve?t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U,0,0,_e.width,_e.height,Fe,_e.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U,we,_e.width,_e.height,0,_e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ve?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U,0,0,_e.width,_e.height,Fe,Pe,_e.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U,we,_e.width,_e.height,0,Fe,Pe,_e.data)}}}else{Xe=b.mipmaps,Ve&&je&&(Xe.length>0&&pt++,t.texStorage2D(n.TEXTURE_CUBE_MAP,pt,we,re[0].width,re[0].height));for(let fe=0;fe<6;fe++)if(He){Ve?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,re[fe].width,re[fe].height,Fe,Pe,re[fe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,we,re[fe].width,re[fe].height,0,Fe,Pe,re[fe].data);for(let U=0;U<Xe.length;U++){const xe=Xe[U].image[fe].image;Ve?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U+1,0,0,xe.width,xe.height,Fe,Pe,xe.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U+1,we,xe.width,xe.height,0,Fe,Pe,xe.data)}}else{Ve?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,Fe,Pe,re[fe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,we,Fe,Pe,re[fe]);for(let U=0;U<Xe.length;U++){const _e=Xe[U];Ve?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U+1,0,0,Fe,Pe,_e.image[fe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+fe,U+1,we,Fe,Pe,_e.image[fe])}}}M(b,Ye)&&x(n.TEXTURE_CUBE_MAP),ie.__version=se.version,b.onUpdate&&b.onUpdate(b)}R.__version=b.version}function ee(R,b,O,ne,se,ie){const Ae=r.convert(O.format,O.colorSpace),ge=r.convert(O.type),Ee=y(O.internalFormat,Ae,ge,O.colorSpace);if(!i.get(b).__hasExternalTextures){const He=Math.max(1,b.width>>ie),re=Math.max(1,b.height>>ie);se===n.TEXTURE_3D||se===n.TEXTURE_2D_ARRAY?t.texImage3D(se,ie,Ee,He,re,b.depth,0,Ae,ge,null):t.texImage2D(se,ie,Ee,He,re,0,Ae,ge,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),Y(b)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ne,se,i.get(O).__webglTexture,0,oe(b)):(se===n.TEXTURE_2D||se>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&se<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ne,se,i.get(O).__webglTexture,ie),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ye(R,b,O){if(n.bindRenderbuffer(n.RENDERBUFFER,R),b.depthBuffer&&!b.stencilBuffer){let ne=a===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(O||Y(b)){const se=b.depthTexture;se&&se.isDepthTexture&&(se.type===On?ne=n.DEPTH_COMPONENT32F:se.type===Nn&&(ne=n.DEPTH_COMPONENT24));const ie=oe(b);Y(b)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ie,ne,b.width,b.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,ie,ne,b.width,b.height)}else n.renderbufferStorage(n.RENDERBUFFER,ne,b.width,b.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,R)}else if(b.depthBuffer&&b.stencilBuffer){const ne=oe(b);O&&Y(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,ne,n.DEPTH24_STENCIL8,b.width,b.height):Y(b)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ne,n.DEPTH24_STENCIL8,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,R)}else{const ne=b.isWebGLMultipleRenderTargets===!0?b.texture:[b.texture];for(let se=0;se<ne.length;se++){const ie=ne[se],Ae=r.convert(ie.format,ie.colorSpace),ge=r.convert(ie.type),Ee=y(ie.internalFormat,Ae,ge,ie.colorSpace),Le=oe(b);O&&Y(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Le,Ee,b.width,b.height):Y(b)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Le,Ee,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Ee,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Te(R,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(b.depthTexture).__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),z(b.depthTexture,0);const ne=i.get(b.depthTexture).__webglTexture,se=oe(b);if(b.depthTexture.format===Qn)Y(b)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0,se):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0);else if(b.depthTexture.format===Hi)Y(b)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0,se):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0);else throw new Error("Unknown depthTexture format")}function ce(R){const b=i.get(R),O=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!b.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Te(b.__webglFramebuffer,R)}else if(O){b.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[ne]),b.__webglDepthbuffer[ne]=n.createRenderbuffer(),ye(b.__webglDepthbuffer[ne],R,!1)}else t.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer=n.createRenderbuffer(),ye(b.__webglDepthbuffer,R,!1);t.bindFramebuffer(n.FRAMEBUFFER,null)}function Re(R,b,O){const ne=i.get(R);b!==void 0&&ee(ne.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),O!==void 0&&ce(R)}function L(R){const b=R.texture,O=i.get(R),ne=i.get(b);R.addEventListener("dispose",D),R.isWebGLMultipleRenderTargets!==!0&&(ne.__webglTexture===void 0&&(ne.__webglTexture=n.createTexture()),ne.__version=b.version,o.memory.textures++);const se=R.isWebGLCubeRenderTarget===!0,ie=R.isWebGLMultipleRenderTargets===!0,Ae=m(R)||a;if(se){O.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(a&&b.mipmaps&&b.mipmaps.length>0){O.__webglFramebuffer[ge]=[];for(let Ee=0;Ee<b.mipmaps.length;Ee++)O.__webglFramebuffer[ge][Ee]=n.createFramebuffer()}else O.__webglFramebuffer[ge]=n.createFramebuffer()}else{if(a&&b.mipmaps&&b.mipmaps.length>0){O.__webglFramebuffer=[];for(let ge=0;ge<b.mipmaps.length;ge++)O.__webglFramebuffer[ge]=n.createFramebuffer()}else O.__webglFramebuffer=n.createFramebuffer();if(ie)if(s.drawBuffers){const ge=R.texture;for(let Ee=0,Le=ge.length;Ee<Le;Ee++){const He=i.get(ge[Ee]);He.__webglTexture===void 0&&(He.__webglTexture=n.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&R.samples>0&&Y(R)===!1){const ge=ie?b:[b];O.__webglMultisampledFramebuffer=n.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let Ee=0;Ee<ge.length;Ee++){const Le=ge[Ee];O.__webglColorRenderbuffer[Ee]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,O.__webglColorRenderbuffer[Ee]);const He=r.convert(Le.format,Le.colorSpace),re=r.convert(Le.type),Ke=y(Le.internalFormat,He,re,Le.colorSpace,R.isXRRenderTarget===!0),Ye=oe(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ye,Ke,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ee,n.RENDERBUFFER,O.__webglColorRenderbuffer[Ee])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=n.createRenderbuffer(),ye(O.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(se){t.bindTexture(n.TEXTURE_CUBE_MAP,ne.__webglTexture),X(n.TEXTURE_CUBE_MAP,b,Ae);for(let ge=0;ge<6;ge++)if(a&&b.mipmaps&&b.mipmaps.length>0)for(let Ee=0;Ee<b.mipmaps.length;Ee++)ee(O.__webglFramebuffer[ge][Ee],R,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ee);else ee(O.__webglFramebuffer[ge],R,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);M(b,Ae)&&x(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ie){const ge=R.texture;for(let Ee=0,Le=ge.length;Ee<Le;Ee++){const He=ge[Ee],re=i.get(He);t.bindTexture(n.TEXTURE_2D,re.__webglTexture),X(n.TEXTURE_2D,He,Ae),ee(O.__webglFramebuffer,R,He,n.COLOR_ATTACHMENT0+Ee,n.TEXTURE_2D,0),M(He,Ae)&&x(n.TEXTURE_2D)}t.unbindTexture()}else{let ge=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(a?ge=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(ge,ne.__webglTexture),X(ge,b,Ae),a&&b.mipmaps&&b.mipmaps.length>0)for(let Ee=0;Ee<b.mipmaps.length;Ee++)ee(O.__webglFramebuffer[Ee],R,b,n.COLOR_ATTACHMENT0,ge,Ee);else ee(O.__webglFramebuffer,R,b,n.COLOR_ATTACHMENT0,ge,0);M(b,Ae)&&x(ge),t.unbindTexture()}R.depthBuffer&&ce(R)}function he(R){const b=m(R)||a,O=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let ne=0,se=O.length;ne<se;ne++){const ie=O[ne];if(M(ie,b)){const Ae=R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,ge=i.get(ie).__webglTexture;t.bindTexture(Ae,ge),x(Ae),t.unbindTexture()}}}function $(R){if(a&&R.samples>0&&Y(R)===!1){const b=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],O=R.width,ne=R.height;let se=n.COLOR_BUFFER_BIT;const ie=[],Ae=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=i.get(R),Ee=R.isWebGLMultipleRenderTargets===!0;if(Ee)for(let Le=0;Le<b.length;Le++)t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ge.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let Le=0;Le<b.length;Le++){ie.push(n.COLOR_ATTACHMENT0+Le),R.depthBuffer&&ie.push(Ae);const He=ge.__ignoreDepthValues!==void 0?ge.__ignoreDepthValues:!1;if(He===!1&&(R.depthBuffer&&(se|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&(se|=n.STENCIL_BUFFER_BIT)),Ee&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ge.__webglColorRenderbuffer[Le]),He===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[Ae]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[Ae])),Ee){const re=i.get(b[Le]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,re,0)}n.blitFramebuffer(0,0,O,ne,0,0,O,ne,se,n.NEAREST),l&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ie)}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),Ee)for(let Le=0;Le<b.length;Le++){t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.RENDERBUFFER,ge.__webglColorRenderbuffer[Le]);const He=i.get(b[Le]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Le,n.TEXTURE_2D,He,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ge.__webglMultisampledFramebuffer)}}function oe(R){return Math.min(s.maxSamples,R.samples)}function Y(R){const b=i.get(R);return a&&R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Me(R){const b=o.render.frame;d.get(R)!==b&&(d.set(R,b),R.update())}function de(R,b){const O=R.colorSpace,ne=R.format,se=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===yo||O!==wn&&O!==tn&&(it.getTransfer(O)===ht?a===!1?e.has("EXT_sRGB")===!0&&ne===ln?(R.format=yo,R.minFilter=Qt,R.generateMipmaps=!1):b=zl.sRGBToLinear(b):(ne!==ln||se!==zn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),b}this.allocateTextureUnit=P,this.resetTextureUnits=q,this.setTexture2D=z,this.setTexture2DArray=K,this.setTexture3D=H,this.setTextureCube=k,this.rebindTextures=Re,this.setupRenderTarget=L,this.updateRenderTargetMipmap=he,this.updateMultisampleRenderTarget=$,this.setupDepthRenderbuffer=ce,this.setupFrameBufferTexture=ee,this.useMultisampledRTT=Y}function Mg(n,e,t){const i=t.isWebGL2;function s(r,o=tn){let a;const c=it.getTransfer(o);if(r===zn)return n.UNSIGNED_BYTE;if(r===Cl)return n.UNSIGNED_SHORT_4_4_4_4;if(r===Pl)return n.UNSIGNED_SHORT_5_5_5_1;if(r===Vd)return n.BYTE;if(r===Wd)return n.SHORT;if(r===Oo)return n.UNSIGNED_SHORT;if(r===Rl)return n.INT;if(r===Nn)return n.UNSIGNED_INT;if(r===On)return n.FLOAT;if(r===ls)return i?n.HALF_FLOAT:(a=e.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===kd)return n.ALPHA;if(r===ln)return n.RGBA;if(r===Xd)return n.LUMINANCE;if(r===qd)return n.LUMINANCE_ALPHA;if(r===Qn)return n.DEPTH_COMPONENT;if(r===Hi)return n.DEPTH_STENCIL;if(r===yo)return a=e.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===Zd)return n.RED;if(r===Ll)return n.RED_INTEGER;if(r===Yd)return n.RG;if(r===Dl)return n.RG_INTEGER;if(r===Il)return n.RGBA_INTEGER;if(r===Er||r===wr||r===Tr||r===Ar)if(c===ht)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===Er)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===wr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Tr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Ar)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===Er)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===wr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Tr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Ar)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===fa||r===pa||r===ma||r===ga)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===fa)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===pa)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===ma)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===ga)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Ul)return a=e.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===_a||r===xa)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(r===_a)return c===ht?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===xa)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===va||r===Ma||r===ya||r===Sa||r===ba||r===Ea||r===wa||r===Ta||r===Aa||r===Ra||r===Ca||r===Pa||r===La||r===Da)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(r===va)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Ma)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===ya)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Sa)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===ba)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Ea)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===wa)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Ta)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===Aa)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Ra)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Ca)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Pa)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===La)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Da)return c===ht?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Rr||r===Ia||r===Ua)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(r===Rr)return c===ht?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Ia)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Ua)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===$d||r===Na||r===Oa||r===Fa)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(r===Rr)return a.COMPRESSED_RED_RGTC1_EXT;if(r===Na)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Oa)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Fa)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===jn?i?n.UNSIGNED_INT_24_8:(a=e.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class yg extends en{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class le extends Ct{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Sg={type:"move"};class Jr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new le,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new le,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new v,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new v),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new le,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new v,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new v),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(const _ of e.hand.values()){const m=t.getJointPose(_,i),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,g=.005;l.inputState.pinching&&u>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Sg)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new le;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}class bg extends Vi{constructor(e,t){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,d=null,h=null,u=null,f=null,g=null;const _=t.getContextAttributes();let m=null,p=null;const M=[],x=[],y=new te;let T=null;const E=new en;E.layers.enable(1),E.viewport=new dt;const A=new en;A.layers.enable(2),A.viewport=new dt;const D=[E,A],S=new yg;S.layers.enable(1),S.layers.enable(2);let w=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let Q=M[X];return Q===void 0&&(Q=new Jr,M[X]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(X){let Q=M[X];return Q===void 0&&(Q=new Jr,M[X]=Q),Q.getGripSpace()},this.getHand=function(X){let Q=M[X];return Q===void 0&&(Q=new Jr,M[X]=Q),Q.getHandSpace()};function B(X){const Q=x.indexOf(X.inputSource);if(Q===-1)return;const me=M[Q];me!==void 0&&(me.update(X.inputSource,X.frame,l||o),me.dispatchEvent({type:X.type,data:X.inputSource}))}function q(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",q),s.removeEventListener("inputsourceschange",P);for(let X=0;X<M.length;X++){const Q=x[X];Q!==null&&(x[X]=null,M[X].disconnect(Q))}w=null,I=null,e.setRenderTarget(m),f=null,u=null,h=null,s=null,p=null,ue.stop(),i.isPresenting=!1,e.setPixelRatio(T),e.setSize(y.width,y.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",q),s.addEventListener("inputsourceschange",P),_.xrCompatible!==!0&&await t.makeXRCompatible(),T=e.getPixelRatio(),e.getSize(y),s.renderState.layers===void 0||e.capabilities.isWebGL2===!1){const Q={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Q),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),p=new ri(f.framebufferWidth,f.framebufferHeight,{format:ln,type:zn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil})}else{let Q=null,me=null,ae=null;_.depth&&(ae=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Q=_.stencil?Hi:Qn,me=_.stencil?jn:Nn);const ee={colorFormat:t.RGBA8,depthFormat:ae,scaleFactor:r};h=new XRWebGLBinding(s,t),u=h.createProjectionLayer(ee),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),p=new ri(u.textureWidth,u.textureHeight,{format:ln,type:zn,depthTexture:new Jl(u.textureWidth,u.textureHeight,me,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0});const ye=e.properties.get(p);ye.__ignoreDepthValues=u.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ue.setContext(s),ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function P(X){for(let Q=0;Q<X.removed.length;Q++){const me=X.removed[Q],ae=x.indexOf(me);ae>=0&&(x[ae]=null,M[ae].disconnect(me))}for(let Q=0;Q<X.added.length;Q++){const me=X.added[Q];let ae=x.indexOf(me);if(ae===-1){for(let ye=0;ye<M.length;ye++)if(ye>=x.length){x.push(me),ae=ye;break}else if(x[ye]===null){x[ye]=me,ae=ye;break}if(ae===-1)break}const ee=M[ae];ee&&ee.connect(me)}}const N=new v,z=new v;function K(X,Q,me){N.setFromMatrixPosition(Q.matrixWorld),z.setFromMatrixPosition(me.matrixWorld);const ae=N.distanceTo(z),ee=Q.projectionMatrix.elements,ye=me.projectionMatrix.elements,Te=ee[14]/(ee[10]-1),ce=ee[14]/(ee[10]+1),Re=(ee[9]+1)/ee[5],L=(ee[9]-1)/ee[5],he=(ee[8]-1)/ee[0],$=(ye[8]+1)/ye[0],oe=Te*he,Y=Te*$,Me=ae/(-he+$),de=Me*-he;Q.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(de),X.translateZ(Me),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert();const R=Te+Me,b=ce+Me,O=oe-de,ne=Y+(ae-de),se=Re*ce/b*R,ie=L*ce/b*R;X.projectionMatrix.makePerspective(O,ne,se,ie,R,b),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}function H(X,Q){Q===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(Q.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;S.near=A.near=E.near=X.near,S.far=A.far=E.far=X.far,(w!==S.near||I!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),w=S.near,I=S.far);const Q=X.parent,me=S.cameras;H(S,Q);for(let ae=0;ae<me.length;ae++)H(me[ae],Q);me.length===2?K(S,E,A):S.projectionMatrix.copy(E.projectionMatrix),k(X,S,Q)};function k(X,Q,me){me===null?X.matrix.copy(Q.matrixWorld):(X.matrix.copy(me.matrixWorld),X.matrix.invert(),X.matrix.multiply(Q.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(Q.projectionMatrix),X.projectionMatrixInverse.copy(Q.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=hs*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(X){c=X,u!==null&&(u.fixedFoveation=X),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=X)};let J=null;function j(X,Q){if(d=Q.getViewerPose(l||o),g=Q,d!==null){const me=d.views;f!==null&&(e.setRenderTargetFramebuffer(p,f.framebuffer),e.setRenderTarget(p));let ae=!1;me.length!==S.cameras.length&&(S.cameras.length=0,ae=!0);for(let ee=0;ee<me.length;ee++){const ye=me[ee];let Te=null;if(f!==null)Te=f.getViewport(ye);else{const Re=h.getViewSubImage(u,ye);Te=Re.viewport,ee===0&&(e.setRenderTargetTextures(p,Re.colorTexture,u.ignoreDepthValues?void 0:Re.depthStencilTexture),e.setRenderTarget(p))}let ce=D[ee];ce===void 0&&(ce=new en,ce.layers.enable(ee),ce.viewport=new dt,D[ee]=ce),ce.matrix.fromArray(ye.transform.matrix),ce.matrix.decompose(ce.position,ce.quaternion,ce.scale),ce.projectionMatrix.fromArray(ye.projectionMatrix),ce.projectionMatrixInverse.copy(ce.projectionMatrix).invert(),ce.viewport.set(Te.x,Te.y,Te.width,Te.height),ee===0&&(S.matrix.copy(ce.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),ae===!0&&S.cameras.push(ce)}}for(let me=0;me<M.length;me++){const ae=x[me],ee=M[me];ae!==null&&ee!==void 0&&ee.update(ae,Q,l||o)}J&&J(X,Q),Q.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Q}),g=null}const ue=new $l;ue.setAnimationLoop(j),this.setAnimationLoop=function(X){J=X},this.dispose=function(){}}}function Eg(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,ql(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,M,x,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),d(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,M,x):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===kt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===kt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const M=e.get(p).envMap;if(M&&(m.envMap.value=M,m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;const x=n._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*x,t(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,M,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*M,m.scale.value=x*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function d(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),e.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,M){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===kt&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const M=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function wg(n,e,t,i){let s={},r={},o=[];const a=t.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(M,x){const y=x.program;i.uniformBlockBinding(M,y)}function l(M,x){let y=s[M.id];y===void 0&&(g(M),y=d(M),s[M.id]=y,M.addEventListener("dispose",m));const T=x.program;i.updateUBOMapping(M,T);const E=e.render.frame;r[M.id]!==E&&(u(M),r[M.id]=E)}function d(M){const x=h();M.__bindingPointIndex=x;const y=n.createBuffer(),T=M.__size,E=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,y),n.bufferData(n.UNIFORM_BUFFER,T,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,y),y}function h(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){const x=s[M.id],y=M.uniforms,T=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let E=0,A=y.length;E<A;E++){const D=Array.isArray(y[E])?y[E]:[y[E]];for(let S=0,w=D.length;S<w;S++){const I=D[S];if(f(I,E,S,T)===!0){const B=I.__offset,q=Array.isArray(I.value)?I.value:[I.value];let P=0;for(let N=0;N<q.length;N++){const z=q[N],K=_(z);typeof z=="number"||typeof z=="boolean"?(I.__data[0]=z,n.bufferSubData(n.UNIFORM_BUFFER,B+P,I.__data)):z.isMatrix3?(I.__data[0]=z.elements[0],I.__data[1]=z.elements[1],I.__data[2]=z.elements[2],I.__data[3]=0,I.__data[4]=z.elements[3],I.__data[5]=z.elements[4],I.__data[6]=z.elements[5],I.__data[7]=0,I.__data[8]=z.elements[6],I.__data[9]=z.elements[7],I.__data[10]=z.elements[8],I.__data[11]=0):(z.toArray(I.__data,P),P+=K.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,B,I.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(M,x,y,T){const E=M.value,A=x+"_"+y;if(T[A]===void 0)return typeof E=="number"||typeof E=="boolean"?T[A]=E:T[A]=E.clone(),!0;{const D=T[A];if(typeof E=="number"||typeof E=="boolean"){if(D!==E)return T[A]=E,!0}else if(D.equals(E)===!1)return D.copy(E),!0}return!1}function g(M){const x=M.uniforms;let y=0;const T=16;for(let A=0,D=x.length;A<D;A++){const S=Array.isArray(x[A])?x[A]:[x[A]];for(let w=0,I=S.length;w<I;w++){const B=S[w],q=Array.isArray(B.value)?B.value:[B.value];for(let P=0,N=q.length;P<N;P++){const z=q[P],K=_(z),H=y%T;H!==0&&T-H<K.boundary&&(y+=T-H),B.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=y,y+=K.storage}}}const E=y%T;return E>0&&(y+=T-E),M.__size=y,M.__cache={},this}function _(M){const x={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(x.boundary=4,x.storage=4):M.isVector2?(x.boundary=8,x.storage=8):M.isVector3||M.isColor?(x.boundary=16,x.storage=12):M.isVector4?(x.boundary=16,x.storage=16):M.isMatrix3?(x.boundary=48,x.storage=48):M.isMatrix4?(x.boundary=64,x.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),x}function m(M){const x=M.target;x.removeEventListener("dispose",m);const y=o.indexOf(x.__bindingPointIndex);o.splice(y,1),n.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(const M in s)n.deleteBuffer(s[M]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}class Tg{constructor(e={}){const{canvas:t=Mu(),context:i=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1}=e;this.isWebGLRenderer=!0;let u;i!==null?u=i.getContextAttributes().alpha:u=o;const f=new Uint32Array(4),g=new Int32Array(4);let _=null,m=null;const p=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=wt,this._useLegacyLights=!1,this.toneMapping=Bn,this.toneMappingExposure=1;const x=this;let y=!1,T=0,E=0,A=null,D=-1,S=null;const w=new dt,I=new dt;let B=null;const q=new $e(0);let P=0,N=t.width,z=t.height,K=1,H=null,k=null;const J=new dt(0,0,N,z),j=new dt(0,0,N,z);let ue=!1;const X=new Ho;let Q=!1,me=!1,ae=null;const ee=new ct,ye=new te,Te=new v,ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Re(){return A===null?K:1}let L=i;function he(C,F){for(let V=0;V<C.length;V++){const W=C[V],G=t.getContext(W,F);if(G!==null)return G}return null}try{const C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${No}`),t.addEventListener("webglcontextlost",fe,!1),t.addEventListener("webglcontextrestored",U,!1),t.addEventListener("webglcontextcreationerror",_e,!1),L===null){const F=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&F.shift(),L=he(F,C),L===null)throw he(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&L instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),L.getShaderPrecisionFormat===void 0&&(L.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let $,oe,Y,Me,de,R,b,O,ne,se,ie,Ae,ge,Ee,Le,He,re,Ke,Ye,Fe,Pe,we,Ve,je;function pt(){$=new Nm(L),oe=new Cm(L,$,e),$.init(oe),we=new Mg(L,$,oe),Y=new xg(L,$,oe),Me=new Bm(L),de=new sg,R=new vg(L,$,Y,de,oe,we,Me),b=new Lm(x),O=new Um(x),ne=new Xu(L,oe),Ve=new Am(L,$,ne,oe),se=new Om(L,ne,Me,Ve),ie=new Vm(L,se,ne,Me),Ye=new Gm(L,oe,R),He=new Pm(de),Ae=new ig(x,b,O,$,oe,Ve,He),ge=new Eg(x,de),Ee=new og,Le=new ug($,oe),Ke=new Tm(x,b,O,Y,ie,u,c),re=new _g(x,ie,oe),je=new wg(L,Me,oe,Y),Fe=new Rm(L,$,Me,oe),Pe=new Fm(L,$,Me,oe),Me.programs=Ae.programs,x.capabilities=oe,x.extensions=$,x.properties=de,x.renderLists=Ee,x.shadowMap=re,x.state=Y,x.info=Me}pt();const Xe=new bg(x,L);this.xr=Xe,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){const C=$.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){const C=$.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(C){C!==void 0&&(K=C,this.setSize(N,z,!1))},this.getSize=function(C){return C.set(N,z)},this.setSize=function(C,F,V=!0){if(Xe.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=C,z=F,t.width=Math.floor(C*K),t.height=Math.floor(F*K),V===!0&&(t.style.width=C+"px",t.style.height=F+"px"),this.setViewport(0,0,C,F)},this.getDrawingBufferSize=function(C){return C.set(N*K,z*K).floor()},this.setDrawingBufferSize=function(C,F,V){N=C,z=F,K=V,t.width=Math.floor(C*V),t.height=Math.floor(F*V),this.setViewport(0,0,C,F)},this.getCurrentViewport=function(C){return C.copy(w)},this.getViewport=function(C){return C.copy(J)},this.setViewport=function(C,F,V,W){C.isVector4?J.set(C.x,C.y,C.z,C.w):J.set(C,F,V,W),Y.viewport(w.copy(J).multiplyScalar(K).floor())},this.getScissor=function(C){return C.copy(j)},this.setScissor=function(C,F,V,W){C.isVector4?j.set(C.x,C.y,C.z,C.w):j.set(C,F,V,W),Y.scissor(I.copy(j).multiplyScalar(K).floor())},this.getScissorTest=function(){return ue},this.setScissorTest=function(C){Y.setScissorTest(ue=C)},this.setOpaqueSort=function(C){H=C},this.setTransparentSort=function(C){k=C},this.getClearColor=function(C){return C.copy(Ke.getClearColor())},this.setClearColor=function(){Ke.setClearColor.apply(Ke,arguments)},this.getClearAlpha=function(){return Ke.getClearAlpha()},this.setClearAlpha=function(){Ke.setClearAlpha.apply(Ke,arguments)},this.clear=function(C=!0,F=!0,V=!0){let W=0;if(C){let G=!1;if(A!==null){const ve=A.texture.format;G=ve===Il||ve===Dl||ve===Ll}if(G){const ve=A.texture.type,Ce=ve===zn||ve===Nn||ve===Oo||ve===jn||ve===Cl||ve===Pl,Ie=Ke.getClearColor(),Oe=Ke.getClearAlpha(),ke=Ie.r,Be=Ie.g,Ge=Ie.b;Ce?(f[0]=ke,f[1]=Be,f[2]=Ge,f[3]=Oe,L.clearBufferuiv(L.COLOR,0,f)):(g[0]=ke,g[1]=Be,g[2]=Ge,g[3]=Oe,L.clearBufferiv(L.COLOR,0,g))}else W|=L.COLOR_BUFFER_BIT}F&&(W|=L.DEPTH_BUFFER_BIT),V&&(W|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",fe,!1),t.removeEventListener("webglcontextrestored",U,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),Ee.dispose(),Le.dispose(),de.dispose(),b.dispose(),O.dispose(),ie.dispose(),Ve.dispose(),je.dispose(),Ae.dispose(),Xe.dispose(),Xe.removeEventListener("sessionstart",Ot),Xe.removeEventListener("sessionend",ot),ae&&(ae.dispose(),ae=null),Ft.stop()};function fe(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function U(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;const C=Me.autoReset,F=re.enabled,V=re.autoUpdate,W=re.needsUpdate,G=re.type;pt(),Me.autoReset=C,re.enabled=F,re.autoUpdate=V,re.needsUpdate=W,re.type=G}function _e(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function xe(C){const F=C.target;F.removeEventListener("dispose",xe),Ue(F)}function Ue(C){De(C),de.remove(C)}function De(C){const F=de.get(C).programs;F!==void 0&&(F.forEach(function(V){Ae.releaseProgram(V)}),C.isShaderMaterial&&Ae.releaseShaderCache(C))}this.renderBufferDirect=function(C,F,V,W,G,ve){F===null&&(F=ce);const Ce=G.isMesh&&G.matrixWorld.determinant()<0,Ie=Ph(C,F,V,W,G);Y.setMaterial(W,Ce);let Oe=V.index,ke=1;if(W.wireframe===!0){if(Oe=se.getWireframeAttribute(V),Oe===void 0)return;ke=2}const Be=V.drawRange,Ge=V.attributes.position;let gt=Be.start*ke,Zt=(Be.start+Be.count)*ke;ve!==null&&(gt=Math.max(gt,ve.start*ke),Zt=Math.min(Zt,(ve.start+ve.count)*ke)),Oe!==null?(gt=Math.max(gt,0),Zt=Math.min(Zt,Oe.count)):Ge!=null&&(gt=Math.max(gt,0),Zt=Math.min(Zt,Ge.count));const bt=Zt-gt;if(bt<0||bt===1/0)return;Ve.setup(G,W,Ie,V,Oe);let _n,ut=Fe;if(Oe!==null&&(_n=ne.get(Oe),ut=Pe,ut.setIndex(_n)),G.isMesh)W.wireframe===!0?(Y.setLineWidth(W.wireframeLinewidth*Re()),ut.setMode(L.LINES)):ut.setMode(L.TRIANGLES);else if(G.isLine){let qe=W.linewidth;qe===void 0&&(qe=1),Y.setLineWidth(qe*Re()),G.isLineSegments?ut.setMode(L.LINES):G.isLineLoop?ut.setMode(L.LINE_LOOP):ut.setMode(L.LINE_STRIP)}else G.isPoints?ut.setMode(L.POINTS):G.isSprite&&ut.setMode(L.TRIANGLES);if(G.isBatchedMesh)ut.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else if(G.isInstancedMesh)ut.renderInstances(gt,bt,G.count);else if(V.isInstancedBufferGeometry){const qe=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,vr=Math.min(V.instanceCount,qe);ut.renderInstances(gt,bt,vr)}else ut.render(gt,bt)};function st(C,F,V){C.transparent===!0&&C.side===Rt&&C.forceSinglePass===!1?(C.side=kt,C.needsUpdate=!0,vs(C,F,V),C.side=Hn,C.needsUpdate=!0,vs(C,F,V),C.side=Rt):vs(C,F,V)}this.compile=function(C,F,V=null){V===null&&(V=C),m=Le.get(V),m.init(),M.push(m),V.traverseVisible(function(G){G.isLight&&G.layers.test(F.layers)&&(m.pushLight(G),G.castShadow&&m.pushShadow(G))}),C!==V&&C.traverseVisible(function(G){G.isLight&&G.layers.test(F.layers)&&(m.pushLight(G),G.castShadow&&m.pushShadow(G))}),m.setupLights(x._useLegacyLights);const W=new Set;return C.traverse(function(G){const ve=G.material;if(ve)if(Array.isArray(ve))for(let Ce=0;Ce<ve.length;Ce++){const Ie=ve[Ce];st(Ie,V,G),W.add(Ie)}else st(ve,V,G),W.add(ve)}),M.pop(),m=null,W},this.compileAsync=function(C,F,V=null){const W=this.compile(C,F,V);return new Promise(G=>{function ve(){if(W.forEach(function(Ce){de.get(Ce).currentProgram.isReady()&&W.delete(Ce)}),W.size===0){G(C);return}setTimeout(ve,10)}$.get("KHR_parallel_shader_compile")!==null?ve():setTimeout(ve,10)})};let rt=null;function St(C){rt&&rt(C)}function Ot(){Ft.stop()}function ot(){Ft.start()}const Ft=new $l;Ft.setAnimationLoop(St),typeof self<"u"&&Ft.setContext(self),this.setAnimationLoop=function(C){rt=C,Xe.setAnimationLoop(C),C===null?Ft.stop():Ft.start()},Xe.addEventListener("sessionstart",Ot),Xe.addEventListener("sessionend",ot),this.render=function(C,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),Xe.enabled===!0&&Xe.isPresenting===!0&&(Xe.cameraAutoUpdate===!0&&Xe.updateCamera(F),F=Xe.getCamera()),C.isScene===!0&&C.onBeforeRender(x,C,F,A),m=Le.get(C,M.length),m.init(),M.push(m),ee.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),X.setFromProjectionMatrix(ee),me=this.localClippingEnabled,Q=He.init(this.clippingPlanes,me),_=Ee.get(C,p.length),_.init(),p.push(_),un(C,F,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(H,k),this.info.render.frame++,Q===!0&&He.beginShadows();const V=m.state.shadowsArray;if(re.render(V,C,F),Q===!0&&He.endShadows(),this.info.autoReset===!0&&this.info.reset(),Ke.render(_,C),m.setupLights(x._useLegacyLights),F.isArrayCamera){const W=F.cameras;for(let G=0,ve=W.length;G<ve;G++){const Ce=W[G];Qo(_,C,Ce,Ce.viewport)}}else Qo(_,C,F);A!==null&&(R.updateMultisampleRenderTarget(A),R.updateRenderTargetMipmap(A)),C.isScene===!0&&C.onAfterRender(x,C,F),Ve.resetDefaultState(),D=-1,S=null,M.pop(),M.length>0?m=M[M.length-1]:m=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function un(C,F,V,W){if(C.visible===!1)return;if(C.layers.test(F.layers)){if(C.isGroup)V=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(F);else if(C.isLight)m.pushLight(C),C.castShadow&&m.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||X.intersectsSprite(C)){W&&Te.setFromMatrixPosition(C.matrixWorld).applyMatrix4(ee);const Ce=ie.update(C),Ie=C.material;Ie.visible&&_.push(C,Ce,Ie,V,Te.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||X.intersectsObject(C))){const Ce=ie.update(C),Ie=C.material;if(W&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),Te.copy(C.boundingSphere.center)):(Ce.boundingSphere===null&&Ce.computeBoundingSphere(),Te.copy(Ce.boundingSphere.center)),Te.applyMatrix4(C.matrixWorld).applyMatrix4(ee)),Array.isArray(Ie)){const Oe=Ce.groups;for(let ke=0,Be=Oe.length;ke<Be;ke++){const Ge=Oe[ke],gt=Ie[Ge.materialIndex];gt&&gt.visible&&_.push(C,Ce,gt,V,Te.z,Ge)}}else Ie.visible&&_.push(C,Ce,Ie,V,Te.z,null)}}const ve=C.children;for(let Ce=0,Ie=ve.length;Ce<Ie;Ce++)un(ve[Ce],F,V,W)}function Qo(C,F,V,W){const G=C.opaque,ve=C.transmissive,Ce=C.transparent;m.setupLightsView(V),Q===!0&&He.setGlobalState(x.clippingPlanes,V),ve.length>0&&Ch(G,ve,F,V),W&&Y.viewport(w.copy(W)),G.length>0&&xs(G,F,V),ve.length>0&&xs(ve,F,V),Ce.length>0&&xs(Ce,F,V),Y.buffers.depth.setTest(!0),Y.buffers.depth.setMask(!0),Y.buffers.color.setMask(!0),Y.setPolygonOffset(!1)}function Ch(C,F,V,W){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;const ve=oe.isWebGL2;ae===null&&(ae=new ri(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")?ls:zn,minFilter:cs,samples:ve?4:0})),x.getDrawingBufferSize(ye),ve?ae.setSize(ye.x,ye.y):ae.setSize(tr(ye.x),tr(ye.y));const Ce=x.getRenderTarget();x.setRenderTarget(ae),x.getClearColor(q),P=x.getClearAlpha(),P<1&&x.setClearColor(16777215,.5),x.clear();const Ie=x.toneMapping;x.toneMapping=Bn,xs(C,V,W),R.updateMultisampleRenderTarget(ae),R.updateRenderTargetMipmap(ae);let Oe=!1;for(let ke=0,Be=F.length;ke<Be;ke++){const Ge=F[ke],gt=Ge.object,Zt=Ge.geometry,bt=Ge.material,_n=Ge.group;if(bt.side===Rt&&gt.layers.test(W.layers)){const ut=bt.side;bt.side=kt,bt.needsUpdate=!0,ea(gt,V,W,Zt,bt,_n),bt.side=ut,bt.needsUpdate=!0,Oe=!0}}Oe===!0&&(R.updateMultisampleRenderTarget(ae),R.updateRenderTargetMipmap(ae)),x.setRenderTarget(Ce),x.setClearColor(q,P),x.toneMapping=Ie}function xs(C,F,V){const W=F.isScene===!0?F.overrideMaterial:null;for(let G=0,ve=C.length;G<ve;G++){const Ce=C[G],Ie=Ce.object,Oe=Ce.geometry,ke=W===null?Ce.material:W,Be=Ce.group;Ie.layers.test(V.layers)&&ea(Ie,F,V,Oe,ke,Be)}}function ea(C,F,V,W,G,ve){C.onBeforeRender(x,F,V,W,G,ve),C.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),G.onBeforeRender(x,F,V,W,C,ve),G.transparent===!0&&G.side===Rt&&G.forceSinglePass===!1?(G.side=kt,G.needsUpdate=!0,x.renderBufferDirect(V,F,W,G,C,ve),G.side=Hn,G.needsUpdate=!0,x.renderBufferDirect(V,F,W,G,C,ve),G.side=Rt):x.renderBufferDirect(V,F,W,G,C,ve),C.onAfterRender(x,F,V,W,G,ve)}function vs(C,F,V){F.isScene!==!0&&(F=ce);const W=de.get(C),G=m.state.lights,ve=m.state.shadowsArray,Ce=G.state.version,Ie=Ae.getParameters(C,G.state,ve,F,V),Oe=Ae.getProgramCacheKey(Ie);let ke=W.programs;W.environment=C.isMeshStandardMaterial?F.environment:null,W.fog=F.fog,W.envMap=(C.isMeshStandardMaterial?O:b).get(C.envMap||W.environment),ke===void 0&&(C.addEventListener("dispose",xe),ke=new Map,W.programs=ke);let Be=ke.get(Oe);if(Be!==void 0){if(W.currentProgram===Be&&W.lightsStateVersion===Ce)return na(C,Ie),Be}else Ie.uniforms=Ae.getUniforms(C),C.onBuild(V,Ie,x),C.onBeforeCompile(Ie,x),Be=Ae.acquireProgram(Ie,Oe),ke.set(Oe,Be),W.uniforms=Ie.uniforms;const Ge=W.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Ge.clippingPlanes=He.uniform),na(C,Ie),W.needsLights=Dh(C),W.lightsStateVersion=Ce,W.needsLights&&(Ge.ambientLightColor.value=G.state.ambient,Ge.lightProbe.value=G.state.probe,Ge.directionalLights.value=G.state.directional,Ge.directionalLightShadows.value=G.state.directionalShadow,Ge.spotLights.value=G.state.spot,Ge.spotLightShadows.value=G.state.spotShadow,Ge.rectAreaLights.value=G.state.rectArea,Ge.ltc_1.value=G.state.rectAreaLTC1,Ge.ltc_2.value=G.state.rectAreaLTC2,Ge.pointLights.value=G.state.point,Ge.pointLightShadows.value=G.state.pointShadow,Ge.hemisphereLights.value=G.state.hemi,Ge.directionalShadowMap.value=G.state.directionalShadowMap,Ge.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Ge.spotShadowMap.value=G.state.spotShadowMap,Ge.spotLightMatrix.value=G.state.spotLightMatrix,Ge.spotLightMap.value=G.state.spotLightMap,Ge.pointShadowMap.value=G.state.pointShadowMap,Ge.pointShadowMatrix.value=G.state.pointShadowMatrix),W.currentProgram=Be,W.uniformsList=null,Be}function ta(C){if(C.uniformsList===null){const F=C.currentProgram.getUniforms();C.uniformsList=Zs.seqWithValue(F.seq,C.uniforms)}return C.uniformsList}function na(C,F){const V=de.get(C);V.outputColorSpace=F.outputColorSpace,V.batching=F.batching,V.instancing=F.instancing,V.instancingColor=F.instancingColor,V.skinning=F.skinning,V.morphTargets=F.morphTargets,V.morphNormals=F.morphNormals,V.morphColors=F.morphColors,V.morphTargetsCount=F.morphTargetsCount,V.numClippingPlanes=F.numClippingPlanes,V.numIntersection=F.numClipIntersection,V.vertexAlphas=F.vertexAlphas,V.vertexTangents=F.vertexTangents,V.toneMapping=F.toneMapping}function Ph(C,F,V,W,G){F.isScene!==!0&&(F=ce),R.resetTextureUnits();const ve=F.fog,Ce=W.isMeshStandardMaterial?F.environment:null,Ie=A===null?x.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:wn,Oe=(W.isMeshStandardMaterial?O:b).get(W.envMap||Ce),ke=W.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Be=!!V.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ge=!!V.morphAttributes.position,gt=!!V.morphAttributes.normal,Zt=!!V.morphAttributes.color;let bt=Bn;W.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(bt=x.toneMapping);const _n=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,ut=_n!==void 0?_n.length:0,qe=de.get(W),vr=m.state.lights;if(Q===!0&&(me===!0||C!==S)){const Jt=C===S&&W.id===D;He.setState(W,C,Jt)}let mt=!1;W.version===qe.__version?(qe.needsLights&&qe.lightsStateVersion!==vr.state.version||qe.outputColorSpace!==Ie||G.isBatchedMesh&&qe.batching===!1||!G.isBatchedMesh&&qe.batching===!0||G.isInstancedMesh&&qe.instancing===!1||!G.isInstancedMesh&&qe.instancing===!0||G.isSkinnedMesh&&qe.skinning===!1||!G.isSkinnedMesh&&qe.skinning===!0||G.isInstancedMesh&&qe.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&qe.instancingColor===!1&&G.instanceColor!==null||qe.envMap!==Oe||W.fog===!0&&qe.fog!==ve||qe.numClippingPlanes!==void 0&&(qe.numClippingPlanes!==He.numPlanes||qe.numIntersection!==He.numIntersection)||qe.vertexAlphas!==ke||qe.vertexTangents!==Be||qe.morphTargets!==Ge||qe.morphNormals!==gt||qe.morphColors!==Zt||qe.toneMapping!==bt||oe.isWebGL2===!0&&qe.morphTargetsCount!==ut)&&(mt=!0):(mt=!0,qe.__version=W.version);let Vn=qe.currentProgram;mt===!0&&(Vn=vs(W,F,G));let ia=!1,Zi=!1,Mr=!1;const Lt=Vn.getUniforms(),Wn=qe.uniforms;if(Y.useProgram(Vn.program)&&(ia=!0,Zi=!0,Mr=!0),W.id!==D&&(D=W.id,Zi=!0),ia||S!==C){Lt.setValue(L,"projectionMatrix",C.projectionMatrix),Lt.setValue(L,"viewMatrix",C.matrixWorldInverse);const Jt=Lt.map.cameraPosition;Jt!==void 0&&Jt.setValue(L,Te.setFromMatrixPosition(C.matrixWorld)),oe.logarithmicDepthBuffer&&Lt.setValue(L,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Lt.setValue(L,"isOrthographic",C.isOrthographicCamera===!0),S!==C&&(S=C,Zi=!0,Mr=!0)}if(G.isSkinnedMesh){Lt.setOptional(L,G,"bindMatrix"),Lt.setOptional(L,G,"bindMatrixInverse");const Jt=G.skeleton;Jt&&(oe.floatVertexTextures?(Jt.boneTexture===null&&Jt.computeBoneTexture(),Lt.setValue(L,"boneTexture",Jt.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}G.isBatchedMesh&&(Lt.setOptional(L,G,"batchingTexture"),Lt.setValue(L,"batchingTexture",G._matricesTexture,R));const yr=V.morphAttributes;if((yr.position!==void 0||yr.normal!==void 0||yr.color!==void 0&&oe.isWebGL2===!0)&&Ye.update(G,V,Vn),(Zi||qe.receiveShadow!==G.receiveShadow)&&(qe.receiveShadow=G.receiveShadow,Lt.setValue(L,"receiveShadow",G.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(Wn.envMap.value=Oe,Wn.flipEnvMap.value=Oe.isCubeTexture&&Oe.isRenderTargetTexture===!1?-1:1),Zi&&(Lt.setValue(L,"toneMappingExposure",x.toneMappingExposure),qe.needsLights&&Lh(Wn,Mr),ve&&W.fog===!0&&ge.refreshFogUniforms(Wn,ve),ge.refreshMaterialUniforms(Wn,W,K,z,ae),Zs.upload(L,ta(qe),Wn,R)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Zs.upload(L,ta(qe),Wn,R),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Lt.setValue(L,"center",G.center),Lt.setValue(L,"modelViewMatrix",G.modelViewMatrix),Lt.setValue(L,"normalMatrix",G.normalMatrix),Lt.setValue(L,"modelMatrix",G.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){const Jt=W.uniformsGroups;for(let Sr=0,Ih=Jt.length;Sr<Ih;Sr++)if(oe.isWebGL2){const sa=Jt[Sr];je.update(sa,Vn),je.bind(sa,Vn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Vn}function Lh(C,F){C.ambientLightColor.needsUpdate=F,C.lightProbe.needsUpdate=F,C.directionalLights.needsUpdate=F,C.directionalLightShadows.needsUpdate=F,C.pointLights.needsUpdate=F,C.pointLightShadows.needsUpdate=F,C.spotLights.needsUpdate=F,C.spotLightShadows.needsUpdate=F,C.rectAreaLights.needsUpdate=F,C.hemisphereLights.needsUpdate=F}function Dh(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(C,F,V){de.get(C.texture).__webglTexture=F,de.get(C.depthTexture).__webglTexture=V;const W=de.get(C);W.__hasExternalTextures=!0,W.__hasExternalTextures&&(W.__autoAllocateDepthBuffer=V===void 0,W.__autoAllocateDepthBuffer||$.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(C,F){const V=de.get(C);V.__webglFramebuffer=F,V.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(C,F=0,V=0){A=C,T=F,E=V;let W=!0,G=null,ve=!1,Ce=!1;if(C){const Oe=de.get(C);Oe.__useDefaultFramebuffer!==void 0?(Y.bindFramebuffer(L.FRAMEBUFFER,null),W=!1):Oe.__webglFramebuffer===void 0?R.setupRenderTarget(C):Oe.__hasExternalTextures&&R.rebindTextures(C,de.get(C.texture).__webglTexture,de.get(C.depthTexture).__webglTexture);const ke=C.texture;(ke.isData3DTexture||ke.isDataArrayTexture||ke.isCompressedArrayTexture)&&(Ce=!0);const Be=de.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(Be[F])?G=Be[F][V]:G=Be[F],ve=!0):oe.isWebGL2&&C.samples>0&&R.useMultisampledRTT(C)===!1?G=de.get(C).__webglMultisampledFramebuffer:Array.isArray(Be)?G=Be[V]:G=Be,w.copy(C.viewport),I.copy(C.scissor),B=C.scissorTest}else w.copy(J).multiplyScalar(K).floor(),I.copy(j).multiplyScalar(K).floor(),B=ue;if(Y.bindFramebuffer(L.FRAMEBUFFER,G)&&oe.drawBuffers&&W&&Y.drawBuffers(C,G),Y.viewport(w),Y.scissor(I),Y.setScissorTest(B),ve){const Oe=de.get(C.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+F,Oe.__webglTexture,V)}else if(Ce){const Oe=de.get(C.texture),ke=F||0;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,Oe.__webglTexture,V||0,ke)}D=-1},this.readRenderTargetPixels=function(C,F,V,W,G,ve,Ce){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ie=de.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Ce!==void 0&&(Ie=Ie[Ce]),Ie){Y.bindFramebuffer(L.FRAMEBUFFER,Ie);try{const Oe=C.texture,ke=Oe.format,Be=Oe.type;if(ke!==ln&&we.convert(ke)!==L.getParameter(L.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Ge=Be===ls&&($.has("EXT_color_buffer_half_float")||oe.isWebGL2&&$.has("EXT_color_buffer_float"));if(Be!==zn&&we.convert(Be)!==L.getParameter(L.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Be===On&&(oe.isWebGL2||$.has("OES_texture_float")||$.has("WEBGL_color_buffer_float")))&&!Ge){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=C.width-W&&V>=0&&V<=C.height-G&&L.readPixels(F,V,W,G,we.convert(ke),we.convert(Be),ve)}finally{const Oe=A!==null?de.get(A).__webglFramebuffer:null;Y.bindFramebuffer(L.FRAMEBUFFER,Oe)}}},this.copyFramebufferToTexture=function(C,F,V=0){const W=Math.pow(2,-V),G=Math.floor(F.image.width*W),ve=Math.floor(F.image.height*W);R.setTexture2D(F,0),L.copyTexSubImage2D(L.TEXTURE_2D,V,0,0,C.x,C.y,G,ve),Y.unbindTexture()},this.copyTextureToTexture=function(C,F,V,W=0){const G=F.image.width,ve=F.image.height,Ce=we.convert(V.format),Ie=we.convert(V.type);R.setTexture2D(V,0),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,V.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,V.unpackAlignment),F.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,W,C.x,C.y,G,ve,Ce,Ie,F.image.data):F.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,W,C.x,C.y,F.mipmaps[0].width,F.mipmaps[0].height,Ce,F.mipmaps[0].data):L.texSubImage2D(L.TEXTURE_2D,W,C.x,C.y,Ce,Ie,F.image),W===0&&V.generateMipmaps&&L.generateMipmap(L.TEXTURE_2D),Y.unbindTexture()},this.copyTextureToTexture3D=function(C,F,V,W,G=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const ve=C.max.x-C.min.x+1,Ce=C.max.y-C.min.y+1,Ie=C.max.z-C.min.z+1,Oe=we.convert(W.format),ke=we.convert(W.type);let Be;if(W.isData3DTexture)R.setTexture3D(W,0),Be=L.TEXTURE_3D;else if(W.isDataArrayTexture||W.isCompressedArrayTexture)R.setTexture2DArray(W,0),Be=L.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,W.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,W.unpackAlignment);const Ge=L.getParameter(L.UNPACK_ROW_LENGTH),gt=L.getParameter(L.UNPACK_IMAGE_HEIGHT),Zt=L.getParameter(L.UNPACK_SKIP_PIXELS),bt=L.getParameter(L.UNPACK_SKIP_ROWS),_n=L.getParameter(L.UNPACK_SKIP_IMAGES),ut=V.isCompressedTexture?V.mipmaps[G]:V.image;L.pixelStorei(L.UNPACK_ROW_LENGTH,ut.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,ut.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,C.min.x),L.pixelStorei(L.UNPACK_SKIP_ROWS,C.min.y),L.pixelStorei(L.UNPACK_SKIP_IMAGES,C.min.z),V.isDataTexture||V.isData3DTexture?L.texSubImage3D(Be,G,F.x,F.y,F.z,ve,Ce,Ie,Oe,ke,ut.data):V.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),L.compressedTexSubImage3D(Be,G,F.x,F.y,F.z,ve,Ce,Ie,Oe,ut.data)):L.texSubImage3D(Be,G,F.x,F.y,F.z,ve,Ce,Ie,Oe,ke,ut),L.pixelStorei(L.UNPACK_ROW_LENGTH,Ge),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,gt),L.pixelStorei(L.UNPACK_SKIP_PIXELS,Zt),L.pixelStorei(L.UNPACK_SKIP_ROWS,bt),L.pixelStorei(L.UNPACK_SKIP_IMAGES,_n),G===0&&W.generateMipmaps&&L.generateMipmap(Be),Y.unbindTexture()},this.initTexture=function(C){C.isCubeTexture?R.setTextureCube(C,0):C.isData3DTexture?R.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?R.setTexture2DArray(C,0):R.setTexture2D(C,0),Y.unbindTexture()},this.resetState=function(){T=0,E=0,A=null,Y.reset(),Ve.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return En}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===Fo?"display-p3":"srgb",t.unpackColorSpace=it.workingColorSpace===hr?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===wt?ei:Nl}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===ei?wt:wn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}}class Ag extends Tg{}Ag.prototype.isWebGL1Renderer=!0;class sM extends Ct{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}}class Tc extends hn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Ri=new ct,Ac=new ct,Vs=[],Rc=new Tn,Rg=new ct,Qi=new Se,es=new _s;class ih extends Se{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Tc(new Float32Array(i*16),16),this.instanceColor=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,Rg)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Tn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ri),Rc.copy(e.boundingBox).applyMatrix4(Ri),this.boundingBox.union(Rc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new _s),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ri),es.copy(e.boundingSphere).applyMatrix4(Ri),this.boundingSphere.union(es)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){const i=this.matrixWorld,s=this.count;if(Qi.geometry=this.geometry,Qi.material=this.material,Qi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),es.copy(this.boundingSphere),es.applyMatrix4(i),e.ray.intersectsSphere(es)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ri),Ac.multiplyMatrices(i,Ri),Qi.matrixWorld=Ac,Qi.raycast(e,Vs);for(let o=0,a=Vs.length;o<a;o++){const c=Vs[o];c.instanceId=r,c.object=this,t.push(c)}Vs.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Tc(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class rM extends Nt{constructor(e,t,i,s,r,o,a,c,l,d,h,u){super(null,o,a,c,l,d,s,r,h,u),this.isCompressedTexture=!0,this.image={width:t,height:i},this.mipmaps=e,this.flipY=!1,this.generateMipmaps=!1}}class Cg extends Nt{constructor(e,t,i,s,r,o,a,c,l){super(e,t,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class gn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const i=this.getLengths();let s=0;const r=i.length;let o;t?o=t:o=e*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const d=i[s],u=i[s+1]-d,f=(o-d)/u;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new te:new v);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t){const i=new v,s=[],r=[],o=[],a=new v,c=new ct;for(let f=0;f<=e;f++){const g=f/e;s[f]=this.getTangentAt(g,new v)}r[0]=new v,o[0]=new v;let l=Number.MAX_VALUE;const d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=l&&(l=d,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),u<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(xt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(xt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class Vo extends gn{constructor(e=0,t=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t){const i=t||new te,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+e*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*d-f*h+this.aX,l=u*h+f*d+this.aY}return i.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class Pg extends Vo{constructor(e,t,i,s,r,o){super(e,t,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Wo(){let n=0,e=0,t=0,i=0;function s(r,o,a,c){n=r,e=a,t=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,d,h){let u=(o-r)/l-(a-r)/(l+d)+(a-o)/d,f=(a-o)/d-(c-o)/(d+h)+(c-a)/h;u*=d,f*=d,s(o,a,u,f)},calc:function(r){const o=r*r,a=o*r;return n+e*r+t*o+i*a}}}const Ws=new v,jr=new Wo,Qr=new Wo,eo=new Wo;class Lg extends gn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new v){const i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,d;this.closed||a>0?l=s[(a-1)%r]:(Ws.subVectors(s[0],s[1]).add(s[0]),l=Ws);const h=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?d=s[(a+2)%r]:(Ws.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Ws),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),jr.initNonuniformCatmullRom(l.x,h.x,u.x,d.x,g,_,m),Qr.initNonuniformCatmullRom(l.y,h.y,u.y,d.y,g,_,m),eo.initNonuniformCatmullRom(l.z,h.z,u.z,d.z,g,_,m)}else this.curveType==="catmullrom"&&(jr.initCatmullRom(l.x,h.x,u.x,d.x,this.tension),Qr.initCatmullRom(l.y,h.y,u.y,d.y,this.tension),eo.initCatmullRom(l.z,h.z,u.z,d.z,this.tension));return i.set(jr.calc(c),Qr.calc(c),eo.calc(c)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new v().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Cc(n,e,t,i,s){const r=(i-e)*.5,o=(s-t)*.5,a=n*n,c=n*a;return(2*t-2*i+r+o)*c+(-3*t+3*i-2*r-o)*a+r*n+t}function Dg(n,e){const t=1-n;return t*t*e}function Ig(n,e){return 2*(1-n)*n*e}function Ug(n,e){return n*n*e}function rs(n,e,t,i){return Dg(n,e)+Ig(n,t)+Ug(n,i)}function Ng(n,e){const t=1-n;return t*t*t*e}function Og(n,e){const t=1-n;return 3*t*t*n*e}function Fg(n,e){return 3*(1-n)*n*n*e}function Bg(n,e){return n*n*n*e}function os(n,e,t,i,s){return Ng(n,e)+Og(n,t)+Fg(n,i)+Bg(n,s)}class sh extends gn{constructor(e=new te,t=new te,i=new te,s=new te){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new te){const i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(os(e,s.x,r.x,o.x,a.x),os(e,s.y,r.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class zg extends gn{constructor(e=new v,t=new v,i=new v,s=new v){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new v){const i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(os(e,s.x,r.x,o.x,a.x),os(e,s.y,r.y,o.y,a.y),os(e,s.z,r.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class rh extends gn{constructor(e=new te,t=new te){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new te){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new te){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Hg extends gn{constructor(e=new v,t=new v){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new v){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new v){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class oh extends gn{constructor(e=new te,t=new te,i=new te){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new te){const i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(rs(e,s.x,r.x,o.x),rs(e,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Gg extends gn{constructor(e=new v,t=new v,i=new v){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new v){const i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(rs(e,s.x,r.x,o.x),rs(e,s.y,r.y,o.y),rs(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class ah extends gn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new te){const i=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],d=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return i.set(Cc(a,c.x,l.x,d.x,h.x),Cc(a,c.y,l.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new te().fromArray(s))}return this}}var Eo=Object.freeze({__proto__:null,ArcCurve:Pg,CatmullRomCurve3:Lg,CubicBezierCurve:sh,CubicBezierCurve3:zg,EllipseCurve:Vo,LineCurve:rh,LineCurve3:Hg,QuadraticBezierCurve:oh,QuadraticBezierCurve3:Gg,SplineCurve:ah});class Vg extends gn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Eo[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){const d=c[l];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(new Eo[s.type]().fromJSON(s))}return this}}class us extends Vg{constructor(e){super(),this.type="Path",this.currentPoint=new te,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new rh(this.currentPoint.clone(),new te(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){const r=new oh(this.currentPoint.clone(),new te(e,t),new te(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,o){const a=new sh(this.currentPoint.clone(),new te(e,t),new te(i,s),new te(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new ah(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,i,s,r,o),this}absarc(e,t,i,s,r,o){return this.absellipse(e,t,i,i,s,r,o),this}ellipse(e,t,i,s,r,o,a,c){const l=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+l,t+d,i,s,r,o,a,c),this}absellipse(e,t,i,s,r,o,a,c){const l=new Vo(e,t,i,s,r,o,a,c);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const d=l.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class qi extends qt{constructor(e=[new te(0,-.5),new te(.5,0),new te(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=xt(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],d=1/t,h=new v,u=new te,f=new v,g=new v,_=new v;let m=0,p=0;for(let M=0;M<=e.length-1;M++)switch(M){case 0:m=e[M+1].x-e[M].x,p=e[M+1].y-e[M].y,f.x=p*1,f.y=-m,f.z=p*0,_.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(_.x,_.y,_.z);break;default:m=e[M+1].x-e[M].x,p=e[M+1].y-e[M].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),c.push(f.x,f.y,f.z),_.copy(g)}for(let M=0;M<=t;M++){const x=i+M*d*s,y=Math.sin(x),T=Math.cos(x);for(let E=0;E<=e.length-1;E++){h.x=e[E].x*y,h.y=e[E].y,h.z=e[E].x*T,o.push(h.x,h.y,h.z),u.x=M/t,u.y=E/(e.length-1),a.push(u.x,u.y);const A=c[3*E+0]*y,D=c[3*E+1],S=c[3*E+0]*T;l.push(A,D,S)}}for(let M=0;M<t;M++)for(let x=0;x<e.length-1;x++){const y=x+M*e.length,T=y,E=y+e.length,A=y+e.length+1,D=y+1;r.push(T,E,D),r.push(A,D,E)}this.setIndex(r),this.setAttribute("position",new lt(o,3)),this.setAttribute("uv",new lt(a,2)),this.setAttribute("normal",new lt(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new qi(e.points,e.segments,e.phiStart,e.phiLength)}}class fr extends qt{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],o=[],a=[],c=[],l=new v,d=new te;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,u=3;h<=t;h++,u+=3){const f=i+h/t*s;l.x=e*Math.cos(f),l.y=e*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),d.x=(o[u]/e+1)/2,d.y=(o[u+1]/e+1)/2,c.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new lt(o,3)),this.setAttribute("normal",new lt(a,3)),this.setAttribute("uv",new lt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new fr(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class Pt extends qt{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const d=[],h=[],u=[],f=[];let g=0;const _=[],m=i/2;let p=0;M(),o===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(d),this.setAttribute("position",new lt(h,3)),this.setAttribute("normal",new lt(u,3)),this.setAttribute("uv",new lt(f,2));function M(){const y=new v,T=new v;let E=0;const A=(t-e)/i;for(let D=0;D<=r;D++){const S=[],w=D/r,I=w*(t-e)+e;for(let B=0;B<=s;B++){const q=B/s,P=q*c+a,N=Math.sin(P),z=Math.cos(P);T.x=I*N,T.y=-w*i+m,T.z=I*z,h.push(T.x,T.y,T.z),y.set(N,A,z).normalize(),u.push(y.x,y.y,y.z),f.push(q,1-w),S.push(g++)}_.push(S)}for(let D=0;D<s;D++)for(let S=0;S<r;S++){const w=_[S][D],I=_[S+1][D],B=_[S+1][D+1],q=_[S][D+1];d.push(w,I,q),d.push(I,B,q),E+=6}l.addGroup(p,E,0),p+=E}function x(y){const T=g,E=new te,A=new v;let D=0;const S=y===!0?e:t,w=y===!0?1:-1;for(let B=1;B<=s;B++)h.push(0,m*w,0),u.push(0,w,0),f.push(.5,.5),g++;const I=g;for(let B=0;B<=s;B++){const P=B/s*c+a,N=Math.cos(P),z=Math.sin(P);A.x=S*z,A.y=m*w,A.z=S*N,h.push(A.x,A.y,A.z),u.push(0,w,0),E.x=N*.5+.5,E.y=z*.5*w+.5,f.push(E.x,E.y),g++}for(let B=0;B<s;B++){const q=T+B,P=I+B;y===!0?d.push(P,P+1,q):d.push(P+1,P,q),D+=3}l.addGroup(p,D,y===!0?1:2),p+=D}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Pt(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Kt extends us{constructor(e){super(e),this.uuid=hi(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(new us().fromJSON(s))}return this}}const Wg={triangulate:function(n,e,t=2){const i=e&&e.length,s=i?e[0]*t:n.length;let r=ch(n,0,s,t,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l,d,h,u,f;if(i&&(r=Yg(n,e,r,t)),n.length>80*t){a=l=n[0],c=d=n[1];for(let g=t;g<s;g+=t)h=n[g],u=n[g+1],h<a&&(a=h),u<c&&(c=u),h>l&&(l=h),u>d&&(d=u);f=Math.max(l-a,d-c),f=f!==0?32767/f:0}return fs(r,o,t,a,c,f,0),o}};function ch(n,e,t,i,s){let r,o;if(s===r_(n,e,t,i)>0)for(r=e;r<t;r+=i)o=Pc(r,n[r],n[r+1],o);else for(r=t-i;r>=e;r-=i)o=Pc(r,n[r],n[r+1],o);return o&&pr(o,o.next)&&(ms(o),o=o.next),o}function ai(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(pr(t,t.next)||ft(t.prev,t,t.next)===0)){if(ms(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function fs(n,e,t,i,s,r,o){if(!n)return;!o&&r&&Qg(n,i,s,r);let a=n,c,l;for(;n.prev!==n.next;){if(c=n.prev,l=n.next,r?Xg(n,i,s,r):kg(n)){e.push(c.i/t|0),e.push(n.i/t|0),e.push(l.i/t|0),ms(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=qg(ai(n),e,t),fs(n,e,t,i,s,r,2)):o===2&&Zg(n,e,t,i,s,r):fs(ai(n),e,t,i,s,r,1);break}}}function kg(n){const e=n.prev,t=n,i=n.next;if(ft(e,t,i)>=0)return!1;const s=e.x,r=t.x,o=i.x,a=e.y,c=t.y,l=i.y,d=s<r?s<o?s:o:r<o?r:o,h=a<c?a<l?a:l:c<l?c:l,u=s>r?s>o?s:o:r>o?r:o,f=a>c?a>l?a:l:c>l?c:l;let g=i.next;for(;g!==e;){if(g.x>=d&&g.x<=u&&g.y>=h&&g.y<=f&&Ui(s,a,r,c,o,l,g.x,g.y)&&ft(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Xg(n,e,t,i){const s=n.prev,r=n,o=n.next;if(ft(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,d=s.y,h=r.y,u=o.y,f=a<c?a<l?a:l:c<l?c:l,g=d<h?d<u?d:u:h<u?h:u,_=a>c?a>l?a:l:c>l?c:l,m=d>h?d>u?d:u:h>u?h:u,p=wo(f,g,e,t,i),M=wo(_,m,e,t,i);let x=n.prevZ,y=n.nextZ;for(;x&&x.z>=p&&y&&y.z<=M;){if(x.x>=f&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Ui(a,d,c,h,l,u,x.x,x.y)&&ft(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=f&&y.x<=_&&y.y>=g&&y.y<=m&&y!==s&&y!==o&&Ui(a,d,c,h,l,u,y.x,y.y)&&ft(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Ui(a,d,c,h,l,u,x.x,x.y)&&ft(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=_&&y.y>=g&&y.y<=m&&y!==s&&y!==o&&Ui(a,d,c,h,l,u,y.x,y.y)&&ft(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function qg(n,e,t){let i=n;do{const s=i.prev,r=i.next.next;!pr(s,r)&&lh(s,i,i.next,r)&&ps(s,r)&&ps(r,s)&&(e.push(s.i/t|0),e.push(i.i/t|0),e.push(r.i/t|0),ms(i),ms(i.next),i=n=r),i=i.next}while(i!==n);return ai(i)}function Zg(n,e,t,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&n_(o,a)){let c=hh(o,a);o=ai(o,o.next),c=ai(c,c.next),fs(o,e,t,i,s,r,0),fs(c,e,t,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function Yg(n,e,t,i){const s=[];let r,o,a,c,l;for(r=0,o=e.length;r<o;r++)a=e[r]*i,c=r<o-1?e[r+1]*i:n.length,l=ch(n,a,c,i,!1),l===l.next&&(l.steiner=!0),s.push(t_(l));for(s.sort($g),r=0;r<s.length;r++)t=Kg(s[r],t);return t}function $g(n,e){return n.x-e.x}function Kg(n,e){const t=Jg(n,e);if(!t)return e;const i=hh(t,n);return ai(i,i.next),ai(t,t.next)}function Jg(n,e){let t=e,i=-1/0,s;const r=n.x,o=n.y;do{if(o<=t.y&&o>=t.next.y&&t.next.y!==t.y){const u=t.x+(o-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=r&&u>i&&(i=u,s=t.x<t.next.x?t:t.next,u===r))return s}t=t.next}while(t!==e);if(!s)return null;const a=s,c=s.x,l=s.y;let d=1/0,h;t=s;do r>=t.x&&t.x>=c&&r!==t.x&&Ui(o<l?r:i,o,c,l,o<l?i:r,o,t.x,t.y)&&(h=Math.abs(o-t.y)/(r-t.x),ps(t,n)&&(h<d||h===d&&(t.x>s.x||t.x===s.x&&jg(s,t)))&&(s=t,d=h)),t=t.next;while(t!==a);return s}function jg(n,e){return ft(n.prev,n,e.prev)<0&&ft(e.next,n,n.next)<0}function Qg(n,e,t,i){let s=n;do s.z===0&&(s.z=wo(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,e_(s)}function e_(n){let e,t,i,s,r,o,a,c,l=1;do{for(t=n,n=null,r=null,o=0;t;){for(o++,i=t,a=0,e=0;e<l&&(a++,i=i.nextZ,!!i);e++);for(c=l;a>0||c>0&&i;)a!==0&&(c===0||!i||t.z<=i.z)?(s=t,t=t.nextZ,a--):(s=i,i=i.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;t=i}r.nextZ=null,l*=2}while(o>1);return n}function wo(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function t_(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Ui(n,e,t,i,s,r,o,a){return(s-o)*(e-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(i-a)}function n_(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!i_(n,e)&&(ps(n,e)&&ps(e,n)&&s_(n,e)&&(ft(n.prev,n,e.prev)||ft(n,e.prev,e))||pr(n,e)&&ft(n.prev,n,n.next)>0&&ft(e.prev,e,e.next)>0)}function ft(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function pr(n,e){return n.x===e.x&&n.y===e.y}function lh(n,e,t,i){const s=Xs(ft(n,e,t)),r=Xs(ft(n,e,i)),o=Xs(ft(t,i,n)),a=Xs(ft(t,i,e));return!!(s!==r&&o!==a||s===0&&ks(n,t,e)||r===0&&ks(n,i,e)||o===0&&ks(t,n,i)||a===0&&ks(t,e,i))}function ks(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function Xs(n){return n>0?1:n<0?-1:0}function i_(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&lh(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function ps(n,e){return ft(n.prev,n,n.next)<0?ft(n,e,n.next)>=0&&ft(n,n.prev,e)>=0:ft(n,e,n.prev)<0||ft(n,n.next,e)<0}function s_(n,e){let t=n,i=!1;const s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function hh(n,e){const t=new To(n.i,n.x,n.y),i=new To(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Pc(n,e,t,i){const s=new To(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function ms(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function To(n,e,t){this.i=n,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function r_(n,e,t,i){let s=0;for(let r=e,o=t-i;r<t;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}class as{static area(e){const t=e.length;let i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return as.area(e)<0}static triangulateShape(e,t){const i=[],s=[],r=[];Lc(e),Dc(i,e);let o=e.length;t.forEach(Lc);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,Dc(i,t[c]);const a=Wg.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function Lc(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function Dc(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class Vt extends qt{constructor(e=new Kt([new te(.5,.5),new te(-.5,.5),new te(-.5,-.5),new te(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const i=this,s=[],r=[];for(let a=0,c=e.length;a<c;a++){const l=e[a];o(l)}this.setAttribute("position",new lt(s,3)),this.setAttribute("uv",new lt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,M=t.UVGenerator!==void 0?t.UVGenerator:o_;let x,y=!1,T,E,A,D;p&&(x=p.getSpacedPoints(d),y=!0,u=!1,T=p.computeFrenetFrames(d,!1),E=new v,A=new v,D=new v),u||(m=0,f=0,g=0,_=0);const S=a.extractPoints(l);let w=S.shape;const I=S.holes;if(!as.isClockWise(w)){w=w.reverse();for(let L=0,he=I.length;L<he;L++){const $=I[L];as.isClockWise($)&&(I[L]=$.reverse())}}const q=as.triangulateShape(w,I),P=w;for(let L=0,he=I.length;L<he;L++){const $=I[L];w=w.concat($)}function N(L,he,$){return he||console.error("THREE.ExtrudeGeometry: vec does not exist"),L.clone().addScaledVector(he,$)}const z=w.length,K=q.length;function H(L,he,$){let oe,Y,Me;const de=L.x-he.x,R=L.y-he.y,b=$.x-L.x,O=$.y-L.y,ne=de*de+R*R,se=de*O-R*b;if(Math.abs(se)>Number.EPSILON){const ie=Math.sqrt(ne),Ae=Math.sqrt(b*b+O*O),ge=he.x-R/ie,Ee=he.y+de/ie,Le=$.x-O/Ae,He=$.y+b/Ae,re=((Le-ge)*O-(He-Ee)*b)/(de*O-R*b);oe=ge+de*re-L.x,Y=Ee+R*re-L.y;const Ke=oe*oe+Y*Y;if(Ke<=2)return new te(oe,Y);Me=Math.sqrt(Ke/2)}else{let ie=!1;de>Number.EPSILON?b>Number.EPSILON&&(ie=!0):de<-Number.EPSILON?b<-Number.EPSILON&&(ie=!0):Math.sign(R)===Math.sign(O)&&(ie=!0),ie?(oe=-R,Y=de,Me=Math.sqrt(ne)):(oe=de,Y=R,Me=Math.sqrt(ne/2))}return new te(oe/Me,Y/Me)}const k=[];for(let L=0,he=P.length,$=he-1,oe=L+1;L<he;L++,$++,oe++)$===he&&($=0),oe===he&&(oe=0),k[L]=H(P[L],P[$],P[oe]);const J=[];let j,ue=k.concat();for(let L=0,he=I.length;L<he;L++){const $=I[L];j=[];for(let oe=0,Y=$.length,Me=Y-1,de=oe+1;oe<Y;oe++,Me++,de++)Me===Y&&(Me=0),de===Y&&(de=0),j[oe]=H($[oe],$[Me],$[de]);J.push(j),ue=ue.concat(j)}for(let L=0;L<m;L++){const he=L/m,$=f*Math.cos(he*Math.PI/2),oe=g*Math.sin(he*Math.PI/2)+_;for(let Y=0,Me=P.length;Y<Me;Y++){const de=N(P[Y],k[Y],oe);ee(de.x,de.y,-$)}for(let Y=0,Me=I.length;Y<Me;Y++){const de=I[Y];j=J[Y];for(let R=0,b=de.length;R<b;R++){const O=N(de[R],j[R],oe);ee(O.x,O.y,-$)}}}const X=g+_;for(let L=0;L<z;L++){const he=u?N(w[L],ue[L],X):w[L];y?(A.copy(T.normals[0]).multiplyScalar(he.x),E.copy(T.binormals[0]).multiplyScalar(he.y),D.copy(x[0]).add(A).add(E),ee(D.x,D.y,D.z)):ee(he.x,he.y,0)}for(let L=1;L<=d;L++)for(let he=0;he<z;he++){const $=u?N(w[he],ue[he],X):w[he];y?(A.copy(T.normals[L]).multiplyScalar($.x),E.copy(T.binormals[L]).multiplyScalar($.y),D.copy(x[L]).add(A).add(E),ee(D.x,D.y,D.z)):ee($.x,$.y,h/d*L)}for(let L=m-1;L>=0;L--){const he=L/m,$=f*Math.cos(he*Math.PI/2),oe=g*Math.sin(he*Math.PI/2)+_;for(let Y=0,Me=P.length;Y<Me;Y++){const de=N(P[Y],k[Y],oe);ee(de.x,de.y,h+$)}for(let Y=0,Me=I.length;Y<Me;Y++){const de=I[Y];j=J[Y];for(let R=0,b=de.length;R<b;R++){const O=N(de[R],j[R],oe);y?ee(O.x,O.y+x[d-1].y,x[d-1].x+$):ee(O.x,O.y,h+$)}}}Q(),me();function Q(){const L=s.length/3;if(u){let he=0,$=z*he;for(let oe=0;oe<K;oe++){const Y=q[oe];ye(Y[2]+$,Y[1]+$,Y[0]+$)}he=d+m*2,$=z*he;for(let oe=0;oe<K;oe++){const Y=q[oe];ye(Y[0]+$,Y[1]+$,Y[2]+$)}}else{for(let he=0;he<K;he++){const $=q[he];ye($[2],$[1],$[0])}for(let he=0;he<K;he++){const $=q[he];ye($[0]+z*d,$[1]+z*d,$[2]+z*d)}}i.addGroup(L,s.length/3-L,0)}function me(){const L=s.length/3;let he=0;ae(P,he),he+=P.length;for(let $=0,oe=I.length;$<oe;$++){const Y=I[$];ae(Y,he),he+=Y.length}i.addGroup(L,s.length/3-L,1)}function ae(L,he){let $=L.length;for(;--$>=0;){const oe=$;let Y=$-1;Y<0&&(Y=L.length-1);for(let Me=0,de=d+m*2;Me<de;Me++){const R=z*Me,b=z*(Me+1),O=he+oe+R,ne=he+Y+R,se=he+Y+b,ie=he+oe+b;Te(O,ne,se,ie)}}}function ee(L,he,$){c.push(L),c.push(he),c.push($)}function ye(L,he,$){ce(L),ce(he),ce($);const oe=s.length/3,Y=M.generateTopUV(i,s,oe-3,oe-2,oe-1);Re(Y[0]),Re(Y[1]),Re(Y[2])}function Te(L,he,$,oe){ce(L),ce(he),ce(oe),ce(he),ce($),ce(oe);const Y=s.length/3,Me=M.generateSideWallUV(i,s,Y-6,Y-3,Y-2,Y-1);Re(Me[0]),Re(Me[1]),Re(Me[3]),Re(Me[1]),Re(Me[2]),Re(Me[3])}function ce(L){s.push(c[L*3+0]),s.push(c[L*3+1]),s.push(c[L*3+2])}function Re(L){r.push(L.x),r.push(L.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return a_(t,i,e)}static fromJSON(e,t){const i=[];for(let r=0,o=e.shapes.length;r<o;r++){const a=t[e.shapes[r]];i.push(a)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Eo[s.type]().fromJSON(s)),new Vt(i,e.options)}}const o_={generateTopUV:function(n,e,t,i,s){const r=e[t*3],o=e[t*3+1],a=e[i*3],c=e[i*3+1],l=e[s*3],d=e[s*3+1];return[new te(r,o),new te(a,c),new te(l,d)]},generateSideWallUV:function(n,e,t,i,s,r){const o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[i*3],d=e[i*3+1],h=e[i*3+2],u=e[s*3],f=e[s*3+1],g=e[s*3+2],_=e[r*3],m=e[r*3+1],p=e[r*3+2];return Math.abs(a-d)<Math.abs(o-l)?[new te(o,1-c),new te(l,1-h),new te(u,1-g),new te(_,1-p)]:[new te(a,1-c),new te(d,1-h),new te(f,1-g),new te(m,1-p)]}};function a_(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class ti extends qt{constructor(e=.5,t=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],d=[];let h=e;const u=(t-e)/s,f=new v,g=new te;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){const p=r+m/i*o;f.x=h*Math.cos(p),f.y=h*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,d.push(g.x,g.y)}h+=u}for(let _=0;_<s;_++){const m=_*(i+1);for(let p=0;p<i;p++){const M=p+m,x=M,y=M+i+1,T=M+i+2,E=M+1;a.push(x,y,E),a.push(y,T,E)}}this.setIndex(a),this.setAttribute("position",new lt(c,3)),this.setAttribute("normal",new lt(l,3)),this.setAttribute("uv",new lt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ti(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class dn extends qt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const d=[],h=new v,u=new v,f=[],g=[],_=[],m=[];for(let p=0;p<=i;p++){const M=[],x=p/i;let y=0;p===0&&o===0?y=.5/t:p===i&&c===Math.PI&&(y=-.5/t);for(let T=0;T<=t;T++){const E=T/t;h.x=-e*Math.cos(s+E*r)*Math.sin(o+x*a),h.y=e*Math.cos(o+x*a),h.z=e*Math.sin(s+E*r)*Math.sin(o+x*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),m.push(E+y,1-x),M.push(l++)}d.push(M)}for(let p=0;p<i;p++)for(let M=0;M<t;M++){const x=d[p][M+1],y=d[p][M],T=d[p+1][M],E=d[p+1][M+1];(p!==0||o>0)&&f.push(x,y,E),(p!==i-1||c<Math.PI)&&f.push(y,T,E)}this.setIndex(f),this.setAttribute("position",new lt(g,3)),this.setAttribute("normal",new lt(_,3)),this.setAttribute("uv",new lt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new dn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Xt extends Wi{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new $e(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $e(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ol,this.normalScale=new te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Ys extends Xt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new te(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return xt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new $e(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new $e(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new $e(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class ko extends Ct{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new $e(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}class oM extends ko{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $e(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const to=new ct,Ic=new v,Uc=new v;class dh{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new te(512,512),this.map=null,this.mapPass=null,this.matrix=new ct,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ho,this._frameExtents=new te(1,1),this._viewportCount=1,this._viewports=[new dt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;Ic.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ic),Uc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Uc),t.updateMatrixWorld(),to.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(to),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(to)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const Nc=new ct,ts=new v,no=new v;class c_ extends dh{constructor(){super(new en(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new te(4,2),this._viewportCount=6,this._viewports=[new dt(2,1,1,1),new dt(0,1,1,1),new dt(3,1,1,1),new dt(1,1,1,1),new dt(3,0,1,1),new dt(1,0,1,1)],this._cubeDirections=[new v(1,0,0),new v(-1,0,0),new v(0,0,1),new v(0,0,-1),new v(0,1,0),new v(0,-1,0)],this._cubeUps=[new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,0,1),new v(0,0,-1)]}updateMatrices(e,t=0){const i=this.camera,s=this.matrix,r=e.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),ts.setFromMatrixPosition(e.matrixWorld),i.position.copy(ts),no.copy(i.position),no.add(this._cubeDirections[t]),i.up.copy(this._cubeUps[t]),i.lookAt(no),i.updateMatrixWorld(),s.makeTranslation(-ts.x,-ts.y,-ts.z),Nc.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Nc)}}class aM extends ko{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new c_}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class l_ extends dh{constructor(){super(new Kl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class cM extends ko{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.target=new Ct,this.shadow=new l_}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const Xo="\\[\\]\\.:\\/",h_=new RegExp("["+Xo+"]","g"),qo="[^"+Xo+"]",d_="[^"+Xo.replace("\\.","")+"]",u_=/((?:WC+[\/:])*)/.source.replace("WC",qo),f_=/(WCOD+)?/.source.replace("WCOD",d_),p_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qo),m_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qo),g_=new RegExp("^"+u_+f_+p_+m_+"$"),__=["material","materials","bones","map"];class x_{constructor(e,t,i){const s=i||nt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();const i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){const i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}}class nt{constructor(e,t,i){this.path=t,this.parsedPath=i||nt.parseTrackName(t),this.node=nt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new nt.Composite(e,t,i):new nt(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(h_,"")}static parseTrackName(e){const t=g_.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=i.nodeName.substring(s+1);__.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){const i=function(r){for(let o=0;o<r.length;o++){const a=r[o];if(a.name===t||a.uuid===t)return a;const c=i(a.children);if(c)return c}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,i=t.objectName,s=t.propertyName;let r=t.propertyIndex;if(e||(e=nt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===l){l=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}const o=e[s];if(o===void 0){const l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}nt.Composite=x_;nt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};nt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};nt.prototype.GetterByBindingType=[nt.prototype._getValue_direct,nt.prototype._getValue_array,nt.prototype._getValue_arrayElement,nt.prototype._getValue_toArray];nt.prototype.SetterByBindingTypeAndVersioning=[[nt.prototype._setValue_direct,nt.prototype._setValue_direct_setNeedsUpdate,nt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_array,nt.prototype._setValue_array_setNeedsUpdate,nt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_arrayElement,nt.prototype._setValue_arrayElement_setNeedsUpdate,nt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[nt.prototype._setValue_fromArray,nt.prototype._setValue_fromArray_setNeedsUpdate,nt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class uh{constructor(e){this.value=e}clone(){return new uh(this.value.clone===void 0?this.value:this.value.clone())}}class lM{constructor(e,t,i=0,s=1/0){this.ray=new Vl(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new zo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,i=[]){return Ao(e,this,i,t),i.sort(Oc),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)Ao(e[s],this,i,t);return i.sort(Oc),i}}function Oc(n,e){return n.distance-e.distance}function Ao(n,e,t,i){if(n.layers.test(e.layers)&&n.raycast(e,t),i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)Ao(s[r],e,t,!0)}}class hM{constructor(e=1,t=0,i=0){return this.radius=e,this.phi=t,this.theta=i,this}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(xt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:No}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=No);function Fc(n){return .25+n*.09}function Ro(n,e){return`${Math.round(n)},${Math.round(e)}`}const v_=50,Z=2.54,Ci=Z/v_,fh=1.6,An=-fh,Ne=An-1.1,M_=.3,ir=6,y_=ir+Ne+.9,gs=8.5;class Bc{constructor(e,t){et(this,"width");et(this,"depth");this.width=e*Ci,this.depth=t*Ci}x(e){return e*Ci-this.width/2}z(e){return e*Ci-this.depth/2}point(e,t,i=0){return new v(this.x(e),i,this.z(t))}toPx(e,t){return{x:(e+this.width/2)/Ci,y:(t+this.depth/2)/Ci}}}const S_=new v(0,1,0);class zc{constructor(e){et(this,"solderedHoles",new Map);et(this,"unitCylinder",new Pt(1,1,1,14,1));et(this,"unitSphere",new dn(1,16,12));et(this,"unitBox",new ki(1,1,1));et(this,"materials",new Map);this.frame=e}capture(e){const t=this.solderedHoles;this.solderedHoles=new Map;try{return{built:e(),holes:Array.from(this.solderedHoles.values())}}finally{this.solderedHoles=t}}isShared(e){return e===this.unitCylinder||e===this.unitSphere||e===this.unitBox||e instanceof Wi&&this.materials.get(e.userData.kitKey)===e}isPinMaterial(e){if(Array.isArray(e))return!1;const t=e.userData.kitKey;return(t==="lead"||t==="gold-pin")&&this.materials.get(t)===e}dispose(){for(const e of this.materials.values())e.dispose();this.materials.clear();for(const e of[this.unitCylinder,this.unitSphere,this.unitBox])e.dispose()}standard(e,t){let i=this.materials.get(e);return i||(i=new Xt(t),i.userData.kitKey=e,this.materials.set(e,i)),i}get leadMaterial(){return this.standard("lead",{color:"#d3d7dc",metalness:1,roughness:.32})}get blackPlasticMaterial(){return this.standard("black-plastic",{color:"#1c1f23",roughness:.55})}solder(e,t){this.solderedHoles.set(Ro(e,t),{px:e,py:t,x:this.frame.x(e),z:this.frame.z(t)})}rod(e,t,i,s){const r=new v().subVectors(t,e),o=r.length();if(o<1e-4)return null;const a=new Se(this.unitCylinder,s);return a.scale.set(i,o,i),a.position.copy(e).addScaledVector(r,.5),a.quaternion.copy(new di().setFromUnitVectors(S_,r.normalize())),a.castShadow=!0,a}ball(e,t,i){const s=new Se(this.unitSphere,i);return s.scale.setScalar(t),s.position.copy(e),s.castShadow=!0,s}box(e,t,i,s,r){const o=new Se(this.unitBox,s);return o.scale.set(e,t,i),o.position.copy(r),o.castShadow=!0,o.receiveShadow=!0,o}bentWire(e,t,i){const s=new le;for(let r=0;r<e.length-1;r++){const o=this.rod(e[r],e[r+1],t,i);o&&s.add(o),r>0&&s.add(this.ball(e[r],t,i))}return s}lead(e){return this.bentWire(e,M_,this.leadMaterial)}}function mr(n,e,t=10){const i=[],s=[],r=[],o=Array.from({length:t},(c,l)=>l/t*Math.PI*2);for(const c of n){const l=c.filter((_,m)=>m===0||_.distanceToSquared(c[m-1])>1e-10);if(l.length<2)continue;const d=l.slice(1).map((_,m)=>_.clone().sub(l[m]).normalize()),h=d[0];let u=Math.abs(h.y)<.9?new v(0,1,0):new v(1,0,0);u=u.sub(h.clone().multiplyScalar(u.dot(h))).normalize();let f=h;const g=i.length/3;for(let _=0;_<l.length;_++){const m=d[Math.max(0,_-1)],p=d[Math.min(d.length-1,_)],M=m.clone().add(p);M.lengthSq()<1e-8&&M.copy(p),M.normalize(),u.applyQuaternion(new di().setFromUnitVectors(f,M)),u.sub(M.clone().multiplyScalar(u.dot(M))).normalize(),f=M;const x=new v().crossVectors(M,u),y=Math.max(.25,M.dot(p)),T=p.clone().sub(m),E=T.lengthSq()>1e-8&&y<.9999?1/y-1:0;E&&T.normalize();for(const A of o){const D=u.clone().multiplyScalar(Math.cos(A)).addScaledVector(x,Math.sin(A));E&&D.addScaledVector(T,D.dot(T)*E);const S=l[_].clone().addScaledVector(D,e);i.push(S.x,S.y,S.z);const w=D.normalize();s.push(w.x,w.y,w.z)}}for(let _=0;_<l.length-1;_++)for(let m=0;m<t;m++){const p=g+_*t+m,M=g+_*t+(m+1)%t,x=p+t,y=M+t;r.push(p,M,x,M,y,x)}for(const[_,m,p]of[[0,d[0].clone().negate(),!0],[l.length-1,d[d.length-1],!1]]){const M=i.length/3;i.push(l[_].x,l[_].y,l[_].z),s.push(m.x,m.y,m.z);for(let x=0;x<t;x++){const y=g+_*t+x;i.push(i[y*3],i[y*3+1],i[y*3+2]),s.push(m.x,m.y,m.z)}for(let x=0;x<t;x++){const y=M+1+x,T=M+1+(x+1)%t;p?r.push(M,T,y):r.push(M,y,T)}}}const a=new qt;return a.setAttribute("position",new lt(i,3)),a.setAttribute("normal",new lt(s,3)),a.setIndex(r),a.computeBoundingSphere(),a}function ni(n,e,t){const i=document.createElement("canvas");i.width=Math.max(2,Math.round(n)),i.height=Math.max(2,Math.round(e));const s=i.getContext("2d");s&&t(s,i.width,i.height);const r=new Cg(i);return r.colorSpace=wt,r.anisotropy=8,r}const Co="Inter, Arial, sans-serif";function ph(n,e,t,i,s="600"){let r=i;n.font=`${s} ${r}px ${Co}`;const o=n.measureText(e).width;return o>t&&(r=Math.max(4,r*t/o),n.font=`${s} ${r}px ${Co}`),r}const Hc=48;function Wt(n,e,t,i){const s=ni(e*Hc,t*Hc,(o,a,c)=>{ph(o,n,a*.92,c*.8),o.fillStyle=i,o.textAlign="center",o.textBaseline="middle",o.fillText(n,a/2,c/2)}),r=new Xt({map:s,transparent:!0,roughness:.7,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4});return new Se(new mn(e,t),r)}const Gn=([n,e])=>({x:Gt(n),y:Gt(e)}),b_=n=>[n.ref,n.part,n.value].filter(Boolean).join(" ");function E_(n){return new Map(Fh(n).map(e=>[e.ref,b_(e)]))}function Gc(n){const{cols:e,rows:t}=n.board,i=n.board.type==="stripboard"?{type:"stripboard",strips:n.board.strips,cuts:n.board.cuts.map(Gn)}:n.board.type==="breadboard"?{type:"breadboard",size:n.board.size}:{type:"perfboard"};return{canvasWidth:e*Un,canvasHeight:t*Un,board:i,dots:Oh(n.board).map(Gn)}}function w_(n){return{points:ar(n).map(Gn),holes:Ml(n).map(Gn)}}function T_(n,e=n.ref){const{x:t,y:i}=Gn(n.at);return{label:e,name:n.name,mounting:n.mounting,widthPin:Math.max(2,n.widthPin),heightPin:n.heightPin,rotationAngle:n.rotation,pinDescription:n.pinDescription,category:n.category,left:t,top:i}}function A_(n,e=n.ref){const t=Gn(n.from),i=Gn(n.to);return{label:e,definitionId:n.definitionId,value:n.value,color:n.color,startX:t.x,startY:t.y,endX:i.x,endY:i.y}}function R_(n,e=n.ref){const t=Gn(n.at);return{label:e,definitionId:n.definitionId,mounting:n.mounting,...n.custom?{custom:n.custom}:{},...n.pinDescription?{pinDescription:n.pinDescription}:{},value:n.value,rotationAngle:n.rotation,anchorX:t.x,anchorY:t.y,rows:n.rows,cols:n.cols}}const C_="#0e5a27",P_="#7a5230",mh="#c98a4f",Po=.5,gh=.95,_h=1.2,Vc=zh*Z,io=Hh*Z,L_=.4,ci=.015;function xh(n,e,t){const i=-n/2,s=-e/2,r=new Kt;return r.moveTo(i+t,s),r.lineTo(i+n-t,s),r.quadraticCurveTo(i+n,s,i+n,s+t),r.lineTo(i+n,s+e-t),r.quadraticCurveTo(i+n,s+e,i+n-t,s+e),r.lineTo(i+t,s+e),r.quadraticCurveTo(i,s+e,i,s+e-t),r.lineTo(i,s+t),r.quadraticCurveTo(i,s,i+t,s),r}function sr(n,e,t){const i=new ih(n,e,t.length),s=new ct;return t.forEach((r,o)=>i.setMatrixAt(o,s.makeTranslation(r.x,r.y,r.z))),i.receiveShadow=!0,i}function Wc(n,e){const t=new Vt(xh(n.width,n.depth,_h),{depth:fh,bevelEnabled:!1,curveSegments:6});t.rotateX(Math.PI/2);const i=new Se(t,new Xt({color:e,roughness:.78}));return i.receiveShadow=!0,i}function kc(n,e,t){const i=new le,s=new Xt({color:mh,metalness:1,roughness:.38,side:Rt}),r=new ds({color:"#040604",side:Rt}),o=new ti(Po,gh,24).rotateX(-Math.PI/2),a=new fr(Po,16).rotateX(-Math.PI/2);for(const c of[ci,An-ci]){t&&i.add(sr(o,s,e.map(d=>n.point(d.x,d.y,c))));const l=c+Math.sign(c||1)*.002;i.add(sr(a,r,e.map(d=>n.point(d.x,d.y,l))))}return i}function D_(n,e,t){const i=[];let s=n;for(const r of[...t].sort((o,a)=>o-a))r-io/2>s&&i.push([s,r-io/2]),s=Math.max(s,r+io/2);return e>s&&i.push([s,e]),i}function I_(n,e,t){const i=new le,s=new Xt({color:mh,metalness:1,roughness:.38,side:Rt}),r=An-ci,o=e.strips==="horizontal",a=Array.from(new Set(t.map(l=>o?l.y:l.x))),c=(o?n.width:n.depth)/2-L_;for(const l of a){const d=e.cuts.filter(h=>(o?h.y:h.x)===l).map(h=>o?n.x(h.x):n.z(h.y));for(const[h,u]of D_(-c,c,d)){const f=u-h,g=o?new mn(f,Vc):new mn(Vc,f);g.rotateX(Math.PI/2);const _=new Se(g,s),m=(h+u)/2;_.position.set(o?m:n.x(l),r,o?n.z(l):m),_.receiveShadow=!0,i.add(_)}}return i}function U_(n,e){const{frame:t}=n,{board:i,dots:s}=e,r=new le;return i.type==="breadboard"?r.add(F_(t,i.size,s)):i.type==="stripboard"?(r.add(Wc(t,P_)),r.add(I_(t,i,s)),r.add(kc(t,s,!1))):(r.add(Wc(t,C_)),r.add(kc(t,s,!0))),r}const N_=8.5,O_="#eeebe2",Xc=1.05;function F_(n,e,t){const i=new le,s=new Vt(xh(n.width,n.depth,_h),{depth:N_,bevelEnabled:!1,curveSegments:6});s.rotateX(Math.PI/2);const r=new Se(s,new Xt({color:O_,roughness:.62}));r.receiveShadow=!0,i.add(r);const o=ci,a=new mn(Xc,Xc).rotateX(-Math.PI/2),c=new ds({color:"#2a2926"}),l=new ih(a,c,t.length),d=new ct;t.forEach((y,T)=>{const E=n.point(y.x,y.y,o+.002);l.setMatrixAt(T,d.makeTranslation(E.x,E.y,E.z))}),i.add(l);const h=Bh(e),u=y=>Gt(y),[f,g]=h.channel,_=n.z(u(f)-9),m=n.z(u(g)+9),p=n.x(u(0)+25),M=n.x(u(h.columns+1)-25),x=new Se(new mn(M-p,m-_).rotateX(-Math.PI/2),new Xt({color:"#d8d4c8",roughness:.8}));x.position.set((p+M)/2,o,(_+m)/2),i.add(x);for(const y of h.rails){const T=h.rails.find(I=>I.side===y.side&&I!==y),E=T&&T.row>y.row?-1:1,A=n.z(u(y.row)+E*18),D=n.x(u(y.cols[0])-20),S=n.x(u(y.cols[y.cols.length-1])+20),w=new Se(new mn(S-D,.35).rotateX(-Math.PI/2),new ds({color:y.sign==="+"?"#d63a3a":"#2f62c9"}));w.position.set((D+S)/2,o,A),i.add(w)}return i}const B_=.5,z_=.45;function H_(n,e){const t=n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22}),i=mr([e.points.map(r=>n.frame.point(r.x,r.y,0))],B_,12);i.scale(1,z_,1);const s=new Se(i,t);s.position.y=An-ci,s.castShadow=!0;for(const r of e.holes)n.solder(r.x,r.y);return s}function G_(n,e=Array.from(n.solderedHoles.values())){if(e.length===0)return null;const t=[new te(gh,0),new te(.86,.18),new te(.66,.42),new te(.46,.68),new te(.34,.92),new te(0,1)],i=new qi(t,20).rotateX(Math.PI),s=new Xt({color:"#d7dbe0",metalness:1,roughness:.22}),r=new le;r.add(sr(i,s,e.map(a=>new v(a.x,An-ci,a.z))));const o=new fr(Po+.25,24).rotateX(-Math.PI/2);return r.add(sr(o,s,e.map(a=>new v(a.x,ci+.004,a.z)))),r}const V_=.8,W_=.3,qc=.26,k_=2.6;function Zc(n,e){let t=e;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>=t)return[n[i-1].clone().lerp(n[i],s?t/s:0),...n.slice(i)];t-=s}return n.slice(-1)}function X_(n){return n.reduce((e,t,i)=>i?e+t.distanceTo(n[i-1]):0,0)}function q_(n,e){const{frame:t}=n,i=new le,s=n.standard("wire-conductor",{color:"#d0d4d8",metalness:1,roughness:.3}),r=n.standard(`wire:${e.color}`,{color:e.color,roughness:.45}),{line:o,radius:a,joined:c,fitted:l,onPin:d}=e,h=(M,x,y,T)=>{const E=new Se(mr(M,x,T),y);return E.castShadow=!0,E.receiveShadow=!0,E},u=Math.min(V_,X_(o)*W_);let f=o;!c.from&&!l.from&&(f=Zc(f,u)),!c.to&&!l.to&&(f=Zc([...f].reverse(),u).reverse()),i.add(h([f],a,r,12));for(const[M,x]of[[c.from,o[0]],[c.to,o[o.length-1]]])M&&i.add(n.ball(x,a,r));const g=e.bottom?.4:An-1.1,_=[...c.from||l.from?[]:[{hole:o[0],stripped:f[0]}],...c.to||l.to?[]:[{hole:o[o.length-1],stripped:f[f.length-1]}]],m=M=>_[M].hole===o[0]?d.from:d.to,p=_.map(({hole:M,stripped:x},y)=>m(y)?[x,new v(M.x,e.bottom?An-qc:x.y,M.z)]:[x,new v(M.x,x.y,M.z),new v(M.x,g,M.z)]);for(const M of[l.from,l.to])(M==null?void 0:M.kind)==="screw"&&p.push([M.opening,M.opening.clone().addScaledVector(M.inward,k_)]);p.length&&i.add(h(p,qc,s,8));for(const M of[l.from,l.to]){if((M==null?void 0:M.kind)!=="plug")continue;const x=M.pale?n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}):n.blackPlasticMaterial;i.add(n.box(M.across,M.top-M.base,M.deep,x,new v(M.at.x,(M.base+M.top)/2,M.at.z)))}return _.forEach(({hole:M},x)=>{if(m(x))i.add(n.ball(new v(M.x,M.y,M.z),a*1.15,n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22})));else{const y=t.toPx(M.x,M.z);n.solder(Math.round(y.x),Math.round(y.y))}}),i}function ze(n){var a;const e=(a=n.bodyOutline)!=null?a:n.pinOffsets,t=n.bodyOutline?0:Z*.5,i=Math.min(...e.map(c=>c.dx*Z))-t,s=Math.max(...e.map(c=>c.dx*Z))+t,r=Math.min(...e.map(c=>c.dy*Z))-t,o=Math.max(...e.map(c=>c.dy*Z))+t;return{left:i,right:s,back:r,front:o,width:s-i,depth:o-r,centerX:(i+s)/2,centerZ:(r+o)/2}}function Qe(n,e,t,i,s=.6,r=.4){for(const o of t)n.add(e.box(s,i-Ne,r,e.leadMaterial,new v(o.dx*Z,(i+Ne)/2,o.dy*Z)))}function be(n,e,t,i){const s=new Se(new Pt(n,n,e,32),t);return s.position.copy(i),s.castShadow=!0,s}function vt(n,e,t,i,s,r="#e2e8f0"){const o=Wt(e,t,i,r);o.rotation.x=-Math.PI/2,o.position.copy(s),n.add(o)}function Zo(n,e,t=gs){const i=new le,s=Z-.04,r=1.05,o=(s-r)/2,a=n.standard("socket-contact",{color:"#b49a58",metalness:1,roughness:.4});for(const c of e){const l=c.dx*Z,d=c.dy*Z;i.add(n.box(s,t-1.5,s,n.blackPlasticMaterial,new v(l,(t-1.5)/2,d))),i.add(n.box(r,.08,r,a,new v(l,t-1.46,d)));for(const h of[-1,1])i.add(n.box(o,1.5,s,n.blackPlasticMaterial,new v(l+h*(s-o)/2,t-.75,d))),i.add(n.box(r,1.5,o,n.blackPlasticMaterial,new v(l,t-.75,d+h*(s-o)/2)))}return Qe(i,n,e,.2,.64,.64),i}const Z_="#1f2937",rr=2.5,Lo=1.6,gr=rr+Lo;function Yo(n,e,t,i,s,r=gr+1.1){if(s){e.add(n.lead([new v(t,Ne,i),new v(t,r,i)]));return}const o=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});e.add(n.box(Z-.06,rr,Z-.06,n.blackPlasticMaterial,new v(t,rr/2,i))),e.add(n.box(.64,r-Ne,.64,o,new v(t,(r+Ne)/2,i)))}function vh(n,e,t=e.name,i=!1){var u;const s=new le,r=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22}),o=(u=e.bodyColor)!=null?u:Z_,a=n.standard(`custom-board:${o}`,{color:o,roughness:.45}),c=rr,l=gr;for(const{dx:f,dy:g}of e.pinOffsets){const _=f*Z,m=g*Z;Yo(n,s,_,m,i);const p=n.ball(new v(_,l,m),.8,r);p.scale.y=.45,s.add(p)}const d=ze(e);s.add(n.box(d.width,Lo,d.depth,a,new v(d.centerX,c+Lo/2,d.centerZ)));const h=Math.max(2,d.width*.8);return t&&vt(s,t,h,Math.min(2.4,d.depth*.5),new v(d.centerX,l+.01,d.centerZ),"#f1f5f9"),s}function Y_(n,e){const{frame:t}=n,i=yl({x:e.left,y:e.top});return Vh({at:i,widthPin:e.widthPin,heightPin:e.heightPin,rotation:e.rotationAngle}).map(({pin:s,at:[r,o],side:a})=>{const c=Gt(r),l=Gt(o);return{pin:s,px:c,py:l,x:t.x(c),z:t.z(l),side:a}})}const Do={0:"top",90:"right",180:"bottom",270:"left"},$_={0:[0,0],90:[1,0],180:[1,1],270:[0,1]};function K_(n,e){const t=e.pinDescription[n.pin];return t?n.side==="right"||n.side==="bottom"?`${t}:${n.pin}`:`${n.pin}:${t}`:String(n.pin)}function Mh(n,e,t,i){const s=n.x1-n.x0,r=n.z1-n.z0,o=Math.min(40,2048/Math.max(s,r)),a=ni(s*o,r*o,(c,l,d)=>{var E;const h=A=>(A-n.x0)*o,u=A=>(A-n.z0)*o;if(c.fillStyle=i.background,c.fillRect(0,0,l,d),i.pads)for(const A of t)c.fillStyle="#d8b25a",c.beginPath(),c.arc(h(A.x),u(A.z),.85*o,0,Math.PI*2),c.fill();if(i.notchColor){const A=Do[e.rotationAngle],[D,S]=A==="top"?[l/2,0]:A==="bottom"?[l/2,d]:A==="left"?[0,d/2]:[l,d/2];c.fillStyle=i.notchColor,c.beginPath(),c.arc(D,S,1*o,0,Math.PI*2),c.fill();const[w,I]=$_[e.rotationAngle];c.beginPath(),c.arc(w?l-1.1*o:1.1*o,I?d-1.1*o:1.1*o,.45*o,0,Math.PI*2),c.fill()}const f=.6*o,g=(i.pads?1.2:.35)*o;c.fillStyle=i.labelColor,c.font=`600 ${f}px ${Co}`;for(const A of t){const D=K_(A,e),S=h(A.x),w=u(A.z);if(A.side==="left"||A.side==="right"){c.textBaseline="middle",c.textAlign=A.side==="left"?"left":"right";const I=A.side==="left"?Math.max(0,S)+g:Math.min(l,S)-g;c.fillText(D,I,w,l/2-g*1.5)}else{c.textAlign="center",c.textBaseline=A.side==="top"?"top":"bottom";const I=A.side==="top"?Math.max(0,w)+g:Math.min(d,w)-g;c.fillText(D,S,I,Z*o*.95)}}c.save();const _=(E=i.nameShift)!=null?E:0,m=Do[e.rotationAngle],[p,M]=m==="top"?[0,d]:m==="bottom"?[0,-d]:m==="left"?[l,0]:[-l,0];c.translate(l/2+p*_,d/2+M*_);const x=d>l;x&&c.rotate(-Math.PI/2);const y=x?d:l,T=x?l:d;c.fillStyle=i.text,ph(c,e.name,y*(_?.9-2.2*_:.62),Math.min(T*.22,2.2*o),"700"),c.textAlign="center",c.textBaseline="middle",c.fillText(e.name,0,0),c.restore()});return new Xt({map:a,roughness:i.pads?.45:.6})}function yh(n,e){return[n,n,e,n,n,n]}function $o(n){const e=n.map(i=>i.x),t=n.map(i=>i.z);return{x0:Math.min(...e),x1:Math.max(...e),z0:Math.min(...t),z1:Math.max(...t)}}function J_(n,e,t){const i=new le,s=e.rotationAngle===0||e.rotationAngle===180,r=$o(t),o=.95,a=1.6,c=1.15,l=(E,A)=>{const D=(E+A)/2,S=Math.max(a/2,(A-E)/2-o);return[D-S,D+S]},[d,h]=s?l(r.x0,r.x1):[r.x0-c,r.x1+c],[u,f]=s?[r.z0-c,r.z1+c]:l(r.z0,r.z1),g={x0:d,x1:h,z0:u,z1:f},_=.55,m=3.2,p=n.standard("dip-epoxy",{color:"#1b1d20",roughness:.62}),M=Mh(g,e,t,{background:"#1b1d20",text:"#aab3bd",labelColor:"#7f8a96",notchColor:"#0c0d0f"});i.add(n.box(h-d,m,f-u,yh(p,M),new v((d+h)/2,_+m/2,(u+f)/2)));const x=1.3,y=.4,T=.25;for(const E of t){const A=n.leadMaterial,D=E.side==="left"||E.side==="top"?-1:1;if(E.side==="left"||E.side==="right"){const S=D<0?d:h,w=Math.abs(E.x-S)+T/2;i.add(n.box(w,T,1.1,A,new v((S+E.x)/2+D*T/4,x,E.z))),i.add(n.box(T,x-y,1.1,A,new v(E.x,(x+y)/2,E.z))),i.add(n.box(T,y-Ne,.5,A,new v(E.x,(y+Ne)/2,E.z)))}else{const S=D<0?u:f,w=Math.abs(E.z-S)+T/2;i.add(n.box(1.1,T,w,A,new v(E.x,x,(S+E.z)/2+D*T/4))),i.add(n.box(1.1,x-y,T,A,new v(E.x,(x+y)/2,E.z))),i.add(n.box(.5,y-Ne,T,A,new v(E.x,(y+Ne)/2,E.z)))}}return i}function j_(n,e,t){const i=new le,s=e.rotationAngle===0||e.rotationAngle===180,r=$o(t),o=1.3,a=1.27,c=2.2,l=Do[e.rotationAngle],d=s?{x0:r.x0-o,x1:r.x1+o,z0:r.z0-a-(l==="top"?c:0),z1:r.z1+a+(l==="bottom"?c:0)}:{x0:r.x0-a-(l==="left"?c:0),x1:r.x1+a+(l==="right"?c:0),z0:r.z0-o,z1:r.z1+o},h=1.6,u=gr,f=u-h,g=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22});for(const S of t){Yo(n,i,S.x,S.z,e.mounting==="wire-legs");const w=n.ball(new v(S.x,u,S.z),.8,g);w.scale.y=.45,i.add(w)}const _=n.standard("module-pcb",{color:"#1f4fa3",roughness:.45}),m=Mh(d,e,t,{background:"#1f4fa3",text:"#f1f5f9",labelColor:"#e8eef6",pads:!0,nameShift:.3}),p=(d.x0+d.x1)/2,M=(d.z0+d.z1)/2;i.add(n.box(d.x1-d.x0,h,d.z1-d.z0,yh(_,m),new v(p,f+h/2,M)));const x=n.box(7,1.2,7,n.standard("qfp",{color:"#202327",roughness:.55}),new v(p,u+.6,M));x.rotation.y=Math.PI/4,i.add(x);const y=n.standard("usb-shell",{color:"#c9cfd6",metalness:1,roughness:.25}),T=7.5,E=2.7,A=9,D=(S,w,I)=>I?S+A/2-1:w-A/2+1;return l==="top"||l==="bottom"?i.add(n.box(T,E,A,y,new v(p,u+E/2,D(d.z0,d.z1,l==="top")))):i.add(n.box(A,E,T,y,new v(D(d.x0,d.x1,l==="left"),u+E/2,M))),i}function Q_(n,e){const t=Y_(n,e);if(t.length===0)return null;for(const a of t)n.solder(a.px,a.py);const i=Gh(e.category,e.name),s=i?j_(n,e,t):J_(n,e,t);if(e.mounting!=="socket"&&e.mounting!=="removable")return s;const r=i?gs:4.2,o=Zo(n,t.map(a=>({dx:a.x/Z,dy:a.z/Z})),r);if(!i){const{x0:a,x1:c,z0:l,z1:d}=$o(t),h=e.rotationAngle%180===0;for(const u of h?[l,d]:[a,c])o.add(n.box(h?c-a:1.6,2,h?1.6:d-l,n.blackPlasticMaterial,new v(h?(a+c)/2:u,2,h?u:(l+d)/2)))}return s.position.y=r,o.add(s),o}function Yc(n,e,t){const i=Math.min(1,Math.max(0,(t-n)/(e-n)));return i*i*(3-2*i)}function ex(n,e){const t=Math.min(e,1-e)*n.length,i=n.radius*.45,s=t>=i?1:Math.sqrt(Math.max(0,1-Math.pow(1-t/i,2)));return n.radius*n.shape(e)*s}function $c(n,e,t,i){const s=Math.max(4,Math.round((t-e)*60)),r=[];for(let o=0;o<=s;o++){const a=e+(t-e)*o/s;r.push(new te(ex(n,a)+i,a*n.length))}return new qi(r,28)}function tx(n,e){var s;const t=new le,i=new Se($c(e,0,1,0),e.material);i.castShadow=!0,t.add(i);for(const r of(s=e.bands)!=null?s:[]){const o=n.standard(`band:${r.color}`,{color:r.color,roughness:.5}),a=new Se($c(e,r.at-r.width/2,r.at+r.width/2,.04),o);t.add(a)}return t}const nx=1;function Ko(n,e,t){const i=new le,s=tx(n,t);if(e>=t.length+nx*2){const r=t.radius+.35,o=(e-t.length)/2;s.rotation.z=-Math.PI/2,s.position.set(o,r,0),i.add(s),i.add(n.lead([new v(0,Ne,0),new v(0,r,0),new v(o+.3,r,0)])),i.add(n.lead([new v(e,Ne,0),new v(e,r,0),new v(o+t.length-.3,r,0)]))}else{const o=1+t.length,a=o+.9;s.position.set(0,1,0),i.add(s),i.add(n.lead([new v(0,Ne,0),new v(0,1+.3,0)])),i.add(n.lead([new v(0,o-.3,0),new v(0,a,0),new v(e,a,0),new v(e,Ne,0)]))}return i}const Kc=[.192,.357,.52,.77],ix="#2b2118";function sx(n){return 1-.14*(Yc(.2,.3,n)*(1-Yc(.7,.8,n)))}function rx(n,e,t){const i=t?li(t,"\u03A9"):void 0,s=i!==void 0&&i>0?Wh(i):void 0,r=s?[s.digit1,s.digit2,s.multiplier,s.tolerance]:Kc.map(()=>ix);return Ko(n,e,{length:6.2,radius:1.2,shape:sx,material:n.standard("resistor-body",{color:"#d6bd94",roughness:.6}),bands:Kc.map((o,a)=>({at:o,width:.08,color:r[a]}))})}function ox(n,e){return Ko(n,e,{length:4.4,radius:1.1,shape:()=>1,material:n.standard("diode-body",{color:"#2b2f34",roughness:.35}),bands:[{at:.84,width:.12,color:"#cfd4da"}]})}const ax=[.21,.4,.59,.78];function cx(n,e){return Ko(n,e,{length:6.6,radius:1.45,shape:t=>.84+.16*Math.max(...ax.map(i=>Math.max(0,1-Math.abs(t-i)/.085))),material:n.standard("inductor-body",{color:"#3f3a34",roughness:.45})})}function _r(n,e,t,i,s=0){const r=new le,o=e/2,a=Math.min(o,t),c=Math.min(.8,i);for(const[l,d]of[[0,o-a],[e,o+a]]){const h=[new v(l,Ne,0),new v(l,c,0),new v(d,i,0)];s>0&&h.push(new v(d,i+s,0)),r.add(n.lead(h))}return r}function lx(n,e,t){var d;const i=new le,s=ra.diameter/2,r=ra.thickness/2,o=2.2+s,a=new Se(new dn(1,32,20),n.standard("ceramic-body",{color:"#d99a4e",roughness:.62}));a.scale.set(s,s*.94,r),a.position.set(e/2,o,0),a.castShadow=!0,i.add(a),i.add(_r(n,e,1.25,o-s*.7));const c=t?li(t,"F"):void 0,l=c!==void 0&&c>0&&(d=kh(c))!=null?d:t;if(l)for(const h of[1,-1]){const u=Wt(l,2.8,1.5,"#3a2410");u.position.set(e/2,o,h*(r+.005)),h<0&&(u.rotation.y=Math.PI),i.add(u)}return i}function hx(n,e,t,i){const s=new le,r=t.diameter/2,o=t.height,a=.5,c=e/2,l=[new te(0,0),new te(r-.35,0),new te(r,.3),new te(r,o-1.5),new te(r-.22,o-1.15),new te(r,o-.8),new te(r,o-.3),new te(r-.3,o),new te(0,o)],d=n.standard("electrolytic-sleeve",{color:"#34618f",roughness:.32}),h=new Se(new qi(l,40),d);h.position.set(c,a,0),h.castShadow=!0,s.add(h);const u=ni(256,256,(y,T,E)=>{y.fillStyle="#c3c9d1",y.fillRect(0,0,T,E),y.strokeStyle="#6b737d",y.lineWidth=7,y.lineCap="round",y.beginPath();for(const A of[-90,30,150]){const D=A*Math.PI/180;y.moveTo(T/2,E/2),y.lineTo(T/2+Math.cos(D)*T*.36,E/2+Math.sin(D)*E*.36)}y.stroke()}),f=new Se(new Pt(r-.3,r-.3,.02,40),[n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35}),new Xt({map:u,metalness:.8,roughness:.35}),n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35})]);f.position.set(c,a+o+.005,0),s.add(f);const g=o-2,_=ni(64,512,(y,T,E)=>{y.fillStyle="#dfe6ee",y.fillRect(0,0,T,E),y.fillStyle="#34618f";for(let A=E*.12;A<E*.95;A+=E*.16)y.fillRect(T*.28,A,T*.44,E*.022)}),m=1.1,p=new Se(new Pt(r+.03,r+.03,g,12,1,!0,Math.PI*1.5-m/2,m),new Xt({map:_,roughness:.32,side:Rt}));p.position.set(c,a+.4+g/2,0),s.add(p);const M=i?li(i,"F"):void 0,x=M!==void 0?cr(M,"F"):i;if(x){const y=g/5/r,T=ni(128,640,(A,D,S)=>{A.translate(D/2,S/2),A.rotate(-Math.PI/2),A.fillStyle="#e8eef5",A.textAlign="center",A.textBaseline="middle",A.font=`600 ${D*.62}px Inter, Arial, sans-serif`,A.fillText(x,0,0,S*.9)}),E=new Se(new Pt(r+.03,r+.03,g,12,1,!0,-y/2,y),new Xt({map:T,transparent:!0,roughness:.32,depthWrite:!1}));E.position.copy(p.position),s.add(E)}return s.add(_r(n,e,t.leadPitch/2,a+.2)),s}function Jc(n,e,t,i=5){var A;const s=new le,r=e/2,o=i/5,a=2.5*o,c=Zh(i)/2,l=2.2,d=1*o,h=5.1*o,u=-2.5*o,f=Math.sqrt(c*c-u*u),g=Math.atan2(-f,u),_=new Kt;_.moveTo(u,-f),_.absarc(0,0,c,g,-g,!1),_.lineTo(u,-f);const m=new Vt(_,{depth:d,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=[new te(a,0),new te(a,h)];for(let D=1;D<=10;D++){const S=D/10*Math.PI/2;p.push(new te(Math.cos(S)*a,h+Math.sin(S)*a))}let M;if(t==="rgb"){const D=ni(96,8,(S,w,I)=>{["#ef4444","#22c55e","#3b82f6"].forEach((B,q)=>{S.fillStyle=B,S.fillRect(q*w/3,0,w/3,I)})});M=new Ys({map:D,emissiveMap:D,emissive:"#ffffff",emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.85})}else if(t){const D=(A=bl(t))!=null?A:t;M=new Ys({color:D,emissive:D,emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.8})}else M=new Ys({color:"#eef3f8",roughness:.08,clearcoat:1,transparent:!0,opacity:.45});const x=new Se(m,M);x.position.set(r,l,0);const y=new Se(new qi(p,40),M);y.position.set(r,l+d,0);for(const D of[x,y])D.castShadow=!0,s.add(D);s.add(_r(n,e,1.27,l,3.4*o));const T=Math.min(r,1.27),E=n.standard("led-frame",{color:"#bfc5cc",metalness:1,roughness:.3});return s.add(n.box(1.5*o,1.1*o,.4,E,new v(r-T+.35*o,l+4*o,0))),s.add(n.box(.6*o,.6*o,.4,E,new v(r+T-.1,l+3.8*o,0))),s}const dx=.06,ux={resistor:"#25292f",capacitor:"#b88a55",led:"#eef0ea",diode:"#2b2f34",plain:"#3a4046"};function fx(n,e,t,i,s){var _,m,p;const r=Xh[t.smd],o=t.led?"led":t.symbol==="resistor"?"resistor":t.symbol==="capacitor"?"capacitor":(_=t.leadLabels)!=null&&_.includes("K")?"diode":"plain",a=new le,c=e/2,l=r.length-2*r.terminal,d=((m=t.leadLabels)==null?void 0:m[0])==="K"?-1:1,h=o==="capacitor"?1:o==="led"?.75:r.height,u=n.standard(`smd-body:${o}`,{color:ux[o],roughness:o==="capacitor"?.7:.45});if(r.shape==="sod"){const x=r.terminal+.5;for(const T of[-1,1])a.add(n.box(x,.15,r.terminalWidth,n.leadMaterial,new v(c+T*(r.length/2-x/2),.15/2,0)));a.add(n.box(l,h-.1,r.width,u,new v(c,.1+(h-.1)/2,0)));const y=n.standard("smd-band",{color:"#cfd4da",roughness:.5});a.add(n.box(.35,.02,r.width*.98,y,new v(c+d*(l/2-.45),h+.01,0)))}else{a.add(n.box(l,h,r.width,u,new v(c,h/2,0)));for(const M of[-1,1])a.add(n.box(r.terminal,h+.03,r.width+.03,n.leadMaterial,new v(c+M*(r.length/2-r.terminal/2),(h+.03)/2,0)))}if(o==="resistor"){const M=i?li(i,"\u03A9"):void 0,x=M!==void 0?qh(M):void 0;if(x){const y=Wt(x,l*.9,r.width*.75,"#eef2f6");y.rotation.x=-Math.PI/2,y.position.set(c,h+.005,0),a.add(y)}}else if(o==="led"){const M=s&&s!=="rgb"?(p=bl(s))!=null?p:s:void 0,x=new v(l*.55,.12,r.width*.7);if(s==="rgb")["#ef4444","#22c55e","#3b82f6"].forEach((T,E)=>{const A=n.standard(`smd-lens:${T}`,{color:T,emissive:T,emissiveIntensity:.35,roughness:.2});a.add(n.box(x.x/3,x.y,x.z,A,new v(c+(E-1)*x.x/3,h+x.y/2,0)))});else{const T=n.standard(`smd-lens:${M!=null?M:"clear"}`,M?{color:M,emissive:M,emissiveIntensity:.35,roughness:.2,transparent:!0,opacity:.9}:{color:"#f4f6f8",roughness:.15,transparent:!0,opacity:.75});a.add(n.box(x.x,x.y,x.z,T,new v(c,h+x.y/2,0)))}const y=n.standard("smd-cathode-mark",{color:"#22c55e",roughness:.5});a.add(n.box(.2,.02,r.width*.8,y,new v(c+d*(l/2-.25),h+.01,0)))}const f=new le;f.add(a),f.rotation.x=Math.PI,f.position.y=An-dx;const g=new le;return g.add(f),g}function px(n,e){const t=new le;return t.add(n.box(Math.max(2,e*.6),2,2,n.blackPlasticMaterial,new v(e/2,1.5,0))),t.add(_r(n,e,Math.max(1,e*.3),.5)),t}function mx(n,e){const{frame:t}=n,i=t.point(e.startX,e.startY),s=t.point(e.endX,e.endY),r=i.distanceTo(s);if(r<.01)return null;n.solder(e.startX,e.startY),n.solder(e.endX,e.endY);let o;const a=Sl(e.definitionId),c=a==null?void 0:a.can;if(a!=null&&a.smd)o=fx(n,r,a,e.value,e.color);else if(c)o=hx(n,r,c,e.value);else switch(e.definitionId){case"resistor":o=rx(n,r,e.value);break;case"zener-diode":case"schottky-diode":case"diode":o=ox(n,r);break;case"inductor":o=cx(n,r);break;case"ceramic-capacitor":o=lx(n,r,e.value);break;case"led":o=Jc(n,r,e.color);break;case"led-3mm":o=Jc(n,r,e.color,3);break;default:o=px(n,r)}return o.position.copy(i),o.rotation.y=-Math.atan2(s.z-i.z,s.x-i.x),o}function gx(n,e){const t=new le,i=ze(e),s=5,r=2.5,o=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(i.width,s,i.depth,n.blackPlasticMaterial,new v(i.centerX,s/2,i.centerZ)));const a=(c,l,d,h=n.blackPlasticMaterial)=>{const u=be(c,l,h,new v(d,r,i.centerZ));return u.rotation.z=Math.PI/2,u};return t.add(a(3,1,i.right+.5)),t.add(a(1.8,.1,i.right+1.01,o)),Qe(t,n,e.pinOffsets,.6,.8,.4),t}function _x(n,e){const t=new le,[i,s]=e.pinOffsets.map(({dx:I,dy:B})=>({x:I*Z,z:B*Z})),r=(i.z+s.z)/2,o=.4,a=17.5,c=26.5,l=48.5,d=1.4,h=o+a,u=o+a/2,f=i.x-1.4*Z,g=f-8,_=g,m=_-l,p=(m+_)/2,M=n.standard("battery-9v-jacket",{color:"#1f2a3a",roughness:.45}),x=n.standard("battery-9v-stripe",{color:"#e8a33a",roughness:.45}),y=n.standard("battery-9v-metal",{color:"#b9c1ca",metalness:.95,roughness:.3}),T=(I,B=u,q=r)=>new v(I,B,q);t.add(n.box(l-2*d,a,c,M,T(p)));for(const I of[m+d/2,_-d/2])t.add(n.box(d,a-.3,c-.3,y,T(I)));for(const I of[-1,1])t.add(n.box(l-2*d,.12,.8,x,T(p,h+.06,r+I*(c/2-2.5))));vt(t,"9V",18,11,T(p-1.5,h+.02),"#f1f5f9"),vt(t,"+",3,3,T(_-4.2,h+.02,i.z),"#f1f5f9"),vt(t,"\u2212",3,3,T(_-4.2,h+.02,s.z),"#f1f5f9"),t.add(n.box(f-g,14,24,n.blackPlasticMaterial,T((g+f)/2)));const E=n.standard("battery-snap-red",{color:"#d63a32",roughness:.5}),A=n.standard("battery-snap-black",{color:"#232529",roughness:.5}),D=.65,S=2.4,w=1;for(const[I,B]of[[i,E],[s,A]]){const q=[T(f-.5,u,I.z),T(I.x-S,u,I.z)];for(let P=1;P<=6;P++){const N=P/6*Math.PI/2;q.push(T(I.x-S+S*Math.sin(N),u-S+S*Math.cos(N),I.z))}q.push(T(I.x,w,I.z)),t.add(n.bentWire(q,D,B)),t.add(n.lead([T(I.x,w+.5,I.z),T(I.x,Ne,I.z)]))}return t}function jc(n,e){const t=new le,i=m=>new v(0,m,0),s=n.standard("post-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),r=n.standard(`post-plastic:${e}`,{color:e,roughness:.45}),o=n.standard(`post-knurl:${e}`,{color:e,roughness:.5,flatShading:!0}),a=n.standard("post-hole",{color:"#0c0e11",roughness:.9}),c=1.2;t.add(n.box(2.4,c-Ne,.5,n.leadMaterial,i((c+Ne)/2))),t.add(be(3.2,.5,s,i(c+.25))),t.add(be(2,3.2,s,i(c+.5+1.6)));const l=new Se(new Pt(6.3,6.3,2.6,6),s);l.rotation.y=Math.PI/6,l.position.copy(i(c+.5+1.3)),l.castShadow=!0,t.add(l);const d=c+3.1,h=5,u=11;t.add(be(4.5,h,r,i(d+h/2)));const f=d+h,g=new Se(new Pt(5.5,5.5,u,24),o);g.position.copy(i(f+u/2)),g.castShadow=!0,t.add(g);const _=f+u;return t.add(be(4.4,.4,r,i(_+.2))),t.add(be(2.45,.2,s,i(_+.5))),t.add(be(1.9,.3,a,i(_+.55))),t}const Sh="#1c1f23",ii="#c7ced6",xr="#2a5fbf",pn="#d9b45b",xx="#b98a5f",vx="#0c1116",si="#40464e",Je=(n,e,t,i,s,r,o=0)=>({kind:"box",x:n,z:e,w:t,d:i,h:s,color:r,on:o}),Ut=(n,e,t,i,s,r=0)=>({kind:"box",x:n,z:e,w:t,d:i,h:s,color:ii,metal:!0,on:r}),at=(n,e,t,i,s=1,r=0)=>Je(n,e,t,i,s,Sh,r),Tt=(n,e,t,i,s,r=!1,o=0)=>({kind:"can",x:n,z:e,r:t,h:i,color:s,metal:r,on:o}),tt=(n,e,t,i,s,r=0,o)=>({kind:"text",x:n,z:e,w:t,d:i,text:s,on:r,color:o}),At=(...n)=>n.map(([e,t])=>Je(e,t,1.6,.8,.5,xx)),on=(n,...e)=>e.flatMap(([t,i])=>[Tt(t,i,n+.35,.03,pn,!0),Tt(t,i,n,.04,vx)]),Qc=(n,e)=>[Je(n,e,9.5,4.8,5,xr),Tt(n-3.4,e,.95,.3,pn,!0,5),Je(n-3.4,e,1.5,.28,.32,si,5)],Mx=(n,e)=>[Je(n,e,3.6,3.6,1.8,xr),Tt(n,e,1.05,.25,pn,!0,1.8),Je(n,e,1.6,.28,.27,si,1.8)],el=(n,e)=>[Tt(n,e,1.6,1.1,xr),Tt(n,e,.95,.15,pn,!0,1.1),Je(n,e,1.5,.26,.17,si,1.1)],so=(n,e,t,i)=>[Je(n,e,t,t,i,"#2b2e33"),Tt(n,e,t*.4,.06,"#b6793d",!0,i),Tt(n,e,t*.24,.1,"#3b3f45",!1,i)],ro=(n,e,t,i)=>[Tt(n,e,t,i,"#1d2733"),Tt(n,e,t*.88,.05,ii,!0,i),Je(n,e,t*1.5,.18,.07,"#6c7681",i),Je(n,e,.18,t*1.5,.07,"#6c7681",i)],yx=(n,e,t,i,s,r)=>[Je(n,e,t*i,s,r,"#218454"),...Array.from({length:t},(o,a)=>{const c=n+(a-(t-1)/2)*i;return[Tt(c,e-.8,i*.34,.08,"#0b261b",!1,r),Tt(c,e-.8,i*.27,.14,ii,!0,r),Je(c,e-.8,i*.42,.34,.16,si,r)]}).flat()];function oo(n,e,t,i,s,r=!1,o=0){const c=[],l=r?i:t,d=r?t:i;for(let h=0;h<s;h++){const u=-l/2+h*l/(s-1);if(c.push(r?Je(n,e+u,d,.55,.05,pn,o):Je(n+u,e,.55,d,.05,pn,o)),h===s-1)continue;const f=(h%2===0?1:-1)*(d-.55)/2,g=l/(s-1),_=u+g/2;c.push(r?Je(n+f,e+_,.55,g+.55,.05,pn,o):Je(n+_,e+f,g+.55,.55,.05,pn,o))}return c}const Sx=(n,e,t)=>{n.fillStyle="#05101a",n.fillRect(0,0,e,t),n.fillStyle="#f6d24b",n.fillRect(e*.06,t*.08,e*.6,t*.1),n.fillStyle="#58c8ee",[[.06,.8],[.06,.66],[.06,.74],[.06,.5]].forEach(([i,s],r)=>n.fillRect(e*i,t*(.32+r*.16),e*s,t*.07))},bx=(n,e,t)=>{n.fillStyle="#2146b0",n.fillRect(0,0,e,t);const i=16,s=2,r=e*.052,o=t*.38,a=(e-i*r)/(i+1),c=(t-s*o)/(s+1),l=["PERFBOARD","DESIGNER"];n.textAlign="center",n.textBaseline="middle",n.font=`600 ${o*.82}px monospace`;for(let d=0;d<s;d++)for(let h=0;h<i;h++){const u=a+h*(r+a),f=c+d*(o+c);n.fillStyle="#3a5fd0",n.fillRect(u,f,r,o);const g=l[d][h];g&&(n.fillStyle="#f4f7ff",n.fillText(g,u+r/2,f+o/2))}},tl=()=>[...on(1.1,[-11.6,-11.8],[11.6,-11.8],[-11.6,11.8],[11.6,11.8]),Je(0,1.4,26.6,19.5,1,"#080b0f"),{kind:"screen",x:0,z:.4,w:21.8,d:11,paint:Sx,on:1},Je(0,12.6,7,2.2,.15,"#c98a33")],bh={"oled-ssd1306-i2c":tl(),"oled-ssd1306-spi":tl(),"lcd-1602":[...on(1.5,[-37.5,-15.5],[37.5,-15.5],[-37.5,15.5],[37.5,15.5]),{kind:"box",x:0,z:1,w:71,d:26,h:6.5,color:"#3a4048",metal:!0},{kind:"screen",x:0,z:1,w:64.5,d:14,paint:bx,on:6.5}],"mpu6050-gy521":[...on(1.2,[-8.4,-5.9],[8.4,-5.9]),at(0,-1.4,4,4,.9),at(5.4,1.9,3,1.6,1.1),...At([-5.2,-3.2],[-5.2,-1],[5.2,-3.2],[5.2,-1]),tt(-1.5,3.3,11,2.2,"GY-521")],"bme280-i2c":[...on(1,[-3.9,-6],[3.9,-6]),Ut(0,-3,2.5,2.5,.9),at(0,.9,2.8,1.4,.9),...At([-3.7,.9],[3.7,.9]),tt(0,3.4,9,1.9,"BME280")],"bmp280-6pin":[...on(1,[-6,-4.4],[6,-4.4]),Ut(0,-3,2,2,.8),...At([-3.6,-1],[3.6,-1]),tt(0,1.3,10,2,"BMP280")],"ads1115-module":[...on(1.2,[-12.2,-7.2],[12.2,-7.2]),at(0,-3,3.6,2,1),...At([-6.5,.4],[-4.4,.4],[4.4,.4],[6.5,.4]),tt(0,3.6,14,2.6,"ADS1115")],"esp-01":[...oo(-1.9,-8.9,7.6,4.8,5,!0),at(0,-1.6,4.6,4.6,.9),tt(0,-1.6,4,1.4,"8266",.9,"#c8d0d8"),at(1,4,3.2,1.6,1.2),Ut(-4.8,-1.9,1.8,2.6,.9)],nrf24l01:[...oo(10.9,0,4.8,12.4,6),at(.2,-2,3.6,3.6,.9),Ut(-.5,3.9,8.6,3,2.3),tt(-.5,3.9,7,1.7,"16.000",2.3,si),...At([5.4,-5],[5.4,-3.4],[5.4,-.5],[-4.8,-5],[-4.8,-3.4])],"hc-05":[Je(0,-6.1,12.7,24,.9,"#2d7d58"),...oo(0,-14.8,9.6,3.6,7,!1,.9),at(0,-7.2,5.6,5.6,.8,.9),at(0,-.2,4.6,2.2,.8,.9),tt(0,9.2,9,2.4,"HC-05"),at(-3.8,12.9,2.4,1.5,1),Ut(3.8,12.9,2.8,2.4,1.2)],"gps-neo6m":[...on(1.5,[-11,-16],[11,-16],[-11,13.2],[11,13.2]),Ut(0,-5.4,12.6,12.2,2.4),tt(0,-5.4,9,2.2,"NEO-6M",2.4,si),Ut(-3,4.7,5,3.2,1.6),Je(5.9,4.4,2.6,2.6,.5,pn),Tt(5.9,4.4,.8,.8,ii,!0,.5),tt(0,12.3,7,2.2,"GPS")],"ds3231-module":[...on(1.5,[-9,-17],[9,-17]),Tt(0,-8.2,7.8,3.2,"#b7bec6",!0),Tt(0,-8.2,6,.06,"#dbe0e5",!0,3.2),tt(0,-8.2,8,2.4,"CR2032",3.28,si),at(-1,4.7,8.2,5.4,1.9),tt(-1,4.7,7,1.8,"DS3231",1.9,"#c8d0d8"),at(6.6,3.9,3,2.2,1.2),...At([-7.4,10],[-5.3,10],[5.3,10],[7.4,10]),tt(0,13.2,7,2.2,"RTC")],"microsd-module":[...on(1.3,[-10.4,-19.4],[10.4,-19.4],[-10.4,13.2],[10.4,13.2]),Ut(0,-11.6,15.2,17.2,1.8),Je(0,-12.6,11.2,10.6,.06,"#20242a",1.8),tt(0,-12.6,8.5,2.4,"microSD",1.87),Je(0,-4.6,13.2,2.6,.06,"#8b949e",1.8),at(-3,3.9,4.6,2.8,1.2),at(4.6,3.9,3,1.8,1.1),...At([-3,8.4],[1.5,8.4],[5,8.4]),tt(0,12.8,12,2.6,"SD CARD")],"lm2596-module":[...ro(-16,0,3.8,7.5),...ro(16,0,3.8,7.5),...so(-5.7,-3.1,8.6,4),at(5.4,-2.7,6.6,4.4,1.8),Ut(5.4,-6,4.4,1.4,.45),tt(5.4,-2.7,5.6,1.6,"LM2596",1.8,"#c8d0d8"),...Qc(-3,6),at(9.2,5.6,3,2.4,1.4)],"mp1584-module":[...so(4.3,-.5,6.3,3),at(-3.4,-2.7,3.6,2.4,1),tt(-3.4,-2.7,3.2,1,"1584",1,"#c8d0d8"),...Mx(-5,3),...At([-.2,3],[-.2,4.6])],"mt3608-module":[...so(-6.8,0,6.3,3),at(1.2,-3,2.8,1.8,1),tt(1.2,-3,2.5,.8,"3608",1,"#c8d0d8"),...Qc(6,2.6),...At([-1,1.6],[-1,3.4],[10.5,-3.8],[10.5,-2.2])],"tp4056-module":[Ut(-10,0,5.6,7.4,2.8),Je(-12.85,0,.12,5.4,1.4,"#20242a",.7),at(-.7,0,4.4,3.2,1.4),tt(-.7,0,3.8,1.1,"TP4056",1.4,"#c8d0d8"),Je(-.7,-5.4,1.2,.8,.5,"#ef4444"),Je(1.5,-5.4,1.2,.8,.5,"#3b82f6"),at(6.4,-2.3,2.8,1.8,1),at(6.4,2.3,2.3,2.3,1),...At([-2.8,5.4],[-.7,5.4],[1.4,5.4])],a4988:[at(0,-2,5,5,.9),tt(0,-2,4.4,1.3,"A4988",.9,"#c8d0d8"),...el(0,6.3),...At([-2.7,-7.1],[0,-7.1],[2.7,-7.1])],drv8825:[at(0,2,5,5,.9),tt(0,2,4.4,1,"DRV8825",.9,"#c8d0d8"),...el(0,-6.3),...At([-2.7,7.1],[0,7.1],[2.7,7.1])],"relay-module":[Je(0,-4.2,15.2,19,15.5,xr),tt(0,-6.4,12,2.6,"SONGLE",15.5),tt(0,-2.6,12.5,2.2,"SRD-05VDC",15.5),...yx(0,-20.4,3,6.35,7.6,10),at(-4,10.7,2.6,1.7,1),Ut(2,10,3,2,1.2),Tt(7,10.6,.65,.7,"#ef4444"),...At([-4.5,14.6],[-1,14.6],[3,14.6]),tt(0,18.7,10,2.8,"RELAY")],"dfplayer-mini":[Ut(0,-5.4,12.7,10.2,1.8),Je(0,-6.2,9.6,6.6,.06,"#20242a",1.8),tt(0,-6.2,5,2.4,"TF",1.87),at(0,4.4,4.9,3.2,1.2),...At([-4.6,8.5],[-1.5,8.5],[1.5,8.5],[4.6,8.5])],"arduino-pro-mini":[{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:Sh,turn:Math.PI/4},tt(0,0,4,1.4,"328P",1.2,"#c8d0d8"),Ut(0,-10.5,4,2.8,1.3),Tt(0,-10.5,.85,.4,"#2a2f36",!1,1.3),Ut(0,10.8,3.4,1.8,.9),...At([-2,13.3],[0,13.3],[2,13.3]),...Array.from({length:6},(n,e)=>Tt((e-2.5)*Z,-15.2,.6,.03,pn,!0)),tt(0,6.6,8,1.9,"PRO MINI")],"micro-usb-breakout":[Ut(0,-4.7,6.9,5.3,2.7),Je(0,-7.4,5.2,.12,1.3,"#20242a",.7),...on(1.3,[-6,.1],[6,.1]),tt(0,2,6,2.2,"USB")],"pir-hc-sr501":[...on(1,[-14,0],[14,0]),Je(0,0,24.2,24.2,3,"#ecece5"),{kind:"dome",x:0,z:0,r:11.5,h:11,color:"#f8f8f3",on:3}],"usb-c-power-breakout":[{kind:"pill",x:0,z:-2.49,w:8.94,d:7.32,h:3.26,color:ii,metal:!0},{kind:"pill",x:0,z:-6.2,w:7,d:.14,h:2.1,color:"#20242a",on:.58},...At([-3.63,2.03],[3.63,2.03])],"pam8403-module":[at(-.8,-6.6,7.9,4.6,1.6),tt(-.8,-6.6,6.6,1.6,"PAM8403",1.6,"#c8d0d8"),...ro(-3.4,1.4,3,5.4),...At([5.6,-10],[5.6,-7.6],[5.6,-4.4],[4.6,1.2],[4.6,3]),Je(-1.4,9.3,12.4,9.4,9,"#1c8a78"),Ut(6.1,9.3,2.6,9.4,9),{kind:"rod",x:7.4,z:9.3,r:3.4,length:3.4,color:ii,metal:!0,on:4.5},{kind:"rod",x:10.8,z:9.3,r:3,length:11,color:"#dfe3e8",metal:!0,on:4.5}]};function Ex(n){return n in bh}function wx(n,e,t,i){var c,l,d;const s=vh(n,t,"",i),r=ze(t),o=(h,u,f)=>new v(r.centerX+h,gr+u,r.centerZ+f),a=(h,u=!1)=>n.standard(`breakout:${h}:${u}`,u?{color:h,metalness:1,roughness:.3}:{color:h,roughness:.55});for(const h of(c=bh[e])!=null?c:[]){const u=(l=h.on)!=null?l:0;if(h.kind==="box"){const f=n.box(h.w,h.h,h.d,a(h.color,h.metal),o(h.x,u+h.h/2,h.z));h.turn&&(f.rotation.y=h.turn),s.add(f)}else if(h.kind==="can")s.add(be(h.r,h.h,a(h.color,h.metal),o(h.x,u+h.h/2,h.z)));else if(h.kind==="screen"){const g=ni(h.w*24,h.d*24,h.paint),_=new Se(new mn(h.w,h.d),new Xt({map:g,roughness:.3,emissive:"#ffffff",emissiveMap:g,emissiveIntensity:.25}));_.rotation.x=-Math.PI/2,_.position.copy(o(h.x,u+.02,h.z)),s.add(_)}else if(h.kind==="rod"){const f=be(h.r,h.length,a(h.color,h.metal),o(h.x+h.length/2,u,h.z));f.rotation.z=Math.PI/2,s.add(f)}else if(h.kind==="dome"){const f=n.standard(`breakout-dome:${h.color}`,{color:h.color,roughness:.4,flatShading:!0}),g=new Se(new dn(h.r,16,6,0,Math.PI*2,0,Math.PI/2),f);g.scale.y=h.h/h.r,g.position.copy(o(h.x,u,h.z)),g.castShadow=!0,s.add(g)}else if(h.kind==="pill"){const f=a(h.color,h.metal),g=h.h/2,_=Math.max(0,h.w-h.h);s.add(n.box(_,h.h,h.d,f,o(h.x,u+g,h.z)));for(const m of[-1,1]){const p=be(g,h.d,f,o(h.x+m*_/2,u+g,h.z));p.rotation.x=Math.PI/2,s.add(p)}}else vt(s,h.text,h.w,h.d,o(h.x,u+.02,h.z),(d=h.color)!=null?d:"#eef3f8")}return s}function Tx(n,e,t){var g;const i=new le,s=ze(e),r=20,o=1.6,a=2.5,c=.8,l=a+r/2,d=n.standard("sr04-pcb",{color:(g=e.bodyColor)!=null?g:"#1a4fa0",roughness:.45}),h=n.standard("sr04-can",{color:ii,metalness:1,roughness:.3}),u=n.standard("sr04-mesh",{color:"#30353c",roughness:.85});i.add(n.box(s.width,r,o,d,new v(s.centerX,l,c)));for(const _ of e.pinOffsets){const m=_.dx*Z;Yo(n,i,m,_.dy*Z,t,a+1.5)}for(const _ of[-1,1]){const m=be(8,12,h,new v(s.centerX+_*13,l,c+6.8));m.rotation.x=Math.PI/2,i.add(m);const p=be(6.6,.1,u,new v(s.centerX+_*13,l,c+12.85));p.rotation.x=Math.PI/2,i.add(p)}i.add(n.box(8,3,1.8,h,new v(s.centerX,l+5.6,c+1.7)));const f=Wt("HC-SR04",9,2.4,"#eef3f8");return f.position.set(s.centerX,l,c+.82),i.add(f),i}function Ax(n,e){const t=new le,i=ze(e),s=.5,r=3.2,o=s+r,a=n.standard("bridge-epoxy",{color:"#1b1d20",roughness:.62});t.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),Qe(t,n,e.pinOffsets,s+1,.5,.3);for(const{dx:c,dy:l}of e.pinOffsets){const d=c*2.54,h=d<i.centerX?i.left:i.right;t.add(n.box(Math.abs(d-h)+.3,.3,.8,n.leadMaterial,new v((d+h)/2,s+1,l*2.54)))}return vt(t,"DF10M",i.width*.7,1.6,new v(i.centerX,o+.01,i.centerZ),"#aab3bd"),t}function Rx(n,e){const t=new le,i=ze(e),s=Math.min(i.width,i.depth)/2,r=1.2,o=9.5,a=new Kt;a.absarc(0,0,s,0,Math.PI*2,!1);const c=new us;c.absarc(0,0,1.2,0,Math.PI*2,!0),a.holes.push(c);const l=new Vt(a,{depth:o,bevelEnabled:!1,curveSegments:32});l.rotateX(-Math.PI/2);const d=new Se(l,n.blackPlasticMaterial);return d.position.set(i.centerX,r,i.centerZ),d.castShadow=!0,t.add(d),t.add(be(s-.2,.3,n.blackPlasticMaterial,new v(i.centerX,r+.15,i.centerZ))),vt(t,"+",1.8,1.8,new v(i.centerX-s*.62,r+o+.01,i.centerZ)),e.pinOffsets.forEach((h,u)=>{const f=i.centerX+(u===0?-3.25:3.25);t.add(n.lead([new v(h.dx*Z,Ne,h.dy*Z),new v(h.dx*Z,.2,h.dy*Z),new v(f,r+.3,i.centerZ)]))}),t}function nl(n,e,t){const i=new le,s=ze(e),r=1.2,o=t.diameter*.75,a=n.standard(`cell-wrap-${t.wrap}`,{color:t.wrap,roughness:.4}),c=n.standard("cell-metal",{color:"#c3c9d0",metalness:.95,roughness:.28});i.add(n.box(s.width,r,s.depth,n.blackPlasticMaterial,new v(s.centerX,r/2,s.centerZ)));for(const u of[-1,1])i.add(n.box(1.6,o,s.depth,n.blackPlasticMaterial,new v(s.centerX+u*(s.width/2-.8),r+o/2,s.centerZ))),i.add(n.box(s.width,o*.5,1,n.blackPlasticMaterial,new v(s.centerX,r+o*.25,s.centerZ+u*(s.depth/2-.5))));const l=t.plusTowardRight.length,d=s.depth/l,h=r+t.diameter/2+.3;return t.plusTowardRight.forEach((u,f)=>{const g=s.back+(f+.5)*d,_=be(t.diameter/2,t.length-1.5,a,new v(s.centerX,h,g));_.rotation.z=Math.PI/2,i.add(_);const m=s.centerX+(u?1:-1)*(t.length/2-.75),p=be(t.diameter*.2,1.5,c,new v(m,h,g));p.rotation.z=Math.PI/2,i.add(p)}),Qe(i,n,e.pinOffsets,r*.5,.8,.4),i}function Cx(n,e,t){const i=new le,s=ze(e),r=1,o=5.5,a=n.standard("resonator-orange",{color:"#d78736",roughness:.6});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=Wt(t||"4.00",s.width*.8,1.6,"#47321c");return c.position.set(s.centerX,r+o*.6,s.front+.01),i.add(c),e.pinOffsets.forEach((l,d)=>{i.add(n.lead([new v(l.dx*Z,Ne,l.dy*Z),new v(l.dx*Z,.2,l.dy*Z),new v(s.centerX+(d-1)*2.5,r+.2,s.centerZ)]))}),i}function Px(n,e){const t=new le,i=ze(e),s=2.2,r=3.2,o=i.centerX+.4,a=n.standard("coin-cell",{color:"#c3c9d0",metalness:.95,roughness:.28}),c=n.standard("coin-clip",{color:"#d8dde3",metalness:.9,roughness:.3});t.add(be(Math.min(i.width,i.depth)/2,s,n.blackPlasticMaterial,new v(i.centerX,s/2,i.centerZ))),t.add(be(10,r,a,new v(o,s+r/2,i.centerZ))),vt(t,"CR2032 +",11,2.6,new v(o,s+r+.01,i.centerZ),"#5b6570");const d=e.pinOffsets[0].dx*Z;return t.add(n.box(8,.4,4,c,new v(d+3.2,s+r+.25,i.centerZ))),t.add(n.box(.4,s+r,4,c,new v(d-.6,(s+r)/2,i.centerZ))),Qe(t,n,e.pinOffsets,s*.5,.6,.4),t}function Lx(n,e,t){const i=new le,s=ze(e),r=.8,o=3.5,a=n.standard("crystal-can",{color:"#c3c9d0",metalness:.95,roughness:.3}),c=(l,d,h,u)=>{const f=d/2,g=(l-d)/2,_=new Kt;_.absarc(g,0,f,-Math.PI/2,Math.PI/2,!1),_.absarc(-g,0,f,Math.PI/2,Math.PI*1.5,!1),_.closePath();const m=new Vt(_,{depth:h,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=new Se(m,a);p.position.set(s.centerX,u,s.centerZ),p.castShadow=!0,i.add(p)};return c(s.width,s.depth,.45,r),c(s.width-.5,s.depth-.5,o-.35,r+.35),vt(i,t||"HC-49US",s.width*.72,1.5,new v(s.centerX,r+o+.01,s.centerZ),"#424951"),e.pinOffsets.forEach((l,d)=>{i.add(n.lead([new v(l.dx*Z,Ne,l.dy*Z),new v(l.dx*Z,.2,l.dy*Z),new v(s.centerX+(d===0?-2.44:2.44),r+.2,s.centerZ)]))}),i}function Dx(n,e){const t=Math.sqrt(n*n-e*e),i=Math.asin(e/n),s=new Kt;return s.moveTo(-t,e),s.lineTo(t,e),s.absarc(0,0,n,i,-i,!0),s.lineTo(-t,-e),s.absarc(0,0,n,Math.PI+i,Math.PI-i,!0),s}function il(n,e,t,i,s,r,o){const a=new Se(new Vt(Dx(n,e),{depth:t,bevelEnabled:!1,curveSegments:16}),o);return a.rotation.y=Math.PI/2,a.position.set(i,s,r),a.castShadow=!0,a}function Ix(n,e){const t=new le,i=e.pinOffsets.map(({dx:y,dy:T})=>new v(y*Z,0,T*Z)),s=(i[0].z+i[i.length-1].z)/2,r=10.05,o=7.55,a=.3,c=a+o,l=i[0].x-.9*Z,d=4.9,h=25.1-d,u=l-d,f=u-h,g=n.standard("motor-can",{color:"#b9c1ca",metalness:.9,roughness:.35}),_=n.standard("motor-cap",{color:"#e9e4d6",roughness:.6}),m=n.standard("motor-tab",{color:"#d9c27a",metalness:.9,roughness:.35}),p=n.standard("motor-vent",{color:"#3b3f45",roughness:.8}),M=n.standard("motor-shaft",{color:"#dfe3e8",metalness:.9,roughness:.25}),x=(y,T,E,A)=>{const D=be(y,T,A,new v(E+T/2,c,s));return D.rotation.z=Math.PI/2,D};t.add(il(r,o,h,f,c,s,g)),t.add(il(r-.35,o-.3,d,u,c,s,_)),t.add(n.box(1.4,.1,4,p,new v(u+d*.55,c+o-.25,s))),t.add(x(3.075,1.7,f-1.7,g)),t.add(x(1,8,f-8,M));for(const y of i){const T=l-.5,E=y.x+.6;t.add(n.box(E-T,.4,2.2,m,new v((T+E)/2,c,y.z))),t.add(n.lead([new v(y.x,c+.2,y.z),new v(y.x,Ne,y.z)]))}return t}function Ux(n,e){const t=new le,i=ze(e),s=10.7,r=6.5,o=3.5,a=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(i.width-o,s-.6,i.depth-.4,n.blackPlasticMaterial,new v(i.left+(i.width-o)/2,(s-.6)/2,i.centerZ))),t.add(n.box(o,s,i.depth,n.blackPlasticMaterial,new v(i.right-o/2,s/2,i.centerZ)));const c=(l,d,h,u=a)=>{const f=be(l,d,u,new v(h,r,i.centerZ));return f.rotation.z=Math.PI/2,f};t.add(c(3.2,.1,i.right+.01)),t.add(c(1,1.2,i.right-.5,n.leadMaterial));for(const l of e.pinOffsets){const d=l.dx*Z,h=l.dy*Z,u=h>=i.back&&h<=i.front;t.add(n.lead(u?[new v(d,Ne,h),new v(d,.6,h)]:[new v(d,Ne,h),new v(d,3,h),new v(d,3,i.back+.3)]))}return t}function sl(n,e,t,i,s){const r=new le,o=ze(e),a=1,c=n.standard(`dht-${t}`,{color:t,roughness:.6}),l=n.standard("dht-vent",{color:"#30353c",roughness:.8});r.add(n.box(o.width,i,o.depth,c,new v(o.centerX,a+i/2,o.centerZ)));const d=Math.max(3,Math.floor(o.width/2.4)),h=Math.max(3,Math.floor(i*.55/2.4));for(let f=0;f<d;f++)for(let g=0;g<h;g++){const _=o.left+(f+.5)*o.width/d,m=a+i*.92-(g+.5)*2.4;r.add(n.box(1.2,1.5,.06,l,new v(_,m,o.front+.02)))}const u=Wt(s,o.width*.7,1.8,"#4b5563");return u.position.set(o.centerX,a+i*.2,o.front+.01),r.add(u),Qe(r,n,e.pinOffsets,a+.3,.5,.3),r}function Nx(n,e){const t=new le,i=ze(e),s=.5,r=4.5,o=s+r,a=n.standard("dip-switch-red",{color:"#b5282e",roughness:.5}),c=n.standard("dip-switch-actuator",{color:"#f5efe2",roughness:.55});return t.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),[...new Set(e.pinOffsets.map(d=>d.dx))].sort((d,h)=>d-h).forEach((d,h)=>{const u=d*Z;t.add(n.box(1.8,.08,3.1,n.blackPlasticMaterial,new v(u,o+.02,i.centerZ))),t.add(n.box(1.45,.75,1.25,c,new v(u,o+.4,i.centerZ+.7))),vt(t,String(h+1),1.7,1.1,new v(u,o+.01,i.front-.9))}),vt(t,"ON",Math.min(i.width-1,4),1.1,new v(i.centerX,o+.01,i.back+1)),Qe(t,n,e.pinOffsets,s+.3),t}function Ox(n,e){const t=new le,i=ze(e),s=9.55,r=7,o=.5,a=11,c=o+a/2,l=i.left+s,d=l+r,h=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3}),u=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),f=n.standard("pot-body",{color:"#2d3138",roughness:.55}),g=s*.45,_=s-g+1;t.add(n.box(_,a,i.depth,f,new v(i.left+_/2,c,i.centerZ))),t.add(n.box(g,a+.3,i.depth+.2,h,new v(l-g/2,c,i.centerZ)));const m=(p,M,x,y)=>{const T=be(p,M,y,new v(x+M/2,c,i.centerZ));return T.rotation.z=Math.PI/2,T};return t.add(m(3.5,r,l,h)),t.add(m(3,i.right-d,d,u)),t.add(n.box(.5,6.1,.7,n.blackPlasticMaterial,new v(i.right-.1,c,i.centerZ))),Qe(t,n,e.pinOffsets,o+.2,.9,.4),t}function Fx(n,e){const t=new le,i=ze(e),s=4.85,r=2,o=4.5,a=r+o,c=n.standard("mic-can",{color:"#9aa3ad",metalness:.9,roughness:.35}),l=n.standard("mic-felt",{color:"#1d2025",roughness:.95});return t.add(be(s,o,c,new v(i.centerX,r+o/2,i.centerZ))),t.add(be(s-.9,.08,l,new v(i.centerX,a+.04,i.centerZ))),Qe(t,n,e.pinOffsets,r+.2,.45,.45),t}function Bx(n,e,t){const i=new le,s=ze(e),r=1,o=6.5,a=n.standard("film-capacitor-red",{color:"#b62a32",roughness:.5});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=t?li(t,"F"):void 0,l=c!==void 0?cr(c,"F"):t||"MKS 2",d=Wt(l,s.width*.84,1.5,"#f0d9b1");return d.position.set(s.centerX,r+o*.58,s.front+.01),i.add(d),vt(i,"WIMA",s.width*.8,1.3,new v(s.centerX,r+o+.01,s.centerZ),"#f0d9b1"),e.pinOffsets.forEach((h,u)=>{i.add(n.lead([new v(h.dx*Z,Ne,h.dy*Z),new v(h.dx*Z,.2,h.dy*Z),new v(s.centerX+(u===0?-2.5:2.5),r+.2,s.centerZ)]))}),i}function zx(n,e){const t=new le,i=ze(e),s=2,r=8,o=8.7,a=15.6,c=s+r+o,l=T=>new v(i.centerX,T,i.centerZ),d=n.standard("footswitch-base",{color:"#1d4f94",roughness:.5}),h=n.standard("footswitch-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),u=n.standard("footswitch-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),f=n.standard("footswitch-cap",{color:"#dfe3e8",metalness:.9,roughness:.25});t.add(n.box(i.width,r,i.depth,d,l(s+r/2))),t.add(n.box(a,o,a,h,l(s+r+o/2)));const g=9;t.add(be(6,g,u,l(c+g/2))),t.add(be(7.6,.6,h,l(c+2.2)));const _=new Se(new Pt(8.1,8.1,2.4,6),h);_.rotation.y=Math.PI/6,_.position.copy(l(c+3.8)),_.castShadow=!0,t.add(_);const m=c+g,p=2.4,M=3;t.add(be(3.2,p,h,l(m+p/2)));const x=m+p;t.add(be(4.7,M,f,l(x+M/2)));const y=new Se(new dn(4.7,32,12,0,Math.PI*2,0,Math.PI/2),f);y.scale.y=.3,y.position.copy(l(x+M)),y.castShadow=!0,t.add(y);for(const{dx:T,dy:E}of e.pinOffsets)t.add(n.box(1.9,s-Ne,.5,n.leadMaterial,new v(T*Z,(s+Ne)/2,E*Z)));return t}function Hx(n,e,t){const i=new le,s=ze(e),r=.4,o=3.2,a=r+o,c=a+3.4,l=n.standard("fuse-clip",{color:"#cfd5db",metalness:.9,roughness:.3}),d=n.standard("fuse-glass",{color:"#d9eef7",roughness:.08,transparent:!0,opacity:.45}),h=n.standard("fuse-element",{color:"#8f9aa5",metalness:.8,roughness:.4});i.add(n.box(s.width,o,s.depth,n.blackPlasticMaterial,new v(s.centerX,r+o/2,s.centerZ)));for(const f of[-1,1])i.add(n.box(1.2,c+2.8-a,s.depth,n.blackPlasticMaterial,new v(s.centerX+f*(s.width/2-.6),(a+c+2.8)/2,s.centerZ)));const u=(f,g,_,m=l)=>{const p=be(f,g,m,new v(_,c,s.centerZ));return p.rotation.z=Math.PI/2,p};i.add(u(2.3,15,s.centerX,d)),i.add(u(.12,15,s.centerX,h));for(const f of[-1,1]){const g=s.centerX+f*7.4;i.add(u(2.5,5.2,g)),i.add(n.box(4,c-a,.35,l,new v(g,(a+c)/2,s.centerZ-2.6))),i.add(n.box(4,c-a,.35,l,new v(g,(a+c)/2,s.centerZ+2.6)))}if(t){const f=Wt(t,s.width*.4,1.6,"#e2e8f0");f.position.set(s.centerX,r+o/2,s.front+.01),i.add(f)}Qe(i,n,e.pinOffsets,r+.3,.8,.5);for(const f of e.pinOffsets){const g=f.dx*Z,_=s.centerX+Math.sign(g-s.centerX)*7.4;i.add(n.box(Math.abs(g-_)+.8,.35,1.6,l,new v((g+_)/2,a+.18,s.centerZ)))}return i}function Gx(n,e){const t=new le,i=ze(e),s=1.2,r=6.95,o=n.standard("ir-receiver-body",{color:"#17191c",roughness:.35}),a=i.depth-1,c=i.back;t.add(n.box(i.width,r,a,o,new v(i.centerX,s+r/2,c+a/2)));const l=new Se(new dn(1,24,16,0,Math.PI*2,0,Math.PI/2),o);return l.rotation.x=Math.PI/2,l.scale.set(1.9,1.1,2.1),l.position.set(i.centerX,s+r*.62,c+a),l.castShadow=!0,t.add(l),Qe(t,n,e.pinOffsets,s+.3,.5,.4),t}function Vx(n,e){const t=new le,i=ze(e),s=7,r=1.5,o=.6,a=n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}),c=n.standard("jst-pin",{color:"#d9c27a",metalness:.9,roughness:.35});t.add(n.box(i.width,r,i.depth,a,new v(i.centerX,r/2,i.centerZ)));const l=s-r,d=r+l/2;t.add(n.box(i.width,l,o,a,new v(i.centerX,d,i.front-o/2))),t.add(n.box(o,l,i.depth,a,new v(i.left+o/2,d,i.centerZ))),t.add(n.box(o,l,i.depth,a,new v(i.right-o/2,d,i.centerZ)));const h=Math.min(2.4,i.width*.3),u=(i.width-h)/2;for(const f of[-1,1])t.add(n.box(u,l,o,a,new v(i.centerX+f*(h+u)/2,d,i.back+o/2)));for(const f of e.pinOffsets)t.add(n.box(.64,s-.5-r,.64,c,new v(f.dx*Z,r+(s-.5-r)/2,f.dy*Z)));return Qe(t,n,e.pinOffsets,r,.64,.64),t}const rl={4:[["1","2","3","A"],["4","5","6","B"],["7","8","9","C"],["*","0","#","D"]],3:[["1","2","3"],["4","5","6"],["7","8","9"],["*","0","#"]]};function Wx(n,e){var I;const t=new le,i=ze(e),s=e.pinOffsets.map(({dx:B,dy:q})=>new v(B*Z,0,q*Z)),r=s.length-4,o=(s[0].x+s[s.length-1].x)/2,a=70,c=77,l=1,d=.3,h=d+l,u=i.back,f=u+c,g=n.standard("keypad-face",{color:"#1d2026",roughness:.7}),_=n.standard("keypad-ribbon",{color:"#56606c",roughness:.5}),m=n.standard("keypad-trace",{color:"#c9cfd6",metalness:.6,roughness:.4}),p=n.standard("keypad-socket-hole",{color:"#05070a",roughness:.9});t.add(n.box(a,l,c,g,new v(o,d+l/2,u+c/2)));const M=6.5,x=3,y=(a-2*M-(r-1)*x)/r,T=(c-2*M-3*x)/4;((I=rl[r])!=null?I:rl[4]).forEach((B,q)=>B.forEach((P,N)=>{const z=o-a/2+M+N*(y+x)+y/2,K=u+M+q*(T+x)+T/2,H=/[A-D]/.test(P),k=P==="*"||P==="#",J=H?"#d6453d":k?"#2f6fdb":"#e9ecef";t.add(n.box(y,.3,T,n.standard(`keypad-key:${J}`,{color:J,roughness:.55}),new v(z,h+.15,K))),vt(t,P,y*.6,T*.6,new v(z,h+.32,K),H||k?"#ffffff":"#1c1f23")}));const E=-3*Z,A=.5*Z,D=2.5,S=(s.length-.4)*Z,w=E-f+1;t.add(n.box(S,.2,w,_,new v(o,d+.1,f-.5+w/2)));for(const B of s)t.add(n.box(.5,.05,w,m,new v(B.x,d+.22,f-.5+w/2)));t.add(n.box(s.length*Z,D,A-E,n.blackPlasticMaterial,new v(o,d+D/2,(E+A)/2)));for(const B of s)t.add(n.box(.9,.05,.9,p,new v(B.x,d+D+.02,B.z))),t.add(n.lead([new v(B.x,d+D-.4,B.z),new v(B.x,Ne,B.z)]));return t}function kx(n,e){const t=new le,i=ze(e),s=n.standard("jumper-blue",{color:"#2458bc",roughness:.48});t.add(n.box(i.width,5.8,i.depth,s,new v(i.centerX,5.5,i.centerZ))),t.add(n.box(i.width,.45,i.depth+.25,s,new v(i.centerX,8.4,i.centerZ)));const r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});for(const o of e.pinOffsets){const a=o.dx*Z,c=o.dy*Z;t.add(n.box(Z-.06,2.5,Z-.06,n.blackPlasticMaterial,new v(a,1.25,c))),t.add(n.box(.64,3.2-Ne,.64,r,new v(a,(3.2+Ne)/2,c)))}return t}function Xx(n,e){const t=new le,i=ze(e),s=.5,r=8.5,o=s+r,a=n.standard("latching-housing",{color:"#2b4a73",roughness:.5}),c=n.standard("latching-plunger",{color:"#e5e7eb",roughness:.45});return t.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),t.add(n.box(3.6,4,3.6,c,new v(i.centerX,o+2,i.centerZ))),t.add(n.box(2.2,.06,2.2,n.standard("latching-plunger-top",{color:"#cbd0d6",roughness:.5}),new v(i.centerX,o+4.03,i.centerZ))),Qe(t,n,e.pinOffsets,s+.3,.5,.3),t}function qx(n,e){const t=new le,i=ze(e),s=2.55,r=1.8,o=2,a=r+o,c=n.standard("ldr-ceramic",{color:"#d4b98a",roughness:.7}),l=n.standard("ldr-face",{color:"#f0dbb3",roughness:.65}),d=n.standard("ldr-track",{color:"#aa4e27",roughness:.65});t.add(be(s,o,c,new v(i.centerX,r+o/2,i.centerZ))),t.add(be(s-.2,.08,l,new v(i.centerX,a+.04,i.centerZ)));const h=[];for(let u=0;u<7;u++){const f=(u-3)*.55,g=Math.sqrt(Math.pow(s-.5,2)-f*f),_=u%2===0?1:-1;h.push(new v(i.centerX-_*g,a+.12,i.centerZ+f)),h.push(new v(i.centerX+_*g,a+.12,i.centerZ+f))}return t.add(n.bentWire(h,.1,d)),e.pinOffsets.forEach((u,f)=>{t.add(n.lead([new v(u.dx*Z,Ne,u.dy*Z),new v(u.dx*Z,.4,u.dy*Z),new v(i.centerX+(f===0?-1.7:1.7),r+.3,i.centerZ)]))}),t}function Zx(n,e){const t=new le,i=ze(e),s=.5,r=8,o=s+r,a=n.standard("bargraph-housing",{color:"#2a2a2e",roughness:.6}),c=n.standard("bargraph-red",{color:"#d02a3a",emissive:"#d02a3a",emissiveIntensity:.18,roughness:.35});t.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ)));const l=[...new Set(e.pinOffsets.map(d=>d.dx))];for(const d of l)t.add(n.box(1.3,.1,i.depth*.45,c,new v(d*Z,o+.04,i.centerZ)));return Qe(t,n,e.pinOffsets,s+.3,.5,.3),t}function ol(n,e,t){const i=new le,s=ze(e),r=y=>new v(s.centerX,y,s.centerZ),o=n.blackPlasticMaterial,a=n.standard("panel-button-nut",{color:"#c4cad2",metalness:.95,roughness:.3}),c=n.standard("panel-button-collar",{color:"#8e98a3",metalness:.6,roughness:.45}),l=n.standard(`panel-button-cap:${t}`,{color:t,roughness:.4}),d=1.5,h=9,u=7,f=d+h,g=f+u;i.add(be(4.6,h,o,r(d+h/2))),i.add(be(3.5,u,o,r(f+u/2)));const _=new Se(new Pt(5.9,5.9,2.2,6),a);_.rotation.y=Math.PI/6,_.position.copy(r(f+3)),_.castShadow=!0,i.add(_);const m=1.4,p=3.2;i.add(be(5,m,c,r(g+m/2)));const M=g+m-.4;i.add(be(4.3,p,l,r(M+p/2)));const x=new Se(new dn(4.3,32,12,0,Math.PI*2,0,Math.PI/2),l);x.scale.y=.25,x.position.copy(r(M+p)),x.castShadow=!0,i.add(x);for(const{dx:y,dy:T}of e.pinOffsets)i.add(n.box(.5,d-Ne,2.4,n.leadMaterial,new v(y*Z,(d+Ne)/2,T*Z)));return i}function Yx(n,e){const t=new le,i=ze(e),s=3,r=2.92,o=.4,a=15,c=i.right-r,l=i.left+s,d=o+a/2,h=n.blackPlasticMaterial,u=n.standard("jack-chrome",{color:"#dfe3e8",metalness:1,roughness:.2}),f=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(c-l,a,i.depth,h,new v((c+l)/2,d,i.centerZ))),t.add(n.box(s,a*.72,11.4,h,new v(i.left+s/2,d,i.centerZ)));const g=(p,M,x,y)=>{const T=be(p,M,y,new v(x+M/2,d,i.centerZ));return T.rotation.z=Math.PI/2,T};t.add(g(4.35,r,c,u)),t.add(g(5.2,.5,c,u)),t.add(g(3.2,.1,i.right,f));const _=(c+l)/2,m=o+a+.01;return vt(t,"6.35",9,3.4,new v(_,m,i.centerZ-1.2),"#8b949e"),vt(t,e.id==="phone-jack-stereo"?"STEREO":"MONO",9,2,new v(_,m,i.centerZ+2),"#8b949e"),Qe(t,n,e.pinOffsets,o+.3,.9,.4),t}function al(n,e){const t=new le,i=ze(e),s=.6,r=2.3;t.add(n.box(i.width,r,i.depth,n.blackPlasticMaterial,new v(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width-.3,.35,i.depth-.3,n.leadMaterial,new v(i.centerX,s+r,i.centerZ)));const o=Math.min(i.width,i.depth)*.28;t.add(be(o+.3,.25,n.blackPlasticMaterial,new v(i.centerX,s+r+.22,i.centerZ))),t.add(be(o,1.8,n.standard("button-red",{color:"#d9413c",roughness:.45}),new v(i.centerX,s+r+1,i.centerZ)));for(const a of[-1,1])for(const c of[-1,1])t.add(be(.25,.12,n.blackPlasticMaterial,new v(i.centerX+a*(i.width/2-.65),s+r+.22,i.centerZ+c*(i.depth/2-.65))));return Qe(t,n,e.pinOffsets,s+.4),t}function $x(n,e){var f;const t=new le,i=ze(e),s=10,r=13,o=.4,a=i.left+s,c=o+6.5,l=n.standard(`rca-housing:${e.id}`,{color:(f=e.bodyColor)!=null?f:"#1c1f23",roughness:.55}),d=n.standard("rca-nickel",{color:"#d3d8de",metalness:1,roughness:.25}),h=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(s,r,i.depth,l,new v(i.left+s/2,o+r/2,i.centerZ)));const u=(g,_,m,p)=>{const M=be(g,_,p,new v(m+_/2,c,i.centerZ));return M.rotation.z=Math.PI/2,M};return t.add(u(4.15,i.right-a,a,d)),t.add(u(1.6,.1,i.right,h)),t.add(u(2.6,.06,i.right,l)),t.add(u(1.5,.12,i.right,h)),Qe(t,n,e.pinOffsets,o+.3,2*Z*.16,.3),t}function Kx(n,e,t){const i=new le,s=ze(e),r=.4,o=10.8,a=n.standard("relay-blue",{color:"#24658d",roughness:.48});i.add(n.box(s.width-.2,.8,s.depth-.2,n.blackPlasticMaterial,new v(s.centerX,r+.4,s.centerZ))),i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+.7+o/2,s.centerZ)));const c=r+.7+o+.01;vt(i,"G5V-2",s.width*.75,2.2,new v(s.centerX,c,s.centerZ-1.8)),vt(i,t||"DPDT RELAY",s.width*.75,1.5,new v(s.centerX,c,s.centerZ+1.2));const l=e.pinOffsets[0];return i.add(be(.45,.03,n.blackPlasticMaterial,new v(l.dx*Z,c,l.dy*Z))),Qe(i,n,e.pinOffsets,r+.3,.5,.4),i}function Jx(n,e){const t=new le,i=e.pinOffsets.reduce((d,h)=>d+h.dx*Z,0)/e.pinOffsets.length,s=3,r=.7,o=4.5,a=2.5,c=new Ys({color:"#eef3f8",transparent:!0,opacity:.38,roughness:.12,clearcoat:1,depthWrite:!1});t.add(be(2.9,r,c,new v(i,s+r/2,0))),t.add(be(a,o,c,new v(i,s+r+o/2,0)));const l=new Se(new dn(a,32,16,0,Math.PI*2,0,Math.PI/2),c);return l.position.set(i,s+r+o,0),l.castShadow=!0,t.add(l),e.pinOffsets.forEach((d,h)=>{const u=i+(h-1.5)*1.27;t.add(n.lead([new v(d.dx*Z,Ne,d.dy*Z),new v(d.dx*Z,1.2,d.dy*Z),new v(u,s,0),new v(u,s+2.3,0)]))}),["#ef4444","#22c55e","#3b82f6"].forEach((d,h)=>{const u=n.standard(`rgb-emitter:${d}`,{color:d,emissive:d,emissiveIntensity:.3,roughness:.3});t.add(n.box(.7,.5,.8,u,new v(i+(h-1)*1.1,s+2.5,.15)))}),t}function jx(n,e){const t=new le,i=ze(e),s=1.5,r=11,o=2,a=s+r+o,c=n.blackPlasticMaterial,l=n.standard("rocker-top",{color:"#2d3137",roughness:.6}),d=n.standard("rocker-mark",{color:"#eef2f5",roughness:.5});t.add(n.box(19,r,13,c,new v(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width,o,i.depth,c,new v(i.centerX,s+r+o/2,i.centerZ)));const h=new le;h.position.set(i.centerX,a,i.centerZ),h.rotation.z=.12;const u=2;h.add(n.box(18,3,12,l,new v(0,u-1.5,0))),h.add(n.box(.7,.08,4,d,new v(-4.5,u+.04,0)));const f=new Se(new ti(1.1,1.65,32),d);f.rotation.x=-Math.PI/2,f.position.set(4.5,u+.03,0),h.add(f),t.add(h);for(const{dx:g,dy:_}of e.pinOffsets)t.add(n.box(.8,s-Ne,2.8,n.leadMaterial,new v(g*Z,(s+Ne)/2,_*Z)));return t}function Qx(n,e){const t=new le,i=ze(e),s=.5,r=4.4,o=2.1,a=s+r+o,c=n.standard("encoder-metal",{color:"#b9c1ca",metalness:.9,roughness:.35}),l=n.standard("encoder-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45});t.add(n.box(i.width-.4,r,i.depth-.4,n.blackPlasticMaterial,new v(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width,o,i.depth,c,new v(i.centerX,s+r+o/2,i.centerZ)));const d=5,h=13;t.add(be(3.5,d,c,new v(i.centerX,a+d/2,i.centerZ)));const u=a+d,f=h-3.5;t.add(be(3,f,l,new v(i.centerX,u+f/2,i.centerZ))),t.add(be(3.05,7,n.standard("encoder-knurl",{color:"#9aa3ad",metalness:.85,roughness:.6}),new v(i.centerX,u+h-3.5,i.centerZ))),t.add(n.box(4,.06,.5,n.blackPlasticMaterial,new v(i.centerX,u+h+.02,i.centerZ)));for(const g of e.pinOffsets){const _=g.dx*Z,m=g.dy*Z,p=Math.min(Math.max(m,i.back+.6),i.front-.6);t.add(n.lead([new v(_,Ne,m),new v(_,s+.6,m),new v(_,s+.6,p)]))}return t}function ev(n,e){const t=Math.sqrt(n*n-e*e),i=Math.acos(e/n),s=new Kt;return s.moveTo(e,-t),s.lineTo(e,t),s.absarc(0,0,n,i,2*Math.PI-i,!1),s}function tv(n,e){const t=new le,i=ze(e),s=i.width/2,r=(T,E=0,A=0)=>new v(i.centerX+E,T,i.centerZ+A),o=n.standard("rotary-wafer",{color:"#e4dcc4",roughness:.6}),a=n.standard("rotary-body",{color:"#2a2e34",roughness:.55}),c=n.standard("rotary-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),l=n.standard("rotary-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),d=n.standard("rotary-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),h=2,u=3,f=14,g=h+u+f;t.add(be(s-.6,u,o,r(h+u/2))),t.add(be(s,f,a,r(h+u+f/2))),t.add(n.box(2.8,1.2,3.2,a,r(g+.6,0,-10.8)));const _=.5;t.add(be(8.2,_,c,r(g+_/2)));const m=n.box(4,_,1.6,c,r(g+_/2,8.6,-6.6));m.rotation.y=.65,t.add(m);const p=g+9.5;t.add(be(4.75,p-g,l,r((g+p)/2)));const M=new Se(new Pt(8.1,8.1,2.4,6),c);M.rotation.y=Math.PI/6,M.position.copy(r(g+4.2)),M.castShadow=!0,t.add(M);const x=15,y=new Se(new Vt(ev(3,1.5),{depth:x,bevelEnabled:!1,curveSegments:16}),d);y.rotation.x=-Math.PI/2,y.position.copy(r(p)),y.castShadow=!0,t.add(y);for(const{dx:T,dy:E}of e.pinOffsets){const A=T*Z,D=E*Z,S=n.box(1.6,h-Ne,.5,n.leadMaterial,new v(A,(h+Ne)/2,D));S.rotation.y=-Math.atan2(D-i.centerZ,A-i.centerX),t.add(S)}return t}const nv=.54,iv=.8;function sv(n,e){const t=new le,i=ze(e),[s,r]=e.pinOffsets,o=Math.abs(r.dx-s.dx)===1,a=o?nv:1,c=o?iv:1,l=.3,d=8.5*c,h=l+d,u=n.standard("terminal-green",{color:"#218454",roughness:.48}),f=n.standard("terminal-recess",{color:"#0b261b",roughness:.8});return t.add(n.box(i.width,d,i.depth,u,new v(i.centerX,l+d/2,i.centerZ))),e.pinOffsets.forEach((g,_)=>{const m=g.dx*Z,p=i.back+i.depth*.43;t.add(be(1.8*a,.1,f,new v(m,h+.02,p))),t.add(be(1.4*a,.16,n.leadMaterial,new v(m,h+.06,p)));const M=n.box(2.4*a,.03,.35*a,f,new v(m,h+.15,p));M.rotation.y=Math.PI/5,t.add(M),t.add(n.box(3.4*a,3.2*c,.06,f,new v(m,l+3.5*c,i.front+.02))),t.add(n.box(2.5*a,.45*c,.08,n.leadMaterial,new v(m,l+2.25*c,i.front+.06))),o&&_>0&&t.add(n.box(.14,d+.02,i.depth+.02,f,new v(m-Z/2,l+d/2,i.centerZ)))}),Qe(t,n,e.pinOffsets,l+.2,.8,.7),t}const rv=["#6d3d1e","#cf2f2a","#ee8a22"];function ov(n,e){const t=new le,i=e.pinOffsets.map(({dx:H,dy:k})=>new v(H*Z,0,k*Z)),s=(i[0].z+i[i.length-1].z)/2,r=i[0].x-3*Z,o=r-22.5,a=(o+r)/2,c=12,l=.6,d=15.9,h=2.5,u=4.3,f=l+d,g=f+h,_=g+u,m=o+5.9,p=n.standard("servo-case",{color:"#2f6bcf",roughness:.4}),M=n.standard("servo-ears",{color:"#2a5fb8",roughness:.4}),x=n.standard("servo-horn",{color:"#f1f3f5",roughness:.55}),y=n.standard("servo-hole",{color:"#0f1a2c",roughness:.9}),T=n.standard("servo-screw",{color:"#9aa3ad",metalness:.9,roughness:.35}),E=(H,k,J=s)=>new v(H,k,J);t.add(n.box(22.5,d,c,p,E(a,l+d/2))),t.add(n.box(32.2,h,c,M,E(a,f+h/2)));for(const H of[a-13.9,a+13.9])t.add(be(1,.1,y,E(H,g+.03)));t.add(n.box(22.5,u,c,p,E(a,g+u/2)));const A=Wt("SG90",9,3,"#e8eef8");A.position.copy(E(a,l+8,s+c/2+.02)),t.add(A);const D=4,S=1.2,w=1.6;t.add(be(5.9,D,p,E(m,_+D/2))),t.add(be(2.8,2.5,p,E(m+6.4,_+1.25))),t.add(be(2.4,S,x,E(m,_+D+S/2)));const I=_+D+S;t.add(be(3.5,w,x,E(m,I+w/2)));const B=15,q=1.75,P=new Kt;P.moveTo(0,-2.75),P.lineTo(B,-q),P.absarc(B,0,q,-Math.PI/2,Math.PI/2,!1),P.lineTo(0,2.75),P.closePath();const N=new Se(new Vt(P,{depth:w-.2,bevelEnabled:!1}),x);N.rotation.x=-Math.PI/2,N.position.copy(E(m,I)),N.castShadow=!0,t.add(N),t.add(be(1.1,.3,T,E(m,I+w+.15)));const z=l+2,K=.5;return i.forEach((H,k)=>{var me;const J=s+(k-(i.length-1)/2)*1.05,j=[],ue=r-.6,X=H.x-1.1;for(let ae=0;ae<=10;ae++){const ee=ae/10,ye=ee*ee*(3-2*ee);j.push(E(ue+(X-ue)*ee,z,J+(H.z-J)*ye))}j.push(E(H.x-.35,z-.25,H.z),E(H.x,z-1.1,H.z),E(H.x,.9,H.z));const Q=new Se(mr([j],K),n.standard(`servo-wire-${k}`,{color:(me=rv[k])!=null?me:"#6b7280",roughness:.55}));Q.castShadow=!0,t.add(Q),t.add(n.lead([E(H.x,1.3,H.z),E(H.x,Ne,H.z)]))}),t}function cl(n,e,t=1){const i=new le,s=ze(e),r=.6,o=7,a=r+o,c=n.standard("seven-segment-housing",{color:"#ece7df",roughness:.55}),l=n.standard("seven-segment-face",{color:"#29282b",roughness:.65}),d=n.standard("seven-segment-red",{color:"#bd2538",emissive:"#bd2538",emissiveIntensity:.14,roughness:.4});i.add(n.box(s.width,o,s.depth,c,new v(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width-.5,.08,s.depth-.5,l,new v(s.centerX,a+.01,s.centerZ)));const h=s.width/t,u=h*.27,f=s.depth*.31,g=Math.min(h*.075,1.05),_=(m,p,M=!1)=>{const x=new Kt;x.moveTo(-m/2,0),x.lineTo(-m/2+g/2,g/2),x.lineTo(m/2-g/2,g/2),x.lineTo(m/2,0),x.lineTo(m/2-g/2,-g/2),x.lineTo(-m/2+g/2,-g/2),x.closePath();const y=new Vt(x,{depth:.08,bevelEnabled:!1});y.rotateX(-Math.PI/2);const T=new Se(y,d);T.position.copy(p),M&&(T.rotation.y=Math.PI/2),i.add(T)};for(let m=0;m<t;m++){const p=s.left+m*h,M=p+h/2-h*.06;for(const x of[-f,0,f])_(u*2-g*.5,new v(M,a+.06,s.centerZ+x));for(const x of[-1,1])for(const y of[-1,1])_(f-g*.5,new v(M+x*u,a+.06,s.centerZ+y*f/2),!0);i.add(be(g*.58,.08,d,new v(p+h-g*1.35,a+.1,s.centerZ+f)))}return Qe(i,n,e.pinOffsets,r+.3,.5,.4),i}function av(n,e){const t=new le,i=ze(e),s=.5,r=4;t.add(n.box(i.width,r,i.depth,n.leadMaterial,new v(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width*.7,.08,i.depth*.65,n.blackPlasticMaterial,new v(i.centerX,s+r+.03,i.centerZ)));const o=i.centerX-i.width*.17;t.add(n.box(i.width*.3,2.8,i.depth*.5,n.blackPlasticMaterial,new v(o,s+r+1.4,i.centerZ)));const a=n.standard("switch-ridges",{color:"#363b42",roughness:.6});for(const c of[-.6,0,.6])t.add(n.box(.15,.15,i.depth*.5,a,new v(o+c,s+r+2.85,i.centerZ)));return Qe(t,n,e.pinOffsets,s+.2),t}function cv(n,e){const t=new le,i=ze(e),s=i.width/2,r=s*.8,o=1.2,a=r*.42,c=o+r,l=D=>new v(i.centerX,D,i.centerZ),d=n.standard("speaker-steel",{color:"#8b949e",metalness:.9,roughness:.4,side:Rt}),h=n.standard("speaker-frame",{color:"#c7ced6",metalness:1,roughness:.3,side:Rt}),u=n.standard("speaker-paper",{color:"#26282c",roughness:.9,side:Rt}),f=n.standard("speaker-surround",{color:"#3a3d42",roughness:.85,side:Rt}),g=n.standard("speaker-cap",{color:"#17181b",roughness:.4});t.add(be(s*.42,a,n.standard("speaker-magnet",{color:"#2b2e33",metalness:.6,roughness:.5}),l(o+a/2)));const _=r-a,m=new Se(new Pt(s*.95,s*.42,_,48,1,!0),d);m.position.copy(l(o+a+_/2)),m.castShadow=!0,t.add(m);const p=r*.42,M=new Se(new Pt(s*.84,s*.3,p,48,1,!0),u);M.position.copy(l(c-p/2)),t.add(M);const x=new Se(new ti(0,s*.31,48),u);x.rotation.x=-Math.PI/2,x.position.copy(l(c-p)),t.add(x);const y=new Se(new dn(s*.3,32,16,0,Math.PI*2,0,Math.PI/2),g);y.scale.y=.55,y.position.copy(l(c-p)),t.add(y);const T=new Se(new ti(s*.83,s*.92,64),f);T.rotation.x=-Math.PI/2,T.position.copy(l(c+.01)),t.add(T);const E=new Se(new ti(s*.91,s,64),h);E.rotation.x=-Math.PI/2,E.position.copy(l(c+.02)),t.add(E);const A=new Se(new Pt(s,s,.7,64,1,!0),h);return A.position.copy(l(c-.35)),A.castShadow=!0,t.add(A),Qe(t,n,e.pinOffsets,c-.4,.8,.4),t}const lv=["#2f6fdb","#f28bb0","#f2c623","#f08a24","#d63a32"];function hv(n,e){const t=Math.sqrt(n*n-e*e),i=Math.acos(e/n),s=new Kt;return s.moveTo(e,-t),s.lineTo(e,t),s.absarc(0,0,n,i,Math.PI-i,!1),s.lineTo(-e,-t),s.absarc(0,0,n,Math.PI+i,2*Math.PI-i,!1),s}function dv(n,e){const t=new le,i=e.pinOffsets.map(({dx:q,dy:P})=>new v(q*Z,0,P*Z)),s=(i[0].x+i[i.length-1].x)/2,r=i[0].z-1.4*Z,o=14,a=r-3.5-o,c=.5,l=19,d=c+l,h=.8,u=n.standard("stepper-can",{color:"#b9c1ca",metalness:.9,roughness:.4}),f=n.standard("stepper-flange",{color:"#c4ccd4",metalness:.9,roughness:.35}),g=n.standard("stepper-cover",{color:"#2f63c7",roughness:.5}),_=n.standard("stepper-hole",{color:"#0c1116",roughness:.9}),m=n.standard("stepper-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),p=(q,P,N)=>new v(q,P,N);t.add(be(o,l,u,p(s,c+l/2,a)));const M=35,x=7;t.add(n.box(M,h,x,f,p(s,d+h/2,a)));for(const q of[-1,1]){const P=s+q*M/2;t.add(be(x/2,h,f,p(P,d+h/2,a))),t.add(be(2.1,h+.1,_,p(P,d+h/2,a)))}const y=a-8,T=1.5,E=9.5;t.add(be(4.5,T,f,p(s,d+T/2,y)));const A=new Se(new Vt(hv(2.5,1.5),{depth:E,bevelEnabled:!1,curveSegments:12}),m);A.rotation.x=-Math.PI/2,A.position.copy(p(s,d+T,y)),A.castShadow=!0,t.add(A);const D=7.5,S=16;t.add(n.box(17,S,D,g,p(s,c+S/2,r-D/2)));const w=Wt("28BYJ-48",14,2.6,"#eef3f8");w.position.copy(p(s,c+10,r+.02)),t.add(w);const I=c+2.5,B=.5;return i.forEach((q,P)=>{var J;const N=s+(P-(i.length-1)/2)*1.2,z=r-.6,K=q.z-1.1,H=[];for(let j=0;j<=10;j++){const ue=j/10,X=ue*ue*(3-2*ue);H.push(p(N+(q.x-N)*X,I,z+(K-z)*ue))}H.push(p(q.x,I-.25,q.z-.35),p(q.x,I-1.1,q.z),p(q.x,.9,q.z));const k=new Se(mr([H],B),n.standard(`stepper-wire-${P}`,{color:(J=lv[P])!=null?J:"#6b7280",roughness:.55}));k.castShadow=!0,t.add(k),t.add(n.lead([p(q.x,1.3,q.z),p(q.x,Ne,q.z)]))}),t}function uv(n,e){const t=new le,i=ze(e),s=4.5,r=n.standard("thermistor-coating",{color:"#737980",roughness:.62}),o=new Se(new dn(1,32,20),r);o.scale.set(i.width/2,2.5,i.depth/2),o.position.set(i.centerX,s,i.centerZ),o.castShadow=!0,t.add(o);const a=be(.38,.04,n.standard("thermistor-dot",{color:"#2183c2",roughness:.5}),new v(i.centerX,s+.55,i.front-.01));return a.rotation.x=Math.PI/2,t.add(a),Qe(t,n,e.pinOffsets,s-1.3,.5,.4),t}function Eh(n,e,{cx:t,cz:i,width:s,bottom:r,value:o}){const l=r+9.2,d=1.3,h=s-.2,u=i-4.5/2,f=i+4.5/2,g=u+d/2;n.add(e.box(s,9.2,f-g,e.standard("to220-body",{color:"#26292d",roughness:.5}),new v(t,r+9.2/2,(g+f)/2)));const _=r+.8,m=l+6.5-_,p=new Kt;p.moveTo(-h/2,0),p.lineTo(h/2,0),p.lineTo(h/2,m-.8),p.lineTo(h/2-.8,m),p.lineTo(-h/2+.8,m),p.lineTo(-h/2,m-.8),p.lineTo(-h/2,0);const M=new us;M.absarc(0,m-3.2,1.8,0,Math.PI*2,!0),p.holes.push(M);const x=new Se(new Vt(p,{depth:d,bevelEnabled:!1,curveSegments:24}),e.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}));if(x.position.set(t,_,u),x.castShadow=!0,n.add(x),o){const y=Wt(o,s*.8,1.6,"#c7ced6");y.position.set(t,r+9.2*.55,f+.01),n.add(y)}}function Pi(n,e){const t=new le,i=3.5;Eh(t,n,{cx:Z,cz:0,width:10,bottom:i,value:e});const s=new le;return Qe(s,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],i+.3,.8,.5),t.add(s),t}function fv(n,e,t){const i=new le,s=ze(e),r=5.5,o=e.pinOffsets,a=o.length>5?1.27:1.7;return Eh(i,n,{cx:s.centerX,cz:s.centerZ,width:s.width,bottom:r,value:t}),o.forEach(({dx:c,dy:l},d)=>{const h=c*Z,u=l*Z,f=s.centerX+(d-(o.length-1)/2)*a;i.add(n.lead([new v(h,Ne,u),new v(h,1.6,u),new v(f,r-1.2,s.centerZ),new v(f,r+.3,s.centerZ)]))}),i}function pv(n,e){const t=new le,i=8,s=11,r=3.2,o=3,a=Z,c=new Kt;c.moveTo(-i/2,0),c.lineTo(i/2,0),c.lineTo(i/2,s),c.lineTo(-i/2,s),c.lineTo(-i/2,0);const l=new us;l.absarc(0,s-3,1.6,0,Math.PI*2,!0),c.holes.push(l);const d=new Se(new Vt(c,{depth:r,bevelEnabled:!1,curveSegments:24}),n.standard("to220-body",{color:"#26292d",roughness:.5}));if(d.position.set(a,o,-r/2),d.castShadow=!0,t.add(d),t.add(n.box(i*.8,s*.42,.12,n.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}),new v(a,o+s*.26,-r/2-.06))),Qe(t,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],o+.3,.7,.45),e){const h=Wt(e,i*.85,1.5,"#c7ced6");h.position.set(a,o+s*.3,r/2+.01),t.add(h)}return t}function mv(n,e){const t=new le,i=ze(e),s=.6,r=9.5,o=s+r,a=n.standard("toggle-metal",{color:"#c4cad2",metalness:.95,roughness:.3});t.add(n.box(i.width,r-1,i.depth,n.blackPlasticMaterial,new v(i.centerX,s+(r-1)/2,i.centerZ))),t.add(n.box(i.width,1,i.depth,a,new v(i.centerX,o-.5,i.centerZ))),t.add(be(3,7,a,new v(i.centerX,o+3.5,i.centerZ)));const c=new Se(new Pt(4.6,4.6,1.8,6),a);c.position.set(i.centerX,o+2.2,i.centerZ),c.castShadow=!0,t.add(c);const l=new v(i.centerX,o+6.5,i.centerZ),d=new v(i.centerX+3.6,o+15,i.centerZ),h=n.rod(l,d,1.1,a);return h&&t.add(h),t.add(n.ball(d,1.4,a)),Qe(t,n,e.pinOffsets,s+.3,.8,.5),t}function gv(n,e,t){const i=new le,s=ze(e),r=.6,o=26,a=r+o;return i.add(n.box(s.width,o,s.depth,n.standard("transformer-case",{color:"#202226",roughness:.6}),new v(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width*.74,.06,s.depth*.62,n.standard("transformer-label",{color:"#c8ccd1",roughness:.7}),new v(s.centerX,a+.03,s.centerZ))),vt(i,"EI 30/23",s.width*.6,3.6,new v(s.centerX,a+.08,s.centerZ-3.6),"#30343a"),vt(i,t||"PRI  SEC",s.width*.6,3,new v(s.centerX,a+.08,s.centerZ+2.6),"#30343a"),Qe(i,n,e.pinOffsets,r+.2,.8,.8),i}function _v(n,e,t){const i=new le,s=ze(e),r=.5,o=10,a=n.standard("trimmer-blue",{color:"#1c68b2",roughness:.45}),c=n.standard("trimmer-screw",{color:"#d8b664",metalness:.85,roughness:.35});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const l=s.left+Math.min(s.depth,s.width)*.52,d=Math.min(s.depth*.38,1.6);i.add(be(d,.65,c,new v(l,r+o+.32,s.centerZ))),i.add(n.box(d*1.6,.04,.35,n.blackPlasticMaterial,new v(l,r+o+.66,s.centerZ)));const h=t?li(t,"\u03A9"):void 0,u=Wt(h!==void 0?cr(h,"\u03A9"):t||"3296",s.width*.8,1.7,"#e2e8f0");return u.position.set(s.centerX,r+o*.65,s.front+.01),i.add(u),Qe(i,n,e.pinOffsets,r+.2),i}function xv(n,e,t,i){if(!t)return null;if(Ex(e.definitionId))return wx(n,e.definitionId,t,e.mounting==="wire-legs");switch(e.definitionId){case"hc-sr04":return Tx(n,t,e.mounting==="wire-legs");case"bridge-rectifier":return Ax(n,t);case"tda2030a":case"tda2050":case"lm1875":case"tda2003":case"tda7297":return fv(n,t,e.value||t.fallbackLabel);case"speaker-28":case"speaker-40":return cv(n,t);case"rca-jack-black":case"rca-jack-red":case"rca-jack-white":return $x(n,t);case"phone-jack-mono":case"phone-jack-stereo":return Yx(n,t);case"potentiometer-dual":return Ox(n,t);case"transformer-ei30":return gv(n,t,e.value);case"screw-terminal-2":case"screw-terminal-3":case"screw-terminal-254-2":case"screw-terminal-254-3":case"screw-terminal-254-4":return sv(n,t);case"push-button":return al(n,t);case"slide-switch":return av(n,t);case"trimmer":return _v(n,t,e.value);case"female-header":return Zo(n,i);case"jumper-cap":return kx(n,t);case"buzzer":return Rx(n,t);case"relay-dpdt":return Kx(n,t,e.value);case"rgb-led-cathode":case"rgb-led-anode":case"ws2812d-f5":return Jx(n,t);case"crystal-hc49":return Lx(n,t,e.value);case"ceramic-resonator":return Cx(n,t,e.value);case"ldr":return qx(n,t);case"thermistor":return uv(n,t);case"film-capacitor":return Bx(n,t,e.value);case"dip-switch-2":case"dip-switch-4":case"dip-switch-8":return Nx(n,t);case"seven-segment-cc":case"seven-segment-ca":return cl(n,t);case"fuse-holder":return Hx(n,t,e.value);case"rotary-encoder":return Qx(n,t);case"dc-barrel-jack":return Ux(n,t);case"tactile-6x6":return al(n,t);case"latching-switch":return Xx(n,t);case"toggle-spdt":case"toggle-dpdt":return mv(n,t);case"footswitch-3pdt":return zx(n,t);case"rocker-switch":return jx(n,t);case"panel-button-red":return ol(n,t,"#d32f2f");case"panel-button-black":return ol(n,t,"#2a2e34");case"rotary-switch-1p12t":case"rotary-switch-2p6t":case"rotary-switch-3p4t":case"rotary-switch-4p3t":return tv(n,t);case"keypad-4x4":case"keypad-3x4":return Wx(n,t);case"battery-9v":return _x(n,t);case"servo-sg90":return ov(n,t);case"dc-motor-130":return Ix(n,t);case"stepper-28byj48":return dv(n,t);case"binding-post-red":return jc(n,"#c62828");case"binding-post-black":return jc(n,"#23262b");case"led-bargraph-10":return Zx(n,t);case"seven-segment-4-cc":case"seven-segment-4-ca":return cl(n,t,4);case"ir-receiver":return Gx(n,t);case"dht22":return sl(n,t,"#f1f2f0",25,"DHT22");case"dht11":return sl(n,t,"#3d8fd1",15.5,"DHT11");case"electret-mic":return Fx(n,t);case"audio-jack-3-5mm":return gx(n,t);case"jst-xh-2":case"jst-xh-3":case"jst-xh-4":case"jst-xh-5":return Vx(n,t);case"coin-cell-holder":return Px(n,t);case"battery-2xaa":return nl(n,t,{diameter:14.5,length:50.5,wrap:"#2f7d4a",plusTowardRight:[!1,!0]});case"battery-18650":return nl(n,t,{diameter:18.6,length:65,wrap:"#2563a6",plusTowardRight:[!1]});default:return null}}function vv(n,e,t){const i=new le,s=n.blackPlasticMaterial,r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28}),o=2.5,a=o+6;for(let c=0;c<e;c++)for(let l=0;l<t;l++){const d=l*Z,h=c*Z;i.add(n.box(Z-.06,o,Z-.06,s,new v(d,o/2,h))),i.add(n.box(.64,a-Ne,.64,r,new v(d,(a+Ne)/2,h)))}return i}function Mv(n,e){const t=new le,i=-.3*Z,s=4.3*Z,r=-1.3*Z,o=.3*Z,a=.6,c=12,l=(i+s)/2,d=a+c/2,h=n.standard("pot-body",{color:"#2d3138",roughness:.55}),u=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3});t.add(n.box(s-i,c,o-r,h,new v(l,a+c/2,(o+r)/2)));const f=(y,T,E,A=40)=>{const D=new Se(new Pt(y,y,T,A),u);return D.rotation.x=Math.PI/2,D.position.set(l,d,E+T/2),D.castShadow=!0,D};t.add(f(5.6,.5,o));const g=2.3*Z;t.add(f(3.4,g-o-.5,o+.5,28));const _=7,m=f(3,_,g,36);m.material=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),t.add(m),t.add(n.box(6,.7,.6,n.blackPlasticMaterial,new v(l,d,g+_+.01)));const p=new le;Qe(p,n,[{dx:0,dy:0},{dx:2,dy:0},{dx:4,dy:0}],a+.2,1,.4),t.add(p);const M=e?li(e,"\u03A9"):void 0,x=M!==void 0?cr(M,"\u03A9"):e;if(x){const y=Wt(x,(s-i)*.7,2.2,"#e2e8f0");y.rotation.x=-Math.PI/2,y.position.set(l,a+c+.01,(o+r)/2),t.add(y)}return t}function qs(n,e){const t=new le,i=2.4,s=1.4,r=4.6,o=2.8,a=Math.sqrt(i*i-s*s),c=Math.atan2(-s,a),l=new Kt;l.moveTo(-a,-s),l.lineTo(a,-s),l.absarc(0,0,i,c,Math.PI-c,!1);const d=new Vt(l,{depth:r,bevelEnabled:!0,bevelThickness:.15,bevelSize:.12,bevelSegments:2,curveSegments:24});d.rotateX(-Math.PI/2);const h=new Se(d,n.standard("to92-body",{color:"#2b2f34",roughness:.5}));h.position.set(Z,o,0),h.castShadow=!0,t.add(h);for(let u=0;u<3;u++){const f=Z+(u-1)*1.27;t.add(n.lead([new v(u*Z,Ne,0),new v(u*Z,1.2,0),new v(f,o,0),new v(f,o+.4,0)]))}if(e){const u=Wt(e,a*1.8,1.1,"#c7ced6");u.position.set(Z,o+r*.62,s+.13),t.add(u)}return t}function yv(n,e){const t=new le,i=e.map(l=>l.dx*Z),s=e.map(l=>l.dy*Z),r=Math.min(...i),o=Math.max(...i),a=Math.min(...s),c=Math.max(...s);t.add(n.box(o-r+2,3,c-a+2,n.blackPlasticMaterial,new v((r+o)/2,2.5,(a+c)/2)));for(const l of e)t.add(n.lead([new v(l.dx*Z,Ne,l.dy*Z),new v(l.dx*Z,1.2,l.dy*Z)]));return t}function Sv(n,e){var o;const t=Yh(e),i=t?$h(t,e.rows,e.cols):[{dx:0,dy:0}];if(t){const a=yl({x:e.anchorX,y:e.anchorY}),c=Kh(t,{at:a,rotation:e.rotationAngle,rows:e.rows,cols:e.cols});for(const l of c.pins)n.solder(Gt(l.x),Gt(l.y))}else n.solder(e.anchorX,e.anchorY);const s=Jh(e);let r;switch(s){case"transistor":r=qs(n,e.value);break;case"mosfet":r=Pi(n,e.value);break;case"power-transistor":r=Pi(n,e.value);break;case"regulator-7805":r=Pi(n,e.value||"7805");break;case"regulator-lm317":r=Pi(n,e.value||"LM317");break;case"regulator-ld1117":r=Pi(n,e.value||"1117");break;case"regulator-7809":case"regulator-7812":case"regulator-7815":case"regulator-7905":case"regulator-7912":case"regulator-7915":r=Pi(n,e.value||(t==null?void 0:t.fallbackLabel));break;case"transistor-to126":r=pv(n,e.value);break;case"regulator-78l05":r=qs(n,e.value||"78L05");break;case"ds18b20":r=qs(n,e.value||"DS18B20");break;case"lm35":r=qs(n,e.value||"LM35");break;case"potentiometer":r=Mv(n,e.value);break;case"header-pins":r=vv(n,e.rows,e.cols);break;default:r=s===jh&&t?vh(n,t,t.name,e.mounting==="wire-legs"):(o=xv(n,{...e,definitionId:s},t,i))!=null?o:yv(n,i)}if(e.mounting==="removable"){const a=Zo(n,i);r.position.y=gs,a.add(r),r=a}return r.position.copy(n.frame.point(e.anchorX,e.anchorY)),r.rotation.y=-e.rotationAngle*Math.PI/180,r}const ao=2.4,bv={pin:[2.5,16.5],socket:[8.5,20.5],jst:[1.6,10]},Ev=3.6,wv=3.6,Tv=2.9,Io=3,wh=1,Uo=3,ll=10,hl=3.5,Av=2.5,dl="#777676",co=4,lo=.15,Rv=1.5,Cv=.7,Pv=14*2.54/50,ul=6,Lv=.3,or=.3,Dv=n=>.9+.65*n,Iv=.004,In=([n,e])=>`${n},${e}`,Ni=(n,e)=>n[0]===e[0]&&n[1]===e[1];function Th(n,e){return e.map(([t,i])=>({x:n.x(Gt(t)),z:n.z(Gt(i))}))}function Ah(n,e){return Rh(Th(n,e))}function Rh(n,e=Pv){const t=n.filter((s,r,o)=>r===0||Math.hypot(s.x-o[r-1].x,s.z-o[r-1].z)>1e-6);if(t.length<3)return t;const i=[t[0]];for(let s=1;s<t.length-1;s++){const[r,o,a]=[t[s-1],t[s],t[s+1]],c=Math.hypot(o.x-r.x,o.z-r.z),l=Math.hypot(a.x-o.x,a.z-o.z),d=Math.min(e,c/2,l/2),h={x:o.x-(o.x-r.x)/c*d,z:o.z-(o.z-r.z)/c*d},u={x:o.x+(a.x-o.x)/l*d,z:o.z+(a.z-o.z)/l*d};for(let f=0;f<=ul;f++){const g=f/ul;i.push({x:h.x*(1-g)*(1-g)+o.x*2*(1-g)*g+u.x*g*g,z:h.z*(1-g)*(1-g)+o.z*2*(1-g)*g+u.z*g*g})}}return i.push(t[t.length-1]),i}function Uv(n){const e=[{...n[0],s:0}];let t=0;for(let i=1;i<n.length;i++){const s=n[i-1],r=n[i],o=Math.hypot(r.x-s.x,r.z-s.z);if(o<1e-6)continue;const a=Math.max(1,Math.ceil(o/Lv));for(let c=1;c<=a;c++){const l=c/a;e.push({x:s.x+(r.x-s.x)*l,z:s.z+(r.z-s.z)*l,s:t+o*l})}t+=o}return e}const jo=class{constructor(){et(this,"cells",new Map);et(this,"stamp",0);et(this,"seen",new WeakMap)}add(e,t,i){for(let s=1;s<t.length;s++){const r=t[s-1],o=t[s],a={ax:r.x,az:r.z,ah:r.h,bx:o.x,bz:o.z,bh:o.h,radius:i,wire:e},c=i;for(const l of this.cellsAround(Math.min(r.x,o.x)-c,Math.min(r.z,o.z)-c,Math.max(r.x,o.x)+c,Math.max(r.z,o.z)+c)){const d=this.cells.get(l);d?d.push(a):this.cells.set(l,[a])}}}*cellsAround(e,t,i,s){const r=jo.CELL;for(let o=Math.floor(e/r);o<=Math.floor(i/r);o++)for(let a=Math.floor(t/r);a<=Math.floor(s/r);a++)yield`${o},${a}`}near(e,t,i,s){var o;const r=++this.stamp;for(const a of this.cellsAround(e-i,t-i,e+i,t+i))for(const c of(o=this.cells.get(a))!=null?o:[])this.seen.get(c)!==r&&(this.seen.set(c,r),s(c))}};let $s=jo;et($s,"CELL",2);function Nv(n,e,t){const i=n.bx-n.ax,s=n.bz-n.az,r=i*i+s*s,o=r?Math.max(0,Math.min(1,((e-n.ax)*i+(t-n.az)*s)/r)):0;return{distance:Math.hypot(e-(n.ax+i*o),t-(n.az+s*o)),height:n.ah+(n.bh-n.ah)*o}}function Ov(n){if(n.length<3)return n;const e=new Uint8Array(n.length);e[0]=e[n.length-1]=1;const t=[[0,n.length-1]],i=new v,s=new v;for(;t.length;){const[r,o]=t.pop();i.subVectors(n[o],n[r]);const a=i.lengthSq();let c=-1,l=Iv;for(let d=r+1;d<o;d++){s.subVectors(n[d],n[r]);const h=a?Math.max(0,Math.min(1,s.dot(i)/a)):0,u=s.addScaledVector(i,-h).length();u>l&&([c,l]=[d,u])}c>0&&(e[c]=1,t.push([r,c],[c,o]))}return n.filter((r,o)=>e[o])}function Jo(n){const e=ar(n);return e.slice(1).map((t,i)=>[e[i],t])}function Fv(n,[e,t]){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])!==0?!1:Math.min(e[0],t[0])<=n[0]&&n[0]<=Math.max(e[0],t[0])&&Math.min(e[1],t[1])<=n[1]&&n[1]<=Math.max(e[1],t[1])}const Bv=([n,e],[t,i])=>(e[0]-n[0])*(i[1]-t[1])-(e[1]-n[1])*(i[0]-t[0])===0;function ho(n,e){const t=Jo(n);return e==="from"?t[0]:t[t.length-1]}function zv(n,e){return Ni(n.from,e)||Ni(n.to,e)?[]:Jo(n).filter(t=>Fv(e,t))}function Hv(n,e){var g,_,m,p,M;const t=fo(n),i=x=>new Set(x.flatMap(y=>y.pins.map(T=>In(T.at)))),s=i(t),r=i(t.filter(x=>x.side!=="bottom")),o=Qh(n),a=n.wires.map((x,y)=>({wire:x,index:y})).filter(({wire:x})=>!po(x)),c=new Map;for(const{wire:x,index:y}of a)for(const T of["from","to"]){const E=In(x[T]);c.set(E,[...(g=c.get(E))!=null?g:[],{index:y,end:T}])}const l=new Set(s);for(const x of n.wires)if(po(x))for(const y of Ml(x))l.add(In(y));const d=x=>{var y,T;return`${Yi(x)}|${((y=x.color)!=null?y:dl).toLowerCase()}|${(T=x.width)!=null?T:co}`},h=x=>{var T;const y=(T=c.get(x))!=null?T:[];return y.length===2&&y[0].index!==y[1].index&&!l.has(x)&&d(n.wires[y[0].index])===d(n.wires[y[1].index])},u=[];for(const x of[!1,!0]){const y=new $s;let T=0;const E=a.filter(({wire:D})=>Yi(D)===x),A=D=>!x&&ed(D,n.board);for(const{wire:D,index:S}of[...E.filter(({wire:w})=>!A(w)),...E.filter(({wire:w})=>A(w))]){const w=(_=D.width)!=null?_:co,I=Fc(w),B=A(D),q=B?Gv(o[S],e,n):{},P=Uv(B?Vv(e,D,q):Ah(e,ar(D))),N=P[P.length-1].s,z=ae=>!El(n.board,D[ae])&&s.has(In(D[ae])),K=B?Wv(P,ml(q.from,I,z("from")),ml(q.to,I,z("to"))):P.map(()=>I),H=K.slice(),k=[];for(const ae of B?[]:["from","to"]){const ee=D[ae],ye=ho(D,ae),Te=ae==="from"?ye[1]:ye[0],ce=Te[0]-ee[0],Re=Te[1]-ee[1];for(const L of a){if(L.index>=S||Yi(L.wire)!==x)continue;const he=zv(L.wire,ee),$=["from","to"].filter(de=>Ni(L.wire[de],ee)).map(de=>ho(L.wire,de)),oe=[...he,...$];if(!oe.length)continue;const Y=oe.map(([de,R])=>{if($.length){const ne=Ni(de,ee)?R:de;if(ce*(ne[0]-ee[0])+Re*(ne[1]-ee[1])<=0)return 1}const b=R[0]-de[0],O=R[1]-de[1];return Math.abs(ce*O-Re*b)/(Math.hypot(ce,Re)*Math.hypot(b,O))});if(Y.includes(0))continue;const Me=Math.min(6,(I+Fc((m=L.wire.width)!=null?m:co)+lo+.3)/Math.max(.25,Math.min(...Y)));k.push(ae==="from"?{wire:L.index,from:0,to:Me}:{wire:L.index,from:N-Me,to:N})}}P.forEach((ae,ee)=>{y.near(ae.x,ae.z,I+T+lo,ye=>{if(k.some(L=>L.wire===ye.wire&&ae.s>=L.from&&ae.s<=L.to))return;const Te=I+ye.radius+lo,{distance:ce,height:Re}=Nv(ye,ae.x,ae.z);ce>=Te||(H[ee]=Math.max(H[ee],Re+Math.sqrt(Te*Te-ce*ce)))})});for(const ae of Jo(D)){const[ee,ye]=ae,Te=Math.max(Math.abs(ye[0]-ee[0]),Math.abs(ye[1]-ee[1]));for(let ce=0;ce<=Te;ce++){const Re=[ee[0]+(ye[0]-ee[0])*ce/Te,ee[1]+(ye[1]-ee[1])*ce/Te];if(!Number.isInteger(Re[0])||!Number.isInteger(Re[1])||Ni(Re,D.from)||Ni(Re,D.to))continue;const L=In(Re),he=((p=c.get(L))!=null?p:[]).filter(Me=>Me.index!==S);if(!((x?s:r).has(L)||he.some(Me=>{const de=n.wires[Me.index];return!(Me.index>S&&Yi(de)===x&&Bv(ho(de,Me.end),ae))})))continue;const oe=e.x(Gt(Re[0])),Y=e.z(Gt(Re[1]));P.forEach((Me,de)=>{Math.hypot(Me.x-oe,Me.z-Y)<=Cv&&(H[de]=Math.max(H[de],Rv+I))})}}const J=H.slice();H.forEach((ae,ee)=>{const ye=ae-K[ee];if(ye<=1e-4)return;const Te=Dv(ye);for(let ce=ee-1;ce>=0&&P[ee].s-P[ce].s<or+Te;ce--)J[ce]=Math.max(J[ce],K[ce]+ye*_l(P[ee].s-P[ce].s,Te));for(let ce=ee+1;ce<P.length&&P[ce].s-P[ee].s<or+Te;ce++)J[ce]=Math.max(J[ce],K[ce]+ye*_l(P[ce].s-P[ee].s,Te))}),y.add(S,P.map((ae,ee)=>({x:ae.x,z:ae.z,h:J[ee]})),I),T=Math.max(T,I);const j=Ov(P.map((ae,ee)=>new v(ae.x,x?An-J[ee]:J[ee],ae.z))),ue={from:h(In(D.from)),to:h(In(D.to))},X=B?kv(j,q):j,Q=ae=>x?s.has(In(D[ae])):B&&z(ae),me={from:Q("from"),to:Q("to")};u.push({index:S,line:X,radius:I,color:(M=D.color)!=null?M:dl,width:w,bottom:x,joined:ue,fitted:q,onPin:me})}}const f=new Map(u.map(x=>[x.index,x]));for(const[x,y]of c){if(!h(x))continue;const T=y.map(({index:D,end:S})=>{const w=f.get(D).line;return S==="from"?w[0]:w[w.length-1]}),A=Yi(n.wires[y[0].index])?Math.min(...T.map(D=>D.y)):Math.max(...T.map(D=>D.y));for(const D of T)D.y=A}return u.sort((x,y)=>x.index-y.index)}function Gv(n={},e,t){const i=s=>El(t.board,s.at)?0:ir;return{...n.from?{from:fl(n.from,e,i(n.from))}:{},...n.to?{to:fl(n.to,e,i(n.to))}:{}}}function fl(n,e,t){var l,d;const[i,s]=(l=n.facing)!=null?l:[0,1];if(n.kind==="screw"){const h=(d=n.reach)!=null?d:1,u=n.definitionId.startsWith("screw-terminal-254")?Tv:wv;return{kind:"screw",opening:new v(e.x(Gt(n.at[0]+i*h)),u+t,e.z(Gt(n.at[1]+s*h))),inward:new v(-i,0,-s)}}const[r,o]=bv[n.kind],a=n.kind==="jst"?Ev:ao,c=Math.abs(i)>Math.abs(s);return{kind:"plug",at:new v(e.x(Gt(n.at[0])),t,e.z(Gt(n.at[1]))),base:r+t,top:o+t,across:c?a:ao,deep:c?ao:a,pale:n.kind==="jst"}}function Vv(n,e,t){var s,r;const i=Th(n,ar(e));return((s=t.to)==null?void 0:s.kind)==="screw"&&i.splice(i.length-1,1,...pl(t.to,i[i.length-2])),((r=t.from)==null?void 0:r.kind)==="screw"&&i.splice(0,1,...pl(t.from,i[1]).reverse()),Rh(i,Av)}function pl(n,e){const t={x:n.opening.x,z:n.opening.z};if(e){const i=e.x-t.x,s=e.z-t.z,r=-(i*n.inward.x+s*n.inward.z),o=Math.abs(i*n.inward.z-s*n.inward.x);if(r>.5&&o<.05)return[t]}return[{x:t.x-n.inward.x*Io,z:t.z-n.inward.z*Io},t]}function ml(n,e,t=!1){return(n==null?void 0:n.kind)==="plug"?{height:n.top+wh+Uo,hold:Uo}:(n==null?void 0:n.kind)==="screw"?{height:n.opening.y,hold:Io}:t?{height:y_,hold:hl}:{height:e,hold:hl}}function Wv(n,e,t){const i=n[n.length-1].s,s=Math.min(1,i*.8/Math.max(1e-6,e.hold+t.hold)),r=e.hold*s,o=i-t.hold*s;return n.map(({s:a})=>{const c=o>r?Math.min(1,Math.max(0,(a-r)/(o-r))):a>=o?1:0;return e.height+(t.height-e.height)*c*c*(3-2*c)})}function kv(n,e){var i,s;let t=n;return((i=e.from)==null?void 0:i.kind)==="plug"&&(t=gl(t,e.from)),((s=e.to)==null?void 0:s.kind)==="plug"&&(t=gl([...t].reverse(),e.to).reverse()),t}function gl(n,e){const t=new v(e.at.x,e.top,e.at.z),i=new v(e.at.x,e.top+wh,e.at.z),s=Xv(n,Uo),r=s[0],o=s.length>1?s[1].clone().sub(r):new v(r.x-t.x,0,r.z-t.z);o.lengthSq()<1e-9&&o.set(1,0,0),o.normalize();const a=i.distanceTo(r)*.39,c=i.clone().add(new v(0,a,0)),l=r.clone().addScaledVector(o,-a),d=[];for(let h=1;h<ll;h++){const u=h/ll,f=1-u;d.push(i.clone().multiplyScalar(f*f*f).addScaledVector(c,3*f*f*u).addScaledVector(l,3*f*u*u).addScaledVector(r,u*u*u))}return[t,i,...d,...s]}function Xv(n,e){let t=e;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>t)return[n[i-1].clone().lerp(n[i],t/s),...n.slice(i)];t-=s}return[n[n.length-1].clone()]}function _l(n,e){if(n<=or)return 1;const t=(n-or)/e;return t>=1?0:(1+Math.cos(Math.PI*t))/2}function dM(n,e,t){return Ah(n,e).map(i=>new v(i.x,t,i.z))}function qv(n,e=()=>!1){const t=new Set,i=new Set;n.traverse(r=>{const o=r;if(!(!o.geometry||!o.material||o.userData.mark)){e(o.geometry)||t.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:[o.material])e(a)||i.add(a)}});const s=new Set;for(const r of i){const o=r;for(const a of Object.keys(o)){const c=o[a];c instanceof Nt&&s.add(c)}r.dispose()}t.forEach(r=>r.dispose()),s.forEach(r=>r.dispose())}function xl(n){var e;return n.kind==="standard-component"&&!!((e=Sl(n.entry.definitionId))!=null&&e.smd)}function uo(n,...e){const t={...n};for(const i of["ref","instanceId",...e])delete t[i];return t}function vl(n){switch(n.kind){case"ic":return{key:`ic:${JSON.stringify(uo(n.entry,"at"))}`,at:n.entry.at};case"standard-component":{const{from:e,to:t}=n.entry;return{key:`standard:${JSON.stringify({...uo(n.entry,"from","to"),span:[t[0]-e[0],t[1]-e[1]]})}`,at:e}}case"advanced-component":return{key:`advanced:${JSON.stringify(uo(n.entry,"at"))}`,at:n.entry.at}}}function Zv(n){return[...n.placedIcs.map(e=>({kind:"ic",entry:e})),...n.placedStandardComponents.map(e=>({kind:"standard-component",entry:e})),...n.placedAdvancedComponents.map(e=>({kind:"advanced-component",entry:e}))]}function Yv(n,e,t=e.entry.ref){switch(e.kind){case"ic":return Q_(n,T_(e.entry,t));case"standard-component":return mx(n,A_(e.entry,t));case"advanced-component":return Sv(n,R_(e.entry,t))}}const $v=n=>{var e;return(e=n.entry.instanceId)!=null?e:`ref:${n.entry.ref}`};function Kv(n){n.traverse(e=>{const t=e.material;e.castShadow=!(t&&!Array.isArray(t)&&t.transparent)})}class uM{constructor(){et(this,"root",new le);et(this,"frame",new Bc(0,0));et(this,"kit",new zc(this.frame));et(this,"sizeKey","");et(this,"boardKey","");et(this,"boardGroup");et(this,"parts",[]);et(this,"partsGroup",new le);et(this,"wireKey","");et(this,"wires",[]);et(this,"wiresGroup",new le);et(this,"solderPathsGroup",new le);et(this,"jointsKey","");et(this,"joints");et(this,"boardPx",{width:0,height:0});et(this,"sockets",{headers:new Set,socket:new Map,users:new Map});this.root.name="Perfboard",this.partsGroup.name="Parts",this.wiresGroup.name="Wires",this.solderPathsGroup.name="Solder paths",this.root.add(this.partsGroup,this.wiresGroup,this.solderPathsGroup)}get partCount(){return this.parts.length}get wireCount(){return this.wires.filter(e=>!e.key.startsWith("solder:")).length}get sceneKit(){return this.kit}update(e){let t=!1;const i=`${e.board.cols}x${e.board.rows}`;if(i!==this.sizeKey){this.clear(),this.sizeKey=i;const r=Gc(e);this.frame=new Bc(r.canvasWidth,r.canvasHeight),this.kit=new zc(this.frame),t=!0}const s=JSON.stringify(e.board);return s!==this.boardKey&&(this.boardKey=s,this.boardGroup&&this.dispose3d(this.boardGroup),this.boardGroup=U_(this.kit,Gc(e)),this.boardGroup.name="Board",this.root.add(this.boardGroup),t=!0),this.boardPx={width:e.board.cols*Un,height:e.board.rows*Un},this.updateParts(e)&&(t=!0),this.updateWires(e)&&(t=!0),this.updateJoints()&&(t=!0),t}updateParts(e){const t=td(e),i=fo(e);this.sockets=nd(e,i);const s=id(e,i),r=sd(e,s),o=Zv(e).map(f=>(f.kind!=="standard-component"&&(f.entry={...f.entry,mounting:r.get(f.entry.ref)}),{part:f,...vl(f),identity:$v(f)})),a=new Set(this.parts),c=new Map;for(const f of o){const g=this.parts.find(_=>a.has(_)&&_.identity===f.identity&&_.key===f.key);g&&(c.set(f,g),a.delete(g))}for(const f of o){if(c.has(f))continue;const g=this.parts.find(_=>a.has(_)&&_.key===f.key);g&&(c.set(f,g),a.delete(g))}let l=a.size>0;for(const f of a)this.dispose3d(f.holder);let d;const h=f=>{var g;return(g=(d!=null?d:d=E_(e)).get(f))!=null?g:f},u=[];for(const f of o){let g=c.get(f);if(!g){const{built:p,holes:M}=this.kit.capture(()=>Yv(this.kit,f.part,h(f.part.entry.ref))),x=new le;p&&x.add(p),Kv(x),this.partsGroup.add(x),g={key:f.key,builtAt:f.at,at:f.at,holder:x,holes:M,ref:"",identity:f.identity,bounds:new Tn,lift:0},g.bounds.setFromObject(x),l=!0}if(g.at[0]!==f.at[0]||g.at[1]!==f.at[1]){const p=new v((f.at[0]-g.at[0])*Z,0,(f.at[1]-g.at[1])*Z);g.holder.position.add(p),g.bounds.translate(p),g.at=f.at,l=!0}const _=f.part.entry.ref,m=t.has(_)?ir:s.has(_)?gs:0;if(g.lift!==m){const p=new v(0,m-g.lift,0);g.holder.position.add(p),g.bounds.translate(p),g.lift=m,l=!0}g.ref!==f.part.entry.ref&&(g.ref=f.part.entry.ref,g.holder.name=h(g.ref)),g.identity=f.identity,g.bottom=xl(f.part),g.holder.userData.pick={kind:"part",ref:g.ref},u.push(g)}return this.parts=u,l}partHoles(e){const t=e.at[0]-e.builtAt[0],i=e.at[1]-e.builtAt[1];return!t&&!i?e.holes:e.holes.map(s=>({px:s.px+t*Un,py:s.py+i*Un,x:s.x+t*Z,z:s.z+i*Z}))}updateWires(e){var c;const t=this.parts.flatMap(l=>this.partHoles(l).map(d=>(l.bottom?"bottom:":"")+Ro(d.px,d.py))).sort(),i=`${JSON.stringify(e.wires)}|${t.join(";")}`;if(i===this.wireKey)return!1;this.wireKey=i;const s=Hv(e,this.frame),r=new Map(s.map(l=>[l.index,l])),o=new Map;for(const l of this.wires)o.set(l.key,[...(c=o.get(l.key))!=null?c:[],l]);const a=[];e.wires.forEach((l,d)=>{var m,p,M;const h=r.get(d),u=po(l)?w_(l):void 0,f=u?()=>H_(this.kit,u):h?()=>q_(this.kit,h):void 0;if(!f)return;const g=u?`solder:${JSON.stringify(u.points)}`:`jumper:${h==null?void 0:h.color}:${h==null?void 0:h.radius}:${h==null?void 0:h.joined.from}:${h==null?void 0:h.joined.to}:${JSON.stringify(h==null?void 0:h.onPin)}:${JSON.stringify((m=h==null?void 0:h.fitted)!=null?m:{})}:`+((p=h==null?void 0:h.line.map(x=>`${x.x.toFixed(3)},${x.y.toFixed(3)},${x.z.toFixed(3)}`).join(" "))!=null?p:"");let _=(M=o.get(g))==null?void 0:M.shift();if(!_){const{built:x,holes:y}=this.kit.capture(f);(u?this.solderPathsGroup:this.wiresGroup).add(x),_={key:g,object:x,holes:y,index:d,bounds:new Tn().setFromObject(x)}}_.index=d,_.object.userData.pick={kind:"wire",index:d},a.push(_)});for(const l of o.values())for(const d of l)this.dispose3d(d.object);return this.wires=a,!0}updateJoints(){var o;const e=new Map;if(this.boardKey.includes('"breadboard"'))return this.joints?(this.dispose3d(this.joints),this.joints=void 0,this.jointsKey="",!0):!1;const{width:t,height:i}=this.boardPx,s=a=>{a.px>0&&a.py>0&&a.px<t&&a.py<i&&e.set(Ro(a.px,a.py),a)};for(const a of this.parts)for(const c of this.partHoles(a))s(c);for(const a of this.wires.flatMap(c=>c.holes))s(a);const r=Array.from(e.keys()).sort().join(";");return r===this.jointsKey?!1:(this.jointsKey=r,this.joints&&this.dispose3d(this.joints),this.joints=(o=G_(this.kit,Array.from(e.values())))!=null?o:void 0,this.joints&&(this.joints.name="Solder joints",this.root.add(this.joints)),!0)}pickTargets(){return[...this.parts.map(e=>({object:e.holder,bounds:e.bounds,item:{kind:"part",ref:e.ref},bottom:e.bottom})),...this.wires.map(e=>({object:e.object,bounds:e.bounds,item:{kind:"wire",index:e.index}}))]}liftAt([e,t]){const{width:i,height:s}=this.boardPx,[r,o]=[e*Un,t*Un];return r>=0&&o>=0&&r<i&&o<s?0:ir}liftFor(e){if(xl(e))return 0;const t=this.liftAt(vl(e).at);if(t||e.kind==="advanced-component"&&rd(e.entry))return t;const[i]=fo({placedIcs:e.kind==="ic"?[e.entry]:[],placedStandardComponents:e.kind==="standard-component"?[e.entry]:[],placedAdvancedComponents:e.kind==="advanced-component"?[e.entry]:[]});return(i==null?void 0:i.known)&&od(this.sockets,i.pins)?gs:0}partLift(e){var t,i;return(i=(t=this.parts.find(s=>s.ref===e))==null?void 0:t.lift)!=null?i:0}partObject(e){var t;return(t=this.parts.find(i=>i.ref===e))==null?void 0:t.holder}partIsUnder(e){var t;return!!((t=this.parts.find(i=>i.ref===e))!=null&&t.bottom)}partBounds(e){var t;return(t=this.parts.find(i=>i.ref===e))==null?void 0:t.bounds}wireObject(e){var t;return(t=this.wires.find(i=>i.index===e))==null?void 0:t.object}partBoxes(){return this.parts.map(e=>({ref:e.ref,bounds:e.bounds}))}isPinMaterial(e){return this.kit.isPinMaterial(e)}dispose3d(e){e.removeFromParent(),qv(e,t=>this.kit.isShared(t))}clear(){for(const e of this.parts)this.dispose3d(e.holder);for(const e of this.wires)this.dispose3d(e.object);for(const e of[this.boardGroup,this.joints])e&&this.dispose3d(e);this.parts=[],this.wires=[],this.boardGroup=this.joints=void 0,this.boardKey=this.wireKey=this.jointsKey="",this.kit.dispose()}dispose(){this.clear(),this.root.removeFromParent()}}export{rM as $,Bd as A,An as B,fr as C,Rt as D,aM as E,lt as F,le as G,oM as H,ih as I,Vl as J,Vi as K,Co as L,ds as M,Qv as N,eM as O,Z as P,di as Q,ti as R,dn as S,Nt as T,hM as U,v as V,Tg as W,iM as X,uh as Y,wt as Z,Cg as _,Se as a,Hl as a0,tn as a1,ln as a2,hn as a3,nt as a4,tM as a5,nM as a6,Ht as a7,ua as a8,br as a9,Qt as aa,Gd as ab,cs as ac,cn as ad,vo as ae,Mo as af,Yv as b,ct as c,qt as d,oi as e,dM as f,$e as g,ni as h,xl as i,mn as j,sM as k,en as l,cM as m,ld as n,ac as o,vl as p,lM as q,Yn as r,uM as s,mr as t,Tn as u,te as v,Fc as w,ki as x,Xt as y,kt as z};
