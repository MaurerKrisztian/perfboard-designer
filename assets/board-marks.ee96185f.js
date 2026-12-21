var Zh=Object.defineProperty;var Kh=(n,e,t)=>e in n?Zh(n,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):n[e]=t;var Le=(n,e,t)=>(Kh(n,typeof e!="symbol"?e+"":e,t),t);import{H as $h,bS as Nl,G as ii,dc as jh,aG as Mr,b0 as $o,g as pt,b1 as Jh,dd as Qh,de as ed,df as Ol,m as td,bP as Fl,dg as nd,t as jo,dh as id,di as Nr,dj as sd,M as rd,c as od,cf as ad,dk as cd,dl as ld,dm as hd,q as dd,z as ud,c0 as _i,dn as fd,dp as pd,c1 as yr,dq as Bl,dr as md,ds as gd,dt as wa,du as _d,a as xd,dv as vd,d5 as Md,dw as yd,aP as Sd,aB as Ro,dx as bd,aH as Po,dy as ss,f as sr,dz as wd,d as zl,dA as Ed,dB as Td,cB as Ad,dC as Rd,dD as Pd,dE as Cd,dF as Ld,dG as Id,da as Dd,db as Ud}from"./part-mentions.bec3252b.js";/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Jo="160",zM={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},HM={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Nd=0,Ea=1,Od=2,Hl=1,Fd=2,Rn=3,Zn=0,qt=1,Mt=2,kn=0,qi=1,Ta=2,Aa=3,Ra=4,Bd=5,oi=100,zd=101,Hd=102,Pa=103,Ca=104,Gd=200,Vd=201,Wd=202,kd=203,Co=204,Lo=205,Xd=206,qd=207,Yd=208,Zd=209,Kd=210,$d=211,jd=212,Jd=213,Qd=214,eu=0,tu=1,nu=2,cr=3,iu=4,su=5,ru=6,ou=7,Gl=0,au=1,cu=2,Xn=0,lu=1,hu=2,du=3,uu=4,fu=5,pu=6,Vl=300,Zi=301,Ki=302,Io=303,Do=304,Sr=306,Uo=1e3,pn=1001,No=1002,Xt=1003,La=1004,Or=1005,sn=1006,mu=1007,_s=1008,qn=1009,gu=1010,_u=1011,Qo=1012,Wl=1013,Vn=1014,Wn=1015,xs=1016,kl=1017,Xl=1018,ci=1020,xu=1021,mn=1023,vu=1024,Mu=1025,li=1026,$i=1027,yu=1028,ql=1029,Su=1030,Yl=1031,Zl=1033,Fr=33776,Br=33777,zr=33778,Hr=33779,Ia=35840,Da=35841,Ua=35842,Na=35843,Kl=36196,Oa=37492,Fa=37496,Ba=37808,za=37809,Ha=37810,Ga=37811,Va=37812,Wa=37813,ka=37814,Xa=37815,qa=37816,Ya=37817,Za=37818,Ka=37819,$a=37820,ja=37821,Gr=36492,Ja=36494,Qa=36495,bu=36283,ec=36284,tc=36285,nc=36286,GM=2300,VM=2301,$l=3e3,hi=3001,wu=3200,Eu=3201,jl=0,Tu=1,on="",It="srgb",In="srgb-linear",ea="display-p3",br="display-p3-linear",lr="linear",dt="srgb",hr="rec709",dr="p3",yi=7680,ic=519,Au=512,Ru=513,Pu=514,Jl=515,Cu=516,Lu=517,Iu=518,Du=519,sc=35044,rc="300 es",Oo=1035,Pn=2e3,ur=2001;class Qi{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;const i=this._listeners;return i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;const s=this._listeners[e];if(s!==void 0){const r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const i=this._listeners[e.type];if(i!==void 0){e.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}}const Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let oc=1234567;const us=Math.PI/180,vs=180/Math.PI;function xi(){const n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]).toLowerCase()}function bt(n,e,t){return Math.max(e,Math.min(t,n))}function ta(n,e){return(n%e+e)%e}function Uu(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Nu(n,e,t){return n!==e?(t-n)/(e-n):0}function fs(n,e,t){return(1-t)*n+t*e}function Ou(n,e,t,i){return fs(n,e,1-Math.exp(-t*i))}function Fu(n,e=1){return e-Math.abs(ta(n,e*2)-e)}function Bu(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function zu(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function Hu(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Gu(n,e){return n+Math.random()*(e-n)}function Vu(n){return n*(.5-Math.random())}function Wu(n){n!==void 0&&(oc=n);let e=oc+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function ku(n){return n*us}function Xu(n){return n*vs}function Fo(n){return(n&n-1)===0&&n!==0}function qu(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function fr(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Yu(n,e,t,i,s){const r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+i)/2),d=o((e+i)/2),h=r((e-i)/2),u=o((e-i)/2),f=r((i-e)/2),g=o((i-e)/2);switch(s){case"XYX":n.set(a*d,c*h,c*u,a*l);break;case"YZY":n.set(c*u,a*d,c*h,a*l);break;case"ZXZ":n.set(c*h,c*u,a*d,a*l);break;case"XZX":n.set(a*d,c*g,c*f,a*l);break;case"YXY":n.set(c*f,a*d,c*g,a*l);break;case"ZYZ":n.set(c*g,c*f,a*d,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Gi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Wt(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const WM={DEG2RAD:us,RAD2DEG:vs,generateUUID:xi,clamp:bt,euclideanModulo:ta,mapLinear:Uu,inverseLerp:Nu,lerp:fs,damp:Ou,pingpong:Fu,smoothstep:Bu,smootherstep:zu,randInt:Hu,randFloat:Gu,randFloatSpread:Vu,seededRandom:Wu,degToRad:ku,radToDeg:Xu,isPowerOfTwo:Fo,ceilPowerOfTwo:qu,floorPowerOfTwo:fr,setQuaternionFromProperEuler:Yu,normalize:Wt,denormalize:Gi};class Q{constructor(e=0,t=0){Q.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(bt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ke{constructor(e,t,i,s,r,o,a,c,l){Ke.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l)}set(e,t,i,s,r,o,a,c,l){const d=this.elements;return d[0]=e,d[1]=s,d[2]=a,d[3]=t,d[4]=r,d[5]=c,d[6]=i,d[7]=o,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],d=i[4],h=i[7],u=i[2],f=i[5],g=i[8],_=s[0],m=s[3],p=s[6],y=s[1],x=s[4],v=s[7],E=s[2],b=s[5],T=s[8];return r[0]=o*_+a*y+c*E,r[3]=o*m+a*x+c*b,r[6]=o*p+a*v+c*T,r[1]=l*_+d*y+h*E,r[4]=l*m+d*x+h*b,r[7]=l*p+d*v+h*T,r[2]=u*_+f*y+g*E,r[5]=u*m+f*x+g*b,r[8]=u*p+f*v+g*T,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8];return t*o*d-t*a*l-i*r*d+i*a*c+s*r*l-s*o*c}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8],h=d*o-a*l,u=a*c-d*r,f=l*r-o*c,g=t*h+i*u+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return e[0]=h*_,e[1]=(s*l-d*i)*_,e[2]=(a*i-s*o)*_,e[3]=u*_,e[4]=(d*t-s*c)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(i*c-l*t)*_,e[8]=(o*t-i*r)*_,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Vr.makeScale(e,t)),this}rotate(e){return this.premultiply(Vr.makeRotation(-e)),this}translate(e,t){return this.premultiply(Vr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Vr=new Ke;function Ql(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function pr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Zu(){const n=pr("canvas");return n.style.display="block",n}const ac={};function ps(n){n in ac||(ac[n]=!0,console.warn(n))}const cc=new Ke().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),lc=new Ke().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Cs={[In]:{transfer:lr,primaries:hr,toReference:n=>n,fromReference:n=>n},[It]:{transfer:dt,primaries:hr,toReference:n=>n.convertSRGBToLinear(),fromReference:n=>n.convertLinearToSRGB()},[br]:{transfer:lr,primaries:dr,toReference:n=>n.applyMatrix3(lc),fromReference:n=>n.applyMatrix3(cc)},[ea]:{transfer:dt,primaries:dr,toReference:n=>n.convertSRGBToLinear().applyMatrix3(lc),fromReference:n=>n.applyMatrix3(cc).convertLinearToSRGB()}},Ku=new Set([In,br]),ot={enabled:!0,_workingColorSpace:In,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(n){if(!Ku.has(n))throw new Error(`Unsupported working color space, "${n}".`);this._workingColorSpace=n},convert:function(n,e,t){if(this.enabled===!1||e===t||!e||!t)return n;const i=Cs[e].toReference,s=Cs[t].fromReference;return s(i(n))},fromWorkingColorSpace:function(n,e){return this.convert(n,this._workingColorSpace,e)},toWorkingColorSpace:function(n,e){return this.convert(n,e,this._workingColorSpace)},getPrimaries:function(n){return Cs[n].primaries},getTransfer:function(n){return n===on?lr:Cs[n].transfer}};function Yi(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Wr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}let Si;class eh{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Si===void 0&&(Si=pr("canvas")),Si.width=e.width,Si.height=e.height;const i=Si.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),t=Si}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=pr("canvas");t.width=e.width,t.height=e.height;const i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);const s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Yi(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){const t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Yi(t[i]/255)*255):t[i]=Yi(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let $u=0;class th{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:$u++}),this.uuid=xi(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(kr(s[o].image)):r.push(kr(s[o]))}else r=kr(s);i.url=r}return t||(e.images[this.uuid]=i),i}}function kr(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?eh.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let ju=0;class Dt extends Qi{constructor(e=Dt.DEFAULT_IMAGE,t=Dt.DEFAULT_MAPPING,i=pn,s=pn,r=sn,o=_s,a=mn,c=qn,l=Dt.DEFAULT_ANISOTROPY,d=on){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ju++}),this.uuid=xi(),this.name="",this.source=new th(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Q(0,0),this.repeat=new Q(1,1),this.center=new Q(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof d=="string"?this.colorSpace=d:(ps("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=d===hi?It:on),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Vl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Uo:e.x=e.x-Math.floor(e.x);break;case pn:e.x=e.x<0?0:1;break;case No:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Uo:e.y=e.y-Math.floor(e.y);break;case pn:e.y=e.y<0?0:1;break;case No:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return ps("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===It?hi:$l}set encoding(e){ps("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===hi?It:on}}Dt.DEFAULT_IMAGE=null;Dt.DEFAULT_MAPPING=Vl;Dt.DEFAULT_ANISOTROPY=1;class ut{constructor(e=0,t=0,i=0,s=1){ut.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r;const c=e.elements,l=c[0],d=c[4],h=c[8],u=c[1],f=c[5],g=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const x=(l+1)/2,v=(f+1)/2,E=(p+1)/2,b=(d+u)/4,T=(h+_)/4,L=(g+m)/4;return x>v&&x>E?x<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(x),s=b/i,r=T/i):v>E?v<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(v),i=b/s,r=L/s):E<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),i=T/r,s=L/r),this.set(i,s,r,t),this}let y=Math.sqrt((m-g)*(m-g)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(h-_)/y,this.z=(u-d)/y,this.w=Math.acos((l+f+p-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Ju extends Qi{constructor(e=1,t=1,i={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new ut(0,0,e,t),this.scissorTest=!1,this.viewport=new ut(0,0,e,t);const s={width:e,height:t,depth:1};i.encoding!==void 0&&(ps("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===hi?It:on),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:sn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},i),this.texture=new Dt(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=i.generateMipmaps,this.texture.internalFormat=i.internalFormat,this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}setSize(e,t,i=1){(this.width!==e||this.height!==t||this.depth!==i)&&(this.width=e,this.height=t,this.depth=i,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=i,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;const t=Object.assign({},e.texture.image);return this.texture.source=new th(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class fi extends Ju{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}}class nh extends Dt{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Xt,this.minFilter=Xt,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Qu extends Dt{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Xt,this.minFilter=Xt,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class vi{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let c=i[s+0],l=i[s+1],d=i[s+2],h=i[s+3];const u=r[o+0],f=r[o+1],g=r[o+2],_=r[o+3];if(a===0){e[t+0]=c,e[t+1]=l,e[t+2]=d,e[t+3]=h;return}if(a===1){e[t+0]=u,e[t+1]=f,e[t+2]=g,e[t+3]=_;return}if(h!==_||c!==u||l!==f||d!==g){let m=1-a;const p=c*u+l*f+d*g+h*_,y=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const E=Math.sqrt(x),b=Math.atan2(E,p*y);m=Math.sin(m*b)/E,a=Math.sin(a*b)/E}const v=a*y;if(c=c*m+u*v,l=l*m+f*v,d=d*m+g*v,h=h*m+_*v,m===1-a){const E=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=E,l*=E,d*=E,h*=E}}e[t]=c,e[t+1]=l,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],d=i[s+3],h=r[o],u=r[o+1],f=r[o+2],g=r[o+3];return e[t]=a*g+d*h+c*f-l*u,e[t+1]=c*g+d*u+l*h-a*f,e[t+2]=l*g+d*f+a*u-c*h,e[t+3]=d*g-a*h-c*u-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(i/2),d=a(s/2),h=a(r/2),u=c(i/2),f=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=u*d*h+l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h-u*f*g;break;case"YXZ":this._x=u*d*h+l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h+u*f*g;break;case"ZXY":this._x=u*d*h-l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h-u*f*g;break;case"ZYX":this._x=u*d*h-l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h+u*f*g;break;case"YZX":this._x=u*d*h+l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h-u*f*g;break;case"XZY":this._x=u*d*h-l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],d=t[6],h=t[10],u=i+a+h;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(i>a&&i>h){const f=2*Math.sqrt(1+i-a-h);this._w=(d-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>h){const f=2*Math.sqrt(1+a-i-h);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+d)/f}else{const f=2*Math.sqrt(1+h-i-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<Number.EPSILON?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(bt(this.dot(e),-1,1)))}rotateTowards(e,t){const i=this.angleTo(e);if(i===0)return this;const s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,d=t._w;return this._x=i*d+o*a+s*l-r*c,this._y=s*d+o*c+r*a-i*l,this._z=r*d+o*l+i*c-s*a,this._w=o*d-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*e._w+i*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-t;return this._w=f*o+t*this._w,this._x=f*i+t*this._x,this._y=f*s+t*this._y,this._z=f*r+t*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,a),h=Math.sin((1-t)*d)/l,u=Math.sin(t*d)/l;return this._w=o*h+this._w*u,this._x=i*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){const e=Math.random(),t=Math.sqrt(1-e),i=Math.sqrt(e),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(t*Math.cos(s),i*Math.sin(r),i*Math.cos(r),t*Math.sin(s))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class M{constructor(e=0,t=0,i=0){M.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(hc.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(hc.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){const t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*i),d=2*(a*t-r*s),h=2*(r*i-o*t);return this.x=t+c*l+o*h-a*d,this.y=i+c*d+a*l-r*h,this.z=s+c*h+r*d-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(e,Math.min(t,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Xr.copy(this).projectOnVector(e),this.sub(Xr)}reflect(e){return this.sub(Xr.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const i=this.dot(e)/t;return Math.acos(bt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){const s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,i=Math.sqrt(1-e**2);return this.x=i*Math.cos(t),this.y=i*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Xr=new M,hc=new vi;class Dn{constructor(e=new M(1/0,1/0,1/0),t=new M(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(ln.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(ln.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const i=ln.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const i=e.geometry;if(i!==void 0){const r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ln):ln.fromBufferAttribute(r,o),ln.applyMatrix4(e.matrixWorld),this.expandByPoint(ln);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ls.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ls.copy(i.boundingBox)),Ls.applyMatrix4(e.matrixWorld),this.union(Ls)}const s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,ln),ln.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(rs),Is.subVectors(this.max,rs),bi.subVectors(e.a,rs),wi.subVectors(e.b,rs),Ei.subVectors(e.c,rs),Un.subVectors(wi,bi),Nn.subVectors(Ei,wi),Jn.subVectors(bi,Ei);let t=[0,-Un.z,Un.y,0,-Nn.z,Nn.y,0,-Jn.z,Jn.y,Un.z,0,-Un.x,Nn.z,0,-Nn.x,Jn.z,0,-Jn.x,-Un.y,Un.x,0,-Nn.y,Nn.x,0,-Jn.y,Jn.x,0];return!qr(t,bi,wi,Ei,Is)||(t=[1,0,0,0,1,0,0,0,1],!qr(t,bi,wi,Ei,Is))?!1:(Ds.crossVectors(Un,Nn),t=[Ds.x,Ds.y,Ds.z],qr(t,bi,wi,Ei,Is))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ln).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ln).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(bn),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const bn=[new M,new M,new M,new M,new M,new M,new M,new M],ln=new M,Ls=new Dn,bi=new M,wi=new M,Ei=new M,Un=new M,Nn=new M,Jn=new M,rs=new M,Is=new M,Ds=new M,Qn=new M;function qr(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Qn.fromArray(n,r);const a=s.x*Math.abs(Qn.x)+s.y*Math.abs(Qn.y)+s.z*Math.abs(Qn.z),c=e.dot(Qn),l=t.dot(Qn),d=i.dot(Qn);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>a)return!1}return!0}const ef=new Dn,os=new M,Yr=new M;class Ts{constructor(e=new M,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const i=this.center;t!==void 0?i.copy(t):ef.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;os.subVectors(e,this.center);const t=os.lengthSq();if(t>this.radius*this.radius){const i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(os,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Yr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(os.copy(e.center).add(Yr)),this.expandByPoint(os.copy(e.center).sub(Yr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const wn=new M,Zr=new M,Us=new M,On=new M,Kr=new M,Ns=new M,$r=new M;class ih{constructor(e=new M,t=new M(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,wn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=wn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(wn.copy(this.origin).addScaledVector(this.direction,t),wn.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Zr.copy(e).add(t).multiplyScalar(.5),Us.copy(t).sub(e).normalize(),On.copy(this.origin).sub(Zr);const r=e.distanceTo(t)*.5,o=-this.direction.dot(Us),a=On.dot(this.direction),c=-On.dot(Us),l=On.lengthSq(),d=Math.abs(1-o*o);let h,u,f,g;if(d>0)if(h=o*c-a,u=o*a-c,g=r*d,h>=0)if(u>=-g)if(u<=g){const _=1/d;h*=_,u*=_,f=h*(h+o*u+2*a)+u*(o*h+u+2*c)+l}else u=r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u<=-g?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l):u<=g?(h=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Zr).addScaledVector(Us,u),f}intersectSphere(e,t){wn.subVectors(e.center,this.origin);const i=wn.dot(this.direction),s=wn.dot(wn)-i*i,r=e.radius*e.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){const i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,c;const l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(e.min.x-u.x)*l,s=(e.max.x-u.x)*l):(i=(e.max.x-u.x)*l,s=(e.min.x-u.x)*l),d>=0?(r=(e.min.y-u.y)*d,o=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,o=(e.min.y-u.y)*d),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(e.min.z-u.z)*h,c=(e.max.z-u.z)*h):(a=(e.max.z-u.z)*h,c=(e.min.z-u.z)*h),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,wn)!==null}intersectTriangle(e,t,i,s,r){Kr.subVectors(t,e),Ns.subVectors(i,e),$r.crossVectors(Kr,Ns);let o=this.direction.dot($r),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;On.subVectors(this.origin,e);const c=a*this.direction.dot(Ns.crossVectors(On,Ns));if(c<0)return null;const l=a*this.direction.dot(Kr.cross(On));if(l<0||c+l>o)return null;const d=-a*On.dot($r);return d<0?null:this.at(d/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class at{constructor(e,t,i,s,r,o,a,c,l,d,h,u,f,g,_,m){at.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,c,l,d,h,u,f,g,_,m)}set(e,t,i,s,r,o,a,c,l,d,h,u,f,g,_,m){const p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=d,p[10]=h,p[14]=u,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new at().fromArray(this.elements)}copy(e){const t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){const t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,i=e.elements,s=1/Ti.setFromMatrixColumn(e,0).length(),r=1/Ti.setFromMatrixColumn(e,1).length(),o=1/Ti.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){const u=o*d,f=o*h,g=a*d,_=a*h;t[0]=c*d,t[4]=-c*h,t[8]=l,t[1]=f+g*l,t[5]=u-_*l,t[9]=-a*c,t[2]=_-u*l,t[6]=g+f*l,t[10]=o*c}else if(e.order==="YXZ"){const u=c*d,f=c*h,g=l*d,_=l*h;t[0]=u+_*a,t[4]=g*a-f,t[8]=o*l,t[1]=o*h,t[5]=o*d,t[9]=-a,t[2]=f*a-g,t[6]=_+u*a,t[10]=o*c}else if(e.order==="ZXY"){const u=c*d,f=c*h,g=l*d,_=l*h;t[0]=u-_*a,t[4]=-o*h,t[8]=g+f*a,t[1]=f+g*a,t[5]=o*d,t[9]=_-u*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){const u=o*d,f=o*h,g=a*d,_=a*h;t[0]=c*d,t[4]=g*l-f,t[8]=u*l+_,t[1]=c*h,t[5]=_*l+u,t[9]=f*l-g,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){const u=o*c,f=o*l,g=a*c,_=a*l;t[0]=c*d,t[4]=_-u*h,t[8]=g*h+f,t[1]=h,t[5]=o*d,t[9]=-a*d,t[2]=-l*d,t[6]=f*h+g,t[10]=u-_*h}else if(e.order==="XZY"){const u=o*c,f=o*l,g=a*c,_=a*l;t[0]=c*d,t[4]=-h,t[8]=l*d,t[1]=u*h+_,t[5]=o*d,t[9]=f*h-g,t[2]=g*h-f,t[6]=a*d,t[10]=_*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(tf,e,nf)}lookAt(e,t,i){const s=this.elements;return jt.subVectors(e,t),jt.lengthSq()===0&&(jt.z=1),jt.normalize(),Fn.crossVectors(i,jt),Fn.lengthSq()===0&&(Math.abs(i.z)===1?jt.x+=1e-4:jt.z+=1e-4,jt.normalize(),Fn.crossVectors(i,jt)),Fn.normalize(),Os.crossVectors(jt,Fn),s[0]=Fn.x,s[4]=Os.x,s[8]=jt.x,s[1]=Fn.y,s[5]=Os.y,s[9]=jt.y,s[2]=Fn.z,s[6]=Os.z,s[10]=jt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],d=i[1],h=i[5],u=i[9],f=i[13],g=i[2],_=i[6],m=i[10],p=i[14],y=i[3],x=i[7],v=i[11],E=i[15],b=s[0],T=s[4],L=s[8],S=s[12],A=s[1],D=s[5],B=s[9],G=s[13],C=s[2],N=s[6],z=s[10],K=s[14],H=s[3],X=s[7],j=s[11],J=s[15];return r[0]=o*b+a*A+c*C+l*H,r[4]=o*T+a*D+c*N+l*X,r[8]=o*L+a*B+c*z+l*j,r[12]=o*S+a*G+c*K+l*J,r[1]=d*b+h*A+u*C+f*H,r[5]=d*T+h*D+u*N+f*X,r[9]=d*L+h*B+u*z+f*j,r[13]=d*S+h*G+u*K+f*J,r[2]=g*b+_*A+m*C+p*H,r[6]=g*T+_*D+m*N+p*X,r[10]=g*L+_*B+m*z+p*j,r[14]=g*S+_*G+m*K+p*J,r[3]=y*b+x*A+v*C+E*H,r[7]=y*T+x*D+v*N+E*X,r[11]=y*L+x*B+v*z+E*j,r[15]=y*S+x*G+v*K+E*J,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],d=e[2],h=e[6],u=e[10],f=e[14],g=e[3],_=e[7],m=e[11],p=e[15];return g*(+r*c*h-s*l*h-r*a*u+i*l*u+s*a*f-i*c*f)+_*(+t*c*f-t*l*u+r*o*u-s*o*f+s*l*d-r*c*d)+m*(+t*l*h-t*a*f-r*o*h+i*o*f+r*a*d-i*l*d)+p*(-s*a*d-t*c*h+t*a*u+s*o*h-i*o*u+i*c*d)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){const s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){const e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],d=e[8],h=e[9],u=e[10],f=e[11],g=e[12],_=e[13],m=e[14],p=e[15],y=h*m*l-_*u*l+_*c*f-a*m*f-h*c*p+a*u*p,x=g*u*l-d*m*l-g*c*f+o*m*f+d*c*p-o*u*p,v=d*_*l-g*h*l+g*a*f-o*_*f-d*a*p+o*h*p,E=g*h*c-d*_*c-g*a*u+o*_*u+d*a*m-o*h*m,b=t*y+i*x+s*v+r*E;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/b;return e[0]=y*T,e[1]=(_*u*r-h*m*r-_*s*f+i*m*f+h*s*p-i*u*p)*T,e[2]=(a*m*r-_*c*r+_*s*l-i*m*l-a*s*p+i*c*p)*T,e[3]=(h*c*r-a*u*r-h*s*l+i*u*l+a*s*f-i*c*f)*T,e[4]=x*T,e[5]=(d*m*r-g*u*r+g*s*f-t*m*f-d*s*p+t*u*p)*T,e[6]=(g*c*r-o*m*r-g*s*l+t*m*l+o*s*p-t*c*p)*T,e[7]=(o*u*r-d*c*r+d*s*l-t*u*l-o*s*f+t*c*f)*T,e[8]=v*T,e[9]=(g*h*r-d*_*r-g*i*f+t*_*f+d*i*p-t*h*p)*T,e[10]=(o*_*r-g*a*r+g*i*l-t*_*l-o*i*p+t*a*p)*T,e[11]=(d*a*r-o*h*r-d*i*l+t*h*l+o*i*f-t*a*f)*T,e[12]=E*T,e[13]=(d*_*s-g*h*s+g*i*u-t*_*u-d*i*m+t*h*m)*T,e[14]=(g*a*s-o*_*s-g*i*c+t*_*c+o*i*m-t*a*m)*T,e[15]=(o*h*s-d*a*s+d*i*c-t*h*c-o*i*u+t*a*u)*T,this}scale(e){const t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,c=e.z,l=r*o,d=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,d*a+i,d*c-s*o,0,l*c-s*a,d*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){const s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,d=o+o,h=a+a,u=r*l,f=r*d,g=r*h,_=o*d,m=o*h,p=a*h,y=c*l,x=c*d,v=c*h,E=i.x,b=i.y,T=i.z;return s[0]=(1-(_+p))*E,s[1]=(f+v)*E,s[2]=(g-x)*E,s[3]=0,s[4]=(f-v)*b,s[5]=(1-(u+p))*b,s[6]=(m+y)*b,s[7]=0,s[8]=(g+x)*T,s[9]=(m-y)*T,s[10]=(1-(u+_))*T,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){const s=this.elements;let r=Ti.set(s[0],s[1],s[2]).length();const o=Ti.set(s[4],s[5],s[6]).length(),a=Ti.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],hn.copy(this);const l=1/r,d=1/o,h=1/a;return hn.elements[0]*=l,hn.elements[1]*=l,hn.elements[2]*=l,hn.elements[4]*=d,hn.elements[5]*=d,hn.elements[6]*=d,hn.elements[8]*=h,hn.elements[9]*=h,hn.elements[10]*=h,t.setFromRotationMatrix(hn),i.x=r,i.y=o,i.z=a,this}makePerspective(e,t,i,s,r,o,a=Pn){const c=this.elements,l=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),u=(i+s)/(i-s);let f,g;if(a===Pn)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===ur)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Pn){const c=this.elements,l=1/(t-e),d=1/(i-s),h=1/(o-r),u=(t+e)*l,f=(i+s)*d;let g,_;if(a===Pn)g=(o+r)*h,_=-2*h;else if(a===ur)g=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){const t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){const i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}}const Ti=new M,hn=new at,tf=new M(0,0,0),nf=new M(1,1,1),Fn=new M,Os=new M,jt=new M,dc=new at,uc=new vi;class wr{constructor(e=0,t=0,i=0,s=wr.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){const s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],d=s[9],h=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(bt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-bt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(bt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-bt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(bt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-bt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return dc.makeRotationFromQuaternion(e),this.setFromRotationMatrix(dc,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return uc.setFromEuler(this),this.setFromQuaternion(uc,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}wr.DEFAULT_ORDER="XYZ";class na{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let sf=0;const fc=new M,Ai=new vi,En=new at,Fs=new M,as=new M,rf=new M,of=new vi,pc=new M(1,0,0),mc=new M(0,1,0),gc=new M(0,0,1),af={type:"added"},cf={type:"removed"};class Ut extends Qi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:sf++}),this.uuid=xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ut.DEFAULT_UP.clone();const e=new M,t=new wr,i=new vi,s=new M(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new at},normalMatrix:{value:new Ke}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=Ut.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new na,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ai.setFromAxisAngle(e,t),this.quaternion.multiply(Ai),this}rotateOnWorldAxis(e,t){return Ai.setFromAxisAngle(e,t),this.quaternion.premultiply(Ai),this}rotateX(e){return this.rotateOnAxis(pc,e)}rotateY(e){return this.rotateOnAxis(mc,e)}rotateZ(e){return this.rotateOnAxis(gc,e)}translateOnAxis(e,t){return fc.copy(e).applyQuaternion(this.quaternion),this.position.add(fc.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(pc,e)}translateY(e){return this.translateOnAxis(mc,e)}translateZ(e){return this.translateOnAxis(gc,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(En.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?Fs.copy(e):Fs.set(e,t,i);const s=this.parent;this.updateWorldMatrix(!0,!1),as.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?En.lookAt(as,Fs,this.up):En.lookAt(Fs,as,this.up),this.quaternion.setFromRotationMatrix(En),s&&(En.extractRotation(s.matrixWorld),Ai.setFromRotationMatrix(En),this.quaternion.premultiply(Ai.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(af)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(cf)),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),En.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),En.multiply(e.parent.matrixWorld)),e.applyMatrix4(En),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,e,rf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,of,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let i=0,s=t.length;i<s;i++){const r=t[i];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){const i=this.parent;if(e===!0&&i!==null&&i.matrixWorldAutoUpdate===!0&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(e){const t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){const a=o(e.geometries),c=o(e.materials),l=o(e.textures),d=o(e.images),h=o(e.shapes),u=o(e.skeletons),f=o(e.animations),g=o(e.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=s,i;function o(a){const c=[];for(const l in a){const d=a[l];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){const s=e.children[i];this.add(s.clone())}return this}}Ut.DEFAULT_UP=new M(0,1,0);Ut.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ut.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const dn=new M,Tn=new M,jr=new M,An=new M,Ri=new M,Pi=new M,_c=new M,Jr=new M,Qr=new M,eo=new M;let Bs=!1;class un{constructor(e=new M,t=new M,i=new M){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),dn.subVectors(e,t),s.cross(dn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){dn.subVectors(s,t),Tn.subVectors(i,t),jr.subVectors(e,t);const o=dn.dot(dn),a=dn.dot(Tn),c=dn.dot(jr),l=Tn.dot(Tn),d=Tn.dot(jr),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;const u=1/h,f=(l*c-a*d)*u,g=(o*d-a*c)*u;return r.set(1-f-g,g,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,An)===null?!1:An.x>=0&&An.y>=0&&An.x+An.y<=1}static getUV(e,t,i,s,r,o,a,c){return Bs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Bs=!0),this.getInterpolation(e,t,i,s,r,o,a,c)}static getInterpolation(e,t,i,s,r,o,a,c){return this.getBarycoord(e,t,i,s,An)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,An.x),c.addScaledVector(o,An.y),c.addScaledVector(a,An.z),c)}static isFrontFacing(e,t,i,s){return dn.subVectors(i,t),Tn.subVectors(e,t),dn.cross(Tn).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return dn.subVectors(this.c,this.b),Tn.subVectors(this.a,this.b),dn.cross(Tn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return un.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return un.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,i,s,r){return Bs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Bs=!0),un.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}getInterpolation(e,t,i,s,r){return un.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return un.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return un.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const i=this.a,s=this.b,r=this.c;let o,a;Ri.subVectors(s,i),Pi.subVectors(r,i),Jr.subVectors(e,i);const c=Ri.dot(Jr),l=Pi.dot(Jr);if(c<=0&&l<=0)return t.copy(i);Qr.subVectors(e,s);const d=Ri.dot(Qr),h=Pi.dot(Qr);if(d>=0&&h<=d)return t.copy(s);const u=c*h-d*l;if(u<=0&&c>=0&&d<=0)return o=c/(c-d),t.copy(i).addScaledVector(Ri,o);eo.subVectors(e,r);const f=Ri.dot(eo),g=Pi.dot(eo);if(g>=0&&f<=g)return t.copy(r);const _=f*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),t.copy(i).addScaledVector(Pi,a);const m=d*g-f*h;if(m<=0&&h-d>=0&&f-g>=0)return _c.subVectors(r,s),a=(h-d)/(h-d+(f-g)),t.copy(s).addScaledVector(_c,a);const p=1/(m+_+u);return o=_*p,a=u*p,t.copy(i).addScaledVector(Ri,o).addScaledVector(Pi,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const sh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bn={h:0,s:0,l:0},zs={h:0,s:0,l:0};function to(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}class Je{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){const s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=It){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ot.toWorkingColorSpace(this,t),this}setRGB(e,t,i,s=ot.workingColorSpace){return this.r=e,this.g=t,this.b=i,ot.toWorkingColorSpace(this,s),this}setHSL(e,t,i,s=ot.workingColorSpace){if(e=ta(e,1),t=bt(t,0,1),i=bt(i,0,1),t===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=to(o,r,e+1/3),this.g=to(o,r,e),this.b=to(o,r,e-1/3)}return ot.toWorkingColorSpace(this,s),this}setStyle(e,t=It){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=It){const i=sh[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Yi(e.r),this.g=Yi(e.g),this.b=Yi(e.b),this}copyLinearToSRGB(e){return this.r=Wr(e.r),this.g=Wr(e.g),this.b=Wr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=It){return ot.fromWorkingColorSpace(zt.copy(this),e),Math.round(bt(zt.r*255,0,255))*65536+Math.round(bt(zt.g*255,0,255))*256+Math.round(bt(zt.b*255,0,255))}getHexString(e=It){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ot.workingColorSpace){ot.fromWorkingColorSpace(zt.copy(this),t);const i=zt.r,s=zt.g,r=zt.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const d=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=d<=.5?h/(o+a):h/(2-o-a),o){case i:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-i)/h+2;break;case r:c=(i-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=d,e}getRGB(e,t=ot.workingColorSpace){return ot.fromWorkingColorSpace(zt.copy(this),t),e.r=zt.r,e.g=zt.g,e.b=zt.b,e}getStyle(e=It){ot.fromWorkingColorSpace(zt.copy(this),e);const t=zt.r,i=zt.g,s=zt.b;return e!==It?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Bn),this.setHSL(Bn.h+e,Bn.s+t,Bn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Bn),e.getHSL(zs);const i=fs(Bn.h,zs.h,t),s=fs(Bn.s,zs.s,t),r=fs(Bn.l,zs.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const zt=new Je;Je.NAMES=sh;let lf=0;class es extends Qi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lf++}),this.uuid=xi(),this.name="",this.type="Material",this.blending=qi,this.side=Zn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Co,this.blendDst=Lo,this.blendEquation=oi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Je(0,0,0),this.blendAlpha=0,this.depthFunc=cr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ic,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=yi,this.stencilZFail=yi,this.stencilZPass=yi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==qi&&(i.blending=this.blending),this.side!==Zn&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Co&&(i.blendSrc=this.blendSrc),this.blendDst!==Lo&&(i.blendDst=this.blendDst),this.blendEquation!==oi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==cr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ic&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==yi&&(i.stencilFail=this.stencilFail),this.stencilZFail!==yi&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==yi&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(t){const r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let i=null;if(t!==null){const s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}class fn extends es{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Je(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Gl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const St=new M,Hs=new Q;class _n{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=sc,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Wn,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Hs.fromBufferAttribute(this,t),Hs.applyMatrix3(e),this.setXY(t,Hs.x,Hs.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix3(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyMatrix4(e),this.setXYZ(t,St.x,St.y,St.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.applyNormalMatrix(e),this.setXYZ(t,St.x,St.y,St.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)St.fromBufferAttribute(this,t),St.transformDirection(e),this.setXYZ(t,St.x,St.y,St.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Gi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Wt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Gi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Gi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Gi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Gi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Wt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Wt(t,this.array),i=Wt(i,this.array),s=Wt(s,this.array),r=Wt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==sc&&(e.usage=this.usage),e}}class rh extends _n{constructor(e,t,i){super(new Uint16Array(e),t,i)}}class oh extends _n{constructor(e,t,i){super(new Uint32Array(e),t,i)}}class nt extends _n{constructor(e,t,i){super(new Float32Array(e),t,i)}}let hf=0;const nn=new at,no=new Ut,Ci=new M,Jt=new Dn,cs=new Dn,Ct=new M;class Ot extends Qi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hf++}),this.uuid=xi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ql(e)?oh:rh)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Ke().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return nn.makeRotationFromQuaternion(e),this.applyMatrix4(nn),this}rotateX(e){return nn.makeRotationX(e),this.applyMatrix4(nn),this}rotateY(e){return nn.makeRotationY(e),this.applyMatrix4(nn),this}rotateZ(e){return nn.makeRotationZ(e),this.applyMatrix4(nn),this}translate(e,t,i){return nn.makeTranslation(e,t,i),this.applyMatrix4(nn),this}scale(e,t,i){return nn.makeScale(e,t,i),this.applyMatrix4(nn),this}lookAt(e){return no.lookAt(e),no.updateMatrix(),this.applyMatrix4(no.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ci).negate(),this.translate(Ci.x,Ci.y,Ci.z),this}setFromPoints(e){const t=[];for(let i=0,s=e.length;i<s;i++){const r=e[i];t.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new nt(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Dn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new M(-1/0,-1/0,-1/0),new M(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){const r=t[i];Jt.setFromBufferAttribute(r),this.morphTargetsRelative?(Ct.addVectors(this.boundingBox.min,Jt.min),this.boundingBox.expandByPoint(Ct),Ct.addVectors(this.boundingBox.max,Jt.max),this.boundingBox.expandByPoint(Ct)):(this.boundingBox.expandByPoint(Jt.min),this.boundingBox.expandByPoint(Jt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ts);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new M,1/0);return}if(e){const i=this.boundingSphere.center;if(Jt.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){const a=t[r];cs.setFromBufferAttribute(a),this.morphTargetsRelative?(Ct.addVectors(Jt.min,cs.min),Jt.expandByPoint(Ct),Ct.addVectors(Jt.max,cs.max),Jt.expandByPoint(Ct)):(Jt.expandByPoint(cs.min),Jt.expandByPoint(cs.max))}Jt.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)Ct.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Ct));if(t)for(let r=0,o=t.length;r<o;r++){const a=t[r],c=this.morphTargetsRelative;for(let l=0,d=a.count;l<d;l++)Ct.fromBufferAttribute(a,l),c&&(Ci.fromBufferAttribute(e,l),Ct.add(Ci)),s=Math.max(s,i.distanceToSquared(Ct))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.array,s=t.position.array,r=t.normal.array,o=t.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new _n(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],d=[];for(let A=0;A<a;A++)l[A]=new M,d[A]=new M;const h=new M,u=new M,f=new M,g=new Q,_=new Q,m=new Q,p=new M,y=new M;function x(A,D,B){h.fromArray(s,A*3),u.fromArray(s,D*3),f.fromArray(s,B*3),g.fromArray(o,A*2),_.fromArray(o,D*2),m.fromArray(o,B*2),u.sub(h),f.sub(h),_.sub(g),m.sub(g);const G=1/(_.x*m.y-m.x*_.y);!isFinite(G)||(p.copy(u).multiplyScalar(m.y).addScaledVector(f,-_.y).multiplyScalar(G),y.copy(f).multiplyScalar(_.x).addScaledVector(u,-m.x).multiplyScalar(G),l[A].add(p),l[D].add(p),l[B].add(p),d[A].add(y),d[D].add(y),d[B].add(y))}let v=this.groups;v.length===0&&(v=[{start:0,count:i.length}]);for(let A=0,D=v.length;A<D;++A){const B=v[A],G=B.start,C=B.count;for(let N=G,z=G+C;N<z;N+=3)x(i[N+0],i[N+1],i[N+2])}const E=new M,b=new M,T=new M,L=new M;function S(A){T.fromArray(r,A*3),L.copy(T);const D=l[A];E.copy(D),E.sub(T.multiplyScalar(T.dot(D))).normalize(),b.crossVectors(L,D);const G=b.dot(d[A])<0?-1:1;c[A*4]=E.x,c[A*4+1]=E.y,c[A*4+2]=E.z,c[A*4+3]=G}for(let A=0,D=v.length;A<D;++A){const B=v[A],G=B.start,C=B.count;for(let N=G,z=G+C;N<z;N+=3)S(i[N+0]),S(i[N+1]),S(i[N+2])}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new _n(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let u=0,f=i.count;u<f;u++)i.setXYZ(u,0,0,0);const s=new M,r=new M,o=new M,a=new M,c=new M,l=new M,d=new M,h=new M;if(e)for(let u=0,f=e.count;u<f;u+=3){const g=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,g),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(i,g),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,m),a.add(d),c.add(d),l.add(d),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),o.fromBufferAttribute(t,u+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Ct.fromBufferAttribute(e,t),Ct.normalize(),e.setXYZ(t,Ct.x,Ct.y,Ct.z)}toNonIndexed(){function e(a,c){const l=a.array,d=a.itemSize,h=a.normalized,u=new l.constructor(c.length*d);let f=0,g=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?f=c[_]*a.data.stride+a.offset:f=c[_]*d;for(let p=0;p<d;p++)u[g++]=l[f++]}return new _n(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Ot,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=e(c,i);t.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let d=0,h=l.length;d<h;d++){const u=l[d],f=e(u,i);c.push(f)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const i=this.attributes;for(const c in i){const l=i[c];e.data.attributes[c]=l.toJSON(e.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let h=0,u=l.length;h<u;h++){const f=l[h];d.push(f.toJSON(e.data))}d.length>0&&(s[c]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(e.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const i=e.index;i!==null&&this.setIndex(i.clone(t));const s=e.attributes;for(const l in s){const d=s[l];this.setAttribute(l,d.clone(t))}const r=e.morphAttributes;for(const l in r){const d=[],h=r[l];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(t));this.morphAttributes[l]=d}this.morphTargetsRelative=e.morphTargetsRelative;const o=e.groups;for(let l=0,d=o.length;l<d;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const xc=new at,ei=new ih,Gs=new Ts,vc=new M,Li=new M,Ii=new M,Di=new M,io=new M,Vs=new M,Ws=new Q,ks=new Q,Xs=new Q,Mc=new M,yc=new M,Sc=new M,qs=new M,Ys=new M;class pe extends Ut{constructor(e=new Ot,t=new fn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){const s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);const a=this.morphTargetInfluences;if(r&&a){Vs.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const d=a[c],h=r[c];d!==0&&(io.fromBufferAttribute(h,e),o?Vs.addScaledVector(io,d):Vs.addScaledVector(io.sub(t),d))}t.add(Vs)}return t}raycast(e,t){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Gs.copy(i.boundingSphere),Gs.applyMatrix4(r),ei.copy(e.ray).recast(e.near),!(Gs.containsPoint(ei.origin)===!1&&(ei.intersectSphere(Gs,vc)===null||ei.origin.distanceToSquared(vc)>(e.far-e.near)**2))&&(xc.copy(r).invert(),ei.copy(e.ray).applyMatrix4(xc),!(i.boundingBox!==null&&ei.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,ei)))}_computeIntersections(e,t,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=o[m.materialIndex],y=Math.max(m.start,f.start),x=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,E=x;v<E;v+=3){const b=a.getX(v),T=a.getX(v+1),L=a.getX(v+2);s=Zs(this,p,e,i,l,d,h,b,T,L),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const y=a.getX(m),x=a.getX(m+1),v=a.getX(m+2);s=Zs(this,o,e,i,l,d,h,y,x,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=o[m.materialIndex],y=Math.max(m.start,f.start),x=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let v=y,E=x;v<E;v+=3){const b=v,T=v+1,L=v+2;s=Zs(this,p,e,i,l,d,h,b,T,L),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const y=m,x=m+1,v=m+2;s=Zs(this,o,e,i,l,d,h,y,x,v),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}}function df(n,e,t,i,s,r,o,a){let c;if(e.side===qt?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,e.side===Zn,a),c===null)return null;Ys.copy(a),Ys.applyMatrix4(n.matrixWorld);const l=t.ray.origin.distanceTo(Ys);return l<t.near||l>t.far?null:{distance:l,point:Ys.clone(),object:n}}function Zs(n,e,t,i,s,r,o,a,c,l){n.getVertexPosition(a,Li),n.getVertexPosition(c,Ii),n.getVertexPosition(l,Di);const d=df(n,e,t,i,Li,Ii,Di,qs);if(d){s&&(Ws.fromBufferAttribute(s,a),ks.fromBufferAttribute(s,c),Xs.fromBufferAttribute(s,l),d.uv=un.getInterpolation(qs,Li,Ii,Di,Ws,ks,Xs,new Q)),r&&(Ws.fromBufferAttribute(r,a),ks.fromBufferAttribute(r,c),Xs.fromBufferAttribute(r,l),d.uv1=un.getInterpolation(qs,Li,Ii,Di,Ws,ks,Xs,new Q),d.uv2=d.uv1),o&&(Mc.fromBufferAttribute(o,a),yc.fromBufferAttribute(o,c),Sc.fromBufferAttribute(o,l),d.normal=un.getInterpolation(qs,Li,Ii,Di,Mc,yc,Sc,new M),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const h={a,b:c,c:l,normal:new M,materialIndex:0};un.getNormal(Li,Ii,Di,h.normal),d.face=h}return d}class ts extends Ot{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],d=[],h=[];let u=0,f=0;g("z","y","x",-1,-1,i,t,e,o,r,0),g("z","y","x",1,-1,i,t,-e,o,r,1),g("x","z","y",1,1,e,i,t,s,o,2),g("x","z","y",1,-1,e,i,-t,s,o,3),g("x","y","z",1,-1,e,t,i,s,r,4),g("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new nt(l,3)),this.setAttribute("normal",new nt(d,3)),this.setAttribute("uv",new nt(h,2));function g(_,m,p,y,x,v,E,b,T,L,S){const A=v/T,D=E/L,B=v/2,G=E/2,C=b/2,N=T+1,z=L+1;let K=0,H=0;const X=new M;for(let j=0;j<z;j++){const J=j*D-G;for(let le=0;le<N;le++){const q=le*A-B;X[_]=q*y,X[m]=J*x,X[p]=C,l.push(X.x,X.y,X.z),X[_]=0,X[m]=0,X[p]=b>0?1:-1,d.push(X.x,X.y,X.z),h.push(le/T),h.push(1-j/L),K+=1}}for(let j=0;j<L;j++)for(let J=0;J<T;J++){const le=u+J+N*j,q=u+J+N*(j+1),ee=u+(J+1)+N*(j+1),me=u+(J+1)+N*j;c.push(le,q,me),c.push(q,ee,me),H+=6}a.addGroup(f,H,S),f+=H,u+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ts(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function ji(n){const e={};for(const t in n){e[t]={};for(const i in n[t]){const s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function kt(n){const e={};for(let t=0;t<n.length;t++){const i=ji(n[t]);for(const s in i)e[s]=i[s]}return e}function uf(n){const e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function ah(n){return n.getRenderTarget()===null?n.outputColorSpace:ot.workingColorSpace}const ff={clone:ji,merge:kt};var pf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,mf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Kn extends es{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=pf,this.fragmentShader=mf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ji(e.uniforms),this.uniformsGroups=uf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}}class ch extends Ut{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new at,this.projectionMatrix=new at,this.projectionMatrixInverse=new at,this.coordinateSystem=Pn}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class rn extends ch{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=vs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(us*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return vs*2*Math.atan(Math.tan(us*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(us*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const Ui=-90,Ni=1;class gf extends Ut{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new rn(Ui,Ni,e,t);s.layers=this.layers,this.add(s);const r=new rn(Ui,Ni,e,t);r.layers=this.layers,this.add(r);const o=new rn(Ui,Ni,e,t);o.layers=this.layers,this.add(o);const a=new rn(Ui,Ni,e,t);a.layers=this.layers,this.add(a);const c=new rn(Ui,Ni,e,t);c.layers=this.layers,this.add(c);const l=new rn(Ui,Ni,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,c]=t;for(const l of t)this.remove(l);if(e===Pn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===ur)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),g=e.xr.enabled;e.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,o),e.setRenderTarget(i,2,s),e.render(t,a),e.setRenderTarget(i,3,s),e.render(t,c),e.setRenderTarget(i,4,s),e.render(t,l),i.texture.generateMipmaps=_,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,u,f),e.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class lh extends Dt{constructor(e,t,i,s,r,o,a,c,l,d){e=e!==void 0?e:[],t=t!==void 0?t:Zi,super(e,t,i,s,r,o,a,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class _f extends fi{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];t.encoding!==void 0&&(ps("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===hi?It:on),this.texture=new lh(s,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:sn}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ts(5,5,5),r=new Kn({name:"CubemapFromEquirect",uniforms:ji(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:qt,blending:kn});r.uniforms.tEquirect.value=t;const o=new pe(s,r),a=t.minFilter;return t.minFilter===_s&&(t.minFilter=sn),new gf(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t,i,s){const r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}}const so=new M,xf=new M,vf=new Ke;class si{constructor(e=new M(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){const s=so.subVectors(i,t).cross(xf.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const i=e.delta(so),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){const t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const i=t||vf.getNormalMatrix(e),s=this.coplanarPoint(so).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ti=new Ts,Ks=new M;class ia{constructor(e=new si,t=new si,i=new si,s=new si,r=new si,o=new si){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){const a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){const t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Pn){const i=this.planes,s=e.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],d=s[5],h=s[6],u=s[7],f=s[8],g=s[9],_=s[10],m=s[11],p=s[12],y=s[13],x=s[14],v=s[15];if(i[0].setComponents(c-r,u-l,m-f,v-p).normalize(),i[1].setComponents(c+r,u+l,m+f,v+p).normalize(),i[2].setComponents(c+o,u+d,m+g,v+y).normalize(),i[3].setComponents(c-o,u-d,m-g,v-y).normalize(),i[4].setComponents(c-a,u-h,m-_,v-x).normalize(),t===Pn)i[5].setComponents(c+a,u+h,m+_,v+x).normalize();else if(t===ur)i[5].setComponents(a,h,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ti.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ti.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ti)}intersectsSprite(e){return ti.center.set(0,0,0),ti.radius=.7071067811865476,ti.applyMatrix4(e.matrixWorld),this.intersectsSphere(ti)}intersectsSphere(e){const t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){const t=this.planes;for(let i=0;i<6;i++){const s=t[i];if(Ks.x=s.normal.x>0?e.max.x:e.min.x,Ks.y=s.normal.y>0?e.max.y:e.min.y,Ks.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ks)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function hh(){let n=null,e=!1,t=null,i=null;function s(r,o){t(r,o),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function Mf(n,e){const t=e.isWebGL2,i=new WeakMap;function s(l,d){const h=l.array,u=l.usage,f=h.byteLength,g=n.createBuffer();n.bindBuffer(d,g),n.bufferData(d,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=n.FLOAT;else if(h instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(t)_=n.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=n.SHORT;else if(h instanceof Uint32Array)_=n.UNSIGNED_INT;else if(h instanceof Int32Array)_=n.INT;else if(h instanceof Int8Array)_=n.BYTE;else if(h instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function r(l,d,h){const u=d.array,f=d._updateRange,g=d.updateRanges;if(n.bindBuffer(h,l),f.count===-1&&g.length===0&&n.bufferSubData(h,0,u),g.length!==0){for(let _=0,m=g.length;_<m;_++){const p=g[_];t?n.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count):n.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u.subarray(p.start,p.start+p.count))}d.clearUpdateRanges()}f.count!==-1&&(t?n.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u,f.offset,f.count):n.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u.subarray(f.offset,f.offset+f.count)),f.count=-1),d.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),i.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const d=i.get(l);d&&(n.deleteBuffer(d.buffer),i.delete(l))}function c(l,d){if(l.isGLBufferAttribute){const u=i.get(l);(!u||u.version<l.version)&&i.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const h=i.get(l);if(h===void 0)i.set(l,s(l,d));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(h.buffer,l,d),h.version=l.version}}return{get:o,remove:a,update:c}}class an extends Ot{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};const r=e/2,o=t/2,a=Math.floor(i),c=Math.floor(s),l=a+1,d=c+1,h=e/a,u=t/c,f=[],g=[],_=[],m=[];for(let p=0;p<d;p++){const y=p*u-o;for(let x=0;x<l;x++){const v=x*h-r;g.push(v,-y,0),_.push(0,0,1),m.push(x/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let y=0;y<a;y++){const x=y+l*p,v=y+l*(p+1),E=y+1+l*(p+1),b=y+1+l*p;f.push(x,v,b),f.push(v,E,b)}this.setIndex(f),this.setAttribute("position",new nt(g,3)),this.setAttribute("normal",new nt(_,3)),this.setAttribute("uv",new nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new an(e.width,e.height,e.widthSegments,e.heightSegments)}}var yf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Sf=`#ifdef USE_ALPHAHASH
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
#endif`,bf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,wf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ef=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Tf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Af=`#ifdef USE_AOMAP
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
#endif`,Rf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Pf=`#ifdef USE_BATCHING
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
#endif`,Cf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Lf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,If=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Df=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Uf=`#ifdef USE_IRIDESCENCE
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
#endif`,Nf=`#ifdef USE_BUMPMAP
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
#endif`,Of=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ff=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Bf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Gf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Vf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Wf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,kf=`#define PI 3.141592653589793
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
} // validated`,Xf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,qf=`vec3 transformedNormal = objectNormal;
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
#endif`,Yf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Zf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Kf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,$f=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,jf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Jf=`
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
}`,Qf=`#ifdef USE_ENVMAP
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
#endif`,ep=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,tp=`#ifdef USE_ENVMAP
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
#endif`,np=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ip=`#ifdef USE_ENVMAP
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
#endif`,sp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,rp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,op=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ap=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,cp=`#ifdef USE_GRADIENTMAP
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
}`,lp=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,hp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,dp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,up=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,fp=`uniform bool receiveShadow;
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
#endif`,pp=`#ifdef USE_ENVMAP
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
#endif`,mp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,gp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_p=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,xp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vp=`PhysicalMaterial material;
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
#endif`,Mp=`struct PhysicalMaterial {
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
}`,yp=`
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
#endif`,Sp=`#if defined( RE_IndirectDiffuse )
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
#endif`,bp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,wp=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ep=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Tp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Ap=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Rp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Pp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Lp=`#if defined( USE_POINTS_UV )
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
#endif`,Ip=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Dp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Up=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Np=`#ifdef USE_MORPHNORMALS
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
#endif`,Op=`#ifdef USE_MORPHTARGETS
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
#endif`,Fp=`#ifdef USE_MORPHTARGETS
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
#endif`,Bp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,zp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Hp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Wp=`#ifdef USE_NORMALMAP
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
#endif`,kp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Zp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Kp=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,$p=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,jp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Jp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,em=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,im=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,sm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,rm=`float getShadowMask() {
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
}`,om=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,am=`#ifdef USE_SKINNING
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
#endif`,cm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,lm=`#ifdef USE_SKINNING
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
#endif`,hm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,dm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,um=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,pm=`#ifdef USE_TRANSMISSION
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
#endif`,mm=`#ifdef USE_TRANSMISSION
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
#endif`,gm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_m=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Mm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,ym=`uniform sampler2D t2D;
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
}`,Sm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,bm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,wm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Em=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Tm=`#include <common>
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
}`,Am=`#if DEPTH_PACKING == 3200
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
}`,Rm=`#define DISTANCE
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
}`,Pm=`#define DISTANCE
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
}`,Cm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Lm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Im=`uniform float scale;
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
}`,Dm=`uniform vec3 diffuse;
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
}`,Um=`#include <common>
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
}`,Nm=`uniform vec3 diffuse;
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
}`,Om=`#define LAMBERT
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
}`,Fm=`#define LAMBERT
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
}`,Bm=`#define MATCAP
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
}`,zm=`#define MATCAP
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
}`,Hm=`#define NORMAL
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
}`,Gm=`#define NORMAL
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
}`,Vm=`#define PHONG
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
}`,Wm=`#define PHONG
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
}`,km=`#define STANDARD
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
}`,Xm=`#define STANDARD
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
}`,qm=`#define TOON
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
}`,Ym=`#define TOON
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
}`,Zm=`uniform float size;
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
}`,Km=`uniform vec3 diffuse;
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
}`,$m=`#include <common>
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
}`,jm=`uniform vec3 color;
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
}`,Jm=`uniform float rotation;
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
}`,Qm=`uniform vec3 diffuse;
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
}`,ke={alphahash_fragment:yf,alphahash_pars_fragment:Sf,alphamap_fragment:bf,alphamap_pars_fragment:wf,alphatest_fragment:Ef,alphatest_pars_fragment:Tf,aomap_fragment:Af,aomap_pars_fragment:Rf,batching_pars_vertex:Pf,batching_vertex:Cf,begin_vertex:Lf,beginnormal_vertex:If,bsdfs:Df,iridescence_fragment:Uf,bumpmap_pars_fragment:Nf,clipping_planes_fragment:Of,clipping_planes_pars_fragment:Ff,clipping_planes_pars_vertex:Bf,clipping_planes_vertex:zf,color_fragment:Hf,color_pars_fragment:Gf,color_pars_vertex:Vf,color_vertex:Wf,common:kf,cube_uv_reflection_fragment:Xf,defaultnormal_vertex:qf,displacementmap_pars_vertex:Yf,displacementmap_vertex:Zf,emissivemap_fragment:Kf,emissivemap_pars_fragment:$f,colorspace_fragment:jf,colorspace_pars_fragment:Jf,envmap_fragment:Qf,envmap_common_pars_fragment:ep,envmap_pars_fragment:tp,envmap_pars_vertex:np,envmap_physical_pars_fragment:pp,envmap_vertex:ip,fog_vertex:sp,fog_pars_vertex:rp,fog_fragment:op,fog_pars_fragment:ap,gradientmap_pars_fragment:cp,lightmap_fragment:lp,lightmap_pars_fragment:hp,lights_lambert_fragment:dp,lights_lambert_pars_fragment:up,lights_pars_begin:fp,lights_toon_fragment:mp,lights_toon_pars_fragment:gp,lights_phong_fragment:_p,lights_phong_pars_fragment:xp,lights_physical_fragment:vp,lights_physical_pars_fragment:Mp,lights_fragment_begin:yp,lights_fragment_maps:Sp,lights_fragment_end:bp,logdepthbuf_fragment:wp,logdepthbuf_pars_fragment:Ep,logdepthbuf_pars_vertex:Tp,logdepthbuf_vertex:Ap,map_fragment:Rp,map_pars_fragment:Pp,map_particle_fragment:Cp,map_particle_pars_fragment:Lp,metalnessmap_fragment:Ip,metalnessmap_pars_fragment:Dp,morphcolor_vertex:Up,morphnormal_vertex:Np,morphtarget_pars_vertex:Op,morphtarget_vertex:Fp,normal_fragment_begin:Bp,normal_fragment_maps:zp,normal_pars_fragment:Hp,normal_pars_vertex:Gp,normal_vertex:Vp,normalmap_pars_fragment:Wp,clearcoat_normal_fragment_begin:kp,clearcoat_normal_fragment_maps:Xp,clearcoat_pars_fragment:qp,iridescence_pars_fragment:Yp,opaque_fragment:Zp,packing:Kp,premultiplied_alpha_fragment:$p,project_vertex:jp,dithering_fragment:Jp,dithering_pars_fragment:Qp,roughnessmap_fragment:em,roughnessmap_pars_fragment:tm,shadowmap_pars_fragment:nm,shadowmap_pars_vertex:im,shadowmap_vertex:sm,shadowmask_pars_fragment:rm,skinbase_vertex:om,skinning_pars_vertex:am,skinning_vertex:cm,skinnormal_vertex:lm,specularmap_fragment:hm,specularmap_pars_fragment:dm,tonemapping_fragment:um,tonemapping_pars_fragment:fm,transmission_fragment:pm,transmission_pars_fragment:mm,uv_pars_fragment:gm,uv_pars_vertex:_m,uv_vertex:xm,worldpos_vertex:vm,background_vert:Mm,background_frag:ym,backgroundCube_vert:Sm,backgroundCube_frag:bm,cube_vert:wm,cube_frag:Em,depth_vert:Tm,depth_frag:Am,distanceRGBA_vert:Rm,distanceRGBA_frag:Pm,equirect_vert:Cm,equirect_frag:Lm,linedashed_vert:Im,linedashed_frag:Dm,meshbasic_vert:Um,meshbasic_frag:Nm,meshlambert_vert:Om,meshlambert_frag:Fm,meshmatcap_vert:Bm,meshmatcap_frag:zm,meshnormal_vert:Hm,meshnormal_frag:Gm,meshphong_vert:Vm,meshphong_frag:Wm,meshphysical_vert:km,meshphysical_frag:Xm,meshtoon_vert:qm,meshtoon_frag:Ym,points_vert:Zm,points_frag:Km,shadow_vert:$m,shadow_frag:jm,sprite_vert:Jm,sprite_frag:Qm},fe={common:{diffuse:{value:new Je(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new Q(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Je(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Je(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Je(16777215)},opacity:{value:1},center:{value:new Q(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},vn={basic:{uniforms:kt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.fog]),vertexShader:ke.meshbasic_vert,fragmentShader:ke.meshbasic_frag},lambert:{uniforms:kt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Je(0)}}]),vertexShader:ke.meshlambert_vert,fragmentShader:ke.meshlambert_frag},phong:{uniforms:kt([fe.common,fe.specularmap,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,fe.lights,{emissive:{value:new Je(0)},specular:{value:new Je(1118481)},shininess:{value:30}}]),vertexShader:ke.meshphong_vert,fragmentShader:ke.meshphong_frag},standard:{uniforms:kt([fe.common,fe.envmap,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.roughnessmap,fe.metalnessmap,fe.fog,fe.lights,{emissive:{value:new Je(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag},toon:{uniforms:kt([fe.common,fe.aomap,fe.lightmap,fe.emissivemap,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.gradientmap,fe.fog,fe.lights,{emissive:{value:new Je(0)}}]),vertexShader:ke.meshtoon_vert,fragmentShader:ke.meshtoon_frag},matcap:{uniforms:kt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,fe.fog,{matcap:{value:null}}]),vertexShader:ke.meshmatcap_vert,fragmentShader:ke.meshmatcap_frag},points:{uniforms:kt([fe.points,fe.fog]),vertexShader:ke.points_vert,fragmentShader:ke.points_frag},dashed:{uniforms:kt([fe.common,fe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ke.linedashed_vert,fragmentShader:ke.linedashed_frag},depth:{uniforms:kt([fe.common,fe.displacementmap]),vertexShader:ke.depth_vert,fragmentShader:ke.depth_frag},normal:{uniforms:kt([fe.common,fe.bumpmap,fe.normalmap,fe.displacementmap,{opacity:{value:1}}]),vertexShader:ke.meshnormal_vert,fragmentShader:ke.meshnormal_frag},sprite:{uniforms:kt([fe.sprite,fe.fog]),vertexShader:ke.sprite_vert,fragmentShader:ke.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ke.background_vert,fragmentShader:ke.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:ke.backgroundCube_vert,fragmentShader:ke.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ke.cube_vert,fragmentShader:ke.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ke.equirect_vert,fragmentShader:ke.equirect_frag},distanceRGBA:{uniforms:kt([fe.common,fe.displacementmap,{referencePosition:{value:new M},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ke.distanceRGBA_vert,fragmentShader:ke.distanceRGBA_frag},shadow:{uniforms:kt([fe.lights,fe.fog,{color:{value:new Je(0)},opacity:{value:1}}]),vertexShader:ke.shadow_vert,fragmentShader:ke.shadow_frag}};vn.physical={uniforms:kt([vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new Q(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Je(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new Q},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Je(0)},specularColor:{value:new Je(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new Q},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:ke.meshphysical_vert,fragmentShader:ke.meshphysical_frag};const $s={r:0,b:0,g:0};function e0(n,e,t,i,s,r,o){const a=new Je(0);let c=r===!0?0:1,l,d,h=null,u=0,f=null;function g(m,p){let y=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?t:e).get(x)),x===null?_(a,c):x&&x.isColor&&(_(x,1),y=!0);const v=n.xr.getEnvironmentBlendMode();v==="additive"?i.buffers.color.setClear(0,0,0,1,o):v==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(n.autoClear||y)&&n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil),x&&(x.isCubeTexture||x.mapping===Sr)?(d===void 0&&(d=new pe(new ts(1,1,1),new Kn({name:"BackgroundCubeMaterial",uniforms:ji(vn.backgroundCube.uniforms),vertexShader:vn.backgroundCube.vertexShader,fragmentShader:vn.backgroundCube.fragmentShader,side:qt,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(E,b,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,d.material.toneMapped=ot.getTransfer(x.colorSpace)!==dt,(h!==x||u!==x.version||f!==n.toneMapping)&&(d.material.needsUpdate=!0,h=x,u=x.version,f=n.toneMapping),d.layers.enableAll(),m.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new pe(new an(2,2),new Kn({name:"BackgroundMaterial",uniforms:ji(vn.background.uniforms),vertexShader:vn.background.vertexShader,fragmentShader:vn.background.fragmentShader,side:Zn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,l.material.toneMapped=ot.getTransfer(x.colorSpace)!==dt,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,f=n.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function _(m,p){m.getRGB($s,ah(n)),i.buffers.color.setClear($s.r,$s.g,$s.b,p,o)}return{getClearColor:function(){return a},setClearColor:function(m,p=1){a.set(m),c=p,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,_(a,c)},render:g}}function t0(n,e,t,i){const s=n.getParameter(n.MAX_VERTEX_ATTRIBS),r=i.isWebGL2?null:e.get("OES_vertex_array_object"),o=i.isWebGL2||r!==null,a={},c=m(null);let l=c,d=!1;function h(C,N,z,K,H){let X=!1;if(o){const j=_(K,z,N);l!==j&&(l=j,f(l.object)),X=p(C,K,z,H),X&&y(C,K,z,H)}else{const j=N.wireframe===!0;(l.geometry!==K.id||l.program!==z.id||l.wireframe!==j)&&(l.geometry=K.id,l.program=z.id,l.wireframe=j,X=!0)}H!==null&&t.update(H,n.ELEMENT_ARRAY_BUFFER),(X||d)&&(d=!1,L(C,N,z,K),H!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function u(){return i.isWebGL2?n.createVertexArray():r.createVertexArrayOES()}function f(C){return i.isWebGL2?n.bindVertexArray(C):r.bindVertexArrayOES(C)}function g(C){return i.isWebGL2?n.deleteVertexArray(C):r.deleteVertexArrayOES(C)}function _(C,N,z){const K=z.wireframe===!0;let H=a[C.id];H===void 0&&(H={},a[C.id]=H);let X=H[N.id];X===void 0&&(X={},H[N.id]=X);let j=X[K];return j===void 0&&(j=m(u()),X[K]=j),j}function m(C){const N=[],z=[],K=[];for(let H=0;H<s;H++)N[H]=0,z[H]=0,K[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:z,attributeDivisors:K,object:C,attributes:{},index:null}}function p(C,N,z,K){const H=l.attributes,X=N.attributes;let j=0;const J=z.getAttributes();for(const le in J)if(J[le].location>=0){const ee=H[le];let me=X[le];if(me===void 0&&(le==="instanceMatrix"&&C.instanceMatrix&&(me=C.instanceMatrix),le==="instanceColor"&&C.instanceColor&&(me=C.instanceColor)),ee===void 0||ee.attribute!==me||me&&ee.data!==me.data)return!0;j++}return l.attributesNum!==j||l.index!==K}function y(C,N,z,K){const H={},X=N.attributes;let j=0;const J=z.getAttributes();for(const le in J)if(J[le].location>=0){let ee=X[le];ee===void 0&&(le==="instanceMatrix"&&C.instanceMatrix&&(ee=C.instanceMatrix),le==="instanceColor"&&C.instanceColor&&(ee=C.instanceColor));const me={};me.attribute=ee,ee&&ee.data&&(me.data=ee.data),H[le]=me,j++}l.attributes=H,l.attributesNum=j,l.index=K}function x(){const C=l.newAttributes;for(let N=0,z=C.length;N<z;N++)C[N]=0}function v(C){E(C,0)}function E(C,N){const z=l.newAttributes,K=l.enabledAttributes,H=l.attributeDivisors;z[C]=1,K[C]===0&&(n.enableVertexAttribArray(C),K[C]=1),H[C]!==N&&((i.isWebGL2?n:e.get("ANGLE_instanced_arrays"))[i.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](C,N),H[C]=N)}function b(){const C=l.newAttributes,N=l.enabledAttributes;for(let z=0,K=N.length;z<K;z++)N[z]!==C[z]&&(n.disableVertexAttribArray(z),N[z]=0)}function T(C,N,z,K,H,X,j){j===!0?n.vertexAttribIPointer(C,N,z,H,X):n.vertexAttribPointer(C,N,z,K,H,X)}function L(C,N,z,K){if(i.isWebGL2===!1&&(C.isInstancedMesh||K.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;x();const H=K.attributes,X=z.getAttributes(),j=N.defaultAttributeValues;for(const J in X){const le=X[J];if(le.location>=0){let q=H[J];if(q===void 0&&(J==="instanceMatrix"&&C.instanceMatrix&&(q=C.instanceMatrix),J==="instanceColor"&&C.instanceColor&&(q=C.instanceColor)),q!==void 0){const ee=q.normalized,me=q.itemSize,we=t.get(q);if(we===void 0)continue;const se=we.buffer,de=we.type,Te=we.bytesPerElement,ve=i.isWebGL2===!0&&(de===n.INT||de===n.UNSIGNED_INT||q.gpuType===Wl);if(q.isInterleavedBufferAttribute){const Me=q.data,I=Me.stride,oe=q.offset;if(Me.isInstancedInterleavedBuffer){for(let $=0;$<le.locationSize;$++)E(le.location+$,Me.meshPerAttribute);C.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Me.meshPerAttribute*Me.count)}else for(let $=0;$<le.locationSize;$++)v(le.location+$);n.bindBuffer(n.ARRAY_BUFFER,se);for(let $=0;$<le.locationSize;$++)T(le.location+$,me/le.locationSize,de,ee,I*Te,(oe+me/le.locationSize*$)*Te,ve)}else{if(q.isInstancedBufferAttribute){for(let Me=0;Me<le.locationSize;Me++)E(le.location+Me,q.meshPerAttribute);C.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let Me=0;Me<le.locationSize;Me++)v(le.location+Me);n.bindBuffer(n.ARRAY_BUFFER,se);for(let Me=0;Me<le.locationSize;Me++)T(le.location+Me,me/le.locationSize,de,ee,me*Te,me/le.locationSize*Me*Te,ve)}}else if(j!==void 0){const ee=j[J];if(ee!==void 0)switch(ee.length){case 2:n.vertexAttrib2fv(le.location,ee);break;case 3:n.vertexAttrib3fv(le.location,ee);break;case 4:n.vertexAttrib4fv(le.location,ee);break;default:n.vertexAttrib1fv(le.location,ee)}}}}b()}function S(){B();for(const C in a){const N=a[C];for(const z in N){const K=N[z];for(const H in K)g(K[H].object),delete K[H];delete N[z]}delete a[C]}}function A(C){if(a[C.id]===void 0)return;const N=a[C.id];for(const z in N){const K=N[z];for(const H in K)g(K[H].object),delete K[H];delete N[z]}delete a[C.id]}function D(C){for(const N in a){const z=a[N];if(z[C.id]===void 0)continue;const K=z[C.id];for(const H in K)g(K[H].object),delete K[H];delete z[C.id]}}function B(){G(),d=!0,l!==c&&(l=c,f(l.object))}function G(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:h,reset:B,resetDefaultState:G,dispose:S,releaseStatesOfGeometry:A,releaseStatesOfProgram:D,initAttributes:x,enableAttribute:v,disableUnusedAttributes:b}}function n0(n,e,t,i){const s=i.isWebGL2;let r;function o(d){r=d}function a(d,h){n.drawArrays(r,d,h),t.update(h,r,1)}function c(d,h,u){if(u===0)return;let f,g;if(s)f=n,g="drawArraysInstanced";else if(f=e.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[g](r,d,h,u),t.update(h,r,u)}function l(d,h,u){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<u;g++)this.render(d[g],h[g]);else{f.multiDrawArraysWEBGL(r,d,0,h,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_];t.update(g,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function i0(n,e,t){let i;function s(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){const T=e.get("EXT_texture_filter_anisotropic");i=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function r(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&n.constructor.name==="WebGL2RenderingContext";let a=t.precision!==void 0?t.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||e.has("WEBGL_draw_buffers"),d=t.logarithmicDepthBuffer===!0,h=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),u=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),_=n.getParameter(n.MAX_VERTEX_ATTRIBS),m=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),p=n.getParameter(n.MAX_VARYING_VECTORS),y=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),x=u>0,v=o||e.has("OES_texture_float"),E=x&&v,b=o?n.getParameter(n.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:d,maxTextures:h,maxVertexTextures:u,maxTextureSize:f,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:y,vertexTextures:x,floatFragmentTextures:v,floatVertexTextures:E,maxSamples:b}}function s0(n){const e=this;let t=null,i=0,s=!1,r=!1;const o=new si,a=new Ke,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const f=h.length!==0||u||i!==0||s;return s=u,i=h.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,f){const g=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,p=n.get(h);if(!s||g===null||g.length===0||r&&!m)r?d(null):l();else{const y=r?0:i,x=y*4;let v=p.clippingState||null;c.value=v,v=d(g,u,x,f);for(let E=0;E!==x;++E)v[E]=t[E];p.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,u,f,g){const _=h!==null?h.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const p=f+_*4,y=u.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,v=f;x!==_;++x,v+=4)o.copy(h[x]).applyMatrix4(y,a),o.normal.toArray(m,v),m[v+3]=o.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}function r0(n){let e=new WeakMap;function t(o,a){return a===Io?o.mapping=Zi:a===Do&&(o.mapping=Ki),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===Io||a===Do)if(e.has(o)){const c=e.get(o).texture;return t(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new _f(c.height/2);return l.fromEquirectangularTexture(n,o),e.set(o,l),o.addEventListener("dispose",s),t(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=e.get(a);c!==void 0&&(e.delete(a),c.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}class dh extends ch{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-e,o=i+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=d*this.view.offsetY,c=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}const Vi=4,bc=[.125,.215,.35,.446,.526,.582],ai=20,ro=new dh,wc=new Je;let oo=null,ao=0,co=0;const ri=(1+Math.sqrt(5))/2,Oi=1/ri,Ec=[new M(1,1,1),new M(-1,1,1),new M(1,1,-1),new M(-1,1,-1),new M(0,ri,Oi),new M(0,ri,-Oi),new M(Oi,0,ri),new M(-Oi,0,ri),new M(ri,Oi,0),new M(-ri,Oi,0)];class Tc{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,s=100){oo=this._renderer.getRenderTarget(),ao=this._renderer.getActiveCubeFace(),co=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(e,i,s,r),t>0&&this._blur(r,0,0,t),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Pc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(oo,ao,co),e.scissorTest=!1,js(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Zi||e.mapping===Ki?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),oo=this._renderer.getRenderTarget(),ao=this._renderer.getActiveCubeFace(),co=this._renderer.getActiveMipmapLevel();const i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:sn,minFilter:sn,generateMipmaps:!1,type:xs,format:mn,colorSpace:In,depthBuffer:!1},s=Ac(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Ac(e,t,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=o0(r)),this._blurMaterial=a0(r,e,t)}return s}_compileMaterial(e){const t=new pe(this._lodPlanes[0],e);this._renderer.compile(t,ro)}_sceneToCubeUV(e,t,i,s){const a=new rn(90,1,t,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(wc),d.toneMapping=Xn,d.autoClear=!1;const f=new fn({name:"PMREM.Background",side:qt,depthWrite:!1,depthTest:!1}),g=new pe(new ts,f);let _=!1;const m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,_=!0):(f.color.copy(wc),_=!0);for(let p=0;p<6;p++){const y=p%3;y===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):y===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));const x=this._cubeSize;js(s,y*x,p>2?x:0,x,x),d.setRenderTarget(s),_&&d.render(g,a),d.render(e,a)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=u,d.autoClear=h,e.background=m}_textureToCubeUV(e,t){const i=this._renderer,s=e.mapping===Zi||e.mapping===Ki;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Pc()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Rc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new pe(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;const c=this._cubeSize;js(t,0,0,3*c,2*c),i.setRenderTarget(t),i.render(o,ro)}_applyPMREM(e){const t=this._renderer,i=t.autoClear;t.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Ec[(s-1)%Ec.length];this._blur(e,s-1,s,r,o)}t.autoClear=i}_blur(e,t,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,s,"latitudinal",r),this._halfBlur(o,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new pe(this._lodPlanes[s],l),u=l.uniforms,f=this._sizeLods[i]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ai-1),_=r/g,m=isFinite(r)?1+Math.floor(d*_):ai;m>ai&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ai}`);const p=[];let y=0;for(let T=0;T<ai;++T){const L=T/_,S=Math.exp(-L*L/2);p.push(S),T===0?y+=S:T<m&&(y+=2*S)}for(let T=0;T<p.length;T++)p[T]=p[T]/y;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:x}=this;u.dTheta.value=g,u.mipInt.value=x-i;const v=this._sizeLods[s],E=3*v*(s>x-Vi?s-x+Vi:0),b=4*(this._cubeSize-v);js(t,E,b,3*v,2*v),c.setRenderTarget(t),c.render(h,ro)}}function o0(n){const e=[],t=[],i=[];let s=n;const r=n-Vi+1+bc.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);t.push(a);let c=1/a;o>n-Vi?c=bc[o-n+Vi-1]:o===0&&(c=0),i.push(c);const l=1/(a-2),d=-l,h=1+l,u=[d,d,h,d,h,h,d,d,h,h,d,h],f=6,g=6,_=3,m=2,p=1,y=new Float32Array(_*g*f),x=new Float32Array(m*g*f),v=new Float32Array(p*g*f);for(let b=0;b<f;b++){const T=b%3*2/3-1,L=b>2?0:-1,S=[T,L,0,T+2/3,L,0,T+2/3,L+1,0,T,L,0,T+2/3,L+1,0,T,L+1,0];y.set(S,_*g*b),x.set(u,m*g*b);const A=[b,b,b,b,b,b];v.set(A,p*g*b)}const E=new Ot;E.setAttribute("position",new _n(y,_)),E.setAttribute("uv",new _n(x,m)),E.setAttribute("faceIndex",new _n(v,p)),e.push(E),s>Vi&&s--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function Ac(n,e,t){const i=new fi(n,e,t);return i.texture.mapping=Sr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function js(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function a0(n,e,t){const i=new Float32Array(ai),s=new M(0,1,0);return new Kn({name:"SphericalGaussianBlur",defines:{n:ai,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:sa(),fragmentShader:`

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
		`,blending:kn,depthTest:!1,depthWrite:!1})}function Rc(){return new Kn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:sa(),fragmentShader:`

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
		`,blending:kn,depthTest:!1,depthWrite:!1})}function Pc(){return new Kn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:sa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:kn,depthTest:!1,depthWrite:!1})}function sa(){return`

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
	`}function c0(n){let e=new WeakMap,t=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===Io||c===Do,d=c===Zi||c===Ki;if(l||d)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let h=e.get(a);return t===null&&(t=new Tc(n)),h=l?t.fromEquirectangular(a,h):t.fromCubemap(a,h),e.set(a,h),h.texture}else{if(e.has(a))return e.get(a).texture;{const h=a.image;if(l&&h&&h.height>0||d&&h&&s(h)){t===null&&(t=new Tc(n));const u=l?t.fromEquirectangular(a):t.fromCubemap(a);return e.set(a,u),a.addEventListener("dispose",r),u.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let d=0;d<l;d++)a[d]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=e.get(c);l!==void 0&&(e.delete(c),l.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:o}}function l0(n){const e={};function t(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=n.getExtension(i)}return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(i){i.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(i){const s=t(i);return s===null&&console.warn("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function h0(n,e,t,i){const s={},r=new WeakMap;function o(h){const u=h.target;u.index!==null&&e.remove(u.index);for(const g in u.attributes)e.remove(u.attributes[g]);for(const g in u.morphAttributes){const _=u.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)e.remove(_[m])}u.removeEventListener("dispose",o),delete s[u.id];const f=r.get(u);f&&(e.remove(f),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,t.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,t.memory.geometries++),u}function c(h){const u=h.attributes;for(const g in u)e.update(u[g],n.ARRAY_BUFFER);const f=h.morphAttributes;for(const g in f){const _=f[g];for(let m=0,p=_.length;m<p;m++)e.update(_[m],n.ARRAY_BUFFER)}}function l(h){const u=[],f=h.index,g=h.attributes.position;let _=0;if(f!==null){const y=f.array;_=f.version;for(let x=0,v=y.length;x<v;x+=3){const E=y[x+0],b=y[x+1],T=y[x+2];u.push(E,b,b,T,T,E)}}else if(g!==void 0){const y=g.array;_=g.version;for(let x=0,v=y.length/3-1;x<v;x+=3){const E=x+0,b=x+1,T=x+2;u.push(E,b,b,T,T,E)}}else return;const m=new(Ql(u)?oh:rh)(u,1);m.version=_;const p=r.get(h);p&&e.remove(p),r.set(h,m)}function d(h){const u=r.get(h);if(u){const f=h.index;f!==null&&u.version<f.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:d}}function d0(n,e,t,i){const s=i.isWebGL2;let r;function o(f){r=f}let a,c;function l(f){a=f.type,c=f.bytesPerElement}function d(f,g){n.drawElements(r,g,a,f*c),t.update(g,r,1)}function h(f,g,_){if(_===0)return;let m,p;if(s)m=n,p="drawElementsInstanced";else if(m=e.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,a,f*c,_),t.update(g,r,_)}function u(f,g,_){if(_===0)return;const m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<_;p++)this.render(f[p]/c,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,a,f,0,_);let p=0;for(let y=0;y<_;y++)p+=g[y];t.update(p,r,1)}}this.setMode=o,this.setIndex=l,this.render=d,this.renderInstances=h,this.renderMultiDraw=u}function u0(n){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function f0(n,e){return n[0]-e[0]}function p0(n,e){return Math.abs(e[1])-Math.abs(n[1])}function m0(n,e,t){const i={},s=new Float32Array(8),r=new WeakMap,o=new ut,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,d,h){const u=l.morphTargetInfluences;if(e.isWebGL2===!0){const f=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=f!==void 0?f.length:0;let _=r.get(d);if(_===void 0||_.count!==g){let C=function(){B.dispose(),r.delete(d),d.removeEventListener("dispose",C)};_!==void 0&&_.texture.dispose();const y=d.morphAttributes.position!==void 0,x=d.morphAttributes.normal!==void 0,v=d.morphAttributes.color!==void 0,E=d.morphAttributes.position||[],b=d.morphAttributes.normal||[],T=d.morphAttributes.color||[];let L=0;y===!0&&(L=1),x===!0&&(L=2),v===!0&&(L=3);let S=d.attributes.position.count*L,A=1;S>e.maxTextureSize&&(A=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize);const D=new Float32Array(S*A*4*g),B=new nh(D,S,A,g);B.type=Wn,B.needsUpdate=!0;const G=L*4;for(let N=0;N<g;N++){const z=E[N],K=b[N],H=T[N],X=S*A*4*N;for(let j=0;j<z.count;j++){const J=j*G;y===!0&&(o.fromBufferAttribute(z,j),D[X+J+0]=o.x,D[X+J+1]=o.y,D[X+J+2]=o.z,D[X+J+3]=0),x===!0&&(o.fromBufferAttribute(K,j),D[X+J+4]=o.x,D[X+J+5]=o.y,D[X+J+6]=o.z,D[X+J+7]=0),v===!0&&(o.fromBufferAttribute(H,j),D[X+J+8]=o.x,D[X+J+9]=o.y,D[X+J+10]=o.z,D[X+J+11]=H.itemSize===4?o.w:1)}}_={count:g,texture:B,size:new Q(S,A)},r.set(d,_),d.addEventListener("dispose",C)}let m=0;for(let y=0;y<u.length;y++)m+=u[y];const p=d.morphTargetsRelative?1:1-m;h.getUniforms().setValue(n,"morphTargetBaseInfluence",p),h.getUniforms().setValue(n,"morphTargetInfluences",u),h.getUniforms().setValue(n,"morphTargetsTexture",_.texture,t),h.getUniforms().setValue(n,"morphTargetsTextureSize",_.size)}else{const f=u===void 0?0:u.length;let g=i[d.id];if(g===void 0||g.length!==f){g=[];for(let x=0;x<f;x++)g[x]=[x,0];i[d.id]=g}for(let x=0;x<f;x++){const v=g[x];v[0]=x,v[1]=u[x]}g.sort(p0);for(let x=0;x<8;x++)x<f&&g[x][1]?(a[x][0]=g[x][0],a[x][1]=g[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(f0);const _=d.morphAttributes.position,m=d.morphAttributes.normal;let p=0;for(let x=0;x<8;x++){const v=a[x],E=v[0],b=v[1];E!==Number.MAX_SAFE_INTEGER&&b?(_&&d.getAttribute("morphTarget"+x)!==_[E]&&d.setAttribute("morphTarget"+x,_[E]),m&&d.getAttribute("morphNormal"+x)!==m[E]&&d.setAttribute("morphNormal"+x,m[E]),s[x]=b,p+=b):(_&&d.hasAttribute("morphTarget"+x)===!0&&d.deleteAttribute("morphTarget"+x),m&&d.hasAttribute("morphNormal"+x)===!0&&d.deleteAttribute("morphNormal"+x),s[x]=0)}const y=d.morphTargetsRelative?1:1-p;h.getUniforms().setValue(n,"morphTargetBaseInfluence",y),h.getUniforms().setValue(n,"morphTargetInfluences",s)}}return{update:c}}function g0(n,e,t,i){let s=new WeakMap;function r(c){const l=i.render.frame,d=c.geometry,h=e.get(c,d);if(s.get(h)!==l&&(e.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return h}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),t.remove(l.instanceMatrix),l.instanceColor!==null&&t.remove(l.instanceColor)}return{update:r,dispose:o}}class uh extends Dt{constructor(e,t,i,s,r,o,a,c,l,d){if(d=d!==void 0?d:li,d!==li&&d!==$i)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===li&&(i=Vn),i===void 0&&d===$i&&(i=ci),super(null,s,r,o,a,c,d,i,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=a!==void 0?a:Xt,this.minFilter=c!==void 0?c:Xt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}const fh=new Dt,ph=new uh(1,1);ph.compareFunction=Jl;const mh=new nh,gh=new Qu,_h=new lh,Cc=[],Lc=[],Ic=new Float32Array(16),Dc=new Float32Array(9),Uc=new Float32Array(4);function ns(n,e,t){const i=n[0];if(i<=0||i>0)return n;const s=e*t;let r=Cc[s];if(r===void 0&&(r=new Float32Array(s),Cc[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Tt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function At(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function Er(n,e){let t=Lc[e];t===void 0&&(t=new Int32Array(e),Lc[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function _0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function x0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;n.uniform2fv(this.addr,e),At(t,e)}}function v0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Tt(t,e))return;n.uniform3fv(this.addr,e),At(t,e)}}function M0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;n.uniform4fv(this.addr,e),At(t,e)}}function y0(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Tt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),At(t,e)}else{if(Tt(t,i))return;Uc.set(i),n.uniformMatrix2fv(this.addr,!1,Uc),At(t,i)}}function S0(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Tt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),At(t,e)}else{if(Tt(t,i))return;Dc.set(i),n.uniformMatrix3fv(this.addr,!1,Dc),At(t,i)}}function b0(n,e){const t=this.cache,i=e.elements;if(i===void 0){if(Tt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),At(t,e)}else{if(Tt(t,i))return;Ic.set(i),n.uniformMatrix4fv(this.addr,!1,Ic),At(t,i)}}function w0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function E0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;n.uniform2iv(this.addr,e),At(t,e)}}function T0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;n.uniform3iv(this.addr,e),At(t,e)}}function A0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;n.uniform4iv(this.addr,e),At(t,e)}}function R0(n,e){const t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function P0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Tt(t,e))return;n.uniform2uiv(this.addr,e),At(t,e)}}function C0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Tt(t,e))return;n.uniform3uiv(this.addr,e),At(t,e)}}function L0(n,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Tt(t,e))return;n.uniform4uiv(this.addr,e),At(t,e)}}function I0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);const r=this.type===n.SAMPLER_2D_SHADOW?ph:fh;t.setTexture2D(e||r,s)}function D0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||gh,s)}function U0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||_h,s)}function N0(n,e,t){const i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||mh,s)}function O0(n){switch(n){case 5126:return _0;case 35664:return x0;case 35665:return v0;case 35666:return M0;case 35674:return y0;case 35675:return S0;case 35676:return b0;case 5124:case 35670:return w0;case 35667:case 35671:return E0;case 35668:case 35672:return T0;case 35669:case 35673:return A0;case 5125:return R0;case 36294:return P0;case 36295:return C0;case 36296:return L0;case 35678:case 36198:case 36298:case 36306:case 35682:return I0;case 35679:case 36299:case 36307:return D0;case 35680:case 36300:case 36308:case 36293:return U0;case 36289:case 36303:case 36311:case 36292:return N0}}function F0(n,e){n.uniform1fv(this.addr,e)}function B0(n,e){const t=ns(e,this.size,2);n.uniform2fv(this.addr,t)}function z0(n,e){const t=ns(e,this.size,3);n.uniform3fv(this.addr,t)}function H0(n,e){const t=ns(e,this.size,4);n.uniform4fv(this.addr,t)}function G0(n,e){const t=ns(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function V0(n,e){const t=ns(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function W0(n,e){const t=ns(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function k0(n,e){n.uniform1iv(this.addr,e)}function X0(n,e){n.uniform2iv(this.addr,e)}function q0(n,e){n.uniform3iv(this.addr,e)}function Y0(n,e){n.uniform4iv(this.addr,e)}function Z0(n,e){n.uniform1uiv(this.addr,e)}function K0(n,e){n.uniform2uiv(this.addr,e)}function $0(n,e){n.uniform3uiv(this.addr,e)}function j0(n,e){n.uniform4uiv(this.addr,e)}function J0(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),At(i,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||fh,r[o])}function Q0(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),At(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||gh,r[o])}function eg(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),At(i,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||_h,r[o])}function tg(n,e,t){const i=this.cache,s=e.length,r=Er(t,s);Tt(i,r)||(n.uniform1iv(this.addr,r),At(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||mh,r[o])}function ng(n){switch(n){case 5126:return F0;case 35664:return B0;case 35665:return z0;case 35666:return H0;case 35674:return G0;case 35675:return V0;case 35676:return W0;case 5124:case 35670:return k0;case 35667:case 35671:return X0;case 35668:case 35672:return q0;case 35669:case 35673:return Y0;case 5125:return Z0;case 36294:return K0;case 36295:return $0;case 36296:return j0;case 35678:case 36198:case 36298:case 36306:case 35682:return J0;case 35679:case 36299:case 36307:return Q0;case 35680:case 36300:case 36308:case 36293:return eg;case 36289:case 36303:case 36311:case 36292:return tg}}class ig{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=O0(t.type)}}class sg{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ng(t.type)}}class rg{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(e,t[a.id],i)}}}const lo=/(\w+)(\])?(\[|\.)?/g;function Nc(n,e){n.seq.push(e),n.map[e.id]=e}function og(n,e,t){const i=n.name,s=i.length;for(lo.lastIndex=0;;){const r=lo.exec(i),o=lo.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Nc(t,l===void 0?new ig(a,n,e):new sg(a,n,e));break}else{let h=t.map[a];h===void 0&&(h=new rg(a),Nc(t,h)),t=h}}}class rr{constructor(e,t){this.seq=[],this.map={};const i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);og(r,o,this)}}setValue(e,t,i,s){const r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){const s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){const a=t[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){const i=[];for(let s=0,r=e.length;s!==r;++s){const o=e[s];o.id in t&&i.push(o)}return i}}function Oc(n,e,t){const i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}const ag=37297;let cg=0;function lg(n,e){const t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}function hg(n){const e=ot.getPrimaries(ot.workingColorSpace),t=ot.getPrimaries(n);let i;switch(e===t?i="":e===dr&&t===hr?i="LinearDisplayP3ToLinearSRGB":e===hr&&t===dr&&(i="LinearSRGBToLinearDisplayP3"),n){case In:case br:return[i,"LinearTransferOETF"];case It:case ea:return[i,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[i,"LinearTransferOETF"]}}function Fc(n,e,t){const i=n.getShaderParameter(e,n.COMPILE_STATUS),s=n.getShaderInfoLog(e).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return t.toUpperCase()+`

`+s+`

`+lg(n.getShaderSource(e),o)}else return s}function dg(n,e){const t=hg(e);return`vec4 ${n}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function ug(n,e){let t;switch(e){case lu:t="Linear";break;case hu:t="Reinhard";break;case du:t="OptimizedCineon";break;case uu:t="ACESFilmic";break;case pu:t="AgX";break;case fu:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function fg(n){return[n.extensionDerivatives||!!n.envMapCubeUVHeight||n.bumpMap||n.normalMapTangentSpace||n.clearcoatNormalMap||n.flatShading||n.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(n.extensionFragDepth||n.logarithmicDepthBuffer)&&n.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",n.extensionDrawBuffers&&n.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(n.extensionShaderTextureLOD||n.envMap||n.transmission)&&n.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Wi).join(`
`)}function pg(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Wi).join(`
`)}function mg(n){const e=[];for(const t in n){const i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function gg(n,e){const t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=n.getActiveAttrib(e,s),o=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Wi(n){return n!==""}function Bc(n,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function zc(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const _g=/^[ \t]*#include +<([\w\d./]+)>/gm;function Bo(n){return n.replace(_g,vg)}const xg=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function vg(n,e){let t=ke[e];if(t===void 0){const i=xg.get(e);if(i!==void 0)t=ke[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Bo(t)}const Mg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hc(n){return n.replace(Mg,yg)}function yg(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gc(n){let e="precision "+n.precision+` float;
precision `+n.precision+" int;";return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Sg(n){let e="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Hl?e="SHADOWMAP_TYPE_PCF":n.shadowMapType===Fd?e="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Rn&&(e="SHADOWMAP_TYPE_VSM"),e}function bg(n){let e="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Zi:case Ki:e="ENVMAP_TYPE_CUBE";break;case Sr:e="ENVMAP_TYPE_CUBE_UV";break}return e}function wg(n){let e="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Ki:e="ENVMAP_MODE_REFRACTION";break}return e}function Eg(n){let e="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Gl:e="ENVMAP_BLENDING_MULTIPLY";break;case au:e="ENVMAP_BLENDING_MIX";break;case cu:e="ENVMAP_BLENDING_ADD";break}return e}function Tg(n){const e=n.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),7*16)),texelHeight:i,maxMip:t}}function Ag(n,e,t,i){const s=n.getContext(),r=t.defines;let o=t.vertexShader,a=t.fragmentShader;const c=Sg(t),l=bg(t),d=wg(t),h=Eg(t),u=Tg(t),f=t.isWebGL2?"":fg(t),g=pg(t),_=mg(r),m=s.createProgram();let p,y,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(Wi).join(`
`),p.length>0&&(p+=`
`),y=[f,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_].filter(Wi).join(`
`),y.length>0&&(y+=`
`)):(p=[Gc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Wi).join(`
`),y=[f,Gc(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,_,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Xn?"#define TONE_MAPPING":"",t.toneMapping!==Xn?ke.tonemapping_pars_fragment:"",t.toneMapping!==Xn?ug("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ke.colorspace_pars_fragment,dg("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Wi).join(`
`)),o=Bo(o),o=Bc(o,t),o=zc(o,t),a=Bo(a),a=Bc(a,t),a=zc(a,t),o=Hc(o),a=Hc(a),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,y=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===rc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===rc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+y);const v=x+p+o,E=x+y+a,b=Oc(s,s.VERTEX_SHADER,v),T=Oc(s,s.FRAGMENT_SHADER,E);s.attachShader(m,b),s.attachShader(m,T),t.index0AttributeName!==void 0?s.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function L(B){if(n.debug.checkShaderErrors){const G=s.getProgramInfoLog(m).trim(),C=s.getShaderInfoLog(b).trim(),N=s.getShaderInfoLog(T).trim();let z=!0,K=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(z=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,m,b,T);else{const H=Fc(s,b,"vertex"),X=Fc(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+G+`
`+H+`
`+X)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(C===""||N==="")&&(K=!1);K&&(B.diagnostics={runnable:z,programLog:G,vertexShader:{log:C,prefix:p},fragmentShader:{log:N,prefix:y}})}s.deleteShader(b),s.deleteShader(T),S=new rr(s,m),A=gg(s,m)}let S;this.getUniforms=function(){return S===void 0&&L(this),S};let A;this.getAttributes=function(){return A===void 0&&L(this),A};let D=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=s.getProgramParameter(m,ag)),D},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=cg++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=T,this}let Rg=0;class Pg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){const t=this.shaderCache;let i=t.get(e);return i===void 0&&(i=new Cg(e),t.set(e,i)),i}}class Cg{constructor(e){this.id=Rg++,this.code=e,this.usedTimes=0}}function Lg(n,e,t,i,s,r,o){const a=new na,c=new Pg,l=[],d=s.isWebGL2,h=s.logarithmicDepthBuffer,u=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return S===0?"uv":`uv${S}`}function m(S,A,D,B,G){const C=B.fog,N=G.geometry,z=S.isMeshStandardMaterial?B.environment:null,K=(S.isMeshStandardMaterial?t:e).get(S.envMap||z),H=!!K&&K.mapping===Sr?K.image.height:null,X=g[S.type];S.precision!==null&&(f=s.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const j=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,J=j!==void 0?j.length:0;let le=0;N.morphAttributes.position!==void 0&&(le=1),N.morphAttributes.normal!==void 0&&(le=2),N.morphAttributes.color!==void 0&&(le=3);let q,ee,me,we;if(X){const Gt=vn[X];q=Gt.vertexShader,ee=Gt.fragmentShader}else q=S.vertexShader,ee=S.fragmentShader,c.update(S),me=c.getVertexShaderID(S),we=c.getFragmentShaderID(S);const se=n.getRenderTarget(),de=G.isInstancedMesh===!0,Te=G.isBatchedMesh===!0,ve=!!S.map,Me=!!S.matcap,I=!!K,oe=!!S.aoMap,$=!!S.lightMap,ce=!!S.bumpMap,Z=!!S.normalMap,Ae=!!S.displacementMap,he=!!S.emissiveMap,R=!!S.metalnessMap,w=!!S.roughnessMap,O=S.anisotropy>0,ne=S.clearcoat>0,te=S.iridescence>0,ie=S.sheen>0,Re=S.transmission>0,ge=O&&!!S.anisotropyMap,be=ne&&!!S.clearcoatMap,Ie=ne&&!!S.clearcoatNormalMap,Ge=ne&&!!S.clearcoatRoughnessMap,re=te&&!!S.iridescenceMap,et=te&&!!S.iridescenceThicknessMap,$e=ie&&!!S.sheenColorMap,Be=ie&&!!S.sheenRoughnessMap,Ce=!!S.specularMap,Ee=!!S.specularColorMap,We=!!S.specularIntensityMap,it=Re&&!!S.transmissionMap,gt=Re&&!!S.thicknessMap,qe=!!S.gradientMap,ue=!!S.alphaMap,U=S.alphaTest>0,_e=!!S.alphaHash,xe=!!S.extensions,Ne=!!N.attributes.uv1,De=!!N.attributes.uv2,ct=!!N.attributes.uv3;let lt=Xn;return S.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(lt=n.toneMapping),{isWebGL2:d,shaderID:X,shaderType:S.type,shaderName:S.name,vertexShader:q,fragmentShader:ee,defines:S.defines,customVertexShaderID:me,customFragmentShaderID:we,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Te,instancing:de,instancingColor:de&&G.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:se===null?n.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:In,map:ve,matcap:Me,envMap:I,envMapMode:I&&K.mapping,envMapCubeUVHeight:H,aoMap:oe,lightMap:$,bumpMap:ce,normalMap:Z,displacementMap:u&&Ae,emissiveMap:he,normalMapObjectSpace:Z&&S.normalMapType===Tu,normalMapTangentSpace:Z&&S.normalMapType===jl,metalnessMap:R,roughnessMap:w,anisotropy:O,anisotropyMap:ge,clearcoat:ne,clearcoatMap:be,clearcoatNormalMap:Ie,clearcoatRoughnessMap:Ge,iridescence:te,iridescenceMap:re,iridescenceThicknessMap:et,sheen:ie,sheenColorMap:$e,sheenRoughnessMap:Be,specularMap:Ce,specularColorMap:Ee,specularIntensityMap:We,transmission:Re,transmissionMap:it,thicknessMap:gt,gradientMap:qe,opaque:S.transparent===!1&&S.blending===qi,alphaMap:ue,alphaTest:U,alphaHash:_e,combine:S.combine,mapUv:ve&&_(S.map.channel),aoMapUv:oe&&_(S.aoMap.channel),lightMapUv:$&&_(S.lightMap.channel),bumpMapUv:ce&&_(S.bumpMap.channel),normalMapUv:Z&&_(S.normalMap.channel),displacementMapUv:Ae&&_(S.displacementMap.channel),emissiveMapUv:he&&_(S.emissiveMap.channel),metalnessMapUv:R&&_(S.metalnessMap.channel),roughnessMapUv:w&&_(S.roughnessMap.channel),anisotropyMapUv:ge&&_(S.anisotropyMap.channel),clearcoatMapUv:be&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Ie&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ge&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:re&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:et&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:$e&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:Be&&_(S.sheenRoughnessMap.channel),specularMapUv:Ce&&_(S.specularMap.channel),specularColorMapUv:Ee&&_(S.specularColorMap.channel),specularIntensityMapUv:We&&_(S.specularIntensityMap.channel),transmissionMapUv:it&&_(S.transmissionMap.channel),thicknessMapUv:gt&&_(S.thicknessMap.channel),alphaMapUv:ue&&_(S.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Z||O),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:Ne,vertexUv2s:De,vertexUv3s:ct,pointsUvs:G.isPoints===!0&&!!N.attributes.uv&&(ve||ue),fog:!!C,useFog:S.fog===!0,fogExp2:C&&C.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:G.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:J,morphTextureStride:le,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:n.shadowMap.enabled&&D.length>0,shadowMapType:n.shadowMap.type,toneMapping:lt,useLegacyLights:n._useLegacyLights,decodeVideoTexture:ve&&S.map.isVideoTexture===!0&&ot.getTransfer(S.map.colorSpace)===dt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Mt,flipSided:S.side===qt,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionDerivatives:xe&&S.extensions.derivatives===!0,extensionFragDepth:xe&&S.extensions.fragDepth===!0,extensionDrawBuffers:xe&&S.extensions.drawBuffers===!0,extensionShaderTextureLOD:xe&&S.extensions.shaderTextureLOD===!0,extensionClipCullDistance:xe&&S.extensions.clipCullDistance&&i.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:d||i.has("EXT_frag_depth"),rendererExtensionDrawBuffers:d||i.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:d||i.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()}}function p(S){const A=[];if(S.shaderID?A.push(S.shaderID):(A.push(S.customVertexShaderID),A.push(S.customFragmentShaderID)),S.defines!==void 0)for(const D in S.defines)A.push(D),A.push(S.defines[D]);return S.isRawShaderMaterial===!1&&(y(A,S),x(A,S),A.push(n.outputColorSpace)),A.push(S.customProgramCacheKey),A.join()}function y(S,A){S.push(A.precision),S.push(A.outputColorSpace),S.push(A.envMapMode),S.push(A.envMapCubeUVHeight),S.push(A.mapUv),S.push(A.alphaMapUv),S.push(A.lightMapUv),S.push(A.aoMapUv),S.push(A.bumpMapUv),S.push(A.normalMapUv),S.push(A.displacementMapUv),S.push(A.emissiveMapUv),S.push(A.metalnessMapUv),S.push(A.roughnessMapUv),S.push(A.anisotropyMapUv),S.push(A.clearcoatMapUv),S.push(A.clearcoatNormalMapUv),S.push(A.clearcoatRoughnessMapUv),S.push(A.iridescenceMapUv),S.push(A.iridescenceThicknessMapUv),S.push(A.sheenColorMapUv),S.push(A.sheenRoughnessMapUv),S.push(A.specularMapUv),S.push(A.specularColorMapUv),S.push(A.specularIntensityMapUv),S.push(A.transmissionMapUv),S.push(A.thicknessMapUv),S.push(A.combine),S.push(A.fogExp2),S.push(A.sizeAttenuation),S.push(A.morphTargetsCount),S.push(A.morphAttributeCount),S.push(A.numDirLights),S.push(A.numPointLights),S.push(A.numSpotLights),S.push(A.numSpotLightMaps),S.push(A.numHemiLights),S.push(A.numRectAreaLights),S.push(A.numDirLightShadows),S.push(A.numPointLightShadows),S.push(A.numSpotLightShadows),S.push(A.numSpotLightShadowsWithMaps),S.push(A.numLightProbes),S.push(A.shadowMapType),S.push(A.toneMapping),S.push(A.numClippingPlanes),S.push(A.numClipIntersection),S.push(A.depthPacking)}function x(S,A){a.disableAll(),A.isWebGL2&&a.enable(0),A.supportsVertexTextures&&a.enable(1),A.instancing&&a.enable(2),A.instancingColor&&a.enable(3),A.matcap&&a.enable(4),A.envMap&&a.enable(5),A.normalMapObjectSpace&&a.enable(6),A.normalMapTangentSpace&&a.enable(7),A.clearcoat&&a.enable(8),A.iridescence&&a.enable(9),A.alphaTest&&a.enable(10),A.vertexColors&&a.enable(11),A.vertexAlphas&&a.enable(12),A.vertexUv1s&&a.enable(13),A.vertexUv2s&&a.enable(14),A.vertexUv3s&&a.enable(15),A.vertexTangents&&a.enable(16),A.anisotropy&&a.enable(17),A.alphaHash&&a.enable(18),A.batching&&a.enable(19),S.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.skinning&&a.enable(4),A.morphTargets&&a.enable(5),A.morphNormals&&a.enable(6),A.morphColors&&a.enable(7),A.premultipliedAlpha&&a.enable(8),A.shadowMapEnabled&&a.enable(9),A.useLegacyLights&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),S.push(a.mask)}function v(S){const A=g[S.type];let D;if(A){const B=vn[A];D=ff.clone(B.uniforms)}else D=S.uniforms;return D}function E(S,A){let D;for(let B=0,G=l.length;B<G;B++){const C=l[B];if(C.cacheKey===A){D=C,++D.usedTimes;break}}return D===void 0&&(D=new Ag(n,A,S,r),l.push(D)),D}function b(S){if(--S.usedTimes===0){const A=l.indexOf(S);l[A]=l[l.length-1],l.pop(),S.destroy()}}function T(S){c.remove(S)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:v,acquireProgram:E,releaseProgram:b,releaseShaderCache:T,programs:l,dispose:L}}function Ig(){let n=new WeakMap;function e(r){let o=n.get(r);return o===void 0&&(o={},n.set(r,o)),o}function t(r){n.delete(r)}function i(r,o,a){n.get(r)[o]=a}function s(){n=new WeakMap}return{get:e,remove:t,update:i,dispose:s}}function Dg(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function Vc(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function Wc(){const n=[];let e=0;const t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(h,u,f,g,_,m){let p=n[e];return p===void 0?(p={id:h.id,object:h,geometry:u,material:f,groupOrder:g,renderOrder:h.renderOrder,z:_,group:m},n[e]=p):(p.id=h.id,p.object=h,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=_,p.group=m),e++,p}function a(h,u,f,g,_,m){const p=o(h,u,f,g,_,m);f.transmission>0?i.push(p):f.transparent===!0?s.push(p):t.push(p)}function c(h,u,f,g,_,m){const p=o(h,u,f,g,_,m);f.transmission>0?i.unshift(p):f.transparent===!0?s.unshift(p):t.unshift(p)}function l(h,u){t.length>1&&t.sort(h||Dg),i.length>1&&i.sort(u||Vc),s.length>1&&s.sort(u||Vc)}function d(){for(let h=e,u=n.length;h<u;h++){const f=n[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:a,unshift:c,finish:d,sort:l}}function Ug(){let n=new WeakMap;function e(i,s){const r=n.get(i);let o;return r===void 0?(o=new Wc,n.set(i,[o])):s>=r.length?(o=new Wc,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function Ng(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new M,color:new Je};break;case"SpotLight":t={position:new M,direction:new M,color:new Je,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new M,color:new Je,distance:0,decay:0};break;case"HemisphereLight":t={direction:new M,skyColor:new Je,groundColor:new Je};break;case"RectAreaLight":t={color:new Je,position:new M,halfWidth:new M,halfHeight:new M};break}return n[e.id]=t,t}}}function Og(){const n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q};break;case"SpotLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q};break;case"PointLight":t={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Q,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}let Fg=0;function Bg(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function zg(n,e){const t=new Ng,i=Og(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)s.probe.push(new M);const r=new M,o=new at,a=new at;function c(d,h){let u=0,f=0,g=0;for(let B=0;B<9;B++)s.probe[B].set(0,0,0);let _=0,m=0,p=0,y=0,x=0,v=0,E=0,b=0,T=0,L=0,S=0;d.sort(Bg);const A=h===!0?Math.PI:1;for(let B=0,G=d.length;B<G;B++){const C=d[B],N=C.color,z=C.intensity,K=C.distance,H=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)u+=N.r*z*A,f+=N.g*z*A,g+=N.b*z*A;else if(C.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(C.sh.coefficients[X],z);S++}else if(C.isDirectionalLight){const X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity*A),C.castShadow){const j=C.shadow,J=i.get(C);J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,s.directionalShadow[_]=J,s.directionalShadowMap[_]=H,s.directionalShadowMatrix[_]=C.shadow.matrix,v++}s.directional[_]=X,_++}else if(C.isSpotLight){const X=t.get(C);X.position.setFromMatrixPosition(C.matrixWorld),X.color.copy(N).multiplyScalar(z*A),X.distance=K,X.coneCos=Math.cos(C.angle),X.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),X.decay=C.decay,s.spot[p]=X;const j=C.shadow;if(C.map&&(s.spotLightMap[T]=C.map,T++,j.updateMatrices(C),C.castShadow&&L++),s.spotLightMatrix[p]=j.matrix,C.castShadow){const J=i.get(C);J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,s.spotShadow[p]=J,s.spotShadowMap[p]=H,b++}p++}else if(C.isRectAreaLight){const X=t.get(C);X.color.copy(N).multiplyScalar(z),X.halfWidth.set(C.width*.5,0,0),X.halfHeight.set(0,C.height*.5,0),s.rectArea[y]=X,y++}else if(C.isPointLight){const X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity*A),X.distance=C.distance,X.decay=C.decay,C.castShadow){const j=C.shadow,J=i.get(C);J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,J.shadowCameraNear=j.camera.near,J.shadowCameraFar=j.camera.far,s.pointShadow[m]=J,s.pointShadowMap[m]=H,s.pointShadowMatrix[m]=C.shadow.matrix,E++}s.point[m]=X,m++}else if(C.isHemisphereLight){const X=t.get(C);X.skyColor.copy(C.color).multiplyScalar(z*A),X.groundColor.copy(C.groundColor).multiplyScalar(z*A),s.hemi[x]=X,x++}}y>0&&(e.isWebGL2?n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=fe.LTC_FLOAT_1,s.rectAreaLTC2=fe.LTC_FLOAT_2):(s.rectAreaLTC1=fe.LTC_HALF_1,s.rectAreaLTC2=fe.LTC_HALF_2):n.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=fe.LTC_FLOAT_1,s.rectAreaLTC2=fe.LTC_FLOAT_2):n.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=fe.LTC_HALF_1,s.rectAreaLTC2=fe.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=u,s.ambient[1]=f,s.ambient[2]=g;const D=s.hash;(D.directionalLength!==_||D.pointLength!==m||D.spotLength!==p||D.rectAreaLength!==y||D.hemiLength!==x||D.numDirectionalShadows!==v||D.numPointShadows!==E||D.numSpotShadows!==b||D.numSpotMaps!==T||D.numLightProbes!==S)&&(s.directional.length=_,s.spot.length=p,s.rectArea.length=y,s.point.length=m,s.hemi.length=x,s.directionalShadow.length=v,s.directionalShadowMap.length=v,s.pointShadow.length=E,s.pointShadowMap.length=E,s.spotShadow.length=b,s.spotShadowMap.length=b,s.directionalShadowMatrix.length=v,s.pointShadowMatrix.length=E,s.spotLightMatrix.length=b+T-L,s.spotLightMap.length=T,s.numSpotLightShadowsWithMaps=L,s.numLightProbes=S,D.directionalLength=_,D.pointLength=m,D.spotLength=p,D.rectAreaLength=y,D.hemiLength=x,D.numDirectionalShadows=v,D.numPointShadows=E,D.numSpotShadows=b,D.numSpotMaps=T,D.numLightProbes=S,s.version=Fg++)}function l(d,h){let u=0,f=0,g=0,_=0,m=0;const p=h.matrixWorldInverse;for(let y=0,x=d.length;y<x;y++){const v=d[y];if(v.isDirectionalLight){const E=s.directional[u];E.direction.setFromMatrixPosition(v.matrixWorld),r.setFromMatrixPosition(v.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),u++}else if(v.isSpotLight){const E=s.spot[g];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(v.matrixWorld),r.setFromMatrixPosition(v.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),g++}else if(v.isRectAreaLight){const E=s.rectArea[_];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(p),a.identity(),o.copy(v.matrixWorld),o.premultiply(p),a.extractRotation(o),E.halfWidth.set(v.width*.5,0,0),E.halfHeight.set(0,v.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),_++}else if(v.isPointLight){const E=s.point[f];E.position.setFromMatrixPosition(v.matrixWorld),E.position.applyMatrix4(p),f++}else if(v.isHemisphereLight){const E=s.hemi[m];E.direction.setFromMatrixPosition(v.matrixWorld),E.direction.transformDirection(p),m++}}}return{setup:c,setupView:l,state:s}}function kc(n,e){const t=new zg(n,e),i=[],s=[];function r(){i.length=0,s.length=0}function o(h){i.push(h)}function a(h){s.push(h)}function c(h){t.setup(i,h)}function l(h){t.setupView(i,h)}return{init:r,state:{lightsArray:i,shadowsArray:s,lights:t},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function Hg(n,e){let t=new WeakMap;function i(r,o=0){const a=t.get(r);let c;return a===void 0?(c=new kc(n,e),t.set(r,[c])):o>=a.length?(c=new kc(n,e),a.push(c)):c=a[o],c}function s(){t=new WeakMap}return{get:i,dispose:s}}class Gg extends es{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class Vg extends es{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const Wg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,kg=`uniform sampler2D shadow_pass;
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
}`;function Xg(n,e,t){let i=new ia;const s=new Q,r=new Q,o=new ut,a=new Gg({depthPacking:Eu}),c=new Vg,l={},d=t.maxTextureSize,h={[Zn]:qt,[qt]:Zn,[Mt]:Mt},u=new Kn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Q},radius:{value:4}},vertexShader:Wg,fragmentShader:kg}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new Ot;g.setAttribute("position",new _n(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new pe(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Hl;let p=this.type;this.render=function(b,T,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;const S=n.getRenderTarget(),A=n.getActiveCubeFace(),D=n.getActiveMipmapLevel(),B=n.state;B.setBlending(kn),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const G=p!==Rn&&this.type===Rn,C=p===Rn&&this.type!==Rn;for(let N=0,z=b.length;N<z;N++){const K=b[N],H=K.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const X=H.getFrameExtents();if(s.multiply(X),r.copy(H.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/X.x),s.x=r.x*X.x,H.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/X.y),s.y=r.y*X.y,H.mapSize.y=r.y)),H.map===null||G===!0||C===!0){const J=this.type!==Rn?{minFilter:Xt,magFilter:Xt}:{};H.map!==null&&H.map.dispose(),H.map=new fi(s.x,s.y,J),H.map.texture.name=K.name+".shadowMap",H.camera.updateProjectionMatrix()}n.setRenderTarget(H.map),n.clear();const j=H.getViewportCount();for(let J=0;J<j;J++){const le=H.getViewport(J);o.set(r.x*le.x,r.y*le.y,r.x*le.z,r.y*le.w),B.viewport(o),H.updateMatrices(K,J),i=H.getFrustum(),v(T,L,H.camera,K,this.type)}H.isPointLightShadow!==!0&&this.type===Rn&&y(H,L),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(S,A,D)};function y(b,T){const L=e.update(_);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new fi(s.x,s.y)),u.uniforms.shadow_pass.value=b.map.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,n.setRenderTarget(b.mapPass),n.clear(),n.renderBufferDirect(T,null,L,u,_,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,n.setRenderTarget(b.map),n.clear(),n.renderBufferDirect(T,null,L,f,_,null)}function x(b,T,L,S){let A=null;const D=L.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(D!==void 0)A=D;else if(A=L.isPointLight===!0?c:a,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const B=A.uuid,G=T.uuid;let C=l[B];C===void 0&&(C={},l[B]=C);let N=C[G];N===void 0&&(N=A.clone(),C[G]=N,T.addEventListener("dispose",E)),A=N}if(A.visible=T.visible,A.wireframe=T.wireframe,S===Rn?A.side=T.shadowSide!==null?T.shadowSide:T.side:A.side=T.shadowSide!==null?T.shadowSide:h[T.side],A.alphaMap=T.alphaMap,A.alphaTest=T.alphaTest,A.map=T.map,A.clipShadows=T.clipShadows,A.clippingPlanes=T.clippingPlanes,A.clipIntersection=T.clipIntersection,A.displacementMap=T.displacementMap,A.displacementScale=T.displacementScale,A.displacementBias=T.displacementBias,A.wireframeLinewidth=T.wireframeLinewidth,A.linewidth=T.linewidth,L.isPointLight===!0&&A.isMeshDistanceMaterial===!0){const B=n.properties.get(A);B.light=L}return A}function v(b,T,L,S,A){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&A===Rn)&&(!b.frustumCulled||i.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,b.matrixWorld);const G=e.update(b),C=b.material;if(Array.isArray(C)){const N=G.groups;for(let z=0,K=N.length;z<K;z++){const H=N[z],X=C[H.materialIndex];if(X&&X.visible){const j=x(b,X,S,A);b.onBeforeShadow(n,b,T,L,G,j,H),n.renderBufferDirect(L,null,G,j,b,H),b.onAfterShadow(n,b,T,L,G,j,H)}}}else if(C.visible){const N=x(b,C,S,A);b.onBeforeShadow(n,b,T,L,G,N,null),n.renderBufferDirect(L,null,G,N,b,null),b.onAfterShadow(n,b,T,L,G,N,null)}}const B=b.children;for(let G=0,C=B.length;G<C;G++)v(B[G],T,L,S,A)}function E(b){b.target.removeEventListener("dispose",E);for(const L in l){const S=l[L],A=b.target.uuid;A in S&&(S[A].dispose(),delete S[A])}}}function qg(n,e,t){const i=t.isWebGL2;function s(){let U=!1;const _e=new ut;let xe=null;const Ne=new ut(0,0,0,0);return{setMask:function(De){xe!==De&&!U&&(n.colorMask(De,De,De,De),xe=De)},setLocked:function(De){U=De},setClear:function(De,ct,lt,Rt,Gt){Gt===!0&&(De*=Rt,ct*=Rt,lt*=Rt),_e.set(De,ct,lt,Rt),Ne.equals(_e)===!1&&(n.clearColor(De,ct,lt,Rt),Ne.copy(_e))},reset:function(){U=!1,xe=null,Ne.set(-1,0,0,0)}}}function r(){let U=!1,_e=null,xe=null,Ne=null;return{setTest:function(De){De?Te(n.DEPTH_TEST):ve(n.DEPTH_TEST)},setMask:function(De){_e!==De&&!U&&(n.depthMask(De),_e=De)},setFunc:function(De){if(xe!==De){switch(De){case eu:n.depthFunc(n.NEVER);break;case tu:n.depthFunc(n.ALWAYS);break;case nu:n.depthFunc(n.LESS);break;case cr:n.depthFunc(n.LEQUAL);break;case iu:n.depthFunc(n.EQUAL);break;case su:n.depthFunc(n.GEQUAL);break;case ru:n.depthFunc(n.GREATER);break;case ou:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}xe=De}},setLocked:function(De){U=De},setClear:function(De){Ne!==De&&(n.clearDepth(De),Ne=De)},reset:function(){U=!1,_e=null,xe=null,Ne=null}}}function o(){let U=!1,_e=null,xe=null,Ne=null,De=null,ct=null,lt=null,Rt=null,Gt=null;return{setTest:function(ht){U||(ht?Te(n.STENCIL_TEST):ve(n.STENCIL_TEST))},setMask:function(ht){_e!==ht&&!U&&(n.stencilMask(ht),_e=ht)},setFunc:function(ht,Vt,xn){(xe!==ht||Ne!==Vt||De!==xn)&&(n.stencilFunc(ht,Vt,xn),xe=ht,Ne=Vt,De=xn)},setOp:function(ht,Vt,xn){(ct!==ht||lt!==Vt||Rt!==xn)&&(n.stencilOp(ht,Vt,xn),ct=ht,lt=Vt,Rt=xn)},setLocked:function(ht){U=ht},setClear:function(ht){Gt!==ht&&(n.clearStencil(ht),Gt=ht)},reset:function(){U=!1,_e=null,xe=null,Ne=null,De=null,ct=null,lt=null,Rt=null,Gt=null}}}const a=new s,c=new r,l=new o,d=new WeakMap,h=new WeakMap;let u={},f={},g=new WeakMap,_=[],m=null,p=!1,y=null,x=null,v=null,E=null,b=null,T=null,L=null,S=new Je(0,0,0),A=0,D=!1,B=null,G=null,C=null,N=null,z=null;const K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,X=0;const j=n.getParameter(n.VERSION);j.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(j)[1]),H=X>=1):j.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),H=X>=2);let J=null,le={};const q=n.getParameter(n.SCISSOR_BOX),ee=n.getParameter(n.VIEWPORT),me=new ut().fromArray(q),we=new ut().fromArray(ee);function se(U,_e,xe,Ne){const De=new Uint8Array(4),ct=n.createTexture();n.bindTexture(U,ct),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let lt=0;lt<xe;lt++)i&&(U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY)?n.texImage3D(_e,0,n.RGBA,1,1,Ne,0,n.RGBA,n.UNSIGNED_BYTE,De):n.texImage2D(_e+lt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,De);return ct}const de={};de[n.TEXTURE_2D]=se(n.TEXTURE_2D,n.TEXTURE_2D,1),de[n.TEXTURE_CUBE_MAP]=se(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),i&&(de[n.TEXTURE_2D_ARRAY]=se(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),de[n.TEXTURE_3D]=se(n.TEXTURE_3D,n.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Te(n.DEPTH_TEST),c.setFunc(cr),he(!1),R(Ea),Te(n.CULL_FACE),Z(kn);function Te(U){u[U]!==!0&&(n.enable(U),u[U]=!0)}function ve(U){u[U]!==!1&&(n.disable(U),u[U]=!1)}function Me(U,_e){return f[U]!==_e?(n.bindFramebuffer(U,_e),f[U]=_e,i&&(U===n.DRAW_FRAMEBUFFER&&(f[n.FRAMEBUFFER]=_e),U===n.FRAMEBUFFER&&(f[n.DRAW_FRAMEBUFFER]=_e)),!0):!1}function I(U,_e){let xe=_,Ne=!1;if(U)if(xe=g.get(_e),xe===void 0&&(xe=[],g.set(_e,xe)),U.isWebGLMultipleRenderTargets){const De=U.texture;if(xe.length!==De.length||xe[0]!==n.COLOR_ATTACHMENT0){for(let ct=0,lt=De.length;ct<lt;ct++)xe[ct]=n.COLOR_ATTACHMENT0+ct;xe.length=De.length,Ne=!0}}else xe[0]!==n.COLOR_ATTACHMENT0&&(xe[0]=n.COLOR_ATTACHMENT0,Ne=!0);else xe[0]!==n.BACK&&(xe[0]=n.BACK,Ne=!0);Ne&&(t.isWebGL2?n.drawBuffers(xe):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(xe))}function oe(U){return m!==U?(n.useProgram(U),m=U,!0):!1}const $={[oi]:n.FUNC_ADD,[zd]:n.FUNC_SUBTRACT,[Hd]:n.FUNC_REVERSE_SUBTRACT};if(i)$[Pa]=n.MIN,$[Ca]=n.MAX;else{const U=e.get("EXT_blend_minmax");U!==null&&($[Pa]=U.MIN_EXT,$[Ca]=U.MAX_EXT)}const ce={[Gd]:n.ZERO,[Vd]:n.ONE,[Wd]:n.SRC_COLOR,[Co]:n.SRC_ALPHA,[Kd]:n.SRC_ALPHA_SATURATE,[Yd]:n.DST_COLOR,[Xd]:n.DST_ALPHA,[kd]:n.ONE_MINUS_SRC_COLOR,[Lo]:n.ONE_MINUS_SRC_ALPHA,[Zd]:n.ONE_MINUS_DST_COLOR,[qd]:n.ONE_MINUS_DST_ALPHA,[$d]:n.CONSTANT_COLOR,[jd]:n.ONE_MINUS_CONSTANT_COLOR,[Jd]:n.CONSTANT_ALPHA,[Qd]:n.ONE_MINUS_CONSTANT_ALPHA};function Z(U,_e,xe,Ne,De,ct,lt,Rt,Gt,ht){if(U===kn){p===!0&&(ve(n.BLEND),p=!1);return}if(p===!1&&(Te(n.BLEND),p=!0),U!==Bd){if(U!==y||ht!==D){if((x!==oi||b!==oi)&&(n.blendEquation(n.FUNC_ADD),x=oi,b=oi),ht)switch(U){case qi:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ta:n.blendFunc(n.ONE,n.ONE);break;case Aa:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ra:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case qi:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Ta:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Aa:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Ra:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}v=null,E=null,T=null,L=null,S.set(0,0,0),A=0,y=U,D=ht}return}De=De||_e,ct=ct||xe,lt=lt||Ne,(_e!==x||De!==b)&&(n.blendEquationSeparate($[_e],$[De]),x=_e,b=De),(xe!==v||Ne!==E||ct!==T||lt!==L)&&(n.blendFuncSeparate(ce[xe],ce[Ne],ce[ct],ce[lt]),v=xe,E=Ne,T=ct,L=lt),(Rt.equals(S)===!1||Gt!==A)&&(n.blendColor(Rt.r,Rt.g,Rt.b,Gt),S.copy(Rt),A=Gt),y=U,D=!1}function Ae(U,_e){U.side===Mt?ve(n.CULL_FACE):Te(n.CULL_FACE);let xe=U.side===qt;_e&&(xe=!xe),he(xe),U.blending===qi&&U.transparent===!1?Z(kn):Z(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),c.setFunc(U.depthFunc),c.setTest(U.depthTest),c.setMask(U.depthWrite),a.setMask(U.colorWrite);const Ne=U.stencilWrite;l.setTest(Ne),Ne&&(l.setMask(U.stencilWriteMask),l.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),l.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),O(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Te(n.SAMPLE_ALPHA_TO_COVERAGE):ve(n.SAMPLE_ALPHA_TO_COVERAGE)}function he(U){B!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),B=U)}function R(U){U!==Nd?(Te(n.CULL_FACE),U!==G&&(U===Ea?n.cullFace(n.BACK):U===Od?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):ve(n.CULL_FACE),G=U}function w(U){U!==C&&(H&&n.lineWidth(U),C=U)}function O(U,_e,xe){U?(Te(n.POLYGON_OFFSET_FILL),(N!==_e||z!==xe)&&(n.polygonOffset(_e,xe),N=_e,z=xe)):ve(n.POLYGON_OFFSET_FILL)}function ne(U){U?Te(n.SCISSOR_TEST):ve(n.SCISSOR_TEST)}function te(U){U===void 0&&(U=n.TEXTURE0+K-1),J!==U&&(n.activeTexture(U),J=U)}function ie(U,_e,xe){xe===void 0&&(J===null?xe=n.TEXTURE0+K-1:xe=J);let Ne=le[xe];Ne===void 0&&(Ne={type:void 0,texture:void 0},le[xe]=Ne),(Ne.type!==U||Ne.texture!==_e)&&(J!==xe&&(n.activeTexture(xe),J=xe),n.bindTexture(U,_e||de[U]),Ne.type=U,Ne.texture=_e)}function Re(){const U=le[J];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function ge(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function be(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ie(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ge(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function re(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function et(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $e(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Be(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ce(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ee(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function We(U){me.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),me.copy(U))}function it(U){we.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),we.copy(U))}function gt(U,_e){let xe=h.get(_e);xe===void 0&&(xe=new WeakMap,h.set(_e,xe));let Ne=xe.get(U);Ne===void 0&&(Ne=n.getUniformBlockIndex(_e,U.name),xe.set(U,Ne))}function qe(U,_e){const Ne=h.get(_e).get(U);d.get(_e)!==Ne&&(n.uniformBlockBinding(_e,Ne,U.__bindingPointIndex),d.set(_e,Ne))}function ue(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),i===!0&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null)),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),u={},J=null,le={},f={},g=new WeakMap,_=[],m=null,p=!1,y=null,x=null,v=null,E=null,b=null,T=null,L=null,S=new Je(0,0,0),A=0,D=!1,B=null,G=null,C=null,N=null,z=null,me.set(0,0,n.canvas.width,n.canvas.height),we.set(0,0,n.canvas.width,n.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:Te,disable:ve,bindFramebuffer:Me,drawBuffers:I,useProgram:oe,setBlending:Z,setMaterial:Ae,setFlipSided:he,setCullFace:R,setLineWidth:w,setPolygonOffset:O,setScissorTest:ne,activeTexture:te,bindTexture:ie,unbindTexture:Re,compressedTexImage2D:ge,compressedTexImage3D:be,texImage2D:Ce,texImage3D:Ee,updateUBOMapping:gt,uniformBlockBinding:qe,texStorage2D:$e,texStorage3D:Be,texSubImage2D:Ie,texSubImage3D:Ge,compressedTexSubImage2D:re,compressedTexSubImage3D:et,scissor:We,viewport:it,reset:ue}}function Yg(n,e,t,i,s,r,o){const a=s.isWebGL2,c=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new WeakMap;let h;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,w){return f?new OffscreenCanvas(R,w):pr("canvas")}function _(R,w,O,ne){let te=1;if((R.width>ne||R.height>ne)&&(te=ne/Math.max(R.width,R.height)),te<1||w===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){const ie=w?fr:Math.floor,Re=ie(te*R.width),ge=ie(te*R.height);h===void 0&&(h=g(Re,ge));const be=O?g(Re,ge):h;return be.width=Re,be.height=ge,be.getContext("2d").drawImage(R,0,0,Re,ge),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+Re+"x"+ge+")."),be}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function m(R){return Fo(R.width)&&Fo(R.height)}function p(R){return a?!1:R.wrapS!==pn||R.wrapT!==pn||R.minFilter!==Xt&&R.minFilter!==sn}function y(R,w){return R.generateMipmaps&&w&&R.minFilter!==Xt&&R.minFilter!==sn}function x(R){n.generateMipmap(R)}function v(R,w,O,ne,te=!1){if(a===!1)return w;if(R!==null){if(n[R]!==void 0)return n[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let ie=w;if(w===n.RED&&(O===n.FLOAT&&(ie=n.R32F),O===n.HALF_FLOAT&&(ie=n.R16F),O===n.UNSIGNED_BYTE&&(ie=n.R8)),w===n.RED_INTEGER&&(O===n.UNSIGNED_BYTE&&(ie=n.R8UI),O===n.UNSIGNED_SHORT&&(ie=n.R16UI),O===n.UNSIGNED_INT&&(ie=n.R32UI),O===n.BYTE&&(ie=n.R8I),O===n.SHORT&&(ie=n.R16I),O===n.INT&&(ie=n.R32I)),w===n.RG&&(O===n.FLOAT&&(ie=n.RG32F),O===n.HALF_FLOAT&&(ie=n.RG16F),O===n.UNSIGNED_BYTE&&(ie=n.RG8)),w===n.RGBA){const Re=te?lr:ot.getTransfer(ne);O===n.FLOAT&&(ie=n.RGBA32F),O===n.HALF_FLOAT&&(ie=n.RGBA16F),O===n.UNSIGNED_BYTE&&(ie=Re===dt?n.SRGB8_ALPHA8:n.RGBA8),O===n.UNSIGNED_SHORT_4_4_4_4&&(ie=n.RGBA4),O===n.UNSIGNED_SHORT_5_5_5_1&&(ie=n.RGB5_A1)}return(ie===n.R16F||ie===n.R32F||ie===n.RG16F||ie===n.RG32F||ie===n.RGBA16F||ie===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ie}function E(R,w,O){return y(R,O)===!0||R.isFramebufferTexture&&R.minFilter!==Xt&&R.minFilter!==sn?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function b(R){return R===Xt||R===La||R===Or?n.NEAREST:n.LINEAR}function T(R){const w=R.target;w.removeEventListener("dispose",T),S(w),w.isVideoTexture&&d.delete(w)}function L(R){const w=R.target;w.removeEventListener("dispose",L),D(w)}function S(R){const w=i.get(R);if(w.__webglInit===void 0)return;const O=R.source,ne=u.get(O);if(ne){const te=ne[w.__cacheKey];te.usedTimes--,te.usedTimes===0&&A(R),Object.keys(ne).length===0&&u.delete(O)}i.remove(R)}function A(R){const w=i.get(R);n.deleteTexture(w.__webglTexture);const O=R.source,ne=u.get(O);delete ne[w.__cacheKey],o.memory.textures--}function D(R){const w=R.texture,O=i.get(R),ne=i.get(w);if(ne.__webglTexture!==void 0&&(n.deleteTexture(ne.__webglTexture),o.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(O.__webglFramebuffer[te]))for(let ie=0;ie<O.__webglFramebuffer[te].length;ie++)n.deleteFramebuffer(O.__webglFramebuffer[te][ie]);else n.deleteFramebuffer(O.__webglFramebuffer[te]);O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer[te])}else{if(Array.isArray(O.__webglFramebuffer))for(let te=0;te<O.__webglFramebuffer.length;te++)n.deleteFramebuffer(O.__webglFramebuffer[te]);else n.deleteFramebuffer(O.__webglFramebuffer);if(O.__webglDepthbuffer&&n.deleteRenderbuffer(O.__webglDepthbuffer),O.__webglMultisampledFramebuffer&&n.deleteFramebuffer(O.__webglMultisampledFramebuffer),O.__webglColorRenderbuffer)for(let te=0;te<O.__webglColorRenderbuffer.length;te++)O.__webglColorRenderbuffer[te]&&n.deleteRenderbuffer(O.__webglColorRenderbuffer[te]);O.__webglDepthRenderbuffer&&n.deleteRenderbuffer(O.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let te=0,ie=w.length;te<ie;te++){const Re=i.get(w[te]);Re.__webglTexture&&(n.deleteTexture(Re.__webglTexture),o.memory.textures--),i.remove(w[te])}i.remove(w),i.remove(R)}let B=0;function G(){B=0}function C(){const R=B;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),B+=1,R}function N(R){const w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function z(R,w){const O=i.get(R);if(R.isVideoTexture&&Ae(R),R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){const ne=R.image;if(ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{me(O,R,w);return}}t.bindTexture(n.TEXTURE_2D,O.__webglTexture,n.TEXTURE0+w)}function K(R,w){const O=i.get(R);if(R.version>0&&O.__version!==R.version){me(O,R,w);return}t.bindTexture(n.TEXTURE_2D_ARRAY,O.__webglTexture,n.TEXTURE0+w)}function H(R,w){const O=i.get(R);if(R.version>0&&O.__version!==R.version){me(O,R,w);return}t.bindTexture(n.TEXTURE_3D,O.__webglTexture,n.TEXTURE0+w)}function X(R,w){const O=i.get(R);if(R.version>0&&O.__version!==R.version){we(O,R,w);return}t.bindTexture(n.TEXTURE_CUBE_MAP,O.__webglTexture,n.TEXTURE0+w)}const j={[Uo]:n.REPEAT,[pn]:n.CLAMP_TO_EDGE,[No]:n.MIRRORED_REPEAT},J={[Xt]:n.NEAREST,[La]:n.NEAREST_MIPMAP_NEAREST,[Or]:n.NEAREST_MIPMAP_LINEAR,[sn]:n.LINEAR,[mu]:n.LINEAR_MIPMAP_NEAREST,[_s]:n.LINEAR_MIPMAP_LINEAR},le={[Au]:n.NEVER,[Du]:n.ALWAYS,[Ru]:n.LESS,[Jl]:n.LEQUAL,[Pu]:n.EQUAL,[Iu]:n.GEQUAL,[Cu]:n.GREATER,[Lu]:n.NOTEQUAL};function q(R,w,O){if(O?(n.texParameteri(R,n.TEXTURE_WRAP_S,j[w.wrapS]),n.texParameteri(R,n.TEXTURE_WRAP_T,j[w.wrapT]),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,j[w.wrapR]),n.texParameteri(R,n.TEXTURE_MAG_FILTER,J[w.magFilter]),n.texParameteri(R,n.TEXTURE_MIN_FILTER,J[w.minFilter])):(n.texParameteri(R,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(R,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),(R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY)&&n.texParameteri(R,n.TEXTURE_WRAP_R,n.CLAMP_TO_EDGE),(w.wrapS!==pn||w.wrapT!==pn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),n.texParameteri(R,n.TEXTURE_MAG_FILTER,b(w.magFilter)),n.texParameteri(R,n.TEXTURE_MIN_FILTER,b(w.minFilter)),w.minFilter!==Xt&&w.minFilter!==sn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(n.texParameteri(R,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(R,n.TEXTURE_COMPARE_FUNC,le[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){const ne=e.get("EXT_texture_filter_anisotropic");if(w.magFilter===Xt||w.minFilter!==Or&&w.minFilter!==_s||w.type===Wn&&e.has("OES_texture_float_linear")===!1||a===!1&&w.type===xs&&e.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||i.get(w).__currentAnisotropy)&&(n.texParameterf(R,ne.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),i.get(w).__currentAnisotropy=w.anisotropy)}}function ee(R,w){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",T));const ne=w.source;let te=u.get(ne);te===void 0&&(te={},u.set(ne,te));const ie=N(w);if(ie!==R.__cacheKey){te[ie]===void 0&&(te[ie]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,O=!0),te[ie].usedTimes++;const Re=te[R.__cacheKey];Re!==void 0&&(te[R.__cacheKey].usedTimes--,Re.usedTimes===0&&A(w)),R.__cacheKey=ie,R.__webglTexture=te[ie].texture}return O}function me(R,w,O){let ne=n.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(ne=n.TEXTURE_2D_ARRAY),w.isData3DTexture&&(ne=n.TEXTURE_3D);const te=ee(R,w),ie=w.source;t.bindTexture(ne,R.__webglTexture,n.TEXTURE0+O);const Re=i.get(ie);if(ie.version!==Re.__version||te===!0){t.activeTexture(n.TEXTURE0+O);const ge=ot.getPrimaries(ot.workingColorSpace),be=w.colorSpace===on?null:ot.getPrimaries(w.colorSpace),Ie=w.colorSpace===on||ge===be?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ie);const Ge=p(w)&&m(w.image)===!1;let re=_(w.image,Ge,!1,s.maxTextureSize);re=he(w,re);const et=m(re)||a,$e=r.convert(w.format,w.colorSpace);let Be=r.convert(w.type),Ce=v(w.internalFormat,$e,Be,w.colorSpace,w.isVideoTexture);q(ne,w,et);let Ee;const We=w.mipmaps,it=a&&w.isVideoTexture!==!0&&Ce!==Kl,gt=Re.__version===void 0||te===!0,qe=E(w,re,et);if(w.isDepthTexture)Ce=n.DEPTH_COMPONENT,a?w.type===Wn?Ce=n.DEPTH_COMPONENT32F:w.type===Vn?Ce=n.DEPTH_COMPONENT24:w.type===ci?Ce=n.DEPTH24_STENCIL8:Ce=n.DEPTH_COMPONENT16:w.type===Wn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===li&&Ce===n.DEPTH_COMPONENT&&w.type!==Qo&&w.type!==Vn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=Vn,Be=r.convert(w.type)),w.format===$i&&Ce===n.DEPTH_COMPONENT&&(Ce=n.DEPTH_STENCIL,w.type!==ci&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=ci,Be=r.convert(w.type))),gt&&(it?t.texStorage2D(n.TEXTURE_2D,1,Ce,re.width,re.height):t.texImage2D(n.TEXTURE_2D,0,Ce,re.width,re.height,0,$e,Be,null));else if(w.isDataTexture)if(We.length>0&&et){it&&gt&&t.texStorage2D(n.TEXTURE_2D,qe,Ce,We[0].width,We[0].height);for(let ue=0,U=We.length;ue<U;ue++)Ee=We[ue],it?t.texSubImage2D(n.TEXTURE_2D,ue,0,0,Ee.width,Ee.height,$e,Be,Ee.data):t.texImage2D(n.TEXTURE_2D,ue,Ce,Ee.width,Ee.height,0,$e,Be,Ee.data);w.generateMipmaps=!1}else it?(gt&&t.texStorage2D(n.TEXTURE_2D,qe,Ce,re.width,re.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,re.width,re.height,$e,Be,re.data)):t.texImage2D(n.TEXTURE_2D,0,Ce,re.width,re.height,0,$e,Be,re.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){it&&gt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ce,We[0].width,We[0].height,re.depth);for(let ue=0,U=We.length;ue<U;ue++)Ee=We[ue],w.format!==mn?$e!==null?it?t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ue,0,0,0,Ee.width,Ee.height,re.depth,$e,Ee.data,0,0):t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ue,Ce,Ee.width,Ee.height,re.depth,0,Ee.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?t.texSubImage3D(n.TEXTURE_2D_ARRAY,ue,0,0,0,Ee.width,Ee.height,re.depth,$e,Be,Ee.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ue,Ce,Ee.width,Ee.height,re.depth,0,$e,Be,Ee.data)}else{it&&gt&&t.texStorage2D(n.TEXTURE_2D,qe,Ce,We[0].width,We[0].height);for(let ue=0,U=We.length;ue<U;ue++)Ee=We[ue],w.format!==mn?$e!==null?it?t.compressedTexSubImage2D(n.TEXTURE_2D,ue,0,0,Ee.width,Ee.height,$e,Ee.data):t.compressedTexImage2D(n.TEXTURE_2D,ue,Ce,Ee.width,Ee.height,0,Ee.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?t.texSubImage2D(n.TEXTURE_2D,ue,0,0,Ee.width,Ee.height,$e,Be,Ee.data):t.texImage2D(n.TEXTURE_2D,ue,Ce,Ee.width,Ee.height,0,$e,Be,Ee.data)}else if(w.isDataArrayTexture)it?(gt&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ce,re.width,re.height,re.depth),t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,$e,Be,re.data)):t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ce,re.width,re.height,re.depth,0,$e,Be,re.data);else if(w.isData3DTexture)it?(gt&&t.texStorage3D(n.TEXTURE_3D,qe,Ce,re.width,re.height,re.depth),t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,$e,Be,re.data)):t.texImage3D(n.TEXTURE_3D,0,Ce,re.width,re.height,re.depth,0,$e,Be,re.data);else if(w.isFramebufferTexture){if(gt)if(it)t.texStorage2D(n.TEXTURE_2D,qe,Ce,re.width,re.height);else{let ue=re.width,U=re.height;for(let _e=0;_e<qe;_e++)t.texImage2D(n.TEXTURE_2D,_e,Ce,ue,U,0,$e,Be,null),ue>>=1,U>>=1}}else if(We.length>0&&et){it&&gt&&t.texStorage2D(n.TEXTURE_2D,qe,Ce,We[0].width,We[0].height);for(let ue=0,U=We.length;ue<U;ue++)Ee=We[ue],it?t.texSubImage2D(n.TEXTURE_2D,ue,0,0,$e,Be,Ee):t.texImage2D(n.TEXTURE_2D,ue,Ce,$e,Be,Ee);w.generateMipmaps=!1}else it?(gt&&t.texStorage2D(n.TEXTURE_2D,qe,Ce,re.width,re.height),t.texSubImage2D(n.TEXTURE_2D,0,0,0,$e,Be,re)):t.texImage2D(n.TEXTURE_2D,0,Ce,$e,Be,re);y(w,et)&&x(ne),Re.__version=ie.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function we(R,w,O){if(w.image.length!==6)return;const ne=ee(R,w),te=w.source;t.bindTexture(n.TEXTURE_CUBE_MAP,R.__webglTexture,n.TEXTURE0+O);const ie=i.get(te);if(te.version!==ie.__version||ne===!0){t.activeTexture(n.TEXTURE0+O);const Re=ot.getPrimaries(ot.workingColorSpace),ge=w.colorSpace===on?null:ot.getPrimaries(w.colorSpace),be=w.colorSpace===on||Re===ge?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,w.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,w.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,be);const Ie=w.isCompressedTexture||w.image[0].isCompressedTexture,Ge=w.image[0]&&w.image[0].isDataTexture,re=[];for(let ue=0;ue<6;ue++)!Ie&&!Ge?re[ue]=_(w.image[ue],!1,!0,s.maxCubemapSize):re[ue]=Ge?w.image[ue].image:w.image[ue],re[ue]=he(w,re[ue]);const et=re[0],$e=m(et)||a,Be=r.convert(w.format,w.colorSpace),Ce=r.convert(w.type),Ee=v(w.internalFormat,Be,Ce,w.colorSpace),We=a&&w.isVideoTexture!==!0,it=ie.__version===void 0||ne===!0;let gt=E(w,et,$e);q(n.TEXTURE_CUBE_MAP,w,$e);let qe;if(Ie){We&&it&&t.texStorage2D(n.TEXTURE_CUBE_MAP,gt,Ee,et.width,et.height);for(let ue=0;ue<6;ue++){qe=re[ue].mipmaps;for(let U=0;U<qe.length;U++){const _e=qe[U];w.format!==mn?Be!==null?We?t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U,0,0,_e.width,_e.height,Be,_e.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U,Ee,_e.width,_e.height,0,_e.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):We?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U,0,0,_e.width,_e.height,Be,Ce,_e.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U,Ee,_e.width,_e.height,0,Be,Ce,_e.data)}}}else{qe=w.mipmaps,We&&it&&(qe.length>0&&gt++,t.texStorage2D(n.TEXTURE_CUBE_MAP,gt,Ee,re[0].width,re[0].height));for(let ue=0;ue<6;ue++)if(Ge){We?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,0,0,re[ue].width,re[ue].height,Be,Ce,re[ue].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,Ee,re[ue].width,re[ue].height,0,Be,Ce,re[ue].data);for(let U=0;U<qe.length;U++){const xe=qe[U].image[ue].image;We?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U+1,0,0,xe.width,xe.height,Be,Ce,xe.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U+1,Ee,xe.width,xe.height,0,Be,Ce,xe.data)}}else{We?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,0,0,Be,Ce,re[ue]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0,Ee,Be,Ce,re[ue]);for(let U=0;U<qe.length;U++){const _e=qe[U];We?t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U+1,0,0,Be,Ce,_e.image[ue]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ue,U+1,Ee,Be,Ce,_e.image[ue])}}}y(w,$e)&&x(n.TEXTURE_CUBE_MAP),ie.__version=te.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function se(R,w,O,ne,te,ie){const Re=r.convert(O.format,O.colorSpace),ge=r.convert(O.type),be=v(O.internalFormat,Re,ge,O.colorSpace);if(!i.get(w).__hasExternalTextures){const Ge=Math.max(1,w.width>>ie),re=Math.max(1,w.height>>ie);te===n.TEXTURE_3D||te===n.TEXTURE_2D_ARRAY?t.texImage3D(te,ie,be,Ge,re,w.depth,0,Re,ge,null):t.texImage2D(te,ie,be,Ge,re,0,Re,ge,null)}t.bindFramebuffer(n.FRAMEBUFFER,R),Z(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ne,te,i.get(O).__webglTexture,0,ce(w)):(te===n.TEXTURE_2D||te>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ne,te,i.get(O).__webglTexture,ie),t.bindFramebuffer(n.FRAMEBUFFER,null)}function de(R,w,O){if(n.bindRenderbuffer(n.RENDERBUFFER,R),w.depthBuffer&&!w.stencilBuffer){let ne=a===!0?n.DEPTH_COMPONENT24:n.DEPTH_COMPONENT16;if(O||Z(w)){const te=w.depthTexture;te&&te.isDepthTexture&&(te.type===Wn?ne=n.DEPTH_COMPONENT32F:te.type===Vn&&(ne=n.DEPTH_COMPONENT24));const ie=ce(w);Z(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ie,ne,w.width,w.height):n.renderbufferStorageMultisample(n.RENDERBUFFER,ie,ne,w.width,w.height)}else n.renderbufferStorage(n.RENDERBUFFER,ne,w.width,w.height);n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,R)}else if(w.depthBuffer&&w.stencilBuffer){const ne=ce(w);O&&Z(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,ne,n.DEPTH24_STENCIL8,w.width,w.height):Z(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ne,n.DEPTH24_STENCIL8,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_STENCIL,w.width,w.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.RENDERBUFFER,R)}else{const ne=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let te=0;te<ne.length;te++){const ie=ne[te],Re=r.convert(ie.format,ie.colorSpace),ge=r.convert(ie.type),be=v(ie.internalFormat,Re,ge,ie.colorSpace),Ie=ce(w);O&&Z(w)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Ie,be,w.width,w.height):Z(w)?c.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Ie,be,w.width,w.height):n.renderbufferStorage(n.RENDERBUFFER,be,w.width,w.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Te(R,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(n.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!i.get(w.depthTexture).__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),z(w.depthTexture,0);const ne=i.get(w.depthTexture).__webglTexture,te=ce(w);if(w.depthTexture.format===li)Z(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0,te):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ne,0);else if(w.depthTexture.format===$i)Z(w)?c.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0,te):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ne,0);else throw new Error("Unknown depthTexture format")}function ve(R){const w=i.get(R),O=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!w.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Te(w.__webglFramebuffer,R)}else if(O){w.__webglDepthbuffer=[];for(let ne=0;ne<6;ne++)t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer[ne]),w.__webglDepthbuffer[ne]=n.createRenderbuffer(),de(w.__webglDepthbuffer[ne],R,!1)}else t.bindFramebuffer(n.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=n.createRenderbuffer(),de(w.__webglDepthbuffer,R,!1);t.bindFramebuffer(n.FRAMEBUFFER,null)}function Me(R,w,O){const ne=i.get(R);w!==void 0&&se(ne.__webglFramebuffer,R,R.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),O!==void 0&&ve(R)}function I(R){const w=R.texture,O=i.get(R),ne=i.get(w);R.addEventListener("dispose",L),R.isWebGLMultipleRenderTargets!==!0&&(ne.__webglTexture===void 0&&(ne.__webglTexture=n.createTexture()),ne.__version=w.version,o.memory.textures++);const te=R.isWebGLCubeRenderTarget===!0,ie=R.isWebGLMultipleRenderTargets===!0,Re=m(R)||a;if(te){O.__webglFramebuffer=[];for(let ge=0;ge<6;ge++)if(a&&w.mipmaps&&w.mipmaps.length>0){O.__webglFramebuffer[ge]=[];for(let be=0;be<w.mipmaps.length;be++)O.__webglFramebuffer[ge][be]=n.createFramebuffer()}else O.__webglFramebuffer[ge]=n.createFramebuffer()}else{if(a&&w.mipmaps&&w.mipmaps.length>0){O.__webglFramebuffer=[];for(let ge=0;ge<w.mipmaps.length;ge++)O.__webglFramebuffer[ge]=n.createFramebuffer()}else O.__webglFramebuffer=n.createFramebuffer();if(ie)if(s.drawBuffers){const ge=R.texture;for(let be=0,Ie=ge.length;be<Ie;be++){const Ge=i.get(ge[be]);Ge.__webglTexture===void 0&&(Ge.__webglTexture=n.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&R.samples>0&&Z(R)===!1){const ge=ie?w:[w];O.__webglMultisampledFramebuffer=n.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let be=0;be<ge.length;be++){const Ie=ge[be];O.__webglColorRenderbuffer[be]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,O.__webglColorRenderbuffer[be]);const Ge=r.convert(Ie.format,Ie.colorSpace),re=r.convert(Ie.type),et=v(Ie.internalFormat,Ge,re,Ie.colorSpace,R.isXRRenderTarget===!0),$e=ce(R);n.renderbufferStorageMultisample(n.RENDERBUFFER,$e,et,R.width,R.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+be,n.RENDERBUFFER,O.__webglColorRenderbuffer[be])}n.bindRenderbuffer(n.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=n.createRenderbuffer(),de(O.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(te){t.bindTexture(n.TEXTURE_CUBE_MAP,ne.__webglTexture),q(n.TEXTURE_CUBE_MAP,w,Re);for(let ge=0;ge<6;ge++)if(a&&w.mipmaps&&w.mipmaps.length>0)for(let be=0;be<w.mipmaps.length;be++)se(O.__webglFramebuffer[ge][be],R,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,be);else se(O.__webglFramebuffer[ge],R,w,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0);y(w,Re)&&x(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ie){const ge=R.texture;for(let be=0,Ie=ge.length;be<Ie;be++){const Ge=ge[be],re=i.get(Ge);t.bindTexture(n.TEXTURE_2D,re.__webglTexture),q(n.TEXTURE_2D,Ge,Re),se(O.__webglFramebuffer,R,Ge,n.COLOR_ATTACHMENT0+be,n.TEXTURE_2D,0),y(Ge,Re)&&x(n.TEXTURE_2D)}t.unbindTexture()}else{let ge=n.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(a?ge=R.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(ge,ne.__webglTexture),q(ge,w,Re),a&&w.mipmaps&&w.mipmaps.length>0)for(let be=0;be<w.mipmaps.length;be++)se(O.__webglFramebuffer[be],R,w,n.COLOR_ATTACHMENT0,ge,be);else se(O.__webglFramebuffer,R,w,n.COLOR_ATTACHMENT0,ge,0);y(w,Re)&&x(ge),t.unbindTexture()}R.depthBuffer&&ve(R)}function oe(R){const w=m(R)||a,O=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let ne=0,te=O.length;ne<te;ne++){const ie=O[ne];if(y(ie,w)){const Re=R.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:n.TEXTURE_2D,ge=i.get(ie).__webglTexture;t.bindTexture(Re,ge),x(Re),t.unbindTexture()}}}function $(R){if(a&&R.samples>0&&Z(R)===!1){const w=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],O=R.width,ne=R.height;let te=n.COLOR_BUFFER_BIT;const ie=[],Re=R.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=i.get(R),be=R.isWebGLMultipleRenderTargets===!0;if(be)for(let Ie=0;Ie<w.length;Ie++)t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ie,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ie,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,ge.__webglMultisampledFramebuffer),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let Ie=0;Ie<w.length;Ie++){ie.push(n.COLOR_ATTACHMENT0+Ie),R.depthBuffer&&ie.push(Re);const Ge=ge.__ignoreDepthValues!==void 0?ge.__ignoreDepthValues:!1;if(Ge===!1&&(R.depthBuffer&&(te|=n.DEPTH_BUFFER_BIT),R.stencilBuffer&&(te|=n.STENCIL_BUFFER_BIT)),be&&n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,ge.__webglColorRenderbuffer[Ie]),Ge===!0&&(n.invalidateFramebuffer(n.READ_FRAMEBUFFER,[Re]),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[Re])),be){const re=i.get(w[Ie]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,re,0)}n.blitFramebuffer(0,0,O,ne,0,0,O,ne,te,n.NEAREST),l&&n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ie)}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),be)for(let Ie=0;Ie<w.length;Ie++){t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ie,n.RENDERBUFFER,ge.__webglColorRenderbuffer[Ie]);const Ge=i.get(w[Ie]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,ge.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Ie,n.TEXTURE_2D,Ge,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,ge.__webglMultisampledFramebuffer)}}function ce(R){return Math.min(s.maxSamples,R.samples)}function Z(R){const w=i.get(R);return a&&R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Ae(R){const w=o.render.frame;d.get(R)!==w&&(d.set(R,w),R.update())}function he(R,w){const O=R.colorSpace,ne=R.format,te=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===Oo||O!==In&&O!==on&&(ot.getTransfer(O)===dt?a===!1?e.has("EXT_sRGB")===!0&&ne===mn?(R.format=Oo,R.minFilter=sn,R.generateMipmaps=!1):w=eh.sRGBToLinear(w):(ne!==mn||te!==qn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),w}this.allocateTextureUnit=C,this.resetTextureUnits=G,this.setTexture2D=z,this.setTexture2DArray=K,this.setTexture3D=H,this.setTextureCube=X,this.rebindTextures=Me,this.setupRenderTarget=I,this.updateRenderTargetMipmap=oe,this.updateMultisampleRenderTarget=$,this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=se,this.useMultisampledRTT=Z}function Zg(n,e,t){const i=t.isWebGL2;function s(r,o=on){let a;const c=ot.getTransfer(o);if(r===qn)return n.UNSIGNED_BYTE;if(r===kl)return n.UNSIGNED_SHORT_4_4_4_4;if(r===Xl)return n.UNSIGNED_SHORT_5_5_5_1;if(r===gu)return n.BYTE;if(r===_u)return n.SHORT;if(r===Qo)return n.UNSIGNED_SHORT;if(r===Wl)return n.INT;if(r===Vn)return n.UNSIGNED_INT;if(r===Wn)return n.FLOAT;if(r===xs)return i?n.HALF_FLOAT:(a=e.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===xu)return n.ALPHA;if(r===mn)return n.RGBA;if(r===vu)return n.LUMINANCE;if(r===Mu)return n.LUMINANCE_ALPHA;if(r===li)return n.DEPTH_COMPONENT;if(r===$i)return n.DEPTH_STENCIL;if(r===Oo)return a=e.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===yu)return n.RED;if(r===ql)return n.RED_INTEGER;if(r===Su)return n.RG;if(r===Yl)return n.RG_INTEGER;if(r===Zl)return n.RGBA_INTEGER;if(r===Fr||r===Br||r===zr||r===Hr)if(c===dt)if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===Fr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Br)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===zr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Hr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=e.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===Fr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Br)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===zr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Hr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Ia||r===Da||r===Ua||r===Na)if(a=e.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===Ia)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Da)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Ua)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Na)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Kl)return a=e.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Oa||r===Fa)if(a=e.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Oa)return c===dt?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Fa)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===Ba||r===za||r===Ha||r===Ga||r===Va||r===Wa||r===ka||r===Xa||r===qa||r===Ya||r===Za||r===Ka||r===$a||r===ja)if(a=e.get("WEBGL_compressed_texture_astc"),a!==null){if(r===Ba)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===za)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Ha)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Ga)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Va)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Wa)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===ka)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Xa)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===qa)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Ya)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Za)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Ka)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===$a)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===ja)return c===dt?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Gr||r===Ja||r===Qa)if(a=e.get("EXT_texture_compression_bptc"),a!==null){if(r===Gr)return c===dt?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Ja)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Qa)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===bu||r===ec||r===tc||r===nc)if(a=e.get("EXT_texture_compression_rgtc"),a!==null){if(r===Gr)return a.COMPRESSED_RED_RGTC1_EXT;if(r===ec)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===tc)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===nc)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===ci?i?n.UNSIGNED_INT_24_8:(a=e.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):n[r]!==void 0?n[r]:null}return{convert:s}}class Kg extends rn{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class ae extends Ut{constructor(){super(),this.isGroup=!0,this.type="Group"}}const $g={type:"move"};class ho{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ae,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ae,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new M,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new M),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ae,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new M,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new M),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(const _ of e.hand.values()){const m=t.getJointPose(_,i),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,g=.005;l.inputState.pinching&&u>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent($g)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const i=new ae;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}}class jg extends Qi{constructor(e,t){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,d=null,h=null,u=null,f=null,g=null;const _=t.getContextAttributes();let m=null,p=null;const y=[],x=[],v=new Q;let E=null;const b=new rn;b.layers.enable(1),b.viewport=new ut;const T=new rn;T.layers.enable(2),T.viewport=new ut;const L=[b,T],S=new Kg;S.layers.enable(1),S.layers.enable(2);let A=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ee=y[q];return ee===void 0&&(ee=new ho,y[q]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(q){let ee=y[q];return ee===void 0&&(ee=new ho,y[q]=ee),ee.getGripSpace()},this.getHand=function(q){let ee=y[q];return ee===void 0&&(ee=new ho,y[q]=ee),ee.getHandSpace()};function B(q){const ee=x.indexOf(q.inputSource);if(ee===-1)return;const me=y[ee];me!==void 0&&(me.update(q.inputSource,q.frame,l||o),me.dispatchEvent({type:q.type,data:q.inputSource}))}function G(){s.removeEventListener("select",B),s.removeEventListener("selectstart",B),s.removeEventListener("selectend",B),s.removeEventListener("squeeze",B),s.removeEventListener("squeezestart",B),s.removeEventListener("squeezeend",B),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",C);for(let q=0;q<y.length;q++){const ee=x[q];ee!==null&&(x[q]=null,y[q].disconnect(ee))}A=null,D=null,e.setRenderTarget(m),f=null,u=null,h=null,s=null,p=null,le.stop(),i.isPresenting=!1,e.setPixelRatio(E),e.setSize(v.width,v.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){r=q,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){a=q,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(q){if(s=q,s!==null){if(m=e.getRenderTarget(),s.addEventListener("select",B),s.addEventListener("selectstart",B),s.addEventListener("selectend",B),s.addEventListener("squeeze",B),s.addEventListener("squeezestart",B),s.addEventListener("squeezeend",B),s.addEventListener("end",G),s.addEventListener("inputsourceschange",C),_.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(v),s.renderState.layers===void 0||e.capabilities.isWebGL2===!1){const ee={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ee),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),p=new fi(f.framebufferWidth,f.framebufferHeight,{format:mn,type:qn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil})}else{let ee=null,me=null,we=null;_.depth&&(we=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ee=_.stencil?$i:li,me=_.stencil?ci:Vn);const se={colorFormat:t.RGBA8,depthFormat:we,scaleFactor:r};h=new XRWebGLBinding(s,t),u=h.createProjectionLayer(se),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),p=new fi(u.textureWidth,u.textureHeight,{format:mn,type:qn,depthTexture:new uh(u.textureWidth,u.textureHeight,me,void 0,void 0,void 0,void 0,void 0,void 0,ee),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0});const de=e.properties.get(p);de.__ignoreDepthValues=u.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),le.setContext(s),le.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function C(q){for(let ee=0;ee<q.removed.length;ee++){const me=q.removed[ee],we=x.indexOf(me);we>=0&&(x[we]=null,y[we].disconnect(me))}for(let ee=0;ee<q.added.length;ee++){const me=q.added[ee];let we=x.indexOf(me);if(we===-1){for(let de=0;de<y.length;de++)if(de>=x.length){x.push(me),we=de;break}else if(x[de]===null){x[de]=me,we=de;break}if(we===-1)break}const se=y[we];se&&se.connect(me)}}const N=new M,z=new M;function K(q,ee,me){N.setFromMatrixPosition(ee.matrixWorld),z.setFromMatrixPosition(me.matrixWorld);const we=N.distanceTo(z),se=ee.projectionMatrix.elements,de=me.projectionMatrix.elements,Te=se[14]/(se[10]-1),ve=se[14]/(se[10]+1),Me=(se[9]+1)/se[5],I=(se[9]-1)/se[5],oe=(se[8]-1)/se[0],$=(de[8]+1)/de[0],ce=Te*oe,Z=Te*$,Ae=we/(-oe+$),he=Ae*-oe;ee.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(he),q.translateZ(Ae),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert();const R=Te+Ae,w=ve+Ae,O=ce-he,ne=Z+(we-he),te=Me*ve/w*R,ie=I*ve/w*R;q.projectionMatrix.makePerspective(O,ne,te,ie,R,w),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}function H(q,ee){ee===null?q.matrixWorld.copy(q.matrix):q.matrixWorld.multiplyMatrices(ee.matrixWorld,q.matrix),q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(s===null)return;S.near=T.near=b.near=q.near,S.far=T.far=b.far=q.far,(A!==S.near||D!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),A=S.near,D=S.far);const ee=q.parent,me=S.cameras;H(S,ee);for(let we=0;we<me.length;we++)H(me[we],ee);me.length===2?K(S,b,T):S.projectionMatrix.copy(b.projectionMatrix),X(q,S,ee)};function X(q,ee,me){me===null?q.matrix.copy(ee.matrixWorld):(q.matrix.copy(me.matrixWorld),q.matrix.invert(),q.matrix.multiply(ee.matrixWorld)),q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ee.projectionMatrix),q.projectionMatrixInverse.copy(ee.projectionMatrixInverse),q.isPerspectiveCamera&&(q.fov=vs*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(q){c=q,u!==null&&(u.fixedFoveation=q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=q)};let j=null;function J(q,ee){if(d=ee.getViewerPose(l||o),g=ee,d!==null){const me=d.views;f!==null&&(e.setRenderTargetFramebuffer(p,f.framebuffer),e.setRenderTarget(p));let we=!1;me.length!==S.cameras.length&&(S.cameras.length=0,we=!0);for(let se=0;se<me.length;se++){const de=me[se];let Te=null;if(f!==null)Te=f.getViewport(de);else{const Me=h.getViewSubImage(u,de);Te=Me.viewport,se===0&&(e.setRenderTargetTextures(p,Me.colorTexture,u.ignoreDepthValues?void 0:Me.depthStencilTexture),e.setRenderTarget(p))}let ve=L[se];ve===void 0&&(ve=new rn,ve.layers.enable(se),ve.viewport=new ut,L[se]=ve),ve.matrix.fromArray(de.transform.matrix),ve.matrix.decompose(ve.position,ve.quaternion,ve.scale),ve.projectionMatrix.fromArray(de.projectionMatrix),ve.projectionMatrixInverse.copy(ve.projectionMatrix).invert(),ve.viewport.set(Te.x,Te.y,Te.width,Te.height),se===0&&(S.matrix.copy(ve.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),we===!0&&S.cameras.push(ve)}}for(let me=0;me<y.length;me++){const we=x[me],se=y[me];we!==null&&se!==void 0&&se.update(we,ee,l||o)}j&&j(q,ee),ee.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ee}),g=null}const le=new hh;le.setAnimationLoop(J),this.setAnimationLoop=function(q){j=q},this.dispose=function(){}}}function Jg(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,ah(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,y,x,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),d(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,v)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,y,x):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===qt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===qt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const y=e.get(p).envMap;if(y&&(m.envMap.value=y,m.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;const x=n._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*x,t(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,y,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*y,m.scale.value=x*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function d(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),e.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,y){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===qt&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const y=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Qg(n,e,t,i){let s={},r={},o=[];const a=t.isWebGL2?n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(y,x){const v=x.program;i.uniformBlockBinding(y,v)}function l(y,x){let v=s[y.id];v===void 0&&(g(y),v=d(y),s[y.id]=v,y.addEventListener("dispose",m));const E=x.program;i.updateUBOMapping(y,E);const b=e.render.frame;r[y.id]!==b&&(u(y),r[y.id]=b)}function d(y){const x=h();y.__bindingPointIndex=x;const v=n.createBuffer(),E=y.__size,b=y.usage;return n.bindBuffer(n.UNIFORM_BUFFER,v),n.bufferData(n.UNIFORM_BUFFER,E,b),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,x,v),v}function h(){for(let y=0;y<a;y++)if(o.indexOf(y)===-1)return o.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(y){const x=s[y.id],v=y.uniforms,E=y.__cache;n.bindBuffer(n.UNIFORM_BUFFER,x);for(let b=0,T=v.length;b<T;b++){const L=Array.isArray(v[b])?v[b]:[v[b]];for(let S=0,A=L.length;S<A;S++){const D=L[S];if(f(D,b,S,E)===!0){const B=D.__offset,G=Array.isArray(D.value)?D.value:[D.value];let C=0;for(let N=0;N<G.length;N++){const z=G[N],K=_(z);typeof z=="number"||typeof z=="boolean"?(D.__data[0]=z,n.bufferSubData(n.UNIFORM_BUFFER,B+C,D.__data)):z.isMatrix3?(D.__data[0]=z.elements[0],D.__data[1]=z.elements[1],D.__data[2]=z.elements[2],D.__data[3]=0,D.__data[4]=z.elements[3],D.__data[5]=z.elements[4],D.__data[6]=z.elements[5],D.__data[7]=0,D.__data[8]=z.elements[6],D.__data[9]=z.elements[7],D.__data[10]=z.elements[8],D.__data[11]=0):(z.toArray(D.__data,C),C+=K.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,B,D.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(y,x,v,E){const b=y.value,T=x+"_"+v;if(E[T]===void 0)return typeof b=="number"||typeof b=="boolean"?E[T]=b:E[T]=b.clone(),!0;{const L=E[T];if(typeof b=="number"||typeof b=="boolean"){if(L!==b)return E[T]=b,!0}else if(L.equals(b)===!1)return L.copy(b),!0}return!1}function g(y){const x=y.uniforms;let v=0;const E=16;for(let T=0,L=x.length;T<L;T++){const S=Array.isArray(x[T])?x[T]:[x[T]];for(let A=0,D=S.length;A<D;A++){const B=S[A],G=Array.isArray(B.value)?B.value:[B.value];for(let C=0,N=G.length;C<N;C++){const z=G[C],K=_(z),H=v%E;H!==0&&E-H<K.boundary&&(v+=E-H),B.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=v,v+=K.storage}}}const b=v%E;return b>0&&(v+=E-b),y.__size=v,y.__cache={},this}function _(y){const x={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(x.boundary=4,x.storage=4):y.isVector2?(x.boundary=8,x.storage=8):y.isVector3||y.isColor?(x.boundary=16,x.storage=12):y.isVector4?(x.boundary=16,x.storage=16):y.isMatrix3?(x.boundary=48,x.storage=48):y.isMatrix4?(x.boundary=64,x.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),x}function m(y){const x=y.target;x.removeEventListener("dispose",m);const v=o.indexOf(x.__bindingPointIndex);o.splice(v,1),n.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(const y in s)n.deleteBuffer(s[y]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}class e_{constructor(e={}){const{canvas:t=Zu(),context:i=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1}=e;this.isWebGLRenderer=!0;let u;i!==null?u=i.getContextAttributes().alpha:u=o;const f=new Uint32Array(4),g=new Int32Array(4);let _=null,m=null;const p=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=It,this._useLegacyLights=!1,this.toneMapping=Xn,this.toneMappingExposure=1;const x=this;let v=!1,E=0,b=0,T=null,L=-1,S=null;const A=new ut,D=new ut;let B=null;const G=new Je(0);let C=0,N=t.width,z=t.height,K=1,H=null,X=null;const j=new ut(0,0,N,z),J=new ut(0,0,N,z);let le=!1;const q=new ia;let ee=!1,me=!1,we=null;const se=new at,de=new Q,Te=new M,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Me(){return T===null?K:1}let I=i;function oe(P,F){for(let W=0;W<P.length;W++){const k=P[W],V=t.getContext(k,F);if(V!==null)return V}return null}try{const P={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${Jo}`),t.addEventListener("webglcontextlost",ue,!1),t.addEventListener("webglcontextrestored",U,!1),t.addEventListener("webglcontextcreationerror",_e,!1),I===null){const F=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&F.shift(),I=oe(F,P),I===null)throw oe(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&I instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),I.getShaderPrecisionFormat===void 0&&(I.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let $,ce,Z,Ae,he,R,w,O,ne,te,ie,Re,ge,be,Ie,Ge,re,et,$e,Be,Ce,Ee,We,it;function gt(){$=new l0(I),ce=new i0(I,$,e),$.init(ce),Ee=new Zg(I,$,ce),Z=new qg(I,$,ce),Ae=new u0(I),he=new Ig,R=new Yg(I,$,Z,he,ce,Ee,Ae),w=new r0(x),O=new c0(x),ne=new Mf(I,ce),We=new t0(I,$,ne,ce),te=new h0(I,ne,Ae,We),ie=new g0(I,te,ne,Ae),$e=new m0(I,ce,R),Ge=new s0(he),Re=new Lg(x,w,O,$,ce,We,Ge),ge=new Jg(x,he),be=new Ug,Ie=new Hg($,ce),et=new e0(x,w,O,Z,ie,u,c),re=new Xg(x,ie,ce),it=new Qg(I,Ae,ce,Z),Be=new n0(I,$,Ae,ce),Ce=new d0(I,$,Ae,ce),Ae.programs=Re.programs,x.capabilities=ce,x.extensions=$,x.properties=he,x.renderLists=be,x.shadowMap=re,x.state=Z,x.info=Ae}gt();const qe=new jg(x,I);this.xr=qe,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const P=$.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=$.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(P){P!==void 0&&(K=P,this.setSize(N,z,!1))},this.getSize=function(P){return P.set(N,z)},this.setSize=function(P,F,W=!0){if(qe.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=P,z=F,t.width=Math.floor(P*K),t.height=Math.floor(F*K),W===!0&&(t.style.width=P+"px",t.style.height=F+"px"),this.setViewport(0,0,P,F)},this.getDrawingBufferSize=function(P){return P.set(N*K,z*K).floor()},this.setDrawingBufferSize=function(P,F,W){N=P,z=F,K=W,t.width=Math.floor(P*W),t.height=Math.floor(F*W),this.setViewport(0,0,P,F)},this.getCurrentViewport=function(P){return P.copy(A)},this.getViewport=function(P){return P.copy(j)},this.setViewport=function(P,F,W,k){P.isVector4?j.set(P.x,P.y,P.z,P.w):j.set(P,F,W,k),Z.viewport(A.copy(j).multiplyScalar(K).floor())},this.getScissor=function(P){return P.copy(J)},this.setScissor=function(P,F,W,k){P.isVector4?J.set(P.x,P.y,P.z,P.w):J.set(P,F,W,k),Z.scissor(D.copy(J).multiplyScalar(K).floor())},this.getScissorTest=function(){return le},this.setScissorTest=function(P){Z.setScissorTest(le=P)},this.setOpaqueSort=function(P){H=P},this.setTransparentSort=function(P){X=P},this.getClearColor=function(P){return P.copy(et.getClearColor())},this.setClearColor=function(){et.setClearColor.apply(et,arguments)},this.getClearAlpha=function(){return et.getClearAlpha()},this.setClearAlpha=function(){et.setClearAlpha.apply(et,arguments)},this.clear=function(P=!0,F=!0,W=!0){let k=0;if(P){let V=!1;if(T!==null){const Se=T.texture.format;V=Se===Zl||Se===Yl||Se===ql}if(V){const Se=T.texture.type,Pe=Se===qn||Se===Vn||Se===Qo||Se===ci||Se===kl||Se===Xl,Ue=et.getClearColor(),Fe=et.getClearAlpha(),Xe=Ue.r,He=Ue.g,Ve=Ue.b;Pe?(f[0]=Xe,f[1]=He,f[2]=Ve,f[3]=Fe,I.clearBufferuiv(I.COLOR,0,f)):(g[0]=Xe,g[1]=He,g[2]=Ve,g[3]=Fe,I.clearBufferiv(I.COLOR,0,g))}else k|=I.COLOR_BUFFER_BIT}F&&(k|=I.DEPTH_BUFFER_BIT),W&&(k|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",ue,!1),t.removeEventListener("webglcontextrestored",U,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),be.dispose(),Ie.dispose(),he.dispose(),w.dispose(),O.dispose(),ie.dispose(),We.dispose(),it.dispose(),Re.dispose(),qe.dispose(),qe.removeEventListener("sessionstart",Gt),qe.removeEventListener("sessionend",ht),we&&(we.dispose(),we=null),Vt.stop()};function ue(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),v=!0}function U(){console.log("THREE.WebGLRenderer: Context Restored."),v=!1;const P=Ae.autoReset,F=re.enabled,W=re.autoUpdate,k=re.needsUpdate,V=re.type;gt(),Ae.autoReset=P,re.enabled=F,re.autoUpdate=W,re.needsUpdate=k,re.type=V}function _e(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function xe(P){const F=P.target;F.removeEventListener("dispose",xe),Ne(F)}function Ne(P){De(P),he.remove(P)}function De(P){const F=he.get(P).programs;F!==void 0&&(F.forEach(function(W){Re.releaseProgram(W)}),P.isShaderMaterial&&Re.releaseShaderCache(P))}this.renderBufferDirect=function(P,F,W,k,V,Se){F===null&&(F=ve);const Pe=V.isMesh&&V.matrixWorld.determinant()<0,Ue=kh(P,F,W,k,V);Z.setMaterial(k,Pe);let Fe=W.index,Xe=1;if(k.wireframe===!0){if(Fe=te.getWireframeAttribute(W),Fe===void 0)return;Xe=2}const He=W.drawRange,Ve=W.attributes.position;let xt=He.start*Xe,$t=(He.start+He.count)*Xe;Se!==null&&(xt=Math.max(xt,Se.start*Xe),$t=Math.min($t,(Se.start+Se.count)*Xe)),Fe!==null?(xt=Math.max(xt,0),$t=Math.min($t,Fe.count)):Ve!=null&&(xt=Math.max(xt,0),$t=Math.min($t,Ve.count));const Pt=$t-xt;if(Pt<0||Pt===1/0)return;We.setup(V,k,Ue,W,Fe);let Sn,ft=Be;if(Fe!==null&&(Sn=ne.get(Fe),ft=Ce,ft.setIndex(Sn)),V.isMesh)k.wireframe===!0?(Z.setLineWidth(k.wireframeLinewidth*Me()),ft.setMode(I.LINES)):ft.setMode(I.TRIANGLES);else if(V.isLine){let Ye=k.linewidth;Ye===void 0&&(Ye=1),Z.setLineWidth(Ye*Me()),V.isLineSegments?ft.setMode(I.LINES):V.isLineLoop?ft.setMode(I.LINE_LOOP):ft.setMode(I.LINE_STRIP)}else V.isPoints?ft.setMode(I.POINTS):V.isSprite&&ft.setMode(I.TRIANGLES);if(V.isBatchedMesh)ft.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)ft.renderInstances(xt,Pt,V.count);else if(W.isInstancedBufferGeometry){const Ye=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Lr=Math.min(W.instanceCount,Ye);ft.renderInstances(xt,Pt,Lr)}else ft.render(xt,Pt)};function ct(P,F,W){P.transparent===!0&&P.side===Mt&&P.forceSinglePass===!1?(P.side=qt,P.needsUpdate=!0,Ps(P,F,W),P.side=Zn,P.needsUpdate=!0,Ps(P,F,W),P.side=Mt):Ps(P,F,W)}this.compile=function(P,F,W=null){W===null&&(W=P),m=Ie.get(W),m.init(),y.push(m),W.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),P!==W&&P.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),m.setupLights(x._useLegacyLights);const k=new Set;return P.traverse(function(V){const Se=V.material;if(Se)if(Array.isArray(Se))for(let Pe=0;Pe<Se.length;Pe++){const Ue=Se[Pe];ct(Ue,W,V),k.add(Ue)}else ct(Se,W,V),k.add(Se)}),y.pop(),m=null,k},this.compileAsync=function(P,F,W=null){const k=this.compile(P,F,W);return new Promise(V=>{function Se(){if(k.forEach(function(Pe){he.get(Pe).currentProgram.isReady()&&k.delete(Pe)}),k.size===0){V(P);return}setTimeout(Se,10)}$.get("KHR_parallel_shader_compile")!==null?Se():setTimeout(Se,10)})};let lt=null;function Rt(P){lt&&lt(P)}function Gt(){Vt.stop()}function ht(){Vt.start()}const Vt=new hh;Vt.setAnimationLoop(Rt),typeof self<"u"&&Vt.setContext(self),this.setAnimationLoop=function(P){lt=P,qe.setAnimationLoop(P),P===null?Vt.stop():Vt.start()},qe.addEventListener("sessionstart",Gt),qe.addEventListener("sessionend",ht),this.render=function(P,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(v===!0)return;P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),qe.enabled===!0&&qe.isPresenting===!0&&(qe.cameraAutoUpdate===!0&&qe.updateCamera(F),F=qe.getCamera()),P.isScene===!0&&P.onBeforeRender(x,P,F,T),m=Ie.get(P,y.length),m.init(),y.push(m),se.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),q.setFromProjectionMatrix(se),me=this.localClippingEnabled,ee=Ge.init(this.clippingPlanes,me),_=be.get(P,p.length),_.init(),p.push(_),xn(P,F,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(H,X),this.info.render.frame++,ee===!0&&Ge.beginShadows();const W=m.state.shadowsArray;if(re.render(W,P,F),ee===!0&&Ge.endShadows(),this.info.autoReset===!0&&this.info.reset(),et.render(_,P),m.setupLights(x._useLegacyLights),F.isArrayCamera){const k=F.cameras;for(let V=0,Se=k.length;V<Se;V++){const Pe=k[V];xa(_,P,Pe,Pe.viewport)}}else xa(_,P,F);T!==null&&(R.updateMultisampleRenderTarget(T),R.updateRenderTargetMipmap(T)),P.isScene===!0&&P.onAfterRender(x,P,F),We.resetDefaultState(),L=-1,S=null,y.pop(),y.length>0?m=y[y.length-1]:m=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function xn(P,F,W,k){if(P.visible===!1)return;if(P.layers.test(F.layers)){if(P.isGroup)W=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(F);else if(P.isLight)m.pushLight(P),P.castShadow&&m.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||q.intersectsSprite(P)){k&&Te.setFromMatrixPosition(P.matrixWorld).applyMatrix4(se);const Pe=ie.update(P),Ue=P.material;Ue.visible&&_.push(P,Pe,Ue,W,Te.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||q.intersectsObject(P))){const Pe=ie.update(P),Ue=P.material;if(k&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Te.copy(P.boundingSphere.center)):(Pe.boundingSphere===null&&Pe.computeBoundingSphere(),Te.copy(Pe.boundingSphere.center)),Te.applyMatrix4(P.matrixWorld).applyMatrix4(se)),Array.isArray(Ue)){const Fe=Pe.groups;for(let Xe=0,He=Fe.length;Xe<He;Xe++){const Ve=Fe[Xe],xt=Ue[Ve.materialIndex];xt&&xt.visible&&_.push(P,Pe,xt,W,Te.z,Ve)}}else Ue.visible&&_.push(P,Pe,Ue,W,Te.z,null)}}const Se=P.children;for(let Pe=0,Ue=Se.length;Pe<Ue;Pe++)xn(Se[Pe],F,W,k)}function xa(P,F,W,k){const V=P.opaque,Se=P.transmissive,Pe=P.transparent;m.setupLightsView(W),ee===!0&&Ge.setGlobalState(x.clippingPlanes,W),Se.length>0&&Wh(V,Se,F,W),k&&Z.viewport(A.copy(k)),V.length>0&&Rs(V,F,W),Se.length>0&&Rs(Se,F,W),Pe.length>0&&Rs(Pe,F,W),Z.buffers.depth.setTest(!0),Z.buffers.depth.setMask(!0),Z.buffers.color.setMask(!0),Z.setPolygonOffset(!1)}function Wh(P,F,W,k){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;const Se=ce.isWebGL2;we===null&&(we=new fi(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")?xs:qn,minFilter:_s,samples:Se?4:0})),x.getDrawingBufferSize(de),Se?we.setSize(de.x,de.y):we.setSize(fr(de.x),fr(de.y));const Pe=x.getRenderTarget();x.setRenderTarget(we),x.getClearColor(G),C=x.getClearAlpha(),C<1&&x.setClearColor(16777215,.5),x.clear();const Ue=x.toneMapping;x.toneMapping=Xn,Rs(P,W,k),R.updateMultisampleRenderTarget(we),R.updateRenderTargetMipmap(we);let Fe=!1;for(let Xe=0,He=F.length;Xe<He;Xe++){const Ve=F[Xe],xt=Ve.object,$t=Ve.geometry,Pt=Ve.material,Sn=Ve.group;if(Pt.side===Mt&&xt.layers.test(k.layers)){const ft=Pt.side;Pt.side=qt,Pt.needsUpdate=!0,va(xt,W,k,$t,Pt,Sn),Pt.side=ft,Pt.needsUpdate=!0,Fe=!0}}Fe===!0&&(R.updateMultisampleRenderTarget(we),R.updateRenderTargetMipmap(we)),x.setRenderTarget(Pe),x.setClearColor(G,C),x.toneMapping=Ue}function Rs(P,F,W){const k=F.isScene===!0?F.overrideMaterial:null;for(let V=0,Se=P.length;V<Se;V++){const Pe=P[V],Ue=Pe.object,Fe=Pe.geometry,Xe=k===null?Pe.material:k,He=Pe.group;Ue.layers.test(W.layers)&&va(Ue,F,W,Fe,Xe,He)}}function va(P,F,W,k,V,Se){P.onBeforeRender(x,F,W,k,V,Se),P.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),V.onBeforeRender(x,F,W,k,P,Se),V.transparent===!0&&V.side===Mt&&V.forceSinglePass===!1?(V.side=qt,V.needsUpdate=!0,x.renderBufferDirect(W,F,k,V,P,Se),V.side=Zn,V.needsUpdate=!0,x.renderBufferDirect(W,F,k,V,P,Se),V.side=Mt):x.renderBufferDirect(W,F,k,V,P,Se),P.onAfterRender(x,F,W,k,V,Se)}function Ps(P,F,W){F.isScene!==!0&&(F=ve);const k=he.get(P),V=m.state.lights,Se=m.state.shadowsArray,Pe=V.state.version,Ue=Re.getParameters(P,V.state,Se,F,W),Fe=Re.getProgramCacheKey(Ue);let Xe=k.programs;k.environment=P.isMeshStandardMaterial?F.environment:null,k.fog=F.fog,k.envMap=(P.isMeshStandardMaterial?O:w).get(P.envMap||k.environment),Xe===void 0&&(P.addEventListener("dispose",xe),Xe=new Map,k.programs=Xe);let He=Xe.get(Fe);if(He!==void 0){if(k.currentProgram===He&&k.lightsStateVersion===Pe)return ya(P,Ue),He}else Ue.uniforms=Re.getUniforms(P),P.onBuild(W,Ue,x),P.onBeforeCompile(Ue,x),He=Re.acquireProgram(Ue,Fe),Xe.set(Fe,He),k.uniforms=Ue.uniforms;const Ve=k.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Ve.clippingPlanes=Ge.uniform),ya(P,Ue),k.needsLights=qh(P),k.lightsStateVersion=Pe,k.needsLights&&(Ve.ambientLightColor.value=V.state.ambient,Ve.lightProbe.value=V.state.probe,Ve.directionalLights.value=V.state.directional,Ve.directionalLightShadows.value=V.state.directionalShadow,Ve.spotLights.value=V.state.spot,Ve.spotLightShadows.value=V.state.spotShadow,Ve.rectAreaLights.value=V.state.rectArea,Ve.ltc_1.value=V.state.rectAreaLTC1,Ve.ltc_2.value=V.state.rectAreaLTC2,Ve.pointLights.value=V.state.point,Ve.pointLightShadows.value=V.state.pointShadow,Ve.hemisphereLights.value=V.state.hemi,Ve.directionalShadowMap.value=V.state.directionalShadowMap,Ve.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Ve.spotShadowMap.value=V.state.spotShadowMap,Ve.spotLightMatrix.value=V.state.spotLightMatrix,Ve.spotLightMap.value=V.state.spotLightMap,Ve.pointShadowMap.value=V.state.pointShadowMap,Ve.pointShadowMatrix.value=V.state.pointShadowMatrix),k.currentProgram=He,k.uniformsList=null,He}function Ma(P){if(P.uniformsList===null){const F=P.currentProgram.getUniforms();P.uniformsList=rr.seqWithValue(F.seq,P.uniforms)}return P.uniformsList}function ya(P,F){const W=he.get(P);W.outputColorSpace=F.outputColorSpace,W.batching=F.batching,W.instancing=F.instancing,W.instancingColor=F.instancingColor,W.skinning=F.skinning,W.morphTargets=F.morphTargets,W.morphNormals=F.morphNormals,W.morphColors=F.morphColors,W.morphTargetsCount=F.morphTargetsCount,W.numClippingPlanes=F.numClippingPlanes,W.numIntersection=F.numClipIntersection,W.vertexAlphas=F.vertexAlphas,W.vertexTangents=F.vertexTangents,W.toneMapping=F.toneMapping}function kh(P,F,W,k,V){F.isScene!==!0&&(F=ve),R.resetTextureUnits();const Se=F.fog,Pe=k.isMeshStandardMaterial?F.environment:null,Ue=T===null?x.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:In,Fe=(k.isMeshStandardMaterial?O:w).get(k.envMap||Pe),Xe=k.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,He=!!W.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Ve=!!W.morphAttributes.position,xt=!!W.morphAttributes.normal,$t=!!W.morphAttributes.color;let Pt=Xn;k.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(Pt=x.toneMapping);const Sn=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ft=Sn!==void 0?Sn.length:0,Ye=he.get(k),Lr=m.state.lights;if(ee===!0&&(me===!0||P!==S)){const tn=P===S&&k.id===L;Ge.setState(k,P,tn)}let _t=!1;k.version===Ye.__version?(Ye.needsLights&&Ye.lightsStateVersion!==Lr.state.version||Ye.outputColorSpace!==Ue||V.isBatchedMesh&&Ye.batching===!1||!V.isBatchedMesh&&Ye.batching===!0||V.isInstancedMesh&&Ye.instancing===!1||!V.isInstancedMesh&&Ye.instancing===!0||V.isSkinnedMesh&&Ye.skinning===!1||!V.isSkinnedMesh&&Ye.skinning===!0||V.isInstancedMesh&&Ye.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&Ye.instancingColor===!1&&V.instanceColor!==null||Ye.envMap!==Fe||k.fog===!0&&Ye.fog!==Se||Ye.numClippingPlanes!==void 0&&(Ye.numClippingPlanes!==Ge.numPlanes||Ye.numIntersection!==Ge.numIntersection)||Ye.vertexAlphas!==Xe||Ye.vertexTangents!==He||Ye.morphTargets!==Ve||Ye.morphNormals!==xt||Ye.morphColors!==$t||Ye.toneMapping!==Pt||ce.isWebGL2===!0&&Ye.morphTargetsCount!==ft)&&(_t=!0):(_t=!0,Ye.__version=k.version);let $n=Ye.currentProgram;_t===!0&&($n=Ps(k,F,V));let Sa=!1,is=!1,Ir=!1;const Ft=$n.getUniforms(),jn=Ye.uniforms;if(Z.useProgram($n.program)&&(Sa=!0,is=!0,Ir=!0),k.id!==L&&(L=k.id,is=!0),Sa||S!==P){Ft.setValue(I,"projectionMatrix",P.projectionMatrix),Ft.setValue(I,"viewMatrix",P.matrixWorldInverse);const tn=Ft.map.cameraPosition;tn!==void 0&&tn.setValue(I,Te.setFromMatrixPosition(P.matrixWorld)),ce.logarithmicDepthBuffer&&Ft.setValue(I,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Ft.setValue(I,"isOrthographic",P.isOrthographicCamera===!0),S!==P&&(S=P,is=!0,Ir=!0)}if(V.isSkinnedMesh){Ft.setOptional(I,V,"bindMatrix"),Ft.setOptional(I,V,"bindMatrixInverse");const tn=V.skeleton;tn&&(ce.floatVertexTextures?(tn.boneTexture===null&&tn.computeBoneTexture(),Ft.setValue(I,"boneTexture",tn.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}V.isBatchedMesh&&(Ft.setOptional(I,V,"batchingTexture"),Ft.setValue(I,"batchingTexture",V._matricesTexture,R));const Dr=W.morphAttributes;if((Dr.position!==void 0||Dr.normal!==void 0||Dr.color!==void 0&&ce.isWebGL2===!0)&&$e.update(V,W,$n),(is||Ye.receiveShadow!==V.receiveShadow)&&(Ye.receiveShadow=V.receiveShadow,Ft.setValue(I,"receiveShadow",V.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(jn.envMap.value=Fe,jn.flipEnvMap.value=Fe.isCubeTexture&&Fe.isRenderTargetTexture===!1?-1:1),is&&(Ft.setValue(I,"toneMappingExposure",x.toneMappingExposure),Ye.needsLights&&Xh(jn,Ir),Se&&k.fog===!0&&ge.refreshFogUniforms(jn,Se),ge.refreshMaterialUniforms(jn,k,K,z,we),rr.upload(I,Ma(Ye),jn,R)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(rr.upload(I,Ma(Ye),jn,R),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Ft.setValue(I,"center",V.center),Ft.setValue(I,"modelViewMatrix",V.modelViewMatrix),Ft.setValue(I,"normalMatrix",V.normalMatrix),Ft.setValue(I,"modelMatrix",V.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const tn=k.uniformsGroups;for(let Ur=0,Yh=tn.length;Ur<Yh;Ur++)if(ce.isWebGL2){const ba=tn[Ur];it.update(ba,$n),it.bind(ba,$n)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return $n}function Xh(P,F){P.ambientLightColor.needsUpdate=F,P.lightProbe.needsUpdate=F,P.directionalLights.needsUpdate=F,P.directionalLightShadows.needsUpdate=F,P.pointLights.needsUpdate=F,P.pointLightShadows.needsUpdate=F,P.spotLights.needsUpdate=F,P.spotLightShadows.needsUpdate=F,P.rectAreaLights.needsUpdate=F,P.hemisphereLights.needsUpdate=F}function qh(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(P,F,W){he.get(P.texture).__webglTexture=F,he.get(P.depthTexture).__webglTexture=W;const k=he.get(P);k.__hasExternalTextures=!0,k.__hasExternalTextures&&(k.__autoAllocateDepthBuffer=W===void 0,k.__autoAllocateDepthBuffer||$.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(P,F){const W=he.get(P);W.__webglFramebuffer=F,W.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(P,F=0,W=0){T=P,E=F,b=W;let k=!0,V=null,Se=!1,Pe=!1;if(P){const Fe=he.get(P);Fe.__useDefaultFramebuffer!==void 0?(Z.bindFramebuffer(I.FRAMEBUFFER,null),k=!1):Fe.__webglFramebuffer===void 0?R.setupRenderTarget(P):Fe.__hasExternalTextures&&R.rebindTextures(P,he.get(P.texture).__webglTexture,he.get(P.depthTexture).__webglTexture);const Xe=P.texture;(Xe.isData3DTexture||Xe.isDataArrayTexture||Xe.isCompressedArrayTexture)&&(Pe=!0);const He=he.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(He[F])?V=He[F][W]:V=He[F],Se=!0):ce.isWebGL2&&P.samples>0&&R.useMultisampledRTT(P)===!1?V=he.get(P).__webglMultisampledFramebuffer:Array.isArray(He)?V=He[W]:V=He,A.copy(P.viewport),D.copy(P.scissor),B=P.scissorTest}else A.copy(j).multiplyScalar(K).floor(),D.copy(J).multiplyScalar(K).floor(),B=le;if(Z.bindFramebuffer(I.FRAMEBUFFER,V)&&ce.drawBuffers&&k&&Z.drawBuffers(P,V),Z.viewport(A),Z.scissor(D),Z.setScissorTest(B),Se){const Fe=he.get(P.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+F,Fe.__webglTexture,W)}else if(Pe){const Fe=he.get(P.texture),Xe=F||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,Fe.__webglTexture,W||0,Xe)}L=-1},this.readRenderTargetPixels=function(P,F,W,k,V,Se,Pe){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ue=he.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Pe!==void 0&&(Ue=Ue[Pe]),Ue){Z.bindFramebuffer(I.FRAMEBUFFER,Ue);try{const Fe=P.texture,Xe=Fe.format,He=Fe.type;if(Xe!==mn&&Ee.convert(Xe)!==I.getParameter(I.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Ve=He===xs&&($.has("EXT_color_buffer_half_float")||ce.isWebGL2&&$.has("EXT_color_buffer_float"));if(He!==qn&&Ee.convert(He)!==I.getParameter(I.IMPLEMENTATION_COLOR_READ_TYPE)&&!(He===Wn&&(ce.isWebGL2||$.has("OES_texture_float")||$.has("WEBGL_color_buffer_float")))&&!Ve){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=P.width-k&&W>=0&&W<=P.height-V&&I.readPixels(F,W,k,V,Ee.convert(Xe),Ee.convert(He),Se)}finally{const Fe=T!==null?he.get(T).__webglFramebuffer:null;Z.bindFramebuffer(I.FRAMEBUFFER,Fe)}}},this.copyFramebufferToTexture=function(P,F,W=0){const k=Math.pow(2,-W),V=Math.floor(F.image.width*k),Se=Math.floor(F.image.height*k);R.setTexture2D(F,0),I.copyTexSubImage2D(I.TEXTURE_2D,W,0,0,P.x,P.y,V,Se),Z.unbindTexture()},this.copyTextureToTexture=function(P,F,W,k=0){const V=F.image.width,Se=F.image.height,Pe=Ee.convert(W.format),Ue=Ee.convert(W.type);R.setTexture2D(W,0),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,W.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,W.unpackAlignment),F.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,k,P.x,P.y,V,Se,Pe,Ue,F.image.data):F.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,k,P.x,P.y,F.mipmaps[0].width,F.mipmaps[0].height,Pe,F.mipmaps[0].data):I.texSubImage2D(I.TEXTURE_2D,k,P.x,P.y,Pe,Ue,F.image),k===0&&W.generateMipmaps&&I.generateMipmap(I.TEXTURE_2D),Z.unbindTexture()},this.copyTextureToTexture3D=function(P,F,W,k,V=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const Se=P.max.x-P.min.x+1,Pe=P.max.y-P.min.y+1,Ue=P.max.z-P.min.z+1,Fe=Ee.convert(k.format),Xe=Ee.convert(k.type);let He;if(k.isData3DTexture)R.setTexture3D(k,0),He=I.TEXTURE_3D;else if(k.isDataArrayTexture||k.isCompressedArrayTexture)R.setTexture2DArray(k,0),He=I.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,k.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,k.unpackAlignment);const Ve=I.getParameter(I.UNPACK_ROW_LENGTH),xt=I.getParameter(I.UNPACK_IMAGE_HEIGHT),$t=I.getParameter(I.UNPACK_SKIP_PIXELS),Pt=I.getParameter(I.UNPACK_SKIP_ROWS),Sn=I.getParameter(I.UNPACK_SKIP_IMAGES),ft=W.isCompressedTexture?W.mipmaps[V]:W.image;I.pixelStorei(I.UNPACK_ROW_LENGTH,ft.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ft.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,P.min.x),I.pixelStorei(I.UNPACK_SKIP_ROWS,P.min.y),I.pixelStorei(I.UNPACK_SKIP_IMAGES,P.min.z),W.isDataTexture||W.isData3DTexture?I.texSubImage3D(He,V,F.x,F.y,F.z,Se,Pe,Ue,Fe,Xe,ft.data):W.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),I.compressedTexSubImage3D(He,V,F.x,F.y,F.z,Se,Pe,Ue,Fe,ft.data)):I.texSubImage3D(He,V,F.x,F.y,F.z,Se,Pe,Ue,Fe,Xe,ft),I.pixelStorei(I.UNPACK_ROW_LENGTH,Ve),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,xt),I.pixelStorei(I.UNPACK_SKIP_PIXELS,$t),I.pixelStorei(I.UNPACK_SKIP_ROWS,Pt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Sn),V===0&&k.generateMipmaps&&I.generateMipmap(He),Z.unbindTexture()},this.initTexture=function(P){P.isCubeTexture?R.setTextureCube(P,0):P.isData3DTexture?R.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?R.setTexture2DArray(P,0):R.setTexture2D(P,0),Z.unbindTexture()},this.resetState=function(){E=0,b=0,T=null,Z.reset(),We.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Pn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorSpace=e===ea?"display-p3":"srgb",t.unpackColorSpace=ot.workingColorSpace===br?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===It?hi:$l}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===hi?It:In}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}}class t_ extends e_{}t_.prototype.isWebGL1Renderer=!0;class kM extends Ut{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}}class Xc extends _n{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Fi=new at,qc=new at,Js=[],Yc=new Dn,n_=new at,ls=new pe,hs=new Ts;class ra extends pe{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Xc(new Float32Array(i*16),16),this.instanceColor=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,n_)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Dn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Fi),Yc.copy(e.boundingBox).applyMatrix4(Fi),this.boundingBox.union(Yc)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ts),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Fi),hs.copy(e.boundingSphere).applyMatrix4(Fi),this.boundingSphere.union(hs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}raycast(e,t){const i=this.matrixWorld,s=this.count;if(ls.geometry=this.geometry,ls.material=this.material,ls.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),hs.copy(this.boundingSphere),hs.applyMatrix4(i),e.ray.intersectsSphere(hs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Fi),qc.multiplyMatrices(i,Fi),ls.matrixWorld=qc,ls.raycast(e,Js);for(let o=0,a=Js.length;o<a;o++){const c=Js[o];c.instanceId=r,c.object=this,t.push(c)}Js.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Xc(new Float32Array(this.instanceMatrix.count*3),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class XM extends Dt{constructor(e,t,i,s,r,o,a,c,l,d,h,u){super(null,o,a,c,l,d,s,r,h,u),this.isCompressedTexture=!0,this.image={width:t,height:i},this.mipmaps=e,this.flipY=!1,this.generateMipmaps=!1}}class i_ extends Dt{constructor(e,t,i,s,r,o,a,c,l){super(e,t,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class yn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){const i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){const t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){const e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const t=[];let i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){const i=this.getLengths();let s=0;const r=i.length;let o;t?o=t:o=e*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const d=i[s],u=i[s+1]-d,f=(o-d)/u;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new Q:new M);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){const i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t){const i=new M,s=[],r=[],o=[],a=new M,c=new at;for(let f=0;f<=e;f++){const g=f/e;s[f]=this.getTangentAt(g,new M)}r[0]=new M,o[0]=new M;let l=Number.MAX_VALUE;const d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=l&&(l=d,i.set(1,0,0)),h<=l&&(l=h,i.set(0,1,0)),u<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(bt(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(bt(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let g=1;g<=e;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){const e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}}class oa extends yn{constructor(e=0,t=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t){const i=t||new Q,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+e*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*d-f*h+this.aX,l=u*h+f*d+this.aY}return i.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){const e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}}class s_ extends oa{constructor(e,t,i,s,r,o){super(e,t,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function aa(){let n=0,e=0,t=0,i=0;function s(r,o,a,c){n=r,e=a,t=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,d,h){let u=(o-r)/l-(a-r)/(l+d)+(a-o)/d,f=(a-o)/d-(c-o)/(d+h)+(c-a)/h;u*=d,f*=d,s(o,a,u,f)},calc:function(r){const o=r*r,a=o*r;return n+e*r+t*o+i*a}}}const Qs=new M,uo=new aa,fo=new aa,po=new aa;class r_ extends yn{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new M){const i=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,d;this.closed||a>0?l=s[(a-1)%r]:(Qs.subVectors(s[0],s[1]).add(s[0]),l=Qs);const h=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?d=s[(a+2)%r]:(Qs.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Qs),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),uo.initNonuniformCatmullRom(l.x,h.x,u.x,d.x,g,_,m),fo.initNonuniformCatmullRom(l.y,h.y,u.y,d.y,g,_,m),po.initNonuniformCatmullRom(l.z,h.z,u.z,d.z,g,_,m)}else this.curveType==="catmullrom"&&(uo.initCatmullRom(l.x,h.x,u.x,d.x,this.tension),fo.initCatmullRom(l.y,h.y,u.y,d.y,this.tension),po.initCatmullRom(l.z,h.z,u.z,d.z,this.tension));return i.set(uo.calc(c),fo.calc(c),po.calc(c)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new M().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}}function Zc(n,e,t,i,s){const r=(i-e)*.5,o=(s-t)*.5,a=n*n,c=n*a;return(2*t-2*i+r+o)*c+(-3*t+3*i-2*r-o)*a+r*n+t}function o_(n,e){const t=1-n;return t*t*e}function a_(n,e){return 2*(1-n)*n*e}function c_(n,e){return n*n*e}function ms(n,e,t,i){return o_(n,e)+a_(n,t)+c_(n,i)}function l_(n,e){const t=1-n;return t*t*t*e}function h_(n,e){const t=1-n;return 3*t*t*n*e}function d_(n,e){return 3*(1-n)*n*n*e}function u_(n,e){return n*n*n*e}function gs(n,e,t,i,s){return l_(n,e)+h_(n,t)+d_(n,i)+u_(n,s)}class xh extends yn{constructor(e=new Q,t=new Q,i=new Q,s=new Q){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Q){const i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(gs(e,s.x,r.x,o.x,a.x),gs(e,s.y,r.y,o.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class f_ extends yn{constructor(e=new M,t=new M,i=new M,s=new M){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new M){const i=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(gs(e,s.x,r.x,o.x,a.x),gs(e,s.y,r.y,o.y,a.y),gs(e,s.z,r.z,o.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}}class vh extends yn{constructor(e=new Q,t=new Q){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Q){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Q){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class p_ extends yn{constructor(e=new M,t=new M){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new M){const i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new M){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class Mh extends yn{constructor(e=new Q,t=new Q,i=new Q){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Q){const i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(ms(e,s.x,r.x,o.x),ms(e,s.y,r.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class m_ extends yn{constructor(e=new M,t=new M,i=new M){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new M){const i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(ms(e,s.x,r.x,o.x),ms(e,s.y,r.y,o.y),ms(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){const e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}}class yh extends yn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Q){const i=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],d=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return i.set(Zc(a,c.x,l.x,d.x,h.x),Zc(a,c.y,l.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){const s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){const s=e.points[t];this.points.push(new Q().fromArray(s))}return this}}var zo=Object.freeze({__proto__:null,ArcCurve:s_,CatmullRomCurve3:r_,CubicBezierCurve:xh,CubicBezierCurve3:f_,EllipseCurve:oa,LineCurve:vh,LineCurve3:p_,QuadraticBezierCurve:Mh,QuadraticBezierCurve3:m_,SplineCurve:yh});class g_ extends yn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){const e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){const i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new zo[i](t,e))}return this}getPoint(e,t){const i=e*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,t)}r++}return null}getLength(){const e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const e=[];let t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){const t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){const t=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,c=o.getPoints(a);for(let l=0;l<c.length;l++){const d=c[l];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){const e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){const s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){const s=e.curves[t];this.curves.push(new zo[s.type]().fromJSON(s))}return this}}class pi extends g_{constructor(e){super(),this.type="Path",this.currentPoint=new Q,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){const i=new vh(this.currentPoint.clone(),new Q(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){const r=new Mh(this.currentPoint.clone(),new Q(e,t),new Q(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,o){const a=new xh(this.currentPoint.clone(),new Q(e,t),new Q(i,s),new Q(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){const t=[this.currentPoint.clone()].concat(e),i=new yh(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(e+a,t+c,i,s,r,o),this}absarc(e,t,i,s,r,o){return this.absellipse(e,t,i,i,s,r,o),this}ellipse(e,t,i,s,r,o,a,c){const l=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+l,t+d,i,s,r,o,a,c),this}absellipse(e,t,i,s,r,o,a,c){const l=new oa(e,t,i,s,r,o,a,c);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const d=l.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){const e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}}class Mi extends Ot{constructor(e=[new Q(0,-.5),new Q(.5,0),new Q(0,.5)],t=12,i=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:i,phiLength:s},t=Math.floor(t),s=bt(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],d=1/t,h=new M,u=new Q,f=new M,g=new M,_=new M;let m=0,p=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:m=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,f.x=p*1,f.y=-m,f.z=p*0,_.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case e.length-1:c.push(_.x,_.y,_.z);break;default:m=e[y+1].x-e[y].x,p=e[y+1].y-e[y].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),c.push(f.x,f.y,f.z),_.copy(g)}for(let y=0;y<=t;y++){const x=i+y*d*s,v=Math.sin(x),E=Math.cos(x);for(let b=0;b<=e.length-1;b++){h.x=e[b].x*v,h.y=e[b].y,h.z=e[b].x*E,o.push(h.x,h.y,h.z),u.x=y/t,u.y=b/(e.length-1),a.push(u.x,u.y);const T=c[3*b+0]*v,L=c[3*b+1],S=c[3*b+0]*E;l.push(T,L,S)}}for(let y=0;y<t;y++)for(let x=0;x<e.length-1;x++){const v=x+y*e.length,E=v,b=v+e.length,T=v+e.length+1,L=v+1;r.push(E,b,L),r.push(T,L,b)}this.setIndex(r),this.setAttribute("position",new nt(o,3)),this.setAttribute("uv",new nt(a,2)),this.setAttribute("normal",new nt(l,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Mi(e.points,e.segments,e.phiStart,e.phiLength)}}class As extends Ot{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);const r=[],o=[],a=[],c=[],l=new M,d=new Q;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,u=3;h<=t;h++,u+=3){const f=i+h/t*s;l.x=e*Math.cos(f),l.y=e*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),d.x=(o[u]/e+1)/2,d.y=(o[u+1]/e+1)/2,c.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new nt(o,3)),this.setAttribute("normal",new nt(a,3)),this.setAttribute("uv",new nt(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new As(e.radius,e.segments,e.thetaStart,e.thetaLength)}}class wt extends Ot{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const d=[],h=[],u=[],f=[];let g=0;const _=[],m=i/2;let p=0;y(),o===!1&&(e>0&&x(!0),t>0&&x(!1)),this.setIndex(d),this.setAttribute("position",new nt(h,3)),this.setAttribute("normal",new nt(u,3)),this.setAttribute("uv",new nt(f,2));function y(){const v=new M,E=new M;let b=0;const T=(t-e)/i;for(let L=0;L<=r;L++){const S=[],A=L/r,D=A*(t-e)+e;for(let B=0;B<=s;B++){const G=B/s,C=G*c+a,N=Math.sin(C),z=Math.cos(C);E.x=D*N,E.y=-A*i+m,E.z=D*z,h.push(E.x,E.y,E.z),v.set(N,T,z).normalize(),u.push(v.x,v.y,v.z),f.push(G,1-A),S.push(g++)}_.push(S)}for(let L=0;L<s;L++)for(let S=0;S<r;S++){const A=_[S][L],D=_[S+1][L],B=_[S+1][L+1],G=_[S][L+1];d.push(A,D,G),d.push(D,B,G),b+=6}l.addGroup(p,b,0),p+=b}function x(v){const E=g,b=new Q,T=new M;let L=0;const S=v===!0?e:t,A=v===!0?1:-1;for(let B=1;B<=s;B++)h.push(0,m*A,0),u.push(0,A,0),f.push(.5,.5),g++;const D=g;for(let B=0;B<=s;B++){const C=B/s*c+a,N=Math.cos(C),z=Math.sin(C);T.x=S*z,T.y=m*A,T.z=S*N,h.push(T.x,T.y,T.z),u.push(0,A,0),b.x=N*.5+.5,b.y=z*.5*A+.5,f.push(b.x,b.y),g++}for(let B=0;B<s;B++){const G=E+B,C=D+B;v===!0?d.push(C,C+1,G):d.push(C+1,C,G),L+=3}l.addGroup(p,L,v===!0?1:2),p+=L}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new wt(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class Yt extends pi{constructor(e){super(e),this.uuid=xi(),this.type="Shape",this.holes=[]}getPointsHoles(e){const t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){const e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){const s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){const s=e.holes[t];this.holes.push(new pi().fromJSON(s))}return this}}const __={triangulate:function(n,e,t=2){const i=e&&e.length,s=i?e[0]*t:n.length;let r=Sh(n,0,s,t,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l,d,h,u,f;if(i&&(r=S_(n,e,r,t)),n.length>80*t){a=l=n[0],c=d=n[1];for(let g=t;g<s;g+=t)h=n[g],u=n[g+1],h<a&&(a=h),u<c&&(c=u),h>l&&(l=h),u>d&&(d=u);f=Math.max(l-a,d-c),f=f!==0?32767/f:0}return Ms(r,o,t,a,c,f,0),o}};function Sh(n,e,t,i,s){let r,o;if(s===D_(n,e,t,i)>0)for(r=e;r<t;r+=i)o=Kc(r,n[r],n[r+1],o);else for(r=t-i;r>=e;r-=i)o=Kc(r,n[r],n[r+1],o);return o&&Tr(o,o.next)&&(Ss(o),o=o.next),o}function mi(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(Tr(t,t.next)||mt(t.prev,t,t.next)===0)){if(Ss(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Ms(n,e,t,i,s,r,o){if(!n)return;!o&&r&&A_(n,i,s,r);let a=n,c,l;for(;n.prev!==n.next;){if(c=n.prev,l=n.next,r?v_(n,i,s,r):x_(n)){e.push(c.i/t|0),e.push(n.i/t|0),e.push(l.i/t|0),Ss(n),n=l.next,a=l.next;continue}if(n=l,n===a){o?o===1?(n=M_(mi(n),e,t),Ms(n,e,t,i,s,r,2)):o===2&&y_(n,e,t,i,s,r):Ms(mi(n),e,t,i,s,r,1);break}}}function x_(n){const e=n.prev,t=n,i=n.next;if(mt(e,t,i)>=0)return!1;const s=e.x,r=t.x,o=i.x,a=e.y,c=t.y,l=i.y,d=s<r?s<o?s:o:r<o?r:o,h=a<c?a<l?a:l:c<l?c:l,u=s>r?s>o?s:o:r>o?r:o,f=a>c?a>l?a:l:c>l?c:l;let g=i.next;for(;g!==e;){if(g.x>=d&&g.x<=u&&g.y>=h&&g.y<=f&&ki(s,a,r,c,o,l,g.x,g.y)&&mt(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function v_(n,e,t,i){const s=n.prev,r=n,o=n.next;if(mt(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,d=s.y,h=r.y,u=o.y,f=a<c?a<l?a:l:c<l?c:l,g=d<h?d<u?d:u:h<u?h:u,_=a>c?a>l?a:l:c>l?c:l,m=d>h?d>u?d:u:h>u?h:u,p=Ho(f,g,e,t,i),y=Ho(_,m,e,t,i);let x=n.prevZ,v=n.nextZ;for(;x&&x.z>=p&&v&&v.z<=y;){if(x.x>=f&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&ki(a,d,c,h,l,u,x.x,x.y)&&mt(x.prev,x,x.next)>=0||(x=x.prevZ,v.x>=f&&v.x<=_&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&ki(a,d,c,h,l,u,v.x,v.y)&&mt(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&ki(a,d,c,h,l,u,x.x,x.y)&&mt(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;v&&v.z<=y;){if(v.x>=f&&v.x<=_&&v.y>=g&&v.y<=m&&v!==s&&v!==o&&ki(a,d,c,h,l,u,v.x,v.y)&&mt(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function M_(n,e,t){let i=n;do{const s=i.prev,r=i.next.next;!Tr(s,r)&&bh(s,i,i.next,r)&&ys(s,r)&&ys(r,s)&&(e.push(s.i/t|0),e.push(i.i/t|0),e.push(r.i/t|0),Ss(i),Ss(i.next),i=n=r),i=i.next}while(i!==n);return mi(i)}function y_(n,e,t,i,s,r){let o=n;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&C_(o,a)){let c=wh(o,a);o=mi(o,o.next),c=mi(c,c.next),Ms(o,e,t,i,s,r,0),Ms(c,e,t,i,s,r,0);return}a=a.next}o=o.next}while(o!==n)}function S_(n,e,t,i){const s=[];let r,o,a,c,l;for(r=0,o=e.length;r<o;r++)a=e[r]*i,c=r<o-1?e[r+1]*i:n.length,l=Sh(n,a,c,i,!1),l===l.next&&(l.steiner=!0),s.push(P_(l));for(s.sort(b_),r=0;r<s.length;r++)t=w_(s[r],t);return t}function b_(n,e){return n.x-e.x}function w_(n,e){const t=E_(n,e);if(!t)return e;const i=wh(t,n);return mi(i,i.next),mi(t,t.next)}function E_(n,e){let t=e,i=-1/0,s;const r=n.x,o=n.y;do{if(o<=t.y&&o>=t.next.y&&t.next.y!==t.y){const u=t.x+(o-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=r&&u>i&&(i=u,s=t.x<t.next.x?t:t.next,u===r))return s}t=t.next}while(t!==e);if(!s)return null;const a=s,c=s.x,l=s.y;let d=1/0,h;t=s;do r>=t.x&&t.x>=c&&r!==t.x&&ki(o<l?r:i,o,c,l,o<l?i:r,o,t.x,t.y)&&(h=Math.abs(o-t.y)/(r-t.x),ys(t,n)&&(h<d||h===d&&(t.x>s.x||t.x===s.x&&T_(s,t)))&&(s=t,d=h)),t=t.next;while(t!==a);return s}function T_(n,e){return mt(n.prev,n,e.prev)<0&&mt(e.next,n,n.next)<0}function A_(n,e,t,i){let s=n;do s.z===0&&(s.z=Ho(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,R_(s)}function R_(n){let e,t,i,s,r,o,a,c,l=1;do{for(t=n,n=null,r=null,o=0;t;){for(o++,i=t,a=0,e=0;e<l&&(a++,i=i.nextZ,!!i);e++);for(c=l;a>0||c>0&&i;)a!==0&&(c===0||!i||t.z<=i.z)?(s=t,t=t.nextZ,a--):(s=i,i=i.nextZ,c--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;t=i}r.nextZ=null,l*=2}while(o>1);return n}function Ho(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function P_(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function ki(n,e,t,i,s,r,o,a){return(s-o)*(e-a)>=(n-o)*(r-a)&&(n-o)*(i-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(s-o)*(i-a)}function C_(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!L_(n,e)&&(ys(n,e)&&ys(e,n)&&I_(n,e)&&(mt(n.prev,n,e.prev)||mt(n,e.prev,e))||Tr(n,e)&&mt(n.prev,n,n.next)>0&&mt(e.prev,e,e.next)>0)}function mt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function Tr(n,e){return n.x===e.x&&n.y===e.y}function bh(n,e,t,i){const s=tr(mt(n,e,t)),r=tr(mt(n,e,i)),o=tr(mt(t,i,n)),a=tr(mt(t,i,e));return!!(s!==r&&o!==a||s===0&&er(n,t,e)||r===0&&er(n,i,e)||o===0&&er(t,n,i)||a===0&&er(t,e,i))}function er(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function tr(n){return n>0?1:n<0?-1:0}function L_(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&bh(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function ys(n,e){return mt(n.prev,n,n.next)<0?mt(n,e,n.next)>=0&&mt(n,n.prev,e)>=0:mt(n,e,n.prev)<0||mt(n,n.next,e)<0}function I_(n,e){let t=n,i=!1;const s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function wh(n,e){const t=new Go(n.i,n.x,n.y),i=new Go(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Kc(n,e,t,i){const s=new Go(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function Ss(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Go(n,e,t){this.i=n,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function D_(n,e,t,i){let s=0;for(let r=e,o=t-i;r<t;r+=i)s+=(n[o]-n[r])*(n[r+1]+n[o+1]),o=r;return s}class Yn{static area(e){const t=e.length;let i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return Yn.area(e)<0}static triangulateShape(e,t){const i=[],s=[],r=[];$c(e),jc(i,e);let o=e.length;t.forEach($c);for(let c=0;c<t.length;c++)s.push(o),o+=t[c].length,jc(i,t[c]);const a=__.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function $c(n){const e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function jc(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}class Ht extends Ot{constructor(e=new Yt([new Q(.5,.5),new Q(-.5,.5),new Q(-.5,-.5),new Q(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];const i=this,s=[],r=[];for(let a=0,c=e.length;a<c;a++){const l=e[a];o(l)}this.setAttribute("position",new nt(s,3)),this.setAttribute("uv",new nt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1;let u=t.bevelEnabled!==void 0?t.bevelEnabled:!0,f=t.bevelThickness!==void 0?t.bevelThickness:.2,g=t.bevelSize!==void 0?t.bevelSize:f-.1,_=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3;const p=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:U_;let x,v=!1,E,b,T,L;p&&(x=p.getSpacedPoints(d),v=!0,u=!1,E=p.computeFrenetFrames(d,!1),b=new M,T=new M,L=new M),u||(m=0,f=0,g=0,_=0);const S=a.extractPoints(l);let A=S.shape;const D=S.holes;if(!Yn.isClockWise(A)){A=A.reverse();for(let I=0,oe=D.length;I<oe;I++){const $=D[I];Yn.isClockWise($)&&(D[I]=$.reverse())}}const G=Yn.triangulateShape(A,D),C=A;for(let I=0,oe=D.length;I<oe;I++){const $=D[I];A=A.concat($)}function N(I,oe,$){return oe||console.error("THREE.ExtrudeGeometry: vec does not exist"),I.clone().addScaledVector(oe,$)}const z=A.length,K=G.length;function H(I,oe,$){let ce,Z,Ae;const he=I.x-oe.x,R=I.y-oe.y,w=$.x-I.x,O=$.y-I.y,ne=he*he+R*R,te=he*O-R*w;if(Math.abs(te)>Number.EPSILON){const ie=Math.sqrt(ne),Re=Math.sqrt(w*w+O*O),ge=oe.x-R/ie,be=oe.y+he/ie,Ie=$.x-O/Re,Ge=$.y+w/Re,re=((Ie-ge)*O-(Ge-be)*w)/(he*O-R*w);ce=ge+he*re-I.x,Z=be+R*re-I.y;const et=ce*ce+Z*Z;if(et<=2)return new Q(ce,Z);Ae=Math.sqrt(et/2)}else{let ie=!1;he>Number.EPSILON?w>Number.EPSILON&&(ie=!0):he<-Number.EPSILON?w<-Number.EPSILON&&(ie=!0):Math.sign(R)===Math.sign(O)&&(ie=!0),ie?(ce=-R,Z=he,Ae=Math.sqrt(ne)):(ce=he,Z=R,Ae=Math.sqrt(ne/2))}return new Q(ce/Ae,Z/Ae)}const X=[];for(let I=0,oe=C.length,$=oe-1,ce=I+1;I<oe;I++,$++,ce++)$===oe&&($=0),ce===oe&&(ce=0),X[I]=H(C[I],C[$],C[ce]);const j=[];let J,le=X.concat();for(let I=0,oe=D.length;I<oe;I++){const $=D[I];J=[];for(let ce=0,Z=$.length,Ae=Z-1,he=ce+1;ce<Z;ce++,Ae++,he++)Ae===Z&&(Ae=0),he===Z&&(he=0),J[ce]=H($[ce],$[Ae],$[he]);j.push(J),le=le.concat(J)}for(let I=0;I<m;I++){const oe=I/m,$=f*Math.cos(oe*Math.PI/2),ce=g*Math.sin(oe*Math.PI/2)+_;for(let Z=0,Ae=C.length;Z<Ae;Z++){const he=N(C[Z],X[Z],ce);se(he.x,he.y,-$)}for(let Z=0,Ae=D.length;Z<Ae;Z++){const he=D[Z];J=j[Z];for(let R=0,w=he.length;R<w;R++){const O=N(he[R],J[R],ce);se(O.x,O.y,-$)}}}const q=g+_;for(let I=0;I<z;I++){const oe=u?N(A[I],le[I],q):A[I];v?(T.copy(E.normals[0]).multiplyScalar(oe.x),b.copy(E.binormals[0]).multiplyScalar(oe.y),L.copy(x[0]).add(T).add(b),se(L.x,L.y,L.z)):se(oe.x,oe.y,0)}for(let I=1;I<=d;I++)for(let oe=0;oe<z;oe++){const $=u?N(A[oe],le[oe],q):A[oe];v?(T.copy(E.normals[I]).multiplyScalar($.x),b.copy(E.binormals[I]).multiplyScalar($.y),L.copy(x[I]).add(T).add(b),se(L.x,L.y,L.z)):se($.x,$.y,h/d*I)}for(let I=m-1;I>=0;I--){const oe=I/m,$=f*Math.cos(oe*Math.PI/2),ce=g*Math.sin(oe*Math.PI/2)+_;for(let Z=0,Ae=C.length;Z<Ae;Z++){const he=N(C[Z],X[Z],ce);se(he.x,he.y,h+$)}for(let Z=0,Ae=D.length;Z<Ae;Z++){const he=D[Z];J=j[Z];for(let R=0,w=he.length;R<w;R++){const O=N(he[R],J[R],ce);v?se(O.x,O.y+x[d-1].y,x[d-1].x+$):se(O.x,O.y,h+$)}}}ee(),me();function ee(){const I=s.length/3;if(u){let oe=0,$=z*oe;for(let ce=0;ce<K;ce++){const Z=G[ce];de(Z[2]+$,Z[1]+$,Z[0]+$)}oe=d+m*2,$=z*oe;for(let ce=0;ce<K;ce++){const Z=G[ce];de(Z[0]+$,Z[1]+$,Z[2]+$)}}else{for(let oe=0;oe<K;oe++){const $=G[oe];de($[2],$[1],$[0])}for(let oe=0;oe<K;oe++){const $=G[oe];de($[0]+z*d,$[1]+z*d,$[2]+z*d)}}i.addGroup(I,s.length/3-I,0)}function me(){const I=s.length/3;let oe=0;we(C,oe),oe+=C.length;for(let $=0,ce=D.length;$<ce;$++){const Z=D[$];we(Z,oe),oe+=Z.length}i.addGroup(I,s.length/3-I,1)}function we(I,oe){let $=I.length;for(;--$>=0;){const ce=$;let Z=$-1;Z<0&&(Z=I.length-1);for(let Ae=0,he=d+m*2;Ae<he;Ae++){const R=z*Ae,w=z*(Ae+1),O=oe+ce+R,ne=oe+Z+R,te=oe+Z+w,ie=oe+ce+w;Te(O,ne,te,ie)}}}function se(I,oe,$){c.push(I),c.push(oe),c.push($)}function de(I,oe,$){ve(I),ve(oe),ve($);const ce=s.length/3,Z=y.generateTopUV(i,s,ce-3,ce-2,ce-1);Me(Z[0]),Me(Z[1]),Me(Z[2])}function Te(I,oe,$,ce){ve(I),ve(oe),ve(ce),ve(oe),ve($),ve(ce);const Z=s.length/3,Ae=y.generateSideWallUV(i,s,Z-6,Z-3,Z-2,Z-1);Me(Ae[0]),Me(Ae[1]),Me(Ae[3]),Me(Ae[1]),Me(Ae[2]),Me(Ae[3])}function ve(I){s.push(c[I*3+0]),s.push(c[I*3+1]),s.push(c[I*3+2])}function Me(I){r.push(I.x),r.push(I.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return N_(t,i,e)}static fromJSON(e,t){const i=[];for(let r=0,o=e.shapes.length;r<o;r++){const a=t[e.shapes[r]];i.push(a)}const s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new zo[s.type]().fromJSON(s)),new Ht(i,e.options)}}const U_={generateTopUV:function(n,e,t,i,s){const r=e[t*3],o=e[t*3+1],a=e[i*3],c=e[i*3+1],l=e[s*3],d=e[s*3+1];return[new Q(r,o),new Q(a,c),new Q(l,d)]},generateSideWallUV:function(n,e,t,i,s,r){const o=e[t*3],a=e[t*3+1],c=e[t*3+2],l=e[i*3],d=e[i*3+1],h=e[i*3+2],u=e[s*3],f=e[s*3+1],g=e[s*3+2],_=e[r*3],m=e[r*3+1],p=e[r*3+2];return Math.abs(a-d)<Math.abs(o-l)?[new Q(o,1-c),new Q(l,1-h),new Q(u,1-g),new Q(_,1-p)]:[new Q(a,1-c),new Q(d,1-h),new Q(f,1-g),new Q(m,1-p)]}};function N_(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){const r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}class Mn extends Ot{constructor(e=.5,t=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],d=[];let h=e;const u=(t-e)/s,f=new M,g=new Q;for(let _=0;_<=s;_++){for(let m=0;m<=i;m++){const p=r+m/i*o;f.x=h*Math.cos(p),f.y=h*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),g.x=(f.x/t+1)/2,g.y=(f.y/t+1)/2,d.push(g.x,g.y)}h+=u}for(let _=0;_<s;_++){const m=_*(i+1);for(let p=0;p<i;p++){const y=p+m,x=y,v=y+i+1,E=y+i+2,b=y+1;a.push(x,v,b),a.push(v,E,b)}}this.setIndex(a),this.setAttribute("position",new nt(c,3)),this.setAttribute("normal",new nt(l,3)),this.setAttribute("uv",new nt(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Mn(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}}class Ar extends Ot{constructor(e=new Yt([new Q(0,.5),new Q(-.5,-.5),new Q(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};const i=[],s=[],r=[],o=[];let a=0,c=0;if(Array.isArray(e)===!1)l(e);else for(let d=0;d<e.length;d++)l(e[d]),this.addGroup(a,c,d),a+=c,c=0;this.setIndex(i),this.setAttribute("position",new nt(s,3)),this.setAttribute("normal",new nt(r,3)),this.setAttribute("uv",new nt(o,2));function l(d){const h=s.length/3,u=d.extractPoints(t);let f=u.shape;const g=u.holes;Yn.isClockWise(f)===!1&&(f=f.reverse());for(let m=0,p=g.length;m<p;m++){const y=g[m];Yn.isClockWise(y)===!0&&(g[m]=y.reverse())}const _=Yn.triangulateShape(f,g);for(let m=0,p=g.length;m<p;m++){const y=g[m];f=f.concat(y)}for(let m=0,p=f.length;m<p;m++){const y=f[m];s.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let m=0,p=_.length;m<p;m++){const y=_[m],x=y[0]+h,v=y[1]+h,E=y[2]+h;i.push(x,v,E),c+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){const e=super.toJSON(),t=this.parameters.shapes;return O_(t,e)}static fromJSON(e,t){const i=[];for(let s=0,r=e.shapes.length;s<r;s++){const o=t[e.shapes[s]];i.push(o)}return new Ar(i,e.curveSegments)}}function O_(n,e){if(e.shapes=[],Array.isArray(n))for(let t=0,i=n.length;t<i;t++){const s=n[t];e.shapes.push(s.uuid)}else e.shapes.push(n.uuid);return e}class cn extends Ot{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const d=[],h=new M,u=new M,f=[],g=[],_=[],m=[];for(let p=0;p<=i;p++){const y=[],x=p/i;let v=0;p===0&&o===0?v=.5/t:p===i&&c===Math.PI&&(v=-.5/t);for(let E=0;E<=t;E++){const b=E/t;h.x=-e*Math.cos(s+b*r)*Math.sin(o+x*a),h.y=e*Math.cos(o+x*a),h.z=e*Math.sin(s+b*r)*Math.sin(o+x*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),m.push(b+v,1-x),y.push(l++)}d.push(y)}for(let p=0;p<i;p++)for(let y=0;y<t;y++){const x=d[p][y+1],v=d[p][y],E=d[p+1][y],b=d[p+1][y+1];(p!==0||o>0)&&f.push(x,v,b),(p!==i-1||c<Math.PI)&&f.push(v,E,b)}this.setIndex(f),this.setAttribute("position",new nt(g,3)),this.setAttribute("normal",new nt(_,3)),this.setAttribute("uv",new nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new cn(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}}class Nt extends es{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Je(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Je(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=jl,this.normalScale=new Q(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class or extends Nt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Q(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return bt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Je(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Je(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Je(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}}class ca extends Ut{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Je(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}}class qM extends ca{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ut.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Je(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const mo=new at,Jc=new M,Qc=new M;class Eh{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Q(512,512),this.map=null,this.mapPass=null,this.matrix=new at,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ia,this._frameExtents=new Q(1,1),this._viewportCount=1,this._viewports=[new ut(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,i=this.matrix;Jc.setFromMatrixPosition(e.matrixWorld),t.position.copy(Jc),Qc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Qc),t.updateMatrixWorld(),mo.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(mo),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(mo)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const el=new at,ds=new M,go=new M;class F_ extends Eh{constructor(){super(new rn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Q(4,2),this._viewportCount=6,this._viewports=[new ut(2,1,1,1),new ut(0,1,1,1),new ut(3,1,1,1),new ut(1,1,1,1),new ut(3,0,1,1),new ut(1,0,1,1)],this._cubeDirections=[new M(1,0,0),new M(-1,0,0),new M(0,0,1),new M(0,0,-1),new M(0,1,0),new M(0,-1,0)],this._cubeUps=[new M(0,1,0),new M(0,1,0),new M(0,1,0),new M(0,1,0),new M(0,0,1),new M(0,0,-1)]}updateMatrices(e,t=0){const i=this.camera,s=this.matrix,r=e.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),ds.setFromMatrixPosition(e.matrixWorld),i.position.copy(ds),go.copy(i.position),go.add(this._cubeDirections[t]),i.up.copy(this._cubeUps[t]),i.lookAt(go),i.updateMatrixWorld(),s.makeTranslation(-ds.x,-ds.y,-ds.z),el.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(el)}}class YM extends ca{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new F_}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class B_ extends Eh{constructor(){super(new dh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class ZM extends ca{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ut.DEFAULT_UP),this.updateMatrix(),this.target=new Ut,this.shadow=new B_}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}const la="\\[\\]\\.:\\/",z_=new RegExp("["+la+"]","g"),ha="[^"+la+"]",H_="[^"+la.replace("\\.","")+"]",G_=/((?:WC+[\/:])*)/.source.replace("WC",ha),V_=/(WCOD+)?/.source.replace("WCOD",H_),W_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ha),k_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ha),X_=new RegExp("^"+G_+V_+W_+k_+"$"),q_=["material","materials","bones","map"];class Y_{constructor(e,t,i){const s=i||rt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();const i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){const i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){const e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}}class rt{constructor(e,t,i){this.path=t,this.parsedPath=i||rt.parseTrackName(t),this.node=rt.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new rt.Composite(e,t,i):new rt(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(z_,"")}static parseTrackName(e){const t=X_.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);const i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=i.nodeName.substring(s+1);q_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){const i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){const i=function(r){for(let o=0;o<r.length;o++){const a=r[o];if(a.name===t||a.uuid===t)return a;const c=i(a.children);if(c)return c}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){const i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node;const t=this.parsedPath,i=t.objectName,s=t.propertyName;let r=t.propertyIndex;if(e||(e=rt.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let l=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===l){l=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(l!==void 0){if(e[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}const o=e[s];if(o===void 0){const l=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}rt.Composite=Y_;rt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};rt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};rt.prototype.GetterByBindingType=[rt.prototype._getValue_direct,rt.prototype._getValue_array,rt.prototype._getValue_arrayElement,rt.prototype._getValue_toArray];rt.prototype.SetterByBindingTypeAndVersioning=[[rt.prototype._setValue_direct,rt.prototype._setValue_direct_setNeedsUpdate,rt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_array,rt.prototype._setValue_array_setNeedsUpdate,rt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_arrayElement,rt.prototype._setValue_arrayElement_setNeedsUpdate,rt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[rt.prototype._setValue_fromArray,rt.prototype._setValue_fromArray_setNeedsUpdate,rt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class Th{constructor(e){this.value=e}clone(){return new Th(this.value.clone===void 0?this.value:this.value.clone())}}class KM{constructor(e,t,i=0,s=1/0){this.ray=new ih(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new na,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,i=[]){return Vo(e,this,i,t),i.sort(tl),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)Vo(e[s],this,i,t);return i.sort(tl),i}}function tl(n,e){return n.distance-e.distance}function Vo(n,e,t,i){if(n.layers.test(e.layers)&&n.raycast(e,t),i===!0){const s=n.children;for(let r=0,o=s.length;r<o;r++)Vo(s[r],e,t,!0)}}class $M{constructor(e=1,t=0,i=0){return this.radius=e,this.phi=t,this.theta=i,this}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(bt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Jo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Jo);function Wo(n){return .25+n*.09}function ko(n,e){return`${Math.round(n)},${Math.round(e)}`}const Z_=ii,Y=$h,nr=Y/Z_,da=1.6,yt=-da,Oe=yt-1.1,K_=.3,mr=6,$_=mr+Oe+.9,bs=8.5;class nl{constructor(e){Le(this,"width");Le(this,"depth");Le(this,"gridWidth");Le(this,"gridDepth");Le(this,"sizeKey");const t=Nl(e);this.sizeKey=`${e.cols}x${e.rows}:${t.width}x${t.height}`,this.width=t.width,this.depth=t.height,this.gridWidth=e.cols*Y,this.gridDepth=e.rows*Y}x(e){return e*nr-this.gridWidth/2}z(e){return e*nr-this.gridDepth/2}point(e,t,i=0){return new M(this.x(e),i,this.z(t))}toPx(e,t){return{x:(e+this.gridWidth/2)/nr,y:(t+this.gridDepth/2)/nr}}}const j_=new M(0,1,0);class il{constructor(e){Le(this,"solderedHoles",new Map);Le(this,"unitCylinder",new wt(1,1,1,14,1));Le(this,"unitSphere",new cn(1,16,12));Le(this,"unitBox",new ts(1,1,1));Le(this,"materials",new Map);this.frame=e}capture(e){const t=this.solderedHoles;this.solderedHoles=new Map;try{return{built:e(),holes:Array.from(this.solderedHoles.values())}}finally{this.solderedHoles=t}}isShared(e){return e===this.unitCylinder||e===this.unitSphere||e===this.unitBox||e instanceof es&&this.materials.get(e.userData.kitKey)===e}isPinMaterial(e){if(Array.isArray(e))return!1;const t=e.userData.kitKey;return(t==="lead"||t==="gold-pin")&&this.materials.get(t)===e}dispose(){for(const e of this.materials.values())e.dispose();this.materials.clear();for(const e of[this.unitCylinder,this.unitSphere,this.unitBox])e.dispose()}standard(e,t){let i=this.materials.get(e);return i||(i=new Nt(t),i.userData.kitKey=e,this.materials.set(e,i)),i}get leadMaterial(){return this.standard("lead",{color:"#d3d7dc",metalness:1,roughness:.32})}get blackPlasticMaterial(){return this.standard("black-plastic",{color:"#1c1f23",roughness:.55})}solder(e,t,i=!1){this.solderedHoles.set(ko(e,t),{px:e,py:t,x:this.frame.x(e),z:this.frame.z(t),top:i})}rod(e,t,i,s){const r=new M().subVectors(t,e),o=r.length();if(o<1e-4)return null;const a=new pe(this.unitCylinder,s);return a.scale.set(i,o,i),a.position.copy(e).addScaledVector(r,.5),a.quaternion.copy(new vi().setFromUnitVectors(j_,r.normalize())),a.castShadow=!0,a}ball(e,t,i){const s=new pe(this.unitSphere,i);return s.scale.setScalar(t),s.position.copy(e),s.castShadow=!0,s}box(e,t,i,s,r){const o=new pe(this.unitBox,s);return o.scale.set(e,t,i),o.position.copy(r),o.castShadow=!0,o.receiveShadow=!0,o}bentWire(e,t,i){const s=new ae;for(let r=0;r<e.length-1;r++){const o=this.rod(e[r],e[r+1],t,i);o&&s.add(o),r>0&&s.add(this.ball(e[r],t,i))}return s}lead(e){return this.bentWire(e,K_,this.leadMaterial)}}function di(n,e,t=10){const i=[],s=[],r=[],o=Array.from({length:t},(c,l)=>l/t*Math.PI*2);for(const c of n){const l=c.filter((_,m)=>m===0||_.distanceToSquared(c[m-1])>1e-10);if(l.length<2)continue;const d=l.slice(1).map((_,m)=>_.clone().sub(l[m]).normalize()),h=d[0];let u=Math.abs(h.y)<.9?new M(0,1,0):new M(1,0,0);u=u.sub(h.clone().multiplyScalar(u.dot(h))).normalize();let f=h;const g=i.length/3;for(let _=0;_<l.length;_++){const m=d[Math.max(0,_-1)],p=d[Math.min(d.length-1,_)],y=m.clone().add(p);y.lengthSq()<1e-8&&y.copy(p),y.normalize(),u.applyQuaternion(new vi().setFromUnitVectors(f,y)),u.sub(y.clone().multiplyScalar(u.dot(y))).normalize(),f=y;const x=new M().crossVectors(y,u),v=Math.max(.25,y.dot(p)),E=p.clone().sub(m),b=E.lengthSq()>1e-8&&v<.9999?1/v-1:0;b&&E.normalize();for(const T of o){const L=u.clone().multiplyScalar(Math.cos(T)).addScaledVector(x,Math.sin(T));b&&L.addScaledVector(E,L.dot(E)*b);const S=l[_].clone().addScaledVector(L,e);i.push(S.x,S.y,S.z);const A=L.normalize();s.push(A.x,A.y,A.z)}}for(let _=0;_<l.length-1;_++)for(let m=0;m<t;m++){const p=g+_*t+m,y=g+_*t+(m+1)%t,x=p+t,v=y+t;r.push(p,y,x,y,v,x)}for(const[_,m,p]of[[0,d[0].clone().negate(),!0],[l.length-1,d[d.length-1],!1]]){const y=i.length/3;i.push(l[_].x,l[_].y,l[_].z),s.push(m.x,m.y,m.z);for(let x=0;x<t;x++){const v=g+_*t+x;i.push(i[v*3],i[v*3+1],i[v*3+2]),s.push(m.x,m.y,m.z)}for(let x=0;x<t;x++){const v=y+1+x,E=y+1+(x+1)%t;p?r.push(y,E,v):r.push(y,v,E)}}}const a=new Ot;return a.setAttribute("position",new nt(i,3)),a.setAttribute("normal",new nt(s,3)),a.setIndex(r),a.computeBoundingSphere(),a}function Ln(n,e,t){const i=document.createElement("canvas");i.width=Math.max(2,Math.round(n)),i.height=Math.max(2,Math.round(e));const s=i.getContext("2d");s&&t(s,i.width,i.height);const r=new i_(i);return r.colorSpace=It,r.anisotropy=8,r}const ws="Inter, Arial, sans-serif";function Ah(n,e,t,i,s="600"){let r=i;n.font=`${s} ${r}px ${ws}`;const o=n.measureText(e).width;return o>t&&(r=Math.max(4,r*t/o),n.font=`${s} ${r}px ${ws}`),r}const sl=48;function Zt(n,e,t,i){const s=Ln(e*sl,t*sl,(o,a,c)=>{Ah(o,n,a*.92,c*.8),o.fillStyle=i,o.textAlign="center",o.textBaseline="middle",o.fillText(n,a/2,c/2)}),r=new Nt({map:s,transparent:!0,roughness:.7,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4});return new pe(new an(e,t),r)}const gi=([n,e])=>({x:pt(n),y:pt(e)}),J_=n=>[n.ref,n.part,n.value].filter(Boolean).join(" ");function Q_(n){return new Map(Jh(n).map(e=>[e.ref,J_(e)]))}function ex(n){const{board:e}=n;return{board:e,dots:jh(n.board).map(gi)}}function tx(n){return{points:Mr(n).map(gi),holes:$o(n).map(gi)}}function nx(n,e=n.ref){const{x:t,y:i}=gi(n.at);return{label:e,name:n.name,mounting:n.mounting,widthPin:Math.max(2,n.widthPin),heightPin:n.heightPin,rotationAngle:n.rotation,pinDescription:n.pinDescription,category:n.category,left:t,top:i}}function ix(n,e=n.ref){const t=gi(n.from),i=gi(n.to);return{label:e,definitionId:n.definitionId,value:n.value,color:n.color,startX:t.x,startY:t.y,endX:i.x,endY:i.y}}function sx(n,e=n.ref){const t=gi(n.at);return{label:e,definitionId:n.definitionId,mounting:n.mounting,...n.custom?{custom:n.custom}:{},...n.pinDescription?{pinDescription:n.pinDescription}:{},value:n.value,rotationAngle:n.rotation,anchorX:t.x,anchorY:t.y,rows:n.rows,cols:n.cols}}const gn=.015,Ji=Qh/2,Rh=.95;function Es(n,e,t){const i=-n/2,s=-e/2,r=new Yt;return t?(r.moveTo(i+t,s),r.lineTo(i+n-t,s),r.quadraticCurveTo(i+n,s,i+n,s+t),r.lineTo(i+n,s+e-t),r.quadraticCurveTo(i+n,s+e,i+n-t,s+e),r.lineTo(i+t,s+e),r.quadraticCurveTo(i,s+e,i,s+e-t),r.lineTo(i,s+t),r.quadraticCurveTo(i,s,i+t,s),r):(r.moveTo(i,s),r.lineTo(i+n,s),r.lineTo(i+n,s+e),r.lineTo(i,s+e),r.closePath(),r)}function Cn(n,e,t){const i=new ra(n,e,t.length),s=new at;return t.forEach((r,o)=>i.setMatrixAt(o,s.makeTranslation(r.x,r.y,r.z))),i.receiveShadow=!0,i}const Ph="#c98a4f",rx="#0e5a27",ox="#7a5230";function Ch(n=0,e=0,t=Ji){return new pi().absarc(n,e,t,0,Math.PI*2,!0)}function ax(n,e,t){var h;const i=e.appearance,s=(i==null?void 0:i.rounded)===!1?0:Ol,r=Es(n.width,n.depth,s);if(i!=null&&i.mounting)for(const{x:u,y:f}of td(e))r.holes.push(Ch(u,f,rd/2));t&&r.holes.push(Es(n.gridWidth,n.gridDepth,0));const o=new Ht(r,{depth:da,bevelEnabled:!1,curveSegments:10});o.rotateX(Math.PI/2);const a=(h=i==null?void 0:i.color)!=null?h:e.type==="perfboard"?rx:ox,c=new Nt({color:a,roughness:.78});i&&(c.envMapIntensity=.45,c.color.multiplyScalar(.72));const l=i?[c,new Nt({color:i.sides==="double"?"#817658":"#734d2c",roughness:.9})]:c,d=new pe(o,l);return d.receiveShadow=!0,{slab:d,mask:c}}function Lh(n,e){const t=Es(n,n,e);return t.holes.push(Ch()),new Ar(t,10).rotateX(-Math.PI/2)}function cx(n,e,t,i){const s=new ae,r=Lh(Y,0),o=e.map(l=>n.point(l.x,l.y,0));s.add(Cn(r,t,o)),s.add(Cn(r.clone().rotateX(Math.PI),t,o).translateY(yt));const a=new wt(Ji,Ji,da,20,1,!0),c=new Nt({color:i?"#25251e":"#1d170f",metalness:i?.3:0,roughness:.9,side:qt});return s.add(Cn(a,c,o).translateY(yt/2)),s}function lx(n,e,t,i){const s=new ae,r=e.appearance,o=new Nt({color:r?Fl[r.finish].metal:Ph,metalness:r?.83:1,roughness:.38,side:Mt}),a=[],c=[],l=[];for(const u of t){const f=r&&nd(r.pads,...jo(u))?c:a;for(const g of[gn,yt-gn])e.type==="perfboard"&&(g<0||(r==null?void 0:r.sides)!=="single")&&f.push(n.point(u.x,u.y,g)),i||l.push(n.point(u.x,u.y,g+Math.sign(g)*.002))}const d=r&&id(e,r);if(d){const u=Es(d.width,d.height,Nr/2),f=d.centers.map(({x:g,y:_})=>new M(g,yt-gn,_));if(r.sides==="double")for(const{x:g,y:_}of d.centers)f.push(new M(g,gn,_));s.add(Cn(new Ar(u).rotateX(-Math.PI/2),o,f))}const h=r?Nr/2:Rh;if(a.length&&s.add(Cn(new Mn(Ji,h,24).rotateX(-Math.PI/2),o,a)),c.length&&s.add(Cn(Lh(Nr,.08),o,c)),l.length){const u=new fn({color:"#040604",side:Mt});s.add(Cn(new As(Ji,16).rotateX(-Math.PI/2),u,l))}return s}function rl(n,e,t,i){const{width:s,depth:r}=n,o=Math.min(20,2048/Math.max(s,r)),a=Ln(s*o,r*o,(h,u,f)=>{h.translate(u/2,f/2),h.textAlign="center",h.textBaseline="middle",h.fillStyle=t;for(const g of sd(e,i))h.font=`600 ${g.size*o}px ${ws}`,h.fillText(g.text,g.x*o,g.y*o,g.maxWidth*o)}),c=new an(s,r).rotateX(-Math.PI/2);i&&c.rotateZ(Math.PI);const l=new Nt({map:a,transparent:!0,depthWrite:!1,roughness:.8}),d=new pe(c,l);return d.position.y=i?yt-gn:gn,d}function hx(n,e,t){const i=new ae,s=e.appearance,r=s&&Nl(e).bordered,o=!!r&&e.type==="perfboard",{slab:a,mask:c}=ax(n,e,o);if(i.add(a),o&&i.add(cx(n,t,c,(s==null?void 0:s.sides)==="double")),i.add(lx(n,e,t,o)),r&&s.silk!=="none"){const l=ed(s);i.add(rl(n,e,l,!1),rl(n,e,l,!0))}return i}const ol=cd*Y,_o=ld*Y,dx=.4;function ux(n,e,t){const i=[];let s=n;for(const r of[...t].sort((o,a)=>o-a))r-_o/2>s&&i.push([s,r-_o/2]),s=Math.max(s,r+_o/2);return e>s&&i.push([s,e]),i}function fx(n,e,t){const i=new ae,s=e.appearance?Fl[e.appearance.finish].metal:Ph,r=new Nt({color:s,metalness:1,roughness:.38,side:Mt}),o=yt-gn,a=e.strips==="horizontal",c=Array.from(new Set(t.map(h=>a?h.y:h.x))),l=(a?n.gridWidth:n.gridDepth)/2-dx,d=e.cuts.map(([h,u])=>({x:pt(h),y:pt(u)}));for(const h of c){const u=d.filter(f=>(a?f.y:f.x)===h).map(f=>a?n.x(f.x):n.z(f.y));for(const[f,g]of ux(-l,l,u)){const _=g-f,m=a?new an(_,ol):new an(ol,_);m.rotateX(Math.PI/2);const p=new pe(m,r),y=(f+g)/2;p.position.set(a?y:n.x(h),o,a?n.z(h):y),p.receiveShadow=!0,i.add(p)}}return i}function px(n,{board:e,dots:t}){const{frame:i}=n;if(e.type==="breadboard")return _x(i,e.size,t);const s=hx(i,e,t);return e.type==="stripboard"&&s.add(fx(i,e,t)),s}const mx=8.5,gx="#eeebe2",al=1.05;function _x(n,e,t){const i=new ae,s=new Ht(Es(n.width,n.depth,Ol),{depth:mx,bevelEnabled:!1,curveSegments:6});s.rotateX(Math.PI/2);const r=new pe(s,new Nt({color:gx,roughness:.62}));r.receiveShadow=!0,i.add(r);const o=gn,a=new an(al,al).rotateX(-Math.PI/2),c=new fn({color:"#2a2926"}),l=new ra(a,c,t.length),d=new at;t.forEach((v,E)=>{const b=n.point(v.x,v.y,o+.002);l.setMatrixAt(E,d.makeTranslation(b.x,b.y,b.z))}),i.add(l);const h=od(e),u=v=>pt(v),[f,g]=h.channel,_=n.z(u(f)-9),m=n.z(u(g)+9),p=n.x(u(0)+25),y=n.x(u(h.columns+1)-25),x=new pe(new an(y-p,m-_).rotateX(-Math.PI/2),new Nt({color:"#d8d4c8",roughness:.8}));x.position.set((p+y)/2,o,(_+m)/2),i.add(x);for(const v of h.rails){const E=h.rails.find(D=>D.side===v.side&&D!==v),b=E&&E.row>v.row?-1:1,T=n.z(u(v.row)+b*18),L=n.x(u(v.cols[0])-20),S=n.x(u(v.cols[v.cols.length-1])+20),A=new pe(new an(S-L,.35).rotateX(-Math.PI/2),new fn({color:v.sign==="+"?"#d63a3a":"#2f62c9"}));A.position.set((L+S)/2,o,T),i.add(A)}return i}const xx=.5,vx=.45;function Mx(n,e){const t=n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22}),i=di([e.points.map(r=>n.frame.point(r.x,r.y,0))],xx,12);i.scale(1,vx,1);const s=new pe(i,t);s.position.y=yt-gn,s.castShadow=!0;for(const r of e.holes)n.solder(r.x,r.y);return s}function yx(n,e=Array.from(n.solderedHoles.values())){if(e.length===0)return null;const t=[new Q(Rh,0),new Q(.86,.18),new Q(.66,.42),new Q(.46,.68),new Q(.34,.92),new Q(0,1)],i=new Mi(t,20).rotateX(Math.PI),s=new Nt({color:"#d7dbe0",metalness:1,roughness:.22}),r=new ae,o=new As(Ji+.25,24).rotateX(-Math.PI/2);for(const a of[!1,!0]){const c=e.filter(d=>!!d.top===a);if(!c.length)continue;const l=new ae;l.add(Cn(i,s,c.map(d=>new M(d.x,yt-gn,d.z)))),l.add(Cn(o,s,c.map(d=>new M(d.x,gn+.004,d.z)))),a&&(l.scale.y=-1,l.position.y=yt),r.add(l)}return r}const Sx=.8,bx=.3,wx=.26,Ex=2.6;function cl(n,e){let t=e;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>=t)return[n[i-1].clone().lerp(n[i],s?t/s:0),...n.slice(i)];t-=s}return n.slice(-1)}function Tx(n){return n.reduce((e,t,i)=>i?e+t.distanceTo(n[i-1]):0,0)}function Ax(n,e){const{frame:t}=n,i=new ae,s=n.standard("wire-conductor",{color:"#d0d4d8",metalness:1,roughness:.3}),r=n.standard(`wire:${e.color}`,{color:e.color,roughness:.45}),{line:o,radius:a,joined:c,fitted:l,onPin:d}=e,h=ad(e.width),u=h?h.diameterMm/2:wx,f=(v,E,b,T)=>{const L=new pe(di(v,E,T),b);return L.castShadow=!0,L.receiveShadow=!0,L},g=Math.min(Sx,Tx(o)*bx);let _=o;!c.from&&!l.from&&(_=cl(_,g)),!c.to&&!l.to&&(_=cl([..._].reverse(),g).reverse()),i.add(f([_],a,r,12));for(const[v,E]of[[c.from,o[0]],[c.to,o[o.length-1]]])v&&i.add(n.ball(E,a,r));const m=e.bottom?.4:yt-1.1,p=[...c.from||l.from?[]:[{hole:o[0],stripped:_[0]}],...c.to||l.to?[]:[{hole:o[o.length-1],stripped:_[_.length-1]}]],y=v=>p[v].hole===o[0]?d.from:d.to,x=p.map(({hole:v,stripped:E},b)=>y(b)?[E,new M(v.x,e.bottom?yt-u:E.y,v.z)]:[E,new M(v.x,E.y,v.z),new M(v.x,m,v.z)]);for(const v of[l.from,l.to])(v==null?void 0:v.kind)==="screw"&&x.push([v.opening,v.opening.clone().addScaledVector(v.inward,Ex)]);x.length&&i.add(f(x,u,s,8));for(const v of[l.from,l.to]){if((v==null?void 0:v.kind)!=="plug")continue;const E=v.pale?n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}):n.blackPlasticMaterial;i.add(n.box(v.across,Math.abs(v.top-v.base),v.deep,E,new M(v.at.x,(v.base+v.top)/2,v.at.z)))}return p.forEach(({hole:v},E)=>{if(y(E))i.add(n.ball(new M(v.x,v.y,v.z),a*1.15,n.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22})));else{const b=t.toPx(v.x,v.z);n.solder(Math.round(b.x),Math.round(b.y))}}),i}function ze(n){var a;const e=(a=n.bodyOutline)!=null?a:n.pinOffsets,t=n.bodyOutline?0:Y*.5,i=Math.min(...e.map(c=>c.dx*Y))-t,s=Math.max(...e.map(c=>c.dx*Y))+t,r=Math.min(...e.map(c=>c.dy*Y))-t,o=Math.max(...e.map(c=>c.dy*Y))+t;return{left:i,right:s,back:r,front:o,width:s-i,depth:o-r,centerX:(i+s)/2,centerZ:(r+o)/2}}function st(n,e,t,i,s=.6,r=.4){for(const o of t)n.add(e.box(s,i-Oe,r,e.leadMaterial,new M(o.dx*Y,(i+Oe)/2,o.dy*Y)))}function ye(n,e,t,i){const s=new pe(new wt(n,n,e,32),t);return s.position.copy(i),s.castShadow=!0,s}function Et(n,e,t,i,s,r="#e2e8f0"){const o=Zt(e,t,i,r);o.rotation.x=-Math.PI/2,o.position.copy(s),n.add(o)}function ua(n,e,t=bs){const i=new ae,s=Y-.04,r=1.05,o=(s-r)/2,a=n.standard("socket-contact",{color:"#b49a58",metalness:1,roughness:.4});for(const c of e){const l=c.dx*Y,d=c.dy*Y;i.add(n.box(s,t-1.5,s,n.blackPlasticMaterial,new M(l,(t-1.5)/2,d))),i.add(n.box(r,.08,r,a,new M(l,t-1.46,d)));for(const h of[-1,1])i.add(n.box(o,1.5,s,n.blackPlasticMaterial,new M(l+h*(s-o)/2,t-.75,d))),i.add(n.box(r,1.5,o,n.blackPlasticMaterial,new M(l,t-.75,d+h*(s-o)/2)))}return st(i,n,e,.2,.64,.64),i}const Rx="#1f2937",gr=2.5,_r=1.6,Rr=gr+_r;function fa(n,e,t,i,s,r=Rr+1.1){if(s){e.add(n.lead([new M(t,Oe,i),new M(t,r,i)]));return}const o=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});e.add(n.box(Y-.06,gr,Y-.06,n.blackPlasticMaterial,new M(t,gr/2,i))),e.add(n.box(.64,r-Oe,.64,o,new M(t,(r+Oe)/2,i)))}function Ih(n,e,t=e.name,i=!1,s=0){var f;const r=new ae,o=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22}),a=(f=e.bodyColor)!=null?f:Rx,c=n.standard(`custom-board:${a}`,{color:a,roughness:.45}),l=gr,d=Rr;for(const{dx:g,dy:_}of e.pinOffsets){const m=g*Y,p=_*Y;fa(n,r,m,p,i);const y=n.ball(new M(m,d,p),.8,o);y.scale.y=.45,r.add(y)}const h=ze(e);r.add(n.box(h.width,_r,h.depth-s,c,new M(h.centerX,l+_r/2,h.centerZ+s/2)));const u=Math.max(2,h.width*.8);return t&&Et(r,t,u,Math.min(2.4,h.depth*.5),new M(h.centerX,d+.01,h.centerZ),"#f1f5f9"),r}function Px(n,e){const{frame:t}=n,i=jo({x:e.left,y:e.top});return dd({at:i,widthPin:e.widthPin,heightPin:e.heightPin,rotation:e.rotationAngle}).map(({pin:s,at:[r,o],side:a})=>{const c=pt(r),l=pt(o);return{pin:s,px:c,py:l,x:t.x(c),z:t.z(l),side:a}})}const Xo={0:"top",90:"right",180:"bottom",270:"left"},Cx={0:[0,0],90:[1,0],180:[1,1],270:[0,1]};function Lx(n,e){const t=e.pinDescription[n.pin];return t?n.side==="right"||n.side==="bottom"?`${t}:${n.pin}`:`${n.pin}:${t}`:String(n.pin)}function Dh(n,e,t,i){const s=n.x1-n.x0,r=n.z1-n.z0,o=Math.min(40,2048/Math.max(s,r)),a=Ln(s*o,r*o,(c,l,d)=>{var b;const h=T=>(T-n.x0)*o,u=T=>(T-n.z0)*o;if(c.fillStyle=i.background,c.fillRect(0,0,l,d),i.pads)for(const T of t)c.fillStyle="#d8b25a",c.beginPath(),c.arc(h(T.x),u(T.z),.85*o,0,Math.PI*2),c.fill();if(i.notchColor){const T=Xo[e.rotationAngle],[L,S]=T==="top"?[l/2,0]:T==="bottom"?[l/2,d]:T==="left"?[0,d/2]:[l,d/2];c.fillStyle=i.notchColor,c.beginPath(),c.arc(L,S,1*o,0,Math.PI*2),c.fill();const[A,D]=Cx[e.rotationAngle];c.beginPath(),c.arc(A?l-1.1*o:1.1*o,D?d-1.1*o:1.1*o,.45*o,0,Math.PI*2),c.fill()}const f=.6*o,g=(i.pads?1.2:.35)*o;c.fillStyle=i.labelColor,c.font=`600 ${f}px ${ws}`;for(const T of t){const L=Lx(T,e),S=h(T.x),A=u(T.z);if(T.side==="left"||T.side==="right"){c.textBaseline="middle",c.textAlign=T.side==="left"?"left":"right";const D=T.side==="left"?Math.max(0,S)+g:Math.min(l,S)-g;c.fillText(L,D,A,l/2-g*1.5)}else{c.textAlign="center",c.textBaseline=T.side==="top"?"top":"bottom";const D=T.side==="top"?Math.max(0,A)+g:Math.min(d,A)-g;c.fillText(L,S,D,Y*o*.95)}}c.save();const _=(b=i.nameShift)!=null?b:0,m=Xo[e.rotationAngle],[p,y]=m==="top"?[0,d]:m==="bottom"?[0,-d]:m==="left"?[l,0]:[-l,0];c.translate(l/2+p*_,d/2+y*_);const x=d>l;x&&c.rotate(-Math.PI/2);const v=x?d:l,E=x?l:d;c.fillStyle=i.text,Ah(c,e.name,v*(_?.9-2.2*_:.62),Math.min(E*.22,2.2*o),"700"),c.textAlign="center",c.textBaseline="middle",c.fillText(e.name,0,0),c.restore()});return new Nt({map:a,roughness:i.pads?.45:.6})}function Uh(n,e){return[n,n,e,n,n,n]}function pa(n){const e=n.map(i=>i.x),t=n.map(i=>i.z);return{x0:Math.min(...e),x1:Math.max(...e),z0:Math.min(...t),z1:Math.max(...t)}}function Ix(n,e,t){const i=new ae,s=e.rotationAngle===0||e.rotationAngle===180,r=pa(t),o=.95,a=1.6,c=1.15,l=(b,T)=>{const L=(b+T)/2,S=Math.max(a/2,(T-b)/2-o);return[L-S,L+S]},[d,h]=s?l(r.x0,r.x1):[r.x0-c,r.x1+c],[u,f]=s?[r.z0-c,r.z1+c]:l(r.z0,r.z1),g={x0:d,x1:h,z0:u,z1:f},_=.55,m=3.2,p=n.standard("dip-epoxy",{color:"#1b1d20",roughness:.62}),y=Dh(g,e,t,{background:"#1b1d20",text:"#aab3bd",labelColor:"#7f8a96",notchColor:"#0c0d0f"});i.add(n.box(h-d,m,f-u,Uh(p,y),new M((d+h)/2,_+m/2,(u+f)/2)));const x=1.3,v=.4,E=.25;for(const b of t){const T=n.leadMaterial,L=b.side==="left"||b.side==="top"?-1:1;if(b.side==="left"||b.side==="right"){const S=L<0?d:h,A=Math.abs(b.x-S)+E/2;i.add(n.box(A,E,1.1,T,new M((S+b.x)/2+L*E/4,x,b.z))),i.add(n.box(E,x-v,1.1,T,new M(b.x,(x+v)/2,b.z))),i.add(n.box(E,v-Oe,.5,T,new M(b.x,(v+Oe)/2,b.z)))}else{const S=L<0?u:f,A=Math.abs(b.z-S)+E/2;i.add(n.box(1.1,E,A,T,new M(b.x,x,(S+b.z)/2+L*E/4))),i.add(n.box(1.1,x-v,E,T,new M(b.x,(x+v)/2,b.z))),i.add(n.box(.5,v-Oe,E,T,new M(b.x,(v+Oe)/2,b.z)))}}return i}function Dx(n,e,t){const i=new ae,s=e.rotationAngle===0||e.rotationAngle===180,r=pa(t),o=1.3,a=1.27,c=2.2,l=Xo[e.rotationAngle],d=s?{x0:r.x0-o,x1:r.x1+o,z0:r.z0-a-(l==="top"?c:0),z1:r.z1+a+(l==="bottom"?c:0)}:{x0:r.x0-a-(l==="left"?c:0),x1:r.x1+a+(l==="right"?c:0),z0:r.z0-o,z1:r.z1+o},h=1.6,u=Rr,f=u-h,g=n.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22});for(const S of t){fa(n,i,S.x,S.z,e.mounting==="wire-legs");const A=n.ball(new M(S.x,u,S.z),.8,g);A.scale.y=.45,i.add(A)}const _=n.standard("module-pcb",{color:"#1f4fa3",roughness:.45}),m=Dh(d,e,t,{background:"#1f4fa3",text:"#f1f5f9",labelColor:"#e8eef6",pads:!0,nameShift:.3}),p=(d.x0+d.x1)/2,y=(d.z0+d.z1)/2;i.add(n.box(d.x1-d.x0,h,d.z1-d.z0,Uh(_,m),new M(p,f+h/2,y)));const x=n.box(7,1.2,7,n.standard("qfp",{color:"#202327",roughness:.55}),new M(p,u+.6,y));x.rotation.y=Math.PI/4,i.add(x);const v=n.standard("usb-shell",{color:"#c9cfd6",metalness:1,roughness:.25}),E=7.5,b=2.7,T=9,L=(S,A,D)=>D?S+T/2-1:A-T/2+1;return l==="top"||l==="bottom"?i.add(n.box(E,b,T,v,new M(p,u+b/2,L(d.z0,d.z1,l==="top")))):i.add(n.box(T,b,E,v,new M(L(d.x0,d.x1,l==="left"),u+b/2,y))),i}function Ux(n,e){const t=Px(n,e);if(t.length===0)return null;for(const a of t)n.solder(a.px,a.py);const i=hd(e.category,e.name),s=i?Dx(n,e,t):Ix(n,e,t);if(e.mounting!=="socket"&&e.mounting!=="removable")return s;const r=i?bs:4.2,o=ua(n,t.map(a=>({dx:a.x/Y,dy:a.z/Y})),r);if(!i){const{x0:a,x1:c,z0:l,z1:d}=pa(t),h=e.rotationAngle%180===0;for(const u of h?[l,d]:[a,c])o.add(n.box(h?c-a:1.6,2,h?1.6:d-l,n.blackPlasticMaterial,new M(h?(a+c)/2:u,2,h?u:(l+d)/2)))}return s.position.y=r,o.add(s),o}function ll(n,e,t){const i=Math.min(1,Math.max(0,(t-n)/(e-n)));return i*i*(3-2*i)}function Nx(n,e){const t=Math.min(e,1-e)*n.length,i=n.radius*.45,s=t>=i?1:Math.sqrt(Math.max(0,1-Math.pow(1-t/i,2)));return n.radius*n.shape(e)*s}function hl(n,e,t,i){const s=Math.max(4,Math.round((t-e)*60)),r=[];for(let o=0;o<=s;o++){const a=e+(t-e)*o/s;r.push(new Q(Nx(n,a)+i,a*n.length))}return new Mi(r,28)}function Ox(n,e){var s;const t=new ae,i=new pe(hl(e,0,1,0),e.material);i.castShadow=!0,t.add(i);for(const r of(s=e.bands)!=null?s:[]){const o=n.standard(`band:${r.color}`,{color:r.color,roughness:.5}),a=new pe(hl(e,r.at-r.width/2,r.at+r.width/2,.04),o);t.add(a)}return t}const Fx=1;function ma(n,e,t){const i=new ae,s=Ox(n,t);if(e>=t.length+Fx*2){const r=t.radius+.35,o=(e-t.length)/2;s.rotation.z=-Math.PI/2,s.position.set(o,r,0),i.add(s),i.add(n.lead([new M(0,Oe,0),new M(0,r,0),new M(o+.3,r,0)])),i.add(n.lead([new M(e,Oe,0),new M(e,r,0),new M(o+t.length-.3,r,0)]))}else{const o=1+t.length,a=o+.9;s.position.set(0,1,0),i.add(s),i.add(n.lead([new M(0,Oe,0),new M(0,1+.3,0)])),i.add(n.lead([new M(0,o-.3,0),new M(0,a,0),new M(e,a,0),new M(e,Oe,0)]))}return i}const dl=[.192,.357,.52,.77],Bx="#2b2118";function zx(n){return 1-.14*(ll(.2,.3,n)*(1-ll(.7,.8,n)))}function Hx(n,e,t){const i=t?_i(t,"\u03A9"):void 0,s=i!==void 0&&i>0?fd(i):void 0,r=s?[s.digit1,s.digit2,s.multiplier,s.tolerance]:dl.map(()=>Bx);return ma(n,e,{length:6.2,radius:1.2,shape:zx,material:n.standard("resistor-body",{color:"#d6bd94",roughness:.6}),bands:dl.map((o,a)=>({at:o,width:.08,color:r[a]}))})}function Gx(n,e){return ma(n,e,{length:4.4,radius:1.1,shape:()=>1,material:n.standard("diode-body",{color:"#2b2f34",roughness:.35}),bands:[{at:.84,width:.12,color:"#cfd4da"}]})}const Vx=[.21,.4,.59,.78];function Wx(n,e){return ma(n,e,{length:6.6,radius:1.45,shape:t=>.84+.16*Math.max(...Vx.map(i=>Math.max(0,1-Math.abs(t-i)/.085))),material:n.standard("inductor-body",{color:"#3f3a34",roughness:.45})})}function Pr(n,e,t,i,s=0){const r=new ae,o=e/2,a=Math.min(o,t),c=Math.min(.8,i);for(const[l,d]of[[0,o-a],[e,o+a]]){const h=[new M(l,Oe,0),new M(l,c,0),new M(d,i,0)];s>0&&h.push(new M(d,i+s,0)),r.add(n.lead(h))}return r}function kx(n,e,t){var d;const i=new ae,s=wa.diameter/2,r=wa.thickness/2,o=2.2+s,a=new pe(new cn(1,32,20),n.standard("ceramic-body",{color:"#d99a4e",roughness:.62}));a.scale.set(s,s*.94,r),a.position.set(e/2,o,0),a.castShadow=!0,i.add(a),i.add(Pr(n,e,1.25,o-s*.7));const c=t?_i(t,"F"):void 0,l=c!==void 0&&c>0&&(d=pd(c))!=null?d:t;if(l)for(const h of[1,-1]){const u=Zt(l,2.8,1.5,"#3a2410");u.position.set(e/2,o,h*(r+.005)),h<0&&(u.rotation.y=Math.PI),i.add(u)}return i}function Xx(n,e,t,i){const s=new ae,r=t.diameter/2,o=t.height,a=.5,c=e/2,l=[new Q(0,0),new Q(r-.35,0),new Q(r,.3),new Q(r,o-1.5),new Q(r-.22,o-1.15),new Q(r,o-.8),new Q(r,o-.3),new Q(r-.3,o),new Q(0,o)],d=n.standard("electrolytic-sleeve",{color:"#34618f",roughness:.32}),h=new pe(new Mi(l,40),d);h.position.set(c,a,0),h.castShadow=!0,s.add(h);const u=Ln(256,256,(v,E,b)=>{v.fillStyle="#c3c9d1",v.fillRect(0,0,E,b),v.strokeStyle="#6b737d",v.lineWidth=7,v.lineCap="round",v.beginPath();for(const T of[-90,30,150]){const L=T*Math.PI/180;v.moveTo(E/2,b/2),v.lineTo(E/2+Math.cos(L)*E*.36,b/2+Math.sin(L)*b*.36)}v.stroke()}),f=new pe(new wt(r-.3,r-.3,.02,40),[n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35}),new Nt({map:u,metalness:.8,roughness:.35}),n.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35})]);f.position.set(c,a+o+.005,0),s.add(f);const g=o-2,_=Ln(64,512,(v,E,b)=>{v.fillStyle="#dfe6ee",v.fillRect(0,0,E,b),v.fillStyle="#34618f";for(let T=b*.12;T<b*.95;T+=b*.16)v.fillRect(E*.28,T,E*.44,b*.022)}),m=1.1,p=new pe(new wt(r+.03,r+.03,g,12,1,!0,Math.PI*1.5-m/2,m),new Nt({map:_,roughness:.32,side:Mt}));p.position.set(c,a+.4+g/2,0),s.add(p);const y=i?_i(i,"F"):void 0,x=y!==void 0?yr(y,"F"):i;if(x){const v=g/5/r,E=Ln(128,640,(T,L,S)=>{T.translate(L/2,S/2),T.rotate(-Math.PI/2),T.fillStyle="#e8eef5",T.textAlign="center",T.textBaseline="middle",T.font=`600 ${L*.62}px Inter, Arial, sans-serif`,T.fillText(x,0,0,S*.9)}),b=new pe(new wt(r+.03,r+.03,g,12,1,!0,-v/2,v),new Nt({map:E,transparent:!0,roughness:.32,depthWrite:!1}));b.position.copy(p.position),s.add(b)}return s.add(Pr(n,e,t.leadPitch/2,a+.2)),s}function ul(n,e,t,i=5){var T;const s=new ae,r=e/2,o=i/5,a=2.5*o,c=_d(i)/2,l=2.2,d=1*o,h=5.1*o,u=-2.5*o,f=Math.sqrt(c*c-u*u),g=Math.atan2(-f,u),_=new Yt;_.moveTo(u,-f),_.absarc(0,0,c,g,-g,!1),_.lineTo(u,-f);const m=new Ht(_,{depth:d,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=[new Q(a,0),new Q(a,h)];for(let L=1;L<=10;L++){const S=L/10*Math.PI/2;p.push(new Q(Math.cos(S)*a,h+Math.sin(S)*a))}let y;if(t==="rgb"){const L=Ln(96,8,(S,A,D)=>{["#ef4444","#22c55e","#3b82f6"].forEach((B,G)=>{S.fillStyle=B,S.fillRect(G*A/3,0,A/3,D)})});y=new or({map:L,emissiveMap:L,emissive:"#ffffff",emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.85})}else if(t){const L=(T=Bl(t))!=null?T:t;y=new or({color:L,emissive:L,emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.8})}else y=new or({color:"#eef3f8",roughness:.08,clearcoat:1,transparent:!0,opacity:.45});const x=new pe(m,y);x.position.set(r,l,0);const v=new pe(new Mi(p,40),y);v.position.set(r,l+d,0);for(const L of[x,v])L.castShadow=!0,s.add(L);s.add(Pr(n,e,1.27,l,3.4*o));const E=Math.min(r,1.27),b=n.standard("led-frame",{color:"#bfc5cc",metalness:1,roughness:.3});return s.add(n.box(1.5*o,1.1*o,.4,b,new M(r-E+.35*o,l+4*o,0))),s.add(n.box(.6*o,.6*o,.4,b,new M(r+E-.1,l+3.8*o,0))),s}const qx=.06,Yx={resistor:"#25292f",capacitor:"#b88a55",led:"#eef0ea",diode:"#2b2f34",plain:"#3a4046"};function Zx(n,e,t,i,s){var _,m,p;const r=md[t.smd],o=t.led?"led":t.symbol==="resistor"?"resistor":t.symbol==="capacitor"?"capacitor":(_=t.leadLabels)!=null&&_.includes("K")?"diode":"plain",a=new ae,c=e/2,l=r.length-2*r.terminal,d=((m=t.leadLabels)==null?void 0:m[0])==="K"?-1:1,h=o==="capacitor"?1:o==="led"?.75:r.height,u=n.standard(`smd-body:${o}`,{color:Yx[o],roughness:o==="capacitor"?.7:.45});if(r.shape==="sod"){const x=r.terminal+.5;for(const E of[-1,1])a.add(n.box(x,.15,r.terminalWidth,n.leadMaterial,new M(c+E*(r.length/2-x/2),.15/2,0)));a.add(n.box(l,h-.1,r.width,u,new M(c,.1+(h-.1)/2,0)));const v=n.standard("smd-band",{color:"#cfd4da",roughness:.5});a.add(n.box(.35,.02,r.width*.98,v,new M(c+d*(l/2-.45),h+.01,0)))}else{a.add(n.box(l,h,r.width,u,new M(c,h/2,0)));for(const y of[-1,1])a.add(n.box(r.terminal,h+.03,r.width+.03,n.leadMaterial,new M(c+y*(r.length/2-r.terminal/2),(h+.03)/2,0)))}if(o==="resistor"){const y=i?_i(i,"\u03A9"):void 0,x=y!==void 0?gd(y):void 0;if(x){const v=Zt(x,l*.9,r.width*.75,"#eef2f6");v.rotation.x=-Math.PI/2,v.position.set(c,h+.005,0),a.add(v)}}else if(o==="led"){const y=s&&s!=="rgb"?(p=Bl(s))!=null?p:s:void 0,x=new M(l*.55,.12,r.width*.7);if(s==="rgb")["#ef4444","#22c55e","#3b82f6"].forEach((E,b)=>{const T=n.standard(`smd-lens:${E}`,{color:E,emissive:E,emissiveIntensity:.35,roughness:.2});a.add(n.box(x.x/3,x.y,x.z,T,new M(c+(b-1)*x.x/3,h+x.y/2,0)))});else{const E=n.standard(`smd-lens:${y!=null?y:"clear"}`,y?{color:y,emissive:y,emissiveIntensity:.35,roughness:.2,transparent:!0,opacity:.9}:{color:"#f4f6f8",roughness:.15,transparent:!0,opacity:.75});a.add(n.box(x.x,x.y,x.z,E,new M(c,h+x.y/2,0)))}const v=n.standard("smd-cathode-mark",{color:"#22c55e",roughness:.5});a.add(n.box(.2,.02,r.width*.8,v,new M(c+d*(l/2-.25),h+.01,0)))}const f=new ae;f.add(a),f.rotation.x=Math.PI,f.position.y=yt-qx;const g=new ae;return g.add(f),g}function Kx(n,e){const t=new ae;return t.add(n.box(Math.max(2,e*.6),2,2,n.blackPlasticMaterial,new M(e/2,1.5,0))),t.add(Pr(n,e,Math.max(1,e*.3),.5)),t}function $x(n,e){const{frame:t}=n,i=t.point(e.startX,e.startY),s=t.point(e.endX,e.endY),r=i.distanceTo(s);if(r<.01)return null;n.solder(e.startX,e.startY),n.solder(e.endX,e.endY);let o;const a=ud(e.definitionId),c=a==null?void 0:a.can;if(a!=null&&a.smd)o=Zx(n,r,a,e.value,e.color);else if(c)o=Xx(n,r,c,e.value);else switch(e.definitionId){case"resistor":o=Hx(n,r,e.value);break;case"zener-diode":case"schottky-diode":case"diode":o=Gx(n,r);break;case"inductor":o=Wx(n,r);break;case"ceramic-capacitor":o=kx(n,r,e.value);break;case"led":o=ul(n,r,e.color);break;case"led-3mm":o=ul(n,r,e.color,3);break;default:o=Kx(n,r)}return o.position.copy(i),o.rotation.y=-Math.atan2(s.z-i.z,s.x-i.x),o}function jx(n,e){const t=new ae,i=ze(e),s=5,r=2.5,o=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(i.width,s,i.depth,n.blackPlasticMaterial,new M(i.centerX,s/2,i.centerZ)));const a=(c,l,d,h=n.blackPlasticMaterial)=>{const u=ye(c,l,h,new M(d,r,i.centerZ));return u.rotation.z=Math.PI/2,u};return t.add(a(3,1,i.right+.5)),t.add(a(1.8,.1,i.right+1.01,o)),st(t,n,e.pinOffsets,.6,.8,.4),t}function Jx(n,e){const t=new ae,[i,s]=e.pinOffsets.map(({dx:D,dy:B})=>({x:D*Y,z:B*Y})),r=(i.z+s.z)/2,o=.4,a=17.5,c=26.5,l=48.5,d=1.4,h=o+a,u=o+a/2,f=i.x-1.4*Y,g=f-8,_=g,m=_-l,p=(m+_)/2,y=n.standard("battery-9v-jacket",{color:"#1f2a3a",roughness:.45}),x=n.standard("battery-9v-stripe",{color:"#e8a33a",roughness:.45}),v=n.standard("battery-9v-metal",{color:"#b9c1ca",metalness:.95,roughness:.3}),E=(D,B=u,G=r)=>new M(D,B,G);t.add(n.box(l-2*d,a,c,y,E(p)));for(const D of[m+d/2,_-d/2])t.add(n.box(d,a-.3,c-.3,v,E(D)));for(const D of[-1,1])t.add(n.box(l-2*d,.12,.8,x,E(p,h+.06,r+D*(c/2-2.5))));Et(t,"9V",18,11,E(p-1.5,h+.02),"#f1f5f9"),Et(t,"+",3,3,E(_-4.2,h+.02,i.z),"#f1f5f9"),Et(t,"\u2212",3,3,E(_-4.2,h+.02,s.z),"#f1f5f9"),t.add(n.box(f-g,14,24,n.blackPlasticMaterial,E((g+f)/2)));const b=n.standard("battery-snap-red",{color:"#d63a32",roughness:.5}),T=n.standard("battery-snap-black",{color:"#232529",roughness:.5}),L=.65,S=2.4,A=1;for(const[D,B]of[[i,b],[s,T]]){const G=[E(f-.5,u,D.z),E(D.x-S,u,D.z)];for(let C=1;C<=6;C++){const N=C/6*Math.PI/2;G.push(E(D.x-S+S*Math.sin(N),u-S+S*Math.cos(N),D.z))}G.push(E(D.x,A,D.z)),t.add(n.bentWire(G,L,B)),t.add(n.lead([E(D.x,A+.5,D.z),E(D.x,Oe,D.z)]))}return t}function fl(n,e){const t=new ae,i=m=>new M(0,m,0),s=n.standard("post-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),r=n.standard(`post-plastic:${e}`,{color:e,roughness:.45}),o=n.standard(`post-knurl:${e}`,{color:e,roughness:.5,flatShading:!0}),a=n.standard("post-hole",{color:"#0c0e11",roughness:.9}),c=1.2;t.add(n.box(2.4,c-Oe,.5,n.leadMaterial,i((c+Oe)/2))),t.add(ye(3.2,.5,s,i(c+.25))),t.add(ye(2,3.2,s,i(c+.5+1.6)));const l=new pe(new wt(6.3,6.3,2.6,6),s);l.rotation.y=Math.PI/6,l.position.copy(i(c+.5+1.3)),l.castShadow=!0,t.add(l);const d=c+3.1,h=5,u=11;t.add(ye(4.5,h,r,i(d+h/2)));const f=d+h,g=new pe(new wt(5.5,5.5,u,24),o);g.position.copy(i(f+u/2)),g.castShadow=!0,t.add(g);const _=f+u;return t.add(ye(4.4,.4,r,i(_+.2))),t.add(ye(2.45,.2,s,i(_+.5))),t.add(ye(1.9,.3,a,i(_+.55))),t}function Qx(n,e,t){const i=new ae,s=f=>new M(0,f,0),r=n.standard("spacer-brass",{color:"#efb64d",metalness:.72,roughness:.32}),o=n.standard("spacer-nut",{color:"#c5ccd3",metalness:.8,roughness:.36}),a=n.standard("spacer-bore",{color:"#36200e",roughness:.9}),c=new Yt;for(let f=0;f<6;f++){const g=f*Math.PI/3,_=(t-.14)*Math.cos(g),m=(t-.14)*Math.sin(g);f===0?c.moveTo(_,m):c.lineTo(_,m)}c.closePath();const l=new pi;l.absarc(0,0,1.5,0,Math.PI*2,!0),c.holes.push(l);const d=new pe(new Ht(c,{depth:e-.24,bevelThickness:.12,bevelSize:.12,bevelSegments:1}),r);d.rotation.x=-Math.PI/2,d.position.y=.12,d.castShadow=!0,i.add(d);const h=[];for(let f=0;f<=14;f++)h.push(new Q(f%2?1.24:1.39,e-.15-f*.25));i.add(new pe(new Mi(h,24),a)),i.add(ye(1.4,.2,a,s(e-3.7)));const u=new pe(new wt(t,t,2.4,6),o);u.rotation.y=Math.PI/6,u.position.y=yt-1.2,u.castShadow=!0,i.add(u),i.add(ye(1.25,6,r,s(-3)));for(let f=-5.8;f<yt-2.4;f+=.5)i.add(ye(1.5,.24,r,s(f)));return i}const xr="#1c1f23",ui="#c7ced6",Cr="#2a5fbf",en="#d9b45b",ev="#b98a5f",Nh="#0c1116",Kt="#40464e",je=(n,e,t,i,s,r,o=0)=>({kind:"box",x:n,z:e,w:t,d:i,h:s,color:r,on:o}),tt=(n,e,t,i,s,r=0)=>({kind:"box",x:n,z:e,w:t,d:i,h:s,color:ui,metal:!0,on:r}),Ze=(n,e,t,i,s=1,r=0)=>je(n,e,t,i,s,xr,r),vt=(n,e,t,i,s,r=!1,o=0)=>({kind:"can",x:n,z:e,r:t,h:i,color:s,metal:r,on:o}),Qe=(n,e,t,i,s,r=0,o)=>({kind:"text",x:n,z:e,w:t,d:i,text:s,on:r,color:o}),Lt=(...n)=>n.map(([e,t])=>je(e,t,1.6,.8,.5,ev)),Qt=(n,...e)=>e.flatMap(([t,i])=>[vt(t,i,n+.35,.03,en,!0),vt(t,i,n,.04,Nh)]),pl=(n,e)=>[je(n,e,9.5,4.8,5,Cr),vt(n-3.4,e,.95,.3,en,!0,5),je(n-3.4,e,1.5,.28,.32,Kt,5)],tv=(n,e)=>[je(n,e,3.6,3.6,1.8,Cr),vt(n,e,1.05,.25,en,!0,1.8),je(n,e,1.6,.28,.27,Kt,1.8)],ml=(n,e)=>[vt(n,e,1.6,1.1,Cr),vt(n,e,.95,.15,en,!0,1.1),je(n,e,1.5,.26,.17,Kt,1.1)],xo=(n,e,t,i)=>[je(n,e,t,t,i,"#2b2e33"),vt(n,e,t*.4,.06,"#b6793d",!0,i),vt(n,e,t*.24,.1,"#3b3f45",!1,i)],vo=(n,e,t,i)=>[vt(n,e,t,i,"#1d2733"),vt(n,e,t*.88,.05,ui,!0,i),je(n,e,t*1.5,.18,.07,"#6c7681",i),je(n,e,.18,t*1.5,.07,"#6c7681",i)],nv=(n,e,t,i,s,r)=>[je(n,e,t*i,s,r,"#218454"),...Array.from({length:t},(o,a)=>{const c=n+(a-(t-1)/2)*i;return[vt(c,e-.8,i*.34,.08,"#0b261b",!1,r),vt(c,e-.8,i*.27,.14,ui,!0,r),je(c,e-.8,i*.42,.34,.16,Kt,r)]}).flat()];function Mo(n,e,t,i,s,r=!1,o=0){const c=[],l=r?i:t,d=r?t:i;for(let h=0;h<s;h++){const u=-l/2+h*l/(s-1);if(c.push(r?je(n,e+u,d,.55,.05,en,o):je(n+u,e,.55,d,.05,en,o)),h===s-1)continue;const f=(h%2===0?1:-1)*(d-.55)/2,g=l/(s-1),_=u+g/2;c.push(r?je(n+f,e+_,.55,g+.55,.05,en,o):je(n+_,e+f,g+.55,.55,.05,en,o))}return c}const iv=(n,e,t)=>{n.fillStyle="#05101a",n.fillRect(0,0,e,t),n.fillStyle="#f6d24b",n.fillRect(e*.06,t*.08,e*.6,t*.1),n.fillStyle="#58c8ee",[[.06,.8],[.06,.66],[.06,.74],[.06,.5]].forEach(([i,s],r)=>n.fillRect(e*i,t*(.32+r*.16),e*s,t*.07))},sv=(n,e,t)=>{n.fillStyle="#2146b0",n.fillRect(0,0,e,t);const i=16,s=2,r=e*.052,o=t*.38,a=(e-i*r)/(i+1),c=(t-s*o)/(s+1),l=["PERFBOARD","DESIGNER"];n.textAlign="center",n.textBaseline="middle",n.font=`600 ${o*.82}px monospace`;for(let d=0;d<s;d++)for(let h=0;h<i;h++){const u=a+h*(r+a),f=c+d*(o+c);n.fillStyle="#3a5fd0",n.fillRect(u,f,r,o);const g=l[d][h];g&&(n.fillStyle="#f4f7ff",n.fillText(g,u+r/2,f+o/2))}},gl=()=>[...Qt(1.1,[-11.6,-11.8],[11.6,-11.8],[-11.6,11.8],[11.6,11.8]),je(0,1.4,26.6,19.5,1,"#080b0f"),{kind:"screen",x:0,z:.4,w:21.8,d:11,paint:iv,on:1},je(0,12.6,7,2.2,.15,"#c98a33")];function rv(){return[tt(0,-1.3,16.1,25.4,.4,13.21),tt(0,-1.3,16.1,25.4,.4),tt(0,3.6,15.6,15.6,12.81,.4),Ze(0,-4.4,15.6,.4,12.81,.4),Ze(0,-9.3,15.6,9.4,2,.4),...[-1,1].flatMap(n=>[tt(n*7.925,-1.3,.25,25.4,12.81,.4),...[3,8.5].flatMap(e=>[je(n*8.075,-9.5,.05,7.5,2.2,Kt,e),tt(n*8.18,-10,.16,6.6,1.5,e+.35)]),Ze(n*7,-9.25,1.6,9.3,10.81,2.4),Ze(n*4.3,-9.25,3.8,9.3,2.4,10.81),je(n*5.8,-13.95,3,.1,1.5,n>0?"#65bc71":"#efb344",11.45),je(n*4.4,-10.7,3.8,5,.02,Kt,13.61),tt(n*4.4,-11,3,4.6,.03,13.63)]),...Array.from({length:8},(n,e)=>je((e-3.5)*1.02,-8,.44,6.8,.7,en,2.4)),Qe(0,-2.6,11,3,"HanRun",13.61,Kt),Qe(0,0,10,1.9,"HR961160C",13.61,Kt)]}const ov=(n,e,t)=>{n.scale(e/316,t/278),n.fillStyle="#f5f4ed",n.fillRect(0,0,316,278),n.fillStyle="#c63849",n.fillRect(0,0,316,12),n.fillRect(0,0,99,73),n.fillStyle="#ffffff",n.font="bold 28px Arial",n.fillText("SIM",22,53),n.fillStyle=xr,n.font="bold 36px Arial",n.fillText("SIM800L",128,55),n.fillStyle=Kt,n.fillText("CE",48,173),n.fillRect(19,96,268,7),n.fillRect(19,112,147,7),n.fillRect(19,218,119,7),n.fillRect(19,234,90,7),n.lineWidth=10,n.strokeStyle=Kt,n.stroke(new Path2D("M184 132h32v32h-32Z M255 132h32v32h-32Z M184 204h32v32h-32Z M233 127v49h-50 M280 181h-26v23h-20v36h23v-17h26v17 M217 188h17"))},Bi=-_r,av={"w5500-lite":3,"microsd-mini":2},Oh={"oled-ssd1306-i2c":gl(),"oled-ssd1306-spi":gl(),"lcd-1602":[...Qt(1.5,[-37.5,-15.5],[37.5,-15.5],[-37.5,15.5],[37.5,15.5]),{kind:"box",x:0,z:1,w:71,d:26,h:6.5,color:"#3a4048",metal:!0},{kind:"screen",x:0,z:1,w:64.5,d:14,paint:sv,on:6.5}],"mpu6050-gy521":[...Qt(1.2,[-8.4,-5.9],[8.4,-5.9]),Ze(0,-1.4,4,4,.9),Ze(5.4,1.9,3,1.6,1.1),...Lt([-5.2,-3.2],[-5.2,-1],[5.2,-3.2],[5.2,-1]),Qe(-1.5,3.3,11,2.2,"GY-521")],"bme280-i2c":[...Qt(1,[-3.9,-6],[3.9,-6]),tt(0,-3,2.5,2.5,.9),Ze(0,.9,2.8,1.4,.9),...Lt([-3.7,.9],[3.7,.9]),Qe(0,3.4,9,1.9,"BME280")],"bmp280-6pin":[...Qt(1,[-6,-4.4],[6,-4.4]),tt(0,-3,2,2,.8),...Lt([-3.6,-1],[3.6,-1]),Qe(0,1.3,10,2,"BMP280")],"ads1115-module":[...Qt(1.2,[-12.2,-7.2],[12.2,-7.2]),Ze(0,-3,3.6,2,1),...Lt([-6.5,.4],[-4.4,.4],[4.4,.4],[6.5,.4]),Qe(0,3.6,14,2.6,"ADS1115")],"esp-01":[...Mo(-1.9,-8.9,7.6,4.8,5,!0),Ze(0,-1.6,4.6,4.6,.9),Qe(0,-1.6,4,1.4,"8266",.9,"#c8d0d8"),Ze(1,4,3.2,1.6,1.2),tt(-4.8,-1.9,1.8,2.6,.9)],nrf24l01:[...Mo(10.9,0,4.8,12.4,6),Ze(.2,-2,3.6,3.6,.9),tt(-.5,3.9,8.6,3,2.3),Qe(-.5,3.9,7,1.7,"16.000",2.3,Kt),...Lt([5.4,-5],[5.4,-3.4],[5.4,-.5],[-4.8,-5],[-4.8,-3.4])],"hc-05":[je(0,-6.1,12.7,24,.9,"#2d7d58"),...Mo(0,-14.8,9.6,3.6,7,!1,.9),Ze(0,-7.2,5.6,5.6,.8,.9),Ze(0,-.2,4.6,2.2,.8,.9),Qe(0,9.2,9,2.4,"HC-05"),Ze(-3.8,12.9,2.4,1.5,1),tt(3.8,12.9,2.8,2.4,1.2)],"gps-neo6m":[...Qt(1.5,[-11,-16],[11,-16],[-11,13.2],[11,13.2]),tt(0,-5.4,12.6,12.2,2.4),Qe(0,-5.4,9,2.2,"NEO-6M",2.4,Kt),tt(-3,4.7,5,3.2,1.6),je(5.9,4.4,2.6,2.6,.5,en),vt(5.9,4.4,.8,.8,ui,!0,.5),Qe(0,12.3,7,2.2,"GPS")],"sim800l-evb":[...Qt(2,[-16.55,-10.55],[16.55,-10.55],[-16.55,10.55]),tt(-1.6,4,17.5,15.6,2.4),{kind:"screen",x:-1.6,z:4,w:16,d:14,paint:ov,on:2.4},Qe(-1.7,-6.7,17,2.7,"SIM800L EVB"),tt(-6.5,-10.8,3.3,3.1,.5),vt(-6.5,-10.8,1.3,1.1,en,!0,.5),vt(-6.5,-10.8,.7,.1,"#f9efd6",!1,1.6),je(-2.2,-11,2.5,1.3,.6,"#f3cf83"),je(1.6,-11,2.5,1.3,.6,"#a2e3be"),Ze(8,-9.7,3,4.6,1.8),Ze(11.8,-9.7,3,4.6,1.8),Ze(10.6,-.3,3.2,3.2),Ze(-13.7,1.6,4.3,7.8,3.5),Qe(-13.7,1.6,3.9,1.6,"1000",3.5),...Lt([-12.3,-6],[-12.3,-4.2],[9,-4.3],[12,-4.3],[9,2.7],[12,2.7],[12,5],[12,7]),Ze(-2.5,-5,15,16,1.4,Bi-1.4),tt(-2.5,-5,15.6,16,.3,Bi-1.7),...[-10,5].map(n=>tt(n,-5,.6,16,1.4,Bi-1.4)),...[-10,-3].flatMap(n=>[-7.5,-5,-2.5].map(e=>vt(e,n,.7,.05,Nh,!1,Bi-1.75)))],"w5500-lite":[...rv(),Qe(0,12.8,13,1.9,"W5500 Lite"),{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:xr,turn:Math.PI/4,on:Bi-1.2},tt(-6.1,3.3,2.5,3.2,.9,Bi-.9)],"ds3231-module":[...Qt(1.5,[-9,-17],[9,-17]),vt(0,-8.2,7.8,3.2,"#b7bec6",!0),vt(0,-8.2,6,.06,"#dbe0e5",!0,3.2),Qe(0,-8.2,8,2.4,"CR2032",3.28,Kt),Ze(-1,4.7,8.2,5.4,1.9),Qe(-1,4.7,7,1.8,"DS3231",1.9,"#c8d0d8"),Ze(6.6,3.9,3,2.2,1.2),...Lt([-7.4,10],[-5.3,10],[5.3,10],[7.4,10]),Qe(0,13.2,7,2.2,"RTC")],"microsd-module":[...Qt(1.3,[-10.4,-19.4],[10.4,-19.4],[-10.4,13.2],[10.4,13.2]),tt(0,-11.6,15.2,17.2,1.8),je(0,-12.6,11.2,10.6,.06,"#20242a",1.8),Qe(0,-12.6,8.5,2.4,"microSD",1.87),je(0,-4.6,13.2,2.6,.06,"#8b949e",1.8),Ze(-3,3.9,4.6,2.8,1.2),Ze(4.6,3.9,3,1.8,1.1),...Lt([-3,8.4],[1.5,8.4],[5,8.4]),Qe(0,12.8,12,2.6,"SD CARD")],"microsd-mini":[...Qt(1,[-7.15,4.8],[7.15,4.8]),Ze(0,-3.8,12.2,11.8,1.4),tt(0,-3.9,13,12.2,.3,1.4),...[-1,1].map(n=>tt(n*6.3,-3.9,.4,12.2,1.4)),Ze(-2.2,-6.4,6,2.3,.05,1.7),je(-2.4,-6.4,5.6,.35,.07,en,1.75),Qe(0,-1.8,9,2.5,"microSD",1.7,Kt),...Array.from({length:8},(n,e)=>tt(-4.2+e*1.12,2.4,.45,2.4,.3)),...[-4.2,-1.45,1.3,4.05].flatMap(n=>[tt(n,4.9,1.8,.8,.4),Ze(n,4.9,1.1,.8,.12,.4)])],"lm2596-module":[...vo(-16,0,3.8,7.5),...vo(16,0,3.8,7.5),...xo(-5.7,-3.1,8.6,4),Ze(5.4,-2.7,6.6,4.4,1.8),tt(5.4,-6,4.4,1.4,.45),Qe(5.4,-2.7,5.6,1.6,"LM2596",1.8,"#c8d0d8"),...pl(-3,6),Ze(9.2,5.6,3,2.4,1.4)],"mp1584-module":[...xo(4.3,-.5,6.3,3),Ze(-3.4,-2.7,3.6,2.4,1),Qe(-3.4,-2.7,3.2,1,"1584",1,"#c8d0d8"),...tv(-5,3),...Lt([-.2,3],[-.2,4.6])],"mt3608-module":[...xo(-6.8,0,6.3,3),Ze(1.2,-3,2.8,1.8,1),Qe(1.2,-3,2.5,.8,"3608",1,"#c8d0d8"),...pl(6,2.6),...Lt([-1,1.6],[-1,3.4],[10.5,-3.8],[10.5,-2.2])],"tp4056-module":[tt(-10,0,5.6,7.4,2.8),je(-12.85,0,.12,5.4,1.4,"#20242a",.7),Ze(-.7,0,4.4,3.2,1.4),Qe(-.7,0,3.8,1.1,"TP4056",1.4,"#c8d0d8"),je(-.7,-5.4,1.2,.8,.5,"#ef4444"),je(1.5,-5.4,1.2,.8,.5,"#3b82f6"),Ze(6.4,-2.3,2.8,1.8,1),Ze(6.4,2.3,2.3,2.3,1),...Lt([-2.8,5.4],[-.7,5.4],[1.4,5.4])],a4988:[Ze(0,-2,5,5,.9),Qe(0,-2,4.4,1.3,"A4988",.9,"#c8d0d8"),...ml(0,6.3),...Lt([-2.7,-7.1],[0,-7.1],[2.7,-7.1])],drv8825:[Ze(0,2,5,5,.9),Qe(0,2,4.4,1,"DRV8825",.9,"#c8d0d8"),...ml(0,-6.3),...Lt([-2.7,7.1],[0,7.1],[2.7,7.1])],"relay-module":[je(0,-4.2,15.2,19,15.5,Cr),Qe(0,-6.4,12,2.6,"SONGLE",15.5),Qe(0,-2.6,12.5,2.2,"SRD-05VDC",15.5),...nv(0,-20.4,3,6.35,7.6,10),Ze(-4,10.7,2.6,1.7,1),tt(2,10,3,2,1.2),vt(7,10.6,.65,.7,"#ef4444"),...Lt([-4.5,14.6],[-1,14.6],[3,14.6]),Qe(0,18.7,10,2.8,"RELAY")],"dfplayer-mini":[tt(0,-5.4,12.7,10.2,1.8),je(0,-6.2,9.6,6.6,.06,"#20242a",1.8),Qe(0,-6.2,5,2.4,"TF",1.87),Ze(0,4.4,4.9,3.2,1.2),...Lt([-4.6,8.5],[-1.5,8.5],[1.5,8.5],[4.6,8.5])],"arduino-pro-mini":[{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:xr,turn:Math.PI/4},Qe(0,0,4,1.4,"328P",1.2,"#c8d0d8"),tt(0,-10.5,4,2.8,1.3),vt(0,-10.5,.85,.4,"#2a2f36",!1,1.3),tt(0,10.8,3.4,1.8,.9),...Lt([-2,13.3],[0,13.3],[2,13.3]),...Array.from({length:6},(n,e)=>vt((e-2.5)*Y,-15.2,.6,.03,en,!0)),Qe(0,6.6,8,1.9,"PRO MINI")],"micro-usb-breakout":[tt(0,-4.7,6.9,5.3,2.7),je(0,-7.4,5.2,.12,1.3,"#20242a",.7),...Qt(1.3,[-6,.1],[6,.1]),Qe(0,2,6,2.2,"USB")],"pir-hc-sr501":[...Qt(1,[-14,0],[14,0]),je(0,0,24.2,24.2,3,"#ecece5"),{kind:"dome",x:0,z:0,r:11.5,h:11,color:"#f8f8f3",on:3}],"usb-c-power-breakout":[{kind:"pill",x:0,z:-2.49,w:8.94,d:7.32,h:3.26,color:ui,metal:!0},{kind:"pill",x:0,z:-6.2,w:7,d:.14,h:2.1,color:"#20242a",on:.58},...Lt([-3.63,2.03],[3.63,2.03])],"pam8403-module":[Ze(-.8,-6.6,7.9,4.6,1.6),Qe(-.8,-6.6,6.6,1.6,"PAM8403",1.6,"#c8d0d8"),...vo(-3.4,1.4,3,5.4),...Lt([5.6,-10],[5.6,-7.6],[5.6,-4.4],[4.6,1.2],[4.6,3]),je(-1.4,9.3,12.4,9.4,9,"#1c8a78"),tt(6.1,9.3,2.6,9.4,9),{kind:"rod",x:7.4,z:9.3,r:3.4,length:3.4,color:ui,metal:!0,on:4.5},{kind:"rod",x:10.8,z:9.3,r:3,length:11,color:"#dfe3e8",metal:!0,on:4.5}]};function cv(n){return n in Oh}function lv(n,e,t,i){var c,l,d;const s=Ih(n,t,"",i,av[e]),r=ze(t),o=(h,u,f)=>new M(r.centerX+h,Rr+u,r.centerZ+f),a=(h,u=!1)=>n.standard(`breakout:${h}:${u}`,u?{color:h,metalness:1,roughness:.3}:{color:h,roughness:.55});for(const h of(c=Oh[e])!=null?c:[]){const u=(l=h.on)!=null?l:0;if(h.kind==="box"){const f=n.box(h.w,h.h,h.d,a(h.color,h.metal),o(h.x,u+h.h/2,h.z));h.turn&&(f.rotation.y=h.turn),s.add(f)}else if(h.kind==="can")s.add(ye(h.r,h.h,a(h.color,h.metal),o(h.x,u+h.h/2,h.z)));else if(h.kind==="screen"){const g=Ln(h.w*24,h.d*24,h.paint),_=new pe(new an(h.w,h.d),new Nt({map:g,roughness:.3,emissive:"#ffffff",emissiveMap:g,emissiveIntensity:.25}));_.rotation.x=-Math.PI/2,_.position.copy(o(h.x,u+.02,h.z)),s.add(_)}else if(h.kind==="rod"){const f=ye(h.r,h.length,a(h.color,h.metal),o(h.x+h.length/2,u,h.z));f.rotation.z=Math.PI/2,s.add(f)}else if(h.kind==="dome"){const f=n.standard(`breakout-dome:${h.color}`,{color:h.color,roughness:.4,flatShading:!0}),g=new pe(new cn(h.r,16,6,0,Math.PI*2,0,Math.PI/2),f);g.scale.y=h.h/h.r,g.position.copy(o(h.x,u,h.z)),g.castShadow=!0,s.add(g)}else if(h.kind==="pill"){const f=a(h.color,h.metal),g=h.h/2,_=Math.max(0,h.w-h.h);s.add(n.box(_,h.h,h.d,f,o(h.x,u+g,h.z)));for(const m of[-1,1]){const p=ye(g,h.d,f,o(h.x+m*_/2,u+g,h.z));p.rotation.x=Math.PI/2,s.add(p)}}else Et(s,h.text,h.w,h.d,o(h.x,u+.02,h.z),(d=h.color)!=null?d:"#eef3f8")}return s}function hv(n,e,t){var g;const i=new ae,s=ze(e),r=20,o=1.6,a=2.5,c=.8,l=a+r/2,d=n.standard("sr04-pcb",{color:(g=e.bodyColor)!=null?g:"#1a4fa0",roughness:.45}),h=n.standard("sr04-can",{color:ui,metalness:1,roughness:.3}),u=n.standard("sr04-mesh",{color:"#30353c",roughness:.85});i.add(n.box(s.width,r,o,d,new M(s.centerX,l,c)));for(const _ of e.pinOffsets){const m=_.dx*Y;fa(n,i,m,_.dy*Y,t,a+1.5)}for(const _ of[-1,1]){const m=ye(8,12,h,new M(s.centerX+_*13,l,c+6.8));m.rotation.x=Math.PI/2,i.add(m);const p=ye(6.6,.1,u,new M(s.centerX+_*13,l,c+12.85));p.rotation.x=Math.PI/2,i.add(p)}i.add(n.box(8,3,1.8,h,new M(s.centerX,l+5.6,c+1.7)));const f=Zt("HC-SR04",9,2.4,"#eef3f8");return f.position.set(s.centerX,l,c+.82),i.add(f),i}function dv(n,e){const t=new ae,i=ze(e),s=.5,r=3.2,o=s+r,a=n.standard("bridge-epoxy",{color:"#1b1d20",roughness:.62});t.add(n.box(i.width,r,i.depth,a,new M(i.centerX,s+r/2,i.centerZ))),st(t,n,e.pinOffsets,s+1,.5,.3);for(const{dx:c,dy:l}of e.pinOffsets){const d=c*2.54,h=d<i.centerX?i.left:i.right;t.add(n.box(Math.abs(d-h)+.3,.3,.8,n.leadMaterial,new M((d+h)/2,s+1,l*2.54)))}return Et(t,"DF10M",i.width*.7,1.6,new M(i.centerX,o+.01,i.centerZ),"#aab3bd"),t}function uv(n,e){const t=new ae,i=ze(e),s=Math.min(i.width,i.depth)/2,r=1.2,o=9.5,a=new Yt;a.absarc(0,0,s,0,Math.PI*2,!1);const c=new pi;c.absarc(0,0,1.2,0,Math.PI*2,!0),a.holes.push(c);const l=new Ht(a,{depth:o,bevelEnabled:!1,curveSegments:32});l.rotateX(-Math.PI/2);const d=new pe(l,n.blackPlasticMaterial);return d.position.set(i.centerX,r,i.centerZ),d.castShadow=!0,t.add(d),t.add(ye(s-.2,.3,n.blackPlasticMaterial,new M(i.centerX,r+.15,i.centerZ))),Et(t,"+",1.8,1.8,new M(i.centerX-s*.62,r+o+.01,i.centerZ)),e.pinOffsets.forEach((h,u)=>{const f=i.centerX+(u===0?-3.25:3.25);t.add(n.lead([new M(h.dx*Y,Oe,h.dy*Y),new M(h.dx*Y,.2,h.dy*Y),new M(f,r+.3,i.centerZ)]))}),t}function _l(n,e,t){const i=new ae,s=ze(e),r=1.2,o=t.diameter*.75,a=n.standard(`cell-wrap-${t.wrap}`,{color:t.wrap,roughness:.4}),c=n.standard("cell-metal",{color:"#c3c9d0",metalness:.95,roughness:.28});i.add(n.box(s.width,r,s.depth,n.blackPlasticMaterial,new M(s.centerX,r/2,s.centerZ)));for(const u of[-1,1])i.add(n.box(1.6,o,s.depth,n.blackPlasticMaterial,new M(s.centerX+u*(s.width/2-.8),r+o/2,s.centerZ))),i.add(n.box(s.width,o*.5,1,n.blackPlasticMaterial,new M(s.centerX,r+o*.25,s.centerZ+u*(s.depth/2-.5))));const l=t.plusTowardRight.length,d=s.depth/l,h=r+t.diameter/2+.3;return t.plusTowardRight.forEach((u,f)=>{const g=s.back+(f+.5)*d,_=ye(t.diameter/2,t.length-1.5,a,new M(s.centerX,h,g));_.rotation.z=Math.PI/2,i.add(_);const m=s.centerX+(u?1:-1)*(t.length/2-.75),p=ye(t.diameter*.2,1.5,c,new M(m,h,g));p.rotation.z=Math.PI/2,i.add(p)}),st(i,n,e.pinOffsets,r*.5,.8,.4),i}function fv(n,e,t){const i=new ae,s=ze(e),r=1,o=5.5,a=n.standard("resonator-orange",{color:"#d78736",roughness:.6});i.add(n.box(s.width,o,s.depth,a,new M(s.centerX,r+o/2,s.centerZ)));const c=Zt(t||"4.00",s.width*.8,1.6,"#47321c");return c.position.set(s.centerX,r+o*.6,s.front+.01),i.add(c),e.pinOffsets.forEach((l,d)=>{i.add(n.lead([new M(l.dx*Y,Oe,l.dy*Y),new M(l.dx*Y,.2,l.dy*Y),new M(s.centerX+(d-1)*2.5,r+.2,s.centerZ)]))}),i}function pv(n,e){const t=new ae,i=ze(e),s=2.2,r=3.2,o=i.centerX+.4,a=n.standard("coin-cell",{color:"#c3c9d0",metalness:.95,roughness:.28}),c=n.standard("coin-clip",{color:"#d8dde3",metalness:.9,roughness:.3});t.add(ye(Math.min(i.width,i.depth)/2,s,n.blackPlasticMaterial,new M(i.centerX,s/2,i.centerZ))),t.add(ye(10,r,a,new M(o,s+r/2,i.centerZ))),Et(t,"CR2032 +",11,2.6,new M(o,s+r+.01,i.centerZ),"#5b6570");const d=e.pinOffsets[0].dx*Y;return t.add(n.box(8,.4,4,c,new M(d+3.2,s+r+.25,i.centerZ))),t.add(n.box(.4,s+r,4,c,new M(d-.6,(s+r)/2,i.centerZ))),st(t,n,e.pinOffsets,s*.5,.6,.4),t}function mv(n,e,t){const i=new ae,s=ze(e),r=.8,o=3.5,a=n.standard("crystal-can",{color:"#c3c9d0",metalness:.95,roughness:.3}),c=(l,d,h,u)=>{const f=d/2,g=(l-d)/2,_=new Yt;_.absarc(g,0,f,-Math.PI/2,Math.PI/2,!1),_.absarc(-g,0,f,Math.PI/2,Math.PI*1.5,!1),_.closePath();const m=new Ht(_,{depth:h,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=new pe(m,a);p.position.set(s.centerX,u,s.centerZ),p.castShadow=!0,i.add(p)};return c(s.width,s.depth,.45,r),c(s.width-.5,s.depth-.5,o-.35,r+.35),Et(i,t||"HC-49US",s.width*.72,1.5,new M(s.centerX,r+o+.01,s.centerZ),"#424951"),e.pinOffsets.forEach((l,d)=>{i.add(n.lead([new M(l.dx*Y,Oe,l.dy*Y),new M(l.dx*Y,.2,l.dy*Y),new M(s.centerX+(d===0?-2.44:2.44),r+.2,s.centerZ)]))}),i}function gv(n,e){const t=Math.sqrt(n*n-e*e),i=Math.asin(e/n),s=new Yt;return s.moveTo(-t,e),s.lineTo(t,e),s.absarc(0,0,n,i,-i,!0),s.lineTo(-t,-e),s.absarc(0,0,n,Math.PI+i,Math.PI-i,!0),s}function xl(n,e,t,i,s,r,o){const a=new pe(new Ht(gv(n,e),{depth:t,bevelEnabled:!1,curveSegments:16}),o);return a.rotation.y=Math.PI/2,a.position.set(i,s,r),a.castShadow=!0,a}function _v(n,e){const t=new ae,i=e.pinOffsets.map(({dx:v,dy:E})=>new M(v*Y,0,E*Y)),s=(i[0].z+i[i.length-1].z)/2,r=10.05,o=7.55,a=.3,c=a+o,l=i[0].x-.9*Y,d=4.9,h=25.1-d,u=l-d,f=u-h,g=n.standard("motor-can",{color:"#b9c1ca",metalness:.9,roughness:.35}),_=n.standard("motor-cap",{color:"#e9e4d6",roughness:.6}),m=n.standard("motor-tab",{color:"#d9c27a",metalness:.9,roughness:.35}),p=n.standard("motor-vent",{color:"#3b3f45",roughness:.8}),y=n.standard("motor-shaft",{color:"#dfe3e8",metalness:.9,roughness:.25}),x=(v,E,b,T)=>{const L=ye(v,E,T,new M(b+E/2,c,s));return L.rotation.z=Math.PI/2,L};t.add(xl(r,o,h,f,c,s,g)),t.add(xl(r-.35,o-.3,d,u,c,s,_)),t.add(n.box(1.4,.1,4,p,new M(u+d*.55,c+o-.25,s))),t.add(x(3.075,1.7,f-1.7,g)),t.add(x(1,8,f-8,y));for(const v of i){const E=l-.5,b=v.x+.6;t.add(n.box(b-E,.4,2.2,m,new M((E+b)/2,c,v.z))),t.add(n.lead([new M(v.x,c+.2,v.z),new M(v.x,Oe,v.z)]))}return t}function xv(n,e){const t=new ae,i=ze(e),s=10.7,r=6.5,o=3.5,a=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(i.width-o,s-.6,i.depth-.4,n.blackPlasticMaterial,new M(i.left+(i.width-o)/2,(s-.6)/2,i.centerZ))),t.add(n.box(o,s,i.depth,n.blackPlasticMaterial,new M(i.right-o/2,s/2,i.centerZ)));const c=(l,d,h,u=a)=>{const f=ye(l,d,u,new M(h,r,i.centerZ));return f.rotation.z=Math.PI/2,f};t.add(c(3.2,.1,i.right+.01)),t.add(c(1,1.2,i.right-.5,n.leadMaterial));for(const l of e.pinOffsets){const d=l.dx*Y,h=l.dy*Y,u=h>=i.back&&h<=i.front;t.add(n.lead(u?[new M(d,Oe,h),new M(d,.6,h)]:[new M(d,Oe,h),new M(d,3,h),new M(d,3,i.back+.3)]))}return t}function vl(n,e,t,i,s){const r=new ae,o=ze(e),a=1,c=n.standard(`dht-${t}`,{color:t,roughness:.6}),l=n.standard("dht-vent",{color:"#30353c",roughness:.8});r.add(n.box(o.width,i,o.depth,c,new M(o.centerX,a+i/2,o.centerZ)));const d=Math.max(3,Math.floor(o.width/2.4)),h=Math.max(3,Math.floor(i*.55/2.4));for(let f=0;f<d;f++)for(let g=0;g<h;g++){const _=o.left+(f+.5)*o.width/d,m=a+i*.92-(g+.5)*2.4;r.add(n.box(1.2,1.5,.06,l,new M(_,m,o.front+.02)))}const u=Zt(s,o.width*.7,1.8,"#4b5563");return u.position.set(o.centerX,a+i*.2,o.front+.01),r.add(u),st(r,n,e.pinOffsets,a+.3,.5,.3),r}function vv(n,e){const t=new ae,i=ze(e),s=.5,r=4.5,o=s+r,a=n.standard("dip-switch-red",{color:"#b5282e",roughness:.5}),c=n.standard("dip-switch-actuator",{color:"#f5efe2",roughness:.55});return t.add(n.box(i.width,r,i.depth,a,new M(i.centerX,s+r/2,i.centerZ))),[...new Set(e.pinOffsets.map(d=>d.dx))].sort((d,h)=>d-h).forEach((d,h)=>{const u=d*Y;t.add(n.box(1.8,.08,3.1,n.blackPlasticMaterial,new M(u,o+.02,i.centerZ))),t.add(n.box(1.45,.75,1.25,c,new M(u,o+.4,i.centerZ+.7))),Et(t,String(h+1),1.7,1.1,new M(u,o+.01,i.front-.9))}),Et(t,"ON",Math.min(i.width-1,4),1.1,new M(i.centerX,o+.01,i.back+1)),st(t,n,e.pinOffsets,s+.3),t}function Mv(n,e){const t=new ae,i=ze(e),s=9.55,r=7,o=.5,a=11,c=o+a/2,l=i.left+s,d=l+r,h=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3}),u=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),f=n.standard("pot-body",{color:"#2d3138",roughness:.55}),g=s*.45,_=s-g+1;t.add(n.box(_,a,i.depth,f,new M(i.left+_/2,c,i.centerZ))),t.add(n.box(g,a+.3,i.depth+.2,h,new M(l-g/2,c,i.centerZ)));const m=(p,y,x,v)=>{const E=ye(p,y,v,new M(x+y/2,c,i.centerZ));return E.rotation.z=Math.PI/2,E};return t.add(m(3.5,r,l,h)),t.add(m(3,i.right-d,d,u)),t.add(n.box(.5,6.1,.7,n.blackPlasticMaterial,new M(i.right-.1,c,i.centerZ))),st(t,n,e.pinOffsets,o+.2,.9,.4),t}function yv(n,e){const t=new ae,i=ze(e),s=4.85,r=2,o=4.5,a=r+o,c=n.standard("mic-can",{color:"#9aa3ad",metalness:.9,roughness:.35}),l=n.standard("mic-felt",{color:"#1d2025",roughness:.95});return t.add(ye(s,o,c,new M(i.centerX,r+o/2,i.centerZ))),t.add(ye(s-.9,.08,l,new M(i.centerX,a+.04,i.centerZ))),st(t,n,e.pinOffsets,r+.2,.45,.45),t}function Sv(n,e,t){const i=new ae,s=ze(e),r=1,o=6.5,a=n.standard("film-capacitor-red",{color:"#b62a32",roughness:.5});i.add(n.box(s.width,o,s.depth,a,new M(s.centerX,r+o/2,s.centerZ)));const c=t?_i(t,"F"):void 0,l=c!==void 0?yr(c,"F"):t||"MKS 2",d=Zt(l,s.width*.84,1.5,"#f0d9b1");return d.position.set(s.centerX,r+o*.58,s.front+.01),i.add(d),Et(i,"WIMA",s.width*.8,1.3,new M(s.centerX,r+o+.01,s.centerZ),"#f0d9b1"),e.pinOffsets.forEach((h,u)=>{i.add(n.lead([new M(h.dx*Y,Oe,h.dy*Y),new M(h.dx*Y,.2,h.dy*Y),new M(s.centerX+(u===0?-2.5:2.5),r+.2,s.centerZ)]))}),i}function bv(n,e){const t=new ae,i=ze(e),s=2,r=8,o=8.7,a=15.6,c=s+r+o,l=E=>new M(i.centerX,E,i.centerZ),d=n.standard("footswitch-base",{color:"#1d4f94",roughness:.5}),h=n.standard("footswitch-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),u=n.standard("footswitch-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),f=n.standard("footswitch-cap",{color:"#dfe3e8",metalness:.9,roughness:.25});t.add(n.box(i.width,r,i.depth,d,l(s+r/2))),t.add(n.box(a,o,a,h,l(s+r+o/2)));const g=9;t.add(ye(6,g,u,l(c+g/2))),t.add(ye(7.6,.6,h,l(c+2.2)));const _=new pe(new wt(8.1,8.1,2.4,6),h);_.rotation.y=Math.PI/6,_.position.copy(l(c+3.8)),_.castShadow=!0,t.add(_);const m=c+g,p=2.4,y=3;t.add(ye(3.2,p,h,l(m+p/2)));const x=m+p;t.add(ye(4.7,y,f,l(x+y/2)));const v=new pe(new cn(4.7,32,12,0,Math.PI*2,0,Math.PI/2),f);v.scale.y=.3,v.position.copy(l(x+y)),v.castShadow=!0,t.add(v);for(const{dx:E,dy:b}of e.pinOffsets)t.add(n.box(1.9,s-Oe,.5,n.leadMaterial,new M(E*Y,(s+Oe)/2,b*Y)));return t}function wv(n,e,t){const i=new ae,s=ze(e),r=.4,o=3.2,a=r+o,c=a+3.4,l=n.standard("fuse-clip",{color:"#cfd5db",metalness:.9,roughness:.3}),d=n.standard("fuse-glass",{color:"#d9eef7",roughness:.08,transparent:!0,opacity:.45}),h=n.standard("fuse-element",{color:"#8f9aa5",metalness:.8,roughness:.4});i.add(n.box(s.width,o,s.depth,n.blackPlasticMaterial,new M(s.centerX,r+o/2,s.centerZ)));for(const f of[-1,1])i.add(n.box(1.2,c+2.8-a,s.depth,n.blackPlasticMaterial,new M(s.centerX+f*(s.width/2-.6),(a+c+2.8)/2,s.centerZ)));const u=(f,g,_,m=l)=>{const p=ye(f,g,m,new M(_,c,s.centerZ));return p.rotation.z=Math.PI/2,p};i.add(u(2.3,15,s.centerX,d)),i.add(u(.12,15,s.centerX,h));for(const f of[-1,1]){const g=s.centerX+f*7.4;i.add(u(2.5,5.2,g)),i.add(n.box(4,c-a,.35,l,new M(g,(a+c)/2,s.centerZ-2.6))),i.add(n.box(4,c-a,.35,l,new M(g,(a+c)/2,s.centerZ+2.6)))}if(t){const f=Zt(t,s.width*.4,1.6,"#e2e8f0");f.position.set(s.centerX,r+o/2,s.front+.01),i.add(f)}st(i,n,e.pinOffsets,r+.3,.8,.5);for(const f of e.pinOffsets){const g=f.dx*Y,_=s.centerX+Math.sign(g-s.centerX)*7.4;i.add(n.box(Math.abs(g-_)+.8,.35,1.6,l,new M((g+_)/2,a+.18,s.centerZ)))}return i}function Ev(n,e){const t=new ae,i=ze(e),s=1.2,r=6.95,o=n.standard("ir-receiver-body",{color:"#17191c",roughness:.35}),a=i.depth-1,c=i.back;t.add(n.box(i.width,r,a,o,new M(i.centerX,s+r/2,c+a/2)));const l=new pe(new cn(1,24,16,0,Math.PI*2,0,Math.PI/2),o);return l.rotation.x=Math.PI/2,l.scale.set(1.9,1.1,2.1),l.position.set(i.centerX,s+r*.62,c+a),l.castShadow=!0,t.add(l),st(t,n,e.pinOffsets,s+.3,.5,.4),t}function Tv(n,e){const t=new ae,i=ze(e),s=7,r=1.5,o=.6,a=n.standard("jst-nylon",{color:"#efe6cc",roughness:.6}),c=n.standard("jst-pin",{color:"#d9c27a",metalness:.9,roughness:.35});t.add(n.box(i.width,r,i.depth,a,new M(i.centerX,r/2,i.centerZ)));const l=s-r,d=r+l/2;t.add(n.box(i.width,l,o,a,new M(i.centerX,d,i.front-o/2))),t.add(n.box(o,l,i.depth,a,new M(i.left+o/2,d,i.centerZ))),t.add(n.box(o,l,i.depth,a,new M(i.right-o/2,d,i.centerZ)));const h=Math.min(2.4,i.width*.3),u=(i.width-h)/2;for(const f of[-1,1])t.add(n.box(u,l,o,a,new M(i.centerX+f*(h+u)/2,d,i.back+o/2)));for(const f of e.pinOffsets)t.add(n.box(.64,s-.5-r,.64,c,new M(f.dx*Y,r+(s-.5-r)/2,f.dy*Y)));return st(t,n,e.pinOffsets,r,.64,.64),t}const Ml={4:[["1","2","3","A"],["4","5","6","B"],["7","8","9","C"],["*","0","#","D"]],3:[["1","2","3"],["4","5","6"],["7","8","9"],["*","0","#"]]};function Av(n,e){var D;const t=new ae,i=ze(e),s=e.pinOffsets.map(({dx:B,dy:G})=>new M(B*Y,0,G*Y)),r=s.length-4,o=(s[0].x+s[s.length-1].x)/2,a=70,c=77,l=1,d=.3,h=d+l,u=i.back,f=u+c,g=n.standard("keypad-face",{color:"#1d2026",roughness:.7}),_=n.standard("keypad-ribbon",{color:"#56606c",roughness:.5}),m=n.standard("keypad-trace",{color:"#c9cfd6",metalness:.6,roughness:.4}),p=n.standard("keypad-socket-hole",{color:"#05070a",roughness:.9});t.add(n.box(a,l,c,g,new M(o,d+l/2,u+c/2)));const y=6.5,x=3,v=(a-2*y-(r-1)*x)/r,E=(c-2*y-3*x)/4;((D=Ml[r])!=null?D:Ml[4]).forEach((B,G)=>B.forEach((C,N)=>{const z=o-a/2+y+N*(v+x)+v/2,K=u+y+G*(E+x)+E/2,H=/[A-D]/.test(C),X=C==="*"||C==="#",j=H?"#d6453d":X?"#2f6fdb":"#e9ecef";t.add(n.box(v,.3,E,n.standard(`keypad-key:${j}`,{color:j,roughness:.55}),new M(z,h+.15,K))),Et(t,C,v*.6,E*.6,new M(z,h+.32,K),H||X?"#ffffff":"#1c1f23")}));const b=-3*Y,T=.5*Y,L=2.5,S=(s.length-.4)*Y,A=b-f+1;t.add(n.box(S,.2,A,_,new M(o,d+.1,f-.5+A/2)));for(const B of s)t.add(n.box(.5,.05,A,m,new M(B.x,d+.22,f-.5+A/2)));t.add(n.box(s.length*Y,L,T-b,n.blackPlasticMaterial,new M(o,d+L/2,(b+T)/2)));for(const B of s)t.add(n.box(.9,.05,.9,p,new M(B.x,d+L+.02,B.z))),t.add(n.lead([new M(B.x,d+L-.4,B.z),new M(B.x,Oe,B.z)]));return t}function Rv(n,e){const t=new ae,i=ze(e),s=n.standard("jumper-blue",{color:"#2458bc",roughness:.48});t.add(n.box(i.width,5.8,i.depth,s,new M(i.centerX,5.5,i.centerZ))),t.add(n.box(i.width,.45,i.depth+.25,s,new M(i.centerX,8.4,i.centerZ)));const r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});for(const o of e.pinOffsets){const a=o.dx*Y,c=o.dy*Y;t.add(n.box(Y-.06,2.5,Y-.06,n.blackPlasticMaterial,new M(a,1.25,c))),t.add(n.box(.64,3.2-Oe,.64,r,new M(a,(3.2+Oe)/2,c)))}return t}function Pv(n,e){const t=new ae,i=ze(e),s=.5,r=8.5,o=s+r,a=n.standard("latching-housing",{color:"#2b4a73",roughness:.5}),c=n.standard("latching-plunger",{color:"#e5e7eb",roughness:.45});return t.add(n.box(i.width,r,i.depth,a,new M(i.centerX,s+r/2,i.centerZ))),t.add(n.box(3.6,4,3.6,c,new M(i.centerX,o+2,i.centerZ))),t.add(n.box(2.2,.06,2.2,n.standard("latching-plunger-top",{color:"#cbd0d6",roughness:.5}),new M(i.centerX,o+4.03,i.centerZ))),st(t,n,e.pinOffsets,s+.3,.5,.3),t}function Cv(n,e){const t=new ae,i=ze(e),s=2.55,r=1.8,o=2,a=r+o,c=n.standard("ldr-ceramic",{color:"#d4b98a",roughness:.7}),l=n.standard("ldr-face",{color:"#f0dbb3",roughness:.65}),d=n.standard("ldr-track",{color:"#aa4e27",roughness:.65});t.add(ye(s,o,c,new M(i.centerX,r+o/2,i.centerZ))),t.add(ye(s-.2,.08,l,new M(i.centerX,a+.04,i.centerZ)));const h=[];for(let u=0;u<7;u++){const f=(u-3)*.55,g=Math.sqrt(Math.pow(s-.5,2)-f*f),_=u%2===0?1:-1;h.push(new M(i.centerX-_*g,a+.12,i.centerZ+f)),h.push(new M(i.centerX+_*g,a+.12,i.centerZ+f))}return t.add(n.bentWire(h,.1,d)),e.pinOffsets.forEach((u,f)=>{t.add(n.lead([new M(u.dx*Y,Oe,u.dy*Y),new M(u.dx*Y,.4,u.dy*Y),new M(i.centerX+(f===0?-1.7:1.7),r+.3,i.centerZ)]))}),t}function Lv(n,e){const t=new ae,i=ze(e),s=.5,r=8,o=s+r,a=n.standard("bargraph-housing",{color:"#2a2a2e",roughness:.6}),c=n.standard("bargraph-red",{color:"#d02a3a",emissive:"#d02a3a",emissiveIntensity:.18,roughness:.35});t.add(n.box(i.width,r,i.depth,a,new M(i.centerX,s+r/2,i.centerZ)));const l=[...new Set(e.pinOffsets.map(d=>d.dx))];for(const d of l)t.add(n.box(1.3,.1,i.depth*.45,c,new M(d*Y,o+.04,i.centerZ)));return st(t,n,e.pinOffsets,s+.3,.5,.3),t}function yl(n,e,t){const i=new ae,s=ze(e),r=v=>new M(s.centerX,v,s.centerZ),o=n.blackPlasticMaterial,a=n.standard("panel-button-nut",{color:"#c4cad2",metalness:.95,roughness:.3}),c=n.standard("panel-button-collar",{color:"#8e98a3",metalness:.6,roughness:.45}),l=n.standard(`panel-button-cap:${t}`,{color:t,roughness:.4}),d=1.5,h=9,u=7,f=d+h,g=f+u;i.add(ye(4.6,h,o,r(d+h/2))),i.add(ye(3.5,u,o,r(f+u/2)));const _=new pe(new wt(5.9,5.9,2.2,6),a);_.rotation.y=Math.PI/6,_.position.copy(r(f+3)),_.castShadow=!0,i.add(_);const m=1.4,p=3.2;i.add(ye(5,m,c,r(g+m/2)));const y=g+m-.4;i.add(ye(4.3,p,l,r(y+p/2)));const x=new pe(new cn(4.3,32,12,0,Math.PI*2,0,Math.PI/2),l);x.scale.y=.25,x.position.copy(r(y+p)),x.castShadow=!0,i.add(x);for(const{dx:v,dy:E}of e.pinOffsets)i.add(n.box(.5,d-Oe,2.4,n.leadMaterial,new M(v*Y,(d+Oe)/2,E*Y)));return i}function Iv(n,e){const t=new ae,i=ze(e),s=3,r=2.92,o=.4,a=15,c=i.right-r,l=i.left+s,d=o+a/2,h=n.blackPlasticMaterial,u=n.standard("jack-chrome",{color:"#dfe3e8",metalness:1,roughness:.2}),f=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(c-l,a,i.depth,h,new M((c+l)/2,d,i.centerZ))),t.add(n.box(s,a*.72,11.4,h,new M(i.left+s/2,d,i.centerZ)));const g=(p,y,x,v)=>{const E=ye(p,y,v,new M(x+y/2,d,i.centerZ));return E.rotation.z=Math.PI/2,E};t.add(g(4.35,r,c,u)),t.add(g(5.2,.5,c,u)),t.add(g(3.2,.1,i.right,f));const _=(c+l)/2,m=o+a+.01;return Et(t,"6.35",9,3.4,new M(_,m,i.centerZ-1.2),"#8b949e"),Et(t,e.id==="phone-jack-stereo"?"STEREO":"MONO",9,2,new M(_,m,i.centerZ+2),"#8b949e"),st(t,n,e.pinOffsets,o+.3,.9,.4),t}function Sl(n,e){const t=new ae,i=ze(e),s=.6,r=2.3;t.add(n.box(i.width,r,i.depth,n.blackPlasticMaterial,new M(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width-.3,.35,i.depth-.3,n.leadMaterial,new M(i.centerX,s+r,i.centerZ)));const o=Math.min(i.width,i.depth)*.28;t.add(ye(o+.3,.25,n.blackPlasticMaterial,new M(i.centerX,s+r+.22,i.centerZ))),t.add(ye(o,1.8,n.standard("button-red",{color:"#d9413c",roughness:.45}),new M(i.centerX,s+r+1,i.centerZ)));for(const a of[-1,1])for(const c of[-1,1])t.add(ye(.25,.12,n.blackPlasticMaterial,new M(i.centerX+a*(i.width/2-.65),s+r+.22,i.centerZ+c*(i.depth/2-.65))));return st(t,n,e.pinOffsets,s+.4),t}function Dv(n,e){var f;const t=new ae,i=ze(e),s=10,r=13,o=.4,a=i.left+s,c=o+6.5,l=n.standard(`rca-housing:${e.id}`,{color:(f=e.bodyColor)!=null?f:"#1c1f23",roughness:.55}),d=n.standard("rca-nickel",{color:"#d3d8de",metalness:1,roughness:.25}),h=n.standard("barrel-hole",{color:"#07080a",roughness:.9});t.add(n.box(s,r,i.depth,l,new M(i.left+s/2,o+r/2,i.centerZ)));const u=(g,_,m,p)=>{const y=ye(g,_,p,new M(m+_/2,c,i.centerZ));return y.rotation.z=Math.PI/2,y};return t.add(u(4.15,i.right-a,a,d)),t.add(u(1.6,.1,i.right,h)),t.add(u(2.6,.06,i.right,l)),t.add(u(1.5,.12,i.right,h)),st(t,n,e.pinOffsets,o+.3,2*Y*.16,.3),t}function Uv(n,e,t){const i=new ae,s=ze(e),r=.4,o=10.8,a=n.standard("relay-blue",{color:"#24658d",roughness:.48});i.add(n.box(s.width-.2,.8,s.depth-.2,n.blackPlasticMaterial,new M(s.centerX,r+.4,s.centerZ))),i.add(n.box(s.width,o,s.depth,a,new M(s.centerX,r+.7+o/2,s.centerZ)));const c=r+.7+o+.01;Et(i,"G5V-2",s.width*.75,2.2,new M(s.centerX,c,s.centerZ-1.8)),Et(i,t||"DPDT RELAY",s.width*.75,1.5,new M(s.centerX,c,s.centerZ+1.2));const l=e.pinOffsets[0];return i.add(ye(.45,.03,n.blackPlasticMaterial,new M(l.dx*Y,c,l.dy*Y))),st(i,n,e.pinOffsets,r+.3,.5,.4),i}function Nv(n,e){const t=new ae,i=e.pinOffsets.reduce((d,h)=>d+h.dx*Y,0)/e.pinOffsets.length,s=3,r=.7,o=4.5,a=2.5,c=new or({color:"#eef3f8",transparent:!0,opacity:.38,roughness:.12,clearcoat:1,depthWrite:!1});t.add(ye(2.9,r,c,new M(i,s+r/2,0))),t.add(ye(a,o,c,new M(i,s+r+o/2,0)));const l=new pe(new cn(a,32,16,0,Math.PI*2,0,Math.PI/2),c);return l.position.set(i,s+r+o,0),l.castShadow=!0,t.add(l),e.pinOffsets.forEach((d,h)=>{const u=i+(h-1.5)*1.27;t.add(n.lead([new M(d.dx*Y,Oe,d.dy*Y),new M(d.dx*Y,1.2,d.dy*Y),new M(u,s,0),new M(u,s+2.3,0)]))}),["#ef4444","#22c55e","#3b82f6"].forEach((d,h)=>{const u=n.standard(`rgb-emitter:${d}`,{color:d,emissive:d,emissiveIntensity:.3,roughness:.3});t.add(n.box(.7,.5,.8,u,new M(i+(h-1)*1.1,s+2.5,.15)))}),t}function Ov(n,e){const t=new ae,i=ze(e),s=1.5,r=11,o=2,a=s+r+o,c=n.blackPlasticMaterial,l=n.standard("rocker-top",{color:"#2d3137",roughness:.6}),d=n.standard("rocker-mark",{color:"#eef2f5",roughness:.5});t.add(n.box(19,r,13,c,new M(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width,o,i.depth,c,new M(i.centerX,s+r+o/2,i.centerZ)));const h=new ae;h.position.set(i.centerX,a,i.centerZ),h.rotation.z=.12;const u=2;h.add(n.box(18,3,12,l,new M(0,u-1.5,0))),h.add(n.box(.7,.08,4,d,new M(-4.5,u+.04,0)));const f=new pe(new Mn(1.1,1.65,32),d);f.rotation.x=-Math.PI/2,f.position.set(4.5,u+.03,0),h.add(f),t.add(h);for(const{dx:g,dy:_}of e.pinOffsets)t.add(n.box(.8,s-Oe,2.8,n.leadMaterial,new M(g*Y,(s+Oe)/2,_*Y)));return t}function Fv(n,e){const t=new ae,i=ze(e),s=.5,r=4.4,o=2.1,a=s+r+o,c=n.standard("encoder-metal",{color:"#b9c1ca",metalness:.9,roughness:.35}),l=n.standard("encoder-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45});t.add(n.box(i.width-.4,r,i.depth-.4,n.blackPlasticMaterial,new M(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width,o,i.depth,c,new M(i.centerX,s+r+o/2,i.centerZ)));const d=5,h=13;t.add(ye(3.5,d,c,new M(i.centerX,a+d/2,i.centerZ)));const u=a+d,f=h-3.5;t.add(ye(3,f,l,new M(i.centerX,u+f/2,i.centerZ))),t.add(ye(3.05,7,n.standard("encoder-knurl",{color:"#9aa3ad",metalness:.85,roughness:.6}),new M(i.centerX,u+h-3.5,i.centerZ))),t.add(n.box(4,.06,.5,n.blackPlasticMaterial,new M(i.centerX,u+h+.02,i.centerZ)));for(const g of e.pinOffsets){const _=g.dx*Y,m=g.dy*Y,p=Math.min(Math.max(m,i.back+.6),i.front-.6);t.add(n.lead([new M(_,Oe,m),new M(_,s+.6,m),new M(_,s+.6,p)]))}return t}function Bv(n,e){const t=Math.sqrt(n*n-e*e),i=Math.acos(e/n),s=new Yt;return s.moveTo(e,-t),s.lineTo(e,t),s.absarc(0,0,n,i,2*Math.PI-i,!1),s}function zv(n,e){const t=new ae,i=ze(e),s=i.width/2,r=(E,b=0,T=0)=>new M(i.centerX+b,E,i.centerZ+T),o=n.standard("rotary-wafer",{color:"#e4dcc4",roughness:.6}),a=n.standard("rotary-body",{color:"#2a2e34",roughness:.55}),c=n.standard("rotary-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),l=n.standard("rotary-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),d=n.standard("rotary-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),h=2,u=3,f=14,g=h+u+f;t.add(ye(s-.6,u,o,r(h+u/2))),t.add(ye(s,f,a,r(h+u+f/2))),t.add(n.box(2.8,1.2,3.2,a,r(g+.6,0,-10.8)));const _=.5;t.add(ye(8.2,_,c,r(g+_/2)));const m=n.box(4,_,1.6,c,r(g+_/2,8.6,-6.6));m.rotation.y=.65,t.add(m);const p=g+9.5;t.add(ye(4.75,p-g,l,r((g+p)/2)));const y=new pe(new wt(8.1,8.1,2.4,6),c);y.rotation.y=Math.PI/6,y.position.copy(r(g+4.2)),y.castShadow=!0,t.add(y);const x=15,v=new pe(new Ht(Bv(3,1.5),{depth:x,bevelEnabled:!1,curveSegments:16}),d);v.rotation.x=-Math.PI/2,v.position.copy(r(p)),v.castShadow=!0,t.add(v);for(const{dx:E,dy:b}of e.pinOffsets){const T=E*Y,L=b*Y,S=n.box(1.6,h-Oe,.5,n.leadMaterial,new M(T,(h+Oe)/2,L));S.rotation.y=-Math.atan2(L-i.centerZ,T-i.centerX),t.add(S)}return t}const Hv=.54,Gv=.8;function Vv(n,e){const t=new ae,i=ze(e),[s,r]=e.pinOffsets,o=Math.abs(r.dx-s.dx)===1,a=o?Hv:1,c=o?Gv:1,l=.3,d=8.5*c,h=l+d,u=n.standard("terminal-green",{color:"#218454",roughness:.48}),f=n.standard("terminal-recess",{color:"#0b261b",roughness:.8});return t.add(n.box(i.width,d,i.depth,u,new M(i.centerX,l+d/2,i.centerZ))),e.pinOffsets.forEach((g,_)=>{const m=g.dx*Y,p=i.back+i.depth*.43;t.add(ye(1.8*a,.1,f,new M(m,h+.02,p))),t.add(ye(1.4*a,.16,n.leadMaterial,new M(m,h+.06,p)));const y=n.box(2.4*a,.03,.35*a,f,new M(m,h+.15,p));y.rotation.y=Math.PI/5,t.add(y),t.add(n.box(3.4*a,3.2*c,.06,f,new M(m,l+3.5*c,i.front+.02))),t.add(n.box(2.5*a,.45*c,.08,n.leadMaterial,new M(m,l+2.25*c,i.front+.06))),o&&_>0&&t.add(n.box(.14,d+.02,i.depth+.02,f,new M(m-Y/2,l+d/2,i.centerZ)))}),st(t,n,e.pinOffsets,l+.2,.8,.7),t}const Wv=["#6d3d1e","#cf2f2a","#ee8a22"];function kv(n,e){const t=new ae,i=e.pinOffsets.map(({dx:H,dy:X})=>new M(H*Y,0,X*Y)),s=(i[0].z+i[i.length-1].z)/2,r=i[0].x-3*Y,o=r-22.5,a=(o+r)/2,c=12,l=.6,d=15.9,h=2.5,u=4.3,f=l+d,g=f+h,_=g+u,m=o+5.9,p=n.standard("servo-case",{color:"#2f6bcf",roughness:.4}),y=n.standard("servo-ears",{color:"#2a5fb8",roughness:.4}),x=n.standard("servo-horn",{color:"#f1f3f5",roughness:.55}),v=n.standard("servo-hole",{color:"#0f1a2c",roughness:.9}),E=n.standard("servo-screw",{color:"#9aa3ad",metalness:.9,roughness:.35}),b=(H,X,j=s)=>new M(H,X,j);t.add(n.box(22.5,d,c,p,b(a,l+d/2))),t.add(n.box(32.2,h,c,y,b(a,f+h/2)));for(const H of[a-13.9,a+13.9])t.add(ye(1,.1,v,b(H,g+.03)));t.add(n.box(22.5,u,c,p,b(a,g+u/2)));const T=Zt("SG90",9,3,"#e8eef8");T.position.copy(b(a,l+8,s+c/2+.02)),t.add(T);const L=4,S=1.2,A=1.6;t.add(ye(5.9,L,p,b(m,_+L/2))),t.add(ye(2.8,2.5,p,b(m+6.4,_+1.25))),t.add(ye(2.4,S,x,b(m,_+L+S/2)));const D=_+L+S;t.add(ye(3.5,A,x,b(m,D+A/2)));const B=15,G=1.75,C=new Yt;C.moveTo(0,-2.75),C.lineTo(B,-G),C.absarc(B,0,G,-Math.PI/2,Math.PI/2,!1),C.lineTo(0,2.75),C.closePath();const N=new pe(new Ht(C,{depth:A-.2,bevelEnabled:!1}),x);N.rotation.x=-Math.PI/2,N.position.copy(b(m,D)),N.castShadow=!0,t.add(N),t.add(ye(1.1,.3,E,b(m,D+A+.15)));const z=l+2,K=.5;return i.forEach((H,X)=>{var me;const j=s+(X-(i.length-1)/2)*1.05,J=[],le=r-.6,q=H.x-1.1;for(let we=0;we<=10;we++){const se=we/10,de=se*se*(3-2*se);J.push(b(le+(q-le)*se,z,j+(H.z-j)*de))}J.push(b(H.x-.35,z-.25,H.z),b(H.x,z-1.1,H.z),b(H.x,.9,H.z));const ee=new pe(di([J],K),n.standard(`servo-wire-${X}`,{color:(me=Wv[X])!=null?me:"#6b7280",roughness:.55}));ee.castShadow=!0,t.add(ee),t.add(n.lead([b(H.x,1.3,H.z),b(H.x,Oe,H.z)]))}),t}function bl(n,e,t=1){const i=new ae,s=ze(e),r=.6,o=7,a=r+o,c=n.standard("seven-segment-housing",{color:"#ece7df",roughness:.55}),l=n.standard("seven-segment-face",{color:"#29282b",roughness:.65}),d=n.standard("seven-segment-red",{color:"#bd2538",emissive:"#bd2538",emissiveIntensity:.14,roughness:.4});i.add(n.box(s.width,o,s.depth,c,new M(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width-.5,.08,s.depth-.5,l,new M(s.centerX,a+.01,s.centerZ)));const h=s.width/t,u=h*.27,f=s.depth*.31,g=Math.min(h*.075,1.05),_=(m,p,y=!1)=>{const x=new Yt;x.moveTo(-m/2,0),x.lineTo(-m/2+g/2,g/2),x.lineTo(m/2-g/2,g/2),x.lineTo(m/2,0),x.lineTo(m/2-g/2,-g/2),x.lineTo(-m/2+g/2,-g/2),x.closePath();const v=new Ht(x,{depth:.08,bevelEnabled:!1});v.rotateX(-Math.PI/2);const E=new pe(v,d);E.position.copy(p),y&&(E.rotation.y=Math.PI/2),i.add(E)};for(let m=0;m<t;m++){const p=s.left+m*h,y=p+h/2-h*.06;for(const x of[-f,0,f])_(u*2-g*.5,new M(y,a+.06,s.centerZ+x));for(const x of[-1,1])for(const v of[-1,1])_(f-g*.5,new M(y+x*u,a+.06,s.centerZ+v*f/2),!0);i.add(ye(g*.58,.08,d,new M(p+h-g*1.35,a+.1,s.centerZ+f)))}return st(i,n,e.pinOffsets,r+.3,.5,.4),i}function Xv(n,e){const t=new ae,i=ze(e),s=.5,r=4;t.add(n.box(i.width,r,i.depth,n.leadMaterial,new M(i.centerX,s+r/2,i.centerZ))),t.add(n.box(i.width*.7,.08,i.depth*.65,n.blackPlasticMaterial,new M(i.centerX,s+r+.03,i.centerZ)));const o=i.centerX-i.width*.17;t.add(n.box(i.width*.3,2.8,i.depth*.5,n.blackPlasticMaterial,new M(o,s+r+1.4,i.centerZ)));const a=n.standard("switch-ridges",{color:"#363b42",roughness:.6});for(const c of[-.6,0,.6])t.add(n.box(.15,.15,i.depth*.5,a,new M(o+c,s+r+2.85,i.centerZ)));return st(t,n,e.pinOffsets,s+.2),t}function qv(n,e){const t=new ae,i=ze(e),s=i.width/2,r=s*.8,o=1.2,a=r*.42,c=o+r,l=L=>new M(i.centerX,L,i.centerZ),d=n.standard("speaker-steel",{color:"#8b949e",metalness:.9,roughness:.4,side:Mt}),h=n.standard("speaker-frame",{color:"#c7ced6",metalness:1,roughness:.3,side:Mt}),u=n.standard("speaker-paper",{color:"#26282c",roughness:.9,side:Mt}),f=n.standard("speaker-surround",{color:"#3a3d42",roughness:.85,side:Mt}),g=n.standard("speaker-cap",{color:"#17181b",roughness:.4});t.add(ye(s*.42,a,n.standard("speaker-magnet",{color:"#2b2e33",metalness:.6,roughness:.5}),l(o+a/2)));const _=r-a,m=new pe(new wt(s*.95,s*.42,_,48,1,!0),d);m.position.copy(l(o+a+_/2)),m.castShadow=!0,t.add(m);const p=r*.42,y=new pe(new wt(s*.84,s*.3,p,48,1,!0),u);y.position.copy(l(c-p/2)),t.add(y);const x=new pe(new Mn(0,s*.31,48),u);x.rotation.x=-Math.PI/2,x.position.copy(l(c-p)),t.add(x);const v=new pe(new cn(s*.3,32,16,0,Math.PI*2,0,Math.PI/2),g);v.scale.y=.55,v.position.copy(l(c-p)),t.add(v);const E=new pe(new Mn(s*.83,s*.92,64),f);E.rotation.x=-Math.PI/2,E.position.copy(l(c+.01)),t.add(E);const b=new pe(new Mn(s*.91,s,64),h);b.rotation.x=-Math.PI/2,b.position.copy(l(c+.02)),t.add(b);const T=new pe(new wt(s,s,.7,64,1,!0),h);return T.position.copy(l(c-.35)),T.castShadow=!0,t.add(T),st(t,n,e.pinOffsets,c-.4,.8,.4),t}const Yv=["#2f6fdb","#f28bb0","#f2c623","#f08a24","#d63a32"];function Zv(n,e){const t=Math.sqrt(n*n-e*e),i=Math.acos(e/n),s=new Yt;return s.moveTo(e,-t),s.lineTo(e,t),s.absarc(0,0,n,i,Math.PI-i,!1),s.lineTo(-e,-t),s.absarc(0,0,n,Math.PI+i,2*Math.PI-i,!1),s}function Kv(n,e){const t=new ae,i=e.pinOffsets.map(({dx:G,dy:C})=>new M(G*Y,0,C*Y)),s=(i[0].x+i[i.length-1].x)/2,r=i[0].z-1.4*Y,o=14,a=r-3.5-o,c=.5,l=19,d=c+l,h=.8,u=n.standard("stepper-can",{color:"#b9c1ca",metalness:.9,roughness:.4}),f=n.standard("stepper-flange",{color:"#c4ccd4",metalness:.9,roughness:.35}),g=n.standard("stepper-cover",{color:"#2f63c7",roughness:.5}),_=n.standard("stepper-hole",{color:"#0c1116",roughness:.9}),m=n.standard("stepper-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),p=(G,C,N)=>new M(G,C,N);t.add(ye(o,l,u,p(s,c+l/2,a)));const y=35,x=7;t.add(n.box(y,h,x,f,p(s,d+h/2,a)));for(const G of[-1,1]){const C=s+G*y/2;t.add(ye(x/2,h,f,p(C,d+h/2,a))),t.add(ye(2.1,h+.1,_,p(C,d+h/2,a)))}const v=a-8,E=1.5,b=9.5;t.add(ye(4.5,E,f,p(s,d+E/2,v)));const T=new pe(new Ht(Zv(2.5,1.5),{depth:b,bevelEnabled:!1,curveSegments:12}),m);T.rotation.x=-Math.PI/2,T.position.copy(p(s,d+E,v)),T.castShadow=!0,t.add(T);const L=7.5,S=16;t.add(n.box(17,S,L,g,p(s,c+S/2,r-L/2)));const A=Zt("28BYJ-48",14,2.6,"#eef3f8");A.position.copy(p(s,c+10,r+.02)),t.add(A);const D=c+2.5,B=.5;return i.forEach((G,C)=>{var j;const N=s+(C-(i.length-1)/2)*1.2,z=r-.6,K=G.z-1.1,H=[];for(let J=0;J<=10;J++){const le=J/10,q=le*le*(3-2*le);H.push(p(N+(G.x-N)*q,D,z+(K-z)*le))}H.push(p(G.x,D-.25,G.z-.35),p(G.x,D-1.1,G.z),p(G.x,.9,G.z));const X=new pe(di([H],B),n.standard(`stepper-wire-${C}`,{color:(j=Yv[C])!=null?j:"#6b7280",roughness:.55}));X.castShadow=!0,t.add(X),t.add(n.lead([p(G.x,1.3,G.z),p(G.x,Oe,G.z)]))}),t}function $v(n,e){const t=new ae,i=ze(e),s=4.5,r=n.standard("thermistor-coating",{color:"#737980",roughness:.62}),o=new pe(new cn(1,32,20),r);o.scale.set(i.width/2,2.5,i.depth/2),o.position.set(i.centerX,s,i.centerZ),o.castShadow=!0,t.add(o);const a=ye(.38,.04,n.standard("thermistor-dot",{color:"#2183c2",roughness:.5}),new M(i.centerX,s+.55,i.front-.01));return a.rotation.x=Math.PI/2,t.add(a),st(t,n,e.pinOffsets,s-1.3,.5,.4),t}function Fh(n,e,{cx:t,cz:i,width:s,bottom:r,value:o}){const l=r+9.2,d=1.3,h=s-.2,u=i-4.5/2,f=i+4.5/2,g=u+d/2;n.add(e.box(s,9.2,f-g,e.standard("to220-body",{color:"#26292d",roughness:.5}),new M(t,r+9.2/2,(g+f)/2)));const _=r+.8,m=l+6.5-_,p=new Yt;p.moveTo(-h/2,0),p.lineTo(h/2,0),p.lineTo(h/2,m-.8),p.lineTo(h/2-.8,m),p.lineTo(-h/2+.8,m),p.lineTo(-h/2,m-.8),p.lineTo(-h/2,0);const y=new pi;y.absarc(0,m-3.2,1.8,0,Math.PI*2,!0),p.holes.push(y);const x=new pe(new Ht(p,{depth:d,bevelEnabled:!1,curveSegments:24}),e.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}));if(x.position.set(t,_,u),x.castShadow=!0,n.add(x),o){const v=Zt(o,s*.8,1.6,"#c7ced6");v.position.set(t,r+9.2*.55,f+.01),n.add(v)}}function zi(n,e){const t=new ae,i=3.5;Fh(t,n,{cx:Y,cz:0,width:10,bottom:i,value:e});const s=new ae;return st(s,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],i+.3,.8,.5),t.add(s),t}function jv(n,e,t){const i=new ae,s=ze(e),r=5.5,o=e.pinOffsets,a=o.length>5?1.27:1.7;return Fh(i,n,{cx:s.centerX,cz:s.centerZ,width:s.width,bottom:r,value:t}),o.forEach(({dx:c,dy:l},d)=>{const h=c*Y,u=l*Y,f=s.centerX+(d-(o.length-1)/2)*a;i.add(n.lead([new M(h,Oe,u),new M(h,1.6,u),new M(f,r-1.2,s.centerZ),new M(f,r+.3,s.centerZ)]))}),i}function Jv(n,e){const t=new ae,i=8,s=11,r=3.2,o=3,a=Y,c=new Yt;c.moveTo(-i/2,0),c.lineTo(i/2,0),c.lineTo(i/2,s),c.lineTo(-i/2,s),c.lineTo(-i/2,0);const l=new pi;l.absarc(0,s-3,1.6,0,Math.PI*2,!0),c.holes.push(l);const d=new pe(new Ht(c,{depth:r,bevelEnabled:!1,curveSegments:24}),n.standard("to220-body",{color:"#26292d",roughness:.5}));if(d.position.set(a,o,-r/2),d.castShadow=!0,t.add(d),t.add(n.box(i*.8,s*.42,.12,n.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}),new M(a,o+s*.26,-r/2-.06))),st(t,n,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],o+.3,.7,.45),e){const h=Zt(e,i*.85,1.5,"#c7ced6");h.position.set(a,o+s*.3,r/2+.01),t.add(h)}return t}function Qv(n,e){const t=new ae,i=ze(e),s=.6,r=9.5,o=s+r,a=n.standard("toggle-metal",{color:"#c4cad2",metalness:.95,roughness:.3});t.add(n.box(i.width,r-1,i.depth,n.blackPlasticMaterial,new M(i.centerX,s+(r-1)/2,i.centerZ))),t.add(n.box(i.width,1,i.depth,a,new M(i.centerX,o-.5,i.centerZ))),t.add(ye(3,7,a,new M(i.centerX,o+3.5,i.centerZ)));const c=new pe(new wt(4.6,4.6,1.8,6),a);c.position.set(i.centerX,o+2.2,i.centerZ),c.castShadow=!0,t.add(c);const l=new M(i.centerX,o+6.5,i.centerZ),d=new M(i.centerX+3.6,o+15,i.centerZ),h=n.rod(l,d,1.1,a);return h&&t.add(h),t.add(n.ball(d,1.4,a)),st(t,n,e.pinOffsets,s+.3,.8,.5),t}function eM(n,e,t){const i=new ae,s=ze(e),r=.6,o=26,a=r+o;return i.add(n.box(s.width,o,s.depth,n.standard("transformer-case",{color:"#202226",roughness:.6}),new M(s.centerX,r+o/2,s.centerZ))),i.add(n.box(s.width*.74,.06,s.depth*.62,n.standard("transformer-label",{color:"#c8ccd1",roughness:.7}),new M(s.centerX,a+.03,s.centerZ))),Et(i,"EI 30/23",s.width*.6,3.6,new M(s.centerX,a+.08,s.centerZ-3.6),"#30343a"),Et(i,t||"PRI  SEC",s.width*.6,3,new M(s.centerX,a+.08,s.centerZ+2.6),"#30343a"),st(i,n,e.pinOffsets,r+.2,.8,.8),i}function tM(n,e,t){const i=new ae,s=ze(e),r=.5,o=10,a=n.standard("trimmer-blue",{color:"#1c68b2",roughness:.45}),c=n.standard("trimmer-screw",{color:"#d8b664",metalness:.85,roughness:.35});i.add(n.box(s.width,o,s.depth,a,new M(s.centerX,r+o/2,s.centerZ)));const l=s.left+Math.min(s.depth,s.width)*.52,d=Math.min(s.depth*.38,1.6);i.add(ye(d,.65,c,new M(l,r+o+.32,s.centerZ))),i.add(n.box(d*1.6,.04,.35,n.blackPlasticMaterial,new M(l,r+o+.66,s.centerZ)));const h=t?_i(t,"\u03A9"):void 0,u=Zt(h!==void 0?yr(h,"\u03A9"):t||"3296",s.width*.8,1.7,"#e2e8f0");return u.position.set(s.centerX,r+o*.65,s.front+.01),i.add(u),st(i,n,e.pinOffsets,r+.2),i}function nM(n,e,t,i){if(!t)return null;if(t.spacerHeightMm)return Qx(n,t.spacerHeightMm,ze(t).width/2);if(cv(e.definitionId))return lv(n,e.definitionId,t,e.mounting==="wire-legs");switch(e.definitionId){case"hc-sr04":return hv(n,t,e.mounting==="wire-legs");case"bridge-rectifier":return dv(n,t);case"tda2030a":case"tda2050":case"lm1875":case"tda2003":case"tda7297":return jv(n,t,e.value||t.fallbackLabel);case"speaker-28":case"speaker-40":return qv(n,t);case"rca-jack-black":case"rca-jack-red":case"rca-jack-white":return Dv(n,t);case"phone-jack-mono":case"phone-jack-stereo":return Iv(n,t);case"potentiometer-dual":return Mv(n,t);case"transformer-ei30":return eM(n,t,e.value);case"screw-terminal-2":case"screw-terminal-3":case"screw-terminal-254-2":case"screw-terminal-254-3":case"screw-terminal-254-4":return Vv(n,t);case"push-button":return Sl(n,t);case"slide-switch":return Xv(n,t);case"trimmer":return tM(n,t,e.value);case"female-header":return ua(n,i);case"jumper-cap":return Rv(n,t);case"buzzer":return uv(n,t);case"relay-dpdt":return Uv(n,t,e.value);case"rgb-led-cathode":case"rgb-led-anode":case"ws2812d-f5":return Nv(n,t);case"crystal-hc49":return mv(n,t,e.value);case"ceramic-resonator":return fv(n,t,e.value);case"ldr":return Cv(n,t);case"thermistor":return $v(n,t);case"film-capacitor":return Sv(n,t,e.value);case"dip-switch-2":case"dip-switch-4":case"dip-switch-8":return vv(n,t);case"seven-segment-cc":case"seven-segment-ca":return bl(n,t);case"fuse-holder":return wv(n,t,e.value);case"rotary-encoder":return Fv(n,t);case"dc-barrel-jack":return xv(n,t);case"tactile-6x6":return Sl(n,t);case"latching-switch":return Pv(n,t);case"toggle-spdt":case"toggle-dpdt":return Qv(n,t);case"footswitch-3pdt":return bv(n,t);case"rocker-switch":return Ov(n,t);case"panel-button-red":return yl(n,t,"#d32f2f");case"panel-button-black":return yl(n,t,"#2a2e34");case"rotary-switch-1p12t":case"rotary-switch-2p6t":case"rotary-switch-3p4t":case"rotary-switch-4p3t":return zv(n,t);case"keypad-4x4":case"keypad-3x4":return Av(n,t);case"battery-9v":return Jx(n,t);case"servo-sg90":return kv(n,t);case"dc-motor-130":return _v(n,t);case"stepper-28byj48":return Kv(n,t);case"binding-post-red":return fl(n,"#c62828");case"binding-post-black":return fl(n,"#23262b");case"led-bargraph-10":return Lv(n,t);case"seven-segment-4-cc":case"seven-segment-4-ca":return bl(n,t,4);case"ir-receiver":return Ev(n,t);case"dht22":return vl(n,t,"#f1f2f0",25,"DHT22");case"dht11":return vl(n,t,"#3d8fd1",15.5,"DHT11");case"electret-mic":return yv(n,t);case"audio-jack-3-5mm":return jx(n,t);case"jst-xh-2":case"jst-xh-3":case"jst-xh-4":case"jst-xh-5":return Tv(n,t);case"coin-cell-holder":return pv(n,t);case"battery-2xaa":return _l(n,t,{diameter:14.5,length:50.5,wrap:"#2f7d4a",plusTowardRight:[!1,!0]});case"battery-18650":return _l(n,t,{diameter:18.6,length:65,wrap:"#2563a6",plusTowardRight:[!1]});default:return null}}function iM(n,e,t){const i=new ae,s=n.blackPlasticMaterial,r=n.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28}),o=2.5,a=o+6;for(let c=0;c<e;c++)for(let l=0;l<t;l++){const d=l*Y,h=c*Y;i.add(n.box(Y-.06,o,Y-.06,s,new M(d,o/2,h))),i.add(n.box(.64,a-Oe,.64,r,new M(d,(a+Oe)/2,h)))}return i}function sM(n,e){const t=new ae,i=-.3*Y,s=4.3*Y,r=-1.3*Y,o=.3*Y,a=.6,c=12,l=(i+s)/2,d=a+c/2,h=n.standard("pot-body",{color:"#2d3138",roughness:.55}),u=n.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3});t.add(n.box(s-i,c,o-r,h,new M(l,a+c/2,(o+r)/2)));const f=(v,E,b,T=40)=>{const L=new pe(new wt(v,v,E,T),u);return L.rotation.x=Math.PI/2,L.position.set(l,d,b+E/2),L.castShadow=!0,L};t.add(f(5.6,.5,o));const g=2.3*Y;t.add(f(3.4,g-o-.5,o+.5,28));const _=7,m=f(3,_,g,36);m.material=n.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),t.add(m),t.add(n.box(6,.7,.6,n.blackPlasticMaterial,new M(l,d,g+_+.01)));const p=new ae;st(p,n,[{dx:0,dy:0},{dx:2,dy:0},{dx:4,dy:0}],a+.2,1,.4),t.add(p);const y=e?_i(e,"\u03A9"):void 0,x=y!==void 0?yr(y,"\u03A9"):e;if(x){const v=Zt(x,(s-i)*.7,2.2,"#e2e8f0");v.rotation.x=-Math.PI/2,v.position.set(l,a+c+.01,(o+r)/2),t.add(v)}return t}function ir(n,e){const t=new ae,i=2.4,s=1.4,r=4.6,o=2.8,a=Math.sqrt(i*i-s*s),c=Math.atan2(-s,a),l=new Yt;l.moveTo(-a,-s),l.lineTo(a,-s),l.absarc(0,0,i,c,Math.PI-c,!1);const d=new Ht(l,{depth:r,bevelEnabled:!0,bevelThickness:.15,bevelSize:.12,bevelSegments:2,curveSegments:24});d.rotateX(-Math.PI/2);const h=new pe(d,n.standard("to92-body",{color:"#2b2f34",roughness:.5}));h.position.set(Y,o,0),h.castShadow=!0,t.add(h);for(let u=0;u<3;u++){const f=Y+(u-1)*1.27;t.add(n.lead([new M(u*Y,Oe,0),new M(u*Y,1.2,0),new M(f,o,0),new M(f,o+.4,0)]))}if(e){const u=Zt(e,a*1.8,1.1,"#c7ced6");u.position.set(Y,o+r*.62,s+.13),t.add(u)}return t}function rM(n,e){const t=new ae,i=e.map(l=>l.dx*Y),s=e.map(l=>l.dy*Y),r=Math.min(...i),o=Math.max(...i),a=Math.min(...s),c=Math.max(...s);t.add(n.box(o-r+2,3,c-a+2,n.blackPlasticMaterial,new M((r+o)/2,2.5,(a+c)/2)));for(const l of e)t.add(n.lead([new M(l.dx*Y,Oe,l.dy*Y),new M(l.dx*Y,1.2,l.dy*Y)]));return t}function oM(n,e){var a;const t=xd(e),i=e.mounting==="bottom",s=t?vd(t,e.rows,e.cols):[{dx:0,dy:0}];if(t){const c=jo({x:e.anchorX,y:e.anchorY}),l=Md(t,{at:c,rotation:e.rotationAngle,rows:e.rows,cols:e.cols});for(const d of l.pins)n.solder(pt(d.x),pt(d.y),i)}else n.solder(e.anchorX,e.anchorY);const r=yd(e);let o;switch(r){case"transistor":o=ir(n,e.value);break;case"mosfet":o=zi(n,e.value);break;case"power-transistor":o=zi(n,e.value);break;case"regulator-7805":o=zi(n,e.value||"7805");break;case"regulator-lm317":o=zi(n,e.value||"LM317");break;case"regulator-ld1117":o=zi(n,e.value||"1117");break;case"regulator-7809":case"regulator-7812":case"regulator-7815":case"regulator-7905":case"regulator-7912":case"regulator-7915":o=zi(n,e.value||(t==null?void 0:t.fallbackLabel));break;case"transistor-to126":o=Jv(n,e.value);break;case"regulator-78l05":o=ir(n,e.value||"78L05");break;case"ds18b20":o=ir(n,e.value||"DS18B20");break;case"lm35":o=ir(n,e.value||"LM35");break;case"potentiometer":o=sM(n,e.value);break;case"header-pins":o=iM(n,e.rows,e.cols);break;default:o=r===Sd&&t?Ih(n,t,t.name,e.mounting==="wire-legs"):(a=nM(n,{...e,definitionId:r},t,s))!=null?a:rM(n,s)}if(e.mounting==="removable"){const c=ua(n,s);o.position.y=bs,c.add(o),o=c}return o.position.copy(n.frame.point(e.anchorX,e.anchorY)),i&&(o.scale.y=-1,o.position.y=yt),o.rotation.y=-e.rotationAngle*Math.PI/180,o}const yo=2.4,aM={pin:[2.5,16.5],socket:[8.5,20.5],jst:[1.6,10]},cM=3.6,lM=3.6,hM=2.9,qo=3,Bh=1,Yo=3,wl=10,El=3.5,dM=2.5,Tl="#777676",So=.15,uM=1.5,fM=.7,pM=14*2.54/50,Al=6,mM=.3,vr=.3,gM=n=>.9+.65*n,_M=.004,zn=([n,e])=>`${n},${e}`,Xi=(n,e)=>n[0]===e[0]&&n[1]===e[1];function zh(n,e){return e.map(([t,i])=>({x:n.x(pt(t)),z:n.z(pt(i))}))}function Hh(n,e){return Gh(zh(n,e))}function Gh(n,e=pM){const t=n.filter((s,r,o)=>r===0||Math.hypot(s.x-o[r-1].x,s.z-o[r-1].z)>1e-6);if(t.length<3)return t;const i=[t[0]];for(let s=1;s<t.length-1;s++){const[r,o,a]=[t[s-1],t[s],t[s+1]],c=Math.hypot(o.x-r.x,o.z-r.z),l=Math.hypot(a.x-o.x,a.z-o.z),d=Math.min(e,c/2,l/2),h={x:o.x-(o.x-r.x)/c*d,z:o.z-(o.z-r.z)/c*d},u={x:o.x+(a.x-o.x)/l*d,z:o.z+(a.z-o.z)/l*d};for(let f=0;f<=Al;f++){const g=f/Al;i.push({x:h.x*(1-g)*(1-g)+o.x*2*(1-g)*g+u.x*g*g,z:h.z*(1-g)*(1-g)+o.z*2*(1-g)*g+u.z*g*g})}}return i.push(t[t.length-1]),i}function xM(n){const e=[{...n[0],s:0}];let t=0;for(let i=1;i<n.length;i++){const s=n[i-1],r=n[i],o=Math.hypot(r.x-s.x,r.z-s.z);if(o<1e-6)continue;const a=Math.max(1,Math.ceil(o/mM));for(let c=1;c<=a;c++){const l=c/a;e.push({x:s.x+(r.x-s.x)*l,z:s.z+(r.z-s.z)*l,s:t+o*l})}t+=o}return e}const _a=class{constructor(){Le(this,"cells",new Map);Le(this,"stamp",0);Le(this,"seen",new WeakMap)}add(e,t,i){for(let s=1;s<t.length;s++){const r=t[s-1],o=t[s],a={ax:r.x,az:r.z,ah:r.h,bx:o.x,bz:o.z,bh:o.h,radius:i,wire:e},c=i;for(const l of this.cellsAround(Math.min(r.x,o.x)-c,Math.min(r.z,o.z)-c,Math.max(r.x,o.x)+c,Math.max(r.z,o.z)+c)){const d=this.cells.get(l);d?d.push(a):this.cells.set(l,[a])}}}*cellsAround(e,t,i,s){const r=_a.CELL;for(let o=Math.floor(e/r);o<=Math.floor(i/r);o++)for(let a=Math.floor(t/r);a<=Math.floor(s/r);a++)yield`${o},${a}`}near(e,t,i,s){var o;const r=++this.stamp;for(const a of this.cellsAround(e-i,t-i,e+i,t+i))for(const c of(o=this.cells.get(a))!=null?o:[])this.seen.get(c)!==r&&(this.seen.set(c,r),s(c))}};let ar=_a;Le(ar,"CELL",2);function vM(n,e,t){const i=n.bx-n.ax,s=n.bz-n.az,r=i*i+s*s,o=r?Math.max(0,Math.min(1,((e-n.ax)*i+(t-n.az)*s)/r)):0;return{distance:Math.hypot(e-(n.ax+i*o),t-(n.az+s*o)),height:n.ah+(n.bh-n.ah)*o}}function MM(n){if(n.length<3)return n;const e=new Uint8Array(n.length);e[0]=e[n.length-1]=1;const t=[[0,n.length-1]],i=new M,s=new M;for(;t.length;){const[r,o]=t.pop();i.subVectors(n[o],n[r]);const a=i.lengthSq();let c=-1,l=_M;for(let d=r+1;d<o;d++){s.subVectors(n[d],n[r]);const h=a?Math.max(0,Math.min(1,s.dot(i)/a)):0,u=s.addScaledVector(i,-h).length();u>l&&([c,l]=[d,u])}c>0&&(e[c]=1,t.push([r,c],[c,o]))}return n.filter((r,o)=>e[o])}function ga(n){const e=Mr(n);return e.slice(1).map((t,i)=>[e[i],t])}function yM(n,[e,t]){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])!==0?!1:Math.min(e[0],t[0])<=n[0]&&n[0]<=Math.max(e[0],t[0])&&Math.min(e[1],t[1])<=n[1]&&n[1]<=Math.max(e[1],t[1])}const SM=([n,e],[t,i])=>(e[0]-n[0])*(i[1]-t[1])-(e[1]-n[1])*(i[0]-t[0])===0;function bo(n,e){const t=ga(n);return e==="from"?t[0]:t[t.length-1]}function bM(n,e){return Xi(n.from,e)||Xi(n.to,e)?[]:ga(n).filter(t=>yM(e,t))}function wM(n,e){var g,_,m,p,y;const t=Ro(n),i=x=>new Set(x.flatMap(v=>v.pins.map(E=>zn(E.at)))),s=i(t),r=i(t.filter(x=>x.side!=="bottom")),o=bd(n),a=n.wires.map((x,v)=>({wire:x,index:v})).filter(({wire:x})=>!Po(x)),c=new Map;for(const{wire:x,index:v}of a)for(const E of["from","to"]){const b=zn(x[E]);c.set(b,[...(g=c.get(b))!=null?g:[],{index:v,end:E}])}const l=new Set(s);for(const x of n.wires)if(Po(x))for(const v of $o(x))l.add(zn(v));const d=x=>{var v,E;return`${ss(x)}|${((v=x.color)!=null?v:Tl).toLowerCase()}|${(E=x.width)!=null?E:sr}`},h=x=>{var E;const v=(E=c.get(x))!=null?E:[];return v.length===2&&v[0].index!==v[1].index&&!l.has(x)&&d(n.wires[v[0].index])===d(n.wires[v[1].index])},u=[];for(const x of[!1,!0]){const v=new ar;let E=0;const b=a.filter(({wire:L})=>ss(L)===x),T=L=>!x&&wd(L,n.board);for(const{wire:L,index:S}of[...b.filter(({wire:A})=>!T(A)),...b.filter(({wire:A})=>T(A))]){const A=(_=L.width)!=null?_:sr,D=Wo(A),B=T(L),G=B?EM(o[S],e,n):{},C=xM(B?TM(e,L,G):Hh(e,Mr(L))),N=C[C.length-1].s,z=se=>!zl(n.board,L[se])&&s.has(zn(L[se])),K=B?AM(C,Cl(G.from,D,z("from")),Cl(G.to,D,z("to"))):C.map(()=>D),H=K.slice(),X=[];for(const se of B?[]:["from","to"]){const de=L[se],Te=bo(L,se),ve=se==="from"?Te[1]:Te[0],Me=ve[0]-de[0],I=ve[1]-de[1];for(const oe of a){if(oe.index>=S||ss(oe.wire)!==x)continue;const $=bM(oe.wire,de),ce=["from","to"].filter(R=>Xi(oe.wire[R],de)).map(R=>bo(oe.wire,R)),Z=[...$,...ce];if(!Z.length)continue;const Ae=Z.map(([R,w])=>{if(ce.length){const te=Xi(R,de)?w:R;if(Me*(te[0]-de[0])+I*(te[1]-de[1])<=0)return 1}const O=w[0]-R[0],ne=w[1]-R[1];return Math.abs(Me*ne-I*O)/(Math.hypot(Me,I)*Math.hypot(O,ne))});if(Ae.includes(0))continue;const he=Math.min(6,(D+Wo((m=oe.wire.width)!=null?m:sr)+So+.3)/Math.max(.25,Math.min(...Ae)));X.push(se==="from"?{wire:oe.index,from:0,to:he}:{wire:oe.index,from:N-he,to:N})}}C.forEach((se,de)=>{v.near(se.x,se.z,D+E+So,Te=>{if(X.some(oe=>oe.wire===Te.wire&&se.s>=oe.from&&se.s<=oe.to))return;const ve=D+Te.radius+So,{distance:Me,height:I}=vM(Te,se.x,se.z);Me>=ve||(H[de]=Math.max(H[de],I+Math.sqrt(ve*ve-Me*Me)))})});for(const se of ga(L)){const[de,Te]=se,ve=Math.max(Math.abs(Te[0]-de[0]),Math.abs(Te[1]-de[1]));for(let Me=0;Me<=ve;Me++){const I=[de[0]+(Te[0]-de[0])*Me/ve,de[1]+(Te[1]-de[1])*Me/ve];if(!Number.isInteger(I[0])||!Number.isInteger(I[1])||Xi(I,L.from)||Xi(I,L.to))continue;const oe=zn(I),$=((p=c.get(oe))!=null?p:[]).filter(he=>he.index!==S);if(!((x?s:r).has(oe)||$.some(he=>{const R=n.wires[he.index];return!(he.index>S&&ss(R)===x&&SM(bo(R,he.end),se))})))continue;const Z=e.x(pt(I[0])),Ae=e.z(pt(I[1]));C.forEach((he,R)=>{Math.hypot(he.x-Z,he.z-Ae)<=fM&&(H[R]=Math.max(H[R],uM+D))})}}const j=H.slice();H.forEach((se,de)=>{const Te=se-K[de];if(Te<=1e-4)return;const ve=gM(Te);for(let Me=de-1;Me>=0&&C[de].s-C[Me].s<vr+ve;Me--)j[Me]=Math.max(j[Me],K[Me]+Te*Il(C[de].s-C[Me].s,ve));for(let Me=de+1;Me<C.length&&C[Me].s-C[de].s<vr+ve;Me++)j[Me]=Math.max(j[Me],K[Me]+Te*Il(C[Me].s-C[de].s,ve))}),v.add(S,C.map((se,de)=>({x:se.x,z:se.z,h:j[de]})),D),E=Math.max(E,D);const J=C.map((se,de)=>new M(se.x,x?yt-j[de]:j[de],se.z));B&&RM(J,G,e,D);const le=MM(J),q={from:h(zn(L.from)),to:h(zn(L.to))},ee=B?PM(le,G):le,me=se=>x?s.has(zn(L[se])):B&&z(se),we={from:me("from"),to:me("to")};u.push({index:S,line:ee,radius:D,color:(y=L.color)!=null?y:Tl,width:A,bottom:x,joined:q,fitted:G,onPin:we})}}const f=new Map(u.map(x=>[x.index,x]));for(const[x,v]of c){if(!h(x))continue;const E=v.map(({index:L,end:S})=>{const A=f.get(L).line;return S==="from"?A[0]:A[A.length-1]}),T=ss(n.wires[v[0].index])?Math.min(...E.map(L=>L.y)):Math.max(...E.map(L=>L.y));for(const L of E)L.y=T}return u.sort((x,v)=>x.index-v.index)}function EM(n={},e,t){const i=s=>zl(t.board,s.at)?0:mr;return{...n.from?{from:Rl(n.from,e,i(n.from))}:{},...n.to?{to:Rl(n.to,e,i(n.to))}:{}}}function Rl(n,e,t){var l,d;const[i,s]=(l=n.facing)!=null?l:[0,1];if(n.kind==="screw"){const h=(d=n.reach)!=null?d:1,u=n.definitionId.startsWith("screw-terminal-254")?hM:lM;return{kind:"screw",opening:new M(e.x(pt(n.at[0]+i*h)),u+t,e.z(pt(n.at[1]+s*h))),inward:new M(-i,0,-s)}}const[r,o]=aM[n.kind],a=n.kind==="jst"?cM:yo,c=Math.abs(i)>Math.abs(s);return{kind:"plug",bottom:n.bottom,at:new M(e.x(pt(n.at[0])),t,e.z(pt(n.at[1]))),base:r+t,top:o+t,across:c?a:yo,deep:c?yo:a,pale:n.kind==="jst"}}function TM(n,e,t){var s,r;const i=zh(n,Mr(e));return((s=t.to)==null?void 0:s.kind)==="screw"&&i.splice(i.length-1,1,...Pl(t.to,i[i.length-2])),((r=t.from)==null?void 0:r.kind)==="screw"&&i.splice(0,1,...Pl(t.from,i[1]).reverse()),Gh(i,dM)}function Pl(n,e){const t={x:n.opening.x,z:n.opening.z};if(e){const i=e.x-t.x,s=e.z-t.z,r=-(i*n.inward.x+s*n.inward.z),o=Math.abs(i*n.inward.z-s*n.inward.x);if(r>.5&&o<.05)return[t]}return[{x:t.x-n.inward.x*qo,z:t.z-n.inward.z*qo},t]}function Cl(n,e,t=!1){return(n==null?void 0:n.kind)==="plug"?{height:n.top+Bh+Yo,hold:Yo}:(n==null?void 0:n.kind)==="screw"?{height:n.opening.y,hold:qo}:t?{height:$_,hold:El}:{height:e,hold:El}}function AM(n,e,t){const i=n[n.length-1].s,s=Math.min(1,i*.8/Math.max(1e-6,e.hold+t.hold)),r=e.hold*s,o=i-t.hold*s;return n.map(({s:a})=>{const c=o>r?Math.min(1,Math.max(0,(a-r)/(o-r))):a>=o?1:0;return e.height+(t.height-e.height)*c*c*(3-2*c)})}function RM(n,e,t,i){const s=a=>(a==null?void 0:a.kind)==="plug"&&!!a.bottom,r=s(e.from),o=s(e.to);if(!(!r&&!o)){for(const a of[e.from,e.to])(a==null?void 0:a.kind)!=="plug"||!a.bottom||(a.top=yt-a.top,a.base=yt-a.base);r||n.reverse();for(const a of n){if(!(r&&o)&&(Math.abs(a.x)>t.width/2+i||Math.abs(a.z)>t.depth/2+i))break;a.y=yt-a.y}r||n.reverse()}}function PM(n,e){var i,s;let t=n;return((i=e.from)==null?void 0:i.kind)==="plug"&&(t=Ll(t,e.from)),((s=e.to)==null?void 0:s.kind)==="plug"&&(t=Ll([...t].reverse(),e.to).reverse()),t}function Ll(n,e){const t=new M(e.at.x,e.top,e.at.z),i=e.bottom?-1:1,s=new M(e.at.x,e.top+i*Bh,e.at.z),r=CM(n,Yo),o=r[0],a=r.length>1?r[1].clone().sub(o):new M(o.x-t.x,0,o.z-t.z);a.lengthSq()<1e-9&&a.set(1,0,0),a.normalize();const c=s.distanceTo(o)*.39,l=s.clone().add(new M(0,i*c,0)),d=o.clone().addScaledVector(a,-c),h=[];for(let u=1;u<wl;u++){const f=u/wl,g=1-f;h.push(s.clone().multiplyScalar(g*g*g).addScaledVector(l,3*g*g*f).addScaledVector(d,3*g*f*f).addScaledVector(o,f*f*f))}return[t,s,...h,...r]}function CM(n,e){let t=e;for(let i=1;i<n.length;i++){const s=n[i].distanceTo(n[i-1]);if(s>t)return[n[i-1].clone().lerp(n[i],t/s),...n.slice(i)];t-=s}return[n[n.length-1].clone()]}function Il(n,e){if(n<=vr)return 1;const t=(n-vr)/e;return t>=1?0:(1+Math.cos(Math.PI*t))/2}function LM(n,e,t){return Hh(n,e).map(i=>new M(i.x,t,i.z))}function IM(n,e=()=>!1){const t=new Set,i=new Set;n.traverse(r=>{const o=r;if(!(!o.geometry||!o.material||o.userData.mark)){e(o.geometry)||t.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:[o.material])e(a)||i.add(a)}});const s=new Set;for(const r of i){const o=r;for(const a of Object.keys(o)){const c=o[a];c instanceof Dt&&s.add(c)}r.dispose()}t.forEach(r=>r.dispose()),s.forEach(r=>r.dispose())}const Zo=Id;function wo(n,...e){const t={...n};for(const i of["ref","instanceId",...e])delete t[i];return t}function Ko(n){switch(n.kind){case"ic":return{key:`ic:${JSON.stringify(wo(n.entry,"at"))}`,at:n.entry.at};case"standard-component":{const{from:e,to:t}=n.entry;return{key:`standard:${JSON.stringify({...wo(n.entry,"from","to"),span:[t[0]-e[0],t[1]-e[1]]})}`,at:e}}case"advanced-component":return{key:`advanced:${JSON.stringify(wo(n.entry,"at"))}`,at:n.entry.at}}}function Vh(n,e,t=e.entry.ref){switch(e.kind){case"ic":return Ux(n,nx(e.entry,t));case"standard-component":return $x(n,ix(e.entry,t));case"advanced-component":return oM(n,sx(e.entry,t))}}const DM=n=>{var e;return(e=n.entry.instanceId)!=null?e:`ref:${n.entry.ref}`};function UM(n){n.traverse(e=>{const t=e.material;e.castShadow=!(t&&!Array.isArray(t)&&t.transparent)})}class jM{constructor(){Le(this,"root",new ae);Le(this,"frame",new nl({type:"perfboard",cols:0,rows:0}));Le(this,"kit",new il(this.frame));Le(this,"boardKey","");Le(this,"boardGroup");Le(this,"parts",[]);Le(this,"partsGroup",new ae);Le(this,"wireKey","");Le(this,"wires",[]);Le(this,"wiresGroup",new ae);Le(this,"solderPathsGroup",new ae);Le(this,"jointsKey","");Le(this,"joints");Le(this,"boardPx",{width:0,height:0});Le(this,"sockets",{headers:new Set,socket:new Map,users:new Map});this.root.name="Perfboard",this.partsGroup.name="Parts",this.wiresGroup.name="Wires",this.solderPathsGroup.name="Solder paths",this.root.add(this.partsGroup,this.wiresGroup,this.solderPathsGroup)}get partCount(){return this.parts.length}get wireCount(){return this.wires.filter(e=>!e.key.startsWith("solder:")).length}get sceneKit(){return this.kit}update(e){let t=!1;const i=new nl(e.board);i.sizeKey!==this.frame.sizeKey&&(this.clear(),this.frame=i,this.kit=new il(this.frame),t=!0);const s=JSON.stringify(e.board);return s!==this.boardKey&&(this.boardKey=s,this.boardGroup&&this.dispose3d(this.boardGroup),this.boardGroup=px(this.kit,ex(e)),this.boardGroup.name="Board",this.root.add(this.boardGroup),t=!0),this.boardPx={width:e.board.cols*ii,height:e.board.rows*ii},this.updateParts(e)&&(t=!0),this.updateWires(e)&&(t=!0),this.updateJoints()&&(t=!0),t}updateParts(e){const t=Ed(e),i=Ro(e);this.sockets=Td(e,i);const s=Ad(e,i),r=Rd(e,s),o=Pd(e).map(f=>(f.kind!=="standard-component"&&(f.entry={...f.entry,mounting:r.get(f.entry.ref)}),{part:f,...Ko(f),identity:DM(f)})),a=new Set(this.parts),c=new Map;for(const f of o){const g=this.parts.find(_=>a.has(_)&&_.identity===f.identity&&_.key===f.key);g&&(c.set(f,g),a.delete(g))}for(const f of o){if(c.has(f))continue;const g=this.parts.find(_=>a.has(_)&&_.key===f.key);g&&(c.set(f,g),a.delete(g))}let l=a.size>0;for(const f of a)this.dispose3d(f.holder);let d;const h=f=>{var g;return(g=(d!=null?d:d=Q_(e)).get(f))!=null?g:f},u=[];for(const f of o){let g=c.get(f);if(!g){const{built:p,holes:y}=this.kit.capture(()=>Vh(this.kit,f.part,h(f.part.entry.ref))),x=new ae;p&&x.add(p),UM(x),this.partsGroup.add(x),g={key:f.key,builtAt:f.at,at:f.at,holder:x,holes:y,ref:"",identity:f.identity,bounds:new Dn,lift:0},g.bounds.setFromObject(x),l=!0}if(g.at[0]!==f.at[0]||g.at[1]!==f.at[1]){const p=new M((f.at[0]-g.at[0])*Y,0,(f.at[1]-g.at[1])*Y);g.holder.position.add(p),g.bounds.translate(p),g.at=f.at,l=!0}const _=f.part.entry.ref,m=t.has(_)?mr:s.has(_)?bs:0;if(g.lift!==m){const p=new M(0,m-g.lift,0);g.holder.position.add(p),g.bounds.translate(p),g.lift=m,l=!0}g.ref!==f.part.entry.ref&&(g.ref=f.part.entry.ref,g.holder.name=h(g.ref)),g.identity=f.identity,g.bottom=Zo(f.part),g.holder.userData.pick={kind:"part",ref:g.ref},u.push(g)}return this.parts=u,l}partHoles(e){const t=e.at[0]-e.builtAt[0],i=e.at[1]-e.builtAt[1];return!t&&!i?e.holes:e.holes.map(s=>({...s,px:s.px+t*ii,py:s.py+i*ii,x:s.x+t*Y,z:s.z+i*Y}))}updateWires(e){var c;const t=this.parts.flatMap(l=>this.partHoles(l).map(d=>(l.bottom?"bottom:":"")+ko(d.px,d.py))).sort(),i=`${JSON.stringify(e.wires)}|${t.join(";")}`;if(i===this.wireKey)return!1;this.wireKey=i;const s=wM(e,this.frame),r=new Map(s.map(l=>[l.index,l])),o=new Map;for(const l of this.wires)o.set(l.key,[...(c=o.get(l.key))!=null?c:[],l]);const a=[];e.wires.forEach((l,d)=>{var m,p,y;const h=r.get(d),u=Po(l)?tx(l):void 0,f=u?()=>Mx(this.kit,u):h?()=>Ax(this.kit,h):void 0;if(!f)return;const g=u?`solder:${JSON.stringify(u.points)}`:`jumper:${h==null?void 0:h.color}:${h==null?void 0:h.radius}:${h==null?void 0:h.joined.from}:${h==null?void 0:h.joined.to}:${JSON.stringify(h==null?void 0:h.onPin)}:${JSON.stringify((m=h==null?void 0:h.fitted)!=null?m:{})}:`+((p=h==null?void 0:h.line.map(x=>`${x.x.toFixed(3)},${x.y.toFixed(3)},${x.z.toFixed(3)}`).join(" "))!=null?p:"");let _=(y=o.get(g))==null?void 0:y.shift();if(!_){const{built:x,holes:v}=this.kit.capture(f);(u?this.solderPathsGroup:this.wiresGroup).add(x),_={key:g,object:x,holes:v,index:d,bounds:new Dn().setFromObject(x)}}_.index=d,_.object.userData.pick={kind:"wire",index:d},a.push(_)});for(const l of o.values())for(const d of l)this.dispose3d(d.object);return this.wires=a,!0}updateJoints(){var o;const e=new Map;if(this.boardKey.includes('"breadboard"'))return this.joints?(this.dispose3d(this.joints),this.joints=void 0,this.jointsKey="",!0):!1;const{width:t,height:i}=this.boardPx,s=a=>{var l;if(a.px<=0||a.py<=0||a.px>=t||a.py>=i)return;const c=ko(a.px,a.py);(l=e.get(c))!=null&&l.top||e.set(c,a)};for(const a of this.parts)for(const c of this.partHoles(a))s(c);for(const a of this.wires.flatMap(c=>c.holes))s(a);const r=Array.from(e,([a,c])=>c.top?`top:${a}`:a).sort().join(";");return r===this.jointsKey?!1:(this.jointsKey=r,this.joints&&this.dispose3d(this.joints),this.joints=(o=yx(this.kit,Array.from(e.values())))!=null?o:void 0,this.joints&&(this.joints.name="Solder joints",this.root.add(this.joints)),!0)}pickTargets(){return[...this.parts.map(e=>({object:e.holder,bounds:e.bounds,item:{kind:"part",ref:e.ref},bottom:e.bottom})),...this.wires.map(e=>({object:e.object,bounds:e.bounds,item:{kind:"wire",index:e.index}}))]}liftAt([e,t]){const{width:i,height:s}=this.boardPx,[r,o]=[e*ii,t*ii];return r>=0&&o>=0&&r<i&&o<s?0:mr}liftFor(e){if(Zo(e)||e.kind==="advanced-component"&&e.entry.cornerMount)return 0;const t=this.liftAt(Ko(e).at);if(t||e.kind==="advanced-component"&&Cd(e.entry))return t;const[i]=Ro({placedIcs:e.kind==="ic"?[e.entry]:[],placedStandardComponents:e.kind==="standard-component"?[e.entry]:[],placedAdvancedComponents:e.kind==="advanced-component"?[e.entry]:[]});return(i==null?void 0:i.known)&&Ld(this.sockets,i.pins)?bs:0}partLift(e){var t,i;return(i=(t=this.parts.find(s=>s.ref===e))==null?void 0:t.lift)!=null?i:0}partObject(e){var t;return(t=this.parts.find(i=>i.ref===e))==null?void 0:t.holder}partIsUnder(e){var t;return!!((t=this.parts.find(i=>i.ref===e))!=null&&t.bottom)}partBounds(e){var t;return(t=this.parts.find(i=>i.ref===e))==null?void 0:t.bounds}wireObject(e){var t;return(t=this.wires.find(i=>i.index===e))==null?void 0:t.object}partBoxes(){return this.parts.map(e=>({ref:e.ref,bounds:e.bounds}))}isPinMaterial(e){return this.kit.isPinMaterial(e)}dispose3d(e){e.removeFromParent(),IM(e,t=>this.kit.isShared(t))}clear(){for(const e of this.parts)this.dispose3d(e.holder);for(const e of this.wires)this.dispose3d(e.object);for(const e of[this.boardGroup,this.joints])e&&this.dispose3d(e);this.parts=[],this.wires=[],this.boardGroup=this.joints=void 0,this.boardKey=this.wireKey=this.jointsKey="",this.kit.dispose()}dispose(){this.clear(),this.root.removeFromParent()}}const ni="#38bdf8",Eo="#e879f9",Dl="#ef6a54",To="#f1f5f9",NM="#eaa96a",Ul={selected:3,net:2,erase:1,hover:0};function Hn(n,e,t){return new Kn({uniforms:{color:{value:new Je(n)},base:{value:e},rim:{value:t}},vertexShader:`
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
      }`,transparent:!0,depthWrite:!1,side:Mt,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})}function Gn(n){return n.depthTest=!1,n.depthWrite=!1,n.transparent=!0,n}const Hi=n=>(n.userData.mark=!0,n.traverse(e=>{e.userData.mark=!0}),n),Ao=.03;function OM(n){return Object.values(n).filter(t=>t instanceof Dt)}class JM{constructor(e){Le(this,"root",Hi(new ae));Le(this,"glows",{selected:Hn(ni,.3,.85),net:Hn(Eo,.32,.75),hover:Hn(To,.14,.7),erase:Hn(Dl,.36,.75)});Le(this,"throughGlows",{selected:Gn(Hn(ni,.3,.3)),net:Gn(Hn(Eo,.32,.3)),hover:Gn(Hn(To,.2,.3)),erase:Gn(Hn(Dl,.36,.3))});Le(this,"glowing",new Map);Le(this,"ringMaterials",new Map);Le(this,"ring",new Mn(1.08,1.42,32).rotateX(-Math.PI/2));Le(this,"wideRing",new Mn(1.55,1.9,36).rotateX(-Math.PI/2));Le(this,"disc",new As(.62,24).rotateX(-Math.PI/2));Le(this,"discRim",new Mn(.62,.86,24).rotateX(-Math.PI/2));Le(this,"transient",new ae);Le(this,"routeKey","");Le(this,"fromBelow",!1);Le(this,"route");Le(this,"ratsnestKey","");Le(this,"ratsnest");Le(this,"holeLabelsKey","");Le(this,"holeLabels");Le(this,"ghosts",new Map);Le(this,"ghostUse",0);Le(this,"ghostKit");this.model=e,this.root.name="Marks",this.root.add(this.transient)}get frame(){return this.model.frame}ringMaterial(e,t=.95){const i=`${e}/${t}`;let s=this.ringMaterials.get(i);return s||(s=Gn(new fn({color:e,opacity:t,side:Mt})),this.ringMaterials.set(i,s)),s}faceY(e){return this.fromBelow?yt-e:e}holePoint([e,t],i=Ao){return this.frame.point(pt(e),pt(t),this.faceY(i))}update(e,t=!1){var i,s;this.fromBelow=t,this.updateGlows(e),this.updateGhosts((i=e.ghosts)!=null?i:[]),this.updateRoute(e.route),this.updateRatsnest((s=e.ratsnest)!=null?s:[]),this.updateTransient(e)}updateGlows(e){var a,c,l,d;const t=new Map,i=new Set,s=(h,u)=>{if(!h)return;const f=t.get(h);(!f||Ul[u]>Ul[f])&&t.set(h,u)},r=h=>{if(h.kind!=="part")return h.kind==="wire"?this.model.wireObject(h.index):void 0;const u=this.model.partObject(h.ref);return u&&!this.fromBelow&&this.model.partIsUnder(h.ref)&&i.add(u),u};for(const h of(a=e.hovered)!=null?a:[])s(r(h),e.hoverTone==="erase"?"erase":"hover");for(const h of(l=(c=e.highlight)==null?void 0:c.wires)!=null?l:[])s(this.model.wireObject(h),"net");for(const h of(d=e.selected)!=null?d:[])s(r(h),"selected");const o=(h,u)=>(i.has(h)?this.throughGlows:this.glows)[u];for(const[h,{glow:u,overlays:f}]of this.glowing){const g=t.get(h);if(!(g&&o(h,g)===u)){for(const _ of f)_.removeFromParent();this.glowing.delete(h)}}for(const[h,u]of t){if(this.glowing.has(h))continue;const f=o(h,u),g=[],_=[];h.traverse(m=>{const p=m;if(!p.isMesh||p.userData.mark||p.isInstancedMesh)return;const y=p.material;!Array.isArray(p.material)&&y.transparent&&y.map||_.push(p)});for(const m of _){const p=new pe(m.geometry,f);p.userData.mark=!0,p.renderOrder=5,p.raycast=()=>{},m.add(p),g.push(p)}this.glowing.set(h,{glow:f,overlays:g})}}updateGhosts(e){for(const i of this.ghosts.values())i.holder.visible=!1;this.ghostKit&&this.ghostKit!==this.model.sceneKit&&this.clearGhosts(),this.ghostKit=this.model.sceneKit;for(const i of e){const{key:s,at:r}=Ko(i);let o=this.ghosts.get(s);if(!o){const c=this.model.sceneKit,{built:l}=c.capture(()=>Vh(c,i)),d=new ae;l&&d.add(l);const h=[],u=new Set,f=new Set,g=_=>{OM(_).forEach(p=>u.add(p)),c.isShared(_)||f.add(_);const m=_.clone();return m.transparent=!0,m.opacity=Math.min(m.opacity,1)*.5,m.depthWrite=!1,h.push(m),m};d.traverse(_=>{const m=_;!m.isMesh||(m.castShadow=!1,m.raycast=()=>{},m.material=Array.isArray(m.material)?m.material.map(g):g(m.material))}),f.forEach(_=>_.dispose()),Hi(d),o={holder:d,builtAt:r,used:0,materials:h,textures:Array.from(u)},this.ghosts.set(s,o),this.root.add(d)}o.holder.position.set((r[0]-o.builtAt[0])*Y,this.model.liftFor(i),(r[1]-o.builtAt[1])*Y);const a=Zo(i)&&!this.fromBelow;for(const c of o.materials)c.depthTest=!a;o.holder.visible=!0,o.used=++this.ghostUse}const t=Array.from(this.ghosts.entries()).sort((i,s)=>s[1].used-i[1].used).slice(6);for(const[i,s]of t)this.disposeGhost(s),this.ghosts.delete(i)}disposeGhost(e){e.holder.removeFromParent(),e.holder.traverse(t=>{const i=t;i.isMesh&&!this.model.sceneKit.isShared(i.geometry)&&i.geometry.dispose()}),e.materials.forEach(t=>t.dispose()),e.textures.forEach(t=>t.dispose())}clearGhosts(){for(const e of this.ghosts.values())this.disposeGhost(e);this.ghosts.clear()}updateRoute(e){var o,a;const t=e&&e.points.length>1?`${this.fromBelow}|${JSON.stringify(e)}`:"";if(t===this.routeKey||(this.routeKey=t,this.route&&(this.route.removeFromParent(),this.route.traverse(c=>{const l=c;!l.isMesh||(l.geometry.dispose(),l.material.dispose())}),this.route=void 0),!e||e.points.length<2))return;const i=new ae,s=(c,l,d)=>{const h=new pe(c,l);h.renderOrder=d,h.raycast=()=>{},i.add(h)},r=(c,l)=>new fn({color:c,transparent:!0,opacity:l,depthWrite:!1});if(e.kind==="solder"){const c=(d,h)=>{const u=e.points.map(([g,_])=>this.frame.point(pt(g),pt(_),0)),f=di([u],d,12);return f.scale(1,h/(2*d),1),f.translate(0,this.faceY(h/2+.02),0),f};s(c(.72,.36),r("#1e293b",.55),6),s(c(.5,.42),r("#e5e9ee",.95),7);const l=$o({from:e.points[0],to:e.points[e.points.length-1],via:e.points.slice(1,-1)});for(const d of l){const h=new cn(.82,20,10);h.scale(1,.32,1);const u=this.holePoint(d,.2);h.translate(u.x,u.y,u.z),s(h,r("#f1f5f9",.95),8)}}else{const c=Wo((o=e.width)!=null?o:sr),l=LM(this.frame,e.points,c).map(d=>d.setY(this.faceY(c)));s(di([l],c,12),r((a=e.color)!=null?a:"#3b82f6",.7),6)}this.route=Hi(i),this.root.add(i)}updateRatsnest(e){const t=e.length?`${this.fromBelow}|${JSON.stringify(e)}`:"";if(t===this.ratsnestKey||(this.ratsnestKey=t,this.ratsnest&&(this.ratsnest.removeFromParent(),this.ratsnest.traverse(c=>{const l=c;!l.isMesh||(l.geometry.dispose(),l.material.dispose())}),this.ratsnest=void 0),!e.length))return;const i=e.some(c=>c.strong),s={strong:[],faint:[]},r=1.1,o=.7;for(const{from:c,to:l,strong:d}of e){const h=this.holePoint(c,0),u=this.holePoint(l,0),f=Math.min(16,3+h.distanceTo(u)*.3),g=Array.from({length:49},(y,x)=>{const v=x/48;return h.clone().lerp(u,v).setY(this.faceY(Math.sin(Math.PI*v)*f+.4))}),_=[0];for(let y=1;y<g.length;y++)_.push(_[y-1]+g[y].distanceTo(g[y-1]));const m=y=>{let x=1;for(;x<g.length-1&&_[x]<y;)x++;const v=_[x]-_[x-1];return g[x-1].clone().lerp(g[x],v?(y-_[x-1])/v:0)},p=_[_.length-1];for(let y=0;y<p;y+=r+o){const x=Math.min(p,y+r),v=[m(y),...g.filter((E,b)=>_[b]>y&&_[b]<x),m(x)];(d||!i?s.strong:s.faint).push(v)}}const a=new ae;for(const[c,l]of Object.entries(s)){if(!l.length)continue;const d=new pe(di(l,c==="strong"?.16:.11,6),Gn(new fn({color:"#fde047",opacity:c==="strong"?.95:.45})));d.renderOrder=8,d.raycast=()=>{},a.add(d)}this.ratsnest=Hi(a),this.root.add(a)}updateTransient(e){var c,l,d,h,u,f;const t=new Set([this.ring,this.wideRing,this.disc,this.discRim]),i=new Set(this.ringMaterials.values());for(const g of[...this.transient.children]){g.removeFromParent();const _=g;_.isInstancedMesh&&_.dispose(),t.has(_.geometry)||_.geometry.dispose();const m=_.material;i.has(m)||m.dispose()}const s=(g,_)=>{g.renderOrder=_,g.raycast=()=>{},this.transient.add(Hi(g))},r=(g,_,m=!1,p=.95)=>{const y=new pe(m?this.wideRing:this.ring,this.ringMaterial(_,p));y.position.copy(this.holePoint(g)),s(y,30)},o=(l=(c=e.highlight)==null?void 0:c.holes)!=null?l:[];if(o.length){const g=new ra(this.ring,this.ringMaterial(Eo),o.length),_=new at;o.forEach((m,p)=>{const y=this.holePoint(m);g.setMatrixAt(p,_.makeTranslation(y.x,y.y,y.z))}),g.frustumCulled=!1,s(g,29)}for(const g of(d=e.selected)!=null?d:[])g.kind==="hole"&&r(g.at,ni);e.startHole&&r(e.startHole,NM);for(const{at:g,color:_}of(h=e.rings)!=null?h:[])r(g,_,!0);for(const g of(u=e.hovered)!=null?u:[])g.kind==="hole"&&r(g.at,To,!1,.8);const a=e.route;(a==null?void 0:a.ringEnd)&&a.points.length&&r(a.points[a.points.length-1],ni,!0);for(const g of(f=e.handles)!=null?f:[]){const _=new pe(this.discRim,this.ringMaterial(ni,1));_.position.copy(this.holePoint(g,Ao+.6)),s(_,32);const m=new pe(this.disc,this.ringMaterial("#ffffff",1));m.position.copy(_.position),s(m,31)}if(e.box){const{left:g,top:_,right:m,bottom:p}=e.box,y=[[g,_],[m,_],[m,p],[g,p]].map(([T,L])=>this.frame.point(T,L,this.faceY(Ao))),x=new Ot,v=[],E=[];y.forEach((T,L)=>{const S=y[(L+1)%4],A=S.clone().sub(T);if(A.lengthSq()<1e-8)return;const D=new M(-A.z,0,A.x).normalize().multiplyScalar(.14),B=v.length/3;for(const G of[T.clone().add(D),T.clone().sub(D),S.clone().add(D),S.clone().sub(D)])v.push(G.x,G.y,G.z);E.push(B,B+1,B+2,B+1,B+3,B+2)}),x.setAttribute("position",new nt(v,3)),x.setIndex(E),s(new pe(x,Gn(new fn({color:ni,opacity:.95,side:Mt}))),33);const b=new Ot;b.setAttribute("position",new nt(y.flatMap(T=>[T.x,T.y,T.z]),3)),b.setIndex([0,1,2,0,2,3]),s(new pe(b,Gn(new fn({color:ni,opacity:.1,side:Mt}))),28)}}setHoleLabels(e){var p,y,x;const t=(p=e==null?void 0:e.cols)!=null?p:0,i=(y=e==null?void 0:e.rows)!=null?y:0,s=e?`${t}x${i} ${JSON.stringify((x=e.holeNames)!=null?x:{})}`:"";if(s===this.holeLabelsKey||(this.holeLabelsKey=s,this.holeLabels&&(this.holeLabels.removeFromParent(),this.holeLabels.traverse(v=>{var T;const E=v;if(!E.isMesh)return;E.geometry.dispose();const b=E.material;(T=b.map)==null||T.dispose(),b.dispose()}),this.holeLabels=void 0),!e||!t||!i))return;const{frame:r}=this,o=new ae,a=2.4,c=.5,l=1.35,d=(v,E,b,T)=>{const L=Math.min(28,4096/b),[S,A]=T?[b,a]:[a,b],D=Ln(S*L,A*L,(G,C,N)=>{G.fillStyle="#8a9a91",G.font=`600 ${l*L}px ${ws}`,G.textAlign="center",G.textBaseline="middle",v.forEach((z,K)=>{const H=(E[K]+b/2)*L;T?G.fillText(z,H,N/2):G.fillText(z,C/2,H)})}),B=new pe(new an(S,A).rotateX(-Math.PI/2),new fn({map:D,transparent:!0,depthWrite:!1,toneMapped:!1}));return B.raycast=()=>{},B},h=Array.from({length:t},(v,E)=>E),u=Array.from({length:i},(v,E)=>E),f=h.map(v=>Dd(e,v)),g=h.map(v=>r.x(pt(v))),_=u.map(v=>Ud(e,v)),m=u.map(v=>r.z(pt(v)));for(const v of[-1,1]){const E=d(f,g,r.width,!0);E.position.set(0,0,v*(r.depth/2+c+a/2));const b=d(_,m,r.depth,!1);b.position.set(v*(r.width/2+c+a/2),0,0),o.add(E,b)}this.holeLabels=Hi(o),this.root.add(o)}setVisible(e){this.root.visible=e;for(const t of this.glowing.values())for(const i of t.overlays)i.visible=e}forgetGlows(){for(const e of this.glowing.values())for(const t of e.overlays)t.removeFromParent();this.glowing.clear()}dispose(){this.setHoleLabels(),this.forgetGlows(),this.clearGhosts(),this.updateRoute(void 0),this.updateRatsnest([]),this.updateTransient({}),this.root.removeFromParent();for(const e of[...Object.values(this.glows),...Object.values(this.throughGlows)])e.dispose();for(const e of this.ringMaterials.values())e.dispose();for(const e of[this.ring,this.wideRing,this.disc,this.discRim])e.dispose()}}export{_s as $,uu as A,jM as B,Je as C,ZM as D,Qi as E,Mt as F,ae as G,qM as H,_n as I,rt as J,GM as K,VM as L,Nt as M,on as N,Xt as O,rn as P,vi as Q,KM as R,ni as S,HM as T,Th as U,M as V,e_ as W,La as X,Or as Y,sn as Z,mu as _,kM as a,pn as a0,Uo as a1,No as a2,Fd as b,Tc as c,si as d,JM as e,Dn as f,Q as g,yt as h,Y as i,ts as j,qt as k,YM as l,pe as m,fn as n,at as o,ih as p,zM as q,$M as r,WM as s,an as t,Kn as u,It as v,i_ as w,XM as x,th as y,mn as z};
