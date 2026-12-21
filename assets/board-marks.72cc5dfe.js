var Kh=Object.defineProperty;var $h=(n,t,e)=>t in n?Kh(n,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):n[t]=e;var Lt=(n,t,e)=>($h(n,typeof t!="symbol"?t+"":t,e),e);import{H as jh,bT as zl,G as ri,dc as Jh,aG as Sr,b1 as Qo,g as pe,b2 as Qh,dd as td,de as br,df as ed,dg as Bl,m as nd,bS as Hl,dh as id,t as ta,di as sd,dj as zr,dk as rd,M as od,d as ad,cg as cd,dl as ld,dm as hd,dn as dd,dp as hr,dq as ud,dr,ds as fd,s as pd,A as md,c1 as vi,dt as gd,du as _d,c2 as wr,dv as Gl,dw as xd,dx as vd,dy as Aa,dz as Md,dA as yd,b as Sd,dB as bd,d5 as wd,dC as Ed,aP as Td,aB as Lo,dD as Ad,aH as Io,dE as rs,j as or,dF as Rd,e as Vl,dG as Pd,dH as Cd,cB as Ld,dI as Id,dJ as Dd,dK as Ud,dL as Nd,dM as Od,da as Fd,db as zd}from"./part-mentions.a18a14b3.js";/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ea="160",kM={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},XM={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Bd=0,Ra=1,Hd=2,Wl=1,Gd=2,Pn=3,Kn=0,Ye=1,Me=2,Xn=0,Zi=1,Pa=2,Ca=3,La=4,Vd=5,ci=100,Wd=101,kd=102,Ia=103,Da=104,Xd=200,Yd=201,qd=202,Zd=203,Do=204,Uo=205,Kd=206,$d=207,jd=208,Jd=209,Qd=210,tu=211,eu=212,nu=213,iu=214,su=0,ru=1,ou=2,ur=3,au=4,cu=5,lu=6,hu=7,kl=0,du=1,uu=2,Yn=0,fu=1,pu=2,mu=3,gu=4,_u=5,xu=6,Xl=300,$i=301,ji=302,No=303,Oo=304,Er=306,Fo=1e3,mn=1001,zo=1002,Xe=1003,Ua=1004,Br=1005,rn=1006,vu=1007,vs=1008,qn=1009,Mu=1010,yu=1011,na=1012,Yl=1013,Wn=1014,kn=1015,Ms=1016,ql=1017,Zl=1018,hi=1020,Su=1021,gn=1023,bu=1024,wu=1025,di=1026,Ji=1027,Eu=1028,Kl=1029,Tu=1030,$l=1031,jl=1033,Hr=33776,Gr=33777,Vr=33778,Wr=33779,Na=35840,Oa=35841,Fa=35842,za=35843,Jl=36196,Ba=37492,Ha=37496,Ga=37808,Va=37809,Wa=37810,ka=37811,Xa=37812,Ya=37813,qa=37814,Za=37815,Ka=37816,$a=37817,ja=37818,Ja=37819,Qa=37820,tc=37821,kr=36492,ec=36494,nc=36495,Au=36283,ic=36284,sc=36285,rc=36286,YM=2300,qM=2301,Ql=3e3,ui=3001,Ru=3200,Pu=3201,th=0,Cu=1,an="",Ie="srgb",Dn="srgb-linear",ia="display-p3",Tr="display-p3-linear",fr="linear",de="srgb",pr="rec709",mr="p3",bi=7680,oc=519,Lu=512,Iu=513,Du=514,eh=515,Uu=516,Nu=517,Ou=518,Fu=519,ac=35044,cc="300 es",Bo=1035,Cn=2e3,gr=2001;class es{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const ze=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let lc=1234567;const ps=Math.PI/180,ys=180/Math.PI;function Mi(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ze[n&255]+ze[n>>8&255]+ze[n>>16&255]+ze[n>>24&255]+"-"+ze[t&255]+ze[t>>8&255]+"-"+ze[t>>16&15|64]+ze[t>>24&255]+"-"+ze[e&63|128]+ze[e>>8&255]+"-"+ze[e>>16&255]+ze[e>>24&255]+ze[i&255]+ze[i>>8&255]+ze[i>>16&255]+ze[i>>24&255]).toLowerCase()}function be(n,t,e){return Math.max(t,Math.min(e,n))}function sa(n,t){return(n%t+t)%t}function zu(n,t,e,i,s){return i+(n-t)*(s-i)/(e-t)}function Bu(n,t,e){return n!==t?(e-n)/(t-n):0}function ms(n,t,e){return(1-e)*n+e*t}function Hu(n,t,e,i){return ms(n,t,1-Math.exp(-e*i))}function Gu(n,t=1){return t-Math.abs(sa(n,t*2)-t)}function Vu(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function Wu(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function ku(n,t){return n+Math.floor(Math.random()*(t-n+1))}function Xu(n,t){return n+Math.random()*(t-n)}function Yu(n){return n*(.5-Math.random())}function qu(n){n!==void 0&&(lc=n);let t=lc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Zu(n){return n*ps}function Ku(n){return n*ys}function Ho(n){return(n&n-1)===0&&n!==0}function $u(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function _r(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function ju(n,t,e,i,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+i)/2),h=o((t+i)/2),d=r((t-i)/2),f=o((t-i)/2),u=r((i-t)/2),g=o((i-t)/2);switch(s){case"XYX":n.set(a*h,c*d,c*f,a*l);break;case"YZY":n.set(c*f,a*h,c*d,a*l);break;case"ZXZ":n.set(c*d,c*f,a*h,a*l);break;case"XZX":n.set(a*h,c*g,c*u,a*l);break;case"YXY":n.set(c*u,a*h,c*g,a*l);break;case"ZYZ":n.set(c*g,c*u,a*h,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Wi(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function We(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const ZM={DEG2RAD:ps,RAD2DEG:ys,generateUUID:Mi,clamp:be,euclideanModulo:sa,mapLinear:zu,inverseLerp:Bu,lerp:ms,damp:Hu,pingpong:Gu,smoothstep:Vu,smootherstep:Wu,randInt:ku,randFloat:Xu,randFloatSpread:Yu,seededRandom:qu,degToRad:Zu,radToDeg:Ku,isPowerOfTwo:Ho,ceilPowerOfTwo:$u,floorPowerOfTwo:_r,setQuaternionFromProperEuler:ju,normalize:We,denormalize:Wi};class J{constructor(t=0,e=0){J.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(be(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Kt{constructor(t,e,i,s,r,o,a,c,l){Kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l)}set(t,e,i,s,r,o,a,c,l){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=i,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],h=i[4],d=i[7],f=i[2],u=i[5],g=i[8],_=s[0],m=s[3],p=s[6],y=s[1],x=s[4],M=s[7],w=s[2],b=s[5],T=s[8];return r[0]=o*_+a*y+c*w,r[3]=o*m+a*x+c*b,r[6]=o*p+a*M+c*T,r[1]=l*_+h*y+d*w,r[4]=l*m+h*x+d*b,r[7]=l*p+h*M+d*T,r[2]=f*_+u*y+g*w,r[5]=f*m+u*x+g*b,r[8]=f*p+u*M+g*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-i*r*h+i*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=h*o-a*l,f=a*c-h*r,u=l*r-o*c,g=e*d+i*f+s*u;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=d*_,t[1]=(s*l-h*i)*_,t[2]=(a*i-s*o)*_,t[3]=f*_,t[4]=(h*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=u*_,t[7]=(i*c-l*e)*_,t[8]=(o*e-i*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Xr.makeScale(t,e)),this}rotate(t){return this.premultiply(Xr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Xr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Xr=new Kt;function nh(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function xr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Ju(){const n=xr("canvas");return n.style.display="block",n}const hc={};function gs(n){n in hc||(hc[n]=!0,console.warn(n))}const dc=new Kt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),uc=new Kt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Is={[Dn]:{transfer:fr,primaries:pr,toReference:n=>n,fromReference:n=>n},[Ie]:{transfer:de,primaries:pr,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[Tr]:{transfer:fr,primaries:mr,toReference:n=>n.applyMatrix3(uc),fromReference:n=>n.applyMatrix3(dc)},[ia]:{transfer:de,primaries:mr,toReference:n=>n.convertSRGBToLinear().applyMatrix3(uc),fromReference:n=>n.applyMatrix3(dc).convertLinearToSRGB()}},Qu=new Set([Dn,Tr]),oe={enabled:!0,_workingColorSpace:Dn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!Qu.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,t,e){if(this.enabled===!1||t===e||!t||!e)return n;const i=Is[t].toReference,s=Is[e].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,t){return this.convert(n,this._workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this._workingColorSpace)},getPrimaries:function(n){return Is[n].primaries},getTransfer:function(n){return n===an?fr:Is[n].transfer}};function Ki(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Yr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let wi;class ih{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{wi===void 0&&(wi=xr("canvas")),wi.width=t.width,wi.height=t.height;const i=wi.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=wi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=xr("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ki(r[o]/255)*255;return i.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Ki(e[i]/255)*255):e[i]=Ki(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let tf=0;class sh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:tf++}),this.uuid=Mi(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(qr(s[o].image)):r.push(qr(s[o]))}else r=qr(s);i.url=r}return e||(t.images[this.uuid]=i),i}}function qr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?ih.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let ef=0;class De extends es{constructor(t=De.DEFAULT_IMAGE,e=De.DEFAULT_MAPPING,i=mn,s=mn,r=rn,o=vs,a=gn,c=qn,l=De.DEFAULT_ANISOTROPY,h=an){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ef++}),this.uuid=Mi(),this.name="",this.source=new sh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(gs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===ui?Ie:an),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Xl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Fo:t.x=t.x-Math.floor(t.x);break;case mn:t.x=t.x<0?0:1;break;case zo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Fo:t.y=t.y-Math.floor(t.y);break;case mn:t.y=t.y<0?0:1;break;case zo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return gs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ie?ui:Ql}set encoding(t){gs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===ui?Ie:an}}De.DEFAULT_IMAGE=null;De.DEFAULT_MAPPING=Xl;De.DEFAULT_ANISOTROPY=1;class ue{constructor(t=0,e=0,i=0,s=1){ue.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,r;const c=t.elements,l=c[0],h=c[4],d=c[8],f=c[1],u=c[5],g=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(d-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+u+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(l+1)/2,M=(u+1)/2,w=(p+1)/2,b=(h+f)/4,T=(d+_)/4,L=(g+m)/4;return x>M&&x>w?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=b/i,r=T/i):M>w?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=b/s,r=L/s):w<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),i=T/r,s=L/r),this.set(i,s,r,e),this}let y=Math.sqrt((m-g)*(m-g)+(d-_)*(d-_)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(d-_)/y,this.z=(f-h)/y,this.w=Math.acos((l+u+p-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class nf extends es{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ue(0,0,t,e),this.scissorTest=!1,this.viewport=new ue(0,0,t,e);const s={width:t,height:e,depth:1};i.encoding!==void 0&&(gs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===ui?Ie:an),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:rn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new De(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(t,e,i=1){(this.width!==t||this.height!==e||this.depth!==i)&&(this.width=t,this.height=e,this.depth=i,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new sh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class mi extends nf{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class rh extends De{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class sf extends De{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=Xe,this.minFilter=Xe,this.wrapR=mn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class yi{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,r,o,a){let c=i[s+0],l=i[s+1],h=i[s+2],d=i[s+3];const f=r[o+0],u=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=f,t[e+1]=u,t[e+2]=g,t[e+3]=_;return}if(d!==_||c!==f||l!==u||h!==g){let m=1-a;const p=c*f+l*u+h*g+d*_,y=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const w=Math.sqrt(x),b=Math.atan2(w,p*y);m=Math.sin(m*b)/w,a=Math.sin(a*b)/w}const M=a*y;if(c=c*m+f*M,l=l*m+u*M,h=h*m+g*M,d=d*m+_*M,m===1-a){const w=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=w,l*=w,h*=w,d*=w}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],h=i[s+3],d=r[o],f=r[o+1],u=r[o+2],g=r[o+3];return t[e]=a*g+h*d+c*u-l*f,t[e+1]=c*g+h*f+l*d-a*u,t[e+2]=l*g+h*u+a*f-c*d,t[e+3]=h*g-a*d-c*f-l*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),h=a(s/2),d=a(r/2),f=c(i/2),u=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*h*d+l*u*g,this._y=l*u*d-f*h*g,this._z=l*h*g+f*u*d,this._w=l*h*d-f*u*g;break;case"YXZ":this._x=f*h*d+l*u*g,this._y=l*u*d-f*h*g,this._z=l*h*g-f*u*d,this._w=l*h*d+f*u*g;break;case"ZXY":this._x=f*h*d-l*u*g,this._y=l*u*d+f*h*g,this._z=l*h*g+f*u*d,this._w=l*h*d-f*u*g;break;case"ZYX":this._x=f*h*d-l*u*g,this._y=l*u*d+f*h*g,this._z=l*h*g-f*u*d,this._w=l*h*d+f*u*g;break;case"YZX":this._x=f*h*d+l*u*g,this._y=l*u*d+f*h*g,this._z=l*h*g-f*u*d,this._w=l*h*d-f*u*g;break;case"XZY":this._x=f*h*d-l*u*g,this._y=l*u*d-f*h*g,this._z=l*h*g+f*u*d,this._w=l*h*d+f*u*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],d=e[10],f=i+a+d;if(f>0){const u=.5/Math.sqrt(f+1);this._w=.25/u,this._x=(h-c)*u,this._y=(r-l)*u,this._z=(o-s)*u}else if(i>a&&i>d){const u=2*Math.sqrt(1+i-a-d);this._w=(h-c)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+l)/u}else if(a>d){const u=2*Math.sqrt(1+a-i-d);this._w=(r-l)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(c+h)/u}else{const u=2*Math.sqrt(1+d-i-a);this._w=(o-s)/u,this._x=(r+l)/u,this._y=(c+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(be(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=i*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-i*l,this._z=r*h+o*l+i*c-s*a,this._w=o*h-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const u=1-e;return this._w=u*o+e*this._w,this._x=u*i+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,a),d=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=o*d+this._w*f,this._x=i*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=Math.random(),e=Math.sqrt(1-t),i=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),i*Math.sin(r),i*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class v{constructor(t=0,e=0,i=0){v.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(fc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(fc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*s,this.y=r[1]*e+r[4]*i+r[7]*s,this.z=r[2]*e+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),h=2*(a*e-r*s),d=2*(r*i-o*e);return this.x=e+c*l+o*d-a*h,this.y=i+c*h+a*l-r*d,this.z=s+c*d+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s,this.y=r[1]*e+r[5]*i+r[9]*s,this.z=r[2]*e+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Zr.copy(this).projectOnVector(t),this.sub(Zr)}reflect(t){return this.sub(Zr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(be(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,i=Math.sqrt(1-t**2);return this.x=i*Math.cos(e),this.y=i*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Zr=new v,fc=new yi;class Un{constructor(t=new v(1/0,1/0,1/0),e=new v(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(hn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(hn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=hn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,hn):hn.fromBufferAttribute(r,o),hn.applyMatrix4(t.matrixWorld),this.expandByPoint(hn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ds.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ds.copy(i.boundingBox)),Ds.applyMatrix4(t.matrixWorld),this.union(Ds)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,hn),hn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(os),Us.subVectors(this.max,os),Ei.subVectors(t.a,os),Ti.subVectors(t.b,os),Ai.subVectors(t.c,os),Nn.subVectors(Ti,Ei),On.subVectors(Ai,Ti),ti.subVectors(Ei,Ai);let e=[0,-Nn.z,Nn.y,0,-On.z,On.y,0,-ti.z,ti.y,Nn.z,0,-Nn.x,On.z,0,-On.x,ti.z,0,-ti.x,-Nn.y,Nn.x,0,-On.y,On.x,0,-ti.y,ti.x,0];return!Kr(e,Ei,Ti,Ai,Us)||(e=[1,0,0,0,1,0,0,0,1],!Kr(e,Ei,Ti,Ai,Us))?!1:(Ns.crossVectors(Nn,On),e=[Ns.x,Ns.y,Ns.z],Kr(e,Ei,Ti,Ai,Us))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,hn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(hn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(wn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const wn=[new v,new v,new v,new v,new v,new v,new v,new v],hn=new v,Ds=new Un,Ei=new v,Ti=new v,Ai=new v,Nn=new v,On=new v,ti=new v,os=new v,Us=new v,Ns=new v,ei=new v;function Kr(n,t,e,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){ei.fromArray(n,r);const a=s.x*Math.abs(ei.x)+s.y*Math.abs(ei.y)+s.z*Math.abs(ei.z),c=t.dot(ei),l=e.dot(ei),h=i.dot(ei);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}const rf=new Un,as=new v,$r=new v;class Rs{constructor(t=new v,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):rf.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;as.subVectors(t,this.center);const e=as.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),s=(i-this.radius)*.5;this.center.addScaledVector(as,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):($r.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(as.copy(t.center).add($r)),this.expandByPoint(as.copy(t.center).sub($r))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const En=new v,jr=new v,Os=new v,Fn=new v,Jr=new v,Fs=new v,Qr=new v;class oh{constructor(t=new v,e=new v(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,En)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=En.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(En.copy(this.origin).addScaledVector(this.direction,e),En.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){jr.copy(t).add(e).multiplyScalar(.5),Os.copy(e).sub(t).normalize(),Fn.copy(this.origin).sub(jr);const r=t.distanceTo(e)*.5,o=-this.direction.dot(Os),a=Fn.dot(this.direction),c=-Fn.dot(Os),l=Fn.lengthSq(),h=Math.abs(1-o*o);let d,f,u,g;if(h>0)if(d=o*c-a,f=o*a-c,g=r*h,d>=0)if(f>=-g)if(f<=g){const _=1/h;d*=_,f*=_,u=d*(d+o*f+2*a)+f*(o*d+f+2*c)+l}else f=r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*c)+l;else f=-r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*c)+l;else f<=-g?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-c),r),u=-d*d+f*(f+2*c)+l):f<=g?(d=0,f=Math.min(Math.max(-r,-c),r),u=f*(f+2*c)+l):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-c),r),u=-d*d+f*(f+2*c)+l);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),u=-d*d+f*(f+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(jr).addScaledVector(Os,f),u}intersectSphere(t,e){En.subVectors(t.center,this.origin);const i=En.dot(this.direction),s=En.dot(En)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,r,o,a,c;const l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return l>=0?(i=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(i=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-f.z)*d,c=(t.max.z-f.z)*d):(a=(t.max.z-f.z)*d,c=(t.min.z-f.z)*d),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,e)}intersectsBox(t){return this.intersectBox(t,En)!==null}intersectTriangle(t,e,i,s,r){Jr.subVectors(e,t),Fs.subVectors(i,t),Qr.crossVectors(Jr,Fs);let o=this.direction.dot(Qr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Fn.subVectors(this.origin,t);const c=a*this.direction.dot(Fs.crossVectors(Fn,Fs));if(c<0)return null;const l=a*this.direction.dot(Jr.cross(Fn));if(l<0||c+l>o)return null;const h=-a*Fn.dot(Qr);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ae{constructor(t,e,i,s,r,o,a,c,l,h,d,f,u,g,_,m){ae.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,r,o,a,c,l,h,d,f,u,g,_,m)}set(t,e,i,s,r,o,a,c,l,h,d,f,u,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=d,p[14]=f,p[3]=u,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ae().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,s=1/Ri.setFromMatrixColumn(t,0).length(),r=1/Ri.setFromMatrixColumn(t,1).length(),o=1/Ri.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const f=o*h,u=o*d,g=a*h,_=a*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=u+g*l,e[5]=f-_*l,e[9]=-a*c,e[2]=_-f*l,e[6]=g+u*l,e[10]=o*c}else if(t.order==="YXZ"){const f=c*h,u=c*d,g=l*h,_=l*d;e[0]=f+_*a,e[4]=g*a-u,e[8]=o*l,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=u*a-g,e[6]=_+f*a,e[10]=o*c}else if(t.order==="ZXY"){const f=c*h,u=c*d,g=l*h,_=l*d;e[0]=f-_*a,e[4]=-o*d,e[8]=g+u*a,e[1]=u+g*a,e[5]=o*h,e[9]=_-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const f=o*h,u=o*d,g=a*h,_=a*d;e[0]=c*h,e[4]=g*l-u,e[8]=f*l+_,e[1]=c*d,e[5]=_*l+f,e[9]=u*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const f=o*c,u=o*l,g=a*c,_=a*l;e[0]=c*h,e[4]=_-f*d,e[8]=g*d+u,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=u*d+g,e[10]=f-_*d}else if(t.order==="XZY"){const f=o*c,u=o*l,g=a*c,_=a*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=f*d+_,e[5]=o*h,e[9]=u*d-g,e[2]=g*d-u,e[6]=a*h,e[10]=_*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(of,t,af)}lookAt(t,e,i){const s=this.elements;return je.subVectors(t,e),je.lengthSq()===0&&(je.z=1),je.normalize(),zn.crossVectors(i,je),zn.lengthSq()===0&&(Math.abs(i.z)===1?je.x+=1e-4:je.z+=1e-4,je.normalize(),zn.crossVectors(i,je)),zn.normalize(),zs.crossVectors(je,zn),s[0]=zn.x,s[4]=zs.x,s[8]=je.x,s[1]=zn.y,s[5]=zs.y,s[9]=je.y,s[2]=zn.z,s[6]=zs.z,s[10]=je.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,s=e.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],h=i[1],d=i[5],f=i[9],u=i[13],g=i[2],_=i[6],m=i[10],p=i[14],y=i[3],x=i[7],M=i[11],w=i[15],b=s[0],T=s[4],L=s[8],S=s[12],A=s[1],D=s[5],z=s[9],G=s[13],C=s[2],N=s[6],B=s[10],K=s[14],H=s[3],X=s[7],j=s[11],Q=s[15];return r[0]=o*b+a*A+c*C+l*H,r[4]=o*T+a*D+c*N+l*X,r[8]=o*L+a*z+c*B+l*j,r[12]=o*S+a*G+c*K+l*Q,r[1]=h*b+d*A+f*C+u*H,r[5]=h*T+d*D+f*N+u*X,r[9]=h*L+d*z+f*B+u*j,r[13]=h*S+d*G+f*K+u*Q,r[2]=g*b+_*A+m*C+p*H,r[6]=g*T+_*D+m*N+p*X,r[10]=g*L+_*z+m*B+p*j,r[14]=g*S+_*G+m*K+p*Q,r[3]=y*b+x*A+M*C+w*H,r[7]=y*T+x*D+M*N+w*X,r[11]=y*L+x*z+M*B+w*j,r[15]=y*S+x*G+M*K+w*Q,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],d=t[6],f=t[10],u=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*c*d-s*l*d-r*a*f+i*l*f+s*a*u-i*c*u)+_*(+e*c*u-e*l*f+r*o*f-s*o*u+s*l*h-r*c*h)+m*(+e*l*d-e*a*u-r*o*d+i*o*u+r*a*h-i*l*h)+p*(-s*a*h-e*c*d+e*a*f+s*o*d-i*o*f+i*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],d=t[9],f=t[10],u=t[11],g=t[12],_=t[13],m=t[14],p=t[15],y=d*m*l-_*f*l+_*c*u-a*m*u-d*c*p+a*f*p,x=g*f*l-h*m*l-g*c*u+o*m*u+h*c*p-o*f*p,M=h*_*l-g*d*l+g*a*u-o*_*u-h*a*p+o*d*p,w=g*d*c-h*_*c-g*a*f+o*_*f+h*a*m-o*d*m,b=e*y+i*x+s*M+r*w;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/b;return t[0]=y*T,t[1]=(_*f*r-d*m*r-_*s*u+i*m*u+d*s*p-i*f*p)*T,t[2]=(a*m*r-_*c*r+_*s*l-i*m*l-a*s*p+i*c*p)*T,t[3]=(d*c*r-a*f*r-d*s*l+i*f*l+a*s*u-i*c*u)*T,t[4]=x*T,t[5]=(h*m*r-g*f*r+g*s*u-e*m*u-h*s*p+e*f*p)*T,t[6]=(g*c*r-o*m*r-g*s*l+e*m*l+o*s*p-e*c*p)*T,t[7]=(o*f*r-h*c*r+h*s*l-e*f*l-o*s*u+e*c*u)*T,t[8]=M*T,t[9]=(g*d*r-h*_*r-g*i*u+e*_*u+h*i*p-e*d*p)*T,t[10]=(o*_*r-g*a*r+g*i*l-e*_*l-o*i*p+e*a*p)*T,t[11]=(h*a*r-o*d*r-h*i*l+e*d*l+o*i*u-e*a*u)*T,t[12]=w*T,t[13]=(h*_*s-g*d*s+g*i*f-e*_*f-h*i*m+e*d*m)*T,t[14]=(g*a*s-o*_*s-g*i*c+e*_*c+o*i*m-e*a*m)*T,t[15]=(o*d*s-h*a*s+h*i*c-e*d*c-o*i*f+e*a*f)*T,this}scale(t){const e=this.elements,i=t.x,s=t.y,r=t.z;return e[0]*=i,e[4]*=s,e[8]*=r,e[1]*=i,e[5]*=s,e[9]*=r,e[2]*=i,e[6]*=s,e[10]*=r,e[3]*=i,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),s=Math.sin(e),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+i,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,d=a+a,f=r*l,u=r*h,g=r*d,_=o*h,m=o*d,p=a*d,y=c*l,x=c*h,M=c*d,w=i.x,b=i.y,T=i.z;return s[0]=(1-(_+p))*w,s[1]=(u+M)*w,s[2]=(g-x)*w,s[3]=0,s[4]=(u-M)*b,s[5]=(1-(f+p))*b,s[6]=(m+y)*b,s[7]=0,s[8]=(g+x)*T,s[9]=(m-y)*T,s[10]=(1-(f+_))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){const s=this.elements;let r=Ri.set(s[0],s[1],s[2]).length();const o=Ri.set(s[4],s[5],s[6]).length(),a=Ri.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],dn.copy(this);const l=1/r,h=1/o,d=1/a;return dn.elements[0]*=l,dn.elements[1]*=l,dn.elements[2]*=l,dn.elements[4]*=h,dn.elements[5]*=h,dn.elements[6]*=h,dn.elements[8]*=d,dn.elements[9]*=d,dn.elements[10]*=d,e.setFromRotationMatrix(dn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,e,i,s,r,o,a=Cn){const c=this.elements,l=2*r/(e-t),h=2*r/(i-s),d=(e+t)/(e-t),f=(i+s)/(i-s);let u,g;if(a===Cn)u=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===gr)u=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=u,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,s,r,o,a=Cn){const c=this.elements,l=1/(e-t),h=1/(i-s),d=1/(o-r),f=(e+t)*l,u=(i+s)*h;let g,_;if(a===Cn)g=(o+r)*d,_=-2*d;else if(a===gr)g=r*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-u,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const Ri=new v,dn=new ae,of=new v(0,0,0),af=new v(1,1,1),zn=new v,zs=new v,je=new v,pc=new ae,mc=new yi;class Ar{constructor(t=0,e=0,i=0,s=Ar.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],d=s[2],f=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(be(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-be(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(be(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,u),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-be(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,u),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(be(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-be(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return pc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(pc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return mc.setFromEuler(this),this.setFromQuaternion(mc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Ar.DEFAULT_ORDER="XYZ";class ra{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let cf=0;const gc=new v,Pi=new yi,Tn=new ae,Bs=new v,cs=new v,lf=new v,hf=new yi,_c=new v(1,0,0),xc=new v(0,1,0),vc=new v(0,0,1),df={type:"added"},uf={type:"removed"};class Ue extends es{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:cf++}),this.uuid=Mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ue.DEFAULT_UP.clone();const t=new v,e=new Ar,i=new yi,s=new v(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ae},normalMatrix:{value:new Kt}}),this.matrix=new ae,this.matrixWorld=new ae,this.matrixAutoUpdate=Ue.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ra,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Pi.setFromAxisAngle(t,e),this.quaternion.multiply(Pi),this}rotateOnWorldAxis(t,e){return Pi.setFromAxisAngle(t,e),this.quaternion.premultiply(Pi),this}rotateX(t){return this.rotateOnAxis(_c,t)}rotateY(t){return this.rotateOnAxis(xc,t)}rotateZ(t){return this.rotateOnAxis(vc,t)}translateOnAxis(t,e){return gc.copy(t).applyQuaternion(this.quaternion),this.position.add(gc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_c,t)}translateY(t){return this.translateOnAxis(xc,t)}translateZ(t){return this.translateOnAxis(vc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Tn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Bs.copy(t):Bs.set(t,e,i);const s=this.parent;this.updateWorldMatrix(!0,!1),cs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Tn.lookAt(cs,Bs,this.up):Tn.lookAt(Bs,cs,this.up),this.quaternion.setFromRotationMatrix(Tn),s&&(Tn.extractRotation(s.matrixWorld),Pi.setFromRotationMatrix(Tn),this.quaternion.premultiply(Pi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(df)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(uf)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Tn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Tn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Tn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,t,lf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,hf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,s=e.length;i<s;i++){const r=e[i];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),d=o(t.shapes),f=o(t.skeletons),u=o(t.animations),g=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),f.length>0&&(i.skeletons=f),u.length>0&&(i.animations=u),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){const c=[];for(const l in a){const h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}Ue.DEFAULT_UP=new v(0,1,0);Ue.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const un=new v,An=new v,to=new v,Rn=new v,Ci=new v,Li=new v,Mc=new v,eo=new v,no=new v,io=new v;let Hs=!1;class fn{constructor(t=new v,e=new v,i=new v){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),un.subVectors(t,e),s.cross(un);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,i,s,r){un.subVectors(s,e),An.subVectors(i,e),to.subVectors(t,e);const o=un.dot(un),a=un.dot(An),c=un.dot(to),l=An.dot(An),h=An.dot(to),d=o*l-a*a;if(d===0)return r.set(0,0,0),null;const f=1/d,u=(l*c-a*h)*f,g=(o*h-a*c)*f;return r.set(1-u-g,g,u)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Rn)===null?!1:Rn.x>=0&&Rn.y>=0&&Rn.x+Rn.y<=1}static getUV(t,e,i,s,r,o,a,c){return Hs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Hs=!0),this.getInterpolation(t,e,i,s,r,o,a,c)}static getInterpolation(t,e,i,s,r,o,a,c){return this.getBarycoord(t,e,i,s,Rn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Rn.x),c.addScaledVector(o,Rn.y),c.addScaledVector(a,Rn.z),c)}static isFrontFacing(t,e,i,s){return un.subVectors(i,e),An.subVectors(t,e),un.cross(An).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return un.subVectors(this.c,this.b),An.subVectors(this.a,this.b),un.cross(An).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return fn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return fn.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,i,s,r){return Hs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Hs=!0),fn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}getInterpolation(t,e,i,s,r){return fn.getInterpolation(t,this.a,this.b,this.c,e,i,s,r)}containsPoint(t){return fn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return fn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,s=this.b,r=this.c;let o,a;Ci.subVectors(s,i),Li.subVectors(r,i),eo.subVectors(t,i);const c=Ci.dot(eo),l=Li.dot(eo);if(c<=0&&l<=0)return e.copy(i);no.subVectors(t,s);const h=Ci.dot(no),d=Li.dot(no);if(h>=0&&d<=h)return e.copy(s);const f=c*d-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(i).addScaledVector(Ci,o);io.subVectors(t,r);const u=Ci.dot(io),g=Li.dot(io);if(g>=0&&u<=g)return e.copy(r);const _=u*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(i).addScaledVector(Li,a);const m=h*g-u*d;if(m<=0&&d-h>=0&&u-g>=0)return Mc.subVectors(r,s),a=(d-h)/(d-h+(u-g)),e.copy(s).addScaledVector(Mc,a);const p=1/(m+_+f);return o=_*p,a=f*p,e.copy(i).addScaledVector(Ci,o).addScaledVector(Li,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const ah={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bn={h:0,s:0,l:0},Gs={h:0,s:0,l:0};function so(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Jt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ie){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,i,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=i,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,i,s=oe.workingColorSpace){if(t=sa(t,1),e=be(e,0,1),i=be(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=so(o,r,t+1/3),this.g=so(o,r,t),this.b=so(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=Ie){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ie){const i=ah[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ki(t.r),this.g=Ki(t.g),this.b=Ki(t.b),this}copyLinearToSRGB(t){return this.r=Yr(t.r),this.g=Yr(t.g),this.b=Yr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ie){return oe.fromWorkingColorSpace(Be.copy(this),t),Math.round(be(Be.r*255,0,255))*65536+Math.round(be(Be.g*255,0,255))*256+Math.round(be(Be.b*255,0,255))}getHexString(t=Ie){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(Be.copy(this),e);const i=Be.r,s=Be.g,r=Be.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const h=(a+o)/2;if(a===o)c=0,l=0;else{const d=o-a;switch(l=h<=.5?d/(o+a):d/(2-o-a),o){case i:c=(s-r)/d+(s<r?6:0);break;case s:c=(r-i)/d+2;break;case r:c=(i-s)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(Be.copy(this),e),t.r=Be.r,t.g=Be.g,t.b=Be.b,t}getStyle(t=Ie){oe.fromWorkingColorSpace(Be.copy(this),t);const e=Be.r,i=Be.g,s=Be.b;return t!==Ie?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,e,i){return this.getHSL(Bn),this.setHSL(Bn.h+t,Bn.s+e,Bn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Bn),t.getHSL(Gs);const i=ms(Bn.h,Gs.h,e),s=ms(Bn.s,Gs.s,e),r=ms(Bn.l,Gs.l,e);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*s,this.g=r[1]*e+r[4]*i+r[7]*s,this.b=r[2]*e+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Be=new Jt;Jt.NAMES=ah;let ff=0;class ns extends es{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ff++}),this.uuid=Mi(),this.name="",this.type="Material",this.blending=Zi,this.side=Kn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Do,this.blendDst=Uo,this.blendEquation=ci,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Jt(0,0,0),this.blendAlpha=0,this.depthFunc=ur,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=oc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bi,this.stencilZFail=bi,this.stencilZPass=bi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Zi&&(i.blending=this.blending),this.side!==Kn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Do&&(i.blendSrc=this.blendSrc),this.blendDst!==Uo&&(i.blendDst=this.blendDst),this.blendEquation!==ci&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==ur&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==oc&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==bi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==bi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==bi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const s=e.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class pn extends ns{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Jt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=kl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Se=new v,Vs=new J;class xn{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=ac,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=kn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Vs.fromBufferAttribute(this,e),Vs.applyMatrix3(t),this.setXY(e,Vs.x,Vs.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix3(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.applyMatrix4(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.applyNormalMatrix(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Se.fromBufferAttribute(this,e),Se.transformDirection(t),this.setXYZ(e,Se.x,Se.y,Se.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Wi(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=We(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Wi(e,this.array)),e}setX(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Wi(e,this.array)),e}setY(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Wi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Wi(e,this.array)),e}setW(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array),s=We(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,r){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array),s=We(s,this.array),r=We(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ac&&(t.usage=this.usage),t}}class ch extends xn{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class lh extends xn{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class ne extends xn{constructor(t,e,i){super(new Float32Array(t),e,i)}}let pf=0;const nn=new ae,ro=new Ue,Ii=new v,Je=new Un,ls=new Un,Ce=new v;class Oe extends es{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pf++}),this.uuid=Mi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(nh(t)?lh:ch)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Kt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return nn.makeRotationFromQuaternion(t),this.applyMatrix4(nn),this}rotateX(t){return nn.makeRotationX(t),this.applyMatrix4(nn),this}rotateY(t){return nn.makeRotationY(t),this.applyMatrix4(nn),this}rotateZ(t){return nn.makeRotationZ(t),this.applyMatrix4(nn),this}translate(t,e,i){return nn.makeTranslation(t,e,i),this.applyMatrix4(nn),this}scale(t,e,i){return nn.makeScale(t,e,i),this.applyMatrix4(nn),this}lookAt(t){return ro.lookAt(t),ro.updateMatrix(),this.applyMatrix4(ro.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ii).negate(),this.translate(Ii.x,Ii.y,Ii.z),this}setFromPoints(t){const e=[];for(let i=0,s=t.length;i<s;i++){const r=t[i];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new ne(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Un);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new v(-1/0,-1/0,-1/0),new v(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){const r=e[i];Je.setFromBufferAttribute(r),this.morphTargetsRelative?(Ce.addVectors(this.boundingBox.min,Je.min),this.boundingBox.expandByPoint(Ce),Ce.addVectors(this.boundingBox.max,Je.max),this.boundingBox.expandByPoint(Ce)):(this.boundingBox.expandByPoint(Je.min),this.boundingBox.expandByPoint(Je.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Rs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new v,1/0);return}if(t){const i=this.boundingSphere.center;if(Je.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];ls.setFromBufferAttribute(a),this.morphTargetsRelative?(Ce.addVectors(Je.min,ls.min),Je.expandByPoint(Ce),Ce.addVectors(Je.max,ls.max),Je.expandByPoint(Ce)):(Je.expandByPoint(ls.min),Je.expandByPoint(ls.max))}Je.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)Ce.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(Ce));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Ce.fromBufferAttribute(a,l),c&&(Ii.fromBufferAttribute(t,l),Ce.add(Ii)),s=Math.max(s,i.distanceToSquared(Ce))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=t.array,s=e.position.array,r=e.normal.array,o=e.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new xn(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],h=[];for(let A=0;A<a;A++)l[A]=new v,h[A]=new v;const d=new v,f=new v,u=new v,g=new J,_=new J,m=new J,p=new v,y=new v;function x(A,D,z){d.fromArray(s,A*3),f.fromArray(s,D*3),u.fromArray(s,z*3),g.fromArray(o,A*2),_.fromArray(o,D*2),m.fromArray(o,z*2),f.sub(d),u.sub(d),_.sub(g),m.sub(g);const G=1/(_.x*m.y-m.x*_.y);!isFinite(G)||(p.copy(f).multiplyScalar(m.y).addScaledVector(u,-_.y).multiplyScalar(G),y.copy(u).multiplyScalar(_.x).addScaledVector(f,-m.x).multiplyScalar(G),l[A].add(p),l[D].add(p),l[z].add(p),h[A].add(y),h[D].add(y),h[z].add(y))}let M=this.groups;M.length===0&&(M=[{start:0,count:i.length}]);for(let A=0,D=M.length;A<D;++A){const z=M[A],G=z.start,C=z.count;for(let N=G,B=G+C;N<B;N+=3)x(i[N+0],i[N+1],i[N+2])}const w=new v,b=new v,T=new v,L=new v;function S(A){T.fromArray(r,A*3),L.copy(T);const D=l[A];w.copy(D),w.sub(T.multiplyScalar(T.dot(D))).normalize(),b.crossVectors(L,D);const G=b.dot(h[A])<0?-1:1;c[A*4]=w.x,c[A*4+1]=w.y,c[A*4+2]=w.z,c[A*4+3]=G}for(let A=0,D=M.length;A<D;++A){const z=M[A],G=z.start,C=z.count;for(let N=G,B=G+C;N<B;N+=3)S(i[N+0]),S(i[N+1]),S(i[N+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new xn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,u=i.count;f<u;f++)i.setXYZ(f,0,0,0);const s=new v,r=new v,o=new v,a=new v,c=new v,l=new v,h=new v,d=new v;if(t)for(let f=0,u=t.count;f<u;f+=3){const g=t.getX(f+0),_=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(i,g),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,m),a.add(h),c.add(h),l.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let f=0,u=e.count;f<u;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ce.fromBufferAttribute(t,e),Ce.normalize(),t.setXYZ(e,Ce.x,Ce.y,Ce.z)}toNonIndexed(){function t(a,c){const l=a.array,h=a.itemSize,d=a.normalized,f=new l.constructor(c.length*h);let u=0,g=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?u=c[_]*a.data.stride+a.offset:u=c[_]*h;for(let p=0;p<h;p++)f[g++]=l[u++]}return new xn(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Oe,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let h=0,d=l.length;h<d;h++){const f=l[h],u=t(f,i);c.push(u)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let d=0,f=l.length;d<f;d++){const u=l[d];h.push(u.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const s=t.attributes;for(const l in s){const h=s[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],d=r[l];for(let f=0,u=d.length;f<u;f++)h.push(d[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,h=o.length;l<h;l++){const d=o[l];this.addGroup(d.start,d.count,d.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const yc=new ae,ni=new oh,Ws=new Rs,Sc=new v,Di=new v,Ui=new v,Ni=new v,oo=new v,ks=new v,Xs=new J,Ys=new J,qs=new J,bc=new v,wc=new v,Ec=new v,Zs=new v,Ks=new v;class dt extends Ue{constructor(t=new Oe,e=new pn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const s=e[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){ks.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=a[c],d=r[c];h!==0&&(oo.fromBufferAttribute(d,t),o?ks.addScaledVector(oo,h):ks.addScaledVector(oo.sub(e),h))}e.add(ks)}return e}raycast(t,e){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ws.copy(i.boundingSphere),Ws.applyMatrix4(r),ni.copy(t.ray).recast(t.near),!(Ws.containsPoint(ni.origin)===!1&&(ni.intersectSphere(Ws,Sc)===null||ni.origin.distanceToSquared(Sc)>(t.far-t.near)**2))&&(yc.copy(r).invert(),ni.copy(t.ray).applyMatrix4(yc),!(i.boundingBox!==null&&ni.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ni)))}_computeIntersections(t,e,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const m=f[g],p=o[m.materialIndex],y=Math.max(m.start,u.start),x=Math.min(a.count,Math.min(m.start+m.count,u.start+u.count));for(let M=y,w=x;M<w;M+=3){const b=a.getX(M),T=a.getX(M+1),L=a.getX(M+2);s=$s(this,p,t,i,l,h,d,b,T,L),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,u.start),_=Math.min(a.count,u.start+u.count);for(let m=g,p=_;m<p;m+=3){const y=a.getX(m),x=a.getX(m+1),M=a.getX(m+2);s=$s(this,o,t,i,l,h,d,y,x,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=f.length;g<_;g++){const m=f[g],p=o[m.materialIndex],y=Math.max(m.start,u.start),x=Math.min(c.count,Math.min(m.start+m.count,u.start+u.count));for(let M=y,w=x;M<w;M+=3){const b=M,T=M+1,L=M+2;s=$s(this,p,t,i,l,h,d,b,T,L),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,u.start),_=Math.min(c.count,u.start+u.count);for(let m=g,p=_;m<p;m+=3){const y=m,x=m+1,M=m+2;s=$s(this,o,t,i,l,h,d,y,x,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function mf(n,t,e,i,s,r,o,a){let c;if(t.side===Ye?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===Kn,a),c===null)return null;Ks.copy(a),Ks.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(Ks);return l<e.near||l>e.far?null:{distance:l,point:Ks.clone(),object:n}}function $s(n,t,e,i,s,r,o,a,c,l){n.getVertexPosition(a,Di),n.getVertexPosition(c,Ui),n.getVertexPosition(l,Ni);const h=mf(n,t,e,i,Di,Ui,Ni,Zs);if(h){s&&(Xs.fromBufferAttribute(s,a),Ys.fromBufferAttribute(s,c),qs.fromBufferAttribute(s,l),h.uv=fn.getInterpolation(Zs,Di,Ui,Ni,Xs,Ys,qs,new J)),r&&(Xs.fromBufferAttribute(r,a),Ys.fromBufferAttribute(r,c),qs.fromBufferAttribute(r,l),h.uv1=fn.getInterpolation(Zs,Di,Ui,Ni,Xs,Ys,qs,new J),h.uv2=h.uv1),o&&(bc.fromBufferAttribute(o,a),wc.fromBufferAttribute(o,c),Ec.fromBufferAttribute(o,l),h.normal=fn.getInterpolation(Zs,Di,Ui,Ni,bc,wc,Ec,new v),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:c,c:l,normal:new v,materialIndex:0};fn.getNormal(Di,Ui,Ni,d.normal),h.face=d}return h}class Si extends Oe{constructor(t=1,e=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],h=[],d=[];let f=0,u=0;g("z","y","x",-1,-1,i,e,t,o,r,0),g("z","y","x",1,-1,i,e,-t,o,r,1),g("x","z","y",1,1,t,i,e,s,o,2),g("x","z","y",1,-1,t,i,-e,s,o,3),g("x","y","z",1,-1,t,e,i,s,r,4),g("x","y","z",-1,-1,t,e,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new ne(l,3)),this.setAttribute("normal",new ne(h,3)),this.setAttribute("uv",new ne(d,2));function g(_,m,p,y,x,M,w,b,T,L,S){const A=M/T,D=w/L,z=M/2,G=w/2,C=b/2,N=T+1,B=L+1;let K=0,H=0;const X=new v;for(let j=0;j<B;j++){const Q=j*D-G;for(let lt=0;lt<N;lt++){const Y=lt*A-z;X[_]=Y*y,X[m]=Q*x,X[p]=C,l.push(X.x,X.y,X.z),X[_]=0,X[m]=0,X[p]=b>0?1:-1,h.push(X.x,X.y,X.z),d.push(lt/T),d.push(1-j/L),K+=1}}for(let j=0;j<L;j++)for(let Q=0;Q<T;Q++){const lt=f+Q+N*j,Y=f+Q+N*(j+1),tt=f+(Q+1)+N*(j+1),mt=f+(Q+1)+N*j;c.push(lt,Y,mt),c.push(Y,tt,mt),H+=6}a.addGroup(u,H,S),u+=H,f+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Si(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Qi(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const s=n[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function ke(n){const t={};for(let e=0;e<n.length;e++){const i=Qi(n[e]);for(const s in i)t[s]=i[s]}return t}function gf(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function hh(n){return n.getRenderTarget()===null?n.outputColorSpace:oe.workingColorSpace}const _f={clone:Qi,merge:ke};var xf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class $n extends ns{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xf,this.fragmentShader=vf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Qi(t.uniforms),this.uniformsGroups=gf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class dh extends Ue{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ae,this.projectionMatrix=new ae,this.projectionMatrixInverse=new ae,this.coordinateSystem=Cn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class on extends dh{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ys*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(ps*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ys*2*Math.atan(Math.tan(ps*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,i,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(ps*.5*this.fov)/this.zoom,i=2*e,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Oi=-90,Fi=1;class Mf extends Ue{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new on(Oi,Fi,t,e);s.layers=this.layers,this.add(s);const r=new on(Oi,Fi,t,e);r.layers=this.layers,this.add(r);const o=new on(Oi,Fi,t,e);o.layers=this.layers,this.add(o);const a=new on(Oi,Fi,t,e);a.layers=this.layers,this.add(a);const c=new on(Oi,Fi,t,e);c.layers=this.layers,this.add(c);const l=new on(Oi,Fi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===Cn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===gr)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,r),t.setRenderTarget(i,1,s),t.render(e,o),t.setRenderTarget(i,2,s),t.render(e,a),t.setRenderTarget(i,3,s),t.render(e,c),t.setRenderTarget(i,4,s),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,s),t.render(e,h),t.setRenderTarget(d,f,u),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class uh extends De{constructor(t,e,i,s,r,o,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:$i,super(t,e,i,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class yf extends mi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];e.encoding!==void 0&&(gs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===ui?Ie:an),this.texture=new uh(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:rn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Si(5,5,5),r=new $n({name:"CubemapFromEquirect",uniforms:Qi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ye,blending:Xn});r.uniforms.tEquirect.value=e;const o=new dt(s,r),a=e.minFilter;return e.minFilter===vs&&(e.minFilter=rn),new Mf(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,i,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,s);t.setRenderTarget(r)}}const ao=new v,Sf=new v,bf=new Kt;class oi{constructor(t=new v(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const s=ao.subVectors(i,e).cross(Sf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(ao),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||bf.getNormalMatrix(t),s=this.coplanarPoint(ao).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ii=new Rs,js=new v;class oa{constructor(t=new oi,e=new oi,i=new oi,s=new oi,r=new oi,o=new oi){this.planes=[t,e,i,s,r,o]}set(t,e,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Cn){const i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],d=s[6],f=s[7],u=s[8],g=s[9],_=s[10],m=s[11],p=s[12],y=s[13],x=s[14],M=s[15];if(i[0].setComponents(c-r,f-l,m-u,M-p).normalize(),i[1].setComponents(c+r,f+l,m+u,M+p).normalize(),i[2].setComponents(c+o,f+h,m+g,M+y).normalize(),i[3].setComponents(c-o,f-h,m-g,M-y).normalize(),i[4].setComponents(c-a,f-d,m-_,M-x).normalize(),e===Cn)i[5].setComponents(c+a,f+d,m+_,M+x).normalize();else if(e===gr)i[5].setComponents(a,d,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ii.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ii.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ii)}intersectsSprite(t){return ii.center.set(0,0,0),ii.radius=.7071067811865476,ii.applyMatrix4(t.matrixWorld),this.intersectsSphere(ii)}intersectsSphere(t){const e=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const s=e[i];if(js.x=s.normal.x>0?t.max.x:t.min.x,js.y=s.normal.y>0?t.max.y:t.min.y,js.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(js)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function fh(){let n=null,t=!1,e=null,i=null;function s(r,o){e(r,o),i=n.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(s),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function wf(n,t){const e=t.isWebGL2,i=new WeakMap;function s(l,h){const d=l.array,f=l.usage,u=d.byteLength,g=n.createBuffer();n.bindBuffer(h,g),n.bufferData(h,d,f),l.onUploadCallback();let _;if(d instanceof Float32Array)_=n.FLOAT;else if(d instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(e)_=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=n.UNSIGNED_SHORT;else if(d instanceof Int16Array)_=n.SHORT;else if(d instanceof Uint32Array)_=n.UNSIGNED_INT;else if(d instanceof Int32Array)_=n.INT;else if(d instanceof Int8Array)_=n.BYTE;else if(d instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(d instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+d);return{buffer:g,type:_,bytesPerElement:d.BYTES_PER_ELEMENT,version:l.version,size:u}}function r(l,h,d){const f=h.array,u=h._updateRange,g=h.updateRanges;if(n.bindBuffer(d,l),u.count===-1&&g.length===0&&n.bufferSubData(d,0,f),g.length!==0){for(let _=0,m=g.length;_<m;_++){const p=g[_];e?n.bufferSubData(d,p.start*f.BYTES_PER_ELEMENT,f,p.start,p.count):n.bufferSubData(d,p.start*f.BYTES_PER_ELEMENT,f.subarray(p.start,p.start+p.count))}h.clearUpdateRanges()}u.count!==-1&&(e?n.bufferSubData(d,u.offset*f.BYTES_PER_ELEMENT,f,u.offset,u.count):n.bufferSubData(d,u.offset*f.BYTES_PER_ELEMENT,f.subarray(u.offset,u.offset+u.count)),u.count=-1),h.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),i.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const h=i.get(l);h&&(n.deleteBuffer(h.buffer),i.delete(l))}function c(l,h){if(l.isGLBufferAttribute){const f=i.get(l);(!f||f.version<l.version)&&i.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const d=i.get(l);if(d===void 0)i.set(l,s(l,h));else if(d.version<l.version){if(d.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(d.buffer,l,h),d.version=l.version}}return{get:o,remove:a,update:c}}class cn extends Oe{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(i),c=Math.floor(s),l=a+1,h=c+1,d=t/a,f=e/c,u=[],g=[],_=[],m=[];for(let p=0;p<h;p++){const y=p*f-o;for(let x=0;x<l;x++){const M=x*d-r;g.push(M,-y,0),_.push(0,0,1),m.push(x/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<a;y++){const x=y+l*p,M=y+l*(p+1),w=y+1+l*(p+1),b=y+1+l*p;u.push(x,M,b),u.push(M,w,b)}this.setIndex(u),this.setAttribute("position",new ne(g,3)),this.setAttribute("normal",new ne(_,3)),this.setAttribute("uv",new ne(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cn(t.width,t.height,t.widthSegments,t.heightSegments)}}var Ef=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Tf=`#ifdef USE_ALPHAHASH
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
#endif`,Af=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Rf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Pf=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Cf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Lf=`#ifdef USE_AOMAP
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
#endif`,If=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Df=`#ifdef USE_BATCHING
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
#endif`,Uf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Nf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Of=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ff=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,zf=`#ifdef USE_IRIDESCENCE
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
#endif`,Bf=`#ifdef USE_BUMPMAP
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
#endif`,Hf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Gf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Vf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Wf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,kf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Xf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Yf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,qf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Zf=`#define PI 3.141592653589793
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
} // validated`,Kf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,$f=`vec3 transformedNormal = objectNormal;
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
#endif`,jf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Jf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,tp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ep="gl_FragColor = linearToOutputTexel( gl_FragColor );",np=`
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
}`,ip=`#ifdef USE_ENVMAP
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
#endif`,sp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,rp=`#ifdef USE_ENVMAP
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
#endif`,op=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ap=`#ifdef USE_ENVMAP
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
#endif`,cp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,lp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,hp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,dp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,up=`#ifdef USE_GRADIENTMAP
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
}`,fp=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,pp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,mp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,gp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,_p=`uniform bool receiveShadow;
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
#endif`,xp=`#ifdef USE_ENVMAP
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
#endif`,vp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Mp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,yp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,bp=`PhysicalMaterial material;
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
#endif`,wp=`struct PhysicalMaterial {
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
}`,Ep=`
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
#endif`,Tp=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ap=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rp=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Pp=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Lp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Ip=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Dp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Up=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Np=`#if defined( USE_POINTS_UV )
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
#endif`,Op=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Fp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,zp=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Bp=`#ifdef USE_MORPHNORMALS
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
#endif`,Hp=`#ifdef USE_MORPHTARGETS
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
#endif`,Gp=`#ifdef USE_MORPHTARGETS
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
#endif`,Vp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Wp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,kp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Yp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,qp=`#ifdef USE_NORMALMAP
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
#endif`,Zp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Kp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,$p=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Jp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,tm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,em=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,nm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,im=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,sm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,rm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,om=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,am=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,cm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,lm=`float getShadowMask() {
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
}`,hm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,dm=`#ifdef USE_SKINNING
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
#endif`,um=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fm=`#ifdef USE_SKINNING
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
#endif`,pm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,mm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,gm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,_m=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,xm=`#ifdef USE_TRANSMISSION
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
#endif`,vm=`#ifdef USE_TRANSMISSION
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
#endif`,Mm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ym=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const wm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Em=`uniform sampler2D t2D;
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
}`,Tm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Am=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Rm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cm=`#include <common>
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
}`,Lm=`#if DEPTH_PACKING == 3200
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
}`,Im=`#define DISTANCE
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
}`,Dm=`#define DISTANCE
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
}`,Um=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Nm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Om=`uniform float scale;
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
}`,Fm=`uniform vec3 diffuse;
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
}`,zm=`#include <common>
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
}`,Bm=`uniform vec3 diffuse;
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
}`,Hm=`#define LAMBERT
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
}`,Gm=`#define LAMBERT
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
}`,Vm=`#define MATCAP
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
}`,Wm=`#define MATCAP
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
}`,km=`#define NORMAL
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
}`,Xm=`#define NORMAL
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
}`,Ym=`#define PHONG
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
}`,qm=`#define PHONG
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
}`,Zm=`#define STANDARD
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
}`,Km=`#define STANDARD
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
}`,$m=`#define TOON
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
}`,jm=`#define TOON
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
}`,Jm=`uniform float size;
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
}`,Qm=`uniform vec3 diffuse;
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
}`,t0=`#include <common>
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
}`,e0=`uniform vec3 color;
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
}`,n0=`uniform float rotation;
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
}`,i0=`uniform vec3 diffuse;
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
}`,kt={alphahash_fragment:Ef,alphahash_pars_fragment:Tf,alphamap_fragment:Af,alphamap_pars_fragment:Rf,alphatest_fragment:Pf,alphatest_pars_fragment:Cf,aomap_fragment:Lf,aomap_pars_fragment:If,batching_pars_vertex:Df,batching_vertex:Uf,begin_vertex:Nf,beginnormal_vertex:Of,bsdfs:Ff,iridescence_fragment:zf,bumpmap_pars_fragment:Bf,clipping_planes_fragment:Hf,clipping_planes_pars_fragment:Gf,clipping_planes_pars_vertex:Vf,clipping_planes_vertex:Wf,color_fragment:kf,color_pars_fragment:Xf,color_pars_vertex:Yf,color_vertex:qf,common:Zf,cube_uv_reflection_fragment:Kf,defaultnormal_vertex:$f,displacementmap_pars_vertex:jf,displacementmap_vertex:Jf,emissivemap_fragment:Qf,emissivemap_pars_fragment:tp,colorspace_fragment:ep,colorspace_pars_fragment:np,envmap_fragment:ip,envmap_common_pars_fragment:sp,envmap_pars_fragment:rp,envmap_pars_vertex:op,envmap_physical_pars_fragment:xp,envmap_vertex:ap,fog_vertex:cp,fog_pars_vertex:lp,fog_fragment:hp,fog_pars_fragment:dp,gradientmap_pars_fragment:up,lightmap_fragment:fp,lightmap_pars_fragment:pp,lights_lambert_fragment:mp,lights_lambert_pars_fragment:gp,lights_pars_begin:_p,lights_toon_fragment:vp,lights_toon_pars_fragment:Mp,lights_phong_fragment:yp,lights_phong_pars_fragment:Sp,lights_physical_fragment:bp,lights_physical_pars_fragment:wp,lights_fragment_begin:Ep,lights_fragment_maps:Tp,lights_fragment_end:Ap,logdepthbuf_fragment:Rp,logdepthbuf_pars_fragment:Pp,logdepthbuf_pars_vertex:Cp,logdepthbuf_vertex:Lp,map_fragment:Ip,map_pars_fragment:Dp,map_particle_fragment:Up,map_particle_pars_fragment:Np,metalnessmap_fragment:Op,metalnessmap_pars_fragment:Fp,morphcolor_vertex:zp,morphnormal_vertex:Bp,morphtarget_pars_vertex:Hp,morphtarget_vertex:Gp,normal_fragment_begin:Vp,normal_fragment_maps:Wp,normal_pars_fragment:kp,normal_pars_vertex:Xp,normal_vertex:Yp,normalmap_pars_fragment:qp,clearcoat_normal_fragment_begin:Zp,clearcoat_normal_fragment_maps:Kp,clearcoat_pars_fragment:$p,iridescence_pars_fragment:jp,opaque_fragment:Jp,packing:Qp,premultiplied_alpha_fragment:tm,project_vertex:em,dithering_fragment:nm,dithering_pars_fragment:im,roughnessmap_fragment:sm,roughnessmap_pars_fragment:rm,shadowmap_pars_fragment:om,shadowmap_pars_vertex:am,shadowmap_vertex:cm,shadowmask_pars_fragment:lm,skinbase_vertex:hm,skinning_pars_vertex:dm,skinning_vertex:um,skinnormal_vertex:fm,specularmap_fragment:pm,specularmap_pars_fragment:mm,tonemapping_fragment:gm,tonemapping_pars_fragment:_m,transmission_fragment:xm,transmission_pars_fragment:vm,uv_pars_fragment:Mm,uv_pars_vertex:ym,uv_vertex:Sm,worldpos_vertex:bm,background_vert:wm,background_frag:Em,backgroundCube_vert:Tm,backgroundCube_frag:Am,cube_vert:Rm,cube_frag:Pm,depth_vert:Cm,depth_frag:Lm,distanceRGBA_vert:Im,distanceRGBA_frag:Dm,equirect_vert:Um,equirect_frag:Nm,linedashed_vert:Om,linedashed_frag:Fm,meshbasic_vert:zm,meshbasic_frag:Bm,meshlambert_vert:Hm,meshlambert_frag:Gm,meshmatcap_vert:Vm,meshmatcap_frag:Wm,meshnormal_vert:km,meshnormal_frag:Xm,meshphong_vert:Ym,meshphong_frag:qm,meshphysical_vert:Zm,meshphysical_frag:Km,meshtoon_vert:$m,meshtoon_frag:jm,points_vert:Jm,points_frag:Qm,shadow_vert:t0,shadow_frag:e0,sprite_vert:n0,sprite_frag:i0},pt={common:{diffuse:{value:new Jt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Jt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Jt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new Jt(16777215)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},Mn={basic:{uniforms:ke([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.fog]),vertexShader:kt.meshbasic_vert,fragmentShader:kt.meshbasic_frag},lambert:{uniforms:ke([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new Jt(0)}}]),vertexShader:kt.meshlambert_vert,fragmentShader:kt.meshlambert_frag},phong:{uniforms:ke([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new Jt(0)},specular:{value:new Jt(1118481)},shininess:{value:30}}]),vertexShader:kt.meshphong_vert,fragmentShader:kt.meshphong_frag},standard:{uniforms:ke([pt.common,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.roughnessmap,pt.metalnessmap,pt.fog,pt.lights,{emissive:{value:new Jt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag},toon:{uniforms:ke([pt.common,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.gradientmap,pt.fog,pt.lights,{emissive:{value:new Jt(0)}}]),vertexShader:kt.meshtoon_vert,fragmentShader:kt.meshtoon_frag},matcap:{uniforms:ke([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,{matcap:{value:null}}]),vertexShader:kt.meshmatcap_vert,fragmentShader:kt.meshmatcap_frag},points:{uniforms:ke([pt.points,pt.fog]),vertexShader:kt.points_vert,fragmentShader:kt.points_frag},dashed:{uniforms:ke([pt.common,pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:kt.linedashed_vert,fragmentShader:kt.linedashed_frag},depth:{uniforms:ke([pt.common,pt.displacementmap]),vertexShader:kt.depth_vert,fragmentShader:kt.depth_frag},normal:{uniforms:ke([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,{opacity:{value:1}}]),vertexShader:kt.meshnormal_vert,fragmentShader:kt.meshnormal_frag},sprite:{uniforms:ke([pt.sprite,pt.fog]),vertexShader:kt.sprite_vert,fragmentShader:kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:kt.background_vert,fragmentShader:kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:kt.backgroundCube_vert,fragmentShader:kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:kt.cube_vert,fragmentShader:kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:kt.equirect_vert,fragmentShader:kt.equirect_frag},distanceRGBA:{uniforms:ke([pt.common,pt.displacementmap,{referencePosition:{value:new v},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:kt.distanceRGBA_vert,fragmentShader:kt.distanceRGBA_frag},shadow:{uniforms:ke([pt.lights,pt.fog,{color:{value:new Jt(0)},opacity:{value:1}}]),vertexShader:kt.shadow_vert,fragmentShader:kt.shadow_frag}};Mn.physical={uniforms:ke([Mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new Jt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new Jt(0)},specularColor:{value:new Jt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag};const Js={r:0,b:0,g:0};function s0(n,t,e,i,s,r,o){const a=new Jt(0);let c=r===!0?0:1,l,h,d=null,f=0,u=null;function g(m,p){let y=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?e:t).get(x)),x===null?_(a,c):x&&x.isColor&&(_(x,1),y=!0);const M=n.xr.getEnvironmentBlendMode();M==="additive"?i.buffers.color.setClear(0,0,0,1,o):M==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||y)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),x&&(x.isCubeTexture||x.mapping===Er)?(h===void 0&&(h=new dt(new Si(1,1,1),new $n({name:"BackgroundCubeMaterial",uniforms:Qi(Mn.backgroundCube.uniforms),vertexShader:Mn.backgroundCube.vertexShader,fragmentShader:Mn.backgroundCube.fragmentShader,side:Ye,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,b,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,h.material.toneMapped=oe.getTransfer(x.colorSpace)!==de,(d!==x||f!==x.version||u!==n.toneMapping)&&(h.material.needsUpdate=!0,d=x,f=x.version,u=n.toneMapping),h.layers.enableAll(),m.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new dt(new cn(2,2),new $n({name:"BackgroundMaterial",uniforms:Qi(Mn.background.uniforms),vertexShader:Mn.background.vertexShader,fragmentShader:Mn.background.fragmentShader,side:Kn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,l.material.toneMapped=oe.getTransfer(x.colorSpace)!==de,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(d!==x||f!==x.version||u!==n.toneMapping)&&(l.material.needsUpdate=!0,d=x,f=x.version,u=n.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function _(m,p){m.getRGB(Js,hh(n)),i.buffers.color.setClear(Js.r,Js.g,Js.b,p,o)}return{getClearColor:function(){return a},setClearColor:function(m,p=1){a.set(m),c=p,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,_(a,c)},render:g}}function r0(n,t,e,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:t.get("OES_vertex_array_object"),o=i.isWebGL2||r!==null,a={},c=m(null);let l=c,h=!1;function d(C,N,B,K,H){let X=!1;if(o){const j=_(K,B,N);l!==j&&(l=j,u(l.object)),X=p(C,K,B,H),X&&y(C,K,B,H)}else{const j=N.wireframe===!0;(l.geometry!==K.id||l.program!==B.id||l.wireframe!==j)&&(l.geometry=K.id,l.program=B.id,l.wireframe=j,X=!0)}H!==null&&e.update(H,n.ELEMENT_ARRAY_BUFFER),(X||h)&&(h=!1,L(C,N,B,K),H!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function f(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function u(C){return i.isWebGL2?n.bindVertexArray(C):r.bindVertexArrayOES(C)}function g(C){return i.isWebGL2?n.deleteVertexArray(C):r.deleteVertexArrayOES(C)}function _(C,N,B){const K=B.wireframe===!0;let H=a[C.id];H===void 0&&(H={},a[C.id]=H);let X=H[N.id];X===void 0&&(X={},H[N.id]=X);let j=X[K];return j===void 0&&(j=m(f()),X[K]=j),j}function m(C){const N=[],B=[],K=[];for(let H=0;H<s;H++)N[H]=0,B[H]=0,K[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:B,attributeDivisors:K,object:C,attributes:{},index:null}}function p(C,N,B,K){const H=l.attributes,X=N.attributes;let j=0;const Q=B.getAttributes();for(const lt in Q)if(Q[lt].location>=0){const tt=H[lt];let mt=X[lt];if(mt===void 0&&(lt==="instanceMatrix"&&C.instanceMatrix&&(mt=C.instanceMatrix),lt==="instanceColor"&&C.instanceColor&&(mt=C.instanceColor)),tt===void 0||tt.attribute!==mt||mt&&tt.data!==mt.data)return!0;j++}return l.attributesNum!==j||l.index!==K}function y(C,N,B,K){const H={},X=N.attributes;let j=0;const Q=B.getAttributes();for(const lt in Q)if(Q[lt].location>=0){let tt=X[lt];tt===void 0&&(lt==="instanceMatrix"&&C.instanceMatrix&&(tt=C.instanceMatrix),lt==="instanceColor"&&C.instanceColor&&(tt=C.instanceColor));const mt={};mt.attribute=tt,tt&&tt.data&&(mt.data=tt.data),H[lt]=mt,j++}l.attributes=H,l.attributesNum=j,l.index=K}function x(){const C=l.newAttributes;for(let N=0,B=C.length;N<B;N++)C[N]=0}function M(C){w(C,0)}function w(C,N){const B=l.newAttributes,K=l.enabledAttributes,H=l.attributeDivisors;B[C]=1,K[C]===0&&(n.enableVertexAttribArray(C),K[C]=1),H[C]!==N&&((i.isWebGL2?n:t.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](C,N),H[C]=N)}function b(){const C=l.newAttributes,N=l.enabledAttributes;for(let B=0,K=N.length;B<K;B++)N[B]!==C[B]&&(n.disableVertexAttribArray(B),N[B]=0)}function T(C,N,B,K,H,X,j){j===!0?n.vertexAttribIPointer(C,N,B,H,X):n.vertexAttribPointer(C,N,B,K,H,X)}function L(C,N,B,K){if(i.isWebGL2===!1&&(C.isInstancedMesh||K.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;x();const H=K.attributes,X=B.getAttributes(),j=N.defaultAttributeValues;for(const Q in X){const lt=X[Q];if(lt.location>=0){let Y=H[Q];if(Y===void 0&&(Q==="instanceMatrix"&&C.instanceMatrix&&(Y=C.instanceMatrix),Q==="instanceColor"&&C.instanceColor&&(Y=C.instanceColor)),Y!==void 0){const tt=Y.normalized,mt=Y.itemSize,wt=e.get(Y);if(wt===void 0)continue;const st=wt.buffer,ut=wt.type,Tt=wt.bytesPerElement,vt=i.isWebGL2===!0&&(ut===n.INT||ut===n.UNSIGNED_INT||Y.gpuType===Yl);if(Y.isInterleavedBufferAttribute){const Mt=Y.data,I=Mt.stride,ot=Y.offset;if(Mt.isInstancedInterleavedBuffer){for(let $=0;$<lt.locationSize;$++)w(lt.location+$,Mt.meshPerAttribute);C.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Mt.meshPerAttribute*Mt.count)}else for(let $=0;$<lt.locationSize;$++)M(lt.location+$);n.bindBuffer(n.ARRAY_BUFFER,st);for(let $=0;$<lt.locationSize;$++)T(lt.location+$,mt/lt.locationSize,ut,tt,I*Tt,(ot+mt/lt.locationSize*$)*Tt,vt)}else{if(Y.isInstancedBufferAttribute){for(let Mt=0;Mt<lt.locationSize;Mt++)w(lt.location+Mt,Y.meshPerAttribute);C.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let Mt=0;Mt<lt.locationSize;Mt++)M(lt.location+Mt);n.bindBuffer(n.ARRAY_BUFFER,st);for(let Mt=0;Mt<lt.locationSize;Mt++)T(lt.location+Mt,mt/lt.locationSize,ut,tt,mt*Tt,mt/lt.locationSize*Mt*Tt,vt)}}else if(j!==void 0){const tt=j[Q];if(tt!==void 0)switch(tt.length){case 2:n.vertexAttrib2fv(lt.location,tt);break;case 3:n.vertexAttrib3fv(lt.location,tt);break;case 4:n.vertexAttrib4fv(lt.location,tt);break;default:n.vertexAttrib1fv(lt.location,tt)}}}}b()}function S(){z();for(const C in a){const N=a[C];for(const B in N){const K=N[B];for(const H in K)g(K[H].object),delete K[H];delete N[B]}delete a[C]}}function A(C){if(a[C.id]===void 0)return;const N=a[C.id];for(const B in N){const K=N[B];for(const H in K)g(K[H].object),delete K[H];delete N[B]}delete a[C.id]}function D(C){for(const N in a){const B=a[N];if(B[C.id]===void 0)continue;const K=B[C.id];for(const H in K)g(K[H].object),delete K[H];delete B[C.id]}}function z(){G(),h=!0,l!==c&&(l=c,u(l.object))}function G(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:d,reset:z,resetDefaultState:G,dispose:S,releaseStatesOfGeometry:A,releaseStatesOfProgram:D,initAttributes:x,enableAttribute:M,disableUnusedAttributes:b}}function o0(n,t,e,i){const s=i.isWebGL2;let r;function o(h){r=h}function a(h,d){n.drawArrays(r,h,d),e.update(d,r,1)}function c(h,d,f){if(f===0)return;let u,g;if(s)u=n,g="drawArraysInstanced";else if(u=t.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",u===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}u[g](r,h,d,f),e.update(d,r,f)}function l(h,d,f){if(f===0)return;const u=t.get("WEBGL_multi_draw");if(u===null)for(let g=0;g<f;g++)this.render(h[g],d[g]);else{u.multiDrawArraysWEBGL(r,h,0,d,0,f);let g=0;for(let _=0;_<f;_++)g+=d[_];e.update(g,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function a0(n,t,e){let i;function s(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");i=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let a=e.precision!==void 0?e.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),f=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),m=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),p=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),x=f>0,M=o||t.has("OES_texture_float"),w=x&&M,b=o?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:h,maxTextures:d,maxVertexTextures:f,maxTextureSize:u,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:y,vertexTextures:x,floatFragmentTextures:M,floatVertexTextures:w,maxSamples:b}}function c0(n){const t=this;let e=null,i=0,s=!1,r=!1;const o=new oi,a=new Kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const u=d.length!==0||f||i!==0||s;return s=f,i=d.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,u){const g=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,p=n.get(d);if(!s||g===null||g.length===0||r&&!m)r?h(null):l();else{const y=r?0:i,x=y*4;let M=p.clippingState||null;c.value=M,M=h(g,f,x,u);for(let w=0;w!==x;++w)M[w]=e[w];p.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(d,f,u,g){const _=d!==null?d.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const p=u+_*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,M=u;x!==_;++x,M+=4)o.copy(d[x]).applyMatrix4(y,a),o.normal.toArray(m,M),m[M+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function l0(n){let t=new WeakMap;function e(o,a){return a===No?o.mapping=$i:a===Oo&&(o.mapping=ji),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===No||a===Oo)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new yf(c.height/2);return l.fromEquirectangularTexture(n,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class ph extends dh{constructor(t=-1,e=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const ki=4,Tc=[.125,.215,.35,.446,.526,.582],li=20,co=new ph,Ac=new Jt;let lo=null,ho=0,uo=0;const ai=(1+Math.sqrt(5))/2,zi=1/ai,Rc=[new v(1,1,1),new v(-1,1,1),new v(1,1,-1),new v(-1,1,-1),new v(0,ai,zi),new v(0,ai,-zi),new v(zi,0,ai),new v(-zi,0,ai),new v(ai,zi,0),new v(-ai,zi,0)];class Pc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100){lo=this._renderer.getRenderTarget(),ho=this._renderer.getActiveCubeFace(),uo=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ic(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Lc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(lo,ho,uo),t.scissorTest=!1,Qs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===$i||t.mapping===ji?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),lo=this._renderer.getRenderTarget(),ho=this._renderer.getActiveCubeFace(),uo=this._renderer.getActiveMipmapLevel();const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:rn,minFilter:rn,generateMipmaps:!1,type:Ms,format:gn,colorSpace:Dn,depthBuffer:!1},s=Cc(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Cc(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=h0(r)),this._blurMaterial=d0(r,t,e)}return s}_compileMaterial(t){const e=new dt(this._lodPlanes[0],t);this._renderer.compile(e,co)}_sceneToCubeUV(t,e,i,s){const a=new on(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Ac),h.toneMapping=Yn,h.autoClear=!1;const u=new pn({name:"PMREM.Background",side:Ye,depthWrite:!1,depthTest:!1}),g=new dt(new Si,u);let _=!1;const m=t.background;m?m.isColor&&(u.color.copy(m),t.background=null,_=!0):(u.color.copy(Ac),_=!0);for(let p=0;p<6;p++){const y=p%3;y===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):y===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));const x=this._cubeSize;Qs(s,y*x,p>2?x:0,x,x),h.setRenderTarget(s),_&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){const i=this._renderer,s=t.mapping===$i||t.mapping===ji;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ic()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Lc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new dt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Qs(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(o,co)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Rc[(s-1)%Rc.length];this._blur(t,s-1,s,r,o)}e.autoClear=i}_blur(t,e,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,e,i,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new dt(this._lodPlanes[s],l),f=l.uniforms,u=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*li-1),_=r/g,m=isFinite(r)?1+Math.floor(h*_):li;m>li&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${li}`);const p=[];let y=0;for(let T=0;T<li;++T){const L=T/_,S=Math.exp(-L*L/2);p.push(S),T===0?y+=S:T<m&&(y+=2*S)}for(let T=0;T<p.length;T++)p[T]=p[T]/y;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:x}=this;f.dTheta.value=g,f.mipInt.value=x-i;const M=this._sizeLods[s],w=3*M*(s>x-ki?s-x+ki:0),b=4*(this._cubeSize-M);Qs(e,w,b,3*M,2*M),c.setRenderTarget(e),c.render(d,co)}}function h0(n){const t=[],e=[],i=[];let s=n;const r=n-ki+1+Tc.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let c=1/a;o>n-ki?c=Tc[o-n+ki-1]:o===0&&(c=0),i.push(c);const l=1/(a-2),h=-l,d=1+l,f=[h,h,d,h,d,d,h,h,d,d,h,d],u=6,g=6,_=3,m=2,p=1,y=new Float32Array(_*g*u),x=new Float32Array(m*g*u),M=new Float32Array(p*g*u);for(let b=0;b<u;b++){const T=b%3*2/3-1,L=b>2?0:-1,S=[T,L,0,T+2/3,L,0,T+2/3,L+1,0,T,L,0,T+2/3,L+1,0,T,L+1,0];y.set(S,_*g*b),x.set(f,m*g*b);const A=[b,b,b,b,b,b];M.set(A,p*g*b)}const w=new Oe;w.setAttribute("position",new xn(y,_)),w.setAttribute("uv",new xn(x,m)),w.setAttribute("faceIndex",new xn(M,p)),t.push(w),s>ki&&s--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Cc(n,t,e){const i=new mi(n,t,e);return i.texture.mapping=Er,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Qs(n,t,e,i,s){n.viewport.set(t,e,i,s),n.scissor.set(t,e,i,s)}function d0(n,t,e){const i=new Float32Array(li),s=new v(0,1,0);return new $n({name:"SphericalGaussianBlur",defines:{n:li,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:aa(),fragmentShader:`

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
		`,blending:Xn,depthTest:!1,depthWrite:!1})}function Lc(){return new $n({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:aa(),fragmentShader:`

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
		`,blending:Xn,depthTest:!1,depthWrite:!1})}function Ic(){return new $n({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:aa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Xn,depthTest:!1,depthWrite:!1})}function aa(){return`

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
	`}function u0(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===No||c===Oo,h=c===$i||c===ji;if(l||h)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let d=t.get(a);return e===null&&(e=new Pc(n)),d=l?e.fromEquirectangular(a,d):e.fromCubemap(a,d),t.set(a,d),d.texture}else{if(t.has(a))return t.get(a).texture;{const d=a.image;if(l&&d&&d.height>0||h&&d&&s(d)){e===null&&(e=new Pc(n));const f=l?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,f),a.addEventListener("dispose",r),f.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:o}}function f0(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(i){i.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(i){const s=e(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function p0(n,t,e,i){const s={},r=new WeakMap;function o(d){const f=d.target;f.index!==null&&t.remove(f.index);for(const g in f.attributes)t.remove(f.attributes[g]);for(const g in f.morphAttributes){const _=f.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)t.remove(_[m])}f.removeEventListener("dispose",o),delete s[f.id];const u=r.get(f);u&&(t.remove(u),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(d,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(d){const f=d.attributes;for(const g in f)t.update(f[g],n.ARRAY_BUFFER);const u=d.morphAttributes;for(const g in u){const _=u[g];for(let m=0,p=_.length;m<p;m++)t.update(_[m],n.ARRAY_BUFFER)}}function l(d){const f=[],u=d.index,g=d.attributes.position;let _=0;if(u!==null){const y=u.array;_=u.version;for(let x=0,M=y.length;x<M;x+=3){const w=y[x+0],b=y[x+1],T=y[x+2];f.push(w,b,b,T,T,w)}}else if(g!==void 0){const y=g.array;_=g.version;for(let x=0,M=y.length/3-1;x<M;x+=3){const w=x+0,b=x+1,T=x+2;f.push(w,b,b,T,T,w)}}else return;const m=new(nh(f)?lh:ch)(f,1);m.version=_;const p=r.get(d);p&&t.remove(p),r.set(d,m)}function h(d){const f=r.get(d);if(f){const u=d.index;u!==null&&f.version<u.version&&l(d)}else l(d);return r.get(d)}return{get:a,update:c,getWireframeAttribute:h}}function m0(n,t,e,i){const s=i.isWebGL2;let r;function o(u){r=u}let a,c;function l(u){a=u.type,c=u.bytesPerElement}function h(u,g){n.drawElements(r,g,a,u*c),e.update(g,r,1)}function d(u,g,_){if(_===0)return;let m,p;if(s)m=n,p="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,a,u*c,_),e.update(g,r,_)}function f(u,g,_){if(_===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<_;p++)this.render(u[p]/c,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,a,u,0,_);let p=0;for(let y=0;y<_;y++)p+=g[y];e.update(p,r,1)}}this.setMode=o,this.setIndex=l,this.render=h,this.renderInstances=d,this.renderMultiDraw=f}function g0(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:i}}function _0(n,t){return n[0]-t[0]}function x0(n,t){return Math.abs(t[1])-Math.abs(n[1])}function v0(n,t,e){const i={},s=new Float32Array(8),r=new WeakMap,o=new ue,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,h,d){const f=l.morphTargetInfluences;if(t.isWebGL2===!0){const u=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,g=u!==void 0?u.length:0;let _=r.get(h);if(_===void 0||_.count!==g){let C=function(){z.dispose(),r.delete(h),h.removeEventListener("dispose",C)};_!==void 0&&_.texture.dispose();const y=h.morphAttributes.position!==void 0,x=h.morphAttributes.normal!==void 0,M=h.morphAttributes.color!==void 0,w=h.morphAttributes.position||[],b=h.morphAttributes.normal||[],T=h.morphAttributes.color||[];let L=0;y===!0&&(L=1),x===!0&&(L=2),M===!0&&(L=3);let S=h.attributes.position.count*L,A=1;S>t.maxTextureSize&&(A=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);const D=new Float32Array(S*A*4*g),z=new rh(D,S,A,g);z.type=kn,z.needsUpdate=!0;const G=L*4;for(let N=0;N<g;N++){const B=w[N],K=b[N],H=T[N],X=S*A*4*N;for(let j=0;j<B.count;j++){const Q=j*G;y===!0&&(o.fromBufferAttribute(B,j),D[X+Q+0]=o.x,D[X+Q+1]=o.y,D[X+Q+2]=o.z,D[X+Q+3]=0),x===!0&&(o.fromBufferAttribute(K,j),D[X+Q+4]=o.x,D[X+Q+5]=o.y,D[X+Q+6]=o.z,D[X+Q+7]=0),M===!0&&(o.fromBufferAttribute(H,j),D[X+Q+8]=o.x,D[X+Q+9]=o.y,D[X+Q+10]=o.z,D[X+Q+11]=H.itemSize===4?o.w:1)}}_={count:g,texture:z,size:new J(S,A)},r.set(h,_),h.addEventListener("dispose",C)}let m=0;for(let y=0;y<f.length;y++)m+=f[y];const p=h.morphTargetsRelative?1:1-m;d.getUniforms().setValue(n,"morphTargetBaseInfluence",p),d.getUniforms().setValue(n,"morphTargetInfluences",f),d.getUniforms().setValue(n,"morphTargetsTexture",_.texture,e),d.getUniforms().setValue(n,"morphTargetsTextureSize",_.size)}else{const u=f===void 0?0:f.length;let g=i[h.id];if(g===void 0||g.length!==u){g=[];for(let x=0;x<u;x++)g[x]=[x,0];i[h.id]=g}for(let x=0;x<u;x++){const M=g[x];M[0]=x,M[1]=f[x]}g.sort(x0);for(let x=0;x<8;x++)x<u&&g[x][1]?(a[x][0]=g[x][0],a[x][1]=g[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(_0);const _=h.morphAttributes.position,m=h.morphAttributes.normal;let p=0;for(let x=0;x<8;x++){const M=a[x],w=M[0],b=M[1];w!==Number.MAX_SAFE_INTEGER&&b?(_&&h.getAttribute("morphTarget"+x)!==_[w]&&h.setAttribute("morphTarget"+x,_[w]),m&&h.getAttribute("morphNormal"+x)!==m[w]&&h.setAttribute("morphNormal"+x,m[w]),s[x]=b,p+=b):(_&&h.hasAttribute("morphTarget"+x)===!0&&h.deleteAttribute("morphTarget"+x),m&&h.hasAttribute("morphNormal"+x)===!0&&h.deleteAttribute("morphNormal"+x),s[x]=0)}const y=h.morphTargetsRelative?1:1-p;d.getUniforms().setValue(n,"morphTargetBaseInfluence",y),d.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:c}}function M0(n,t,e,i){let s=new WeakMap;function r(c){const l=i.render.frame,h=c.geometry,d=t.get(c,h);if(s.get(d)!==l&&(t.update(d),s.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return d}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}class mh extends De{constructor(t,e,i,s,r,o,a,c,l,h){if(h=h!==void 0?h:di,h!==di&&h!==Ji)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===di&&(i=Wn),i===void 0&&h===Ji&&(i=hi),super(null,s,r,o,a,c,h,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Xe,this.minFilter=c!==void 0?c:Xe,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const gh=new De,_h=new mh(1,1);_h.compareFunction=eh;const xh=new rh,vh=new sf,Mh=new uh,Dc=[],Uc=[],Nc=new Float32Array(16),Oc=new Float32Array(9),Fc=new Float32Array(4);function is(n,t,e){const i=n[0];if(i<=0||i>0)return n;const s=t*e;let r=Dc[s];if(r===void 0&&(r=new Float32Array(s),Dc[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,n[o].toArray(r,a)}return r}function Te(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ae(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function Rr(n,t){let e=Uc[t];e===void 0&&(e=new Int32Array(t),Uc[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function y0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function S0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;n.uniform2fv(this.addr,t),Ae(e,t)}}function b0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;n.uniform3fv(this.addr,t),Ae(e,t)}}function w0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;n.uniform4fv(this.addr,t),Ae(e,t)}}function E0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,i))return;Fc.set(i),n.uniformMatrix2fv(this.addr,!1,Fc),Ae(e,i)}}function T0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,i))return;Oc.set(i),n.uniformMatrix3fv(this.addr,!1,Oc),Ae(e,i)}}function A0(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,i))return;Nc.set(i),n.uniformMatrix4fv(this.addr,!1,Nc),Ae(e,i)}}function R0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function P0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;n.uniform2iv(this.addr,t),Ae(e,t)}}function C0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;n.uniform3iv(this.addr,t),Ae(e,t)}}function L0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;n.uniform4iv(this.addr,t),Ae(e,t)}}function I0(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function D0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;n.uniform2uiv(this.addr,t),Ae(e,t)}}function U0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;n.uniform3uiv(this.addr,t),Ae(e,t)}}function N0(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;n.uniform4uiv(this.addr,t),Ae(e,t)}}function O0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?_h:gh;e.setTexture2D(t||r,s)}function F0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||vh,s)}function z0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||Mh,s)}function B0(n,t,e){const i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||xh,s)}function H0(n){switch(n){case 5126:return y0;case 35664:return S0;case 35665:return b0;case 35666:return w0;case 35674:return E0;case 35675:return T0;case 35676:return A0;case 5124:case 35670:return R0;case 35667:case 35671:return P0;case 35668:case 35672:return C0;case 35669:case 35673:return L0;case 5125:return I0;case 36294:return D0;case 36295:return U0;case 36296:return N0;case 35678:case 36198:case 36298:case 36306:case 35682:return O0;case 35679:case 36299:case 36307:return F0;case 35680:case 36300:case 36308:case 36293:return z0;case 36289:case 36303:case 36311:case 36292:return B0}}function G0(n,t){n.uniform1fv(this.addr,t)}function V0(n,t){const e=is(t,this.size,2);n.uniform2fv(this.addr,e)}function W0(n,t){const e=is(t,this.size,3);n.uniform3fv(this.addr,e)}function k0(n,t){const e=is(t,this.size,4);n.uniform4fv(this.addr,e)}function X0(n,t){const e=is(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Y0(n,t){const e=is(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function q0(n,t){const e=is(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Z0(n,t){n.uniform1iv(this.addr,t)}function K0(n,t){n.uniform2iv(this.addr,t)}function $0(n,t){n.uniform3iv(this.addr,t)}function j0(n,t){n.uniform4iv(this.addr,t)}function J0(n,t){n.uniform1uiv(this.addr,t)}function Q0(n,t){n.uniform2uiv(this.addr,t)}function tg(n,t){n.uniform3uiv(this.addr,t)}function eg(n,t){n.uniform4uiv(this.addr,t)}function ng(n,t,e){const i=this.cache,s=t.length,r=Rr(e,s);Te(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||gh,r[o])}function ig(n,t,e){const i=this.cache,s=t.length,r=Rr(e,s);Te(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||vh,r[o])}function sg(n,t,e){const i=this.cache,s=t.length,r=Rr(e,s);Te(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Mh,r[o])}function rg(n,t,e){const i=this.cache,s=t.length,r=Rr(e,s);Te(i,r)||(n.uniform1iv(this.addr,r),Ae(i,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||xh,r[o])}function og(n){switch(n){case 5126:return G0;case 35664:return V0;case 35665:return W0;case 35666:return k0;case 35674:return X0;case 35675:return Y0;case 35676:return q0;case 5124:case 35670:return Z0;case 35667:case 35671:return K0;case 35668:case 35672:return $0;case 35669:case 35673:return j0;case 5125:return J0;case 36294:return Q0;case 36295:return tg;case 36296:return eg;case 35678:case 36198:case 36298:case 36306:case 35682:return ng;case 35679:case 36299:case 36307:return ig;case 35680:case 36300:case 36308:case 36293:return sg;case 36289:case 36303:case 36311:case 36292:return rg}}class ag{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=H0(e.type)}}class cg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=og(e.type)}}class lg{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],i)}}}const fo=/(\w+)(\])?(\[|\.)?/g;function zc(n,t){n.seq.push(t),n.map[t.id]=t}function hg(n,t,e){const i=n.name,s=i.length;for(fo.lastIndex=0;;){const r=fo.exec(i),o=fo.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){zc(e,l===void 0?new ag(a,n,t):new cg(a,n,t));break}else{let d=e.map[a];d===void 0&&(d=new lg(a),zc(e,d)),e=d}}}class ar{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);hg(r,o,this)}}setValue(t,e,i,s){const r=this.map[e];r!==void 0&&r.setValue(t,i,s)}setOptional(t,e,i){const s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&i.push(o)}return i}}function Bc(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const dg=37297;let ug=0;function fg(n,t){const e=n.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}function pg(n){const t=oe.getPrimaries(oe.workingColorSpace),e=oe.getPrimaries(n);let i;switch(t===e?i="":t===mr&&e===pr?i="LinearDisplayP3ToLinearSRGB":t===pr&&e===mr&&(i="LinearSRGBToLinearDisplayP3"),n){case Dn:case Tr:return[i,"LinearTransferOETF"];case Ie:case ia:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Hc(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),s=n.getShaderInfoLog(t).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+fg(n.getShaderSource(t),o)}else return s}function mg(n,t){const e=pg(t);return`vec4 ${n}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function gg(n,t){let e;switch(t){case fu:e="Linear";break;case pu:e="Reinhard";break;case mu:e="OptimizedCineon";break;case gu:e="ACESFilmic";break;case xu:e="AgX";break;case _u:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function _g(n){return[n.extensionDerivatives||!!n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Xi).join(`
`)}function xg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Xi).join(`
`)}function vg(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Mg(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(t,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:n.getAttribLocation(t,o),locationSize:a}}return e}function Xi(n){return n!==""}function Gc(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Vc(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const yg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Go(n){return n.replace(yg,bg)}const Sg=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function bg(n,t){let e=kt[t];if(e===void 0){const i=Sg.get(t);if(i!==void 0)e=kt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Go(e)}const wg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Wc(n){return n.replace(wg,Eg)}function Eg(n,t,e,i){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function kc(n){let t="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Tg(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Wl?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Gd?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Pn&&(t="SHADOWMAP_TYPE_VSM"),t}function Ag(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case $i:case ji:t="ENVMAP_TYPE_CUBE";break;case Er:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Rg(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case ji:t="ENVMAP_MODE_REFRACTION";break}return t}function Pg(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case kl:t="ENVMAP_BLENDING_MULTIPLY";break;case du:t="ENVMAP_BLENDING_MIX";break;case uu:t="ENVMAP_BLENDING_ADD";break}return t}function Cg(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function Lg(n,t,e,i){const s=n.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=Tg(e),l=Ag(e),h=Rg(e),d=Pg(e),f=Cg(e),u=e.isWebGL2?"":_g(e),g=xg(e),_=vg(r),m=s.createProgram();let p,y,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Xi).join(`
`),p.length>0&&(p+=`
`),y=[u,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Xi).join(`
`),y.length>0&&(y+=`
`)):(p=[kc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Xi).join(`
`),y=[u,kc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Yn?"#define TONE_MAPPING":"",e.toneMapping!==Yn?kt.tonemapping_pars_fragment:"",e.toneMapping!==Yn?gg("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",kt.colorspace_pars_fragment,mg("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Xi).join(`
`)),o=Go(o),o=Gc(o,e),o=Vc(o,e),a=Go(a),a=Gc(a,e),a=Vc(a,e),o=Wc(o),a=Wc(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,y=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===cc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===cc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+y);const M=x+p+o,w=x+y+a,b=Bc(s,s.VERTEX_SHADER,M),T=Bc(s,s.FRAGMENT_SHADER,w);s.attachShader(m,b),s.attachShader(m,T),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function L(z){if(n.debug.checkShaderErrors){const G=s.getProgramInfoLog(m).trim(),C=s.getShaderInfoLog(b).trim(),N=s.getShaderInfoLog(T).trim();let B=!0,K=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,b,T);else{const H=Hc(s,b,"vertex"),X=Hc(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+G+`
`+H+`
`+X)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(C===""||N==="")&&(K=!1);K&&(z.diagnostics={runnable:B,programLog:G,vertexShader:{log:C,prefix:p},fragmentShader:{log:N,prefix:y}})}s.deleteShader(b),s.deleteShader(T),S=new ar(s,m),A=Mg(s,m)}let S;this.getUniforms=function(){return S===void 0&&L(this),S};let A;this.getAttributes=function(){return A===void 0&&L(this),A};let D=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(m,dg)),D},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ug++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=T,this}let Ig=0;class Dg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Ug(t),e.set(t,i)),i}}class Ug{constructor(t){this.id=Ig++,this.code=t,this.usedTimes=0}}function Ng(n,t,e,i,s,r,o){const a=new ra,c=new Dg,l=[],h=s.isWebGL2,d=s.logarithmicDepthBuffer,f=s.vertexTextures;let u=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return S===0?"uv":`uv${S}`}function m(S,A,D,z,G){const C=z.fog,N=G.geometry,B=S.isMeshStandardMaterial?z.environment:null,K=(S.isMeshStandardMaterial?e:t).get(S.envMap||B),H=!!K&&K.mapping===Er?K.image.height:null,X=g[S.type];S.precision!==null&&(u=s.getMaxPrecision(S.precision),u!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",u,"instead."));const j=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Q=j!==void 0?j.length:0;let lt=0;N.morphAttributes.position!==void 0&&(lt=1),N.morphAttributes.normal!==void 0&&(lt=2),N.morphAttributes.color!==void 0&&(lt=3);let Y,tt,mt,wt;if(X){const Ge=Mn[X];Y=Ge.vertexShader,tt=Ge.fragmentShader}else Y=S.vertexShader,tt=S.fragmentShader,c.update(S),mt=c.getVertexShaderID(S),wt=c.getFragmentShaderID(S);const st=n.getRenderTarget(),ut=G.isInstancedMesh===!0,Tt=G.isBatchedMesh===!0,vt=!!S.map,Mt=!!S.matcap,I=!!K,ot=!!S.aoMap,$=!!S.lightMap,ct=!!S.bumpMap,Z=!!S.normalMap,At=!!S.displacementMap,ht=!!S.emissiveMap,R=!!S.metalnessMap,E=!!S.roughnessMap,O=S.anisotropy>0,nt=S.clearcoat>0,et=S.iridescence>0,it=S.sheen>0,Rt=S.transmission>0,gt=O&&!!S.anisotropyMap,bt=nt&&!!S.clearcoatMap,It=nt&&!!S.clearcoatNormalMap,Gt=nt&&!!S.clearcoatRoughnessMap,rt=et&&!!S.iridescenceMap,te=et&&!!S.iridescenceThicknessMap,$t=it&&!!S.sheenColorMap,Bt=it&&!!S.sheenRoughnessMap,Ct=!!S.specularMap,Et=!!S.specularColorMap,Wt=!!S.specularIntensityMap,se=Rt&&!!S.transmissionMap,ge=Rt&&!!S.thicknessMap,Yt=!!S.gradientMap,ft=!!S.alphaMap,U=S.alphaTest>0,_t=!!S.alphaHash,xt=!!S.extensions,Nt=!!N.attributes.uv1,Dt=!!N.attributes.uv2,ce=!!N.attributes.uv3;let le=Yn;return S.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(le=n.toneMapping),{isWebGL2:h,shaderID:X,shaderType:S.type,shaderName:S.name,vertexShader:Y,fragmentShader:tt,defines:S.defines,customVertexShaderID:mt,customFragmentShaderID:wt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:u,batching:Tt,instancing:ut,instancingColor:ut&&G.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:st===null?n.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:Dn,map:vt,matcap:Mt,envMap:I,envMapMode:I&&K.mapping,envMapCubeUVHeight:H,aoMap:ot,lightMap:$,bumpMap:ct,normalMap:Z,displacementMap:f&&At,emissiveMap:ht,normalMapObjectSpace:Z&&S.normalMapType===Cu,normalMapTangentSpace:Z&&S.normalMapType===th,metalnessMap:R,roughnessMap:E,anisotropy:O,anisotropyMap:gt,clearcoat:nt,clearcoatMap:bt,clearcoatNormalMap:It,clearcoatRoughnessMap:Gt,iridescence:et,iridescenceMap:rt,iridescenceThicknessMap:te,sheen:it,sheenColorMap:$t,sheenRoughnessMap:Bt,specularMap:Ct,specularColorMap:Et,specularIntensityMap:Wt,transmission:Rt,transmissionMap:se,thicknessMap:ge,gradientMap:Yt,opaque:S.transparent===!1&&S.blending===Zi,alphaMap:ft,alphaTest:U,alphaHash:_t,combine:S.combine,mapUv:vt&&_(S.map.channel),aoMapUv:ot&&_(S.aoMap.channel),lightMapUv:$&&_(S.lightMap.channel),bumpMapUv:ct&&_(S.bumpMap.channel),normalMapUv:Z&&_(S.normalMap.channel),displacementMapUv:At&&_(S.displacementMap.channel),emissiveMapUv:ht&&_(S.emissiveMap.channel),metalnessMapUv:R&&_(S.metalnessMap.channel),roughnessMapUv:E&&_(S.roughnessMap.channel),anisotropyMapUv:gt&&_(S.anisotropyMap.channel),clearcoatMapUv:bt&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:It&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Gt&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:rt&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:te&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:$t&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:Bt&&_(S.sheenRoughnessMap.channel),specularMapUv:Ct&&_(S.specularMap.channel),specularColorMapUv:Et&&_(S.specularColorMap.channel),specularIntensityMapUv:Wt&&_(S.specularIntensityMap.channel),transmissionMapUv:se&&_(S.transmissionMap.channel),thicknessMapUv:ge&&_(S.thicknessMap.channel),alphaMapUv:ft&&_(S.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Z||O),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:Nt,vertexUv2s:Dt,vertexUv3s:ce,pointsUvs:G.isPoints===!0&&!!N.attributes.uv&&(vt||ft),fog:!!C,useFog:S.fog===!0,fogExp2:C&&C.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:G.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Q,morphTextureStride:lt,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:n.shadowMap.enabled&&D.length>0,shadowMapType:n.shadowMap.type,toneMapping:le,useLegacyLights:n._useLegacyLights,decodeVideoTexture:vt&&S.map.isVideoTexture===!0&&oe.getTransfer(S.map.colorSpace)===de,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Me,flipSided:S.side===Ye,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionDerivatives:xt&&S.extensions.derivatives===!0,extensionFragDepth:xt&&S.extensions.fragDepth===!0,extensionDrawBuffers:xt&&S.extensions.drawBuffers===!0,extensionShaderTextureLOD:xt&&S.extensions.shaderTextureLOD===!0,extensionClipCullDistance:xt&&S.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()}}function p(S){const A=[];if(S.shaderID?A.push(S.shaderID):(A.push(S.customVertexShaderID),A.push(S.customFragmentShaderID)),S.defines!==void 0)for(const D in S.defines)A.push(D),A.push(S.defines[D]);return S.isRawShaderMaterial===!1&&(y(A,S),x(A,S),A.push(n.outputColorSpace)),A.push(S.customProgramCacheKey),A.join()}function y(S,A){S.push(A.precision),S.push(A.outputColorSpace),S.push(A.envMapMode),S.push(A.envMapCubeUVHeight),S.push(A.mapUv),S.push(A.alphaMapUv),S.push(A.lightMapUv),S.push(A.aoMapUv),S.push(A.bumpMapUv),S.push(A.normalMapUv),S.push(A.displacementMapUv),S.push(A.emissiveMapUv),S.push(A.metalnessMapUv),S.push(A.roughnessMapUv),S.push(A.anisotropyMapUv),S.push(A.clearcoatMapUv),S.push(A.clearcoatNormalMapUv),S.push(A.clearcoatRoughnessMapUv),S.push(A.iridescenceMapUv),S.push(A.iridescenceThicknessMapUv),S.push(A.sheenColorMapUv),S.push(A.sheenRoughnessMapUv),S.push(A.specularMapUv),S.push(A.specularColorMapUv),S.push(A.specularIntensityMapUv),S.push(A.transmissionMapUv),S.push(A.thicknessMapUv),S.push(A.combine),S.push(A.fogExp2),S.push(A.sizeAttenuation),S.push(A.morphTargetsCount),S.push(A.morphAttributeCount),S.push(A.numDirLights),S.push(A.numPointLights),S.push(A.numSpotLights),S.push(A.numSpotLightMaps),S.push(A.numHemiLights),S.push(A.numRectAreaLights),S.push(A.numDirLightShadows),S.push(A.numPointLightShadows),S.push(A.numSpotLightShadows),S.push(A.numSpotLightShadowsWithMaps),S.push(A.numLightProbes),S.push(A.shadowMapType),S.push(A.toneMapping),S.push(A.numClippingPlanes),S.push(A.numClipIntersection),S.push(A.depthPacking)}function x(S,A){a.disableAll(),A.isWebGL2&&a.enable(0),A.supportsVertexTextures&&a.enable(1),A.instancing&&a.enable(2),A.instancingColor&&a.enable(3),A.matcap&&a.enable(4),A.envMap&&a.enable(5),A.normalMapObjectSpace&&a.enable(6),A.normalMapTangentSpace&&a.enable(7),A.clearcoat&&a.enable(8),A.iridescence&&a.enable(9),A.alphaTest&&a.enable(10),A.vertexColors&&a.enable(11),A.vertexAlphas&&a.enable(12),A.vertexUv1s&&a.enable(13),A.vertexUv2s&&a.enable(14),A.vertexUv3s&&a.enable(15),A.vertexTangents&&a.enable(16),A.anisotropy&&a.enable(17),A.alphaHash&&a.enable(18),A.batching&&a.enable(19),S.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.skinning&&a.enable(4),A.morphTargets&&a.enable(5),A.morphNormals&&a.enable(6),A.morphColors&&a.enable(7),A.premultipliedAlpha&&a.enable(8),A.shadowMapEnabled&&a.enable(9),A.useLegacyLights&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),S.push(a.mask)}function M(S){const A=g[S.type];let D;if(A){const z=Mn[A];D=_f.clone(z.uniforms)}else D=S.uniforms;return D}function w(S,A){let D;for(let z=0,G=l.length;z<G;z++){const C=l[z];if(C.cacheKey===A){D=C,++D.usedTimes;break}}return D===void 0&&(D=new Lg(n,A,S,r),l.push(D)),D}function b(S){if(--S.usedTimes===0){const A=l.indexOf(S);l[A]=l[l.length-1],l.pop(),S.destroy()}}function T(S){c.remove(S)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:M,acquireProgram:w,releaseProgram:b,releaseShaderCache:T,programs:l,dispose:L}}function Og(){let n=new WeakMap;function t(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function e(r){n.delete(r)}function i(r,o,a){n.get(r)[o]=a}function s(){n=new WeakMap}return{get:t,remove:e,update:i,dispose:s}}function Fg(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Xc(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Yc(){const n=[];let t=0;const e=[],i=[],s=[];function r(){t=0,e.length=0,i.length=0,s.length=0}function o(d,f,u,g,_,m){let p=n[t];return p===void 0?(p={id:d.id,object:d,geometry:f,material:u,groupOrder:g,renderOrder:d.renderOrder,z:_,group:m},n[t]=p):(p.id=d.id,p.object=d,p.geometry=f,p.material=u,p.groupOrder=g,p.renderOrder=d.renderOrder,p.z=_,p.group=m),t++,p}function a(d,f,u,g,_,m){const p=o(d,f,u,g,_,m);u.transmission>0?i.push(p):u.transparent===!0?s.push(p):e.push(p)}function c(d,f,u,g,_,m){const p=o(d,f,u,g,_,m);u.transmission>0?i.unshift(p):u.transparent===!0?s.unshift(p):e.unshift(p)}function l(d,f){e.length>1&&e.sort(d||Fg),i.length>1&&i.sort(f||Xc),s.length>1&&s.sort(f||Xc)}function h(){for(let d=t,f=n.length;d<f;d++){const u=n[d];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:i,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function zg(){let n=new WeakMap;function t(i,s){const r=n.get(i);let o;return r===void 0?(o=new Yc,n.set(i,[o])):s>=r.length?(o=new Yc,r.push(o)):o=r[s],o}function e(){n=new WeakMap}return{get:t,dispose:e}}function Bg(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new v,color:new Jt};break;case"SpotLight":e={position:new v,direction:new v,color:new Jt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new v,color:new Jt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new v,skyColor:new Jt,groundColor:new Jt};break;case"RectAreaLight":e={color:new Jt,position:new v,halfWidth:new v,halfHeight:new v};break}return n[t.id]=e,e}}}function Hg(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Gg=0;function Vg(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Wg(n,t){const e=new Bg,i=Hg(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new v);const r=new v,o=new ae,a=new ae;function c(h,d){let f=0,u=0,g=0;for(let z=0;z<9;z++)s.probe[z].set(0,0,0);let _=0,m=0,p=0,y=0,x=0,M=0,w=0,b=0,T=0,L=0,S=0;h.sort(Vg);const A=d===!0?Math.PI:1;for(let z=0,G=h.length;z<G;z++){const C=h[z],N=C.color,B=C.intensity,K=C.distance,H=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)f+=N.r*B*A,u+=N.g*B*A,g+=N.b*B*A;else if(C.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(C.sh.coefficients[X],B);S++}else if(C.isDirectionalLight){const X=e.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity*A),C.castShadow){const j=C.shadow,Q=i.get(C);Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,s.directionalShadow[_]=Q,s.directionalShadowMap[_]=H,s.directionalShadowMatrix[_]=C.shadow.matrix,M++}s.directional[_]=X,_++}else if(C.isSpotLight){const X=e.get(C);X.position.setFromMatrixPosition(C.matrixWorld),X.color.copy(N).multiplyScalar(B*A),X.distance=K,X.coneCos=Math.cos(C.angle),X.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),X.decay=C.decay,s.spot[p]=X;const j=C.shadow;if(C.map&&(s.spotLightMap[T]=C.map,T++,j.updateMatrices(C),C.castShadow&&L++),s.spotLightMatrix[p]=j.matrix,C.castShadow){const Q=i.get(C);Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,s.spotShadow[p]=Q,s.spotShadowMap[p]=H,b++}p++}else if(C.isRectAreaLight){const X=e.get(C);X.color.copy(N).multiplyScalar(B),X.halfWidth.set(C.width*.5,0,0),X.halfHeight.set(0,C.height*.5,0),s.rectArea[y]=X,y++}else if(C.isPointLight){const X=e.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity*A),X.distance=C.distance,X.decay=C.decay,C.castShadow){const j=C.shadow,Q=i.get(C);Q.shadowBias=j.bias,Q.shadowNormalBias=j.normalBias,Q.shadowRadius=j.radius,Q.shadowMapSize=j.mapSize,Q.shadowCameraNear=j.camera.near,Q.shadowCameraFar=j.camera.far,s.pointShadow[m]=Q,s.pointShadowMap[m]=H,s.pointShadowMatrix[m]=C.shadow.matrix,w++}s.point[m]=X,m++}else if(C.isHemisphereLight){const X=e.get(C);X.skyColor.copy(C.color).multiplyScalar(B*A),X.groundColor.copy(C.groundColor).multiplyScalar(B*A),s.hemi[x]=X,x++}}y>0&&(t.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=pt.LTC_FLOAT_1,s.rectAreaLTC2=pt.LTC_FLOAT_2):(s.rectAreaLTC1=pt.LTC_HALF_1,s.rectAreaLTC2=pt.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=pt.LTC_FLOAT_1,s.rectAreaLTC2=pt.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=pt.LTC_HALF_1,s.rectAreaLTC2=pt.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=u,s.ambient[2]=g;const D=s.hash;(D.directionalLength!==_||D.pointLength!==m||D.spotLength!==p||D.rectAreaLength!==y||D.hemiLength!==x||D.numDirectionalShadows!==M||D.numPointShadows!==w||D.numSpotShadows!==b||D.numSpotMaps!==T||D.numLightProbes!==S)&&(s.directional.length=_,s.spot.length=p,s.rectArea.length=y,s.point.length=m,s.hemi.length=x,s.directionalShadow.length=M,s.directionalShadowMap.length=M,s.pointShadow.length=w,s.pointShadowMap.length=w,s.spotShadow.length=b,s.spotShadowMap.length=b,s.directionalShadowMatrix.length=M,s.pointShadowMatrix.length=w,s.spotLightMatrix.length=b+T-L,s.spotLightMap.length=T,s.numSpotLightShadowsWithMaps=L,s.numLightProbes=S,D.directionalLength=_,D.pointLength=m,D.spotLength=p,D.rectAreaLength=y,D.hemiLength=x,D.numDirectionalShadows=M,D.numPointShadows=w,D.numSpotShadows=b,D.numSpotMaps=T,D.numLightProbes=S,s.version=Gg++)}function l(h,d){let f=0,u=0,g=0,_=0,m=0;const p=d.matrixWorldInverse;for(let y=0,x=h.length;y<x;y++){const M=h[y];if(M.isDirectionalLight){const w=s.directional[f];w.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(r),w.direction.transformDirection(p),f++}else if(M.isSpotLight){const w=s.spot[g];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(p),w.direction.setFromMatrixPosition(M.matrixWorld),r.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(r),w.direction.transformDirection(p),g++}else if(M.isRectAreaLight){const w=s.rectArea[_];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(p),a.identity(),o.copy(M.matrixWorld),o.premultiply(p),a.extractRotation(o),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),_++}else if(M.isPointLight){const w=s.point[u];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(p),u++}else if(M.isHemisphereLight){const w=s.hemi[m];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(p),m++}}}return{setup:c,setupView:l,state:s}}function qc(n,t){const e=new Wg(n,t),i=[],s=[];function r(){i.length=0,s.length=0}function o(d){i.push(d)}function a(d){s.push(d)}function c(d){e.setup(i,d)}function l(d){e.setupView(i,d)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:e},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function kg(n,t){let e=new WeakMap;function i(r,o=0){const a=e.get(r);let c;return a===void 0?(c=new qc(n,t),e.set(r,[c])):o>=a.length?(c=new qc(n,t),a.push(c)):c=a[o],c}function s(){e=new WeakMap}return{get:i,dispose:s}}class Xg extends ns{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ru,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Yg extends ns{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const qg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Zg=`uniform sampler2D shadow_pass;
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
}`;function Kg(n,t,e){let i=new oa;const s=new J,r=new J,o=new ue,a=new Xg({depthPacking:Pu}),c=new Yg,l={},h=e.maxTextureSize,d={[Kn]:Ye,[Ye]:Kn,[Me]:Me},f=new $n({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:qg,fragmentShader:Zg}),u=f.clone();u.defines.HORIZONTAL_PASS=1;const g=new Oe;g.setAttribute("position",new xn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new dt(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Wl;let p=this.type;this.render=function(b,T,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;const S=n.getRenderTarget(),A=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),z=n.state;z.setBlending(Xn),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const G=p!==Pn&&this.type===Pn,C=p===Pn&&this.type!==Pn;for(let N=0,B=b.length;N<B;N++){const K=b[N],H=K.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const X=H.getFrameExtents();if(s.multiply(X),r.copy(H.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/X.x),s.x=r.x*X.x,H.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/X.y),s.y=r.y*X.y,H.mapSize.y=r.y)),H.map===null||G===!0||C===!0){const Q=this.type!==Pn?{minFilter:Xe,magFilter:Xe}:{};H.map!==null&&H.map.dispose(),H.map=new mi(s.x,s.y,Q),H.map.texture.name=K.name+".shadowMap",H.camera.updateProjectionMatrix()}n.setRenderTarget(H.map),n.clear();const j=H.getViewportCount();for(let Q=0;Q<j;Q++){const lt=H.getViewport(Q);o.set(r.x*lt.x,r.y*lt.y,r.x*lt.z,r.y*lt.w),z.viewport(o),H.updateMatrices(K,Q),i=H.getFrustum(),M(T,L,H.camera,K,this.type)}H.isPointLightShadow!==!0&&this.type===Pn&&y(H,L),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(S,A,D)};function y(b,T){const L=t.update(_);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,u.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,u.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new mi(s.x,s.y)),f.uniforms.shadow_pass.value=b.map.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(T,null,L,f,_,null),u.uniforms.shadow_pass.value=b.mapPass.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(T,null,L,u,_,null)}function x(b,T,L,S){let A=null;const D=L.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(D!==void 0)A=D;else if(A=L.isPointLight===!0?c:a,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const z=A.uuid,G=T.uuid;let C=l[z];C===void 0&&(C={},l[z]=C);let N=C[G];N===void 0&&(N=A.clone(),C[G]=N,T.addEventListener("dispose",w)),A=N}if(A.visible=T.visible,A.wireframe=T.wireframe,S===Pn?A.side=T.shadowSide!==null?T.shadowSide:T.side:A.side=T.shadowSide!==null?T.shadowSide:d[T.side],A.alphaMap=T.alphaMap,A.alphaTest=T.alphaTest,A.map=T.map,A.clipShadows=T.clipShadows,A.clippingPlanes=T.clippingPlanes,A.clipIntersection=T.clipIntersection,A.displacementMap=T.displacementMap,A.displacementScale=T.displacementScale,A.displacementBias=T.displacementBias,A.wireframeLinewidth=T.wireframeLinewidth,A.linewidth=T.linewidth,L.isPointLight===!0&&A.isMeshDistanceMaterial===!0){const z=n.properties.get(A);z.light=L}return A}function M(b,T,L,S,A){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&A===Pn)&&(!b.frustumCulled||i.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,b.matrixWorld);const G=t.update(b),C=b.material;if(Array.isArray(C)){const N=G.groups;for(let B=0,K=N.length;B<K;B++){const H=N[B],X=C[H.materialIndex];if(X&&X.visible){const j=x(b,X,S,A);b.onBeforeShadow(n,b,T,L,G,j,H),n.renderBufferDirect(L,null,G,j,b,H),b.onAfterShadow(n,b,T,L,G,j,H)}}}else if(C.visible){const N=x(b,C,S,A);b.onBeforeShadow(n,b,T,L,G,N,null),n.renderBufferDirect(L,null,G,N,b,null),b.onAfterShadow(n,b,T,L,G,N,null)}}const z=b.children;for(let G=0,C=z.length;G<C;G++)M(z[G],T,L,S,A)}function w(b){b.target.removeEventListener("dispose",w);for(const L in l){const S=l[L],A=b.target.uuid;A in S&&(S[A].dispose(),delete S[A])}}}function $g(n,t,e){const i=e.isWebGL2;function s(){let U=!1;const _t=new ue;let xt=null;const Nt=new ue(0,0,0,0);return{setMask:function(Dt){xt!==Dt&&!U&&(n.colorMask(Dt,Dt,Dt,Dt),xt=Dt)},setLocked:function(Dt){U=Dt},setClear:function(Dt,ce,le,Re,Ge){Ge===!0&&(Dt*=Re,ce*=Re,le*=Re),_t.set(Dt,ce,le,Re),Nt.equals(_t)===!1&&(n.clearColor(Dt,ce,le,Re),Nt.copy(_t))},reset:function(){U=!1,xt=null,Nt.set(-1,0,0,0)}}}function r(){let U=!1,_t=null,xt=null,Nt=null;return{setTest:function(Dt){Dt?Tt(n.DEPTH_TEST):vt(n.DEPTH_TEST)},setMask:function(Dt){_t!==Dt&&!U&&(n.depthMask(Dt),_t=Dt)},setFunc:function(Dt){if(xt!==Dt){switch(Dt){case su:n.depthFunc(n.NEVER);break;case ru:n.depthFunc(n.ALWAYS);break;case ou:n.depthFunc(n.LESS);break;case ur:n.depthFunc(n.LEQUAL);break;case au:n.depthFunc(n.EQUAL);break;case cu:n.depthFunc(n.GEQUAL);break;case lu:n.depthFunc(n.GREATER);break;case hu:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}xt=Dt}},setLocked:function(Dt){U=Dt},setClear:function(Dt){Nt!==Dt&&(n.clearDepth(Dt),Nt=Dt)},reset:function(){U=!1,_t=null,xt=null,Nt=null}}}function o(){let U=!1,_t=null,xt=null,Nt=null,Dt=null,ce=null,le=null,Re=null,Ge=null;return{setTest:function(he){U||(he?Tt(n.STENCIL_TEST):vt(n.STENCIL_TEST))},setMask:function(he){_t!==he&&!U&&(n.stencilMask(he),_t=he)},setFunc:function(he,Ve,vn){(xt!==he||Nt!==Ve||Dt!==vn)&&(n.stencilFunc(he,Ve,vn),xt=he,Nt=Ve,Dt=vn)},setOp:function(he,Ve,vn){(ce!==he||le!==Ve||Re!==vn)&&(n.stencilOp(he,Ve,vn),ce=he,le=Ve,Re=vn)},setLocked:function(he){U=he},setClear:function(he){Ge!==he&&(n.clearStencil(he),Ge=he)},reset:function(){U=!1,_t=null,xt=null,Nt=null,Dt=null,ce=null,le=null,Re=null,Ge=null}}}const a=new s,c=new r,l=new o,h=new WeakMap,d=new WeakMap;let f={},u={},g=new WeakMap,_=[],m=null,p=!1,y=null,x=null,M=null,w=null,b=null,T=null,L=null,S=new Jt(0,0,0),A=0,D=!1,z=null,G=null,C=null,N=null,B=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,X=0;const j=n.getParameter(n.VERSION);j.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(j)[1]),H=X>=1):j.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),H=X>=2);let Q=null,lt={};const Y=n.getParameter(n.SCISSOR_BOX),tt=n.getParameter(n.VIEWPORT),mt=new ue().fromArray(Y),wt=new ue().fromArray(tt);function st(U,_t,xt,Nt){const Dt=new Uint8Array(4),ce=n.createTexture();n.bindTexture(U,ce),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let le=0;le<xt;le++)i&&(U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY)?n.texImage3D(_t,0,n.RGBA,1,1,Nt,0,n.RGBA,n.UNSIGNED_BYTE,Dt):n.texImage2D(_t+le,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Dt);return ce}const ut={};ut[n.TEXTURE_2D]=st(n.TEXTURE_2D,n.TEXTURE_2D,1),ut[n.TEXTURE_CUBE_MAP]=st(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(ut[n.TEXTURE_2D_ARRAY]=st(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ut[n.TEXTURE_3D]=st(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Tt(n.DEPTH_TEST),c.setFunc(ur),ht(!1),R(Ra),Tt(n.CULL_FACE),Z(Xn);function Tt(U){f[U]!==!0&&(n.enable(U),f[U]=!0)}function vt(U){f[U]!==!1&&(n.disable(U),f[U]=!1)}function Mt(U,_t){return u[U]!==_t?(n.bindFramebuffer(U,_t),u[U]=_t,i&&(U===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=_t),U===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=_t)),!0):!1}function I(U,_t){let xt=_,Nt=!1;if(U)if(xt=g.get(_t),xt===void 0&&(xt=[],g.set(_t,xt)),U.isWebGLMultipleRenderTargets){const Dt=U.texture;if(xt.length!==Dt.length||xt[0]!==n.COLOR_ATTACHMENT0){for(let ce=0,le=Dt.length;ce<le;ce++)xt[ce]=n.COLOR_ATTACHMENT0+ce;xt.length=Dt.length,Nt=!0}}else xt[0]!==n.COLOR_ATTACHMENT0&&(xt[0]=n.COLOR_ATTACHMENT0,Nt=!0);else xt[0]!==n.BACK&&(xt[0]=n.BACK,Nt=!0);Nt&&(e.isWebGL2?n.drawBuffers(xt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(xt))}function ot(U){return m!==U?(n.useProgram(U),m=U,!0):!1}const $={[ci]:n.FUNC_ADD,[Wd]:n.FUNC_SUBTRACT,[kd]:n.FUNC_REVERSE_SUBTRACT};if(i)$[Ia]=n.MIN,$[Da]=n.MAX;else{const U=t.get("EXT_blend_minmax");U!==null&&($[Ia]=U.MIN_EXT,$[Da]=U.MAX_EXT)}const ct={[Xd]:n.ZERO,[Yd]:n.ONE,[qd]:n.SRC_COLOR,[Do]:n.SRC_ALPHA,[Qd]:n.SRC_ALPHA_SATURATE,[jd]:n.DST_COLOR,[Kd]:n.DST_ALPHA,[Zd]:n.ONE_MINUS_SRC_COLOR,[Uo]:n.ONE_MINUS_SRC_ALPHA,[Jd]:n.ONE_MINUS_DST_COLOR,[$d]:n.ONE_MINUS_DST_ALPHA,[tu]:n.CONSTANT_COLOR,[eu]:n.ONE_MINUS_CONSTANT_COLOR,[nu]:n.CONSTANT_ALPHA,[iu]:n.ONE_MINUS_CONSTANT_ALPHA};function Z(U,_t,xt,Nt,Dt,ce,le,Re,Ge,he){if(U===Xn){p===!0&&(vt(n.BLEND),p=!1);return}if(p===!1&&(Tt(n.BLEND),p=!0),U!==Vd){if(U!==y||he!==D){if((x!==ci||b!==ci)&&(n.blendEquation(n.FUNC_ADD),x=ci,b=ci),he)switch(U){case Zi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Pa:n.blendFunc(n.ONE,n.ONE);break;case Ca:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case La:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Zi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Pa:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ca:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case La:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}M=null,w=null,T=null,L=null,S.set(0,0,0),A=0,y=U,D=he}return}Dt=Dt||_t,ce=ce||xt,le=le||Nt,(_t!==x||Dt!==b)&&(n.blendEquationSeparate($[_t],$[Dt]),x=_t,b=Dt),(xt!==M||Nt!==w||ce!==T||le!==L)&&(n.blendFuncSeparate(ct[xt],ct[Nt],ct[ce],ct[le]),M=xt,w=Nt,T=ce,L=le),(Re.equals(S)===!1||Ge!==A)&&(n.blendColor(Re.r,Re.g,Re.b,Ge),S.copy(Re),A=Ge),y=U,D=!1}function At(U,_t){U.side===Me?vt(n.CULL_FACE):Tt(n.CULL_FACE);let xt=U.side===Ye;_t&&(xt=!xt),ht(xt),U.blending===Zi&&U.transparent===!1?Z(Xn):Z(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),c.setFunc(U.depthFunc),c.setTest(U.depthTest),c.setMask(U.depthWrite),a.setMask(U.colorWrite);const Nt=U.stencilWrite;l.setTest(Nt),Nt&&(l.setMask(U.stencilWriteMask),l.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),l.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),O(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Tt(n.SAMPLE_ALPHA_TO_COVERAGE):vt(n.SAMPLE_ALPHA_TO_COVERAGE)}function ht(U){z!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),z=U)}function R(U){U!==Bd?(Tt(n.CULL_FACE),U!==G&&(U===Ra?n.cullFace(n.BACK):U===Hd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):vt(n.CULL_FACE),G=U}function E(U){U!==C&&(H&&n.lineWidth(U),C=U)}function O(U,_t,xt){U?(Tt(n.POLYGON_OFFSET_FILL),(N!==_t||B!==xt)&&(n.polygonOffset(_t,xt),N=_t,B=xt)):vt(n.POLYGON_OFFSET_FILL)}function nt(U){U?Tt(n.SCISSOR_TEST):vt(n.SCISSOR_TEST)}function et(U){U===void 0&&(U=n.TEXTURE0+K-1),Q!==U&&(n.activeTexture(U),Q=U)}function it(U,_t,xt){xt===void 0&&(Q===null?xt=n.TEXTURE0+K-1:xt=Q);let Nt=lt[xt];Nt===void 0&&(Nt={type:void 0,texture:void 0},lt[xt]=Nt),(Nt.type!==U||Nt.texture!==_t)&&(Q!==xt&&(n.activeTexture(xt),Q=xt),n.bindTexture(U,_t||ut[U]),Nt.type=U,Nt.texture=_t)}function Rt(){const U=lt[Q];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function gt(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function bt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function It(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Gt(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function rt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function te(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $t(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Bt(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ct(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Et(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Wt(U){mt.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),mt.copy(U))}function se(U){wt.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),wt.copy(U))}function ge(U,_t){let xt=d.get(_t);xt===void 0&&(xt=new WeakMap,d.set(_t,xt));let Nt=xt.get(U);Nt===void 0&&(Nt=n.getUniformBlockIndex(_t,U.name),xt.set(U,Nt))}function Yt(U,_t){const Nt=d.get(_t).get(U);h.get(_t)!==Nt&&(n.uniformBlockBinding(_t,Nt,U.__bindingPointIndex),h.set(_t,Nt))}function ft(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),f={},Q=null,lt={},u={},g=new WeakMap,_=[],m=null,p=!1,y=null,x=null,M=null,w=null,b=null,T=null,L=null,S=new Jt(0,0,0),A=0,D=!1,z=null,G=null,C=null,N=null,B=null,mt.set(0,0,n.canvas.width,n.canvas.height),wt.set(0,0,n.canvas.width,n.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:Tt,disable:vt,bindFramebuffer:Mt,drawBuffers:I,useProgram:ot,setBlending:Z,setMaterial:At,setFlipSided:ht,setCullFace:R,setLineWidth:E,setPolygonOffset:O,setScissorTest:nt,activeTexture:et,bindTexture:it,unbindTexture:Rt,compressedTexImage2D:gt,compressedTexImage3D:bt,texImage2D:Ct,texImage3D:Et,updateUBOMapping:ge,uniformBlockBinding:Yt,texStorage2D:$t,texStorage3D:Bt,texSubImage2D:It,texSubImage3D:Gt,compressedTexSubImage2D:rt,compressedTexSubImage3D:te,scissor:Wt,viewport:se,reset:ft}}function jg(n,t,e,i,s,r,o){const a=s.isWebGL2,c=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap;let d;const f=new WeakMap;let u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,E){return u?new OffscreenCanvas(R,E):xr("canvas")}function _(R,E,O,nt){let et=1;if((R.width>nt||R.height>nt)&&(et=nt/Math.max(R.width,R.height)),et<1||E===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){const it=E?_r:Math.floor,Rt=it(et*R.width),gt=it(et*R.height);d===void 0&&(d=g(Rt,gt));const bt=O?g(Rt,gt):d;return bt.width=Rt,bt.height=gt,bt.getContext("2d").drawImage(R,0,0,Rt,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+Rt+"x"+gt+")."),bt}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function m(R){return Ho(R.width)&&Ho(R.height)}function p(R){return a?!1:R.wrapS!==mn||R.wrapT!==mn||R.minFilter!==Xe&&R.minFilter!==rn}function y(R,E){return R.generateMipmaps&&E&&R.minFilter!==Xe&&R.minFilter!==rn}function x(R){n.generateMipmap(R)}function M(R,E,O,nt,et=!1){if(a===!1)return E;if(R!==null){if(n[R]!==void 0)return n[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let it=E;if(E===n.RED&&(O===n.FLOAT&&(it=n.R32F),O===n.HALF_FLOAT&&(it=n.R16F),O===n.UNSIGNED_BYTE&&(it=n.R8)),E===n.RED_INTEGER&&(O===n.UNSIGNED_BYTE&&(it=n.R8UI),O===n.UNSIGNED_SHORT&&(it=n.R16UI),O===n.UNSIGNED_INT&&(it=n.R32UI),O===n.BYTE&&(it=n.R8I),O===n.SHORT&&(it=n.R16I),O===n.INT&&(it=n.R32I)),E===n.RG&&(O===n.FLOAT&&(it=n.RG32F),O===n.HALF_FLOAT&&(it=n.RG16F),O===n.UNSIGNED_BYTE&&(it=n.RG8)),E===n.RGBA){const Rt=et?fr:oe.getTransfer(nt);O===n.FLOAT&&(it=n.RGBA32F),O===n.HALF_FLOAT&&(it=n.RGBA16F),O===n.UNSIGNED_BYTE&&(it=Rt===de?n.SRGB8_ALPHA8:n.RGBA8),O===n.UNSIGNED_SHORT_4_4_4_4&&(it=n.RGBA4),O===n.UNSIGNED_SHORT_5_5_5_1&&(it=n.RGB5_A1)}return(it===n.R16F||it===n.R32F||it===n.RG16F||it===n.RG32F||it===n.RGBA16F||it===n.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function w(R,E,O){return y(R,O)===!0||R.isFramebufferTexture&&R.minFilter!==Xe&&R.minFilter!==rn?Math.log2(Math.max(E.width,E.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?E.mipmaps.length:1}function b(R){return R===Xe||R===Ua||R===Br?n.NEAREST:n.LINEAR}function T(R){const E=R.target;E.removeEventListener("dispose",T),S(E),E.isVideoTexture&&h.delete(E)}function L(R){const E=R.target;E.removeEventListener("dispose",L),D(E)}function S(R){const E=i.get(R);if(E.__webglInit===void 0)return;const O=R.source,nt=f.get(O);if(nt){const et=nt[E.__cacheKey];et.usedTimes--,et.usedTimes===0&&A(R),Object.keys(nt).length===0&&f.delete(O)}i.remove(R)}function A(R){const E=i.get(R);n.deleteTexture(E.__webglTexture);const O=R.source,nt=f.get(O);delete nt[E.__cacheKey],o.memory.textures--}function D(R){const E=R.texture,O=i.get(R),nt=i.get(E);if(nt.__webglTexture!==void 0&&(n.deleteTexture(nt.__webglTexture),o.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(O.__webglFramebuffer[et]))for(let it=0;it<O.__webglFramebuffer[et].length;it++)n.deleteFramebuffer(O.__webglFramebuffer[et][it]);else n.deleteFramebuffer(O.__webglFramebuffer[et]);O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer[et])}else{if(Array.isArray(O.__webglFramebuffer))for(let et=0;et<O.__webglFramebuffer.length;et++)n.deleteFramebuffer(O.__webglFramebuffer[et]);else n.deleteFramebuffer(O.__webglFramebuffer);if(O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer),O.__webglMultisampledFramebuffer&&n.deleteFramebuffer(O.__webglMultisampledFramebuffer),O.__webglColorRenderbuffer)for(let et=0;et<O.__webglColorRenderbuffer.length;et++)O.__webglColorRenderbuffer[et]&&n.deleteRenderbuffer(O.__webglColorRenderbuffer[et]);O.__webglDepthRenderbuffer&&n.deleteRenderbuffer(O.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let et=0,it=E.length;et<it;et++){const Rt=i.get(E[et]);Rt.__webglTexture&&(n.deleteTexture(Rt.__webglTexture),o.memory.textures--),i.remove(E[et])}i.remove(E),i.remove(R)}let z=0;function G(){z=0}function C(){const R=z;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),z+=1,R}function N(R){const E=[];return E.push(R.wrapS),E.push(R.wrapT),E.push(R.wrapR||0),E.push(R.magFilter),E.push(R.minFilter),E.push(R.anisotropy),E.push(R.internalFormat),E.push(R.format),E.push(R.type),E.push(R.generateMipmaps),E.push(R.premultiplyAlpha),E.push(R.flipY),E.push(R.unpackAlignment),E.push(R.colorSpace),E.join()}function B(R,E){const O=i.get(R);if(R.isVideoTexture&&At(R),R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){const nt=R.image;if(nt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{mt(O,R,E);return}}e.bindTexture(n.TEXTURE_2D,O.__webglTexture,n.TEXTURE0+E)}function K(R,E){const O=i.get(R);if(R.version>0&&O.__version!==R.version){mt(O,R,E);return}e.bindTexture(n.TEXTURE_2D_ARRAY,O.__webglTexture,n.TEXTURE0+E)}function H(R,E){const O=i.get(R);if(R.version>0&&O.__version!==R.version){mt(O,R,E);return}e.bindTexture(n.TEXTURE_3D,O.__webglTexture,n.TEXTURE0+E)}function X(R,E){const O=i.get(R);if(R.version>0&&O.__version!==R.version){wt(O,R,E);return}e.bindTexture(n.TEXTURE_CUBE_MAP,O.__webglTexture,n.TEXTURE0+E)}const j={[Fo]:n.REPEAT,[mn]:n.CLAMP_TO_EDGE,[zo]:n.MIRRORED_REPEAT},Q={[Xe]:n.NEAREST,[Ua]:n.NEAREST_MIPMAP_NEAREST,[Br]:n.NEAREST_MIPMAP_LINEAR,[rn]:n.LINEAR,[vu]:n.LINEAR_MIPMAP_NEAREST,[vs]:n.LINEAR_MIPMAP_LINEAR},lt={[Lu]:n.NEVER,[Fu]:n.ALWAYS,[Iu]:n.LESS,[eh]:n.LEQUAL,[Du]:n.EQUAL,[Ou]:n.GEQUAL,[Uu]:n.GREATER,[Nu]:n.NOTEQUAL};function Y(R,E,O){if(O?(n.texParameteri(R,n.TEXTURE_WRAP_S,j[E.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,j[E.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,j[E.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,Q[E.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,Q[E.minFilter])):(n.texParameteri(R,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(R,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(E.wrapS!==mn||E.wrapT!==mn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(R,n.TEXTURE_MAG_FILTER,b(E.magFilter)),n.texParameteri(R,n.TEXTURE_MIN_FILTER,b(E.minFilter)),E.minFilter!==Xe&&E.minFilter!==rn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),E.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,lt[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const nt=t.get("EXT_texture_filter_anisotropic");if(E.magFilter===Xe||E.minFilter!==Br&&E.minFilter!==vs||E.type===kn&&t.has("OES_texture_float_linear")===!1||a===!1&&E.type===Ms&&t.has("OES_texture_half_float_linear")===!1)return;(E.anisotropy>1||i.get(E).__currentAnisotropy)&&(n.texParameterf(R,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),i.get(E).__currentAnisotropy=E.anisotropy)}}function tt(R,E){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,E.addEventListener("dispose",T));const nt=E.source;let et=f.get(nt);et===void 0&&(et={},f.set(nt,et));const it=N(E);if(it!==R.__cacheKey){et[it]===void 0&&(et[it]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,O=!0),et[it].usedTimes++;const Rt=et[R.__cacheKey];Rt!==void 0&&(et[R.__cacheKey].usedTimes--,Rt.usedTimes===0&&A(E)),R.__cacheKey=it,R.__webglTexture=et[it].texture}return O}function mt(R,E,O){let nt=n.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(nt=n.TEXTURE_2D_ARRAY),E.isData3DTexture&&(nt=n.TEXTURE_3D);const et=tt(R,E),it=E.source;e.bindTexture(nt,R.__webglTexture,n.TEXTURE0+O);const Rt=i.get(it);if(it.version!==Rt.__version||et===!0){e.activeTexture(n.TEXTURE0+O);const gt=oe.getPrimaries(oe.workingColorSpace),bt=E.colorSpace===an?null:oe.getPrimaries(E.colorSpace),It=E.colorSpace===an||gt===bt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,It);const Gt=p(E)&&m(E.image)===!1;let rt=_(E.image,Gt,!1,s.maxTextureSize);rt=ht(E,rt);const te=m(rt)||a,$t=r.convert(E.format,E.colorSpace);let Bt=r.convert(E.type),Ct=M(E.internalFormat,$t,Bt,E.colorSpace,E.isVideoTexture);Y(nt,E,te);let Et;const Wt=E.mipmaps,se=a&&E.isVideoTexture!==!0&&Ct!==Jl,ge=Rt.__version===void 0||et===!0,Yt=w(E,rt,te);if(E.isDepthTexture)Ct=n.DEPTH_COMPONENT,a?E.type===kn?Ct=n.DEPTH_COMPONENT32F:E.type===Wn?Ct=n.DEPTH_COMPONENT24:E.type===hi?Ct=n.DEPTH24_STENCIL8:Ct=n.DEPTH_COMPONENT16:E.type===kn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),E.format===di&&Ct===n.DEPTH_COMPONENT&&E.type!==na&&E.type!==Wn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),E.type=Wn,Bt=r.convert(E.type)),E.format===Ji&&Ct===n.DEPTH_COMPONENT&&(Ct=n.DEPTH_STENCIL,E.type!==hi&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),E.type=hi,Bt=r.convert(E.type))),ge&&(se?e.texStorage2D(n.TEXTURE_2D,1,Ct,rt.width,rt.height):e.texImage2D(n.TEXTURE_2D,0,Ct,rt.width,rt.height,0,$t,Bt,null));else if(E.isDataTexture)if(Wt.length>0&&te){se&&ge&&e.texStorage2D(n.TEXTURE_2D,Yt,Ct,Wt[0].width,Wt[0].height);for(let ft=0,U=Wt.length;ft<U;ft++)Et=Wt[ft],se?e.texSubImage2D(n.TEXTURE_2D,ft,0,0,Et.width,Et.height,$t,Bt,Et.data):e.texImage2D(n.TEXTURE_2D,ft,Ct,Et.width,Et.height,0,$t,Bt,Et.data);E.generateMipmaps=!1}else se?(ge&&e.texStorage2D(n.TEXTURE_2D,Yt,Ct,rt.width,rt.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,rt.width,rt.height,$t,Bt,rt.data)):e.texImage2D(n.TEXTURE_2D,0,Ct,rt.width,rt.height,0,$t,Bt,rt.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){se&&ge&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Yt,Ct,Wt[0].width,Wt[0].height,rt.depth);for(let ft=0,U=Wt.length;ft<U;ft++)Et=Wt[ft],E.format!==gn?$t!==null?se?e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ft,0,0,0,Et.width,Et.height,rt.depth,$t,Et.data,0,0):e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ft,Ct,Et.width,Et.height,rt.depth,0,Et.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?e.texSubImage3D(n.TEXTURE_2D_ARRAY,ft,0,0,0,Et.width,Et.height,rt.depth,$t,Bt,Et.data):e.texImage3D(n.TEXTURE_2D_ARRAY,ft,Ct,Et.width,Et.height,rt.depth,0,$t,Bt,Et.data)}else{se&&ge&&e.texStorage2D(n.TEXTURE_2D,Yt,Ct,Wt[0].width,Wt[0].height);for(let ft=0,U=Wt.length;ft<U;ft++)Et=Wt[ft],E.format!==gn?$t!==null?se?e.compressedTexSubImage2D(n.TEXTURE_2D,ft,0,0,Et.width,Et.height,$t,Et.data):e.compressedTexImage2D(n.TEXTURE_2D,ft,Ct,Et.width,Et.height,0,Et.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?e.texSubImage2D(n.TEXTURE_2D,ft,0,0,Et.width,Et.height,$t,Bt,Et.data):e.texImage2D(n.TEXTURE_2D,ft,Ct,Et.width,Et.height,0,$t,Bt,Et.data)}else if(E.isDataArrayTexture)se?(ge&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Yt,Ct,rt.width,rt.height,rt.depth),e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,$t,Bt,rt.data)):e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ct,rt.width,rt.height,rt.depth,0,$t,Bt,rt.data);else if(E.isData3DTexture)se?(ge&&e.texStorage3D(n.TEXTURE_3D,Yt,Ct,rt.width,rt.height,rt.depth),e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,$t,Bt,rt.data)):e.texImage3D(n.TEXTURE_3D,0,Ct,rt.width,rt.height,rt.depth,0,$t,Bt,rt.data);else if(E.isFramebufferTexture){if(ge)if(se)e.texStorage2D(n.TEXTURE_2D,Yt,Ct,rt.width,rt.height);else{let ft=rt.width,U=rt.height;for(let _t=0;_t<Yt;_t++)e.texImage2D(n.TEXTURE_2D,_t,Ct,ft,U,0,$t,Bt,null),ft>>=1,U>>=1}}else if(Wt.length>0&&te){se&&ge&&e.texStorage2D(n.TEXTURE_2D,Yt,Ct,Wt[0].width,Wt[0].height);for(let ft=0,U=Wt.length;ft<U;ft++)Et=Wt[ft],se?e.texSubImage2D(n.TEXTURE_2D,ft,0,0,$t,Bt,Et):e.texImage2D(n.TEXTURE_2D,ft,Ct,$t,Bt,Et);E.generateMipmaps=!1}else se?(ge&&e.texStorage2D(n.TEXTURE_2D,Yt,Ct,rt.width,rt.height),e.texSubImage2D(n.TEXTURE_2D,0,0,0,$t,Bt,rt)):e.texImage2D(n.TEXTURE_2D,0,Ct,$t,Bt,rt);y(E,te)&&x(nt),Rt.__version=it.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function wt(R,E,O){if(E.image.length!==6)return;const nt=tt(R,E),et=E.source;e.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+O);const it=i.get(et);if(et.version!==it.__version||nt===!0){e.activeTexture(n.TEXTURE0+O);const Rt=oe.getPrimaries(oe.workingColorSpace),gt=E.colorSpace===an?null:oe.getPrimaries(E.colorSpace),bt=E.colorSpace===an||Rt===gt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,E.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,E.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);const It=E.isCompressedTexture||E.image[0].isCompressedTexture,Gt=E.image[0]&&E.image[0].isDataTexture,rt=[];for(let ft=0;ft<6;ft++)!It&&!Gt?rt[ft]=_(E.image[ft],!1,!0,s.maxCubemapSize):rt[ft]=Gt?E.image[ft].image:E.image[ft],rt[ft]=ht(E,rt[ft]);const te=rt[0],$t=m(te)||a,Bt=r.convert(E.format,E.colorSpace),Ct=r.convert(E.type),Et=M(E.internalFormat,Bt,Ct,E.colorSpace),Wt=a&&E.isVideoTexture!==!0,se=it.__version===void 0||nt===!0;let ge=w(E,te,$t);Y(n.TEXTURE_CUBE_MAP,E,$t);let Yt;if(It){Wt&&se&&e.texStorage2D(n.TEXTURE_CUBE_MAP,ge,Et,te.width,te.height);for(let ft=0;ft<6;ft++){Yt=rt[ft].mipmaps;for(let U=0;U<Yt.length;U++){const _t=Yt[U];E.format!==gn?Bt!==null?Wt?e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U,0,0,_t.width,_t.height,Bt,_t.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U,Et,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U,0,0,_t.width,_t.height,Bt,Ct,_t.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U,Et,_t.width,_t.height,0,Bt,Ct,_t.data)}}}else{Yt=E.mipmaps,Wt&&se&&(Yt.length>0&&ge++,e.texStorage2D(n.TEXTURE_CUBE_MAP,ge,Et,rt[0].width,rt[0].height));for(let ft=0;ft<6;ft++)if(Gt){Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,rt[ft].width,rt[ft].height,Bt,Ct,rt[ft].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Et,rt[ft].width,rt[ft].height,0,Bt,Ct,rt[ft].data);for(let U=0;U<Yt.length;U++){const xt=Yt[U].image[ft].image;Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U+1,0,0,xt.width,xt.height,Bt,Ct,xt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U+1,Et,xt.width,xt.height,0,Bt,Ct,xt.data)}}else{Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,Bt,Ct,rt[ft]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,Et,Bt,Ct,rt[ft]);for(let U=0;U<Yt.length;U++){const _t=Yt[U];Wt?e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U+1,0,0,Bt,Ct,_t.image[ft]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,U+1,Et,Bt,Ct,_t.image[ft])}}}y(E,$t)&&x(n.TEXTURE_CUBE_MAP),it.__version=et.version,E.onUpdate&&E.onUpdate(E)}R.__version=E.version}function st(R,E,O,nt,et,it){const Rt=r.convert(O.format,O.colorSpace),gt=r.convert(O.type),bt=M(O.internalFormat,Rt,gt,O.colorSpace);if(!i.get(E).__hasExternalTextures){const Gt=Math.max(1,E.width>>it),rt=Math.max(1,E.height>>it);et===n.TEXTURE_3D||et===n.TEXTURE_2D_ARRAY?e.texImage3D(et,it,bt,Gt,rt,E.depth,0,Rt,gt,null):e.texImage2D(et,it,bt,Gt,rt,0,Rt,gt,null)}e.bindFramebuffer(n.FRAMEBUFFER,R),Z(E)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,nt,et,i.get(O).__webglTexture,0,ct(E)):(et===n.TEXTURE_2D||et>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,nt,et,i.get(O).__webglTexture,it),e.bindFramebuffer(n.FRAMEBUFFER,null)}function ut(R,E,O){if(n.bindRenderbuffer(n.RENDERBUFFER,R),E.depthBuffer&&!E.stencilBuffer){let nt=a===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(O||Z(E)){const et=E.depthTexture;et&&et.isDepthTexture&&(et.type===kn?nt=n.DEPTH_COMPONENT32F:et.type===Wn&&(nt=n.DEPTH_COMPONENT24));const it=ct(E);Z(E)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,it,nt,E.width,E.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,it,nt,E.width,E.height)}else n.renderbufferStorage(n.RENDERBUFFER,nt,E.width,E.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,R)}else if(E.depthBuffer&&E.stencilBuffer){const nt=ct(E);O&&Z(E)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,nt,n.DEPTH24_STENCIL8,E.width,E.height):Z(E)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,nt,n.DEPTH24_STENCIL8,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,E.width,E.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,R)}else{const nt=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let et=0;et<nt.length;et++){const it=nt[et],Rt=r.convert(it.format,it.colorSpace),gt=r.convert(it.type),bt=M(it.internalFormat,Rt,gt,it.colorSpace),It=ct(E);O&&Z(E)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,It,bt,E.width,E.height):Z(E)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,It,bt,E.width,E.height):n.renderbufferStorage(n.RENDERBUFFER,bt,E.width,E.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Tt(R,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,R),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(E.depthTexture).__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),B(E.depthTexture,0);const nt=i.get(E.depthTexture).__webglTexture,et=ct(E);if(E.depthTexture.format===di)Z(E)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0,et):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,nt,0);else if(E.depthTexture.format===Ji)Z(E)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0,et):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function vt(R){const E=i.get(R),O=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!E.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Tt(E.__webglFramebuffer,R)}else if(O){E.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)e.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer[nt]),E.__webglDepthbuffer[nt]=n.createRenderbuffer(),ut(E.__webglDepthbuffer[nt],R,!1)}else e.bindFramebuffer(n.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer=n.createRenderbuffer(),ut(E.__webglDepthbuffer,R,!1);e.bindFramebuffer(n.FRAMEBUFFER,null)}function Mt(R,E,O){const nt=i.get(R);E!==void 0&&st(nt.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),O!==void 0&&vt(R)}function I(R){const E=R.texture,O=i.get(R),nt=i.get(E);R.addEventListener("dispose",L),R.isWebGLMultipleRenderTargets!==!0&&(nt.__webglTexture===void 0&&(nt.__webglTexture=n.createTexture()),nt.__version=E.version,o.memory.textures++);const et=R.isWebGLCubeRenderTarget===!0,it=R.isWebGLMultipleRenderTargets===!0,Rt=m(R)||a;if(et){O.__webglFramebuffer=[];for(let gt=0;gt<6;gt++)if(a&&E.mipmaps&&E.mipmaps.length>0){O.__webglFramebuffer[gt]=[];for(let bt=0;bt<E.mipmaps.length;bt++)O.__webglFramebuffer[gt][bt]=n.createFramebuffer()}else O.__webglFramebuffer[gt]=n.createFramebuffer()}else{if(a&&E.mipmaps&&E.mipmaps.length>0){O.__webglFramebuffer=[];for(let gt=0;gt<E.mipmaps.length;gt++)O.__webglFramebuffer[gt]=n.createFramebuffer()}else O.__webglFramebuffer=n.createFramebuffer();if(it)if(s.drawBuffers){const gt=R.texture;for(let bt=0,It=gt.length;bt<It;bt++){const Gt=i.get(gt[bt]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=n.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&R.samples>0&&Z(R)===!1){const gt=it?E:[E];O.__webglMultisampledFramebuffer=n.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let bt=0;bt<gt.length;bt++){const It=gt[bt];O.__webglColorRenderbuffer[bt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,O.__webglColorRenderbuffer[bt]);const Gt=r.convert(It.format,It.colorSpace),rt=r.convert(It.type),te=M(It.internalFormat,Gt,rt,It.colorSpace,R.isXRRenderTarget===!0),$t=ct(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,$t,te,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+bt,n.RENDERBUFFER,O.__webglColorRenderbuffer[bt])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=n.createRenderbuffer(),ut(O.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(et){e.bindTexture(n.TEXTURE_CUBE_MAP,nt.__webglTexture),Y(n.TEXTURE_CUBE_MAP,E,Rt);for(let gt=0;gt<6;gt++)if(a&&E.mipmaps&&E.mipmaps.length>0)for(let bt=0;bt<E.mipmaps.length;bt++)st(O.__webglFramebuffer[gt][bt],R,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,bt);else st(O.__webglFramebuffer[gt],R,E,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0);y(E,Rt)&&x(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(it){const gt=R.texture;for(let bt=0,It=gt.length;bt<It;bt++){const Gt=gt[bt],rt=i.get(Gt);e.bindTexture(n.TEXTURE_2D,rt.__webglTexture),Y(n.TEXTURE_2D,Gt,Rt),st(O.__webglFramebuffer,R,Gt,n.COLOR_ATTACHMENT0+bt,n.TEXTURE_2D,0),y(Gt,Rt)&&x(n.TEXTURE_2D)}e.unbindTexture()}else{let gt=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(a?gt=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(gt,nt.__webglTexture),Y(gt,E,Rt),a&&E.mipmaps&&E.mipmaps.length>0)for(let bt=0;bt<E.mipmaps.length;bt++)st(O.__webglFramebuffer[bt],R,E,n.COLOR_ATTACHMENT0,gt,bt);else st(O.__webglFramebuffer,R,E,n.COLOR_ATTACHMENT0,gt,0);y(E,Rt)&&x(gt),e.unbindTexture()}R.depthBuffer&&vt(R)}function ot(R){const E=m(R)||a,O=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let nt=0,et=O.length;nt<et;nt++){const it=O[nt];if(y(it,E)){const Rt=R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,gt=i.get(it).__webglTexture;e.bindTexture(Rt,gt),x(Rt),e.unbindTexture()}}}function $(R){if(a&&R.samples>0&&Z(R)===!1){const E=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],O=R.width,nt=R.height;let et=n.COLOR_BUFFER_BIT;const it=[],Rt=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,gt=i.get(R),bt=R.isWebGLMultipleRenderTargets===!0;if(bt)for(let It=0;It<E.length;It++)e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let It=0;It<E.length;It++){it.push(n.COLOR_ATTACHMENT0+It),R.depthBuffer&&it.push(Rt);const Gt=gt.__ignoreDepthValues!==void 0?gt.__ignoreDepthValues:!1;if(Gt===!1&&(R.depthBuffer&&(et|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&(et|=n.STENCIL_BUFFER_BIT)),bt&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,gt.__webglColorRenderbuffer[It]),Gt===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[Rt]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[Rt])),bt){const rt=i.get(E[It]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,rt,0)}n.blitFramebuffer(0,0,O,nt,0,0,O,nt,et,n.NEAREST),l&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,it)}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),bt)for(let It=0;It<E.length;It++){e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.RENDERBUFFER,gt.__webglColorRenderbuffer[It]);const Gt=i.get(E[It]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,gt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+It,n.TEXTURE_2D,Gt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}}function ct(R){return Math.min(s.maxSamples,R.samples)}function Z(R){const E=i.get(R);return a&&R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function At(R){const E=o.render.frame;h.get(R)!==E&&(h.set(R,E),R.update())}function ht(R,E){const O=R.colorSpace,nt=R.format,et=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===Bo||O!==Dn&&O!==an&&(oe.getTransfer(O)===de?a===!1?t.has("EXT_sRGB")===!0&&nt===gn?(R.format=Bo,R.minFilter=rn,R.generateMipmaps=!1):E=ih.sRGBToLinear(E):(nt!==gn||et!==qn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),E}this.allocateTextureUnit=C,this.resetTextureUnits=G,this.setTexture2D=B,this.setTexture2DArray=K,this.setTexture3D=H,this.setTextureCube=X,this.rebindTextures=Mt,this.setupRenderTarget=I,this.updateRenderTargetMipmap=ot,this.updateMultisampleRenderTarget=$,this.setupDepthRenderbuffer=vt,this.setupFrameBufferTexture=st,this.useMultisampledRTT=Z}function Jg(n,t,e){const i=e.isWebGL2;function s(r,o=an){let a;const c=oe.getTransfer(o);if(r===qn)return n.UNSIGNED_BYTE;if(r===ql)return n.UNSIGNED_SHORT_4_4_4_4;if(r===Zl)return n.UNSIGNED_SHORT_5_5_5_1;if(r===Mu)return n.BYTE;if(r===yu)return n.SHORT;if(r===na)return n.UNSIGNED_SHORT;if(r===Yl)return n.INT;if(r===Wn)return n.UNSIGNED_INT;if(r===kn)return n.FLOAT;if(r===Ms)return i?n.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===Su)return n.ALPHA;if(r===gn)return n.RGBA;if(r===bu)return n.LUMINANCE;if(r===wu)return n.LUMINANCE_ALPHA;if(r===di)return n.DEPTH_COMPONENT;if(r===Ji)return n.DEPTH_STENCIL;if(r===Bo)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===Eu)return n.RED;if(r===Kl)return n.RED_INTEGER;if(r===Tu)return n.RG;if(r===$l)return n.RG_INTEGER;if(r===jl)return n.RGBA_INTEGER;if(r===Hr||r===Gr||r===Vr||r===Wr)if(c===de)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===Hr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Gr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Vr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Wr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===Hr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Gr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Vr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Wr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Na||r===Oa||r===Fa||r===za)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===Na)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Oa)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Fa)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===za)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Jl)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Ba||r===Ha)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Ba)return c===de?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Ha)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===Ga||r===Va||r===Wa||r===ka||r===Xa||r===Ya||r===qa||r===Za||r===Ka||r===$a||r===ja||r===Ja||r===Qa||r===tc)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(r===Ga)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Va)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Wa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===ka)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Xa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Ya)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===qa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Za)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===Ka)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===$a)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===ja)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Ja)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Qa)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===tc)return c===de?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===kr||r===ec||r===nc)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(r===kr)return c===de?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===ec)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===nc)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Au||r===ic||r===sc||r===rc)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(r===kr)return a.COMPRESSED_RED_RGTC1_EXT;if(r===ic)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===sc)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===rc)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===hi?i?n.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class Qg extends on{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class at extends Ue{constructor(){super(),this.isGroup=!0,this.type="Group"}}const t_={type:"move"};class po{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new at,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new at,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new v,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new v),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new at,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new v,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new v),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,i),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],f=h.position.distanceTo(d.position),u=.02,g=.005;l.inputState.pinching&&f>u+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=u-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(t_)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new at;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}class e_ extends es{constructor(t,e){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,d=null,f=null,u=null,g=null;const _=e.getContextAttributes();let m=null,p=null;const y=[],x=[],M=new J;let w=null;const b=new on;b.layers.enable(1),b.viewport=new ue;const T=new on;T.layers.enable(2),T.viewport=new ue;const L=[b,T],S=new Qg;S.layers.enable(1),S.layers.enable(2);let A=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let tt=y[Y];return tt===void 0&&(tt=new po,y[Y]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function(Y){let tt=y[Y];return tt===void 0&&(tt=new po,y[Y]=tt),tt.getGripSpace()},this.getHand=function(Y){let tt=y[Y];return tt===void 0&&(tt=new po,y[Y]=tt),tt.getHandSpace()};function z(Y){const tt=x.indexOf(Y.inputSource);if(tt===-1)return;const mt=y[tt];mt!==void 0&&(mt.update(Y.inputSource,Y.frame,l||o),mt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function G(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",C);for(let Y=0;Y<y.length;Y++){const tt=x[Y];tt!==null&&(x[Y]=null,y[Y].disconnect(tt))}A=null,D=null,t.setRenderTarget(m),u=null,f=null,d=null,s=null,p=null,lt.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(M.width,M.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return f!==null?f:u},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",G),s.addEventListener("inputsourceschange",C),_.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(M),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const tt={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,tt),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),p=new mi(u.framebufferWidth,u.framebufferHeight,{format:gn,type:qn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil})}else{let tt=null,mt=null,wt=null;_.depth&&(wt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=_.stencil?Ji:di,mt=_.stencil?hi:Wn);const st={colorFormat:e.RGBA8,depthFormat:wt,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(st),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),p=new mi(f.textureWidth,f.textureHeight,{format:gn,type:qn,depthTexture:new mh(f.textureWidth,f.textureHeight,mt,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0});const ut=t.properties.get(p);ut.__ignoreDepthValues=f.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),lt.setContext(s),lt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function C(Y){for(let tt=0;tt<Y.removed.length;tt++){const mt=Y.removed[tt],wt=x.indexOf(mt);wt>=0&&(x[wt]=null,y[wt].disconnect(mt))}for(let tt=0;tt<Y.added.length;tt++){const mt=Y.added[tt];let wt=x.indexOf(mt);if(wt===-1){for(let ut=0;ut<y.length;ut++)if(ut>=x.length){x.push(mt),wt=ut;break}else if(x[ut]===null){x[ut]=mt,wt=ut;break}if(wt===-1)break}const st=y[wt];st&&st.connect(mt)}}const N=new v,B=new v;function K(Y,tt,mt){N.setFromMatrixPosition(tt.matrixWorld),B.setFromMatrixPosition(mt.matrixWorld);const wt=N.distanceTo(B),st=tt.projectionMatrix.elements,ut=mt.projectionMatrix.elements,Tt=st[14]/(st[10]-1),vt=st[14]/(st[10]+1),Mt=(st[9]+1)/st[5],I=(st[9]-1)/st[5],ot=(st[8]-1)/st[0],$=(ut[8]+1)/ut[0],ct=Tt*ot,Z=Tt*$,At=wt/(-ot+$),ht=At*-ot;tt.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(ht),Y.translateZ(At),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert();const R=Tt+At,E=vt+At,O=ct-ht,nt=Z+(wt-ht),et=Mt*vt/E*R,it=I*vt/E*R;Y.projectionMatrix.makePerspective(O,nt,et,it,R,E),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}function H(Y,tt){tt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(tt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;S.near=T.near=b.near=Y.near,S.far=T.far=b.far=Y.far,(A!==S.near||D!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),A=S.near,D=S.far);const tt=Y.parent,mt=S.cameras;H(S,tt);for(let wt=0;wt<mt.length;wt++)H(mt[wt],tt);mt.length===2?K(S,b,T):S.projectionMatrix.copy(b.projectionMatrix),X(Y,S,tt)};function X(Y,tt,mt){mt===null?Y.matrix.copy(tt.matrixWorld):(Y.matrix.copy(mt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(tt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(tt.projectionMatrix),Y.projectionMatrixInverse.copy(tt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=ys*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(f===null&&u===null))return c},this.setFoveation=function(Y){c=Y,f!==null&&(f.fixedFoveation=Y),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=Y)};let j=null;function Q(Y,tt){if(h=tt.getViewerPose(l||o),g=tt,h!==null){const mt=h.views;u!==null&&(t.setRenderTargetFramebuffer(p,u.framebuffer),t.setRenderTarget(p));let wt=!1;mt.length!==S.cameras.length&&(S.cameras.length=0,wt=!0);for(let st=0;st<mt.length;st++){const ut=mt[st];let Tt=null;if(u!==null)Tt=u.getViewport(ut);else{const Mt=d.getViewSubImage(f,ut);Tt=Mt.viewport,st===0&&(t.setRenderTargetTextures(p,Mt.colorTexture,f.ignoreDepthValues?void 0:Mt.depthStencilTexture),t.setRenderTarget(p))}let vt=L[st];vt===void 0&&(vt=new on,vt.layers.enable(st),vt.viewport=new ue,L[st]=vt),vt.matrix.fromArray(ut.transform.matrix),vt.matrix.decompose(vt.position,vt.quaternion,vt.scale),vt.projectionMatrix.fromArray(ut.projectionMatrix),vt.projectionMatrixInverse.copy(vt.projectionMatrix).invert(),vt.viewport.set(Tt.x,Tt.y,Tt.width,Tt.height),st===0&&(S.matrix.copy(vt.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),wt===!0&&S.cameras.push(vt)}}for(let mt=0;mt<y.length;mt++){const wt=x[mt],st=y[mt];wt!==null&&st!==void 0&&st.update(wt,tt,l||o)}j&&j(Y,tt),tt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:tt}),g=null}const lt=new fh;lt.setAnimationLoop(Q),this.setAnimationLoop=function(Y){j=Y},this.dispose=function(){}}}function n_(n,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,hh(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,x,M){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),d(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),f(m,p),p.isMeshPhysicalMaterial&&u(m,p,M)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,y,x):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ye&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ye&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=t.get(p).envMap;if(y&&(m.envMap.value=y,m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;const x=n._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*x,e(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,y,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=x*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function f(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),t.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function u(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ye&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const y=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function i_(n,t,e,i){let s={},r={},o=[];const a=e.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(y,x){const M=x.program;i.uniformBlockBinding(y,M)}function l(y,x){let M=s[y.id];M===void 0&&(g(y),M=h(y),s[y.id]=M,y.addEventListener("dispose",m));const w=x.program;i.updateUBOMapping(y,w);const b=t.render.frame;r[y.id]!==b&&(f(y),r[y.id]=b)}function h(y){const x=d();y.__bindingPointIndex=x;const M=n.createBuffer(),w=y.__size,b=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,w,b),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,M),M}function d(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){const x=s[y.id],M=y.uniforms,w=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let b=0,T=M.length;b<T;b++){const L=Array.isArray(M[b])?M[b]:[M[b]];for(let S=0,A=L.length;S<A;S++){const D=L[S];if(u(D,b,S,w)===!0){const z=D.__offset,G=Array.isArray(D.value)?D.value:[D.value];let C=0;for(let N=0;N<G.length;N++){const B=G[N],K=_(B);typeof B=="number"||typeof B=="boolean"?(D.__data[0]=B,n.bufferSubData(n.UNIFORM_BUFFER,z+C,D.__data)):B.isMatrix3?(D.__data[0]=B.elements[0],D.__data[1]=B.elements[1],D.__data[2]=B.elements[2],D.__data[3]=0,D.__data[4]=B.elements[3],D.__data[5]=B.elements[4],D.__data[6]=B.elements[5],D.__data[7]=0,D.__data[8]=B.elements[6],D.__data[9]=B.elements[7],D.__data[10]=B.elements[8],D.__data[11]=0):(B.toArray(D.__data,C),C+=K.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,z,D.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(y,x,M,w){const b=y.value,T=x+"_"+M;if(w[T]===void 0)return typeof b=="number"||typeof b=="boolean"?w[T]=b:w[T]=b.clone(),!0;{const L=w[T];if(typeof b=="number"||typeof b=="boolean"){if(L!==b)return w[T]=b,!0}else if(L.equals(b)===!1)return L.copy(b),!0}return!1}function g(y){const x=y.uniforms;let M=0;const w=16;for(let T=0,L=x.length;T<L;T++){const S=Array.isArray(x[T])?x[T]:[x[T]];for(let A=0,D=S.length;A<D;A++){const z=S[A],G=Array.isArray(z.value)?z.value:[z.value];for(let C=0,N=G.length;C<N;C++){const B=G[C],K=_(B),H=M%w;H!==0&&w-H<K.boundary&&(M+=w-H),z.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=M,M+=K.storage}}}const b=M%w;return b>0&&(M+=w-b),y.__size=M,y.__cache={},this}function _(y){const x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=48,x.storage=48):y.isMatrix4?(x.boundary=64,x.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),x}function m(y){const x=y.target;x.removeEventListener("dispose",m);const M=o.indexOf(x.__bindingPointIndex);o.splice(M,1),n.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(const y in s)n.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}class s_{constructor(t={}){const{canvas:e=Ju(),context:i=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1}=t;this.isWebGLRenderer=!0;let f;i!==null?f=i.getContextAttributes().alpha:f=o;const u=new Uint32Array(4),g=new Int32Array(4);let _=null,m=null;const p=[],y=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ie,this._useLegacyLights=!1,this.toneMapping=Yn,this.toneMappingExposure=1;const x=this;let M=!1,w=0,b=0,T=null,L=-1,S=null;const A=new ue,D=new ue;let z=null;const G=new Jt(0);let C=0,N=e.width,B=e.height,K=1,H=null,X=null;const j=new ue(0,0,N,B),Q=new ue(0,0,N,B);let lt=!1;const Y=new oa;let tt=!1,mt=!1,wt=null;const st=new ae,ut=new J,Tt=new v,vt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Mt(){return T===null?K:1}let I=i;function ot(P,F){for(let W=0;W<P.length;W++){const k=P[W],V=e.getContext(k,F);if(V!==null)return V}return null}try{const P={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ea}`),e.addEventListener("webglcontextlost",ft,!1),e.addEventListener("webglcontextrestored",U,!1),e.addEventListener("webglcontextcreationerror",_t,!1),I===null){const F=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&F.shift(),I=ot(F,P),I===null)throw ot(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&I instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),I.getShaderPrecisionFormat===void 0&&(I.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let $,ct,Z,At,ht,R,E,O,nt,et,it,Rt,gt,bt,It,Gt,rt,te,$t,Bt,Ct,Et,Wt,se;function ge(){$=new f0(I),ct=new a0(I,$,t),$.init(ct),Et=new Jg(I,$,ct),Z=new $g(I,$,ct),At=new g0(I),ht=new Og,R=new jg(I,$,Z,ht,ct,Et,At),E=new l0(x),O=new u0(x),nt=new wf(I,ct),Wt=new r0(I,$,nt,ct),et=new p0(I,nt,At,Wt),it=new M0(I,et,nt,At),$t=new v0(I,ct,R),Gt=new c0(ht),Rt=new Ng(x,E,O,$,ct,Wt,Gt),gt=new n_(x,ht),bt=new zg,It=new kg($,ct),te=new s0(x,E,O,Z,it,f,c),rt=new Kg(x,it,ct),se=new i_(I,At,ct,Z),Bt=new o0(I,$,At,ct),Ct=new m0(I,$,At,ct),At.programs=Rt.programs,x.capabilities=ct,x.extensions=$,x.properties=ht,x.renderLists=bt,x.shadowMap=rt,x.state=Z,x.info=At}ge();const Yt=new e_(x,I);this.xr=Yt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const P=$.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=$.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(P){P!==void 0&&(K=P,this.setSize(N,B,!1))},this.getSize=function(P){return P.set(N,B)},this.setSize=function(P,F,W=!0){if(Yt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=P,B=F,e.width=Math.floor(P*K),e.height=Math.floor(F*K),W===!0&&(e.style.width=P+"px",e.style.height=F+"px"),this.setViewport(0,0,P,F)},this.getDrawingBufferSize=function(P){return P.set(N*K,B*K).floor()},this.setDrawingBufferSize=function(P,F,W){N=P,B=F,K=W,e.width=Math.floor(P*W),e.height=Math.floor(F*W),this.setViewport(0,0,P,F)},this.getCurrentViewport=function(P){return P.copy(A)},this.getViewport=function(P){return P.copy(j)},this.setViewport=function(P,F,W,k){P.isVector4?j.set(P.x,P.y,P.z,P.w):j.set(P,F,W,k),Z.viewport(A.copy(j).multiplyScalar(K).floor())},this.getScissor=function(P){return P.copy(Q)},this.setScissor=function(P,F,W,k){P.isVector4?Q.set(P.x,P.y,P.z,P.w):Q.set(P,F,W,k),Z.scissor(D.copy(Q).multiplyScalar(K).floor())},this.getScissorTest=function(){return lt},this.setScissorTest=function(P){Z.setScissorTest(lt=P)},this.setOpaqueSort=function(P){H=P},this.setTransparentSort=function(P){X=P},this.getClearColor=function(P){return P.copy(te.getClearColor())},this.setClearColor=function(){te.setClearColor.apply(te,arguments)},this.getClearAlpha=function(){return te.getClearAlpha()},this.setClearAlpha=function(){te.setClearAlpha.apply(te,arguments)},this.clear=function(P=!0,F=!0,W=!0){let k=0;if(P){let V=!1;if(T!==null){const St=T.texture.format;V=St===jl||St===$l||St===Kl}if(V){const St=T.texture.type,Pt=St===qn||St===Wn||St===na||St===hi||St===ql||St===Zl,Ut=te.getClearColor(),Ft=te.getClearAlpha(),Xt=Ut.r,Ht=Ut.g,Vt=Ut.b;Pt?(u[0]=Xt,u[1]=Ht,u[2]=Vt,u[3]=Ft,I.clearBufferuiv(I.COLOR,0,u)):(g[0]=Xt,g[1]=Ht,g[2]=Vt,g[3]=Ft,I.clearBufferiv(I.COLOR,0,g))}else k|=I.COLOR_BUFFER_BIT}F&&(k|=I.DEPTH_BUFFER_BIT),W&&(k|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",U,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),bt.dispose(),It.dispose(),ht.dispose(),E.dispose(),O.dispose(),it.dispose(),Wt.dispose(),se.dispose(),Rt.dispose(),Yt.dispose(),Yt.removeEventListener("sessionstart",Ge),Yt.removeEventListener("sessionend",he),wt&&(wt.dispose(),wt=null),Ve.stop()};function ft(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function U(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;const P=At.autoReset,F=rt.enabled,W=rt.autoUpdate,k=rt.needsUpdate,V=rt.type;ge(),At.autoReset=P,rt.enabled=F,rt.autoUpdate=W,rt.needsUpdate=k,rt.type=V}function _t(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function xt(P){const F=P.target;F.removeEventListener("dispose",xt),Nt(F)}function Nt(P){Dt(P),ht.remove(P)}function Dt(P){const F=ht.get(P).programs;F!==void 0&&(F.forEach(function(W){Rt.releaseProgram(W)}),P.isShaderMaterial&&Rt.releaseShaderCache(P))}this.renderBufferDirect=function(P,F,W,k,V,St){F===null&&(F=vt);const Pt=V.isMesh&&V.matrixWorld.determinant()<0,Ut=Xh(P,F,W,k,V);Z.setMaterial(k,Pt);let Ft=W.index,Xt=1;if(k.wireframe===!0){if(Ft=et.getWireframeAttribute(W),Ft===void 0)return;Xt=2}const Ht=W.drawRange,Vt=W.attributes.position;let xe=Ht.start*Xt,$e=(Ht.start+Ht.count)*Xt;St!==null&&(xe=Math.max(xe,St.start*Xt),$e=Math.min($e,(St.start+St.count)*Xt)),Ft!==null?(xe=Math.max(xe,0),$e=Math.min($e,Ft.count)):Vt!=null&&(xe=Math.max(xe,0),$e=Math.min($e,Vt.count));const Pe=$e-xe;if(Pe<0||Pe===1/0)return;Wt.setup(V,k,Ut,W,Ft);let bn,fe=Bt;if(Ft!==null&&(bn=nt.get(Ft),fe=Ct,fe.setIndex(bn)),V.isMesh)k.wireframe===!0?(Z.setLineWidth(k.wireframeLinewidth*Mt()),fe.setMode(I.LINES)):fe.setMode(I.TRIANGLES);else if(V.isLine){let qt=k.linewidth;qt===void 0&&(qt=1),Z.setLineWidth(qt*Mt()),V.isLineSegments?fe.setMode(I.LINES):V.isLineLoop?fe.setMode(I.LINE_LOOP):fe.setMode(I.LINE_STRIP)}else V.isPoints?fe.setMode(I.POINTS):V.isSprite&&fe.setMode(I.TRIANGLES);if(V.isBatchedMesh)fe.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)fe.renderInstances(xe,Pe,V.count);else if(W.isInstancedBufferGeometry){const qt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ur=Math.min(W.instanceCount,qt);fe.renderInstances(xe,Pe,Ur)}else fe.render(xe,Pe)};function ce(P,F,W){P.transparent===!0&&P.side===Me&&P.forceSinglePass===!1?(P.side=Ye,P.needsUpdate=!0,Ls(P,F,W),P.side=Kn,P.needsUpdate=!0,Ls(P,F,W),P.side=Me):Ls(P,F,W)}this.compile=function(P,F,W=null){W===null&&(W=P),m=It.get(W),m.init(),y.push(m),W.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),P!==W&&P.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),m.setupLights(x._useLegacyLights);const k=new Set;return P.traverse(function(V){const St=V.material;if(St)if(Array.isArray(St))for(let Pt=0;Pt<St.length;Pt++){const Ut=St[Pt];ce(Ut,W,V),k.add(Ut)}else ce(St,W,V),k.add(St)}),y.pop(),m=null,k},this.compileAsync=function(P,F,W=null){const k=this.compile(P,F,W);return new Promise(V=>{function St(){if(k.forEach(function(Pt){ht.get(Pt).currentProgram.isReady()&&k.delete(Pt)}),k.size===0){V(P);return}setTimeout(St,10)}$.get("KHR_parallel_shader_compile")!==null?St():setTimeout(St,10)})};let le=null;function Re(P){le&&le(P)}function Ge(){Ve.stop()}function he(){Ve.start()}const Ve=new fh;Ve.setAnimationLoop(Re),typeof self<"u"&&Ve.setContext(self),this.setAnimationLoop=function(P){le=P,Yt.setAnimationLoop(P),P===null?Ve.stop():Ve.start()},Yt.addEventListener("sessionstart",Ge),Yt.addEventListener("sessionend",he),this.render=function(P,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(M===!0)return;P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),Yt.enabled===!0&&Yt.isPresenting===!0&&(Yt.cameraAutoUpdate===!0&&Yt.updateCamera(F),F=Yt.getCamera()),P.isScene===!0&&P.onBeforeRender(x,P,F,T),m=It.get(P,y.length),m.init(),y.push(m),st.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Y.setFromProjectionMatrix(st),mt=this.localClippingEnabled,tt=Gt.init(this.clippingPlanes,mt),_=bt.get(P,p.length),_.init(),p.push(_),vn(P,F,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(H,X),this.info.render.frame++,tt===!0&&Gt.beginShadows();const W=m.state.shadowsArray;if(rt.render(W,P,F),tt===!0&&Gt.endShadows(),this.info.autoReset===!0&&this.info.reset(),te.render(_,P),m.setupLights(x._useLegacyLights),F.isArrayCamera){const k=F.cameras;for(let V=0,St=k.length;V<St;V++){const Pt=k[V];ya(_,P,Pt,Pt.viewport)}}else ya(_,P,F);T!==null&&(R.updateMultisampleRenderTarget(T),R.updateRenderTargetMipmap(T)),P.isScene===!0&&P.onAfterRender(x,P,F),Wt.resetDefaultState(),L=-1,S=null,y.pop(),y.length>0?m=y[y.length-1]:m=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function vn(P,F,W,k){if(P.visible===!1)return;if(P.layers.test(F.layers)){if(P.isGroup)W=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(F);else if(P.isLight)m.pushLight(P),P.castShadow&&m.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||Y.intersectsSprite(P)){k&&Tt.setFromMatrixPosition(P.matrixWorld).applyMatrix4(st);const Pt=it.update(P),Ut=P.material;Ut.visible&&_.push(P,Pt,Ut,W,Tt.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||Y.intersectsObject(P))){const Pt=it.update(P),Ut=P.material;if(k&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Tt.copy(P.boundingSphere.center)):(Pt.boundingSphere===null&&Pt.computeBoundingSphere(),Tt.copy(Pt.boundingSphere.center)),Tt.applyMatrix4(P.matrixWorld).applyMatrix4(st)),Array.isArray(Ut)){const Ft=Pt.groups;for(let Xt=0,Ht=Ft.length;Xt<Ht;Xt++){const Vt=Ft[Xt],xe=Ut[Vt.materialIndex];xe&&xe.visible&&_.push(P,Pt,xe,W,Tt.z,Vt)}}else Ut.visible&&_.push(P,Pt,Ut,W,Tt.z,null)}}const St=P.children;for(let Pt=0,Ut=St.length;Pt<Ut;Pt++)vn(St[Pt],F,W,k)}function ya(P,F,W,k){const V=P.opaque,St=P.transmissive,Pt=P.transparent;m.setupLightsView(W),tt===!0&&Gt.setGlobalState(x.clippingPlanes,W),St.length>0&&kh(V,St,F,W),k&&Z.viewport(A.copy(k)),V.length>0&&Cs(V,F,W),St.length>0&&Cs(St,F,W),Pt.length>0&&Cs(Pt,F,W),Z.buffers.depth.setTest(!0),Z.buffers.depth.setMask(!0),Z.buffers.color.setMask(!0),Z.setPolygonOffset(!1)}function kh(P,F,W,k){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;const St=ct.isWebGL2;wt===null&&(wt=new mi(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")?Ms:qn,minFilter:vs,samples:St?4:0})),x.getDrawingBufferSize(ut),St?wt.setSize(ut.x,ut.y):wt.setSize(_r(ut.x),_r(ut.y));const Pt=x.getRenderTarget();x.setRenderTarget(wt),x.getClearColor(G),C=x.getClearAlpha(),C<1&&x.setClearColor(16777215,.5),x.clear();const Ut=x.toneMapping;x.toneMapping=Yn,Cs(P,W,k),R.updateMultisampleRenderTarget(wt),R.updateRenderTargetMipmap(wt);let Ft=!1;for(let Xt=0,Ht=F.length;Xt<Ht;Xt++){const Vt=F[Xt],xe=Vt.object,$e=Vt.geometry,Pe=Vt.material,bn=Vt.group;if(Pe.side===Me&&xe.layers.test(k.layers)){const fe=Pe.side;Pe.side=Ye,Pe.needsUpdate=!0,Sa(xe,W,k,$e,Pe,bn),Pe.side=fe,Pe.needsUpdate=!0,Ft=!0}}Ft===!0&&(R.updateMultisampleRenderTarget(wt),R.updateRenderTargetMipmap(wt)),x.setRenderTarget(Pt),x.setClearColor(G,C),x.toneMapping=Ut}function Cs(P,F,W){const k=F.isScene===!0?F.overrideMaterial:null;for(let V=0,St=P.length;V<St;V++){const Pt=P[V],Ut=Pt.object,Ft=Pt.geometry,Xt=k===null?Pt.material:k,Ht=Pt.group;Ut.layers.test(W.layers)&&Sa(Ut,F,W,Ft,Xt,Ht)}}function Sa(P,F,W,k,V,St){P.onBeforeRender(x,F,W,k,V,St),P.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),V.onBeforeRender(x,F,W,k,P,St),V.transparent===!0&&V.side===Me&&V.forceSinglePass===!1?(V.side=Ye,V.needsUpdate=!0,x.renderBufferDirect(W,F,k,V,P,St),V.side=Kn,V.needsUpdate=!0,x.renderBufferDirect(W,F,k,V,P,St),V.side=Me):x.renderBufferDirect(W,F,k,V,P,St),P.onAfterRender(x,F,W,k,V,St)}function Ls(P,F,W){F.isScene!==!0&&(F=vt);const k=ht.get(P),V=m.state.lights,St=m.state.shadowsArray,Pt=V.state.version,Ut=Rt.getParameters(P,V.state,St,F,W),Ft=Rt.getProgramCacheKey(Ut);let Xt=k.programs;k.environment=P.isMeshStandardMaterial?F.environment:null,k.fog=F.fog,k.envMap=(P.isMeshStandardMaterial?O:E).get(P.envMap||k.environment),Xt===void 0&&(P.addEventListener("dispose",xt),Xt=new Map,k.programs=Xt);let Ht=Xt.get(Ft);if(Ht!==void 0){if(k.currentProgram===Ht&&k.lightsStateVersion===Pt)return wa(P,Ut),Ht}else Ut.uniforms=Rt.getUniforms(P),P.onBuild(W,Ut,x),P.onBeforeCompile(Ut,x),Ht=Rt.acquireProgram(Ut,Ft),Xt.set(Ft,Ht),k.uniforms=Ut.uniforms;const Vt=k.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Vt.clippingPlanes=Gt.uniform),wa(P,Ut),k.needsLights=qh(P),k.lightsStateVersion=Pt,k.needsLights&&(Vt.ambientLightColor.value=V.state.ambient,Vt.lightProbe.value=V.state.probe,Vt.directionalLights.value=V.state.directional,Vt.directionalLightShadows.value=V.state.directionalShadow,Vt.spotLights.value=V.state.spot,Vt.spotLightShadows.value=V.state.spotShadow,Vt.rectAreaLights.value=V.state.rectArea,Vt.ltc_1.value=V.state.rectAreaLTC1,Vt.ltc_2.value=V.state.rectAreaLTC2,Vt.pointLights.value=V.state.point,Vt.pointLightShadows.value=V.state.pointShadow,Vt.hemisphereLights.value=V.state.hemi,Vt.directionalShadowMap.value=V.state.directionalShadowMap,Vt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Vt.spotShadowMap.value=V.state.spotShadowMap,Vt.spotLightMatrix.value=V.state.spotLightMatrix,Vt.spotLightMap.value=V.state.spotLightMap,Vt.pointShadowMap.value=V.state.pointShadowMap,Vt.pointShadowMatrix.value=V.state.pointShadowMatrix),k.currentProgram=Ht,k.uniformsList=null,Ht}function ba(P){if(P.uniformsList===null){const F=P.currentProgram.getUniforms();P.uniformsList=ar.seqWithValue(F.seq,P.uniforms)}return P.uniformsList}function wa(P,F){const W=ht.get(P);W.outputColorSpace=F.outputColorSpace,W.batching=F.batching,W.instancing=F.instancing,W.instancingColor=F.instancingColor,W.skinning=F.skinning,W.morphTargets=F.morphTargets,W.morphNormals=F.morphNormals,W.morphColors=F.morphColors,W.morphTargetsCount=F.morphTargetsCount,W.numClippingPlanes=F.numClippingPlanes,W.numIntersection=F.numClipIntersection,W.vertexAlphas=F.vertexAlphas,W.vertexTangents=F.vertexTangents,W.toneMapping=F.toneMapping}function Xh(P,F,W,k,V){F.isScene!==!0&&(F=vt),R.resetTextureUnits();const St=F.fog,Pt=k.isMeshStandardMaterial?F.environment:null,Ut=T===null?x.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:Dn,Ft=(k.isMeshStandardMaterial?O:E).get(k.envMap||Pt),Xt=k.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Ht=!!W.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Vt=!!W.morphAttributes.position,xe=!!W.morphAttributes.normal,$e=!!W.morphAttributes.color;let Pe=Yn;k.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Pe=x.toneMapping);const bn=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,fe=bn!==void 0?bn.length:0,qt=ht.get(k),Ur=m.state.lights;if(tt===!0&&(mt===!0||P!==S)){const en=P===S&&k.id===L;Gt.setState(k,P,en)}let _e=!1;k.version===qt.__version?(qt.needsLights&&qt.lightsStateVersion!==Ur.state.version||qt.outputColorSpace!==Ut||V.isBatchedMesh&&qt.batching===!1||!V.isBatchedMesh&&qt.batching===!0||V.isInstancedMesh&&qt.instancing===!1||!V.isInstancedMesh&&qt.instancing===!0||V.isSkinnedMesh&&qt.skinning===!1||!V.isSkinnedMesh&&qt.skinning===!0||V.isInstancedMesh&&qt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&qt.instancingColor===!1&&V.instanceColor!==null||qt.envMap!==Ft||k.fog===!0&&qt.fog!==St||qt.numClippingPlanes!==void 0&&(qt.numClippingPlanes!==Gt.numPlanes||qt.numIntersection!==Gt.numIntersection)||qt.vertexAlphas!==Xt||qt.vertexTangents!==Ht||qt.morphTargets!==Vt||qt.morphNormals!==xe||qt.morphColors!==$e||qt.toneMapping!==Pe||ct.isWebGL2===!0&&qt.morphTargetsCount!==fe)&&(_e=!0):(_e=!0,qt.__version=k.version);let Jn=qt.currentProgram;_e===!0&&(Jn=Ls(k,F,V));let Ea=!1,ss=!1,Nr=!1;const Fe=Jn.getUniforms(),Qn=qt.uniforms;if(Z.useProgram(Jn.program)&&(Ea=!0,ss=!0,Nr=!0),k.id!==L&&(L=k.id,ss=!0),Ea||S!==P){Fe.setValue(I,"projectionMatrix",P.projectionMatrix),Fe.setValue(I,"viewMatrix",P.matrixWorldInverse);const en=Fe.map.cameraPosition;en!==void 0&&en.setValue(I,Tt.setFromMatrixPosition(P.matrixWorld)),ct.logarithmicDepthBuffer&&Fe.setValue(I,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Fe.setValue(I,"isOrthographic",P.isOrthographicCamera===!0),S!==P&&(S=P,ss=!0,Nr=!0)}if(V.isSkinnedMesh){Fe.setOptional(I,V,"bindMatrix"),Fe.setOptional(I,V,"bindMatrixInverse");const en=V.skeleton;en&&(ct.floatVertexTextures?(en.boneTexture===null&&en.computeBoneTexture(),Fe.setValue(I,"boneTexture",en.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}V.isBatchedMesh&&(Fe.setOptional(I,V,"batchingTexture"),Fe.setValue(I,"batchingTexture",V._matricesTexture,R));const Or=W.morphAttributes;if((Or.position!==void 0||Or.normal!==void 0||Or.color!==void 0&&ct.isWebGL2===!0)&&$t.update(V,W,Jn),(ss||qt.receiveShadow!==V.receiveShadow)&&(qt.receiveShadow=V.receiveShadow,Fe.setValue(I,"receiveShadow",V.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(Qn.envMap.value=Ft,Qn.flipEnvMap.value=Ft.isCubeTexture&&Ft.isRenderTargetTexture===!1?-1:1),ss&&(Fe.setValue(I,"toneMappingExposure",x.toneMappingExposure),qt.needsLights&&Yh(Qn,Nr),St&&k.fog===!0&&gt.refreshFogUniforms(Qn,St),gt.refreshMaterialUniforms(Qn,k,K,B,wt),ar.upload(I,ba(qt),Qn,R)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(ar.upload(I,ba(qt),Qn,R),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Fe.setValue(I,"center",V.center),Fe.setValue(I,"modelViewMatrix",V.modelViewMatrix),Fe.setValue(I,"normalMatrix",V.normalMatrix),Fe.setValue(I,"modelMatrix",V.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const en=k.uniformsGroups;for(let Fr=0,Zh=en.length;Fr<Zh;Fr++)if(ct.isWebGL2){const Ta=en[Fr];se.update(Ta,Jn),se.bind(Ta,Jn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Jn}function Yh(P,F){P.ambientLightColor.needsUpdate=F,P.lightProbe.needsUpdate=F,P.directionalLights.needsUpdate=F,P.directionalLightShadows.needsUpdate=F,P.pointLights.needsUpdate=F,P.pointLightShadows.needsUpdate=F,P.spotLights.needsUpdate=F,P.spotLightShadows.needsUpdate=F,P.rectAreaLights.needsUpdate=F,P.hemisphereLights.needsUpdate=F}function qh(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(P,F,W){ht.get(P.texture).__webglTexture=F,ht.get(P.depthTexture).__webglTexture=W;const k=ht.get(P);k.__hasExternalTextures=!0,k.__hasExternalTextures&&(k.__autoAllocateDepthBuffer=W===void 0,k.__autoAllocateDepthBuffer||$.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(P,F){const W=ht.get(P);W.__webglFramebuffer=F,W.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(P,F=0,W=0){T=P,w=F,b=W;let k=!0,V=null,St=!1,Pt=!1;if(P){const Ft=ht.get(P);Ft.__useDefaultFramebuffer!==void 0?(Z.bindFramebuffer(I.FRAMEBUFFER,null),k=!1):Ft.__webglFramebuffer===void 0?R.setupRenderTarget(P):Ft.__hasExternalTextures&&R.rebindTextures(P,ht.get(P.texture).__webglTexture,ht.get(P.depthTexture).__webglTexture);const Xt=P.texture;(Xt.isData3DTexture||Xt.isDataArrayTexture||Xt.isCompressedArrayTexture)&&(Pt=!0);const Ht=ht.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Ht[F])?V=Ht[F][W]:V=Ht[F],St=!0):ct.isWebGL2&&P.samples>0&&R.useMultisampledRTT(P)===!1?V=ht.get(P).__webglMultisampledFramebuffer:Array.isArray(Ht)?V=Ht[W]:V=Ht,A.copy(P.viewport),D.copy(P.scissor),z=P.scissorTest}else A.copy(j).multiplyScalar(K).floor(),D.copy(Q).multiplyScalar(K).floor(),z=lt;if(Z.bindFramebuffer(I.FRAMEBUFFER,V)&&ct.drawBuffers&&k&&Z.drawBuffers(P,V),Z.viewport(A),Z.scissor(D),Z.setScissorTest(z),St){const Ft=ht.get(P.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+F,Ft.__webglTexture,W)}else if(Pt){const Ft=ht.get(P.texture),Xt=F||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ft.__webglTexture,W||0,Xt)}L=-1},this.readRenderTargetPixels=function(P,F,W,k,V,St,Pt){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=ht.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Pt!==void 0&&(Ut=Ut[Pt]),Ut){Z.bindFramebuffer(I.FRAMEBUFFER,Ut);try{const Ft=P.texture,Xt=Ft.format,Ht=Ft.type;if(Xt!==gn&&Et.convert(Xt)!==I.getParameter(I.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Vt=Ht===Ms&&($.has("EXT_color_buffer_half_float")||ct.isWebGL2&&$.has("EXT_color_buffer_float"));if(Ht!==qn&&Et.convert(Ht)!==I.getParameter(I.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ht===kn&&(ct.isWebGL2||$.has("OES_texture_float")||$.has("WEBGL_color_buffer_float")))&&!Vt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=P.width-k&&W>=0&&W<=P.height-V&&I.readPixels(F,W,k,V,Et.convert(Xt),Et.convert(Ht),St)}finally{const Ft=T!==null?ht.get(T).__webglFramebuffer:null;Z.bindFramebuffer(I.FRAMEBUFFER,Ft)}}},this.copyFramebufferToTexture=function(P,F,W=0){const k=Math.pow(2,-W),V=Math.floor(F.image.width*k),St=Math.floor(F.image.height*k);R.setTexture2D(F,0),I.copyTexSubImage2D(I.TEXTURE_2D,W,0,0,P.x,P.y,V,St),Z.unbindTexture()},this.copyTextureToTexture=function(P,F,W,k=0){const V=F.image.width,St=F.image.height,Pt=Et.convert(W.format),Ut=Et.convert(W.type);R.setTexture2D(W,0),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,W.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,W.unpackAlignment),F.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,k,P.x,P.y,V,St,Pt,Ut,F.image.data):F.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,k,P.x,P.y,F.mipmaps[0].width,F.mipmaps[0].height,Pt,F.mipmaps[0].data):I.texSubImage2D(I.TEXTURE_2D,k,P.x,P.y,Pt,Ut,F.image),k===0&&W.generateMipmaps&&I.generateMipmap(I.TEXTURE_2D),Z.unbindTexture()},this.copyTextureToTexture3D=function(P,F,W,k,V=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const St=P.max.x-P.min.x+1,Pt=P.max.y-P.min.y+1,Ut=P.max.z-P.min.z+1,Ft=Et.convert(k.format),Xt=Et.convert(k.type);let Ht;if(k.isData3DTexture)R.setTexture3D(k,0),Ht=I.TEXTURE_3D;else if(k.isDataArrayTexture||k.isCompressedArrayTexture)R.setTexture2DArray(k,0),Ht=I.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,k.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,k.unpackAlignment);const Vt=I.getParameter(I.UNPACK_ROW_LENGTH),xe=I.getParameter(I.UNPACK_IMAGE_HEIGHT),$e=I.getParameter(I.UNPACK_SKIP_PIXELS),Pe=I.getParameter(I.UNPACK_SKIP_ROWS),bn=I.getParameter(I.UNPACK_SKIP_IMAGES),fe=W.isCompressedTexture?W.mipmaps[V]:W.image;I.pixelStorei(I.UNPACK_ROW_LENGTH,fe.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,fe.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,P.min.x),I.pixelStorei(I.UNPACK_SKIP_ROWS,P.min.y),I.pixelStorei(I.UNPACK_SKIP_IMAGES,P.min.z),W.isDataTexture||W.isData3DTexture?I.texSubImage3D(Ht,V,F.x,F.y,F.z,St,Pt,Ut,Ft,Xt,fe.data):W.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),I.compressedTexSubImage3D(Ht,V,F.x,F.y,F.z,St,Pt,Ut,Ft,fe.data)):I.texSubImage3D(Ht,V,F.x,F.y,F.z,St,Pt,Ut,Ft,Xt,fe),I.pixelStorei(I.UNPACK_ROW_LENGTH,Vt),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,xe),I.pixelStorei(I.UNPACK_SKIP_PIXELS,$e),I.pixelStorei(I.UNPACK_SKIP_ROWS,Pe),I.pixelStorei(I.UNPACK_SKIP_IMAGES,bn),V===0&&k.generateMipmaps&&I.generateMipmap(Ht),Z.unbindTexture()},this.initTexture=function(P){P.isCubeTexture?R.setTextureCube(P,0):P.isData3DTexture?R.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?R.setTexture2DArray(P,0):R.setTexture2D(P,0),Z.unbindTexture()},this.resetState=function(){w=0,b=0,T=null,Z.reset(),Wt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===ia?"display-p3":"srgb",e.unpackColorSpace=oe.workingColorSpace===Tr?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ie?ui:Ql}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===ui?Ie:Dn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class r_ extends s_{}r_.prototype.isWebGL1Renderer=!0;class KM extends Ue{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class Zc extends xn{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Bi=new ae,Kc=new ae,tr=[],$c=new Un,o_=new ae,hs=new dt,ds=new Rs;class ca extends dt{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Zc(new Float32Array(i*16),16),this.instanceColor=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,o_)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Un),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Bi),$c.copy(t.boundingBox).applyMatrix4(Bi),this.boundingBox.union($c)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Rs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Bi),ds.copy(t.boundingSphere).applyMatrix4(Bi),this.boundingSphere.union(ds)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){const i=this.matrixWorld,s=this.count;if(hs.geometry=this.geometry,hs.material=this.material,hs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ds.copy(this.boundingSphere),ds.applyMatrix4(i),t.ray.intersectsSphere(ds)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Bi),Kc.multiplyMatrices(i,Bi),hs.matrixWorld=Kc,hs.raycast(t,tr);for(let o=0,a=tr.length;o<a;o++){const c=tr[o];c.instanceId=r,c.object=this,e.push(c)}tr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Zc(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class $M extends De{constructor(t,e,i,s,r,o,a,c,l,h,d,f){super(null,o,a,c,l,h,s,r,d,f),this.isCompressedTexture=!0,this.image={width:e,height:i},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}}class a_ extends De{constructor(t,e,i,s,r,o,a,c,l){super(t,e,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Sn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),e.push(r),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const i=this.getLengths();let s=0;const r=i.length;let o;e?o=e:o=t*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const h=i[s],f=i[s+1]-h,u=(o-h)/f;return(s+u)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new J:new v);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){const i=new v,s=[],r=[],o=[],a=new v,c=new ae;for(let u=0;u<=t;u++){const g=u/t;s[u]=this.getTangentAt(g,new v)}r[0]=new v,o[0]=new v;let l=Number.MAX_VALUE;const h=Math.abs(s[0].x),d=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=l&&(l=h,i.set(1,0,0)),d<=l&&(l=d,i.set(0,1,0)),f<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let u=1;u<=t;u++){if(r[u]=r[u-1].clone(),o[u]=o[u-1].clone(),a.crossVectors(s[u-1],s[u]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(be(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(c.makeRotationAxis(a,g))}o[u].crossVectors(s[u],r[u])}if(e===!0){let u=Math.acos(be(r[0].dot(r[t]),-1,1));u/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(u=-u);for(let g=1;g<=t;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],u*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class la extends Sn{constructor(t=0,e=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e){const i=e||new J,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),f=c-this.aX,u=l-this.aY;c=f*h-u*d+this.aX,l=f*d+u*h+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class c_ extends la{constructor(t,e,i,s,r,o){super(t,e,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function ha(){let n=0,t=0,e=0,i=0;function s(r,o,a,c){n=r,t=a,e=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,h,d){let f=(o-r)/l-(a-r)/(l+h)+(a-o)/h,u=(a-o)/h-(c-o)/(h+d)+(c-a)/d;f*=h,u*=h,s(o,a,f,u)},calc:function(r){const o=r*r,a=o*r;return n+t*r+e*o+i*a}}}const er=new v,mo=new ha,go=new ha,_o=new ha;class l_ extends Sn{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new v){const i=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(er.subVectors(s[0],s[1]).add(s[0]),l=er);const d=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(er.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=er),this.curveType==="centripetal"||this.curveType==="chordal"){const u=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(d),u),_=Math.pow(d.distanceToSquared(f),u),m=Math.pow(f.distanceToSquared(h),u);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),mo.initNonuniformCatmullRom(l.x,d.x,f.x,h.x,g,_,m),go.initNonuniformCatmullRom(l.y,d.y,f.y,h.y,g,_,m),_o.initNonuniformCatmullRom(l.z,d.z,f.z,h.z,g,_,m)}else this.curveType==="catmullrom"&&(mo.initCatmullRom(l.x,d.x,f.x,h.x,this.tension),go.initCatmullRom(l.y,d.y,f.y,h.y,this.tension),_o.initCatmullRom(l.z,d.z,f.z,h.z,this.tension));return i.set(mo.calc(c),go.calc(c),_o.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new v().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function jc(n,t,e,i,s){const r=(i-t)*.5,o=(s-e)*.5,a=n*n,c=n*a;return(2*e-2*i+r+o)*c+(-3*e+3*i-2*r-o)*a+r*n+e}function h_(n,t){const e=1-n;return e*e*t}function d_(n,t){return 2*(1-n)*n*t}function u_(n,t){return n*n*t}function _s(n,t,e,i){return h_(n,t)+d_(n,e)+u_(n,i)}function f_(n,t){const e=1-n;return e*e*e*t}function p_(n,t){const e=1-n;return 3*e*e*n*t}function m_(n,t){return 3*(1-n)*n*n*t}function g_(n,t){return n*n*n*t}function xs(n,t,e,i,s){return f_(n,t)+p_(n,e)+m_(n,i)+g_(n,s)}class yh extends Sn{constructor(t=new J,e=new J,i=new J,s=new J){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new J){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(xs(t,s.x,r.x,o.x,a.x),xs(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class __ extends Sn{constructor(t=new v,e=new v,i=new v,s=new v){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new v){const i=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(xs(t,s.x,r.x,o.x,a.x),xs(t,s.y,r.y,o.y,a.y),xs(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Sh extends Sn{constructor(t=new J,e=new J){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new J){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new J){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class x_ extends Sn{constructor(t=new v,e=new v){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new v){const i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new v){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class bh extends Sn{constructor(t=new J,e=new J,i=new J){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new J){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(_s(t,s.x,r.x,o.x),_s(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class v_ extends Sn{constructor(t=new v,e=new v,i=new v){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new v){const i=e,s=this.v0,r=this.v1,o=this.v2;return i.set(_s(t,s.x,r.x,o.x),_s(t,s.y,r.y,o.y),_s(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class wh extends Sn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new J){const i=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],d=s[o>s.length-3?s.length-1:o+2];return i.set(jc(a,c.x,l.x,h.x,d.x),jc(a,c.y,l.y,h.y,d.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){const s=t.points[e];this.points.push(new J().fromArray(s))}return this}}var Vo=Object.freeze({__proto__:null,ArcCurve:c_,CatmullRomCurve3:l_,CubicBezierCurve:yh,CubicBezierCurve3:__,EllipseCurve:la,LineCurve:Sh,LineCurve3:x_,QuadraticBezierCurve:bh,QuadraticBezierCurve3:v_,SplineCurve:wh});class M_ extends Sn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Vo[i](e,t))}return this}getPoint(t,e){const i=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const h=c[l];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){const s=t.curves[e];this.curves.push(new Vo[s.type]().fromJSON(s))}return this}}class gi extends M_{constructor(t){super(),this.type="Path",this.currentPoint=new J,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const i=new Sh(this.currentPoint.clone(),new J(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){const r=new bh(this.currentPoint.clone(),new J(t,e),new J(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,r,o){const a=new yh(this.currentPoint.clone(),new J(t,e),new J(i,s),new J(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),i=new wh(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,i,s,r,o),this}absarc(t,e,i,s,r,o){return this.absellipse(t,e,i,i,s,r,o),this}ellipse(t,e,i,s,r,o,a,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,i,s,r,o,a,c),this}absellipse(t,e,i,s,r,o,a,c){const l=new la(t,e,i,s,r,o,a,c);if(this.curves.length>0){const d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class jn extends Oe{constructor(t=[new J(0,-.5),new J(.5,0),new J(0,.5)],e=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=be(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],h=1/e,d=new v,f=new J,u=new v,g=new v,_=new v;let m=0,p=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,u.x=p*1,u.y=-m,u.z=p*0,_.copy(u),u.normalize(),c.push(u.x,u.y,u.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:m=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,u.x=p*1,u.y=-m,u.z=p*0,g.copy(u),u.x+=_.x,u.y+=_.y,u.z+=_.z,u.normalize(),c.push(u.x,u.y,u.z),_.copy(g)}for(let y=0;y<=e;y++){const x=i+y*h*s,M=Math.sin(x),w=Math.cos(x);for(let b=0;b<=t.length-1;b++){d.x=t[b].x*M,d.y=t[b].y,d.z=t[b].x*w,o.push(d.x,d.y,d.z),f.x=y/e,f.y=b/(t.length-1),a.push(f.x,f.y);const T=c[3*b+0]*M,L=c[3*b+1],S=c[3*b+0]*w;l.push(T,L,S)}}for(let y=0;y<e;y++)for(let x=0;x<t.length-1;x++){const M=x+y*t.length,w=M,b=M+t.length,T=M+t.length+1,L=M+1;r.push(w,b,L),r.push(T,L,b)}this.setIndex(r),this.setAttribute("position",new ne(o,3)),this.setAttribute("uv",new ne(a,2)),this.setAttribute("normal",new ne(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jn(t.points,t.segments,t.phiStart,t.phiLength)}}class Ps extends Oe{constructor(t=1,e=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new v,h=new J;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let d=0,f=3;d<=e;d++,f+=3){const u=i+d/e*s;l.x=t*Math.cos(u),l.y=t*Math.sin(u),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,c.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new ne(o,3)),this.setAttribute("normal",new ne(a,3)),this.setAttribute("uv",new ne(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ps(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class we extends Oe{constructor(t=1,e=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const h=[],d=[],f=[],u=[];let g=0;const _=[],m=i/2;let p=0;y(),o===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(h),this.setAttribute("position",new ne(d,3)),this.setAttribute("normal",new ne(f,3)),this.setAttribute("uv",new ne(u,2));function y(){const M=new v,w=new v;let b=0;const T=(e-t)/i;for(let L=0;L<=r;L++){const S=[],A=L/r,D=A*(e-t)+t;for(let z=0;z<=s;z++){const G=z/s,C=G*c+a,N=Math.sin(C),B=Math.cos(C);w.x=D*N,w.y=-A*i+m,w.z=D*B,d.push(w.x,w.y,w.z),M.set(N,T,B).normalize(),f.push(M.x,M.y,M.z),u.push(G,1-A),S.push(g++)}_.push(S)}for(let L=0;L<s;L++)for(let S=0;S<r;S++){const A=_[S][L],D=_[S+1][L],z=_[S+1][L+1],G=_[S][L+1];h.push(A,D,G),h.push(D,z,G),b+=6}l.addGroup(p,b,0),p+=b}function x(M){const w=g,b=new J,T=new v;let L=0;const S=M===!0?t:e,A=M===!0?1:-1;for(let z=1;z<=s;z++)d.push(0,m*A,0),f.push(0,A,0),u.push(.5,.5),g++;const D=g;for(let z=0;z<=s;z++){const C=z/s*c+a,N=Math.cos(C),B=Math.sin(C);T.x=S*B,T.y=m*A,T.z=S*N,d.push(T.x,T.y,T.z),f.push(0,A,0),b.x=N*.5+.5,b.y=B*.5*A+.5,u.push(b.x,b.y),g++}for(let z=0;z<s;z++){const G=w+z,C=D+z;M===!0?h.push(C,C+1,G):h.push(C+1,C,G),L+=3}l.addGroup(p,L,M===!0?1:2),p+=L}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new we(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class qe extends gi{constructor(t){super(t),this.uuid=Mi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){const s=t.holes[e];this.holes.push(new gi().fromJSON(s))}return this}}const y_={triangulate:function(n,t,e=2){const i=t&&t.length,s=i?t[0]*e:n.length;let r=Eh(n,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l,h,d,f,u;if(i&&(r=T_(n,t,r,e)),n.length>80*e){a=l=n[0],c=h=n[1];for(let g=e;g<s;g+=e)d=n[g],f=n[g+1],d<a&&(a=d),f<c&&(c=f),d>l&&(l=d),f>h&&(h=f);u=Math.max(l-a,h-c),u=u!==0?32767/u:0}return Ss(r,o,e,a,c,u,0),o}};function Eh(n,t,e,i,s){let r,o;if(s===F_(n,t,e,i)>0)for(r=t;r<e;r+=i)o=Jc(r,n[r],n[r+1],o);else for(r=e-i;r>=t;r-=i)o=Jc(r,n[r],n[r+1],o);return o&&Pr(o,o.next)&&(ws(o),o=o.next),o}function _i(n,t){if(!n)return n;t||(t=n);let e=n,i;do if(i=!1,!e.steiner&&(Pr(e,e.next)||me(e.prev,e,e.next)===0)){if(ws(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function Ss(n,t,e,i,s,r,o){if(!n)return;!o&&r&&L_(n,i,s,r);let a=n,c,l;for(;n.prev!==n.next;){if(c=n.prev,l=n.next,r?b_(n,i,s,r):S_(n)){t.push(c.i/e|0),t.push(n.i/e|0),t.push(l.i/e|0),ws(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=w_(_i(n),t,e),Ss(n,t,e,i,s,r,2)):o===2&&E_(n,t,e,i,s,r):Ss(_i(n),t,e,i,s,r,1);break}}}function S_(n){const t=n.prev,e=n,i=n.next;if(me(t,e,i)>=0)return!1;const s=t.x,r=e.x,o=i.x,a=t.y,c=e.y,l=i.y,h=s<r?s<o?s:o:r<o?r:o,d=a<c?a<l?a:l:c<l?c:l,f=s>r?s>o?s:o:r>o?r:o,u=a>c?a>l?a:l:c>l?c:l;let g=i.next;for(;g!==t;){if(g.x>=h&&g.x<=f&&g.y>=d&&g.y<=u&&Yi(s,a,r,c,o,l,g.x,g.y)&&me(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function b_(n,t,e,i){const s=n.prev,r=n,o=n.next;if(me(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,h=s.y,d=r.y,f=o.y,u=a<c?a<l?a:l:c<l?c:l,g=h<d?h<f?h:f:d<f?d:f,_=a>c?a>l?a:l:c>l?c:l,m=h>d?h>f?h:f:d>f?d:f,p=Wo(u,g,t,e,i),y=Wo(_,m,t,e,i);let x=n.prevZ,M=n.nextZ;for(;x&&x.z>=p&&M&&M.z<=y;){if(x.x>=u&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Yi(a,h,c,d,l,f,x.x,x.y)&&me(x.prev,x,x.next)>=0||(x=x.prevZ,M.x>=u&&M.x<=_&&M.y>=g&&M.y<=m&&M!==s&&M!==o&&Yi(a,h,c,d,l,f,M.x,M.y)&&me(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;x&&x.z>=p;){if(x.x>=u&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Yi(a,h,c,d,l,f,x.x,x.y)&&me(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;M&&M.z<=y;){if(M.x>=u&&M.x<=_&&M.y>=g&&M.y<=m&&M!==s&&M!==o&&Yi(a,h,c,d,l,f,M.x,M.y)&&me(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function w_(n,t,e){let i=n;do{const s=i.prev,r=i.next.next;!Pr(s,r)&&Th(s,i,i.next,r)&&bs(s,r)&&bs(r,s)&&(t.push(s.i/e|0),t.push(i.i/e|0),t.push(r.i/e|0),ws(i),ws(i.next),i=n=r),i=i.next}while(i!==n);return _i(i)}function E_(n,t,e,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&U_(o,a)){let c=Ah(o,a);o=_i(o,o.next),c=_i(c,c.next),Ss(o,t,e,i,s,r,0),Ss(c,t,e,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function T_(n,t,e,i){const s=[];let r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*i,c=r<o-1?t[r+1]*i:n.length,l=Eh(n,a,c,i,!1),l===l.next&&(l.steiner=!0),s.push(D_(l));for(s.sort(A_),r=0;r<s.length;r++)e=R_(s[r],e);return e}function A_(n,t){return n.x-t.x}function R_(n,t){const e=P_(n,t);if(!e)return t;const i=Ah(e,n);return _i(i,i.next),_i(e,e.next)}function P_(n,t){let e=t,i=-1/0,s;const r=n.x,o=n.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){const f=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>i&&(i=f,s=e.x<e.next.x?e:e.next,f===r))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,c=s.x,l=s.y;let h=1/0,d;e=s;do r>=e.x&&e.x>=c&&r!==e.x&&Yi(o<l?r:i,o,c,l,o<l?i:r,o,e.x,e.y)&&(d=Math.abs(o-e.y)/(r-e.x),bs(e,n)&&(d<h||d===h&&(e.x>s.x||e.x===s.x&&C_(s,e)))&&(s=e,h=d)),e=e.next;while(e!==a);return s}function C_(n,t){return me(n.prev,n,t.prev)<0&&me(t.next,n,n.next)<0}function L_(n,t,e,i){let s=n;do s.z===0&&(s.z=Wo(s.x,s.y,t,e,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,I_(s)}function I_(n){let t,e,i,s,r,o,a,c,l=1;do{for(e=n,n=null,r=null,o=0;e;){for(o++,i=e,a=0,t=0;t<l&&(a++,i=i.nextZ,!!i);t++);for(c=l;a>0||c>0&&i;)a!==0&&(c===0||!i||e.z<=i.z)?(s=e,e=e.nextZ,a--):(s=i,i=i.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;e=i}r.nextZ=null,l*=2}while(o>1);return n}function Wo(n,t,e,i,s){return n=(n-e)*s|0,t=(t-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,n|t<<1}function D_(n){let t=n,e=n;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==n);return e}function Yi(n,t,e,i,s,r,o,a){return(s-o)*(t-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(i-a)}function U_(n,t){return n.next.i!==t.i&&n.prev.i!==t.i&&!N_(n,t)&&(bs(n,t)&&bs(t,n)&&O_(n,t)&&(me(n.prev,n,t.prev)||me(n,t.prev,t))||Pr(n,t)&&me(n.prev,n,n.next)>0&&me(t.prev,t,t.next)>0)}function me(n,t,e){return(t.y-n.y)*(e.x-t.x)-(t.x-n.x)*(e.y-t.y)}function Pr(n,t){return n.x===t.x&&n.y===t.y}function Th(n,t,e,i){const s=ir(me(n,t,e)),r=ir(me(n,t,i)),o=ir(me(e,i,n)),a=ir(me(e,i,t));return!!(s!==r&&o!==a||s===0&&nr(n,e,t)||r===0&&nr(n,i,t)||o===0&&nr(e,n,i)||a===0&&nr(e,t,i))}function nr(n,t,e){return t.x<=Math.max(n.x,e.x)&&t.x>=Math.min(n.x,e.x)&&t.y<=Math.max(n.y,e.y)&&t.y>=Math.min(n.y,e.y)}function ir(n){return n>0?1:n<0?-1:0}function N_(n,t){let e=n;do{if(e.i!==n.i&&e.next.i!==n.i&&e.i!==t.i&&e.next.i!==t.i&&Th(e,e.next,n,t))return!0;e=e.next}while(e!==n);return!1}function bs(n,t){return me(n.prev,n,n.next)<0?me(n,t,n.next)>=0&&me(n,n.prev,t)>=0:me(n,t,n.prev)<0||me(n,n.next,t)<0}function O_(n,t){let e=n,i=!1;const s=(n.x+t.x)/2,r=(n.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==n);return i}function Ah(n,t){const e=new ko(n.i,n.x,n.y),i=new ko(t.i,t.x,t.y),s=n.next,r=t.prev;return n.next=t,t.prev=n,e.next=s,s.prev=e,i.next=e,e.prev=i,r.next=i,i.prev=r,i}function Jc(n,t,e,i){const s=new ko(n,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function ws(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function ko(n,t,e){this.i=n,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function F_(n,t,e,i){let s=0;for(let r=t,o=e-i;r<e;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}class Zn{static area(t){const e=t.length;let i=0;for(let s=e-1,r=0;r<e;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return Zn.area(t)<0}static triangulateShape(t,e){const i=[],s=[],r=[];Qc(t),tl(i,t);let o=t.length;e.forEach(Qc);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,tl(i,e[c]);const a=y_.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function Qc(n){const t=n.length;t>2&&n[t-1].equals(n[0])&&n.pop()}function tl(n,t){for(let e=0;e<t.length;e++)n.push(t[e].x),n.push(t[e].y)}class He extends Oe{constructor(t=new qe([new J(.5,.5),new J(-.5,.5),new J(-.5,-.5),new J(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const i=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new ne(s,3)),this.setAttribute("uv",new ne(r,2)),this.computeVertexNormals();function o(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1;let f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,u=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:u-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:z_;let x,M=!1,w,b,T,L;p&&(x=p.getSpacedPoints(h),M=!0,f=!1,w=p.computeFrenetFrames(h,!1),b=new v,T=new v,L=new v),f||(m=0,u=0,g=0,_=0);const S=a.extractPoints(l);let A=S.shape;const D=S.holes;if(!Zn.isClockWise(A)){A=A.reverse();for(let I=0,ot=D.length;I<ot;I++){const $=D[I];Zn.isClockWise($)&&(D[I]=$.reverse())}}const G=Zn.triangulateShape(A,D),C=A;for(let I=0,ot=D.length;I<ot;I++){const $=D[I];A=A.concat($)}function N(I,ot,$){return ot||console.error("THREE.ExtrudeGeometry: vec does not exist"),I.clone().addScaledVector(ot,$)}const B=A.length,K=G.length;function H(I,ot,$){let ct,Z,At;const ht=I.x-ot.x,R=I.y-ot.y,E=$.x-I.x,O=$.y-I.y,nt=ht*ht+R*R,et=ht*O-R*E;if(Math.abs(et)>Number.EPSILON){const it=Math.sqrt(nt),Rt=Math.sqrt(E*E+O*O),gt=ot.x-R/it,bt=ot.y+ht/it,It=$.x-O/Rt,Gt=$.y+E/Rt,rt=((It-gt)*O-(Gt-bt)*E)/(ht*O-R*E);ct=gt+ht*rt-I.x,Z=bt+R*rt-I.y;const te=ct*ct+Z*Z;if(te<=2)return new J(ct,Z);At=Math.sqrt(te/2)}else{let it=!1;ht>Number.EPSILON?E>Number.EPSILON&&(it=!0):ht<-Number.EPSILON?E<-Number.EPSILON&&(it=!0):Math.sign(R)===Math.sign(O)&&(it=!0),it?(ct=-R,Z=ht,At=Math.sqrt(nt)):(ct=ht,Z=R,At=Math.sqrt(nt/2))}return new J(ct/At,Z/At)}const X=[];for(let I=0,ot=C.length,$=ot-1,ct=I+1;I<ot;I++,$++,ct++)$===ot&&($=0),ct===ot&&(ct=0),X[I]=H(C[I],C[$],C[ct]);const j=[];let Q,lt=X.concat();for(let I=0,ot=D.length;I<ot;I++){const $=D[I];Q=[];for(let ct=0,Z=$.length,At=Z-1,ht=ct+1;ct<Z;ct++,At++,ht++)At===Z&&(At=0),ht===Z&&(ht=0),Q[ct]=H($[ct],$[At],$[ht]);j.push(Q),lt=lt.concat(Q)}for(let I=0;I<m;I++){const ot=I/m,$=u*Math.cos(ot*Math.PI/2),ct=g*Math.sin(ot*Math.PI/2)+_;for(let Z=0,At=C.length;Z<At;Z++){const ht=N(C[Z],X[Z],ct);st(ht.x,ht.y,-$)}for(let Z=0,At=D.length;Z<At;Z++){const ht=D[Z];Q=j[Z];for(let R=0,E=ht.length;R<E;R++){const O=N(ht[R],Q[R],ct);st(O.x,O.y,-$)}}}const Y=g+_;for(let I=0;I<B;I++){const ot=f?N(A[I],lt[I],Y):A[I];M?(T.copy(w.normals[0]).multiplyScalar(ot.x),b.copy(w.binormals[0]).multiplyScalar(ot.y),L.copy(x[0]).add(T).add(b),st(L.x,L.y,L.z)):st(ot.x,ot.y,0)}for(let I=1;I<=h;I++)for(let ot=0;ot<B;ot++){const $=f?N(A[ot],lt[ot],Y):A[ot];M?(T.copy(w.normals[I]).multiplyScalar($.x),b.copy(w.binormals[I]).multiplyScalar($.y),L.copy(x[I]).add(T).add(b),st(L.x,L.y,L.z)):st($.x,$.y,d/h*I)}for(let I=m-1;I>=0;I--){const ot=I/m,$=u*Math.cos(ot*Math.PI/2),ct=g*Math.sin(ot*Math.PI/2)+_;for(let Z=0,At=C.length;Z<At;Z++){const ht=N(C[Z],X[Z],ct);st(ht.x,ht.y,d+$)}for(let Z=0,At=D.length;Z<At;Z++){const ht=D[Z];Q=j[Z];for(let R=0,E=ht.length;R<E;R++){const O=N(ht[R],Q[R],ct);M?st(O.x,O.y+x[h-1].y,x[h-1].x+$):st(O.x,O.y,d+$)}}}tt(),mt();function tt(){const I=s.length/3;if(f){let ot=0,$=B*ot;for(let ct=0;ct<K;ct++){const Z=G[ct];ut(Z[2]+$,Z[1]+$,Z[0]+$)}ot=h+m*2,$=B*ot;for(let ct=0;ct<K;ct++){const Z=G[ct];ut(Z[0]+$,Z[1]+$,Z[2]+$)}}else{for(let ot=0;ot<K;ot++){const $=G[ot];ut($[2],$[1],$[0])}for(let ot=0;ot<K;ot++){const $=G[ot];ut($[0]+B*h,$[1]+B*h,$[2]+B*h)}}i.addGroup(I,s.length/3-I,0)}function mt(){const I=s.length/3;let ot=0;wt(C,ot),ot+=C.length;for(let $=0,ct=D.length;$<ct;$++){const Z=D[$];wt(Z,ot),ot+=Z.length}i.addGroup(I,s.length/3-I,1)}function wt(I,ot){let $=I.length;for(;--$>=0;){const ct=$;let Z=$-1;Z<0&&(Z=I.length-1);for(let At=0,ht=h+m*2;At<ht;At++){const R=B*At,E=B*(At+1),O=ot+ct+R,nt=ot+Z+R,et=ot+Z+E,it=ot+ct+E;Tt(O,nt,et,it)}}}function st(I,ot,$){c.push(I),c.push(ot),c.push($)}function ut(I,ot,$){vt(I),vt(ot),vt($);const ct=s.length/3,Z=y.generateTopUV(i,s,ct-3,ct-2,ct-1);Mt(Z[0]),Mt(Z[1]),Mt(Z[2])}function Tt(I,ot,$,ct){vt(I),vt(ot),vt(ct),vt(ot),vt($),vt(ct);const Z=s.length/3,At=y.generateSideWallUV(i,s,Z-6,Z-3,Z-2,Z-1);Mt(At[0]),Mt(At[1]),Mt(At[3]),Mt(At[1]),Mt(At[2]),Mt(At[3])}function vt(I){s.push(c[I*3+0]),s.push(c[I*3+1]),s.push(c[I*3+2])}function Mt(I){r.push(I.x),r.push(I.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return B_(e,i,t)}static fromJSON(t,e){const i=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];i.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Vo[s.type]().fromJSON(s)),new He(i,t.options)}}const z_={generateTopUV:function(n,t,e,i,s){const r=t[e*3],o=t[e*3+1],a=t[i*3],c=t[i*3+1],l=t[s*3],h=t[s*3+1];return[new J(r,o),new J(a,c),new J(l,h)]},generateSideWallUV:function(n,t,e,i,s,r){const o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[i*3],h=t[i*3+1],d=t[i*3+2],f=t[s*3],u=t[s*3+1],g=t[s*3+2],_=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(a-h)<Math.abs(o-l)?[new J(o,1-c),new J(l,1-d),new J(f,1-g),new J(_,1-p)]:[new J(a,1-c),new J(h,1-d),new J(u,1-g),new J(m,1-p)]}};function B_(n,t,e){if(e.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];e.shapes.push(r.uuid)}else e.shapes.push(n.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class yn extends Oe{constructor(t=.5,e=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],h=[];let d=t;const f=(e-t)/s,u=new v,g=new J;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){const p=r+m/i*o;u.x=d*Math.cos(p),u.y=d*Math.sin(p),c.push(u.x,u.y,u.z),l.push(0,0,1),g.x=(u.x/e+1)/2,g.y=(u.y/e+1)/2,h.push(g.x,g.y)}d+=f}for(let _=0;_<s;_++){const m=_*(i+1);for(let p=0;p<i;p++){const y=p+m,x=y,M=y+i+1,w=y+i+2,b=y+1;a.push(x,M,b),a.push(M,w,b)}}this.setIndex(a),this.setAttribute("position",new ne(c,3)),this.setAttribute("normal",new ne(l,3)),this.setAttribute("uv",new ne(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new yn(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Cr extends Oe{constructor(t=new qe([new J(0,.5),new J(-.5,-.5),new J(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};const i=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(a,c,h),a+=c,c=0;this.setIndex(i),this.setAttribute("position",new ne(s,3)),this.setAttribute("normal",new ne(r,3)),this.setAttribute("uv",new ne(o,2));function l(h){const d=s.length/3,f=h.extractPoints(e);let u=f.shape;const g=f.holes;Zn.isClockWise(u)===!1&&(u=u.reverse());for(let m=0,p=g.length;m<p;m++){const y=g[m];Zn.isClockWise(y)===!0&&(g[m]=y.reverse())}const _=Zn.triangulateShape(u,g);for(let m=0,p=g.length;m<p;m++){const y=g[m];u=u.concat(y)}for(let m=0,p=u.length;m<p;m++){const y=u[m];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let m=0,p=_.length;m<p;m++){const y=_[m],x=y[0]+d,M=y[1]+d,w=y[2]+d;i.push(x,M,w),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes;return H_(e,t)}static fromJSON(t,e){const i=[];for(let s=0,r=t.shapes.length;s<r;s++){const o=e[t.shapes[s]];i.push(o)}return new Cr(i,t.curveSegments)}}function H_(n,t){if(t.shapes=[],Array.isArray(n))for(let e=0,i=n.length;e<i;e++){const s=n[e];t.shapes.push(s.uuid)}else t.shapes.push(n.uuid);return t}class ln extends Oe{constructor(t=1,e=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const h=[],d=new v,f=new v,u=[],g=[],_=[],m=[];for(let p=0;p<=i;p++){const y=[],x=p/i;let M=0;p===0&&o===0?M=.5/e:p===i&&c===Math.PI&&(M=-.5/e);for(let w=0;w<=e;w++){const b=w/e;d.x=-t*Math.cos(s+b*r)*Math.sin(o+x*a),d.y=t*Math.cos(o+x*a),d.z=t*Math.sin(s+b*r)*Math.sin(o+x*a),g.push(d.x,d.y,d.z),f.copy(d).normalize(),_.push(f.x,f.y,f.z),m.push(b+M,1-x),y.push(l++)}h.push(y)}for(let p=0;p<i;p++)for(let y=0;y<e;y++){const x=h[p][y+1],M=h[p][y],w=h[p+1][y],b=h[p+1][y+1];(p!==0||o>0)&&u.push(x,M,b),(p!==i-1||c<Math.PI)&&u.push(M,w,b)}this.setIndex(u),this.setAttribute("position",new ne(g,3)),this.setAttribute("normal",new ne(_,3)),this.setAttribute("uv",new ne(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ln(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Ne extends ns{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Jt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Jt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=th,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class cr extends Ne{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new J(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return be(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Jt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Jt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Jt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class da extends Ue{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Jt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class jM extends da{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Jt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const xo=new ae,el=new v,nl=new v;class Rh{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new J(512,512),this.map=null,this.mapPass=null,this.matrix=new ae,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new oa,this._frameExtents=new J(1,1),this._viewportCount=1,this._viewports=[new ue(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;el.setFromMatrixPosition(t.matrixWorld),e.position.copy(el),nl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(nl),e.updateMatrixWorld(),xo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(xo),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(xo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const il=new ae,us=new v,vo=new v;class G_ extends Rh{constructor(){super(new on(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new J(4,2),this._viewportCount=6,this._viewports=[new ue(2,1,1,1),new ue(0,1,1,1),new ue(3,1,1,1),new ue(1,1,1,1),new ue(3,0,1,1),new ue(1,0,1,1)],this._cubeDirections=[new v(1,0,0),new v(-1,0,0),new v(0,0,1),new v(0,0,-1),new v(0,1,0),new v(0,-1,0)],this._cubeUps=[new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,0,1),new v(0,0,-1)]}updateMatrices(t,e=0){const i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),us.setFromMatrixPosition(t.matrixWorld),i.position.copy(us),vo.copy(i.position),vo.add(this._cubeDirections[e]),i.up.copy(this._cubeUps[e]),i.lookAt(vo),i.updateMatrixWorld(),s.makeTranslation(-us.x,-us.y,-us.z),il.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(il)}}class JM extends da{constructor(t,e,i=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new G_}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class V_ extends Rh{constructor(){super(new ph(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class QM extends da{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ue.DEFAULT_UP),this.updateMatrix(),this.target=new Ue,this.shadow=new V_}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const ua="\\[\\]\\.:\\/",W_=new RegExp("["+ua+"]","g"),fa="[^"+ua+"]",k_="[^"+ua.replace("\\.","")+"]",X_=/((?:WC+[\/:])*)/.source.replace("WC",fa),Y_=/(WCOD+)?/.source.replace("WCOD",k_),q_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fa),Z_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fa),K_=new RegExp("^"+X_+Y_+q_+Z_+"$"),$_=["material","materials","bones","map"];class j_{constructor(t,e,i){const s=i||re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();const i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(t,e)}setValue(t,e){const i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(t,e)}bind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}}class re{constructor(t,e,i){this.path=e,this.parsedPath=i||re.parseTrackName(e),this.node=re.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new re.Composite(t,e,i):new re(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(W_,"")}static parseTrackName(t){const e=K_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=i.nodeName.substring(s+1);$_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){const i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){const i=function(r){for(let o=0;o<r.length;o++){const a=r[o];if(a.name===e||a.uuid===e)return a;const c=i(a.children);if(c)return c}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node;const e=this.parsedPath,i=e.objectName,s=e.propertyName;let r=e.propertyIndex;if(t||(t=re.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=e.objectIndex;switch(i){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}const o=t[s];if(o===void 0){const l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}re.Composite=j_;re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};re.prototype.GetterByBindingType=[re.prototype._getValue_direct,re.prototype._getValue_array,re.prototype._getValue_arrayElement,re.prototype._getValue_toArray];re.prototype.SetterByBindingTypeAndVersioning=[[re.prototype._setValue_direct,re.prototype._setValue_direct_setNeedsUpdate,re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[re.prototype._setValue_array,re.prototype._setValue_array_setNeedsUpdate,re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[re.prototype._setValue_arrayElement,re.prototype._setValue_arrayElement_setNeedsUpdate,re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[re.prototype._setValue_fromArray,re.prototype._setValue_fromArray_setNeedsUpdate,re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Ph{constructor(t){this.value=t}clone(){return new Ph(this.value.clone===void 0?this.value:this.value.clone())}}class ty{constructor(t,e,i=0,s=1/0){this.ray=new oh(t,e),this.near=i,this.far=s,this.camera=null,this.layers=new ra,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,i=[]){return Xo(t,this,i,e),i.sort(sl),i}intersectObjects(t,e=!0,i=[]){for(let s=0,r=t.length;s<r;s++)Xo(t[s],this,i,e);return i.sort(sl),i}}function sl(n,t){return n.distance-t.distance}function Xo(n,t,e,i){if(n.layers.test(t.layers)&&n.raycast(t,e),i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)Xo(s[r],t,e,!0)}}class ey{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(be(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ea}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ea);function Yo(n){return .25+n*.09}function qo(n,t){return`${Math.round(n)},${Math.round(t)}`}const J_=ri,q=jh,sr=q/J_,pa=1.6,ye=-pa,Ot=ye-1.1,Q_=.3,vr=6,tx=vr+Ot+.9,Es=8.5;class rl{constructor(t){Lt(this,"width");Lt(this,"depth");Lt(this,"gridWidth");Lt(this,"gridDepth");Lt(this,"sizeKey");const e=zl(t);this.sizeKey=`${t.cols}x${t.rows}:${e.width}x${e.height}`,this.width=e.width,this.depth=e.height,this.gridWidth=t.cols*q,this.gridDepth=t.rows*q}x(t){return t*sr-this.gridWidth/2}z(t){return t*sr-this.gridDepth/2}point(t,e,i=0){return new v(this.x(t),i,this.z(e))}toPx(t,e){return{x:(t+this.gridWidth/2)/sr,y:(e+this.gridDepth/2)/sr}}}const ex=new v(0,1,0);class ol{constructor(t){Lt(this,"solderedHoles",new Map);Lt(this,"unitCylinder",new we(1,1,1,14,1));Lt(this,"unitSphere",new ln(1,16,12));Lt(this,"unitBox",new Si(1,1,1));Lt(this,"materials",new Map);this.frame=t}capture(t){const e=this.solderedHoles;this.solderedHoles=new Map;try{return{built:t(),holes:Array.from(this.solderedHoles.values())}}finally{this.solderedHoles=e}}isShared(t){return t===this.unitCylinder||t===this.unitSphere||t===this.unitBox||t instanceof ns&&this.materials.get(t.userData.kitKey)===t}isPinMaterial(t){if(Array.isArray(t))return!1;const e=t.userData.kitKey;return(e==="lead"||e==="gold-pin")&&this.materials.get(e)===t}dispose(){for(const t of this.materials.values())t.dispose();this.materials.clear();for(const t of[this.unitCylinder,this.unitSphere,this.unitBox])t.dispose()}standard(t,e){let i=this.materials.get(t);return i||(i=new Ne(e),i.userData.kitKey=t,this.materials.set(t,i)),i}get leadMaterial(){return this.standard("lead",{color:"#d3d7dc",metalness:1,roughness:.32})}get blackPlasticMaterial(){return this.standard("black-plastic",{color:"#1c1f23",roughness:.55})}solder(t,e,i=!1){this.solderedHoles.set(qo(t,e),{px:t,py:e,x:this.frame.x(t),z:this.frame.z(e),top:i})}rod(t,e,i,s){const r=new v().subVectors(e,t),o=r.length();if(o<1e-4)return null;const a=new dt(this.unitCylinder,s);return a.scale.set(i,o,i),a.position.copy(t).addScaledVector(r,.5),a.quaternion.copy(new yi().setFromUnitVectors(ex,r.normalize())),a.castShadow=!0,a}ball(t,e,i){const s=new dt(this.unitSphere,i);return s.scale.setScalar(e),s.position.copy(t),s.castShadow=!0,s}box(t,e,i,s,r){const o=new dt(this.unitBox,s);return o.scale.set(t,e,i),o.position.copy(r),o.castShadow=!0,o.receiveShadow=!0,o}bentWire(t,e,i){const s=new at;for(let r=0;r<t.length-1;r++){const o=this.rod(t[r],t[r+1],e,i);o&&s.add(o),r>0&&s.add(this.ball(t[r],e,i))}return s}lead(t){return this.bentWire(t,Q_,this.leadMaterial)}}function fi(n,t,e=10){const i=[],s=[],r=[],o=Array.from({length:e},(c,l)=>l/e*Math.PI*2);for(const c of n){const l=c.filter((_,m)=>m===0||_.distanceToSquared(c[m-1])>1e-10);if(l.length<2)continue;const h=l.slice(1).map((_,m)=>_.clone().sub(l[m]).normalize()),d=h[0];let f=Math.abs(d.y)<.9?new v(0,1,0):new v(1,0,0);f=f.sub(d.clone().multiplyScalar(f.dot(d))).normalize();let u=d;const g=i.length/3;for(let _=0;_<l.length;_++){const m=h[Math.max(0,_-1)],p=h[Math.min(h.length-1,_)],y=m.clone().add(p);y.lengthSq()<1e-8&&y.copy(p),y.normalize(),f.applyQuaternion(new yi().setFromUnitVectors(u,y)),f.sub(y.clone().multiplyScalar(f.dot(y))).normalize(),u=y;const x=new v().crossVectors(y,f),M=Math.max(.25,y.dot(p)),w=p.clone().sub(m),b=w.lengthSq()>1e-8&&M<.9999?1/M-1:0;b&&w.normalize();for(const T of o){const L=f.clone().multiplyScalar(Math.cos(T)).addScaledVector(x,Math.sin(T));b&&L.addScaledVector(w,L.dot(w)*b);const S=l[_].clone().addScaledVector(L,t);i.push(S.x,S.y,S.z);const A=L.normalize();s.push(A.x,A.y,A.z)}}for(let _=0;_<l.length-1;_++)for(let m=0;m<e;m++){const p=g+_*e+m,y=g+_*e+(m+1)%e,x=p+e,M=y+e;r.push(p,y,x,y,M,x)}for(const[_,m,p]of[[0,h[0].clone().negate(),!0],[l.length-1,h[h.length-1],!1]]){const y=i.length/3;i.push(l[_].x,l[_].y,l[_].z),s.push(m.x,m.y,m.z);for(let x=0;x<e;x++){const M=g+_*e+x;i.push(i[M*3],i[M*3+1],i[M*3+2]),s.push(m.x,m.y,m.z)}for(let x=0;x<e;x++){const M=y+1+x,w=y+1+(x+1)%e;p?r.push(y,w,M):r.push(y,M,w)}}}const a=new Oe;return a.setAttribute("position",new ne(i,3)),a.setAttribute("normal",new ne(s,3)),a.setIndex(r),a.computeBoundingSphere(),a}function In(n,t,e){const i=document.createElement("canvas");i.width=Math.max(2,Math.round(n)),i.height=Math.max(2,Math.round(t));const s=i.getContext("2d");s&&e(s,i.width,i.height);const r=new a_(i);return r.colorSpace=Ie,r.anisotropy=8,r}const Ts="Inter, Arial, sans-serif";function Ch(n,t,e,i,s="600"){let r=i;n.font=`${s} ${r}px ${Ts}`;const o=n.measureText(t).width;return o>e&&(r=Math.max(4,r*e/o),n.font=`${s} ${r}px ${Ts}`),r}const al=48;function Ze(n,t,e,i){const s=In(t*al,e*al,(o,a,c)=>{Ch(o,n,a*.92,c*.8),o.fillStyle=i,o.textAlign="center",o.textBaseline="middle",o.fillText(n,a/2,c/2)}),r=new Ne({map:s,transparent:!0,roughness:.7,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4});return new dt(new cn(t,e),r)}const xi=([n,t])=>({x:pe(n),y:pe(t)}),nx=n=>[n.ref,n.part,n.value].filter(Boolean).join(" ");function ix(n){return new Map(Qh(n).map(t=>[t.ref,nx(t)]))}function sx(n){const{board:t}=n;return{board:t,dots:Jh(n.board).map(xi)}}function rx(n){return{points:Sr(n).map(xi),holes:Qo(n).map(xi)}}function ox(n,t=n.ref){const{x:e,y:i}=xi(n.at);return{label:t,name:n.name,mounting:n.mounting,widthPin:Math.max(2,n.widthPin),heightPin:n.heightPin,rotationAngle:n.rotation,pinDescription:n.pinDescription,category:n.category,left:e,top:i}}function ax(n,t=n.ref){const e=xi(n.from),i=xi(n.to);return{label:t,definitionId:n.definitionId,value:n.value,color:n.color,startX:e.x,startY:e.y,endX:i.x,endY:i.y}}function cx(n,t=n.ref){const e=xi(n.at);return{label:t,definitionId:n.definitionId,mounting:n.mounting,upright:n.upright,...n.custom?{custom:n.custom}:{},...n.pinDescription?{pinDescription:n.pinDescription}:{},value:n.value,rotationAngle:n.rotation,anchorX:e.x,anchorY:e.y,rows:n.rows,cols:n.cols}}const _n=.015,ts=td/2,lx=.95;function As(n,t,e){const i=-n/2,s=-t/2,r=new qe;return e?(r.moveTo(i+e,s),r.lineTo(i+n-e,s),r.quadraticCurveTo(i+n,s,i+n,s+e),r.lineTo(i+n,s+t-e),r.quadraticCurveTo(i+n,s+t,i+n-e,s+t),r.lineTo(i+e,s+t),r.quadraticCurveTo(i,s+t,i,s+t-e),r.lineTo(i,s+e),r.quadraticCurveTo(i,s,i+e,s),r):(r.moveTo(i,s),r.lineTo(i+n,s),r.lineTo(i+n,s+t),r.lineTo(i,s+t),r.closePath(),r)}function Ln(n,t,e){const i=new ca(n,t,e.length),s=new ae;return e.forEach((r,o)=>i.setMatrixAt(o,s.makeTranslation(r.x,r.y,r.z))),i.receiveShadow=!0,i}function Lh(n=0,t=0,e=ts){return new gi().absarc(n,t,e,0,Math.PI*2,!0)}function hx(n,t,e){const i=br(t),s=i.rounded?Bl:0,r=As(n.width,n.depth,s);if(i.mounting)for(const{x:h,y:d}of nd(t))r.holes.push(Lh(h,d,od/2));e&&r.holes.push(As(n.gridWidth,n.gridDepth,0));const o=new He(r,{depth:pa,bevelEnabled:!1,curveSegments:10});o.rotateX(Math.PI/2);const a=new Ne({color:i.color,roughness:.78});a.envMapIntensity=.45,a.color.multiplyScalar(.72);const c=[a,new Ne({color:i.sides==="double"?"#817658":"#734d2c",roughness:.9})],l=new dt(o,c);return l.receiveShadow=!0,{slab:l,mask:a}}function Ih(n,t){const e=As(n,n,t);return e.holes.push(Lh()),new Cr(e,10).rotateX(-Math.PI/2)}function dx(n,t,e,i){const s=new at,r=Ih(q,0),o=t.map(l=>n.point(l.x,l.y,0));s.add(Ln(r,e,o)),s.add(Ln(r.clone().rotateX(Math.PI),e,o).translateY(ye));const a=new we(ts,ts,pa,20,1,!0),c=new Ne({color:i?"#25251e":"#1d170f",metalness:i?.3:0,roughness:.9,side:Ye});return s.add(Ln(a,c,o).translateY(ye/2)),s}function ux(n,t,e,i){const s=new at,r=br(t),o=new Ne({color:Hl[r.finish].metal,metalness:.83,roughness:.38,side:Me}),a=[],c=[],l=[];for(const f of e){const u=id(r.pads,...ta(f))?c:a;for(const g of[_n,ye-_n])t.type==="perfboard"&&(g<0||r.sides!=="single")&&u.push(n.point(f.x,f.y,g)),i||l.push(n.point(f.x,f.y,g+Math.sign(g)*.002))}const h=sd(t,r);if(h){const f=As(h.width,h.height,zr/2),u=h.centers.map(({x:g,y:_})=>new v(g,ye-_n,_));if(r.sides==="double")for(const{x:g,y:_}of h.centers)u.push(new v(g,_n,_));s.add(Ln(new Cr(f).rotateX(-Math.PI/2),o,u))}const d=zr/2;if(a.length&&s.add(Ln(new yn(ts,d,24).rotateX(-Math.PI/2),o,a)),c.length&&s.add(Ln(Ih(zr,.08),o,c)),l.length){const f=new pn({color:"#040604",side:Me});s.add(Ln(new Ps(ts,16).rotateX(-Math.PI/2),f,l))}return s}function cl(n,t,e,i){const{width:s,depth:r}=n,o=Math.min(20,2048/Math.max(s,r)),a=In(s*o,r*o,(d,f,u)=>{d.translate(f/2,u/2),d.textAlign="center",d.textBaseline="middle",d.fillStyle=e;for(const g of rd(t,i))d.font=`600 ${g.size*o}px ${Ts}`,d.fillText(g.text,g.x*o,g.y*o,g.maxWidth*o)}),c=new cn(s,r).rotateX(-Math.PI/2);i&&c.rotateZ(Math.PI);const l=new Ne({map:a,transparent:!0,depthWrite:!1,roughness:.8}),h=new dt(c,l);return h.position.y=i?ye-_n:_n,h}function fx(n,t,e){const i=new at,s=br(t),r=zl(t).bordered,o=r&&t.type==="perfboard",{slab:a,mask:c}=hx(n,t,o);if(i.add(a),o&&i.add(dx(n,e,c,s.sides==="double")),i.add(ux(n,t,e,o)),r&&s.silk!=="none"){const l=ed(s);i.add(cl(n,t,l,!1),cl(n,t,l,!0))}return i}const ll=ld*q,Mo=hd*q,px=.4;function mx(n,t,e){const i=[];let s=n;for(const r of[...e].sort((o,a)=>o-a))r-Mo/2>s&&i.push([s,r-Mo/2]),s=Math.max(s,r+Mo/2);return t>s&&i.push([s,t]),i}function gx(n,t,e){const i=new at,s=Hl[br(t).finish].metal,r=new Ne({color:s,metalness:1,roughness:.38,side:Me}),o=ye-_n,a=t.strips==="horizontal",c=Array.from(new Set(e.map(d=>a?d.y:d.x))),l=(a?n.gridWidth:n.gridDepth)/2-px,h=t.cuts.map(([d,f])=>({x:pe(d),y:pe(f)}));for(const d of c){const f=h.filter(u=>(a?u.y:u.x)===d).map(u=>a?n.x(u.x):n.z(u.y));for(const[u,g]of mx(-l,l,f)){const _=g-u,m=a?new cn(_,ll):new cn(ll,_);m.rotateX(Math.PI/2);const p=new dt(m,r),y=(u+g)/2;p.position.set(a?y:n.x(d),o,a?n.z(d):y),p.receiveShadow=!0,i.add(p)}}return i}function _x(n,{board:t,dots:e}){const{frame:i}=n;if(t.type==="breadboard")return Mx(i,t.size,e);const s=fx(i,t,e);return t.type==="stripboard"&&s.add(gx(i,t,e)),s}const xx=8.5,vx="#eeebe2",hl=1.05;function Mx(n,t,e){const i=new at,s=new He(As(n.width,n.depth,Bl),{depth:xx,bevelEnabled:!1,curveSegments:6});s.rotateX(Math.PI/2);const r=new dt(s,new Ne({color:vx,roughness:.62}));r.receiveShadow=!0,i.add(r);const o=_n,a=new cn(hl,hl).rotateX(-Math.PI/2),c=new pn({color:"#2a2926"}),l=new ca(a,c,e.length),h=new ae;e.forEach((M,w)=>{const b=n.point(M.x,M.y,o+.002);l.setMatrixAt(w,h.makeTranslation(b.x,b.y,b.z))}),i.add(l);const d=ad(t),f=M=>pe(M),[u,g]=d.channel,_=n.z(f(u)-9),m=n.z(f(g)+9),p=n.x(f(0)+25),y=n.x(f(d.columns+1)-25),x=new dt(new cn(y-p,m-_).rotateX(-Math.PI/2),new Ne({color:"#d8d4c8",roughness:.8}));x.position.set((p+y)/2,o,(_+m)/2),i.add(x);for(const M of d.rails){const w=d.rails.find(D=>D.side===M.side&&D!==M),b=w&&w.row>M.row?-1:1,T=n.z(f(M.row)+b*18),L=n.x(f(M.cols[0])-20),S=n.x(f(M.cols[M.cols.length-1])+20),A=new dt(new cn(S-L,.35).rotateX(-Math.PI/2),new pn({color:M.sign==="+"?"#d63a3a":"#2f62c9"}));A.position.set((L+S)/2,o,T),i.add(A)}return i}const yx=.5,Sx=.45;function bx(n,t){const e=n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22}),i=fi([t.points.map(r=>n.frame.point(r.x,r.y,0))],yx,12);i.scale(1,Sx,1);const s=new dt(i,e);s.position.y=ye-_n,s.castShadow=!0;for(const r of t.holes)n.solder(r.x,r.y);return s}function wx(n,t=Array.from(n.solderedHoles.values())){if(t.length===0)return null;const e=[new J(lx,0),new J(.86,.18),new J(.66,.42),new J(.46,.68),new J(.34,.92),new J(0,1)],i=new jn(e,20).rotateX(Math.PI),s=new Ne({color:"#d7dbe0",metalness:1,roughness:.22}),r=new at,o=new Ps(ts+.25,24).rotateX(-Math.PI/2);for(const a of[!1,!0]){const c=t.filter(h=>!!h.top===a);if(!c.length)continue;const l=new at;l.add(Ln(i,s,c.map(h=>new v(h.x,ye-_n,h.z)))),l.add(Ln(o,s,c.map(h=>new v(h.x,_n+.004,h.z)))),a&&(l.scale.y=-1,l.position.y=ye),r.add(l)}return r}const Ex=.8,Tx=.3,Ax=.26,Rx=2.6;function dl(n,t){let e=t;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>=e)return[n[i-1].clone().lerp(n[i],s?e/s:0),...n.slice(i)];e-=s}return n.slice(-1)}function Px(n){return n.reduce((t,e,i)=>i?t+e.distanceTo(n[i-1]):0,0)}function Cx(n,t){const{frame:e}=n,i=new at,s=n.standard("wire-conductor",{color:"#d0d4d8",metalness:1,roughness:.3}),r=n.standard(`wire:${t.color}`,{color:t.color,roughness:.45}),{line:o,radius:a,joined:c,fitted:l,onPin:h}=t,d=cd(t.width),f=d?d.diameterMm/2:Ax,u=(M,w,b,T)=>{const L=new dt(fi(M,w,T),b);return L.castShadow=!0,L.receiveShadow=!0,L},g=Math.min(Ex,Px(o)*Tx);let _=o;!c.from&&!l.from&&(_=dl(_,g)),!c.to&&!l.to&&(_=dl([..._].reverse(),g).reverse()),i.add(u([_],a,r,12));for(const[M,w]of[[c.from,o[0]],[c.to,o[o.length-1]]])M&&i.add(n.ball(w,a,r));const m=t.bottom?.4:ye-1.1,p=[...c.from||l.from?[]:[{hole:o[0],stripped:_[0]}],...c.to||l.to?[]:[{hole:o[o.length-1],stripped:_[_.length-1]}]],y=M=>p[M].hole===o[0]?h.from:h.to,x=p.map(({hole:M,stripped:w},b)=>y(b)?[w,new v(M.x,t.bottom?ye-f:w.y,M.z)]:[w,new v(M.x,w.y,M.z),new v(M.x,m,M.z)]);for(const M of[l.from,l.to])(M==null?void 0:M.kind)==="screw"&&x.push([M.opening,M.opening.clone().addScaledVector(M.inward,Rx)]);x.length&&i.add(u(x,f,s,8));for(const M of[l.from,l.to]){if((M==null?void 0:M.kind)!=="plug")continue;const w=M.pale?n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}):n.blackPlasticMaterial;i.add(n.box(M.across,Math.abs(M.top-M.base),M.deep,w,new v(M.at.x,(M.base+M.top)/2,M.at.z)))}return p.forEach(({hole:M},w)=>{if(y(w))i.add(n.ball(new v(M.x,M.y,M.z),a*1.15,n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22})));else{const b=e.toPx(M.x,M.z);n.solder(Math.round(b.x),Math.round(b.y))}}),i}function zt(n){var a;const t=(a=n.bodyOutline)!=null?a:n.pinOffsets,e=n.bodyOutline?0:q*.5,i=Math.min(...t.map(c=>c.dx*q))-e,s=Math.max(...t.map(c=>c.dx*q))+e,r=Math.min(...t.map(c=>c.dy*q))-e,o=Math.max(...t.map(c=>c.dy*q))+e;return{left:i,right:s,back:r,front:o,width:s-i,depth:o-r,centerX:(i+s)/2,centerZ:(r+o)/2}}function ie(n,t,e,i,s=.6,r=.4){for(const o of e)n.add(t.box(s,i-Ot,r,t.leadMaterial,new v(o.dx*q,(i+Ot)/2,o.dy*q)))}function yt(n,t,e,i){const s=new dt(new we(n,n,t,32),e);return s.position.copy(i),s.castShadow=!0,s}function Ee(n,t,e,i,s,r="#e2e8f0"){const o=Ze(t,e,i,r);o.rotation.x=-Math.PI/2,o.position.copy(s),n.add(o)}function ma(n,t,e=Es){const i=new at,s=q-.04,r=1.05,o=(s-r)/2,a=n.standard("socket-contact",{color:"#b49a58",metalness:1,roughness:.4});for(const c of t){const l=c.dx*q,h=c.dy*q;i.add(n.box(s,e-1.5,s,n.blackPlasticMaterial,new v(l,(e-1.5)/2,h))),i.add(n.box(r,.08,r,a,new v(l,e-1.46,h)));for(const d of[-1,1])i.add(n.box(o,1.5,s,n.blackPlasticMaterial,new v(l+d*(s-o)/2,e-.75,h))),i.add(n.box(r,1.5,o,n.blackPlasticMaterial,new v(l,e-.75,h+d*(s-o)/2)))}return ie(i,n,t,.2,.64,.64),i}const Lx="#1f2937",Lr=dr+hr;function ga(n,t,e,i,s,r=Lr+1.1,o=0){if(s){const c=[new v(e,Ot,i),new v(e,r,i)];o&&c.push(new v(e,r,i+o)),t.add(n.lead(c));return}const a=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});t.add(n.box(q-.06,dr,q-.06,n.blackPlasticMaterial,new v(e,dr/2,i))),t.add(n.box(.64,r-Ot,.64,a,new v(e,(r+Ot)/2,i))),o&&t.add(n.box(.64,.64,Math.abs(o),a,new v(e,r,i+o/2)))}function Dh(n,t,e,i,s=0,r){var _;const o=new at,a=r?new at:o,c=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22}),l=(_=t.bodyColor)!=null?_:Lx,h=n.standard(`custom-board:${l}`,{color:l,roughness:.45}),d=dr,f=Lr;for(const{dx:m,dy:p}of t.pinOffsets){const y=m*q,x=p*q;ga(n,o,y,x,i,r==null?void 0:r.bendHeightMm,r?r.direction*dd:0);const M=n.ball(new v(y,f,x),.8,c);M.scale.y=.45,a.add(M)}const u=zt(t);a.add(n.box(u.width,hr,u.depth-s,h,new v(u.centerX,d+hr/2,u.centerZ+s/2)));const g=Math.max(2,u.width*.8);return e&&Ee(a,e,g,Math.min(2.4,u.depth*.5),new v(u.centerX,f+.01,u.centerZ),"#f1f5f9"),r&&(o.add(a),a.rotation.x=r.direction*Math.PI/2,a.position.set(0,r.bendHeightMm,r.direction*(ud-f))),{group:o,pcb:a}}function Ix(n,t){const{frame:e}=n,i=ta({x:t.left,y:t.top});return pd({at:i,widthPin:t.widthPin,heightPin:t.heightPin,rotation:t.rotationAngle}).map(({pin:s,at:[r,o],side:a})=>{const c=pe(r),l=pe(o);return{pin:s,px:c,py:l,x:e.x(c),z:e.z(l),side:a}})}const Zo={0:"top",90:"right",180:"bottom",270:"left"},Dx={0:[0,0],90:[1,0],180:[1,1],270:[0,1]};function Ux(n,t){const e=t.pinDescription[n.pin];return e?n.side==="right"||n.side==="bottom"?`${e}:${n.pin}`:`${n.pin}:${e}`:String(n.pin)}function Uh(n,t,e,i){const s=n.x1-n.x0,r=n.z1-n.z0,o=Math.min(40,2048/Math.max(s,r)),a=In(s*o,r*o,(c,l,h)=>{var b;const d=T=>(T-n.x0)*o,f=T=>(T-n.z0)*o;if(c.fillStyle=i.background,c.fillRect(0,0,l,h),i.pads)for(const T of e)c.fillStyle="#d8b25a",c.beginPath(),c.arc(d(T.x),f(T.z),.85*o,0,Math.PI*2),c.fill();if(i.notchColor){const T=Zo[t.rotationAngle],[L,S]=T==="top"?[l/2,0]:T==="bottom"?[l/2,h]:T==="left"?[0,h/2]:[l,h/2];c.fillStyle=i.notchColor,c.beginPath(),c.arc(L,S,1*o,0,Math.PI*2),c.fill();const[A,D]=Dx[t.rotationAngle];c.beginPath(),c.arc(A?l-1.1*o:1.1*o,D?h-1.1*o:1.1*o,.45*o,0,Math.PI*2),c.fill()}const u=.6*o,g=(i.pads?1.2:.35)*o;c.fillStyle=i.labelColor,c.font=`600 ${u}px ${Ts}`;for(const T of e){const L=Ux(T,t),S=d(T.x),A=f(T.z);if(T.side==="left"||T.side==="right"){c.textBaseline="middle",c.textAlign=T.side==="left"?"left":"right";const D=T.side==="left"?Math.max(0,S)+g:Math.min(l,S)-g;c.fillText(L,D,A,l/2-g*1.5)}else{c.textAlign="center",c.textBaseline=T.side==="top"?"top":"bottom";const D=T.side==="top"?Math.max(0,A)+g:Math.min(h,A)-g;c.fillText(L,S,D,q*o*.95)}}c.save();const _=(b=i.nameShift)!=null?b:0,m=Zo[t.rotationAngle],[p,y]=m==="top"?[0,h]:m==="bottom"?[0,-h]:m==="left"?[l,0]:[-l,0];c.translate(l/2+p*_,h/2+y*_);const x=h>l;x&&c.rotate(-Math.PI/2);const M=x?h:l,w=x?l:h;c.fillStyle=i.text,Ch(c,t.name,M*(_?.9-2.2*_:.62),Math.min(w*.22,2.2*o),"700"),c.textAlign="center",c.textBaseline="middle",c.fillText(t.name,0,0),c.restore()});return new Ne({map:a,roughness:i.pads?.45:.6})}function Nh(n,t){return[n,n,t,n,n,n]}function _a(n){const t=n.map(i=>i.x),e=n.map(i=>i.z);return{x0:Math.min(...t),x1:Math.max(...t),z0:Math.min(...e),z1:Math.max(...e)}}function Nx(n,t,e){const i=new at,s=t.rotationAngle===0||t.rotationAngle===180,r=_a(e),o=.95,a=1.6,c=1.15,l=(b,T)=>{const L=(b+T)/2,S=Math.max(a/2,(T-b)/2-o);return[L-S,L+S]},[h,d]=s?l(r.x0,r.x1):[r.x0-c,r.x1+c],[f,u]=s?[r.z0-c,r.z1+c]:l(r.z0,r.z1),g={x0:h,x1:d,z0:f,z1:u},_=.55,m=3.2,p=n.standard("dip-epoxy",{color:"#1b1d20",roughness:.62}),y=Uh(g,t,e,{background:"#1b1d20",text:"#aab3bd",labelColor:"#7f8a96",notchColor:"#0c0d0f"});i.add(n.box(d-h,m,u-f,Nh(p,y),new v((h+d)/2,_+m/2,(f+u)/2)));const x=1.3,M=.4,w=.25;for(const b of e){const T=n.leadMaterial,L=b.side==="left"||b.side==="top"?-1:1;if(b.side==="left"||b.side==="right"){const S=L<0?h:d,A=Math.abs(b.x-S)+w/2;i.add(n.box(A,w,1.1,T,new v((S+b.x)/2+L*w/4,x,b.z))),i.add(n.box(w,x-M,1.1,T,new v(b.x,(x+M)/2,b.z))),i.add(n.box(w,M-Ot,.5,T,new v(b.x,(M+Ot)/2,b.z)))}else{const S=L<0?f:u,A=Math.abs(b.z-S)+w/2;i.add(n.box(1.1,w,A,T,new v(b.x,x,(S+b.z)/2+L*w/4))),i.add(n.box(1.1,x-M,w,T,new v(b.x,(x+M)/2,b.z))),i.add(n.box(.5,M-Ot,w,T,new v(b.x,(M+Ot)/2,b.z)))}}return i}function Ox(n,t,e){const i=new at,s=t.rotationAngle===0||t.rotationAngle===180,r=_a(e),o=1.3,a=1.27,c=2.2,l=Zo[t.rotationAngle],h=s?{x0:r.x0-o,x1:r.x1+o,z0:r.z0-a-(l==="top"?c:0),z1:r.z1+a+(l==="bottom"?c:0)}:{x0:r.x0-a-(l==="left"?c:0),x1:r.x1+a+(l==="right"?c:0),z0:r.z0-o,z1:r.z1+o},d=1.6,f=Lr,u=f-d,g=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22});for(const S of e){ga(n,i,S.x,S.z,t.mounting==="wire-legs");const A=n.ball(new v(S.x,f,S.z),.8,g);A.scale.y=.45,i.add(A)}const _=n.standard("module-pcb",{color:"#1f4fa3",roughness:.45}),m=Uh(h,t,e,{background:"#1f4fa3",text:"#f1f5f9",labelColor:"#e8eef6",pads:!0,nameShift:.3}),p=(h.x0+h.x1)/2,y=(h.z0+h.z1)/2;i.add(n.box(h.x1-h.x0,d,h.z1-h.z0,Nh(_,m),new v(p,u+d/2,y)));const x=n.box(7,1.2,7,n.standard("qfp",{color:"#202327",roughness:.55}),new v(p,f+.6,y));x.rotation.y=Math.PI/4,i.add(x);const M=n.standard("usb-shell",{color:"#c9cfd6",metalness:1,roughness:.25}),w=7.5,b=2.7,T=9,L=(S,A,D)=>D?S+T/2-1:A-T/2+1;return l==="top"||l==="bottom"?i.add(n.box(w,b,T,M,new v(p,f+b/2,L(h.z0,h.z1,l==="top")))):i.add(n.box(T,b,w,M,new v(L(h.x0,h.x1,l==="left"),f+b/2,y))),i}function Fx(n,t){const e=Ix(n,t);if(e.length===0)return null;for(const a of e)n.solder(a.px,a.py);const i=fd(t.category,t.name),s=i?Ox(n,t,e):Nx(n,t,e);if(t.mounting!=="socket"&&t.mounting!=="removable")return s;const r=i?Es:4.2,o=ma(n,e.map(a=>({dx:a.x/q,dy:a.z/q})),r);if(!i){const{x0:a,x1:c,z0:l,z1:h}=_a(e),d=t.rotationAngle%180===0;for(const f of d?[l,h]:[a,c])o.add(n.box(d?c-a:1.6,2,d?1.6:h-l,n.blackPlasticMaterial,new v(d?(a+c)/2:f,2,d?f:(l+h)/2)))}return s.position.y=r,o.add(s),o}function ul(n,t,e){const i=Math.min(1,Math.max(0,(e-n)/(t-n)));return i*i*(3-2*i)}function zx(n,t){const e=Math.min(t,1-t)*n.length,i=n.radius*.45,s=e>=i?1:Math.sqrt(Math.max(0,1-Math.pow(1-e/i,2)));return n.radius*n.shape(t)*s}function fl(n,t,e,i){const s=Math.max(4,Math.round((e-t)*60)),r=[];for(let o=0;o<=s;o++){const a=t+(e-t)*o/s;r.push(new J(zx(n,a)+i,a*n.length))}return new jn(r,28)}function Bx(n,t){var s;const e=new at,i=new dt(fl(t,0,1,0),t.material);i.castShadow=!0,e.add(i);for(const r of(s=t.bands)!=null?s:[]){const o=n.standard(`band:${r.color}`,{color:r.color,roughness:.5}),a=new dt(fl(t,r.at-r.width/2,r.at+r.width/2,.04),o);e.add(a)}return e}const Hx=1;function xa(n,t,e){const i=new at,s=Bx(n,e);if(t>=e.length+Hx*2){const r=e.radius+.35,o=(t-e.length)/2;s.rotation.z=-Math.PI/2,s.position.set(o,r,0),i.add(s),i.add(n.lead([new v(0,Ot,0),new v(0,r,0),new v(o+.3,r,0)])),i.add(n.lead([new v(t,Ot,0),new v(t,r,0),new v(o+e.length-.3,r,0)]))}else{const o=1+e.length,a=o+.9;s.position.set(0,1,0),i.add(s),i.add(n.lead([new v(0,Ot,0),new v(0,1+.3,0)])),i.add(n.lead([new v(0,o-.3,0),new v(0,a,0),new v(t,a,0),new v(t,Ot,0)]))}return i}const pl=[.192,.357,.52,.77],Gx="#2b2118";function Vx(n){return 1-.14*(ul(.2,.3,n)*(1-ul(.7,.8,n)))}function Wx(n,t,e){const i=e?vi(e,"\u03A9"):void 0,s=i!==void 0&&i>0?gd(i):void 0,r=s?[s.digit1,s.digit2,s.multiplier,s.tolerance]:pl.map(()=>Gx);return xa(n,t,{length:6.2,radius:1.2,shape:Vx,material:n.standard("resistor-body",{color:"#d6bd94",roughness:.6}),bands:pl.map((o,a)=>({at:o,width:.08,color:r[a]}))})}function kx(n,t){return xa(n,t,{length:4.4,radius:1.1,shape:()=>1,material:n.standard("diode-body",{color:"#2b2f34",roughness:.35}),bands:[{at:.84,width:.12,color:"#cfd4da"}]})}const Xx=[.21,.4,.59,.78];function Yx(n,t){return xa(n,t,{length:6.6,radius:1.45,shape:e=>.84+.16*Math.max(...Xx.map(i=>Math.max(0,1-Math.abs(e-i)/.085))),material:n.standard("inductor-body",{color:"#3f3a34",roughness:.45})})}function Ir(n,t,e,i,s=0){const r=new at,o=t/2,a=Math.min(o,e),c=Math.min(.8,i);for(const[l,h]of[[0,o-a],[t,o+a]]){const d=[new v(l,Ot,0),new v(l,c,0),new v(h,i,0)];s>0&&d.push(new v(h,i+s,0)),r.add(n.lead(d))}return r}function qx(n,t,e){var h;const i=new at,s=Aa.diameter/2,r=Aa.thickness/2,o=2.2+s,a=new dt(new ln(1,32,20),n.standard("ceramic-body",{color:"#d99a4e",roughness:.62}));a.scale.set(s,s*.94,r),a.position.set(t/2,o,0),a.castShadow=!0,i.add(a),i.add(Ir(n,t,1.25,o-s*.7));const c=e?vi(e,"F"):void 0,l=c!==void 0&&c>0&&(h=_d(c))!=null?h:e;if(l)for(const d of[1,-1]){const f=Ze(l,2.8,1.5,"#3a2410");f.position.set(t/2,o,d*(r+.005)),d<0&&(f.rotation.y=Math.PI),i.add(f)}return i}function Zx(n,t,e,i){const s=new at,r=e.diameter/2,o=e.height,a=.5,c=t/2,l=[new J(0,0),new J(r-.35,0),new J(r,.3),new J(r,o-1.5),new J(r-.22,o-1.15),new J(r,o-.8),new J(r,o-.3),new J(r-.3,o),new J(0,o)],h=n.standard("electrolytic-sleeve",{color:"#34618f",roughness:.32}),d=new dt(new jn(l,40),h);d.position.set(c,a,0),d.castShadow=!0,s.add(d);const f=In(256,256,(M,w,b)=>{M.fillStyle="#c3c9d1",M.fillRect(0,0,w,b),M.strokeStyle="#6b737d",M.lineWidth=7,M.lineCap="round",M.beginPath();for(const T of[-90,30,150]){const L=T*Math.PI/180;M.moveTo(w/2,b/2),M.lineTo(w/2+Math.cos(L)*w*.36,b/2+Math.sin(L)*b*.36)}M.stroke()}),u=new dt(new we(r-.3,r-.3,.02,40),[n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35}),new Ne({map:f,metalness:.8,roughness:.35}),n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35})]);u.position.set(c,a+o+.005,0),s.add(u);const g=o-2,_=In(64,512,(M,w,b)=>{M.fillStyle="#dfe6ee",M.fillRect(0,0,w,b),M.fillStyle="#34618f";for(let T=b*.12;T<b*.95;T+=b*.16)M.fillRect(w*.28,T,w*.44,b*.022)}),m=1.1,p=new dt(new we(r+.03,r+.03,g,12,1,!0,Math.PI*1.5-m/2,m),new Ne({map:_,roughness:.32,side:Me}));p.position.set(c,a+.4+g/2,0),s.add(p);const y=i?vi(i,"F"):void 0,x=y!==void 0?wr(y,"F"):i;if(x){const M=g/5/r,w=In(128,640,(T,L,S)=>{T.translate(L/2,S/2),T.rotate(-Math.PI/2),T.fillStyle="#e8eef5",T.textAlign="center",T.textBaseline="middle",T.font=`600 ${L*.62}px Inter, Arial, sans-serif`,T.fillText(x,0,0,S*.9)}),b=new dt(new we(r+.03,r+.03,g,12,1,!0,-M/2,M),new Ne({map:w,transparent:!0,roughness:.32,depthWrite:!1}));b.position.copy(p.position),s.add(b)}return s.add(Ir(n,t,e.leadPitch/2,a+.2)),s}function ml(n,t,e,i=5){var T;const s=new at,r=t/2,o=i/5,a=2.5*o,c=Md(i)/2,l=2.2,h=1*o,d=5.1*o,f=-2.5*o,u=Math.sqrt(c*c-f*f),g=Math.atan2(-u,f),_=new qe;_.moveTo(f,-u),_.absarc(0,0,c,g,-g,!1),_.lineTo(f,-u);const m=new He(_,{depth:h,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=[new J(a,0),new J(a,d)];for(let L=1;L<=10;L++){const S=L/10*Math.PI/2;p.push(new J(Math.cos(S)*a,d+Math.sin(S)*a))}let y;if(e==="rgb"){const L=In(96,8,(S,A,D)=>{["#ef4444","#22c55e","#3b82f6"].forEach((z,G)=>{S.fillStyle=z,S.fillRect(G*A/3,0,A/3,D)})});y=new cr({map:L,emissiveMap:L,emissive:"#ffffff",emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.85})}else if(e){const L=(T=Gl(e))!=null?T:e;y=new cr({color:L,emissive:L,emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.8})}else y=new cr({color:"#eef3f8",roughness:.08,clearcoat:1,transparent:!0,opacity:.45});const x=new dt(m,y);x.position.set(r,l,0);const M=new dt(new jn(p,40),y);M.position.set(r,l+h,0);for(const L of[x,M])L.castShadow=!0,s.add(L);s.add(Ir(n,t,1.27,l,3.4*o));const w=Math.min(r,1.27),b=n.standard("led-frame",{color:"#bfc5cc",metalness:1,roughness:.3});return s.add(n.box(1.5*o,1.1*o,.4,b,new v(r-w+.35*o,l+4*o,0))),s.add(n.box(.6*o,.6*o,.4,b,new v(r+w-.1,l+3.8*o,0))),s}const Kx=.06,$x={resistor:"#25292f",capacitor:"#b88a55",led:"#eef0ea",diode:"#2b2f34",plain:"#3a4046"};function jx(n,t,e,i,s){var _,m,p;const r=xd[e.smd],o=e.led?"led":e.symbol==="resistor"?"resistor":e.symbol==="capacitor"?"capacitor":(_=e.leadLabels)!=null&&_.includes("K")?"diode":"plain",a=new at,c=t/2,l=r.length-2*r.terminal,h=((m=e.leadLabels)==null?void 0:m[0])==="K"?-1:1,d=o==="capacitor"?1:o==="led"?.75:r.height,f=n.standard(`smd-body:${o}`,{color:$x[o],roughness:o==="capacitor"?.7:.45});if(r.shape==="sod"){const x=r.terminal+.5;for(const w of[-1,1])a.add(n.box(x,.15,r.terminalWidth,n.leadMaterial,new v(c+w*(r.length/2-x/2),.15/2,0)));a.add(n.box(l,d-.1,r.width,f,new v(c,.1+(d-.1)/2,0)));const M=n.standard("smd-band",{color:"#cfd4da",roughness:.5});a.add(n.box(.35,.02,r.width*.98,M,new v(c+h*(l/2-.45),d+.01,0)))}else{a.add(n.box(l,d,r.width,f,new v(c,d/2,0)));for(const y of[-1,1])a.add(n.box(r.terminal,d+.03,r.width+.03,n.leadMaterial,new v(c+y*(r.length/2-r.terminal/2),(d+.03)/2,0)))}if(o==="resistor"){const y=i?vi(i,"\u03A9"):void 0,x=y!==void 0?vd(y):void 0;if(x){const M=Ze(x,l*.9,r.width*.75,"#eef2f6");M.rotation.x=-Math.PI/2,M.position.set(c,d+.005,0),a.add(M)}}else if(o==="led"){const y=s&&s!=="rgb"?(p=Gl(s))!=null?p:s:void 0,x=new v(l*.55,.12,r.width*.7);if(s==="rgb")["#ef4444","#22c55e","#3b82f6"].forEach((w,b)=>{const T=n.standard(`smd-lens:${w}`,{color:w,emissive:w,emissiveIntensity:.35,roughness:.2});a.add(n.box(x.x/3,x.y,x.z,T,new v(c+(b-1)*x.x/3,d+x.y/2,0)))});else{const w=n.standard(`smd-lens:${y!=null?y:"clear"}`,y?{color:y,emissive:y,emissiveIntensity:.35,roughness:.2,transparent:!0,opacity:.9}:{color:"#f4f6f8",roughness:.15,transparent:!0,opacity:.75});a.add(n.box(x.x,x.y,x.z,w,new v(c,d+x.y/2,0)))}const M=n.standard("smd-cathode-mark",{color:"#22c55e",roughness:.5});a.add(n.box(.2,.02,r.width*.8,M,new v(c+h*(l/2-.25),d+.01,0)))}const u=new at;u.add(a),u.rotation.x=Math.PI,u.position.y=ye-Kx;const g=new at;return g.add(u),g}function Jx(n,t){const e=new at;return e.add(n.box(Math.max(2,t*.6),2,2,n.blackPlasticMaterial,new v(t/2,1.5,0))),e.add(Ir(n,t,Math.max(1,t*.3),.5)),e}function Qx(n,t){const{frame:e}=n,i=e.point(t.startX,t.startY),s=e.point(t.endX,t.endY),r=i.distanceTo(s);if(r<.01)return null;n.solder(t.startX,t.startY),n.solder(t.endX,t.endY);let o;const a=md(t.definitionId),c=a==null?void 0:a.can;if(a!=null&&a.smd)o=jx(n,r,a,t.value,t.color);else if(c)o=Zx(n,r,c,t.value);else switch(t.definitionId){case"resistor":o=Wx(n,r,t.value);break;case"zener-diode":case"schottky-diode":case"diode":o=kx(n,r);break;case"inductor":o=Yx(n,r);break;case"ceramic-capacitor":o=qx(n,r,t.value);break;case"led":o=ml(n,r,t.color);break;case"led-3mm":o=ml(n,r,t.color,3);break;default:o=Jx(n,r)}return o.position.copy(i),o.rotation.y=-Math.atan2(s.z-i.z,s.x-i.x),o}function tv(n,t){const e=new at,i=zt(t),s=5,r=2.5,o=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(i.width,s,i.depth,n.blackPlasticMaterial,new v(i.centerX,s/2,i.centerZ)));const a=(c,l,h,d=n.blackPlasticMaterial)=>{const f=yt(c,l,d,new v(h,r,i.centerZ));return f.rotation.z=Math.PI/2,f};return e.add(a(3,1,i.right+.5)),e.add(a(1.8,.1,i.right+1.01,o)),ie(e,n,t.pinOffsets,.6,.8,.4),e}function ev(n,t){const e=new at,[i,s]=t.pinOffsets.map(({dx:D,dy:z})=>({x:D*q,z:z*q})),r=(i.z+s.z)/2,o=.4,a=17.5,c=26.5,l=48.5,h=1.4,d=o+a,f=o+a/2,u=i.x-1.4*q,g=u-8,_=g,m=_-l,p=(m+_)/2,y=n.standard("battery-9v-jacket",{color:"#1f2a3a",roughness:.45}),x=n.standard("battery-9v-stripe",{color:"#e8a33a",roughness:.45}),M=n.standard("battery-9v-metal",{color:"#b9c1ca",metalness:.95,roughness:.3}),w=(D,z=f,G=r)=>new v(D,z,G);e.add(n.box(l-2*h,a,c,y,w(p)));for(const D of[m+h/2,_-h/2])e.add(n.box(h,a-.3,c-.3,M,w(D)));for(const D of[-1,1])e.add(n.box(l-2*h,.12,.8,x,w(p,d+.06,r+D*(c/2-2.5))));Ee(e,"9V",18,11,w(p-1.5,d+.02),"#f1f5f9"),Ee(e,"+",3,3,w(_-4.2,d+.02,i.z),"#f1f5f9"),Ee(e,"\u2212",3,3,w(_-4.2,d+.02,s.z),"#f1f5f9"),e.add(n.box(u-g,14,24,n.blackPlasticMaterial,w((g+u)/2)));const b=n.standard("battery-snap-red",{color:"#d63a32",roughness:.5}),T=n.standard("battery-snap-black",{color:"#232529",roughness:.5}),L=.65,S=2.4,A=1;for(const[D,z]of[[i,b],[s,T]]){const G=[w(u-.5,f,D.z),w(D.x-S,f,D.z)];for(let C=1;C<=6;C++){const N=C/6*Math.PI/2;G.push(w(D.x-S+S*Math.sin(N),f-S+S*Math.cos(N),D.z))}G.push(w(D.x,A,D.z)),e.add(n.bentWire(G,L,z)),e.add(n.lead([w(D.x,A+.5,D.z),w(D.x,Ot,D.z)]))}return e}function gl(n,t){const e=new at,i=m=>new v(0,m,0),s=n.standard("post-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),r=n.standard(`post-plastic:${t}`,{color:t,roughness:.45}),o=n.standard(`post-knurl:${t}`,{color:t,roughness:.5,flatShading:!0}),a=n.standard("post-hole",{color:"#0c0e11",roughness:.9}),c=1.2;e.add(n.box(2.4,c-Ot,.5,n.leadMaterial,i((c+Ot)/2))),e.add(yt(3.2,.5,s,i(c+.25))),e.add(yt(2,3.2,s,i(c+.5+1.6)));const l=new dt(new we(6.3,6.3,2.6,6),s);l.rotation.y=Math.PI/6,l.position.copy(i(c+.5+1.3)),l.castShadow=!0,e.add(l);const h=c+3.1,d=5,f=11;e.add(yt(4.5,d,r,i(h+d/2)));const u=h+d,g=new dt(new we(5.5,5.5,f,24),o);g.position.copy(i(u+f/2)),g.castShadow=!0,e.add(g);const _=u+f;return e.add(yt(4.4,.4,r,i(_+.2))),e.add(yt(2.45,.2,s,i(_+.5))),e.add(yt(1.9,.3,a,i(_+.55))),e}function nv(n,t,e){const i=new at,s=u=>new v(0,u,0),r=n.standard("spacer-brass",{color:"#efb64d",metalness:.72,roughness:.32}),o=n.standard("spacer-nut",{color:"#c5ccd3",metalness:.8,roughness:.36}),a=n.standard("spacer-bore",{color:"#36200e",roughness:.9}),c=new qe;for(let u=0;u<6;u++){const g=u*Math.PI/3,_=(e-.14)*Math.cos(g),m=(e-.14)*Math.sin(g);u===0?c.moveTo(_,m):c.lineTo(_,m)}c.closePath();const l=new gi;l.absarc(0,0,1.5,0,Math.PI*2,!0),c.holes.push(l);const h=new dt(new He(c,{depth:t-.24,bevelThickness:.12,bevelSize:.12,bevelSegments:1}),r);h.rotation.x=-Math.PI/2,h.position.y=.12,h.castShadow=!0,i.add(h);const d=[];for(let u=0;u<=14;u++)d.push(new J(u%2?1.24:1.39,t-.15-u*.25));i.add(new dt(new jn(d,24),a)),i.add(yt(1.4,.2,a,s(t-3.7)));const f=new dt(new we(e,e,2.4,6),o);f.rotation.y=Math.PI/6,f.position.y=ye-1.2,f.castShadow=!0,i.add(f),i.add(yt(1.25,6,r,s(-3)));for(let u=-5.8;u<ye-2.4;u+=.5)i.add(yt(1.5,.24,r,s(u)));return i}const Mr="#1c1f23",pi="#c7ced6",Dr="#2a5fbf",tn="#d9b45b",iv="#b98a5f",Oh="#0c1116",Ke="#40464e",jt=(n,t,e,i,s,r,o=0)=>({kind:"box",x:n,z:t,w:e,d:i,h:s,color:r,on:o}),ee=(n,t,e,i,s,r=0)=>({kind:"box",x:n,z:t,w:e,d:i,h:s,color:pi,metal:!0,on:r}),Zt=(n,t,e,i,s=1,r=0)=>jt(n,t,e,i,s,Mr,r),ve=(n,t,e,i,s,r=!1,o=0)=>({kind:"can",x:n,z:t,r:e,h:i,color:s,metal:r,on:o}),Qt=(n,t,e,i,s,r=0,o)=>({kind:"text",x:n,z:t,w:e,d:i,text:s,on:r,color:o}),Le=(...n)=>n.map(([t,e])=>jt(t,e,1.6,.8,.5,iv)),Qe=(n,...t)=>t.flatMap(([e,i])=>[ve(e,i,n+.35,.03,tn,!0),ve(e,i,n,.04,Oh)]),_l=(n,t)=>[jt(n,t,9.5,4.8,5,Dr),ve(n-3.4,t,.95,.3,tn,!0,5),jt(n-3.4,t,1.5,.28,.32,Ke,5)],sv=(n,t)=>[jt(n,t,3.6,3.6,1.8,Dr),ve(n,t,1.05,.25,tn,!0,1.8),jt(n,t,1.6,.28,.27,Ke,1.8)],xl=(n,t)=>[ve(n,t,1.6,1.1,Dr),ve(n,t,.95,.15,tn,!0,1.1),jt(n,t,1.5,.26,.17,Ke,1.1)],yo=(n,t,e,i)=>[jt(n,t,e,e,i,"#2b2e33"),ve(n,t,e*.4,.06,"#b6793d",!0,i),ve(n,t,e*.24,.1,"#3b3f45",!1,i)],So=(n,t,e,i)=>[ve(n,t,e,i,"#1d2733"),ve(n,t,e*.88,.05,pi,!0,i),jt(n,t,e*1.5,.18,.07,"#6c7681",i),jt(n,t,.18,e*1.5,.07,"#6c7681",i)],rv=(n,t,e,i,s,r)=>[jt(n,t,e*i,s,r,"#218454"),...Array.from({length:e},(o,a)=>{const c=n+(a-(e-1)/2)*i;return[ve(c,t-.8,i*.34,.08,"#0b261b",!1,r),ve(c,t-.8,i*.27,.14,pi,!0,r),jt(c,t-.8,i*.42,.34,.16,Ke,r)]}).flat()];function bo(n,t,e,i,s,r=!1,o=0){const c=[],l=r?i:e,h=r?e:i;for(let d=0;d<s;d++){const f=-l/2+d*l/(s-1);if(c.push(r?jt(n,t+f,h,.55,.05,tn,o):jt(n+f,t,.55,h,.05,tn,o)),d===s-1)continue;const u=(d%2===0?1:-1)*(h-.55)/2,g=l/(s-1),_=f+g/2;c.push(r?jt(n+u,t+_,.55,g+.55,.05,tn,o):jt(n+_,t+u,g+.55,.55,.05,tn,o))}return c}const ov=(n,t,e)=>{n.fillStyle="#05101a",n.fillRect(0,0,t,e),n.fillStyle="#f6d24b",n.fillRect(t*.06,e*.08,t*.6,e*.1),n.fillStyle="#58c8ee",[[.06,.8],[.06,.66],[.06,.74],[.06,.5]].forEach(([i,s],r)=>n.fillRect(t*i,e*(.32+r*.16),t*s,e*.07))},av=(n,t,e)=>{n.fillStyle="#2146b0",n.fillRect(0,0,t,e);const i=16,s=2,r=t*.052,o=e*.38,a=(t-i*r)/(i+1),c=(e-s*o)/(s+1),l=["PERFBOARD","DESIGNER"];n.textAlign="center",n.textBaseline="middle",n.font=`600 ${o*.82}px monospace`;for(let h=0;h<s;h++)for(let d=0;d<i;d++){const f=a+d*(r+a),u=c+h*(o+c);n.fillStyle="#3a5fd0",n.fillRect(f,u,r,o);const g=l[h][d];g&&(n.fillStyle="#f4f7ff",n.fillText(g,f+r/2,u+o/2))}},vl=()=>[...Qe(1.1,[-11.6,-11.8],[11.6,-11.8],[-11.6,11.8],[11.6,11.8]),jt(0,1.4,26.6,19.5,1,"#080b0f"),{kind:"screen",x:0,z:.4,w:21.8,d:11,paint:ov,on:1},jt(0,12.6,7,2.2,.15,"#c98a33")];function cv(){return[ee(0,-1.3,16.1,25.4,.4,13.21),ee(0,-1.3,16.1,25.4,.4),ee(0,3.6,15.6,15.6,12.81,.4),Zt(0,-4.4,15.6,.4,12.81,.4),Zt(0,-9.3,15.6,9.4,2,.4),...[-1,1].flatMap(n=>[ee(n*7.925,-1.3,.25,25.4,12.81,.4),...[3,8.5].flatMap(t=>[jt(n*8.075,-9.5,.05,7.5,2.2,Ke,t),ee(n*8.18,-10,.16,6.6,1.5,t+.35)]),Zt(n*7,-9.25,1.6,9.3,10.81,2.4),Zt(n*4.3,-9.25,3.8,9.3,2.4,10.81),jt(n*5.8,-13.95,3,.1,1.5,n>0?"#65bc71":"#efb344",11.45),jt(n*4.4,-10.7,3.8,5,.02,Ke,13.61),ee(n*4.4,-11,3,4.6,.03,13.63)]),...Array.from({length:8},(n,t)=>jt((t-3.5)*1.02,-8,.44,6.8,.7,tn,2.4)),Qt(0,-2.6,11,3,"HanRun",13.61,Ke),Qt(0,0,10,1.9,"HR961160C",13.61,Ke)]}const lv=(n,t,e)=>{n.scale(t/316,e/278),n.fillStyle="#f5f4ed",n.fillRect(0,0,316,278),n.fillStyle="#c63849",n.fillRect(0,0,316,12),n.fillRect(0,0,99,73),n.fillStyle="#ffffff",n.font="bold 28px Arial",n.fillText("SIM",22,53),n.fillStyle=Mr,n.font="bold 36px Arial",n.fillText("SIM800L",128,55),n.fillStyle=Ke,n.fillText("CE",48,173),n.fillRect(19,96,268,7),n.fillRect(19,112,147,7),n.fillRect(19,218,119,7),n.fillRect(19,234,90,7),n.lineWidth=10,n.strokeStyle=Ke,n.stroke(new Path2D("M184 132h32v32h-32Z M255 132h32v32h-32Z M184 204h32v32h-32Z M233 127v49h-50 M280 181h-26v23h-20v36h23v-17h26v17 M217 188h17"))},Hi=-hr,hv={"w5500-lite":3,"microsd-mini":2},Fh={"oled-ssd1306-i2c":vl(),"oled-ssd1306-spi":vl(),"lcd-1602":[...Qe(1.5,[-37.5,-15.5],[37.5,-15.5],[-37.5,15.5],[37.5,15.5]),{kind:"box",x:0,z:1,w:71,d:26,h:6.5,color:"#3a4048",metal:!0},{kind:"screen",x:0,z:1,w:64.5,d:14,paint:av,on:6.5}],"mpu6050-gy521":[...Qe(1.2,[-8.4,-5.9],[8.4,-5.9]),Zt(0,-1.4,4,4,.9),Zt(5.4,1.9,3,1.6,1.1),...Le([-5.2,-3.2],[-5.2,-1],[5.2,-3.2],[5.2,-1]),Qt(-1.5,3.3,11,2.2,"GY-521")],"bme280-i2c":[...Qe(1,[-3.9,-6],[3.9,-6]),ee(0,-3,2.5,2.5,.9),Zt(0,.9,2.8,1.4,.9),...Le([-3.7,.9],[3.7,.9]),Qt(0,3.4,9,1.9,"BME280")],"bmp280-6pin":[...Qe(1,[-6,-4.4],[6,-4.4]),ee(0,-3,2,2,.8),...Le([-3.6,-1],[3.6,-1]),Qt(0,1.3,10,2,"BMP280")],"ads1115-module":[...Qe(1.2,[-12.2,-7.2],[12.2,-7.2]),Zt(0,-3,3.6,2,1),...Le([-6.5,.4],[-4.4,.4],[4.4,.4],[6.5,.4]),Qt(0,3.6,14,2.6,"ADS1115")],"esp-01":[...bo(-1.9,-8.9,7.6,4.8,5,!0),Zt(0,-1.6,4.6,4.6,.9),Qt(0,-1.6,4,1.4,"8266",.9,"#c8d0d8"),Zt(1,4,3.2,1.6,1.2),ee(-4.8,-1.9,1.8,2.6,.9)],nrf24l01:[...bo(10.9,0,4.8,12.4,6),Zt(.2,-2,3.6,3.6,.9),ee(-.5,3.9,8.6,3,2.3),Qt(-.5,3.9,7,1.7,"16.000",2.3,Ke),...Le([5.4,-5],[5.4,-3.4],[5.4,-.5],[-4.8,-5],[-4.8,-3.4])],"hc-05":[jt(0,-6.1,12.7,24,.9,"#2d7d58"),...bo(0,-14.8,9.6,3.6,7,!1,.9),Zt(0,-7.2,5.6,5.6,.8,.9),Zt(0,-.2,4.6,2.2,.8,.9),Qt(0,9.2,9,2.4,"HC-05"),Zt(-3.8,12.9,2.4,1.5,1),ee(3.8,12.9,2.8,2.4,1.2)],"gps-neo6m":[...Qe(1.5,[-10.6,-15.6],[10.6,-15.6],[-10.6,13.2],[10.6,13.2]),ee(0,-5.4,12.6,12.2,2.4),Qt(0,-5.4,9,2.2,"NEO-6M",2.4,Ke),ee(-3,4.7,5,3.2,1.6),jt(5.9,4.4,2.6,2.6,.5,tn),ve(5.9,4.4,.8,.8,pi,!0,.5),Qt(0,12.3,7,2.2,"GPS")],"sim800l-evb":[...Qe(2,[-16.55,-10.55],[16.55,-10.55],[-16.55,10.55]),ee(-1.6,4,17.5,15.6,2.4),{kind:"screen",x:-1.6,z:4,w:16,d:14,paint:lv,on:2.4},Qt(-1.7,-6.7,17,2.7,"SIM800L EVB"),ee(-6.5,-10.8,3.3,3.1,.5),ve(-6.5,-10.8,1.3,1.1,tn,!0,.5),ve(-6.5,-10.8,.7,.1,"#f9efd6",!1,1.6),jt(-2.2,-11,2.5,1.3,.6,"#f3cf83"),jt(1.6,-11,2.5,1.3,.6,"#a2e3be"),Zt(8,-9.7,3,4.6,1.8),Zt(11.8,-9.7,3,4.6,1.8),Zt(10.6,-.3,3.2,3.2),Zt(-13.7,1.6,4.3,7.8,3.5),Qt(-13.7,1.6,3.9,1.6,"1000",3.5),...Le([-12.3,-6],[-12.3,-4.2],[9,-4.3],[12,-4.3],[9,2.7],[12,2.7],[12,5],[12,7]),Zt(-2.5,-5,15,16,1.4,Hi-1.4),ee(-2.5,-5,15.6,16,.3,Hi-1.7),...[-10,5].map(n=>ee(n,-5,.6,16,1.4,Hi-1.4)),...[-10,-3].flatMap(n=>[-7.5,-5,-2.5].map(t=>ve(t,n,.7,.05,Oh,!1,Hi-1.75)))],"w5500-lite":[...cv(),Qt(0,12.8,13,1.9,"W5500 Lite"),{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:Mr,turn:Math.PI/4,on:Hi-1.2},ee(-6.1,3.3,2.5,3.2,.9,Hi-.9)],"ds3231-module":[...Qe(1.5,[-9,-17],[9,-17]),ve(0,-8.2,7.8,3.2,"#b7bec6",!0),ve(0,-8.2,6,.06,"#dbe0e5",!0,3.2),Qt(0,-8.2,8,2.4,"CR2032",3.28,Ke),Zt(-1,4.7,8.2,5.4,1.9),Qt(-1,4.7,7,1.8,"DS3231",1.9,"#c8d0d8"),Zt(6.6,3.9,3,2.2,1.2),...Le([-7.4,10],[-5.3,10],[5.3,10],[7.4,10]),Qt(0,13.2,7,2.2,"RTC")],"microsd-module":[...Qe(1.3,[-10.3,-19.3],[10.3,-19.3],[-10.3,13.2],[10.3,13.2]),ee(0,-11.6,15.2,17.2,1.8),jt(0,-12.6,11.2,10.6,.06,"#20242a",1.8),Qt(0,-12.6,8.5,2.4,"microSD",1.87),jt(0,-4.6,13.2,2.6,.06,"#8b949e",1.8),Zt(-3,3.9,4.6,2.8,1.2),Zt(4.6,3.9,3,1.8,1.1),...Le([-3,8.4],[1.5,8.4],[5,8.4]),Qt(0,12.8,12,2.6,"SD CARD")],"microsd-mini":[...Qe(1,[-7.15,4.8],[7.15,4.8]),Zt(0,-3.8,12.2,11.8,1.4),ee(0,-3.9,13,12.2,.3,1.4),...[-1,1].map(n=>ee(n*6.3,-3.9,.4,12.2,1.4)),Zt(-2.2,-6.4,6,2.3,.05,1.7),jt(-2.4,-6.4,5.6,.35,.07,tn,1.75),Qt(0,-1.8,9,2.5,"microSD",1.7,Ke),...Array.from({length:8},(n,t)=>ee(-4.2+t*1.12,2.4,.45,2.4,.3)),...[-4.2,-1.45,1.3,4.05].flatMap(n=>[ee(n,4.9,1.8,.8,.4),Zt(n,4.9,1.1,.8,.12,.4)])],"lm2596-module":[...So(-16,0,3.8,7.5),...So(16,0,3.8,7.5),...yo(-5.7,-3.1,8.6,4),Zt(5.4,-2.7,6.6,4.4,1.8),ee(5.4,-6,4.4,1.4,.45),Qt(5.4,-2.7,5.6,1.6,"LM2596",1.8,"#c8d0d8"),..._l(-3,6),Zt(9.2,5.6,3,2.4,1.4)],"mp1584-module":[...yo(4.3,-.5,6.3,3),Zt(-3.4,-2.7,3.6,2.4,1),Qt(-3.4,-2.7,3.2,1,"1584",1,"#c8d0d8"),...sv(-5,3),...Le([-.2,3],[-.2,4.6])],"mt3608-module":[...yo(-6.8,0,6.3,3),Zt(1.2,-3,2.8,1.8,1),Qt(1.2,-3,2.5,.8,"3608",1,"#c8d0d8"),..._l(6,2.6),...Le([-1,1.6],[-1,3.4],[10.5,-3.8],[10.5,-2.2])],"tp4056-module":[ee(-10,0,5.6,7.4,2.8),jt(-12.85,0,.12,5.4,1.4,"#20242a",.7),Zt(-.7,0,4.4,3.2,1.4),Qt(-.7,0,3.8,1.1,"TP4056",1.4,"#c8d0d8"),jt(-.7,-5.4,1.2,.8,.5,"#ef4444"),jt(1.5,-5.4,1.2,.8,.5,"#3b82f6"),Zt(6.4,-2.3,2.8,1.8,1),Zt(6.4,2.3,2.3,2.3,1),...Le([-2.8,5.4],[-.7,5.4],[1.4,5.4])],a4988:[Zt(0,-2,5,5,.9),Qt(0,-2,4.4,1.3,"A4988",.9,"#c8d0d8"),...xl(0,6.3),...Le([-2.7,-7.1],[0,-7.1],[2.7,-7.1])],drv8825:[Zt(0,2,5,5,.9),Qt(0,2,4.4,1,"DRV8825",.9,"#c8d0d8"),...xl(0,-6.3),...Le([-2.7,7.1],[0,7.1],[2.7,7.1])],"relay-module":[jt(0,-4.2,15.2,19,15.5,Dr),Qt(0,-6.4,12,2.6,"SONGLE",15.5),Qt(0,-2.6,12.5,2.2,"SRD-05VDC",15.5),...rv(0,-20.4,3,6.35,7.6,10),Zt(-4,10.7,2.6,1.7,1),ee(2,10,3,2,1.2),ve(7,10.6,.65,.7,"#ef4444"),...Le([-4.5,14.6],[-1,14.6],[3,14.6]),Qt(0,18.7,10,2.8,"RELAY")],"dfplayer-mini":[ee(0,-5.4,12.7,10.2,1.8),jt(0,-6.2,9.6,6.6,.06,"#20242a",1.8),Qt(0,-6.2,5,2.4,"TF",1.87),Zt(0,4.4,4.9,3.2,1.2),...Le([-4.6,8.5],[-1.5,8.5],[1.5,8.5],[4.6,8.5])],"arduino-pro-mini":[{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:Mr,turn:Math.PI/4},Qt(0,0,4,1.4,"328P",1.2,"#c8d0d8"),ee(0,-10.5,4,2.8,1.3),ve(0,-10.5,.85,.4,"#2a2f36",!1,1.3),ee(0,10.8,3.4,1.8,.9),...Le([-2,13.3],[0,13.3],[2,13.3]),...Array.from({length:6},(n,t)=>ve((t-2.5)*q,-15.2,.6,.03,tn,!0)),Qt(0,6.6,8,1.9,"PRO MINI")],"micro-usb-breakout":[ee(0,-4.7,6.9,5.3,2.7),jt(0,-7.4,5.2,.12,1.3,"#20242a",.7),...Qe(1.3,[-5.9,.1],[5.9,.1]),Qt(0,2,6,2.2,"USB")],"pir-hc-sr501":[...Qe(1,[-14,0],[14,0]),jt(0,0,24.2,24.2,3,"#ecece5"),{kind:"dome",x:0,z:0,r:11.5,h:11,color:"#f8f8f3",on:3}],"usb-c-power-breakout":[{kind:"pill",x:0,z:-2.49,w:8.94,d:7.32,h:3.26,color:pi,metal:!0},{kind:"pill",x:0,z:-6.2,w:7,d:.14,h:2.1,color:"#20242a",on:.58},...Le([-3.63,2.03],[3.63,2.03])],"pam8403-module":[Zt(-.8,-6.6,7.9,4.6,1.6),Qt(-.8,-6.6,6.6,1.6,"PAM8403",1.6,"#c8d0d8"),...So(-3.4,1.4,3,5.4),...Le([5.6,-10],[5.6,-7.6],[5.6,-4.4],[4.6,1.2],[4.6,3]),jt(-1.4,9.3,12.4,9.4,9,"#1c8a78"),ee(6.1,9.3,2.6,9.4,9),{kind:"rod",x:7.4,z:9.3,r:3.4,length:3.4,color:pi,metal:!0,on:4.5},{kind:"rod",x:10.8,z:9.3,r:3,length:11,color:"#dfe3e8",metal:!0,on:4.5}]};function dv(n){return n in Fh}function uv(n,t,e,i,s=!1){var h,d,f;const{group:r,pcb:o}=Dh(n,e,"",i,hv[t],s?yd(e):void 0),a=zt(e),c=(u,g,_)=>new v(a.centerX+u,Lr+g,a.centerZ+_),l=(u,g=!1)=>n.standard(`breakout:${u}:${g}`,g?{color:u,metalness:1,roughness:.3}:{color:u,roughness:.55});for(const u of(h=Fh[t])!=null?h:[]){const g=(d=u.on)!=null?d:0;if(u.kind==="box"){const _=n.box(u.w,u.h,u.d,l(u.color,u.metal),c(u.x,g+u.h/2,u.z));u.turn&&(_.rotation.y=u.turn),o.add(_)}else if(u.kind==="can")o.add(yt(u.r,u.h,l(u.color,u.metal),c(u.x,g+u.h/2,u.z)));else if(u.kind==="screen"){const m=In(u.w*24,u.d*24,u.paint),p=new dt(new cn(u.w,u.d),new Ne({map:m,roughness:.3,emissive:"#ffffff",emissiveMap:m,emissiveIntensity:.25}));p.rotation.x=-Math.PI/2,p.position.copy(c(u.x,g+.02,u.z)),o.add(p)}else if(u.kind==="rod"){const _=yt(u.r,u.length,l(u.color,u.metal),c(u.x+u.length/2,g,u.z));_.rotation.z=Math.PI/2,o.add(_)}else if(u.kind==="dome"){const _=n.standard(`breakout-dome:${u.color}`,{color:u.color,roughness:.4,flatShading:!0}),m=new dt(new ln(u.r,16,6,0,Math.PI*2,0,Math.PI/2),_);m.scale.y=u.h/u.r,m.position.copy(c(u.x,g,u.z)),m.castShadow=!0,o.add(m)}else if(u.kind==="pill"){const _=l(u.color,u.metal),m=u.h/2,p=Math.max(0,u.w-u.h);o.add(n.box(p,u.h,u.d,_,c(u.x,g+m,u.z)));for(const y of[-1,1]){const x=yt(m,u.d,_,c(u.x+y*p/2,g+m,u.z));x.rotation.x=Math.PI/2,o.add(x)}}else Ee(o,u.text,u.w,u.d,c(u.x,g+.02,u.z),(f=u.color)!=null?f:"#eef3f8")}return r}function fv(n,t,e){var g;const i=new at,s=zt(t),r=20,o=1.6,a=2.5,c=.8,l=a+r/2,h=n.standard("sr04-pcb",{color:(g=t.bodyColor)!=null?g:"#1a4fa0",roughness:.45}),d=n.standard("sr04-can",{color:pi,metalness:1,roughness:.3}),f=n.standard("sr04-mesh",{color:"#30353c",roughness:.85});i.add(n.box(s.width,r,o,h,new v(s.centerX,l,c)));for(const _ of t.pinOffsets){const m=_.dx*q;ga(n,i,m,_.dy*q,e,a+1.5)}for(const _ of[-1,1]){const m=yt(8,12,d,new v(s.centerX+_*13,l,c+6.8));m.rotation.x=Math.PI/2,i.add(m);const p=yt(6.6,.1,f,new v(s.centerX+_*13,l,c+12.85));p.rotation.x=Math.PI/2,i.add(p)}i.add(n.box(8,3,1.8,d,new v(s.centerX,l+5.6,c+1.7)));const u=Ze("HC-SR04",9,2.4,"#eef3f8");return u.position.set(s.centerX,l,c+.82),i.add(u),i}function pv(n,t){const e=new at,i=zt(t),s=.5,r=3.2,o=s+r,a=n.standard("bridge-epoxy",{color:"#1b1d20",roughness:.62});e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),ie(e,n,t.pinOffsets,s+1,.5,.3);for(const{dx:c,dy:l}of t.pinOffsets){const h=c*2.54,d=h<i.centerX?i.left:i.right;e.add(n.box(Math.abs(h-d)+.3,.3,.8,n.leadMaterial,new v((h+d)/2,s+1,l*2.54)))}return Ee(e,"DF10M",i.width*.7,1.6,new v(i.centerX,o+.01,i.centerZ),"#aab3bd"),e}function mv(n,t){const e=new at,i=zt(t),s=Math.min(i.width,i.depth)/2,r=1.2,o=9.5,a=new qe;a.absarc(0,0,s,0,Math.PI*2,!1);const c=new gi;c.absarc(0,0,1.2,0,Math.PI*2,!0),a.holes.push(c);const l=new He(a,{depth:o,bevelEnabled:!1,curveSegments:32});l.rotateX(-Math.PI/2);const h=new dt(l,n.blackPlasticMaterial);return h.position.set(i.centerX,r,i.centerZ),h.castShadow=!0,e.add(h),e.add(yt(s-.2,.3,n.blackPlasticMaterial,new v(i.centerX,r+.15,i.centerZ))),Ee(e,"+",1.8,1.8,new v(i.centerX-s*.62,r+o+.01,i.centerZ)),t.pinOffsets.forEach((d,f)=>{const u=i.centerX+(f===0?-3.25:3.25);e.add(n.lead([new v(d.dx*q,Ot,d.dy*q),new v(d.dx*q,.2,d.dy*q),new v(u,r+.3,i.centerZ)]))}),e}function Ml(n,t,e){const i=new at,s=zt(t),r=1.2,o=e.diameter*.75,a=n.standard(`cell-wrap-${e.wrap}`,{color:e.wrap,roughness:.4}),c=n.standard("cell-metal",{color:"#c3c9d0",metalness:.95,roughness:.28});i.add(n.box(s.width,r,s.depth,n.blackPlasticMaterial,new v(s.centerX,r/2,s.centerZ)));for(const f of[-1,1])i.add(n.box(1.6,o,s.depth,n.blackPlasticMaterial,new v(s.centerX+f*(s.width/2-.8),r+o/2,s.centerZ))),i.add(n.box(s.width,o*.5,1,n.blackPlasticMaterial,new v(s.centerX,r+o*.25,s.centerZ+f*(s.depth/2-.5))));const l=e.plusTowardRight.length,h=s.depth/l,d=r+e.diameter/2+.3;return e.plusTowardRight.forEach((f,u)=>{const g=s.back+(u+.5)*h,_=yt(e.diameter/2,e.length-1.5,a,new v(s.centerX,d,g));_.rotation.z=Math.PI/2,i.add(_);const m=s.centerX+(f?1:-1)*(e.length/2-.75),p=yt(e.diameter*.2,1.5,c,new v(m,d,g));p.rotation.z=Math.PI/2,i.add(p)}),ie(i,n,t.pinOffsets,r*.5,.8,.4),i}function gv(n,t,e){const i=new at,s=zt(t),r=1,o=5.5,a=n.standard("resonator-orange",{color:"#d78736",roughness:.6});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=Ze(e||"4.00",s.width*.8,1.6,"#47321c");return c.position.set(s.centerX,r+o*.6,s.front+.01),i.add(c),t.pinOffsets.forEach((l,h)=>{i.add(n.lead([new v(l.dx*q,Ot,l.dy*q),new v(l.dx*q,.2,l.dy*q),new v(s.centerX+(h-1)*2.5,r+.2,s.centerZ)]))}),i}function _v(n,t){const e=new at,i=zt(t),s=2.2,r=3.2,o=i.centerX+.4,a=n.standard("coin-cell",{color:"#c3c9d0",metalness:.95,roughness:.28}),c=n.standard("coin-clip",{color:"#d8dde3",metalness:.9,roughness:.3});e.add(yt(Math.min(i.width,i.depth)/2,s,n.blackPlasticMaterial,new v(i.centerX,s/2,i.centerZ))),e.add(yt(10,r,a,new v(o,s+r/2,i.centerZ))),Ee(e,"CR2032 +",11,2.6,new v(o,s+r+.01,i.centerZ),"#5b6570");const h=t.pinOffsets[0].dx*q;return e.add(n.box(8,.4,4,c,new v(h+3.2,s+r+.25,i.centerZ))),e.add(n.box(.4,s+r,4,c,new v(h-.6,(s+r)/2,i.centerZ))),ie(e,n,t.pinOffsets,s*.5,.6,.4),e}function xv(n,t,e){const i=new at,s=zt(t),r=.8,o=3.5,a=n.standard("crystal-can",{color:"#c3c9d0",metalness:.95,roughness:.3}),c=(l,h,d,f)=>{const u=h/2,g=(l-h)/2,_=new qe;_.absarc(g,0,u,-Math.PI/2,Math.PI/2,!1),_.absarc(-g,0,u,Math.PI/2,Math.PI*1.5,!1),_.closePath();const m=new He(_,{depth:d,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=new dt(m,a);p.position.set(s.centerX,f,s.centerZ),p.castShadow=!0,i.add(p)};return c(s.width,s.depth,.45,r),c(s.width-.5,s.depth-.5,o-.35,r+.35),Ee(i,e||"HC-49US",s.width*.72,1.5,new v(s.centerX,r+o+.01,s.centerZ),"#424951"),t.pinOffsets.forEach((l,h)=>{i.add(n.lead([new v(l.dx*q,Ot,l.dy*q),new v(l.dx*q,.2,l.dy*q),new v(s.centerX+(h===0?-2.44:2.44),r+.2,s.centerZ)]))}),i}function vv(n,t){const e=Math.sqrt(n*n-t*t),i=Math.asin(t/n),s=new qe;return s.moveTo(-e,t),s.lineTo(e,t),s.absarc(0,0,n,i,-i,!0),s.lineTo(-e,-t),s.absarc(0,0,n,Math.PI+i,Math.PI-i,!0),s}function yl(n,t,e,i,s,r,o){const a=new dt(new He(vv(n,t),{depth:e,bevelEnabled:!1,curveSegments:16}),o);return a.rotation.y=Math.PI/2,a.position.set(i,s,r),a.castShadow=!0,a}function Mv(n,t){const e=new at,i=t.pinOffsets.map(({dx:M,dy:w})=>new v(M*q,0,w*q)),s=(i[0].z+i[i.length-1].z)/2,r=10.05,o=7.55,a=.3,c=a+o,l=i[0].x-.9*q,h=4.9,d=25.1-h,f=l-h,u=f-d,g=n.standard("motor-can",{color:"#b9c1ca",metalness:.9,roughness:.35}),_=n.standard("motor-cap",{color:"#e9e4d6",roughness:.6}),m=n.standard("motor-tab",{color:"#d9c27a",metalness:.9,roughness:.35}),p=n.standard("motor-vent",{color:"#3b3f45",roughness:.8}),y=n.standard("motor-shaft",{color:"#dfe3e8",metalness:.9,roughness:.25}),x=(M,w,b,T)=>{const L=yt(M,w,T,new v(b+w/2,c,s));return L.rotation.z=Math.PI/2,L};e.add(yl(r,o,d,u,c,s,g)),e.add(yl(r-.35,o-.3,h,f,c,s,_)),e.add(n.box(1.4,.1,4,p,new v(f+h*.55,c+o-.25,s))),e.add(x(3.075,1.7,u-1.7,g)),e.add(x(1,8,u-8,y));for(const M of i){const w=l-.5,b=M.x+.6;e.add(n.box(b-w,.4,2.2,m,new v((w+b)/2,c,M.z))),e.add(n.lead([new v(M.x,c+.2,M.z),new v(M.x,Ot,M.z)]))}return e}function yv(n,t){const e=new at,i=zt(t),s=10.7,r=6.5,o=3.5,a=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(i.width-o,s-.6,i.depth-.4,n.blackPlasticMaterial,new v(i.left+(i.width-o)/2,(s-.6)/2,i.centerZ))),e.add(n.box(o,s,i.depth,n.blackPlasticMaterial,new v(i.right-o/2,s/2,i.centerZ)));const c=(l,h,d,f=a)=>{const u=yt(l,h,f,new v(d,r,i.centerZ));return u.rotation.z=Math.PI/2,u};e.add(c(3.2,.1,i.right+.01)),e.add(c(1,1.2,i.right-.5,n.leadMaterial));for(const l of t.pinOffsets){const h=l.dx*q,d=l.dy*q,f=d>=i.back&&d<=i.front;e.add(n.lead(f?[new v(h,Ot,d),new v(h,.6,d)]:[new v(h,Ot,d),new v(h,3,d),new v(h,3,i.back+.3)]))}return e}function Sl(n,t,e,i,s){const r=new at,o=zt(t),a=1,c=n.standard(`dht-${e}`,{color:e,roughness:.6}),l=n.standard("dht-vent",{color:"#30353c",roughness:.8});r.add(n.box(o.width,i,o.depth,c,new v(o.centerX,a+i/2,o.centerZ)));const h=Math.max(3,Math.floor(o.width/2.4)),d=Math.max(3,Math.floor(i*.55/2.4));for(let u=0;u<h;u++)for(let g=0;g<d;g++){const _=o.left+(u+.5)*o.width/h,m=a+i*.92-(g+.5)*2.4;r.add(n.box(1.2,1.5,.06,l,new v(_,m,o.front+.02)))}const f=Ze(s,o.width*.7,1.8,"#4b5563");return f.position.set(o.centerX,a+i*.2,o.front+.01),r.add(f),ie(r,n,t.pinOffsets,a+.3,.5,.3),r}function Sv(n,t){const e=new at,i=zt(t),s=.5,r=4.5,o=s+r,a=n.standard("dip-switch-red",{color:"#b5282e",roughness:.5}),c=n.standard("dip-switch-actuator",{color:"#f5efe2",roughness:.55});return e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),[...new Set(t.pinOffsets.map(h=>h.dx))].sort((h,d)=>h-d).forEach((h,d)=>{const f=h*q;e.add(n.box(1.8,.08,3.1,n.blackPlasticMaterial,new v(f,o+.02,i.centerZ))),e.add(n.box(1.45,.75,1.25,c,new v(f,o+.4,i.centerZ+.7))),Ee(e,String(d+1),1.7,1.1,new v(f,o+.01,i.front-.9))}),Ee(e,"ON",Math.min(i.width-1,4),1.1,new v(i.centerX,o+.01,i.back+1)),ie(e,n,t.pinOffsets,s+.3),e}function bv(n,t){const e=new at,i=zt(t),s=9.55,r=7,o=.5,a=11,c=o+a/2,l=i.left+s,h=l+r,d=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3}),f=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),u=n.standard("pot-body",{color:"#2d3138",roughness:.55}),g=s*.45,_=s-g+1;e.add(n.box(_,a,i.depth,u,new v(i.left+_/2,c,i.centerZ))),e.add(n.box(g,a+.3,i.depth+.2,d,new v(l-g/2,c,i.centerZ)));const m=(p,y,x,M)=>{const w=yt(p,y,M,new v(x+y/2,c,i.centerZ));return w.rotation.z=Math.PI/2,w};return e.add(m(3.5,r,l,d)),e.add(m(3,i.right-h,h,f)),e.add(n.box(.5,6.1,.7,n.blackPlasticMaterial,new v(i.right-.1,c,i.centerZ))),ie(e,n,t.pinOffsets,o+.2,.9,.4),e}function wv(n,t){const e=new at,i=zt(t),s=4.85,r=2,o=4.5,a=r+o,c=n.standard("mic-can",{color:"#9aa3ad",metalness:.9,roughness:.35}),l=n.standard("mic-felt",{color:"#1d2025",roughness:.95});return e.add(yt(s,o,c,new v(i.centerX,r+o/2,i.centerZ))),e.add(yt(s-.9,.08,l,new v(i.centerX,a+.04,i.centerZ))),ie(e,n,t.pinOffsets,r+.2,.45,.45),e}function Ev(n,t,e){const i=new at,s=zt(t),r=1,o=6.5,a=n.standard("film-capacitor-red",{color:"#b62a32",roughness:.5});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=e?vi(e,"F"):void 0,l=c!==void 0?wr(c,"F"):e||"MKS 2",h=Ze(l,s.width*.84,1.5,"#f0d9b1");return h.position.set(s.centerX,r+o*.58,s.front+.01),i.add(h),Ee(i,"WIMA",s.width*.8,1.3,new v(s.centerX,r+o+.01,s.centerZ),"#f0d9b1"),t.pinOffsets.forEach((d,f)=>{i.add(n.lead([new v(d.dx*q,Ot,d.dy*q),new v(d.dx*q,.2,d.dy*q),new v(s.centerX+(f===0?-2.5:2.5),r+.2,s.centerZ)]))}),i}function Tv(n,t){const e=new at,i=zt(t),s=2,r=8,o=8.7,a=15.6,c=s+r+o,l=w=>new v(i.centerX,w,i.centerZ),h=n.standard("footswitch-base",{color:"#1d4f94",roughness:.5}),d=n.standard("footswitch-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),f=n.standard("footswitch-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),u=n.standard("footswitch-cap",{color:"#dfe3e8",metalness:.9,roughness:.25});e.add(n.box(i.width,r,i.depth,h,l(s+r/2))),e.add(n.box(a,o,a,d,l(s+r+o/2)));const g=9;e.add(yt(6,g,f,l(c+g/2))),e.add(yt(7.6,.6,d,l(c+2.2)));const _=new dt(new we(8.1,8.1,2.4,6),d);_.rotation.y=Math.PI/6,_.position.copy(l(c+3.8)),_.castShadow=!0,e.add(_);const m=c+g,p=2.4,y=3;e.add(yt(3.2,p,d,l(m+p/2)));const x=m+p;e.add(yt(4.7,y,u,l(x+y/2)));const M=new dt(new ln(4.7,32,12,0,Math.PI*2,0,Math.PI/2),u);M.scale.y=.3,M.position.copy(l(x+y)),M.castShadow=!0,e.add(M);for(const{dx:w,dy:b}of t.pinOffsets)e.add(n.box(1.9,s-Ot,.5,n.leadMaterial,new v(w*q,(s+Ot)/2,b*q)));return e}function Av(n,t,e){const i=new at,s=zt(t),r=.4,o=3.2,a=r+o,c=a+3.4,l=n.standard("fuse-clip",{color:"#cfd5db",metalness:.9,roughness:.3}),h=n.standard("fuse-glass",{color:"#d9eef7",roughness:.08,transparent:!0,opacity:.45}),d=n.standard("fuse-element",{color:"#8f9aa5",metalness:.8,roughness:.4});i.add(n.box(s.width,o,s.depth,n.blackPlasticMaterial,new v(s.centerX,r+o/2,s.centerZ)));for(const u of[-1,1])i.add(n.box(1.2,c+2.8-a,s.depth,n.blackPlasticMaterial,new v(s.centerX+u*(s.width/2-.6),(a+c+2.8)/2,s.centerZ)));const f=(u,g,_,m=l)=>{const p=yt(u,g,m,new v(_,c,s.centerZ));return p.rotation.z=Math.PI/2,p};i.add(f(2.3,15,s.centerX,h)),i.add(f(.12,15,s.centerX,d));for(const u of[-1,1]){const g=s.centerX+u*7.4;i.add(f(2.5,5.2,g)),i.add(n.box(4,c-a,.35,l,new v(g,(a+c)/2,s.centerZ-2.6))),i.add(n.box(4,c-a,.35,l,new v(g,(a+c)/2,s.centerZ+2.6)))}if(e){const u=Ze(e,s.width*.4,1.6,"#e2e8f0");u.position.set(s.centerX,r+o/2,s.front+.01),i.add(u)}ie(i,n,t.pinOffsets,r+.3,.8,.5);for(const u of t.pinOffsets){const g=u.dx*q,_=s.centerX+Math.sign(g-s.centerX)*7.4;i.add(n.box(Math.abs(g-_)+.8,.35,1.6,l,new v((g+_)/2,a+.18,s.centerZ)))}return i}function Rv(n,t){const e=new at,i=zt(t),s=1.2,r=6.95,o=n.standard("ir-receiver-body",{color:"#17191c",roughness:.35}),a=i.depth-1,c=i.back;e.add(n.box(i.width,r,a,o,new v(i.centerX,s+r/2,c+a/2)));const l=new dt(new ln(1,24,16,0,Math.PI*2,0,Math.PI/2),o);return l.rotation.x=Math.PI/2,l.scale.set(1.9,1.1,2.1),l.position.set(i.centerX,s+r*.62,c+a),l.castShadow=!0,e.add(l),ie(e,n,t.pinOffsets,s+.3,.5,.4),e}function Pv(n,t){const e=new at,i=zt(t),s=7,r=1.5,o=.6,a=n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}),c=n.standard("jst-pin",{color:"#d9c27a",metalness:.9,roughness:.35});e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,r/2,i.centerZ)));const l=s-r,h=r+l/2;e.add(n.box(i.width,l,o,a,new v(i.centerX,h,i.front-o/2))),e.add(n.box(o,l,i.depth,a,new v(i.left+o/2,h,i.centerZ))),e.add(n.box(o,l,i.depth,a,new v(i.right-o/2,h,i.centerZ)));const d=Math.min(2.4,i.width*.3),f=(i.width-d)/2;for(const u of[-1,1])e.add(n.box(f,l,o,a,new v(i.centerX+u*(d+f)/2,h,i.back+o/2)));for(const u of t.pinOffsets)e.add(n.box(.64,s-.5-r,.64,c,new v(u.dx*q,r+(s-.5-r)/2,u.dy*q)));return ie(e,n,t.pinOffsets,r,.64,.64),e}const bl={4:[["1","2","3","A"],["4","5","6","B"],["7","8","9","C"],["*","0","#","D"]],3:[["1","2","3"],["4","5","6"],["7","8","9"],["*","0","#"]]};function Cv(n,t){var D;const e=new at,i=zt(t),s=t.pinOffsets.map(({dx:z,dy:G})=>new v(z*q,0,G*q)),r=s.length-4,o=(s[0].x+s[s.length-1].x)/2,a=70,c=77,l=1,h=.3,d=h+l,f=i.back,u=f+c,g=n.standard("keypad-face",{color:"#1d2026",roughness:.7}),_=n.standard("keypad-ribbon",{color:"#56606c",roughness:.5}),m=n.standard("keypad-trace",{color:"#c9cfd6",metalness:.6,roughness:.4}),p=n.standard("keypad-socket-hole",{color:"#05070a",roughness:.9});e.add(n.box(a,l,c,g,new v(o,h+l/2,f+c/2)));const y=6.5,x=3,M=(a-2*y-(r-1)*x)/r,w=(c-2*y-3*x)/4;((D=bl[r])!=null?D:bl[4]).forEach((z,G)=>z.forEach((C,N)=>{const B=o-a/2+y+N*(M+x)+M/2,K=f+y+G*(w+x)+w/2,H=/[A-D]/.test(C),X=C==="*"||C==="#",j=H?"#d6453d":X?"#2f6fdb":"#e9ecef";e.add(n.box(M,.3,w,n.standard(`keypad-key:${j}`,{color:j,roughness:.55}),new v(B,d+.15,K))),Ee(e,C,M*.6,w*.6,new v(B,d+.32,K),H||X?"#ffffff":"#1c1f23")}));const b=-3*q,T=.5*q,L=2.5,S=(s.length-.4)*q,A=b-u+1;e.add(n.box(S,.2,A,_,new v(o,h+.1,u-.5+A/2)));for(const z of s)e.add(n.box(.5,.05,A,m,new v(z.x,h+.22,u-.5+A/2)));e.add(n.box(s.length*q,L,T-b,n.blackPlasticMaterial,new v(o,h+L/2,(b+T)/2)));for(const z of s)e.add(n.box(.9,.05,.9,p,new v(z.x,h+L+.02,z.z))),e.add(n.lead([new v(z.x,h+L-.4,z.z),new v(z.x,Ot,z.z)]));return e}function Lv(n,t){const e=new at,i=zt(t),s=n.standard("jumper-blue",{color:"#2458bc",roughness:.48});e.add(n.box(i.width,5.8,i.depth,s,new v(i.centerX,5.5,i.centerZ))),e.add(n.box(i.width,.45,i.depth+.25,s,new v(i.centerX,8.4,i.centerZ)));const r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});for(const o of t.pinOffsets){const a=o.dx*q,c=o.dy*q;e.add(n.box(q-.06,2.5,q-.06,n.blackPlasticMaterial,new v(a,1.25,c))),e.add(n.box(.64,3.2-Ot,.64,r,new v(a,(3.2+Ot)/2,c)))}return e}function Iv(n,t){const e=new at,i=zt(t),s=.5,r=8.5,o=s+r,a=n.standard("latching-housing",{color:"#2b4a73",roughness:.5}),c=n.standard("latching-plunger",{color:"#e5e7eb",roughness:.45});return e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(3.6,4,3.6,c,new v(i.centerX,o+2,i.centerZ))),e.add(n.box(2.2,.06,2.2,n.standard("latching-plunger-top",{color:"#cbd0d6",roughness:.5}),new v(i.centerX,o+4.03,i.centerZ))),ie(e,n,t.pinOffsets,s+.3,.5,.3),e}function Dv(n,t){const e=new at,i=zt(t),s=2.55,r=1.8,o=2,a=r+o,c=n.standard("ldr-ceramic",{color:"#d4b98a",roughness:.7}),l=n.standard("ldr-face",{color:"#f0dbb3",roughness:.65}),h=n.standard("ldr-track",{color:"#aa4e27",roughness:.65});e.add(yt(s,o,c,new v(i.centerX,r+o/2,i.centerZ))),e.add(yt(s-.2,.08,l,new v(i.centerX,a+.04,i.centerZ)));const d=[];for(let f=0;f<7;f++){const u=(f-3)*.55,g=Math.sqrt(Math.pow(s-.5,2)-u*u),_=f%2===0?1:-1;d.push(new v(i.centerX-_*g,a+.12,i.centerZ+u)),d.push(new v(i.centerX+_*g,a+.12,i.centerZ+u))}return e.add(n.bentWire(d,.1,h)),t.pinOffsets.forEach((f,u)=>{e.add(n.lead([new v(f.dx*q,Ot,f.dy*q),new v(f.dx*q,.4,f.dy*q),new v(i.centerX+(u===0?-1.7:1.7),r+.3,i.centerZ)]))}),e}function Uv(n,t){const e=new at,i=zt(t),s=.5,r=8,o=s+r,a=n.standard("bargraph-housing",{color:"#2a2a2e",roughness:.6}),c=n.standard("bargraph-red",{color:"#d02a3a",emissive:"#d02a3a",emissiveIntensity:.18,roughness:.35});e.add(n.box(i.width,r,i.depth,a,new v(i.centerX,s+r/2,i.centerZ)));const l=[...new Set(t.pinOffsets.map(h=>h.dx))];for(const h of l)e.add(n.box(1.3,.1,i.depth*.45,c,new v(h*q,o+.04,i.centerZ)));return ie(e,n,t.pinOffsets,s+.3,.5,.3),e}function wl(n,t,e){const i=new at,s=zt(t),r=M=>new v(s.centerX,M,s.centerZ),o=n.blackPlasticMaterial,a=n.standard("panel-button-nut",{color:"#c4cad2",metalness:.95,roughness:.3}),c=n.standard("panel-button-collar",{color:"#8e98a3",metalness:.6,roughness:.45}),l=n.standard(`panel-button-cap:${e}`,{color:e,roughness:.4}),h=1.5,d=9,f=7,u=h+d,g=u+f;i.add(yt(4.6,d,o,r(h+d/2))),i.add(yt(3.5,f,o,r(u+f/2)));const _=new dt(new we(5.9,5.9,2.2,6),a);_.rotation.y=Math.PI/6,_.position.copy(r(u+3)),_.castShadow=!0,i.add(_);const m=1.4,p=3.2;i.add(yt(5,m,c,r(g+m/2)));const y=g+m-.4;i.add(yt(4.3,p,l,r(y+p/2)));const x=new dt(new ln(4.3,32,12,0,Math.PI*2,0,Math.PI/2),l);x.scale.y=.25,x.position.copy(r(y+p)),x.castShadow=!0,i.add(x);for(const{dx:M,dy:w}of t.pinOffsets)i.add(n.box(.5,h-Ot,2.4,n.leadMaterial,new v(M*q,(h+Ot)/2,w*q)));return i}function Nv(n,t){const e=new at,i=zt(t),s=3,r=2.92,o=.4,a=15,c=i.right-r,l=i.left+s,h=o+a/2,d=n.blackPlasticMaterial,f=n.standard("jack-chrome",{color:"#dfe3e8",metalness:1,roughness:.2}),u=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(c-l,a,i.depth,d,new v((c+l)/2,h,i.centerZ))),e.add(n.box(s,a*.72,11.4,d,new v(i.left+s/2,h,i.centerZ)));const g=(p,y,x,M)=>{const w=yt(p,y,M,new v(x+y/2,h,i.centerZ));return w.rotation.z=Math.PI/2,w};e.add(g(4.35,r,c,f)),e.add(g(5.2,.5,c,f)),e.add(g(3.2,.1,i.right,u));const _=(c+l)/2,m=o+a+.01;return Ee(e,"6.35",9,3.4,new v(_,m,i.centerZ-1.2),"#8b949e"),Ee(e,t.id==="phone-jack-stereo"?"STEREO":"MONO",9,2,new v(_,m,i.centerZ+2),"#8b949e"),ie(e,n,t.pinOffsets,o+.3,.9,.4),e}const fs=new v;function sn(n,t,e,i,s,r){const o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;fs.copy(t),fs[i]=0,fs.normalize();const l=.5*o/(o+a),h=1-fs.angleTo(n)/c;return Math.sign(fs[e])===1?h*l:a/(o+a)+l+l*(1-h)}class El extends Si{constructor(t=1,e=1,i=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,e/2,i/2,r),super(1,1,1,s,s,s),s===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const a=new v,c=new v,l=new v(t,e,i).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,u=h.length/6,g=new v,_=.5/s;for(let m=0,p=0;m<h.length;m+=3,p+=2)switch(a.fromArray(h,m),c.copy(a),c.x-=Math.sign(c.x)*_,c.y-=Math.sign(c.y)*_,c.z-=Math.sign(c.z)*_,c.normalize(),h[m+0]=l.x*Math.sign(a.x)+c.x*r,h[m+1]=l.y*Math.sign(a.y)+c.y*r,h[m+2]=l.z*Math.sign(a.z)+c.z*r,d[m+0]=c.x,d[m+1]=c.y,d[m+2]=c.z,Math.floor(m/u)){case 0:g.set(1,0,0),f[p+0]=sn(g,c,"z","y",r,i),f[p+1]=1-sn(g,c,"y","z",r,e);break;case 1:g.set(-1,0,0),f[p+0]=1-sn(g,c,"z","y",r,i),f[p+1]=1-sn(g,c,"y","z",r,e);break;case 2:g.set(0,1,0),f[p+0]=1-sn(g,c,"x","z",r,t),f[p+1]=sn(g,c,"z","x",r,i);break;case 3:g.set(0,-1,0),f[p+0]=1-sn(g,c,"x","z",r,t),f[p+1]=1-sn(g,c,"z","x",r,i);break;case 4:g.set(0,0,1),f[p+0]=1-sn(g,c,"x","y",r,t),f[p+1]=1-sn(g,c,"y","x",r,e);break;case 5:g.set(0,0,-1),f[p+0]=sn(g,c,"x","y",r,t),f[p+1]=1-sn(g,c,"y","x",r,e);break}}}function Ov(n,t){const e=new at,i=zt(t),s=.6,r=2.3;e.add(n.box(i.width,r,i.depth,n.blackPlasticMaterial,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width-.3,.35,i.depth-.3,n.leadMaterial,new v(i.centerX,s+r,i.centerZ)));const o=Math.min(i.width,i.depth)*.28;e.add(yt(o+.3,.25,n.blackPlasticMaterial,new v(i.centerX,s+r+.22,i.centerZ))),e.add(yt(o,1.8,n.standard("button-red",{color:"#d9413c",roughness:.45}),new v(i.centerX,s+r+1,i.centerZ)));for(const a of[-1,1])for(const c of[-1,1])e.add(yt(.25,.12,n.blackPlasticMaterial,new v(i.centerX+a*(i.width/2-.65),s+r+.22,i.centerZ+c*(i.depth/2-.65))));return ie(e,n,t.pinOffsets,s+.4),e}function Fv(n,t){const e=new at,{width:i,depth:s,centerX:r,centerZ:o}=zt(t),a=t.pinOffsets.length===4,c=n.blackPlasticMaterial,l=a?3.5:4,h=a?4.3:6,d=l-.8,f=new dt(new El(i,d,s,2,.18),c);f.position.set(r,.6+d/2,o),f.castShadow=!0;const u=new dt(new El(i-.1,.22,s-.1,2,.1),n.leadMaterial);u.position.set(r,l-.1,o),u.receiveShadow=!0,e.add(f,u);for(const y of[-1,1])for(const x of[-1,1]){const M=r+y*(i/2-.7),w=o+x*(s/2-.7);e.add(n.box(.85,.7,.85,c,new v(M,.35,w)));const b=n.ball(new v(M,l,w),a?.35:.48,c);b.scale.y=.25,e.add(b)}const g=a?n.standard("button-ivory",{color:"#eee6c9",roughness:.5}):c,_=a?1.75:1.49;e.add(yt(_+.27,.14,c,new v(r,l+.05,o)));const m=[new J(_+.14,l),new J(_,h-.21),new J(_-.04,h-.08),new J(_-.13,h-.01),new J(_-.24,h),new J(0,h)],p=new dt(new jn(m,40),g);if(p.position.set(r,0,o),p.castShadow=!0,e.add(p),a){ie(e,n,t.pinOffsets,1.15,.3,.7);for(const y of t.pinOffsets){const x=y.dx*q,M=y.dy*q,w=r+Math.sign(x-r)*(i/2-.3)-x,b=o+Math.sign(M-o)*2.25-M,T=n.box(Math.hypot(w,b),.3,.7,n.leadMaterial,new v(x+w/2,1,M+b/2));T.rotation.y=-Math.atan2(b,w),e.add(T)}}else ie(e,n,t.pinOffsets,.95,.28,.55);return e}function zv(n,t){var u;const e=new at,i=zt(t),s=10,r=13,o=.4,a=i.left+s,c=o+6.5,l=n.standard(`rca-housing:${t.id}`,{color:(u=t.bodyColor)!=null?u:"#1c1f23",roughness:.55}),h=n.standard("rca-nickel",{color:"#d3d8de",metalness:1,roughness:.25}),d=n.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(n.box(s,r,i.depth,l,new v(i.left+s/2,o+r/2,i.centerZ)));const f=(g,_,m,p)=>{const y=yt(g,_,p,new v(m+_/2,c,i.centerZ));return y.rotation.z=Math.PI/2,y};return e.add(f(4.15,i.right-a,a,h)),e.add(f(1.6,.1,i.right,d)),e.add(f(2.6,.06,i.right,l)),e.add(f(1.5,.12,i.right,d)),ie(e,n,t.pinOffsets,o+.3,2*q*.16,.3),e}function Bv(n,t,e){const i=new at,s=zt(t),r=.4,o=10.8,a=n.standard("relay-blue",{color:"#24658d",roughness:.48});i.add(n.box(s.width-.2,.8,s.depth-.2,n.blackPlasticMaterial,new v(s.centerX,r+.4,s.centerZ))),i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+.7+o/2,s.centerZ)));const c=r+.7+o+.01;Ee(i,"G5V-2",s.width*.75,2.2,new v(s.centerX,c,s.centerZ-1.8)),Ee(i,e||"DPDT RELAY",s.width*.75,1.5,new v(s.centerX,c,s.centerZ+1.2));const l=t.pinOffsets[0];return i.add(yt(.45,.03,n.blackPlasticMaterial,new v(l.dx*q,c,l.dy*q))),ie(i,n,t.pinOffsets,r+.3,.5,.4),i}function Hv(n,t){const e=new at,i=t.pinOffsets.reduce((h,d)=>h+d.dx*q,0)/t.pinOffsets.length,s=3,r=.7,o=4.5,a=2.5,c=new cr({color:"#eef3f8",transparent:!0,opacity:.38,roughness:.12,clearcoat:1,depthWrite:!1});e.add(yt(2.9,r,c,new v(i,s+r/2,0))),e.add(yt(a,o,c,new v(i,s+r+o/2,0)));const l=new dt(new ln(a,32,16,0,Math.PI*2,0,Math.PI/2),c);return l.position.set(i,s+r+o,0),l.castShadow=!0,e.add(l),t.pinOffsets.forEach((h,d)=>{const f=i+(d-1.5)*1.27;e.add(n.lead([new v(h.dx*q,Ot,h.dy*q),new v(h.dx*q,1.2,h.dy*q),new v(f,s,0),new v(f,s+2.3,0)]))}),["#ef4444","#22c55e","#3b82f6"].forEach((h,d)=>{const f=n.standard(`rgb-emitter:${h}`,{color:h,emissive:h,emissiveIntensity:.3,roughness:.3});e.add(n.box(.7,.5,.8,f,new v(i+(d-1)*1.1,s+2.5,.15)))}),e}function Gv(n,t){const e=new at,i=zt(t),s=1.5,r=11,o=2,a=s+r+o,c=n.blackPlasticMaterial,l=n.standard("rocker-top",{color:"#2d3137",roughness:.6}),h=n.standard("rocker-mark",{color:"#eef2f5",roughness:.5});e.add(n.box(19,r,13,c,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width,o,i.depth,c,new v(i.centerX,s+r+o/2,i.centerZ)));const d=new at;d.position.set(i.centerX,a,i.centerZ),d.rotation.z=.12;const f=2;d.add(n.box(18,3,12,l,new v(0,f-1.5,0))),d.add(n.box(.7,.08,4,h,new v(-4.5,f+.04,0)));const u=new dt(new yn(1.1,1.65,32),h);u.rotation.x=-Math.PI/2,u.position.set(4.5,f+.03,0),d.add(u),e.add(d);for(const{dx:g,dy:_}of t.pinOffsets)e.add(n.box(.8,s-Ot,2.8,n.leadMaterial,new v(g*q,(s+Ot)/2,_*q)));return e}function Vv(n,t){const e=new at,i=zt(t),s=.5,r=4.4,o=2.1,a=s+r+o,c=n.standard("encoder-metal",{color:"#b9c1ca",metalness:.9,roughness:.35}),l=n.standard("encoder-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45});e.add(n.box(i.width-.4,r,i.depth-.4,n.blackPlasticMaterial,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width,o,i.depth,c,new v(i.centerX,s+r+o/2,i.centerZ)));const h=5,d=13;e.add(yt(3.5,h,c,new v(i.centerX,a+h/2,i.centerZ)));const f=a+h,u=d-3.5;e.add(yt(3,u,l,new v(i.centerX,f+u/2,i.centerZ))),e.add(yt(3.05,7,n.standard("encoder-knurl",{color:"#9aa3ad",metalness:.85,roughness:.6}),new v(i.centerX,f+d-3.5,i.centerZ))),e.add(n.box(4,.06,.5,n.blackPlasticMaterial,new v(i.centerX,f+d+.02,i.centerZ)));for(const g of t.pinOffsets){const _=g.dx*q,m=g.dy*q,p=Math.min(Math.max(m,i.back+.6),i.front-.6);e.add(n.lead([new v(_,Ot,m),new v(_,s+.6,m),new v(_,s+.6,p)]))}return e}function Wv(n,t){const e=Math.sqrt(n*n-t*t),i=Math.acos(t/n),s=new qe;return s.moveTo(t,-e),s.lineTo(t,e),s.absarc(0,0,n,i,2*Math.PI-i,!1),s}function kv(n,t){const e=new at,i=zt(t),s=i.width/2,r=(w,b=0,T=0)=>new v(i.centerX+b,w,i.centerZ+T),o=n.standard("rotary-wafer",{color:"#e4dcc4",roughness:.6}),a=n.standard("rotary-body",{color:"#2a2e34",roughness:.55}),c=n.standard("rotary-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),l=n.standard("rotary-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),h=n.standard("rotary-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),d=2,f=3,u=14,g=d+f+u;e.add(yt(s-.6,f,o,r(d+f/2))),e.add(yt(s,u,a,r(d+f+u/2))),e.add(n.box(2.8,1.2,3.2,a,r(g+.6,0,-10.8)));const _=.5;e.add(yt(8.2,_,c,r(g+_/2)));const m=n.box(4,_,1.6,c,r(g+_/2,8.6,-6.6));m.rotation.y=.65,e.add(m);const p=g+9.5;e.add(yt(4.75,p-g,l,r((g+p)/2)));const y=new dt(new we(8.1,8.1,2.4,6),c);y.rotation.y=Math.PI/6,y.position.copy(r(g+4.2)),y.castShadow=!0,e.add(y);const x=15,M=new dt(new He(Wv(3,1.5),{depth:x,bevelEnabled:!1,curveSegments:16}),h);M.rotation.x=-Math.PI/2,M.position.copy(r(p)),M.castShadow=!0,e.add(M);for(const{dx:w,dy:b}of t.pinOffsets){const T=w*q,L=b*q,S=n.box(1.6,d-Ot,.5,n.leadMaterial,new v(T,(d+Ot)/2,L));S.rotation.y=-Math.atan2(L-i.centerZ,T-i.centerX),e.add(S)}return e}const Xv=.54,Yv=.8;function qv(n,t){const e=new at,i=zt(t),[s,r]=t.pinOffsets,o=Math.abs(r.dx-s.dx)===1,a=o?Xv:1,c=o?Yv:1,l=.3,h=8.5*c,d=l+h,f=n.standard("terminal-green",{color:"#218454",roughness:.48}),u=n.standard("terminal-recess",{color:"#0b261b",roughness:.8});return e.add(n.box(i.width,h,i.depth,f,new v(i.centerX,l+h/2,i.centerZ))),t.pinOffsets.forEach((g,_)=>{const m=g.dx*q,p=i.back+i.depth*.43;e.add(yt(1.8*a,.1,u,new v(m,d+.02,p))),e.add(yt(1.4*a,.16,n.leadMaterial,new v(m,d+.06,p)));const y=n.box(2.4*a,.03,.35*a,u,new v(m,d+.15,p));y.rotation.y=Math.PI/5,e.add(y),e.add(n.box(3.4*a,3.2*c,.06,u,new v(m,l+3.5*c,i.front+.02))),e.add(n.box(2.5*a,.45*c,.08,n.leadMaterial,new v(m,l+2.25*c,i.front+.06))),o&&_>0&&e.add(n.box(.14,h+.02,i.depth+.02,u,new v(m-q/2,l+h/2,i.centerZ)))}),ie(e,n,t.pinOffsets,l+.2,.8,.7),e}const Zv=["#6d3d1e","#cf2f2a","#ee8a22"];function Kv(n,t){const e=new at,i=t.pinOffsets.map(({dx:H,dy:X})=>new v(H*q,0,X*q)),s=(i[0].z+i[i.length-1].z)/2,r=i[0].x-3*q,o=r-22.5,a=(o+r)/2,c=12,l=.6,h=15.9,d=2.5,f=4.3,u=l+h,g=u+d,_=g+f,m=o+5.9,p=n.standard("servo-case",{color:"#2f6bcf",roughness:.4}),y=n.standard("servo-ears",{color:"#2a5fb8",roughness:.4}),x=n.standard("servo-horn",{color:"#f1f3f5",roughness:.55}),M=n.standard("servo-hole",{color:"#0f1a2c",roughness:.9}),w=n.standard("servo-screw",{color:"#9aa3ad",metalness:.9,roughness:.35}),b=(H,X,j=s)=>new v(H,X,j);e.add(n.box(22.5,h,c,p,b(a,l+h/2))),e.add(n.box(32.2,d,c,y,b(a,u+d/2)));for(const H of[a-13.9,a+13.9])e.add(yt(1,.1,M,b(H,g+.03)));e.add(n.box(22.5,f,c,p,b(a,g+f/2)));const T=Ze("SG90",9,3,"#e8eef8");T.position.copy(b(a,l+8,s+c/2+.02)),e.add(T);const L=4,S=1.2,A=1.6;e.add(yt(5.9,L,p,b(m,_+L/2))),e.add(yt(2.8,2.5,p,b(m+6.4,_+1.25))),e.add(yt(2.4,S,x,b(m,_+L+S/2)));const D=_+L+S;e.add(yt(3.5,A,x,b(m,D+A/2)));const z=15,G=1.75,C=new qe;C.moveTo(0,-2.75),C.lineTo(z,-G),C.absarc(z,0,G,-Math.PI/2,Math.PI/2,!1),C.lineTo(0,2.75),C.closePath();const N=new dt(new He(C,{depth:A-.2,bevelEnabled:!1}),x);N.rotation.x=-Math.PI/2,N.position.copy(b(m,D)),N.castShadow=!0,e.add(N),e.add(yt(1.1,.3,w,b(m,D+A+.15)));const B=l+2,K=.5;return i.forEach((H,X)=>{var mt;const j=s+(X-(i.length-1)/2)*1.05,Q=[],lt=r-.6,Y=H.x-1.1;for(let wt=0;wt<=10;wt++){const st=wt/10,ut=st*st*(3-2*st);Q.push(b(lt+(Y-lt)*st,B,j+(H.z-j)*ut))}Q.push(b(H.x-.35,B-.25,H.z),b(H.x,B-1.1,H.z),b(H.x,.9,H.z));const tt=new dt(fi([Q],K),n.standard(`servo-wire-${X}`,{color:(mt=Zv[X])!=null?mt:"#6b7280",roughness:.55}));tt.castShadow=!0,e.add(tt),e.add(n.lead([b(H.x,1.3,H.z),b(H.x,Ot,H.z)]))}),e}function Tl(n,t,e=1){const i=new at,s=zt(t),r=.6,o=7,a=r+o,c=n.standard("seven-segment-housing",{color:"#ece7df",roughness:.55}),l=n.standard("seven-segment-face",{color:"#29282b",roughness:.65}),h=n.standard("seven-segment-red",{color:"#bd2538",emissive:"#bd2538",emissiveIntensity:.14,roughness:.4});i.add(n.box(s.width,o,s.depth,c,new v(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width-.5,.08,s.depth-.5,l,new v(s.centerX,a+.01,s.centerZ)));const d=s.width/e,f=d*.27,u=s.depth*.31,g=Math.min(d*.075,1.05),_=(m,p,y=!1)=>{const x=new qe;x.moveTo(-m/2,0),x.lineTo(-m/2+g/2,g/2),x.lineTo(m/2-g/2,g/2),x.lineTo(m/2,0),x.lineTo(m/2-g/2,-g/2),x.lineTo(-m/2+g/2,-g/2),x.closePath();const M=new He(x,{depth:.08,bevelEnabled:!1});M.rotateX(-Math.PI/2);const w=new dt(M,h);w.position.copy(p),y&&(w.rotation.y=Math.PI/2),i.add(w)};for(let m=0;m<e;m++){const p=s.left+m*d,y=p+d/2-d*.06;for(const x of[-u,0,u])_(f*2-g*.5,new v(y,a+.06,s.centerZ+x));for(const x of[-1,1])for(const M of[-1,1])_(u-g*.5,new v(y+x*f,a+.06,s.centerZ+M*u/2),!0);i.add(yt(g*.58,.08,h,new v(p+d-g*1.35,a+.1,s.centerZ+u)))}return ie(i,n,t.pinOffsets,r+.3,.5,.4),i}function $v(n,t){const e=new at,i=zt(t),s=.5,r=4;e.add(n.box(i.width,r,i.depth,n.leadMaterial,new v(i.centerX,s+r/2,i.centerZ))),e.add(n.box(i.width*.7,.08,i.depth*.65,n.blackPlasticMaterial,new v(i.centerX,s+r+.03,i.centerZ)));const o=i.centerX-i.width*.17;e.add(n.box(i.width*.3,2.8,i.depth*.5,n.blackPlasticMaterial,new v(o,s+r+1.4,i.centerZ)));const a=n.standard("switch-ridges",{color:"#363b42",roughness:.6});for(const c of[-.6,0,.6])e.add(n.box(.15,.15,i.depth*.5,a,new v(o+c,s+r+2.85,i.centerZ)));return ie(e,n,t.pinOffsets,s+.2),e}function jv(n,t){const e=new at,i=zt(t),s=i.width/2,r=s*.8,o=1.2,a=r*.42,c=o+r,l=L=>new v(i.centerX,L,i.centerZ),h=n.standard("speaker-steel",{color:"#8b949e",metalness:.9,roughness:.4,side:Me}),d=n.standard("speaker-frame",{color:"#c7ced6",metalness:1,roughness:.3,side:Me}),f=n.standard("speaker-paper",{color:"#26282c",roughness:.9,side:Me}),u=n.standard("speaker-surround",{color:"#3a3d42",roughness:.85,side:Me}),g=n.standard("speaker-cap",{color:"#17181b",roughness:.4});e.add(yt(s*.42,a,n.standard("speaker-magnet",{color:"#2b2e33",metalness:.6,roughness:.5}),l(o+a/2)));const _=r-a,m=new dt(new we(s*.95,s*.42,_,48,1,!0),h);m.position.copy(l(o+a+_/2)),m.castShadow=!0,e.add(m);const p=r*.42,y=new dt(new we(s*.84,s*.3,p,48,1,!0),f);y.position.copy(l(c-p/2)),e.add(y);const x=new dt(new yn(0,s*.31,48),f);x.rotation.x=-Math.PI/2,x.position.copy(l(c-p)),e.add(x);const M=new dt(new ln(s*.3,32,16,0,Math.PI*2,0,Math.PI/2),g);M.scale.y=.55,M.position.copy(l(c-p)),e.add(M);const w=new dt(new yn(s*.83,s*.92,64),u);w.rotation.x=-Math.PI/2,w.position.copy(l(c+.01)),e.add(w);const b=new dt(new yn(s*.91,s,64),d);b.rotation.x=-Math.PI/2,b.position.copy(l(c+.02)),e.add(b);const T=new dt(new we(s,s,.7,64,1,!0),d);return T.position.copy(l(c-.35)),T.castShadow=!0,e.add(T),ie(e,n,t.pinOffsets,c-.4,.8,.4),e}const Jv=["#2f6fdb","#f28bb0","#f2c623","#f08a24","#d63a32"];function Qv(n,t){const e=Math.sqrt(n*n-t*t),i=Math.acos(t/n),s=new qe;return s.moveTo(t,-e),s.lineTo(t,e),s.absarc(0,0,n,i,Math.PI-i,!1),s.lineTo(-t,-e),s.absarc(0,0,n,Math.PI+i,2*Math.PI-i,!1),s}function tM(n,t){const e=new at,i=t.pinOffsets.map(({dx:G,dy:C})=>new v(G*q,0,C*q)),s=(i[0].x+i[i.length-1].x)/2,r=i[0].z-1.4*q,o=14,a=r-3.5-o,c=.5,l=19,h=c+l,d=.8,f=n.standard("stepper-can",{color:"#b9c1ca",metalness:.9,roughness:.4}),u=n.standard("stepper-flange",{color:"#c4ccd4",metalness:.9,roughness:.35}),g=n.standard("stepper-cover",{color:"#2f63c7",roughness:.5}),_=n.standard("stepper-hole",{color:"#0c1116",roughness:.9}),m=n.standard("stepper-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),p=(G,C,N)=>new v(G,C,N);e.add(yt(o,l,f,p(s,c+l/2,a)));const y=35,x=7;e.add(n.box(y,d,x,u,p(s,h+d/2,a)));for(const G of[-1,1]){const C=s+G*y/2;e.add(yt(x/2,d,u,p(C,h+d/2,a))),e.add(yt(2.1,d+.1,_,p(C,h+d/2,a)))}const M=a-8,w=1.5,b=9.5;e.add(yt(4.5,w,u,p(s,h+w/2,M)));const T=new dt(new He(Qv(2.5,1.5),{depth:b,bevelEnabled:!1,curveSegments:12}),m);T.rotation.x=-Math.PI/2,T.position.copy(p(s,h+w,M)),T.castShadow=!0,e.add(T);const L=7.5,S=16;e.add(n.box(17,S,L,g,p(s,c+S/2,r-L/2)));const A=Ze("28BYJ-48",14,2.6,"#eef3f8");A.position.copy(p(s,c+10,r+.02)),e.add(A);const D=c+2.5,z=.5;return i.forEach((G,C)=>{var j;const N=s+(C-(i.length-1)/2)*1.2,B=r-.6,K=G.z-1.1,H=[];for(let Q=0;Q<=10;Q++){const lt=Q/10,Y=lt*lt*(3-2*lt);H.push(p(N+(G.x-N)*Y,D,B+(K-B)*lt))}H.push(p(G.x,D-.25,G.z-.35),p(G.x,D-1.1,G.z),p(G.x,.9,G.z));const X=new dt(fi([H],z),n.standard(`stepper-wire-${C}`,{color:(j=Jv[C])!=null?j:"#6b7280",roughness:.55}));X.castShadow=!0,e.add(X),e.add(n.lead([p(G.x,1.3,G.z),p(G.x,Ot,G.z)]))}),e}function eM(n,t){const e=new at,i=zt(t),s=4.5,r=n.standard("thermistor-coating",{color:"#737980",roughness:.62}),o=new dt(new ln(1,32,20),r);o.scale.set(i.width/2,2.5,i.depth/2),o.position.set(i.centerX,s,i.centerZ),o.castShadow=!0,e.add(o);const a=yt(.38,.04,n.standard("thermistor-dot",{color:"#2183c2",roughness:.5}),new v(i.centerX,s+.55,i.front-.01));return a.rotation.x=Math.PI/2,e.add(a),ie(e,n,t.pinOffsets,s-1.3,.5,.4),e}function zh(n,t,{cx:e,cz:i,width:s,bottom:r,value:o}){const l=r+9.2,h=1.3,d=s-.2,f=i-4.5/2,u=i+4.5/2,g=f+h/2;n.add(t.box(s,9.2,u-g,t.standard("to220-body",{color:"#26292d",roughness:.5}),new v(e,r+9.2/2,(g+u)/2)));const _=r+.8,m=l+6.5-_,p=new qe;p.moveTo(-d/2,0),p.lineTo(d/2,0),p.lineTo(d/2,m-.8),p.lineTo(d/2-.8,m),p.lineTo(-d/2+.8,m),p.lineTo(-d/2,m-.8),p.lineTo(-d/2,0);const y=new gi;y.absarc(0,m-3.2,1.8,0,Math.PI*2,!0),p.holes.push(y);const x=new dt(new He(p,{depth:h,bevelEnabled:!1,curveSegments:24}),t.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}));if(x.position.set(e,_,f),x.castShadow=!0,n.add(x),o){const M=Ze(o,s*.8,1.6,"#c7ced6");M.position.set(e,r+9.2*.55,u+.01),n.add(M)}}function Gi(n,t){const e=new at,i=3.5;zh(e,n,{cx:q,cz:0,width:10,bottom:i,value:t});const s=new at;return ie(s,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],i+.3,.8,.5),e.add(s),e}function nM(n,t,e){const i=new at,s=zt(t),r=5.5,o=t.pinOffsets,a=o.length>5?1.27:1.7;return zh(i,n,{cx:s.centerX,cz:s.centerZ,width:s.width,bottom:r,value:e}),o.forEach(({dx:c,dy:l},h)=>{const d=c*q,f=l*q,u=s.centerX+(h-(o.length-1)/2)*a;i.add(n.lead([new v(d,Ot,f),new v(d,1.6,f),new v(u,r-1.2,s.centerZ),new v(u,r+.3,s.centerZ)]))}),i}function iM(n,t){const e=new at,i=8,s=11,r=3.2,o=3,a=q,c=new qe;c.moveTo(-i/2,0),c.lineTo(i/2,0),c.lineTo(i/2,s),c.lineTo(-i/2,s),c.lineTo(-i/2,0);const l=new gi;l.absarc(0,s-3,1.6,0,Math.PI*2,!0),c.holes.push(l);const h=new dt(new He(c,{depth:r,bevelEnabled:!1,curveSegments:24}),n.standard("to220-body",{color:"#26292d",roughness:.5}));if(h.position.set(a,o,-r/2),h.castShadow=!0,e.add(h),e.add(n.box(i*.8,s*.42,.12,n.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}),new v(a,o+s*.26,-r/2-.06))),ie(e,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],o+.3,.7,.45),t){const d=Ze(t,i*.85,1.5,"#c7ced6");d.position.set(a,o+s*.3,r/2+.01),e.add(d)}return e}function sM(n,t){const e=new at,i=zt(t),s=.6,r=9.5,o=s+r,a=n.standard("toggle-metal",{color:"#c4cad2",metalness:.95,roughness:.3});e.add(n.box(i.width,r-1,i.depth,n.blackPlasticMaterial,new v(i.centerX,s+(r-1)/2,i.centerZ))),e.add(n.box(i.width,1,i.depth,a,new v(i.centerX,o-.5,i.centerZ))),e.add(yt(3,7,a,new v(i.centerX,o+3.5,i.centerZ)));const c=new dt(new we(4.6,4.6,1.8,6),a);c.position.set(i.centerX,o+2.2,i.centerZ),c.castShadow=!0,e.add(c);const l=new v(i.centerX,o+6.5,i.centerZ),h=new v(i.centerX+3.6,o+15,i.centerZ),d=n.rod(l,h,1.1,a);return d&&e.add(d),e.add(n.ball(h,1.4,a)),ie(e,n,t.pinOffsets,s+.3,.8,.5),e}function rM(n,t,e){const i=new at,s=zt(t),r=.6,o=26,a=r+o;return i.add(n.box(s.width,o,s.depth,n.standard("transformer-case",{color:"#202226",roughness:.6}),new v(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width*.74,.06,s.depth*.62,n.standard("transformer-label",{color:"#c8ccd1",roughness:.7}),new v(s.centerX,a+.03,s.centerZ))),Ee(i,"EI 30/23",s.width*.6,3.6,new v(s.centerX,a+.08,s.centerZ-3.6),"#30343a"),Ee(i,e||"PRI  SEC",s.width*.6,3,new v(s.centerX,a+.08,s.centerZ+2.6),"#30343a"),ie(i,n,t.pinOffsets,r+.2,.8,.8),i}function oM(n,t,e){const i=new at,s=zt(t),r=.5,o=10,a=n.standard("trimmer-blue",{color:"#1c68b2",roughness:.45}),c=n.standard("trimmer-screw",{color:"#d8b664",metalness:.85,roughness:.35});i.add(n.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const l=s.left+Math.min(s.depth,s.width)*.52,h=Math.min(s.depth*.38,1.6);i.add(yt(h,.65,c,new v(l,r+o+.32,s.centerZ))),i.add(n.box(h*1.6,.04,.35,n.blackPlasticMaterial,new v(l,r+o+.66,s.centerZ)));const d=e?vi(e,"\u03A9"):void 0,f=Ze(d!==void 0?wr(d,"\u03A9"):e||"3296",s.width*.8,1.7,"#e2e8f0");return f.position.set(s.centerX,r+o*.65,s.front+.01),i.add(f),ie(i,n,t.pinOffsets,r+.2),i}function aM(n,t,e,i){if(!e)return null;if(e.spacerHeightMm)return nv(n,e.spacerHeightMm,zt(e).width/2);if(dv(t.definitionId))return uv(n,t.definitionId,e,t.mounting==="wire-legs",t.upright);switch(t.definitionId){case"hc-sr04":return fv(n,e,t.mounting==="wire-legs");case"bridge-rectifier":return pv(n,e);case"tda2030a":case"tda2050":case"lm1875":case"tda2003":case"tda7297":return nM(n,e,t.value||e.fallbackLabel);case"speaker-28":case"speaker-40":return jv(n,e);case"rca-jack-black":case"rca-jack-red":case"rca-jack-white":return zv(n,e);case"phone-jack-mono":case"phone-jack-stereo":return Nv(n,e);case"potentiometer-dual":return bv(n,e);case"transformer-ei30":return rM(n,e,t.value);case"screw-terminal-2":case"screw-terminal-3":case"screw-terminal-254-2":case"screw-terminal-254-3":case"screw-terminal-254-4":return qv(n,e);case"push-button":return Ov(n,e);case"slide-switch":return $v(n,e);case"trimmer":return oM(n,e,t.value);case"female-header":return ma(n,i);case"jumper-cap":return Lv(n,e);case"buzzer":return mv(n,e);case"relay-dpdt":return Bv(n,e,t.value);case"rgb-led-cathode":case"rgb-led-anode":case"ws2812d-f5":return Hv(n,e);case"crystal-hc49":return xv(n,e,t.value);case"ceramic-resonator":return gv(n,e,t.value);case"ldr":return Dv(n,e);case"thermistor":return eM(n,e);case"film-capacitor":return Ev(n,e,t.value);case"dip-switch-2":case"dip-switch-4":case"dip-switch-8":return Sv(n,e);case"seven-segment-cc":case"seven-segment-ca":return Tl(n,e);case"fuse-holder":return Av(n,e,t.value);case"rotary-encoder":return Vv(n,e);case"dc-barrel-jack":return yv(n,e);case"tactile-6x6":case"tactile-2pin-6mm":return Fv(n,e);case"latching-switch":return Iv(n,e);case"toggle-spdt":case"toggle-dpdt":return sM(n,e);case"footswitch-3pdt":return Tv(n,e);case"rocker-switch":return Gv(n,e);case"panel-button-red":return wl(n,e,"#d32f2f");case"panel-button-black":return wl(n,e,"#2a2e34");case"rotary-switch-1p12t":case"rotary-switch-2p6t":case"rotary-switch-3p4t":case"rotary-switch-4p3t":return kv(n,e);case"keypad-4x4":case"keypad-3x4":return Cv(n,e);case"battery-9v":return ev(n,e);case"servo-sg90":return Kv(n,e);case"dc-motor-130":return Mv(n,e);case"stepper-28byj48":return tM(n,e);case"binding-post-red":return gl(n,"#c62828");case"binding-post-black":return gl(n,"#23262b");case"led-bargraph-10":return Uv(n,e);case"seven-segment-4-cc":case"seven-segment-4-ca":return Tl(n,e,4);case"ir-receiver":return Rv(n,e);case"dht22":return Sl(n,e,"#f1f2f0",25,"DHT22");case"dht11":return Sl(n,e,"#3d8fd1",15.5,"DHT11");case"electret-mic":return wv(n,e);case"audio-jack-3-5mm":return tv(n,e);case"jst-xh-2":case"jst-xh-3":case"jst-xh-4":case"jst-xh-5":return Pv(n,e);case"coin-cell-holder":return _v(n,e);case"battery-2xaa":return Ml(n,e,{diameter:14.5,length:50.5,wrap:"#2f7d4a",plusTowardRight:[!1,!0]});case"battery-18650":return Ml(n,e,{diameter:18.6,length:65,wrap:"#2563a6",plusTowardRight:[!1]});default:return null}}function cM(n,t,e){const i=new at,s=n.blackPlasticMaterial,r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28}),o=2.5,a=o+6;for(let c=0;c<t;c++)for(let l=0;l<e;l++){const h=l*q,d=c*q;i.add(n.box(q-.06,o,q-.06,s,new v(h,o/2,d))),i.add(n.box(.64,a-Ot,.64,r,new v(h,(a+Ot)/2,d)))}return i}function lM(n,t){const e=new at,i=-.3*q,s=4.3*q,r=-1.3*q,o=.3*q,a=.6,c=12,l=(i+s)/2,h=a+c/2,d=n.standard("pot-body",{color:"#2d3138",roughness:.55}),f=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3});e.add(n.box(s-i,c,o-r,d,new v(l,a+c/2,(o+r)/2)));const u=(M,w,b,T=40)=>{const L=new dt(new we(M,M,w,T),f);return L.rotation.x=Math.PI/2,L.position.set(l,h,b+w/2),L.castShadow=!0,L};e.add(u(5.6,.5,o));const g=2.3*q;e.add(u(3.4,g-o-.5,o+.5,28));const _=7,m=u(3,_,g,36);m.material=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),e.add(m),e.add(n.box(6,.7,.6,n.blackPlasticMaterial,new v(l,h,g+_+.01)));const p=new at;ie(p,n,[{dx:0,dy:0},{dx:2,dy:0},{dx:4,dy:0}],a+.2,1,.4),e.add(p);const y=t?vi(t,"\u03A9"):void 0,x=y!==void 0?wr(y,"\u03A9"):t;if(x){const M=Ze(x,(s-i)*.7,2.2,"#e2e8f0");M.rotation.x=-Math.PI/2,M.position.set(l,a+c+.01,(o+r)/2),e.add(M)}return e}function rr(n,t){const e=new at,i=2.4,s=1.4,r=4.6,o=2.8,a=Math.sqrt(i*i-s*s),c=Math.atan2(-s,a),l=new qe;l.moveTo(-a,-s),l.lineTo(a,-s),l.absarc(0,0,i,c,Math.PI-c,!1);const h=new He(l,{depth:r,bevelEnabled:!0,bevelThickness:.15,bevelSize:.12,bevelSegments:2,curveSegments:24});h.rotateX(-Math.PI/2);const d=new dt(h,n.standard("to92-body",{color:"#2b2f34",roughness:.5}));d.position.set(q,o,0),d.castShadow=!0,e.add(d);for(let f=0;f<3;f++){const u=q+(f-1)*1.27;e.add(n.lead([new v(f*q,Ot,0),new v(f*q,1.2,0),new v(u,o,0),new v(u,o+.4,0)]))}if(t){const f=Ze(t,a*1.8,1.1,"#c7ced6");f.position.set(q,o+r*.62,s+.13),e.add(f)}return e}function hM(n,t){const e=new at,i=t.map(l=>l.dx*q),s=t.map(l=>l.dy*q),r=Math.min(...i),o=Math.max(...i),a=Math.min(...s),c=Math.max(...s);e.add(n.box(o-r+2,3,c-a+2,n.blackPlasticMaterial,new v((r+o)/2,2.5,(a+c)/2)));for(const l of t)e.add(n.lead([new v(l.dx*q,Ot,l.dy*q),new v(l.dx*q,1.2,l.dy*q)]));return e}function dM(n,t){var a;const e=Sd(t),i=t.mounting==="bottom",s=e?bd(e,t.rows,t.cols):[{dx:0,dy:0}];if(e){const c=ta({x:t.anchorX,y:t.anchorY}),l=wd(e,{at:c,rotation:t.rotationAngle,rows:t.rows,cols:t.cols});for(const h of l.pins)n.solder(pe(h.x),pe(h.y),i)}else n.solder(t.anchorX,t.anchorY);const r=Ed(t);let o;switch(r){case"transistor":o=rr(n,t.value);break;case"mosfet":o=Gi(n,t.value);break;case"power-transistor":o=Gi(n,t.value);break;case"regulator-7805":o=Gi(n,t.value||"7805");break;case"regulator-lm317":o=Gi(n,t.value||"LM317");break;case"regulator-ld1117":o=Gi(n,t.value||"1117");break;case"regulator-7809":case"regulator-7812":case"regulator-7815":case"regulator-7905":case"regulator-7912":case"regulator-7915":o=Gi(n,t.value||(e==null?void 0:e.fallbackLabel));break;case"transistor-to126":o=iM(n,t.value);break;case"regulator-78l05":o=rr(n,t.value||"78L05");break;case"ds18b20":o=rr(n,t.value||"DS18B20");break;case"lm35":o=rr(n,t.value||"LM35");break;case"potentiometer":o=lM(n,t.value);break;case"header-pins":o=cM(n,t.rows,t.cols);break;default:o=r===Td&&e?Dh(n,e,e.name,t.mounting==="wire-legs").group:(a=aM(n,{...t,definitionId:r},e,s))!=null?a:hM(n,s)}if(t.mounting==="removable"){const c=ma(n,s);o.position.y=Es,c.add(o),o=c}return o.position.copy(n.frame.point(t.anchorX,t.anchorY)),i&&(o.scale.y=-1,o.position.y=ye),o.rotation.y=-t.rotationAngle*Math.PI/180,o}const wo=2.4,uM={pin:[2.5,16.5],socket:[8.5,20.5],jst:[1.6,10]},fM=3.6,pM=3.6,mM=2.9,Ko=3,Bh=1,$o=3,Al=10,Rl=3.5,gM=2.5,Pl="#777676",Eo=.15,_M=1.5,xM=.7,vM=14*2.54/50,Cl=6,MM=.3,yr=.3,yM=n=>.9+.65*n,SM=.004,Hn=([n,t])=>`${n},${t}`,qi=(n,t)=>n[0]===t[0]&&n[1]===t[1];function Hh(n,t){return t.map(([e,i])=>({x:n.x(pe(e)),z:n.z(pe(i))}))}function Gh(n,t){return Vh(Hh(n,t))}function Vh(n,t=vM){const e=n.filter((s,r,o)=>r===0||Math.hypot(s.x-o[r-1].x,s.z-o[r-1].z)>1e-6);if(e.length<3)return e;const i=[e[0]];for(let s=1;s<e.length-1;s++){const[r,o,a]=[e[s-1],e[s],e[s+1]],c=Math.hypot(o.x-r.x,o.z-r.z),l=Math.hypot(a.x-o.x,a.z-o.z),h=Math.min(t,c/2,l/2),d={x:o.x-(o.x-r.x)/c*h,z:o.z-(o.z-r.z)/c*h},f={x:o.x+(a.x-o.x)/l*h,z:o.z+(a.z-o.z)/l*h};for(let u=0;u<=Cl;u++){const g=u/Cl;i.push({x:d.x*(1-g)*(1-g)+o.x*2*(1-g)*g+f.x*g*g,z:d.z*(1-g)*(1-g)+o.z*2*(1-g)*g+f.z*g*g})}}return i.push(e[e.length-1]),i}function bM(n){const t=[{...n[0],s:0}];let e=0;for(let i=1;i<n.length;i++){const s=n[i-1],r=n[i],o=Math.hypot(r.x-s.x,r.z-s.z);if(o<1e-6)continue;const a=Math.max(1,Math.ceil(o/MM));for(let c=1;c<=a;c++){const l=c/a;t.push({x:s.x+(r.x-s.x)*l,z:s.z+(r.z-s.z)*l,s:e+o*l})}e+=o}return t}const Ma=class{constructor(){Lt(this,"cells",new Map);Lt(this,"stamp",0);Lt(this,"seen",new WeakMap)}add(t,e,i){for(let s=1;s<e.length;s++){const r=e[s-1],o=e[s],a={ax:r.x,az:r.z,ah:r.h,bx:o.x,bz:o.z,bh:o.h,radius:i,wire:t},c=i;for(const l of this.cellsAround(Math.min(r.x,o.x)-c,Math.min(r.z,o.z)-c,Math.max(r.x,o.x)+c,Math.max(r.z,o.z)+c)){const h=this.cells.get(l);h?h.push(a):this.cells.set(l,[a])}}}*cellsAround(t,e,i,s){const r=Ma.CELL;for(let o=Math.floor(t/r);o<=Math.floor(i/r);o++)for(let a=Math.floor(e/r);a<=Math.floor(s/r);a++)yield`${o},${a}`}near(t,e,i,s){var o;const r=++this.stamp;for(const a of this.cellsAround(t-i,e-i,t+i,e+i))for(const c of(o=this.cells.get(a))!=null?o:[])this.seen.get(c)!==r&&(this.seen.set(c,r),s(c))}};let lr=Ma;Lt(lr,"CELL",2);function wM(n,t,e){const i=n.bx-n.ax,s=n.bz-n.az,r=i*i+s*s,o=r?Math.max(0,Math.min(1,((t-n.ax)*i+(e-n.az)*s)/r)):0;return{distance:Math.hypot(t-(n.ax+i*o),e-(n.az+s*o)),height:n.ah+(n.bh-n.ah)*o}}function EM(n){if(n.length<3)return n;const t=new Uint8Array(n.length);t[0]=t[n.length-1]=1;const e=[[0,n.length-1]],i=new v,s=new v;for(;e.length;){const[r,o]=e.pop();i.subVectors(n[o],n[r]);const a=i.lengthSq();let c=-1,l=SM;for(let h=r+1;h<o;h++){s.subVectors(n[h],n[r]);const d=a?Math.max(0,Math.min(1,s.dot(i)/a)):0,f=s.addScaledVector(i,-d).length();f>l&&([c,l]=[h,f])}c>0&&(t[c]=1,e.push([r,c],[c,o]))}return n.filter((r,o)=>t[o])}function va(n){const t=Sr(n);return t.slice(1).map((e,i)=>[t[i],e])}function TM(n,[t,e]){return(e[0]-t[0])*(n[1]-t[1])-(e[1]-t[1])*(n[0]-t[0])!==0?!1:Math.min(t[0],e[0])<=n[0]&&n[0]<=Math.max(t[0],e[0])&&Math.min(t[1],e[1])<=n[1]&&n[1]<=Math.max(t[1],e[1])}const AM=([n,t],[e,i])=>(t[0]-n[0])*(i[1]-e[1])-(t[1]-n[1])*(i[0]-e[0])===0;function To(n,t){const e=va(n);return t==="from"?e[0]:e[e.length-1]}function RM(n,t){return qi(n.from,t)||qi(n.to,t)?[]:va(n).filter(e=>TM(t,e))}function PM(n,t){var g,_,m,p,y;const e=Lo(n),i=x=>new Set(x.flatMap(M=>M.pins.map(w=>Hn(w.at)))),s=i(e),r=i(e.filter(x=>x.side!=="bottom")),o=Ad(n),a=n.wires.map((x,M)=>({wire:x,index:M})).filter(({wire:x})=>!Io(x)),c=new Map;for(const{wire:x,index:M}of a)for(const w of["from","to"]){const b=Hn(x[w]);c.set(b,[...(g=c.get(b))!=null?g:[],{index:M,end:w}])}const l=new Set(s);for(const x of n.wires)if(Io(x))for(const M of Qo(x))l.add(Hn(M));const h=x=>{var M,w;return`${rs(x)}|${((M=x.color)!=null?M:Pl).toLowerCase()}|${(w=x.width)!=null?w:or}`},d=x=>{var w;const M=(w=c.get(x))!=null?w:[];return M.length===2&&M[0].index!==M[1].index&&!l.has(x)&&h(n.wires[M[0].index])===h(n.wires[M[1].index])},f=[];for(const x of[!1,!0]){const M=new lr;let w=0;const b=a.filter(({wire:L})=>rs(L)===x),T=L=>!x&&Rd(L,n.board);for(const{wire:L,index:S}of[...b.filter(({wire:A})=>!T(A)),...b.filter(({wire:A})=>T(A))]){const A=(_=L.width)!=null?_:or,D=Yo(A),z=T(L),G=z?CM(o[S],t,n):{},C=bM(z?LM(t,L,G):Gh(t,Sr(L))),N=C[C.length-1].s,B=st=>!Vl(n.board,L[st])&&s.has(Hn(L[st])),K=z?IM(C,Dl(G.from,D,B("from")),Dl(G.to,D,B("to"))):C.map(()=>D),H=K.slice(),X=[];for(const st of z?[]:["from","to"]){const ut=L[st],Tt=To(L,st),vt=st==="from"?Tt[1]:Tt[0],Mt=vt[0]-ut[0],I=vt[1]-ut[1];for(const ot of a){if(ot.index>=S||rs(ot.wire)!==x)continue;const $=RM(ot.wire,ut),ct=["from","to"].filter(R=>qi(ot.wire[R],ut)).map(R=>To(ot.wire,R)),Z=[...$,...ct];if(!Z.length)continue;const At=Z.map(([R,E])=>{if(ct.length){const et=qi(R,ut)?E:R;if(Mt*(et[0]-ut[0])+I*(et[1]-ut[1])<=0)return 1}const O=E[0]-R[0],nt=E[1]-R[1];return Math.abs(Mt*nt-I*O)/(Math.hypot(Mt,I)*Math.hypot(O,nt))});if(At.includes(0))continue;const ht=Math.min(6,(D+Yo((m=ot.wire.width)!=null?m:or)+Eo+.3)/Math.max(.25,Math.min(...At)));X.push(st==="from"?{wire:ot.index,from:0,to:ht}:{wire:ot.index,from:N-ht,to:N})}}C.forEach((st,ut)=>{M.near(st.x,st.z,D+w+Eo,Tt=>{if(X.some(ot=>ot.wire===Tt.wire&&st.s>=ot.from&&st.s<=ot.to))return;const vt=D+Tt.radius+Eo,{distance:Mt,height:I}=wM(Tt,st.x,st.z);Mt>=vt||(H[ut]=Math.max(H[ut],I+Math.sqrt(vt*vt-Mt*Mt)))})});for(const st of va(L)){const[ut,Tt]=st,vt=Math.max(Math.abs(Tt[0]-ut[0]),Math.abs(Tt[1]-ut[1]));for(let Mt=0;Mt<=vt;Mt++){const I=[ut[0]+(Tt[0]-ut[0])*Mt/vt,ut[1]+(Tt[1]-ut[1])*Mt/vt];if(!Number.isInteger(I[0])||!Number.isInteger(I[1])||qi(I,L.from)||qi(I,L.to))continue;const ot=Hn(I),$=((p=c.get(ot))!=null?p:[]).filter(ht=>ht.index!==S);if(!((x?s:r).has(ot)||$.some(ht=>{const R=n.wires[ht.index];return!(ht.index>S&&rs(R)===x&&AM(To(R,ht.end),st))})))continue;const Z=t.x(pe(I[0])),At=t.z(pe(I[1]));C.forEach((ht,R)=>{Math.hypot(ht.x-Z,ht.z-At)<=xM&&(H[R]=Math.max(H[R],_M+D))})}}const j=H.slice();H.forEach((st,ut)=>{const Tt=st-K[ut];if(Tt<=1e-4)return;const vt=yM(Tt);for(let Mt=ut-1;Mt>=0&&C[ut].s-C[Mt].s<yr+vt;Mt--)j[Mt]=Math.max(j[Mt],K[Mt]+Tt*Nl(C[ut].s-C[Mt].s,vt));for(let Mt=ut+1;Mt<C.length&&C[Mt].s-C[ut].s<yr+vt;Mt++)j[Mt]=Math.max(j[Mt],K[Mt]+Tt*Nl(C[Mt].s-C[ut].s,vt))}),M.add(S,C.map((st,ut)=>({x:st.x,z:st.z,h:j[ut]})),D),w=Math.max(w,D);const Q=C.map((st,ut)=>new v(st.x,x?ye-j[ut]:j[ut],st.z));z&&DM(Q,G,t,D);const lt=EM(Q),Y={from:d(Hn(L.from)),to:d(Hn(L.to))},tt=z?UM(lt,G):lt,mt=st=>x?s.has(Hn(L[st])):z&&B(st),wt={from:mt("from"),to:mt("to")};f.push({index:S,line:tt,radius:D,color:(y=L.color)!=null?y:Pl,width:A,bottom:x,joined:Y,fitted:G,onPin:wt})}}const u=new Map(f.map(x=>[x.index,x]));for(const[x,M]of c){if(!d(x))continue;const w=M.map(({index:L,end:S})=>{const A=u.get(L).line;return S==="from"?A[0]:A[A.length-1]}),T=rs(n.wires[M[0].index])?Math.min(...w.map(L=>L.y)):Math.max(...w.map(L=>L.y));for(const L of w)L.y=T}return f.sort((x,M)=>x.index-M.index)}function CM(n={},t,e){const i=s=>Vl(e.board,s.at)?0:vr;return{...n.from?{from:Ll(n.from,t,i(n.from))}:{},...n.to?{to:Ll(n.to,t,i(n.to))}:{}}}function Ll(n,t,e){var l,h;const[i,s]=(l=n.facing)!=null?l:[0,1];if(n.kind==="screw"){const d=(h=n.reach)!=null?h:1,f=n.definitionId.startsWith("screw-terminal-254")?mM:pM;return{kind:"screw",opening:new v(t.x(pe(n.at[0]+i*d)),f+e,t.z(pe(n.at[1]+s*d))),inward:new v(-i,0,-s)}}const[r,o]=uM[n.kind],a=n.kind==="jst"?fM:wo,c=Math.abs(i)>Math.abs(s);return{kind:"plug",bottom:n.bottom,at:new v(t.x(pe(n.at[0])),e,t.z(pe(n.at[1]))),base:r+e,top:o+e,across:c?a:wo,deep:c?wo:a,pale:n.kind==="jst"}}function LM(n,t,e){var s,r;const i=Hh(n,Sr(t));return((s=e.to)==null?void 0:s.kind)==="screw"&&i.splice(i.length-1,1,...Il(e.to,i[i.length-2])),((r=e.from)==null?void 0:r.kind)==="screw"&&i.splice(0,1,...Il(e.from,i[1]).reverse()),Vh(i,gM)}function Il(n,t){const e={x:n.opening.x,z:n.opening.z};if(t){const i=t.x-e.x,s=t.z-e.z,r=-(i*n.inward.x+s*n.inward.z),o=Math.abs(i*n.inward.z-s*n.inward.x);if(r>.5&&o<.05)return[e]}return[{x:e.x-n.inward.x*Ko,z:e.z-n.inward.z*Ko},e]}function Dl(n,t,e=!1){return(n==null?void 0:n.kind)==="plug"?{height:n.top+Bh+$o,hold:$o}:(n==null?void 0:n.kind)==="screw"?{height:n.opening.y,hold:Ko}:e?{height:tx,hold:Rl}:{height:t,hold:Rl}}function IM(n,t,e){const i=n[n.length-1].s,s=Math.min(1,i*.8/Math.max(1e-6,t.hold+e.hold)),r=t.hold*s,o=i-e.hold*s;return n.map(({s:a})=>{const c=o>r?Math.min(1,Math.max(0,(a-r)/(o-r))):a>=o?1:0;return t.height+(e.height-t.height)*c*c*(3-2*c)})}function DM(n,t,e,i){const s=a=>(a==null?void 0:a.kind)==="plug"&&!!a.bottom,r=s(t.from),o=s(t.to);if(!(!r&&!o)){for(const a of[t.from,t.to])(a==null?void 0:a.kind)!=="plug"||!a.bottom||(a.top=ye-a.top,a.base=ye-a.base);r||n.reverse();for(const a of n){if(!(r&&o)&&(Math.abs(a.x)>e.width/2+i||Math.abs(a.z)>e.depth/2+i))break;a.y=ye-a.y}r||n.reverse()}}function UM(n,t){var i,s;let e=n;return((i=t.from)==null?void 0:i.kind)==="plug"&&(e=Ul(e,t.from)),((s=t.to)==null?void 0:s.kind)==="plug"&&(e=Ul([...e].reverse(),t.to).reverse()),e}function Ul(n,t){const e=new v(t.at.x,t.top,t.at.z),i=t.bottom?-1:1,s=new v(t.at.x,t.top+i*Bh,t.at.z),r=NM(n,$o),o=r[0],a=r.length>1?r[1].clone().sub(o):new v(o.x-e.x,0,o.z-e.z);a.lengthSq()<1e-9&&a.set(1,0,0),a.normalize();const c=s.distanceTo(o)*.39,l=s.clone().add(new v(0,i*c,0)),h=o.clone().addScaledVector(a,-c),d=[];for(let f=1;f<Al;f++){const u=f/Al,g=1-u;d.push(s.clone().multiplyScalar(g*g*g).addScaledVector(l,3*g*g*u).addScaledVector(h,3*g*u*u).addScaledVector(o,u*u*u))}return[e,s,...d,...r]}function NM(n,t){let e=t;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>e)return[n[i-1].clone().lerp(n[i],e/s),...n.slice(i)];e-=s}return[n[n.length-1].clone()]}function Nl(n,t){if(n<=yr)return 1;const e=(n-yr)/t;return e>=1?0:(1+Math.cos(Math.PI*e))/2}function OM(n,t,e){return Gh(n,t).map(i=>new v(i.x,e,i.z))}function FM(n,t=()=>!1){const e=new Set,i=new Set;n.traverse(r=>{const o=r;if(!(!o.geometry||!o.material||o.userData.mark)){t(o.geometry)||e.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:[o.material])t(a)||i.add(a)}});const s=new Set;for(const r of i){const o=r;for(const a of Object.keys(o)){const c=o[a];c instanceof De&&s.add(c)}r.dispose()}e.forEach(r=>r.dispose()),s.forEach(r=>r.dispose())}const jo=Od;function Ao(n,...t){const e={...n};for(const i of["ref","instanceId",...t])delete e[i];return e}function Jo(n){switch(n.kind){case"ic":return{key:`ic:${JSON.stringify(Ao(n.entry,"at"))}`,at:n.entry.at};case"standard-component":{const{from:t,to:e}=n.entry;return{key:`standard:${JSON.stringify({...Ao(n.entry,"from","to"),span:[e[0]-t[0],e[1]-t[1]]})}`,at:t}}case"advanced-component":return{key:`advanced:${JSON.stringify(Ao(n.entry,"at"))}`,at:n.entry.at}}}function Wh(n,t,e=t.entry.ref){switch(t.kind){case"ic":return Fx(n,ox(t.entry,e));case"standard-component":return Qx(n,ax(t.entry,e));case"advanced-component":return dM(n,cx(t.entry,e))}}const zM=n=>{var t;return(t=n.entry.instanceId)!=null?t:`ref:${n.entry.ref}`};function BM(n){n.traverse(t=>{const e=t.material;t.castShadow=!(e&&!Array.isArray(e)&&e.transparent)})}class ny{constructor(){Lt(this,"root",new at);Lt(this,"frame",new rl({type:"perfboard",cols:0,rows:0}));Lt(this,"kit",new ol(this.frame));Lt(this,"boardKey","");Lt(this,"boardGroup");Lt(this,"parts",[]);Lt(this,"partsGroup",new at);Lt(this,"wireKey","");Lt(this,"wires",[]);Lt(this,"wiresGroup",new at);Lt(this,"solderPathsGroup",new at);Lt(this,"jointsKey","");Lt(this,"joints");Lt(this,"boardPx",{width:0,height:0});Lt(this,"sockets",{headers:new Set,socket:new Map,users:new Map});this.root.name="Perfboard",this.partsGroup.name="Parts",this.wiresGroup.name="Wires",this.solderPathsGroup.name="Solder paths",this.root.add(this.partsGroup,this.wiresGroup,this.solderPathsGroup)}get partCount(){return this.parts.length}get wireCount(){return this.wires.filter(t=>!t.key.startsWith("solder:")).length}get sceneKit(){return this.kit}update(t){let e=!1;const i=new rl(t.board);i.sizeKey!==this.frame.sizeKey&&(this.clear(),this.frame=i,this.kit=new ol(this.frame),e=!0);const s=JSON.stringify(t.board);return s!==this.boardKey&&(this.boardKey=s,this.boardGroup&&this.dispose3d(this.boardGroup),this.boardGroup=_x(this.kit,sx(t)),this.boardGroup.name="Board",this.root.add(this.boardGroup),e=!0),this.boardPx={width:t.board.cols*ri,height:t.board.rows*ri},this.updateParts(t)&&(e=!0),this.updateWires(t)&&(e=!0),this.updateJoints()&&(e=!0),e}updateParts(t){const e=Pd(t),i=Lo(t);this.sockets=Cd(t,i);const s=Ld(t,i),r=Id(t,s),o=Dd(t).map(u=>(u.kind!=="standard-component"&&(u.entry={...u.entry,mounting:r.get(u.entry.ref)}),{part:u,...Jo(u),identity:zM(u)})),a=new Set(this.parts),c=new Map;for(const u of o){const g=this.parts.find(_=>a.has(_)&&_.identity===u.identity&&_.key===u.key);g&&(c.set(u,g),a.delete(g))}for(const u of o){if(c.has(u))continue;const g=this.parts.find(_=>a.has(_)&&_.key===u.key);g&&(c.set(u,g),a.delete(g))}let l=a.size>0;for(const u of a)this.dispose3d(u.holder);let h;const d=u=>{var g;return(g=(h!=null?h:h=ix(t)).get(u))!=null?g:u},f=[];for(const u of o){let g=c.get(u);if(!g){const{built:p,holes:y}=this.kit.capture(()=>Wh(this.kit,u.part,d(u.part.entry.ref))),x=new at;p&&x.add(p),BM(x),this.partsGroup.add(x),g={key:u.key,builtAt:u.at,at:u.at,holder:x,holes:y,ref:"",identity:u.identity,bounds:new Un,lift:0},g.bounds.setFromObject(x),l=!0}if(g.at[0]!==u.at[0]||g.at[1]!==u.at[1]){const p=new v((u.at[0]-g.at[0])*q,0,(u.at[1]-g.at[1])*q);g.holder.position.add(p),g.bounds.translate(p),g.at=u.at,l=!0}const _=u.part.entry.ref,m=e.has(_)?vr:s.has(_)?Es:0;if(g.lift!==m){const p=new v(0,m-g.lift,0);g.holder.position.add(p),g.bounds.translate(p),g.lift=m,l=!0}g.ref!==u.part.entry.ref&&(g.ref=u.part.entry.ref,g.holder.name=d(g.ref)),g.identity=u.identity,g.bottom=jo(u.part),g.holder.userData.pick={kind:"part",ref:g.ref},f.push(g)}return this.parts=f,l}partHoles(t){const e=t.at[0]-t.builtAt[0],i=t.at[1]-t.builtAt[1];return!e&&!i?t.holes:t.holes.map(s=>({...s,px:s.px+e*ri,py:s.py+i*ri,x:s.x+e*q,z:s.z+i*q}))}updateWires(t){var c;const e=this.parts.flatMap(l=>this.partHoles(l).map(h=>(l.bottom?"bottom:":"")+qo(h.px,h.py))).sort(),i=`${JSON.stringify(t.wires)}|${e.join(";")}`;if(i===this.wireKey)return!1;this.wireKey=i;const s=PM(t,this.frame),r=new Map(s.map(l=>[l.index,l])),o=new Map;for(const l of this.wires)o.set(l.key,[...(c=o.get(l.key))!=null?c:[],l]);const a=[];t.wires.forEach((l,h)=>{var m,p,y;const d=r.get(h),f=Io(l)?rx(l):void 0,u=f?()=>bx(this.kit,f):d?()=>Cx(this.kit,d):void 0;if(!u)return;const g=f?`solder:${JSON.stringify(f.points)}`:`jumper:${d==null?void 0:d.color}:${d==null?void 0:d.radius}:${d==null?void 0:d.joined.from}:${d==null?void 0:d.joined.to}:${JSON.stringify(d==null?void 0:d.onPin)}:${JSON.stringify((m=d==null?void 0:d.fitted)!=null?m:{})}:`+((p=d==null?void 0:d.line.map(x=>`${x.x.toFixed(3)},${x.y.toFixed(3)},${x.z.toFixed(3)}`).join(" "))!=null?p:"");let _=(y=o.get(g))==null?void 0:y.shift();if(!_){const{built:x,holes:M}=this.kit.capture(u);(f?this.solderPathsGroup:this.wiresGroup).add(x),_={key:g,object:x,holes:M,index:h,bounds:new Un().setFromObject(x)}}_.index=h,_.object.userData.pick={kind:"wire",index:h},a.push(_)});for(const l of o.values())for(const h of l)this.dispose3d(h.object);return this.wires=a,!0}updateJoints(){var o;const t=new Map;if(this.boardKey.includes('"breadboard"'))return this.joints?(this.dispose3d(this.joints),this.joints=void 0,this.jointsKey="",!0):!1;const{width:e,height:i}=this.boardPx,s=a=>{var l;if(a.px<=0||a.py<=0||a.px>=e||a.py>=i)return;const c=qo(a.px,a.py);(l=t.get(c))!=null&&l.top||t.set(c,a)};for(const a of this.parts)for(const c of this.partHoles(a))s(c);for(const a of this.wires.flatMap(c=>c.holes))s(a);const r=Array.from(t,([a,c])=>c.top?`top:${a}`:a).sort().join(";");return r===this.jointsKey?!1:(this.jointsKey=r,this.joints&&this.dispose3d(this.joints),this.joints=(o=wx(this.kit,Array.from(t.values())))!=null?o:void 0,this.joints&&(this.joints.name="Solder joints",this.root.add(this.joints)),!0)}pickTargets(){return[...this.parts.map(t=>({object:t.holder,bounds:t.bounds,item:{kind:"part",ref:t.ref},bottom:t.bottom})),...this.wires.map(t=>({object:t.object,bounds:t.bounds,item:{kind:"wire",index:t.index}}))]}liftAt([t,e]){const{width:i,height:s}=this.boardPx,[r,o]=[t*ri,e*ri];return r>=0&&o>=0&&r<i&&o<s?0:vr}liftFor(t){if(jo(t)||t.kind==="advanced-component"&&t.entry.cornerMount)return 0;const e=this.liftAt(Jo(t).at);if(e||t.kind==="advanced-component"&&Ud(t.entry))return e;const[i]=Lo({placedIcs:t.kind==="ic"?[t.entry]:[],placedStandardComponents:t.kind==="standard-component"?[t.entry]:[],placedAdvancedComponents:t.kind==="advanced-component"?[t.entry]:[]});return(i==null?void 0:i.known)&&Nd(this.sockets,i.pins)?Es:0}partLift(t){var e,i;return(i=(e=this.parts.find(s=>s.ref===t))==null?void 0:e.lift)!=null?i:0}partObject(t){var e;return(e=this.parts.find(i=>i.ref===t))==null?void 0:e.holder}partIsUnder(t){var e;return!!((e=this.parts.find(i=>i.ref===t))!=null&&e.bottom)}partBounds(t){var e;return(e=this.parts.find(i=>i.ref===t))==null?void 0:e.bounds}wireObject(t){var e;return(e=this.wires.find(i=>i.index===t))==null?void 0:e.object}partBoxes(){return this.parts.map(t=>({ref:t.ref,bounds:t.bounds}))}isPinMaterial(t){return this.kit.isPinMaterial(t)}dispose3d(t){t.removeFromParent(),FM(t,e=>this.kit.isShared(e))}clear(){for(const t of this.parts)this.dispose3d(t.holder);for(const t of this.wires)this.dispose3d(t.object);for(const t of[this.boardGroup,this.joints])t&&this.dispose3d(t);this.parts=[],this.wires=[],this.boardGroup=this.joints=void 0,this.boardKey=this.wireKey=this.jointsKey="",this.kit.dispose()}dispose(){this.clear(),this.root.removeFromParent()}}const si="#38bdf8",Ro="#e879f9",Ol="#ef6a54",Po="#f1f5f9",HM="#eaa96a",Fl={selected:3,net:2,erase:1,hover:0};function Gn(n,t,e){return new $n({uniforms:{color:{value:new Jt(n)},base:{value:t},rim:{value:e}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }`,fragmentShader:`
      uniform vec3 color;
      uniform float base;
      uniform float rim;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        gl_FragColor = vec4(color, clamp(base + rim * pow(1.0 - facing, 2.0), 0.0, 1.0));
      }`,transparent:!0,depthWrite:!1,side:Me,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})}function Vn(n){return n.depthTest=!1,n.depthWrite=!1,n.transparent=!0,n}const Vi=n=>(n.userData.mark=!0,n.traverse(t=>{t.userData.mark=!0}),n),Co=.03;function GM(n){return Object.values(n).filter(e=>e instanceof De)}class iy{constructor(t){Lt(this,"root",Vi(new at));Lt(this,"glows",{selected:Gn(si,.3,.85),net:Gn(Ro,.32,.75),hover:Gn(Po,.14,.7),erase:Gn(Ol,.36,.75)});Lt(this,"throughGlows",{selected:Vn(Gn(si,.3,.3)),net:Vn(Gn(Ro,.32,.3)),hover:Vn(Gn(Po,.2,.3)),erase:Vn(Gn(Ol,.36,.3))});Lt(this,"glowing",new Map);Lt(this,"ringMaterials",new Map);Lt(this,"ring",new yn(1.08,1.42,32).rotateX(-Math.PI/2));Lt(this,"wideRing",new yn(1.55,1.9,36).rotateX(-Math.PI/2));Lt(this,"disc",new Ps(.62,24).rotateX(-Math.PI/2));Lt(this,"discRim",new yn(.62,.86,24).rotateX(-Math.PI/2));Lt(this,"transient",new at);Lt(this,"routeKey","");Lt(this,"fromBelow",!1);Lt(this,"route");Lt(this,"ratsnestKey","");Lt(this,"ratsnest");Lt(this,"holeLabelsKey","");Lt(this,"holeLabels");Lt(this,"ghosts",new Map);Lt(this,"ghostUse",0);Lt(this,"ghostKit");this.model=t,this.root.name="Marks",this.root.add(this.transient)}get frame(){return this.model.frame}ringMaterial(t,e=.95){const i=`${t}/${e}`;let s=this.ringMaterials.get(i);return s||(s=Vn(new pn({color:t,opacity:e,side:Me})),this.ringMaterials.set(i,s)),s}faceY(t){return this.fromBelow?ye-t:t}holePoint([t,e],i=Co){return this.frame.point(pe(t),pe(e),this.faceY(i))}update(t,e=!1){var i,s;this.fromBelow=e,this.updateGlows(t),this.updateGhosts((i=t.ghosts)!=null?i:[]),this.updateRoute(t.route),this.updateRatsnest((s=t.ratsnest)!=null?s:[]),this.updateTransient(t)}updateGlows(t){var a,c,l,h;const e=new Map,i=new Set,s=(d,f)=>{if(!d)return;const u=e.get(d);(!u||Fl[f]>Fl[u])&&e.set(d,f)},r=d=>{if(d.kind!=="part")return d.kind==="wire"?this.model.wireObject(d.index):void 0;const f=this.model.partObject(d.ref);return f&&!this.fromBelow&&this.model.partIsUnder(d.ref)&&i.add(f),f};for(const d of(a=t.hovered)!=null?a:[])s(r(d),t.hoverTone==="erase"?"erase":"hover");for(const d of(l=(c=t.highlight)==null?void 0:c.wires)!=null?l:[])s(this.model.wireObject(d),"net");for(const d of(h=t.selected)!=null?h:[])s(r(d),"selected");const o=(d,f)=>(i.has(d)?this.throughGlows:this.glows)[f];for(const[d,{glow:f,overlays:u}]of this.glowing){const g=e.get(d);if(!(g&&o(d,g)===f)){for(const _ of u)_.removeFromParent();this.glowing.delete(d)}}for(const[d,f]of e){if(this.glowing.has(d))continue;const u=o(d,f),g=[],_=[];d.traverse(m=>{const p=m;if(!p.isMesh||p.userData.mark||p.isInstancedMesh)return;const y=p.material;!Array.isArray(p.material)&&y.transparent&&y.map||_.push(p)});for(const m of _){const p=new dt(m.geometry,u);p.userData.mark=!0,p.renderOrder=5,p.raycast=()=>{},m.add(p),g.push(p)}this.glowing.set(d,{glow:u,overlays:g})}}updateGhosts(t){for(const i of this.ghosts.values())i.holder.visible=!1;this.ghostKit&&this.ghostKit!==this.model.sceneKit&&this.clearGhosts(),this.ghostKit=this.model.sceneKit;for(const i of t){const{key:s,at:r}=Jo(i);let o=this.ghosts.get(s);if(!o){const c=this.model.sceneKit,{built:l}=c.capture(()=>Wh(c,i)),h=new at;l&&h.add(l);const d=[],f=new Set,u=new Set,g=_=>{GM(_).forEach(p=>f.add(p)),c.isShared(_)||u.add(_);const m=_.clone();return m.transparent=!0,m.opacity=Math.min(m.opacity,1)*.5,m.depthWrite=!1,d.push(m),m};h.traverse(_=>{const m=_;!m.isMesh||(m.castShadow=!1,m.raycast=()=>{},m.material=Array.isArray(m.material)?m.material.map(g):g(m.material))}),u.forEach(_=>_.dispose()),Vi(h),o={holder:h,builtAt:r,used:0,materials:d,textures:Array.from(f)},this.ghosts.set(s,o),this.root.add(h)}o.holder.position.set((r[0]-o.builtAt[0])*q,this.model.liftFor(i),(r[1]-o.builtAt[1])*q);const a=jo(i)&&!this.fromBelow;for(const c of o.materials)c.depthTest=!a;o.holder.visible=!0,o.used=++this.ghostUse}const e=Array.from(this.ghosts.entries()).sort((i,s)=>s[1].used-i[1].used).slice(6);for(const[i,s]of e)this.disposeGhost(s),this.ghosts.delete(i)}disposeGhost(t){t.holder.removeFromParent(),t.holder.traverse(e=>{const i=e;i.isMesh&&!this.model.sceneKit.isShared(i.geometry)&&i.geometry.dispose()}),t.materials.forEach(e=>e.dispose()),t.textures.forEach(e=>e.dispose())}clearGhosts(){for(const t of this.ghosts.values())this.disposeGhost(t);this.ghosts.clear()}updateRoute(t){var o,a;const e=t&&t.points.length>1?`${this.fromBelow}|${JSON.stringify(t)}`:"";if(e===this.routeKey||(this.routeKey=e,this.route&&(this.route.removeFromParent(),this.route.traverse(c=>{const l=c;!l.isMesh||(l.geometry.dispose(),l.material.dispose())}),this.route=void 0),!t||t.points.length<2))return;const i=new at,s=(c,l,h)=>{const d=new dt(c,l);d.renderOrder=h,d.raycast=()=>{},i.add(d)},r=(c,l)=>new pn({color:c,transparent:!0,opacity:l,depthWrite:!1});if(t.kind==="solder"){const c=(h,d)=>{const f=t.points.map(([g,_])=>this.frame.point(pe(g),pe(_),0)),u=fi([f],h,12);return u.scale(1,d/(2*h),1),u.translate(0,this.faceY(d/2+.02),0),u};s(c(.72,.36),r("#1e293b",.55),6),s(c(.5,.42),r("#e5e9ee",.95),7);const l=Qo({from:t.points[0],to:t.points[t.points.length-1],via:t.points.slice(1,-1)});for(const h of l){const d=new ln(.82,20,10);d.scale(1,.32,1);const f=this.holePoint(h,.2);d.translate(f.x,f.y,f.z),s(d,r("#f1f5f9",.95),8)}}else{const c=Yo((o=t.width)!=null?o:or),l=OM(this.frame,t.points,c).map(h=>h.setY(this.faceY(c)));s(fi([l],c,12),r((a=t.color)!=null?a:"#3b82f6",.7),6)}this.route=Vi(i),this.root.add(i)}updateRatsnest(t){const e=t.length?`${this.fromBelow}|${JSON.stringify(t)}`:"";if(e===this.ratsnestKey||(this.ratsnestKey=e,this.ratsnest&&(this.ratsnest.removeFromParent(),this.ratsnest.traverse(c=>{const l=c;!l.isMesh||(l.geometry.dispose(),l.material.dispose())}),this.ratsnest=void 0),!t.length))return;const i=t.some(c=>c.strong),s={strong:[],faint:[]},r=1.1,o=.7;for(const{from:c,to:l,strong:h}of t){const d=this.holePoint(c,0),f=this.holePoint(l,0),u=Math.min(16,3+d.distanceTo(f)*.3),g=Array.from({length:49},(y,x)=>{const M=x/48;return d.clone().lerp(f,M).setY(this.faceY(Math.sin(Math.PI*M)*u+.4))}),_=[0];for(let y=1;y<g.length;y++)_.push(_[y-1]+g[y].distanceTo(g[y-1]));const m=y=>{let x=1;for(;x<g.length-1&&_[x]<y;)x++;const M=_[x]-_[x-1];return g[x-1].clone().lerp(g[x],M?(y-_[x-1])/M:0)},p=_[_.length-1];for(let y=0;y<p;y+=r+o){const x=Math.min(p,y+r),M=[m(y),...g.filter((w,b)=>_[b]>y&&_[b]<x),m(x)];(h||!i?s.strong:s.faint).push(M)}}const a=new at;for(const[c,l]of Object.entries(s)){if(!l.length)continue;const h=new dt(fi(l,c==="strong"?.16:.11,6),Vn(new pn({color:"#fde047",opacity:c==="strong"?.95:.45})));h.renderOrder=8,h.raycast=()=>{},a.add(h)}this.ratsnest=Vi(a),this.root.add(a)}updateTransient(t){var c,l,h,d,f,u;const e=new Set([this.ring,this.wideRing,this.disc,this.discRim]),i=new Set(this.ringMaterials.values());for(const g of[...this.transient.children]){g.removeFromParent();const _=g;_.isInstancedMesh&&_.dispose(),e.has(_.geometry)||_.geometry.dispose();const m=_.material;i.has(m)||m.dispose()}const s=(g,_)=>{g.renderOrder=_,g.raycast=()=>{},this.transient.add(Vi(g))},r=(g,_,m=!1,p=.95)=>{const y=new dt(m?this.wideRing:this.ring,this.ringMaterial(_,p));y.position.copy(this.holePoint(g)),s(y,30)},o=(l=(c=t.highlight)==null?void 0:c.holes)!=null?l:[];if(o.length){const g=new ca(this.ring,this.ringMaterial(Ro),o.length),_=new ae;o.forEach((m,p)=>{const y=this.holePoint(m);g.setMatrixAt(p,_.makeTranslation(y.x,y.y,y.z))}),g.frustumCulled=!1,s(g,29)}for(const g of(h=t.selected)!=null?h:[])g.kind==="hole"&&r(g.at,si);t.startHole&&r(t.startHole,HM);for(const{at:g,color:_}of(d=t.rings)!=null?d:[])r(g,_,!0);for(const g of(f=t.hovered)!=null?f:[])g.kind==="hole"&&r(g.at,Po,!1,.8);const a=t.route;(a==null?void 0:a.ringEnd)&&a.points.length&&r(a.points[a.points.length-1],si,!0);for(const g of(u=t.handles)!=null?u:[]){const _=new dt(this.discRim,this.ringMaterial(si,1));_.position.copy(this.holePoint(g,Co+.6)),s(_,32);const m=new dt(this.disc,this.ringMaterial("#ffffff",1));m.position.copy(_.position),s(m,31)}if(t.box){const{left:g,top:_,right:m,bottom:p}=t.box,y=[[g,_],[m,_],[m,p],[g,p]].map(([T,L])=>this.frame.point(T,L,this.faceY(Co))),x=new Oe,M=[],w=[];y.forEach((T,L)=>{const S=y[(L+1)%4],A=S.clone().sub(T);if(A.lengthSq()<1e-8)return;const D=new v(-A.z,0,A.x).normalize().multiplyScalar(.14),z=M.length/3;for(const G of[T.clone().add(D),T.clone().sub(D),S.clone().add(D),S.clone().sub(D)])M.push(G.x,G.y,G.z);w.push(z,z+1,z+2,z+1,z+3,z+2)}),x.setAttribute("position",new ne(M,3)),x.setIndex(w),s(new dt(x,Vn(new pn({color:si,opacity:.95,side:Me}))),33);const b=new Oe;b.setAttribute("position",new ne(y.flatMap(T=>[T.x,T.y,T.z]),3)),b.setIndex([0,1,2,0,2,3]),s(new dt(b,Vn(new pn({color:si,opacity:.1,side:Me}))),28)}}setHoleLabels(t){var p,y,x;const e=(p=t==null?void 0:t.cols)!=null?p:0,i=(y=t==null?void 0:t.rows)!=null?y:0,s=t?`${e}x${i} ${JSON.stringify((x=t.holeNames)!=null?x:{})}`:"";if(s===this.holeLabelsKey||(this.holeLabelsKey=s,this.holeLabels&&(this.holeLabels.removeFromParent(),this.holeLabels.traverse(M=>{var T;const w=M;if(!w.isMesh)return;w.geometry.dispose();const b=w.material;(T=b.map)==null||T.dispose(),b.dispose()}),this.holeLabels=void 0),!t||!e||!i))return;const{frame:r}=this,o=new at,a=2.4,c=.5,l=1.35,h=(M,w,b,T)=>{const L=Math.min(28,4096/b),[S,A]=T?[b,a]:[a,b],D=In(S*L,A*L,(G,C,N)=>{G.fillStyle="#8a9a91",G.font=`600 ${l*L}px ${Ts}`,G.textAlign="center",G.textBaseline="middle",M.forEach((B,K)=>{const H=(w[K]+b/2)*L;T?G.fillText(B,H,N/2):G.fillText(B,C/2,H)})}),z=new dt(new cn(S,A).rotateX(-Math.PI/2),new pn({map:D,transparent:!0,depthWrite:!1,toneMapped:!1}));return z.raycast=()=>{},z},d=Array.from({length:e},(M,w)=>w),f=Array.from({length:i},(M,w)=>w),u=d.map(M=>Fd(t,M)),g=d.map(M=>r.x(pe(M))),_=f.map(M=>zd(t,M)),m=f.map(M=>r.z(pe(M)));for(const M of[-1,1]){const w=h(u,g,r.width,!0);w.position.set(0,0,M*(r.depth/2+c+a/2));const b=h(_,m,r.depth,!1);b.position.set(M*(r.width/2+c+a/2),0,0),o.add(w,b)}this.holeLabels=Vi(o),this.root.add(o)}setVisible(t){this.root.visible=t;for(const e of this.glowing.values())for(const i of e.overlays)i.visible=t}forgetGlows(){for(const t of this.glowing.values())for(const e of t.overlays)e.removeFromParent();this.glowing.clear()}dispose(){this.setHoleLabels(),this.forgetGlows(),this.clearGhosts(),this.updateRoute(void 0),this.updateRatsnest([]),this.updateTransient({}),this.root.removeFromParent();for(const t of[...Object.values(this.glows),...Object.values(this.throughGlows)])t.dispose();for(const t of this.ringMaterials.values())t.dispose();for(const t of[this.ring,this.wideRing,this.disc,this.discRim])t.dispose()}}export{vs as $,gu as A,ny as B,Jt as C,QM as D,es as E,Me as F,at as G,jM as H,xn as I,re as J,YM as K,qM as L,Ne as M,an as N,Xe as O,on as P,yi as Q,ty as R,si as S,XM as T,Ph as U,v as V,s_ as W,Ua as X,Br as Y,rn as Z,vu as _,KM as a,mn as a0,Fo as a1,zo as a2,Gd as b,Pc as c,oi as d,iy as e,Un as f,J as g,ye as h,q as i,Si as j,Ye as k,JM as l,dt as m,pn as n,ae as o,oh as p,kM as q,ey as r,ZM as s,cn as t,$n as u,Ie as v,a_ as w,$M as x,sh as y,gn as z};
