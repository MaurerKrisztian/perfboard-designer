var ed=Object.defineProperty;var nd=(n,t,e)=>t in n?ed(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var ie=(n,t,e)=>(nd(n,typeof t!="symbol"?t+"":t,e),e);import{H as id,bg as Gl,G as fn,af as vr,ax as Vl,g as Le,ay as sd,cr as Mr,m as rd,t as Ko,M as od,c as Wl,d as ad,d7 as cd,bR as ld,d2 as hd,d8 as ar,d1 as dd,d9 as cr,aI as ud,u as fd,z as pd,bB as mi,bC as yr,cD as kl,d5 as md,da as wa,db as gd,dc as _d,b as xd,cE as vd,cj as Md,dd as yd,am as Sd,aa as Lo,cw as bd,ag as Do,cs as is,o as Fr,cB as wd,l as Xl,cz as Ed,de as Td,c3 as Ad,df as Rd,cK as Pd,dg as Cd}from"./project-storage.ac152773.js";import"./ink.cdf59f95.js";import{p as Ld,h as Dd,k as Id,f as ql,F as Zl,q as Ud,g as Nd,P as zr,l as Od,A as Yl,B as Fd,E as $l,G as zd,S as Bd,C as Hd,H as Gd,I as Vd,J as Wd,o as kd,u as Xd}from"./board-holes.9836ce51.js";/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Jo="160",ry={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},oy={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},qd=0,Ea=1,Zd=2,jl=1,Yd=2,Cn=3,qn=0,qe=1,Ie=2,Vn=0,Wi=1,Ta=2,Aa=3,Ra=4,$d=5,si=100,jd=101,Kd=102,Pa=103,Ca=104,Jd=200,Qd=201,tu=202,eu=203,Io=204,Uo=205,nu=206,iu=207,su=208,ru=209,ou=210,au=211,cu=212,lu=213,hu=214,du=0,uu=1,fu=2,lr=3,pu=4,mu=5,gu=6,_u=7,Kl=0,xu=1,vu=2,Wn=0,Mu=1,yu=2,Su=3,bu=4,wu=5,Eu=6,Jl=300,qi=301,Zi=302,No=303,Oo=304,Sr=306,Fo=1e3,pn=1001,zo=1002,Xe=1003,La=1004,Br=1005,on=1006,Tu=1007,gs=1008,kn=1009,Au=1010,Ru=1011,Qo=1012,Ql=1013,Hn=1014,Gn=1015,_s=1016,th=1017,eh=1018,oi=1020,Pu=1021,mn=1023,Cu=1024,Lu=1025,ai=1026,Yi=1027,Du=1028,nh=1029,Iu=1030,ih=1031,sh=1033,Hr=33776,Gr=33777,Vr=33778,Wr=33779,Da=35840,Ia=35841,Ua=35842,Na=35843,rh=36196,Oa=37492,Fa=37496,za=37808,Ba=37809,Ha=37810,Ga=37811,Va=37812,Wa=37813,ka=37814,Xa=37815,qa=37816,Za=37817,Ya=37818,$a=37819,ja=37820,Ka=37821,kr=36492,Ja=36494,Qa=36495,Uu=36283,tc=36284,ec=36285,nc=36286,ay=2300,cy=2301,oh=3e3,ci=3001,Nu=3200,Ou=3201,ah=0,Fu=1,ln="",Ce="srgb",Dn="srgb-linear",ta="display-p3",br="display-p3-linear",hr="linear",de="srgb",dr="rec709",ur="p3",vi=7680,ic=519,zu=512,Bu=513,Hu=514,ch=515,Gu=516,Vu=517,Wu=518,ku=519,sc=35044,rc="300 es",Bo=1035,Ln=2e3,fr=2001;class Qi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let oc=1234567;const ki=Math.PI/180,xs=180/Math.PI;function gi(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[i&255]+Oe[i>>8&255]+Oe[i>>16&255]+Oe[i>>24&255]).toLowerCase()}function Me(n,t,e){return Math.max(t,Math.min(e,n))}function ea(n,t){return(n%t+t)%t}function Xu(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function qu(n,t,e){return n!==t?(e-n)/(t-n):0}function us(n,t,e){return(1-e)*n+e*t}function Zu(n,t,e,i){return us(n,t,1-Math.exp(-e*i))}function Yu(n,t=1){return t-Math.abs(ea(n,t*2)-t)}function $u(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function ju(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Ku(n,t){return n+Math.floor(Math.random()*(t-n+1))}function Ju(n,t){return n+Math.random()*(t-n)}function Qu(n){return n*(.5-Math.random())}function tf(n){n!==void 0&&(oc=n);let t=oc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function ef(n){return n*ki}function nf(n){return n*xs}function Ho(n){return(n&n-1)===0&&n!==0}function sf(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function pr(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function rf(n,t,e,i,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+i)/2),h=o((t+i)/2),d=r((t-i)/2),f=o((t-i)/2),u=r((i-t)/2),m=o((i-t)/2);switch(s){case"XYX":n.set(a*h,c*d,c*f,a*l);break;case"YZY":n.set(c*f,a*h,c*d,a*l);break;case"ZXZ":n.set(c*d,c*f,a*h,a*l);break;case"XZX":n.set(a*h,c*m,c*u,a*l);break;case"YXY":n.set(c*u,a*h,c*m,a*l);break;case"ZYZ":n.set(c*m,c*u,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function zi(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function We(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const ly={DEG2RAD:ki,RAD2DEG:xs,generateUUID:gi,clamp:Me,euclideanModulo:ea,mapLinear:Xu,inverseLerp:qu,lerp:us,damp:Zu,pingpong:Yu,smoothstep:$u,smootherstep:ju,randInt:Ku,randFloat:Ju,randFloatSpread:Qu,seededRandom:tf,degToRad:ef,radToDeg:nf,isPowerOfTwo:Ho,ceilPowerOfTwo:sf,floorPowerOfTwo:pr,setQuaternionFromProperEuler:rf,normalize:We,denormalize:zi};class J{constructor(t=0,e=0){J.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Yt{constructor(t,e,i,s,r,o,a,c,l){Yt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l)}set(t,e,i,s,r,o,a,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=i,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],h=i[4],d=i[7],f=i[2],u=i[5],m=i[8],_=s[0],g=s[3],p=s[6],y=s[1],x=s[4],M=s[7],E=s[2],b=s[5],T=s[8];return r[0]=o*_+a*y+c*E,r[3]=o*g+a*x+c*b,r[6]=o*p+a*M+c*T,r[1]=l*_+h*y+d*E,r[4]=l*g+h*x+d*b,r[7]=l*p+h*M+d*T,r[2]=f*_+u*y+m*E,r[5]=f*g+u*x+m*b,r[8]=f*p+u*M+m*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-i*r*h+i*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=h*o-a*l,f=a*c-h*r,u=l*r-o*c,m=e*d+i*f+s*u;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=d*_,t[1]=(s*l-h*i)*_,t[2]=(a*i-s*o)*_,t[3]=f*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=u*_,t[7]=(i*c-l*e)*_,t[8]=(o*e-i*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Xr.makeScale(t,e)),this}rotate(t){return this.premultiply(Xr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Xr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Xr=new Yt;function lh(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function mr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function of(){const n=mr("canvas");return n.style.display="block",n}const ac={};function fs(n){n in ac||(ac[n]=!0,console.warn(n))}const cc=new Yt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),lc=new Yt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Ts={[Dn]:{transfer:hr,primaries:dr,toReference:n=>n,fromReference:n=>n},[Ce]:{transfer:de,primaries:dr,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[br]:{transfer:hr,primaries:ur,toReference:n=>n.applyMatrix3(lc),fromReference:n=>n.applyMatrix3(cc)},[ta]:{transfer:de,primaries:ur,toReference:n=>n.convertSRGBToLinear().applyMatrix3(lc),fromReference:n=>n.applyMatrix3(cc).convertLinearToSRGB()}},af=new Set([Dn,br]),oe={enabled:!0,_workingColorSpace:Dn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!af.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,t,e){if(this.enabled===!1||t===e||!t||!e)return n;const i=Ts[t].toReference,s=Ts[e].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,t){return this.convert(n,this._workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this._workingColorSpace)},getPrimaries:function(n){return Ts[n].primaries},getTransfer:function(n){return n===ln?hr:Ts[n].transfer}};function Xi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function qr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Mi;class hh{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Mi===void 0&&(Mi=mr("canvas")),Mi.width=t.width,Mi.height=t.height;const i=Mi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Mi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=mr("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Xi(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Xi(e[i]/255)*255):e[i]=Xi(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let cf=0;class dh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:cf++}),this.uuid=gi(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Zr(s[o].image)):r.push(Zr(s[o]))}else r=Zr(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function Zr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?hh.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let lf=0;class ze extends Qi{constructor(t=ze.DEFAULT_IMAGE,e=ze.DEFAULT_MAPPING,i=pn,s=pn,r=on,o=gs,a=mn,c=kn,l=ze.DEFAULT_ANISOTROPY,h=ln){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:lf++}),this.uuid=gi(),this.name="",this.source=new dh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Yt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(fs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===ci?Ce:ln),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Jl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Fo:t.x=t.x-Math.floor(t.x);break;case pn:t.x=t.x<0?0:1;break;case zo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Fo:t.y=t.y-Math.floor(t.y);break;case pn:t.y=t.y<0?0:1;break;case zo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return fs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ce?ci:oh}set encoding(t){fs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===ci?Ce:ln}}ze.DEFAULT_IMAGE=null;ze.DEFAULT_MAPPING=Jl;ze.DEFAULT_ANISOTROPY=1;class ue{constructor(t=0,e=0,i=0,s=1){ue.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const c=t.elements,l=c[0],h=c[4],d=c[8],f=c[1],u=c[5],m=c[9],_=c[2],g=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(d-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+_)<.1&&Math.abs(m+g)<.1&&Math.abs(l+u+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(l+1)/2,M=(u+1)/2,E=(p+1)/2,b=(h+f)/4,T=(d+_)/4,L=(m+g)/4;return x>M&&x>E?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=b/i,r=T/i):M>E?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=b/s,r=L/s):E<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),i=T/r,s=L/r),this.set(i,s,r,e),this}let y=Math.sqrt((g-m)*(g-m)+(d-_)*(d-_)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(d-_)/y,this.z=(f-h)/y,this.w=Math.acos((l+u+p-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class hf extends Qi{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ue(0,0,t,e),this.scissorTest=!1,this.viewport=new ue(0,0,t,e);const s={width:t,height:e,depth:1};i.encoding!==void 0&&(fs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===ci?Ce:ln),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:on,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new ze(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(t,e,i=1){(this.width!==t||this.height!==e||this.depth!==i)&&(this.width=t,this.height=e,this.depth=i,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new dh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class di extends hf{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class uh extends ze{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class df extends ze{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class _i{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let c=i[s+0],l=i[s+1],h=i[s+2],d=i[s+3];const f=r[o+0],u=r[o+1],m=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=f,t[e+1]=u,t[e+2]=m,t[e+3]=_;return}if(d!==_||c!==f||l!==u||h!==m){let g=1-a;const p=c*f+l*u+h*m+d*_,y=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const E=Math.sqrt(x),b=Math.atan2(E,p*y);g=Math.sin(g*b)/E,a=Math.sin(a*b)/E}const M=a*y;if(c=c*g+f*M,l=l*g+u*M,h=h*g+m*M,d=d*g+_*M,g===1-a){const E=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=E,l*=E,h*=E,d*=E}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],h=i[s+3],d=r[o],f=r[o+1],u=r[o+2],m=r[o+3];return t[e]=a*m+h*d+c*u-l*f,t[e+1]=c*m+h*f+l*d-a*u,t[e+2]=l*m+h*u+a*f-c*d,t[e+3]=h*m-a*d-c*f-l*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),h=a(s/2),d=a(r/2),f=c(i/2),u=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=f*h*d+l*u*m,this._y=l*u*d-f*h*m,this._z=l*h*m+f*u*d,this._w=l*h*d-f*u*m;break;case"YXZ":this._x=f*h*d+l*u*m,this._y=l*u*d-f*h*m,this._z=l*h*m-f*u*d,this._w=l*h*d+f*u*m;break;case"ZXY":this._x=f*h*d-l*u*m,this._y=l*u*d+f*h*m,this._z=l*h*m+f*u*d,this._w=l*h*d-f*u*m;break;case"ZYX":this._x=f*h*d-l*u*m,this._y=l*u*d+f*h*m,this._z=l*h*m-f*u*d,this._w=l*h*d+f*u*m;break;case"YZX":this._x=f*h*d+l*u*m,this._y=l*u*d+f*h*m,this._z=l*h*m-f*u*d,this._w=l*h*d-f*u*m;break;case"XZY":this._x=f*h*d-l*u*m,this._y=l*u*d-f*h*m,this._z=l*h*m+f*u*d,this._w=l*h*d+f*u*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],d=e[10],f=i+a+d;if(f>0){const u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-c)*u,this._y=(r-l)*u,this._z=(o-s)*u}else if(i>a&&i>d){const u=2*Math.sqrt(1+i-a-d);this._w=(h-c)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+l)/u}else if(a>d){const u=2*Math.sqrt(1+a-i-d);this._w=(r-l)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(c+h)/u}else{const u=2*Math.sqrt(1+d-i-a);this._w=(o-s)/u,this._x=(r+l)/u,this._y=(c+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=i*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-i*l,this._z=r*h+o*l+i*c-s*a,this._w=o*h-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const u=1-e;return this._w=u*o+e*this._w,this._x=u*i+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),d=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=o*d+this._w*f,this._x=i*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=Math.random(),e=Math.sqrt(1-t),i=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),i*Math.sin(r),i*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class v{constructor(t=0,e=0,i=0){v.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(hc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(hc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),h=2*(a*e-r*s),d=2*(r*i-o*e);return this.x=e+c*l+o*d-a*h,this.y=i+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Yr.copy(this).projectOnVector(t),this.sub(Yr)}reflect(t){return this.sub(Yr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Me(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,i=Math.sqrt(1-t**2);return this.x=i*Math.cos(e),this.y=i*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Yr=new v,hc=new _i;class In{constructor(t=new v(1/0,1/0,1/0),e=new v(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(hn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(hn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=hn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,hn):hn.fromBufferAttribute(r,o),hn.applyMatrix4(t.matrixWorld),this.expandByPoint(hn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),As.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),As.copy(i.boundingBox)),As.applyMatrix4(t.matrixWorld),this.union(As)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,hn),hn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ss),Rs.subVectors(this.max,ss),yi.subVectors(t.a,ss),Si.subVectors(t.b,ss),bi.subVectors(t.c,ss),Un.subVectors(Si,yi),Nn.subVectors(bi,Si),Jn.subVectors(yi,bi);let e=[0,-Un.z,Un.y,0,-Nn.z,Nn.y,0,-Jn.z,Jn.y,Un.z,0,-Un.x,Nn.z,0,-Nn.x,Jn.z,0,-Jn.x,-Un.y,Un.x,0,-Nn.y,Nn.x,0,-Jn.y,Jn.x,0];return!$r(e,yi,Si,bi,Rs)||(e=[1,0,0,0,1,0,0,0,1],!$r(e,yi,Si,bi,Rs))?!1:(Ps.crossVectors(Un,Nn),e=[Ps.x,Ps.y,Ps.z],$r(e,yi,Si,bi,Rs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,hn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(hn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(En[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),En[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),En[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),En[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),En[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),En[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),En[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),En[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(En),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const En=[new v,new v,new v,new v,new v,new v,new v,new v],hn=new v,As=new In,yi=new v,Si=new v,bi=new v,Un=new v,Nn=new v,Jn=new v,ss=new v,Rs=new v,Ps=new v,Qn=new v;function $r(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Qn.fromArray(n,r);const a=s.x*Math.abs(Qn.x)+s.y*Math.abs(Qn.y)+s.z*Math.abs(Qn.z),c=t.dot(Qn),l=e.dot(Qn),h=i.dot(Qn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const uf=new In,rs=new v,jr=new v;class ts{constructor(t=new v,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):uf.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;rs.subVectors(t,this.center);const e=rs.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(rs,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(jr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(rs.copy(t.center).add(jr)),this.expandByPoint(rs.copy(t.center).sub(jr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Tn=new v,Kr=new v,Cs=new v,On=new v,Jr=new v,Ls=new v,Qr=new v;class na{constructor(t=new v,e=new v(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Tn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Tn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Tn.copy(this.origin).addScaledVector(this.direction,e),Tn.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){Kr.copy(t).add(e).multiplyScalar(.5),Cs.copy(e).sub(t).normalize(),On.copy(this.origin).sub(Kr);const r=t.distanceTo(e)*.5,o=-this.direction.dot(Cs),a=On.dot(this.direction),c=-On.dot(Cs),l=On.lengthSq(),h=Math.abs(1-o*o);let d,f,u,m;if(h>0)if(d=o*c-a,f=o*a-c,m=r*h,d>=0)if(f>=-m)if(f<=m){const _=1/h;d*=_,f*=_,u=d*(d+o*f+2*a)+f*(o*d+f+2*c)+l}else f=r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*c)+l;else f=-r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*c)+l;else f<=-m?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-c),r),u=-d*d+f*(f+2*c)+l):f<=m?(d=0,f=Math.min(Math.max(-r,-c),r),u=f*(f+2*c)+l):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-c),r),u=-d*d+f*(f+2*c)+l);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Kr).addScaledVector(Cs,f),u}intersectSphere(t,e){Tn.subVectors(t.center,this.origin);const i=Tn.dot(this.direction),s=Tn.dot(Tn)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return l>=0?(i=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(i=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-f.z)*d,c=(t.max.z-f.z)*d):(a=(t.max.z-f.z)*d,c=(t.min.z-f.z)*d),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,Tn)!==null}intersectTriangle(t,e,i,s,r){Jr.subVectors(e,t),Ls.subVectors(i,t),Qr.crossVectors(Jr,Ls);let o=this.direction.dot(Qr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;On.subVectors(this.origin,t);const c=a*this.direction.dot(Ls.crossVectors(On,Ls));if(c<0)return null;const l=a*this.direction.dot(Jr.cross(On));if(l<0||c+l>o)return null;const h=-a*On.dot(Qr);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class he{constructor(t,e,i,s,r,o,a,c,l,h,d,f,u,m,_,g){he.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l,h,d,f,u,m,_,g)}set(t,e,i,s,r,o,a,c,l,h,d,f,u,m,_,g){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=d,p[14]=f,p[3]=u,p[7]=m,p[11]=_,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new he().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/wi.setFromMatrixColumn(t,0).length(),r=1/wi.setFromMatrixColumn(t,1).length(),o=1/wi.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const f=o*h,u=o*d,m=a*h,_=a*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=u+m*l,e[5]=f-_*l,e[9]=-a*c,e[2]=_-f*l,e[6]=m+u*l,e[10]=o*c}else if(t.order==="YXZ"){const f=c*h,u=c*d,m=l*h,_=l*d;e[0]=f+_*a,e[4]=m*a-u,e[8]=o*l,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=u*a-m,e[6]=_+f*a,e[10]=o*c}else if(t.order==="ZXY"){const f=c*h,u=c*d,m=l*h,_=l*d;e[0]=f-_*a,e[4]=-o*d,e[8]=m+u*a,e[1]=u+m*a,e[5]=o*h,e[9]=_-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const f=o*h,u=o*d,m=a*h,_=a*d;e[0]=c*h,e[4]=m*l-u,e[8]=f*l+_,e[1]=c*d,e[5]=_*l+f,e[9]=u*l-m,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const f=o*c,u=o*l,m=a*c,_=a*l;e[0]=c*h,e[4]=_-f*d,e[8]=m*d+u,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=u*d+m,e[10]=f-_*d}else if(t.order==="XZY"){const f=o*c,u=o*l,m=a*c,_=a*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=f*d+_,e[5]=o*h,e[9]=u*d-m,e[2]=m*d-u,e[6]=a*h,e[10]=_*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ff,t,pf)}lookAt(t,e,i){const s=this.elements;return Ke.subVectors(t,e),Ke.lengthSq()===0&&(Ke.z=1),Ke.normalize(),Fn.crossVectors(i,Ke),Fn.lengthSq()===0&&(Math.abs(i.z)===1?Ke.x+=1e-4:Ke.z+=1e-4,Ke.normalize(),Fn.crossVectors(i,Ke)),Fn.normalize(),Ds.crossVectors(Ke,Fn),s[0]=Fn.x,s[4]=Ds.x,s[8]=Ke.x,s[1]=Fn.y,s[5]=Ds.y,s[9]=Ke.y,s[2]=Fn.z,s[6]=Ds.z,s[10]=Ke.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],h=i[1],d=i[5],f=i[9],u=i[13],m=i[2],_=i[6],g=i[10],p=i[14],y=i[3],x=i[7],M=i[11],E=i[15],b=s[0],T=s[4],L=s[8],S=s[12],A=s[1],I=s[5],z=s[9],q=s[13],C=s[2],N=s[6],B=s[10],j=s[14],H=s[3],k=s[7],K=s[11],Q=s[15];return r[0]=o*b+a*A+c*C+l*H,r[4]=o*T+a*I+c*N+l*k,r[8]=o*L+a*z+c*B+l*K,r[12]=o*S+a*q+c*j+l*Q,r[1]=h*b+d*A+f*C+u*H,r[5]=h*T+d*I+f*N+u*k,r[9]=h*L+d*z+f*B+u*K,r[13]=h*S+d*q+f*j+u*Q,r[2]=m*b+_*A+g*C+p*H,r[6]=m*T+_*I+g*N+p*k,r[10]=m*L+_*z+g*B+p*K,r[14]=m*S+_*q+g*j+p*Q,r[3]=y*b+x*A+M*C+E*H,r[7]=y*T+x*I+M*N+E*k,r[11]=y*L+x*z+M*B+E*K,r[15]=y*S+x*q+M*j+E*Q,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],d=t[6],f=t[10],u=t[14],m=t[3],_=t[7],g=t[11],p=t[15];return m*(+r*c*d-s*l*d-r*a*f+i*l*f+s*a*u-i*c*u)+_*(+e*c*u-e*l*f+r*o*f-s*o*u+s*l*h-r*c*h)+g*(+e*l*d-e*a*u-r*o*d+i*o*u+r*a*h-i*l*h)+p*(-s*a*h-e*c*d+e*a*f+s*o*d-i*o*f+i*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=t[9],f=t[10],u=t[11],m=t[12],_=t[13],g=t[14],p=t[15],y=d*g*l-_*f*l+_*c*u-a*g*u-d*c*p+a*f*p,x=m*f*l-h*g*l-m*c*u+o*g*u+h*c*p-o*f*p,M=h*_*l-m*d*l+m*a*u-o*_*u-h*a*p+o*d*p,E=m*d*c-h*_*c-m*a*f+o*_*f+h*a*g-o*d*g,b=e*y+i*x+s*M+r*E;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/b;return t[0]=y*T,t[1]=(_*f*r-d*g*r-_*s*u+i*g*u+d*s*p-i*f*p)*T,t[2]=(a*g*r-_*c*r+_*s*l-i*g*l-a*s*p+i*c*p)*T,t[3]=(d*c*r-a*f*r-d*s*l+i*f*l+a*s*u-i*c*u)*T,t[4]=x*T,t[5]=(h*g*r-m*f*r+m*s*u-e*g*u-h*s*p+e*f*p)*T,t[6]=(m*c*r-o*g*r-m*s*l+e*g*l+o*s*p-e*c*p)*T,t[7]=(o*f*r-h*c*r+h*s*l-e*f*l-o*s*u+e*c*u)*T,t[8]=M*T,t[9]=(m*d*r-h*_*r-m*i*u+e*_*u+h*i*p-e*d*p)*T,t[10]=(o*_*r-m*a*r+m*i*l-e*_*l-o*i*p+e*a*p)*T,t[11]=(h*a*r-o*d*r-h*i*l+e*d*l+o*i*u-e*a*u)*T,t[12]=E*T,t[13]=(h*_*s-m*d*s+m*i*f-e*_*f-h*i*g+e*d*g)*T,t[14]=(m*a*s-o*_*s-m*i*c+e*_*c+o*i*g-e*a*g)*T,t[15]=(o*d*s-h*a*s+h*i*c-e*d*c-o*i*f+e*a*f)*T,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+i,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,d=a+a,f=r*l,u=r*h,m=r*d,_=o*h,g=o*d,p=a*d,y=c*l,x=c*h,M=c*d,E=i.x,b=i.y,T=i.z;return s[0]=(1-(_+p))*E,s[1]=(u+M)*E,s[2]=(m-x)*E,s[3]=0,s[4]=(u-M)*b,s[5]=(1-(f+p))*b,s[6]=(g+y)*b,s[7]=0,s[8]=(m+x)*T,s[9]=(g-y)*T,s[10]=(1-(f+_))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=wi.set(s[0],s[1],s[2]).length();const o=wi.set(s[4],s[5],s[6]).length(),a=wi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],dn.copy(this);const l=1/r,h=1/o,d=1/a;return dn.elements[0]*=l,dn.elements[1]*=l,dn.elements[2]*=l,dn.elements[4]*=h,dn.elements[5]*=h,dn.elements[6]*=h,dn.elements[8]*=d,dn.elements[9]*=d,dn.elements[10]*=d,e.setFromRotationMatrix(dn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=Ln){const c=this.elements,l=2*r/(e-t),h=2*r/(i-s),d=(e+t)/(e-t),f=(i+s)/(i-s);let u,m;if(a===Ln)u=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===fr)u=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=u,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Ln){const c=this.elements,l=1/(e-t),h=1/(i-s),d=1/(o-r),f=(e+t)*l,u=(i+s)*h;let m,_;if(a===Ln)m=(o+r)*d,_=-2*d;else if(a===fr)m=r*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-u,c[2]=0,c[6]=0,c[10]=_,c[14]=-m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const wi=new v,dn=new he,ff=new v(0,0,0),pf=new v(1,1,1),Fn=new v,Ds=new v,Ke=new v,dc=new he,uc=new _i;class wr{constructor(t=0,e=0,i=0,s=wr.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],f=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(Me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Me(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Me(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Me(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return dc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(dc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return uc.setFromEuler(this),this.setFromQuaternion(uc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}wr.DEFAULT_ORDER="XYZ";class ia{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let mf=0;const fc=new v,Ei=new _i,An=new he,Is=new v,os=new v,gf=new v,_f=new _i,pc=new v(1,0,0),mc=new v(0,1,0),gc=new v(0,0,1),xf={type:"added"},vf={type:"removed"};class De extends Qi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mf++}),this.uuid=gi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=De.DEFAULT_UP.clone();const t=new v,e=new wr,i=new _i,s=new v(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new he},normalMatrix:{value:new Yt}}),this.matrix=new he,this.matrixWorld=new he,this.matrixAutoUpdate=De.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ia,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ei.setFromAxisAngle(t,e),this.quaternion.multiply(Ei),this}rotateOnWorldAxis(t,e){return Ei.setFromAxisAngle(t,e),this.quaternion.premultiply(Ei),this}rotateX(t){return this.rotateOnAxis(pc,t)}rotateY(t){return this.rotateOnAxis(mc,t)}rotateZ(t){return this.rotateOnAxis(gc,t)}translateOnAxis(t,e){return fc.copy(t).applyQuaternion(this.quaternion),this.position.add(fc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(pc,t)}translateY(t){return this.translateOnAxis(mc,t)}translateZ(t){return this.translateOnAxis(gc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(An.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Is.copy(t):Is.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),os.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?An.lookAt(os,Is,this.up):An.lookAt(Is,os,this.up),this.quaternion.setFromRotationMatrix(An),s&&(An.extractRotation(s.matrixWorld),Ei.setFromRotationMatrix(An),this.quaternion.premultiply(Ei.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(xf)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(vf)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),An.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),An.multiply(t.parent.matrixWorld)),t.applyMatrix4(An),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(os,t,gf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(os,_f,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++){const r=e[i];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),d=o(t.shapes),f=o(t.skeletons),u=o(t.animations),m=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),f.length>0&&(i.skeletons=f),u.length>0&&(i.animations=u),m.length>0&&(i.nodes=m)}return i.object=s,i;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}De.DEFAULT_UP=new v(0,1,0);De.DEFAULT_MATRIX_AUTO_UPDATE=!0;De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const un=new v,Rn=new v,to=new v,Pn=new v,Ti=new v,Ai=new v,_c=new v,eo=new v,no=new v,io=new v;let Us=!1;class an{constructor(t=new v,e=new v,i=new v){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),un.subVectors(t,e),s.cross(un);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){un.subVectors(s,e),Rn.subVectors(i,e),to.subVectors(t,e);const o=un.dot(un),a=un.dot(Rn),c=un.dot(to),l=Rn.dot(Rn),h=Rn.dot(to),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;const f=1/d,u=(l*c-a*h)*f,m=(o*h-a*c)*f;return r.set(1-u-m,m,u)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Pn)===null?!1:Pn.x>=0&&Pn.y>=0&&Pn.x+Pn.y<=1}static getUV(t,e,i,s,r,o,a,c){return Us===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Us=!0),this.getInterpolation(t,e,i,s,r,o,a,c)}static getInterpolation(t,e,i,s,r,o,a,c){return this.getBarycoord(t,e,i,s,Pn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Pn.x),c.addScaledVector(o,Pn.y),c.addScaledVector(a,Pn.z),c)}static isFrontFacing(t,e,i,s){return un.subVectors(i,e),Rn.subVectors(t,e),un.cross(Rn).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return un.subVectors(this.c,this.b),Rn.subVectors(this.a,this.b),un.cross(Rn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return an.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return an.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,i,s,r){return Us===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Us=!0),an.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}getInterpolation(t,e,i,s,r){return an.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return an.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return an.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let o,a;Ti.subVectors(s,i),Ai.subVectors(r,i),eo.subVectors(t,i);const c=Ti.dot(eo),l=Ai.dot(eo);if(c<=0&&l<=0)return e.copy(i);no.subVectors(t,s);const h=Ti.dot(no),d=Ai.dot(no);if(h>=0&&d<=h)return e.copy(s);const f=c*d-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(i).addScaledVector(Ti,o);io.subVectors(t,r);const u=Ti.dot(io),m=Ai.dot(io);if(m>=0&&u<=m)return e.copy(r);const _=u*l-c*m;if(_<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(i).addScaledVector(Ai,a);const g=h*m-u*d;if(g<=0&&d-h>=0&&u-m>=0)return _c.subVectors(r,s),a=(d-h)/(d-h+(u-m)),e.copy(s).addScaledVector(_c,a);const p=1/(g+_+f);return o=_*p,a=f*p,e.copy(i).addScaledVector(Ti,o).addScaledVector(Ai,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const fh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},zn={h:0,s:0,l:0},Ns={h:0,s:0,l:0};function so(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Kt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ce){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=i,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=oe.workingColorSpace){if(t=ea(t,1),e=Me(e,0,1),i=Me(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=so(o,r,t+1/3),this.g=so(o,r,t),this.b=so(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=Ce){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ce){const i=fh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Xi(t.r),this.g=Xi(t.g),this.b=Xi(t.b),this}copyLinearToSRGB(t){return this.r=qr(t.r),this.g=qr(t.g),this.b=qr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ce){return oe.fromWorkingColorSpace(Fe.copy(this),t),Math.round(Me(Fe.r*255,0,255))*65536+Math.round(Me(Fe.g*255,0,255))*256+Math.round(Me(Fe.b*255,0,255))}getHexString(t=Ce){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(Fe.copy(this),e);const i=Fe.r,s=Fe.g,r=Fe.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case i:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-i)/d+2;break;case r:c=(i-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(Fe.copy(this),e),t.r=Fe.r,t.g=Fe.g,t.b=Fe.b,t}getStyle(t=Ce){oe.fromWorkingColorSpace(Fe.copy(this),t);const e=Fe.r,i=Fe.g,s=Fe.b;return t!==Ce?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(zn),this.setHSL(zn.h+t,zn.s+e,zn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(zn),t.getHSL(Ns);const i=us(zn.h,Ns.h,e),s=us(zn.s,Ns.s,e),r=us(zn.l,Ns.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Fe=new Kt;Kt.NAMES=fh;let Mf=0;class Yn extends Qi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Mf++}),this.uuid=gi(),this.name="",this.type="Material",this.blending=Wi,this.side=qn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Io,this.blendDst=Uo,this.blendEquation=si,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Kt(0,0,0),this.blendAlpha=0,this.depthFunc=lr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ic,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=vi,this.stencilZFail=vi,this.stencilZPass=vi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Wi&&(i.blending=this.blending),this.side!==qn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Io&&(i.blendSrc=this.blendSrc),this.blendDst!==Uo&&(i.blendDst=this.blendDst),this.blendEquation!==si&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==lr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ic&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==vi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==vi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==vi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class $i extends Yn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Kl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ve=new v,Os=new J;class _n{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=sc,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Gn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Os.fromBufferAttribute(this,e),Os.applyMatrix3(t),this.setXY(e,Os.x,Os.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix3(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix4(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.applyNormalMatrix(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.transformDirection(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=zi(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=We(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=zi(e,this.array)),e}setX(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=zi(e,this.array)),e}setY(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=zi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=zi(e,this.array)),e}setW(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array),s=We(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array),s=We(s,this.array),r=We(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==sc&&(t.usage=this.usage),t}}class ph extends _n{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class mh extends _n{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Qt extends _n{constructor(t,e,i){super(new Float32Array(t),e,i)}}let yf=0;const sn=new he,ro=new De,Ri=new v,Je=new In,as=new In,Re=new v;class Ue extends Qi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:yf++}),this.uuid=gi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(lh(t)?mh:ph)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Yt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return sn.makeRotationFromQuaternion(t),this.applyMatrix4(sn),this}rotateX(t){return sn.makeRotationX(t),this.applyMatrix4(sn),this}rotateY(t){return sn.makeRotationY(t),this.applyMatrix4(sn),this}rotateZ(t){return sn.makeRotationZ(t),this.applyMatrix4(sn),this}translate(t,e,i){return sn.makeTranslation(t,e,i),this.applyMatrix4(sn),this}scale(t,e,i){return sn.makeScale(t,e,i),this.applyMatrix4(sn),this}lookAt(t){return ro.lookAt(t),ro.updateMatrix(),this.applyMatrix4(ro.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ri).negate(),this.translate(Ri.x,Ri.y,Ri.z),this}setFromPoints(t){const e=[];for(let i=0,s=t.length;i<s;i++){const r=t[i];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Qt(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new In);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new v(-1/0,-1/0,-1/0),new v(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];Je.setFromBufferAttribute(r),this.morphTargetsRelative?(Re.addVectors(this.boundingBox.min,Je.min),this.boundingBox.expandByPoint(Re),Re.addVectors(this.boundingBox.max,Je.max),this.boundingBox.expandByPoint(Re)):(this.boundingBox.expandByPoint(Je.min),this.boundingBox.expandByPoint(Je.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ts);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new v,1/0);return}if(t){const i=this.boundingSphere.center;if(Je.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];as.setFromBufferAttribute(a),this.morphTargetsRelative?(Re.addVectors(Je.min,as.min),Je.expandByPoint(Re),Re.addVectors(Je.max,as.max),Je.expandByPoint(Re)):(Je.expandByPoint(as.min),Je.expandByPoint(as.max))}Je.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Re.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Re));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Re.fromBufferAttribute(a,l),c&&(Ri.fromBufferAttribute(t,l),Re.add(Ri)),s=Math.max(s,i.distanceToSquared(Re))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.array,s=e.position.array,r=e.normal.array,o=e.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new _n(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],h=[];for(let A=0;A<a;A++)l[A]=new v,h[A]=new v;const d=new v,f=new v,u=new v,m=new J,_=new J,g=new J,p=new v,y=new v;function x(A,I,z){d.fromArray(s,A*3),f.fromArray(s,I*3),u.fromArray(s,z*3),m.fromArray(o,A*2),_.fromArray(o,I*2),g.fromArray(o,z*2),f.sub(d),u.sub(d),_.sub(m),g.sub(m);const q=1/(_.x*g.y-g.x*_.y);!isFinite(q)||(p.copy(f).multiplyScalar(g.y).addScaledVector(u,-_.y).multiplyScalar(q),y.copy(u).multiplyScalar(_.x).addScaledVector(f,-g.x).multiplyScalar(q),l[A].add(p),l[I].add(p),l[z].add(p),h[A].add(y),h[I].add(y),h[z].add(y))}let M=this.groups;M.length===0&&(M=[{start:0,count:i.length}]);for(let A=0,I=M.length;A<I;++A){const z=M[A],q=z.start,C=z.count;for(let N=q,B=q+C;N<B;N+=3)x(i[N+0],i[N+1],i[N+2])}const E=new v,b=new v,T=new v,L=new v;function S(A){T.fromArray(r,A*3),L.copy(T);const I=l[A];E.copy(I),E.sub(T.multiplyScalar(T.dot(I))).normalize(),b.crossVectors(L,I);const q=b.dot(h[A])<0?-1:1;c[A*4]=E.x,c[A*4+1]=E.y,c[A*4+2]=E.z,c[A*4+3]=q}for(let A=0,I=M.length;A<I;++A){const z=M[A],q=z.start,C=z.count;for(let N=q,B=q+C;N<B;N+=3)S(i[N+0]),S(i[N+1]),S(i[N+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new _n(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,u=i.count;f<u;f++)i.setXYZ(f,0,0,0);const s=new v,r=new v,o=new v,a=new v,c=new v,l=new v,h=new v,d=new v;if(t)for(let f=0,u=t.count;f<u;f+=3){const m=t.getX(f+0),_=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,g),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,m),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,g),a.add(h),c.add(h),l.add(h),i.setXYZ(m,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,u=e.count;f<u;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Re.fromBufferAttribute(t,e),Re.normalize(),t.setXYZ(e,Re.x,Re.y,Re.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,d=a.normalized,f=new l.constructor(c.length*h);let u=0,m=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?u=c[_]*a.data.stride+a.offset:u=c[_]*h;for(let p=0;p<h;p++)f[m++]=l[u++]}return new _n(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ue,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){const f=l[h],u=t(f,i);c.push(u)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let d=0,f=l.length;d<f;d++){const u=l[d];h.push(u.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],d=r[l];for(let f=0,u=d.length;f<u;f++)h.push(d[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,h=o.length;l<h;l++){const d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const xc=new he,ti=new na,Fs=new ts,vc=new v,Pi=new v,Ci=new v,Li=new v,oo=new v,zs=new v,Bs=new J,Hs=new J,Gs=new J,Mc=new v,yc=new v,Sc=new v,Vs=new v,Ws=new v;class Mt extends De{constructor(t=new Ue,e=new $i){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){zs.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],d=r[c];h!==0&&(oo.fromBufferAttribute(d,t),o?zs.addScaledVector(oo,h):zs.addScaledVector(oo.sub(e),h))}e.add(zs)}return e}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Fs.copy(i.boundingSphere),Fs.applyMatrix4(r),ti.copy(t.ray).recast(t.near),!(Fs.containsPoint(ti.origin)===!1&&(ti.intersectSphere(Fs,vc)===null||ti.origin.distanceToSquared(vc)>(t.far-t.near)**2))&&(xc.copy(r).invert(),ti.copy(t.ray).applyMatrix4(xc),!(i.boundingBox!==null&&ti.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ti)))}_computeIntersections(t,e,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,_=f.length;m<_;m++){const g=f[m],p=o[g.materialIndex],y=Math.max(g.start,u.start),x=Math.min(a.count,Math.min(g.start+g.count,u.start+u.count));for(let M=y,E=x;M<E;M+=3){const b=a.getX(M),T=a.getX(M+1),L=a.getX(M+2);s=ks(this,p,t,i,l,h,d,b,T,L),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,u.start),_=Math.min(a.count,u.start+u.count);for(let g=m,p=_;g<p;g+=3){const y=a.getX(g),x=a.getX(g+1),M=a.getX(g+2);s=ks(this,o,t,i,l,h,d,y,x,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,_=f.length;m<_;m++){const g=f[m],p=o[g.materialIndex],y=Math.max(g.start,u.start),x=Math.min(c.count,Math.min(g.start+g.count,u.start+u.count));for(let M=y,E=x;M<E;M+=3){const b=M,T=M+1,L=M+2;s=ks(this,p,t,i,l,h,d,b,T,L),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{const m=Math.max(0,u.start),_=Math.min(c.count,u.start+u.count);for(let g=m,p=_;g<p;g+=3){const y=g,x=g+1,M=g+2;s=ks(this,o,t,i,l,h,d,y,x,M),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}}function Sf(n,t,e,i,s,r,o,a){let c;if(t.side===qe?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===qn,a),c===null)return null;Ws.copy(a),Ws.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(Ws);return l<e.near||l>e.far?null:{distance:l,point:Ws.clone(),object:n}}function ks(n,t,e,i,s,r,o,a,c,l){n.getVertexPosition(a,Pi),n.getVertexPosition(c,Ci),n.getVertexPosition(l,Li);const h=Sf(n,t,e,i,Pi,Ci,Li,Vs);if(h){s&&(Bs.fromBufferAttribute(s,a),Hs.fromBufferAttribute(s,c),Gs.fromBufferAttribute(s,l),h.uv=an.getInterpolation(Vs,Pi,Ci,Li,Bs,Hs,Gs,new J)),r&&(Bs.fromBufferAttribute(r,a),Hs.fromBufferAttribute(r,c),Gs.fromBufferAttribute(r,l),h.uv1=an.getInterpolation(Vs,Pi,Ci,Li,Bs,Hs,Gs,new J),h.uv2=h.uv1),o&&(Mc.fromBufferAttribute(o,a),yc.fromBufferAttribute(o,c),Sc.fromBufferAttribute(o,l),h.normal=an.getInterpolation(Vs,Pi,Ci,Li,Mc,yc,Sc,new v),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new v,materialIndex:0};an.getNormal(Pi,Ci,Li,d.normal),h.face=d}return h}class xi extends Ue{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],d=[];let f=0,u=0;m("z","y","x",-1,-1,i,e,t,o,r,0),m("z","y","x",1,-1,i,e,-t,o,r,1),m("x","z","y",1,1,t,i,e,s,o,2),m("x","z","y",1,-1,t,i,-e,s,o,3),m("x","y","z",1,-1,t,e,i,s,r,4),m("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new Qt(l,3)),this.setAttribute("normal",new Qt(h,3)),this.setAttribute("uv",new Qt(d,2));function m(_,g,p,y,x,M,E,b,T,L,S){const A=M/T,I=E/L,z=M/2,q=E/2,C=b/2,N=T+1,B=L+1;let j=0,H=0;const k=new v;for(let K=0;K<B;K++){const Q=K*I-q;for(let lt=0;lt<N;lt++){const X=lt*A-z;k[_]=X*y,k[g]=Q*x,k[p]=C,l.push(k.x,k.y,k.z),k[_]=0,k[g]=0,k[p]=b>0?1:-1,h.push(k.x,k.y,k.z),d.push(lt/T),d.push(1-K/L),j+=1}}for(let K=0;K<L;K++)for(let Q=0;Q<T;Q++){const lt=f+Q+N*K,X=f+Q+N*(K+1),tt=f+(Q+1)+N*(K+1),pt=f+(Q+1)+N*K;c.push(lt,X,pt),c.push(X,tt,pt),H+=6}a.addGroup(u,H,S),u+=H,f+=j}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function ji(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function ke(n){const t={};for(let e=0;e<n.length;e++){const i=ji(n[e]);for(const s in i)t[s]=i[s]}return t}function bf(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function gh(n){return n.getRenderTarget()===null?n.outputColorSpace:oe.workingColorSpace}const wf={clone:ji,merge:ke};var Ef=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Tf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ui extends Yn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ef,this.fragmentShader=Tf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ji(t.uniforms),this.uniformsGroups=bf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class _h extends De{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new he,this.projectionMatrix=new he,this.projectionMatrixInverse=new he,this.coordinateSystem=Ln}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class cn extends _h{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=xs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ki*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return xs*2*Math.atan(Math.tan(ki*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ki*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Di=-90,Ii=1;class Af extends De{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new cn(Di,Ii,t,e);s.layers=this.layers,this.add(s);const r=new cn(Di,Ii,t,e);r.layers=this.layers,this.add(r);const o=new cn(Di,Ii,t,e);o.layers=this.layers,this.add(o);const a=new cn(Di,Ii,t,e);a.layers=this.layers,this.add(a);const c=new cn(Di,Ii,t,e);c.layers=this.layers,this.add(c);const l=new cn(Di,Ii,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Ln)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===fr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,c),t.setRenderTarget(i,4,s),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,s),t.render(e,h),t.setRenderTarget(d,f,u),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}}class xh extends ze{constructor(t,e,i,s,r,o,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:qi,super(t,e,i,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Rf extends di{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];e.encoding!==void 0&&(fs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===ci?Ce:ln),this.texture=new xh(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:on}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new xi(5,5,5),r=new ui({name:"CubemapFromEquirect",uniforms:ji(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:qe,blending:Vn});r.uniforms.tEquirect.value=e;const o=new Mt(s,r),a=e.minFilter;return e.minFilter===gs&&(e.minFilter=on),new Af(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}}const ao=new v,Pf=new v,Cf=new Yt;class ni{constructor(t=new v(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=ao.subVectors(i,e).cross(Pf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(ao),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Cf.getNormalMatrix(t),s=this.coplanarPoint(ao).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ei=new ts,Xs=new v;class sa{constructor(t=new ni,e=new ni,i=new ni,s=new ni,r=new ni,o=new ni){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ln){const i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],d=s[6],f=s[7],u=s[8],m=s[9],_=s[10],g=s[11],p=s[12],y=s[13],x=s[14],M=s[15];if(i[0].setComponents(c-r,f-l,g-u,M-p).normalize(),i[1].setComponents(c+r,f+l,g+u,M+p).normalize(),i[2].setComponents(c+o,f+h,g+m,M+y).normalize(),i[3].setComponents(c-o,f-h,g-m,M-y).normalize(),i[4].setComponents(c-a,f-d,g-_,M-x).normalize(),e===Ln)i[5].setComponents(c+a,f+d,g+_,M+x).normalize();else if(e===fr)i[5].setComponents(a,d,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ei.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ei.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ei)}intersectsSprite(t){return ei.center.set(0,0,0),ei.radius=.7071067811865476,ei.applyMatrix4(t.matrixWorld),this.intersectsSphere(ei)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(Xs.x=s.normal.x>0?t.max.x:t.min.x,Xs.y=s.normal.y>0?t.max.y:t.min.y,Xs.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Xs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function vh(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Lf(n,t){const e=t.isWebGL2,i=new WeakMap;function s(l,h){const d=l.array,f=l.usage,u=d.byteLength,m=n.createBuffer();n.bindBuffer(h,m),n.bufferData(h,d,f),l.onUploadCallback();let _;if(d instanceof Float32Array)_=n.FLOAT;else if(d instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(e)_=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=n.UNSIGNED_SHORT;else if(d instanceof Int16Array)_=n.SHORT;else if(d instanceof Uint32Array)_=n.UNSIGNED_INT;else if(d instanceof Int32Array)_=n.INT;else if(d instanceof Int8Array)_=n.BYTE;else if(d instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(d instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+d);return{buffer:m,type:_,bytesPerElement:d.BYTES_PER_ELEMENT,version:l.version,size:u}}function r(l,h,d){const f=h.array,u=h._updateRange,m=h.updateRanges;if(n.bindBuffer(d,l),u.count===-1&&m.length===0&&n.bufferSubData(d,0,f),m.length!==0){for(let _=0,g=m.length;_<g;_++){const p=m[_];e?n.bufferSubData(d,p.start*f.BYTES_PER_ELEMENT,f,p.start,p.count):n.bufferSubData(d,p.start*f.BYTES_PER_ELEMENT,f.subarray(p.start,p.start+p.count))}h.clearUpdateRanges()}u.count!==-1&&(e?n.bufferSubData(d,u.offset*f.BYTES_PER_ELEMENT,f,u.offset,u.count):n.bufferSubData(d,u.offset*f.BYTES_PER_ELEMENT,f.subarray(u.offset,u.offset+u.count)),u.count=-1),h.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),i.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const h=i.get(l);h&&(n.deleteBuffer(h.buffer),i.delete(l))}function c(l,h){if(l.isGLBufferAttribute){const f=i.get(l);(!f||f.version<l.version)&&i.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const d=i.get(l);if(d===void 0)i.set(l,s(l,h));else if(d.version<l.version){if(d.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(d.buffer,l,h),d.version=l.version}}return{get:o,remove:a,update:c}}class xn extends Ue{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(i),c=Math.floor(s),l=a+1,h=c+1,d=t/a,f=e/c,u=[],m=[],_=[],g=[];for(let p=0;p<h;p++){const y=p*f-o;for(let x=0;x<l;x++){const M=x*d-r;m.push(M,-y,0),_.push(0,0,1),g.push(x/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<a;y++){const x=y+l*p,M=y+l*(p+1),E=y+1+l*(p+1),b=y+1+l*p;u.push(x,M,b),u.push(M,E,b)}this.setIndex(u),this.setAttribute("position",new Qt(m,3)),this.setAttribute("normal",new Qt(_,3)),this.setAttribute("uv",new Qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xn(t.width,t.height,t.widthSegments,t.heightSegments)}}var Df=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,If=`#ifdef USE_ALPHAHASH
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
#endif`,Uf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Nf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Of=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Ff=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,zf=`#ifdef USE_AOMAP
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
#endif`,Bf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hf=`#ifdef USE_BATCHING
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
#endif`,Gf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Vf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Wf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,kf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Xf=`#ifdef USE_IRIDESCENCE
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
#endif`,qf=`#ifdef USE_BUMPMAP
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
#endif`,Zf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Yf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,$f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,jf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Kf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Jf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Qf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,tp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,ep=`#define PI 3.141592653589793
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
} // validated`,np=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ip=`vec3 transformedNormal = objectNormal;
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
#endif`,sp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,rp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,op=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ap=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,cp="gl_FragColor = linearToOutputTexel( gl_FragColor );",lp=`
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
}`,hp=`#ifdef USE_ENVMAP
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
#endif`,dp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,up=`#ifdef USE_ENVMAP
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
#endif`,fp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,pp=`#ifdef USE_ENVMAP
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
#endif`,mp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,gp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,_p=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,xp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,vp=`#ifdef USE_GRADIENTMAP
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
}`,Mp=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,yp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Sp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,bp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,wp=`uniform bool receiveShadow;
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
#endif`,Ep=`#ifdef USE_ENVMAP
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
#endif`,Tp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ap=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Rp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Pp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Cp=`PhysicalMaterial material;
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
#endif`,Lp=`struct PhysicalMaterial {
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
}`,Dp=`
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
#endif`,Ip=`#if defined( RE_IndirectDiffuse )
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
#endif`,Up=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Np=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Op=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Fp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,zp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Bp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Hp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Gp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Vp=`#if defined( USE_POINTS_UV )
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
#endif`,Wp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Xp=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,qp=`#ifdef USE_MORPHNORMALS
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
#endif`,Zp=`#ifdef USE_MORPHTARGETS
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
#endif`,Yp=`#ifdef USE_MORPHTARGETS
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
#endif`,$p=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,jp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Kp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Qp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,tm=`#ifdef USE_NORMALMAP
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
#endif`,em=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,nm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,im=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,sm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,om=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,am=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,cm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,hm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,dm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,um=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,pm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,mm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,gm=`float getShadowMask() {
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
}`,_m=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,xm=`#ifdef USE_SKINNING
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
#endif`,vm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Mm=`#ifdef USE_SKINNING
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
#endif`,ym=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Sm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,bm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,wm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Em=`#ifdef USE_TRANSMISSION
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
#endif`,Tm=`#ifdef USE_TRANSMISSION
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
#endif`,Am=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Rm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Pm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Cm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Lm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Dm=`uniform sampler2D t2D;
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
}`,Im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Um=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Nm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Om=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fm=`#include <common>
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
}`,zm=`#if DEPTH_PACKING == 3200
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
}`,Bm=`#define DISTANCE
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
}`,Hm=`#define DISTANCE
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
}`,Gm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Vm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Wm=`uniform float scale;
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
}`,km=`uniform vec3 diffuse;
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
}`,Xm=`#include <common>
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
}`,qm=`uniform vec3 diffuse;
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
}`,Zm=`#define LAMBERT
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
}`,Ym=`#define LAMBERT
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
}`,$m=`#define MATCAP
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
}`,jm=`#define MATCAP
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
}`,Km=`#define NORMAL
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
}`,Jm=`#define NORMAL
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
}`,Qm=`#define PHONG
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
}`,t0=`#define PHONG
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
}`,e0=`#define STANDARD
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
}`,n0=`#define STANDARD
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
}`,i0=`#define TOON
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
}`,s0=`#define TOON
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
}`,r0=`uniform float size;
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
}`,o0=`uniform vec3 diffuse;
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
}`,a0=`#include <common>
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
}`,c0=`uniform vec3 color;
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
}`,l0=`uniform float rotation;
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
}`,h0=`uniform vec3 diffuse;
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
}`,Wt={alphahash_fragment:Df,alphahash_pars_fragment:If,alphamap_fragment:Uf,alphamap_pars_fragment:Nf,alphatest_fragment:Of,alphatest_pars_fragment:Ff,aomap_fragment:zf,aomap_pars_fragment:Bf,batching_pars_vertex:Hf,batching_vertex:Gf,begin_vertex:Vf,beginnormal_vertex:Wf,bsdfs:kf,iridescence_fragment:Xf,bumpmap_pars_fragment:qf,clipping_planes_fragment:Zf,clipping_planes_pars_fragment:Yf,clipping_planes_pars_vertex:$f,clipping_planes_vertex:jf,color_fragment:Kf,color_pars_fragment:Jf,color_pars_vertex:Qf,color_vertex:tp,common:ep,cube_uv_reflection_fragment:np,defaultnormal_vertex:ip,displacementmap_pars_vertex:sp,displacementmap_vertex:rp,emissivemap_fragment:op,emissivemap_pars_fragment:ap,colorspace_fragment:cp,colorspace_pars_fragment:lp,envmap_fragment:hp,envmap_common_pars_fragment:dp,envmap_pars_fragment:up,envmap_pars_vertex:fp,envmap_physical_pars_fragment:Ep,envmap_vertex:pp,fog_vertex:mp,fog_pars_vertex:gp,fog_fragment:_p,fog_pars_fragment:xp,gradientmap_pars_fragment:vp,lightmap_fragment:Mp,lightmap_pars_fragment:yp,lights_lambert_fragment:Sp,lights_lambert_pars_fragment:bp,lights_pars_begin:wp,lights_toon_fragment:Tp,lights_toon_pars_fragment:Ap,lights_phong_fragment:Rp,lights_phong_pars_fragment:Pp,lights_physical_fragment:Cp,lights_physical_pars_fragment:Lp,lights_fragment_begin:Dp,lights_fragment_maps:Ip,lights_fragment_end:Up,logdepthbuf_fragment:Np,logdepthbuf_pars_fragment:Op,logdepthbuf_pars_vertex:Fp,logdepthbuf_vertex:zp,map_fragment:Bp,map_pars_fragment:Hp,map_particle_fragment:Gp,map_particle_pars_fragment:Vp,metalnessmap_fragment:Wp,metalnessmap_pars_fragment:kp,morphcolor_vertex:Xp,morphnormal_vertex:qp,morphtarget_pars_vertex:Zp,morphtarget_vertex:Yp,normal_fragment_begin:$p,normal_fragment_maps:jp,normal_pars_fragment:Kp,normal_pars_vertex:Jp,normal_vertex:Qp,normalmap_pars_fragment:tm,clearcoat_normal_fragment_begin:em,clearcoat_normal_fragment_maps:nm,clearcoat_pars_fragment:im,iridescence_pars_fragment:sm,opaque_fragment:rm,packing:om,premultiplied_alpha_fragment:am,project_vertex:cm,dithering_fragment:lm,dithering_pars_fragment:hm,roughnessmap_fragment:dm,roughnessmap_pars_fragment:um,shadowmap_pars_fragment:fm,shadowmap_pars_vertex:pm,shadowmap_vertex:mm,shadowmask_pars_fragment:gm,skinbase_vertex:_m,skinning_pars_vertex:xm,skinning_vertex:vm,skinnormal_vertex:Mm,specularmap_fragment:ym,specularmap_pars_fragment:Sm,tonemapping_fragment:bm,tonemapping_pars_fragment:wm,transmission_fragment:Em,transmission_pars_fragment:Tm,uv_pars_fragment:Am,uv_pars_vertex:Rm,uv_vertex:Pm,worldpos_vertex:Cm,background_vert:Lm,background_frag:Dm,backgroundCube_vert:Im,backgroundCube_frag:Um,cube_vert:Nm,cube_frag:Om,depth_vert:Fm,depth_frag:zm,distanceRGBA_vert:Bm,distanceRGBA_frag:Hm,equirect_vert:Gm,equirect_frag:Vm,linedashed_vert:Wm,linedashed_frag:km,meshbasic_vert:Xm,meshbasic_frag:qm,meshlambert_vert:Zm,meshlambert_frag:Ym,meshmatcap_vert:$m,meshmatcap_frag:jm,meshnormal_vert:Km,meshnormal_frag:Jm,meshphong_vert:Qm,meshphong_frag:t0,meshphysical_vert:e0,meshphysical_frag:n0,meshtoon_vert:i0,meshtoon_frag:s0,points_vert:r0,points_frag:o0,shadow_vert:a0,shadow_frag:c0,sprite_vert:l0,sprite_frag:h0},ft={common:{diffuse:{value:new Kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Yt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Yt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Yt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Yt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Yt},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Yt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Yt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Yt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Yt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Kt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0},uvTransform:{value:new Yt}},sprite:{diffuse:{value:new Kt(16777215)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Yt},alphaMap:{value:null},alphaMapTransform:{value:new Yt},alphaTest:{value:0}}},yn={basic:{uniforms:ke([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Wt.meshbasic_vert,fragmentShader:Wt.meshbasic_frag},lambert:{uniforms:ke([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Kt(0)}}]),vertexShader:Wt.meshlambert_vert,fragmentShader:Wt.meshlambert_frag},phong:{uniforms:ke([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Kt(0)},specular:{value:new Kt(1118481)},shininess:{value:30}}]),vertexShader:Wt.meshphong_vert,fragmentShader:Wt.meshphong_frag},standard:{uniforms:ke([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new Kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag},toon:{uniforms:ke([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new Kt(0)}}]),vertexShader:Wt.meshtoon_vert,fragmentShader:Wt.meshtoon_frag},matcap:{uniforms:ke([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Wt.meshmatcap_vert,fragmentShader:Wt.meshmatcap_frag},points:{uniforms:ke([ft.points,ft.fog]),vertexShader:Wt.points_vert,fragmentShader:Wt.points_frag},dashed:{uniforms:ke([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Wt.linedashed_vert,fragmentShader:Wt.linedashed_frag},depth:{uniforms:ke([ft.common,ft.displacementmap]),vertexShader:Wt.depth_vert,fragmentShader:Wt.depth_frag},normal:{uniforms:ke([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Wt.meshnormal_vert,fragmentShader:Wt.meshnormal_frag},sprite:{uniforms:ke([ft.sprite,ft.fog]),vertexShader:Wt.sprite_vert,fragmentShader:Wt.sprite_frag},background:{uniforms:{uvTransform:{value:new Yt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Wt.background_vert,fragmentShader:Wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Wt.backgroundCube_vert,fragmentShader:Wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Wt.cube_vert,fragmentShader:Wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Wt.equirect_vert,fragmentShader:Wt.equirect_frag},distanceRGBA:{uniforms:ke([ft.common,ft.displacementmap,{referencePosition:{value:new v},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Wt.distanceRGBA_vert,fragmentShader:Wt.distanceRGBA_frag},shadow:{uniforms:ke([ft.lights,ft.fog,{color:{value:new Kt(0)},opacity:{value:1}}]),vertexShader:Wt.shadow_vert,fragmentShader:Wt.shadow_frag}};yn.physical={uniforms:ke([yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Yt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Yt},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Yt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Yt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Yt},sheen:{value:0},sheenColor:{value:new Kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Yt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Yt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Yt},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Yt},attenuationDistance:{value:0},attenuationColor:{value:new Kt(0)},specularColor:{value:new Kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Yt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Yt},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Yt}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag};const qs={r:0,b:0,g:0};function d0(n,t,e,i,s,r,o){const a=new Kt(0);let c=r===!0?0:1,l,h,d=null,f=0,u=null;function m(g,p){let y=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?e:t).get(x)),x===null?_(a,c):x&&x.isColor&&(_(x,1),y=!0);const M=n.xr.getEnvironmentBlendMode();M==="additive"?i.buffers.color.setClear(0,0,0,1,o):M==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||y)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),x&&(x.isCubeTexture||x.mapping===Sr)?(h===void 0&&(h=new Mt(new xi(1,1,1),new ui({name:"BackgroundCubeMaterial",uniforms:ji(yn.backgroundCube.uniforms),vertexShader:yn.backgroundCube.vertexShader,fragmentShader:yn.backgroundCube.fragmentShader,side:qe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,b,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,h.material.toneMapped=oe.getTransfer(x.colorSpace)!==de,(d!==x||f!==x.version||u!==n.toneMapping)&&(h.material.needsUpdate=!0,d=x,f=x.version,u=n.toneMapping),h.layers.enableAll(),g.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Mt(new xn(2,2),new ui({name:"BackgroundMaterial",uniforms:ji(yn.background.uniforms),vertexShader:yn.background.vertexShader,fragmentShader:yn.background.fragmentShader,side:qn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,l.material.toneMapped=oe.getTransfer(x.colorSpace)!==de,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(d!==x||f!==x.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,d=x,f=x.version,u=n.toneMapping),l.layers.enableAll(),g.unshift(l,l.geometry,l.material,0,0,null))}function _(g,p){g.getRGB(qs,gh(n)),i.buffers.color.setClear(qs.r,qs.g,qs.b,p,o)}return{getClearColor:function(){return a},setClearColor:function(g,p=1){a.set(g),c=p,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(g){c=g,_(a,c)},render:m}}function u0(n,t,e,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:t.get("OES_vertex_array_object"),o=i.isWebGL2||r!==null,a={},c=g(null);let l=c,h=!1;function d(C,N,B,j,H){let k=!1;if(o){const K=_(j,B,N);l!==K&&(l=K,u(l.object)),k=p(C,j,B,H),k&&y(C,j,B,H)}else{const K=N.wireframe===!0;(l.geometry!==j.id||l.program!==B.id||l.wireframe!==K)&&(l.geometry=j.id,l.program=B.id,l.wireframe=K,k=!0)}H!==null&&e.update(H,n.ELEMENT_ARRAY_BUFFER),(k||h)&&(h=!1,L(C,N,B,j),H!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function f(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function u(C){return i.isWebGL2?n.bindVertexArray(C):r.bindVertexArrayOES(C)}function m(C){return i.isWebGL2?n.deleteVertexArray(C):r.deleteVertexArrayOES(C)}function _(C,N,B){const j=B.wireframe===!0;let H=a[C.id];H===void 0&&(H={},a[C.id]=H);let k=H[N.id];k===void 0&&(k={},H[N.id]=k);let K=k[j];return K===void 0&&(K=g(f()),k[j]=K),K}function g(C){const N=[],B=[],j=[];for(let H=0;H<s;H++)N[H]=0,B[H]=0,j[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:B,attributeDivisors:j,object:C,attributes:{},index:null}}function p(C,N,B,j){const H=l.attributes,k=N.attributes;let K=0;const Q=B.getAttributes();for(const lt in Q)if(Q[lt].location>=0){const tt=H[lt];let pt=k[lt];if(pt===void 0&&(lt==="instanceMatrix"&&C.instanceMatrix&&(pt=C.instanceMatrix),lt==="instanceColor"&&C.instanceColor&&(pt=C.instanceColor)),tt===void 0||tt.attribute!==pt||pt&&tt.data!==pt.data)return!0;K++}return l.attributesNum!==K||l.index!==j}function y(C,N,B,j){const H={},k=N.attributes;let K=0;const Q=B.getAttributes();for(const lt in Q)if(Q[lt].location>=0){let tt=k[lt];tt===void 0&&(lt==="instanceMatrix"&&C.instanceMatrix&&(tt=C.instanceMatrix),lt==="instanceColor"&&C.instanceColor&&(tt=C.instanceColor));const pt={};pt.attribute=tt,tt&&tt.data&&(pt.data=tt.data),H[lt]=pt,K++}l.attributes=H,l.attributesNum=K,l.index=j}function x(){const C=l.newAttributes;for(let N=0,B=C.length;N<B;N++)C[N]=0}function M(C){E(C,0)}function E(C,N){const B=l.newAttributes,j=l.enabledAttributes,H=l.attributeDivisors;B[C]=1,j[C]===0&&(n.enableVertexAttribArray(C),j[C]=1),H[C]!==N&&((i.isWebGL2?n:t.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](C,N),H[C]=N)}function b(){const C=l.newAttributes,N=l.enabledAttributes;for(let B=0,j=N.length;B<j;B++)N[B]!==C[B]&&(n.disableVertexAttribArray(B),N[B]=0)}function T(C,N,B,j,H,k,K){K===!0?n.vertexAttribIPointer(C,N,B,H,k):n.vertexAttribPointer(C,N,B,j,H,k)}function L(C,N,B,j){if(i.isWebGL2===!1&&(C.isInstancedMesh||j.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;x();const H=j.attributes,k=B.getAttributes(),K=N.defaultAttributeValues;for(const Q in k){const lt=k[Q];if(lt.location>=0){let X=H[Q];if(X===void 0&&(Q==="instanceMatrix"&&C.instanceMatrix&&(X=C.instanceMatrix),Q==="instanceColor"&&C.instanceColor&&(X=C.instanceColor)),X!==void 0){const tt=X.normalized,pt=X.itemSize,wt=e.get(X);if(wt===void 0)continue;const st=wt.buffer,dt=wt.type,Tt=wt.bytesPerElement,xt=i.isWebGL2===!0&&(dt===n.INT||dt===n.UNSIGNED_INT||X.gpuType===Ql);if(X.isInterleavedBufferAttribute){const vt=X.data,D=vt.stride,ot=X.offset;if(vt.isInstancedInterleavedBuffer){for(let $=0;$<lt.locationSize;$++)E(lt.location+$,vt.meshPerAttribute);C.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=vt.meshPerAttribute*vt.count)}else for(let $=0;$<lt.locationSize;$++)M(lt.location+$);n.bindBuffer(n.ARRAY_BUFFER,st);for(let $=0;$<lt.locationSize;$++)T(lt.location+$,pt/lt.locationSize,dt,tt,D*Tt,(ot+pt/lt.locationSize*$)*Tt,xt)}else{if(X.isInstancedBufferAttribute){for(let vt=0;vt<lt.locationSize;vt++)E(lt.location+vt,X.meshPerAttribute);C.isInstancedMesh!==!0&&j._maxInstanceCount===void 0&&(j._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let vt=0;vt<lt.locationSize;vt++)M(lt.location+vt);n.bindBuffer(n.ARRAY_BUFFER,st);for(let vt=0;vt<lt.locationSize;vt++)T(lt.location+vt,pt/lt.locationSize,dt,tt,pt*Tt,pt/lt.locationSize*vt*Tt,xt)}}else if(K!==void 0){const tt=K[Q];if(tt!==void 0)switch(tt.length){case 2:n.vertexAttrib2fv(lt.location,tt);break;case 3:n.vertexAttrib3fv(lt.location,tt);break;case 4:n.vertexAttrib4fv(lt.location,tt);break;default:n.vertexAttrib1fv(lt.location,tt)}}}}b()}function S(){z();for(const C in a){const N=a[C];for(const B in N){const j=N[B];for(const H in j)m(j[H].object),delete j[H];delete N[B]}delete a[C]}}function A(C){if(a[C.id]===void 0)return;const N=a[C.id];for(const B in N){const j=N[B];for(const H in j)m(j[H].object),delete j[H];delete N[B]}delete a[C.id]}function I(C){for(const N in a){const B=a[N];if(B[C.id]===void 0)continue;const j=B[C.id];for(const H in j)m(j[H].object),delete j[H];delete B[C.id]}}function z(){q(),h=!0,l!==c&&(l=c,u(l.object))}function q(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:d,reset:z,resetDefaultState:q,dispose:S,releaseStatesOfGeometry:A,releaseStatesOfProgram:I,initAttributes:x,enableAttribute:M,disableUnusedAttributes:b}}function f0(n,t,e,i){const s=i.isWebGL2;let r;function o(h){r=h}function a(h,d){n.drawArrays(r,h,d),e.update(d,r,1)}function c(h,d,f){if(f===0)return;let u,m;if(s)u=n,m="drawArraysInstanced";else if(u=t.get("ANGLE_instanced_arrays"),m="drawArraysInstancedANGLE",u===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}u[m](r,h,d,f),e.update(d,r,f)}function l(h,d,f){if(f===0)return;const u=t.get("WEBGL_multi_draw");if(u===null)for(let m=0;m<f;m++)this.render(h[m],d[m]);else{u.multiDrawArraysWEBGL(r,h,0,d,0,f);let m=0;for(let _=0;_<f;_++)m+=d[_];e.update(m,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function p0(n,t,e){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let a=e.precision!==void 0?e.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),f=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),g=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),p=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),x=f>0,M=o||t.has("OES_texture_float"),E=x&&M,b=o?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:h,maxTextures:d,maxVertexTextures:f,maxTextureSize:u,maxCubemapSize:m,maxAttributes:_,maxVertexUniforms:g,maxVaryings:p,maxFragmentUniforms:y,vertexTextures:x,floatFragmentTextures:M,floatVertexTextures:E,maxSamples:b}}function m0(n){const t=this;let e=null,i=0,s=!1,r=!1;const o=new ni,a=new Yt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const u=d.length!==0||f||i!==0||s;return s=f,i=d.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,u){const m=d.clippingPlanes,_=d.clipIntersection,g=d.clipShadows,p=n.get(d);if(!s||m===null||m.length===0||r&&!g)r?h(null):l();else{const y=r?0:i,x=y*4;let M=p.clippingState||null;c.value=M,M=h(m,f,x,u);for(let E=0;E!==x;++E)M[E]=e[E];p.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(d,f,u,m){const _=d!==null?d.length:0;let g=null;if(_!==0){if(g=c.value,m!==!0||g===null){const p=u+_*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(g===null||g.length<p)&&(g=new Float32Array(p));for(let x=0,M=u;x!==_;++x,M+=4)o.copy(d[x]).applyMatrix4(y,a),o.normal.toArray(g,M),g[M+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function g0(n){let t=new WeakMap;function e(o,a){return a===No?o.mapping=qi:a===Oo&&(o.mapping=Zi),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===No||a===Oo)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new Rf(c.height/2);return l.fromEquirectangularTexture(n,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class Mh extends _h{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Bi=4,bc=[.125,.215,.35,.446,.526,.582],ri=20,co=new Mh,wc=new Kt;let lo=null,ho=0,uo=0;const ii=(1+Math.sqrt(5))/2,Ui=1/ii,Ec=[new v(1,1,1),new v(-1,1,1),new v(1,1,-1),new v(-1,1,-1),new v(0,ii,Ui),new v(0,ii,-Ui),new v(Ui,0,ii),new v(-Ui,0,ii),new v(ii,Ui,0),new v(-ii,Ui,0)];class Tc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){lo=this._renderer.getRenderTarget(),ho=this._renderer.getActiveCubeFace(),uo=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Pc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(lo,ho,uo),t.scissorTest=!1,Zs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===qi||t.mapping===Zi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),lo=this._renderer.getRenderTarget(),ho=this._renderer.getActiveCubeFace(),uo=this._renderer.getActiveMipmapLevel();const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:on,minFilter:on,generateMipmaps:!1,type:_s,format:mn,colorSpace:Dn,depthBuffer:!1},s=Ac(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ac(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=_0(r)),this._blurMaterial=x0(r,t,e)}return s}_compileMaterial(t){const e=new Mt(this._lodPlanes[0],t);this._renderer.compile(e,co)}_sceneToCubeUV(t,e,i,s){const a=new cn(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(wc),h.toneMapping=Wn,h.autoClear=!1;const u=new $i({name:"PMREM.Background",side:qe,depthWrite:!1,depthTest:!1}),m=new Mt(new xi,u);let _=!1;const g=t.background;g?g.isColor&&(u.color.copy(g),t.background=null,_=!0):(u.color.copy(wc),_=!0);for(let p=0;p<6;p++){const y=p%3;y===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):y===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));const x=this._cubeSize;Zs(s,y*x,p>2?x:0,x,x),h.setRenderTarget(s),_&&h.render(m,a),h.render(t,a)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=g}_textureToCubeUV(t,e){const i=this._renderer,s=t.mapping===qi||t.mapping===Zi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Pc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Rc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new Mt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Zs(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(o,co)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Ec[(s-1)%Ec.length];this._blur(t,s-1,s,r,o)}e.autoClear=i}_blur(t,e,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new Mt(this._lodPlanes[s],l),f=l.uniforms,u=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*ri-1),_=r/m,g=isFinite(r)?1+Math.floor(h*_):ri;g>ri&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${ri}`);const p=[];let y=0;for(let T=0;T<ri;++T){const L=T/_,S=Math.exp(-L*L/2);p.push(S),T===0?y+=S:T<g&&(y+=2*S)}for(let T=0;T<p.length;T++)p[T]=p[T]/y;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:x}=this;f.dTheta.value=m,f.mipInt.value=x-i;const M=this._sizeLods[s],E=3*M*(s>x-Bi?s-x+Bi:0),b=4*(this._cubeSize-M);Zs(e,E,b,3*M,2*M),c.setRenderTarget(e),c.render(d,co)}}function _0(n){const t=[],e=[],i=[];let s=n;const r=n-Bi+1+bc.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let c=1/a;o>n-Bi?c=bc[o-n+Bi-1]:o===0&&(c=0),i.push(c);const l=1/(a-2),h=-l,d=1+l,f=[h,h,d,h,d,d,h,h,d,d,h,d],u=6,m=6,_=3,g=2,p=1,y=new Float32Array(_*m*u),x=new Float32Array(g*m*u),M=new Float32Array(p*m*u);for(let b=0;b<u;b++){const T=b%3*2/3-1,L=b>2?0:-1,S=[T,L,0,T+2/3,L,0,T+2/3,L+1,0,T,L,0,T+2/3,L+1,0,T,L+1,0];y.set(S,_*m*b),x.set(f,g*m*b);const A=[b,b,b,b,b,b];M.set(A,p*m*b)}const E=new Ue;E.setAttribute("position",new _n(y,_)),E.setAttribute("uv",new _n(x,g)),E.setAttribute("faceIndex",new _n(M,p)),t.push(E),s>Bi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Ac(n,t,e){const i=new di(n,t,e);return i.texture.mapping=Sr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Zs(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function x0(n,t,e){const i=new Float32Array(ri),s=new v(0,1,0);return new ui({name:"SphericalGaussianBlur",defines:{n:ri,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ra(),fragmentShader:`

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
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function Rc(){return new ui({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ra(),fragmentShader:`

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
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function Pc(){return new ui({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ra(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Vn,depthTest:!1,depthWrite:!1})}function ra(){return`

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
	`}function v0(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===No||c===Oo,h=c===qi||c===Zi;if(l||h)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let d=t.get(a);return e===null&&(e=new Tc(n)),d=l?e.fromEquirectangular(a,d):e.fromCubemap(a,d),t.set(a,d),d.texture}else{if(t.has(a))return t.get(a).texture;{const d=a.image;if(l&&d&&d.height>0||h&&d&&s(d)){e===null&&(e=new Tc(n));const f=l?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,f),a.addEventListener("dispose",r),f.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function M0(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(i){i.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(i){const s=e(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function y0(n,t,e,i){const s={},r=new WeakMap;function o(d){const f=d.target;f.index!==null&&t.remove(f.index);for(const m in f.attributes)t.remove(f.attributes[m]);for(const m in f.morphAttributes){const _=f.morphAttributes[m];for(let g=0,p=_.length;g<p;g++)t.remove(_[g])}f.removeEventListener("dispose",o),delete s[f.id];const u=r.get(f);u&&(t.remove(u),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(d,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(d){const f=d.attributes;for(const m in f)t.update(f[m],n.ARRAY_BUFFER);const u=d.morphAttributes;for(const m in u){const _=u[m];for(let g=0,p=_.length;g<p;g++)t.update(_[g],n.ARRAY_BUFFER)}}function l(d){const f=[],u=d.index,m=d.attributes.position;let _=0;if(u!==null){const y=u.array;_=u.version;for(let x=0,M=y.length;x<M;x+=3){const E=y[x+0],b=y[x+1],T=y[x+2];f.push(E,b,b,T,T,E)}}else if(m!==void 0){const y=m.array;_=m.version;for(let x=0,M=y.length/3-1;x<M;x+=3){const E=x+0,b=x+1,T=x+2;f.push(E,b,b,T,T,E)}}else return;const g=new(lh(f)?mh:ph)(f,1);g.version=_;const p=r.get(d);p&&t.remove(p),r.set(d,g)}function h(d){const f=r.get(d);if(f){const u=d.index;u!==null&&f.version<u.version&&l(d)}else l(d);return r.get(d)}return{get:a,update:c,getWireframeAttribute:h}}function S0(n,t,e,i){const s=i.isWebGL2;let r;function o(u){r=u}let a,c;function l(u){a=u.type,c=u.bytesPerElement}function h(u,m){n.drawElements(r,m,a,u*c),e.update(m,r,1)}function d(u,m,_){if(_===0)return;let g,p;if(s)g=n,p="drawElementsInstanced";else if(g=t.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",g===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}g[p](r,m,a,u*c,_),e.update(m,r,_)}function f(u,m,_){if(_===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<_;p++)this.render(u[p]/c,m[p]);else{g.multiDrawElementsWEBGL(r,m,0,a,u,0,_);let p=0;for(let y=0;y<_;y++)p+=m[y];e.update(p,r,1)}}this.setMode=o,this.setIndex=l,this.render=h,this.renderInstances=d,this.renderMultiDraw=f}function b0(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function w0(n,t){return n[0]-t[0]}function E0(n,t){return Math.abs(t[1])-Math.abs(n[1])}function T0(n,t,e){const i={},s=new Float32Array(8),r=new WeakMap,o=new ue,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,h,d){const f=l.morphTargetInfluences;if(t.isWebGL2===!0){const u=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,m=u!==void 0?u.length:0;let _=r.get(h);if(_===void 0||_.count!==m){let C=function(){z.dispose(),r.delete(h),h.removeEventListener("dispose",C)};_!==void 0&&_.texture.dispose();const y=h.morphAttributes.position!==void 0,x=h.morphAttributes.normal!==void 0,M=h.morphAttributes.color!==void 0,E=h.morphAttributes.position||[],b=h.morphAttributes.normal||[],T=h.morphAttributes.color||[];let L=0;y===!0&&(L=1),x===!0&&(L=2),M===!0&&(L=3);let S=h.attributes.position.count*L,A=1;S>t.maxTextureSize&&(A=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);const I=new Float32Array(S*A*4*m),z=new uh(I,S,A,m);z.type=Gn,z.needsUpdate=!0;const q=L*4;for(let N=0;N<m;N++){const B=E[N],j=b[N],H=T[N],k=S*A*4*N;for(let K=0;K<B.count;K++){const Q=K*q;y===!0&&(o.fromBufferAttribute(B,K),I[k+Q+0]=o.x,I[k+Q+1]=o.y,I[k+Q+2]=o.z,I[k+Q+3]=0),x===!0&&(o.fromBufferAttribute(j,K),I[k+Q+4]=o.x,I[k+Q+5]=o.y,I[k+Q+6]=o.z,I[k+Q+7]=0),M===!0&&(o.fromBufferAttribute(H,K),I[k+Q+8]=o.x,I[k+Q+9]=o.y,I[k+Q+10]=o.z,I[k+Q+11]=H.itemSize===4?o.w:1)}}_={count:m,texture:z,size:new J(S,A)},r.set(h,_),h.addEventListener("dispose",C)}let g=0;for(let y=0;y<f.length;y++)g+=f[y];const p=h.morphTargetsRelative?1:1-g;d.getUniforms().setValue(n,"morphTargetBaseInfluence",p),d.getUniforms().setValue(n,"morphTargetInfluences",f),d.getUniforms().setValue(n,"morphTargetsTexture",_.texture,e),d.getUniforms().setValue(n,"morphTargetsTextureSize",_.size)}else{const u=f===void 0?0:f.length;let m=i[h.id];if(m===void 0||m.length!==u){m=[];for(let x=0;x<u;x++)m[x]=[x,0];i[h.id]=m}for(let x=0;x<u;x++){const M=m[x];M[0]=x,M[1]=f[x]}m.sort(E0);for(let x=0;x<8;x++)x<u&&m[x][1]?(a[x][0]=m[x][0],a[x][1]=m[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(w0);const _=h.morphAttributes.position,g=h.morphAttributes.normal;let p=0;for(let x=0;x<8;x++){const M=a[x],E=M[0],b=M[1];E!==Number.MAX_SAFE_INTEGER&&b?(_&&h.getAttribute("morphTarget"+x)!==_[E]&&h.setAttribute("morphTarget"+x,_[E]),g&&h.getAttribute("morphNormal"+x)!==g[E]&&h.setAttribute("morphNormal"+x,g[E]),s[x]=b,p+=b):(_&&h.hasAttribute("morphTarget"+x)===!0&&h.deleteAttribute("morphTarget"+x),g&&h.hasAttribute("morphNormal"+x)===!0&&h.deleteAttribute("morphNormal"+x),s[x]=0)}const y=h.morphTargetsRelative?1:1-p;d.getUniforms().setValue(n,"morphTargetBaseInfluence",y),d.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:c}}function A0(n,t,e,i){let s=new WeakMap;function r(c){const l=i.render.frame,h=c.geometry,d=t.get(c,h);if(s.get(d)!==l&&(t.update(d),s.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return d}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}class yh extends ze{constructor(t,e,i,s,r,o,a,c,l,h){if(h=h!==void 0?h:ai,h!==ai&&h!==Yi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===ai&&(i=Hn),i===void 0&&h===Yi&&(i=oi),super(null,s,r,o,a,c,h,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Xe,this.minFilter=c!==void 0?c:Xe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Sh=new ze,bh=new yh(1,1);bh.compareFunction=ch;const wh=new uh,Eh=new df,Th=new xh,Cc=[],Lc=[],Dc=new Float32Array(16),Ic=new Float32Array(9),Uc=new Float32Array(4);function es(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=Cc[s];if(r===void 0&&(r=new Float32Array(s),Cc[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function we(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ee(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Er(n,t){let e=Lc[t];e===void 0&&(e=new Int32Array(t),Lc[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function R0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function P0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;n.uniform2fv(this.addr,t),Ee(e,t)}}function C0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(we(e,t))return;n.uniform3fv(this.addr,t),Ee(e,t)}}function L0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;n.uniform4fv(this.addr,t),Ee(e,t)}}function D0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(we(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,i))return;Uc.set(i),n.uniformMatrix2fv(this.addr,!1,Uc),Ee(e,i)}}function I0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(we(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,i))return;Ic.set(i),n.uniformMatrix3fv(this.addr,!1,Ic),Ee(e,i)}}function U0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(we(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ee(e,t)}else{if(we(e,i))return;Dc.set(i),n.uniformMatrix4fv(this.addr,!1,Dc),Ee(e,i)}}function N0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function O0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;n.uniform2iv(this.addr,t),Ee(e,t)}}function F0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(we(e,t))return;n.uniform3iv(this.addr,t),Ee(e,t)}}function z0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;n.uniform4iv(this.addr,t),Ee(e,t)}}function B0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function H0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(we(e,t))return;n.uniform2uiv(this.addr,t),Ee(e,t)}}function G0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(we(e,t))return;n.uniform3uiv(this.addr,t),Ee(e,t)}}function V0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(we(e,t))return;n.uniform4uiv(this.addr,t),Ee(e,t)}}function W0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?bh:Sh;e.setTexture2D(t||r,s)}function k0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Eh,s)}function X0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||Th,s)}function q0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||wh,s)}function Z0(n){switch(n){case 5126:return R0;case 35664:return P0;case 35665:return C0;case 35666:return L0;case 35674:return D0;case 35675:return I0;case 35676:return U0;case 5124:case 35670:return N0;case 35667:case 35671:return O0;case 35668:case 35672:return F0;case 35669:case 35673:return z0;case 5125:return B0;case 36294:return H0;case 36295:return G0;case 36296:return V0;case 35678:case 36198:case 36298:case 36306:case 35682:return W0;case 35679:case 36299:case 36307:return k0;case 35680:case 36300:case 36308:case 36293:return X0;case 36289:case 36303:case 36311:case 36292:return q0}}function Y0(n,t){n.uniform1fv(this.addr,t)}function $0(n,t){const e=es(t,this.size,2);n.uniform2fv(this.addr,e)}function j0(n,t){const e=es(t,this.size,3);n.uniform3fv(this.addr,e)}function K0(n,t){const e=es(t,this.size,4);n.uniform4fv(this.addr,e)}function J0(n,t){const e=es(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Q0(n,t){const e=es(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function tg(n,t){const e=es(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function eg(n,t){n.uniform1iv(this.addr,t)}function ng(n,t){n.uniform2iv(this.addr,t)}function ig(n,t){n.uniform3iv(this.addr,t)}function sg(n,t){n.uniform4iv(this.addr,t)}function rg(n,t){n.uniform1uiv(this.addr,t)}function og(n,t){n.uniform2uiv(this.addr,t)}function ag(n,t){n.uniform3uiv(this.addr,t)}function cg(n,t){n.uniform4uiv(this.addr,t)}function lg(n,t,e){const i=this.cache,s=t.length,r=Er(e,s);we(i,r)||(n.uniform1iv(this.addr,r),Ee(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Sh,r[o])}function hg(n,t,e){const i=this.cache,s=t.length,r=Er(e,s);we(i,r)||(n.uniform1iv(this.addr,r),Ee(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Eh,r[o])}function dg(n,t,e){const i=this.cache,s=t.length,r=Er(e,s);we(i,r)||(n.uniform1iv(this.addr,r),Ee(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Th,r[o])}function ug(n,t,e){const i=this.cache,s=t.length,r=Er(e,s);we(i,r)||(n.uniform1iv(this.addr,r),Ee(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||wh,r[o])}function fg(n){switch(n){case 5126:return Y0;case 35664:return $0;case 35665:return j0;case 35666:return K0;case 35674:return J0;case 35675:return Q0;case 35676:return tg;case 5124:case 35670:return eg;case 35667:case 35671:return ng;case 35668:case 35672:return ig;case 35669:case 35673:return sg;case 5125:return rg;case 36294:return og;case 36295:return ag;case 36296:return cg;case 35678:case 36198:case 36298:case 36306:case 35682:return lg;case 35679:case 36299:case 36307:return hg;case 35680:case 36300:case 36308:case 36293:return dg;case 36289:case 36303:case 36311:case 36292:return ug}}class pg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Z0(e.type)}}class mg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=fg(e.type)}}class gg{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],i)}}}const fo=/(\w+)(\])?(\[|\.)?/g;function Nc(n,t){n.seq.push(t),n.map[t.id]=t}function _g(n,t,e){const i=n.name,s=i.length;for(fo.lastIndex=0;;){const r=fo.exec(i),o=fo.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Nc(e,l===void 0?new pg(a,n,t):new mg(a,n,t));break}else{let d=e.map[a];d===void 0&&(d=new gg(a),Nc(e,d)),e=d}}}class sr{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);_g(r,o,this)}}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&i.push(o)}return i}}function Oc(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const xg=37297;let vg=0;function Mg(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}function yg(n){const t=oe.getPrimaries(oe.workingColorSpace),e=oe.getPrimaries(n);let i;switch(t===e?i="":t===ur&&e===dr?i="LinearDisplayP3ToLinearSRGB":t===dr&&e===ur&&(i="LinearSRGBToLinearDisplayP3"),n){case Dn:case br:return[i,"LinearTransferOETF"];case Ce:case ta:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Fc(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Mg(n.getShaderSource(t),o)}else return s}function Sg(n,t){const e=yg(t);return`vec4 ${n}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function bg(n,t){let e;switch(t){case Mu:e="Linear";break;case yu:e="Reinhard";break;case Su:e="OptimizedCineon";break;case bu:e="ACESFilmic";break;case Eu:e="AgX";break;case wu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function wg(n){return[n.extensionDerivatives||!!n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Hi).join(`
`)}function Eg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Hi).join(`
`)}function Tg(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Ag(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function Hi(n){return n!==""}function zc(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Bc(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Rg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Go(n){return n.replace(Rg,Cg)}const Pg=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Cg(n,t){let e=Wt[t];if(e===void 0){const i=Pg.get(t);if(i!==void 0)e=Wt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Go(e)}const Lg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hc(n){return n.replace(Lg,Dg)}function Dg(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gc(n){let t="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Ig(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===jl?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Yd?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Cn&&(t="SHADOWMAP_TYPE_VSM"),t}function Ug(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case qi:case Zi:t="ENVMAP_TYPE_CUBE";break;case Sr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Ng(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Zi:t="ENVMAP_MODE_REFRACTION";break}return t}function Og(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Kl:t="ENVMAP_BLENDING_MULTIPLY";break;case xu:t="ENVMAP_BLENDING_MIX";break;case vu:t="ENVMAP_BLENDING_ADD";break}return t}function Fg(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function zg(n,t,e,i){const s=n.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=Ig(e),l=Ug(e),h=Ng(e),d=Og(e),f=Fg(e),u=e.isWebGL2?"":wg(e),m=Eg(e),_=Tg(r),g=s.createProgram();let p,y,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Hi).join(`
`),p.length>0&&(p+=`
`),y=[u,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Hi).join(`
`),y.length>0&&(y+=`
`)):(p=[Gc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Hi).join(`
`),y=[u,Gc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Wn?"#define TONE_MAPPING":"",e.toneMapping!==Wn?Wt.tonemapping_pars_fragment:"",e.toneMapping!==Wn?bg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Wt.colorspace_pars_fragment,Sg("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Hi).join(`
`)),o=Go(o),o=zc(o,e),o=Bc(o,e),a=Go(a),a=zc(a,e),a=Bc(a,e),o=Hc(o),a=Hc(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[m,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,y=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===rc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===rc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+y);const M=x+p+o,E=x+y+a,b=Oc(s,s.VERTEX_SHADER,M),T=Oc(s,s.FRAGMENT_SHADER,E);s.attachShader(g,b),s.attachShader(g,T),e.index0AttributeName!==void 0?s.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function L(z){if(n.debug.checkShaderErrors){const q=s.getProgramInfoLog(g).trim(),C=s.getShaderInfoLog(b).trim(),N=s.getShaderInfoLog(T).trim();let B=!0,j=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,g,b,T);else{const H=Fc(s,b,"vertex"),k=Fc(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Program Info Log: `+q+`
`+H+`
`+k)}else q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",q):(C===""||N==="")&&(j=!1);j&&(z.diagnostics={runnable:B,programLog:q,vertexShader:{log:C,prefix:p},fragmentShader:{log:N,prefix:y}})}s.deleteShader(b),s.deleteShader(T),S=new sr(s,g),A=Ag(s,g)}let S;this.getUniforms=function(){return S===void 0&&L(this),S};let A;this.getAttributes=function(){return A===void 0&&L(this),A};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(g,xg)),I},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=vg++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=b,this.fragmentShader=T,this}let Bg=0;class Hg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Gg(t),e.set(t,i)),i}}class Gg{constructor(t){this.id=Bg++,this.code=t,this.usedTimes=0}}function Vg(n,t,e,i,s,r,o){const a=new ia,c=new Hg,l=[],h=s.isWebGL2,d=s.logarithmicDepthBuffer,f=s.vertexTextures;let u=s.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return S===0?"uv":`uv${S}`}function g(S,A,I,z,q){const C=z.fog,N=q.geometry,B=S.isMeshStandardMaterial?z.environment:null,j=(S.isMeshStandardMaterial?e:t).get(S.envMap||B),H=!!j&&j.mapping===Sr?j.image.height:null,k=m[S.type];S.precision!==null&&(u=s.getMaxPrecision(S.precision),u!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",u,"instead."));const K=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Q=K!==void 0?K.length:0;let lt=0;N.morphAttributes.position!==void 0&&(lt=1),N.morphAttributes.normal!==void 0&&(lt=2),N.morphAttributes.color!==void 0&&(lt=3);let X,tt,pt,wt;if(k){const Ge=yn[k];X=Ge.vertexShader,tt=Ge.fragmentShader}else X=S.vertexShader,tt=S.fragmentShader,c.update(S),pt=c.getVertexShaderID(S),wt=c.getFragmentShaderID(S);const st=n.getRenderTarget(),dt=q.isInstancedMesh===!0,Tt=q.isBatchedMesh===!0,xt=!!S.map,vt=!!S.matcap,D=!!j,ot=!!S.aoMap,$=!!S.lightMap,ct=!!S.bumpMap,Y=!!S.normalMap,At=!!S.displacementMap,ht=!!S.emissiveMap,R=!!S.metalnessMap,w=!!S.roughnessMap,O=S.anisotropy>0,nt=S.clearcoat>0,et=S.iridescence>0,it=S.sheen>0,Rt=S.transmission>0,mt=O&&!!S.anisotropyMap,bt=nt&&!!S.clearcoatMap,Lt=nt&&!!S.clearcoatNormalMap,Ht=nt&&!!S.clearcoatRoughnessMap,rt=et&&!!S.iridescenceMap,te=et&&!!S.iridescenceThicknessMap,$t=it&&!!S.sheenColorMap,zt=it&&!!S.sheenRoughnessMap,Ct=!!S.specularMap,Et=!!S.specularColorMap,Vt=!!S.specularIntensityMap,se=Rt&&!!S.transmissionMap,me=Rt&&!!S.thicknessMap,Xt=!!S.gradientMap,ut=!!S.alphaMap,U=S.alphaTest>0,gt=!!S.alphaHash,_t=!!S.extensions,Ut=!!N.attributes.uv1,Dt=!!N.attributes.uv2,ae=!!N.attributes.uv3;let ce=Wn;return S.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(ce=n.toneMapping),{isWebGL2:h,shaderID:k,shaderType:S.type,shaderName:S.name,vertexShader:X,fragmentShader:tt,defines:S.defines,customVertexShaderID:pt,customFragmentShaderID:wt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:u,batching:Tt,instancing:dt,instancingColor:dt&&q.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:st===null?n.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:Dn,map:xt,matcap:vt,envMap:D,envMapMode:D&&j.mapping,envMapCubeUVHeight:H,aoMap:ot,lightMap:$,bumpMap:ct,normalMap:Y,displacementMap:f&&At,emissiveMap:ht,normalMapObjectSpace:Y&&S.normalMapType===Fu,normalMapTangentSpace:Y&&S.normalMapType===ah,metalnessMap:R,roughnessMap:w,anisotropy:O,anisotropyMap:mt,clearcoat:nt,clearcoatMap:bt,clearcoatNormalMap:Lt,clearcoatRoughnessMap:Ht,iridescence:et,iridescenceMap:rt,iridescenceThicknessMap:te,sheen:it,sheenColorMap:$t,sheenRoughnessMap:zt,specularMap:Ct,specularColorMap:Et,specularIntensityMap:Vt,transmission:Rt,transmissionMap:se,thicknessMap:me,gradientMap:Xt,opaque:S.transparent===!1&&S.blending===Wi,alphaMap:ut,alphaTest:U,alphaHash:gt,combine:S.combine,mapUv:xt&&_(S.map.channel),aoMapUv:ot&&_(S.aoMap.channel),lightMapUv:$&&_(S.lightMap.channel),bumpMapUv:ct&&_(S.bumpMap.channel),normalMapUv:Y&&_(S.normalMap.channel),displacementMapUv:At&&_(S.displacementMap.channel),emissiveMapUv:ht&&_(S.emissiveMap.channel),metalnessMapUv:R&&_(S.metalnessMap.channel),roughnessMapUv:w&&_(S.roughnessMap.channel),anisotropyMapUv:mt&&_(S.anisotropyMap.channel),clearcoatMapUv:bt&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Lt&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ht&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:rt&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:te&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:$t&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:zt&&_(S.sheenRoughnessMap.channel),specularMapUv:Ct&&_(S.specularMap.channel),specularColorMapUv:Et&&_(S.specularColorMap.channel),specularIntensityMapUv:Vt&&_(S.specularIntensityMap.channel),transmissionMapUv:se&&_(S.transmissionMap.channel),thicknessMapUv:me&&_(S.thicknessMap.channel),alphaMapUv:ut&&_(S.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Y||O),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:Ut,vertexUv2s:Dt,vertexUv3s:ae,pointsUvs:q.isPoints===!0&&!!N.attributes.uv&&(xt||ut),fog:!!C,useFog:S.fog===!0,fogExp2:C&&C.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:q.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:lt,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:n.shadowMap.enabled&&I.length>0,shadowMapType:n.shadowMap.type,toneMapping:ce,useLegacyLights:n._useLegacyLights,decodeVideoTexture:xt&&S.map.isVideoTexture===!0&&oe.getTransfer(S.map.colorSpace)===de,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Ie,flipSided:S.side===qe,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionDerivatives:_t&&S.extensions.derivatives===!0,extensionFragDepth:_t&&S.extensions.fragDepth===!0,extensionDrawBuffers:_t&&S.extensions.drawBuffers===!0,extensionShaderTextureLOD:_t&&S.extensions.shaderTextureLOD===!0,extensionClipCullDistance:_t&&S.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()}}function p(S){const A=[];if(S.shaderID?A.push(S.shaderID):(A.push(S.customVertexShaderID),A.push(S.customFragmentShaderID)),S.defines!==void 0)for(const I in S.defines)A.push(I),A.push(S.defines[I]);return S.isRawShaderMaterial===!1&&(y(A,S),x(A,S),A.push(n.outputColorSpace)),A.push(S.customProgramCacheKey),A.join()}function y(S,A){S.push(A.precision),S.push(A.outputColorSpace),S.push(A.envMapMode),S.push(A.envMapCubeUVHeight),S.push(A.mapUv),S.push(A.alphaMapUv),S.push(A.lightMapUv),S.push(A.aoMapUv),S.push(A.bumpMapUv),S.push(A.normalMapUv),S.push(A.displacementMapUv),S.push(A.emissiveMapUv),S.push(A.metalnessMapUv),S.push(A.roughnessMapUv),S.push(A.anisotropyMapUv),S.push(A.clearcoatMapUv),S.push(A.clearcoatNormalMapUv),S.push(A.clearcoatRoughnessMapUv),S.push(A.iridescenceMapUv),S.push(A.iridescenceThicknessMapUv),S.push(A.sheenColorMapUv),S.push(A.sheenRoughnessMapUv),S.push(A.specularMapUv),S.push(A.specularColorMapUv),S.push(A.specularIntensityMapUv),S.push(A.transmissionMapUv),S.push(A.thicknessMapUv),S.push(A.combine),S.push(A.fogExp2),S.push(A.sizeAttenuation),S.push(A.morphTargetsCount),S.push(A.morphAttributeCount),S.push(A.numDirLights),S.push(A.numPointLights),S.push(A.numSpotLights),S.push(A.numSpotLightMaps),S.push(A.numHemiLights),S.push(A.numRectAreaLights),S.push(A.numDirLightShadows),S.push(A.numPointLightShadows),S.push(A.numSpotLightShadows),S.push(A.numSpotLightShadowsWithMaps),S.push(A.numLightProbes),S.push(A.shadowMapType),S.push(A.toneMapping),S.push(A.numClippingPlanes),S.push(A.numClipIntersection),S.push(A.depthPacking)}function x(S,A){a.disableAll(),A.isWebGL2&&a.enable(0),A.supportsVertexTextures&&a.enable(1),A.instancing&&a.enable(2),A.instancingColor&&a.enable(3),A.matcap&&a.enable(4),A.envMap&&a.enable(5),A.normalMapObjectSpace&&a.enable(6),A.normalMapTangentSpace&&a.enable(7),A.clearcoat&&a.enable(8),A.iridescence&&a.enable(9),A.alphaTest&&a.enable(10),A.vertexColors&&a.enable(11),A.vertexAlphas&&a.enable(12),A.vertexUv1s&&a.enable(13),A.vertexUv2s&&a.enable(14),A.vertexUv3s&&a.enable(15),A.vertexTangents&&a.enable(16),A.anisotropy&&a.enable(17),A.alphaHash&&a.enable(18),A.batching&&a.enable(19),S.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.skinning&&a.enable(4),A.morphTargets&&a.enable(5),A.morphNormals&&a.enable(6),A.morphColors&&a.enable(7),A.premultipliedAlpha&&a.enable(8),A.shadowMapEnabled&&a.enable(9),A.useLegacyLights&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),S.push(a.mask)}function M(S){const A=m[S.type];let I;if(A){const z=yn[A];I=wf.clone(z.uniforms)}else I=S.uniforms;return I}function E(S,A){let I;for(let z=0,q=l.length;z<q;z++){const C=l[z];if(C.cacheKey===A){I=C,++I.usedTimes;break}}return I===void 0&&(I=new zg(n,A,S,r),l.push(I)),I}function b(S){if(--S.usedTimes===0){const A=l.indexOf(S);l[A]=l[l.length-1],l.pop(),S.destroy()}}function T(S){c.remove(S)}function L(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:M,acquireProgram:E,releaseProgram:b,releaseShaderCache:T,programs:l,dispose:L}}function Wg(){let n=new WeakMap;function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function e(r){n.delete(r)}function i(r,o,a){n.get(r)[o]=a}function s(){n=new WeakMap}return{get:t,remove:e,update:i,dispose:s}}function kg(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Vc(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Wc(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(d,f,u,m,_,g){let p=n[t];return p===void 0?(p={id:d.id,object:d,geometry:f,material:u,groupOrder:m,renderOrder:d.renderOrder,z:_,group:g},n[t]=p):(p.id=d.id,p.object=d,p.geometry=f,p.material=u,p.groupOrder=m,p.renderOrder=d.renderOrder,p.z=_,p.group=g),t++,p}function a(d,f,u,m,_,g){const p=o(d,f,u,m,_,g);u.transmission>0?i.push(p):u.transparent===!0?s.push(p):e.push(p)}function c(d,f,u,m,_,g){const p=o(d,f,u,m,_,g);u.transmission>0?i.unshift(p):u.transparent===!0?s.unshift(p):e.unshift(p)}function l(d,f){e.length>1&&e.sort(d||kg),i.length>1&&i.sort(f||Vc),s.length>1&&s.sort(f||Vc)}function h(){for(let d=t,f=n.length;d<f;d++){const u=n[d];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Xg(){let n=new WeakMap;function t(i,s){const r=n.get(i);let o;return r===void 0?(o=new Wc,n.set(i,[o])):s>=r.length?(o=new Wc,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function qg(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new v,color:new Kt};break;case"SpotLight":e={position:new v,direction:new v,color:new Kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new v,color:new Kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new v,skyColor:new Kt,groundColor:new Kt};break;case"RectAreaLight":e={color:new Kt,position:new v,halfWidth:new v,halfHeight:new v};break}return n[t.id]=e,e}}}function Zg(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Yg=0;function $g(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function jg(n,t){const e=new qg,i=Zg(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new v);const r=new v,o=new he,a=new he;function c(h,d){let f=0,u=0,m=0;for(let z=0;z<9;z++)s.probe[z].set(0,0,0);let _=0,g=0,p=0,y=0,x=0,M=0,E=0,b=0,T=0,L=0,S=0;h.sort($g);const A=d===!0?Math.PI:1;for(let z=0,q=h.length;z<q;z++){const C=h[z],N=C.color,B=C.intensity,j=C.distance,H=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)f+=N.r*B*A,u+=N.g*B*A,m+=N.b*B*A;else if(C.isLightProbe){for(let k=0;k<9;k++)s.probe[k].addScaledVector(C.sh.coefficients[k],B);S++}else if(C.isDirectionalLight){const k=e.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity*A),C.castShadow){const K=C.shadow,Q=i.get(C);Q.shadowBias=K.bias,Q.shadowNormalBias=K.normalBias,Q.shadowRadius=K.radius,Q.shadowMapSize=K.mapSize,s.directionalShadow[_]=Q,s.directionalShadowMap[_]=H,s.directionalShadowMatrix[_]=C.shadow.matrix,M++}s.directional[_]=k,_++}else if(C.isSpotLight){const k=e.get(C);k.position.setFromMatrixPosition(C.matrixWorld),k.color.copy(N).multiplyScalar(B*A),k.distance=j,k.coneCos=Math.cos(C.angle),k.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),k.decay=C.decay,s.spot[p]=k;const K=C.shadow;if(C.map&&(s.spotLightMap[T]=C.map,T++,K.updateMatrices(C),C.castShadow&&L++),s.spotLightMatrix[p]=K.matrix,C.castShadow){const Q=i.get(C);Q.shadowBias=K.bias,Q.shadowNormalBias=K.normalBias,Q.shadowRadius=K.radius,Q.shadowMapSize=K.mapSize,s.spotShadow[p]=Q,s.spotShadowMap[p]=H,b++}p++}else if(C.isRectAreaLight){const k=e.get(C);k.color.copy(N).multiplyScalar(B),k.halfWidth.set(C.width*.5,0,0),k.halfHeight.set(0,C.height*.5,0),s.rectArea[y]=k,y++}else if(C.isPointLight){const k=e.get(C);if(k.color.copy(C.color).multiplyScalar(C.intensity*A),k.distance=C.distance,k.decay=C.decay,C.castShadow){const K=C.shadow,Q=i.get(C);Q.shadowBias=K.bias,Q.shadowNormalBias=K.normalBias,Q.shadowRadius=K.radius,Q.shadowMapSize=K.mapSize,Q.shadowCameraNear=K.camera.near,Q.shadowCameraFar=K.camera.far,s.pointShadow[g]=Q,s.pointShadowMap[g]=H,s.pointShadowMatrix[g]=C.shadow.matrix,E++}s.point[g]=k,g++}else if(C.isHemisphereLight){const k=e.get(C);k.skyColor.copy(C.color).multiplyScalar(B*A),k.groundColor.copy(C.groundColor).multiplyScalar(B*A),s.hemi[x]=k,x++}}y>0&&(t.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=u,s.ambient[2]=m;const I=s.hash;(I.directionalLength!==_||I.pointLength!==g||I.spotLength!==p||I.rectAreaLength!==y||I.hemiLength!==x||I.numDirectionalShadows!==M||I.numPointShadows!==E||I.numSpotShadows!==b||I.numSpotMaps!==T||I.numLightProbes!==S)&&(s.directional.length=_,s.spot.length=p,s.rectArea.length=y,s.point.length=g,s.hemi.length=x,s.directionalShadow.length=M,s.directionalShadowMap.length=M,s.pointShadow.length=E,s.pointShadowMap.length=E,s.spotShadow.length=b,s.spotShadowMap.length=b,s.directionalShadowMatrix.length=M,s.pointShadowMatrix.length=E,s.spotLightMatrix.length=b+T-L,s.spotLightMap.length=T,s.numSpotLightShadowsWithMaps=L,s.numLightProbes=S,I.directionalLength=_,I.pointLength=g,I.spotLength=p,I.rectAreaLength=y,I.hemiLength=x,I.numDirectionalShadows=M,I.numPointShadows=E,I.numSpotShadows=b,I.numSpotMaps=T,I.numLightProbes=S,s.version=Yg++)}function l(h,d){let f=0,u=0,m=0,_=0,g=0;const p=d.matrixWorldInverse;for(let y=0,x=h.length;y<x;y++){const M=h[y];if(M.isDirectionalLight){const E=s.directional[f];E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),f++}else if(M.isSpotLight){const E=s.spot[m];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),m++}else if(M.isRectAreaLight){const E=s.rectArea[_];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),a.identity(),o.copy(M.matrixWorld),o.premultiply(p),a.extractRotation(o),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),_++}else if(M.isPointLight){const E=s.point[u];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(p),u++}else if(M.isHemisphereLight){const E=s.hemi[g];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(p),g++}}}return{setup:c,setupView:l,state:s}}function kc(n,t){const e=new jg(n,t),i=[],s=[];function r(){i.length=0,s.length=0}function o(d){i.push(d)}function a(d){s.push(d)}function c(d){e.setup(i,d)}function l(d){e.setupView(i,d)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:e},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function Kg(n,t){let e=new WeakMap;function i(r,o=0){const a=e.get(r);let c;return a===void 0?(c=new kc(n,t),e.set(r,[c])):o>=a.length?(c=new kc(n,t),a.push(c)):c=a[o],c}function s(){e=new WeakMap}return{get:i,dispose:s}}class Jg extends Yn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Nu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Qg extends Yn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const t_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,e_=`uniform sampler2D shadow_pass;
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
}`;function n_(n,t,e){let i=new sa;const s=new J,r=new J,o=new ue,a=new Jg({depthPacking:Ou}),c=new Qg,l={},h=e.maxTextureSize,d={[qn]:qe,[qe]:qn,[Ie]:Ie},f=new ui({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:t_,fragmentShader:e_}),u=f.clone();u.defines.HORIZONTAL_PASS=1;const m=new Ue;m.setAttribute("position",new _n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Mt(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=jl;let p=this.type;this.render=function(b,T,L){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||b.length===0)return;const S=n.getRenderTarget(),A=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),z=n.state;z.setBlending(Vn),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const q=p!==Cn&&this.type===Cn,C=p===Cn&&this.type!==Cn;for(let N=0,B=b.length;N<B;N++){const j=b[N],H=j.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",j,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const k=H.getFrameExtents();if(s.multiply(k),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/k.x),s.x=r.x*k.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/k.y),s.y=r.y*k.y,H.mapSize.y=r.y)),H.map===null||q===!0||C===!0){const Q=this.type!==Cn?{minFilter:Xe,magFilter:Xe}:{};H.map!==null&&H.map.dispose(),H.map=new di(s.x,s.y,Q),H.map.texture.name=j.name+".shadowMap",H.camera.updateProjectionMatrix()}n.setRenderTarget(H.map),n.clear();const K=H.getViewportCount();for(let Q=0;Q<K;Q++){const lt=H.getViewport(Q);o.set(r.x*lt.x,r.y*lt.y,r.x*lt.z,r.y*lt.w),z.viewport(o),H.updateMatrices(j,Q),i=H.getFrustum(),M(T,L,H.camera,j,this.type)}H.isPointLightShadow!==!0&&this.type===Cn&&y(H,L),H.needsUpdate=!1}p=this.type,g.needsUpdate=!1,n.setRenderTarget(S,A,I)};function y(b,T){const L=t.update(_);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,u.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new di(s.x,s.y)),f.uniforms.shadow_pass.value=b.map.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(T,null,L,f,_,null),u.uniforms.shadow_pass.value=b.mapPass.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(T,null,L,u,_,null)}function x(b,T,L,S){let A=null;const I=L.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(I!==void 0)A=I;else if(A=L.isPointLight===!0?c:a,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const z=A.uuid,q=T.uuid;let C=l[z];C===void 0&&(C={},l[z]=C);let N=C[q];N===void 0&&(N=A.clone(),C[q]=N,T.addEventListener("dispose",E)),A=N}if(A.visible=T.visible,A.wireframe=T.wireframe,S===Cn?A.side=T.shadowSide!==null?T.shadowSide:T.side:A.side=T.shadowSide!==null?T.shadowSide:d[T.side],A.alphaMap=T.alphaMap,A.alphaTest=T.alphaTest,A.map=T.map,A.clipShadows=T.clipShadows,A.clippingPlanes=T.clippingPlanes,A.clipIntersection=T.clipIntersection,A.displacementMap=T.displacementMap,A.displacementScale=T.displacementScale,A.displacementBias=T.displacementBias,A.wireframeLinewidth=T.wireframeLinewidth,A.linewidth=T.linewidth,L.isPointLight===!0&&A.isMeshDistanceMaterial===!0){const z=n.properties.get(A);z.light=L}return A}function M(b,T,L,S,A){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&A===Cn)&&(!b.frustumCulled||i.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,b.matrixWorld);const q=t.update(b),C=b.material;if(Array.isArray(C)){const N=q.groups;for(let B=0,j=N.length;B<j;B++){const H=N[B],k=C[H.materialIndex];if(k&&k.visible){const K=x(b,k,S,A);b.onBeforeShadow(n,b,T,L,q,K,H),n.renderBufferDirect(L,null,q,K,b,H),b.onAfterShadow(n,b,T,L,q,K,H)}}}else if(C.visible){const N=x(b,C,S,A);b.onBeforeShadow(n,b,T,L,q,N,null),n.renderBufferDirect(L,null,q,N,b,null),b.onAfterShadow(n,b,T,L,q,N,null)}}const z=b.children;for(let q=0,C=z.length;q<C;q++)M(z[q],T,L,S,A)}function E(b){b.target.removeEventListener("dispose",E);for(const L in l){const S=l[L],A=b.target.uuid;A in S&&(S[A].dispose(),delete S[A])}}}function i_(n,t,e){const i=e.isWebGL2;function s(){let U=!1;const gt=new ue;let _t=null;const Ut=new ue(0,0,0,0);return{setMask:function(Dt){_t!==Dt&&!U&&(n.colorMask(Dt,Dt,Dt,Dt),_t=Dt)},setLocked:function(Dt){U=Dt},setClear:function(Dt,ae,ce,Te,Ge){Ge===!0&&(Dt*=Te,ae*=Te,ce*=Te),gt.set(Dt,ae,ce,Te),Ut.equals(gt)===!1&&(n.clearColor(Dt,ae,ce,Te),Ut.copy(gt))},reset:function(){U=!1,_t=null,Ut.set(-1,0,0,0)}}}function r(){let U=!1,gt=null,_t=null,Ut=null;return{setTest:function(Dt){Dt?Tt(n.DEPTH_TEST):xt(n.DEPTH_TEST)},setMask:function(Dt){gt!==Dt&&!U&&(n.depthMask(Dt),gt=Dt)},setFunc:function(Dt){if(_t!==Dt){switch(Dt){case du:n.depthFunc(n.NEVER);break;case uu:n.depthFunc(n.ALWAYS);break;case fu:n.depthFunc(n.LESS);break;case lr:n.depthFunc(n.LEQUAL);break;case pu:n.depthFunc(n.EQUAL);break;case mu:n.depthFunc(n.GEQUAL);break;case gu:n.depthFunc(n.GREATER);break;case _u:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}_t=Dt}},setLocked:function(Dt){U=Dt},setClear:function(Dt){Ut!==Dt&&(n.clearDepth(Dt),Ut=Dt)},reset:function(){U=!1,gt=null,_t=null,Ut=null}}}function o(){let U=!1,gt=null,_t=null,Ut=null,Dt=null,ae=null,ce=null,Te=null,Ge=null;return{setTest:function(le){U||(le?Tt(n.STENCIL_TEST):xt(n.STENCIL_TEST))},setMask:function(le){gt!==le&&!U&&(n.stencilMask(le),gt=le)},setFunc:function(le,Ve,Mn){(_t!==le||Ut!==Ve||Dt!==Mn)&&(n.stencilFunc(le,Ve,Mn),_t=le,Ut=Ve,Dt=Mn)},setOp:function(le,Ve,Mn){(ae!==le||ce!==Ve||Te!==Mn)&&(n.stencilOp(le,Ve,Mn),ae=le,ce=Ve,Te=Mn)},setLocked:function(le){U=le},setClear:function(le){Ge!==le&&(n.clearStencil(le),Ge=le)},reset:function(){U=!1,gt=null,_t=null,Ut=null,Dt=null,ae=null,ce=null,Te=null,Ge=null}}}const a=new s,c=new r,l=new o,h=new WeakMap,d=new WeakMap;let f={},u={},m=new WeakMap,_=[],g=null,p=!1,y=null,x=null,M=null,E=null,b=null,T=null,L=null,S=new Kt(0,0,0),A=0,I=!1,z=null,q=null,C=null,N=null,B=null;const j=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,k=0;const K=n.getParameter(n.VERSION);K.indexOf("WebGL")!==-1?(k=parseFloat(/^WebGL (\d)/.exec(K)[1]),H=k>=1):K.indexOf("OpenGL ES")!==-1&&(k=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),H=k>=2);let Q=null,lt={};const X=n.getParameter(n.SCISSOR_BOX),tt=n.getParameter(n.VIEWPORT),pt=new ue().fromArray(X),wt=new ue().fromArray(tt);function st(U,gt,_t,Ut){const Dt=new Uint8Array(4),ae=n.createTexture();n.bindTexture(U,ae),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ce=0;ce<_t;ce++)i&&(U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY)?n.texImage3D(gt,0,n.RGBA,1,1,Ut,0,n.RGBA,n.UNSIGNED_BYTE,Dt):n.texImage2D(gt+ce,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Dt);return ae}const dt={};dt[n.TEXTURE_2D]=st(n.TEXTURE_2D,n.TEXTURE_2D,1),dt[n.TEXTURE_CUBE_MAP]=st(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(dt[n.TEXTURE_2D_ARRAY]=st(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),dt[n.TEXTURE_3D]=st(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Tt(n.DEPTH_TEST),c.setFunc(lr),ht(!1),R(Ea),Tt(n.CULL_FACE),Y(Vn);function Tt(U){f[U]!==!0&&(n.enable(U),f[U]=!0)}function xt(U){f[U]!==!1&&(n.disable(U),f[U]=!1)}function vt(U,gt){return u[U]!==gt?(n.bindFramebuffer(U,gt),u[U]=gt,i&&(U===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=gt),U===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=gt)),!0):!1}function D(U,gt){let _t=_,Ut=!1;if(U)if(_t=m.get(gt),_t===void 0&&(_t=[],m.set(gt,_t)),U.isWebGLMultipleRenderTargets){const Dt=U.texture;if(_t.length!==Dt.length||_t[0]!==n.COLOR_ATTACHMENT0){for(let ae=0,ce=Dt.length;ae<ce;ae++)_t[ae]=n.COLOR_ATTACHMENT0+ae;_t.length=Dt.length,Ut=!0}}else _t[0]!==n.COLOR_ATTACHMENT0&&(_t[0]=n.COLOR_ATTACHMENT0,Ut=!0);else _t[0]!==n.BACK&&(_t[0]=n.BACK,Ut=!0);Ut&&(e.isWebGL2?n.drawBuffers(_t):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(_t))}function ot(U){return g!==U?(n.useProgram(U),g=U,!0):!1}const $={[si]:n.FUNC_ADD,[jd]:n.FUNC_SUBTRACT,[Kd]:n.FUNC_REVERSE_SUBTRACT};if(i)$[Pa]=n.MIN,$[Ca]=n.MAX;else{const U=t.get("EXT_blend_minmax");U!==null&&($[Pa]=U.MIN_EXT,$[Ca]=U.MAX_EXT)}const ct={[Jd]:n.ZERO,[Qd]:n.ONE,[tu]:n.SRC_COLOR,[Io]:n.SRC_ALPHA,[ou]:n.SRC_ALPHA_SATURATE,[su]:n.DST_COLOR,[nu]:n.DST_ALPHA,[eu]:n.ONE_MINUS_SRC_COLOR,[Uo]:n.ONE_MINUS_SRC_ALPHA,[ru]:n.ONE_MINUS_DST_COLOR,[iu]:n.ONE_MINUS_DST_ALPHA,[au]:n.CONSTANT_COLOR,[cu]:n.ONE_MINUS_CONSTANT_COLOR,[lu]:n.CONSTANT_ALPHA,[hu]:n.ONE_MINUS_CONSTANT_ALPHA};function Y(U,gt,_t,Ut,Dt,ae,ce,Te,Ge,le){if(U===Vn){p===!0&&(xt(n.BLEND),p=!1);return}if(p===!1&&(Tt(n.BLEND),p=!0),U!==$d){if(U!==y||le!==I){if((x!==si||b!==si)&&(n.blendEquation(n.FUNC_ADD),x=si,b=si),le)switch(U){case Wi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ta:n.blendFunc(n.ONE,n.ONE);break;case Aa:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ra:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Wi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ta:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Aa:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ra:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}M=null,E=null,T=null,L=null,S.set(0,0,0),A=0,y=U,I=le}return}Dt=Dt||gt,ae=ae||_t,ce=ce||Ut,(gt!==x||Dt!==b)&&(n.blendEquationSeparate($[gt],$[Dt]),x=gt,b=Dt),(_t!==M||Ut!==E||ae!==T||ce!==L)&&(n.blendFuncSeparate(ct[_t],ct[Ut],ct[ae],ct[ce]),M=_t,E=Ut,T=ae,L=ce),(Te.equals(S)===!1||Ge!==A)&&(n.blendColor(Te.r,Te.g,Te.b,Ge),S.copy(Te),A=Ge),y=U,I=!1}function At(U,gt){U.side===Ie?xt(n.CULL_FACE):Tt(n.CULL_FACE);let _t=U.side===qe;gt&&(_t=!_t),ht(_t),U.blending===Wi&&U.transparent===!1?Y(Vn):Y(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),c.setFunc(U.depthFunc),c.setTest(U.depthTest),c.setMask(U.depthWrite),a.setMask(U.colorWrite);const Ut=U.stencilWrite;l.setTest(Ut),Ut&&(l.setMask(U.stencilWriteMask),l.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),l.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),O(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Tt(n.SAMPLE_ALPHA_TO_COVERAGE):xt(n.SAMPLE_ALPHA_TO_COVERAGE)}function ht(U){z!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),z=U)}function R(U){U!==qd?(Tt(n.CULL_FACE),U!==q&&(U===Ea?n.cullFace(n.BACK):U===Zd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):xt(n.CULL_FACE),q=U}function w(U){U!==C&&(H&&n.lineWidth(U),C=U)}function O(U,gt,_t){U?(Tt(n.POLYGON_OFFSET_FILL),(N!==gt||B!==_t)&&(n.polygonOffset(gt,_t),N=gt,B=_t)):xt(n.POLYGON_OFFSET_FILL)}function nt(U){U?Tt(n.SCISSOR_TEST):xt(n.SCISSOR_TEST)}function et(U){U===void 0&&(U=n.TEXTURE0+j-1),Q!==U&&(n.activeTexture(U),Q=U)}function it(U,gt,_t){_t===void 0&&(Q===null?_t=n.TEXTURE0+j-1:_t=Q);let Ut=lt[_t];Ut===void 0&&(Ut={type:void 0,texture:void 0},lt[_t]=Ut),(Ut.type!==U||Ut.texture!==gt)&&(Q!==_t&&(n.activeTexture(_t),Q=_t),n.bindTexture(U,gt||dt[U]),Ut.type=U,Ut.texture=gt)}function Rt(){const U=lt[Q];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function mt(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function bt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Lt(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ht(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function rt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function te(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $t(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function zt(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ct(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Et(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Vt(U){pt.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),pt.copy(U))}function se(U){wt.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),wt.copy(U))}function me(U,gt){let _t=d.get(gt);_t===void 0&&(_t=new WeakMap,d.set(gt,_t));let Ut=_t.get(U);Ut===void 0&&(Ut=n.getUniformBlockIndex(gt,U.name),_t.set(U,Ut))}function Xt(U,gt){const Ut=d.get(gt).get(U);h.get(gt)!==Ut&&(n.uniformBlockBinding(gt,Ut,U.__bindingPointIndex),h.set(gt,Ut))}function ut(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),f={},Q=null,lt={},u={},m=new WeakMap,_=[],g=null,p=!1,y=null,x=null,M=null,E=null,b=null,T=null,L=null,S=new Kt(0,0,0),A=0,I=!1,z=null,q=null,C=null,N=null,B=null,pt.set(0,0,n.canvas.width,n.canvas.height),wt.set(0,0,n.canvas.width,n.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:Tt,disable:xt,bindFramebuffer:vt,drawBuffers:D,useProgram:ot,setBlending:Y,setMaterial:At,setFlipSided:ht,setCullFace:R,setLineWidth:w,setPolygonOffset:O,setScissorTest:nt,activeTexture:et,bindTexture:it,unbindTexture:Rt,compressedTexImage2D:mt,compressedTexImage3D:bt,texImage2D:Ct,texImage3D:Et,updateUBOMapping:me,uniformBlockBinding:Xt,texStorage2D:$t,texStorage3D:zt,texSubImage2D:Lt,texSubImage3D:Ht,compressedTexSubImage2D:rt,compressedTexSubImage3D:te,scissor:Vt,viewport:se,reset:ut}}function s_(n,t,e,i,s,r,o){const a=s.isWebGL2,c=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap;let d;const f=new WeakMap;let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(R,w){return u?new OffscreenCanvas(R,w):mr("canvas")}function _(R,w,O,nt){let et=1;if((R.width>nt||R.height>nt)&&(et=nt/Math.max(R.width,R.height)),et<1||w===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){const it=w?pr:Math.floor,Rt=it(et*R.width),mt=it(et*R.height);d===void 0&&(d=m(Rt,mt));const bt=O?m(Rt,mt):d;return bt.width=Rt,bt.height=mt,bt.getContext("2d").drawImage(R,0,0,Rt,mt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+Rt+"x"+mt+")."),bt}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function g(R){return Ho(R.width)&&Ho(R.height)}function p(R){return a?!1:R.wrapS!==pn||R.wrapT!==pn||R.minFilter!==Xe&&R.minFilter!==on}function y(R,w){return R.generateMipmaps&&w&&R.minFilter!==Xe&&R.minFilter!==on}function x(R){n.generateMipmap(R)}function M(R,w,O,nt,et=!1){if(a===!1)return w;if(R!==null){if(n[R]!==void 0)return n[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let it=w;if(w===n.RED&&(O===n.FLOAT&&(it=n.R32F),O===n.HALF_FLOAT&&(it=n.R16F),O===n.UNSIGNED_BYTE&&(it=n.R8)),w===n.RED_INTEGER&&(O===n.UNSIGNED_BYTE&&(it=n.R8UI),O===n.UNSIGNED_SHORT&&(it=n.R16UI),O===n.UNSIGNED_INT&&(it=n.R32UI),O===n.BYTE&&(it=n.R8I),O===n.SHORT&&(it=n.R16I),O===n.INT&&(it=n.R32I)),w===n.RG&&(O===n.FLOAT&&(it=n.RG32F),O===n.HALF_FLOAT&&(it=n.RG16F),O===n.UNSIGNED_BYTE&&(it=n.RG8)),w===n.RGBA){const Rt=et?hr:oe.getTransfer(nt);O===n.FLOAT&&(it=n.RGBA32F),O===n.HALF_FLOAT&&(it=n.RGBA16F),O===n.UNSIGNED_BYTE&&(it=Rt===de?n.SRGB8_ALPHA8:n.RGBA8),O===n.UNSIGNED_SHORT_4_4_4_4&&(it=n.RGBA4),O===n.UNSIGNED_SHORT_5_5_5_1&&(it=n.RGB5_A1)}return(it===n.R16F||it===n.R32F||it===n.RG16F||it===n.RG32F||it===n.RGBA16F||it===n.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function E(R,w,O){return y(R,O)===!0||R.isFramebufferTexture&&R.minFilter!==Xe&&R.minFilter!==on?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function b(R){return R===Xe||R===La||R===Br?n.NEAREST:n.LINEAR}function T(R){const w=R.target;w.removeEventListener("dispose",T),S(w),w.isVideoTexture&&h.delete(w)}function L(R){const w=R.target;w.removeEventListener("dispose",L),I(w)}function S(R){const w=i.get(R);if(w.__webglInit===void 0)return;const O=R.source,nt=f.get(O);if(nt){const et=nt[w.__cacheKey];et.usedTimes--,et.usedTimes===0&&A(R),Object.keys(nt).length===0&&f.delete(O)}i.remove(R)}function A(R){const w=i.get(R);n.deleteTexture(w.__webglTexture);const O=R.source,nt=f.get(O);delete nt[w.__cacheKey],o.memory.textures--}function I(R){const w=R.texture,O=i.get(R),nt=i.get(w);if(nt.__webglTexture!==void 0&&(n.deleteTexture(nt.__webglTexture),o.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(O.__webglFramebuffer[et]))for(let it=0;it<O.__webglFramebuffer[et].length;it++)n.deleteFramebuffer(O.__webglFramebuffer[et][it]);else n.deleteFramebuffer(O.__webglFramebuffer[et]);O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer[et])}else{if(Array.isArray(O.__webglFramebuffer))for(let et=0;et<O.__webglFramebuffer.length;et++)n.deleteFramebuffer(O.__webglFramebuffer[et]);else n.deleteFramebuffer(O.__webglFramebuffer);if(O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer),O.__webglMultisampledFramebuffer&&n.deleteFramebuffer(O.__webglMultisampledFramebuffer),O.__webglColorRenderbuffer)for(let et=0;et<O.__webglColorRenderbuffer.length;et++)O.__webglColorRenderbuffer[et]&&n.deleteRenderbuffer(O.__webglColorRenderbuffer[et]);O.__webglDepthRenderbuffer&&n.deleteRenderbuffer(O.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let et=0,it=w.length;et<it;et++){const Rt=i.get(w[et]);Rt.__webglTexture&&(n.deleteTexture(Rt.__webglTexture),o.memory.textures--),i.remove(w[et])}i.remove(w),i.remove(R)}let z=0;function q(){z=0}function C(){const R=z;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),z+=1,R}function N(R){const w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function B(R,w){const O=i.get(R);if(R.isVideoTexture&&At(R),R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){const nt=R.image;if(nt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{pt(O,R,w);return}}e.bindTexture(n.TEXTURE_2D,O.__webglTexture,n.TEXTURE0+w)}function j(R,w){const O=i.get(R);if(R.version>0&&O.__version!==R.version){pt(O,R,w);return}e.bindTexture(n.TEXTURE_2D_ARRAY,O.__webglTexture,n.TEXTURE0+w)}function H(R,w){const O=i.get(R);if(R.version>0&&O.__version!==R.version){pt(O,R,w);return}e.bindTexture(n.TEXTURE_3D,O.__webglTexture,n.TEXTURE0+w)}function k(R,w){const O=i.get(R);if(R.version>0&&O.__version!==R.version){wt(O,R,w);return}e.bindTexture(n.TEXTURE_CUBE_MAP,O.__webglTexture,n.TEXTURE0+w)}const K={[Fo]:n.REPEAT,[pn]:n.CLAMP_TO_EDGE,[zo]:n.MIRRORED_REPEAT},Q={[Xe]:n.NEAREST,[La]:n.NEAREST_MIPMAP_NEAREST,[Br]:n.NEAREST_MIPMAP_LINEAR,[on]:n.LINEAR,[Tu]:n.LINEAR_MIPMAP_NEAREST,[gs]:n.LINEAR_MIPMAP_LINEAR},lt={[zu]:n.NEVER,[ku]:n.ALWAYS,[Bu]:n.LESS,[ch]:n.LEQUAL,[Hu]:n.EQUAL,[Wu]:n.GEQUAL,[Gu]:n.GREATER,[Vu]:n.NOTEQUAL};function X(R,w,O){if(O?(n.texParameteri(R,n.TEXTURE_WRAP_S,K[w.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,K[w.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,K[w.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,Q[w.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,Q[w.minFilter])):(n.texParameteri(R,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(R,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(w.wrapS!==pn||w.wrapT!==pn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(R,n.TEXTURE_MAG_FILTER,b(w.magFilter)),n.texParameteri(R,n.TEXTURE_MIN_FILTER,b(w.minFilter)),w.minFilter!==Xe&&w.minFilter!==on&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,lt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const nt=t.get("EXT_texture_filter_anisotropic");if(w.magFilter===Xe||w.minFilter!==Br&&w.minFilter!==gs||w.type===Gn&&t.has("OES_texture_float_linear")===!1||a===!1&&w.type===_s&&t.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||i.get(w).__currentAnisotropy)&&(n.texParameterf(R,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),i.get(w).__currentAnisotropy=w.anisotropy)}}function tt(R,w){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",T));const nt=w.source;let et=f.get(nt);et===void 0&&(et={},f.set(nt,et));const it=N(w);if(it!==R.__cacheKey){et[it]===void 0&&(et[it]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,O=!0),et[it].usedTimes++;const Rt=et[R.__cacheKey];Rt!==void 0&&(et[R.__cacheKey].usedTimes--,Rt.usedTimes===0&&A(w)),R.__cacheKey=it,R.__webglTexture=et[it].texture}return O}function pt(R,w,O){let nt=n.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(nt=n.TEXTURE_2D_ARRAY),w.isData3DTexture&&(nt=n.TEXTURE_3D);const et=tt(R,w),it=w.source;e.bindTexture(nt,R.__webglTexture,n.TEXTURE0+O);const Rt=i.get(it);if(it.version!==Rt.__version||et===!0){e.activeTexture(n.TEXTURE0+O);const mt=oe.getPrimaries(oe.workingColorSpace),bt=w.colorSpace===ln?null:oe.getPrimaries(w.colorSpace),Lt=w.colorSpace===ln||mt===bt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Lt);const Ht=p(w)&&g(w.image)===!1;let rt=_(w.image,Ht,!1,s.maxTextureSize);rt=ht(w,rt);const te=g(rt)||a,$t=r.convert(w.format,w.colorSpace);let zt=r.convert(w.type),Ct=M(w.internalFormat,$t,zt,w.colorSpace,w.isVideoTexture);X(nt,w,te);let Et;const Vt=w.mipmaps,se=a&&w.isVideoTexture!==!0&&Ct!==rh,me=Rt.__version===void 0||et===!0,Xt=E(w,rt,te);if(w.isDepthTexture)Ct=n.DEPTH_COMPONENT,a?w.type===Gn?Ct=n.DEPTH_COMPONENT32F:w.type===Hn?Ct=n.DEPTH_COMPONENT24:w.type===oi?Ct=n.DEPTH24_STENCIL8:Ct=n.DEPTH_COMPONENT16:w.type===Gn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===ai&&Ct===n.DEPTH_COMPONENT&&w.type!==Qo&&w.type!==Hn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=Hn,zt=r.convert(w.type)),w.format===Yi&&Ct===n.DEPTH_COMPONENT&&(Ct=n.DEPTH_STENCIL,w.type!==oi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=oi,zt=r.convert(w.type))),me&&(se?e.texStorage2D(n.TEXTURE_2D,1,Ct,rt.width,rt.height):e.texImage2D(n.TEXTURE_2D,0,Ct,rt.width,rt.height,0,$t,zt,null));else if(w.isDataTexture)if(Vt.length>0&&te){se&&me&&e.texStorage2D(n.TEXTURE_2D,Xt,Ct,Vt[0].width,Vt[0].height);for(let ut=0,U=Vt.length;ut<U;ut++)Et=Vt[ut],se?e.texSubImage2D(n.TEXTURE_2D,ut,0,0,Et.width,Et.height,$t,zt,Et.data):e.texImage2D(n.TEXTURE_2D,ut,Ct,Et.width,Et.height,0,$t,zt,Et.data);w.generateMipmaps=!1}else se?(me&&e.texStorage2D(n.TEXTURE_2D,Xt,Ct,rt.width,rt.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,rt.width,rt.height,$t,zt,rt.data)):e.texImage2D(n.TEXTURE_2D,0,Ct,rt.width,rt.height,0,$t,zt,rt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){se&&me&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Xt,Ct,Vt[0].width,Vt[0].height,rt.depth);for(let ut=0,U=Vt.length;ut<U;ut++)Et=Vt[ut],w.format!==mn?$t!==null?se?e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ut,0,0,0,Et.width,Et.height,rt.depth,$t,Et.data,0,0):e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ut,Ct,Et.width,Et.height,rt.depth,0,Et.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?e.texSubImage3D(n.TEXTURE_2D_ARRAY,ut,0,0,0,Et.width,Et.height,rt.depth,$t,zt,Et.data):e.texImage3D(n.TEXTURE_2D_ARRAY,ut,Ct,Et.width,Et.height,rt.depth,0,$t,zt,Et.data)}else{se&&me&&e.texStorage2D(n.TEXTURE_2D,Xt,Ct,Vt[0].width,Vt[0].height);for(let ut=0,U=Vt.length;ut<U;ut++)Et=Vt[ut],w.format!==mn?$t!==null?se?e.compressedTexSubImage2D(n.TEXTURE_2D,ut,0,0,Et.width,Et.height,$t,Et.data):e.compressedTexImage2D(n.TEXTURE_2D,ut,Ct,Et.width,Et.height,0,Et.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?e.texSubImage2D(n.TEXTURE_2D,ut,0,0,Et.width,Et.height,$t,zt,Et.data):e.texImage2D(n.TEXTURE_2D,ut,Ct,Et.width,Et.height,0,$t,zt,Et.data)}else if(w.isDataArrayTexture)se?(me&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Xt,Ct,rt.width,rt.height,rt.depth),e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,$t,zt,rt.data)):e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ct,rt.width,rt.height,rt.depth,0,$t,zt,rt.data);else if(w.isData3DTexture)se?(me&&e.texStorage3D(n.TEXTURE_3D,Xt,Ct,rt.width,rt.height,rt.depth),e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,$t,zt,rt.data)):e.texImage3D(n.TEXTURE_3D,0,Ct,rt.width,rt.height,rt.depth,0,$t,zt,rt.data);else if(w.isFramebufferTexture){if(me)if(se)e.texStorage2D(n.TEXTURE_2D,Xt,Ct,rt.width,rt.height);else{let ut=rt.width,U=rt.height;for(let gt=0;gt<Xt;gt++)e.texImage2D(n.TEXTURE_2D,gt,Ct,ut,U,0,$t,zt,null),ut>>=1,U>>=1}}else if(Vt.length>0&&te){se&&me&&e.texStorage2D(n.TEXTURE_2D,Xt,Ct,Vt[0].width,Vt[0].height);for(let ut=0,U=Vt.length;ut<U;ut++)Et=Vt[ut],se?e.texSubImage2D(n.TEXTURE_2D,ut,0,0,$t,zt,Et):e.texImage2D(n.TEXTURE_2D,ut,Ct,$t,zt,Et);w.generateMipmaps=!1}else se?(me&&e.texStorage2D(n.TEXTURE_2D,Xt,Ct,rt.width,rt.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,$t,zt,rt)):e.texImage2D(n.TEXTURE_2D,0,Ct,$t,zt,rt);y(w,te)&&x(nt),Rt.__version=it.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function wt(R,w,O){if(w.image.length!==6)return;const nt=tt(R,w),et=w.source;e.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+O);const it=i.get(et);if(et.version!==it.__version||nt===!0){e.activeTexture(n.TEXTURE0+O);const Rt=oe.getPrimaries(oe.workingColorSpace),mt=w.colorSpace===ln?null:oe.getPrimaries(w.colorSpace),bt=w.colorSpace===ln||Rt===mt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);const Lt=w.isCompressedTexture||w.image[0].isCompressedTexture,Ht=w.image[0]&&w.image[0].isDataTexture,rt=[];for(let ut=0;ut<6;ut++)!Lt&&!Ht?rt[ut]=_(w.image[ut],!1,!0,s.maxCubemapSize):rt[ut]=Ht?w.image[ut].image:w.image[ut],rt[ut]=ht(w,rt[ut]);const te=rt[0],$t=g(te)||a,zt=r.convert(w.format,w.colorSpace),Ct=r.convert(w.type),Et=M(w.internalFormat,zt,Ct,w.colorSpace),Vt=a&&w.isVideoTexture!==!0,se=it.__version===void 0||nt===!0;let me=E(w,te,$t);X(n.TEXTURE_CUBE_MAP,w,$t);let Xt;if(Lt){Vt&&se&&e.texStorage2D(n.TEXTURE_CUBE_MAP,me,Et,te.width,te.height);for(let ut=0;ut<6;ut++){Xt=rt[ut].mipmaps;for(let U=0;U<Xt.length;U++){const gt=Xt[U];w.format!==mn?zt!==null?Vt?e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,0,0,gt.width,gt.height,zt,gt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,Et,gt.width,gt.height,0,gt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Vt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,0,0,gt.width,gt.height,zt,Ct,gt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,Et,gt.width,gt.height,0,zt,Ct,gt.data)}}}else{Xt=w.mipmaps,Vt&&se&&(Xt.length>0&&me++,e.texStorage2D(n.TEXTURE_CUBE_MAP,me,Et,rt[0].width,rt[0].height));for(let ut=0;ut<6;ut++)if(Ht){Vt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,rt[ut].width,rt[ut].height,zt,Ct,rt[ut].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Et,rt[ut].width,rt[ut].height,0,zt,Ct,rt[ut].data);for(let U=0;U<Xt.length;U++){const _t=Xt[U].image[ut].image;Vt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,0,0,_t.width,_t.height,zt,Ct,_t.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,Et,_t.width,_t.height,0,zt,Ct,_t.data)}}else{Vt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,zt,Ct,rt[ut]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Et,zt,Ct,rt[ut]);for(let U=0;U<Xt.length;U++){const gt=Xt[U];Vt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,0,0,zt,Ct,gt.image[ut]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,Et,zt,Ct,gt.image[ut])}}}y(w,$t)&&x(n.TEXTURE_CUBE_MAP),it.__version=et.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function st(R,w,O,nt,et,it){const Rt=r.convert(O.format,O.colorSpace),mt=r.convert(O.type),bt=M(O.internalFormat,Rt,mt,O.colorSpace);if(!i.get(w).__hasExternalTextures){const Ht=Math.max(1,w.width>>it),rt=Math.max(1,w.height>>it);et===n.TEXTURE_3D||et===n.TEXTURE_2D_ARRAY?e.texImage3D(et,it,bt,Ht,rt,w.depth,0,Rt,mt,null):e.texImage2D(et,it,bt,Ht,rt,0,Rt,mt,null)}e.bindFramebuffer(n.FRAMEBUFFER,R),Y(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,nt,et,i.get(O).__webglTexture,0,ct(w)):(et===n.TEXTURE_2D||et>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,nt,et,i.get(O).__webglTexture,it),e.bindFramebuffer(n.FRAMEBUFFER,null)}function dt(R,w,O){if(n.bindRenderbuffer(n.RENDERBUFFER,R),w.depthBuffer&&!w.stencilBuffer){let nt=a===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(O||Y(w)){const et=w.depthTexture;et&&et.isDepthTexture&&(et.type===Gn?nt=n.DEPTH_COMPONENT32F:et.type===Hn&&(nt=n.DEPTH_COMPONENT24));const it=ct(w);Y(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,it,nt,w.width,w.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,it,nt,w.width,w.height)}else n.renderbufferStorage(n.RENDERBUFFER,nt,w.width,w.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,R)}else if(w.depthBuffer&&w.stencilBuffer){const nt=ct(w);O&&Y(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,nt,n.DEPTH24_STENCIL8,w.width,w.height):Y(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,nt,n.DEPTH24_STENCIL8,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,R)}else{const nt=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let et=0;et<nt.length;et++){const it=nt[et],Rt=r.convert(it.format,it.colorSpace),mt=r.convert(it.type),bt=M(it.internalFormat,Rt,mt,it.colorSpace),Lt=ct(w);O&&Y(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Lt,bt,w.width,w.height):Y(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Lt,bt,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,bt,w.width,w.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Tt(R,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(w.depthTexture).__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),B(w.depthTexture,0);const nt=i.get(w.depthTexture).__webglTexture,et=ct(w);if(w.depthTexture.format===ai)Y(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0,et):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0);else if(w.depthTexture.format===Yi)Y(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0,et):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function xt(R){const w=i.get(R),O=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!w.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Tt(w.__webglFramebuffer,R)}else if(O){w.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)e.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[nt]),w.__webglDepthbuffer[nt]=n.createRenderbuffer(),dt(w.__webglDepthbuffer[nt],R,!1)}else e.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=n.createRenderbuffer(),dt(w.__webglDepthbuffer,R,!1);e.bindFramebuffer(n.FRAMEBUFFER,null)}function vt(R,w,O){const nt=i.get(R);w!==void 0&&st(nt.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),O!==void 0&&xt(R)}function D(R){const w=R.texture,O=i.get(R),nt=i.get(w);R.addEventListener("dispose",L),R.isWebGLMultipleRenderTargets!==!0&&(nt.__webglTexture===void 0&&(nt.__webglTexture=n.createTexture()),nt.__version=w.version,o.memory.textures++);const et=R.isWebGLCubeRenderTarget===!0,it=R.isWebGLMultipleRenderTargets===!0,Rt=g(R)||a;if(et){O.__webglFramebuffer=[];for(let mt=0;mt<6;mt++)if(a&&w.mipmaps&&w.mipmaps.length>0){O.__webglFramebuffer[mt]=[];for(let bt=0;bt<w.mipmaps.length;bt++)O.__webglFramebuffer[mt][bt]=n.createFramebuffer()}else O.__webglFramebuffer[mt]=n.createFramebuffer()}else{if(a&&w.mipmaps&&w.mipmaps.length>0){O.__webglFramebuffer=[];for(let mt=0;mt<w.mipmaps.length;mt++)O.__webglFramebuffer[mt]=n.createFramebuffer()}else O.__webglFramebuffer=n.createFramebuffer();if(it)if(s.drawBuffers){const mt=R.texture;for(let bt=0,Lt=mt.length;bt<Lt;bt++){const Ht=i.get(mt[bt]);Ht.__webglTexture===void 0&&(Ht.__webglTexture=n.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&R.samples>0&&Y(R)===!1){const mt=it?w:[w];O.__webglMultisampledFramebuffer=n.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let bt=0;bt<mt.length;bt++){const Lt=mt[bt];O.__webglColorRenderbuffer[bt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,O.__webglColorRenderbuffer[bt]);const Ht=r.convert(Lt.format,Lt.colorSpace),rt=r.convert(Lt.type),te=M(Lt.internalFormat,Ht,rt,Lt.colorSpace,R.isXRRenderTarget===!0),$t=ct(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,$t,te,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+bt,n.RENDERBUFFER,O.__webglColorRenderbuffer[bt])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=n.createRenderbuffer(),dt(O.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(et){e.bindTexture(n.TEXTURE_CUBE_MAP,nt.__webglTexture),X(n.TEXTURE_CUBE_MAP,w,Rt);for(let mt=0;mt<6;mt++)if(a&&w.mipmaps&&w.mipmaps.length>0)for(let bt=0;bt<w.mipmaps.length;bt++)st(O.__webglFramebuffer[mt][bt],R,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+mt,bt);else st(O.__webglFramebuffer[mt],R,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0);y(w,Rt)&&x(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(it){const mt=R.texture;for(let bt=0,Lt=mt.length;bt<Lt;bt++){const Ht=mt[bt],rt=i.get(Ht);e.bindTexture(n.TEXTURE_2D,rt.__webglTexture),X(n.TEXTURE_2D,Ht,Rt),st(O.__webglFramebuffer,R,Ht,n.COLOR_ATTACHMENT0+bt,n.TEXTURE_2D,0),y(Ht,Rt)&&x(n.TEXTURE_2D)}e.unbindTexture()}else{let mt=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(a?mt=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(mt,nt.__webglTexture),X(mt,w,Rt),a&&w.mipmaps&&w.mipmaps.length>0)for(let bt=0;bt<w.mipmaps.length;bt++)st(O.__webglFramebuffer[bt],R,w,n.COLOR_ATTACHMENT0,mt,bt);else st(O.__webglFramebuffer,R,w,n.COLOR_ATTACHMENT0,mt,0);y(w,Rt)&&x(mt),e.unbindTexture()}R.depthBuffer&&xt(R)}function ot(R){const w=g(R)||a,O=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let nt=0,et=O.length;nt<et;nt++){const it=O[nt];if(y(it,w)){const Rt=R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,mt=i.get(it).__webglTexture;e.bindTexture(Rt,mt),x(Rt),e.unbindTexture()}}}function $(R){if(a&&R.samples>0&&Y(R)===!1){const w=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],O=R.width,nt=R.height;let et=n.COLOR_BUFFER_BIT;const it=[],Rt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,mt=i.get(R),bt=R.isWebGLMultipleRenderTargets===!0;if(bt)for(let Lt=0;Lt<w.length;Lt++)e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let Lt=0;Lt<w.length;Lt++){it.push(n.COLOR_ATTACHMENT0+Lt),R.depthBuffer&&it.push(Rt);const Ht=mt.__ignoreDepthValues!==void 0?mt.__ignoreDepthValues:!1;if(Ht===!1&&(R.depthBuffer&&(et|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&(et|=n.STENCIL_BUFFER_BIT)),bt&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,mt.__webglColorRenderbuffer[Lt]),Ht===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[Rt]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[Rt])),bt){const rt=i.get(w[Lt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,rt,0)}n.blitFramebuffer(0,0,O,nt,0,0,O,nt,et,n.NEAREST),l&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,it)}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),bt)for(let Lt=0;Lt<w.length;Lt++){e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.RENDERBUFFER,mt.__webglColorRenderbuffer[Lt]);const Ht=i.get(w[Lt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,mt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Lt,n.TEXTURE_2D,Ht,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}}function ct(R){return Math.min(s.maxSamples,R.samples)}function Y(R){const w=i.get(R);return a&&R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function At(R){const w=o.render.frame;h.get(R)!==w&&(h.set(R,w),R.update())}function ht(R,w){const O=R.colorSpace,nt=R.format,et=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===Bo||O!==Dn&&O!==ln&&(oe.getTransfer(O)===de?a===!1?t.has("EXT_sRGB")===!0&&nt===mn?(R.format=Bo,R.minFilter=on,R.generateMipmaps=!1):w=hh.sRGBToLinear(w):(nt!==mn||et!==kn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),w}this.allocateTextureUnit=C,this.resetTextureUnits=q,this.setTexture2D=B,this.setTexture2DArray=j,this.setTexture3D=H,this.setTextureCube=k,this.rebindTextures=vt,this.setupRenderTarget=D,this.updateRenderTargetMipmap=ot,this.updateMultisampleRenderTarget=$,this.setupDepthRenderbuffer=xt,this.setupFrameBufferTexture=st,this.useMultisampledRTT=Y}function r_(n,t,e){const i=e.isWebGL2;function s(r,o=ln){let a;const c=oe.getTransfer(o);if(r===kn)return n.UNSIGNED_BYTE;if(r===th)return n.UNSIGNED_SHORT_4_4_4_4;if(r===eh)return n.UNSIGNED_SHORT_5_5_5_1;if(r===Au)return n.BYTE;if(r===Ru)return n.SHORT;if(r===Qo)return n.UNSIGNED_SHORT;if(r===Ql)return n.INT;if(r===Hn)return n.UNSIGNED_INT;if(r===Gn)return n.FLOAT;if(r===_s)return i?n.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===Pu)return n.ALPHA;if(r===mn)return n.RGBA;if(r===Cu)return n.LUMINANCE;if(r===Lu)return n.LUMINANCE_ALPHA;if(r===ai)return n.DEPTH_COMPONENT;if(r===Yi)return n.DEPTH_STENCIL;if(r===Bo)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===Du)return n.RED;if(r===nh)return n.RED_INTEGER;if(r===Iu)return n.RG;if(r===ih)return n.RG_INTEGER;if(r===sh)return n.RGBA_INTEGER;if(r===Hr||r===Gr||r===Vr||r===Wr)if(c===de)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===Hr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Gr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Vr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Wr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===Hr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Gr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Vr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Wr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Da||r===Ia||r===Ua||r===Na)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===Da)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Ia)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Ua)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Na)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===rh)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Oa||r===Fa)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Oa)return c===de?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Fa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===za||r===Ba||r===Ha||r===Ga||r===Va||r===Wa||r===ka||r===Xa||r===qa||r===Za||r===Ya||r===$a||r===ja||r===Ka)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(r===za)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Ba)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Ha)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Ga)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Va)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Wa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===ka)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Xa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===qa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Za)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Ya)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===$a)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===ja)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Ka)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===kr||r===Ja||r===Qa)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(r===kr)return c===de?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Ja)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Qa)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Uu||r===tc||r===ec||r===nc)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(r===kr)return a.COMPRESSED_RED_RGTC1_EXT;if(r===tc)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===ec)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===nc)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===oi?i?n.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class o_ extends cn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class at extends De{constructor(){super(),this.isGroup=!0,this.type="Group"}}const a_={type:"move"};class po{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new at,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new at,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new v,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new v),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new at,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new v,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new v),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,i),p=this._getHandJoint(l,_);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],f=h.position.distanceTo(d.position),u=.02,m=.005;l.inputState.pinching&&f>u+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=u-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(a_)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new at;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class c_ extends Qi{constructor(t,e){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,f=null,u=null,m=null;const _=e.getContextAttributes();let g=null,p=null;const y=[],x=[],M=new J;let E=null;const b=new cn;b.layers.enable(1),b.viewport=new ue;const T=new cn;T.layers.enable(2),T.viewport=new ue;const L=[b,T],S=new o_;S.layers.enable(1),S.layers.enable(2);let A=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(X){let tt=y[X];return tt===void 0&&(tt=new po,y[X]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(X){let tt=y[X];return tt===void 0&&(tt=new po,y[X]=tt),tt.getGripSpace()},this.getHand=function(X){let tt=y[X];return tt===void 0&&(tt=new po,y[X]=tt),tt.getHandSpace()};function z(X){const tt=x.indexOf(X.inputSource);if(tt===-1)return;const pt=y[tt];pt!==void 0&&(pt.update(X.inputSource,X.frame,l||o),pt.dispatchEvent({type:X.type,data:X.inputSource}))}function q(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",q),s.removeEventListener("inputsourceschange",C);for(let X=0;X<y.length;X++){const tt=x[X];tt!==null&&(x[X]=null,y[X].disconnect(tt))}A=null,I=null,t.setRenderTarget(g),u=null,f=null,d=null,s=null,p=null,lt.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(M.width,M.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(X){r=X,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(X){a=X,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(X){l=X},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return d},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(X){if(s=X,s!==null){if(g=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",q),s.addEventListener("inputsourceschange",C),_.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(M),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const tt={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,tt),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),p=new di(u.framebufferWidth,u.framebufferHeight,{format:mn,type:kn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil})}else{let tt=null,pt=null,wt=null;_.depth&&(wt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=_.stencil?Yi:ai,pt=_.stencil?oi:Hn);const st={colorFormat:e.RGBA8,depthFormat:wt,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(st),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),p=new di(f.textureWidth,f.textureHeight,{format:mn,type:kn,depthTexture:new yh(f.textureWidth,f.textureHeight,pt,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0});const dt=t.properties.get(p);dt.__ignoreDepthValues=f.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),lt.setContext(s),lt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function C(X){for(let tt=0;tt<X.removed.length;tt++){const pt=X.removed[tt],wt=x.indexOf(pt);wt>=0&&(x[wt]=null,y[wt].disconnect(pt))}for(let tt=0;tt<X.added.length;tt++){const pt=X.added[tt];let wt=x.indexOf(pt);if(wt===-1){for(let dt=0;dt<y.length;dt++)if(dt>=x.length){x.push(pt),wt=dt;break}else if(x[dt]===null){x[dt]=pt,wt=dt;break}if(wt===-1)break}const st=y[wt];st&&st.connect(pt)}}const N=new v,B=new v;function j(X,tt,pt){N.setFromMatrixPosition(tt.matrixWorld),B.setFromMatrixPosition(pt.matrixWorld);const wt=N.distanceTo(B),st=tt.projectionMatrix.elements,dt=pt.projectionMatrix.elements,Tt=st[14]/(st[10]-1),xt=st[14]/(st[10]+1),vt=(st[9]+1)/st[5],D=(st[9]-1)/st[5],ot=(st[8]-1)/st[0],$=(dt[8]+1)/dt[0],ct=Tt*ot,Y=Tt*$,At=wt/(-ot+$),ht=At*-ot;tt.matrixWorld.decompose(X.position,X.quaternion,X.scale),X.translateX(ht),X.translateZ(At),X.matrixWorld.compose(X.position,X.quaternion,X.scale),X.matrixWorldInverse.copy(X.matrixWorld).invert();const R=Tt+At,w=xt+At,O=ct-ht,nt=Y+(wt-ht),et=vt*xt/w*R,it=D*xt/w*R;X.projectionMatrix.makePerspective(O,nt,et,it,R,w),X.projectionMatrixInverse.copy(X.projectionMatrix).invert()}function H(X,tt){tt===null?X.matrixWorld.copy(X.matrix):X.matrixWorld.multiplyMatrices(tt.matrixWorld,X.matrix),X.matrixWorldInverse.copy(X.matrixWorld).invert()}this.updateCamera=function(X){if(s===null)return;S.near=T.near=b.near=X.near,S.far=T.far=b.far=X.far,(A!==S.near||I!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),A=S.near,I=S.far);const tt=X.parent,pt=S.cameras;H(S,tt);for(let wt=0;wt<pt.length;wt++)H(pt[wt],tt);pt.length===2?j(S,b,T):S.projectionMatrix.copy(b.projectionMatrix),k(X,S,tt)};function k(X,tt,pt){pt===null?X.matrix.copy(tt.matrixWorld):(X.matrix.copy(pt.matrixWorld),X.matrix.invert(),X.matrix.multiply(tt.matrixWorld)),X.matrix.decompose(X.position,X.quaternion,X.scale),X.updateMatrixWorld(!0),X.projectionMatrix.copy(tt.projectionMatrix),X.projectionMatrixInverse.copy(tt.projectionMatrixInverse),X.isPerspectiveCamera&&(X.fov=xs*2*Math.atan(1/X.projectionMatrix.elements[5]),X.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&u===null))return c},this.setFoveation=function(X){c=X,f!==null&&(f.fixedFoveation=X),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=X)};let K=null;function Q(X,tt){if(h=tt.getViewerPose(l||o),m=tt,h!==null){const pt=h.views;u!==null&&(t.setRenderTargetFramebuffer(p,u.framebuffer),t.setRenderTarget(p));let wt=!1;pt.length!==S.cameras.length&&(S.cameras.length=0,wt=!0);for(let st=0;st<pt.length;st++){const dt=pt[st];let Tt=null;if(u!==null)Tt=u.getViewport(dt);else{const vt=d.getViewSubImage(f,dt);Tt=vt.viewport,st===0&&(t.setRenderTargetTextures(p,vt.colorTexture,f.ignoreDepthValues?void 0:vt.depthStencilTexture),t.setRenderTarget(p))}let xt=L[st];xt===void 0&&(xt=new cn,xt.layers.enable(st),xt.viewport=new ue,L[st]=xt),xt.matrix.fromArray(dt.transform.matrix),xt.matrix.decompose(xt.position,xt.quaternion,xt.scale),xt.projectionMatrix.fromArray(dt.projectionMatrix),xt.projectionMatrixInverse.copy(xt.projectionMatrix).invert(),xt.viewport.set(Tt.x,Tt.y,Tt.width,Tt.height),st===0&&(S.matrix.copy(xt.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),wt===!0&&S.cameras.push(xt)}}for(let pt=0;pt<y.length;pt++){const wt=x[pt],st=y[pt];wt!==null&&st!==void 0&&st.update(wt,tt,l||o)}K&&K(X,tt),tt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:tt}),m=null}const lt=new vh;lt.setAnimationLoop(Q),this.setAnimationLoop=function(X){K=X},this.dispose=function(){}}}function l_(n,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function i(g,p){p.color.getRGB(g.fogColor.value,gh(n)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,y,x,M){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),d(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p)):p.isMeshStandardMaterial?(r(g,p),f(g,p),p.isMeshPhysicalMaterial&&u(g,p,M)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),_(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,y,x):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===qe&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===qe&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const y=t.get(p).envMap;if(y&&(g.envMap.value=y,g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap){g.lightMap.value=p.lightMap;const x=n._useLegacyLights===!0?Math.PI:1;g.lightMapIntensity.value=p.lightMapIntensity*x,e(p.lightMap,g.lightMapTransform)}p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,y,x){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*y,g.scale.value=x*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function d(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),t.get(p).envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function u(g,p,y){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===qe&&g.clearcoatNormalScale.value.negate())),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function _(g,p){const y=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function h_(n,t,e,i){let s={},r={},o=[];const a=e.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(y,x){const M=x.program;i.uniformBlockBinding(y,M)}function l(y,x){let M=s[y.id];M===void 0&&(m(y),M=h(y),s[y.id]=M,y.addEventListener("dispose",g));const E=x.program;i.updateUBOMapping(y,E);const b=t.render.frame;r[y.id]!==b&&(f(y),r[y.id]=b)}function h(y){const x=d();y.__bindingPointIndex=x;const M=n.createBuffer(),E=y.__size,b=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,E,b),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,M),M}function d(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){const x=s[y.id],M=y.uniforms,E=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let b=0,T=M.length;b<T;b++){const L=Array.isArray(M[b])?M[b]:[M[b]];for(let S=0,A=L.length;S<A;S++){const I=L[S];if(u(I,b,S,E)===!0){const z=I.__offset,q=Array.isArray(I.value)?I.value:[I.value];let C=0;for(let N=0;N<q.length;N++){const B=q[N],j=_(B);typeof B=="number"||typeof B=="boolean"?(I.__data[0]=B,n.bufferSubData(n.UNIFORM_BUFFER,z+C,I.__data)):B.isMatrix3?(I.__data[0]=B.elements[0],I.__data[1]=B.elements[1],I.__data[2]=B.elements[2],I.__data[3]=0,I.__data[4]=B.elements[3],I.__data[5]=B.elements[4],I.__data[6]=B.elements[5],I.__data[7]=0,I.__data[8]=B.elements[6],I.__data[9]=B.elements[7],I.__data[10]=B.elements[8],I.__data[11]=0):(B.toArray(I.__data,C),C+=j.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,z,I.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(y,x,M,E){const b=y.value,T=x+"_"+M;if(E[T]===void 0)return typeof b=="number"||typeof b=="boolean"?E[T]=b:E[T]=b.clone(),!0;{const L=E[T];if(typeof b=="number"||typeof b=="boolean"){if(L!==b)return E[T]=b,!0}else if(L.equals(b)===!1)return L.copy(b),!0}return!1}function m(y){const x=y.uniforms;let M=0;const E=16;for(let T=0,L=x.length;T<L;T++){const S=Array.isArray(x[T])?x[T]:[x[T]];for(let A=0,I=S.length;A<I;A++){const z=S[A],q=Array.isArray(z.value)?z.value:[z.value];for(let C=0,N=q.length;C<N;C++){const B=q[C],j=_(B),H=M%E;H!==0&&E-H<j.boundary&&(M+=E-H),z.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=M,M+=j.storage}}}const b=M%E;return b>0&&(M+=E-b),y.__size=M,y.__cache={},this}function _(y){const x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=48,x.storage=48):y.isMatrix4?(x.boundary=64,x.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),x}function g(y){const x=y.target;x.removeEventListener("dispose",g);const M=o.indexOf(x.__bindingPointIndex);o.splice(M,1),n.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(const y in s)n.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}class d_{constructor(t={}){const{canvas:e=of(),context:i=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1}=t;this.isWebGLRenderer=!0;let f;i!==null?f=i.getContextAttributes().alpha:f=o;const u=new Uint32Array(4),m=new Int32Array(4);let _=null,g=null;const p=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ce,this._useLegacyLights=!1,this.toneMapping=Wn,this.toneMappingExposure=1;const x=this;let M=!1,E=0,b=0,T=null,L=-1,S=null;const A=new ue,I=new ue;let z=null;const q=new Kt(0);let C=0,N=e.width,B=e.height,j=1,H=null,k=null;const K=new ue(0,0,N,B),Q=new ue(0,0,N,B);let lt=!1;const X=new sa;let tt=!1,pt=!1,wt=null;const st=new he,dt=new J,Tt=new v,xt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function vt(){return T===null?j:1}let D=i;function ot(P,F){for(let V=0;V<P.length;V++){const W=P[V],G=e.getContext(W,F);if(G!==null)return G}return null}try{const P={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Jo}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",U,!1),e.addEventListener("webglcontextcreationerror",gt,!1),D===null){const F=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&F.shift(),D=ot(F,P),D===null)throw ot(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&D instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),D.getShaderPrecisionFormat===void 0&&(D.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let $,ct,Y,At,ht,R,w,O,nt,et,it,Rt,mt,bt,Lt,Ht,rt,te,$t,zt,Ct,Et,Vt,se;function me(){$=new M0(D),ct=new p0(D,$,t),$.init(ct),Et=new r_(D,$,ct),Y=new i_(D,$,ct),At=new b0(D),ht=new Wg,R=new s_(D,$,Y,ht,ct,Et,At),w=new g0(x),O=new v0(x),nt=new Lf(D,ct),Vt=new u0(D,$,nt,ct),et=new y0(D,nt,At,Vt),it=new A0(D,et,nt,At),$t=new T0(D,ct,R),Ht=new m0(ht),Rt=new Vg(x,w,O,$,ct,Vt,Ht),mt=new l_(x,ht),bt=new Xg,Lt=new Kg($,ct),te=new d0(x,w,O,Y,it,f,c),rt=new n_(x,it,ct),se=new h_(D,At,ct,Y),zt=new f0(D,$,At,ct),Ct=new S0(D,$,At,ct),At.programs=Rt.programs,x.capabilities=ct,x.extensions=$,x.properties=ht,x.renderLists=bt,x.shadowMap=rt,x.state=Y,x.info=At}me();const Xt=new c_(x,D);this.xr=Xt,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const P=$.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=$.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(P){P!==void 0&&(j=P,this.setSize(N,B,!1))},this.getSize=function(P){return P.set(N,B)},this.setSize=function(P,F,V=!0){if(Xt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=P,B=F,e.width=Math.floor(P*j),e.height=Math.floor(F*j),V===!0&&(e.style.width=P+"px",e.style.height=F+"px"),this.setViewport(0,0,P,F)},this.getDrawingBufferSize=function(P){return P.set(N*j,B*j).floor()},this.setDrawingBufferSize=function(P,F,V){N=P,B=F,j=V,e.width=Math.floor(P*V),e.height=Math.floor(F*V),this.setViewport(0,0,P,F)},this.getCurrentViewport=function(P){return P.copy(A)},this.getViewport=function(P){return P.copy(K)},this.setViewport=function(P,F,V,W){P.isVector4?K.set(P.x,P.y,P.z,P.w):K.set(P,F,V,W),Y.viewport(A.copy(K).multiplyScalar(j).floor())},this.getScissor=function(P){return P.copy(Q)},this.setScissor=function(P,F,V,W){P.isVector4?Q.set(P.x,P.y,P.z,P.w):Q.set(P,F,V,W),Y.scissor(I.copy(Q).multiplyScalar(j).floor())},this.getScissorTest=function(){return lt},this.setScissorTest=function(P){Y.setScissorTest(lt=P)},this.setOpaqueSort=function(P){H=P},this.setTransparentSort=function(P){k=P},this.getClearColor=function(P){return P.copy(te.getClearColor())},this.setClearColor=function(){te.setClearColor.apply(te,arguments)},this.getClearAlpha=function(){return te.getClearAlpha()},this.setClearAlpha=function(){te.setClearAlpha.apply(te,arguments)},this.clear=function(P=!0,F=!0,V=!0){let W=0;if(P){let G=!1;if(T!==null){const St=T.texture.format;G=St===sh||St===ih||St===nh}if(G){const St=T.texture.type,Pt=St===kn||St===Hn||St===Qo||St===oi||St===th||St===eh,It=te.getClearColor(),Ot=te.getClearAlpha(),kt=It.r,Bt=It.g,Gt=It.b;Pt?(u[0]=kt,u[1]=Bt,u[2]=Gt,u[3]=Ot,D.clearBufferuiv(D.COLOR,0,u)):(m[0]=kt,m[1]=Bt,m[2]=Gt,m[3]=Ot,D.clearBufferiv(D.COLOR,0,m))}else W|=D.COLOR_BUFFER_BIT}F&&(W|=D.DEPTH_BUFFER_BIT),V&&(W|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",U,!1),e.removeEventListener("webglcontextcreationerror",gt,!1),bt.dispose(),Lt.dispose(),ht.dispose(),w.dispose(),O.dispose(),it.dispose(),Vt.dispose(),se.dispose(),Rt.dispose(),Xt.dispose(),Xt.removeEventListener("sessionstart",Ge),Xt.removeEventListener("sessionend",le),wt&&(wt.dispose(),wt=null),Ve.stop()};function ut(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function U(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;const P=At.autoReset,F=rt.enabled,V=rt.autoUpdate,W=rt.needsUpdate,G=rt.type;me(),At.autoReset=P,rt.enabled=F,rt.autoUpdate=V,rt.needsUpdate=W,rt.type=G}function gt(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function _t(P){const F=P.target;F.removeEventListener("dispose",_t),Ut(F)}function Ut(P){Dt(P),ht.remove(P)}function Dt(P){const F=ht.get(P).programs;F!==void 0&&(F.forEach(function(V){Rt.releaseProgram(V)}),P.isShaderMaterial&&Rt.releaseShaderCache(P))}this.renderBufferDirect=function(P,F,V,W,G,St){F===null&&(F=xt);const Pt=G.isMesh&&G.matrixWorld.determinant()<0,It=Kh(P,F,V,W,G);Y.setMaterial(W,Pt);let Ot=V.index,kt=1;if(W.wireframe===!0){if(Ot=et.getWireframeAttribute(V),Ot===void 0)return;kt=2}const Bt=V.drawRange,Gt=V.attributes.position;let _e=Bt.start*kt,je=(Bt.start+Bt.count)*kt;St!==null&&(_e=Math.max(_e,St.start*kt),je=Math.min(je,(St.start+St.count)*kt)),Ot!==null?(_e=Math.max(_e,0),je=Math.min(je,Ot.count)):Gt!=null&&(_e=Math.max(_e,0),je=Math.min(je,Gt.count));const Ae=je-_e;if(Ae<0||Ae===1/0)return;Vt.setup(G,W,It,V,Ot);let wn,fe=zt;if(Ot!==null&&(wn=nt.get(Ot),fe=Ct,fe.setIndex(wn)),G.isMesh)W.wireframe===!0?(Y.setLineWidth(W.wireframeLinewidth*vt()),fe.setMode(D.LINES)):fe.setMode(D.TRIANGLES);else if(G.isLine){let qt=W.linewidth;qt===void 0&&(qt=1),Y.setLineWidth(qt*vt()),G.isLineSegments?fe.setMode(D.LINES):G.isLineLoop?fe.setMode(D.LINE_LOOP):fe.setMode(D.LINE_STRIP)}else G.isPoints?fe.setMode(D.POINTS):G.isSprite&&fe.setMode(D.TRIANGLES);if(G.isBatchedMesh)fe.renderMultiDraw(G._multiDrawStarts,G._multiDrawCounts,G._multiDrawCount);else if(G.isInstancedMesh)fe.renderInstances(_e,Ae,G.count);else if(V.isInstancedBufferGeometry){const qt=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,Ir=Math.min(V.instanceCount,qt);fe.renderInstances(_e,Ae,Ir)}else fe.render(_e,Ae)};function ae(P,F,V){P.transparent===!0&&P.side===Ie&&P.forceSinglePass===!1?(P.side=qe,P.needsUpdate=!0,Es(P,F,V),P.side=qn,P.needsUpdate=!0,Es(P,F,V),P.side=Ie):Es(P,F,V)}this.compile=function(P,F,V=null){V===null&&(V=P),g=Lt.get(V),g.init(),y.push(g),V.traverseVisible(function(G){G.isLight&&G.layers.test(F.layers)&&(g.pushLight(G),G.castShadow&&g.pushShadow(G))}),P!==V&&P.traverseVisible(function(G){G.isLight&&G.layers.test(F.layers)&&(g.pushLight(G),G.castShadow&&g.pushShadow(G))}),g.setupLights(x._useLegacyLights);const W=new Set;return P.traverse(function(G){const St=G.material;if(St)if(Array.isArray(St))for(let Pt=0;Pt<St.length;Pt++){const It=St[Pt];ae(It,V,G),W.add(It)}else ae(St,V,G),W.add(St)}),y.pop(),g=null,W},this.compileAsync=function(P,F,V=null){const W=this.compile(P,F,V);return new Promise(G=>{function St(){if(W.forEach(function(Pt){ht.get(Pt).currentProgram.isReady()&&W.delete(Pt)}),W.size===0){G(P);return}setTimeout(St,10)}$.get("KHR_parallel_shader_compile")!==null?St():setTimeout(St,10)})};let ce=null;function Te(P){ce&&ce(P)}function Ge(){Ve.stop()}function le(){Ve.start()}const Ve=new vh;Ve.setAnimationLoop(Te),typeof self<"u"&&Ve.setContext(self),this.setAnimationLoop=function(P){ce=P,Xt.setAnimationLoop(P),P===null?Ve.stop():Ve.start()},Xt.addEventListener("sessionstart",Ge),Xt.addEventListener("sessionend",le),this.render=function(P,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),Xt.enabled===!0&&Xt.isPresenting===!0&&(Xt.cameraAutoUpdate===!0&&Xt.updateCamera(F),F=Xt.getCamera()),P.isScene===!0&&P.onBeforeRender(x,P,F,T),g=Lt.get(P,y.length),g.init(),y.push(g),st.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),X.setFromProjectionMatrix(st),pt=this.localClippingEnabled,tt=Ht.init(this.clippingPlanes,pt),_=bt.get(P,p.length),_.init(),p.push(_),Mn(P,F,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(H,k),this.info.render.frame++,tt===!0&&Ht.beginShadows();const V=g.state.shadowsArray;if(rt.render(V,P,F),tt===!0&&Ht.endShadows(),this.info.autoReset===!0&&this.info.reset(),te.render(_,P),g.setupLights(x._useLegacyLights),F.isArrayCamera){const W=F.cameras;for(let G=0,St=W.length;G<St;G++){const Pt=W[G];xa(_,P,Pt,Pt.viewport)}}else xa(_,P,F);T!==null&&(R.updateMultisampleRenderTarget(T),R.updateRenderTargetMipmap(T)),P.isScene===!0&&P.onAfterRender(x,P,F),Vt.resetDefaultState(),L=-1,S=null,y.pop(),y.length>0?g=y[y.length-1]:g=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function Mn(P,F,V,W){if(P.visible===!1)return;if(P.layers.test(F.layers)){if(P.isGroup)V=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(F);else if(P.isLight)g.pushLight(P),P.castShadow&&g.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||X.intersectsSprite(P)){W&&Tt.setFromMatrixPosition(P.matrixWorld).applyMatrix4(st);const Pt=it.update(P),It=P.material;It.visible&&_.push(P,Pt,It,V,Tt.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||X.intersectsObject(P))){const Pt=it.update(P),It=P.material;if(W&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Tt.copy(P.boundingSphere.center)):(Pt.boundingSphere===null&&Pt.computeBoundingSphere(),Tt.copy(Pt.boundingSphere.center)),Tt.applyMatrix4(P.matrixWorld).applyMatrix4(st)),Array.isArray(It)){const Ot=Pt.groups;for(let kt=0,Bt=Ot.length;kt<Bt;kt++){const Gt=Ot[kt],_e=It[Gt.materialIndex];_e&&_e.visible&&_.push(P,Pt,_e,V,Tt.z,Gt)}}else It.visible&&_.push(P,Pt,It,V,Tt.z,null)}}const St=P.children;for(let Pt=0,It=St.length;Pt<It;Pt++)Mn(St[Pt],F,V,W)}function xa(P,F,V,W){const G=P.opaque,St=P.transmissive,Pt=P.transparent;g.setupLightsView(V),tt===!0&&Ht.setGlobalState(x.clippingPlanes,V),St.length>0&&jh(G,St,F,V),W&&Y.viewport(A.copy(W)),G.length>0&&ws(G,F,V),St.length>0&&ws(St,F,V),Pt.length>0&&ws(Pt,F,V),Y.buffers.depth.setTest(!0),Y.buffers.depth.setMask(!0),Y.buffers.color.setMask(!0),Y.setPolygonOffset(!1)}function jh(P,F,V,W){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;const St=ct.isWebGL2;wt===null&&(wt=new di(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")?_s:kn,minFilter:gs,samples:St?4:0})),x.getDrawingBufferSize(dt),St?wt.setSize(dt.x,dt.y):wt.setSize(pr(dt.x),pr(dt.y));const Pt=x.getRenderTarget();x.setRenderTarget(wt),x.getClearColor(q),C=x.getClearAlpha(),C<1&&x.setClearColor(16777215,.5),x.clear();const It=x.toneMapping;x.toneMapping=Wn,ws(P,V,W),R.updateMultisampleRenderTarget(wt),R.updateRenderTargetMipmap(wt);let Ot=!1;for(let kt=0,Bt=F.length;kt<Bt;kt++){const Gt=F[kt],_e=Gt.object,je=Gt.geometry,Ae=Gt.material,wn=Gt.group;if(Ae.side===Ie&&_e.layers.test(W.layers)){const fe=Ae.side;Ae.side=qe,Ae.needsUpdate=!0,va(_e,V,W,je,Ae,wn),Ae.side=fe,Ae.needsUpdate=!0,Ot=!0}}Ot===!0&&(R.updateMultisampleRenderTarget(wt),R.updateRenderTargetMipmap(wt)),x.setRenderTarget(Pt),x.setClearColor(q,C),x.toneMapping=It}function ws(P,F,V){const W=F.isScene===!0?F.overrideMaterial:null;for(let G=0,St=P.length;G<St;G++){const Pt=P[G],It=Pt.object,Ot=Pt.geometry,kt=W===null?Pt.material:W,Bt=Pt.group;It.layers.test(V.layers)&&va(It,F,V,Ot,kt,Bt)}}function va(P,F,V,W,G,St){P.onBeforeRender(x,F,V,W,G,St),P.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),G.onBeforeRender(x,F,V,W,P,St),G.transparent===!0&&G.side===Ie&&G.forceSinglePass===!1?(G.side=qe,G.needsUpdate=!0,x.renderBufferDirect(V,F,W,G,P,St),G.side=qn,G.needsUpdate=!0,x.renderBufferDirect(V,F,W,G,P,St),G.side=Ie):x.renderBufferDirect(V,F,W,G,P,St),P.onAfterRender(x,F,V,W,G,St)}function Es(P,F,V){F.isScene!==!0&&(F=xt);const W=ht.get(P),G=g.state.lights,St=g.state.shadowsArray,Pt=G.state.version,It=Rt.getParameters(P,G.state,St,F,V),Ot=Rt.getProgramCacheKey(It);let kt=W.programs;W.environment=P.isMeshStandardMaterial?F.environment:null,W.fog=F.fog,W.envMap=(P.isMeshStandardMaterial?O:w).get(P.envMap||W.environment),kt===void 0&&(P.addEventListener("dispose",_t),kt=new Map,W.programs=kt);let Bt=kt.get(Ot);if(Bt!==void 0){if(W.currentProgram===Bt&&W.lightsStateVersion===Pt)return ya(P,It),Bt}else It.uniforms=Rt.getUniforms(P),P.onBuild(V,It,x),P.onBeforeCompile(It,x),Bt=Rt.acquireProgram(It,Ot),kt.set(Ot,Bt),W.uniforms=It.uniforms;const Gt=W.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Gt.clippingPlanes=Ht.uniform),ya(P,It),W.needsLights=Qh(P),W.lightsStateVersion=Pt,W.needsLights&&(Gt.ambientLightColor.value=G.state.ambient,Gt.lightProbe.value=G.state.probe,Gt.directionalLights.value=G.state.directional,Gt.directionalLightShadows.value=G.state.directionalShadow,Gt.spotLights.value=G.state.spot,Gt.spotLightShadows.value=G.state.spotShadow,Gt.rectAreaLights.value=G.state.rectArea,Gt.ltc_1.value=G.state.rectAreaLTC1,Gt.ltc_2.value=G.state.rectAreaLTC2,Gt.pointLights.value=G.state.point,Gt.pointLightShadows.value=G.state.pointShadow,Gt.hemisphereLights.value=G.state.hemi,Gt.directionalShadowMap.value=G.state.directionalShadowMap,Gt.directionalShadowMatrix.value=G.state.directionalShadowMatrix,Gt.spotShadowMap.value=G.state.spotShadowMap,Gt.spotLightMatrix.value=G.state.spotLightMatrix,Gt.spotLightMap.value=G.state.spotLightMap,Gt.pointShadowMap.value=G.state.pointShadowMap,Gt.pointShadowMatrix.value=G.state.pointShadowMatrix),W.currentProgram=Bt,W.uniformsList=null,Bt}function Ma(P){if(P.uniformsList===null){const F=P.currentProgram.getUniforms();P.uniformsList=sr.seqWithValue(F.seq,P.uniforms)}return P.uniformsList}function ya(P,F){const V=ht.get(P);V.outputColorSpace=F.outputColorSpace,V.batching=F.batching,V.instancing=F.instancing,V.instancingColor=F.instancingColor,V.skinning=F.skinning,V.morphTargets=F.morphTargets,V.morphNormals=F.morphNormals,V.morphColors=F.morphColors,V.morphTargetsCount=F.morphTargetsCount,V.numClippingPlanes=F.numClippingPlanes,V.numIntersection=F.numClipIntersection,V.vertexAlphas=F.vertexAlphas,V.vertexTangents=F.vertexTangents,V.toneMapping=F.toneMapping}function Kh(P,F,V,W,G){F.isScene!==!0&&(F=xt),R.resetTextureUnits();const St=F.fog,Pt=W.isMeshStandardMaterial?F.environment:null,It=T===null?x.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:Dn,Ot=(W.isMeshStandardMaterial?O:w).get(W.envMap||Pt),kt=W.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,Bt=!!V.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Gt=!!V.morphAttributes.position,_e=!!V.morphAttributes.normal,je=!!V.morphAttributes.color;let Ae=Wn;W.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Ae=x.toneMapping);const wn=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,fe=wn!==void 0?wn.length:0,qt=ht.get(W),Ir=g.state.lights;if(tt===!0&&(pt===!0||P!==S)){const nn=P===S&&W.id===L;Ht.setState(W,P,nn)}let ge=!1;W.version===qt.__version?(qt.needsLights&&qt.lightsStateVersion!==Ir.state.version||qt.outputColorSpace!==It||G.isBatchedMesh&&qt.batching===!1||!G.isBatchedMesh&&qt.batching===!0||G.isInstancedMesh&&qt.instancing===!1||!G.isInstancedMesh&&qt.instancing===!0||G.isSkinnedMesh&&qt.skinning===!1||!G.isSkinnedMesh&&qt.skinning===!0||G.isInstancedMesh&&qt.instancingColor===!0&&G.instanceColor===null||G.isInstancedMesh&&qt.instancingColor===!1&&G.instanceColor!==null||qt.envMap!==Ot||W.fog===!0&&qt.fog!==St||qt.numClippingPlanes!==void 0&&(qt.numClippingPlanes!==Ht.numPlanes||qt.numIntersection!==Ht.numIntersection)||qt.vertexAlphas!==kt||qt.vertexTangents!==Bt||qt.morphTargets!==Gt||qt.morphNormals!==_e||qt.morphColors!==je||qt.toneMapping!==Ae||ct.isWebGL2===!0&&qt.morphTargetsCount!==fe)&&(ge=!0):(ge=!0,qt.__version=W.version);let jn=qt.currentProgram;ge===!0&&(jn=Es(W,F,G));let Sa=!1,ns=!1,Ur=!1;const Ne=jn.getUniforms(),Kn=qt.uniforms;if(Y.useProgram(jn.program)&&(Sa=!0,ns=!0,Ur=!0),W.id!==L&&(L=W.id,ns=!0),Sa||S!==P){Ne.setValue(D,"projectionMatrix",P.projectionMatrix),Ne.setValue(D,"viewMatrix",P.matrixWorldInverse);const nn=Ne.map.cameraPosition;nn!==void 0&&nn.setValue(D,Tt.setFromMatrixPosition(P.matrixWorld)),ct.logarithmicDepthBuffer&&Ne.setValue(D,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Ne.setValue(D,"isOrthographic",P.isOrthographicCamera===!0),S!==P&&(S=P,ns=!0,Ur=!0)}if(G.isSkinnedMesh){Ne.setOptional(D,G,"bindMatrix"),Ne.setOptional(D,G,"bindMatrixInverse");const nn=G.skeleton;nn&&(ct.floatVertexTextures?(nn.boneTexture===null&&nn.computeBoneTexture(),Ne.setValue(D,"boneTexture",nn.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}G.isBatchedMesh&&(Ne.setOptional(D,G,"batchingTexture"),Ne.setValue(D,"batchingTexture",G._matricesTexture,R));const Nr=V.morphAttributes;if((Nr.position!==void 0||Nr.normal!==void 0||Nr.color!==void 0&&ct.isWebGL2===!0)&&$t.update(G,V,jn),(ns||qt.receiveShadow!==G.receiveShadow)&&(qt.receiveShadow=G.receiveShadow,Ne.setValue(D,"receiveShadow",G.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(Kn.envMap.value=Ot,Kn.flipEnvMap.value=Ot.isCubeTexture&&Ot.isRenderTargetTexture===!1?-1:1),ns&&(Ne.setValue(D,"toneMappingExposure",x.toneMappingExposure),qt.needsLights&&Jh(Kn,Ur),St&&W.fog===!0&&mt.refreshFogUniforms(Kn,St),mt.refreshMaterialUniforms(Kn,W,j,B,wt),sr.upload(D,Ma(qt),Kn,R)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(sr.upload(D,Ma(qt),Kn,R),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Ne.setValue(D,"center",G.center),Ne.setValue(D,"modelViewMatrix",G.modelViewMatrix),Ne.setValue(D,"normalMatrix",G.normalMatrix),Ne.setValue(D,"modelMatrix",G.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){const nn=W.uniformsGroups;for(let Or=0,td=nn.length;Or<td;Or++)if(ct.isWebGL2){const ba=nn[Or];se.update(ba,jn),se.bind(ba,jn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return jn}function Jh(P,F){P.ambientLightColor.needsUpdate=F,P.lightProbe.needsUpdate=F,P.directionalLights.needsUpdate=F,P.directionalLightShadows.needsUpdate=F,P.pointLights.needsUpdate=F,P.pointLightShadows.needsUpdate=F,P.spotLights.needsUpdate=F,P.spotLightShadows.needsUpdate=F,P.rectAreaLights.needsUpdate=F,P.hemisphereLights.needsUpdate=F}function Qh(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(P,F,V){ht.get(P.texture).__webglTexture=F,ht.get(P.depthTexture).__webglTexture=V;const W=ht.get(P);W.__hasExternalTextures=!0,W.__hasExternalTextures&&(W.__autoAllocateDepthBuffer=V===void 0,W.__autoAllocateDepthBuffer||$.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(P,F){const V=ht.get(P);V.__webglFramebuffer=F,V.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(P,F=0,V=0){T=P,E=F,b=V;let W=!0,G=null,St=!1,Pt=!1;if(P){const Ot=ht.get(P);Ot.__useDefaultFramebuffer!==void 0?(Y.bindFramebuffer(D.FRAMEBUFFER,null),W=!1):Ot.__webglFramebuffer===void 0?R.setupRenderTarget(P):Ot.__hasExternalTextures&&R.rebindTextures(P,ht.get(P.texture).__webglTexture,ht.get(P.depthTexture).__webglTexture);const kt=P.texture;(kt.isData3DTexture||kt.isDataArrayTexture||kt.isCompressedArrayTexture)&&(Pt=!0);const Bt=ht.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Bt[F])?G=Bt[F][V]:G=Bt[F],St=!0):ct.isWebGL2&&P.samples>0&&R.useMultisampledRTT(P)===!1?G=ht.get(P).__webglMultisampledFramebuffer:Array.isArray(Bt)?G=Bt[V]:G=Bt,A.copy(P.viewport),I.copy(P.scissor),z=P.scissorTest}else A.copy(K).multiplyScalar(j).floor(),I.copy(Q).multiplyScalar(j).floor(),z=lt;if(Y.bindFramebuffer(D.FRAMEBUFFER,G)&&ct.drawBuffers&&W&&Y.drawBuffers(P,G),Y.viewport(A),Y.scissor(I),Y.setScissorTest(z),St){const Ot=ht.get(P.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+F,Ot.__webglTexture,V)}else if(Pt){const Ot=ht.get(P.texture),kt=F||0;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ot.__webglTexture,V||0,kt)}L=-1},this.readRenderTargetPixels=function(P,F,V,W,G,St,Pt){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let It=ht.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Pt!==void 0&&(It=It[Pt]),It){Y.bindFramebuffer(D.FRAMEBUFFER,It);try{const Ot=P.texture,kt=Ot.format,Bt=Ot.type;if(kt!==mn&&Et.convert(kt)!==D.getParameter(D.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Gt=Bt===_s&&($.has("EXT_color_buffer_half_float")||ct.isWebGL2&&$.has("EXT_color_buffer_float"));if(Bt!==kn&&Et.convert(Bt)!==D.getParameter(D.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Bt===Gn&&(ct.isWebGL2||$.has("OES_texture_float")||$.has("WEBGL_color_buffer_float")))&&!Gt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=P.width-W&&V>=0&&V<=P.height-G&&D.readPixels(F,V,W,G,Et.convert(kt),Et.convert(Bt),St)}finally{const Ot=T!==null?ht.get(T).__webglFramebuffer:null;Y.bindFramebuffer(D.FRAMEBUFFER,Ot)}}},this.copyFramebufferToTexture=function(P,F,V=0){const W=Math.pow(2,-V),G=Math.floor(F.image.width*W),St=Math.floor(F.image.height*W);R.setTexture2D(F,0),D.copyTexSubImage2D(D.TEXTURE_2D,V,0,0,P.x,P.y,G,St),Y.unbindTexture()},this.copyTextureToTexture=function(P,F,V,W=0){const G=F.image.width,St=F.image.height,Pt=Et.convert(V.format),It=Et.convert(V.type);R.setTexture2D(V,0),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,V.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,V.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,V.unpackAlignment),F.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,W,P.x,P.y,G,St,Pt,It,F.image.data):F.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,W,P.x,P.y,F.mipmaps[0].width,F.mipmaps[0].height,Pt,F.mipmaps[0].data):D.texSubImage2D(D.TEXTURE_2D,W,P.x,P.y,Pt,It,F.image),W===0&&V.generateMipmaps&&D.generateMipmap(D.TEXTURE_2D),Y.unbindTexture()},this.copyTextureToTexture3D=function(P,F,V,W,G=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const St=P.max.x-P.min.x+1,Pt=P.max.y-P.min.y+1,It=P.max.z-P.min.z+1,Ot=Et.convert(W.format),kt=Et.convert(W.type);let Bt;if(W.isData3DTexture)R.setTexture3D(W,0),Bt=D.TEXTURE_3D;else if(W.isDataArrayTexture||W.isCompressedArrayTexture)R.setTexture2DArray(W,0),Bt=D.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,W.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,W.unpackAlignment);const Gt=D.getParameter(D.UNPACK_ROW_LENGTH),_e=D.getParameter(D.UNPACK_IMAGE_HEIGHT),je=D.getParameter(D.UNPACK_SKIP_PIXELS),Ae=D.getParameter(D.UNPACK_SKIP_ROWS),wn=D.getParameter(D.UNPACK_SKIP_IMAGES),fe=V.isCompressedTexture?V.mipmaps[G]:V.image;D.pixelStorei(D.UNPACK_ROW_LENGTH,fe.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,fe.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,P.min.x),D.pixelStorei(D.UNPACK_SKIP_ROWS,P.min.y),D.pixelStorei(D.UNPACK_SKIP_IMAGES,P.min.z),V.isDataTexture||V.isData3DTexture?D.texSubImage3D(Bt,G,F.x,F.y,F.z,St,Pt,It,Ot,kt,fe.data):V.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),D.compressedTexSubImage3D(Bt,G,F.x,F.y,F.z,St,Pt,It,Ot,fe.data)):D.texSubImage3D(Bt,G,F.x,F.y,F.z,St,Pt,It,Ot,kt,fe),D.pixelStorei(D.UNPACK_ROW_LENGTH,Gt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,_e),D.pixelStorei(D.UNPACK_SKIP_PIXELS,je),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ae),D.pixelStorei(D.UNPACK_SKIP_IMAGES,wn),G===0&&W.generateMipmaps&&D.generateMipmap(Bt),Y.unbindTexture()},this.initTexture=function(P){P.isCubeTexture?R.setTextureCube(P,0):P.isData3DTexture?R.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?R.setTexture2DArray(P,0):R.setTexture2D(P,0),Y.unbindTexture()},this.resetState=function(){E=0,b=0,T=null,Y.reset(),Vt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ln}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===ta?"display-p3":"srgb",e.unpackColorSpace=oe.workingColorSpace===br?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ce?ci:oh}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===ci?Ce:Dn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class u_ extends d_{}u_.prototype.isWebGL1Renderer=!0;class hy extends De{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class Xc extends _n{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ni=new he,qc=new he,Ys=[],Zc=new In,f_=new he,cs=new Mt,ls=new ts;class p_ extends Mt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Xc(new Float32Array(i*16),16),this.instanceColor=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,f_)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new In),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ni),Zc.copy(t.boundingBox).applyMatrix4(Ni),this.boundingBox.union(Zc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ts),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ni),ls.copy(t.boundingSphere).applyMatrix4(Ni),this.boundingSphere.union(ls)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){const i=this.matrixWorld,s=this.count;if(cs.geometry=this.geometry,cs.material=this.material,cs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ls.copy(this.boundingSphere),ls.applyMatrix4(i),t.ray.intersectsSphere(ls)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ni),qc.multiplyMatrices(i,Ni),cs.matrixWorld=qc,cs.raycast(t,Ys);for(let o=0,a=Ys.length;o<a;o++){const c=Ys[o];c.instanceId=r,c.object=this,e.push(c)}Ys.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Xc(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class Ah extends Yn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Kt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Yc=new v,$c=new v,jc=new he,mo=new na,$s=new ts;class m_ extends De{constructor(t=new Ue,e=new Ah){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let s=1,r=e.count;s<r;s++)Yc.fromBufferAttribute(e,s-1),$c.fromBufferAttribute(e,s),i[s]=i[s-1],i[s]+=Yc.distanceTo($c);t.setAttribute("lineDistance",new Qt(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),$s.copy(i.boundingSphere),$s.applyMatrix4(s),$s.radius+=r,t.ray.intersectsSphere($s)===!1)return;jc.copy(s).invert(),mo.copy(t.ray).applyMatrix4(jc);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=new v,h=new v,d=new v,f=new v,u=this.isLineSegments?2:1,m=i.index,g=i.attributes.position;if(m!==null){const p=Math.max(0,o.start),y=Math.min(m.count,o.start+o.count);for(let x=p,M=y-1;x<M;x+=u){const E=m.getX(x),b=m.getX(x+1);if(l.fromBufferAttribute(g,E),h.fromBufferAttribute(g,b),mo.distanceSqToSegment(l,h,f,d)>c)continue;f.applyMatrix4(this.matrixWorld);const L=t.ray.origin.distanceTo(f);L<t.near||L>t.far||e.push({distance:L,point:d.clone().applyMatrix4(this.matrixWorld),index:x,face:null,faceIndex:null,object:this})}}else{const p=Math.max(0,o.start),y=Math.min(g.count,o.start+o.count);for(let x=p,M=y-1;x<M;x+=u){if(l.fromBufferAttribute(g,x),h.fromBufferAttribute(g,x+1),mo.distanceSqToSegment(l,h,f,d)>c)continue;f.applyMatrix4(this.matrixWorld);const b=t.ray.origin.distanceTo(f);b<t.near||b>t.far||e.push({distance:b,point:d.clone().applyMatrix4(this.matrixWorld),index:x,face:null,faceIndex:null,object:this})}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}const Kc=new v,Jc=new v;class g_ extends m_{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let s=0,r=e.count;s<r;s+=2)Kc.fromBufferAttribute(e,s),Jc.fromBufferAttribute(e,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Kc.distanceTo(Jc);t.setAttribute("lineDistance",new Qt(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class dy extends ze{constructor(t,e,i,s,r,o,a,c,l,h,d,f){super(null,o,a,c,l,h,s,r,d,f),this.isCompressedTexture=!0,this.image={width:e,height:i},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}}class __ extends ze{constructor(t,e,i,s,r,o,a,c,l){super(t,e,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class bn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const i=this.getLengths();let s=0;const r=i.length;let o;e?o=e:o=t*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const h=i[s],f=i[s+1]-h,u=(o-h)/f;return(s+u)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new J:new v);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){const i=new v,s=[],r=[],o=[],a=new v,c=new he;for(let u=0;u<=t;u++){const m=u/t;s[u]=this.getTangentAt(m,new v)}r[0]=new v,o[0]=new v;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),d=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,i.set(1,0,0)),d<=l&&(l=d,i.set(0,1,0)),f<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let u=1;u<=t;u++){if(r[u]=r[u-1].clone(),o[u]=o[u-1].clone(),a.crossVectors(s[u-1],s[u]),a.length()>Number.EPSILON){a.normalize();const m=Math.acos(Me(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(c.makeRotationAxis(a,m))}o[u].crossVectors(s[u],r[u])}if(e===!0){let u=Math.acos(Me(r[0].dot(r[t]),-1,1));u/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(u=-u);for(let m=1;m<=t;m++)r[m].applyMatrix4(c.makeRotationAxis(s[m],u*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class oa extends bn{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e){const i=e||new J,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),f=c-this.aX,u=l-this.aY;c=f*h-u*d+this.aX,l=f*d+u*h+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class x_ extends oa{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function aa(){let n=0,t=0,e=0,i=0;function s(r,o,a,c){n=r,t=a,e=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,d){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,u=(a-o)/h-(c-o)/(h+d)+(c-a)/d;f*=h,u*=h,s(o,a,f,u)},calc:function(r){const o=r*r,a=o*r;return n+t*r+e*o+i*a}}}const js=new v,go=new aa,_o=new aa,xo=new aa;class v_ extends bn{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new v){const i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(js.subVectors(s[0],s[1]).add(s[0]),l=js);const d=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(js.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=js),this.curveType==="centripetal"||this.curveType==="chordal"){const u=this.curveType==="chordal"?.5:.25;let m=Math.pow(l.distanceToSquared(d),u),_=Math.pow(d.distanceToSquared(f),u),g=Math.pow(f.distanceToSquared(h),u);_<1e-4&&(_=1),m<1e-4&&(m=_),g<1e-4&&(g=_),go.initNonuniformCatmullRom(l.x,d.x,f.x,h.x,m,_,g),_o.initNonuniformCatmullRom(l.y,d.y,f.y,h.y,m,_,g),xo.initNonuniformCatmullRom(l.z,d.z,f.z,h.z,m,_,g)}else this.curveType==="catmullrom"&&(go.initCatmullRom(l.x,d.x,f.x,h.x,this.tension),_o.initCatmullRom(l.y,d.y,f.y,h.y,this.tension),xo.initCatmullRom(l.z,d.z,f.z,h.z,this.tension));return i.set(go.calc(c),_o.calc(c),xo.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new v().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Qc(n,t,e,i,s){const r=(i-t)*.5,o=(s-e)*.5,a=n*n,c=n*a;return(2*e-2*i+r+o)*c+(-3*e+3*i-2*r-o)*a+r*n+e}function M_(n,t){const e=1-n;return e*e*t}function y_(n,t){return 2*(1-n)*n*t}function S_(n,t){return n*n*t}function ps(n,t,e,i){return M_(n,t)+y_(n,e)+S_(n,i)}function b_(n,t){const e=1-n;return e*e*e*t}function w_(n,t){const e=1-n;return 3*e*e*n*t}function E_(n,t){return 3*(1-n)*n*n*t}function T_(n,t){return n*n*n*t}function ms(n,t,e,i,s){return b_(n,t)+w_(n,e)+E_(n,i)+T_(n,s)}class Rh extends bn{constructor(t=new J,e=new J,i=new J,s=new J){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new J){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(ms(t,s.x,r.x,o.x,a.x),ms(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class A_ extends bn{constructor(t=new v,e=new v,i=new v,s=new v){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new v){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(ms(t,s.x,r.x,o.x,a.x),ms(t,s.y,r.y,o.y,a.y),ms(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Ph extends bn{constructor(t=new J,e=new J){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new J){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new J){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class R_ extends bn{constructor(t=new v,e=new v){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new v){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new v){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Ch extends bn{constructor(t=new J,e=new J,i=new J){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new J){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(ps(t,s.x,r.x,o.x),ps(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class P_ extends bn{constructor(t=new v,e=new v,i=new v){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new v){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(ps(t,s.x,r.x,o.x),ps(t,s.y,r.y,o.y),ps(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Lh extends bn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new J){const i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],d=s[o>s.length-3?s.length-1:o+2];return i.set(Qc(a,c.x,l.x,h.x,d.x),Qc(a,c.y,l.y,h.y,d.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new J().fromArray(s))}return this}}var Vo=Object.freeze({__proto__:null,ArcCurve:x_,CatmullRomCurve3:v_,CubicBezierCurve:Rh,CubicBezierCurve3:A_,EllipseCurve:oa,LineCurve:Ph,LineCurve3:R_,QuadraticBezierCurve:Ch,QuadraticBezierCurve3:P_,SplineCurve:Lh});class C_ extends bn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Vo[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(new Vo[s.type]().fromJSON(s))}return this}}class Zn extends C_{constructor(t){super(),this.type="Path",this.currentPoint=new J,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new Ph(this.currentPoint.clone(),new J(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){const r=new Ch(this.currentPoint.clone(),new J(t,e),new J(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,o){const a=new Rh(this.currentPoint.clone(),new J(t,e),new J(i,s),new J(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new Lh(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,i,s,r,o),this}absarc(t,e,i,s,r,o){return this.absellipse(t,e,i,i,s,r,o),this}ellipse(t,e,i,s,r,o,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,i,s,r,o,a,c),this}absellipse(t,e,i,s,r,o,a,c){const l=new oa(t,e,i,s,r,o,a,c);if(this.curves.length>0){const d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class $n extends Ue{constructor(t=[new J(0,-.5),new J(.5,0),new J(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=Me(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],h=1/e,d=new v,f=new J,u=new v,m=new v,_=new v;let g=0,p=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,u.x=p*1,u.y=-g,u.z=p*0,_.copy(u),u.normalize(),c.push(u.x,u.y,u.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:g=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,u.x=p*1,u.y=-g,u.z=p*0,m.copy(u),u.x+=_.x,u.y+=_.y,u.z+=_.z,u.normalize(),c.push(u.x,u.y,u.z),_.copy(m)}for(let y=0;y<=e;y++){const x=i+y*h*s,M=Math.sin(x),E=Math.cos(x);for(let b=0;b<=t.length-1;b++){d.x=t[b].x*M,d.y=t[b].y,d.z=t[b].x*E,o.push(d.x,d.y,d.z),f.x=y/e,f.y=b/(t.length-1),a.push(f.x,f.y);const T=c[3*b+0]*M,L=c[3*b+1],S=c[3*b+0]*E;l.push(T,L,S)}}for(let y=0;y<e;y++)for(let x=0;x<t.length-1;x++){const M=x+y*t.length,E=M,b=M+t.length,T=M+t.length+1,L=M+1;r.push(E,b,L),r.push(T,L,b)}this.setIndex(r),this.setAttribute("position",new Qt(o,3)),this.setAttribute("uv",new Qt(a,2)),this.setAttribute("normal",new Qt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $n(t.points,t.segments,t.phiStart,t.phiLength)}}class Tr extends Ue{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new v,h=new J;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let d=0,f=3;d<=e;d++,f+=3){const u=i+d/e*s;l.x=t*Math.cos(u),l.y=t*Math.sin(u),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,c.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new Qt(o,3)),this.setAttribute("normal",new Qt(a,3)),this.setAttribute("uv",new Qt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Tr(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Se extends Ue{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],f=[],u=[];let m=0;const _=[],g=i/2;let p=0;y(),o===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new Qt(d,3)),this.setAttribute("normal",new Qt(f,3)),this.setAttribute("uv",new Qt(u,2));function y(){const M=new v,E=new v;let b=0;const T=(e-t)/i;for(let L=0;L<=r;L++){const S=[],A=L/r,I=A*(e-t)+t;for(let z=0;z<=s;z++){const q=z/s,C=q*c+a,N=Math.sin(C),B=Math.cos(C);E.x=I*N,E.y=-A*i+g,E.z=I*B,d.push(E.x,E.y,E.z),M.set(N,T,B).normalize(),f.push(M.x,M.y,M.z),u.push(q,1-A),S.push(m++)}_.push(S)}for(let L=0;L<s;L++)for(let S=0;S<r;S++){const A=_[S][L],I=_[S+1][L],z=_[S+1][L+1],q=_[S][L+1];h.push(A,I,q),h.push(I,z,q),b+=6}l.addGroup(p,b,0),p+=b}function x(M){const E=m,b=new J,T=new v;let L=0;const S=M===!0?t:e,A=M===!0?1:-1;for(let z=1;z<=s;z++)d.push(0,g*A,0),f.push(0,A,0),u.push(.5,.5),m++;const I=m;for(let z=0;z<=s;z++){const C=z/s*c+a,N=Math.cos(C),B=Math.sin(C);T.x=S*B,T.y=g*A,T.z=S*N,d.push(T.x,T.y,T.z),f.push(0,A,0),b.x=N*.5+.5,b.y=B*.5*A+.5,u.push(b.x,b.y),m++}for(let z=0;z<s;z++){const q=E+z,C=I+z;M===!0?h.push(C,C+1,q):h.push(C+1,C,q),L+=3}l.addGroup(p,L,M===!0?1:2),p+=L}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Se(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const Ks=new v,Js=new v,vo=new v,Qs=new an;class L_ extends Ue{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const s=Math.pow(10,4),r=Math.cos(ki*e),o=t.getIndex(),a=t.getAttribute("position"),c=o?o.count:a.count,l=[0,0,0],h=["a","b","c"],d=new Array(3),f={},u=[];for(let m=0;m<c;m+=3){o?(l[0]=o.getX(m),l[1]=o.getX(m+1),l[2]=o.getX(m+2)):(l[0]=m,l[1]=m+1,l[2]=m+2);const{a:_,b:g,c:p}=Qs;if(_.fromBufferAttribute(a,l[0]),g.fromBufferAttribute(a,l[1]),p.fromBufferAttribute(a,l[2]),Qs.getNormal(vo),d[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,d[1]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,d[2]=`${Math.round(p.x*s)},${Math.round(p.y*s)},${Math.round(p.z*s)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let y=0;y<3;y++){const x=(y+1)%3,M=d[y],E=d[x],b=Qs[h[y]],T=Qs[h[x]],L=`${M}_${E}`,S=`${E}_${M}`;S in f&&f[S]?(vo.dot(f[S].normal)<=r&&(u.push(b.x,b.y,b.z),u.push(T.x,T.y,T.z)),f[S]=null):L in f||(f[L]={index0:l[y],index1:l[x],normal:vo.clone()})}}for(const m in f)if(f[m]){const{index0:_,index1:g}=f[m];Ks.fromBufferAttribute(a,_),Js.fromBufferAttribute(a,g),u.push(Ks.x,Ks.y,Ks.z),u.push(Js.x,Js.y,Js.z)}this.setAttribute("position",new Qt(u,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Ze extends Zn{constructor(t){super(t),this.uuid=gi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(new Zn().fromJSON(s))}return this}}const D_={triangulate:function(n,t,e=2){const i=t&&t.length,s=i?t[0]*e:n.length;let r=Dh(n,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l,h,d,f,u;if(i&&(r=F_(n,t,r,e)),n.length>80*e){a=l=n[0],c=h=n[1];for(let m=e;m<s;m+=e)d=n[m],f=n[m+1],d<a&&(a=d),f<c&&(c=f),d>l&&(l=d),f>h&&(h=f);u=Math.max(l-a,h-c),u=u!==0?32767/u:0}return vs(r,o,e,a,c,u,0),o}};function Dh(n,t,e,i,s){let r,o;if(s===Y_(n,t,e,i)>0)for(r=t;r<e;r+=i)o=tl(r,n[r],n[r+1],o);else for(r=e-i;r>=t;r-=i)o=tl(r,n[r],n[r+1],o);return o&&Ar(o,o.next)&&(ys(o),o=o.next),o}function fi(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Ar(e,e.next)||pe(e.prev,e,e.next)===0)){if(ys(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function vs(n,t,e,i,s,r,o){if(!n)return;!o&&r&&V_(n,i,s,r);let a=n,c,l;for(;n.prev!==n.next;){if(c=n.prev,l=n.next,r?U_(n,i,s,r):I_(n)){t.push(c.i/e|0),t.push(n.i/e|0),t.push(l.i/e|0),ys(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=N_(fi(n),t,e),vs(n,t,e,i,s,r,2)):o===2&&O_(n,t,e,i,s,r):vs(fi(n),t,e,i,s,r,1);break}}}function I_(n){const t=n.prev,e=n,i=n.next;if(pe(t,e,i)>=0)return!1;const s=t.x,r=e.x,o=i.x,a=t.y,c=e.y,l=i.y,h=s<r?s<o?s:o:r<o?r:o,d=a<c?a<l?a:l:c<l?c:l,f=s>r?s>o?s:o:r>o?r:o,u=a>c?a>l?a:l:c>l?c:l;let m=i.next;for(;m!==t;){if(m.x>=h&&m.x<=f&&m.y>=d&&m.y<=u&&Gi(s,a,r,c,o,l,m.x,m.y)&&pe(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function U_(n,t,e,i){const s=n.prev,r=n,o=n.next;if(pe(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,h=s.y,d=r.y,f=o.y,u=a<c?a<l?a:l:c<l?c:l,m=h<d?h<f?h:f:d<f?d:f,_=a>c?a>l?a:l:c>l?c:l,g=h>d?h>f?h:f:d>f?d:f,p=Wo(u,m,t,e,i),y=Wo(_,g,t,e,i);let x=n.prevZ,M=n.nextZ;for(;x&&x.z>=p&&M&&M.z<=y;){if(x.x>=u&&x.x<=_&&x.y>=m&&x.y<=g&&x!==s&&x!==o&&Gi(a,h,c,d,l,f,x.x,x.y)&&pe(x.prev,x,x.next)>=0||(x=x.prevZ,M.x>=u&&M.x<=_&&M.y>=m&&M.y<=g&&M!==s&&M!==o&&Gi(a,h,c,d,l,f,M.x,M.y)&&pe(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;x&&x.z>=p;){if(x.x>=u&&x.x<=_&&x.y>=m&&x.y<=g&&x!==s&&x!==o&&Gi(a,h,c,d,l,f,x.x,x.y)&&pe(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;M&&M.z<=y;){if(M.x>=u&&M.x<=_&&M.y>=m&&M.y<=g&&M!==s&&M!==o&&Gi(a,h,c,d,l,f,M.x,M.y)&&pe(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function N_(n,t,e){let i=n;do{const s=i.prev,r=i.next.next;!Ar(s,r)&&Ih(s,i,i.next,r)&&Ms(s,r)&&Ms(r,s)&&(t.push(s.i/e|0),t.push(i.i/e|0),t.push(r.i/e|0),ys(i),ys(i.next),i=n=r),i=i.next}while(i!==n);return fi(i)}function O_(n,t,e,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&X_(o,a)){let c=Uh(o,a);o=fi(o,o.next),c=fi(c,c.next),vs(o,t,e,i,s,r,0),vs(c,t,e,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function F_(n,t,e,i){const s=[];let r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*i,c=r<o-1?t[r+1]*i:n.length,l=Dh(n,a,c,i,!1),l===l.next&&(l.steiner=!0),s.push(k_(l));for(s.sort(z_),r=0;r<s.length;r++)e=B_(s[r],e);return e}function z_(n,t){return n.x-t.x}function B_(n,t){const e=H_(n,t);if(!e)return t;const i=Uh(e,n);return fi(i,i.next),fi(e,e.next)}function H_(n,t){let e=t,i=-1/0,s;const r=n.x,o=n.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){const f=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>i&&(i=f,s=e.x<e.next.x?e:e.next,f===r))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,c=s.x,l=s.y;let h=1/0,d;e=s;do r>=e.x&&e.x>=c&&r!==e.x&&Gi(o<l?r:i,o,c,l,o<l?i:r,o,e.x,e.y)&&(d=Math.abs(o-e.y)/(r-e.x),Ms(e,n)&&(d<h||d===h&&(e.x>s.x||e.x===s.x&&G_(s,e)))&&(s=e,h=d)),e=e.next;while(e!==a);return s}function G_(n,t){return pe(n.prev,n,t.prev)<0&&pe(t.next,n,n.next)<0}function V_(n,t,e,i){let s=n;do s.z===0&&(s.z=Wo(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,W_(s)}function W_(n){let t,e,i,s,r,o,a,c,l=1;do{for(e=n,n=null,r=null,o=0;e;){for(o++,i=e,a=0,t=0;t<l&&(a++,i=i.nextZ,!!i);t++);for(c=l;a>0||c>0&&i;)a!==0&&(c===0||!i||e.z<=i.z)?(s=e,e=e.nextZ,a--):(s=i,i=i.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;e=i}r.nextZ=null,l*=2}while(o>1);return n}function Wo(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function k_(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Gi(n,t,e,i,s,r,o,a){return(s-o)*(t-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(i-a)}function X_(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!q_(n,t)&&(Ms(n,t)&&Ms(t,n)&&Z_(n,t)&&(pe(n.prev,n,t.prev)||pe(n,t.prev,t))||Ar(n,t)&&pe(n.prev,n,n.next)>0&&pe(t.prev,t,t.next)>0)}function pe(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Ar(n,t){return n.x===t.x&&n.y===t.y}function Ih(n,t,e,i){const s=er(pe(n,t,e)),r=er(pe(n,t,i)),o=er(pe(e,i,n)),a=er(pe(e,i,t));return!!(s!==r&&o!==a||s===0&&tr(n,e,t)||r===0&&tr(n,i,t)||o===0&&tr(e,n,i)||a===0&&tr(e,t,i))}function tr(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function er(n){return n>0?1:n<0?-1:0}function q_(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Ih(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function Ms(n,t){return pe(n.prev,n,n.next)<0?pe(n,t,n.next)>=0&&pe(n,n.prev,t)>=0:pe(n,t,n.prev)<0||pe(n,n.next,t)<0}function Z_(n,t){let e=n,i=!1;const s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Uh(n,t){const e=new ko(n.i,n.x,n.y),i=new ko(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function tl(n,t,e,i){const s=new ko(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function ys(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function ko(n,t,e){this.i=n,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Y_(n,t,e,i){let s=0;for(let r=t,o=e-i;r<e;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}class Xn{static area(t){const e=t.length;let i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return Xn.area(t)<0}static triangulateShape(t,e){const i=[],s=[],r=[];el(t),nl(i,t);let o=t.length;e.forEach(el);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,nl(i,e[c]);const a=D_.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function el(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function nl(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class He extends Ue{constructor(t=new Ze([new J(.5,.5),new J(-.5,.5),new J(-.5,-.5),new J(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const i=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new Qt(s,3)),this.setAttribute("uv",new Qt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1;let f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,u=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:u-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:$_;let x,M=!1,E,b,T,L;p&&(x=p.getSpacedPoints(h),M=!0,f=!1,E=p.computeFrenetFrames(h,!1),b=new v,T=new v,L=new v),f||(g=0,u=0,m=0,_=0);const S=a.extractPoints(l);let A=S.shape;const I=S.holes;if(!Xn.isClockWise(A)){A=A.reverse();for(let D=0,ot=I.length;D<ot;D++){const $=I[D];Xn.isClockWise($)&&(I[D]=$.reverse())}}const q=Xn.triangulateShape(A,I),C=A;for(let D=0,ot=I.length;D<ot;D++){const $=I[D];A=A.concat($)}function N(D,ot,$){return ot||console.error("THREE.ExtrudeGeometry: vec does not exist"),D.clone().addScaledVector(ot,$)}const B=A.length,j=q.length;function H(D,ot,$){let ct,Y,At;const ht=D.x-ot.x,R=D.y-ot.y,w=$.x-D.x,O=$.y-D.y,nt=ht*ht+R*R,et=ht*O-R*w;if(Math.abs(et)>Number.EPSILON){const it=Math.sqrt(nt),Rt=Math.sqrt(w*w+O*O),mt=ot.x-R/it,bt=ot.y+ht/it,Lt=$.x-O/Rt,Ht=$.y+w/Rt,rt=((Lt-mt)*O-(Ht-bt)*w)/(ht*O-R*w);ct=mt+ht*rt-D.x,Y=bt+R*rt-D.y;const te=ct*ct+Y*Y;if(te<=2)return new J(ct,Y);At=Math.sqrt(te/2)}else{let it=!1;ht>Number.EPSILON?w>Number.EPSILON&&(it=!0):ht<-Number.EPSILON?w<-Number.EPSILON&&(it=!0):Math.sign(R)===Math.sign(O)&&(it=!0),it?(ct=-R,Y=ht,At=Math.sqrt(nt)):(ct=ht,Y=R,At=Math.sqrt(nt/2))}return new J(ct/At,Y/At)}const k=[];for(let D=0,ot=C.length,$=ot-1,ct=D+1;D<ot;D++,$++,ct++)$===ot&&($=0),ct===ot&&(ct=0),k[D]=H(C[D],C[$],C[ct]);const K=[];let Q,lt=k.concat();for(let D=0,ot=I.length;D<ot;D++){const $=I[D];Q=[];for(let ct=0,Y=$.length,At=Y-1,ht=ct+1;ct<Y;ct++,At++,ht++)At===Y&&(At=0),ht===Y&&(ht=0),Q[ct]=H($[ct],$[At],$[ht]);K.push(Q),lt=lt.concat(Q)}for(let D=0;D<g;D++){const ot=D/g,$=u*Math.cos(ot*Math.PI/2),ct=m*Math.sin(ot*Math.PI/2)+_;for(let Y=0,At=C.length;Y<At;Y++){const ht=N(C[Y],k[Y],ct);st(ht.x,ht.y,-$)}for(let Y=0,At=I.length;Y<At;Y++){const ht=I[Y];Q=K[Y];for(let R=0,w=ht.length;R<w;R++){const O=N(ht[R],Q[R],ct);st(O.x,O.y,-$)}}}const X=m+_;for(let D=0;D<B;D++){const ot=f?N(A[D],lt[D],X):A[D];M?(T.copy(E.normals[0]).multiplyScalar(ot.x),b.copy(E.binormals[0]).multiplyScalar(ot.y),L.copy(x[0]).add(T).add(b),st(L.x,L.y,L.z)):st(ot.x,ot.y,0)}for(let D=1;D<=h;D++)for(let ot=0;ot<B;ot++){const $=f?N(A[ot],lt[ot],X):A[ot];M?(T.copy(E.normals[D]).multiplyScalar($.x),b.copy(E.binormals[D]).multiplyScalar($.y),L.copy(x[D]).add(T).add(b),st(L.x,L.y,L.z)):st($.x,$.y,d/h*D)}for(let D=g-1;D>=0;D--){const ot=D/g,$=u*Math.cos(ot*Math.PI/2),ct=m*Math.sin(ot*Math.PI/2)+_;for(let Y=0,At=C.length;Y<At;Y++){const ht=N(C[Y],k[Y],ct);st(ht.x,ht.y,d+$)}for(let Y=0,At=I.length;Y<At;Y++){const ht=I[Y];Q=K[Y];for(let R=0,w=ht.length;R<w;R++){const O=N(ht[R],Q[R],ct);M?st(O.x,O.y+x[h-1].y,x[h-1].x+$):st(O.x,O.y,d+$)}}}tt(),pt();function tt(){const D=s.length/3;if(f){let ot=0,$=B*ot;for(let ct=0;ct<j;ct++){const Y=q[ct];dt(Y[2]+$,Y[1]+$,Y[0]+$)}ot=h+g*2,$=B*ot;for(let ct=0;ct<j;ct++){const Y=q[ct];dt(Y[0]+$,Y[1]+$,Y[2]+$)}}else{for(let ot=0;ot<j;ot++){const $=q[ot];dt($[2],$[1],$[0])}for(let ot=0;ot<j;ot++){const $=q[ot];dt($[0]+B*h,$[1]+B*h,$[2]+B*h)}}i.addGroup(D,s.length/3-D,0)}function pt(){const D=s.length/3;let ot=0;wt(C,ot),ot+=C.length;for(let $=0,ct=I.length;$<ct;$++){const Y=I[$];wt(Y,ot),ot+=Y.length}i.addGroup(D,s.length/3-D,1)}function wt(D,ot){let $=D.length;for(;--$>=0;){const ct=$;let Y=$-1;Y<0&&(Y=D.length-1);for(let At=0,ht=h+g*2;At<ht;At++){const R=B*At,w=B*(At+1),O=ot+ct+R,nt=ot+Y+R,et=ot+Y+w,it=ot+ct+w;Tt(O,nt,et,it)}}}function st(D,ot,$){c.push(D),c.push(ot),c.push($)}function dt(D,ot,$){xt(D),xt(ot),xt($);const ct=s.length/3,Y=y.generateTopUV(i,s,ct-3,ct-2,ct-1);vt(Y[0]),vt(Y[1]),vt(Y[2])}function Tt(D,ot,$,ct){xt(D),xt(ot),xt(ct),xt(ot),xt($),xt(ct);const Y=s.length/3,At=y.generateSideWallUV(i,s,Y-6,Y-3,Y-2,Y-1);vt(At[0]),vt(At[1]),vt(At[3]),vt(At[1]),vt(At[2]),vt(At[3])}function xt(D){s.push(c[D*3+0]),s.push(c[D*3+1]),s.push(c[D*3+2])}function vt(D){r.push(D.x),r.push(D.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return j_(e,i,t)}static fromJSON(t,e){const i=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];i.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Vo[s.type]().fromJSON(s)),new He(i,t.options)}}const $_={generateTopUV:function(n,t,e,i,s){const r=t[e*3],o=t[e*3+1],a=t[i*3],c=t[i*3+1],l=t[s*3],h=t[s*3+1];return[new J(r,o),new J(a,c),new J(l,h)]},generateSideWallUV:function(n,t,e,i,s,r){const o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[i*3],h=t[i*3+1],d=t[i*3+2],f=t[s*3],u=t[s*3+1],m=t[s*3+2],_=t[r*3],g=t[r*3+1],p=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new J(o,1-c),new J(l,1-d),new J(f,1-m),new J(_,1-p)]:[new J(a,1-c),new J(h,1-d),new J(u,1-m),new J(g,1-p)]}};function j_(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class li extends Ue{constructor(t=.5,e=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],h=[];let d=t;const f=(e-t)/s,u=new v,m=new J;for(let _=0;_<=s;_++){for(let g=0;g<=i;g++){const p=r+g/i*o;u.x=d*Math.cos(p),u.y=d*Math.sin(p),c.push(u.x,u.y,u.z),l.push(0,0,1),m.x=(u.x/e+1)/2,m.y=(u.y/e+1)/2,h.push(m.x,m.y)}d+=f}for(let _=0;_<s;_++){const g=_*(i+1);for(let p=0;p<i;p++){const y=p+g,x=y,M=y+i+1,E=y+i+2,b=y+1;a.push(x,M,b),a.push(M,E,b)}}this.setIndex(a),this.setAttribute("position",new Qt(c,3)),this.setAttribute("normal",new Qt(l,3)),this.setAttribute("uv",new Qt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new li(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Rr extends Ue{constructor(t=new Ze([new J(0,.5),new J(-.5,-.5),new J(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(i),this.setAttribute("position",new Qt(s,3)),this.setAttribute("normal",new Qt(r,3)),this.setAttribute("uv",new Qt(o,2));function l(h){const d=s.length/3,f=h.extractPoints(e);let u=f.shape;const m=f.holes;Xn.isClockWise(u)===!1&&(u=u.reverse());for(let g=0,p=m.length;g<p;g++){const y=m[g];Xn.isClockWise(y)===!0&&(m[g]=y.reverse())}const _=Xn.triangulateShape(u,m);for(let g=0,p=m.length;g<p;g++){const y=m[g];u=u.concat(y)}for(let g=0,p=u.length;g<p;g++){const y=u[g];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let g=0,p=_.length;g<p;g++){const y=_[g],x=y[0]+d,M=y[1]+d,E=y[2]+d;i.push(x,M,E),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return K_(e,t)}static fromJSON(t,e){const i=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];i.push(o)}return new Rr(i,t.curveSegments)}}function K_(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}class vn extends Ue{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const h=[],d=new v,f=new v,u=[],m=[],_=[],g=[];for(let p=0;p<=i;p++){const y=[],x=p/i;let M=0;p===0&&o===0?M=.5/e:p===i&&c===Math.PI&&(M=-.5/e);for(let E=0;E<=e;E++){const b=E/e;d.x=-t*Math.cos(s+b*r)*Math.sin(o+x*a),d.y=t*Math.cos(o+x*a),d.z=t*Math.sin(s+b*r)*Math.sin(o+x*a),m.push(d.x,d.y,d.z),f.copy(d).normalize(),_.push(f.x,f.y,f.z),g.push(b+M,1-x),y.push(l++)}h.push(y)}for(let p=0;p<i;p++)for(let y=0;y<e;y++){const x=h[p][y+1],M=h[p][y],E=h[p+1][y],b=h[p+1][y+1];(p!==0||o>0)&&u.push(x,M,b),(p!==i-1||c<Math.PI)&&u.push(M,E,b)}this.setIndex(u),this.setAttribute("position",new Qt(m,3)),this.setAttribute("normal",new Qt(_,3)),this.setAttribute("uv",new Qt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class uy extends Yn{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Kt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class Be extends Yn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Kt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ah,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class rr extends Be{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new J(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Me(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Kt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Kt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Kt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class ca extends De{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Kt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class fy extends ca{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Kt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Mo=new he,il=new v,sl=new v;class Nh{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new J(512,512),this.map=null,this.mapPass=null,this.matrix=new he,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new sa,this._frameExtents=new J(1,1),this._viewportCount=1,this._viewports=[new ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;il.setFromMatrixPosition(t.matrixWorld),e.position.copy(il),sl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(sl),e.updateMatrixWorld(),Mo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Mo),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Mo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const rl=new he,hs=new v,yo=new v;class J_ extends Nh{constructor(){super(new cn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new J(4,2),this._viewportCount=6,this._viewports=[new ue(2,1,1,1),new ue(0,1,1,1),new ue(3,1,1,1),new ue(1,1,1,1),new ue(3,0,1,1),new ue(1,0,1,1)],this._cubeDirections=[new v(1,0,0),new v(-1,0,0),new v(0,0,1),new v(0,0,-1),new v(0,1,0),new v(0,-1,0)],this._cubeUps=[new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,0,1),new v(0,0,-1)]}updateMatrices(t,e=0){const i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),hs.setFromMatrixPosition(t.matrixWorld),i.position.copy(hs),yo.copy(i.position),yo.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(yo),i.updateMatrixWorld(),s.makeTranslation(-hs.x,-hs.y,-hs.z),rl.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(rl)}}class py extends ca{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new J_}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Q_ extends Nh{constructor(){super(new Mh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class my extends ca{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.target=new De,this.shadow=new Q_}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const la="\\[\\]\\.:\\/",tx=new RegExp("["+la+"]","g"),ha="[^"+la+"]",ex="[^"+la.replace("\\.","")+"]",nx=/((?:WC+[\/:])*)/.source.replace("WC",ha),ix=/(WCOD+)?/.source.replace("WCOD",ex),sx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ha),rx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ha),ox=new RegExp("^"+nx+ix+sx+rx+"$"),ax=["material","materials","bones","map"];class cx{constructor(t,e,i){const s=i||re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();const i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){const i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}}class re{constructor(t,e,i){this.path=e,this.parsedPath=i||re.parseTrackName(e),this.node=re.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new re.Composite(t,e,i):new re(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(tx,"")}static parseTrackName(t){const e=ox.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=i.nodeName.substring(s+1);ax.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){const i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){const i=function(r){for(let o=0;o<r.length;o++){const a=r[o];if(a.name===e||a.uuid===e)return a;const c=i(a.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node;const e=this.parsedPath,i=e.objectName,s=e.propertyName;let r=e.propertyIndex;if(t||(t=re.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}const o=t[s];if(o===void 0){const l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}re.Composite=cx;re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};re.prototype.GetterByBindingType=[re.prototype._getValue_direct,re.prototype._getValue_array,re.prototype._getValue_arrayElement,re.prototype._getValue_toArray];re.prototype.SetterByBindingTypeAndVersioning=[[re.prototype._setValue_direct,re.prototype._setValue_direct_setNeedsUpdate,re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[re.prototype._setValue_array,re.prototype._setValue_array_setNeedsUpdate,re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[re.prototype._setValue_arrayElement,re.prototype._setValue_arrayElement_setNeedsUpdate,re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[re.prototype._setValue_fromArray,re.prototype._setValue_fromArray_setNeedsUpdate,re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Oh{constructor(t){this.value=t}clone(){return new Oh(this.value.clone===void 0?this.value:this.value.clone())}}class gy{constructor(t,e,i=0,s=1/0){this.ray=new na(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new ia,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,i=[]){return Xo(t,this,i,e),i.sort(ol),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)Xo(t[s],this,i,e);return i.sort(ol),i}}function ol(n,t){return n.distance-t.distance}function Xo(n,t,e,i){if(n.layers.test(t.layers)&&n.raycast(t,e),i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)Xo(s[r],t,e,!0)}}class _y{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Me(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Jo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Jo);function al(n){return .25+n*.09}function qo(n,t){return`${Math.round(n)},${Math.round(t)}`}const lx=fn,Z=id,nr=Z/lx,da=1.6,ye=-da,Nt=ye-1.1,hx=.3,gr=6,dx=gr+Nt+.9,Ss=8.5;class Zo{constructor(t){ie(this,"width");ie(this,"depth");ie(this,"gridWidth");ie(this,"gridDepth");ie(this,"sizeKey");const e=Gl(t);this.sizeKey=`${t.cols}x${t.rows}:${e.width}x${e.height}`,this.width=e.width,this.depth=e.height,this.gridWidth=t.cols*Z,this.gridDepth=t.rows*Z}x(t){return t*nr-this.gridWidth/2}z(t){return t*nr-this.gridDepth/2}point(t,e,i=0){return new v(this.x(t),i,this.z(e))}toPx(t,e){return{x:(t+this.gridWidth/2)/nr,y:(e+this.gridDepth/2)/nr}}}const ux=new v(0,1,0);class cl{constructor(t){ie(this,"solderedHoles",new Map);ie(this,"unitCylinder",new Se(1,1,1,14,1));ie(this,"unitSphere",new vn(1,16,12));ie(this,"unitBox",new xi(1,1,1));ie(this,"materials",new Map);this.frame=t}capture(t){const e=this.solderedHoles;this.solderedHoles=new Map;try{return{built:t(),holes:Array.from(this.solderedHoles.values())}}finally{this.solderedHoles=e}}isShared(t){return t===this.unitCylinder||t===this.unitSphere||t===this.unitBox||t instanceof Yn&&this.materials.get(t.userData.kitKey)===t}isPinMaterial(t){if(Array.isArray(t))return!1;const e=t.userData.kitKey;return(e==="lead"||e==="gold-pin")&&this.materials.get(e)===t}dispose(){for(const t of this.materials.values())t.dispose();this.materials.clear();for(const t of[this.unitCylinder,this.unitSphere,this.unitBox])t.dispose()}standard(t,e){let i=this.materials.get(t);return i||(i=new Be(e),i.userData.kitKey=t,this.materials.set(t,i)),i}get leadMaterial(){return this.standard("lead",{color:"#d3d7dc",metalness:1,roughness:.32})}get blackPlasticMaterial(){return this.standard("black-plastic",{color:"#1c1f23",roughness:.55})}solder(t,e,i=!1){this.solderedHoles.set(qo(t,e),{px:t,py:e,x:this.frame.x(t),z:this.frame.z(e),top:i})}rod(t,e,i,s){const r=new v().subVectors(e,t),o=r.length();if(o<1e-4)return null;const a=new Mt(this.unitCylinder,s);return a.scale.set(i,o,i),a.position.copy(t).addScaledVector(r,.5),a.quaternion.copy(new _i().setFromUnitVectors(ux,r.normalize())),a.castShadow=!0,a}ball(t,e,i){const s=new Mt(this.unitSphere,i);return s.scale.setScalar(e),s.position.copy(t),s.castShadow=!0,s}box(t,e,i,s,r){const o=new Mt(this.unitBox,s);return o.scale.set(t,e,i),o.position.copy(r),o.castShadow=!0,o.receiveShadow=!0,o}bentWire(t,e,i){const s=new at;for(let r=0;r<t.length-1;r++){const o=this.rod(t[r],t[r+1],e,i);o&&s.add(o),r>0&&s.add(this.ball(t[r],e,i))}return s}lead(t){return this.bentWire(t,hx,this.leadMaterial)}}function Pr(n,t,e=10){const i=[],s=[],r=[],o=Array.from({length:e},(c,l)=>l/e*Math.PI*2);for(const c of n){const l=c.filter((_,g)=>g===0||_.distanceToSquared(c[g-1])>1e-10);if(l.length<2)continue;const h=l.slice(1).map((_,g)=>_.clone().sub(l[g]).normalize()),d=h[0];let f=Math.abs(d.y)<.9?new v(0,1,0):new v(1,0,0);f=f.sub(d.clone().multiplyScalar(f.dot(d))).normalize();let u=d;const m=i.length/3;for(let _=0;_<l.length;_++){const g=h[Math.max(0,_-1)],p=h[Math.min(h.length-1,_)],y=g.clone().add(p);y.lengthSq()<1e-8&&y.copy(p),y.normalize(),f.applyQuaternion(new _i().setFromUnitVectors(u,y)),f.sub(y.clone().multiplyScalar(f.dot(y))).normalize(),u=y;const x=new v().crossVectors(y,f),M=Math.max(.25,y.dot(p)),E=p.clone().sub(g),b=E.lengthSq()>1e-8&&M<.9999?1/M-1:0;b&&E.normalize();for(const T of o){const L=f.clone().multiplyScalar(Math.cos(T)).addScaledVector(x,Math.sin(T));b&&L.addScaledVector(E,L.dot(E)*b);const S=l[_].clone().addScaledVector(L,t);i.push(S.x,S.y,S.z);const A=L.normalize();s.push(A.x,A.y,A.z)}}for(let _=0;_<l.length-1;_++)for(let g=0;g<e;g++){const p=m+_*e+g,y=m+_*e+(g+1)%e,x=p+e,M=y+e;r.push(p,y,x,y,M,x)}for(const[_,g,p]of[[0,h[0].clone().negate(),!0],[l.length-1,h[h.length-1],!1]]){const y=i.length/3;i.push(l[_].x,l[_].y,l[_].z),s.push(g.x,g.y,g.z);for(let x=0;x<e;x++){const M=m+_*e+x;i.push(i[M*3],i[M*3+1],i[M*3+2]),s.push(g.x,g.y,g.z)}for(let x=0;x<e;x++){const M=y+1+x,E=y+1+(x+1)%e;p?r.push(y,E,M):r.push(y,M,E)}}}const a=new Ue;return a.setAttribute("position",new Qt(i,3)),a.setAttribute("normal",new Qt(s,3)),a.setIndex(r),a.computeBoundingSphere(),a}function Sn(n,t,e){const i=document.createElement("canvas");i.width=Math.max(2,Math.round(n)),i.height=Math.max(2,Math.round(t));const s=i.getContext("2d");s&&e(s,i.width,i.height);const r=new __(i);return r.colorSpace=Ce,r.anisotropy=8,r}const Ki="Inter, Arial, sans-serif";function Fh(n,t,e,i,s="600"){let r=i;n.font=`${s} ${r}px ${Ki}`;const o=n.measureText(t).width;return o>e&&(r=Math.max(4,r*e/o),n.font=`${s} ${r}px ${Ki}`),r}const ll=48;function Ye(n,t,e,i){const s=Sn(t*ll,e*ll,(o,a,c)=>{Fh(o,n,a*.92,c*.8),o.fillStyle=i,o.textAlign="center",o.textBaseline="middle",o.fillText(n,a/2,c/2)}),r=new Be({map:s,transparent:!0,roughness:.7,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4});return new Mt(new xn(t,e),r)}const pi=([n,t])=>({x:Le(n),y:Le(t)}),fx=n=>[n.ref,n.part,n.value].filter(Boolean).join(" ");function px(n){return new Map(sd(n).map(t=>[t.ref,fx(t)]))}function mx(n){const{board:t}=n;return{board:t,dots:Ld(n.board).map(pi)}}function gx(n){return{points:vr(n).map(pi),holes:Vl(n).map(pi)}}function _x(n,t=n.ref){const{x:e,y:i}=pi(n.at);return{label:t,name:n.name,mounting:n.mounting,widthPin:Math.max(2,n.widthPin),heightPin:n.heightPin,rotationAngle:n.rotation,pinDescription:n.pinDescription,category:n.category,left:e,top:i}}function xx(n,t=n.ref){const e=pi(n.from),i=pi(n.to);return{label:t,definitionId:n.definitionId,value:n.value,color:n.color,startX:e.x,startY:e.y,endX:i.x,endY:i.y}}function vx(n,t=n.ref){const e=pi(n.at);return{label:t,definitionId:n.definitionId,mounting:n.mounting,upright:n.upright,...n.custom?{custom:n.custom}:{},...n.pinDescription?{pinDescription:n.pinDescription}:{},value:n.value,rotationAngle:n.rotation,anchorX:e.x,anchorY:e.y,rows:n.rows,cols:n.cols}}const tn=.015,Ji=Dd/2,Mx=.95;function bs(n,t,e){const i=-n/2,s=-t/2,r=new Ze;return e?(r.moveTo(i+e,s),r.lineTo(i+n-e,s),r.quadraticCurveTo(i+n,s,i+n,s+e),r.lineTo(i+n,s+t-e),r.quadraticCurveTo(i+n,s+t,i+n-e,s+t),r.lineTo(i+e,s+t),r.quadraticCurveTo(i,s+t,i,s+t-e),r.lineTo(i,s+e),r.quadraticCurveTo(i,s,i+e,s),r):(r.moveTo(i,s),r.lineTo(i+n,s),r.lineTo(i+n,s+t),r.lineTo(i,s+t),r.closePath(),r)}function gn(n,t,e){const i=new p_(n,t,e.length),s=new he;return e.forEach((r,o)=>i.setMatrixAt(o,s.makeTranslation(r.x,r.y,r.z))),i.receiveShadow=!0,i}function zh(n=0,t=0,e=Ji){return new Zn().absarc(n,t,e,0,Math.PI*2,!0)}function yx(n,t,e){const i=Mr(t),s=i.rounded?ql:0,r=bs(n.width,n.depth,s);if(i.mounting)for(const{x:h,y:d}of rd(t))r.holes.push(zh(h,d,od/2));e&&r.holes.push(bs(n.gridWidth,n.gridDepth,0));const o=new He(r,{depth:da,bevelEnabled:!1,curveSegments:10});o.rotateX(Math.PI/2);const a=new Be({color:i.color,roughness:.78});a.envMapIntensity=.45,a.color.multiplyScalar(.72);const c=[a,new Be({color:i.sides==="double"?"#817658":"#734d2c",roughness:.9})],l=new Mt(o,c);return l.receiveShadow=!0,{slab:l,mask:a}}function Bh(n,t){const e=bs(n,n,t);return e.holes.push(zh()),new Rr(e,10).rotateX(-Math.PI/2)}function Sx(n,t,e,i){const s=new at,r=Bh(Z,0),o=t.map(l=>n.point(l.x,l.y,0));s.add(gn(r,e,o)),s.add(gn(r.clone().rotateX(Math.PI),e,o).translateY(ye));const a=new Se(Ji,Ji,da,20,1,!0),c=new Be({color:i?"#25251e":"#1d170f",metalness:i?.3:0,roughness:.9,side:qe});return s.add(gn(a,c,o).translateY(ye/2)),s}function bx(n,t,e,i){const s=new at,r=Mr(t),o=new Be({color:Zl[r.finish].metal,metalness:.83,roughness:.38,side:Ie}),a=[],c=[],l=[];for(const f of e){const u=Ud(r.pads,...Ko(f))?c:a;for(const m of[tn,ye-tn])t.type==="perfboard"&&(m<0||r.sides!=="single")&&u.push(n.point(f.x,f.y,m)),i||l.push(n.point(f.x,f.y,m+Math.sign(m)*.002))}const h=Nd(t,r);if(h){const f=bs(h.width,h.height,zr/2),u=h.centers.map(({x:m,y:_})=>new v(m,ye-tn,_));if(r.sides==="double")for(const{x:m,y:_}of h.centers)u.push(new v(m,tn,_));s.add(gn(new Rr(f).rotateX(-Math.PI/2),o,u))}const d=zr/2;if(a.length&&s.add(gn(new li(Ji,d,24).rotateX(-Math.PI/2),o,a)),c.length&&s.add(gn(Bh(zr,.08),o,c)),l.length){const f=new $i({color:"#040604",side:Ie});s.add(gn(new Tr(Ji,16).rotateX(-Math.PI/2),f,l))}return s}function hl(n,t,e,i){const{width:s,depth:r}=n,o=Math.min(20,2048/Math.max(s,r)),a=Sn(s*o,r*o,(d,f,u)=>{d.translate(f/2,u/2),d.textAlign="center",d.textBaseline="middle",d.fillStyle=e;for(const m of Od(t,i))d.font=`600 ${m.size*o}px ${Ki}`,d.fillText(m.text,m.x*o,m.y*o,m.maxWidth*o)}),c=new xn(s,r).rotateX(-Math.PI/2);i&&c.rotateZ(Math.PI);const l=new Be({map:a,transparent:!0,depthWrite:!1,roughness:.8}),h=new Mt(c,l);return h.position.y=i?ye-tn:tn,h}function wx(n,t,e){const i=new at,s=Mr(t),r=Gl(t).bordered,o=r&&t.type==="perfboard",{slab:a,mask:c}=yx(n,t,o);if(i.add(a),o&&i.add(Sx(n,e,c,s.sides==="double")),i.add(bx(n,t,e,o)),r&&s.silk!=="none"){const l=Id(s);i.add(hl(n,t,l,!1),hl(n,t,l,!0))}return i}const dl=Bd*Z,So=Hd*Z,Ex=.4;function Tx(n,t,e){const i=[];let s=n;for(const r of[...e].sort((o,a)=>o-a))r-So/2>s&&i.push([s,r-So/2]),s=Math.max(s,r+So/2);return t>s&&i.push([s,t]),i}function Ax(n,t,e){const i=new at,s=Zl[Mr(t).finish].metal,r=new Be({color:s,metalness:1,roughness:.38,side:Ie}),o=ye-tn,a=t.strips==="horizontal",c=Array.from(new Set(e.map(d=>a?d.y:d.x))),l=(a?n.gridWidth:n.gridDepth)/2-Ex,h=t.cuts.map(([d,f])=>({x:Le(d),y:Le(f)}));for(const d of c){const f=h.filter(u=>(a?u.y:u.x)===d).map(u=>a?n.x(u.x):n.z(u.y));for(const[u,m]of Tx(-l,l,f)){const _=m-u,g=a?new xn(_,dl):new xn(dl,_);g.rotateX(Math.PI/2);const p=new Mt(g,r),y=(u+m)/2;p.position.set(a?y:n.x(d),o,a?n.z(d):y),p.receiveShadow=!0,i.add(p)}}return i}function Rx(n,{board:t,dots:e}){const{frame:i}=n;if(t.type==="breadboard")return Cx(i,t);const s=wx(i,t,e);return t.type==="stripboard"&&s.add(Ax(i,t,e)),s}const Px=8.5,bo=1.8,ul=1.05;function Cx(n,t){const e=Wl(t.size),i=new Zo({...t,cols:e.cols,rows:e.rows}),s=ad(t),r=Ix(i,t.size,s.length>1),o=new at;return s.forEach(({left:a,top:c,label:l},h)=>{const d=h?r.clone():r;d.position.set(n.x(a*fn)+i.width/2,0,n.z(c*fn)+i.depth/2),o.add(d),l&&o.add(Dx(i,Yl(e,l).filter(f=>f.text===l),d.position))}),o}const Lx=n=>n*Z/fn;function Dx(n,t,e){const i=new at,s=Lx(t[0].size)*1.4,r=Sn(128,128,(a,c,l)=>{a.fillStyle=$l,a.textAlign="center",a.textBaseline="middle",a.font=`${t[0].weight} ${c/1.4}px ${Ki}`,a.fillText(t[0].text,c/2,l/2)}),o=new $i({map:r,transparent:!0,depthWrite:!1});return i.add(gn(new xn(s,s).rotateX(-Math.PI/2),o,t.map(({x:a,y:c})=>n.point(a,c,tn)))),i.position.copy(e),i}function Ix(n,t,e){const i=new at,s=Wl(t),r=new Be({color:"#d8d0ba",roughness:.75,envMapIntensity:.5}),o=Fd(s,e),a=(m,_)=>{const g=bs(n.width,n.depth,ql);if(_){const[x,M]=[n.x(o.x),n.x(o.x+o.width)],[E,b]=[n.z(o.y),n.z(o.y+o.height)];g.holes.push(new Zn([[x,E],[x,b],[M,b],[M,E]].map(([T,L])=>new J(T,L))))}const p=new He(g,{depth:m,bevelEnabled:!1,curveSegments:6});p.rotateX(Math.PI/2);const y=new Mt(p,r);return y.receiveShadow=!0,y},c=a(Px-bo,!1);c.position.y=-bo,i.add(a(bo,!0),c);const l=cd({size:t}).map(([m,_])=>n.point(Le(m),Le(_),tn+.004));i.add(gn(new xn(ul,ul).rotateX(-Math.PI/2),new $i({color:"#2a2926"}),l));const h=Math.min(20,4096/Math.max(n.width,n.depth)),d=Z/fn*h,f=Sn(n.width*h,n.depth*h,m=>{m.textAlign="center",m.textBaseline="middle",m.lineCap="round",m.lineWidth=3.5*d;for(const{from:_,to:g,color:p}of zd(s))m.strokeStyle=p,m.beginPath(),m.moveTo(_.x*d,_.y*d),m.lineTo(g.x*d,g.y*d),m.stroke();for(const{text:_,x:g,y:p,size:y,weight:x,color:M}of Yl(s))m.fillStyle=M!=null?M:$l,m.font=`${x} ${y*d}px ${Ki}`,m.fillText(_,g*d,p*d)}),u=new Mt(new xn(n.width,n.depth).rotateX(-Math.PI/2),new $i({map:f,transparent:!0,depthWrite:!1}));return u.position.y=tn,i.add(u),i}const Ux=.5,Nx=.45;function Ox(n,t){const e=n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22}),i=Pr([t.points.map(r=>n.frame.point(r.x,r.y,0))],Ux,12);i.scale(1,Nx,1);const s=new Mt(i,e);s.position.y=ye-tn,s.castShadow=!0;for(const r of t.holes)n.solder(r.x,r.y);return s}function Fx(n,t=Array.from(n.solderedHoles.values())){if(t.length===0)return null;const e=[new J(Mx,0),new J(.86,.18),new J(.66,.42),new J(.46,.68),new J(.34,.92),new J(0,1)],i=new $n(e,20).rotateX(Math.PI),s=new Be({color:"#d7dbe0",metalness:1,roughness:.22}),r=new at,o=new Tr(Ji+.25,24).rotateX(-Math.PI/2);for(const a of[!1,!0]){const c=t.filter(h=>!!h.top===a);if(!c.length)continue;const l=new at;l.add(gn(i,s,c.map(h=>new v(h.x,ye-tn,h.z)))),l.add(gn(o,s,c.map(h=>new v(h.x,tn+.004,h.z)))),a&&(l.scale.y=-1,l.position.y=ye),r.add(l)}return r}const zx=.8,Bx=.3,Hx=.26,Gx=2.6;function fl(n,t){let e=t;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>=e)return[n[i-1].clone().lerp(n[i],s?e/s:0),...n.slice(i)];e-=s}return n.slice(-1)}function Vx(n){return n.reduce((t,e,i)=>i?t+e.distanceTo(n[i-1]):0,0)}function Wx(n,t){const{frame:e}=n,i=new at,s=n.standard("wire-conductor",{color:"#d0d4d8",metalness:1,roughness:.3}),r=n.standard(`wire:${t.color}`,{color:t.color,roughness:.45}),{line:o,radius:a,joined:c,fitted:l,onPin:h}=t,d=ld(t.width),f=d?d.diameterMm/2:Hx,u=(M,E,b,T)=>{const L=new Mt(Pr(M,E,T),b);return L.castShadow=!0,L.receiveShadow=!0,L},m=Math.min(zx,Vx(o)*Bx);let _=o;!c.from&&!l.from&&(_=fl(_,m)),!c.to&&!l.to&&(_=fl([..._].reverse(),m).reverse()),i.add(u([_],a,r,12));for(const[M,E]of[[c.from,o[0]],[c.to,o[o.length-1]]])M&&i.add(n.ball(E,a,r));const g=t.bottom?.4:ye-1.1,p=[...c.from||l.from?[]:[{hole:o[0],stripped:_[0]}],...c.to||l.to?[]:[{hole:o[o.length-1],stripped:_[_.length-1]}]],y=M=>p[M].hole===o[0]?h.from:h.to,x=p.map(({hole:M,stripped:E},b)=>y(b)?[E,new v(M.x,t.bottom?ye-f:E.y,M.z)]:[E,new v(M.x,E.y,M.z),new v(M.x,g,M.z)]);for(const M of[l.from,l.to])(M==null?void 0:M.kind)==="screw"&&x.push([M.opening,M.opening.clone().addScaledVector(M.inward,Gx)]);x.length&&i.add(u(x,f,s,8));for(const M of[l.from,l.to]){if((M==null?void 0:M.kind)!=="plug")continue;const E=M.pale?n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}):n.blackPlasticMaterial;i.add(n.box(M.across,Math.abs(M.top-M.base),M.deep,E,new v(M.at.x,(M.base+M.top)/2,M.at.z)))}return p.forEach(({hole:M},E)=>{if(y(E))i.add(n.ball(new v(M.x,M.y,M.z),a*1.15,n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22})));else{const b=e.toPx(M.x,M.z);n.solder(Math.round(b.x),Math.round(b.y))}}),i}function Ft(n){var a;const t=(a=n.bodyOutline)!=null?a:n.pinOffsets,e=n.bodyOutline?0:Z*.5,i=Math.min(...t.map(c=>c.dx*Z))-e,s=Math.max(...t.map(c=>c.dx*Z))+e,r=Math.min(...t.map(c=>c.dy*Z))-e,o=Math.max(...t.map(c=>c.dy*Z))+e;return{left:i,right:s,back:r,front:o,width:s-i,depth:o-r,centerX:(i+s)/2,centerZ:(r+o)/2}}function ne(n,t,e,i,s=.6,r=.4){for(const o of e)n.add(t.box(s,i-Nt,r,t.leadMaterial,new v(o.dx*Z,(i+Nt)/2,o.dy*Z)))}function yt(n,t,e,i){const s=new Mt(new Se(n,n,t,32),e);return s.position.copy(i),s.castShadow=!0,s}function be(n,t,e,i,s,r="#e2e8f0"){const o=Ye(t,e,i,r);o.rotation.x=-Math.PI/2,o.position.copy(s),n.add(o)}function ua(n,t,e=Ss){const i=new at,s=Z-.04,r=1.05,o=(s-r)/2,a=n.standard("socket-contact",{color:"#b49a58",metalness:1,roughness:.4});for(const c of t){const l=c.dx*Z,h=c.dy*Z;i.add(n.box(s,e-1.5,s,n.blackPlasticMaterial,new v(l,(e-1.5)/2,h))),i.add(n.box(r,.08,r,a,new v(l,e-1.46,h)));for(const d of[-1,1])i.add(n.box(o,1.5,s,n.blackPlasticMaterial,new v(l+d*(s-o)/2,e-.75,h))),i.add(n.box(r,1.5,o,n.blackPlasticMaterial,new v(l,e-.75,h+d*(s-o)/2)))}return ne(i,n,t,.2,.64,.64),i}const kx="#1f2937",Cr=cr+ar;function fa(n,t,e,i,s,r=Cr+1.1,o=0){if(s){const c=[new v(e,Nt,i),new v(e,r,i)];o&&c.push(new v(e,r,i+o)),t.add(n.lead(c));return}const a=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});t.add(n.box(Z-.06,cr,Z-.06,n.blackPlasticMaterial,new v(e,cr/2,i))),t.add(n.box(.64,r-Nt,.64,a,new v(e,(r+Nt)/2,i))),o&&t.add(n.box(.64,.64,Math.abs(o),a,new v(e,r,i+o/2)))}function Hh(n,t,e,i,s=0,r){var _;const o=new at,a=r?new at:o,c=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22}),l=(_=t.bodyColor)!=null?_:kx,h=n.standard(`custom-board:${l}`,{color:l,roughness:.45}),d=cr,f=Cr;for(const{dx:g,dy:p}of t.pinOffsets){const y=g*Z,x=p*Z;fa(n,o,y,x,i,r==null?void 0:r.bendHeightMm,r?r.direction*hd:0);const M=n.ball(new v(y,f,x),.8,c);M.scale.y=.45,a.add(M)}const u=Ft(t);a.add(n.box(u.width,ar,u.depth-s,h,new v(u.centerX,d+ar/2,u.centerZ+s/2)));const m=Math.max(2,u.width*.8);return e&&be(a,e,m,Math.min(2.4,u.depth*.5),new v(u.centerX,f+.01,u.centerZ),"#f1f5f9"),r&&(o.add(a),a.rotation.x=r.direction*Math.PI/2,a.position.set(0,r.bendHeightMm,r.direction*(dd-f))),{group:o,pcb:a}}function Xx(n,t){const{frame:e}=n,i=Ko({x:t.left,y:t.top});return fd({at:i,widthPin:t.widthPin,heightPin:t.heightPin,rotation:t.rotationAngle}).map(({pin:s,at:[r,o],side:a})=>{const c=Le(r),l=Le(o);return{pin:s,px:c,py:l,x:e.x(c),z:e.z(l),side:a}})}const Yo={0:"top",90:"right",180:"bottom",270:"left"},qx={0:[0,0],90:[1,0],180:[1,1],270:[0,1]};function Zx(n,t){const e=t.pinDescription[n.pin];return e?n.side==="right"||n.side==="bottom"?`${e}:${n.pin}`:`${n.pin}:${e}`:String(n.pin)}function Gh(n,t,e,i){const s=n.x1-n.x0,r=n.z1-n.z0,o=Math.min(40,2048/Math.max(s,r)),a=Sn(s*o,r*o,(c,l,h)=>{var b;const d=T=>(T-n.x0)*o,f=T=>(T-n.z0)*o;if(c.fillStyle=i.background,c.fillRect(0,0,l,h),i.pads)for(const T of e)c.fillStyle="#d8b25a",c.beginPath(),c.arc(d(T.x),f(T.z),.85*o,0,Math.PI*2),c.fill();if(i.notchColor){const T=Yo[t.rotationAngle],[L,S]=T==="top"?[l/2,0]:T==="bottom"?[l/2,h]:T==="left"?[0,h/2]:[l,h/2];c.fillStyle=i.notchColor,c.beginPath(),c.arc(L,S,1*o,0,Math.PI*2),c.fill();const[A,I]=qx[t.rotationAngle];c.beginPath(),c.arc(A?l-1.1*o:1.1*o,I?h-1.1*o:1.1*o,.45*o,0,Math.PI*2),c.fill()}const u=.6*o,m=(i.pads?1.2:.35)*o;c.fillStyle=i.labelColor,c.font=`600 ${u}px ${Ki}`;for(const T of e){const L=Zx(T,t),S=d(T.x),A=f(T.z);if(T.side==="left"||T.side==="right"){c.textBaseline="middle",c.textAlign=T.side==="left"?"left":"right";const I=T.side==="left"?Math.max(0,S)+m:Math.min(l,S)-m;c.fillText(L,I,A,l/2-m*1.5)}else{c.textAlign="center",c.textBaseline=T.side==="top"?"top":"bottom";const I=T.side==="top"?Math.max(0,A)+m:Math.min(h,A)-m;c.fillText(L,S,I,Z*o*.95)}}c.save();const _=(b=i.nameShift)!=null?b:0,g=Yo[t.rotationAngle],[p,y]=g==="top"?[0,h]:g==="bottom"?[0,-h]:g==="left"?[l,0]:[-l,0];c.translate(l/2+p*_,h/2+y*_);const x=h>l;x&&c.rotate(-Math.PI/2);const M=x?h:l,E=x?l:h;c.fillStyle=i.text,Fh(c,t.name,M*(_?.9-2.2*_:.62),Math.min(E*.22,2.2*o),"700"),c.textAlign="center",c.textBaseline="middle",c.fillText(t.name,0,0),c.restore()});return new Be({map:a,roughness:i.pads?.45:.6})}function Vh(n,t){return[n,n,t,n,n,n]}function pa(n){const t=n.map(i=>i.x),e=n.map(i=>i.z);return{x0:Math.min(...t),x1:Math.max(...t),z0:Math.min(...e),z1:Math.max(...e)}}function Yx(n,t,e){const i=new at,s=t.rotationAngle===0||t.rotationAngle===180,r=pa(e),o=.95,a=1.6,c=1.15,l=(b,T)=>{const L=(b+T)/2,S=Math.max(a/2,(T-b)/2-o);return[L-S,L+S]},[h,d]=s?l(r.x0,r.x1):[r.x0-c,r.x1+c],[f,u]=s?[r.z0-c,r.z1+c]:l(r.z0,r.z1),m={x0:h,x1:d,z0:f,z1:u},_=.55,g=3.2,p=n.standard("dip-epoxy",{color:"#1b1d20",roughness:.62}),y=Gh(m,t,e,{background:"#1b1d20",text:"#aab3bd",labelColor:"#7f8a96",notchColor:"#0c0d0f"});i.add(n.box(d-h,g,u-f,Vh(p,y),new v((h+d)/2,_+g/2,(f+u)/2)));const x=1.3,M=.4,E=.25;for(const b of e){const T=n.leadMaterial,L=b.side==="left"||b.side==="top"?-1:1;if(b.side==="left"||b.side==="right"){const S=L<0?h:d,A=Math.abs(b.x-S)+E/2;i.add(n.box(A,E,1.1,T,new v((S+b.x)/2+L*E/4,x,b.z))),i.add(n.box(E,x-M,1.1,T,new v(b.x,(x+M)/2,b.z))),i.add(n.box(E,M-Nt,.5,T,new v(b.x,(M+Nt)/2,b.z)))}else{const S=L<0?f:u,A=Math.abs(b.z-S)+E/2;i.add(n.box(1.1,E,A,T,new v(b.x,x,(S+b.z)/2+L*E/4))),i.add(n.box(1.1,x-M,E,T,new v(b.x,(x+M)/2,b.z))),i.add(n.box(.5,M-Nt,E,T,new v(b.x,(M+Nt)/2,b.z)))}}return i}function $x(n,t,e){const i=new at,s=t.rotationAngle===0||t.rotationAngle===180,r=pa(e),o=1.3,a=1.27,c=2.2,l=Yo[t.rotationAngle],h=s?{x0:r.x0-o,x1:r.x1+o,z0:r.z0-a-(l==="top"?c:0),z1:r.z1+a+(l==="bottom"?c:0)}:{x0:r.x0-a-(l==="left"?c:0),x1:r.x1+a+(l==="right"?c:0),z0:r.z0-o,z1:r.z1+o},d=1.6,f=Cr,u=f-d,m=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22});for(const S of e){fa(n,i,S.x,S.z,t.mounting==="wire-legs");const A=n.ball(new v(S.x,f,S.z),.8,m);A.scale.y=.45,i.add(A)}const _=n.standard("module-pcb",{color:"#1f4fa3",roughness:.45}),g=Gh(h,t,e,{background:"#1f4fa3",text:"#f1f5f9",labelColor:"#e8eef6",pads:!0,nameShift:.3}),p=(h.x0+h.x1)/2,y=(h.z0+h.z1)/2;i.add(n.box(h.x1-h.x0,d,h.z1-h.z0,Vh(_,g),new v(p,u+d/2,y)));const x=n.box(7,1.2,7,n.standard("qfp",{color:"#202327",roughness:.55}),new v(p,f+.6,y));x.rotation.y=Math.PI/4,i.add(x);const M=n.standard("usb-shell",{color:"#c9cfd6",metalness:1,roughness:.25}),E=7.5,b=2.7,T=9,L=(S,A,I)=>I?S+T/2-1:A-T/2+1;return l==="top"||l==="bottom"?i.add(n.box(E,b,T,M,new v(p,f+b/2,L(h.z0,h.z1,l==="top")))):i.add(n.box(T,b,E,M,new v(L(h.x0,h.x1,l==="left"),f+b/2,y))),i}function jx(n,t){const e=Xx(n,t);if(e.length===0)return null;for(const a of e)n.solder(a.px,a.py);const i=ud(t.category,t.name),s=i?$x(n,t,e):Yx(n,t,e);if(t.mounting!=="socket"&&t.mounting!=="removable")return s;const r=i?Ss:4.2,o=ua(n,e.map(a=>({dx:a.x/Z,dy:a.z/Z})),r);if(!i){const{x0:a,x1:c,z0:l,z1:h}=pa(e),d=t.rotationAngle%180===0;for(const f of d?[l,h]:[a,c])o.add(n.box(d?c-a:1.6,2,d?1.6:h-l,n.blackPlasticMaterial,new v(d?(a+c)/2:f,2,d?f:(l+h)/2)))}return s.position.y=r,o.add(s),o}function pl(n,t,e){const i=Math.min(1,Math.max(0,(e-n)/(t-n)));return i*i*(3-2*i)}function Kx(n,t){const e=Math.min(t,1-t)*n.length,i=n.radius*.45,s=e>=i?1:Math.sqrt(Math.max(0,1-Math.pow(1-e/i,2)));return n.radius*n.shape(t)*s}function ml(n,t,e,i){const s=Math.max(4,Math.round((e-t)*60)),r=[];for(let o=0;o<=s;o++){const a=t+(e-t)*o/s;r.push(new J(Kx(n,a)+i,a*n.length))}return new $n(r,28)}function Jx(n,t){var s;const e=new at,i=new Mt(ml(t,0,1,0),t.material);i.castShadow=!0,e.add(i);for(const r of(s=t.bands)!=null?s:[]){const o=n.standard(`band:${r.color}`,{color:r.color,roughness:.5}),a=new Mt(ml(t,r.at-r.width/2,r.at+r.width/2,.04),o);e.add(a)}return e}const Qx=1;function ma(n,t,e){const i=new at,s=Jx(n,e);if(t>=e.length+Qx*2){const r=e.radius+.35,o=(t-e.length)/2;s.rotation.z=-Math.PI/2,s.position.set(o,r,0),i.add(s),i.add(n.lead([new v(0,Nt,0),new v(0,r,0),new v(o+.3,r,0)])),i.add(n.lead([new v(t,Nt,0),new v(t,r,0),new v(o+e.length-.3,r,0)]))}else{const o=1+e.length,a=o+.9;s.position.set(0,1,0),i.add(s),i.add(n.lead([new v(0,Nt,0),new v(0,1+.3,0)])),i.add(n.lead([new v(0,o-.3,0),new v(0,a,0),new v(t,a,0),new v(t,Nt,0)]))}return i}const gl=[.192,.357,.52,.77],tv="#2b2118";function ev(n){return 1-.14*(pl(.2,.3,n)*(1-pl(.7,.8,n)))}function nv(n,t,e){const i=e?mi(e,"\u03A9"):void 0,s=i!==void 0&&i>0?Gd(i):void 0,r=s?[s.digit1,s.digit2,s.multiplier,s.tolerance]:gl.map(()=>tv);return ma(n,t,{length:6.2,radius:1.2,shape:ev,material:n.standard("resistor-body",{color:"#d6bd94",roughness:.6}),bands:gl.map((o,a)=>({at:o,width:.08,color:r[a]}))})}function iv(n,t){return ma(n,t,{length:4.4,radius:1.1,shape:()=>1,material:n.standard("diode-body",{color:"#2b2f34",roughness:.35}),bands:[{at:.84,width:.12,color:"#cfd4da"}]})}const sv=[.21,.4,.59,.78];function rv(n,t){return ma(n,t,{length:6.6,radius:1.45,shape:e=>.84+.16*Math.max(...sv.map(i=>Math.max(0,1-Math.abs(e-i)/.085))),material:n.standard("inductor-body",{color:"#3f3a34",roughness:.45})})}function Lr(n,t,e,i,s=0){const r=new at,o=t/2,a=Math.min(o,e),c=Math.min(.8,i);for(const[l,h]of[[0,o-a],[t,o+a]]){const d=[new v(l,Nt,0),new v(l,c,0),new v(h,i,0)];s>0&&d.push(new v(h,i+s,0)),r.add(n.lead(d))}return r}function ov(n,t,e){var h;const i=new at,s=wa.diameter/2,r=wa.thickness/2,o=2.2+s,a=new Mt(new vn(1,32,20),n.standard("ceramic-body",{color:"#d99a4e",roughness:.62}));a.scale.set(s,s*.94,r),a.position.set(t/2,o,0),a.castShadow=!0,i.add(a),i.add(Lr(n,t,1.25,o-s*.7));const c=e?mi(e,"F"):void 0,l=c!==void 0&&c>0&&(h=Vd(c))!=null?h:e;if(l)for(const d of[1,-1]){const f=Ye(l,2.8,1.5,"#3a2410");f.position.set(t/2,o,d*(r+.005)),d<0&&(f.rotation.y=Math.PI),i.add(f)}return i}function av(n,t,e,i){const s=new at,r=e.diameter/2,o=e.height,a=.5,c=t/2,l=[new J(0,0),new J(r-.35,0),new J(r,.3),new J(r,o-1.5),new J(r-.22,o-1.15),new J(r,o-.8),new J(r,o-.3),new J(r-.3,o),new J(0,o)],h=n.standard("electrolytic-sleeve",{color:"#34618f",roughness:.32}),d=new Mt(new $n(l,40),h);d.position.set(c,a,0),d.castShadow=!0,s.add(d);const f=Sn(256,256,(M,E,b)=>{M.fillStyle="#c3c9d1",M.fillRect(0,0,E,b),M.strokeStyle="#6b737d",M.lineWidth=7,M.lineCap="round",M.beginPath();for(const T of[-90,30,150]){const L=T*Math.PI/180;M.moveTo(E/2,b/2),M.lineTo(E/2+Math.cos(L)*E*.36,b/2+Math.sin(L)*b*.36)}M.stroke()}),u=new Mt(new Se(r-.3,r-.3,.02,40),[n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35}),new Be({map:f,metalness:.8,roughness:.35}),n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35})]);u.position.set(c,a+o+.005,0),s.add(u);const m=o-2,_=Sn(64,512,(M,E,b)=>{M.fillStyle="#dfe6ee",M.fillRect(0,0,E,b),M.fillStyle="#34618f";for(let T=b*.12;T<b*.95;T+=b*.16)M.fillRect(E*.28,T,E*.44,b*.022)}),g=1.1,p=new Mt(new Se(r+.03,r+.03,m,12,1,!0,Math.PI*1.5-g/2,g),new Be({map:_,roughness:.32,side:Ie}));p.position.set(c,a+.4+m/2,0),s.add(p);const y=i?mi(i,"F"):void 0,x=y!==void 0?yr(y,"F"):i;if(x){const M=m/5/r,E=Sn(128,640,(T,L,S)=>{T.translate(L/2,S/2),T.rotate(-Math.PI/2),T.fillStyle="#e8eef5",T.textAlign="center",T.textBaseline="middle",T.font=`600 ${L*.62}px Inter, Arial, sans-serif`,T.fillText(x,0,0,S*.9)}),b=new Mt(new Se(r+.03,r+.03,m,12,1,!0,-M/2,M),new Be({map:E,transparent:!0,roughness:.32,depthWrite:!1}));b.position.copy(p.position),s.add(b)}return s.add(Lr(n,t,e.leadPitch/2,a+.2)),s}function _l(n,t,e,i=5){var T;const s=new at,r=t/2,o=i/5,a=2.5*o,c=gd(i)/2,l=2.2,h=1*o,d=5.1*o,f=-2.5*o,u=Math.sqrt(c*c-f*f),m=Math.atan2(-u,f),_=new Ze;_.moveTo(f,-u),_.absarc(0,0,c,m,-m,!1),_.lineTo(f,-u);const g=new He(_,{depth:h,bevelEnabled:!1,curveSegments:24});g.rotateX(-Math.PI/2);const p=[new J(a,0),new J(a,d)];for(let L=1;L<=10;L++){const S=L/10*Math.PI/2;p.push(new J(Math.cos(S)*a,d+Math.sin(S)*a))}let y;if(e==="rgb"){const L=Sn(96,8,(S,A,I)=>{["#ef4444","#22c55e","#3b82f6"].forEach((z,q)=>{S.fillStyle=z,S.fillRect(q*A/3,0,A/3,I)})});y=new rr({map:L,emissiveMap:L,emissive:"#ffffff",emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.85})}else if(e){const L=(T=kl(e))!=null?T:e;y=new rr({color:L,emissive:L,emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.8})}else y=new rr({color:"#eef3f8",roughness:.08,clearcoat:1,transparent:!0,opacity:.45});const x=new Mt(g,y);x.position.set(r,l,0);const M=new Mt(new $n(p,40),y);M.position.set(r,l+h,0);for(const L of[x,M])L.castShadow=!0,s.add(L);s.add(Lr(n,t,1.27,l,3.4*o));const E=Math.min(r,1.27),b=n.standard("led-frame",{color:"#bfc5cc",metalness:1,roughness:.3});return s.add(n.box(1.5*o,1.1*o,.4,b,new v(r-E+.35*o,l+4*o,0))),s.add(n.box(.6*o,.6*o,.4,b,new v(r+E-.1,l+3.8*o,0))),s}const cv=.06,lv={resistor:"#25292f",capacitor:"#b88a55",led:"#eef0ea",diode:"#2b2f34",plain:"#3a4046"};function hv(n,t,e,i,s){var _,g,p;const r=md[e.smd],o=e.led?"led":e.symbol==="resistor"?"resistor":e.symbol==="capacitor"?"capacitor":(_=e.leadLabels)!=null&&_.includes("K")?"diode":"plain",a=new at,c=t/2,l=r.length-2*r.terminal,h=((g=e.leadLabels)==null?void 0:g[0])==="K"?-1:1,d=o==="capacitor"?1:o==="led"?.75:r.height,f=n.standard(`smd-body:${o}`,{color:lv[o],roughness:o==="capacitor"?.7:.45});if(r.shape==="sod"){const x=r.terminal+.5;for(const E of[-1,1])a.add(n.box(x,.15,r.terminalWidth,n.leadMaterial,new v(c+E*(r.length/2-x/2),.15/2,0)));a.add(n.box(l,d-.1,r.width,f,new v(c,.1+(d-.1)/2,0)));const M=n.standard("smd-band",{color:"#cfd4da",roughness:.5});a.add(n.box(.35,.02,r.width*.98,M,new v(c+h*(l/2-.45),d+.01,0)))}else{a.add(n.box(l,d,r.width,f,new v(c,d/2,0)));for(const y of[-1,1])a.add(n.box(r.terminal,d+.03,r.width+.03,n.leadMaterial,new v(c+y*(r.length/2-r.terminal/2),(d+.03)/2,0)))}if(o==="resistor"){const y=i?mi(i,"\u03A9"):void 0,x=y!==void 0?Wd(y):void 0;if(x){const M=Ye(x,l*.9,r.width*.75,"#eef2f6");M.rotation.x=-Math.PI/2,M.position.set(c,d+.005,0),a.add(M)}}else if(o==="led"){const y=s&&s!=="rgb"?(p=kl(s))!=null?p:s:void 0,x=new v(l*.55,.12,r.width*.7);if(s==="rgb")["#ef4444","#22c55e","#3b82f6"].forEach((E,b)=>{const T=n.standard(`smd-lens:${E}`,{color:E,emissive:E,emissiveIntensity:.35,roughness:.2});a.add(n.box(x.x/3,x.y,x.z,T,new v(c+(b-1)*x.x/3,d+x.y/2,0)))});else{const E=n.standard(`smd-lens:${y!=null?y:"clear"}`,y?{color:y,emissive:y,emissiveIntensity:.35,roughness:.2,transparent:!0,opacity:.9}:{color:"#f4f6f8",roughness:.15,transparent:!0,opacity:.75});a.add(n.box(x.x,x.y,x.z,E,new v(c,d+x.y/2,0)))}const M=n.standard("smd-cathode-mark",{color:"#22c55e",roughness:.5});a.add(n.box(.2,.02,r.width*.8,M,new v(c+h*(l/2-.25),d+.01,0)))}const u=new at;u.add(a),u.rotation.x=Math.PI,u.position.y=ye-cv;const m=new at;return m.add(u),m}function dv(n,t){const e=new at;return e.add(n.box(Math.max(2,t*.6),2,2,n.blackPlasticMaterial,new v(t/2,1.5,0))),e.add(Lr(n,t,Math.max(1,t*.3),.5)),e}function uv(n,t){const{frame:e}=n,i=e.point(t.startX,t.startY),s=e.point(t.endX,t.endY),r=i.distanceTo(s);if(r<.01)return null;n.solder(t.startX,t.startY),n.solder(t.endX,t.endY);let o;const a=pd(t.definitionId),c=a==null?void 0:a.can;if(a!=null&&a.smd)o=hv(n,r,a,t.value,t.color);else if(c)o=av(n,r,c,t.value);else switch(t.definitionId){case"resistor":o=nv(n,r,t.value);break;case"zener-diode":case"schottky-diode":case"diode":o=iv(n,r);break;case"inductor":o=rv(n,r);break;case"ceramic-capacitor":o=ov(n,r,t.value);break;case"led":o=_l(n,r,t.color);break;case"led-3mm":o=_l(n,r,t.color,3);break;default:o=dv(n,r)}return o.position.copy(i),o.rotation.y=-Math.atan2(s.z-i.z,s.x-i.x),o}function fv(n,t){const e=new at,i=Ft(t),s=5,r=2.5,o=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(i.width,s,i.depth,n.blackPlasticMaterial,new v(i.centerX,s/2,i.centerZ)));const a=(c,l,h,d=n.blackPlasticMaterial)=>{const f=yt(c,l,d,new v(h,r,i.centerZ));return f.rotation.z=Math.PI/2,f};return e.add(a(3,1,i.right+.5)),e.add(a(1.8,.1,i.right+1.01,o)),ne(e,n,t.pinOffsets,.6,.8,.4),e}function pv(n,t){const e=new at,[i,s]=t.pinOffsets.map(({dx:I,dy:z})=>({x:I*Z,z:z*Z})),r=(i.z+s.z)/2,o=.4,a=17.5,c=26.5,l=48.5,h=1.4,d=o+a,f=o+a/2,u=i.x-1.4*Z,m=u-8,_=m,g=_-l,p=(g+_)/2,y=n.standard("battery-9v-jacket",{color:"#1f2a3a",roughness:.45}),x=n.standard("battery-9v-stripe",{color:"#e8a33a",roughness:.45}),M=n.standard("battery-9v-metal",{color:"#b9c1ca",metalness:.95,roughness:.3}),E=(I,z=f,q=r)=>new v(I,z,q);e.add(n.box(l-2*h,a,c,y,E(p)));for(const I of[g+h/2,_-h/2])e.add(n.box(h,a-.3,c-.3,M,E(I)));for(const I of[-1,1])e.add(n.box(l-2*h,.12,.8,x,E(p,d+.06,r+I*(c/2-2.5))));be(e,"9V",18,11,E(p-1.5,d+.02),"#f1f5f9"),be(e,"+",3,3,E(_-4.2,d+.02,i.z),"#f1f5f9"),be(e,"\u2212",3,3,E(_-4.2,d+.02,s.z),"#f1f5f9"),e.add(n.box(u-m,14,24,n.blackPlasticMaterial,E((m+u)/2)));const b=n.standard("battery-snap-red",{color:"#d63a32",roughness:.5}),T=n.standard("battery-snap-black",{color:"#232529",roughness:.5}),L=.65,S=2.4,A=1;for(const[I,z]of[[i,b],[s,T]]){const q=[E(u-.5,f,I.z),E(I.x-S,f,I.z)];for(let C=1;C<=6;C++){const N=C/6*Math.PI/2;q.push(E(I.x-S+S*Math.sin(N),f-S+S*Math.cos(N),I.z))}q.push(E(I.x,A,I.z)),e.add(n.bentWire(q,L,z)),e.add(n.lead([E(I.x,A+.5,I.z),E(I.x,Nt,I.z)]))}return e}function xl(n,t){const e=new at,i=g=>new v(0,g,0),s=n.standard("post-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),r=n.standard(`post-plastic:${t}`,{color:t,roughness:.45}),o=n.standard(`post-knurl:${t}`,{color:t,roughness:.5,flatShading:!0}),a=n.standard("post-hole",{color:"#0c0e11",roughness:.9}),c=1.2;e.add(n.box(2.4,c-Nt,.5,n.leadMaterial,i((c+Nt)/2))),e.add(yt(3.2,.5,s,i(c+.25))),e.add(yt(2,3.2,s,i(c+.5+1.6)));const l=new Mt(new Se(6.3,6.3,2.6,6),s);l.rotation.y=Math.PI/6,l.position.copy(i(c+.5+1.3)),l.castShadow=!0,e.add(l);const h=c+3.1,d=5,f=11;e.add(yt(4.5,d,r,i(h+d/2)));const u=h+d,m=new Mt(new Se(5.5,5.5,f,24),o);m.position.copy(i(u+f/2)),m.castShadow=!0,e.add(m);const _=u+f;return e.add(yt(4.4,.4,r,i(_+.2))),e.add(yt(2.45,.2,s,i(_+.5))),e.add(yt(1.9,.3,a,i(_+.55))),e}function mv(n,t,e){const i=new at,s=u=>new v(0,u,0),r=n.standard("spacer-brass",{color:"#efb64d",metalness:.72,roughness:.32}),o=n.standard("spacer-nut",{color:"#c5ccd3",metalness:.8,roughness:.36}),a=n.standard("spacer-bore",{color:"#36200e",roughness:.9}),c=new Ze;for(let u=0;u<6;u++){const m=u*Math.PI/3,_=(e-.14)*Math.cos(m),g=(e-.14)*Math.sin(m);u===0?c.moveTo(_,g):c.lineTo(_,g)}c.closePath();const l=new Zn;l.absarc(0,0,1.5,0,Math.PI*2,!0),c.holes.push(l);const h=new Mt(new He(c,{depth:t-.24,bevelThickness:.12,bevelSize:.12,bevelSegments:1}),r);h.rotation.x=-Math.PI/2,h.position.y=.12,h.castShadow=!0,i.add(h);const d=[];for(let u=0;u<=14;u++)d.push(new J(u%2?1.24:1.39,t-.15-u*.25));i.add(new Mt(new $n(d,24),a)),i.add(yt(1.4,.2,a,s(t-3.7)));const f=new Mt(new Se(e,e,2.4,6),o);f.rotation.y=Math.PI/6,f.position.y=ye-1.2,f.castShadow=!0,i.add(f),i.add(yt(1.25,6,r,s(-3)));for(let u=-5.8;u<ye-2.4;u+=.5)i.add(yt(1.5,.24,r,s(u)));return i}const _r="#1c1f23",hi="#c7ced6",Dr="#2a5fbf",en="#d9b45b",gv="#b98a5f",Wh="#0c1116",$e="#40464e",jt=(n,t,e,i,s,r,o=0)=>({kind:"box",x:n,z:t,w:e,d:i,h:s,color:r,on:o}),ee=(n,t,e,i,s,r=0)=>({kind:"box",x:n,z:t,w:e,d:i,h:s,color:hi,metal:!0,on:r}),Zt=(n,t,e,i,s=1,r=0)=>jt(n,t,e,i,s,_r,r),xe=(n,t,e,i,s,r=!1,o=0)=>({kind:"can",x:n,z:t,r:e,h:i,color:s,metal:r,on:o}),Jt=(n,t,e,i,s,r=0,o)=>({kind:"text",x:n,z:t,w:e,d:i,text:s,on:r,color:o}),Pe=(...n)=>n.map(([t,e])=>jt(t,e,1.6,.8,.5,gv)),Qe=(n,...t)=>t.flatMap(([e,i])=>[xe(e,i,n+.35,.03,en,!0),xe(e,i,n,.04,Wh)]),vl=(n,t)=>[jt(n,t,9.5,4.8,5,Dr),xe(n-3.4,t,.95,.3,en,!0,5),jt(n-3.4,t,1.5,.28,.32,$e,5)],_v=(n,t)=>[jt(n,t,3.6,3.6,1.8,Dr),xe(n,t,1.05,.25,en,!0,1.8),jt(n,t,1.6,.28,.27,$e,1.8)],Ml=(n,t)=>[xe(n,t,1.6,1.1,Dr),xe(n,t,.95,.15,en,!0,1.1),jt(n,t,1.5,.26,.17,$e,1.1)],wo=(n,t,e,i)=>[jt(n,t,e,e,i,"#2b2e33"),xe(n,t,e*.4,.06,"#b6793d",!0,i),xe(n,t,e*.24,.1,"#3b3f45",!1,i)],Eo=(n,t,e,i)=>[xe(n,t,e,i,"#1d2733"),xe(n,t,e*.88,.05,hi,!0,i),jt(n,t,e*1.5,.18,.07,"#6c7681",i),jt(n,t,.18,e*1.5,.07,"#6c7681",i)],xv=(n,t,e,i,s,r)=>[jt(n,t,e*i,s,r,"#218454"),...Array.from({length:e},(o,a)=>{const c=n+(a-(e-1)/2)*i;return[xe(c,t-.8,i*.34,.08,"#0b261b",!1,r),xe(c,t-.8,i*.27,.14,hi,!0,r),jt(c,t-.8,i*.42,.34,.16,$e,r)]}).flat()];function To(n,t,e,i,s,r=!1,o=0){const c=[],l=r?i:e,h=r?e:i;for(let d=0;d<s;d++){const f=-l/2+d*l/(s-1);if(c.push(r?jt(n,t+f,h,.55,.05,en,o):jt(n+f,t,.55,h,.05,en,o)),d===s-1)continue;const u=(d%2===0?1:-1)*(h-.55)/2,m=l/(s-1),_=f+m/2;c.push(r?jt(n+u,t+_,.55,m+.55,.05,en,o):jt(n+_,t+u,m+.55,.55,.05,en,o))}return c}const vv=(n,t,e)=>{n.fillStyle="#05101a",n.fillRect(0,0,t,e),n.fillStyle="#f6d24b",n.fillRect(t*.06,e*.08,t*.6,e*.1),n.fillStyle="#58c8ee",[[.06,.8],[.06,.66],[.06,.74],[.06,.5]].forEach(([i,s],r)=>n.fillRect(t*i,e*(.32+r*.16),t*s,e*.07))},Mv=(n,t,e)=>{n.fillStyle="#2146b0",n.fillRect(0,0,t,e);const i=16,s=2,r=t*.052,o=e*.38,a=(t-i*r)/(i+1),c=(e-s*o)/(s+1),l=["PERFBOARD","DESIGNER"];n.textAlign="center",n.textBaseline="middle",n.font=`600 ${o*.82}px monospace`;for(let h=0;h<s;h++)for(let d=0;d<i;d++){const f=a+d*(r+a),u=c+h*(o+c);n.fillStyle="#3a5fd0",n.fillRect(f,u,r,o);const m=l[h][d];m&&(n.fillStyle="#f4f7ff",n.fillText(m,f+r/2,u+o/2))}},yl=()=>[...Qe(1.1,[-11.6,-11.8],[11.6,-11.8],[-11.6,11.8],[11.6,11.8]),jt(0,1.4,26.6,19.5,1,"#080b0f"),{kind:"screen",x:0,z:.4,w:21.8,d:11,paint:vv,on:1},jt(0,12.6,7,2.2,.15,"#c98a33")];function yv(){return[ee(0,-1.3,16.1,25.4,.4,13.21),ee(0,-1.3,16.1,25.4,.4),ee(0,3.6,15.6,15.6,12.81,.4),Zt(0,-4.4,15.6,.4,12.81,.4),Zt(0,-9.3,15.6,9.4,2,.4),...[-1,1].flatMap(n=>[ee(n*7.925,-1.3,.25,25.4,12.81,.4),...[3,8.5].flatMap(t=>[jt(n*8.075,-9.5,.05,7.5,2.2,$e,t),ee(n*8.18,-10,.16,6.6,1.5,t+.35)]),Zt(n*7,-9.25,1.6,9.3,10.81,2.4),Zt(n*4.3,-9.25,3.8,9.3,2.4,10.81),jt(n*5.8,-13.95,3,.1,1.5,n>0?"#65bc71":"#efb344",11.45),jt(n*4.4,-10.7,3.8,5,.02,$e,13.61),ee(n*4.4,-11,3,4.6,.03,13.63)]),...Array.from({length:8},(n,t)=>jt((t-3.5)*1.02,-8,.44,6.8,.7,en,2.4)),Jt(0,-2.6,11,3,"HanRun",13.61,$e),Jt(0,0,10,1.9,"HR961160C",13.61,$e)]}const Sv=(n,t,e)=>{n.scale(t/316,e/278),n.fillStyle="#f5f4ed",n.fillRect(0,0,316,278),n.fillStyle="#c63849",n.fillRect(0,0,316,12),n.fillRect(0,0,99,73),n.fillStyle="#ffffff",n.font="bold 28px Arial",n.fillText("SIM",22,53),n.fillStyle=_r,n.font="bold 36px Arial",n.fillText("SIM800L",128,55),n.fillStyle=$e,n.fillText("CE",48,173),n.fillRect(19,96,268,7),n.fillRect(19,112,147,7),n.fillRect(19,218,119,7),n.fillRect(19,234,90,7),n.lineWidth=10,n.strokeStyle=$e,n.stroke(new Path2D("M184 132h32v32h-32Z M255 132h32v32h-32Z M184 204h32v32h-32Z M233 127v49h-50 M280 181h-26v23h-20v36h23v-17h26v17 M217 188h17"))},Oi=-ar,bv={"w5500-lite":3,"microsd-mini":2},kh={"oled-ssd1306-i2c":yl(),"oled-ssd1306-spi":yl(),"lcd-1602":[...Qe(1.5,[-37.5,-15.5],[37.5,-15.5],[-37.5,15.5],[37.5,15.5]),{kind:"box",x:0,z:1,w:71,d:26,h:6.5,color:"#3a4048",metal:!0},{kind:"screen",x:0,z:1,w:64.5,d:14,paint:Mv,on:6.5}],"mpu6050-gy521":[...Qe(1.2,[-8.4,-5.9],[8.4,-5.9]),Zt(0,-1.4,4,4,.9),Zt(5.4,1.9,3,1.6,1.1),...Pe([-5.2,-3.2],[-5.2,-1],[5.2,-3.2],[5.2,-1]),Jt(-1.5,3.3,11,2.2,"GY-521")],"bme280-i2c":[...Qe(1,[-3.9,-6],[3.9,-6]),ee(0,-3,2.5,2.5,.9),Zt(0,.9,2.8,1.4,.9),...Pe([-3.7,.9],[3.7,.9]),Jt(0,3.4,9,1.9,"BME280")],"bmp280-6pin":[...Qe(1,[-6,-4.4],[6,-4.4]),ee(0,-3,2,2,.8),...Pe([-3.6,-1],[3.6,-1]),Jt(0,1.3,10,2,"BMP280")],"ads1115-module":[...Qe(1.2,[-12.2,-7.2],[12.2,-7.2]),Zt(0,-3,3.6,2,1),...Pe([-6.5,.4],[-4.4,.4],[4.4,.4],[6.5,.4]),Jt(0,3.6,14,2.6,"ADS1115")],"esp-01":[...To(-1.9,-8.9,7.6,4.8,5,!0),Zt(0,-1.6,4.6,4.6,.9),Jt(0,-1.6,4,1.4,"8266",.9,"#c8d0d8"),Zt(1,4,3.2,1.6,1.2),ee(-4.8,-1.9,1.8,2.6,.9)],nrf24l01:[...To(10.9,0,4.8,12.4,6),Zt(.2,-2,3.6,3.6,.9),ee(-.5,3.9,8.6,3,2.3),Jt(-.5,3.9,7,1.7,"16.000",2.3,$e),...Pe([5.4,-5],[5.4,-3.4],[5.4,-.5],[-4.8,-5],[-4.8,-3.4])],"hc-05":[jt(0,-6.1,12.7,24,.9,"#2d7d58"),...To(0,-14.8,9.6,3.6,7,!1,.9),Zt(0,-7.2,5.6,5.6,.8,.9),Zt(0,-.2,4.6,2.2,.8,.9),Jt(0,9.2,9,2.4,"HC-05"),Zt(-3.8,12.9,2.4,1.5,1),ee(3.8,12.9,2.8,2.4,1.2)],"gps-neo6m":[...Qe(1.5,[-10.6,-15.6],[10.6,-15.6],[-10.6,13.2],[10.6,13.2]),ee(0,-5.4,12.6,12.2,2.4),Jt(0,-5.4,9,2.2,"NEO-6M",2.4,$e),ee(-3,4.7,5,3.2,1.6),jt(5.9,4.4,2.6,2.6,.5,en),xe(5.9,4.4,.8,.8,hi,!0,.5),Jt(0,12.3,7,2.2,"GPS")],"sim800l-evb":[...Qe(2,[-16.55,-10.55],[16.55,-10.55],[-16.55,10.55]),ee(-1.6,4,17.5,15.6,2.4),{kind:"screen",x:-1.6,z:4,w:16,d:14,paint:Sv,on:2.4},Jt(-1.7,-6.7,17,2.7,"SIM800L EVB"),ee(-6.5,-10.8,3.3,3.1,.5),xe(-6.5,-10.8,1.3,1.1,en,!0,.5),xe(-6.5,-10.8,.7,.1,"#f9efd6",!1,1.6),jt(-2.2,-11,2.5,1.3,.6,"#f3cf83"),jt(1.6,-11,2.5,1.3,.6,"#a2e3be"),Zt(8,-9.7,3,4.6,1.8),Zt(11.8,-9.7,3,4.6,1.8),Zt(10.6,-.3,3.2,3.2),Zt(-13.7,1.6,4.3,7.8,3.5),Jt(-13.7,1.6,3.9,1.6,"1000",3.5),...Pe([-12.3,-6],[-12.3,-4.2],[9,-4.3],[12,-4.3],[9,2.7],[12,2.7],[12,5],[12,7]),Zt(-2.5,-5,15,16,1.4,Oi-1.4),ee(-2.5,-5,15.6,16,.3,Oi-1.7),...[-10,5].map(n=>ee(n,-5,.6,16,1.4,Oi-1.4)),...[-10,-3].flatMap(n=>[-7.5,-5,-2.5].map(t=>xe(t,n,.7,.05,Wh,!1,Oi-1.75)))],"w5500-lite":[...yv(),Jt(0,12.8,13,1.9,"W5500 Lite"),{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:_r,turn:Math.PI/4,on:Oi-1.2},ee(-6.1,3.3,2.5,3.2,.9,Oi-.9)],"ds3231-module":[...Qe(1.5,[-9,-17],[9,-17]),xe(0,-8.2,7.8,3.2,"#b7bec6",!0),xe(0,-8.2,6,.06,"#dbe0e5",!0,3.2),Jt(0,-8.2,8,2.4,"CR2032",3.28,$e),Zt(-1,4.7,8.2,5.4,1.9),Jt(-1,4.7,7,1.8,"DS3231",1.9,"#c8d0d8"),Zt(6.6,3.9,3,2.2,1.2),...Pe([-7.4,10],[-5.3,10],[5.3,10],[7.4,10]),Jt(0,13.2,7,2.2,"RTC")],"microsd-module":[...Qe(1.3,[-10.3,-19.3],[10.3,-19.3],[-10.3,13.2],[10.3,13.2]),ee(0,-11.6,15.2,17.2,1.8),jt(0,-12.6,11.2,10.6,.06,"#20242a",1.8),Jt(0,-12.6,8.5,2.4,"microSD",1.87),jt(0,-4.6,13.2,2.6,.06,"#8b949e",1.8),Zt(-3,3.9,4.6,2.8,1.2),Zt(4.6,3.9,3,1.8,1.1),...Pe([-3,8.4],[1.5,8.4],[5,8.4]),Jt(0,12.8,12,2.6,"SD CARD")],"microsd-mini":[...Qe(1,[-7.15,4.8],[7.15,4.8]),Zt(0,-3.8,12.2,11.8,1.4),ee(0,-3.9,13,12.2,.3,1.4),...[-1,1].map(n=>ee(n*6.3,-3.9,.4,12.2,1.4)),Zt(-2.2,-6.4,6,2.3,.05,1.7),jt(-2.4,-6.4,5.6,.35,.07,en,1.75),Jt(0,-1.8,9,2.5,"microSD",1.7,$e),...Array.from({length:8},(n,t)=>ee(-4.2+t*1.12,2.4,.45,2.4,.3)),...[-4.2,-1.45,1.3,4.05].flatMap(n=>[ee(n,4.9,1.8,.8,.4),Zt(n,4.9,1.1,.8,.12,.4)])],"lm2596-module":[...Eo(-16,0,3.8,7.5),...Eo(16,0,3.8,7.5),...wo(-5.7,-3.1,8.6,4),Zt(5.4,-2.7,6.6,4.4,1.8),ee(5.4,-6,4.4,1.4,.45),Jt(5.4,-2.7,5.6,1.6,"LM2596",1.8,"#c8d0d8"),...vl(-3,6),Zt(9.2,5.6,3,2.4,1.4)],"mp1584-module":[...wo(4.3,-.5,6.3,3),Zt(-3.4,-2.7,3.6,2.4,1),Jt(-3.4,-2.7,3.2,1,"1584",1,"#c8d0d8"),..._v(-5,3),...Pe([-.2,3],[-.2,4.6])],"mt3608-module":[...wo(-6.8,0,6.3,3),Zt(1.2,-3,2.8,1.8,1),Jt(1.2,-3,2.5,.8,"3608",1,"#c8d0d8"),...vl(6,2.6),...Pe([-1,1.6],[-1,3.4],[10.5,-3.8],[10.5,-2.2])],"tp4056-module":[ee(-10,0,5.6,7.4,2.8),jt(-12.85,0,.12,5.4,1.4,"#20242a",.7),Zt(-.7,0,4.4,3.2,1.4),Jt(-.7,0,3.8,1.1,"TP4056",1.4,"#c8d0d8"),jt(-.7,-5.4,1.2,.8,.5,"#ef4444"),jt(1.5,-5.4,1.2,.8,.5,"#3b82f6"),Zt(6.4,-2.3,2.8,1.8,1),Zt(6.4,2.3,2.3,2.3,1),...Pe([-2.8,5.4],[-.7,5.4],[1.4,5.4])],a4988:[Zt(0,-2,5,5,.9),Jt(0,-2,4.4,1.3,"A4988",.9,"#c8d0d8"),...Ml(0,6.3),...Pe([-2.7,-7.1],[0,-7.1],[2.7,-7.1])],drv8825:[Zt(0,2,5,5,.9),Jt(0,2,4.4,1,"DRV8825",.9,"#c8d0d8"),...Ml(0,-6.3),...Pe([-2.7,7.1],[0,7.1],[2.7,7.1])],"relay-module":[jt(0,-4.2,15.2,19,15.5,Dr),Jt(0,-6.4,12,2.6,"SONGLE",15.5),Jt(0,-2.6,12.5,2.2,"SRD-05VDC",15.5),...xv(0,-20.4,3,6.35,7.6,10),Zt(-4,10.7,2.6,1.7,1),ee(2,10,3,2,1.2),xe(7,10.6,.65,.7,"#ef4444"),...Pe([-4.5,14.6],[-1,14.6],[3,14.6]),Jt(0,18.7,10,2.8,"RELAY")],"dfplayer-mini":[ee(0,-5.4,12.7,10.2,1.8),jt(0,-6.2,9.6,6.6,.06,"#20242a",1.8),Jt(0,-6.2,5,2.4,"TF",1.87),Zt(0,4.4,4.9,3.2,1.2),...Pe([-4.6,8.5],[-1.5,8.5],[1.5,8.5],[4.6,8.5])],"arduino-pro-mini":[{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:_r,turn:Math.PI/4},Jt(0,0,4,1.4,"328P",1.2,"#c8d0d8"),ee(0,-10.5,4,2.8,1.3),xe(0,-10.5,.85,.4,"#2a2f36",!1,1.3),ee(0,10.8,3.4,1.8,.9),...Pe([-2,13.3],[0,13.3],[2,13.3]),...Array.from({length:6},(n,t)=>xe((t-2.5)*Z,-15.2,.6,.03,en,!0)),Jt(0,6.6,8,1.9,"PRO MINI")],"micro-usb-breakout":[ee(0,-4.7,6.9,5.3,2.7),jt(0,-7.4,5.2,.12,1.3,"#20242a",.7),...Qe(1.3,[-5.9,.1],[5.9,.1]),Jt(0,2,6,2.2,"USB")],"pir-hc-sr501":[...Qe(1,[-14,0],[14,0]),jt(0,0,24.2,24.2,3,"#ecece5"),{kind:"dome",x:0,z:0,r:11.5,h:11,color:"#f8f8f3",on:3}],"usb-c-power-breakout":[{kind:"pill",x:0,z:-2.49,w:8.94,d:7.32,h:3.26,color:hi,metal:!0},{kind:"pill",x:0,z:-6.2,w:7,d:.14,h:2.1,color:"#20242a",on:.58},...Pe([-3.63,2.03],[3.63,2.03])],"pam8403-module":[Zt(-.8,-6.6,7.9,4.6,1.6),Jt(-.8,-6.6,6.6,1.6,"PAM8403",1.6,"#c8d0d8"),...Eo(-3.4,1.4,3,5.4),...Pe([5.6,-10],[5.6,-7.6],[5.6,-4.4],[4.6,1.2],[4.6,3]),jt(-1.4,9.3,12.4,9.4,9,"#1c8a78"),ee(6.1,9.3,2.6,9.4,9),{kind:"rod",x:7.4,z:9.3,r:3.4,length:3.4,color:hi,metal:!0,on:4.5},{kind:"rod",x:10.8,z:9.3,r:3,length:11,color:"#dfe3e8",metal:!0,on:4.5}]};function wv(n){return n in kh}function Ev(n,t,e,i,s=!1){var h,d,f;const{group:r,pcb:o}=Hh(n,e,"",i,bv[t],s?_d(e):void 0),a=Ft(e),c=(u,m,_)=>new v(a.centerX+u,Cr+m,a.centerZ+_),l=(u,m=!1)=>n.standard(`breakout:${u}:${m}`,m?{color:u,metalness:1,roughness:.3}:{color:u,roughness:.55});for(const u of(h=kh[t])!=null?h:[]){const m=(d=u.on)!=null?d:0;if(u.kind==="box"){const _=n.box(u.w,u.h,u.d,l(u.color,u.metal),c(u.x,m+u.h/2,u.z));u.turn&&(_.rotation.y=u.turn),o.add(_)}else if(u.kind==="can")o.add(yt(u.r,u.h,l(u.color,u.metal),c(u.x,m+u.h/2,u.z)));else if(u.kind==="screen"){const g=Sn(u.w*24,u.d*24,u.paint),p=new Mt(new xn(u.w,u.d),new Be({map:g,roughness:.3,emissive:"#ffffff",emissiveMap:g,emissiveIntensity:.25}));p.rotation.x=-Math.PI/2,p.position.copy(c(u.x,m+.02,u.z)),o.add(p)}else if(u.kind==="rod"){const _=yt(u.r,u.length,l(u.color,u.metal),c(u.x+u.length/2,m,u.z));_.rotation.z=Math.PI/2,o.add(_)}else if(u.kind==="dome"){const _=n.standard(`breakout-dome:${u.color}`,{color:u.color,roughness:.4,flatShading:!0}),g=new Mt(new vn(u.r,16,6,0,Math.PI*2,0,Math.PI/2),_);g.scale.y=u.h/u.r,g.position.copy(c(u.x,m,u.z)),g.castShadow=!0,o.add(g)}else if(u.kind==="pill"){const _=l(u.color,u.metal),g=u.h/2,p=Math.max(0,u.w-u.h);o.add(n.box(p,u.h,u.d,_,c(u.x,m+g,u.z)));for(const y of[-1,1]){const x=yt(g,u.d,_,c(u.x+y*p/2,m+g,u.z));x.rotation.x=Math.PI/2,o.add(x)}}else be(o,u.text,u.w,u.d,c(u.x,m+.02,u.z),(f=u.color)!=null?f:"#eef3f8")}return r}function Tv(n,t,e){var m;const i=new at,s=Ft(t),r=20,o=1.6,a=2.5,c=.8,l=a+r/2,h=n.standard("sr04-pcb",{color:(m=t.bodyColor)!=null?m:"#1a4fa0",roughness:.45}),d=n.standard("sr04-can",{color:hi,metalness:1,roughness:.3}),f=n.standard("sr04-mesh",{color:"#30353c",roughness:.85});i.add(n.box(s.width,r,o,h,new v(s.centerX,l,c)));for(const _ of t.pinOffsets){const g=_.dx*Z;fa(n,i,g,_.dy*Z,e,a+1.5)}for(const _ of[-1,1]){const g=yt(8,12,d,new v(s.centerX+_*13,l,c+6.8));g.rotation.x=Math.PI/2,i.add(g);const p=yt(6.6,.1,f,new v(s.centerX+_*13,l,c+12.85));p.rotation.x=Math.PI/2,i.add(p)}i.add(n.box(8,3,1.8,d,new v(s.centerX,l+5.6,c+1.7)));const u=Ye("HC-SR04",9,2.4,"#eef3f8");return u.position.set(s.centerX,l,c+.82),i.add(u),i}function Av(n,t){const e=new at,i=Ft(t),s=.5,r=3.2,o=s+r,a=n.standard("bridge-epoxy",{color:"#1b1d20",roughness:.62});e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),ne(e,n,t.pinOffsets,s+1,.5,.3);for(const{dx:c,dy:l}of t.pinOffsets){const h=c*2.54,d=h<i.centerX?i.left:i.right;e.add(n.box(Math.abs(h-d)+.3,.3,.8,n.leadMaterial,new v((h+d)/2,s+1,l*2.54)))}return be(e,"DF10M",i.width*.7,1.6,new v(i.centerX,o+.01,i.centerZ),"#aab3bd"),e}function Rv(n,t){const e=new at,i=Ft(t),s=Math.min(i.width,i.depth)/2,r=1.2,o=9.5,a=new Ze;a.absarc(0,0,s,0,Math.PI*2,!1);const c=new Zn;c.absarc(0,0,1.2,0,Math.PI*2,!0),a.holes.push(c);const l=new He(a,{depth:o,bevelEnabled:!1,curveSegments:32});l.rotateX(-Math.PI/2);const h=new Mt(l,n.blackPlasticMaterial);return h.position.set(i.centerX,r,i.centerZ),h.castShadow=!0,e.add(h),e.add(yt(s-.2,.3,n.blackPlasticMaterial,new v(i.centerX,r+.15,i.centerZ))),be(e,"+",1.8,1.8,new v(i.centerX-s*.62,r+o+.01,i.centerZ)),t.pinOffsets.forEach((d,f)=>{const u=i.centerX+(f===0?-3.25:3.25);e.add(n.lead([new v(d.dx*Z,Nt,d.dy*Z),new v(d.dx*Z,.2,d.dy*Z),new v(u,r+.3,i.centerZ)]))}),e}function Sl(n,t,e){const i=new at,s=Ft(t),r=1.2,o=e.diameter*.75,a=n.standard(`cell-wrap-${e.wrap}`,{color:e.wrap,roughness:.4}),c=n.standard("cell-metal",{color:"#c3c9d0",metalness:.95,roughness:.28});i.add(n.box(s.width,r,s.depth,n.blackPlasticMaterial,new v(s.centerX,r/2,s.centerZ)));for(const f of[-1,1])i.add(n.box(1.6,o,s.depth,n.blackPlasticMaterial,new v(s.centerX+f*(s.width/2-.8),r+o/2,s.centerZ))),i.add(n.box(s.width,o*.5,1,n.blackPlasticMaterial,new v(s.centerX,r+o*.25,s.centerZ+f*(s.depth/2-.5))));const l=e.plusTowardRight.length,h=s.depth/l,d=r+e.diameter/2+.3;return e.plusTowardRight.forEach((f,u)=>{const m=s.back+(u+.5)*h,_=yt(e.diameter/2,e.length-1.5,a,new v(s.centerX,d,m));_.rotation.z=Math.PI/2,i.add(_);const g=s.centerX+(f?1:-1)*(e.length/2-.75),p=yt(e.diameter*.2,1.5,c,new v(g,d,m));p.rotation.z=Math.PI/2,i.add(p)}),ne(i,n,t.pinOffsets,r*.5,.8,.4),i}function Pv(n,t,e){const i=new at,s=Ft(t),r=1,o=5.5,a=n.standard("resonator-orange",{color:"#d78736",roughness:.6});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=Ye(e||"4.00",s.width*.8,1.6,"#47321c");return c.position.set(s.centerX,r+o*.6,s.front+.01),i.add(c),t.pinOffsets.forEach((l,h)=>{i.add(n.lead([new v(l.dx*Z,Nt,l.dy*Z),new v(l.dx*Z,.2,l.dy*Z),new v(s.centerX+(h-1)*2.5,r+.2,s.centerZ)]))}),i}function Cv(n,t){const e=new at,i=Ft(t),s=2.2,r=3.2,o=i.centerX+.4,a=n.standard("coin-cell",{color:"#c3c9d0",metalness:.95,roughness:.28}),c=n.standard("coin-clip",{color:"#d8dde3",metalness:.9,roughness:.3});e.add(yt(Math.min(i.width,i.depth)/2,s,n.blackPlasticMaterial,new v(i.centerX,s/2,i.centerZ))),e.add(yt(10,r,a,new v(o,s+r/2,i.centerZ))),be(e,"CR2032 +",11,2.6,new v(o,s+r+.01,i.centerZ),"#5b6570");const h=t.pinOffsets[0].dx*Z;return e.add(n.box(8,.4,4,c,new v(h+3.2,s+r+.25,i.centerZ))),e.add(n.box(.4,s+r,4,c,new v(h-.6,(s+r)/2,i.centerZ))),ne(e,n,t.pinOffsets,s*.5,.6,.4),e}function Lv(n,t,e){const i=new at,s=Ft(t),r=.8,o=3.5,a=n.standard("crystal-can",{color:"#c3c9d0",metalness:.95,roughness:.3}),c=(l,h,d,f)=>{const u=h/2,m=(l-h)/2,_=new Ze;_.absarc(m,0,u,-Math.PI/2,Math.PI/2,!1),_.absarc(-m,0,u,Math.PI/2,Math.PI*1.5,!1),_.closePath();const g=new He(_,{depth:d,bevelEnabled:!1,curveSegments:24});g.rotateX(-Math.PI/2);const p=new Mt(g,a);p.position.set(s.centerX,f,s.centerZ),p.castShadow=!0,i.add(p)};return c(s.width,s.depth,.45,r),c(s.width-.5,s.depth-.5,o-.35,r+.35),be(i,e||"HC-49US",s.width*.72,1.5,new v(s.centerX,r+o+.01,s.centerZ),"#424951"),t.pinOffsets.forEach((l,h)=>{i.add(n.lead([new v(l.dx*Z,Nt,l.dy*Z),new v(l.dx*Z,.2,l.dy*Z),new v(s.centerX+(h===0?-2.44:2.44),r+.2,s.centerZ)]))}),i}function Dv(n,t){const e=Math.sqrt(n*n-t*t),i=Math.asin(t/n),s=new Ze;return s.moveTo(-e,t),s.lineTo(e,t),s.absarc(0,0,n,i,-i,!0),s.lineTo(-e,-t),s.absarc(0,0,n,Math.PI+i,Math.PI-i,!0),s}function bl(n,t,e,i,s,r,o){const a=new Mt(new He(Dv(n,t),{depth:e,bevelEnabled:!1,curveSegments:16}),o);return a.rotation.y=Math.PI/2,a.position.set(i,s,r),a.castShadow=!0,a}function Iv(n,t){const e=new at,i=t.pinOffsets.map(({dx:M,dy:E})=>new v(M*Z,0,E*Z)),s=(i[0].z+i[i.length-1].z)/2,r=10.05,o=7.55,a=.3,c=a+o,l=i[0].x-.9*Z,h=4.9,d=25.1-h,f=l-h,u=f-d,m=n.standard("motor-can",{color:"#b9c1ca",metalness:.9,roughness:.35}),_=n.standard("motor-cap",{color:"#e9e4d6",roughness:.6}),g=n.standard("motor-tab",{color:"#d9c27a",metalness:.9,roughness:.35}),p=n.standard("motor-vent",{color:"#3b3f45",roughness:.8}),y=n.standard("motor-shaft",{color:"#dfe3e8",metalness:.9,roughness:.25}),x=(M,E,b,T)=>{const L=yt(M,E,T,new v(b+E/2,c,s));return L.rotation.z=Math.PI/2,L};e.add(bl(r,o,d,u,c,s,m)),e.add(bl(r-.35,o-.3,h,f,c,s,_)),e.add(n.box(1.4,.1,4,p,new v(f+h*.55,c+o-.25,s))),e.add(x(3.075,1.7,u-1.7,m)),e.add(x(1,8,u-8,y));for(const M of i){const E=l-.5,b=M.x+.6;e.add(n.box(b-E,.4,2.2,g,new v((E+b)/2,c,M.z))),e.add(n.lead([new v(M.x,c+.2,M.z),new v(M.x,Nt,M.z)]))}return e}function Uv(n,t){const e=new at,i=Ft(t),s=10.7,r=6.5,o=3.5,a=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(i.width-o,s-.6,i.depth-.4,n.blackPlasticMaterial,new v(i.left+(i.width-o)/2,(s-.6)/2,i.centerZ))),e.add(n.box(o,s,i.depth,n.blackPlasticMaterial,new v(i.right-o/2,s/2,i.centerZ)));const c=(l,h,d,f=a)=>{const u=yt(l,h,f,new v(d,r,i.centerZ));return u.rotation.z=Math.PI/2,u};e.add(c(3.2,.1,i.right+.01)),e.add(c(1,1.2,i.right-.5,n.leadMaterial));for(const l of t.pinOffsets){const h=l.dx*Z,d=l.dy*Z,f=d>=i.back&&d<=i.front;e.add(n.lead(f?[new v(h,Nt,d),new v(h,.6,d)]:[new v(h,Nt,d),new v(h,3,d),new v(h,3,i.back+.3)]))}return e}function wl(n,t,e,i,s){const r=new at,o=Ft(t),a=1,c=n.standard(`dht-${e}`,{color:e,roughness:.6}),l=n.standard("dht-vent",{color:"#30353c",roughness:.8});r.add(n.box(o.width,i,o.depth,c,new v(o.centerX,a+i/2,o.centerZ)));const h=Math.max(3,Math.floor(o.width/2.4)),d=Math.max(3,Math.floor(i*.55/2.4));for(let u=0;u<h;u++)for(let m=0;m<d;m++){const _=o.left+(u+.5)*o.width/h,g=a+i*.92-(m+.5)*2.4;r.add(n.box(1.2,1.5,.06,l,new v(_,g,o.front+.02)))}const f=Ye(s,o.width*.7,1.8,"#4b5563");return f.position.set(o.centerX,a+i*.2,o.front+.01),r.add(f),ne(r,n,t.pinOffsets,a+.3,.5,.3),r}function Nv(n,t){const e=new at,i=Ft(t),s=.5,r=4.5,o=s+r,a=n.standard("dip-switch-red",{color:"#b5282e",roughness:.5}),c=n.standard("dip-switch-actuator",{color:"#f5efe2",roughness:.55});return e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),[...new Set(t.pinOffsets.map(h=>h.dx))].sort((h,d)=>h-d).forEach((h,d)=>{const f=h*Z;e.add(n.box(1.8,.08,3.1,n.blackPlasticMaterial,new v(f,o+.02,i.centerZ))),e.add(n.box(1.45,.75,1.25,c,new v(f,o+.4,i.centerZ+.7))),be(e,String(d+1),1.7,1.1,new v(f,o+.01,i.front-.9))}),be(e,"ON",Math.min(i.width-1,4),1.1,new v(i.centerX,o+.01,i.back+1)),ne(e,n,t.pinOffsets,s+.3),e}function Ov(n,t){const e=new at,i=Ft(t),s=9.55,r=7,o=.5,a=11,c=o+a/2,l=i.left+s,h=l+r,d=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3}),f=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),u=n.standard("pot-body",{color:"#2d3138",roughness:.55}),m=s*.45,_=s-m+1;e.add(n.box(_,a,i.depth,u,new v(i.left+_/2,c,i.centerZ))),e.add(n.box(m,a+.3,i.depth+.2,d,new v(l-m/2,c,i.centerZ)));const g=(p,y,x,M)=>{const E=yt(p,y,M,new v(x+y/2,c,i.centerZ));return E.rotation.z=Math.PI/2,E};return e.add(g(3.5,r,l,d)),e.add(g(3,i.right-h,h,f)),e.add(n.box(.5,6.1,.7,n.blackPlasticMaterial,new v(i.right-.1,c,i.centerZ))),ne(e,n,t.pinOffsets,o+.2,.9,.4),e}function Fv(n,t){const e=new at,i=Ft(t),s=4.85,r=2,o=4.5,a=r+o,c=n.standard("mic-can",{color:"#9aa3ad",metalness:.9,roughness:.35}),l=n.standard("mic-felt",{color:"#1d2025",roughness:.95});return e.add(yt(s,o,c,new v(i.centerX,r+o/2,i.centerZ))),e.add(yt(s-.9,.08,l,new v(i.centerX,a+.04,i.centerZ))),ne(e,n,t.pinOffsets,r+.2,.45,.45),e}function zv(n,t,e){const i=new at,s=Ft(t),r=1,o=6.5,a=n.standard("film-capacitor-red",{color:"#b62a32",roughness:.5});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=e?mi(e,"F"):void 0,l=c!==void 0?yr(c,"F"):e||"MKS 2",h=Ye(l,s.width*.84,1.5,"#f0d9b1");return h.position.set(s.centerX,r+o*.58,s.front+.01),i.add(h),be(i,"WIMA",s.width*.8,1.3,new v(s.centerX,r+o+.01,s.centerZ),"#f0d9b1"),t.pinOffsets.forEach((d,f)=>{i.add(n.lead([new v(d.dx*Z,Nt,d.dy*Z),new v(d.dx*Z,.2,d.dy*Z),new v(s.centerX+(f===0?-2.5:2.5),r+.2,s.centerZ)]))}),i}function Bv(n,t){const e=new at,i=Ft(t),s=2,r=8,o=8.7,a=15.6,c=s+r+o,l=E=>new v(i.centerX,E,i.centerZ),h=n.standard("footswitch-base",{color:"#1d4f94",roughness:.5}),d=n.standard("footswitch-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),f=n.standard("footswitch-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),u=n.standard("footswitch-cap",{color:"#dfe3e8",metalness:.9,roughness:.25});e.add(n.box(i.width,r,i.depth,h,l(s+r/2))),e.add(n.box(a,o,a,d,l(s+r+o/2)));const m=9;e.add(yt(6,m,f,l(c+m/2))),e.add(yt(7.6,.6,d,l(c+2.2)));const _=new Mt(new Se(8.1,8.1,2.4,6),d);_.rotation.y=Math.PI/6,_.position.copy(l(c+3.8)),_.castShadow=!0,e.add(_);const g=c+m,p=2.4,y=3;e.add(yt(3.2,p,d,l(g+p/2)));const x=g+p;e.add(yt(4.7,y,u,l(x+y/2)));const M=new Mt(new vn(4.7,32,12,0,Math.PI*2,0,Math.PI/2),u);M.scale.y=.3,M.position.copy(l(x+y)),M.castShadow=!0,e.add(M);for(const{dx:E,dy:b}of t.pinOffsets)e.add(n.box(1.9,s-Nt,.5,n.leadMaterial,new v(E*Z,(s+Nt)/2,b*Z)));return e}function Hv(n,t,e){const i=new at,s=Ft(t),r=.4,o=3.2,a=r+o,c=a+3.4,l=n.standard("fuse-clip",{color:"#cfd5db",metalness:.9,roughness:.3}),h=n.standard("fuse-glass",{color:"#d9eef7",roughness:.08,transparent:!0,opacity:.45}),d=n.standard("fuse-element",{color:"#8f9aa5",metalness:.8,roughness:.4});i.add(n.box(s.width,o,s.depth,n.blackPlasticMaterial,new v(s.centerX,r+o/2,s.centerZ)));for(const u of[-1,1])i.add(n.box(1.2,c+2.8-a,s.depth,n.blackPlasticMaterial,new v(s.centerX+u*(s.width/2-.6),(a+c+2.8)/2,s.centerZ)));const f=(u,m,_,g=l)=>{const p=yt(u,m,g,new v(_,c,s.centerZ));return p.rotation.z=Math.PI/2,p};i.add(f(2.3,15,s.centerX,h)),i.add(f(.12,15,s.centerX,d));for(const u of[-1,1]){const m=s.centerX+u*7.4;i.add(f(2.5,5.2,m)),i.add(n.box(4,c-a,.35,l,new v(m,(a+c)/2,s.centerZ-2.6))),i.add(n.box(4,c-a,.35,l,new v(m,(a+c)/2,s.centerZ+2.6)))}if(e){const u=Ye(e,s.width*.4,1.6,"#e2e8f0");u.position.set(s.centerX,r+o/2,s.front+.01),i.add(u)}ne(i,n,t.pinOffsets,r+.3,.8,.5);for(const u of t.pinOffsets){const m=u.dx*Z,_=s.centerX+Math.sign(m-s.centerX)*7.4;i.add(n.box(Math.abs(m-_)+.8,.35,1.6,l,new v((m+_)/2,a+.18,s.centerZ)))}return i}function Gv(n,t){const e=new at,i=Ft(t),s=1.2,r=6.95,o=n.standard("ir-receiver-body",{color:"#17191c",roughness:.35}),a=i.depth-1,c=i.back;e.add(n.box(i.width,r,a,o,new v(i.centerX,s+r/2,c+a/2)));const l=new Mt(new vn(1,24,16,0,Math.PI*2,0,Math.PI/2),o);return l.rotation.x=Math.PI/2,l.scale.set(1.9,1.1,2.1),l.position.set(i.centerX,s+r*.62,c+a),l.castShadow=!0,e.add(l),ne(e,n,t.pinOffsets,s+.3,.5,.4),e}function Vv(n,t){const e=new at,i=Ft(t),s=7,r=1.5,o=.6,a=n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}),c=n.standard("jst-pin",{color:"#d9c27a",metalness:.9,roughness:.35});e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,r/2,i.centerZ)));const l=s-r,h=r+l/2;e.add(n.box(i.width,l,o,a,new v(i.centerX,h,i.front-o/2))),e.add(n.box(o,l,i.depth,a,new v(i.left+o/2,h,i.centerZ))),e.add(n.box(o,l,i.depth,a,new v(i.right-o/2,h,i.centerZ)));const d=Math.min(2.4,i.width*.3),f=(i.width-d)/2;for(const u of[-1,1])e.add(n.box(f,l,o,a,new v(i.centerX+u*(d+f)/2,h,i.back+o/2)));for(const u of t.pinOffsets)e.add(n.box(.64,s-.5-r,.64,c,new v(u.dx*Z,r+(s-.5-r)/2,u.dy*Z)));return ne(e,n,t.pinOffsets,r,.64,.64),e}const El={4:[["1","2","3","A"],["4","5","6","B"],["7","8","9","C"],["*","0","#","D"]],3:[["1","2","3"],["4","5","6"],["7","8","9"],["*","0","#"]]};function Wv(n,t){var I;const e=new at,i=Ft(t),s=t.pinOffsets.map(({dx:z,dy:q})=>new v(z*Z,0,q*Z)),r=s.length-4,o=(s[0].x+s[s.length-1].x)/2,a=70,c=77,l=1,h=.3,d=h+l,f=i.back,u=f+c,m=n.standard("keypad-face",{color:"#1d2026",roughness:.7}),_=n.standard("keypad-ribbon",{color:"#56606c",roughness:.5}),g=n.standard("keypad-trace",{color:"#c9cfd6",metalness:.6,roughness:.4}),p=n.standard("keypad-socket-hole",{color:"#05070a",roughness:.9});e.add(n.box(a,l,c,m,new v(o,h+l/2,f+c/2)));const y=6.5,x=3,M=(a-2*y-(r-1)*x)/r,E=(c-2*y-3*x)/4;((I=El[r])!=null?I:El[4]).forEach((z,q)=>z.forEach((C,N)=>{const B=o-a/2+y+N*(M+x)+M/2,j=f+y+q*(E+x)+E/2,H=/[A-D]/.test(C),k=C==="*"||C==="#",K=H?"#d6453d":k?"#2f6fdb":"#e9ecef";e.add(n.box(M,.3,E,n.standard(`keypad-key:${K}`,{color:K,roughness:.55}),new v(B,d+.15,j))),be(e,C,M*.6,E*.6,new v(B,d+.32,j),H||k?"#ffffff":"#1c1f23")}));const b=-3*Z,T=.5*Z,L=2.5,S=(s.length-.4)*Z,A=b-u+1;e.add(n.box(S,.2,A,_,new v(o,h+.1,u-.5+A/2)));for(const z of s)e.add(n.box(.5,.05,A,g,new v(z.x,h+.22,u-.5+A/2)));e.add(n.box(s.length*Z,L,T-b,n.blackPlasticMaterial,new v(o,h+L/2,(b+T)/2)));for(const z of s)e.add(n.box(.9,.05,.9,p,new v(z.x,h+L+.02,z.z))),e.add(n.lead([new v(z.x,h+L-.4,z.z),new v(z.x,Nt,z.z)]));return e}function kv(n,t){const e=new at,i=Ft(t),s=n.standard("jumper-blue",{color:"#2458bc",roughness:.48});e.add(n.box(i.width,5.8,i.depth,s,new v(i.centerX,5.5,i.centerZ))),e.add(n.box(i.width,.45,i.depth+.25,s,new v(i.centerX,8.4,i.centerZ)));const r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});for(const o of t.pinOffsets){const a=o.dx*Z,c=o.dy*Z;e.add(n.box(Z-.06,2.5,Z-.06,n.blackPlasticMaterial,new v(a,1.25,c))),e.add(n.box(.64,3.2-Nt,.64,r,new v(a,(3.2+Nt)/2,c)))}return e}function Xv(n,t){const e=new at,i=Ft(t),s=.5,r=8.5,o=s+r,a=n.standard("latching-housing",{color:"#2b4a73",roughness:.5}),c=n.standard("latching-plunger",{color:"#e5e7eb",roughness:.45});return e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(3.6,4,3.6,c,new v(i.centerX,o+2,i.centerZ))),e.add(n.box(2.2,.06,2.2,n.standard("latching-plunger-top",{color:"#cbd0d6",roughness:.5}),new v(i.centerX,o+4.03,i.centerZ))),ne(e,n,t.pinOffsets,s+.3,.5,.3),e}function qv(n,t){const e=new at,i=Ft(t),s=2.55,r=1.8,o=2,a=r+o,c=n.standard("ldr-ceramic",{color:"#d4b98a",roughness:.7}),l=n.standard("ldr-face",{color:"#f0dbb3",roughness:.65}),h=n.standard("ldr-track",{color:"#aa4e27",roughness:.65});e.add(yt(s,o,c,new v(i.centerX,r+o/2,i.centerZ))),e.add(yt(s-.2,.08,l,new v(i.centerX,a+.04,i.centerZ)));const d=[];for(let f=0;f<7;f++){const u=(f-3)*.55,m=Math.sqrt(Math.pow(s-.5,2)-u*u),_=f%2===0?1:-1;d.push(new v(i.centerX-_*m,a+.12,i.centerZ+u)),d.push(new v(i.centerX+_*m,a+.12,i.centerZ+u))}return e.add(n.bentWire(d,.1,h)),t.pinOffsets.forEach((f,u)=>{e.add(n.lead([new v(f.dx*Z,Nt,f.dy*Z),new v(f.dx*Z,.4,f.dy*Z),new v(i.centerX+(u===0?-1.7:1.7),r+.3,i.centerZ)]))}),e}function Zv(n,t){const e=new at,i=Ft(t),s=.5,r=8,o=s+r,a=n.standard("bargraph-housing",{color:"#2a2a2e",roughness:.6}),c=n.standard("bargraph-red",{color:"#d02a3a",emissive:"#d02a3a",emissiveIntensity:.18,roughness:.35});e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ)));const l=[...new Set(t.pinOffsets.map(h=>h.dx))];for(const h of l)e.add(n.box(1.3,.1,i.depth*.45,c,new v(h*Z,o+.04,i.centerZ)));return ne(e,n,t.pinOffsets,s+.3,.5,.3),e}function Tl(n,t,e){const i=new at,s=Ft(t),r=M=>new v(s.centerX,M,s.centerZ),o=n.blackPlasticMaterial,a=n.standard("panel-button-nut",{color:"#c4cad2",metalness:.95,roughness:.3}),c=n.standard("panel-button-collar",{color:"#8e98a3",metalness:.6,roughness:.45}),l=n.standard(`panel-button-cap:${e}`,{color:e,roughness:.4}),h=1.5,d=9,f=7,u=h+d,m=u+f;i.add(yt(4.6,d,o,r(h+d/2))),i.add(yt(3.5,f,o,r(u+f/2)));const _=new Mt(new Se(5.9,5.9,2.2,6),a);_.rotation.y=Math.PI/6,_.position.copy(r(u+3)),_.castShadow=!0,i.add(_);const g=1.4,p=3.2;i.add(yt(5,g,c,r(m+g/2)));const y=m+g-.4;i.add(yt(4.3,p,l,r(y+p/2)));const x=new Mt(new vn(4.3,32,12,0,Math.PI*2,0,Math.PI/2),l);x.scale.y=.25,x.position.copy(r(y+p)),x.castShadow=!0,i.add(x);for(const{dx:M,dy:E}of t.pinOffsets)i.add(n.box(.5,h-Nt,2.4,n.leadMaterial,new v(M*Z,(h+Nt)/2,E*Z)));return i}function Yv(n,t){const e=new at,i=Ft(t),s=3,r=2.92,o=.4,a=15,c=i.right-r,l=i.left+s,h=o+a/2,d=n.blackPlasticMaterial,f=n.standard("jack-chrome",{color:"#dfe3e8",metalness:1,roughness:.2}),u=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(c-l,a,i.depth,d,new v((c+l)/2,h,i.centerZ))),e.add(n.box(s,a*.72,11.4,d,new v(i.left+s/2,h,i.centerZ)));const m=(p,y,x,M)=>{const E=yt(p,y,M,new v(x+y/2,h,i.centerZ));return E.rotation.z=Math.PI/2,E};e.add(m(4.35,r,c,f)),e.add(m(5.2,.5,c,f)),e.add(m(3.2,.1,i.right,u));const _=(c+l)/2,g=o+a+.01;return be(e,"6.35",9,3.4,new v(_,g,i.centerZ-1.2),"#8b949e"),be(e,t.id==="phone-jack-stereo"?"STEREO":"MONO",9,2,new v(_,g,i.centerZ+2),"#8b949e"),ne(e,n,t.pinOffsets,o+.3,.9,.4),e}const ds=new v;function rn(n,t,e,i,s,r){const o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;ds.copy(t),ds[i]=0,ds.normalize();const l=.5*o/(o+a),h=1-ds.angleTo(n)/c;return Math.sign(ds[e])===1?h*l:a/(o+a)+l+l*(1-h)}class Al extends xi{constructor(t=1,e=1,i=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,i/2,r),super(1,1,1,s,s,s),s===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const a=new v,c=new v,l=new v(t,e,i).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,u=h.length/6,m=new v,_=.5/s;for(let g=0,p=0;g<h.length;g+=3,p+=2)switch(a.fromArray(h,g),c.copy(a),c.x-=Math.sign(c.x)*_,c.y-=Math.sign(c.y)*_,c.z-=Math.sign(c.z)*_,c.normalize(),h[g+0]=l.x*Math.sign(a.x)+c.x*r,h[g+1]=l.y*Math.sign(a.y)+c.y*r,h[g+2]=l.z*Math.sign(a.z)+c.z*r,d[g+0]=c.x,d[g+1]=c.y,d[g+2]=c.z,Math.floor(g/u)){case 0:m.set(1,0,0),f[p+0]=rn(m,c,"z","y",r,i),f[p+1]=1-rn(m,c,"y","z",r,e);break;case 1:m.set(-1,0,0),f[p+0]=1-rn(m,c,"z","y",r,i),f[p+1]=1-rn(m,c,"y","z",r,e);break;case 2:m.set(0,1,0),f[p+0]=1-rn(m,c,"x","z",r,t),f[p+1]=rn(m,c,"z","x",r,i);break;case 3:m.set(0,-1,0),f[p+0]=1-rn(m,c,"x","z",r,t),f[p+1]=1-rn(m,c,"z","x",r,i);break;case 4:m.set(0,0,1),f[p+0]=1-rn(m,c,"x","y",r,t),f[p+1]=1-rn(m,c,"y","x",r,e);break;case 5:m.set(0,0,-1),f[p+0]=rn(m,c,"x","y",r,t),f[p+1]=1-rn(m,c,"y","x",r,e);break}}}function $v(n,t){const e=new at,i=Ft(t),s=.6,r=2.3;e.add(n.box(i.width,r,i.depth,n.blackPlasticMaterial,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width-.3,.35,i.depth-.3,n.leadMaterial,new v(i.centerX,s+r,i.centerZ)));const o=Math.min(i.width,i.depth)*.28;e.add(yt(o+.3,.25,n.blackPlasticMaterial,new v(i.centerX,s+r+.22,i.centerZ))),e.add(yt(o,1.8,n.standard("button-red",{color:"#d9413c",roughness:.45}),new v(i.centerX,s+r+1,i.centerZ)));for(const a of[-1,1])for(const c of[-1,1])e.add(yt(.25,.12,n.blackPlasticMaterial,new v(i.centerX+a*(i.width/2-.65),s+r+.22,i.centerZ+c*(i.depth/2-.65))));return ne(e,n,t.pinOffsets,s+.4),e}function jv(n,t){const e=new at,{width:i,depth:s,centerX:r,centerZ:o}=Ft(t),a=t.pinOffsets.length===4,c=n.blackPlasticMaterial,l=a?3.5:4,h=a?4.3:6,d=l-.8,f=new Mt(new Al(i,d,s,2,.18),c);f.position.set(r,.6+d/2,o),f.castShadow=!0;const u=new Mt(new Al(i-.1,.22,s-.1,2,.1),n.leadMaterial);u.position.set(r,l-.1,o),u.receiveShadow=!0,e.add(f,u);for(const y of[-1,1])for(const x of[-1,1]){const M=r+y*(i/2-.7),E=o+x*(s/2-.7);e.add(n.box(.85,.7,.85,c,new v(M,.35,E)));const b=n.ball(new v(M,l,E),a?.35:.48,c);b.scale.y=.25,e.add(b)}const m=a?n.standard("button-ivory",{color:"#eee6c9",roughness:.5}):c,_=a?1.75:1.49;e.add(yt(_+.27,.14,c,new v(r,l+.05,o)));const g=[new J(_+.14,l),new J(_,h-.21),new J(_-.04,h-.08),new J(_-.13,h-.01),new J(_-.24,h),new J(0,h)],p=new Mt(new $n(g,40),m);if(p.position.set(r,0,o),p.castShadow=!0,e.add(p),a){ne(e,n,t.pinOffsets,1.15,.3,.7);for(const y of t.pinOffsets){const x=y.dx*Z,M=y.dy*Z,E=r+Math.sign(x-r)*(i/2-.3)-x,b=o+Math.sign(M-o)*2.25-M,T=n.box(Math.hypot(E,b),.3,.7,n.leadMaterial,new v(x+E/2,1,M+b/2));T.rotation.y=-Math.atan2(b,E),e.add(T)}}else ne(e,n,t.pinOffsets,.95,.28,.55);return e}function Kv(n,t){var u;const e=new at,i=Ft(t),s=10,r=13,o=.4,a=i.left+s,c=o+6.5,l=n.standard(`rca-housing:${t.id}`,{color:(u=t.bodyColor)!=null?u:"#1c1f23",roughness:.55}),h=n.standard("rca-nickel",{color:"#d3d8de",metalness:1,roughness:.25}),d=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(s,r,i.depth,l,new v(i.left+s/2,o+r/2,i.centerZ)));const f=(m,_,g,p)=>{const y=yt(m,_,p,new v(g+_/2,c,i.centerZ));return y.rotation.z=Math.PI/2,y};return e.add(f(4.15,i.right-a,a,h)),e.add(f(1.6,.1,i.right,d)),e.add(f(2.6,.06,i.right,l)),e.add(f(1.5,.12,i.right,d)),ne(e,n,t.pinOffsets,o+.3,2*Z*.16,.3),e}function Jv(n,t,e){const i=new at,s=Ft(t),r=.4,o=10.8,a=n.standard("relay-blue",{color:"#24658d",roughness:.48});i.add(n.box(s.width-.2,.8,s.depth-.2,n.blackPlasticMaterial,new v(s.centerX,r+.4,s.centerZ))),i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+.7+o/2,s.centerZ)));const c=r+.7+o+.01;be(i,"G5V-2",s.width*.75,2.2,new v(s.centerX,c,s.centerZ-1.8)),be(i,e||"DPDT RELAY",s.width*.75,1.5,new v(s.centerX,c,s.centerZ+1.2));const l=t.pinOffsets[0];return i.add(yt(.45,.03,n.blackPlasticMaterial,new v(l.dx*Z,c,l.dy*Z))),ne(i,n,t.pinOffsets,r+.3,.5,.4),i}function Qv(n,t){const e=new at,i=t.pinOffsets.reduce((h,d)=>h+d.dx*Z,0)/t.pinOffsets.length,s=3,r=.7,o=4.5,a=2.5,c=new rr({color:"#eef3f8",transparent:!0,opacity:.38,roughness:.12,clearcoat:1,depthWrite:!1});e.add(yt(2.9,r,c,new v(i,s+r/2,0))),e.add(yt(a,o,c,new v(i,s+r+o/2,0)));const l=new Mt(new vn(a,32,16,0,Math.PI*2,0,Math.PI/2),c);return l.position.set(i,s+r+o,0),l.castShadow=!0,e.add(l),t.pinOffsets.forEach((h,d)=>{const f=i+(d-1.5)*1.27;e.add(n.lead([new v(h.dx*Z,Nt,h.dy*Z),new v(h.dx*Z,1.2,h.dy*Z),new v(f,s,0),new v(f,s+2.3,0)]))}),["#ef4444","#22c55e","#3b82f6"].forEach((h,d)=>{const f=n.standard(`rgb-emitter:${h}`,{color:h,emissive:h,emissiveIntensity:.3,roughness:.3});e.add(n.box(.7,.5,.8,f,new v(i+(d-1)*1.1,s+2.5,.15)))}),e}function tM(n,t){const e=new at,i=Ft(t),s=1.5,r=11,o=2,a=s+r+o,c=n.blackPlasticMaterial,l=n.standard("rocker-top",{color:"#2d3137",roughness:.6}),h=n.standard("rocker-mark",{color:"#eef2f5",roughness:.5});e.add(n.box(19,r,13,c,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width,o,i.depth,c,new v(i.centerX,s+r+o/2,i.centerZ)));const d=new at;d.position.set(i.centerX,a,i.centerZ),d.rotation.z=.12;const f=2;d.add(n.box(18,3,12,l,new v(0,f-1.5,0))),d.add(n.box(.7,.08,4,h,new v(-4.5,f+.04,0)));const u=new Mt(new li(1.1,1.65,32),h);u.rotation.x=-Math.PI/2,u.position.set(4.5,f+.03,0),d.add(u),e.add(d);for(const{dx:m,dy:_}of t.pinOffsets)e.add(n.box(.8,s-Nt,2.8,n.leadMaterial,new v(m*Z,(s+Nt)/2,_*Z)));return e}function eM(n,t){const e=new at,i=Ft(t),s=.5,r=4.4,o=2.1,a=s+r+o,c=n.standard("encoder-metal",{color:"#b9c1ca",metalness:.9,roughness:.35}),l=n.standard("encoder-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45});e.add(n.box(i.width-.4,r,i.depth-.4,n.blackPlasticMaterial,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width,o,i.depth,c,new v(i.centerX,s+r+o/2,i.centerZ)));const h=5,d=13;e.add(yt(3.5,h,c,new v(i.centerX,a+h/2,i.centerZ)));const f=a+h,u=d-3.5;e.add(yt(3,u,l,new v(i.centerX,f+u/2,i.centerZ))),e.add(yt(3.05,7,n.standard("encoder-knurl",{color:"#9aa3ad",metalness:.85,roughness:.6}),new v(i.centerX,f+d-3.5,i.centerZ))),e.add(n.box(4,.06,.5,n.blackPlasticMaterial,new v(i.centerX,f+d+.02,i.centerZ)));for(const m of t.pinOffsets){const _=m.dx*Z,g=m.dy*Z,p=Math.min(Math.max(g,i.back+.6),i.front-.6);e.add(n.lead([new v(_,Nt,g),new v(_,s+.6,g),new v(_,s+.6,p)]))}return e}function nM(n,t){const e=Math.sqrt(n*n-t*t),i=Math.acos(t/n),s=new Ze;return s.moveTo(t,-e),s.lineTo(t,e),s.absarc(0,0,n,i,2*Math.PI-i,!1),s}function iM(n,t){const e=new at,i=Ft(t),s=i.width/2,r=(E,b=0,T=0)=>new v(i.centerX+b,E,i.centerZ+T),o=n.standard("rotary-wafer",{color:"#e4dcc4",roughness:.6}),a=n.standard("rotary-body",{color:"#2a2e34",roughness:.55}),c=n.standard("rotary-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),l=n.standard("rotary-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),h=n.standard("rotary-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),d=2,f=3,u=14,m=d+f+u;e.add(yt(s-.6,f,o,r(d+f/2))),e.add(yt(s,u,a,r(d+f+u/2))),e.add(n.box(2.8,1.2,3.2,a,r(m+.6,0,-10.8)));const _=.5;e.add(yt(8.2,_,c,r(m+_/2)));const g=n.box(4,_,1.6,c,r(m+_/2,8.6,-6.6));g.rotation.y=.65,e.add(g);const p=m+9.5;e.add(yt(4.75,p-m,l,r((m+p)/2)));const y=new Mt(new Se(8.1,8.1,2.4,6),c);y.rotation.y=Math.PI/6,y.position.copy(r(m+4.2)),y.castShadow=!0,e.add(y);const x=15,M=new Mt(new He(nM(3,1.5),{depth:x,bevelEnabled:!1,curveSegments:16}),h);M.rotation.x=-Math.PI/2,M.position.copy(r(p)),M.castShadow=!0,e.add(M);for(const{dx:E,dy:b}of t.pinOffsets){const T=E*Z,L=b*Z,S=n.box(1.6,d-Nt,.5,n.leadMaterial,new v(T,(d+Nt)/2,L));S.rotation.y=-Math.atan2(L-i.centerZ,T-i.centerX),e.add(S)}return e}const sM=.54,rM=.8;function oM(n,t){const e=new at,i=Ft(t),[s,r]=t.pinOffsets,o=Math.abs(r.dx-s.dx)===1,a=o?sM:1,c=o?rM:1,l=.3,h=8.5*c,d=l+h,f=n.standard("terminal-green",{color:"#218454",roughness:.48}),u=n.standard("terminal-recess",{color:"#0b261b",roughness:.8});return e.add(n.box(i.width,h,i.depth,f,new v(i.centerX,l+h/2,i.centerZ))),t.pinOffsets.forEach((m,_)=>{const g=m.dx*Z,p=i.back+i.depth*.43;e.add(yt(1.8*a,.1,u,new v(g,d+.02,p))),e.add(yt(1.4*a,.16,n.leadMaterial,new v(g,d+.06,p)));const y=n.box(2.4*a,.03,.35*a,u,new v(g,d+.15,p));y.rotation.y=Math.PI/5,e.add(y),e.add(n.box(3.4*a,3.2*c,.06,u,new v(g,l+3.5*c,i.front+.02))),e.add(n.box(2.5*a,.45*c,.08,n.leadMaterial,new v(g,l+2.25*c,i.front+.06))),o&&_>0&&e.add(n.box(.14,h+.02,i.depth+.02,u,new v(g-Z/2,l+h/2,i.centerZ)))}),ne(e,n,t.pinOffsets,l+.2,.8,.7),e}const aM=["#6d3d1e","#cf2f2a","#ee8a22"];function cM(n,t){const e=new at,i=t.pinOffsets.map(({dx:H,dy:k})=>new v(H*Z,0,k*Z)),s=(i[0].z+i[i.length-1].z)/2,r=i[0].x-3*Z,o=r-22.5,a=(o+r)/2,c=12,l=.6,h=15.9,d=2.5,f=4.3,u=l+h,m=u+d,_=m+f,g=o+5.9,p=n.standard("servo-case",{color:"#2f6bcf",roughness:.4}),y=n.standard("servo-ears",{color:"#2a5fb8",roughness:.4}),x=n.standard("servo-horn",{color:"#f1f3f5",roughness:.55}),M=n.standard("servo-hole",{color:"#0f1a2c",roughness:.9}),E=n.standard("servo-screw",{color:"#9aa3ad",metalness:.9,roughness:.35}),b=(H,k,K=s)=>new v(H,k,K);e.add(n.box(22.5,h,c,p,b(a,l+h/2))),e.add(n.box(32.2,d,c,y,b(a,u+d/2)));for(const H of[a-13.9,a+13.9])e.add(yt(1,.1,M,b(H,m+.03)));e.add(n.box(22.5,f,c,p,b(a,m+f/2)));const T=Ye("SG90",9,3,"#e8eef8");T.position.copy(b(a,l+8,s+c/2+.02)),e.add(T);const L=4,S=1.2,A=1.6;e.add(yt(5.9,L,p,b(g,_+L/2))),e.add(yt(2.8,2.5,p,b(g+6.4,_+1.25))),e.add(yt(2.4,S,x,b(g,_+L+S/2)));const I=_+L+S;e.add(yt(3.5,A,x,b(g,I+A/2)));const z=15,q=1.75,C=new Ze;C.moveTo(0,-2.75),C.lineTo(z,-q),C.absarc(z,0,q,-Math.PI/2,Math.PI/2,!1),C.lineTo(0,2.75),C.closePath();const N=new Mt(new He(C,{depth:A-.2,bevelEnabled:!1}),x);N.rotation.x=-Math.PI/2,N.position.copy(b(g,I)),N.castShadow=!0,e.add(N),e.add(yt(1.1,.3,E,b(g,I+A+.15)));const B=l+2,j=.5;return i.forEach((H,k)=>{var pt;const K=s+(k-(i.length-1)/2)*1.05,Q=[],lt=r-.6,X=H.x-1.1;for(let wt=0;wt<=10;wt++){const st=wt/10,dt=st*st*(3-2*st);Q.push(b(lt+(X-lt)*st,B,K+(H.z-K)*dt))}Q.push(b(H.x-.35,B-.25,H.z),b(H.x,B-1.1,H.z),b(H.x,.9,H.z));const tt=new Mt(Pr([Q],j),n.standard(`servo-wire-${k}`,{color:(pt=aM[k])!=null?pt:"#6b7280",roughness:.55}));tt.castShadow=!0,e.add(tt),e.add(n.lead([b(H.x,1.3,H.z),b(H.x,Nt,H.z)]))}),e}function Rl(n,t,e=1){const i=new at,s=Ft(t),r=.6,o=7,a=r+o,c=n.standard("seven-segment-housing",{color:"#ece7df",roughness:.55}),l=n.standard("seven-segment-face",{color:"#29282b",roughness:.65}),h=n.standard("seven-segment-red",{color:"#bd2538",emissive:"#bd2538",emissiveIntensity:.14,roughness:.4});i.add(n.box(s.width,o,s.depth,c,new v(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width-.5,.08,s.depth-.5,l,new v(s.centerX,a+.01,s.centerZ)));const d=s.width/e,f=d*.27,u=s.depth*.31,m=Math.min(d*.075,1.05),_=(g,p,y=!1)=>{const x=new Ze;x.moveTo(-g/2,0),x.lineTo(-g/2+m/2,m/2),x.lineTo(g/2-m/2,m/2),x.lineTo(g/2,0),x.lineTo(g/2-m/2,-m/2),x.lineTo(-g/2+m/2,-m/2),x.closePath();const M=new He(x,{depth:.08,bevelEnabled:!1});M.rotateX(-Math.PI/2);const E=new Mt(M,h);E.position.copy(p),y&&(E.rotation.y=Math.PI/2),i.add(E)};for(let g=0;g<e;g++){const p=s.left+g*d,y=p+d/2-d*.06;for(const x of[-u,0,u])_(f*2-m*.5,new v(y,a+.06,s.centerZ+x));for(const x of[-1,1])for(const M of[-1,1])_(u-m*.5,new v(y+x*f,a+.06,s.centerZ+M*u/2),!0);i.add(yt(m*.58,.08,h,new v(p+d-m*1.35,a+.1,s.centerZ+u)))}return ne(i,n,t.pinOffsets,r+.3,.5,.4),i}function lM(n,t){const e=new at,i=Ft(t),s=.5,r=4;e.add(n.box(i.width,r,i.depth,n.leadMaterial,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width*.7,.08,i.depth*.65,n.blackPlasticMaterial,new v(i.centerX,s+r+.03,i.centerZ)));const o=i.centerX-i.width*.17;e.add(n.box(i.width*.3,2.8,i.depth*.5,n.blackPlasticMaterial,new v(o,s+r+1.4,i.centerZ)));const a=n.standard("switch-ridges",{color:"#363b42",roughness:.6});for(const c of[-.6,0,.6])e.add(n.box(.15,.15,i.depth*.5,a,new v(o+c,s+r+2.85,i.centerZ)));return ne(e,n,t.pinOffsets,s+.2),e}function hM(n,t){const e=new at,i=Ft(t),s=i.width/2,r=s*.8,o=1.2,a=r*.42,c=o+r,l=L=>new v(i.centerX,L,i.centerZ),h=n.standard("speaker-steel",{color:"#8b949e",metalness:.9,roughness:.4,side:Ie}),d=n.standard("speaker-frame",{color:"#c7ced6",metalness:1,roughness:.3,side:Ie}),f=n.standard("speaker-paper",{color:"#26282c",roughness:.9,side:Ie}),u=n.standard("speaker-surround",{color:"#3a3d42",roughness:.85,side:Ie}),m=n.standard("speaker-cap",{color:"#17181b",roughness:.4});e.add(yt(s*.42,a,n.standard("speaker-magnet",{color:"#2b2e33",metalness:.6,roughness:.5}),l(o+a/2)));const _=r-a,g=new Mt(new Se(s*.95,s*.42,_,48,1,!0),h);g.position.copy(l(o+a+_/2)),g.castShadow=!0,e.add(g);const p=r*.42,y=new Mt(new Se(s*.84,s*.3,p,48,1,!0),f);y.position.copy(l(c-p/2)),e.add(y);const x=new Mt(new li(0,s*.31,48),f);x.rotation.x=-Math.PI/2,x.position.copy(l(c-p)),e.add(x);const M=new Mt(new vn(s*.3,32,16,0,Math.PI*2,0,Math.PI/2),m);M.scale.y=.55,M.position.copy(l(c-p)),e.add(M);const E=new Mt(new li(s*.83,s*.92,64),u);E.rotation.x=-Math.PI/2,E.position.copy(l(c+.01)),e.add(E);const b=new Mt(new li(s*.91,s,64),d);b.rotation.x=-Math.PI/2,b.position.copy(l(c+.02)),e.add(b);const T=new Mt(new Se(s,s,.7,64,1,!0),d);return T.position.copy(l(c-.35)),T.castShadow=!0,e.add(T),ne(e,n,t.pinOffsets,c-.4,.8,.4),e}const dM=["#2f6fdb","#f28bb0","#f2c623","#f08a24","#d63a32"];function uM(n,t){const e=Math.sqrt(n*n-t*t),i=Math.acos(t/n),s=new Ze;return s.moveTo(t,-e),s.lineTo(t,e),s.absarc(0,0,n,i,Math.PI-i,!1),s.lineTo(-t,-e),s.absarc(0,0,n,Math.PI+i,2*Math.PI-i,!1),s}function fM(n,t){const e=new at,i=t.pinOffsets.map(({dx:q,dy:C})=>new v(q*Z,0,C*Z)),s=(i[0].x+i[i.length-1].x)/2,r=i[0].z-1.4*Z,o=14,a=r-3.5-o,c=.5,l=19,h=c+l,d=.8,f=n.standard("stepper-can",{color:"#b9c1ca",metalness:.9,roughness:.4}),u=n.standard("stepper-flange",{color:"#c4ccd4",metalness:.9,roughness:.35}),m=n.standard("stepper-cover",{color:"#2f63c7",roughness:.5}),_=n.standard("stepper-hole",{color:"#0c1116",roughness:.9}),g=n.standard("stepper-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),p=(q,C,N)=>new v(q,C,N);e.add(yt(o,l,f,p(s,c+l/2,a)));const y=35,x=7;e.add(n.box(y,d,x,u,p(s,h+d/2,a)));for(const q of[-1,1]){const C=s+q*y/2;e.add(yt(x/2,d,u,p(C,h+d/2,a))),e.add(yt(2.1,d+.1,_,p(C,h+d/2,a)))}const M=a-8,E=1.5,b=9.5;e.add(yt(4.5,E,u,p(s,h+E/2,M)));const T=new Mt(new He(uM(2.5,1.5),{depth:b,bevelEnabled:!1,curveSegments:12}),g);T.rotation.x=-Math.PI/2,T.position.copy(p(s,h+E,M)),T.castShadow=!0,e.add(T);const L=7.5,S=16;e.add(n.box(17,S,L,m,p(s,c+S/2,r-L/2)));const A=Ye("28BYJ-48",14,2.6,"#eef3f8");A.position.copy(p(s,c+10,r+.02)),e.add(A);const I=c+2.5,z=.5;return i.forEach((q,C)=>{var K;const N=s+(C-(i.length-1)/2)*1.2,B=r-.6,j=q.z-1.1,H=[];for(let Q=0;Q<=10;Q++){const lt=Q/10,X=lt*lt*(3-2*lt);H.push(p(N+(q.x-N)*X,I,B+(j-B)*lt))}H.push(p(q.x,I-.25,q.z-.35),p(q.x,I-1.1,q.z),p(q.x,.9,q.z));const k=new Mt(Pr([H],z),n.standard(`stepper-wire-${C}`,{color:(K=dM[C])!=null?K:"#6b7280",roughness:.55}));k.castShadow=!0,e.add(k),e.add(n.lead([p(q.x,1.3,q.z),p(q.x,Nt,q.z)]))}),e}function pM(n,t){const e=new at,i=Ft(t),s=4.5,r=n.standard("thermistor-coating",{color:"#737980",roughness:.62}),o=new Mt(new vn(1,32,20),r);o.scale.set(i.width/2,2.5,i.depth/2),o.position.set(i.centerX,s,i.centerZ),o.castShadow=!0,e.add(o);const a=yt(.38,.04,n.standard("thermistor-dot",{color:"#2183c2",roughness:.5}),new v(i.centerX,s+.55,i.front-.01));return a.rotation.x=Math.PI/2,e.add(a),ne(e,n,t.pinOffsets,s-1.3,.5,.4),e}function Xh(n,t,{cx:e,cz:i,width:s,bottom:r,value:o}){const l=r+9.2,h=1.3,d=s-.2,f=i-4.5/2,u=i+4.5/2,m=f+h/2;n.add(t.box(s,9.2,u-m,t.standard("to220-body",{color:"#26292d",roughness:.5}),new v(e,r+9.2/2,(m+u)/2)));const _=r+.8,g=l+6.5-_,p=new Ze;p.moveTo(-d/2,0),p.lineTo(d/2,0),p.lineTo(d/2,g-.8),p.lineTo(d/2-.8,g),p.lineTo(-d/2+.8,g),p.lineTo(-d/2,g-.8),p.lineTo(-d/2,0);const y=new Zn;y.absarc(0,g-3.2,1.8,0,Math.PI*2,!0),p.holes.push(y);const x=new Mt(new He(p,{depth:h,bevelEnabled:!1,curveSegments:24}),t.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}));if(x.position.set(e,_,f),x.castShadow=!0,n.add(x),o){const M=Ye(o,s*.8,1.6,"#c7ced6");M.position.set(e,r+9.2*.55,u+.01),n.add(M)}}function Fi(n,t){const e=new at,i=3.5;Xh(e,n,{cx:Z,cz:0,width:10,bottom:i,value:t});const s=new at;return ne(s,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],i+.3,.8,.5),e.add(s),e}function mM(n,t,e){const i=new at,s=Ft(t),r=5.5,o=t.pinOffsets,a=o.length>5?1.27:1.7;return Xh(i,n,{cx:s.centerX,cz:s.centerZ,width:s.width,bottom:r,value:e}),o.forEach(({dx:c,dy:l},h)=>{const d=c*Z,f=l*Z,u=s.centerX+(h-(o.length-1)/2)*a;i.add(n.lead([new v(d,Nt,f),new v(d,1.6,f),new v(u,r-1.2,s.centerZ),new v(u,r+.3,s.centerZ)]))}),i}function gM(n,t){const e=new at,i=8,s=11,r=3.2,o=3,a=Z,c=new Ze;c.moveTo(-i/2,0),c.lineTo(i/2,0),c.lineTo(i/2,s),c.lineTo(-i/2,s),c.lineTo(-i/2,0);const l=new Zn;l.absarc(0,s-3,1.6,0,Math.PI*2,!0),c.holes.push(l);const h=new Mt(new He(c,{depth:r,bevelEnabled:!1,curveSegments:24}),n.standard("to220-body",{color:"#26292d",roughness:.5}));if(h.position.set(a,o,-r/2),h.castShadow=!0,e.add(h),e.add(n.box(i*.8,s*.42,.12,n.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}),new v(a,o+s*.26,-r/2-.06))),ne(e,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],o+.3,.7,.45),t){const d=Ye(t,i*.85,1.5,"#c7ced6");d.position.set(a,o+s*.3,r/2+.01),e.add(d)}return e}function _M(n,t){const e=new at,i=Ft(t),s=.6,r=9.5,o=s+r,a=n.standard("toggle-metal",{color:"#c4cad2",metalness:.95,roughness:.3});e.add(n.box(i.width,r-1,i.depth,n.blackPlasticMaterial,new v(i.centerX,s+(r-1)/2,i.centerZ))),e.add(n.box(i.width,1,i.depth,a,new v(i.centerX,o-.5,i.centerZ))),e.add(yt(3,7,a,new v(i.centerX,o+3.5,i.centerZ)));const c=new Mt(new Se(4.6,4.6,1.8,6),a);c.position.set(i.centerX,o+2.2,i.centerZ),c.castShadow=!0,e.add(c);const l=new v(i.centerX,o+6.5,i.centerZ),h=new v(i.centerX+3.6,o+15,i.centerZ),d=n.rod(l,h,1.1,a);return d&&e.add(d),e.add(n.ball(h,1.4,a)),ne(e,n,t.pinOffsets,s+.3,.8,.5),e}function xM(n,t,e){const i=new at,s=Ft(t),r=.6,o=26,a=r+o;return i.add(n.box(s.width,o,s.depth,n.standard("transformer-case",{color:"#202226",roughness:.6}),new v(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width*.74,.06,s.depth*.62,n.standard("transformer-label",{color:"#c8ccd1",roughness:.7}),new v(s.centerX,a+.03,s.centerZ))),be(i,"EI 30/23",s.width*.6,3.6,new v(s.centerX,a+.08,s.centerZ-3.6),"#30343a"),be(i,e||"PRI  SEC",s.width*.6,3,new v(s.centerX,a+.08,s.centerZ+2.6),"#30343a"),ne(i,n,t.pinOffsets,r+.2,.8,.8),i}function vM(n,t,e){const i=new at,s=Ft(t),r=.5,o=10,a=n.standard("trimmer-blue",{color:"#1c68b2",roughness:.45}),c=n.standard("trimmer-screw",{color:"#d8b664",metalness:.85,roughness:.35});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const l=s.left+Math.min(s.depth,s.width)*.52,h=Math.min(s.depth*.38,1.6);i.add(yt(h,.65,c,new v(l,r+o+.32,s.centerZ))),i.add(n.box(h*1.6,.04,.35,n.blackPlasticMaterial,new v(l,r+o+.66,s.centerZ)));const d=e?mi(e,"\u03A9"):void 0,f=Ye(d!==void 0?yr(d,"\u03A9"):e||"3296",s.width*.8,1.7,"#e2e8f0");return f.position.set(s.centerX,r+o*.65,s.front+.01),i.add(f),ne(i,n,t.pinOffsets,r+.2),i}function MM(n,t,e,i){if(!e)return null;if(e.spacerHeightMm)return mv(n,e.spacerHeightMm,Ft(e).width/2);if(wv(t.definitionId))return Ev(n,t.definitionId,e,t.mounting==="wire-legs",t.upright);switch(t.definitionId){case"hc-sr04":return Tv(n,e,t.mounting==="wire-legs");case"bridge-rectifier":return Av(n,e);case"tda2030a":case"tda2050":case"lm1875":case"tda2003":case"tda7297":return mM(n,e,t.value||e.fallbackLabel);case"speaker-28":case"speaker-40":return hM(n,e);case"rca-jack-black":case"rca-jack-red":case"rca-jack-white":return Kv(n,e);case"phone-jack-mono":case"phone-jack-stereo":return Yv(n,e);case"potentiometer-dual":return Ov(n,e);case"transformer-ei30":return xM(n,e,t.value);case"screw-terminal-2":case"screw-terminal-3":case"screw-terminal-254-2":case"screw-terminal-254-3":case"screw-terminal-254-4":return oM(n,e);case"push-button":return $v(n,e);case"slide-switch":return lM(n,e);case"trimmer":return vM(n,e,t.value);case"female-header":return ua(n,i);case"jumper-cap":return kv(n,e);case"buzzer":return Rv(n,e);case"relay-dpdt":return Jv(n,e,t.value);case"rgb-led-cathode":case"rgb-led-anode":case"ws2812d-f5":return Qv(n,e);case"crystal-hc49":return Lv(n,e,t.value);case"ceramic-resonator":return Pv(n,e,t.value);case"ldr":return qv(n,e);case"thermistor":return pM(n,e);case"film-capacitor":return zv(n,e,t.value);case"dip-switch-2":case"dip-switch-4":case"dip-switch-8":return Nv(n,e);case"seven-segment-cc":case"seven-segment-ca":return Rl(n,e);case"fuse-holder":return Hv(n,e,t.value);case"rotary-encoder":return eM(n,e);case"dc-barrel-jack":return Uv(n,e);case"tactile-6x6":case"tactile-2pin-6mm":return jv(n,e);case"latching-switch":return Xv(n,e);case"toggle-spdt":case"toggle-dpdt":return _M(n,e);case"footswitch-3pdt":return Bv(n,e);case"rocker-switch":return tM(n,e);case"panel-button-red":return Tl(n,e,"#d32f2f");case"panel-button-black":return Tl(n,e,"#2a2e34");case"rotary-switch-1p12t":case"rotary-switch-2p6t":case"rotary-switch-3p4t":case"rotary-switch-4p3t":return iM(n,e);case"keypad-4x4":case"keypad-3x4":return Wv(n,e);case"battery-9v":return pv(n,e);case"servo-sg90":return cM(n,e);case"dc-motor-130":return Iv(n,e);case"stepper-28byj48":return fM(n,e);case"binding-post-red":return xl(n,"#c62828");case"binding-post-black":return xl(n,"#23262b");case"led-bargraph-10":return Zv(n,e);case"seven-segment-4-cc":case"seven-segment-4-ca":return Rl(n,e,4);case"ir-receiver":return Gv(n,e);case"dht22":return wl(n,e,"#f1f2f0",25,"DHT22");case"dht11":return wl(n,e,"#3d8fd1",15.5,"DHT11");case"electret-mic":return Fv(n,e);case"audio-jack-3-5mm":return fv(n,e);case"jst-xh-2":case"jst-xh-3":case"jst-xh-4":case"jst-xh-5":return Vv(n,e);case"coin-cell-holder":return Cv(n,e);case"battery-2xaa":return Sl(n,e,{diameter:14.5,length:50.5,wrap:"#2f7d4a",plusTowardRight:[!1,!0]});case"battery-18650":return Sl(n,e,{diameter:18.6,length:65,wrap:"#2563a6",plusTowardRight:[!1]});default:return null}}function yM(n,t,e){const i=new at,s=n.blackPlasticMaterial,r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28}),o=2.5,a=o+6;for(let c=0;c<t;c++)for(let l=0;l<e;l++){const h=l*Z,d=c*Z;i.add(n.box(Z-.06,o,Z-.06,s,new v(h,o/2,d))),i.add(n.box(.64,a-Nt,.64,r,new v(h,(a+Nt)/2,d)))}return i}function SM(n,t){const e=new at,i=-.3*Z,s=4.3*Z,r=-1.3*Z,o=.3*Z,a=.6,c=12,l=(i+s)/2,h=a+c/2,d=n.standard("pot-body",{color:"#2d3138",roughness:.55}),f=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3});e.add(n.box(s-i,c,o-r,d,new v(l,a+c/2,(o+r)/2)));const u=(M,E,b,T=40)=>{const L=new Mt(new Se(M,M,E,T),f);return L.rotation.x=Math.PI/2,L.position.set(l,h,b+E/2),L.castShadow=!0,L};e.add(u(5.6,.5,o));const m=2.3*Z;e.add(u(3.4,m-o-.5,o+.5,28));const _=7,g=u(3,_,m,36);g.material=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),e.add(g),e.add(n.box(6,.7,.6,n.blackPlasticMaterial,new v(l,h,m+_+.01)));const p=new at;ne(p,n,[{dx:0,dy:0},{dx:2,dy:0},{dx:4,dy:0}],a+.2,1,.4),e.add(p);const y=t?mi(t,"\u03A9"):void 0,x=y!==void 0?yr(y,"\u03A9"):t;if(x){const M=Ye(x,(s-i)*.7,2.2,"#e2e8f0");M.rotation.x=-Math.PI/2,M.position.set(l,a+c+.01,(o+r)/2),e.add(M)}return e}function ir(n,t){const e=new at,i=2.4,s=1.4,r=4.6,o=2.8,a=Math.sqrt(i*i-s*s),c=Math.atan2(-s,a),l=new Ze;l.moveTo(-a,-s),l.lineTo(a,-s),l.absarc(0,0,i,c,Math.PI-c,!1);const h=new He(l,{depth:r,bevelEnabled:!0,bevelThickness:.15,bevelSize:.12,bevelSegments:2,curveSegments:24});h.rotateX(-Math.PI/2);const d=new Mt(h,n.standard("to92-body",{color:"#2b2f34",roughness:.5}));d.position.set(Z,o,0),d.castShadow=!0,e.add(d);for(let f=0;f<3;f++){const u=Z+(f-1)*1.27;e.add(n.lead([new v(f*Z,Nt,0),new v(f*Z,1.2,0),new v(u,o,0),new v(u,o+.4,0)]))}if(t){const f=Ye(t,a*1.8,1.1,"#c7ced6");f.position.set(Z,o+r*.62,s+.13),e.add(f)}return e}function bM(n,t){const e=new at,i=t.map(l=>l.dx*Z),s=t.map(l=>l.dy*Z),r=Math.min(...i),o=Math.max(...i),a=Math.min(...s),c=Math.max(...s);e.add(n.box(o-r+2,3,c-a+2,n.blackPlasticMaterial,new v((r+o)/2,2.5,(a+c)/2)));for(const l of t)e.add(n.lead([new v(l.dx*Z,Nt,l.dy*Z),new v(l.dx*Z,1.2,l.dy*Z)]));return e}function wM(n,t){var a;const e=xd(t),i=t.mounting==="bottom",s=e?vd(e,t.rows,t.cols):[{dx:0,dy:0}];if(e){const c=Ko({x:t.anchorX,y:t.anchorY}),l=Md(e,{at:c,rotation:t.rotationAngle,rows:t.rows,cols:t.cols});for(const h of l.pins)n.solder(Le(h.x),Le(h.y),i)}else n.solder(t.anchorX,t.anchorY);const r=yd(t);let o;switch(r){case"transistor":o=ir(n,t.value);break;case"mosfet":o=Fi(n,t.value);break;case"power-transistor":o=Fi(n,t.value);break;case"regulator-7805":o=Fi(n,t.value||"7805");break;case"regulator-lm317":o=Fi(n,t.value||"LM317");break;case"regulator-ld1117":o=Fi(n,t.value||"1117");break;case"regulator-7809":case"regulator-7812":case"regulator-7815":case"regulator-7905":case"regulator-7912":case"regulator-7915":o=Fi(n,t.value||(e==null?void 0:e.fallbackLabel));break;case"transistor-to126":o=gM(n,t.value);break;case"regulator-78l05":o=ir(n,t.value||"78L05");break;case"ds18b20":o=ir(n,t.value||"DS18B20");break;case"lm35":o=ir(n,t.value||"LM35");break;case"potentiometer":o=SM(n,t.value);break;case"header-pins":o=yM(n,t.rows,t.cols);break;default:o=r===Sd&&e?Hh(n,e,e.name,t.mounting==="wire-legs").group:(a=MM(n,{...t,definitionId:r},e,s))!=null?a:bM(n,s)}if(t.mounting==="removable"){const c=ua(n,s);o.position.y=Ss,c.add(o),o=c}return o.position.copy(n.frame.point(t.anchorX,t.anchorY)),i&&(o.scale.y=-1,o.position.y=ye),o.rotation.y=-t.rotationAngle*Math.PI/180,o}const Ao=2.4,EM={pin:[2.5,16.5],socket:[8.5,20.5],jst:[1.6,10]},TM=3.6,AM=3.6,RM=2.9,$o=3,qh=1,jo=3,Pl=10,Cl=3.5,PM=2.5,Ll="#777676",Ro=.15,CM=1.5,LM=.7,DM=14*2.54/50,Dl=6,IM=.3,xr=.3,UM=n=>.9+.65*n,NM=.004,Bn=([n,t])=>`${n},${t}`,Vi=(n,t)=>n[0]===t[0]&&n[1]===t[1];function Zh(n,t){return t.map(([e,i])=>({x:n.x(Le(e)),z:n.z(Le(i))}))}function Yh(n,t){return $h(Zh(n,t))}function $h(n,t=DM){const e=n.filter((s,r,o)=>r===0||Math.hypot(s.x-o[r-1].x,s.z-o[r-1].z)>1e-6);if(e.length<3)return e;const i=[e[0]];for(let s=1;s<e.length-1;s++){const[r,o,a]=[e[s-1],e[s],e[s+1]],c=Math.hypot(o.x-r.x,o.z-r.z),l=Math.hypot(a.x-o.x,a.z-o.z),h=Math.min(t,c/2,l/2),d={x:o.x-(o.x-r.x)/c*h,z:o.z-(o.z-r.z)/c*h},f={x:o.x+(a.x-o.x)/l*h,z:o.z+(a.z-o.z)/l*h};for(let u=0;u<=Dl;u++){const m=u/Dl;i.push({x:d.x*(1-m)*(1-m)+o.x*2*(1-m)*m+f.x*m*m,z:d.z*(1-m)*(1-m)+o.z*2*(1-m)*m+f.z*m*m})}}return i.push(e[e.length-1]),i}function OM(n){const t=[{...n[0],s:0}];let e=0;for(let i=1;i<n.length;i++){const s=n[i-1],r=n[i],o=Math.hypot(r.x-s.x,r.z-s.z);if(o<1e-6)continue;const a=Math.max(1,Math.ceil(o/IM));for(let c=1;c<=a;c++){const l=c/a;t.push({x:s.x+(r.x-s.x)*l,z:s.z+(r.z-s.z)*l,s:e+o*l})}e+=o}return t}const _a=class{constructor(){ie(this,"cells",new Map);ie(this,"stamp",0);ie(this,"seen",new WeakMap)}add(t,e,i){for(let s=1;s<e.length;s++){const r=e[s-1],o=e[s],a={ax:r.x,az:r.z,ah:r.h,bx:o.x,bz:o.z,bh:o.h,radius:i,wire:t},c=i;for(const l of this.cellsAround(Math.min(r.x,o.x)-c,Math.min(r.z,o.z)-c,Math.max(r.x,o.x)+c,Math.max(r.z,o.z)+c)){const h=this.cells.get(l);h?h.push(a):this.cells.set(l,[a])}}}*cellsAround(t,e,i,s){const r=_a.CELL;for(let o=Math.floor(t/r);o<=Math.floor(i/r);o++)for(let a=Math.floor(e/r);a<=Math.floor(s/r);a++)yield`${o},${a}`}near(t,e,i,s){var o;const r=++this.stamp;for(const a of this.cellsAround(t-i,e-i,t+i,e+i))for(const c of(o=this.cells.get(a))!=null?o:[])this.seen.get(c)!==r&&(this.seen.set(c,r),s(c))}};let or=_a;ie(or,"CELL",2);function FM(n,t,e){const i=n.bx-n.ax,s=n.bz-n.az,r=i*i+s*s,o=r?Math.max(0,Math.min(1,((t-n.ax)*i+(e-n.az)*s)/r)):0;return{distance:Math.hypot(t-(n.ax+i*o),e-(n.az+s*o)),height:n.ah+(n.bh-n.ah)*o}}function zM(n){if(n.length<3)return n;const t=new Uint8Array(n.length);t[0]=t[n.length-1]=1;const e=[[0,n.length-1]],i=new v,s=new v;for(;e.length;){const[r,o]=e.pop();i.subVectors(n[o],n[r]);const a=i.lengthSq();let c=-1,l=NM;for(let h=r+1;h<o;h++){s.subVectors(n[h],n[r]);const d=a?Math.max(0,Math.min(1,s.dot(i)/a)):0,f=s.addScaledVector(i,-d).length();f>l&&([c,l]=[h,f])}c>0&&(t[c]=1,e.push([r,c],[c,o]))}return n.filter((r,o)=>t[o])}function ga(n){const t=vr(n);return t.slice(1).map((e,i)=>[t[i],e])}function BM(n,[t,e]){return(e[0]-t[0])*(n[1]-t[1])-(e[1]-t[1])*(n[0]-t[0])!==0?!1:Math.min(t[0],e[0])<=n[0]&&n[0]<=Math.max(t[0],e[0])&&Math.min(t[1],e[1])<=n[1]&&n[1]<=Math.max(t[1],e[1])}const HM=([n,t],[e,i])=>(t[0]-n[0])*(i[1]-e[1])-(t[1]-n[1])*(i[0]-e[0])===0;function Po(n,t){const e=ga(n);return t==="from"?e[0]:e[e.length-1]}function GM(n,t){return Vi(n.from,t)||Vi(n.to,t)?[]:ga(n).filter(e=>BM(t,e))}function VM(n,t){var m,_,g,p,y;const e=Lo(n),i=x=>new Set(x.flatMap(M=>M.pins.map(E=>Bn(E.at)))),s=i(e),r=i(e.filter(x=>x.side!=="bottom")),o=bd(n),a=n.wires.map((x,M)=>({wire:x,index:M})).filter(({wire:x})=>!Do(x)),c=new Map;for(const{wire:x,index:M}of a)for(const E of["from","to"]){const b=Bn(x[E]);c.set(b,[...(m=c.get(b))!=null?m:[],{index:M,end:E}])}const l=new Set(s);for(const x of n.wires)if(Do(x))for(const M of Vl(x))l.add(Bn(M));const h=x=>{var M,E;return`${is(x)}|${((M=x.color)!=null?M:Ll).toLowerCase()}|${(E=x.width)!=null?E:Fr}`},d=x=>{var E;const M=(E=c.get(x))!=null?E:[];return M.length===2&&M[0].index!==M[1].index&&!l.has(x)&&h(n.wires[M[0].index])===h(n.wires[M[1].index])},f=[];for(const x of[!1,!0]){const M=new or;let E=0;const b=a.filter(({wire:L})=>is(L)===x),T=L=>!x&&wd(L,n.board);for(const{wire:L,index:S}of[...b.filter(({wire:A})=>!T(A)),...b.filter(({wire:A})=>T(A))]){const A=(_=L.width)!=null?_:Fr,I=al(A),z=T(L),q=z?WM(o[S],t,n):{},C=OM(z?kM(t,L,q):Yh(t,vr(L))),N=C[C.length-1].s,B=st=>!Xl(n.board,L[st])&&s.has(Bn(L[st])),j=z?XM(C,Nl(q.from,I,B("from")),Nl(q.to,I,B("to"))):C.map(()=>I),H=j.slice(),k=[];for(const st of z?[]:["from","to"]){const dt=L[st],Tt=Po(L,st),xt=st==="from"?Tt[1]:Tt[0],vt=xt[0]-dt[0],D=xt[1]-dt[1];for(const ot of a){if(ot.index>=S||is(ot.wire)!==x)continue;const $=GM(ot.wire,dt),ct=["from","to"].filter(R=>Vi(ot.wire[R],dt)).map(R=>Po(ot.wire,R)),Y=[...$,...ct];if(!Y.length)continue;const At=Y.map(([R,w])=>{if(ct.length){const et=Vi(R,dt)?w:R;if(vt*(et[0]-dt[0])+D*(et[1]-dt[1])<=0)return 1}const O=w[0]-R[0],nt=w[1]-R[1];return Math.abs(vt*nt-D*O)/(Math.hypot(vt,D)*Math.hypot(O,nt))});if(At.includes(0))continue;const ht=Math.min(6,(I+al((g=ot.wire.width)!=null?g:Fr)+Ro+.3)/Math.max(.25,Math.min(...At)));k.push(st==="from"?{wire:ot.index,from:0,to:ht}:{wire:ot.index,from:N-ht,to:N})}}C.forEach((st,dt)=>{M.near(st.x,st.z,I+E+Ro,Tt=>{if(k.some(ot=>ot.wire===Tt.wire&&st.s>=ot.from&&st.s<=ot.to))return;const xt=I+Tt.radius+Ro,{distance:vt,height:D}=FM(Tt,st.x,st.z);vt>=xt||(H[dt]=Math.max(H[dt],D+Math.sqrt(xt*xt-vt*vt)))})});for(const st of ga(L)){const[dt,Tt]=st,xt=Math.max(Math.abs(Tt[0]-dt[0]),Math.abs(Tt[1]-dt[1]));for(let vt=0;vt<=xt;vt++){const D=[dt[0]+(Tt[0]-dt[0])*vt/xt,dt[1]+(Tt[1]-dt[1])*vt/xt];if(!Number.isInteger(D[0])||!Number.isInteger(D[1])||Vi(D,L.from)||Vi(D,L.to))continue;const ot=Bn(D),$=((p=c.get(ot))!=null?p:[]).filter(ht=>ht.index!==S);if(!((x?s:r).has(ot)||$.some(ht=>{const R=n.wires[ht.index];return!(ht.index>S&&is(R)===x&&HM(Po(R,ht.end),st))})))continue;const Y=t.x(Le(D[0])),At=t.z(Le(D[1]));C.forEach((ht,R)=>{Math.hypot(ht.x-Y,ht.z-At)<=LM&&(H[R]=Math.max(H[R],CM+I))})}}const K=H.slice();H.forEach((st,dt)=>{const Tt=st-j[dt];if(Tt<=1e-4)return;const xt=UM(Tt);for(let vt=dt-1;vt>=0&&C[dt].s-C[vt].s<xr+xt;vt--)K[vt]=Math.max(K[vt],j[vt]+Tt*Fl(C[dt].s-C[vt].s,xt));for(let vt=dt+1;vt<C.length&&C[vt].s-C[dt].s<xr+xt;vt++)K[vt]=Math.max(K[vt],j[vt]+Tt*Fl(C[vt].s-C[dt].s,xt))}),M.add(S,C.map((st,dt)=>({x:st.x,z:st.z,h:K[dt]})),I),E=Math.max(E,I);const Q=C.map((st,dt)=>new v(st.x,x?ye-K[dt]:K[dt],st.z));z&&qM(Q,q,t,I);const lt=zM(Q),X={from:d(Bn(L.from)),to:d(Bn(L.to))},tt=z?ZM(lt,q):lt,pt=st=>x?s.has(Bn(L[st])):z&&B(st),wt={from:pt("from"),to:pt("to")};f.push({index:S,line:tt,radius:I,color:(y=L.color)!=null?y:Ll,width:A,bottom:x,joined:X,fitted:q,onPin:wt})}}const u=new Map(f.map(x=>[x.index,x]));for(const[x,M]of c){if(!d(x))continue;const E=M.map(({index:L,end:S})=>{const A=u.get(L).line;return S==="from"?A[0]:A[A.length-1]}),T=is(n.wires[M[0].index])?Math.min(...E.map(L=>L.y)):Math.max(...E.map(L=>L.y));for(const L of E)L.y=T}return f.sort((x,M)=>x.index-M.index)}function WM(n={},t,e){const i=s=>Xl(e.board,s.at)?0:gr;return{...n.from?{from:Il(n.from,t,i(n.from))}:{},...n.to?{to:Il(n.to,t,i(n.to))}:{}}}function Il(n,t,e){var l,h;const[i,s]=(l=n.facing)!=null?l:[0,1];if(n.kind==="screw"){const d=(h=n.reach)!=null?h:1,f=n.definitionId.startsWith("screw-terminal-254")?RM:AM;return{kind:"screw",opening:new v(t.x(Le(n.at[0]+i*d)),f+e,t.z(Le(n.at[1]+s*d))),inward:new v(-i,0,-s)}}const[r,o]=EM[n.kind],a=n.kind==="jst"?TM:Ao,c=Math.abs(i)>Math.abs(s);return{kind:"plug",bottom:n.bottom,at:new v(t.x(Le(n.at[0])),e,t.z(Le(n.at[1]))),base:r+e,top:o+e,across:c?a:Ao,deep:c?Ao:a,pale:n.kind==="jst"}}function kM(n,t,e){var s,r;const i=Zh(n,vr(t));return((s=e.to)==null?void 0:s.kind)==="screw"&&i.splice(i.length-1,1,...Ul(e.to,i[i.length-2])),((r=e.from)==null?void 0:r.kind)==="screw"&&i.splice(0,1,...Ul(e.from,i[1]).reverse()),$h(i,PM)}function Ul(n,t){const e={x:n.opening.x,z:n.opening.z};if(t){const i=t.x-e.x,s=t.z-e.z,r=-(i*n.inward.x+s*n.inward.z),o=Math.abs(i*n.inward.z-s*n.inward.x);if(r>.5&&o<.05)return[e]}return[{x:e.x-n.inward.x*$o,z:e.z-n.inward.z*$o},e]}function Nl(n,t,e=!1){return(n==null?void 0:n.kind)==="plug"?{height:n.top+qh+jo,hold:jo}:(n==null?void 0:n.kind)==="screw"?{height:n.opening.y,hold:$o}:e?{height:dx,hold:Cl}:{height:t,hold:Cl}}function XM(n,t,e){const i=n[n.length-1].s,s=Math.min(1,i*.8/Math.max(1e-6,t.hold+e.hold)),r=t.hold*s,o=i-e.hold*s;return n.map(({s:a})=>{const c=o>r?Math.min(1,Math.max(0,(a-r)/(o-r))):a>=o?1:0;return t.height+(e.height-t.height)*c*c*(3-2*c)})}function qM(n,t,e,i){const s=a=>(a==null?void 0:a.kind)==="plug"&&!!a.bottom,r=s(t.from),o=s(t.to);if(!(!r&&!o)){for(const a of[t.from,t.to])(a==null?void 0:a.kind)!=="plug"||!a.bottom||(a.top=ye-a.top,a.base=ye-a.base);r||n.reverse();for(const a of n){if(!(r&&o)&&(Math.abs(a.x)>e.width/2+i||Math.abs(a.z)>e.depth/2+i))break;a.y=ye-a.y}r||n.reverse()}}function ZM(n,t){var i,s;let e=n;return((i=t.from)==null?void 0:i.kind)==="plug"&&(e=Ol(e,t.from)),((s=t.to)==null?void 0:s.kind)==="plug"&&(e=Ol([...e].reverse(),t.to).reverse()),e}function Ol(n,t){const e=new v(t.at.x,t.top,t.at.z),i=t.bottom?-1:1,s=new v(t.at.x,t.top+i*qh,t.at.z),r=YM(n,jo),o=r[0],a=r.length>1?r[1].clone().sub(o):new v(o.x-e.x,0,o.z-e.z);a.lengthSq()<1e-9&&a.set(1,0,0),a.normalize();const c=s.distanceTo(o)*.39,l=s.clone().add(new v(0,i*c,0)),h=o.clone().addScaledVector(a,-c),d=[];for(let f=1;f<Pl;f++){const u=f/Pl,m=1-u;d.push(s.clone().multiplyScalar(m*m*m).addScaledVector(l,3*m*m*u).addScaledVector(h,3*m*u*u).addScaledVector(o,u*u*u))}return[e,s,...d,...r]}function YM(n,t){let e=t;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>e)return[n[i-1].clone().lerp(n[i],e/s),...n.slice(i)];e-=s}return[n[n.length-1].clone()]}function Fl(n,t){if(n<=xr)return 1;const e=(n-xr)/t;return e>=1?0:(1+Math.cos(Math.PI*e))/2}function xy(n,t,e){return Yh(n,t).map(i=>new v(i.x,e,i.z))}function $M(n,t=()=>!1){const e=new Set,i=new Set;n.traverse(r=>{const o=r;if(!(!o.geometry||!o.material||o.userData.mark)){t(o.geometry)||e.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:[o.material])t(a)||i.add(a)}});const s=new Set;for(const r of i){const o=r;for(const a of Object.keys(o)){const c=o[a];c instanceof ze&&s.add(c)}r.dispose()}e.forEach(r=>r.dispose()),s.forEach(r=>r.dispose())}const jM=.13,KM=5;function zl(n,t){const e=new Map,i=a=>{let c=e.get(a);return c||(c=a.clone(),c.transparent=!0,c.opacity=a.opacity*jM,c.depthWrite=!1,e.set(a,c)),c},s=[];n.traverse(a=>{const c=a;c.isMesh&&!c.userData.mark&&!t(c.material)&&s.push(c)});const r=new Ah({color:"#cbd5e1",transparent:!0,opacity:.6}),o=s.map(a=>{var u,m;const{material:c,castShadow:l}=a;a.material=Array.isArray(c)?c.map(i):i(c),a.castShadow=!1,a.userData.glass=!0;let h;a.geometry.computeBoundingSphere();const d=Math.max(a.scale.x,a.scale.y,a.scale.z);return!(!Array.isArray(c)&&c.transparent)&&((m=(u=a.geometry.boundingSphere)==null?void 0:u.radius)!=null?m:0)*2*d>=KM&&(h=new g_(new L_(a.geometry,30),r),h.userData.mark=!0,h.raycast=()=>{},a.add(h)),()=>{a.material=c,a.castShadow=l,delete a.userData.glass,h==null||h.removeFromParent(),h==null||h.geometry.dispose()}});return()=>{o.forEach(a=>a()),e.forEach(a=>a.dispose()),r.dispose()}}const Bl=Xd;function Co(n,...t){const e={...n};for(const i of["ref","instanceId",...t])delete e[i];return e}function Hl(n){switch(n.kind){case"ic":return{key:`ic:${JSON.stringify(Co(n.entry,"at"))}`,at:n.entry.at};case"standard-component":{const{from:t,to:e}=n.entry;return{key:`standard:${JSON.stringify({...Co(n.entry,"from","to"),span:[e[0]-t[0],e[1]-t[1]]})}`,at:t}}case"advanced-component":return{key:`advanced:${JSON.stringify(Co(n.entry,"at"))}`,at:n.entry.at}}}function JM(n,t,e=t.entry.ref){switch(t.kind){case"ic":return jx(n,_x(t.entry,e));case"standard-component":return uv(n,xx(t.entry,e));case"advanced-component":return wM(n,vx(t.entry,e))}}const QM=n=>{var t;return(t=n.entry.instanceId)!=null?t:`ref:${n.entry.ref}`};function ty(n){n.traverse(t=>{const e=t.material;t.castShadow=!(e&&!Array.isArray(e)&&e.transparent)})}class vy{constructor(){ie(this,"root",new at);ie(this,"frame",new Zo({type:"perfboard",cols:0,rows:0}));ie(this,"kit",new cl(this.frame));ie(this,"boardKey","");ie(this,"boardGroup");ie(this,"parts",[]);ie(this,"partsGroup",new at);ie(this,"wireKey","");ie(this,"wires",[]);ie(this,"wiresGroup",new at);ie(this,"solderPathsGroup",new at);ie(this,"jointsKey","");ie(this,"joints");ie(this,"boardPx",{width:0,height:0});ie(this,"sockets",{headers:new Set,socket:new Map,users:new Map});this.root.name="Perfboard",this.partsGroup.name="Parts",this.wiresGroup.name="Wires",this.solderPathsGroup.name="Solder paths",this.root.add(this.partsGroup,this.wiresGroup,this.solderPathsGroup)}get partCount(){return this.parts.length}get wireCount(){return this.wires.filter(t=>!t.key.startsWith("solder:")).length}get sceneKit(){return this.kit}update(t,e=[]){let i=!1;const s=new Zo(t.board);s.sizeKey!==this.frame.sizeKey&&(this.clear(),this.frame=s,this.kit=new cl(this.frame),i=!0);const r=JSON.stringify(t.board);return r!==this.boardKey&&(this.boardKey=r,this.boardGroup&&this.dispose3d(this.boardGroup),this.boardGroup=Rx(this.kit,mx(t)),this.boardGroup.name="Board",this.root.add(this.boardGroup),i=!0),this.boardPx={width:t.board.cols*fn,height:t.board.rows*fn},this.updateParts(t)&&(i=!0),this.updateWires(t)&&(i=!0),this.updateJoints()&&(i=!0),this.updateGlass(new Set(e))&&(i=!0),i}updateParts(t){const e=Ed(t),i=Lo(t);this.sockets=Td(t,i);const s=Ad(t,i),r=Rd(t,s),o=kd(t).map(u=>(u.kind!=="standard-component"&&(u.entry={...u.entry,mounting:r.get(u.entry.ref)}),{part:u,...Hl(u),identity:QM(u)})),a=new Set(this.parts),c=new Map;for(const u of o){const m=this.parts.find(_=>a.has(_)&&_.identity===u.identity&&_.key===u.key);m&&(c.set(u,m),a.delete(m))}for(const u of o){if(c.has(u))continue;const m=this.parts.find(_=>a.has(_)&&_.key===u.key);m&&(c.set(u,m),a.delete(m))}let l=a.size>0;for(const u of a)this.disposePart(u);let h;const d=u=>{var m;return(m=(h!=null?h:h=px(t)).get(u))!=null?m:u},f=[];for(const u of o){let m=c.get(u);if(!m){const{built:p,holes:y}=this.kit.capture(()=>JM(this.kit,u.part,d(u.part.entry.ref))),x=new at;p&&x.add(p),ty(x),this.partsGroup.add(x),m={key:u.key,builtAt:u.at,at:u.at,holder:x,holes:y,ref:"",identity:u.identity,bounds:new In,lift:0},m.bounds.setFromObject(x),l=!0}if(m.at[0]!==u.at[0]||m.at[1]!==u.at[1]){const p=new v((u.at[0]-m.at[0])*Z,0,(u.at[1]-m.at[1])*Z);m.holder.position.add(p),m.bounds.translate(p),m.at=u.at,l=!0}const _=u.part.entry.ref,g=e.has(_)?gr:s.has(_)?Ss:0;if(m.lift!==g){const p=new v(0,g-m.lift,0);m.holder.position.add(p),m.bounds.translate(p),m.lift=g,l=!0}m.ref!==u.part.entry.ref&&(m.ref=u.part.entry.ref,m.holder.name=d(m.ref)),m.identity=u.identity,m.bottom=Bl(u.part),m.holder.userData.pick={kind:"part",ref:m.ref},f.push(m)}return this.parts=f,l}updateGlass(t){let e=!1;for(const i of this.parts){const s=t.has(i.ref)&&!i.bottom;s!==!!i.glass&&(s?i.glass=zl(i.holder,r=>this.kit.isPinMaterial(r)):this.makeSolid(i),e=!0)}return e}makeSolid(t){var e;(e=t.glass)==null||e.call(t),t.glass=void 0}disposePart(t){this.makeSolid(t),this.dispose3d(t.holder)}solidCopy(){const t=this.parts.filter(i=>i.glass);t.forEach(i=>this.makeSolid(i));const e=this.root.clone();for(const i of t)i.glass=zl(i.holder,s=>this.kit.isPinMaterial(s));return e}partHoles(t){const e=t.at[0]-t.builtAt[0],i=t.at[1]-t.builtAt[1];return!e&&!i?t.holes:t.holes.map(s=>({...s,px:s.px+e*fn,py:s.py+i*fn,x:s.x+e*Z,z:s.z+i*Z}))}updateWires(t){var c;const e=this.parts.flatMap(l=>this.partHoles(l).map(h=>(l.bottom?"bottom:":"")+qo(h.px,h.py))).sort(),i=`${JSON.stringify(t.wires)}|${e.join(";")}`;if(i===this.wireKey)return!1;this.wireKey=i;const s=VM(t,this.frame),r=new Map(s.map(l=>[l.index,l])),o=new Map;for(const l of this.wires)o.set(l.key,[...(c=o.get(l.key))!=null?c:[],l]);const a=[];t.wires.forEach((l,h)=>{var g,p,y;const d=r.get(h),f=Do(l)?gx(l):void 0,u=f?()=>Ox(this.kit,f):d?()=>Wx(this.kit,d):void 0;if(!u)return;const m=f?`solder:${JSON.stringify(f.points)}`:`jumper:${d==null?void 0:d.color}:${d==null?void 0:d.radius}:${d==null?void 0:d.joined.from}:${d==null?void 0:d.joined.to}:${JSON.stringify(d==null?void 0:d.onPin)}:${JSON.stringify((g=d==null?void 0:d.fitted)!=null?g:{})}:`+((p=d==null?void 0:d.line.map(x=>`${x.x.toFixed(3)},${x.y.toFixed(3)},${x.z.toFixed(3)}`).join(" "))!=null?p:"");let _=(y=o.get(m))==null?void 0:y.shift();if(!_){const{built:x,holes:M}=this.kit.capture(u);(f?this.solderPathsGroup:this.wiresGroup).add(x),_={key:m,object:x,holes:M,index:h,bounds:new In().setFromObject(x)}}_.index=h,_.object.userData.pick={kind:"wire",index:h},a.push(_)});for(const l of o.values())for(const h of l)this.dispose3d(h.object);return this.wires=a,!0}updateJoints(){var o;const t=new Map;if(this.boardKey.includes('"breadboard"'))return this.joints?(this.dispose3d(this.joints),this.joints=void 0,this.jointsKey="",!0):!1;const{width:e,height:i}=this.boardPx,s=a=>{var l;if(a.px<=0||a.py<=0||a.px>=e||a.py>=i)return;const c=qo(a.px,a.py);(l=t.get(c))!=null&&l.top||t.set(c,a)};for(const a of this.parts)for(const c of this.partHoles(a))s(c);for(const a of this.wires.flatMap(c=>c.holes))s(a);const r=Array.from(t,([a,c])=>c.top?`top:${a}`:a).sort().join(";");return r===this.jointsKey?!1:(this.jointsKey=r,this.joints&&this.dispose3d(this.joints),this.joints=(o=Fx(this.kit,Array.from(t.values())))!=null?o:void 0,this.joints&&(this.joints.name="Solder joints",this.root.add(this.joints)),!0)}pickTargets(){return[...this.parts.map(t=>({object:t.holder,bounds:t.bounds,item:{kind:"part",ref:t.ref},bottom:t.bottom,glass:!!t.glass})),...this.wires.map(t=>({object:t.object,bounds:t.bounds,item:{kind:"wire",index:t.index}}))]}liftAt([t,e]){const{width:i,height:s}=this.boardPx,[r,o]=[t*fn,e*fn];return r>=0&&o>=0&&r<i&&o<s?0:gr}liftFor(t){if(Bl(t)||t.kind==="advanced-component"&&t.entry.cornerMount)return 0;const e=this.liftAt(Hl(t).at);if(e||t.kind==="advanced-component"&&Pd(t.entry))return e;const[i]=Lo({placedIcs:t.kind==="ic"?[t.entry]:[],placedStandardComponents:t.kind==="standard-component"?[t.entry]:[],placedAdvancedComponents:t.kind==="advanced-component"?[t.entry]:[]});return(i==null?void 0:i.known)&&Cd(this.sockets,i.pins)?Ss:0}partLift(t){var e,i;return(i=(e=this.parts.find(s=>s.ref===t))==null?void 0:e.lift)!=null?i:0}partObject(t){var e;return(e=this.parts.find(i=>i.ref===t))==null?void 0:e.holder}partIsUnder(t){var e;return!!((e=this.parts.find(i=>i.ref===t))!=null&&e.bottom)}partBounds(t){var e;return(e=this.parts.find(i=>i.ref===t))==null?void 0:e.bounds}wireObject(t){var e;return(e=this.wires.find(i=>i.index===t))==null?void 0:e.object}partBoxes(){return this.parts.map(t=>({ref:t.ref,bounds:t.bounds}))}isPinMaterial(t){return this.kit.isPinMaterial(t)}dispose3d(t){t.removeFromParent(),$M(t,e=>this.kit.isShared(e))}clear(){for(const t of this.parts)this.disposePart(t);for(const t of this.wires)this.dispose3d(t.object);for(const t of[this.boardGroup,this.joints])t&&this.dispose3d(t);this.parts=[],this.wires=[],this.boardGroup=this.joints=void 0,this.boardKey=this.wireKey=this.jointsKey="",this.kit.dispose()}dispose(){this.clear(),this.root.removeFromParent()}}export{Oh as $,bu as A,ye as B,Tr as C,Ie as D,py as E,Qt as F,at as G,fy as H,p_ as I,uy as J,__ as K,Ki as L,$i as M,Ce as N,na as O,Z as P,Qi as Q,li as R,vn as S,ze as T,ry as U,v as V,d_ as W,oy as X,_i as Y,_y as Z,ly as _,Mt as a,dy as a0,dh as a1,ln as a2,mn as a3,_n as a4,re as a5,ay as a6,cy as a7,Xe as a8,La as a9,Br as aa,on as ab,Tu as ac,gs as ad,pn as ae,Fo as af,zo as ag,JM as b,he as c,Ue as d,ui as e,xy as f,Kt as g,Sn as h,Bl as i,xn as j,vy as k,gy as l,In as m,J as n,hy as o,Hl as p,cn as q,my as r,Yd as s,Pr as t,Tc as u,ni as v,al as w,xi as x,Be as y,qe as z};
