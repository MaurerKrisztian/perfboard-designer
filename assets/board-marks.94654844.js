var Vh=Object.defineProperty;var Wh=(i,t,e)=>t in i?Vh(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var Lt=(i,t,e)=>(Wh(i,typeof t!="symbol"?t+"":t,e),e);import{cX as kh,bE as Xh,G as ti,cY as Yh,ay as pr,aT as Xo,g as _e,aU as qh,a as Zh,cZ as Kh,c_ as $h,c$ as Jh,t as Cl,k as jh,u as Qh,bM as pi,d0 as td,d1 as ed,bN as mr,d2 as Ll,d3 as nd,d4 as id,d5 as _a,d6 as sd,w as rd,d7 as od,cQ as ad,d8 as cd,aH as ld,at as yo,d9 as hd,az as So,da as ts,db as dd,c as Dl,dc as ud,dd as fd,cj as pd,de as md,df as gd,dg as _d,dh as xd,cV as vd,cW as Md}from"./part-mentions.52e2545c.js";/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Yo="160",xM={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},vM={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},yd=0,xa=1,Sd=2,Il=1,bd=2,Tn=3,kn=0,Ye=1,xe=2,Hn=0,Vi=1,va=2,Ma=3,ya=4,wd=5,ii=100,Ed=101,Td=102,Sa=103,ba=104,Ad=200,Rd=201,Pd=202,Cd=203,bo=204,wo=205,Ld=206,Dd=207,Id=208,Ud=209,Nd=210,Od=211,Fd=212,zd=213,Bd=214,Hd=0,Gd=1,Vd=2,nr=3,Wd=4,kd=5,Xd=6,Yd=7,Ul=0,qd=1,Zd=2,Gn=0,Kd=1,$d=2,Jd=3,jd=4,Qd=5,tu=6,Nl=300,ki=301,Xi=302,Eo=303,To=304,gr=306,Ao=1e3,dn=1001,Ro=1002,ke=1003,wa=1004,Rr=1005,tn=1006,eu=1007,ps=1008,Vn=1009,nu=1010,iu=1011,qo=1012,Ol=1013,zn=1014,Bn=1015,ms=1016,Fl=1017,zl=1018,ri=1020,su=1021,un=1023,ru=1024,ou=1025,oi=1026,Yi=1027,au=1028,Bl=1029,cu=1030,Hl=1031,Gl=1033,Pr=33776,Cr=33777,Lr=33778,Dr=33779,Ea=35840,Ta=35841,Aa=35842,Ra=35843,Vl=36196,Pa=37492,Ca=37496,La=37808,Da=37809,Ia=37810,Ua=37811,Na=37812,Oa=37813,Fa=37814,za=37815,Ba=37816,Ha=37817,Ga=37818,Va=37819,Wa=37820,ka=37821,Ir=36492,Xa=36494,Ya=36495,lu=36283,qa=36284,Za=36285,Ka=36286,MM=2300,yM=2301,Wl=3e3,ai=3001,hu=3200,du=3201,kl=0,uu=1,nn="",Ae="srgb",Rn="srgb-linear",Zo="display-p3",_r="display-p3-linear",ir="linear",he="srgb",sr="rec709",rr="p3",xi=7680,$a=519,fu=512,pu=513,mu=514,Xl=515,gu=516,_u=517,xu=518,vu=519,Ja=35044,ja="300 es",Po=1035,An=2e3,or=2001;class Ki{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Ne=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Qa=1234567;const cs=Math.PI/180,gs=180/Math.PI;function mi(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ne[i&255]+Ne[i>>8&255]+Ne[i>>16&255]+Ne[i>>24&255]+"-"+Ne[t&255]+Ne[t>>8&255]+"-"+Ne[t>>16&15|64]+Ne[t>>24&255]+"-"+Ne[e&63|128]+Ne[e>>8&255]+"-"+Ne[e>>16&255]+Ne[e>>24&255]+Ne[n&255]+Ne[n>>8&255]+Ne[n>>16&255]+Ne[n>>24&255]).toLowerCase()}function Me(i,t,e){return Math.max(t,Math.min(e,i))}function Ko(i,t){return(i%t+t)%t}function Mu(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function yu(i,t,e){return i!==t?(e-i)/(t-i):0}function ls(i,t,e){return(1-e)*i+e*t}function Su(i,t,e,n){return ls(i,t,1-Math.exp(-e*n))}function bu(i,t=1){return t-Math.abs(Ko(i,t*2)-t)}function wu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Eu(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function Tu(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Au(i,t){return i+Math.random()*(t-i)}function Ru(i){return i*(.5-Math.random())}function Pu(i){i!==void 0&&(Qa=i);let t=Qa+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Cu(i){return i*cs}function Lu(i){return i*gs}function Co(i){return(i&i-1)===0&&i!==0}function Du(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function ar(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Iu(i,t,e,n,s){const r=Math.cos,o=Math.sin,a=r(e/2),c=o(e/2),l=r((t+n)/2),d=o((t+n)/2),h=r((t-n)/2),u=o((t-n)/2),f=r((n-t)/2),g=o((n-t)/2);switch(s){case"XYX":i.set(a*d,c*h,c*u,a*l);break;case"YZY":i.set(c*u,a*d,c*h,a*l);break;case"ZXZ":i.set(c*h,c*u,a*d,a*l);break;case"XZX":i.set(a*d,c*g,c*f,a*l);break;case"YXY":i.set(c*f,a*d,c*g,a*l);break;case"ZYZ":i.set(c*g,c*f,a*d,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Fi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ve(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const SM={DEG2RAD:cs,RAD2DEG:gs,generateUUID:mi,clamp:Me,euclideanModulo:Ko,mapLinear:Mu,inverseLerp:yu,lerp:ls,damp:Su,pingpong:bu,smoothstep:wu,smootherstep:Eu,randInt:Tu,randFloat:Au,randFloatSpread:Ru,seededRandom:Pu,degToRad:Cu,radToDeg:Lu,isPowerOfTwo:Co,ceilPowerOfTwo:Du,floorPowerOfTwo:ar,setQuaternionFromProperEuler:Iu,normalize:Ve,denormalize:Fi};class tt{constructor(t=0,e=0){tt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Zt{constructor(t,e,n,s,r,o,a,c,l){Zt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){const d=this.elements;return d[0]=t,d[1]=s,d[2]=a,d[3]=e,d[4]=r,d[5]=c,d[6]=n,d[7]=o,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],d=n[4],h=n[7],u=n[2],f=n[5],g=n[8],_=s[0],m=s[3],p=s[6],M=s[1],x=s[4],y=s[7],E=s[2],b=s[5],A=s[8];return r[0]=o*_+a*M+c*E,r[3]=o*m+a*x+c*b,r[6]=o*p+a*y+c*A,r[1]=l*_+d*M+h*E,r[4]=l*m+d*x+h*b,r[7]=l*p+d*y+h*A,r[2]=u*_+f*M+g*E,r[5]=u*m+f*x+g*b,r[8]=u*p+f*y+g*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8];return e*o*d-e*a*l-n*r*d+n*a*c+s*r*l-s*o*c}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=d*o-a*l,u=a*c-d*r,f=l*r-o*c,g=e*h+n*u+s*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=h*_,t[1]=(s*l-d*n)*_,t[2]=(a*n-s*o)*_,t[3]=u*_,t[4]=(d*e-s*c)*_,t[5]=(s*r-a*e)*_,t[6]=f*_,t[7]=(n*c-l*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ur.makeScale(t,e)),this}rotate(t){return this.premultiply(Ur.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ur.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ur=new Zt;function Yl(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function cr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Uu(){const i=cr("canvas");return i.style.display="block",i}const tc={};function hs(i){i in tc||(tc[i]=!0,console.warn(i))}const ec=new Zt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),nc=new Zt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Es={[Rn]:{transfer:ir,primaries:sr,toReference:i=>i,fromReference:i=>i},[Ae]:{transfer:he,primaries:sr,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[_r]:{transfer:ir,primaries:rr,toReference:i=>i.applyMatrix3(nc),fromReference:i=>i.applyMatrix3(ec)},[Zo]:{transfer:he,primaries:rr,toReference:i=>i.convertSRGBToLinear().applyMatrix3(nc),fromReference:i=>i.applyMatrix3(ec).convertLinearToSRGB()}},Nu=new Set([Rn,_r]),ie={enabled:!0,_workingColorSpace:Rn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!Nu.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;const n=Es[t].toReference,s=Es[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return Es[i].primaries},getTransfer:function(i){return i===nn?ir:Es[i].transfer}};function Wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Nr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let vi;class ql{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{vi===void 0&&(vi=cr("canvas")),vi.width=t.width,vi.height=t.height;const n=vi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=vi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=cr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Wi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Wi(e[n]/255)*255):e[n]=Wi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Ou=0;class Zl{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ou++}),this.uuid=mi(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Or(s[o].image)):r.push(Or(s[o]))}else r=Or(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function Or(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ql.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Fu=0;class Le extends Ki{constructor(t=Le.DEFAULT_IMAGE,e=Le.DEFAULT_MAPPING,n=dn,s=dn,r=tn,o=ps,a=un,c=Vn,l=Le.DEFAULT_ANISOTROPY,d=nn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Fu++}),this.uuid=mi(),this.name="",this.source=new Zl(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new tt(0,0),this.repeat=new tt(1,1),this.center=new tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Zt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof d=="string"?this.colorSpace=d:(hs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=d===ai?Ae:nn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Nl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ao:t.x=t.x-Math.floor(t.x);break;case dn:t.x=t.x<0?0:1;break;case Ro:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ao:t.y=t.y-Math.floor(t.y);break;case dn:t.y=t.y<0?0:1;break;case Ro:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return hs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ae?ai:Wl}set encoding(t){hs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===ai?Ae:nn}}Le.DEFAULT_IMAGE=null;Le.DEFAULT_MAPPING=Nl;Le.DEFAULT_ANISOTROPY=1;class de{constructor(t=0,e=0,n=0,s=1){de.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const c=t.elements,l=c[0],d=c[4],h=c[8],u=c[1],f=c[5],g=c[9],_=c[2],m=c[6],p=c[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(l+1)/2,y=(f+1)/2,E=(p+1)/2,b=(d+u)/4,A=(h+_)/4,L=(g+m)/4;return x>y&&x>E?x<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(x),s=b/n,r=A/n):y>E?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=b/s,r=L/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=A/r,s=L/r),this.set(n,s,r,e),this}let M=Math.sqrt((m-g)*(m-g)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(h-_)/M,this.z=(u-d)/M,this.w=Math.acos((l+f+p-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class zu extends Ki{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new de(0,0,t,e),this.scissorTest=!1,this.viewport=new de(0,0,t,e);const s={width:t,height:e,depth:1};n.encoding!==void 0&&(hs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===ai?Ae:nn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:tn,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Le(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Zl(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class di extends zu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class Kl extends Le{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ke,this.minFilter=ke,this.wrapR=dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Bu extends Le{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=ke,this.minFilter=ke,this.wrapR=dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class gi{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],d=n[s+2],h=n[s+3];const u=r[o+0],f=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=f,t[e+2]=g,t[e+3]=_;return}if(h!==_||c!==u||l!==f||d!==g){let m=1-a;const p=c*u+l*f+d*g+h*_,M=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const E=Math.sqrt(x),b=Math.atan2(E,p*M);m=Math.sin(m*b)/E,a=Math.sin(a*b)/E}const y=a*M;if(c=c*m+u*y,l=l*m+f*y,d=d*m+g*y,h=h*m+_*y,m===1-a){const E=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=E,l*=E,d*=E,h*=E}}t[e]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],c=n[s+1],l=n[s+2],d=n[s+3],h=r[o],u=r[o+1],f=r[o+2],g=r[o+3];return t[e]=a*g+d*h+c*f-l*u,t[e+1]=c*g+d*u+l*h-a*f,t[e+2]=l*g+d*f+a*u-c*h,t[e+3]=d*g-a*h-c*u-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),d=a(s/2),h=a(r/2),u=c(n/2),f=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=u*d*h+l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h-u*f*g;break;case"YXZ":this._x=u*d*h+l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h+u*f*g;break;case"ZXY":this._x=u*d*h-l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h-u*f*g;break;case"ZYX":this._x=u*d*h-l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h+u*f*g;break;case"YZX":this._x=u*d*h+l*f*g,this._y=l*f*h+u*d*g,this._z=l*d*g-u*f*h,this._w=l*d*h-u*f*g;break;case"XZY":this._x=u*d*h-l*f*g,this._y=l*f*h-u*d*g,this._z=l*d*g+u*f*h,this._w=l*d*h+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],d=e[6],h=e[10],u=n+a+h;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-c)*f,this._y=(r-l)*f,this._z=(o-s)*f}else if(n>a&&n>h){const f=2*Math.sqrt(1+n-a-h);this._w=(d-c)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+l)/f}else if(a>h){const f=2*Math.sqrt(1+a-n-h);this._w=(r-l)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(c+d)/f}else{const f=2*Math.sqrt(1+h-n-a);this._w=(o-s)/f,this._x=(r+l)/f,this._y=(c+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,d=e._w;return this._x=n*d+o*a+s*l-r*c,this._y=s*d+o*c+r*a-n*l,this._z=r*d+o*l+n*c-s*a,this._w=o*d-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const f=1-e;return this._w=f*o+e*this._w,this._x=f*n+e*this._x,this._y=f*s+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,a),h=Math.sin((1-e)*d)/l,u=Math.sin(e*d)/l;return this._w=o*h+this._w*u,this._x=n*h+this._x*u,this._y=s*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class v{constructor(t=0,e=0,n=0){v.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ic.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ic.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),d=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*d,this.y=n+c*d+a*l-r*h,this.z=s+c*h+r*d-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Fr.copy(this).projectOnVector(t),this.sub(Fr)}reflect(t){return this.sub(Fr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Fr=new v,ic=new gi;class Pn{constructor(t=new v(1/0,1/0,1/0),e=new v(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(rn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(rn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=rn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,rn):rn.fromBufferAttribute(r,o),rn.applyMatrix4(t.matrixWorld),this.expandByPoint(rn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ts.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ts.copy(n.boundingBox)),Ts.applyMatrix4(t.matrixWorld),this.union(Ts)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,rn),rn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(es),As.subVectors(this.max,es),Mi.subVectors(t.a,es),yi.subVectors(t.b,es),Si.subVectors(t.c,es),Cn.subVectors(yi,Mi),Ln.subVectors(Si,yi),Kn.subVectors(Mi,Si);let e=[0,-Cn.z,Cn.y,0,-Ln.z,Ln.y,0,-Kn.z,Kn.y,Cn.z,0,-Cn.x,Ln.z,0,-Ln.x,Kn.z,0,-Kn.x,-Cn.y,Cn.x,0,-Ln.y,Ln.x,0,-Kn.y,Kn.x,0];return!zr(e,Mi,yi,Si,As)||(e=[1,0,0,0,1,0,0,0,1],!zr(e,Mi,yi,Si,As))?!1:(Rs.crossVectors(Cn,Ln),e=[Rs.x,Rs.y,Rs.z],zr(e,Mi,yi,Si,As))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,rn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(rn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(yn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const yn=[new v,new v,new v,new v,new v,new v,new v,new v],rn=new v,Ts=new Pn,Mi=new v,yi=new v,Si=new v,Cn=new v,Ln=new v,Kn=new v,es=new v,As=new v,Rs=new v,$n=new v;function zr(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){$n.fromArray(i,r);const a=s.x*Math.abs($n.x)+s.y*Math.abs($n.y)+s.z*Math.abs($n.z),c=t.dot($n),l=e.dot($n),d=n.dot($n);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>a)return!1}return!0}const Hu=new Pn,ns=new v,Br=new v;class ys{constructor(t=new v,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):Hu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ns.subVectors(t,this.center);const e=ns.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ns,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Br.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ns.copy(t.center).add(Br)),this.expandByPoint(ns.copy(t.center).sub(Br))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Sn=new v,Hr=new v,Ps=new v,Dn=new v,Gr=new v,Cs=new v,Vr=new v;class $l{constructor(t=new v,e=new v(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Sn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Sn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Sn.copy(this.origin).addScaledVector(this.direction,e),Sn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Hr.copy(t).add(e).multiplyScalar(.5),Ps.copy(e).sub(t).normalize(),Dn.copy(this.origin).sub(Hr);const r=t.distanceTo(e)*.5,o=-this.direction.dot(Ps),a=Dn.dot(this.direction),c=-Dn.dot(Ps),l=Dn.lengthSq(),d=Math.abs(1-o*o);let h,u,f,g;if(d>0)if(h=o*c-a,u=o*a-c,g=r*d,h>=0)if(u>=-g)if(u<=g){const _=1/d;h*=_,u*=_,f=h*(h+o*u+2*a)+u*(o*h+u+2*c)+l}else u=r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;else u<=-g?(h=Math.max(0,-(-o*r+a)),u=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l):u<=g?(h=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(h=Math.max(0,-(o*r+a)),u=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l);else u=o>0?-r:r,h=Math.max(0,-(o*u+a)),f=-h*h+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Hr).addScaledVector(Ps,u),f}intersectSphere(t,e){Sn.subVectors(t.center,this.origin);const n=Sn.dot(this.direction),s=Sn.dot(Sn)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c;const l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),d>=0?(r=(t.min.y-u.y)*d,o=(t.max.y-u.y)*d):(r=(t.max.y-u.y)*d,o=(t.min.y-u.y)*d),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-u.z)*h,c=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,c=(t.min.z-u.z)*h),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Sn)!==null}intersectTriangle(t,e,n,s,r){Gr.subVectors(e,t),Cs.subVectors(n,t),Vr.crossVectors(Gr,Cs);let o=this.direction.dot(Vr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Dn.subVectors(this.origin,t);const c=a*this.direction.dot(Cs.crossVectors(Dn,Cs));if(c<0)return null;const l=a*this.direction.dot(Gr.cross(Dn));if(l<0||c+l>o)return null;const d=-a*Dn.dot(Vr);return d<0?null:this.at(d/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class re{constructor(t,e,n,s,r,o,a,c,l,d,h,u,f,g,_,m){re.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,d,h,u,f,g,_,m)}set(t,e,n,s,r,o,a,c,l,d,h,u,f,g,_,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=d,p[10]=h,p[14]=u,p[3]=f,p[7]=g,p[11]=_,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new re().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/bi.setFromMatrixColumn(t,0).length(),r=1/bi.setFromMatrixColumn(t,1).length(),o=1/bi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const u=o*d,f=o*h,g=a*d,_=a*h;e[0]=c*d,e[4]=-c*h,e[8]=l,e[1]=f+g*l,e[5]=u-_*l,e[9]=-a*c,e[2]=_-u*l,e[6]=g+f*l,e[10]=o*c}else if(t.order==="YXZ"){const u=c*d,f=c*h,g=l*d,_=l*h;e[0]=u+_*a,e[4]=g*a-f,e[8]=o*l,e[1]=o*h,e[5]=o*d,e[9]=-a,e[2]=f*a-g,e[6]=_+u*a,e[10]=o*c}else if(t.order==="ZXY"){const u=c*d,f=c*h,g=l*d,_=l*h;e[0]=u-_*a,e[4]=-o*h,e[8]=g+f*a,e[1]=f+g*a,e[5]=o*d,e[9]=_-u*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){const u=o*d,f=o*h,g=a*d,_=a*h;e[0]=c*d,e[4]=g*l-f,e[8]=u*l+_,e[1]=c*h,e[5]=_*l+u,e[9]=f*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){const u=o*c,f=o*l,g=a*c,_=a*l;e[0]=c*d,e[4]=_-u*h,e[8]=g*h+f,e[1]=h,e[5]=o*d,e[9]=-a*d,e[2]=-l*d,e[6]=f*h+g,e[10]=u-_*h}else if(t.order==="XZY"){const u=o*c,f=o*l,g=a*c,_=a*l;e[0]=c*d,e[4]=-h,e[8]=l*d,e[1]=u*h+_,e[5]=o*d,e[9]=f*h-g,e[2]=g*h-f,e[6]=a*d,e[10]=_*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Gu,t,Vu)}lookAt(t,e,n){const s=this.elements;return $e.subVectors(t,e),$e.lengthSq()===0&&($e.z=1),$e.normalize(),In.crossVectors(n,$e),In.lengthSq()===0&&(Math.abs(n.z)===1?$e.x+=1e-4:$e.z+=1e-4,$e.normalize(),In.crossVectors(n,$e)),In.normalize(),Ls.crossVectors($e,In),s[0]=In.x,s[4]=Ls.x,s[8]=$e.x,s[1]=In.y,s[5]=Ls.y,s[9]=$e.y,s[2]=In.z,s[6]=Ls.z,s[10]=$e.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],d=n[1],h=n[5],u=n[9],f=n[13],g=n[2],_=n[6],m=n[10],p=n[14],M=n[3],x=n[7],y=n[11],E=n[15],b=s[0],A=s[4],L=s[8],S=s[12],T=s[1],I=s[5],z=s[9],G=s[13],C=s[2],N=s[6],B=s[10],K=s[14],H=s[3],X=s[7],J=s[11],j=s[15];return r[0]=o*b+a*T+c*C+l*H,r[4]=o*A+a*I+c*N+l*X,r[8]=o*L+a*z+c*B+l*J,r[12]=o*S+a*G+c*K+l*j,r[1]=d*b+h*T+u*C+f*H,r[5]=d*A+h*I+u*N+f*X,r[9]=d*L+h*z+u*B+f*J,r[13]=d*S+h*G+u*K+f*j,r[2]=g*b+_*T+m*C+p*H,r[6]=g*A+_*I+m*N+p*X,r[10]=g*L+_*z+m*B+p*J,r[14]=g*S+_*G+m*K+p*j,r[3]=M*b+x*T+y*C+E*H,r[7]=M*A+x*I+y*N+E*X,r[11]=M*L+x*z+y*B+E*J,r[15]=M*S+x*G+y*K+E*j,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],d=t[2],h=t[6],u=t[10],f=t[14],g=t[3],_=t[7],m=t[11],p=t[15];return g*(+r*c*h-s*l*h-r*a*u+n*l*u+s*a*f-n*c*f)+_*(+e*c*f-e*l*u+r*o*u-s*o*f+s*l*d-r*c*d)+m*(+e*l*h-e*a*f-r*o*h+n*o*f+r*a*d-n*l*d)+p*(-s*a*d-e*c*h+e*a*u+s*o*h-n*o*u+n*c*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=t[9],u=t[10],f=t[11],g=t[12],_=t[13],m=t[14],p=t[15],M=h*m*l-_*u*l+_*c*f-a*m*f-h*c*p+a*u*p,x=g*u*l-d*m*l-g*c*f+o*m*f+d*c*p-o*u*p,y=d*_*l-g*h*l+g*a*f-o*_*f-d*a*p+o*h*p,E=g*h*c-d*_*c-g*a*u+o*_*u+d*a*m-o*h*m,b=e*M+n*x+s*y+r*E;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/b;return t[0]=M*A,t[1]=(_*u*r-h*m*r-_*s*f+n*m*f+h*s*p-n*u*p)*A,t[2]=(a*m*r-_*c*r+_*s*l-n*m*l-a*s*p+n*c*p)*A,t[3]=(h*c*r-a*u*r-h*s*l+n*u*l+a*s*f-n*c*f)*A,t[4]=x*A,t[5]=(d*m*r-g*u*r+g*s*f-e*m*f-d*s*p+e*u*p)*A,t[6]=(g*c*r-o*m*r-g*s*l+e*m*l+o*s*p-e*c*p)*A,t[7]=(o*u*r-d*c*r+d*s*l-e*u*l-o*s*f+e*c*f)*A,t[8]=y*A,t[9]=(g*h*r-d*_*r-g*n*f+e*_*f+d*n*p-e*h*p)*A,t[10]=(o*_*r-g*a*r+g*n*l-e*_*l-o*n*p+e*a*p)*A,t[11]=(d*a*r-o*h*r-d*n*l+e*h*l+o*n*f-e*a*f)*A,t[12]=E*A,t[13]=(d*_*s-g*h*s+g*n*u-e*_*u-d*n*m+e*h*m)*A,t[14]=(g*a*s-o*_*s-g*n*c+e*_*c+o*n*m-e*a*m)*A,t[15]=(o*h*s-d*a*s+d*n*c-e*h*c-o*n*u+e*a*u)*A,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,d=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,d*a+n,d*c-s*o,0,l*c-s*a,d*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,d=o+o,h=a+a,u=r*l,f=r*d,g=r*h,_=o*d,m=o*h,p=a*h,M=c*l,x=c*d,y=c*h,E=n.x,b=n.y,A=n.z;return s[0]=(1-(_+p))*E,s[1]=(f+y)*E,s[2]=(g-x)*E,s[3]=0,s[4]=(f-y)*b,s[5]=(1-(u+p))*b,s[6]=(m+M)*b,s[7]=0,s[8]=(g+x)*A,s[9]=(m-M)*A,s[10]=(1-(u+_))*A,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=bi.set(s[0],s[1],s[2]).length();const o=bi.set(s[4],s[5],s[6]).length(),a=bi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],on.copy(this);const l=1/r,d=1/o,h=1/a;return on.elements[0]*=l,on.elements[1]*=l,on.elements[2]*=l,on.elements[4]*=d,on.elements[5]*=d,on.elements[6]*=d,on.elements[8]*=h,on.elements[9]*=h,on.elements[10]*=h,e.setFromRotationMatrix(on),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=An){const c=this.elements,l=2*r/(e-t),d=2*r/(n-s),h=(e+t)/(e-t),u=(n+s)/(n-s);let f,g;if(a===An)f=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===or)f=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=An){const c=this.elements,l=1/(e-t),d=1/(n-s),h=1/(o-r),u=(e+t)*l,f=(n+s)*d;let g,_;if(a===An)g=(o+r)*h,_=-2*h;else if(a===or)g=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const bi=new v,on=new re,Gu=new v(0,0,0),Vu=new v(1,1,1),In=new v,Ls=new v,$e=new v,sc=new re,rc=new gi;class xr{constructor(t=0,e=0,n=0,s=xr.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],d=s[9],h=s[2],u=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin(Me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Me(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Me(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Me(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return sc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(sc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return rc.setFromEuler(this),this.setFromQuaternion(rc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}xr.DEFAULT_ORDER="XYZ";class $o{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Wu=0;const oc=new v,wi=new gi,bn=new re,Ds=new v,is=new v,ku=new v,Xu=new gi,ac=new v(1,0,0),cc=new v(0,1,0),lc=new v(0,0,1),Yu={type:"added"},qu={type:"removed"};class De extends Ki{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wu++}),this.uuid=mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=De.DEFAULT_UP.clone();const t=new v,e=new xr,n=new gi,s=new v(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new re},normalMatrix:{value:new Zt}}),this.matrix=new re,this.matrixWorld=new re,this.matrixAutoUpdate=De.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new $o,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return wi.setFromAxisAngle(t,e),this.quaternion.multiply(wi),this}rotateOnWorldAxis(t,e){return wi.setFromAxisAngle(t,e),this.quaternion.premultiply(wi),this}rotateX(t){return this.rotateOnAxis(ac,t)}rotateY(t){return this.rotateOnAxis(cc,t)}rotateZ(t){return this.rotateOnAxis(lc,t)}translateOnAxis(t,e){return oc.copy(t).applyQuaternion(this.quaternion),this.position.add(oc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ac,t)}translateY(t){return this.translateOnAxis(cc,t)}translateZ(t){return this.translateOnAxis(lc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(bn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ds.copy(t):Ds.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),is.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bn.lookAt(is,Ds,this.up):bn.lookAt(Ds,is,this.up),this.quaternion.setFromRotationMatrix(bn),s&&(bn.extractRotation(s.matrixWorld),wi.setFromRotationMatrix(bn),this.quaternion.premultiply(wi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(Yu)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(qu)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),bn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),bn.multiply(t.parent.matrixWorld)),t.applyMatrix4(bn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(is,t,ku),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(is,Xu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++){const r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),d=o(t.images),h=o(t.shapes),u=o(t.skeletons),f=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){const c=[];for(const l in a){const d=a[l];delete d.metadata,c.push(d)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}De.DEFAULT_UP=new v(0,1,0);De.DEFAULT_MATRIX_AUTO_UPDATE=!0;De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const an=new v,wn=new v,Wr=new v,En=new v,Ei=new v,Ti=new v,hc=new v,kr=new v,Xr=new v,Yr=new v;let Is=!1;class ln{constructor(t=new v,e=new v,n=new v){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),an.subVectors(t,e),s.cross(an);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){an.subVectors(s,e),wn.subVectors(n,e),Wr.subVectors(t,e);const o=an.dot(an),a=an.dot(wn),c=an.dot(Wr),l=wn.dot(wn),d=wn.dot(Wr),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;const u=1/h,f=(l*c-a*d)*u,g=(o*d-a*c)*u;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,En)===null?!1:En.x>=0&&En.y>=0&&En.x+En.y<=1}static getUV(t,e,n,s,r,o,a,c){return Is===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Is=!0),this.getInterpolation(t,e,n,s,r,o,a,c)}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,En)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,En.x),c.addScaledVector(o,En.y),c.addScaledVector(a,En.z),c)}static isFrontFacing(t,e,n,s){return an.subVectors(n,e),wn.subVectors(t,e),an.cross(wn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return an.subVectors(this.c,this.b),wn.subVectors(this.a,this.b),an.cross(wn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return ln.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return ln.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return Is===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),Is=!0),ln.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return ln.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return ln.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return ln.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;Ei.subVectors(s,n),Ti.subVectors(r,n),kr.subVectors(t,n);const c=Ei.dot(kr),l=Ti.dot(kr);if(c<=0&&l<=0)return e.copy(n);Xr.subVectors(t,s);const d=Ei.dot(Xr),h=Ti.dot(Xr);if(d>=0&&h<=d)return e.copy(s);const u=c*h-d*l;if(u<=0&&c>=0&&d<=0)return o=c/(c-d),e.copy(n).addScaledVector(Ei,o);Yr.subVectors(t,r);const f=Ei.dot(Yr),g=Ti.dot(Yr);if(g>=0&&f<=g)return e.copy(r);const _=f*l-c*g;if(_<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(n).addScaledVector(Ti,a);const m=d*g-f*h;if(m<=0&&h-d>=0&&f-g>=0)return hc.subVectors(r,s),a=(h-d)/(h-d+(f-g)),e.copy(s).addScaledVector(hc,a);const p=1/(m+_+u);return o=_*p,a=u*p,e.copy(n).addScaledVector(Ei,o).addScaledVector(Ti,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Jl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Un={h:0,s:0,l:0},Us={h:0,s:0,l:0};function qr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class $t{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ae){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ie.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=ie.workingColorSpace){return this.r=t,this.g=e,this.b=n,ie.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=ie.workingColorSpace){if(t=Ko(t,1),e=Me(e,0,1),n=Me(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=qr(o,r,t+1/3),this.g=qr(o,r,t),this.b=qr(o,r,t-1/3)}return ie.toWorkingColorSpace(this,s),this}setStyle(t,e=Ae){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ae){const n=Jl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Wi(t.r),this.g=Wi(t.g),this.b=Wi(t.b),this}copyLinearToSRGB(t){return this.r=Nr(t.r),this.g=Nr(t.g),this.b=Nr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ae){return ie.fromWorkingColorSpace(Oe.copy(this),t),Math.round(Me(Oe.r*255,0,255))*65536+Math.round(Me(Oe.g*255,0,255))*256+Math.round(Me(Oe.b*255,0,255))}getHexString(t=Ae){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ie.workingColorSpace){ie.fromWorkingColorSpace(Oe.copy(this),e);const n=Oe.r,s=Oe.g,r=Oe.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let c,l;const d=(a+o)/2;if(a===o)c=0,l=0;else{const h=o-a;switch(l=d<=.5?h/(o+a):h/(2-o-a),o){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=d,t}getRGB(t,e=ie.workingColorSpace){return ie.fromWorkingColorSpace(Oe.copy(this),e),t.r=Oe.r,t.g=Oe.g,t.b=Oe.b,t}getStyle(t=Ae){ie.fromWorkingColorSpace(Oe.copy(this),t);const e=Oe.r,n=Oe.g,s=Oe.b;return t!==Ae?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Un),this.setHSL(Un.h+t,Un.s+e,Un.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Un),t.getHSL(Us);const n=ls(Un.h,Us.h,e),s=ls(Un.s,Us.s,e),r=ls(Un.l,Us.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Oe=new $t;$t.NAMES=Jl;let Zu=0;class $i extends Ki{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Zu++}),this.uuid=mi(),this.name="",this.type="Material",this.blending=Vi,this.side=kn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=bo,this.blendDst=wo,this.blendEquation=ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $t(0,0,0),this.blendAlpha=0,this.depthFunc=nr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=$a,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xi,this.stencilZFail=xi,this.stencilZPass=xi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Vi&&(n.blending=this.blending),this.side!==kn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==bo&&(n.blendSrc=this.blendSrc),this.blendDst!==wo&&(n.blendDst=this.blendDst),this.blendEquation!==ii&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==nr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==$a&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==xi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==xi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==xi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class hn extends $i{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $t(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Ul,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ve=new v,Ns=new tt;class fn{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ja,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Bn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ns.fromBufferAttribute(this,e),Ns.applyMatrix3(t),this.setXY(e,Ns.x,Ns.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix3(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix4(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyNormalMatrix(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.transformDirection(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Fi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ve(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Fi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ve(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Fi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ve(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Fi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ve(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Fi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ve(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ve(e,this.array),n=Ve(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Ve(e,this.array),n=Ve(n,this.array),s=Ve(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Ve(e,this.array),n=Ve(n,this.array),s=Ve(s,this.array),r=Ve(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ja&&(t.usage=this.usage),t}}class jl extends fn{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Ql extends fn{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class se extends fn{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Ku=0;const Qe=new re,Zr=new De,Ai=new v,Je=new Pn,ss=new Pn,Te=new v;class ze extends Ki{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ku++}),this.uuid=mi(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Yl(t)?Ql:jl)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Zt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Qe.makeRotationFromQuaternion(t),this.applyMatrix4(Qe),this}rotateX(t){return Qe.makeRotationX(t),this.applyMatrix4(Qe),this}rotateY(t){return Qe.makeRotationY(t),this.applyMatrix4(Qe),this}rotateZ(t){return Qe.makeRotationZ(t),this.applyMatrix4(Qe),this}translate(t,e,n){return Qe.makeTranslation(t,e,n),this.applyMatrix4(Qe),this}scale(t,e,n){return Qe.makeScale(t,e,n),this.applyMatrix4(Qe),this}lookAt(t){return Zr.lookAt(t),Zr.updateMatrix(),this.applyMatrix4(Zr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ai).negate(),this.translate(Ai.x,Ai.y,Ai.z),this}setFromPoints(t){const e=[];for(let n=0,s=t.length;n<s;n++){const r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new se(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Pn);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new v(-1/0,-1/0,-1/0),new v(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];Je.setFromBufferAttribute(r),this.morphTargetsRelative?(Te.addVectors(this.boundingBox.min,Je.min),this.boundingBox.expandByPoint(Te),Te.addVectors(this.boundingBox.max,Je.max),this.boundingBox.expandByPoint(Te)):(this.boundingBox.expandByPoint(Je.min),this.boundingBox.expandByPoint(Je.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ys);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new v,1/0);return}if(t){const n=this.boundingSphere.center;if(Je.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];ss.setFromBufferAttribute(a),this.morphTargetsRelative?(Te.addVectors(Je.min,ss.min),Je.expandByPoint(Te),Te.addVectors(Je.max,ss.max),Je.expandByPoint(Te)):(Je.expandByPoint(ss.min),Je.expandByPoint(ss.max))}Je.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Te.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Te));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,d=a.count;l<d;l++)Te.fromBufferAttribute(a,l),c&&(Ai.fromBufferAttribute(t,l),Te.add(Ai)),s=Math.max(s,n.distanceToSquared(Te))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.array,s=e.position.array,r=e.normal.array,o=e.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new fn(new Float32Array(4*a),4));const c=this.getAttribute("tangent").array,l=[],d=[];for(let T=0;T<a;T++)l[T]=new v,d[T]=new v;const h=new v,u=new v,f=new v,g=new tt,_=new tt,m=new tt,p=new v,M=new v;function x(T,I,z){h.fromArray(s,T*3),u.fromArray(s,I*3),f.fromArray(s,z*3),g.fromArray(o,T*2),_.fromArray(o,I*2),m.fromArray(o,z*2),u.sub(h),f.sub(h),_.sub(g),m.sub(g);const G=1/(_.x*m.y-m.x*_.y);!isFinite(G)||(p.copy(u).multiplyScalar(m.y).addScaledVector(f,-_.y).multiplyScalar(G),M.copy(f).multiplyScalar(_.x).addScaledVector(u,-m.x).multiplyScalar(G),l[T].add(p),l[I].add(p),l[z].add(p),d[T].add(M),d[I].add(M),d[z].add(M))}let y=this.groups;y.length===0&&(y=[{start:0,count:n.length}]);for(let T=0,I=y.length;T<I;++T){const z=y[T],G=z.start,C=z.count;for(let N=G,B=G+C;N<B;N+=3)x(n[N+0],n[N+1],n[N+2])}const E=new v,b=new v,A=new v,L=new v;function S(T){A.fromArray(r,T*3),L.copy(A);const I=l[T];E.copy(I),E.sub(A.multiplyScalar(A.dot(I))).normalize(),b.crossVectors(L,I);const G=b.dot(d[T])<0?-1:1;c[T*4]=E.x,c[T*4+1]=E.y,c[T*4+2]=E.z,c[T*4+3]=G}for(let T=0,I=y.length;T<I;++T){const z=y[T],G=z.start,C=z.count;for(let N=G,B=G+C;N<B;N+=3)S(n[N+0]),S(n[N+1]),S(n[N+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new fn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const s=new v,r=new v,o=new v,a=new v,c=new v,l=new v,d=new v,h=new v;if(t)for(let u=0,f=t.count;u<f;u+=3){const g=t.getX(u+0),_=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,m),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,m),a.add(d),c.add(d),l.add(d),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=e.count;u<f;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),d.subVectors(o,r),h.subVectors(s,r),d.cross(h),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Te.fromBufferAttribute(t,e),Te.normalize(),t.setXYZ(e,Te.x,Te.y,Te.z)}toNonIndexed(){function t(a,c){const l=a.array,d=a.itemSize,h=a.normalized,u=new l.constructor(c.length*d);let f=0,g=0;for(let _=0,m=c.length;_<m;_++){a.isInterleavedBufferAttribute?f=c[_]*a.data.stride+a.offset:f=c[_]*d;for(let p=0;p<d;p++)u[g++]=l[f++]}return new fn(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ze,n=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,n);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let d=0,h=l.length;d<h;d++){const u=l[d],f=t(u,n);c.push(f)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let h=0,u=l.length;h<u;h++){const f=l[h];d.push(f.toJSON(t.data))}d.length>0&&(s[c]=d,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const l in s){const d=s[l];this.setAttribute(l,d.clone(e))}const r=t.morphAttributes;for(const l in r){const d=[],h=r[l];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(e));this.morphAttributes[l]=d}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,d=o.length;l<d;l++){const h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const dc=new re,Jn=new $l,Os=new ys,uc=new v,Ri=new v,Pi=new v,Ci=new v,Kr=new v,Fs=new v,zs=new tt,Bs=new tt,Hs=new tt,fc=new v,pc=new v,mc=new v,Gs=new v,Vs=new v;class pt extends De{constructor(t=new ze,e=new hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){Fs.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const d=a[c],h=r[c];d!==0&&(Kr.fromBufferAttribute(h,t),o?Fs.addScaledVector(Kr,d):Fs.addScaledVector(Kr.sub(e),d))}e.add(Fs)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Os.copy(n.boundingSphere),Os.applyMatrix4(r),Jn.copy(t.ray).recast(t.near),!(Os.containsPoint(Jn.origin)===!1&&(Jn.intersectSphere(Os,uc)===null||Jn.origin.distanceToSquared(uc)>(t.far-t.near)**2))&&(dc.copy(r).invert(),Jn.copy(t.ray).applyMatrix4(dc),!(n.boundingBox!==null&&Jn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Jn)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=o[m.materialIndex],M=Math.max(m.start,f.start),x=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,E=x;y<E;y+=3){const b=a.getX(y),A=a.getX(y+1),L=a.getX(y+2);s=Ws(this,p,t,n,l,d,h,b,A,L),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const M=a.getX(m),x=a.getX(m+1),y=a.getX(m+2);s=Ws(this,o,t,n,l,d,h,M,x,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const m=u[g],p=o[m.materialIndex],M=Math.max(m.start,f.start),x=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,E=x;y<E;y+=3){const b=y,A=y+1,L=y+2;s=Ws(this,p,t,n,l,d,h,b,A,L),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const g=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let m=g,p=_;m<p;m+=3){const M=m,x=m+1,y=m+2;s=Ws(this,o,t,n,l,d,h,M,x,y),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function $u(i,t,e,n,s,r,o,a){let c;if(t.side===Ye?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===kn,a),c===null)return null;Vs.copy(a),Vs.applyMatrix4(i.matrixWorld);const l=e.ray.origin.distanceTo(Vs);return l<e.near||l>e.far?null:{distance:l,point:Vs.clone(),object:i}}function Ws(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Ri),i.getVertexPosition(c,Pi),i.getVertexPosition(l,Ci);const d=$u(i,t,e,n,Ri,Pi,Ci,Gs);if(d){s&&(zs.fromBufferAttribute(s,a),Bs.fromBufferAttribute(s,c),Hs.fromBufferAttribute(s,l),d.uv=ln.getInterpolation(Gs,Ri,Pi,Ci,zs,Bs,Hs,new tt)),r&&(zs.fromBufferAttribute(r,a),Bs.fromBufferAttribute(r,c),Hs.fromBufferAttribute(r,l),d.uv1=ln.getInterpolation(Gs,Ri,Pi,Ci,zs,Bs,Hs,new tt),d.uv2=d.uv1),o&&(fc.fromBufferAttribute(o,a),pc.fromBufferAttribute(o,c),mc.fromBufferAttribute(o,l),d.normal=ln.getInterpolation(Gs,Ri,Pi,Ci,fc,pc,mc,new v),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));const h={a,b:c,c:l,normal:new v,materialIndex:0};ln.getNormal(Ri,Pi,Ci,h.normal),d.face=h}return d}class Ji extends ze{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],d=[],h=[];let u=0,f=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new se(l,3)),this.setAttribute("normal",new se(d,3)),this.setAttribute("uv",new se(h,2));function g(_,m,p,M,x,y,E,b,A,L,S){const T=y/A,I=E/L,z=y/2,G=E/2,C=b/2,N=A+1,B=L+1;let K=0,H=0;const X=new v;for(let J=0;J<B;J++){const j=J*I-G;for(let lt=0;lt<N;lt++){const Y=lt*T-z;X[_]=Y*M,X[m]=j*x,X[p]=C,l.push(X.x,X.y,X.z),X[_]=0,X[m]=0,X[p]=b>0?1:-1,d.push(X.x,X.y,X.z),h.push(lt/A),h.push(1-J/L),K+=1}}for(let J=0;J<L;J++)for(let j=0;j<A;j++){const lt=u+j+N*J,Y=u+j+N*(J+1),Q=u+(j+1)+N*(J+1),mt=u+(j+1)+N*J;c.push(lt,Y,mt),c.push(Y,Q,mt),H+=6}a.addGroup(f,H,S),f+=H,u+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ji(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function qi(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function We(i){const t={};for(let e=0;e<i.length;e++){const n=qi(i[e]);for(const s in n)t[s]=n[s]}return t}function Ju(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function th(i){return i.getRenderTarget()===null?i.outputColorSpace:ie.workingColorSpace}const ju={clone:qi,merge:We};var Qu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,tf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Xn extends $i{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Qu,this.fragmentShader=tf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=qi(t.uniforms),this.uniformsGroups=Ju(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class eh extends De{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new re,this.projectionMatrix=new re,this.projectionMatrixInverse=new re,this.coordinateSystem=An}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class en extends eh{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=gs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(cs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return gs*2*Math.atan(Math.tan(cs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(cs*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Li=-90,Di=1;class ef extends De{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new en(Li,Di,t,e);s.layers=this.layers,this.add(s);const r=new en(Li,Di,t,e);r.layers=this.layers,this.add(r);const o=new en(Li,Di,t,e);o.layers=this.layers,this.add(o);const a=new en(Li,Di,t,e);a.layers=this.layers,this.add(a);const c=new en(Li,Di,t,e);c.layers=this.layers,this.add(c);const l=new en(Li,Di,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(const l of e)this.remove(l);if(t===An)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===or)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,s),t.render(e,d),t.setRenderTarget(h,u,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class nh extends Le{constructor(t,e,n,s,r,o,a,c,l,d){t=t!==void 0?t:[],e=e!==void 0?e:ki,super(t,e,n,s,r,o,a,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class nf extends di{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(hs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===ai?Ae:nn),this.texture=new nh(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:tn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ji(5,5,5),r=new Xn({name:"CubemapFromEquirect",uniforms:qi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ye,blending:Hn});r.uniforms.tEquirect.value=e;const o=new pt(s,r),a=e.minFilter;return e.minFilter===ps&&(e.minFilter=tn),new ef(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}const $r=new v,sf=new v,rf=new Zt;class ei{constructor(t=new v(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=$r.subVectors(n,e).cross(sf.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta($r),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||rf.getNormalMatrix(t),s=this.coplanarPoint($r).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const jn=new ys,ks=new v;class Jo{constructor(t=new ei,e=new ei,n=new ei,s=new ei,r=new ei,o=new ei){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=An){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],d=s[5],h=s[6],u=s[7],f=s[8],g=s[9],_=s[10],m=s[11],p=s[12],M=s[13],x=s[14],y=s[15];if(n[0].setComponents(c-r,u-l,m-f,y-p).normalize(),n[1].setComponents(c+r,u+l,m+f,y+p).normalize(),n[2].setComponents(c+o,u+d,m+g,y+M).normalize(),n[3].setComponents(c-o,u-d,m-g,y-M).normalize(),n[4].setComponents(c-a,u-h,m-_,y-x).normalize(),e===An)n[5].setComponents(c+a,u+h,m+_,y+x).normalize();else if(e===or)n[5].setComponents(a,h,_,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),jn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),jn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(jn)}intersectsSprite(t){return jn.center.set(0,0,0),jn.radius=.7071067811865476,jn.applyMatrix4(t.matrixWorld),this.intersectsSphere(jn)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(ks.x=s.normal.x>0?t.max.x:t.min.x,ks.y=s.normal.y>0?t.max.y:t.min.y,ks.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ks)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function ih(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function of(i,t){const e=t.isWebGL2,n=new WeakMap;function s(l,d){const h=l.array,u=l.usage,f=h.byteLength,g=i.createBuffer();i.bindBuffer(d,g),i.bufferData(d,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=i.FLOAT;else if(h instanceof Uint16Array)if(l.isFloat16BufferAttribute)if(e)_=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else _=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=i.SHORT;else if(h instanceof Uint32Array)_=i.UNSIGNED_INT;else if(h instanceof Int32Array)_=i.INT;else if(h instanceof Int8Array)_=i.BYTE;else if(h instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:g,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function r(l,d,h){const u=d.array,f=d._updateRange,g=d.updateRanges;if(i.bindBuffer(h,l),f.count===-1&&g.length===0&&i.bufferSubData(h,0,u),g.length!==0){for(let _=0,m=g.length;_<m;_++){const p=g[_];e?i.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count):i.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u.subarray(p.start,p.start+p.count))}d.clearUpdateRanges()}f.count!==-1&&(e?i.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u,f.offset,f.count):i.bufferSubData(h,f.offset*u.BYTES_PER_ELEMENT,u.subarray(f.offset,f.offset+f.count)),f.count=-1),d.onUploadCallback()}function o(l){return l.isInterleavedBufferAttribute&&(l=l.data),n.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);const d=n.get(l);d&&(i.deleteBuffer(d.buffer),n.delete(l))}function c(l,d){if(l.isGLBufferAttribute){const u=n.get(l);(!u||u.version<l.version)&&n.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}l.isInterleavedBufferAttribute&&(l=l.data);const h=n.get(l);if(h===void 0)n.set(l,s(l,d));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(h.buffer,l,d),h.version=l.version}}return{get:o,remove:a,update:c}}class pn extends ze{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,d=c+1,h=t/a,u=e/c,f=[],g=[],_=[],m=[];for(let p=0;p<d;p++){const M=p*u-o;for(let x=0;x<l;x++){const y=x*h-r;g.push(y,-M,0),_.push(0,0,1),m.push(x/a),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let M=0;M<a;M++){const x=M+l*p,y=M+l*(p+1),E=M+1+l*(p+1),b=M+1+l*p;f.push(x,y,b),f.push(y,E,b)}this.setIndex(f),this.setAttribute("position",new se(g,3)),this.setAttribute("normal",new se(_,3)),this.setAttribute("uv",new se(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new pn(t.width,t.height,t.widthSegments,t.heightSegments)}}var af=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,cf=`#ifdef USE_ALPHAHASH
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
#endif`,lf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,hf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,df=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,uf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ff=`#ifdef USE_AOMAP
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
#endif`,pf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,mf=`#ifdef USE_BATCHING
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
#endif`,gf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,_f=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,vf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Mf=`#ifdef USE_IRIDESCENCE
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
#endif`,yf=`#ifdef USE_BUMPMAP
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
#endif`,Sf=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,bf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ef=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Tf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Af=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Rf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Pf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Cf=`#define PI 3.141592653589793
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
} // validated`,Lf=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Df=`vec3 transformedNormal = objectNormal;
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
#endif`,If=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Uf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Nf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Of=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ff="gl_FragColor = linearToOutputTexel( gl_FragColor );",zf=`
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
}`,Bf=`#ifdef USE_ENVMAP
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
#endif`,Hf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Gf=`#ifdef USE_ENVMAP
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
#endif`,Vf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wf=`#ifdef USE_ENVMAP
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
#endif`,kf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Xf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Yf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,qf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Zf=`#ifdef USE_GRADIENTMAP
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
}`,Kf=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,$f=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Jf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,jf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Qf=`uniform bool receiveShadow;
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
#endif`,tp=`#ifdef USE_ENVMAP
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
#endif`,ep=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,np=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ip=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,sp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,rp=`PhysicalMaterial material;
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
#endif`,op=`struct PhysicalMaterial {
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
}`,ap=`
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
#endif`,cp=`#if defined( RE_IndirectDiffuse )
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
#endif`,lp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,hp=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,dp=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,up=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,fp=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,pp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,mp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,gp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,_p=`#if defined( USE_POINTS_UV )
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
#endif`,xp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,vp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Mp=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,yp=`#ifdef USE_MORPHNORMALS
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
#endif`,Sp=`#ifdef USE_MORPHTARGETS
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
#endif`,bp=`#ifdef USE_MORPHTARGETS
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
#endif`,wp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Ep=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Tp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ap=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Pp=`#ifdef USE_NORMALMAP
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
#endif`,Cp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Lp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Dp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ip=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Up=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Np=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Op=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Fp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,zp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Bp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Hp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Vp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wp=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,kp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Xp=`float getShadowMask() {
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
}`,Yp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qp=`#ifdef USE_SKINNING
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
#endif`,Zp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Kp=`#ifdef USE_SKINNING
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
#endif`,$p=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,jp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Qp=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,tm=`#ifdef USE_TRANSMISSION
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
#endif`,em=`#ifdef USE_TRANSMISSION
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
#endif`,nm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,im=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,sm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const om=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,am=`uniform sampler2D t2D;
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
}`,cm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,lm=`#ifdef ENVMAP_TYPE_CUBE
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
}`,hm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,dm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,um=`#include <common>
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
}`,fm=`#if DEPTH_PACKING == 3200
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
}`,pm=`#define DISTANCE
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
}`,mm=`#define DISTANCE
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
}`,gm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,_m=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xm=`uniform float scale;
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
}`,vm=`uniform vec3 diffuse;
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
}`,Mm=`#include <common>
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
}`,ym=`uniform vec3 diffuse;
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
}`,Sm=`#define LAMBERT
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
}`,bm=`#define LAMBERT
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
}`,wm=`#define MATCAP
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
}`,Em=`#define MATCAP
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
}`,Tm=`#define NORMAL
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
}`,Am=`#define NORMAL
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
}`,Rm=`#define PHONG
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
}`,Pm=`#define PHONG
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
}`,Cm=`#define STANDARD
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
}`,Lm=`#define STANDARD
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
}`,Dm=`#define TOON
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
}`,Im=`#define TOON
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
}`,Um=`uniform float size;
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
}`,Nm=`uniform vec3 diffuse;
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
}`,Om=`#include <common>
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
}`,Fm=`uniform vec3 color;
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
}`,zm=`uniform float rotation;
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
}`,Bm=`uniform vec3 diffuse;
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
}`,kt={alphahash_fragment:af,alphahash_pars_fragment:cf,alphamap_fragment:lf,alphamap_pars_fragment:hf,alphatest_fragment:df,alphatest_pars_fragment:uf,aomap_fragment:ff,aomap_pars_fragment:pf,batching_pars_vertex:mf,batching_vertex:gf,begin_vertex:_f,beginnormal_vertex:xf,bsdfs:vf,iridescence_fragment:Mf,bumpmap_pars_fragment:yf,clipping_planes_fragment:Sf,clipping_planes_pars_fragment:bf,clipping_planes_pars_vertex:wf,clipping_planes_vertex:Ef,color_fragment:Tf,color_pars_fragment:Af,color_pars_vertex:Rf,color_vertex:Pf,common:Cf,cube_uv_reflection_fragment:Lf,defaultnormal_vertex:Df,displacementmap_pars_vertex:If,displacementmap_vertex:Uf,emissivemap_fragment:Nf,emissivemap_pars_fragment:Of,colorspace_fragment:Ff,colorspace_pars_fragment:zf,envmap_fragment:Bf,envmap_common_pars_fragment:Hf,envmap_pars_fragment:Gf,envmap_pars_vertex:Vf,envmap_physical_pars_fragment:tp,envmap_vertex:Wf,fog_vertex:kf,fog_pars_vertex:Xf,fog_fragment:Yf,fog_pars_fragment:qf,gradientmap_pars_fragment:Zf,lightmap_fragment:Kf,lightmap_pars_fragment:$f,lights_lambert_fragment:Jf,lights_lambert_pars_fragment:jf,lights_pars_begin:Qf,lights_toon_fragment:ep,lights_toon_pars_fragment:np,lights_phong_fragment:ip,lights_phong_pars_fragment:sp,lights_physical_fragment:rp,lights_physical_pars_fragment:op,lights_fragment_begin:ap,lights_fragment_maps:cp,lights_fragment_end:lp,logdepthbuf_fragment:hp,logdepthbuf_pars_fragment:dp,logdepthbuf_pars_vertex:up,logdepthbuf_vertex:fp,map_fragment:pp,map_pars_fragment:mp,map_particle_fragment:gp,map_particle_pars_fragment:_p,metalnessmap_fragment:xp,metalnessmap_pars_fragment:vp,morphcolor_vertex:Mp,morphnormal_vertex:yp,morphtarget_pars_vertex:Sp,morphtarget_vertex:bp,normal_fragment_begin:wp,normal_fragment_maps:Ep,normal_pars_fragment:Tp,normal_pars_vertex:Ap,normal_vertex:Rp,normalmap_pars_fragment:Pp,clearcoat_normal_fragment_begin:Cp,clearcoat_normal_fragment_maps:Lp,clearcoat_pars_fragment:Dp,iridescence_pars_fragment:Ip,opaque_fragment:Up,packing:Np,premultiplied_alpha_fragment:Op,project_vertex:Fp,dithering_fragment:zp,dithering_pars_fragment:Bp,roughnessmap_fragment:Hp,roughnessmap_pars_fragment:Gp,shadowmap_pars_fragment:Vp,shadowmap_pars_vertex:Wp,shadowmap_vertex:kp,shadowmask_pars_fragment:Xp,skinbase_vertex:Yp,skinning_pars_vertex:qp,skinning_vertex:Zp,skinnormal_vertex:Kp,specularmap_fragment:$p,specularmap_pars_fragment:Jp,tonemapping_fragment:jp,tonemapping_pars_fragment:Qp,transmission_fragment:tm,transmission_pars_fragment:em,uv_pars_fragment:nm,uv_pars_vertex:im,uv_vertex:sm,worldpos_vertex:rm,background_vert:om,background_frag:am,backgroundCube_vert:cm,backgroundCube_frag:lm,cube_vert:hm,cube_frag:dm,depth_vert:um,depth_frag:fm,distanceRGBA_vert:pm,distanceRGBA_frag:mm,equirect_vert:gm,equirect_frag:_m,linedashed_vert:xm,linedashed_frag:vm,meshbasic_vert:Mm,meshbasic_frag:ym,meshlambert_vert:Sm,meshlambert_frag:bm,meshmatcap_vert:wm,meshmatcap_frag:Em,meshnormal_vert:Tm,meshnormal_frag:Am,meshphong_vert:Rm,meshphong_frag:Pm,meshphysical_vert:Cm,meshphysical_frag:Lm,meshtoon_vert:Dm,meshtoon_frag:Im,points_vert:Um,points_frag:Nm,shadow_vert:Om,shadow_frag:Fm,sprite_vert:zm,sprite_frag:Bm},ft={common:{diffuse:{value:new $t(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Zt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Zt},normalScale:{value:new tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $t(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new $t(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0},uvTransform:{value:new Zt}},sprite:{diffuse:{value:new $t(16777215)},opacity:{value:1},center:{value:new tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}}},gn={basic:{uniforms:We([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:kt.meshbasic_vert,fragmentShader:kt.meshbasic_frag},lambert:{uniforms:We([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new $t(0)}}]),vertexShader:kt.meshlambert_vert,fragmentShader:kt.meshlambert_frag},phong:{uniforms:We([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new $t(0)},specular:{value:new $t(1118481)},shininess:{value:30}}]),vertexShader:kt.meshphong_vert,fragmentShader:kt.meshphong_frag},standard:{uniforms:We([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new $t(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag},toon:{uniforms:We([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new $t(0)}}]),vertexShader:kt.meshtoon_vert,fragmentShader:kt.meshtoon_frag},matcap:{uniforms:We([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:kt.meshmatcap_vert,fragmentShader:kt.meshmatcap_frag},points:{uniforms:We([ft.points,ft.fog]),vertexShader:kt.points_vert,fragmentShader:kt.points_frag},dashed:{uniforms:We([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:kt.linedashed_vert,fragmentShader:kt.linedashed_frag},depth:{uniforms:We([ft.common,ft.displacementmap]),vertexShader:kt.depth_vert,fragmentShader:kt.depth_frag},normal:{uniforms:We([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:kt.meshnormal_vert,fragmentShader:kt.meshnormal_frag},sprite:{uniforms:We([ft.sprite,ft.fog]),vertexShader:kt.sprite_vert,fragmentShader:kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:kt.background_vert,fragmentShader:kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:kt.backgroundCube_vert,fragmentShader:kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:kt.cube_vert,fragmentShader:kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:kt.equirect_vert,fragmentShader:kt.equirect_frag},distanceRGBA:{uniforms:We([ft.common,ft.displacementmap,{referencePosition:{value:new v},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:kt.distanceRGBA_vert,fragmentShader:kt.distanceRGBA_frag},shadow:{uniforms:We([ft.lights,ft.fog,{color:{value:new $t(0)},opacity:{value:1}}]),vertexShader:kt.shadow_vert,fragmentShader:kt.shadow_frag}};gn.physical={uniforms:We([gn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Zt},clearcoatNormalScale:{value:new tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Zt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Zt},sheen:{value:0},sheenColor:{value:new $t(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Zt},transmissionSamplerSize:{value:new tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Zt},attenuationDistance:{value:0},attenuationColor:{value:new $t(0)},specularColor:{value:new $t(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Zt},anisotropyVector:{value:new tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Zt}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag};const Xs={r:0,b:0,g:0};function Hm(i,t,e,n,s,r,o){const a=new $t(0);let c=r===!0?0:1,l,d,h=null,u=0,f=null;function g(m,p){let M=!1,x=p.isScene===!0?p.background:null;x&&x.isTexture&&(x=(p.backgroundBlurriness>0?e:t).get(x)),x===null?_(a,c):x&&x.isColor&&(_(x,1),M=!0);const y=i.xr.getEnvironmentBlendMode();y==="additive"?n.buffers.color.setClear(0,0,0,1,o):y==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||M)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),x&&(x.isCubeTexture||x.mapping===gr)?(d===void 0&&(d=new pt(new Ji(1,1,1),new Xn({name:"BackgroundCubeMaterial",uniforms:qi(gn.backgroundCube.uniforms),vertexShader:gn.backgroundCube.vertexShader,fragmentShader:gn.backgroundCube.fragmentShader,side:Ye,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(E,b,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),d.material.uniforms.envMap.value=x,d.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=p.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,d.material.toneMapped=ie.getTransfer(x.colorSpace)!==he,(h!==x||u!==x.version||f!==i.toneMapping)&&(d.material.needsUpdate=!0,h=x,u=x.version,f=i.toneMapping),d.layers.enableAll(),m.unshift(d,d.geometry,d.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new pt(new pn(2,2),new Xn({name:"BackgroundMaterial",uniforms:qi(gn.background.uniforms),vertexShader:gn.background.vertexShader,fragmentShader:gn.background.fragmentShader,side:kn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=p.backgroundIntensity,l.material.toneMapped=ie.getTransfer(x.colorSpace)!==he,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||f!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,f=i.toneMapping),l.layers.enableAll(),m.unshift(l,l.geometry,l.material,0,0,null))}function _(m,p){m.getRGB(Xs,th(i)),n.buffers.color.setClear(Xs.r,Xs.g,Xs.b,p,o)}return{getClearColor:function(){return a},setClearColor:function(m,p=1){a.set(m),c=p,_(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(m){c=m,_(a,c)},render:g}}function Gm(i,t,e,n){const s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),o=n.isWebGL2||r!==null,a={},c=m(null);let l=c,d=!1;function h(C,N,B,K,H){let X=!1;if(o){const J=_(K,B,N);l!==J&&(l=J,f(l.object)),X=p(C,K,B,H),X&&M(C,K,B,H)}else{const J=N.wireframe===!0;(l.geometry!==K.id||l.program!==B.id||l.wireframe!==J)&&(l.geometry=K.id,l.program=B.id,l.wireframe=J,X=!0)}H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),(X||d)&&(d=!1,L(C,N,B,K),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function u(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function f(C){return n.isWebGL2?i.bindVertexArray(C):r.bindVertexArrayOES(C)}function g(C){return n.isWebGL2?i.deleteVertexArray(C):r.deleteVertexArrayOES(C)}function _(C,N,B){const K=B.wireframe===!0;let H=a[C.id];H===void 0&&(H={},a[C.id]=H);let X=H[N.id];X===void 0&&(X={},H[N.id]=X);let J=X[K];return J===void 0&&(J=m(u()),X[K]=J),J}function m(C){const N=[],B=[],K=[];for(let H=0;H<s;H++)N[H]=0,B[H]=0,K[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:B,attributeDivisors:K,object:C,attributes:{},index:null}}function p(C,N,B,K){const H=l.attributes,X=N.attributes;let J=0;const j=B.getAttributes();for(const lt in j)if(j[lt].location>=0){const Q=H[lt];let mt=X[lt];if(mt===void 0&&(lt==="instanceMatrix"&&C.instanceMatrix&&(mt=C.instanceMatrix),lt==="instanceColor"&&C.instanceColor&&(mt=C.instanceColor)),Q===void 0||Q.attribute!==mt||mt&&Q.data!==mt.data)return!0;J++}return l.attributesNum!==J||l.index!==K}function M(C,N,B,K){const H={},X=N.attributes;let J=0;const j=B.getAttributes();for(const lt in j)if(j[lt].location>=0){let Q=X[lt];Q===void 0&&(lt==="instanceMatrix"&&C.instanceMatrix&&(Q=C.instanceMatrix),lt==="instanceColor"&&C.instanceColor&&(Q=C.instanceColor));const mt={};mt.attribute=Q,Q&&Q.data&&(mt.data=Q.data),H[lt]=mt,J++}l.attributes=H,l.attributesNum=J,l.index=K}function x(){const C=l.newAttributes;for(let N=0,B=C.length;N<B;N++)C[N]=0}function y(C){E(C,0)}function E(C,N){const B=l.newAttributes,K=l.enabledAttributes,H=l.attributeDivisors;B[C]=1,K[C]===0&&(i.enableVertexAttribArray(C),K[C]=1),H[C]!==N&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](C,N),H[C]=N)}function b(){const C=l.newAttributes,N=l.enabledAttributes;for(let B=0,K=N.length;B<K;B++)N[B]!==C[B]&&(i.disableVertexAttribArray(B),N[B]=0)}function A(C,N,B,K,H,X,J){J===!0?i.vertexAttribIPointer(C,N,B,H,X):i.vertexAttribPointer(C,N,B,K,H,X)}function L(C,N,B,K){if(n.isWebGL2===!1&&(C.isInstancedMesh||K.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;x();const H=K.attributes,X=B.getAttributes(),J=N.defaultAttributeValues;for(const j in X){const lt=X[j];if(lt.location>=0){let Y=H[j];if(Y===void 0&&(j==="instanceMatrix"&&C.instanceMatrix&&(Y=C.instanceMatrix),j==="instanceColor"&&C.instanceColor&&(Y=C.instanceColor)),Y!==void 0){const Q=Y.normalized,mt=Y.itemSize,wt=e.get(Y);if(wt===void 0)continue;const st=wt.buffer,dt=wt.type,Tt=wt.bytesPerElement,vt=n.isWebGL2===!0&&(dt===i.INT||dt===i.UNSIGNED_INT||Y.gpuType===Ol);if(Y.isInterleavedBufferAttribute){const Mt=Y.data,D=Mt.stride,ot=Y.offset;if(Mt.isInstancedInterleavedBuffer){for(let $=0;$<lt.locationSize;$++)E(lt.location+$,Mt.meshPerAttribute);C.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Mt.meshPerAttribute*Mt.count)}else for(let $=0;$<lt.locationSize;$++)y(lt.location+$);i.bindBuffer(i.ARRAY_BUFFER,st);for(let $=0;$<lt.locationSize;$++)A(lt.location+$,mt/lt.locationSize,dt,Q,D*Tt,(ot+mt/lt.locationSize*$)*Tt,vt)}else{if(Y.isInstancedBufferAttribute){for(let Mt=0;Mt<lt.locationSize;Mt++)E(lt.location+Mt,Y.meshPerAttribute);C.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let Mt=0;Mt<lt.locationSize;Mt++)y(lt.location+Mt);i.bindBuffer(i.ARRAY_BUFFER,st);for(let Mt=0;Mt<lt.locationSize;Mt++)A(lt.location+Mt,mt/lt.locationSize,dt,Q,mt*Tt,mt/lt.locationSize*Mt*Tt,vt)}}else if(J!==void 0){const Q=J[j];if(Q!==void 0)switch(Q.length){case 2:i.vertexAttrib2fv(lt.location,Q);break;case 3:i.vertexAttrib3fv(lt.location,Q);break;case 4:i.vertexAttrib4fv(lt.location,Q);break;default:i.vertexAttrib1fv(lt.location,Q)}}}}b()}function S(){z();for(const C in a){const N=a[C];for(const B in N){const K=N[B];for(const H in K)g(K[H].object),delete K[H];delete N[B]}delete a[C]}}function T(C){if(a[C.id]===void 0)return;const N=a[C.id];for(const B in N){const K=N[B];for(const H in K)g(K[H].object),delete K[H];delete N[B]}delete a[C.id]}function I(C){for(const N in a){const B=a[N];if(B[C.id]===void 0)continue;const K=B[C.id];for(const H in K)g(K[H].object),delete K[H];delete B[C.id]}}function z(){G(),d=!0,l!==c&&(l=c,f(l.object))}function G(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:h,reset:z,resetDefaultState:G,dispose:S,releaseStatesOfGeometry:T,releaseStatesOfProgram:I,initAttributes:x,enableAttribute:y,disableUnusedAttributes:b}}function Vm(i,t,e,n){const s=n.isWebGL2;let r;function o(d){r=d}function a(d,h){i.drawArrays(r,d,h),e.update(h,r,1)}function c(d,h,u){if(u===0)return;let f,g;if(s)f=i,g="drawArraysInstanced";else if(f=t.get("ANGLE_instanced_arrays"),g="drawArraysInstancedANGLE",f===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}f[g](r,d,h,u),e.update(h,r,u)}function l(d,h,u){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<u;g++)this.render(d[g],h[g]);else{f.multiDrawArraysWEBGL(r,d,0,h,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_];e.update(g,r,1)}}this.setMode=o,this.render=a,this.renderInstances=c,this.renderMultiDraw=l}function Wm(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext";let a=e.precision!==void 0?e.precision:"highp";const c=r(a);c!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",c,"instead."),a=c);const l=o||t.has("WEBGL_draw_buffers"),d=e.logarithmicDepthBuffer===!0,h=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),u=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),_=i.getParameter(i.MAX_VERTEX_ATTRIBS),m=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),p=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),x=u>0,y=o||t.has("OES_texture_float"),E=x&&y,b=o?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:d,maxTextures:h,maxVertexTextures:u,maxTextureSize:f,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:m,maxVaryings:p,maxFragmentUniforms:M,vertexTextures:x,floatFragmentTextures:y,floatVertexTextures:E,maxSamples:b}}function km(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new ei,a=new Zt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const f=h.length!==0||u||n!==0||s;return s=u,n=h.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,f){const g=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,p=i.get(h);if(!s||g===null||g.length===0||r&&!m)r?d(null):l();else{const M=r?0:n,x=M*4;let y=p.clippingState||null;c.value=y,y=d(g,u,x,f);for(let E=0;E!==x;++E)y[E]=e[E];p.clippingState=y,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function d(h,u,f,g){const _=h!==null?h.length:0;let m=null;if(_!==0){if(m=c.value,g!==!0||m===null){const p=f+_*4,M=u.matrixWorldInverse;a.getNormalMatrix(M),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,y=f;x!==_;++x,y+=4)o.copy(h[x]).applyMatrix4(M,a),o.normal.toArray(m,y),m[y+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function Xm(i){let t=new WeakMap;function e(o,a){return a===Eo?o.mapping=ki:a===To&&(o.mapping=Xi),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Eo||a===To)if(t.has(o)){const c=t.get(o).texture;return e(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new nf(c.height/2);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class sh extends eh{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=d*this.view.offsetY,c=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const zi=4,gc=[.125,.215,.35,.446,.526,.582],si=20,Jr=new sh,_c=new $t;let jr=null,Qr=0,to=0;const ni=(1+Math.sqrt(5))/2,Ii=1/ni,xc=[new v(1,1,1),new v(-1,1,1),new v(1,1,-1),new v(-1,1,-1),new v(0,ni,Ii),new v(0,ni,-Ii),new v(Ii,0,ni),new v(-Ii,0,ni),new v(ni,Ii,0),new v(-ni,Ii,0)];class vc{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){jr=this._renderer.getRenderTarget(),Qr=this._renderer.getActiveCubeFace(),to=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(jr,Qr,to),t.scissorTest=!1,Ys(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ki||t.mapping===Xi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),jr=this._renderer.getRenderTarget(),Qr=this._renderer.getActiveCubeFace(),to=this._renderer.getActiveMipmapLevel();const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:tn,minFilter:tn,generateMipmaps:!1,type:ms,format:un,colorSpace:Rn,depthBuffer:!1},s=Mc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Mc(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Ym(r)),this._blurMaterial=qm(r,t,e)}return s}_compileMaterial(t){const e=new pt(this._lodPlanes[0],t);this._renderer.compile(e,Jr)}_sceneToCubeUV(t,e,n,s){const a=new en(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(_c),d.toneMapping=Gn,d.autoClear=!1;const f=new hn({name:"PMREM.Background",side:Ye,depthWrite:!1,depthTest:!1}),g=new pt(new Ji,f);let _=!1;const m=t.background;m?m.isColor&&(f.color.copy(m),t.background=null,_=!0):(f.color.copy(_c),_=!0);for(let p=0;p<6;p++){const M=p%3;M===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):M===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));const x=this._cubeSize;Ys(s,M*x,p>2?x:0,x,x),d.setRenderTarget(s),_&&d.render(g,a),d.render(t,a)}g.geometry.dispose(),g.material.dispose(),d.toneMapping=u,d.autoClear=h,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===ki||t.mapping===Xi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=yc());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new pt(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Ys(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Jr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=xc[(s-1)%xc.length];this._blur(t,s-1,s,r,o)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new pt(this._lodPlanes[s],l),u=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*si-1),_=r/g,m=isFinite(r)?1+Math.floor(d*_):si;m>si&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${si}`);const p=[];let M=0;for(let A=0;A<si;++A){const L=A/_,S=Math.exp(-L*L/2);p.push(S),A===0?M+=S:A<m&&(M+=2*S)}for(let A=0;A<p.length;A++)p[A]=p[A]/M;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:x}=this;u.dTheta.value=g,u.mipInt.value=x-n;const y=this._sizeLods[s],E=3*y*(s>x-zi?s-x+zi:0),b=4*(this._cubeSize-y);Ys(e,E,b,3*y,2*y),c.setRenderTarget(e),c.render(h,Jr)}}function Ym(i){const t=[],e=[],n=[];let s=i;const r=i-zi+1+gc.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let c=1/a;o>i-zi?c=gc[o-i+zi-1]:o===0&&(c=0),n.push(c);const l=1/(a-2),d=-l,h=1+l,u=[d,d,h,d,h,h,d,d,h,h,d,h],f=6,g=6,_=3,m=2,p=1,M=new Float32Array(_*g*f),x=new Float32Array(m*g*f),y=new Float32Array(p*g*f);for(let b=0;b<f;b++){const A=b%3*2/3-1,L=b>2?0:-1,S=[A,L,0,A+2/3,L,0,A+2/3,L+1,0,A,L,0,A+2/3,L+1,0,A,L+1,0];M.set(S,_*g*b),x.set(u,m*g*b);const T=[b,b,b,b,b,b];y.set(T,p*g*b)}const E=new ze;E.setAttribute("position",new fn(M,_)),E.setAttribute("uv",new fn(x,m)),E.setAttribute("faceIndex",new fn(y,p)),t.push(E),s>zi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Mc(i,t,e){const n=new di(i,t,e);return n.texture.mapping=gr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ys(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function qm(i,t,e){const n=new Float32Array(si),s=new v(0,1,0);return new Xn({name:"SphericalGaussianBlur",defines:{n:si,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:jo(),fragmentShader:`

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
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function yc(){return new Xn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:jo(),fragmentShader:`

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
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function Sc(){return new Xn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:jo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Hn,depthTest:!1,depthWrite:!1})}function jo(){return`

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
	`}function Zm(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const c=a.mapping,l=c===Eo||c===To,d=c===ki||c===Xi;if(l||d)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let h=t.get(a);return e===null&&(e=new vc(i)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),t.set(a,h),h.texture}else{if(t.has(a))return t.get(a).texture;{const h=a.image;if(l&&h&&h.height>0||d&&h&&s(h)){e===null&&(e=new vc(i));const u=l?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,u),a.addEventListener("dispose",r),u.texture}else return null}}}return a}function s(a){let c=0;const l=6;for(let d=0;d<l;d++)a[d]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Km(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){const s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function $m(i,t,e,n){const s={},r=new WeakMap;function o(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);for(const g in u.morphAttributes){const _=u.morphAttributes[g];for(let m=0,p=_.length;m<p;m++)t.remove(_[m])}u.removeEventListener("dispose",o),delete s[u.id];const f=r.get(u);f&&(t.remove(f),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return s[u.id]===!0||(u.addEventListener("dispose",o),s[u.id]=!0,e.memory.geometries++),u}function c(h){const u=h.attributes;for(const g in u)t.update(u[g],i.ARRAY_BUFFER);const f=h.morphAttributes;for(const g in f){const _=f[g];for(let m=0,p=_.length;m<p;m++)t.update(_[m],i.ARRAY_BUFFER)}}function l(h){const u=[],f=h.index,g=h.attributes.position;let _=0;if(f!==null){const M=f.array;_=f.version;for(let x=0,y=M.length;x<y;x+=3){const E=M[x+0],b=M[x+1],A=M[x+2];u.push(E,b,b,A,A,E)}}else if(g!==void 0){const M=g.array;_=g.version;for(let x=0,y=M.length/3-1;x<y;x+=3){const E=x+0,b=x+1,A=x+2;u.push(E,b,b,A,A,E)}}else return;const m=new(Yl(u)?Ql:jl)(u,1);m.version=_;const p=r.get(h);p&&t.remove(p),r.set(h,m)}function d(h){const u=r.get(h);if(u){const f=h.index;f!==null&&u.version<f.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:d}}function Jm(i,t,e,n){const s=n.isWebGL2;let r;function o(f){r=f}let a,c;function l(f){a=f.type,c=f.bytesPerElement}function d(f,g){i.drawElements(r,g,a,f*c),e.update(g,r,1)}function h(f,g,_){if(_===0)return;let m,p;if(s)m=i,p="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),p="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[p](r,g,a,f*c,_),e.update(g,r,_)}function u(f,g,_){if(_===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<_;p++)this.render(f[p]/c,g[p]);else{m.multiDrawElementsWEBGL(r,g,0,a,f,0,_);let p=0;for(let M=0;M<_;M++)p+=g[M];e.update(p,r,1)}}this.setMode=o,this.setIndex=l,this.render=d,this.renderInstances=h,this.renderMultiDraw=u}function jm(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Qm(i,t){return i[0]-t[0]}function t0(i,t){return Math.abs(t[1])-Math.abs(i[1])}function e0(i,t,e){const n={},s=new Float32Array(8),r=new WeakMap,o=new de,a=[];for(let l=0;l<8;l++)a[l]=[l,0];function c(l,d,h){const u=l.morphTargetInfluences;if(t.isWebGL2===!0){const f=d.morphAttributes.position||d.morphAttributes.normal||d.morphAttributes.color,g=f!==void 0?f.length:0;let _=r.get(d);if(_===void 0||_.count!==g){let C=function(){z.dispose(),r.delete(d),d.removeEventListener("dispose",C)};_!==void 0&&_.texture.dispose();const M=d.morphAttributes.position!==void 0,x=d.morphAttributes.normal!==void 0,y=d.morphAttributes.color!==void 0,E=d.morphAttributes.position||[],b=d.morphAttributes.normal||[],A=d.morphAttributes.color||[];let L=0;M===!0&&(L=1),x===!0&&(L=2),y===!0&&(L=3);let S=d.attributes.position.count*L,T=1;S>t.maxTextureSize&&(T=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);const I=new Float32Array(S*T*4*g),z=new Kl(I,S,T,g);z.type=Bn,z.needsUpdate=!0;const G=L*4;for(let N=0;N<g;N++){const B=E[N],K=b[N],H=A[N],X=S*T*4*N;for(let J=0;J<B.count;J++){const j=J*G;M===!0&&(o.fromBufferAttribute(B,J),I[X+j+0]=o.x,I[X+j+1]=o.y,I[X+j+2]=o.z,I[X+j+3]=0),x===!0&&(o.fromBufferAttribute(K,J),I[X+j+4]=o.x,I[X+j+5]=o.y,I[X+j+6]=o.z,I[X+j+7]=0),y===!0&&(o.fromBufferAttribute(H,J),I[X+j+8]=o.x,I[X+j+9]=o.y,I[X+j+10]=o.z,I[X+j+11]=H.itemSize===4?o.w:1)}}_={count:g,texture:z,size:new tt(S,T)},r.set(d,_),d.addEventListener("dispose",C)}let m=0;for(let M=0;M<u.length;M++)m+=u[M];const p=d.morphTargetsRelative?1:1-m;h.getUniforms().setValue(i,"morphTargetBaseInfluence",p),h.getUniforms().setValue(i,"morphTargetInfluences",u),h.getUniforms().setValue(i,"morphTargetsTexture",_.texture,e),h.getUniforms().setValue(i,"morphTargetsTextureSize",_.size)}else{const f=u===void 0?0:u.length;let g=n[d.id];if(g===void 0||g.length!==f){g=[];for(let x=0;x<f;x++)g[x]=[x,0];n[d.id]=g}for(let x=0;x<f;x++){const y=g[x];y[0]=x,y[1]=u[x]}g.sort(t0);for(let x=0;x<8;x++)x<f&&g[x][1]?(a[x][0]=g[x][0],a[x][1]=g[x][1]):(a[x][0]=Number.MAX_SAFE_INTEGER,a[x][1]=0);a.sort(Qm);const _=d.morphAttributes.position,m=d.morphAttributes.normal;let p=0;for(let x=0;x<8;x++){const y=a[x],E=y[0],b=y[1];E!==Number.MAX_SAFE_INTEGER&&b?(_&&d.getAttribute("morphTarget"+x)!==_[E]&&d.setAttribute("morphTarget"+x,_[E]),m&&d.getAttribute("morphNormal"+x)!==m[E]&&d.setAttribute("morphNormal"+x,m[E]),s[x]=b,p+=b):(_&&d.hasAttribute("morphTarget"+x)===!0&&d.deleteAttribute("morphTarget"+x),m&&d.hasAttribute("morphNormal"+x)===!0&&d.deleteAttribute("morphNormal"+x),s[x]=0)}const M=d.morphTargetsRelative?1:1-p;h.getUniforms().setValue(i,"morphTargetBaseInfluence",M),h.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:c}}function n0(i,t,e,n){let s=new WeakMap;function r(c){const l=n.render.frame,d=c.geometry,h=t.get(c,d);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;s.get(u)!==l&&(u.update(),s.set(u,l))}return h}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}class rh extends Le{constructor(t,e,n,s,r,o,a,c,l,d){if(d=d!==void 0?d:oi,d!==oi&&d!==Yi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&d===oi&&(n=zn),n===void 0&&d===Yi&&(n=ri),super(null,s,r,o,a,c,d,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:ke,this.minFilter=c!==void 0?c:ke,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const oh=new Le,ah=new rh(1,1);ah.compareFunction=Xl;const ch=new Kl,lh=new Bu,hh=new nh,bc=[],wc=[],Ec=new Float32Array(16),Tc=new Float32Array(9),Ac=new Float32Array(4);function ji(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=bc[s];if(r===void 0&&(r=new Float32Array(s),bc[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Se(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function vr(i,t){let e=wc[t];e===void 0&&(e=new Int32Array(t),wc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function i0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function s0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;i.uniform2fv(this.addr,t),be(e,t)}}function r0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Se(e,t))return;i.uniform3fv(this.addr,t),be(e,t)}}function o0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;i.uniform4fv(this.addr,t),be(e,t)}}function a0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),be(e,t)}else{if(Se(e,n))return;Ac.set(n),i.uniformMatrix2fv(this.addr,!1,Ac),be(e,n)}}function c0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),be(e,t)}else{if(Se(e,n))return;Tc.set(n),i.uniformMatrix3fv(this.addr,!1,Tc),be(e,n)}}function l0(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),be(e,t)}else{if(Se(e,n))return;Ec.set(n),i.uniformMatrix4fv(this.addr,!1,Ec),be(e,n)}}function h0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function d0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;i.uniform2iv(this.addr,t),be(e,t)}}function u0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;i.uniform3iv(this.addr,t),be(e,t)}}function f0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;i.uniform4iv(this.addr,t),be(e,t)}}function p0(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function m0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;i.uniform2uiv(this.addr,t),be(e,t)}}function g0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;i.uniform3uiv(this.addr,t),be(e,t)}}function _0(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;i.uniform4uiv(this.addr,t),be(e,t)}}function x0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);const r=this.type===i.SAMPLER_2D_SHADOW?ah:oh;e.setTexture2D(t||r,s)}function v0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||lh,s)}function M0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||hh,s)}function y0(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||ch,s)}function S0(i){switch(i){case 5126:return i0;case 35664:return s0;case 35665:return r0;case 35666:return o0;case 35674:return a0;case 35675:return c0;case 35676:return l0;case 5124:case 35670:return h0;case 35667:case 35671:return d0;case 35668:case 35672:return u0;case 35669:case 35673:return f0;case 5125:return p0;case 36294:return m0;case 36295:return g0;case 36296:return _0;case 35678:case 36198:case 36298:case 36306:case 35682:return x0;case 35679:case 36299:case 36307:return v0;case 35680:case 36300:case 36308:case 36293:return M0;case 36289:case 36303:case 36311:case 36292:return y0}}function b0(i,t){i.uniform1fv(this.addr,t)}function w0(i,t){const e=ji(t,this.size,2);i.uniform2fv(this.addr,e)}function E0(i,t){const e=ji(t,this.size,3);i.uniform3fv(this.addr,e)}function T0(i,t){const e=ji(t,this.size,4);i.uniform4fv(this.addr,e)}function A0(i,t){const e=ji(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function R0(i,t){const e=ji(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function P0(i,t){const e=ji(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function C0(i,t){i.uniform1iv(this.addr,t)}function L0(i,t){i.uniform2iv(this.addr,t)}function D0(i,t){i.uniform3iv(this.addr,t)}function I0(i,t){i.uniform4iv(this.addr,t)}function U0(i,t){i.uniform1uiv(this.addr,t)}function N0(i,t){i.uniform2uiv(this.addr,t)}function O0(i,t){i.uniform3uiv(this.addr,t)}function F0(i,t){i.uniform4uiv(this.addr,t)}function z0(i,t,e){const n=this.cache,s=t.length,r=vr(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||oh,r[o])}function B0(i,t,e){const n=this.cache,s=t.length,r=vr(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||lh,r[o])}function H0(i,t,e){const n=this.cache,s=t.length,r=vr(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||hh,r[o])}function G0(i,t,e){const n=this.cache,s=t.length,r=vr(e,s);Se(n,r)||(i.uniform1iv(this.addr,r),be(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||ch,r[o])}function V0(i){switch(i){case 5126:return b0;case 35664:return w0;case 35665:return E0;case 35666:return T0;case 35674:return A0;case 35675:return R0;case 35676:return P0;case 5124:case 35670:return C0;case 35667:case 35671:return L0;case 35668:case 35672:return D0;case 35669:case 35673:return I0;case 5125:return U0;case 36294:return N0;case 36295:return O0;case 36296:return F0;case 35678:case 36198:case 36298:case 36306:case 35682:return z0;case 35679:case 36299:case 36307:return B0;case 35680:case 36300:case 36308:case 36293:return H0;case 36289:case 36303:case 36311:case 36292:return G0}}class W0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=S0(e.type)}}class k0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=V0(e.type)}}class X0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const eo=/(\w+)(\])?(\[|\.)?/g;function Rc(i,t){i.seq.push(t),i.map[t.id]=t}function Y0(i,t,e){const n=i.name,s=n.length;for(eo.lastIndex=0;;){const r=eo.exec(n),o=eo.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Rc(e,l===void 0?new W0(a,i,t):new k0(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new X0(a),Rc(e,h)),e=h}}}class Qs{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Y0(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Pc(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const q0=37297;let Z0=0;function K0(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}function $0(i){const t=ie.getPrimaries(ie.workingColorSpace),e=ie.getPrimaries(i);let n;switch(t===e?n="":t===rr&&e===sr?n="LinearDisplayP3ToLinearSRGB":t===sr&&e===rr&&(n="LinearSRGBToLinearDisplayP3"),i){case Rn:case _r:return[n,"LinearTransferOETF"];case Ae:case Zo:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Cc(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+K0(i.getShaderSource(t),o)}else return s}function J0(i,t){const e=$0(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function j0(i,t){let e;switch(t){case Kd:e="Linear";break;case $d:e="Reinhard";break;case Jd:e="OptimizedCineon";break;case jd:e="ACESFilmic";break;case tu:e="AgX";break;case Qd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function Q0(i){return[i.extensionDerivatives||!!i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Bi).join(`
`)}function tg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Bi).join(`
`)}function eg(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function ng(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Bi(i){return i!==""}function Lc(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Dc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const ig=/^[ \t]*#include +<([\w\d./]+)>/gm;function Lo(i){return i.replace(ig,rg)}const sg=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function rg(i,t){let e=kt[t];if(e===void 0){const n=sg.get(t);if(n!==void 0)e=kt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Lo(e)}const og=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ic(i){return i.replace(og,ag)}function ag(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Uc(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function cg(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Il?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===bd?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Tn&&(t="SHADOWMAP_TYPE_VSM"),t}function lg(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case ki:case Xi:t="ENVMAP_TYPE_CUBE";break;case gr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function hg(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Xi:t="ENVMAP_MODE_REFRACTION";break}return t}function dg(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Ul:t="ENVMAP_BLENDING_MULTIPLY";break;case qd:t="ENVMAP_BLENDING_MIX";break;case Zd:t="ENVMAP_BLENDING_ADD";break}return t}function ug(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function fg(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const c=cg(e),l=lg(e),d=hg(e),h=dg(e),u=ug(e),f=e.isWebGL2?"":Q0(e),g=tg(e),_=eg(r),m=s.createProgram();let p,M,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Bi).join(`
`),p.length>0&&(p+=`
`),M=[f,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Bi).join(`
`),M.length>0&&(M+=`
`)):(p=[Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Bi).join(`
`),M=[f,Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Gn?"#define TONE_MAPPING":"",e.toneMapping!==Gn?kt.tonemapping_pars_fragment:"",e.toneMapping!==Gn?j0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",kt.colorspace_pars_fragment,J0("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Bi).join(`
`)),o=Lo(o),o=Lc(o,e),o=Dc(o,e),a=Lo(a),a=Lc(a,e),a=Dc(a,e),o=Ic(o),a=Ic(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,p=[g,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,M=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===ja?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ja?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+M);const y=x+p+o,E=x+M+a,b=Pc(s,s.VERTEX_SHADER,y),A=Pc(s,s.FRAGMENT_SHADER,E);s.attachShader(m,b),s.attachShader(m,A),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function L(z){if(i.debug.checkShaderErrors){const G=s.getProgramInfoLog(m).trim(),C=s.getShaderInfoLog(b).trim(),N=s.getShaderInfoLog(A).trim();let B=!0,K=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(B=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,b,A);else{const H=Cc(s,b,"vertex"),X=Cc(s,A,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+G+`
`+H+`
`+X)}else G!==""?console.warn("THREE.WebGLProgram: Program Info Log:",G):(C===""||N==="")&&(K=!1);K&&(z.diagnostics={runnable:B,programLog:G,vertexShader:{log:C,prefix:p},fragmentShader:{log:N,prefix:M}})}s.deleteShader(b),s.deleteShader(A),S=new Qs(s,m),T=ng(s,m)}let S;this.getUniforms=function(){return S===void 0&&L(this),S};let T;this.getAttributes=function(){return T===void 0&&L(this),T};let I=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(m,q0)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Z0++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=A,this}let pg=0;class mg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new gg(t),e.set(t,n)),n}}class gg{constructor(t){this.id=pg++,this.code=t,this.usedTimes=0}}function _g(i,t,e,n,s,r,o){const a=new $o,c=new mg,l=[],d=s.isWebGL2,h=s.logarithmicDepthBuffer,u=s.vertexTextures;let f=s.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(S){return S===0?"uv":`uv${S}`}function m(S,T,I,z,G){const C=z.fog,N=G.geometry,B=S.isMeshStandardMaterial?z.environment:null,K=(S.isMeshStandardMaterial?e:t).get(S.envMap||B),H=!!K&&K.mapping===gr?K.image.height:null,X=g[S.type];S.precision!==null&&(f=s.getMaxPrecision(S.precision),f!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",f,"instead."));const J=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,j=J!==void 0?J.length:0;let lt=0;N.morphAttributes.position!==void 0&&(lt=1),N.morphAttributes.normal!==void 0&&(lt=2),N.morphAttributes.color!==void 0&&(lt=3);let Y,Q,mt,wt;if(X){const He=gn[X];Y=He.vertexShader,Q=He.fragmentShader}else Y=S.vertexShader,Q=S.fragmentShader,c.update(S),mt=c.getVertexShaderID(S),wt=c.getFragmentShaderID(S);const st=i.getRenderTarget(),dt=G.isInstancedMesh===!0,Tt=G.isBatchedMesh===!0,vt=!!S.map,Mt=!!S.matcap,D=!!K,ot=!!S.aoMap,$=!!S.lightMap,ct=!!S.bumpMap,Z=!!S.normalMap,At=!!S.displacementMap,ht=!!S.emissiveMap,R=!!S.metalnessMap,w=!!S.roughnessMap,O=S.anisotropy>0,nt=S.clearcoat>0,et=S.iridescence>0,it=S.sheen>0,Rt=S.transmission>0,gt=O&&!!S.anisotropyMap,bt=nt&&!!S.clearcoatMap,Dt=nt&&!!S.clearcoatNormalMap,Gt=nt&&!!S.clearcoatRoughnessMap,rt=et&&!!S.iridescenceMap,Jt=et&&!!S.iridescenceThicknessMap,Kt=it&&!!S.sheenColorMap,zt=it&&!!S.sheenRoughnessMap,Ct=!!S.specularMap,Et=!!S.specularColorMap,Wt=!!S.specularIntensityMap,Qt=Rt&&!!S.transmissionMap,pe=Rt&&!!S.thicknessMap,Yt=!!S.gradientMap,ut=!!S.alphaMap,U=S.alphaTest>0,_t=!!S.alphaHash,xt=!!S.extensions,Nt=!!N.attributes.uv1,It=!!N.attributes.uv2,oe=!!N.attributes.uv3;let ae=Gn;return S.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(ae=i.toneMapping),{isWebGL2:d,shaderID:X,shaderType:S.type,shaderName:S.name,vertexShader:Y,fragmentShader:Q,defines:S.defines,customVertexShaderID:mt,customFragmentShaderID:wt,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:f,batching:Tt,instancing:dt,instancingColor:dt&&G.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:st===null?i.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:Rn,map:vt,matcap:Mt,envMap:D,envMapMode:D&&K.mapping,envMapCubeUVHeight:H,aoMap:ot,lightMap:$,bumpMap:ct,normalMap:Z,displacementMap:u&&At,emissiveMap:ht,normalMapObjectSpace:Z&&S.normalMapType===uu,normalMapTangentSpace:Z&&S.normalMapType===kl,metalnessMap:R,roughnessMap:w,anisotropy:O,anisotropyMap:gt,clearcoat:nt,clearcoatMap:bt,clearcoatNormalMap:Dt,clearcoatRoughnessMap:Gt,iridescence:et,iridescenceMap:rt,iridescenceThicknessMap:Jt,sheen:it,sheenColorMap:Kt,sheenRoughnessMap:zt,specularMap:Ct,specularColorMap:Et,specularIntensityMap:Wt,transmission:Rt,transmissionMap:Qt,thicknessMap:pe,gradientMap:Yt,opaque:S.transparent===!1&&S.blending===Vi,alphaMap:ut,alphaTest:U,alphaHash:_t,combine:S.combine,mapUv:vt&&_(S.map.channel),aoMapUv:ot&&_(S.aoMap.channel),lightMapUv:$&&_(S.lightMap.channel),bumpMapUv:ct&&_(S.bumpMap.channel),normalMapUv:Z&&_(S.normalMap.channel),displacementMapUv:At&&_(S.displacementMap.channel),emissiveMapUv:ht&&_(S.emissiveMap.channel),metalnessMapUv:R&&_(S.metalnessMap.channel),roughnessMapUv:w&&_(S.roughnessMap.channel),anisotropyMapUv:gt&&_(S.anisotropyMap.channel),clearcoatMapUv:bt&&_(S.clearcoatMap.channel),clearcoatNormalMapUv:Dt&&_(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Gt&&_(S.clearcoatRoughnessMap.channel),iridescenceMapUv:rt&&_(S.iridescenceMap.channel),iridescenceThicknessMapUv:Jt&&_(S.iridescenceThicknessMap.channel),sheenColorMapUv:Kt&&_(S.sheenColorMap.channel),sheenRoughnessMapUv:zt&&_(S.sheenRoughnessMap.channel),specularMapUv:Ct&&_(S.specularMap.channel),specularColorMapUv:Et&&_(S.specularColorMap.channel),specularIntensityMapUv:Wt&&_(S.specularIntensityMap.channel),transmissionMapUv:Qt&&_(S.transmissionMap.channel),thicknessMapUv:pe&&_(S.thicknessMap.channel),alphaMapUv:ut&&_(S.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Z||O),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,vertexUv1s:Nt,vertexUv2s:It,vertexUv3s:oe,pointsUvs:G.isPoints===!0&&!!N.attributes.uv&&(vt||ut),fog:!!C,useFog:S.fog===!0,fogExp2:C&&C.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:h,skinning:G.isSkinnedMesh===!0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:lt,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:ae,useLegacyLights:i._useLegacyLights,decodeVideoTexture:vt&&S.map.isVideoTexture===!0&&ie.getTransfer(S.map.colorSpace)===he,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===xe,flipSided:S.side===Ye,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionDerivatives:xt&&S.extensions.derivatives===!0,extensionFragDepth:xt&&S.extensions.fragDepth===!0,extensionDrawBuffers:xt&&S.extensions.drawBuffers===!0,extensionShaderTextureLOD:xt&&S.extensions.shaderTextureLOD===!0,extensionClipCullDistance:xt&&S.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:d||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:d||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:d||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()}}function p(S){const T=[];if(S.shaderID?T.push(S.shaderID):(T.push(S.customVertexShaderID),T.push(S.customFragmentShaderID)),S.defines!==void 0)for(const I in S.defines)T.push(I),T.push(S.defines[I]);return S.isRawShaderMaterial===!1&&(M(T,S),x(T,S),T.push(i.outputColorSpace)),T.push(S.customProgramCacheKey),T.join()}function M(S,T){S.push(T.precision),S.push(T.outputColorSpace),S.push(T.envMapMode),S.push(T.envMapCubeUVHeight),S.push(T.mapUv),S.push(T.alphaMapUv),S.push(T.lightMapUv),S.push(T.aoMapUv),S.push(T.bumpMapUv),S.push(T.normalMapUv),S.push(T.displacementMapUv),S.push(T.emissiveMapUv),S.push(T.metalnessMapUv),S.push(T.roughnessMapUv),S.push(T.anisotropyMapUv),S.push(T.clearcoatMapUv),S.push(T.clearcoatNormalMapUv),S.push(T.clearcoatRoughnessMapUv),S.push(T.iridescenceMapUv),S.push(T.iridescenceThicknessMapUv),S.push(T.sheenColorMapUv),S.push(T.sheenRoughnessMapUv),S.push(T.specularMapUv),S.push(T.specularColorMapUv),S.push(T.specularIntensityMapUv),S.push(T.transmissionMapUv),S.push(T.thicknessMapUv),S.push(T.combine),S.push(T.fogExp2),S.push(T.sizeAttenuation),S.push(T.morphTargetsCount),S.push(T.morphAttributeCount),S.push(T.numDirLights),S.push(T.numPointLights),S.push(T.numSpotLights),S.push(T.numSpotLightMaps),S.push(T.numHemiLights),S.push(T.numRectAreaLights),S.push(T.numDirLightShadows),S.push(T.numPointLightShadows),S.push(T.numSpotLightShadows),S.push(T.numSpotLightShadowsWithMaps),S.push(T.numLightProbes),S.push(T.shadowMapType),S.push(T.toneMapping),S.push(T.numClippingPlanes),S.push(T.numClipIntersection),S.push(T.depthPacking)}function x(S,T){a.disableAll(),T.isWebGL2&&a.enable(0),T.supportsVertexTextures&&a.enable(1),T.instancing&&a.enable(2),T.instancingColor&&a.enable(3),T.matcap&&a.enable(4),T.envMap&&a.enable(5),T.normalMapObjectSpace&&a.enable(6),T.normalMapTangentSpace&&a.enable(7),T.clearcoat&&a.enable(8),T.iridescence&&a.enable(9),T.alphaTest&&a.enable(10),T.vertexColors&&a.enable(11),T.vertexAlphas&&a.enable(12),T.vertexUv1s&&a.enable(13),T.vertexUv2s&&a.enable(14),T.vertexUv3s&&a.enable(15),T.vertexTangents&&a.enable(16),T.anisotropy&&a.enable(17),T.alphaHash&&a.enable(18),T.batching&&a.enable(19),S.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.skinning&&a.enable(4),T.morphTargets&&a.enable(5),T.morphNormals&&a.enable(6),T.morphColors&&a.enable(7),T.premultipliedAlpha&&a.enable(8),T.shadowMapEnabled&&a.enable(9),T.useLegacyLights&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),S.push(a.mask)}function y(S){const T=g[S.type];let I;if(T){const z=gn[T];I=ju.clone(z.uniforms)}else I=S.uniforms;return I}function E(S,T){let I;for(let z=0,G=l.length;z<G;z++){const C=l[z];if(C.cacheKey===T){I=C,++I.usedTimes;break}}return I===void 0&&(I=new fg(i,T,S,r),l.push(I)),I}function b(S){if(--S.usedTimes===0){const T=l.indexOf(S);l[T]=l[l.length-1],l.pop(),S.destroy()}}function A(S){c.remove(S)}function L(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:E,releaseProgram:b,releaseShaderCache:A,programs:l,dispose:L}}function xg(){let i=new WeakMap;function t(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function e(r){i.delete(r)}function n(r,o,a){i.get(r)[o]=a}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function vg(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Nc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Oc(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h,u,f,g,_,m){let p=i[t];return p===void 0?(p={id:h.id,object:h,geometry:u,material:f,groupOrder:g,renderOrder:h.renderOrder,z:_,group:m},i[t]=p):(p.id=h.id,p.object=h,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=h.renderOrder,p.z=_,p.group=m),t++,p}function a(h,u,f,g,_,m){const p=o(h,u,f,g,_,m);f.transmission>0?n.push(p):f.transparent===!0?s.push(p):e.push(p)}function c(h,u,f,g,_,m){const p=o(h,u,f,g,_,m);f.transmission>0?n.unshift(p):f.transparent===!0?s.unshift(p):e.unshift(p)}function l(h,u){e.length>1&&e.sort(h||vg),n.length>1&&n.sort(u||Nc),s.length>1&&s.sort(u||Nc)}function d(){for(let h=t,u=i.length;h<u;h++){const f=i[h];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:d,sort:l}}function Mg(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new Oc,i.set(n,[o])):s>=r.length?(o=new Oc,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function yg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new v,color:new $t};break;case"SpotLight":e={position:new v,direction:new v,color:new $t,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new v,color:new $t,distance:0,decay:0};break;case"HemisphereLight":e={direction:new v,skyColor:new $t,groundColor:new $t};break;case"RectAreaLight":e={color:new $t,position:new v,halfWidth:new v,halfHeight:new v};break}return i[t.id]=e,e}}}function Sg(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let bg=0;function wg(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Eg(i,t){const e=new yg,n=Sg(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let d=0;d<9;d++)s.probe.push(new v);const r=new v,o=new re,a=new re;function c(d,h){let u=0,f=0,g=0;for(let z=0;z<9;z++)s.probe[z].set(0,0,0);let _=0,m=0,p=0,M=0,x=0,y=0,E=0,b=0,A=0,L=0,S=0;d.sort(wg);const T=h===!0?Math.PI:1;for(let z=0,G=d.length;z<G;z++){const C=d[z],N=C.color,B=C.intensity,K=C.distance,H=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)u+=N.r*B*T,f+=N.g*B*T,g+=N.b*B*T;else if(C.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(C.sh.coefficients[X],B);S++}else if(C.isDirectionalLight){const X=e.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity*T),C.castShadow){const J=C.shadow,j=n.get(C);j.shadowBias=J.bias,j.shadowNormalBias=J.normalBias,j.shadowRadius=J.radius,j.shadowMapSize=J.mapSize,s.directionalShadow[_]=j,s.directionalShadowMap[_]=H,s.directionalShadowMatrix[_]=C.shadow.matrix,y++}s.directional[_]=X,_++}else if(C.isSpotLight){const X=e.get(C);X.position.setFromMatrixPosition(C.matrixWorld),X.color.copy(N).multiplyScalar(B*T),X.distance=K,X.coneCos=Math.cos(C.angle),X.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),X.decay=C.decay,s.spot[p]=X;const J=C.shadow;if(C.map&&(s.spotLightMap[A]=C.map,A++,J.updateMatrices(C),C.castShadow&&L++),s.spotLightMatrix[p]=J.matrix,C.castShadow){const j=n.get(C);j.shadowBias=J.bias,j.shadowNormalBias=J.normalBias,j.shadowRadius=J.radius,j.shadowMapSize=J.mapSize,s.spotShadow[p]=j,s.spotShadowMap[p]=H,b++}p++}else if(C.isRectAreaLight){const X=e.get(C);X.color.copy(N).multiplyScalar(B),X.halfWidth.set(C.width*.5,0,0),X.halfHeight.set(0,C.height*.5,0),s.rectArea[M]=X,M++}else if(C.isPointLight){const X=e.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity*T),X.distance=C.distance,X.decay=C.decay,C.castShadow){const J=C.shadow,j=n.get(C);j.shadowBias=J.bias,j.shadowNormalBias=J.normalBias,j.shadowRadius=J.radius,j.shadowMapSize=J.mapSize,j.shadowCameraNear=J.camera.near,j.shadowCameraFar=J.camera.far,s.pointShadow[m]=j,s.pointShadowMap[m]=H,s.pointShadowMatrix[m]=C.shadow.matrix,E++}s.point[m]=X,m++}else if(C.isHemisphereLight){const X=e.get(C);X.skyColor.copy(C.color).multiplyScalar(B*T),X.groundColor.copy(C.groundColor).multiplyScalar(B*T),s.hemi[x]=X,x++}}M>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_FLOAT_1,s.rectAreaLTC2=ft.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=ft.LTC_HALF_1,s.rectAreaLTC2=ft.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=u,s.ambient[1]=f,s.ambient[2]=g;const I=s.hash;(I.directionalLength!==_||I.pointLength!==m||I.spotLength!==p||I.rectAreaLength!==M||I.hemiLength!==x||I.numDirectionalShadows!==y||I.numPointShadows!==E||I.numSpotShadows!==b||I.numSpotMaps!==A||I.numLightProbes!==S)&&(s.directional.length=_,s.spot.length=p,s.rectArea.length=M,s.point.length=m,s.hemi.length=x,s.directionalShadow.length=y,s.directionalShadowMap.length=y,s.pointShadow.length=E,s.pointShadowMap.length=E,s.spotShadow.length=b,s.spotShadowMap.length=b,s.directionalShadowMatrix.length=y,s.pointShadowMatrix.length=E,s.spotLightMatrix.length=b+A-L,s.spotLightMap.length=A,s.numSpotLightShadowsWithMaps=L,s.numLightProbes=S,I.directionalLength=_,I.pointLength=m,I.spotLength=p,I.rectAreaLength=M,I.hemiLength=x,I.numDirectionalShadows=y,I.numPointShadows=E,I.numSpotShadows=b,I.numSpotMaps=A,I.numLightProbes=S,s.version=bg++)}function l(d,h){let u=0,f=0,g=0,_=0,m=0;const p=h.matrixWorldInverse;for(let M=0,x=d.length;M<x;M++){const y=d[M];if(y.isDirectionalLight){const E=s.directional[u];E.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),u++}else if(y.isSpotLight){const E=s.spot[g];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(y.matrixWorld),r.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(r),E.direction.transformDirection(p),g++}else if(y.isRectAreaLight){const E=s.rectArea[_];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(p),a.identity(),o.copy(y.matrixWorld),o.premultiply(p),a.extractRotation(o),E.halfWidth.set(y.width*.5,0,0),E.halfHeight.set(0,y.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),_++}else if(y.isPointLight){const E=s.point[f];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(p),f++}else if(y.isHemisphereLight){const E=s.hemi[m];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(p),m++}}}return{setup:c,setupView:l,state:s}}function Fc(i,t){const e=new Eg(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function o(h){n.push(h)}function a(h){s.push(h)}function c(h){e.setup(n,h)}function l(h){e.setupView(n,h)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function Tg(i,t){let e=new WeakMap;function n(r,o=0){const a=e.get(r);let c;return a===void 0?(c=new Fc(i,t),e.set(r,[c])):o>=a.length?(c=new Fc(i,t),a.push(c)):c=a[o],c}function s(){e=new WeakMap}return{get:n,dispose:s}}class Ag extends $i{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=hu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Rg extends $i{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Pg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Cg=`uniform sampler2D shadow_pass;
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
}`;function Lg(i,t,e){let n=new Jo;const s=new tt,r=new tt,o=new de,a=new Ag({depthPacking:du}),c=new Rg,l={},d=e.maxTextureSize,h={[kn]:Ye,[Ye]:kn,[xe]:xe},u=new Xn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new tt},radius:{value:4}},vertexShader:Pg,fragmentShader:Cg}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new ze;g.setAttribute("position",new fn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new pt(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Il;let p=this.type;this.render=function(b,A,L){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;const S=i.getRenderTarget(),T=i.getActiveCubeFace(),I=i.getActiveMipmapLevel(),z=i.state;z.setBlending(Hn),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);const G=p!==Tn&&this.type===Tn,C=p===Tn&&this.type!==Tn;for(let N=0,B=b.length;N<B;N++){const K=b[N],H=K.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);const X=H.getFrameExtents();if(s.multiply(X),r.copy(H.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/X.x),s.x=r.x*X.x,H.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/X.y),s.y=r.y*X.y,H.mapSize.y=r.y)),H.map===null||G===!0||C===!0){const j=this.type!==Tn?{minFilter:ke,magFilter:ke}:{};H.map!==null&&H.map.dispose(),H.map=new di(s.x,s.y,j),H.map.texture.name=K.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();const J=H.getViewportCount();for(let j=0;j<J;j++){const lt=H.getViewport(j);o.set(r.x*lt.x,r.y*lt.y,r.x*lt.z,r.y*lt.w),z.viewport(o),H.updateMatrices(K,j),n=H.getFrustum(),y(A,L,H.camera,K,this.type)}H.isPointLightShadow!==!0&&this.type===Tn&&M(H,L),H.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(S,T,I)};function M(b,A){const L=t.update(_);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new di(s.x,s.y)),u.uniforms.shadow_pass.value=b.map.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(A,null,L,u,_,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(A,null,L,f,_,null)}function x(b,A,L,S){let T=null;const I=L.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(I!==void 0)T=I;else if(T=L.isPointLight===!0?c:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const z=T.uuid,G=A.uuid;let C=l[z];C===void 0&&(C={},l[z]=C);let N=C[G];N===void 0&&(N=T.clone(),C[G]=N,A.addEventListener("dispose",E)),T=N}if(T.visible=A.visible,T.wireframe=A.wireframe,S===Tn?T.side=A.shadowSide!==null?A.shadowSide:A.side:T.side=A.shadowSide!==null?A.shadowSide:h[A.side],T.alphaMap=A.alphaMap,T.alphaTest=A.alphaTest,T.map=A.map,T.clipShadows=A.clipShadows,T.clippingPlanes=A.clippingPlanes,T.clipIntersection=A.clipIntersection,T.displacementMap=A.displacementMap,T.displacementScale=A.displacementScale,T.displacementBias=A.displacementBias,T.wireframeLinewidth=A.wireframeLinewidth,T.linewidth=A.linewidth,L.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const z=i.properties.get(T);z.light=L}return T}function y(b,A,L,S,T){if(b.visible===!1)return;if(b.layers.test(A.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&T===Tn)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,b.matrixWorld);const G=t.update(b),C=b.material;if(Array.isArray(C)){const N=G.groups;for(let B=0,K=N.length;B<K;B++){const H=N[B],X=C[H.materialIndex];if(X&&X.visible){const J=x(b,X,S,T);b.onBeforeShadow(i,b,A,L,G,J,H),i.renderBufferDirect(L,null,G,J,b,H),b.onAfterShadow(i,b,A,L,G,J,H)}}}else if(C.visible){const N=x(b,C,S,T);b.onBeforeShadow(i,b,A,L,G,N,null),i.renderBufferDirect(L,null,G,N,b,null),b.onAfterShadow(i,b,A,L,G,N,null)}}const z=b.children;for(let G=0,C=z.length;G<C;G++)y(z[G],A,L,S,T)}function E(b){b.target.removeEventListener("dispose",E);for(const L in l){const S=l[L],T=b.target.uuid;T in S&&(S[T].dispose(),delete S[T])}}}function Dg(i,t,e){const n=e.isWebGL2;function s(){let U=!1;const _t=new de;let xt=null;const Nt=new de(0,0,0,0);return{setMask:function(It){xt!==It&&!U&&(i.colorMask(It,It,It,It),xt=It)},setLocked:function(It){U=It},setClear:function(It,oe,ae,we,He){He===!0&&(It*=we,oe*=we,ae*=we),_t.set(It,oe,ae,we),Nt.equals(_t)===!1&&(i.clearColor(It,oe,ae,we),Nt.copy(_t))},reset:function(){U=!1,xt=null,Nt.set(-1,0,0,0)}}}function r(){let U=!1,_t=null,xt=null,Nt=null;return{setTest:function(It){It?Tt(i.DEPTH_TEST):vt(i.DEPTH_TEST)},setMask:function(It){_t!==It&&!U&&(i.depthMask(It),_t=It)},setFunc:function(It){if(xt!==It){switch(It){case Hd:i.depthFunc(i.NEVER);break;case Gd:i.depthFunc(i.ALWAYS);break;case Vd:i.depthFunc(i.LESS);break;case nr:i.depthFunc(i.LEQUAL);break;case Wd:i.depthFunc(i.EQUAL);break;case kd:i.depthFunc(i.GEQUAL);break;case Xd:i.depthFunc(i.GREATER);break;case Yd:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}xt=It}},setLocked:function(It){U=It},setClear:function(It){Nt!==It&&(i.clearDepth(It),Nt=It)},reset:function(){U=!1,_t=null,xt=null,Nt=null}}}function o(){let U=!1,_t=null,xt=null,Nt=null,It=null,oe=null,ae=null,we=null,He=null;return{setTest:function(ce){U||(ce?Tt(i.STENCIL_TEST):vt(i.STENCIL_TEST))},setMask:function(ce){_t!==ce&&!U&&(i.stencilMask(ce),_t=ce)},setFunc:function(ce,Ge,mn){(xt!==ce||Nt!==Ge||It!==mn)&&(i.stencilFunc(ce,Ge,mn),xt=ce,Nt=Ge,It=mn)},setOp:function(ce,Ge,mn){(oe!==ce||ae!==Ge||we!==mn)&&(i.stencilOp(ce,Ge,mn),oe=ce,ae=Ge,we=mn)},setLocked:function(ce){U=ce},setClear:function(ce){He!==ce&&(i.clearStencil(ce),He=ce)},reset:function(){U=!1,_t=null,xt=null,Nt=null,It=null,oe=null,ae=null,we=null,He=null}}}const a=new s,c=new r,l=new o,d=new WeakMap,h=new WeakMap;let u={},f={},g=new WeakMap,_=[],m=null,p=!1,M=null,x=null,y=null,E=null,b=null,A=null,L=null,S=new $t(0,0,0),T=0,I=!1,z=null,G=null,C=null,N=null,B=null;const K=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,X=0;const J=i.getParameter(i.VERSION);J.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(J)[1]),H=X>=1):J.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),H=X>=2);let j=null,lt={};const Y=i.getParameter(i.SCISSOR_BOX),Q=i.getParameter(i.VIEWPORT),mt=new de().fromArray(Y),wt=new de().fromArray(Q);function st(U,_t,xt,Nt){const It=new Uint8Array(4),oe=i.createTexture();i.bindTexture(U,oe),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ae=0;ae<xt;ae++)n&&(U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY)?i.texImage3D(_t,0,i.RGBA,1,1,Nt,0,i.RGBA,i.UNSIGNED_BYTE,It):i.texImage2D(_t+ae,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,It);return oe}const dt={};dt[i.TEXTURE_2D]=st(i.TEXTURE_2D,i.TEXTURE_2D,1),dt[i.TEXTURE_CUBE_MAP]=st(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(dt[i.TEXTURE_2D_ARRAY]=st(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),dt[i.TEXTURE_3D]=st(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),c.setClear(1),l.setClear(0),Tt(i.DEPTH_TEST),c.setFunc(nr),ht(!1),R(xa),Tt(i.CULL_FACE),Z(Hn);function Tt(U){u[U]!==!0&&(i.enable(U),u[U]=!0)}function vt(U){u[U]!==!1&&(i.disable(U),u[U]=!1)}function Mt(U,_t){return f[U]!==_t?(i.bindFramebuffer(U,_t),f[U]=_t,n&&(U===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=_t),U===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=_t)),!0):!1}function D(U,_t){let xt=_,Nt=!1;if(U)if(xt=g.get(_t),xt===void 0&&(xt=[],g.set(_t,xt)),U.isWebGLMultipleRenderTargets){const It=U.texture;if(xt.length!==It.length||xt[0]!==i.COLOR_ATTACHMENT0){for(let oe=0,ae=It.length;oe<ae;oe++)xt[oe]=i.COLOR_ATTACHMENT0+oe;xt.length=It.length,Nt=!0}}else xt[0]!==i.COLOR_ATTACHMENT0&&(xt[0]=i.COLOR_ATTACHMENT0,Nt=!0);else xt[0]!==i.BACK&&(xt[0]=i.BACK,Nt=!0);Nt&&(e.isWebGL2?i.drawBuffers(xt):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(xt))}function ot(U){return m!==U?(i.useProgram(U),m=U,!0):!1}const $={[ii]:i.FUNC_ADD,[Ed]:i.FUNC_SUBTRACT,[Td]:i.FUNC_REVERSE_SUBTRACT};if(n)$[Sa]=i.MIN,$[ba]=i.MAX;else{const U=t.get("EXT_blend_minmax");U!==null&&($[Sa]=U.MIN_EXT,$[ba]=U.MAX_EXT)}const ct={[Ad]:i.ZERO,[Rd]:i.ONE,[Pd]:i.SRC_COLOR,[bo]:i.SRC_ALPHA,[Nd]:i.SRC_ALPHA_SATURATE,[Id]:i.DST_COLOR,[Ld]:i.DST_ALPHA,[Cd]:i.ONE_MINUS_SRC_COLOR,[wo]:i.ONE_MINUS_SRC_ALPHA,[Ud]:i.ONE_MINUS_DST_COLOR,[Dd]:i.ONE_MINUS_DST_ALPHA,[Od]:i.CONSTANT_COLOR,[Fd]:i.ONE_MINUS_CONSTANT_COLOR,[zd]:i.CONSTANT_ALPHA,[Bd]:i.ONE_MINUS_CONSTANT_ALPHA};function Z(U,_t,xt,Nt,It,oe,ae,we,He,ce){if(U===Hn){p===!0&&(vt(i.BLEND),p=!1);return}if(p===!1&&(Tt(i.BLEND),p=!0),U!==wd){if(U!==M||ce!==I){if((x!==ii||b!==ii)&&(i.blendEquation(i.FUNC_ADD),x=ii,b=ii),ce)switch(U){case Vi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case va:i.blendFunc(i.ONE,i.ONE);break;case Ma:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ya:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Vi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case va:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Ma:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ya:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}y=null,E=null,A=null,L=null,S.set(0,0,0),T=0,M=U,I=ce}return}It=It||_t,oe=oe||xt,ae=ae||Nt,(_t!==x||It!==b)&&(i.blendEquationSeparate($[_t],$[It]),x=_t,b=It),(xt!==y||Nt!==E||oe!==A||ae!==L)&&(i.blendFuncSeparate(ct[xt],ct[Nt],ct[oe],ct[ae]),y=xt,E=Nt,A=oe,L=ae),(we.equals(S)===!1||He!==T)&&(i.blendColor(we.r,we.g,we.b,He),S.copy(we),T=He),M=U,I=!1}function At(U,_t){U.side===xe?vt(i.CULL_FACE):Tt(i.CULL_FACE);let xt=U.side===Ye;_t&&(xt=!xt),ht(xt),U.blending===Vi&&U.transparent===!1?Z(Hn):Z(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),c.setFunc(U.depthFunc),c.setTest(U.depthTest),c.setMask(U.depthWrite),a.setMask(U.colorWrite);const Nt=U.stencilWrite;l.setTest(Nt),Nt&&(l.setMask(U.stencilWriteMask),l.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),l.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),O(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Tt(i.SAMPLE_ALPHA_TO_COVERAGE):vt(i.SAMPLE_ALPHA_TO_COVERAGE)}function ht(U){z!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),z=U)}function R(U){U!==yd?(Tt(i.CULL_FACE),U!==G&&(U===xa?i.cullFace(i.BACK):U===Sd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):vt(i.CULL_FACE),G=U}function w(U){U!==C&&(H&&i.lineWidth(U),C=U)}function O(U,_t,xt){U?(Tt(i.POLYGON_OFFSET_FILL),(N!==_t||B!==xt)&&(i.polygonOffset(_t,xt),N=_t,B=xt)):vt(i.POLYGON_OFFSET_FILL)}function nt(U){U?Tt(i.SCISSOR_TEST):vt(i.SCISSOR_TEST)}function et(U){U===void 0&&(U=i.TEXTURE0+K-1),j!==U&&(i.activeTexture(U),j=U)}function it(U,_t,xt){xt===void 0&&(j===null?xt=i.TEXTURE0+K-1:xt=j);let Nt=lt[xt];Nt===void 0&&(Nt={type:void 0,texture:void 0},lt[xt]=Nt),(Nt.type!==U||Nt.texture!==_t)&&(j!==xt&&(i.activeTexture(xt),j=xt),i.bindTexture(U,_t||dt[U]),Nt.type=U,Nt.texture=_t)}function Rt(){const U=lt[j];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function gt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function bt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Dt(){try{i.texSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Gt(){try{i.texSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function rt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Jt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Kt(){try{i.texStorage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function zt(){try{i.texStorage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ct(){try{i.texImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Et(){try{i.texImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Wt(U){mt.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),mt.copy(U))}function Qt(U){wt.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),wt.copy(U))}function pe(U,_t){let xt=h.get(_t);xt===void 0&&(xt=new WeakMap,h.set(_t,xt));let Nt=xt.get(U);Nt===void 0&&(Nt=i.getUniformBlockIndex(_t,U.name),xt.set(U,Nt))}function Yt(U,_t){const Nt=h.get(_t).get(U);d.get(_t)!==Nt&&(i.uniformBlockBinding(_t,Nt,U.__bindingPointIndex),d.set(_t,Nt))}function ut(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},j=null,lt={},f={},g=new WeakMap,_=[],m=null,p=!1,M=null,x=null,y=null,E=null,b=null,A=null,L=null,S=new $t(0,0,0),T=0,I=!1,z=null,G=null,C=null,N=null,B=null,mt.set(0,0,i.canvas.width,i.canvas.height),wt.set(0,0,i.canvas.width,i.canvas.height),a.reset(),c.reset(),l.reset()}return{buffers:{color:a,depth:c,stencil:l},enable:Tt,disable:vt,bindFramebuffer:Mt,drawBuffers:D,useProgram:ot,setBlending:Z,setMaterial:At,setFlipSided:ht,setCullFace:R,setLineWidth:w,setPolygonOffset:O,setScissorTest:nt,activeTexture:et,bindTexture:it,unbindTexture:Rt,compressedTexImage2D:gt,compressedTexImage3D:bt,texImage2D:Ct,texImage3D:Et,updateUBOMapping:pe,uniformBlockBinding:Yt,texStorage2D:Kt,texStorage3D:zt,texSubImage2D:Dt,texSubImage3D:Gt,compressedTexSubImage2D:rt,compressedTexSubImage3D:Jt,scissor:Wt,viewport:Qt,reset:ut}}function Ig(i,t,e,n,s,r,o){const a=s.isWebGL2,c=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),d=new WeakMap;let h;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,w){return f?new OffscreenCanvas(R,w):cr("canvas")}function _(R,w,O,nt){let et=1;if((R.width>nt||R.height>nt)&&(et=nt/Math.max(R.width,R.height)),et<1||w===!0)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap){const it=w?ar:Math.floor,Rt=it(et*R.width),gt=it(et*R.height);h===void 0&&(h=g(Rt,gt));const bt=O?g(Rt,gt):h;return bt.width=Rt,bt.height=gt,bt.getContext("2d").drawImage(R,0,0,Rt,gt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+R.width+"x"+R.height+") to ("+Rt+"x"+gt+")."),bt}else return"data"in R&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+R.width+"x"+R.height+")."),R;return R}function m(R){return Co(R.width)&&Co(R.height)}function p(R){return a?!1:R.wrapS!==dn||R.wrapT!==dn||R.minFilter!==ke&&R.minFilter!==tn}function M(R,w){return R.generateMipmaps&&w&&R.minFilter!==ke&&R.minFilter!==tn}function x(R){i.generateMipmap(R)}function y(R,w,O,nt,et=!1){if(a===!1)return w;if(R!==null){if(i[R]!==void 0)return i[R];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let it=w;if(w===i.RED&&(O===i.FLOAT&&(it=i.R32F),O===i.HALF_FLOAT&&(it=i.R16F),O===i.UNSIGNED_BYTE&&(it=i.R8)),w===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(it=i.R8UI),O===i.UNSIGNED_SHORT&&(it=i.R16UI),O===i.UNSIGNED_INT&&(it=i.R32UI),O===i.BYTE&&(it=i.R8I),O===i.SHORT&&(it=i.R16I),O===i.INT&&(it=i.R32I)),w===i.RG&&(O===i.FLOAT&&(it=i.RG32F),O===i.HALF_FLOAT&&(it=i.RG16F),O===i.UNSIGNED_BYTE&&(it=i.RG8)),w===i.RGBA){const Rt=et?ir:ie.getTransfer(nt);O===i.FLOAT&&(it=i.RGBA32F),O===i.HALF_FLOAT&&(it=i.RGBA16F),O===i.UNSIGNED_BYTE&&(it=Rt===he?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&(it=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(it=i.RGB5_A1)}return(it===i.R16F||it===i.R32F||it===i.RG16F||it===i.RG32F||it===i.RGBA16F||it===i.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function E(R,w,O){return M(R,O)===!0||R.isFramebufferTexture&&R.minFilter!==ke&&R.minFilter!==tn?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps!==void 0&&R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function b(R){return R===ke||R===wa||R===Rr?i.NEAREST:i.LINEAR}function A(R){const w=R.target;w.removeEventListener("dispose",A),S(w),w.isVideoTexture&&d.delete(w)}function L(R){const w=R.target;w.removeEventListener("dispose",L),I(w)}function S(R){const w=n.get(R);if(w.__webglInit===void 0)return;const O=R.source,nt=u.get(O);if(nt){const et=nt[w.__cacheKey];et.usedTimes--,et.usedTimes===0&&T(R),Object.keys(nt).length===0&&u.delete(O)}n.remove(R)}function T(R){const w=n.get(R);i.deleteTexture(w.__webglTexture);const O=R.source,nt=u.get(O);delete nt[w.__cacheKey],o.memory.textures--}function I(R){const w=R.texture,O=n.get(R),nt=n.get(w);if(nt.__webglTexture!==void 0&&(i.deleteTexture(nt.__webglTexture),o.memory.textures--),R.depthTexture&&R.depthTexture.dispose(),R.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(O.__webglFramebuffer[et]))for(let it=0;it<O.__webglFramebuffer[et].length;it++)i.deleteFramebuffer(O.__webglFramebuffer[et][it]);else i.deleteFramebuffer(O.__webglFramebuffer[et]);O.__webglDepthbuffer&&i.deleteRenderbuffer(O.__webglDepthbuffer[et])}else{if(Array.isArray(O.__webglFramebuffer))for(let et=0;et<O.__webglFramebuffer.length;et++)i.deleteFramebuffer(O.__webglFramebuffer[et]);else i.deleteFramebuffer(O.__webglFramebuffer);if(O.__webglDepthbuffer&&i.deleteRenderbuffer(O.__webglDepthbuffer),O.__webglMultisampledFramebuffer&&i.deleteFramebuffer(O.__webglMultisampledFramebuffer),O.__webglColorRenderbuffer)for(let et=0;et<O.__webglColorRenderbuffer.length;et++)O.__webglColorRenderbuffer[et]&&i.deleteRenderbuffer(O.__webglColorRenderbuffer[et]);O.__webglDepthRenderbuffer&&i.deleteRenderbuffer(O.__webglDepthRenderbuffer)}if(R.isWebGLMultipleRenderTargets)for(let et=0,it=w.length;et<it;et++){const Rt=n.get(w[et]);Rt.__webglTexture&&(i.deleteTexture(Rt.__webglTexture),o.memory.textures--),n.remove(w[et])}n.remove(w),n.remove(R)}let z=0;function G(){z=0}function C(){const R=z;return R>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+R+" texture units while this GPU supports only "+s.maxTextures),z+=1,R}function N(R){const w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function B(R,w){const O=n.get(R);if(R.isVideoTexture&&At(R),R.isRenderTargetTexture===!1&&R.version>0&&O.__version!==R.version){const nt=R.image;if(nt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{mt(O,R,w);return}}e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+w)}function K(R,w){const O=n.get(R);if(R.version>0&&O.__version!==R.version){mt(O,R,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+w)}function H(R,w){const O=n.get(R);if(R.version>0&&O.__version!==R.version){mt(O,R,w);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+w)}function X(R,w){const O=n.get(R);if(R.version>0&&O.__version!==R.version){wt(O,R,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+w)}const J={[Ao]:i.REPEAT,[dn]:i.CLAMP_TO_EDGE,[Ro]:i.MIRRORED_REPEAT},j={[ke]:i.NEAREST,[wa]:i.NEAREST_MIPMAP_NEAREST,[Rr]:i.NEAREST_MIPMAP_LINEAR,[tn]:i.LINEAR,[eu]:i.LINEAR_MIPMAP_NEAREST,[ps]:i.LINEAR_MIPMAP_LINEAR},lt={[fu]:i.NEVER,[vu]:i.ALWAYS,[pu]:i.LESS,[Xl]:i.LEQUAL,[mu]:i.EQUAL,[xu]:i.GEQUAL,[gu]:i.GREATER,[_u]:i.NOTEQUAL};function Y(R,w,O){if(O?(i.texParameteri(R,i.TEXTURE_WRAP_S,J[w.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,J[w.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,J[w.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,j[w.magFilter]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,j[w.minFilter])):(i.texParameteri(R,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(R,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(w.wrapS!==dn||w.wrapT!==dn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(R,i.TEXTURE_MAG_FILTER,b(w.magFilter)),i.texParameteri(R,i.TEXTURE_MIN_FILTER,b(w.minFilter)),w.minFilter!==ke&&w.minFilter!==tn&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,lt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const nt=t.get("EXT_texture_filter_anisotropic");if(w.magFilter===ke||w.minFilter!==Rr&&w.minFilter!==ps||w.type===Bn&&t.has("OES_texture_float_linear")===!1||a===!1&&w.type===ms&&t.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||n.get(w).__currentAnisotropy)&&(i.texParameterf(R,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy)}}function Q(R,w){let O=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",A));const nt=w.source;let et=u.get(nt);et===void 0&&(et={},u.set(nt,et));const it=N(w);if(it!==R.__cacheKey){et[it]===void 0&&(et[it]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,O=!0),et[it].usedTimes++;const Rt=et[R.__cacheKey];Rt!==void 0&&(et[R.__cacheKey].usedTimes--,Rt.usedTimes===0&&T(w)),R.__cacheKey=it,R.__webglTexture=et[it].texture}return O}function mt(R,w,O){let nt=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(nt=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(nt=i.TEXTURE_3D);const et=Q(R,w),it=w.source;e.bindTexture(nt,R.__webglTexture,i.TEXTURE0+O);const Rt=n.get(it);if(it.version!==Rt.__version||et===!0){e.activeTexture(i.TEXTURE0+O);const gt=ie.getPrimaries(ie.workingColorSpace),bt=w.colorSpace===nn?null:ie.getPrimaries(w.colorSpace),Dt=w.colorSpace===nn||gt===bt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt);const Gt=p(w)&&m(w.image)===!1;let rt=_(w.image,Gt,!1,s.maxTextureSize);rt=ht(w,rt);const Jt=m(rt)||a,Kt=r.convert(w.format,w.colorSpace);let zt=r.convert(w.type),Ct=y(w.internalFormat,Kt,zt,w.colorSpace,w.isVideoTexture);Y(nt,w,Jt);let Et;const Wt=w.mipmaps,Qt=a&&w.isVideoTexture!==!0&&Ct!==Vl,pe=Rt.__version===void 0||et===!0,Yt=E(w,rt,Jt);if(w.isDepthTexture)Ct=i.DEPTH_COMPONENT,a?w.type===Bn?Ct=i.DEPTH_COMPONENT32F:w.type===zn?Ct=i.DEPTH_COMPONENT24:w.type===ri?Ct=i.DEPTH24_STENCIL8:Ct=i.DEPTH_COMPONENT16:w.type===Bn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===oi&&Ct===i.DEPTH_COMPONENT&&w.type!==qo&&w.type!==zn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=zn,zt=r.convert(w.type)),w.format===Yi&&Ct===i.DEPTH_COMPONENT&&(Ct=i.DEPTH_STENCIL,w.type!==ri&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=ri,zt=r.convert(w.type))),pe&&(Qt?e.texStorage2D(i.TEXTURE_2D,1,Ct,rt.width,rt.height):e.texImage2D(i.TEXTURE_2D,0,Ct,rt.width,rt.height,0,Kt,zt,null));else if(w.isDataTexture)if(Wt.length>0&&Jt){Qt&&pe&&e.texStorage2D(i.TEXTURE_2D,Yt,Ct,Wt[0].width,Wt[0].height);for(let ut=0,U=Wt.length;ut<U;ut++)Et=Wt[ut],Qt?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Et.width,Et.height,Kt,zt,Et.data):e.texImage2D(i.TEXTURE_2D,ut,Ct,Et.width,Et.height,0,Kt,zt,Et.data);w.generateMipmaps=!1}else Qt?(pe&&e.texStorage2D(i.TEXTURE_2D,Yt,Ct,rt.width,rt.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,rt.width,rt.height,Kt,zt,rt.data)):e.texImage2D(i.TEXTURE_2D,0,Ct,rt.width,rt.height,0,Kt,zt,rt.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){Qt&&pe&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Yt,Ct,Wt[0].width,Wt[0].height,rt.depth);for(let ut=0,U=Wt.length;ut<U;ut++)Et=Wt[ut],w.format!==un?Kt!==null?Qt?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,Et.width,Et.height,rt.depth,Kt,Et.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ut,Ct,Et.width,Et.height,rt.depth,0,Et.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Qt?e.texSubImage3D(i.TEXTURE_2D_ARRAY,ut,0,0,0,Et.width,Et.height,rt.depth,Kt,zt,Et.data):e.texImage3D(i.TEXTURE_2D_ARRAY,ut,Ct,Et.width,Et.height,rt.depth,0,Kt,zt,Et.data)}else{Qt&&pe&&e.texStorage2D(i.TEXTURE_2D,Yt,Ct,Wt[0].width,Wt[0].height);for(let ut=0,U=Wt.length;ut<U;ut++)Et=Wt[ut],w.format!==un?Kt!==null?Qt?e.compressedTexSubImage2D(i.TEXTURE_2D,ut,0,0,Et.width,Et.height,Kt,Et.data):e.compressedTexImage2D(i.TEXTURE_2D,ut,Ct,Et.width,Et.height,0,Et.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Qt?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Et.width,Et.height,Kt,zt,Et.data):e.texImage2D(i.TEXTURE_2D,ut,Ct,Et.width,Et.height,0,Kt,zt,Et.data)}else if(w.isDataArrayTexture)Qt?(pe&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Yt,Ct,rt.width,rt.height,rt.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,Kt,zt,rt.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ct,rt.width,rt.height,rt.depth,0,Kt,zt,rt.data);else if(w.isData3DTexture)Qt?(pe&&e.texStorage3D(i.TEXTURE_3D,Yt,Ct,rt.width,rt.height,rt.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,Kt,zt,rt.data)):e.texImage3D(i.TEXTURE_3D,0,Ct,rt.width,rt.height,rt.depth,0,Kt,zt,rt.data);else if(w.isFramebufferTexture){if(pe)if(Qt)e.texStorage2D(i.TEXTURE_2D,Yt,Ct,rt.width,rt.height);else{let ut=rt.width,U=rt.height;for(let _t=0;_t<Yt;_t++)e.texImage2D(i.TEXTURE_2D,_t,Ct,ut,U,0,Kt,zt,null),ut>>=1,U>>=1}}else if(Wt.length>0&&Jt){Qt&&pe&&e.texStorage2D(i.TEXTURE_2D,Yt,Ct,Wt[0].width,Wt[0].height);for(let ut=0,U=Wt.length;ut<U;ut++)Et=Wt[ut],Qt?e.texSubImage2D(i.TEXTURE_2D,ut,0,0,Kt,zt,Et):e.texImage2D(i.TEXTURE_2D,ut,Ct,Kt,zt,Et);w.generateMipmaps=!1}else Qt?(pe&&e.texStorage2D(i.TEXTURE_2D,Yt,Ct,rt.width,rt.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Kt,zt,rt)):e.texImage2D(i.TEXTURE_2D,0,Ct,Kt,zt,rt);M(w,Jt)&&x(nt),Rt.__version=it.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function wt(R,w,O){if(w.image.length!==6)return;const nt=Q(R,w),et=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+O);const it=n.get(et);if(et.version!==it.__version||nt===!0){e.activeTexture(i.TEXTURE0+O);const Rt=ie.getPrimaries(ie.workingColorSpace),gt=w.colorSpace===nn?null:ie.getPrimaries(w.colorSpace),bt=w.colorSpace===nn||Rt===gt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,bt);const Dt=w.isCompressedTexture||w.image[0].isCompressedTexture,Gt=w.image[0]&&w.image[0].isDataTexture,rt=[];for(let ut=0;ut<6;ut++)!Dt&&!Gt?rt[ut]=_(w.image[ut],!1,!0,s.maxCubemapSize):rt[ut]=Gt?w.image[ut].image:w.image[ut],rt[ut]=ht(w,rt[ut]);const Jt=rt[0],Kt=m(Jt)||a,zt=r.convert(w.format,w.colorSpace),Ct=r.convert(w.type),Et=y(w.internalFormat,zt,Ct,w.colorSpace),Wt=a&&w.isVideoTexture!==!0,Qt=it.__version===void 0||nt===!0;let pe=E(w,Jt,Kt);Y(i.TEXTURE_CUBE_MAP,w,Kt);let Yt;if(Dt){Wt&&Qt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,pe,Et,Jt.width,Jt.height);for(let ut=0;ut<6;ut++){Yt=rt[ut].mipmaps;for(let U=0;U<Yt.length;U++){const _t=Yt[U];w.format!==un?zt!==null?Wt?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,0,0,_t.width,_t.height,zt,_t.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,Et,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,0,0,_t.width,_t.height,zt,Ct,_t.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U,Et,_t.width,_t.height,0,zt,Ct,_t.data)}}}else{Yt=w.mipmaps,Wt&&Qt&&(Yt.length>0&&pe++,e.texStorage2D(i.TEXTURE_CUBE_MAP,pe,Et,rt[0].width,rt[0].height));for(let ut=0;ut<6;ut++)if(Gt){Wt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,rt[ut].width,rt[ut].height,zt,Ct,rt[ut].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Et,rt[ut].width,rt[ut].height,0,zt,Ct,rt[ut].data);for(let U=0;U<Yt.length;U++){const xt=Yt[U].image[ut].image;Wt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,0,0,xt.width,xt.height,zt,Ct,xt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,Et,xt.width,xt.height,0,zt,Ct,xt.data)}}else{Wt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,0,0,zt,Ct,rt[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,0,Et,zt,Ct,rt[ut]);for(let U=0;U<Yt.length;U++){const _t=Yt[U];Wt?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,0,0,zt,Ct,_t.image[ut]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ut,U+1,Et,zt,Ct,_t.image[ut])}}}M(w,Kt)&&x(i.TEXTURE_CUBE_MAP),it.__version=et.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function st(R,w,O,nt,et,it){const Rt=r.convert(O.format,O.colorSpace),gt=r.convert(O.type),bt=y(O.internalFormat,Rt,gt,O.colorSpace);if(!n.get(w).__hasExternalTextures){const Gt=Math.max(1,w.width>>it),rt=Math.max(1,w.height>>it);et===i.TEXTURE_3D||et===i.TEXTURE_2D_ARRAY?e.texImage3D(et,it,bt,Gt,rt,w.depth,0,Rt,gt,null):e.texImage2D(et,it,bt,Gt,rt,0,Rt,gt,null)}e.bindFramebuffer(i.FRAMEBUFFER,R),Z(w)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,nt,et,n.get(O).__webglTexture,0,ct(w)):(et===i.TEXTURE_2D||et>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,nt,et,n.get(O).__webglTexture,it),e.bindFramebuffer(i.FRAMEBUFFER,null)}function dt(R,w,O){if(i.bindRenderbuffer(i.RENDERBUFFER,R),w.depthBuffer&&!w.stencilBuffer){let nt=a===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(O||Z(w)){const et=w.depthTexture;et&&et.isDepthTexture&&(et.type===Bn?nt=i.DEPTH_COMPONENT32F:et.type===zn&&(nt=i.DEPTH_COMPONENT24));const it=ct(w);Z(w)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,it,nt,w.width,w.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,it,nt,w.width,w.height)}else i.renderbufferStorage(i.RENDERBUFFER,nt,w.width,w.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,R)}else if(w.depthBuffer&&w.stencilBuffer){const nt=ct(w);O&&Z(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,i.DEPTH24_STENCIL8,w.width,w.height):Z(w)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt,i.DEPTH24_STENCIL8,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,R)}else{const nt=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let et=0;et<nt.length;et++){const it=nt[et],Rt=r.convert(it.format,it.colorSpace),gt=r.convert(it.type),bt=y(it.internalFormat,Rt,gt,it.colorSpace),Dt=ct(w);O&&Z(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Dt,bt,w.width,w.height):Z(w)?c.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Dt,bt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,bt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Tt(R,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(w.depthTexture).__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),B(w.depthTexture,0);const nt=n.get(w.depthTexture).__webglTexture,et=ct(w);if(w.depthTexture.format===oi)Z(w)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,nt,0,et):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,nt,0);else if(w.depthTexture.format===Yi)Z(w)?c.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,nt,0,et):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,nt,0);else throw new Error("Unknown depthTexture format")}function vt(R){const w=n.get(R),O=R.isWebGLCubeRenderTarget===!0;if(R.depthTexture&&!w.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Tt(w.__webglFramebuffer,R)}else if(O){w.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[nt]),w.__webglDepthbuffer[nt]=i.createRenderbuffer(),dt(w.__webglDepthbuffer[nt],R,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=i.createRenderbuffer(),dt(w.__webglDepthbuffer,R,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function Mt(R,w,O){const nt=n.get(R);w!==void 0&&st(nt.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&vt(R)}function D(R){const w=R.texture,O=n.get(R),nt=n.get(w);R.addEventListener("dispose",L),R.isWebGLMultipleRenderTargets!==!0&&(nt.__webglTexture===void 0&&(nt.__webglTexture=i.createTexture()),nt.__version=w.version,o.memory.textures++);const et=R.isWebGLCubeRenderTarget===!0,it=R.isWebGLMultipleRenderTargets===!0,Rt=m(R)||a;if(et){O.__webglFramebuffer=[];for(let gt=0;gt<6;gt++)if(a&&w.mipmaps&&w.mipmaps.length>0){O.__webglFramebuffer[gt]=[];for(let bt=0;bt<w.mipmaps.length;bt++)O.__webglFramebuffer[gt][bt]=i.createFramebuffer()}else O.__webglFramebuffer[gt]=i.createFramebuffer()}else{if(a&&w.mipmaps&&w.mipmaps.length>0){O.__webglFramebuffer=[];for(let gt=0;gt<w.mipmaps.length;gt++)O.__webglFramebuffer[gt]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(it)if(s.drawBuffers){const gt=R.texture;for(let bt=0,Dt=gt.length;bt<Dt;bt++){const Gt=n.get(gt[bt]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=i.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&R.samples>0&&Z(R)===!1){const gt=it?w:[w];O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let bt=0;bt<gt.length;bt++){const Dt=gt[bt];O.__webglColorRenderbuffer[bt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[bt]);const Gt=r.convert(Dt.format,Dt.colorSpace),rt=r.convert(Dt.type),Jt=y(Dt.internalFormat,Gt,rt,Dt.colorSpace,R.isXRRenderTarget===!0),Kt=ct(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Kt,Jt,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+bt,i.RENDERBUFFER,O.__webglColorRenderbuffer[bt])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),dt(O.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(et){e.bindTexture(i.TEXTURE_CUBE_MAP,nt.__webglTexture),Y(i.TEXTURE_CUBE_MAP,w,Rt);for(let gt=0;gt<6;gt++)if(a&&w.mipmaps&&w.mipmaps.length>0)for(let bt=0;bt<w.mipmaps.length;bt++)st(O.__webglFramebuffer[gt][bt],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,bt);else st(O.__webglFramebuffer[gt],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+gt,0);M(w,Rt)&&x(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(it){const gt=R.texture;for(let bt=0,Dt=gt.length;bt<Dt;bt++){const Gt=gt[bt],rt=n.get(Gt);e.bindTexture(i.TEXTURE_2D,rt.__webglTexture),Y(i.TEXTURE_2D,Gt,Rt),st(O.__webglFramebuffer,R,Gt,i.COLOR_ATTACHMENT0+bt,i.TEXTURE_2D,0),M(Gt,Rt)&&x(i.TEXTURE_2D)}e.unbindTexture()}else{let gt=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(a?gt=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(gt,nt.__webglTexture),Y(gt,w,Rt),a&&w.mipmaps&&w.mipmaps.length>0)for(let bt=0;bt<w.mipmaps.length;bt++)st(O.__webglFramebuffer[bt],R,w,i.COLOR_ATTACHMENT0,gt,bt);else st(O.__webglFramebuffer,R,w,i.COLOR_ATTACHMENT0,gt,0);M(w,Rt)&&x(gt),e.unbindTexture()}R.depthBuffer&&vt(R)}function ot(R){const w=m(R)||a,O=R.isWebGLMultipleRenderTargets===!0?R.texture:[R.texture];for(let nt=0,et=O.length;nt<et;nt++){const it=O[nt];if(M(it,w)){const Rt=R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,gt=n.get(it).__webglTexture;e.bindTexture(Rt,gt),x(Rt),e.unbindTexture()}}}function $(R){if(a&&R.samples>0&&Z(R)===!1){const w=R.isWebGLMultipleRenderTargets?R.texture:[R.texture],O=R.width,nt=R.height;let et=i.COLOR_BUFFER_BIT;const it=[],Rt=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,gt=n.get(R),bt=R.isWebGLMultipleRenderTargets===!0;if(bt)for(let Dt=0;Dt<w.length;Dt++)e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,gt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglFramebuffer);for(let Dt=0;Dt<w.length;Dt++){it.push(i.COLOR_ATTACHMENT0+Dt),R.depthBuffer&&it.push(Rt);const Gt=gt.__ignoreDepthValues!==void 0?gt.__ignoreDepthValues:!1;if(Gt===!1&&(R.depthBuffer&&(et|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&(et|=i.STENCIL_BUFFER_BIT)),bt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Dt]),Gt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[Rt]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[Rt])),bt){const rt=n.get(w[Dt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,rt,0)}i.blitFramebuffer(0,0,O,nt,0,0,O,nt,et,i.NEAREST),l&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,it)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),bt)for(let Dt=0;Dt<w.length;Dt++){e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.RENDERBUFFER,gt.__webglColorRenderbuffer[Dt]);const Gt=n.get(w[Dt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,gt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Dt,i.TEXTURE_2D,Gt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,gt.__webglMultisampledFramebuffer)}}function ct(R){return Math.min(s.maxSamples,R.samples)}function Z(R){const w=n.get(R);return a&&R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function At(R){const w=o.render.frame;d.get(R)!==w&&(d.set(R,w),R.update())}function ht(R,w){const O=R.colorSpace,nt=R.format,et=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||R.format===Po||O!==Rn&&O!==nn&&(ie.getTransfer(O)===he?a===!1?t.has("EXT_sRGB")===!0&&nt===un?(R.format=Po,R.minFilter=tn,R.generateMipmaps=!1):w=ql.sRGBToLinear(w):(nt!==un||et!==Vn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),w}this.allocateTextureUnit=C,this.resetTextureUnits=G,this.setTexture2D=B,this.setTexture2DArray=K,this.setTexture3D=H,this.setTextureCube=X,this.rebindTextures=Mt,this.setupRenderTarget=D,this.updateRenderTargetMipmap=ot,this.updateMultisampleRenderTarget=$,this.setupDepthRenderbuffer=vt,this.setupFrameBufferTexture=st,this.useMultisampledRTT=Z}function Ug(i,t,e){const n=e.isWebGL2;function s(r,o=nn){let a;const c=ie.getTransfer(o);if(r===Vn)return i.UNSIGNED_BYTE;if(r===Fl)return i.UNSIGNED_SHORT_4_4_4_4;if(r===zl)return i.UNSIGNED_SHORT_5_5_5_1;if(r===nu)return i.BYTE;if(r===iu)return i.SHORT;if(r===qo)return i.UNSIGNED_SHORT;if(r===Ol)return i.INT;if(r===zn)return i.UNSIGNED_INT;if(r===Bn)return i.FLOAT;if(r===ms)return n?i.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===su)return i.ALPHA;if(r===un)return i.RGBA;if(r===ru)return i.LUMINANCE;if(r===ou)return i.LUMINANCE_ALPHA;if(r===oi)return i.DEPTH_COMPONENT;if(r===Yi)return i.DEPTH_STENCIL;if(r===Po)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===au)return i.RED;if(r===Bl)return i.RED_INTEGER;if(r===cu)return i.RG;if(r===Hl)return i.RG_INTEGER;if(r===Gl)return i.RGBA_INTEGER;if(r===Pr||r===Cr||r===Lr||r===Dr)if(c===he)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===Pr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Cr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Lr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===Dr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===Pr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Cr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Lr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===Dr)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Ea||r===Ta||r===Aa||r===Ra)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===Ea)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Ta)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Aa)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Ra)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===Vl)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Pa||r===Ca)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Pa)return c===he?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Ca)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===La||r===Da||r===Ia||r===Ua||r===Na||r===Oa||r===Fa||r===za||r===Ba||r===Ha||r===Ga||r===Va||r===Wa||r===ka)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(r===La)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Da)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Ia)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Ua)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Na)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Oa)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===Fa)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===za)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===Ba)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Ha)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Ga)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===Va)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Wa)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===ka)return c===he?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Ir||r===Xa||r===Ya)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(r===Ir)return c===he?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Xa)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===Ya)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===lu||r===qa||r===Za||r===Ka)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(r===Ir)return a.COMPRESSED_RED_RGTC1_EXT;if(r===qa)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Za)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Ka)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===ri?n?i.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}class Ng extends en{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class at extends De{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Og={type:"move"};class no{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new at,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new at,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new v,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new v),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new at,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new v,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new v),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,n),p=this._getHandJoint(l,_);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,g=.005;l.inputState.pinching&&u>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Og)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new at;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Fg extends Ki{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,d=null,h=null,u=null,f=null,g=null;const _=e.getContextAttributes();let m=null,p=null;const M=[],x=[],y=new tt;let E=null;const b=new en;b.layers.enable(1),b.viewport=new de;const A=new en;A.layers.enable(2),A.viewport=new de;const L=[b,A],S=new Ng;S.layers.enable(1),S.layers.enable(2);let T=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let Q=M[Y];return Q===void 0&&(Q=new no,M[Y]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(Y){let Q=M[Y];return Q===void 0&&(Q=new no,M[Y]=Q),Q.getGripSpace()},this.getHand=function(Y){let Q=M[Y];return Q===void 0&&(Q=new no,M[Y]=Q),Q.getHandSpace()};function z(Y){const Q=x.indexOf(Y.inputSource);if(Q===-1)return;const mt=M[Q];mt!==void 0&&(mt.update(Y.inputSource,Y.frame,l||o),mt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function G(){s.removeEventListener("select",z),s.removeEventListener("selectstart",z),s.removeEventListener("selectend",z),s.removeEventListener("squeeze",z),s.removeEventListener("squeezestart",z),s.removeEventListener("squeezeend",z),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",C);for(let Y=0;Y<M.length;Y++){const Q=x[Y];Q!==null&&(x[Y]=null,M[Y].disconnect(Q))}T=null,I=null,t.setRenderTarget(m),f=null,u=null,h=null,s=null,p=null,lt.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(y.width,y.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",z),s.addEventListener("selectstart",z),s.addEventListener("selectend",z),s.addEventListener("squeeze",z),s.addEventListener("squeezestart",z),s.addEventListener("squeezeend",z),s.addEventListener("end",G),s.addEventListener("inputsourceschange",C),_.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(y),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const Q={antialias:s.renderState.layers===void 0?_.antialias:!0,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,Q),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),p=new di(f.framebufferWidth,f.framebufferHeight,{format:un,type:Vn,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil})}else{let Q=null,mt=null,wt=null;_.depth&&(wt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Q=_.stencil?Yi:oi,mt=_.stencil?ri:zn);const st={colorFormat:e.RGBA8,depthFormat:wt,scaleFactor:r};h=new XRWebGLBinding(s,e),u=h.createProjectionLayer(st),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),p=new di(u.textureWidth,u.textureHeight,{format:un,type:Vn,depthTexture:new rh(u.textureWidth,u.textureHeight,mt,void 0,void 0,void 0,void 0,void 0,void 0,Q),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0});const dt=t.properties.get(p);dt.__ignoreDepthValues=u.ignoreDepthValues}p.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),lt.setContext(s),lt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function C(Y){for(let Q=0;Q<Y.removed.length;Q++){const mt=Y.removed[Q],wt=x.indexOf(mt);wt>=0&&(x[wt]=null,M[wt].disconnect(mt))}for(let Q=0;Q<Y.added.length;Q++){const mt=Y.added[Q];let wt=x.indexOf(mt);if(wt===-1){for(let dt=0;dt<M.length;dt++)if(dt>=x.length){x.push(mt),wt=dt;break}else if(x[dt]===null){x[dt]=mt,wt=dt;break}if(wt===-1)break}const st=M[wt];st&&st.connect(mt)}}const N=new v,B=new v;function K(Y,Q,mt){N.setFromMatrixPosition(Q.matrixWorld),B.setFromMatrixPosition(mt.matrixWorld);const wt=N.distanceTo(B),st=Q.projectionMatrix.elements,dt=mt.projectionMatrix.elements,Tt=st[14]/(st[10]-1),vt=st[14]/(st[10]+1),Mt=(st[9]+1)/st[5],D=(st[9]-1)/st[5],ot=(st[8]-1)/st[0],$=(dt[8]+1)/dt[0],ct=Tt*ot,Z=Tt*$,At=wt/(-ot+$),ht=At*-ot;Q.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(ht),Y.translateZ(At),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert();const R=Tt+At,w=vt+At,O=ct-ht,nt=Z+(wt-ht),et=Mt*vt/w*R,it=D*vt/w*R;Y.projectionMatrix.makePerspective(O,nt,et,it,R,w),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}function H(Y,Q){Q===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(Q.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;S.near=A.near=b.near=Y.near,S.far=A.far=b.far=Y.far,(T!==S.near||I!==S.far)&&(s.updateRenderState({depthNear:S.near,depthFar:S.far}),T=S.near,I=S.far);const Q=Y.parent,mt=S.cameras;H(S,Q);for(let wt=0;wt<mt.length;wt++)H(mt[wt],Q);mt.length===2?K(S,b,A):S.projectionMatrix.copy(b.projectionMatrix),X(Y,S,Q)};function X(Y,Q,mt){mt===null?Y.matrix.copy(Q.matrixWorld):(Y.matrix.copy(mt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(Q.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(Q.projectionMatrix),Y.projectionMatrixInverse.copy(Q.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=gs*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return S},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(Y){c=Y,u!==null&&(u.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)};let J=null;function j(Y,Q){if(d=Q.getViewerPose(l||o),g=Q,d!==null){const mt=d.views;f!==null&&(t.setRenderTargetFramebuffer(p,f.framebuffer),t.setRenderTarget(p));let wt=!1;mt.length!==S.cameras.length&&(S.cameras.length=0,wt=!0);for(let st=0;st<mt.length;st++){const dt=mt[st];let Tt=null;if(f!==null)Tt=f.getViewport(dt);else{const Mt=h.getViewSubImage(u,dt);Tt=Mt.viewport,st===0&&(t.setRenderTargetTextures(p,Mt.colorTexture,u.ignoreDepthValues?void 0:Mt.depthStencilTexture),t.setRenderTarget(p))}let vt=L[st];vt===void 0&&(vt=new en,vt.layers.enable(st),vt.viewport=new de,L[st]=vt),vt.matrix.fromArray(dt.transform.matrix),vt.matrix.decompose(vt.position,vt.quaternion,vt.scale),vt.projectionMatrix.fromArray(dt.projectionMatrix),vt.projectionMatrixInverse.copy(vt.projectionMatrix).invert(),vt.viewport.set(Tt.x,Tt.y,Tt.width,Tt.height),st===0&&(S.matrix.copy(vt.matrix),S.matrix.decompose(S.position,S.quaternion,S.scale)),wt===!0&&S.cameras.push(vt)}}for(let mt=0;mt<M.length;mt++){const wt=x[mt],st=M[mt];wt!==null&&st!==void 0&&st.update(wt,Q,l||o)}J&&J(Y,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),g=null}const lt=new ih;lt.setAnimationLoop(j),this.setAnimationLoop=function(Y){J=Y},this.dispose=function(){}}}function zg(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,th(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,M,x,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),h(m,p)):p.isMeshPhongMaterial?(r(m,p),d(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),_(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?c(m,p,M,x):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Ye&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Ye&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const M=t.get(p).envMap;if(M&&(m.envMap.value=M,m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap){m.lightMap.value=p.lightMap;const x=i._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=p.lightMapIntensity*x,e(p.lightMap,m.lightMapTransform)}p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,M,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*M,m.scale.value=x*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function d(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function h(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),t.get(p).envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,M){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Ye&&m.clearcoatNormalScale.value.negate())),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function _(m,p){const M=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Bg(i,t,e,n){let s={},r={},o=[];const a=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(M,x){const y=x.program;n.uniformBlockBinding(M,y)}function l(M,x){let y=s[M.id];y===void 0&&(g(M),y=d(M),s[M.id]=y,M.addEventListener("dispose",m));const E=x.program;n.updateUBOMapping(M,E);const b=t.render.frame;r[M.id]!==b&&(u(M),r[M.id]=b)}function d(M){const x=h();M.__bindingPointIndex=x;const y=i.createBuffer(),E=M.__size,b=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,E,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,x,y),y}function h(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){const x=s[M.id],y=M.uniforms,E=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,x);for(let b=0,A=y.length;b<A;b++){const L=Array.isArray(y[b])?y[b]:[y[b]];for(let S=0,T=L.length;S<T;S++){const I=L[S];if(f(I,b,S,E)===!0){const z=I.__offset,G=Array.isArray(I.value)?I.value:[I.value];let C=0;for(let N=0;N<G.length;N++){const B=G[N],K=_(B);typeof B=="number"||typeof B=="boolean"?(I.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,z+C,I.__data)):B.isMatrix3?(I.__data[0]=B.elements[0],I.__data[1]=B.elements[1],I.__data[2]=B.elements[2],I.__data[3]=0,I.__data[4]=B.elements[3],I.__data[5]=B.elements[4],I.__data[6]=B.elements[5],I.__data[7]=0,I.__data[8]=B.elements[6],I.__data[9]=B.elements[7],I.__data[10]=B.elements[8],I.__data[11]=0):(B.toArray(I.__data,C),C+=K.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,z,I.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(M,x,y,E){const b=M.value,A=x+"_"+y;if(E[A]===void 0)return typeof b=="number"||typeof b=="boolean"?E[A]=b:E[A]=b.clone(),!0;{const L=E[A];if(typeof b=="number"||typeof b=="boolean"){if(L!==b)return E[A]=b,!0}else if(L.equals(b)===!1)return L.copy(b),!0}return!1}function g(M){const x=M.uniforms;let y=0;const E=16;for(let A=0,L=x.length;A<L;A++){const S=Array.isArray(x[A])?x[A]:[x[A]];for(let T=0,I=S.length;T<I;T++){const z=S[T],G=Array.isArray(z.value)?z.value:[z.value];for(let C=0,N=G.length;C<N;C++){const B=G[C],K=_(B),H=y%E;H!==0&&E-H<K.boundary&&(y+=E-H),z.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=y,y+=K.storage}}}const b=y%E;return b>0&&(y+=E-b),M.__size=y,M.__cache={},this}function _(M){const x={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(x.boundary=4,x.storage=4):M.isVector2?(x.boundary=8,x.storage=8):M.isVector3||M.isColor?(x.boundary=16,x.storage=12):M.isVector4?(x.boundary=16,x.storage=16):M.isMatrix3?(x.boundary=48,x.storage=48):M.isMatrix4?(x.boundary=64,x.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),x}function m(M){const x=M.target;x.removeEventListener("dispose",m);const y=o.indexOf(x.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[x.id]),delete s[x.id],delete r[x.id]}function p(){for(const M in s)i.deleteBuffer(s[M]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}class Hg{constructor(t={}){const{canvas:e=Uu(),context:n=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1}=t;this.isWebGLRenderer=!0;let u;n!==null?u=n.getContextAttributes().alpha:u=o;const f=new Uint32Array(4),g=new Int32Array(4);let _=null,m=null;const p=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ae,this._useLegacyLights=!1,this.toneMapping=Gn,this.toneMappingExposure=1;const x=this;let y=!1,E=0,b=0,A=null,L=-1,S=null;const T=new de,I=new de;let z=null;const G=new $t(0);let C=0,N=e.width,B=e.height,K=1,H=null,X=null;const J=new de(0,0,N,B),j=new de(0,0,N,B);let lt=!1;const Y=new Jo;let Q=!1,mt=!1,wt=null;const st=new re,dt=new tt,Tt=new v,vt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Mt(){return A===null?K:1}let D=n;function ot(P,F){for(let W=0;W<P.length;W++){const k=P[W],V=e.getContext(k,F);if(V!==null)return V}return null}try{const P={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Yo}`),e.addEventListener("webglcontextlost",ut,!1),e.addEventListener("webglcontextrestored",U,!1),e.addEventListener("webglcontextcreationerror",_t,!1),D===null){const F=["webgl2","webgl","experimental-webgl"];if(x.isWebGL1Renderer===!0&&F.shift(),D=ot(F,P),D===null)throw ot(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&D instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),D.getShaderPrecisionFormat===void 0&&(D.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(P){throw console.error("THREE.WebGLRenderer: "+P.message),P}let $,ct,Z,At,ht,R,w,O,nt,et,it,Rt,gt,bt,Dt,Gt,rt,Jt,Kt,zt,Ct,Et,Wt,Qt;function pe(){$=new Km(D),ct=new Wm(D,$,t),$.init(ct),Et=new Ug(D,$,ct),Z=new Dg(D,$,ct),At=new jm(D),ht=new xg,R=new Ig(D,$,Z,ht,ct,Et,At),w=new Xm(x),O=new Zm(x),nt=new of(D,ct),Wt=new Gm(D,$,nt,ct),et=new $m(D,nt,At,Wt),it=new n0(D,et,nt,At),Kt=new e0(D,ct,R),Gt=new km(ht),Rt=new _g(x,w,O,$,ct,Wt,Gt),gt=new zg(x,ht),bt=new Mg,Dt=new Tg($,ct),Jt=new Hm(x,w,O,Z,it,u,c),rt=new Lg(x,it,ct),Qt=new Bg(D,At,ct,Z),zt=new Vm(D,$,At,ct),Ct=new Jm(D,$,At,ct),At.programs=Rt.programs,x.capabilities=ct,x.extensions=$,x.properties=ht,x.renderLists=bt,x.shadowMap=rt,x.state=Z,x.info=At}pe();const Yt=new Fg(x,D);this.xr=Yt,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){const P=$.get("WEBGL_lose_context");P&&P.loseContext()},this.forceContextRestore=function(){const P=$.get("WEBGL_lose_context");P&&P.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(P){P!==void 0&&(K=P,this.setSize(N,B,!1))},this.getSize=function(P){return P.set(N,B)},this.setSize=function(P,F,W=!0){if(Yt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}N=P,B=F,e.width=Math.floor(P*K),e.height=Math.floor(F*K),W===!0&&(e.style.width=P+"px",e.style.height=F+"px"),this.setViewport(0,0,P,F)},this.getDrawingBufferSize=function(P){return P.set(N*K,B*K).floor()},this.setDrawingBufferSize=function(P,F,W){N=P,B=F,K=W,e.width=Math.floor(P*W),e.height=Math.floor(F*W),this.setViewport(0,0,P,F)},this.getCurrentViewport=function(P){return P.copy(T)},this.getViewport=function(P){return P.copy(J)},this.setViewport=function(P,F,W,k){P.isVector4?J.set(P.x,P.y,P.z,P.w):J.set(P,F,W,k),Z.viewport(T.copy(J).multiplyScalar(K).floor())},this.getScissor=function(P){return P.copy(j)},this.setScissor=function(P,F,W,k){P.isVector4?j.set(P.x,P.y,P.z,P.w):j.set(P,F,W,k),Z.scissor(I.copy(j).multiplyScalar(K).floor())},this.getScissorTest=function(){return lt},this.setScissorTest=function(P){Z.setScissorTest(lt=P)},this.setOpaqueSort=function(P){H=P},this.setTransparentSort=function(P){X=P},this.getClearColor=function(P){return P.copy(Jt.getClearColor())},this.setClearColor=function(){Jt.setClearColor.apply(Jt,arguments)},this.getClearAlpha=function(){return Jt.getClearAlpha()},this.setClearAlpha=function(){Jt.setClearAlpha.apply(Jt,arguments)},this.clear=function(P=!0,F=!0,W=!0){let k=0;if(P){let V=!1;if(A!==null){const St=A.texture.format;V=St===Gl||St===Hl||St===Bl}if(V){const St=A.texture.type,Pt=St===Vn||St===zn||St===qo||St===ri||St===Fl||St===zl,Ut=Jt.getClearColor(),Ft=Jt.getClearAlpha(),Xt=Ut.r,Ht=Ut.g,Vt=Ut.b;Pt?(f[0]=Xt,f[1]=Ht,f[2]=Vt,f[3]=Ft,D.clearBufferuiv(D.COLOR,0,f)):(g[0]=Xt,g[1]=Ht,g[2]=Vt,g[3]=Ft,D.clearBufferiv(D.COLOR,0,g))}else k|=D.COLOR_BUFFER_BIT}F&&(k|=D.DEPTH_BUFFER_BIT),W&&(k|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(k)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ut,!1),e.removeEventListener("webglcontextrestored",U,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),bt.dispose(),Dt.dispose(),ht.dispose(),w.dispose(),O.dispose(),it.dispose(),Wt.dispose(),Qt.dispose(),Rt.dispose(),Yt.dispose(),Yt.removeEventListener("sessionstart",He),Yt.removeEventListener("sessionend",ce),wt&&(wt.dispose(),wt=null),Ge.stop()};function ut(P){P.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function U(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;const P=At.autoReset,F=rt.enabled,W=rt.autoUpdate,k=rt.needsUpdate,V=rt.type;pe(),At.autoReset=P,rt.enabled=F,rt.autoUpdate=W,rt.needsUpdate=k,rt.type=V}function _t(P){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",P.statusMessage)}function xt(P){const F=P.target;F.removeEventListener("dispose",xt),Nt(F)}function Nt(P){It(P),ht.remove(P)}function It(P){const F=ht.get(P).programs;F!==void 0&&(F.forEach(function(W){Rt.releaseProgram(W)}),P.isShaderMaterial&&Rt.releaseShaderCache(P))}this.renderBufferDirect=function(P,F,W,k,V,St){F===null&&(F=vt);const Pt=V.isMesh&&V.matrixWorld.determinant()<0,Ut=zh(P,F,W,k,V);Z.setMaterial(k,Pt);let Ft=W.index,Xt=1;if(k.wireframe===!0){if(Ft=et.getWireframeAttribute(W),Ft===void 0)return;Xt=2}const Ht=W.drawRange,Vt=W.attributes.position;let ge=Ht.start*Xt,Ke=(Ht.start+Ht.count)*Xt;St!==null&&(ge=Math.max(ge,St.start*Xt),Ke=Math.min(Ke,(St.start+St.count)*Xt)),Ft!==null?(ge=Math.max(ge,0),Ke=Math.min(Ke,Ft.count)):Vt!=null&&(ge=Math.max(ge,0),Ke=Math.min(Ke,Vt.count));const Ee=Ke-ge;if(Ee<0||Ee===1/0)return;Wt.setup(V,k,Ut,W,Ft);let Mn,ue=zt;if(Ft!==null&&(Mn=nt.get(Ft),ue=Ct,ue.setIndex(Mn)),V.isMesh)k.wireframe===!0?(Z.setLineWidth(k.wireframeLinewidth*Mt()),ue.setMode(D.LINES)):ue.setMode(D.TRIANGLES);else if(V.isLine){let qt=k.linewidth;qt===void 0&&(qt=1),Z.setLineWidth(qt*Mt()),V.isLineSegments?ue.setMode(D.LINES):V.isLineLoop?ue.setMode(D.LINE_LOOP):ue.setMode(D.LINE_STRIP)}else V.isPoints?ue.setMode(D.POINTS):V.isSprite&&ue.setMode(D.TRIANGLES);if(V.isBatchedMesh)ue.renderMultiDraw(V._multiDrawStarts,V._multiDrawCounts,V._multiDrawCount);else if(V.isInstancedMesh)ue.renderInstances(ge,Ee,V.count);else if(W.isInstancedBufferGeometry){const qt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,wr=Math.min(W.instanceCount,qt);ue.renderInstances(ge,Ee,wr)}else ue.render(ge,Ee)};function oe(P,F,W){P.transparent===!0&&P.side===xe&&P.forceSinglePass===!1?(P.side=Ye,P.needsUpdate=!0,ws(P,F,W),P.side=kn,P.needsUpdate=!0,ws(P,F,W),P.side=xe):ws(P,F,W)}this.compile=function(P,F,W=null){W===null&&(W=P),m=Dt.get(W),m.init(),M.push(m),W.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),P!==W&&P.traverseVisible(function(V){V.isLight&&V.layers.test(F.layers)&&(m.pushLight(V),V.castShadow&&m.pushShadow(V))}),m.setupLights(x._useLegacyLights);const k=new Set;return P.traverse(function(V){const St=V.material;if(St)if(Array.isArray(St))for(let Pt=0;Pt<St.length;Pt++){const Ut=St[Pt];oe(Ut,W,V),k.add(Ut)}else oe(St,W,V),k.add(St)}),M.pop(),m=null,k},this.compileAsync=function(P,F,W=null){const k=this.compile(P,F,W);return new Promise(V=>{function St(){if(k.forEach(function(Pt){ht.get(Pt).currentProgram.isReady()&&k.delete(Pt)}),k.size===0){V(P);return}setTimeout(St,10)}$.get("KHR_parallel_shader_compile")!==null?St():setTimeout(St,10)})};let ae=null;function we(P){ae&&ae(P)}function He(){Ge.stop()}function ce(){Ge.start()}const Ge=new ih;Ge.setAnimationLoop(we),typeof self<"u"&&Ge.setContext(self),this.setAnimationLoop=function(P){ae=P,Yt.setAnimationLoop(P),P===null?Ge.stop():Ge.start()},Yt.addEventListener("sessionstart",He),Yt.addEventListener("sessionend",ce),this.render=function(P,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),Yt.enabled===!0&&Yt.isPresenting===!0&&(Yt.cameraAutoUpdate===!0&&Yt.updateCamera(F),F=Yt.getCamera()),P.isScene===!0&&P.onBeforeRender(x,P,F,A),m=Dt.get(P,M.length),m.init(),M.push(m),st.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Y.setFromProjectionMatrix(st),mt=this.localClippingEnabled,Q=Gt.init(this.clippingPlanes,mt),_=bt.get(P,p.length),_.init(),p.push(_),mn(P,F,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(H,X),this.info.render.frame++,Q===!0&&Gt.beginShadows();const W=m.state.shadowsArray;if(rt.render(W,P,F),Q===!0&&Gt.endShadows(),this.info.autoReset===!0&&this.info.reset(),Jt.render(_,P),m.setupLights(x._useLegacyLights),F.isArrayCamera){const k=F.cameras;for(let V=0,St=k.length;V<St;V++){const Pt=k[V];da(_,P,Pt,Pt.viewport)}}else da(_,P,F);A!==null&&(R.updateMultisampleRenderTarget(A),R.updateRenderTargetMipmap(A)),P.isScene===!0&&P.onAfterRender(x,P,F),Wt.resetDefaultState(),L=-1,S=null,M.pop(),M.length>0?m=M[M.length-1]:m=null,p.pop(),p.length>0?_=p[p.length-1]:_=null};function mn(P,F,W,k){if(P.visible===!1)return;if(P.layers.test(F.layers)){if(P.isGroup)W=P.renderOrder;else if(P.isLOD)P.autoUpdate===!0&&P.update(F);else if(P.isLight)m.pushLight(P),P.castShadow&&m.pushShadow(P);else if(P.isSprite){if(!P.frustumCulled||Y.intersectsSprite(P)){k&&Tt.setFromMatrixPosition(P.matrixWorld).applyMatrix4(st);const Pt=it.update(P),Ut=P.material;Ut.visible&&_.push(P,Pt,Ut,W,Tt.z,null)}}else if((P.isMesh||P.isLine||P.isPoints)&&(!P.frustumCulled||Y.intersectsObject(P))){const Pt=it.update(P),Ut=P.material;if(k&&(P.boundingSphere!==void 0?(P.boundingSphere===null&&P.computeBoundingSphere(),Tt.copy(P.boundingSphere.center)):(Pt.boundingSphere===null&&Pt.computeBoundingSphere(),Tt.copy(Pt.boundingSphere.center)),Tt.applyMatrix4(P.matrixWorld).applyMatrix4(st)),Array.isArray(Ut)){const Ft=Pt.groups;for(let Xt=0,Ht=Ft.length;Xt<Ht;Xt++){const Vt=Ft[Xt],ge=Ut[Vt.materialIndex];ge&&ge.visible&&_.push(P,Pt,ge,W,Tt.z,Vt)}}else Ut.visible&&_.push(P,Pt,Ut,W,Tt.z,null)}}const St=P.children;for(let Pt=0,Ut=St.length;Pt<Ut;Pt++)mn(St[Pt],F,W,k)}function da(P,F,W,k){const V=P.opaque,St=P.transmissive,Pt=P.transparent;m.setupLightsView(W),Q===!0&&Gt.setGlobalState(x.clippingPlanes,W),St.length>0&&Fh(V,St,F,W),k&&Z.viewport(T.copy(k)),V.length>0&&bs(V,F,W),St.length>0&&bs(St,F,W),Pt.length>0&&bs(Pt,F,W),Z.buffers.depth.setTest(!0),Z.buffers.depth.setMask(!0),Z.buffers.color.setMask(!0),Z.setPolygonOffset(!1)}function Fh(P,F,W,k){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;const St=ct.isWebGL2;wt===null&&(wt=new di(1,1,{generateMipmaps:!0,type:$.has("EXT_color_buffer_half_float")?ms:Vn,minFilter:ps,samples:St?4:0})),x.getDrawingBufferSize(dt),St?wt.setSize(dt.x,dt.y):wt.setSize(ar(dt.x),ar(dt.y));const Pt=x.getRenderTarget();x.setRenderTarget(wt),x.getClearColor(G),C=x.getClearAlpha(),C<1&&x.setClearColor(16777215,.5),x.clear();const Ut=x.toneMapping;x.toneMapping=Gn,bs(P,W,k),R.updateMultisampleRenderTarget(wt),R.updateRenderTargetMipmap(wt);let Ft=!1;for(let Xt=0,Ht=F.length;Xt<Ht;Xt++){const Vt=F[Xt],ge=Vt.object,Ke=Vt.geometry,Ee=Vt.material,Mn=Vt.group;if(Ee.side===xe&&ge.layers.test(k.layers)){const ue=Ee.side;Ee.side=Ye,Ee.needsUpdate=!0,ua(ge,W,k,Ke,Ee,Mn),Ee.side=ue,Ee.needsUpdate=!0,Ft=!0}}Ft===!0&&(R.updateMultisampleRenderTarget(wt),R.updateRenderTargetMipmap(wt)),x.setRenderTarget(Pt),x.setClearColor(G,C),x.toneMapping=Ut}function bs(P,F,W){const k=F.isScene===!0?F.overrideMaterial:null;for(let V=0,St=P.length;V<St;V++){const Pt=P[V],Ut=Pt.object,Ft=Pt.geometry,Xt=k===null?Pt.material:k,Ht=Pt.group;Ut.layers.test(W.layers)&&ua(Ut,F,W,Ft,Xt,Ht)}}function ua(P,F,W,k,V,St){P.onBeforeRender(x,F,W,k,V,St),P.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,P.matrixWorld),P.normalMatrix.getNormalMatrix(P.modelViewMatrix),V.onBeforeRender(x,F,W,k,P,St),V.transparent===!0&&V.side===xe&&V.forceSinglePass===!1?(V.side=Ye,V.needsUpdate=!0,x.renderBufferDirect(W,F,k,V,P,St),V.side=kn,V.needsUpdate=!0,x.renderBufferDirect(W,F,k,V,P,St),V.side=xe):x.renderBufferDirect(W,F,k,V,P,St),P.onAfterRender(x,F,W,k,V,St)}function ws(P,F,W){F.isScene!==!0&&(F=vt);const k=ht.get(P),V=m.state.lights,St=m.state.shadowsArray,Pt=V.state.version,Ut=Rt.getParameters(P,V.state,St,F,W),Ft=Rt.getProgramCacheKey(Ut);let Xt=k.programs;k.environment=P.isMeshStandardMaterial?F.environment:null,k.fog=F.fog,k.envMap=(P.isMeshStandardMaterial?O:w).get(P.envMap||k.environment),Xt===void 0&&(P.addEventListener("dispose",xt),Xt=new Map,k.programs=Xt);let Ht=Xt.get(Ft);if(Ht!==void 0){if(k.currentProgram===Ht&&k.lightsStateVersion===Pt)return pa(P,Ut),Ht}else Ut.uniforms=Rt.getUniforms(P),P.onBuild(W,Ut,x),P.onBeforeCompile(Ut,x),Ht=Rt.acquireProgram(Ut,Ft),Xt.set(Ft,Ht),k.uniforms=Ut.uniforms;const Vt=k.uniforms;return(!P.isShaderMaterial&&!P.isRawShaderMaterial||P.clipping===!0)&&(Vt.clippingPlanes=Gt.uniform),pa(P,Ut),k.needsLights=Hh(P),k.lightsStateVersion=Pt,k.needsLights&&(Vt.ambientLightColor.value=V.state.ambient,Vt.lightProbe.value=V.state.probe,Vt.directionalLights.value=V.state.directional,Vt.directionalLightShadows.value=V.state.directionalShadow,Vt.spotLights.value=V.state.spot,Vt.spotLightShadows.value=V.state.spotShadow,Vt.rectAreaLights.value=V.state.rectArea,Vt.ltc_1.value=V.state.rectAreaLTC1,Vt.ltc_2.value=V.state.rectAreaLTC2,Vt.pointLights.value=V.state.point,Vt.pointLightShadows.value=V.state.pointShadow,Vt.hemisphereLights.value=V.state.hemi,Vt.directionalShadowMap.value=V.state.directionalShadowMap,Vt.directionalShadowMatrix.value=V.state.directionalShadowMatrix,Vt.spotShadowMap.value=V.state.spotShadowMap,Vt.spotLightMatrix.value=V.state.spotLightMatrix,Vt.spotLightMap.value=V.state.spotLightMap,Vt.pointShadowMap.value=V.state.pointShadowMap,Vt.pointShadowMatrix.value=V.state.pointShadowMatrix),k.currentProgram=Ht,k.uniformsList=null,Ht}function fa(P){if(P.uniformsList===null){const F=P.currentProgram.getUniforms();P.uniformsList=Qs.seqWithValue(F.seq,P.uniforms)}return P.uniformsList}function pa(P,F){const W=ht.get(P);W.outputColorSpace=F.outputColorSpace,W.batching=F.batching,W.instancing=F.instancing,W.instancingColor=F.instancingColor,W.skinning=F.skinning,W.morphTargets=F.morphTargets,W.morphNormals=F.morphNormals,W.morphColors=F.morphColors,W.morphTargetsCount=F.morphTargetsCount,W.numClippingPlanes=F.numClippingPlanes,W.numIntersection=F.numClipIntersection,W.vertexAlphas=F.vertexAlphas,W.vertexTangents=F.vertexTangents,W.toneMapping=F.toneMapping}function zh(P,F,W,k,V){F.isScene!==!0&&(F=vt),R.resetTextureUnits();const St=F.fog,Pt=k.isMeshStandardMaterial?F.environment:null,Ut=A===null?x.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Rn,Ft=(k.isMeshStandardMaterial?O:w).get(k.envMap||Pt),Xt=k.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Ht=!!W.attributes.tangent&&(!!k.normalMap||k.anisotropy>0),Vt=!!W.morphAttributes.position,ge=!!W.morphAttributes.normal,Ke=!!W.morphAttributes.color;let Ee=Gn;k.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ee=x.toneMapping);const Mn=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ue=Mn!==void 0?Mn.length:0,qt=ht.get(k),wr=m.state.lights;if(Q===!0&&(mt===!0||P!==S)){const je=P===S&&k.id===L;Gt.setState(k,P,je)}let me=!1;k.version===qt.__version?(qt.needsLights&&qt.lightsStateVersion!==wr.state.version||qt.outputColorSpace!==Ut||V.isBatchedMesh&&qt.batching===!1||!V.isBatchedMesh&&qt.batching===!0||V.isInstancedMesh&&qt.instancing===!1||!V.isInstancedMesh&&qt.instancing===!0||V.isSkinnedMesh&&qt.skinning===!1||!V.isSkinnedMesh&&qt.skinning===!0||V.isInstancedMesh&&qt.instancingColor===!0&&V.instanceColor===null||V.isInstancedMesh&&qt.instancingColor===!1&&V.instanceColor!==null||qt.envMap!==Ft||k.fog===!0&&qt.fog!==St||qt.numClippingPlanes!==void 0&&(qt.numClippingPlanes!==Gt.numPlanes||qt.numIntersection!==Gt.numIntersection)||qt.vertexAlphas!==Xt||qt.vertexTangents!==Ht||qt.morphTargets!==Vt||qt.morphNormals!==ge||qt.morphColors!==Ke||qt.toneMapping!==Ee||ct.isWebGL2===!0&&qt.morphTargetsCount!==ue)&&(me=!0):(me=!0,qt.__version=k.version);let qn=qt.currentProgram;me===!0&&(qn=ws(k,F,V));let ma=!1,Qi=!1,Er=!1;const Ue=qn.getUniforms(),Zn=qt.uniforms;if(Z.useProgram(qn.program)&&(ma=!0,Qi=!0,Er=!0),k.id!==L&&(L=k.id,Qi=!0),ma||S!==P){Ue.setValue(D,"projectionMatrix",P.projectionMatrix),Ue.setValue(D,"viewMatrix",P.matrixWorldInverse);const je=Ue.map.cameraPosition;je!==void 0&&je.setValue(D,Tt.setFromMatrixPosition(P.matrixWorld)),ct.logarithmicDepthBuffer&&Ue.setValue(D,"logDepthBufFC",2/(Math.log(P.far+1)/Math.LN2)),(k.isMeshPhongMaterial||k.isMeshToonMaterial||k.isMeshLambertMaterial||k.isMeshBasicMaterial||k.isMeshStandardMaterial||k.isShaderMaterial)&&Ue.setValue(D,"isOrthographic",P.isOrthographicCamera===!0),S!==P&&(S=P,Qi=!0,Er=!0)}if(V.isSkinnedMesh){Ue.setOptional(D,V,"bindMatrix"),Ue.setOptional(D,V,"bindMatrixInverse");const je=V.skeleton;je&&(ct.floatVertexTextures?(je.boneTexture===null&&je.computeBoneTexture(),Ue.setValue(D,"boneTexture",je.boneTexture,R)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}V.isBatchedMesh&&(Ue.setOptional(D,V,"batchingTexture"),Ue.setValue(D,"batchingTexture",V._matricesTexture,R));const Tr=W.morphAttributes;if((Tr.position!==void 0||Tr.normal!==void 0||Tr.color!==void 0&&ct.isWebGL2===!0)&&Kt.update(V,W,qn),(Qi||qt.receiveShadow!==V.receiveShadow)&&(qt.receiveShadow=V.receiveShadow,Ue.setValue(D,"receiveShadow",V.receiveShadow)),k.isMeshGouraudMaterial&&k.envMap!==null&&(Zn.envMap.value=Ft,Zn.flipEnvMap.value=Ft.isCubeTexture&&Ft.isRenderTargetTexture===!1?-1:1),Qi&&(Ue.setValue(D,"toneMappingExposure",x.toneMappingExposure),qt.needsLights&&Bh(Zn,Er),St&&k.fog===!0&&gt.refreshFogUniforms(Zn,St),gt.refreshMaterialUniforms(Zn,k,K,B,wt),Qs.upload(D,fa(qt),Zn,R)),k.isShaderMaterial&&k.uniformsNeedUpdate===!0&&(Qs.upload(D,fa(qt),Zn,R),k.uniformsNeedUpdate=!1),k.isSpriteMaterial&&Ue.setValue(D,"center",V.center),Ue.setValue(D,"modelViewMatrix",V.modelViewMatrix),Ue.setValue(D,"normalMatrix",V.normalMatrix),Ue.setValue(D,"modelMatrix",V.matrixWorld),k.isShaderMaterial||k.isRawShaderMaterial){const je=k.uniformsGroups;for(let Ar=0,Gh=je.length;Ar<Gh;Ar++)if(ct.isWebGL2){const ga=je[Ar];Qt.update(ga,qn),Qt.bind(ga,qn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return qn}function Bh(P,F){P.ambientLightColor.needsUpdate=F,P.lightProbe.needsUpdate=F,P.directionalLights.needsUpdate=F,P.directionalLightShadows.needsUpdate=F,P.pointLights.needsUpdate=F,P.pointLightShadows.needsUpdate=F,P.spotLights.needsUpdate=F,P.spotLightShadows.needsUpdate=F,P.rectAreaLights.needsUpdate=F,P.hemisphereLights.needsUpdate=F}function Hh(P){return P.isMeshLambertMaterial||P.isMeshToonMaterial||P.isMeshPhongMaterial||P.isMeshStandardMaterial||P.isShadowMaterial||P.isShaderMaterial&&P.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return A},this.setRenderTargetTextures=function(P,F,W){ht.get(P.texture).__webglTexture=F,ht.get(P.depthTexture).__webglTexture=W;const k=ht.get(P);k.__hasExternalTextures=!0,k.__hasExternalTextures&&(k.__autoAllocateDepthBuffer=W===void 0,k.__autoAllocateDepthBuffer||$.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),k.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(P,F){const W=ht.get(P);W.__webglFramebuffer=F,W.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(P,F=0,W=0){A=P,E=F,b=W;let k=!0,V=null,St=!1,Pt=!1;if(P){const Ft=ht.get(P);Ft.__useDefaultFramebuffer!==void 0?(Z.bindFramebuffer(D.FRAMEBUFFER,null),k=!1):Ft.__webglFramebuffer===void 0?R.setupRenderTarget(P):Ft.__hasExternalTextures&&R.rebindTextures(P,ht.get(P.texture).__webglTexture,ht.get(P.depthTexture).__webglTexture);const Xt=P.texture;(Xt.isData3DTexture||Xt.isDataArrayTexture||Xt.isCompressedArrayTexture)&&(Pt=!0);const Ht=ht.get(P).__webglFramebuffer;P.isWebGLCubeRenderTarget?(Array.isArray(Ht[F])?V=Ht[F][W]:V=Ht[F],St=!0):ct.isWebGL2&&P.samples>0&&R.useMultisampledRTT(P)===!1?V=ht.get(P).__webglMultisampledFramebuffer:Array.isArray(Ht)?V=Ht[W]:V=Ht,T.copy(P.viewport),I.copy(P.scissor),z=P.scissorTest}else T.copy(J).multiplyScalar(K).floor(),I.copy(j).multiplyScalar(K).floor(),z=lt;if(Z.bindFramebuffer(D.FRAMEBUFFER,V)&&ct.drawBuffers&&k&&Z.drawBuffers(P,V),Z.viewport(T),Z.scissor(I),Z.setScissorTest(z),St){const Ft=ht.get(P.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+F,Ft.__webglTexture,W)}else if(Pt){const Ft=ht.get(P.texture),Xt=F||0;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ft.__webglTexture,W||0,Xt)}L=-1},this.readRenderTargetPixels=function(P,F,W,k,V,St,Pt){if(!(P&&P.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=ht.get(P).__webglFramebuffer;if(P.isWebGLCubeRenderTarget&&Pt!==void 0&&(Ut=Ut[Pt]),Ut){Z.bindFramebuffer(D.FRAMEBUFFER,Ut);try{const Ft=P.texture,Xt=Ft.format,Ht=Ft.type;if(Xt!==un&&Et.convert(Xt)!==D.getParameter(D.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Vt=Ht===ms&&($.has("EXT_color_buffer_half_float")||ct.isWebGL2&&$.has("EXT_color_buffer_float"));if(Ht!==Vn&&Et.convert(Ht)!==D.getParameter(D.IMPLEMENTATION_COLOR_READ_TYPE)&&!(Ht===Bn&&(ct.isWebGL2||$.has("OES_texture_float")||$.has("WEBGL_color_buffer_float")))&&!Vt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=P.width-k&&W>=0&&W<=P.height-V&&D.readPixels(F,W,k,V,Et.convert(Xt),Et.convert(Ht),St)}finally{const Ft=A!==null?ht.get(A).__webglFramebuffer:null;Z.bindFramebuffer(D.FRAMEBUFFER,Ft)}}},this.copyFramebufferToTexture=function(P,F,W=0){const k=Math.pow(2,-W),V=Math.floor(F.image.width*k),St=Math.floor(F.image.height*k);R.setTexture2D(F,0),D.copyTexSubImage2D(D.TEXTURE_2D,W,0,0,P.x,P.y,V,St),Z.unbindTexture()},this.copyTextureToTexture=function(P,F,W,k=0){const V=F.image.width,St=F.image.height,Pt=Et.convert(W.format),Ut=Et.convert(W.type);R.setTexture2D(W,0),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,W.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,W.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,W.unpackAlignment),F.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,k,P.x,P.y,V,St,Pt,Ut,F.image.data):F.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,k,P.x,P.y,F.mipmaps[0].width,F.mipmaps[0].height,Pt,F.mipmaps[0].data):D.texSubImage2D(D.TEXTURE_2D,k,P.x,P.y,Pt,Ut,F.image),k===0&&W.generateMipmaps&&D.generateMipmap(D.TEXTURE_2D),Z.unbindTexture()},this.copyTextureToTexture3D=function(P,F,W,k,V=0){if(x.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const St=P.max.x-P.min.x+1,Pt=P.max.y-P.min.y+1,Ut=P.max.z-P.min.z+1,Ft=Et.convert(k.format),Xt=Et.convert(k.type);let Ht;if(k.isData3DTexture)R.setTexture3D(k,0),Ht=D.TEXTURE_3D;else if(k.isDataArrayTexture||k.isCompressedArrayTexture)R.setTexture2DArray(k,0),Ht=D.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,k.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,k.unpackAlignment);const Vt=D.getParameter(D.UNPACK_ROW_LENGTH),ge=D.getParameter(D.UNPACK_IMAGE_HEIGHT),Ke=D.getParameter(D.UNPACK_SKIP_PIXELS),Ee=D.getParameter(D.UNPACK_SKIP_ROWS),Mn=D.getParameter(D.UNPACK_SKIP_IMAGES),ue=W.isCompressedTexture?W.mipmaps[V]:W.image;D.pixelStorei(D.UNPACK_ROW_LENGTH,ue.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ue.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,P.min.x),D.pixelStorei(D.UNPACK_SKIP_ROWS,P.min.y),D.pixelStorei(D.UNPACK_SKIP_IMAGES,P.min.z),W.isDataTexture||W.isData3DTexture?D.texSubImage3D(Ht,V,F.x,F.y,F.z,St,Pt,Ut,Ft,Xt,ue.data):W.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),D.compressedTexSubImage3D(Ht,V,F.x,F.y,F.z,St,Pt,Ut,Ft,ue.data)):D.texSubImage3D(Ht,V,F.x,F.y,F.z,St,Pt,Ut,Ft,Xt,ue),D.pixelStorei(D.UNPACK_ROW_LENGTH,Vt),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,ge),D.pixelStorei(D.UNPACK_SKIP_PIXELS,Ke),D.pixelStorei(D.UNPACK_SKIP_ROWS,Ee),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Mn),V===0&&k.generateMipmaps&&D.generateMipmap(Ht),Z.unbindTexture()},this.initTexture=function(P){P.isCubeTexture?R.setTextureCube(P,0):P.isData3DTexture?R.setTexture3D(P,0):P.isDataArrayTexture||P.isCompressedArrayTexture?R.setTexture2DArray(P,0):R.setTexture2D(P,0),Z.unbindTexture()},this.resetState=function(){E=0,b=0,A=null,Z.reset(),Wt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return An}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===Zo?"display-p3":"srgb",e.unpackColorSpace=ie.workingColorSpace===_r?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ae?ai:Wl}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===ai?Ae:Rn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class Gg extends Hg{}Gg.prototype.isWebGL1Renderer=!0;class bM extends De{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class zc extends fn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ui=new re,Bc=new re,qs=[],Hc=new Pn,Vg=new re,rs=new pt,os=new ys;class Qo extends pt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new zc(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Vg)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Pn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ui),Hc.copy(t.boundingBox).applyMatrix4(Ui),this.boundingBox.union(Hc)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ys),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ui),os.copy(t.boundingSphere).applyMatrix4(Ui),this.boundingSphere.union(os)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){const n=this.matrixWorld,s=this.count;if(rs.geometry=this.geometry,rs.material=this.material,rs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),os.copy(this.boundingSphere),os.applyMatrix4(n),t.ray.intersectsSphere(os)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ui),Bc.multiplyMatrices(n,Ui),rs.matrixWorld=Bc,rs.raycast(t,qs);for(let o=0,a=qs.length;o<a;o++){const c=qs[o];c.instanceId=r,c.object=this,e.push(c)}qs.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new zc(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class wM extends Le{constructor(t,e,n,s,r,o,a,c,l,d,h,u){super(null,o,a,c,l,d,s,r,h,u),this.isCompressedTexture=!0,this.image={width:e,height:n},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}}class Wg extends Le{constructor(t,e,n,s,r,o,a,c,l){super(t,e,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class vn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);const d=n[s],u=n[s+1]-d,f=(o-d)/u;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new tt:new v);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new v,s=[],r=[],o=[],a=new v,c=new re;for(let f=0;f<=t;f++){const g=f/t;s[f]=this.getTangentAt(g,new v)}r[0]=new v,o[0]=new v;let l=Number.MAX_VALUE;const d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=l&&(l=d,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),u<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();const g=Math.acos(Me(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(a,g))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos(Me(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],f*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class ta extends vn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e){const n=e||new tt,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*d-f*h+this.aX,l=u*h+f*d+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class kg extends ta{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function ea(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,d,h){let u=(o-r)/l-(a-r)/(l+d)+(a-o)/d,f=(a-o)/d-(c-o)/(d+h)+(c-a)/h;u*=d,f*=d,s(o,a,u,f)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const Zs=new v,io=new ea,so=new ea,ro=new ea;class Xg extends vn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new v){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,d;this.closed||a>0?l=s[(a-1)%r]:(Zs.subVectors(s[0],s[1]).add(s[0]),l=Zs);const h=s[a%r],u=s[(a+1)%r];if(this.closed||a+2<r?d=s[(a+2)%r]:(Zs.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Zs),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f);_<1e-4&&(_=1),g<1e-4&&(g=_),m<1e-4&&(m=_),io.initNonuniformCatmullRom(l.x,h.x,u.x,d.x,g,_,m),so.initNonuniformCatmullRom(l.y,h.y,u.y,d.y,g,_,m),ro.initNonuniformCatmullRom(l.z,h.z,u.z,d.z,g,_,m)}else this.curveType==="catmullrom"&&(io.initCatmullRom(l.x,h.x,u.x,d.x,this.tension),so.initCatmullRom(l.y,h.y,u.y,d.y,this.tension),ro.initCatmullRom(l.z,h.z,u.z,d.z,this.tension));return n.set(io.calc(c),so.calc(c),ro.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new v().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Gc(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function Yg(i,t){const e=1-i;return e*e*t}function qg(i,t){return 2*(1-i)*i*t}function Zg(i,t){return i*i*t}function ds(i,t,e,n){return Yg(i,t)+qg(i,e)+Zg(i,n)}function Kg(i,t){const e=1-i;return e*e*e*t}function $g(i,t){const e=1-i;return 3*e*e*i*t}function Jg(i,t){return 3*(1-i)*i*i*t}function jg(i,t){return i*i*i*t}function us(i,t,e,n,s){return Kg(i,t)+$g(i,e)+Jg(i,n)+jg(i,s)}class dh extends vn{constructor(t=new tt,e=new tt,n=new tt,s=new tt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new tt){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(us(t,s.x,r.x,o.x,a.x),us(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Qg extends vn{constructor(t=new v,e=new v,n=new v,s=new v){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new v){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(us(t,s.x,r.x,o.x,a.x),us(t,s.y,r.y,o.y,a.y),us(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class uh extends vn{constructor(t=new tt,e=new tt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new tt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new tt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class t_ extends vn{constructor(t=new v,e=new v){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new v){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new v){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class fh extends vn{constructor(t=new tt,e=new tt,n=new tt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new tt){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(ds(t,s.x,r.x,o.x),ds(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class e_ extends vn{constructor(t=new v,e=new v,n=new v){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new v){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(ds(t,s.x,r.x,o.x),ds(t,s.y,r.y,o.y),ds(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ph extends vn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new tt){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],d=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return n.set(Gc(a,c.x,l.x,d.x,h.x),Gc(a,c.y,l.y,d.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new tt().fromArray(s))}return this}}var Do=Object.freeze({__proto__:null,ArcCurve:kg,CatmullRomCurve3:Xg,CubicBezierCurve:dh,CubicBezierCurve3:Qg,EllipseCurve:ta,LineCurve:uh,LineCurve3:t_,QuadraticBezierCurve:fh,QuadraticBezierCurve3:e_,SplineCurve:ph});class n_ extends vn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Do[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const d=c[l];n&&n.equals(d)||(e.push(d),n=d)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new Do[s.type]().fromJSON(s))}return this}}class Zi extends n_{constructor(t){super(),this.type="Path",this.currentPoint=new tt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new uh(this.currentPoint.clone(),new tt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){const r=new fh(this.currentPoint.clone(),new tt(t,e),new tt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){const a=new dh(this.currentPoint.clone(),new tt(t,e),new tt(n,s),new tt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new ph(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){const l=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(t+l,e+d,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){const l=new ta(t,e,n,s,r,o,a,c);if(this.curves.length>0){const h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);const d=l.getPoint(1);return this.currentPoint.copy(d),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class _i extends ze{constructor(t=[new tt(0,-.5),new tt(.5,0),new tt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Me(s,0,Math.PI*2);const r=[],o=[],a=[],c=[],l=[],d=1/e,h=new v,u=new tt,f=new v,g=new v,_=new v;let m=0,p=0;for(let M=0;M<=t.length-1;M++)switch(M){case 0:m=t[M+1].x-t[M].x,p=t[M+1].y-t[M].y,f.x=p*1,f.y=-m,f.z=p*0,_.copy(f),f.normalize(),c.push(f.x,f.y,f.z);break;case t.length-1:c.push(_.x,_.y,_.z);break;default:m=t[M+1].x-t[M].x,p=t[M+1].y-t[M].y,f.x=p*1,f.y=-m,f.z=p*0,g.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),c.push(f.x,f.y,f.z),_.copy(g)}for(let M=0;M<=e;M++){const x=n+M*d*s,y=Math.sin(x),E=Math.cos(x);for(let b=0;b<=t.length-1;b++){h.x=t[b].x*y,h.y=t[b].y,h.z=t[b].x*E,o.push(h.x,h.y,h.z),u.x=M/e,u.y=b/(t.length-1),a.push(u.x,u.y);const A=c[3*b+0]*y,L=c[3*b+1],S=c[3*b+0]*E;l.push(A,L,S)}}for(let M=0;M<e;M++)for(let x=0;x<t.length-1;x++){const y=x+M*t.length,E=y,b=y+t.length,A=y+t.length+1,L=y+1;r.push(E,b,L),r.push(A,L,b)}this.setIndex(r),this.setAttribute("position",new se(o,3)),this.setAttribute("uv",new se(a,2)),this.setAttribute("normal",new se(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _i(t.points,t.segments,t.phiStart,t.phiLength)}}class Ss extends ze{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);const r=[],o=[],a=[],c=[],l=new v,d=new tt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,u=3;h<=e;h++,u+=3){const f=n+h/e*s;l.x=t*Math.cos(f),l.y=t*Math.sin(f),o.push(l.x,l.y,l.z),a.push(0,0,1),d.x=(o[u]/t+1)/2,d.y=(o[u+1]/t+1)/2,c.push(d.x,d.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new se(o,3)),this.setAttribute("normal",new se(a,3)),this.setAttribute("uv",new se(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ss(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Pe extends ze{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const d=[],h=[],u=[],f=[];let g=0;const _=[],m=n/2;let p=0;M(),o===!1&&(t>0&&x(!0),e>0&&x(!1)),this.setIndex(d),this.setAttribute("position",new se(h,3)),this.setAttribute("normal",new se(u,3)),this.setAttribute("uv",new se(f,2));function M(){const y=new v,E=new v;let b=0;const A=(e-t)/n;for(let L=0;L<=r;L++){const S=[],T=L/r,I=T*(e-t)+t;for(let z=0;z<=s;z++){const G=z/s,C=G*c+a,N=Math.sin(C),B=Math.cos(C);E.x=I*N,E.y=-T*n+m,E.z=I*B,h.push(E.x,E.y,E.z),y.set(N,A,B).normalize(),u.push(y.x,y.y,y.z),f.push(G,1-T),S.push(g++)}_.push(S)}for(let L=0;L<s;L++)for(let S=0;S<r;S++){const T=_[S][L],I=_[S+1][L],z=_[S+1][L+1],G=_[S][L+1];d.push(T,I,G),d.push(I,z,G),b+=6}l.addGroup(p,b,0),p+=b}function x(y){const E=g,b=new tt,A=new v;let L=0;const S=y===!0?t:e,T=y===!0?1:-1;for(let z=1;z<=s;z++)h.push(0,m*T,0),u.push(0,T,0),f.push(.5,.5),g++;const I=g;for(let z=0;z<=s;z++){const C=z/s*c+a,N=Math.cos(C),B=Math.sin(C);A.x=S*B,A.y=m*T,A.z=S*N,h.push(A.x,A.y,A.z),u.push(0,T,0),b.x=N*.5+.5,b.y=B*.5*T+.5,f.push(b.x,b.y),g++}for(let z=0;z<s;z++){const G=E+z,C=I+z;y===!0?d.push(C,C+1,G):d.push(C+1,C,G),L+=3}l.addGroup(p,L,y===!0?1:2),p+=L}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Pe(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ze extends Zi{constructor(t){super(t),this.uuid=mi(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const s=t.holes[e];this.holes.push(new Zi().fromJSON(s))}return this}}const i_={triangulate:function(i,t,e=2){const n=t&&t.length,s=n?t[0]*e:i.length;let r=mh(i,0,s,e,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l,d,h,u,f;if(n&&(r=c_(i,t,r,e)),i.length>80*e){a=l=i[0],c=d=i[1];for(let g=e;g<s;g+=e)h=i[g],u=i[g+1],h<a&&(a=h),u<c&&(c=u),h>l&&(l=h),u>d&&(d=u);f=Math.max(l-a,d-c),f=f!==0?32767/f:0}return _s(r,o,e,a,c,f,0),o}};function mh(i,t,e,n,s){let r,o;if(s===v_(i,t,e,n)>0)for(r=t;r<e;r+=n)o=Vc(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=Vc(r,i[r],i[r+1],o);return o&&Mr(o,o.next)&&(vs(o),o=o.next),o}function ui(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Mr(e,e.next)||fe(e.prev,e,e.next)===0)){if(vs(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function _s(i,t,e,n,s,r,o){if(!i)return;!o&&r&&f_(i,n,s,r);let a=i,c,l;for(;i.prev!==i.next;){if(c=i.prev,l=i.next,r?r_(i,n,s,r):s_(i)){t.push(c.i/e|0),t.push(i.i/e|0),t.push(l.i/e|0),vs(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=o_(ui(i),t,e),_s(i,t,e,n,s,r,2)):o===2&&a_(i,t,e,n,s,r):_s(ui(i),t,e,n,s,r,1);break}}}function s_(i){const t=i.prev,e=i,n=i.next;if(fe(t,e,n)>=0)return!1;const s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,d=s<r?s<o?s:o:r<o?r:o,h=a<c?a<l?a:l:c<l?c:l,u=s>r?s>o?s:o:r>o?r:o,f=a>c?a>l?a:l:c>l?c:l;let g=n.next;for(;g!==t;){if(g.x>=d&&g.x<=u&&g.y>=h&&g.y<=f&&Hi(s,a,r,c,o,l,g.x,g.y)&&fe(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function r_(i,t,e,n){const s=i.prev,r=i,o=i.next;if(fe(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,d=s.y,h=r.y,u=o.y,f=a<c?a<l?a:l:c<l?c:l,g=d<h?d<u?d:u:h<u?h:u,_=a>c?a>l?a:l:c>l?c:l,m=d>h?d>u?d:u:h>u?h:u,p=Io(f,g,t,e,n),M=Io(_,m,t,e,n);let x=i.prevZ,y=i.nextZ;for(;x&&x.z>=p&&y&&y.z<=M;){if(x.x>=f&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Hi(a,d,c,h,l,u,x.x,x.y)&&fe(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=f&&y.x<=_&&y.y>=g&&y.y<=m&&y!==s&&y!==o&&Hi(a,d,c,h,l,u,y.x,y.y)&&fe(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=_&&x.y>=g&&x.y<=m&&x!==s&&x!==o&&Hi(a,d,c,h,l,u,x.x,x.y)&&fe(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=_&&y.y>=g&&y.y<=m&&y!==s&&y!==o&&Hi(a,d,c,h,l,u,y.x,y.y)&&fe(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function o_(i,t,e){let n=i;do{const s=n.prev,r=n.next.next;!Mr(s,r)&&gh(s,n,n.next,r)&&xs(s,r)&&xs(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),vs(n),vs(n.next),n=i=r),n=n.next}while(n!==i);return ui(n)}function a_(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&g_(o,a)){let c=_h(o,a);o=ui(o,o.next),c=ui(c,c.next),_s(o,t,e,n,s,r,0),_s(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function c_(i,t,e,n){const s=[];let r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=mh(i,a,c,n,!1),l===l.next&&(l.steiner=!0),s.push(m_(l));for(s.sort(l_),r=0;r<s.length;r++)e=h_(s[r],e);return e}function l_(i,t){return i.x-t.x}function h_(i,t){const e=d_(i,t);if(!e)return t;const n=_h(e,i);return ui(n,n.next),ui(e,e.next)}function d_(i,t){let e=t,n=-1/0,s;const r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){const u=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=r&&u>n&&(n=u,s=e.x<e.next.x?e:e.next,u===r))return s}e=e.next}while(e!==t);if(!s)return null;const a=s,c=s.x,l=s.y;let d=1/0,h;e=s;do r>=e.x&&e.x>=c&&r!==e.x&&Hi(o<l?r:n,o,c,l,o<l?n:r,o,e.x,e.y)&&(h=Math.abs(o-e.y)/(r-e.x),xs(e,i)&&(h<d||h===d&&(e.x>s.x||e.x===s.x&&u_(s,e)))&&(s=e,d=h)),e=e.next;while(e!==a);return s}function u_(i,t){return fe(i.prev,i,t.prev)<0&&fe(t.next,i,i.next)<0}function f_(i,t,e,n){let s=i;do s.z===0&&(s.z=Io(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,p_(s)}function p_(i){let t,e,n,s,r,o,a,c,l=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<l&&(a++,n=n.nextZ,!!n);t++);for(c=l;a>0||c>0&&n;)a!==0&&(c===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,l*=2}while(o>1);return i}function Io(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function m_(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Hi(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function g_(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!__(i,t)&&(xs(i,t)&&xs(t,i)&&x_(i,t)&&(fe(i.prev,i,t.prev)||fe(i,t.prev,t))||Mr(i,t)&&fe(i.prev,i,i.next)>0&&fe(t.prev,t,t.next)>0)}function fe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Mr(i,t){return i.x===t.x&&i.y===t.y}function gh(i,t,e,n){const s=$s(fe(i,t,e)),r=$s(fe(i,t,n)),o=$s(fe(e,n,i)),a=$s(fe(e,n,t));return!!(s!==r&&o!==a||s===0&&Ks(i,e,t)||r===0&&Ks(i,n,t)||o===0&&Ks(e,i,n)||a===0&&Ks(e,t,n))}function Ks(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function $s(i){return i>0?1:i<0?-1:0}function __(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&gh(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function xs(i,t){return fe(i.prev,i,i.next)<0?fe(i,t,i.next)>=0&&fe(i,i.prev,t)>=0:fe(i,t,i.prev)<0||fe(i,i.next,t)<0}function x_(i,t){let e=i,n=!1;const s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function _h(i,t){const e=new Uo(i.i,i.x,i.y),n=new Uo(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Vc(i,t,e,n){const s=new Uo(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function vs(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Uo(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function v_(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}class fs{static area(t){const e=t.length;let n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return fs.area(t)<0}static triangulateShape(t,e){const n=[],s=[],r=[];Wc(t),kc(n,t);let o=t.length;e.forEach(Wc);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,kc(n,e[c]);const a=i_.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function Wc(i){const t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function kc(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}class Be extends ze{constructor(t=new Ze([new tt(.5,.5),new tt(-.5,.5),new tt(-.5,-.5),new tt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new se(s,3)),this.setAttribute("uv",new se(r,2)),this.computeVertexNormals();function o(a){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,d=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1;let u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:M_;let x,y=!1,E,b,A,L;p&&(x=p.getSpacedPoints(d),y=!0,u=!1,E=p.computeFrenetFrames(d,!1),b=new v,A=new v,L=new v),u||(m=0,f=0,g=0,_=0);const S=a.extractPoints(l);let T=S.shape;const I=S.holes;if(!fs.isClockWise(T)){T=T.reverse();for(let D=0,ot=I.length;D<ot;D++){const $=I[D];fs.isClockWise($)&&(I[D]=$.reverse())}}const G=fs.triangulateShape(T,I),C=T;for(let D=0,ot=I.length;D<ot;D++){const $=I[D];T=T.concat($)}function N(D,ot,$){return ot||console.error("THREE.ExtrudeGeometry: vec does not exist"),D.clone().addScaledVector(ot,$)}const B=T.length,K=G.length;function H(D,ot,$){let ct,Z,At;const ht=D.x-ot.x,R=D.y-ot.y,w=$.x-D.x,O=$.y-D.y,nt=ht*ht+R*R,et=ht*O-R*w;if(Math.abs(et)>Number.EPSILON){const it=Math.sqrt(nt),Rt=Math.sqrt(w*w+O*O),gt=ot.x-R/it,bt=ot.y+ht/it,Dt=$.x-O/Rt,Gt=$.y+w/Rt,rt=((Dt-gt)*O-(Gt-bt)*w)/(ht*O-R*w);ct=gt+ht*rt-D.x,Z=bt+R*rt-D.y;const Jt=ct*ct+Z*Z;if(Jt<=2)return new tt(ct,Z);At=Math.sqrt(Jt/2)}else{let it=!1;ht>Number.EPSILON?w>Number.EPSILON&&(it=!0):ht<-Number.EPSILON?w<-Number.EPSILON&&(it=!0):Math.sign(R)===Math.sign(O)&&(it=!0),it?(ct=-R,Z=ht,At=Math.sqrt(nt)):(ct=ht,Z=R,At=Math.sqrt(nt/2))}return new tt(ct/At,Z/At)}const X=[];for(let D=0,ot=C.length,$=ot-1,ct=D+1;D<ot;D++,$++,ct++)$===ot&&($=0),ct===ot&&(ct=0),X[D]=H(C[D],C[$],C[ct]);const J=[];let j,lt=X.concat();for(let D=0,ot=I.length;D<ot;D++){const $=I[D];j=[];for(let ct=0,Z=$.length,At=Z-1,ht=ct+1;ct<Z;ct++,At++,ht++)At===Z&&(At=0),ht===Z&&(ht=0),j[ct]=H($[ct],$[At],$[ht]);J.push(j),lt=lt.concat(j)}for(let D=0;D<m;D++){const ot=D/m,$=f*Math.cos(ot*Math.PI/2),ct=g*Math.sin(ot*Math.PI/2)+_;for(let Z=0,At=C.length;Z<At;Z++){const ht=N(C[Z],X[Z],ct);st(ht.x,ht.y,-$)}for(let Z=0,At=I.length;Z<At;Z++){const ht=I[Z];j=J[Z];for(let R=0,w=ht.length;R<w;R++){const O=N(ht[R],j[R],ct);st(O.x,O.y,-$)}}}const Y=g+_;for(let D=0;D<B;D++){const ot=u?N(T[D],lt[D],Y):T[D];y?(A.copy(E.normals[0]).multiplyScalar(ot.x),b.copy(E.binormals[0]).multiplyScalar(ot.y),L.copy(x[0]).add(A).add(b),st(L.x,L.y,L.z)):st(ot.x,ot.y,0)}for(let D=1;D<=d;D++)for(let ot=0;ot<B;ot++){const $=u?N(T[ot],lt[ot],Y):T[ot];y?(A.copy(E.normals[D]).multiplyScalar($.x),b.copy(E.binormals[D]).multiplyScalar($.y),L.copy(x[D]).add(A).add(b),st(L.x,L.y,L.z)):st($.x,$.y,h/d*D)}for(let D=m-1;D>=0;D--){const ot=D/m,$=f*Math.cos(ot*Math.PI/2),ct=g*Math.sin(ot*Math.PI/2)+_;for(let Z=0,At=C.length;Z<At;Z++){const ht=N(C[Z],X[Z],ct);st(ht.x,ht.y,h+$)}for(let Z=0,At=I.length;Z<At;Z++){const ht=I[Z];j=J[Z];for(let R=0,w=ht.length;R<w;R++){const O=N(ht[R],j[R],ct);y?st(O.x,O.y+x[d-1].y,x[d-1].x+$):st(O.x,O.y,h+$)}}}Q(),mt();function Q(){const D=s.length/3;if(u){let ot=0,$=B*ot;for(let ct=0;ct<K;ct++){const Z=G[ct];dt(Z[2]+$,Z[1]+$,Z[0]+$)}ot=d+m*2,$=B*ot;for(let ct=0;ct<K;ct++){const Z=G[ct];dt(Z[0]+$,Z[1]+$,Z[2]+$)}}else{for(let ot=0;ot<K;ot++){const $=G[ot];dt($[2],$[1],$[0])}for(let ot=0;ot<K;ot++){const $=G[ot];dt($[0]+B*d,$[1]+B*d,$[2]+B*d)}}n.addGroup(D,s.length/3-D,0)}function mt(){const D=s.length/3;let ot=0;wt(C,ot),ot+=C.length;for(let $=0,ct=I.length;$<ct;$++){const Z=I[$];wt(Z,ot),ot+=Z.length}n.addGroup(D,s.length/3-D,1)}function wt(D,ot){let $=D.length;for(;--$>=0;){const ct=$;let Z=$-1;Z<0&&(Z=D.length-1);for(let At=0,ht=d+m*2;At<ht;At++){const R=B*At,w=B*(At+1),O=ot+ct+R,nt=ot+Z+R,et=ot+Z+w,it=ot+ct+w;Tt(O,nt,et,it)}}}function st(D,ot,$){c.push(D),c.push(ot),c.push($)}function dt(D,ot,$){vt(D),vt(ot),vt($);const ct=s.length/3,Z=M.generateTopUV(n,s,ct-3,ct-2,ct-1);Mt(Z[0]),Mt(Z[1]),Mt(Z[2])}function Tt(D,ot,$,ct){vt(D),vt(ot),vt(ct),vt(ot),vt($),vt(ct);const Z=s.length/3,At=M.generateSideWallUV(n,s,Z-6,Z-3,Z-2,Z-1);Mt(At[0]),Mt(At[1]),Mt(At[3]),Mt(At[1]),Mt(At[2]),Mt(At[3])}function vt(D){s.push(c[D*3+0]),s.push(c[D*3+1]),s.push(c[D*3+2])}function Mt(D){r.push(D.x),r.push(D.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return y_(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=e[t.shapes[r]];n.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Do[s.type]().fromJSON(s)),new Be(n,t.options)}}const M_={generateTopUV:function(i,t,e,n,s){const r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],d=t[s*3+1];return[new tt(r,o),new tt(a,c),new tt(l,d)]},generateSideWallUV:function(i,t,e,n,s,r){const o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],d=t[n*3+1],h=t[n*3+2],u=t[s*3],f=t[s*3+1],g=t[s*3+2],_=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(a-d)<Math.abs(o-l)?[new tt(o,1-c),new tt(l,1-h),new tt(u,1-g),new tt(_,1-p)]:[new tt(a,1-c),new tt(d,1-h),new tt(f,1-g),new tt(m,1-p)]}};function y_(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){const r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class xn extends ze{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);const a=[],c=[],l=[],d=[];let h=t;const u=(e-t)/s,f=new v,g=new tt;for(let _=0;_<=s;_++){for(let m=0;m<=n;m++){const p=r+m/n*o;f.x=h*Math.cos(p),f.y=h*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,d.push(g.x,g.y)}h+=u}for(let _=0;_<s;_++){const m=_*(n+1);for(let p=0;p<n;p++){const M=p+m,x=M,y=M+n+1,E=M+n+2,b=M+1;a.push(x,y,b),a.push(y,E,b)}}this.setIndex(a),this.setAttribute("position",new se(c,3)),this.setAttribute("normal",new se(l,3)),this.setAttribute("uv",new se(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xn(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class sn extends ze{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(o+a,Math.PI);let l=0;const d=[],h=new v,u=new v,f=[],g=[],_=[],m=[];for(let p=0;p<=n;p++){const M=[],x=p/n;let y=0;p===0&&o===0?y=.5/e:p===n&&c===Math.PI&&(y=-.5/e);for(let E=0;E<=e;E++){const b=E/e;h.x=-t*Math.cos(s+b*r)*Math.sin(o+x*a),h.y=t*Math.cos(o+x*a),h.z=t*Math.sin(s+b*r)*Math.sin(o+x*a),g.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),m.push(b+y,1-x),M.push(l++)}d.push(M)}for(let p=0;p<n;p++)for(let M=0;M<e;M++){const x=d[p][M+1],y=d[p][M],E=d[p+1][M],b=d[p+1][M+1];(p!==0||o>0)&&f.push(x,y,b),(p!==n-1||c<Math.PI)&&f.push(y,E,b)}this.setIndex(f),this.setAttribute("position",new se(g,3)),this.setAttribute("normal",new se(_,3)),this.setAttribute("uv",new se(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new sn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class qe extends $i{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new $t(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new $t(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=kl,this.normalScale=new tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class tr extends qe{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new tt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Me(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new $t(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new $t(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new $t(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class na extends De{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new $t(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class EM extends na{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.groundColor=new $t(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const oo=new re,Xc=new v,Yc=new v;class xh{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new tt(512,512),this.map=null,this.mapPass=null,this.matrix=new re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Jo,this._frameExtents=new tt(1,1),this._viewportCount=1,this._viewports=[new de(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Xc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Xc),Yc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Yc),e.updateMatrixWorld(),oo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(oo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(oo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const qc=new re,as=new v,ao=new v;class S_ extends xh{constructor(){super(new en(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new tt(4,2),this._viewportCount=6,this._viewports=[new de(2,1,1,1),new de(0,1,1,1),new de(3,1,1,1),new de(1,1,1,1),new de(3,0,1,1),new de(1,0,1,1)],this._cubeDirections=[new v(1,0,0),new v(-1,0,0),new v(0,0,1),new v(0,0,-1),new v(0,1,0),new v(0,-1,0)],this._cubeUps=[new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,1,0),new v(0,0,1),new v(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),as.setFromMatrixPosition(t.matrixWorld),n.position.copy(as),ao.copy(n.position),ao.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(ao),n.updateMatrixWorld(),s.makeTranslation(-as.x,-as.y,-as.z),qc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(qc)}}class TM extends na{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new S_}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class b_ extends xh{constructor(){super(new sh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class AM extends na{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.target=new De,this.shadow=new b_}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const ia="\\[\\]\\.:\\/",w_=new RegExp("["+ia+"]","g"),sa="[^"+ia+"]",E_="[^"+ia.replace("\\.","")+"]",T_=/((?:WC+[\/:])*)/.source.replace("WC",sa),A_=/(WCOD+)?/.source.replace("WCOD",E_),R_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",sa),P_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",sa),C_=new RegExp("^"+T_+A_+R_+P_+"$"),L_=["material","materials","bones","map"];class D_{constructor(t,e,n){const s=n||ne.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();const n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){const n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){const t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}}class ne{constructor(t,e,n){this.path=e,this.parsedPath=n||ne.parseTrackName(e),this.node=ne.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new ne.Composite(t,e,n):new ne(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(w_,"")}static parseTrackName(t){const e=C_.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);const n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){const r=n.nodeName.substring(s+1);L_.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){const n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){const n=function(r){for(let o=0;o<r.length;o++){const a=r[o];if(a.name===e||a.uuid===e)return a;const c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){const n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node;const e=this.parsedPath,n=e.objectName,s=e.propertyName;let r=e.propertyIndex;if(t||(t=ne.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let d=0;d<t.length;d++)if(t[d].name===l){l=d;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}const o=t[s];if(o===void 0){const l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}ne.Composite=D_;ne.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ne.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ne.prototype.GetterByBindingType=[ne.prototype._getValue_direct,ne.prototype._getValue_array,ne.prototype._getValue_arrayElement,ne.prototype._getValue_toArray];ne.prototype.SetterByBindingTypeAndVersioning=[[ne.prototype._setValue_direct,ne.prototype._setValue_direct_setNeedsUpdate,ne.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ne.prototype._setValue_array,ne.prototype._setValue_array_setNeedsUpdate,ne.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ne.prototype._setValue_arrayElement,ne.prototype._setValue_arrayElement_setNeedsUpdate,ne.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ne.prototype._setValue_fromArray,ne.prototype._setValue_fromArray_setNeedsUpdate,ne.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];class vh{constructor(t){this.value=t}clone(){return new vh(this.value.clone===void 0?this.value:this.value.clone())}}class RM{constructor(t,e,n=0,s=1/0){this.ray=new $l(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new $o,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}intersectObject(t,e=!0,n=[]){return No(t,this,n,e),n.sort(Zc),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)No(t[s],this,n,e);return n.sort(Zc),n}}function Zc(i,t){return i.distance-t.distance}function No(i,t,e,n){if(i.layers.test(t.layers)&&i.raycast(t,e),n===!0){const s=i.children;for(let r=0,o=s.length;r<o;r++)No(s[r],t,e,!0)}}class PM{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Me(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Yo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Yo);function Oo(i){return .25+i*.09}function Fo(i,t){return`${Math.round(i)},${Math.round(t)}`}const I_=ti,q=kh,Js=q/I_,Mh=1.6,Ie=-Mh,Ot=Ie-1.1,U_=.3,lr=6,N_=lr+Ot+.9,Ms=8.5;class Kc{constructor(t){Lt(this,"width");Lt(this,"depth");Lt(this,"gridWidth");Lt(this,"gridDepth");const e=Xh(t);this.width=e.width,this.depth=e.height,this.gridWidth=t.cols*q,this.gridDepth=t.rows*q}x(t){return t*Js-this.gridWidth/2}z(t){return t*Js-this.gridDepth/2}point(t,e,n=0){return new v(this.x(t),n,this.z(e))}toPx(t,e){return{x:(t+this.gridWidth/2)/Js,y:(e+this.gridDepth/2)/Js}}}const O_=new v(0,1,0);class $c{constructor(t){Lt(this,"solderedHoles",new Map);Lt(this,"unitCylinder",new Pe(1,1,1,14,1));Lt(this,"unitSphere",new sn(1,16,12));Lt(this,"unitBox",new Ji(1,1,1));Lt(this,"materials",new Map);this.frame=t}capture(t){const e=this.solderedHoles;this.solderedHoles=new Map;try{return{built:t(),holes:Array.from(this.solderedHoles.values())}}finally{this.solderedHoles=e}}isShared(t){return t===this.unitCylinder||t===this.unitSphere||t===this.unitBox||t instanceof $i&&this.materials.get(t.userData.kitKey)===t}isPinMaterial(t){if(Array.isArray(t))return!1;const e=t.userData.kitKey;return(e==="lead"||e==="gold-pin")&&this.materials.get(e)===t}dispose(){for(const t of this.materials.values())t.dispose();this.materials.clear();for(const t of[this.unitCylinder,this.unitSphere,this.unitBox])t.dispose()}standard(t,e){let n=this.materials.get(t);return n||(n=new qe(e),n.userData.kitKey=t,this.materials.set(t,n)),n}get leadMaterial(){return this.standard("lead",{color:"#d3d7dc",metalness:1,roughness:.32})}get blackPlasticMaterial(){return this.standard("black-plastic",{color:"#1c1f23",roughness:.55})}solder(t,e,n=!1){this.solderedHoles.set(Fo(t,e),{px:t,py:e,x:this.frame.x(t),z:this.frame.z(e),top:n})}rod(t,e,n,s){const r=new v().subVectors(e,t),o=r.length();if(o<1e-4)return null;const a=new pt(this.unitCylinder,s);return a.scale.set(n,o,n),a.position.copy(t).addScaledVector(r,.5),a.quaternion.copy(new gi().setFromUnitVectors(O_,r.normalize())),a.castShadow=!0,a}ball(t,e,n){const s=new pt(this.unitSphere,n);return s.scale.setScalar(e),s.position.copy(t),s.castShadow=!0,s}box(t,e,n,s,r){const o=new pt(this.unitBox,s);return o.scale.set(t,e,n),o.position.copy(r),o.castShadow=!0,o.receiveShadow=!0,o}bentWire(t,e,n){const s=new at;for(let r=0;r<t.length-1;r++){const o=this.rod(t[r],t[r+1],e,n);o&&s.add(o),r>0&&s.add(this.ball(t[r],e,n))}return s}lead(t){return this.bentWire(t,U_,this.leadMaterial)}}function ci(i,t,e=10){const n=[],s=[],r=[],o=Array.from({length:e},(c,l)=>l/e*Math.PI*2);for(const c of i){const l=c.filter((_,m)=>m===0||_.distanceToSquared(c[m-1])>1e-10);if(l.length<2)continue;const d=l.slice(1).map((_,m)=>_.clone().sub(l[m]).normalize()),h=d[0];let u=Math.abs(h.y)<.9?new v(0,1,0):new v(1,0,0);u=u.sub(h.clone().multiplyScalar(u.dot(h))).normalize();let f=h;const g=n.length/3;for(let _=0;_<l.length;_++){const m=d[Math.max(0,_-1)],p=d[Math.min(d.length-1,_)],M=m.clone().add(p);M.lengthSq()<1e-8&&M.copy(p),M.normalize(),u.applyQuaternion(new gi().setFromUnitVectors(f,M)),u.sub(M.clone().multiplyScalar(u.dot(M))).normalize(),f=M;const x=new v().crossVectors(M,u),y=Math.max(.25,M.dot(p)),E=p.clone().sub(m),b=E.lengthSq()>1e-8&&y<.9999?1/y-1:0;b&&E.normalize();for(const A of o){const L=u.clone().multiplyScalar(Math.cos(A)).addScaledVector(x,Math.sin(A));b&&L.addScaledVector(E,L.dot(E)*b);const S=l[_].clone().addScaledVector(L,t);n.push(S.x,S.y,S.z);const T=L.normalize();s.push(T.x,T.y,T.z)}}for(let _=0;_<l.length-1;_++)for(let m=0;m<e;m++){const p=g+_*e+m,M=g+_*e+(m+1)%e,x=p+e,y=M+e;r.push(p,M,x,M,y,x)}for(const[_,m,p]of[[0,d[0].clone().negate(),!0],[l.length-1,d[d.length-1],!1]]){const M=n.length/3;n.push(l[_].x,l[_].y,l[_].z),s.push(m.x,m.y,m.z);for(let x=0;x<e;x++){const y=g+_*e+x;n.push(n[y*3],n[y*3+1],n[y*3+2]),s.push(m.x,m.y,m.z)}for(let x=0;x<e;x++){const y=M+1+x,E=M+1+(x+1)%e;p?r.push(M,E,y):r.push(M,y,E)}}}const a=new ze;return a.setAttribute("position",new se(n,3)),a.setAttribute("normal",new se(s,3)),a.setIndex(r),a.computeBoundingSphere(),a}function Wn(i,t,e){const n=document.createElement("canvas");n.width=Math.max(2,Math.round(i)),n.height=Math.max(2,Math.round(t));const s=n.getContext("2d");s&&e(s,n.width,n.height);const r=new Wg(n);return r.colorSpace=Ae,r.anisotropy=8,r}const hr="Inter, Arial, sans-serif";function yh(i,t,e,n,s="600"){let r=n;i.font=`${s} ${r}px ${hr}`;const o=i.measureText(t).width;return o>e&&(r=Math.max(4,r*e/o),i.font=`${s} ${r}px ${hr}`),r}const Jc=48;function Xe(i,t,e,n){const s=Wn(t*Jc,e*Jc,(o,a,c)=>{yh(o,i,a*.92,c*.8),o.fillStyle=n,o.textAlign="center",o.textBaseline="middle",o.fillText(i,a/2,c/2)}),r=new qe({map:s,transparent:!0,roughness:.7,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4});return new pt(new pn(t,e),r)}const Yn=([i,t])=>({x:_e(i),y:_e(t)}),F_=i=>[i.ref,i.part,i.value].filter(Boolean).join(" ");function z_(i){return new Map(qh(i).map(t=>[t.ref,F_(t)]))}function B_(i){return{board:i.board.type==="stripboard"?{type:"stripboard",strips:i.board.strips,cuts:i.board.cuts.map(Yn)}:i.board.type==="breadboard"?{type:"breadboard",size:i.board.size}:{type:"perfboard"},dots:Yh(i.board).map(Yn)}}function H_(i){return{points:pr(i).map(Yn),holes:Xo(i).map(Yn)}}function G_(i,t=i.ref){const{x:e,y:n}=Yn(i.at);return{label:t,name:i.name,mounting:i.mounting,widthPin:Math.max(2,i.widthPin),heightPin:i.heightPin,rotationAngle:i.rotation,pinDescription:i.pinDescription,category:i.category,left:e,top:n}}function V_(i,t=i.ref){const e=Yn(i.from),n=Yn(i.to);return{label:t,definitionId:i.definitionId,value:i.value,color:i.color,startX:e.x,startY:e.y,endX:n.x,endY:n.y}}function W_(i,t=i.ref){const e=Yn(i.at);return{label:t,definitionId:i.definitionId,mounting:i.mounting,...i.custom?{custom:i.custom}:{},...i.pinDescription?{pinDescription:i.pinDescription}:{},value:i.value,rotationAngle:i.rotation,anchorX:e.x,anchorY:e.y,rows:i.rows,cols:i.cols}}const k_="#0e5a27",X_="#7a5230",Sh="#c98a4f",zo=.5,bh=.95,wh=1.2,jc=Kh*q,co=$h*q,Y_=.4,fi=.015;function Eh(i,t,e){const n=-i/2,s=-t/2,r=new Ze;return r.moveTo(n+e,s),r.lineTo(n+i-e,s),r.quadraticCurveTo(n+i,s,n+i,s+e),r.lineTo(n+i,s+t-e),r.quadraticCurveTo(n+i,s+t,n+i-e,s+t),r.lineTo(n+e,s+t),r.quadraticCurveTo(n,s+t,n,s+t-e),r.lineTo(n,s+e),r.quadraticCurveTo(n,s,n+e,s),r}function dr(i,t,e){const n=new Qo(i,t,e.length),s=new re;return e.forEach((r,o)=>n.setMatrixAt(o,s.makeTranslation(r.x,r.y,r.z))),n.receiveShadow=!0,n}function Qc(i,t){const e=new Be(Eh(i.width,i.depth,wh),{depth:Mh,bevelEnabled:!1,curveSegments:6});e.rotateX(Math.PI/2);const n=new pt(e,new qe({color:t,roughness:.78}));return n.receiveShadow=!0,n}function tl(i,t,e){const n=new at,s=new qe({color:Sh,metalness:1,roughness:.38,side:xe}),r=new hn({color:"#040604",side:xe}),o=new xn(zo,bh,24).rotateX(-Math.PI/2),a=new Ss(zo,16).rotateX(-Math.PI/2);for(const c of[fi,Ie-fi]){e&&n.add(dr(o,s,t.map(d=>i.point(d.x,d.y,c))));const l=c+Math.sign(c||1)*.002;n.add(dr(a,r,t.map(d=>i.point(d.x,d.y,l))))}return n}function q_(i,t,e){const n=[];let s=i;for(const r of[...e].sort((o,a)=>o-a))r-co/2>s&&n.push([s,r-co/2]),s=Math.max(s,r+co/2);return t>s&&n.push([s,t]),n}function Z_(i,t,e){const n=new at,s=new qe({color:Sh,metalness:1,roughness:.38,side:xe}),r=Ie-fi,o=t.strips==="horizontal",a=Array.from(new Set(e.map(l=>o?l.y:l.x))),c=(o?i.gridWidth:i.gridDepth)/2-Y_;for(const l of a){const d=t.cuts.filter(h=>(o?h.y:h.x)===l).map(h=>o?i.x(h.x):i.z(h.y));for(const[h,u]of q_(-c,c,d)){const f=u-h,g=o?new pn(f,jc):new pn(jc,f);g.rotateX(Math.PI/2);const _=new pt(g,s),m=(h+u)/2;_.position.set(o?m:i.x(l),r,o?i.z(l):m),_.receiveShadow=!0,n.add(_)}}return n}function K_(i,t){const{frame:e}=i,{board:n,dots:s}=t,r=new at;return n.type==="breadboard"?r.add(j_(e,n.size,s)):n.type==="stripboard"?(r.add(Qc(e,X_)),r.add(Z_(e,n,s)),r.add(tl(e,s,!1))):(r.add(Qc(e,k_)),r.add(tl(e,s,!0))),r}const $_=8.5,J_="#eeebe2",el=1.05;function j_(i,t,e){const n=new at,s=new Be(Eh(i.width,i.depth,wh),{depth:$_,bevelEnabled:!1,curveSegments:6});s.rotateX(Math.PI/2);const r=new pt(s,new qe({color:J_,roughness:.62}));r.receiveShadow=!0,n.add(r);const o=fi,a=new pn(el,el).rotateX(-Math.PI/2),c=new hn({color:"#2a2926"}),l=new Qo(a,c,e.length),d=new re;e.forEach((y,E)=>{const b=i.point(y.x,y.y,o+.002);l.setMatrixAt(E,d.makeTranslation(b.x,b.y,b.z))}),n.add(l);const h=Zh(t),u=y=>_e(y),[f,g]=h.channel,_=i.z(u(f)-9),m=i.z(u(g)+9),p=i.x(u(0)+25),M=i.x(u(h.columns+1)-25),x=new pt(new pn(M-p,m-_).rotateX(-Math.PI/2),new qe({color:"#d8d4c8",roughness:.8}));x.position.set((p+M)/2,o,(_+m)/2),n.add(x);for(const y of h.rails){const E=h.rails.find(I=>I.side===y.side&&I!==y),b=E&&E.row>y.row?-1:1,A=i.z(u(y.row)+b*18),L=i.x(u(y.cols[0])-20),S=i.x(u(y.cols[y.cols.length-1])+20),T=new pt(new pn(S-L,.35).rotateX(-Math.PI/2),new hn({color:y.sign==="+"?"#d63a3a":"#2f62c9"}));T.position.set((L+S)/2,o,A),n.add(T)}return n}const Q_=.5,tx=.45;function ex(i,t){const e=i.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22}),n=ci([t.points.map(r=>i.frame.point(r.x,r.y,0))],Q_,12);n.scale(1,tx,1);const s=new pt(n,e);s.position.y=Ie-fi,s.castShadow=!0;for(const r of t.holes)i.solder(r.x,r.y);return s}function nx(i,t=Array.from(i.solderedHoles.values())){if(t.length===0)return null;const e=[new tt(bh,0),new tt(.86,.18),new tt(.66,.42),new tt(.46,.68),new tt(.34,.92),new tt(0,1)],n=new _i(e,20).rotateX(Math.PI),s=new qe({color:"#d7dbe0",metalness:1,roughness:.22}),r=new at,o=new Ss(zo+.25,24).rotateX(-Math.PI/2);for(const a of[!1,!0]){const c=t.filter(d=>!!d.top===a);if(!c.length)continue;const l=new at;l.add(dr(n,s,c.map(d=>new v(d.x,Ie-fi,d.z)))),l.add(dr(o,s,c.map(d=>new v(d.x,fi+.004,d.z)))),a&&(l.scale.y=-1,l.position.y=Ie),r.add(l)}return r}const ix=.8,sx=.3,nl=.26,rx=2.6;function il(i,t){let e=t;for(let n=1;n<i.length;n++){const s=i[n].distanceTo(i[n-1]);if(s>=e)return[i[n-1].clone().lerp(i[n],s?e/s:0),...i.slice(n)];e-=s}return i.slice(-1)}function ox(i){return i.reduce((t,e,n)=>n?t+e.distanceTo(i[n-1]):0,0)}function ax(i,t){const{frame:e}=i,n=new at,s=i.standard("wire-conductor",{color:"#d0d4d8",metalness:1,roughness:.3}),r=i.standard(`wire:${t.color}`,{color:t.color,roughness:.45}),{line:o,radius:a,joined:c,fitted:l,onPin:d}=t,h=(M,x,y,E)=>{const b=new pt(ci(M,x,E),y);return b.castShadow=!0,b.receiveShadow=!0,b},u=Math.min(ix,ox(o)*sx);let f=o;!c.from&&!l.from&&(f=il(f,u)),!c.to&&!l.to&&(f=il([...f].reverse(),u).reverse()),n.add(h([f],a,r,12));for(const[M,x]of[[c.from,o[0]],[c.to,o[o.length-1]]])M&&n.add(i.ball(x,a,r));const g=t.bottom?.4:Ie-1.1,_=[...c.from||l.from?[]:[{hole:o[0],stripped:f[0]}],...c.to||l.to?[]:[{hole:o[o.length-1],stripped:f[f.length-1]}]],m=M=>_[M].hole===o[0]?d.from:d.to,p=_.map(({hole:M,stripped:x},y)=>m(y)?[x,new v(M.x,t.bottom?Ie-nl:x.y,M.z)]:[x,new v(M.x,x.y,M.z),new v(M.x,g,M.z)]);for(const M of[l.from,l.to])(M==null?void 0:M.kind)==="screw"&&p.push([M.opening,M.opening.clone().addScaledVector(M.inward,rx)]);p.length&&n.add(h(p,nl,s,8));for(const M of[l.from,l.to]){if((M==null?void 0:M.kind)!=="plug")continue;const x=M.pale?i.standard("jst-nylon",{color:"#efe6cc",roughness:.6}):i.blackPlasticMaterial;n.add(i.box(M.across,Math.abs(M.top-M.base),M.deep,x,new v(M.at.x,(M.base+M.top)/2,M.at.z)))}return _.forEach(({hole:M},x)=>{if(m(x))n.add(i.ball(new v(M.x,M.y,M.z),a*1.15,i.standard("solder",{color:"#d7dbe0",metalness:1,roughness:.22})));else{const y=e.toPx(M.x,M.z);i.solder(Math.round(y.x),Math.round(y.y))}}),n}function Bt(i){var a;const t=(a=i.bodyOutline)!=null?a:i.pinOffsets,e=i.bodyOutline?0:q*.5,n=Math.min(...t.map(c=>c.dx*q))-e,s=Math.max(...t.map(c=>c.dx*q))+e,r=Math.min(...t.map(c=>c.dy*q))-e,o=Math.max(...t.map(c=>c.dy*q))+e;return{left:n,right:s,back:r,front:o,width:s-n,depth:o-r,centerX:(n+s)/2,centerZ:(r+o)/2}}function te(i,t,e,n,s=.6,r=.4){for(const o of e)i.add(t.box(s,n-Ot,r,t.leadMaterial,new v(o.dx*q,(n+Ot)/2,o.dy*q)))}function yt(i,t,e,n){const s=new pt(new Pe(i,i,t,32),e);return s.position.copy(n),s.castShadow=!0,s}function ye(i,t,e,n,s,r="#e2e8f0"){const o=Xe(t,e,n,r);o.rotation.x=-Math.PI/2,o.position.copy(s),i.add(o)}function ra(i,t,e=Ms){const n=new at,s=q-.04,r=1.05,o=(s-r)/2,a=i.standard("socket-contact",{color:"#b49a58",metalness:1,roughness:.4});for(const c of t){const l=c.dx*q,d=c.dy*q;n.add(i.box(s,e-1.5,s,i.blackPlasticMaterial,new v(l,(e-1.5)/2,d))),n.add(i.box(r,.08,r,a,new v(l,e-1.46,d)));for(const h of[-1,1])n.add(i.box(o,1.5,s,i.blackPlasticMaterial,new v(l+h*(s-o)/2,e-.75,d))),n.add(i.box(r,1.5,o,i.blackPlasticMaterial,new v(l,e-.75,d+h*(s-o)/2)))}return te(n,i,t,.2,.64,.64),n}const cx="#1f2937",ur=2.5,Bo=1.6,yr=ur+Bo;function oa(i,t,e,n,s,r=yr+1.1){if(s){t.add(i.lead([new v(e,Ot,n),new v(e,r,n)]));return}const o=i.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});t.add(i.box(q-.06,ur,q-.06,i.blackPlasticMaterial,new v(e,ur/2,n))),t.add(i.box(.64,r-Ot,.64,o,new v(e,(r+Ot)/2,n)))}function Th(i,t,e=t.name,n=!1){var u;const s=new at,r=i.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22}),o=(u=t.bodyColor)!=null?u:cx,a=i.standard(`custom-board:${o}`,{color:o,roughness:.45}),c=ur,l=yr;for(const{dx:f,dy:g}of t.pinOffsets){const _=f*q,m=g*q;oa(i,s,_,m,n);const p=i.ball(new v(_,l,m),.8,r);p.scale.y=.45,s.add(p)}const d=Bt(t);s.add(i.box(d.width,Bo,d.depth,a,new v(d.centerX,c+Bo/2,d.centerZ)));const h=Math.max(2,d.width*.8);return e&&ye(s,e,h,Math.min(2.4,d.depth*.5),new v(d.centerX,l+.01,d.centerZ),"#f1f5f9"),s}function lx(i,t){const{frame:e}=i,n=Cl({x:t.left,y:t.top});return jh({at:n,widthPin:t.widthPin,heightPin:t.heightPin,rotation:t.rotationAngle}).map(({pin:s,at:[r,o],side:a})=>{const c=_e(r),l=_e(o);return{pin:s,px:c,py:l,x:e.x(c),z:e.z(l),side:a}})}const Ho={0:"top",90:"right",180:"bottom",270:"left"},hx={0:[0,0],90:[1,0],180:[1,1],270:[0,1]};function dx(i,t){const e=t.pinDescription[i.pin];return e?i.side==="right"||i.side==="bottom"?`${e}:${i.pin}`:`${i.pin}:${e}`:String(i.pin)}function Ah(i,t,e,n){const s=i.x1-i.x0,r=i.z1-i.z0,o=Math.min(40,2048/Math.max(s,r)),a=Wn(s*o,r*o,(c,l,d)=>{var b;const h=A=>(A-i.x0)*o,u=A=>(A-i.z0)*o;if(c.fillStyle=n.background,c.fillRect(0,0,l,d),n.pads)for(const A of e)c.fillStyle="#d8b25a",c.beginPath(),c.arc(h(A.x),u(A.z),.85*o,0,Math.PI*2),c.fill();if(n.notchColor){const A=Ho[t.rotationAngle],[L,S]=A==="top"?[l/2,0]:A==="bottom"?[l/2,d]:A==="left"?[0,d/2]:[l,d/2];c.fillStyle=n.notchColor,c.beginPath(),c.arc(L,S,1*o,0,Math.PI*2),c.fill();const[T,I]=hx[t.rotationAngle];c.beginPath(),c.arc(T?l-1.1*o:1.1*o,I?d-1.1*o:1.1*o,.45*o,0,Math.PI*2),c.fill()}const f=.6*o,g=(n.pads?1.2:.35)*o;c.fillStyle=n.labelColor,c.font=`600 ${f}px ${hr}`;for(const A of e){const L=dx(A,t),S=h(A.x),T=u(A.z);if(A.side==="left"||A.side==="right"){c.textBaseline="middle",c.textAlign=A.side==="left"?"left":"right";const I=A.side==="left"?Math.max(0,S)+g:Math.min(l,S)-g;c.fillText(L,I,T,l/2-g*1.5)}else{c.textAlign="center",c.textBaseline=A.side==="top"?"top":"bottom";const I=A.side==="top"?Math.max(0,T)+g:Math.min(d,T)-g;c.fillText(L,S,I,q*o*.95)}}c.save();const _=(b=n.nameShift)!=null?b:0,m=Ho[t.rotationAngle],[p,M]=m==="top"?[0,d]:m==="bottom"?[0,-d]:m==="left"?[l,0]:[-l,0];c.translate(l/2+p*_,d/2+M*_);const x=d>l;x&&c.rotate(-Math.PI/2);const y=x?d:l,E=x?l:d;c.fillStyle=n.text,yh(c,t.name,y*(_?.9-2.2*_:.62),Math.min(E*.22,2.2*o),"700"),c.textAlign="center",c.textBaseline="middle",c.fillText(t.name,0,0),c.restore()});return new qe({map:a,roughness:n.pads?.45:.6})}function Rh(i,t){return[i,i,t,i,i,i]}function aa(i){const t=i.map(n=>n.x),e=i.map(n=>n.z);return{x0:Math.min(...t),x1:Math.max(...t),z0:Math.min(...e),z1:Math.max(...e)}}function ux(i,t,e){const n=new at,s=t.rotationAngle===0||t.rotationAngle===180,r=aa(e),o=.95,a=1.6,c=1.15,l=(b,A)=>{const L=(b+A)/2,S=Math.max(a/2,(A-b)/2-o);return[L-S,L+S]},[d,h]=s?l(r.x0,r.x1):[r.x0-c,r.x1+c],[u,f]=s?[r.z0-c,r.z1+c]:l(r.z0,r.z1),g={x0:d,x1:h,z0:u,z1:f},_=.55,m=3.2,p=i.standard("dip-epoxy",{color:"#1b1d20",roughness:.62}),M=Ah(g,t,e,{background:"#1b1d20",text:"#aab3bd",labelColor:"#7f8a96",notchColor:"#0c0d0f"});n.add(i.box(h-d,m,f-u,Rh(p,M),new v((d+h)/2,_+m/2,(u+f)/2)));const x=1.3,y=.4,E=.25;for(const b of e){const A=i.leadMaterial,L=b.side==="left"||b.side==="top"?-1:1;if(b.side==="left"||b.side==="right"){const S=L<0?d:h,T=Math.abs(b.x-S)+E/2;n.add(i.box(T,E,1.1,A,new v((S+b.x)/2+L*E/4,x,b.z))),n.add(i.box(E,x-y,1.1,A,new v(b.x,(x+y)/2,b.z))),n.add(i.box(E,y-Ot,.5,A,new v(b.x,(y+Ot)/2,b.z)))}else{const S=L<0?u:f,T=Math.abs(b.z-S)+E/2;n.add(i.box(1.1,E,T,A,new v(b.x,x,(S+b.z)/2+L*E/4))),n.add(i.box(1.1,x-y,E,A,new v(b.x,(x+y)/2,b.z))),n.add(i.box(.5,y-Ot,E,A,new v(b.x,(y+Ot)/2,b.z)))}}return n}function fx(i,t,e){const n=new at,s=t.rotationAngle===0||t.rotationAngle===180,r=aa(e),o=1.3,a=1.27,c=2.2,l=Ho[t.rotationAngle],d=s?{x0:r.x0-o,x1:r.x1+o,z0:r.z0-a-(l==="top"?c:0),z1:r.z1+a+(l==="bottom"?c:0)}:{x0:r.x0-a-(l==="left"?c:0),x1:r.x1+a+(l==="right"?c:0),z0:r.z0-o,z1:r.z1+o},h=1.6,u=yr,f=u-h,g=i.standard("module-solder",{color:"#d7dbe0",metalness:1,roughness:.22});for(const S of e){oa(i,n,S.x,S.z,t.mounting==="wire-legs");const T=i.ball(new v(S.x,u,S.z),.8,g);T.scale.y=.45,n.add(T)}const _=i.standard("module-pcb",{color:"#1f4fa3",roughness:.45}),m=Ah(d,t,e,{background:"#1f4fa3",text:"#f1f5f9",labelColor:"#e8eef6",pads:!0,nameShift:.3}),p=(d.x0+d.x1)/2,M=(d.z0+d.z1)/2;n.add(i.box(d.x1-d.x0,h,d.z1-d.z0,Rh(_,m),new v(p,f+h/2,M)));const x=i.box(7,1.2,7,i.standard("qfp",{color:"#202327",roughness:.55}),new v(p,u+.6,M));x.rotation.y=Math.PI/4,n.add(x);const y=i.standard("usb-shell",{color:"#c9cfd6",metalness:1,roughness:.25}),E=7.5,b=2.7,A=9,L=(S,T,I)=>I?S+A/2-1:T-A/2+1;return l==="top"||l==="bottom"?n.add(i.box(E,b,A,y,new v(p,u+b/2,L(d.z0,d.z1,l==="top")))):n.add(i.box(A,b,E,y,new v(L(d.x0,d.x1,l==="left"),u+b/2,M))),n}function px(i,t){const e=lx(i,t);if(e.length===0)return null;for(const a of e)i.solder(a.px,a.py);const n=Jh(t.category,t.name),s=n?fx(i,t,e):ux(i,t,e);if(t.mounting!=="socket"&&t.mounting!=="removable")return s;const r=n?Ms:4.2,o=ra(i,e.map(a=>({dx:a.x/q,dy:a.z/q})),r);if(!n){const{x0:a,x1:c,z0:l,z1:d}=aa(e),h=t.rotationAngle%180===0;for(const u of h?[l,d]:[a,c])o.add(i.box(h?c-a:1.6,2,h?1.6:d-l,i.blackPlasticMaterial,new v(h?(a+c)/2:u,2,h?u:(l+d)/2)))}return s.position.y=r,o.add(s),o}function sl(i,t,e){const n=Math.min(1,Math.max(0,(e-i)/(t-i)));return n*n*(3-2*n)}function mx(i,t){const e=Math.min(t,1-t)*i.length,n=i.radius*.45,s=e>=n?1:Math.sqrt(Math.max(0,1-Math.pow(1-e/n,2)));return i.radius*i.shape(t)*s}function rl(i,t,e,n){const s=Math.max(4,Math.round((e-t)*60)),r=[];for(let o=0;o<=s;o++){const a=t+(e-t)*o/s;r.push(new tt(mx(i,a)+n,a*i.length))}return new _i(r,28)}function gx(i,t){var s;const e=new at,n=new pt(rl(t,0,1,0),t.material);n.castShadow=!0,e.add(n);for(const r of(s=t.bands)!=null?s:[]){const o=i.standard(`band:${r.color}`,{color:r.color,roughness:.5}),a=new pt(rl(t,r.at-r.width/2,r.at+r.width/2,.04),o);e.add(a)}return e}const _x=1;function ca(i,t,e){const n=new at,s=gx(i,e);if(t>=e.length+_x*2){const r=e.radius+.35,o=(t-e.length)/2;s.rotation.z=-Math.PI/2,s.position.set(o,r,0),n.add(s),n.add(i.lead([new v(0,Ot,0),new v(0,r,0),new v(o+.3,r,0)])),n.add(i.lead([new v(t,Ot,0),new v(t,r,0),new v(o+e.length-.3,r,0)]))}else{const o=1+e.length,a=o+.9;s.position.set(0,1,0),n.add(s),n.add(i.lead([new v(0,Ot,0),new v(0,1+.3,0)])),n.add(i.lead([new v(0,o-.3,0),new v(0,a,0),new v(t,a,0),new v(t,Ot,0)]))}return n}const ol=[.192,.357,.52,.77],xx="#2b2118";function vx(i){return 1-.14*(sl(.2,.3,i)*(1-sl(.7,.8,i)))}function Mx(i,t,e){const n=e?pi(e,"\u03A9"):void 0,s=n!==void 0&&n>0?td(n):void 0,r=s?[s.digit1,s.digit2,s.multiplier,s.tolerance]:ol.map(()=>xx);return ca(i,t,{length:6.2,radius:1.2,shape:vx,material:i.standard("resistor-body",{color:"#d6bd94",roughness:.6}),bands:ol.map((o,a)=>({at:o,width:.08,color:r[a]}))})}function yx(i,t){return ca(i,t,{length:4.4,radius:1.1,shape:()=>1,material:i.standard("diode-body",{color:"#2b2f34",roughness:.35}),bands:[{at:.84,width:.12,color:"#cfd4da"}]})}const Sx=[.21,.4,.59,.78];function bx(i,t){return ca(i,t,{length:6.6,radius:1.45,shape:e=>.84+.16*Math.max(...Sx.map(n=>Math.max(0,1-Math.abs(e-n)/.085))),material:i.standard("inductor-body",{color:"#3f3a34",roughness:.45})})}function Sr(i,t,e,n,s=0){const r=new at,o=t/2,a=Math.min(o,e),c=Math.min(.8,n);for(const[l,d]of[[0,o-a],[t,o+a]]){const h=[new v(l,Ot,0),new v(l,c,0),new v(d,n,0)];s>0&&h.push(new v(d,n+s,0)),r.add(i.lead(h))}return r}function wx(i,t,e){var d;const n=new at,s=_a.diameter/2,r=_a.thickness/2,o=2.2+s,a=new pt(new sn(1,32,20),i.standard("ceramic-body",{color:"#d99a4e",roughness:.62}));a.scale.set(s,s*.94,r),a.position.set(t/2,o,0),a.castShadow=!0,n.add(a),n.add(Sr(i,t,1.25,o-s*.7));const c=e?pi(e,"F"):void 0,l=c!==void 0&&c>0&&(d=ed(c))!=null?d:e;if(l)for(const h of[1,-1]){const u=Xe(l,2.8,1.5,"#3a2410");u.position.set(t/2,o,h*(r+.005)),h<0&&(u.rotation.y=Math.PI),n.add(u)}return n}function Ex(i,t,e,n){const s=new at,r=e.diameter/2,o=e.height,a=.5,c=t/2,l=[new tt(0,0),new tt(r-.35,0),new tt(r,.3),new tt(r,o-1.5),new tt(r-.22,o-1.15),new tt(r,o-.8),new tt(r,o-.3),new tt(r-.3,o),new tt(0,o)],d=i.standard("electrolytic-sleeve",{color:"#34618f",roughness:.32}),h=new pt(new _i(l,40),d);h.position.set(c,a,0),h.castShadow=!0,s.add(h);const u=Wn(256,256,(y,E,b)=>{y.fillStyle="#c3c9d1",y.fillRect(0,0,E,b),y.strokeStyle="#6b737d",y.lineWidth=7,y.lineCap="round",y.beginPath();for(const A of[-90,30,150]){const L=A*Math.PI/180;y.moveTo(E/2,b/2),y.lineTo(E/2+Math.cos(L)*E*.36,b/2+Math.sin(L)*b*.36)}y.stroke()}),f=new pt(new Pe(r-.3,r-.3,.02,40),[i.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35}),new qe({map:u,metalness:.8,roughness:.35}),i.standard("electrolytic-top-edge",{color:"#c3c9d1",metalness:.8,roughness:.35})]);f.position.set(c,a+o+.005,0),s.add(f);const g=o-2,_=Wn(64,512,(y,E,b)=>{y.fillStyle="#dfe6ee",y.fillRect(0,0,E,b),y.fillStyle="#34618f";for(let A=b*.12;A<b*.95;A+=b*.16)y.fillRect(E*.28,A,E*.44,b*.022)}),m=1.1,p=new pt(new Pe(r+.03,r+.03,g,12,1,!0,Math.PI*1.5-m/2,m),new qe({map:_,roughness:.32,side:xe}));p.position.set(c,a+.4+g/2,0),s.add(p);const M=n?pi(n,"F"):void 0,x=M!==void 0?mr(M,"F"):n;if(x){const y=g/5/r,E=Wn(128,640,(A,L,S)=>{A.translate(L/2,S/2),A.rotate(-Math.PI/2),A.fillStyle="#e8eef5",A.textAlign="center",A.textBaseline="middle",A.font=`600 ${L*.62}px Inter, Arial, sans-serif`,A.fillText(x,0,0,S*.9)}),b=new pt(new Pe(r+.03,r+.03,g,12,1,!0,-y/2,y),new qe({map:E,transparent:!0,roughness:.32,depthWrite:!1}));b.position.copy(p.position),s.add(b)}return s.add(Sr(i,t,e.leadPitch/2,a+.2)),s}function al(i,t,e,n=5){var A;const s=new at,r=t/2,o=n/5,a=2.5*o,c=sd(n)/2,l=2.2,d=1*o,h=5.1*o,u=-2.5*o,f=Math.sqrt(c*c-u*u),g=Math.atan2(-f,u),_=new Ze;_.moveTo(u,-f),_.absarc(0,0,c,g,-g,!1),_.lineTo(u,-f);const m=new Be(_,{depth:d,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=[new tt(a,0),new tt(a,h)];for(let L=1;L<=10;L++){const S=L/10*Math.PI/2;p.push(new tt(Math.cos(S)*a,h+Math.sin(S)*a))}let M;if(e==="rgb"){const L=Wn(96,8,(S,T,I)=>{["#ef4444","#22c55e","#3b82f6"].forEach((z,G)=>{S.fillStyle=z,S.fillRect(G*T/3,0,T/3,I)})});M=new tr({map:L,emissiveMap:L,emissive:"#ffffff",emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.85})}else if(e){const L=(A=Ll(e))!=null?A:e;M=new tr({color:L,emissive:L,emissiveIntensity:.3,roughness:.12,clearcoat:1,transparent:!0,opacity:.8})}else M=new tr({color:"#eef3f8",roughness:.08,clearcoat:1,transparent:!0,opacity:.45});const x=new pt(m,M);x.position.set(r,l,0);const y=new pt(new _i(p,40),M);y.position.set(r,l+d,0);for(const L of[x,y])L.castShadow=!0,s.add(L);s.add(Sr(i,t,1.27,l,3.4*o));const E=Math.min(r,1.27),b=i.standard("led-frame",{color:"#bfc5cc",metalness:1,roughness:.3});return s.add(i.box(1.5*o,1.1*o,.4,b,new v(r-E+.35*o,l+4*o,0))),s.add(i.box(.6*o,.6*o,.4,b,new v(r+E-.1,l+3.8*o,0))),s}const Tx=.06,Ax={resistor:"#25292f",capacitor:"#b88a55",led:"#eef0ea",diode:"#2b2f34",plain:"#3a4046"};function Rx(i,t,e,n,s){var _,m,p;const r=nd[e.smd],o=e.led?"led":e.symbol==="resistor"?"resistor":e.symbol==="capacitor"?"capacitor":(_=e.leadLabels)!=null&&_.includes("K")?"diode":"plain",a=new at,c=t/2,l=r.length-2*r.terminal,d=((m=e.leadLabels)==null?void 0:m[0])==="K"?-1:1,h=o==="capacitor"?1:o==="led"?.75:r.height,u=i.standard(`smd-body:${o}`,{color:Ax[o],roughness:o==="capacitor"?.7:.45});if(r.shape==="sod"){const x=r.terminal+.5;for(const E of[-1,1])a.add(i.box(x,.15,r.terminalWidth,i.leadMaterial,new v(c+E*(r.length/2-x/2),.15/2,0)));a.add(i.box(l,h-.1,r.width,u,new v(c,.1+(h-.1)/2,0)));const y=i.standard("smd-band",{color:"#cfd4da",roughness:.5});a.add(i.box(.35,.02,r.width*.98,y,new v(c+d*(l/2-.45),h+.01,0)))}else{a.add(i.box(l,h,r.width,u,new v(c,h/2,0)));for(const M of[-1,1])a.add(i.box(r.terminal,h+.03,r.width+.03,i.leadMaterial,new v(c+M*(r.length/2-r.terminal/2),(h+.03)/2,0)))}if(o==="resistor"){const M=n?pi(n,"\u03A9"):void 0,x=M!==void 0?id(M):void 0;if(x){const y=Xe(x,l*.9,r.width*.75,"#eef2f6");y.rotation.x=-Math.PI/2,y.position.set(c,h+.005,0),a.add(y)}}else if(o==="led"){const M=s&&s!=="rgb"?(p=Ll(s))!=null?p:s:void 0,x=new v(l*.55,.12,r.width*.7);if(s==="rgb")["#ef4444","#22c55e","#3b82f6"].forEach((E,b)=>{const A=i.standard(`smd-lens:${E}`,{color:E,emissive:E,emissiveIntensity:.35,roughness:.2});a.add(i.box(x.x/3,x.y,x.z,A,new v(c+(b-1)*x.x/3,h+x.y/2,0)))});else{const E=i.standard(`smd-lens:${M!=null?M:"clear"}`,M?{color:M,emissive:M,emissiveIntensity:.35,roughness:.2,transparent:!0,opacity:.9}:{color:"#f4f6f8",roughness:.15,transparent:!0,opacity:.75});a.add(i.box(x.x,x.y,x.z,E,new v(c,h+x.y/2,0)))}const y=i.standard("smd-cathode-mark",{color:"#22c55e",roughness:.5});a.add(i.box(.2,.02,r.width*.8,y,new v(c+d*(l/2-.25),h+.01,0)))}const f=new at;f.add(a),f.rotation.x=Math.PI,f.position.y=Ie-Tx;const g=new at;return g.add(f),g}function Px(i,t){const e=new at;return e.add(i.box(Math.max(2,t*.6),2,2,i.blackPlasticMaterial,new v(t/2,1.5,0))),e.add(Sr(i,t,Math.max(1,t*.3),.5)),e}function Cx(i,t){const{frame:e}=i,n=e.point(t.startX,t.startY),s=e.point(t.endX,t.endY),r=n.distanceTo(s);if(r<.01)return null;i.solder(t.startX,t.startY),i.solder(t.endX,t.endY);let o;const a=Qh(t.definitionId),c=a==null?void 0:a.can;if(a!=null&&a.smd)o=Rx(i,r,a,t.value,t.color);else if(c)o=Ex(i,r,c,t.value);else switch(t.definitionId){case"resistor":o=Mx(i,r,t.value);break;case"zener-diode":case"schottky-diode":case"diode":o=yx(i,r);break;case"inductor":o=bx(i,r);break;case"ceramic-capacitor":o=wx(i,r,t.value);break;case"led":o=al(i,r,t.color);break;case"led-3mm":o=al(i,r,t.color,3);break;default:o=Px(i,r)}return o.position.copy(n),o.rotation.y=-Math.atan2(s.z-n.z,s.x-n.x),o}function Lx(i,t){const e=new at,n=Bt(t),s=5,r=2.5,o=i.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(i.box(n.width,s,n.depth,i.blackPlasticMaterial,new v(n.centerX,s/2,n.centerZ)));const a=(c,l,d,h=i.blackPlasticMaterial)=>{const u=yt(c,l,h,new v(d,r,n.centerZ));return u.rotation.z=Math.PI/2,u};return e.add(a(3,1,n.right+.5)),e.add(a(1.8,.1,n.right+1.01,o)),te(e,i,t.pinOffsets,.6,.8,.4),e}function Dx(i,t){const e=new at,[n,s]=t.pinOffsets.map(({dx:I,dy:z})=>({x:I*q,z:z*q})),r=(n.z+s.z)/2,o=.4,a=17.5,c=26.5,l=48.5,d=1.4,h=o+a,u=o+a/2,f=n.x-1.4*q,g=f-8,_=g,m=_-l,p=(m+_)/2,M=i.standard("battery-9v-jacket",{color:"#1f2a3a",roughness:.45}),x=i.standard("battery-9v-stripe",{color:"#e8a33a",roughness:.45}),y=i.standard("battery-9v-metal",{color:"#b9c1ca",metalness:.95,roughness:.3}),E=(I,z=u,G=r)=>new v(I,z,G);e.add(i.box(l-2*d,a,c,M,E(p)));for(const I of[m+d/2,_-d/2])e.add(i.box(d,a-.3,c-.3,y,E(I)));for(const I of[-1,1])e.add(i.box(l-2*d,.12,.8,x,E(p,h+.06,r+I*(c/2-2.5))));ye(e,"9V",18,11,E(p-1.5,h+.02),"#f1f5f9"),ye(e,"+",3,3,E(_-4.2,h+.02,n.z),"#f1f5f9"),ye(e,"\u2212",3,3,E(_-4.2,h+.02,s.z),"#f1f5f9"),e.add(i.box(f-g,14,24,i.blackPlasticMaterial,E((g+f)/2)));const b=i.standard("battery-snap-red",{color:"#d63a32",roughness:.5}),A=i.standard("battery-snap-black",{color:"#232529",roughness:.5}),L=.65,S=2.4,T=1;for(const[I,z]of[[n,b],[s,A]]){const G=[E(f-.5,u,I.z),E(I.x-S,u,I.z)];for(let C=1;C<=6;C++){const N=C/6*Math.PI/2;G.push(E(I.x-S+S*Math.sin(N),u-S+S*Math.cos(N),I.z))}G.push(E(I.x,T,I.z)),e.add(i.bentWire(G,L,z)),e.add(i.lead([E(I.x,T+.5,I.z),E(I.x,Ot,I.z)]))}return e}function cl(i,t){const e=new at,n=m=>new v(0,m,0),s=i.standard("post-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),r=i.standard(`post-plastic:${t}`,{color:t,roughness:.45}),o=i.standard(`post-knurl:${t}`,{color:t,roughness:.5,flatShading:!0}),a=i.standard("post-hole",{color:"#0c0e11",roughness:.9}),c=1.2;e.add(i.box(2.4,c-Ot,.5,i.leadMaterial,n((c+Ot)/2))),e.add(yt(3.2,.5,s,n(c+.25))),e.add(yt(2,3.2,s,n(c+.5+1.6)));const l=new pt(new Pe(6.3,6.3,2.6,6),s);l.rotation.y=Math.PI/6,l.position.copy(n(c+.5+1.3)),l.castShadow=!0,e.add(l);const d=c+3.1,h=5,u=11;e.add(yt(4.5,h,r,n(d+h/2)));const f=d+h,g=new pt(new Pe(5.5,5.5,u,24),o);g.position.copy(n(f+u/2)),g.castShadow=!0,e.add(g);const _=f+u;return e.add(yt(4.4,.4,r,n(_+.2))),e.add(yt(2.45,.2,s,n(_+.5))),e.add(yt(1.9,.3,a,n(_+.55))),e}function Ix(i,t,e){const n=new at,s=f=>new v(0,f,0),r=i.standard("spacer-brass",{color:"#efb64d",metalness:.72,roughness:.32}),o=i.standard("spacer-nut",{color:"#c5ccd3",metalness:.8,roughness:.36}),a=i.standard("spacer-bore",{color:"#36200e",roughness:.9}),c=new Ze;for(let f=0;f<6;f++){const g=f*Math.PI/3,_=(e-.14)*Math.cos(g),m=(e-.14)*Math.sin(g);f===0?c.moveTo(_,m):c.lineTo(_,m)}c.closePath();const l=new Zi;l.absarc(0,0,1.5,0,Math.PI*2,!0),c.holes.push(l);const d=new pt(new Be(c,{depth:t-.24,bevelThickness:.12,bevelSize:.12,bevelSegments:1}),r);d.rotation.x=-Math.PI/2,d.position.y=.12,d.castShadow=!0,n.add(d);const h=[];for(let f=0;f<=14;f++)h.push(new tt(f%2?1.24:1.39,t-.15-f*.25));n.add(new pt(new _i(h,24),a)),n.add(yt(1.4,.2,a,s(t-3.7)));const u=new pt(new Pe(e,e,2.4,6),o);u.rotation.y=Math.PI/6,u.position.y=Ie-1.2,u.castShadow=!0,n.add(u),n.add(yt(1.25,6,r,s(-3)));for(let f=-5.8;f<Ie-2.4;f+=.5)n.add(yt(1.5,.24,r,s(f)));return n}const Ph="#1c1f23",li="#c7ced6",br="#2a5fbf",_n="#d9b45b",Ux="#b98a5f",Nx="#0c1116",hi="#40464e",jt=(i,t,e,n,s,r,o=0)=>({kind:"box",x:i,z:t,w:e,d:n,h:s,color:r,on:o}),Fe=(i,t,e,n,s,r=0)=>({kind:"box",x:i,z:t,w:e,d:n,h:s,color:li,metal:!0,on:r}),le=(i,t,e,n,s=1,r=0)=>jt(i,t,e,n,s,Ph,r),Re=(i,t,e,n,s,r=!1,o=0)=>({kind:"can",x:i,z:t,r:e,h:n,color:s,metal:r,on:o}),ee=(i,t,e,n,s,r=0,o)=>({kind:"text",x:i,z:t,w:e,d:n,text:s,on:r,color:o}),Ce=(...i)=>i.map(([t,e])=>jt(t,e,1.6,.8,.5,Ux)),cn=(i,...t)=>t.flatMap(([e,n])=>[Re(e,n,i+.35,.03,_n,!0),Re(e,n,i,.04,Nx)]),ll=(i,t)=>[jt(i,t,9.5,4.8,5,br),Re(i-3.4,t,.95,.3,_n,!0,5),jt(i-3.4,t,1.5,.28,.32,hi,5)],Ox=(i,t)=>[jt(i,t,3.6,3.6,1.8,br),Re(i,t,1.05,.25,_n,!0,1.8),jt(i,t,1.6,.28,.27,hi,1.8)],hl=(i,t)=>[Re(i,t,1.6,1.1,br),Re(i,t,.95,.15,_n,!0,1.1),jt(i,t,1.5,.26,.17,hi,1.1)],lo=(i,t,e,n)=>[jt(i,t,e,e,n,"#2b2e33"),Re(i,t,e*.4,.06,"#b6793d",!0,n),Re(i,t,e*.24,.1,"#3b3f45",!1,n)],ho=(i,t,e,n)=>[Re(i,t,e,n,"#1d2733"),Re(i,t,e*.88,.05,li,!0,n),jt(i,t,e*1.5,.18,.07,"#6c7681",n),jt(i,t,.18,e*1.5,.07,"#6c7681",n)],Fx=(i,t,e,n,s,r)=>[jt(i,t,e*n,s,r,"#218454"),...Array.from({length:e},(o,a)=>{const c=i+(a-(e-1)/2)*n;return[Re(c,t-.8,n*.34,.08,"#0b261b",!1,r),Re(c,t-.8,n*.27,.14,li,!0,r),jt(c,t-.8,n*.42,.34,.16,hi,r)]}).flat()];function uo(i,t,e,n,s,r=!1,o=0){const c=[],l=r?n:e,d=r?e:n;for(let h=0;h<s;h++){const u=-l/2+h*l/(s-1);if(c.push(r?jt(i,t+u,d,.55,.05,_n,o):jt(i+u,t,.55,d,.05,_n,o)),h===s-1)continue;const f=(h%2===0?1:-1)*(d-.55)/2,g=l/(s-1),_=u+g/2;c.push(r?jt(i+f,t+_,.55,g+.55,.05,_n,o):jt(i+_,t+f,g+.55,.55,.05,_n,o))}return c}const zx=(i,t,e)=>{i.fillStyle="#05101a",i.fillRect(0,0,t,e),i.fillStyle="#f6d24b",i.fillRect(t*.06,e*.08,t*.6,e*.1),i.fillStyle="#58c8ee",[[.06,.8],[.06,.66],[.06,.74],[.06,.5]].forEach(([n,s],r)=>i.fillRect(t*n,e*(.32+r*.16),t*s,e*.07))},Bx=(i,t,e)=>{i.fillStyle="#2146b0",i.fillRect(0,0,t,e);const n=16,s=2,r=t*.052,o=e*.38,a=(t-n*r)/(n+1),c=(e-s*o)/(s+1),l=["PERFBOARD","DESIGNER"];i.textAlign="center",i.textBaseline="middle",i.font=`600 ${o*.82}px monospace`;for(let d=0;d<s;d++)for(let h=0;h<n;h++){const u=a+h*(r+a),f=c+d*(o+c);i.fillStyle="#3a5fd0",i.fillRect(u,f,r,o);const g=l[d][h];g&&(i.fillStyle="#f4f7ff",i.fillText(g,u+r/2,f+o/2))}},dl=()=>[...cn(1.1,[-11.6,-11.8],[11.6,-11.8],[-11.6,11.8],[11.6,11.8]),jt(0,1.4,26.6,19.5,1,"#080b0f"),{kind:"screen",x:0,z:.4,w:21.8,d:11,paint:zx,on:1},jt(0,12.6,7,2.2,.15,"#c98a33")],Ch={"oled-ssd1306-i2c":dl(),"oled-ssd1306-spi":dl(),"lcd-1602":[...cn(1.5,[-37.5,-15.5],[37.5,-15.5],[-37.5,15.5],[37.5,15.5]),{kind:"box",x:0,z:1,w:71,d:26,h:6.5,color:"#3a4048",metal:!0},{kind:"screen",x:0,z:1,w:64.5,d:14,paint:Bx,on:6.5}],"mpu6050-gy521":[...cn(1.2,[-8.4,-5.9],[8.4,-5.9]),le(0,-1.4,4,4,.9),le(5.4,1.9,3,1.6,1.1),...Ce([-5.2,-3.2],[-5.2,-1],[5.2,-3.2],[5.2,-1]),ee(-1.5,3.3,11,2.2,"GY-521")],"bme280-i2c":[...cn(1,[-3.9,-6],[3.9,-6]),Fe(0,-3,2.5,2.5,.9),le(0,.9,2.8,1.4,.9),...Ce([-3.7,.9],[3.7,.9]),ee(0,3.4,9,1.9,"BME280")],"bmp280-6pin":[...cn(1,[-6,-4.4],[6,-4.4]),Fe(0,-3,2,2,.8),...Ce([-3.6,-1],[3.6,-1]),ee(0,1.3,10,2,"BMP280")],"ads1115-module":[...cn(1.2,[-12.2,-7.2],[12.2,-7.2]),le(0,-3,3.6,2,1),...Ce([-6.5,.4],[-4.4,.4],[4.4,.4],[6.5,.4]),ee(0,3.6,14,2.6,"ADS1115")],"esp-01":[...uo(-1.9,-8.9,7.6,4.8,5,!0),le(0,-1.6,4.6,4.6,.9),ee(0,-1.6,4,1.4,"8266",.9,"#c8d0d8"),le(1,4,3.2,1.6,1.2),Fe(-4.8,-1.9,1.8,2.6,.9)],nrf24l01:[...uo(10.9,0,4.8,12.4,6),le(.2,-2,3.6,3.6,.9),Fe(-.5,3.9,8.6,3,2.3),ee(-.5,3.9,7,1.7,"16.000",2.3,hi),...Ce([5.4,-5],[5.4,-3.4],[5.4,-.5],[-4.8,-5],[-4.8,-3.4])],"hc-05":[jt(0,-6.1,12.7,24,.9,"#2d7d58"),...uo(0,-14.8,9.6,3.6,7,!1,.9),le(0,-7.2,5.6,5.6,.8,.9),le(0,-.2,4.6,2.2,.8,.9),ee(0,9.2,9,2.4,"HC-05"),le(-3.8,12.9,2.4,1.5,1),Fe(3.8,12.9,2.8,2.4,1.2)],"gps-neo6m":[...cn(1.5,[-11,-16],[11,-16],[-11,13.2],[11,13.2]),Fe(0,-5.4,12.6,12.2,2.4),ee(0,-5.4,9,2.2,"NEO-6M",2.4,hi),Fe(-3,4.7,5,3.2,1.6),jt(5.9,4.4,2.6,2.6,.5,_n),Re(5.9,4.4,.8,.8,li,!0,.5),ee(0,12.3,7,2.2,"GPS")],"ds3231-module":[...cn(1.5,[-9,-17],[9,-17]),Re(0,-8.2,7.8,3.2,"#b7bec6",!0),Re(0,-8.2,6,.06,"#dbe0e5",!0,3.2),ee(0,-8.2,8,2.4,"CR2032",3.28,hi),le(-1,4.7,8.2,5.4,1.9),ee(-1,4.7,7,1.8,"DS3231",1.9,"#c8d0d8"),le(6.6,3.9,3,2.2,1.2),...Ce([-7.4,10],[-5.3,10],[5.3,10],[7.4,10]),ee(0,13.2,7,2.2,"RTC")],"microsd-module":[...cn(1.3,[-10.4,-19.4],[10.4,-19.4],[-10.4,13.2],[10.4,13.2]),Fe(0,-11.6,15.2,17.2,1.8),jt(0,-12.6,11.2,10.6,.06,"#20242a",1.8),ee(0,-12.6,8.5,2.4,"microSD",1.87),jt(0,-4.6,13.2,2.6,.06,"#8b949e",1.8),le(-3,3.9,4.6,2.8,1.2),le(4.6,3.9,3,1.8,1.1),...Ce([-3,8.4],[1.5,8.4],[5,8.4]),ee(0,12.8,12,2.6,"SD CARD")],"lm2596-module":[...ho(-16,0,3.8,7.5),...ho(16,0,3.8,7.5),...lo(-5.7,-3.1,8.6,4),le(5.4,-2.7,6.6,4.4,1.8),Fe(5.4,-6,4.4,1.4,.45),ee(5.4,-2.7,5.6,1.6,"LM2596",1.8,"#c8d0d8"),...ll(-3,6),le(9.2,5.6,3,2.4,1.4)],"mp1584-module":[...lo(4.3,-.5,6.3,3),le(-3.4,-2.7,3.6,2.4,1),ee(-3.4,-2.7,3.2,1,"1584",1,"#c8d0d8"),...Ox(-5,3),...Ce([-.2,3],[-.2,4.6])],"mt3608-module":[...lo(-6.8,0,6.3,3),le(1.2,-3,2.8,1.8,1),ee(1.2,-3,2.5,.8,"3608",1,"#c8d0d8"),...ll(6,2.6),...Ce([-1,1.6],[-1,3.4],[10.5,-3.8],[10.5,-2.2])],"tp4056-module":[Fe(-10,0,5.6,7.4,2.8),jt(-12.85,0,.12,5.4,1.4,"#20242a",.7),le(-.7,0,4.4,3.2,1.4),ee(-.7,0,3.8,1.1,"TP4056",1.4,"#c8d0d8"),jt(-.7,-5.4,1.2,.8,.5,"#ef4444"),jt(1.5,-5.4,1.2,.8,.5,"#3b82f6"),le(6.4,-2.3,2.8,1.8,1),le(6.4,2.3,2.3,2.3,1),...Ce([-2.8,5.4],[-.7,5.4],[1.4,5.4])],a4988:[le(0,-2,5,5,.9),ee(0,-2,4.4,1.3,"A4988",.9,"#c8d0d8"),...hl(0,6.3),...Ce([-2.7,-7.1],[0,-7.1],[2.7,-7.1])],drv8825:[le(0,2,5,5,.9),ee(0,2,4.4,1,"DRV8825",.9,"#c8d0d8"),...hl(0,-6.3),...Ce([-2.7,7.1],[0,7.1],[2.7,7.1])],"relay-module":[jt(0,-4.2,15.2,19,15.5,br),ee(0,-6.4,12,2.6,"SONGLE",15.5),ee(0,-2.6,12.5,2.2,"SRD-05VDC",15.5),...Fx(0,-20.4,3,6.35,7.6,10),le(-4,10.7,2.6,1.7,1),Fe(2,10,3,2,1.2),Re(7,10.6,.65,.7,"#ef4444"),...Ce([-4.5,14.6],[-1,14.6],[3,14.6]),ee(0,18.7,10,2.8,"RELAY")],"dfplayer-mini":[Fe(0,-5.4,12.7,10.2,1.8),jt(0,-6.2,9.6,6.6,.06,"#20242a",1.8),ee(0,-6.2,5,2.4,"TF",1.87),le(0,4.4,4.9,3.2,1.2),...Ce([-4.6,8.5],[-1.5,8.5],[1.5,8.5],[4.6,8.5])],"arduino-pro-mini":[{kind:"box",x:0,z:0,w:7,d:7,h:1.2,color:Ph,turn:Math.PI/4},ee(0,0,4,1.4,"328P",1.2,"#c8d0d8"),Fe(0,-10.5,4,2.8,1.3),Re(0,-10.5,.85,.4,"#2a2f36",!1,1.3),Fe(0,10.8,3.4,1.8,.9),...Ce([-2,13.3],[0,13.3],[2,13.3]),...Array.from({length:6},(i,t)=>Re((t-2.5)*q,-15.2,.6,.03,_n,!0)),ee(0,6.6,8,1.9,"PRO MINI")],"micro-usb-breakout":[Fe(0,-4.7,6.9,5.3,2.7),jt(0,-7.4,5.2,.12,1.3,"#20242a",.7),...cn(1.3,[-6,.1],[6,.1]),ee(0,2,6,2.2,"USB")],"pir-hc-sr501":[...cn(1,[-14,0],[14,0]),jt(0,0,24.2,24.2,3,"#ecece5"),{kind:"dome",x:0,z:0,r:11.5,h:11,color:"#f8f8f3",on:3}],"usb-c-power-breakout":[{kind:"pill",x:0,z:-2.49,w:8.94,d:7.32,h:3.26,color:li,metal:!0},{kind:"pill",x:0,z:-6.2,w:7,d:.14,h:2.1,color:"#20242a",on:.58},...Ce([-3.63,2.03],[3.63,2.03])],"pam8403-module":[le(-.8,-6.6,7.9,4.6,1.6),ee(-.8,-6.6,6.6,1.6,"PAM8403",1.6,"#c8d0d8"),...ho(-3.4,1.4,3,5.4),...Ce([5.6,-10],[5.6,-7.6],[5.6,-4.4],[4.6,1.2],[4.6,3]),jt(-1.4,9.3,12.4,9.4,9,"#1c8a78"),Fe(6.1,9.3,2.6,9.4,9),{kind:"rod",x:7.4,z:9.3,r:3.4,length:3.4,color:li,metal:!0,on:4.5},{kind:"rod",x:10.8,z:9.3,r:3,length:11,color:"#dfe3e8",metal:!0,on:4.5}]};function Hx(i){return i in Ch}function Gx(i,t,e,n){var c,l,d;const s=Th(i,e,"",n),r=Bt(e),o=(h,u,f)=>new v(r.centerX+h,yr+u,r.centerZ+f),a=(h,u=!1)=>i.standard(`breakout:${h}:${u}`,u?{color:h,metalness:1,roughness:.3}:{color:h,roughness:.55});for(const h of(c=Ch[t])!=null?c:[]){const u=(l=h.on)!=null?l:0;if(h.kind==="box"){const f=i.box(h.w,h.h,h.d,a(h.color,h.metal),o(h.x,u+h.h/2,h.z));h.turn&&(f.rotation.y=h.turn),s.add(f)}else if(h.kind==="can")s.add(yt(h.r,h.h,a(h.color,h.metal),o(h.x,u+h.h/2,h.z)));else if(h.kind==="screen"){const g=Wn(h.w*24,h.d*24,h.paint),_=new pt(new pn(h.w,h.d),new qe({map:g,roughness:.3,emissive:"#ffffff",emissiveMap:g,emissiveIntensity:.25}));_.rotation.x=-Math.PI/2,_.position.copy(o(h.x,u+.02,h.z)),s.add(_)}else if(h.kind==="rod"){const f=yt(h.r,h.length,a(h.color,h.metal),o(h.x+h.length/2,u,h.z));f.rotation.z=Math.PI/2,s.add(f)}else if(h.kind==="dome"){const f=i.standard(`breakout-dome:${h.color}`,{color:h.color,roughness:.4,flatShading:!0}),g=new pt(new sn(h.r,16,6,0,Math.PI*2,0,Math.PI/2),f);g.scale.y=h.h/h.r,g.position.copy(o(h.x,u,h.z)),g.castShadow=!0,s.add(g)}else if(h.kind==="pill"){const f=a(h.color,h.metal),g=h.h/2,_=Math.max(0,h.w-h.h);s.add(i.box(_,h.h,h.d,f,o(h.x,u+g,h.z)));for(const m of[-1,1]){const p=yt(g,h.d,f,o(h.x+m*_/2,u+g,h.z));p.rotation.x=Math.PI/2,s.add(p)}}else ye(s,h.text,h.w,h.d,o(h.x,u+.02,h.z),(d=h.color)!=null?d:"#eef3f8")}return s}function Vx(i,t,e){var g;const n=new at,s=Bt(t),r=20,o=1.6,a=2.5,c=.8,l=a+r/2,d=i.standard("sr04-pcb",{color:(g=t.bodyColor)!=null?g:"#1a4fa0",roughness:.45}),h=i.standard("sr04-can",{color:li,metalness:1,roughness:.3}),u=i.standard("sr04-mesh",{color:"#30353c",roughness:.85});n.add(i.box(s.width,r,o,d,new v(s.centerX,l,c)));for(const _ of t.pinOffsets){const m=_.dx*q;oa(i,n,m,_.dy*q,e,a+1.5)}for(const _ of[-1,1]){const m=yt(8,12,h,new v(s.centerX+_*13,l,c+6.8));m.rotation.x=Math.PI/2,n.add(m);const p=yt(6.6,.1,u,new v(s.centerX+_*13,l,c+12.85));p.rotation.x=Math.PI/2,n.add(p)}n.add(i.box(8,3,1.8,h,new v(s.centerX,l+5.6,c+1.7)));const f=Xe("HC-SR04",9,2.4,"#eef3f8");return f.position.set(s.centerX,l,c+.82),n.add(f),n}function Wx(i,t){const e=new at,n=Bt(t),s=.5,r=3.2,o=s+r,a=i.standard("bridge-epoxy",{color:"#1b1d20",roughness:.62});e.add(i.box(n.width,r,n.depth,a,new v(n.centerX,s+r/2,n.centerZ))),te(e,i,t.pinOffsets,s+1,.5,.3);for(const{dx:c,dy:l}of t.pinOffsets){const d=c*2.54,h=d<n.centerX?n.left:n.right;e.add(i.box(Math.abs(d-h)+.3,.3,.8,i.leadMaterial,new v((d+h)/2,s+1,l*2.54)))}return ye(e,"DF10M",n.width*.7,1.6,new v(n.centerX,o+.01,n.centerZ),"#aab3bd"),e}function kx(i,t){const e=new at,n=Bt(t),s=Math.min(n.width,n.depth)/2,r=1.2,o=9.5,a=new Ze;a.absarc(0,0,s,0,Math.PI*2,!1);const c=new Zi;c.absarc(0,0,1.2,0,Math.PI*2,!0),a.holes.push(c);const l=new Be(a,{depth:o,bevelEnabled:!1,curveSegments:32});l.rotateX(-Math.PI/2);const d=new pt(l,i.blackPlasticMaterial);return d.position.set(n.centerX,r,n.centerZ),d.castShadow=!0,e.add(d),e.add(yt(s-.2,.3,i.blackPlasticMaterial,new v(n.centerX,r+.15,n.centerZ))),ye(e,"+",1.8,1.8,new v(n.centerX-s*.62,r+o+.01,n.centerZ)),t.pinOffsets.forEach((h,u)=>{const f=n.centerX+(u===0?-3.25:3.25);e.add(i.lead([new v(h.dx*q,Ot,h.dy*q),new v(h.dx*q,.2,h.dy*q),new v(f,r+.3,n.centerZ)]))}),e}function ul(i,t,e){const n=new at,s=Bt(t),r=1.2,o=e.diameter*.75,a=i.standard(`cell-wrap-${e.wrap}`,{color:e.wrap,roughness:.4}),c=i.standard("cell-metal",{color:"#c3c9d0",metalness:.95,roughness:.28});n.add(i.box(s.width,r,s.depth,i.blackPlasticMaterial,new v(s.centerX,r/2,s.centerZ)));for(const u of[-1,1])n.add(i.box(1.6,o,s.depth,i.blackPlasticMaterial,new v(s.centerX+u*(s.width/2-.8),r+o/2,s.centerZ))),n.add(i.box(s.width,o*.5,1,i.blackPlasticMaterial,new v(s.centerX,r+o*.25,s.centerZ+u*(s.depth/2-.5))));const l=e.plusTowardRight.length,d=s.depth/l,h=r+e.diameter/2+.3;return e.plusTowardRight.forEach((u,f)=>{const g=s.back+(f+.5)*d,_=yt(e.diameter/2,e.length-1.5,a,new v(s.centerX,h,g));_.rotation.z=Math.PI/2,n.add(_);const m=s.centerX+(u?1:-1)*(e.length/2-.75),p=yt(e.diameter*.2,1.5,c,new v(m,h,g));p.rotation.z=Math.PI/2,n.add(p)}),te(n,i,t.pinOffsets,r*.5,.8,.4),n}function Xx(i,t,e){const n=new at,s=Bt(t),r=1,o=5.5,a=i.standard("resonator-orange",{color:"#d78736",roughness:.6});n.add(i.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=Xe(e||"4.00",s.width*.8,1.6,"#47321c");return c.position.set(s.centerX,r+o*.6,s.front+.01),n.add(c),t.pinOffsets.forEach((l,d)=>{n.add(i.lead([new v(l.dx*q,Ot,l.dy*q),new v(l.dx*q,.2,l.dy*q),new v(s.centerX+(d-1)*2.5,r+.2,s.centerZ)]))}),n}function Yx(i,t){const e=new at,n=Bt(t),s=2.2,r=3.2,o=n.centerX+.4,a=i.standard("coin-cell",{color:"#c3c9d0",metalness:.95,roughness:.28}),c=i.standard("coin-clip",{color:"#d8dde3",metalness:.9,roughness:.3});e.add(yt(Math.min(n.width,n.depth)/2,s,i.blackPlasticMaterial,new v(n.centerX,s/2,n.centerZ))),e.add(yt(10,r,a,new v(o,s+r/2,n.centerZ))),ye(e,"CR2032 +",11,2.6,new v(o,s+r+.01,n.centerZ),"#5b6570");const d=t.pinOffsets[0].dx*q;return e.add(i.box(8,.4,4,c,new v(d+3.2,s+r+.25,n.centerZ))),e.add(i.box(.4,s+r,4,c,new v(d-.6,(s+r)/2,n.centerZ))),te(e,i,t.pinOffsets,s*.5,.6,.4),e}function qx(i,t,e){const n=new at,s=Bt(t),r=.8,o=3.5,a=i.standard("crystal-can",{color:"#c3c9d0",metalness:.95,roughness:.3}),c=(l,d,h,u)=>{const f=d/2,g=(l-d)/2,_=new Ze;_.absarc(g,0,f,-Math.PI/2,Math.PI/2,!1),_.absarc(-g,0,f,Math.PI/2,Math.PI*1.5,!1),_.closePath();const m=new Be(_,{depth:h,bevelEnabled:!1,curveSegments:24});m.rotateX(-Math.PI/2);const p=new pt(m,a);p.position.set(s.centerX,u,s.centerZ),p.castShadow=!0,n.add(p)};return c(s.width,s.depth,.45,r),c(s.width-.5,s.depth-.5,o-.35,r+.35),ye(n,e||"HC-49US",s.width*.72,1.5,new v(s.centerX,r+o+.01,s.centerZ),"#424951"),t.pinOffsets.forEach((l,d)=>{n.add(i.lead([new v(l.dx*q,Ot,l.dy*q),new v(l.dx*q,.2,l.dy*q),new v(s.centerX+(d===0?-2.44:2.44),r+.2,s.centerZ)]))}),n}function Zx(i,t){const e=Math.sqrt(i*i-t*t),n=Math.asin(t/i),s=new Ze;return s.moveTo(-e,t),s.lineTo(e,t),s.absarc(0,0,i,n,-n,!0),s.lineTo(-e,-t),s.absarc(0,0,i,Math.PI+n,Math.PI-n,!0),s}function fl(i,t,e,n,s,r,o){const a=new pt(new Be(Zx(i,t),{depth:e,bevelEnabled:!1,curveSegments:16}),o);return a.rotation.y=Math.PI/2,a.position.set(n,s,r),a.castShadow=!0,a}function Kx(i,t){const e=new at,n=t.pinOffsets.map(({dx:y,dy:E})=>new v(y*q,0,E*q)),s=(n[0].z+n[n.length-1].z)/2,r=10.05,o=7.55,a=.3,c=a+o,l=n[0].x-.9*q,d=4.9,h=25.1-d,u=l-d,f=u-h,g=i.standard("motor-can",{color:"#b9c1ca",metalness:.9,roughness:.35}),_=i.standard("motor-cap",{color:"#e9e4d6",roughness:.6}),m=i.standard("motor-tab",{color:"#d9c27a",metalness:.9,roughness:.35}),p=i.standard("motor-vent",{color:"#3b3f45",roughness:.8}),M=i.standard("motor-shaft",{color:"#dfe3e8",metalness:.9,roughness:.25}),x=(y,E,b,A)=>{const L=yt(y,E,A,new v(b+E/2,c,s));return L.rotation.z=Math.PI/2,L};e.add(fl(r,o,h,f,c,s,g)),e.add(fl(r-.35,o-.3,d,u,c,s,_)),e.add(i.box(1.4,.1,4,p,new v(u+d*.55,c+o-.25,s))),e.add(x(3.075,1.7,f-1.7,g)),e.add(x(1,8,f-8,M));for(const y of n){const E=l-.5,b=y.x+.6;e.add(i.box(b-E,.4,2.2,m,new v((E+b)/2,c,y.z))),e.add(i.lead([new v(y.x,c+.2,y.z),new v(y.x,Ot,y.z)]))}return e}function $x(i,t){const e=new at,n=Bt(t),s=10.7,r=6.5,o=3.5,a=i.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(i.box(n.width-o,s-.6,n.depth-.4,i.blackPlasticMaterial,new v(n.left+(n.width-o)/2,(s-.6)/2,n.centerZ))),e.add(i.box(o,s,n.depth,i.blackPlasticMaterial,new v(n.right-o/2,s/2,n.centerZ)));const c=(l,d,h,u=a)=>{const f=yt(l,d,u,new v(h,r,n.centerZ));return f.rotation.z=Math.PI/2,f};e.add(c(3.2,.1,n.right+.01)),e.add(c(1,1.2,n.right-.5,i.leadMaterial));for(const l of t.pinOffsets){const d=l.dx*q,h=l.dy*q,u=h>=n.back&&h<=n.front;e.add(i.lead(u?[new v(d,Ot,h),new v(d,.6,h)]:[new v(d,Ot,h),new v(d,3,h),new v(d,3,n.back+.3)]))}return e}function pl(i,t,e,n,s){const r=new at,o=Bt(t),a=1,c=i.standard(`dht-${e}`,{color:e,roughness:.6}),l=i.standard("dht-vent",{color:"#30353c",roughness:.8});r.add(i.box(o.width,n,o.depth,c,new v(o.centerX,a+n/2,o.centerZ)));const d=Math.max(3,Math.floor(o.width/2.4)),h=Math.max(3,Math.floor(n*.55/2.4));for(let f=0;f<d;f++)for(let g=0;g<h;g++){const _=o.left+(f+.5)*o.width/d,m=a+n*.92-(g+.5)*2.4;r.add(i.box(1.2,1.5,.06,l,new v(_,m,o.front+.02)))}const u=Xe(s,o.width*.7,1.8,"#4b5563");return u.position.set(o.centerX,a+n*.2,o.front+.01),r.add(u),te(r,i,t.pinOffsets,a+.3,.5,.3),r}function Jx(i,t){const e=new at,n=Bt(t),s=.5,r=4.5,o=s+r,a=i.standard("dip-switch-red",{color:"#b5282e",roughness:.5}),c=i.standard("dip-switch-actuator",{color:"#f5efe2",roughness:.55});return e.add(i.box(n.width,r,n.depth,a,new v(n.centerX,s+r/2,n.centerZ))),[...new Set(t.pinOffsets.map(d=>d.dx))].sort((d,h)=>d-h).forEach((d,h)=>{const u=d*q;e.add(i.box(1.8,.08,3.1,i.blackPlasticMaterial,new v(u,o+.02,n.centerZ))),e.add(i.box(1.45,.75,1.25,c,new v(u,o+.4,n.centerZ+.7))),ye(e,String(h+1),1.7,1.1,new v(u,o+.01,n.front-.9))}),ye(e,"ON",Math.min(n.width-1,4),1.1,new v(n.centerX,o+.01,n.back+1)),te(e,i,t.pinOffsets,s+.3),e}function jx(i,t){const e=new at,n=Bt(t),s=9.55,r=7,o=.5,a=11,c=o+a/2,l=n.left+s,d=l+r,h=i.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3}),u=i.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),f=i.standard("pot-body",{color:"#2d3138",roughness:.55}),g=s*.45,_=s-g+1;e.add(i.box(_,a,n.depth,f,new v(n.left+_/2,c,n.centerZ))),e.add(i.box(g,a+.3,n.depth+.2,h,new v(l-g/2,c,n.centerZ)));const m=(p,M,x,y)=>{const E=yt(p,M,y,new v(x+M/2,c,n.centerZ));return E.rotation.z=Math.PI/2,E};return e.add(m(3.5,r,l,h)),e.add(m(3,n.right-d,d,u)),e.add(i.box(.5,6.1,.7,i.blackPlasticMaterial,new v(n.right-.1,c,n.centerZ))),te(e,i,t.pinOffsets,o+.2,.9,.4),e}function Qx(i,t){const e=new at,n=Bt(t),s=4.85,r=2,o=4.5,a=r+o,c=i.standard("mic-can",{color:"#9aa3ad",metalness:.9,roughness:.35}),l=i.standard("mic-felt",{color:"#1d2025",roughness:.95});return e.add(yt(s,o,c,new v(n.centerX,r+o/2,n.centerZ))),e.add(yt(s-.9,.08,l,new v(n.centerX,a+.04,n.centerZ))),te(e,i,t.pinOffsets,r+.2,.45,.45),e}function tv(i,t,e){const n=new at,s=Bt(t),r=1,o=6.5,a=i.standard("film-capacitor-red",{color:"#b62a32",roughness:.5});n.add(i.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const c=e?pi(e,"F"):void 0,l=c!==void 0?mr(c,"F"):e||"MKS 2",d=Xe(l,s.width*.84,1.5,"#f0d9b1");return d.position.set(s.centerX,r+o*.58,s.front+.01),n.add(d),ye(n,"WIMA",s.width*.8,1.3,new v(s.centerX,r+o+.01,s.centerZ),"#f0d9b1"),t.pinOffsets.forEach((h,u)=>{n.add(i.lead([new v(h.dx*q,Ot,h.dy*q),new v(h.dx*q,.2,h.dy*q),new v(s.centerX+(u===0?-2.5:2.5),r+.2,s.centerZ)]))}),n}function ev(i,t){const e=new at,n=Bt(t),s=2,r=8,o=8.7,a=15.6,c=s+r+o,l=E=>new v(n.centerX,E,n.centerZ),d=i.standard("footswitch-base",{color:"#1d4f94",roughness:.5}),h=i.standard("footswitch-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),u=i.standard("footswitch-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),f=i.standard("footswitch-cap",{color:"#dfe3e8",metalness:.9,roughness:.25});e.add(i.box(n.width,r,n.depth,d,l(s+r/2))),e.add(i.box(a,o,a,h,l(s+r+o/2)));const g=9;e.add(yt(6,g,u,l(c+g/2))),e.add(yt(7.6,.6,h,l(c+2.2)));const _=new pt(new Pe(8.1,8.1,2.4,6),h);_.rotation.y=Math.PI/6,_.position.copy(l(c+3.8)),_.castShadow=!0,e.add(_);const m=c+g,p=2.4,M=3;e.add(yt(3.2,p,h,l(m+p/2)));const x=m+p;e.add(yt(4.7,M,f,l(x+M/2)));const y=new pt(new sn(4.7,32,12,0,Math.PI*2,0,Math.PI/2),f);y.scale.y=.3,y.position.copy(l(x+M)),y.castShadow=!0,e.add(y);for(const{dx:E,dy:b}of t.pinOffsets)e.add(i.box(1.9,s-Ot,.5,i.leadMaterial,new v(E*q,(s+Ot)/2,b*q)));return e}function nv(i,t,e){const n=new at,s=Bt(t),r=.4,o=3.2,a=r+o,c=a+3.4,l=i.standard("fuse-clip",{color:"#cfd5db",metalness:.9,roughness:.3}),d=i.standard("fuse-glass",{color:"#d9eef7",roughness:.08,transparent:!0,opacity:.45}),h=i.standard("fuse-element",{color:"#8f9aa5",metalness:.8,roughness:.4});n.add(i.box(s.width,o,s.depth,i.blackPlasticMaterial,new v(s.centerX,r+o/2,s.centerZ)));for(const f of[-1,1])n.add(i.box(1.2,c+2.8-a,s.depth,i.blackPlasticMaterial,new v(s.centerX+f*(s.width/2-.6),(a+c+2.8)/2,s.centerZ)));const u=(f,g,_,m=l)=>{const p=yt(f,g,m,new v(_,c,s.centerZ));return p.rotation.z=Math.PI/2,p};n.add(u(2.3,15,s.centerX,d)),n.add(u(.12,15,s.centerX,h));for(const f of[-1,1]){const g=s.centerX+f*7.4;n.add(u(2.5,5.2,g)),n.add(i.box(4,c-a,.35,l,new v(g,(a+c)/2,s.centerZ-2.6))),n.add(i.box(4,c-a,.35,l,new v(g,(a+c)/2,s.centerZ+2.6)))}if(e){const f=Xe(e,s.width*.4,1.6,"#e2e8f0");f.position.set(s.centerX,r+o/2,s.front+.01),n.add(f)}te(n,i,t.pinOffsets,r+.3,.8,.5);for(const f of t.pinOffsets){const g=f.dx*q,_=s.centerX+Math.sign(g-s.centerX)*7.4;n.add(i.box(Math.abs(g-_)+.8,.35,1.6,l,new v((g+_)/2,a+.18,s.centerZ)))}return n}function iv(i,t){const e=new at,n=Bt(t),s=1.2,r=6.95,o=i.standard("ir-receiver-body",{color:"#17191c",roughness:.35}),a=n.depth-1,c=n.back;e.add(i.box(n.width,r,a,o,new v(n.centerX,s+r/2,c+a/2)));const l=new pt(new sn(1,24,16,0,Math.PI*2,0,Math.PI/2),o);return l.rotation.x=Math.PI/2,l.scale.set(1.9,1.1,2.1),l.position.set(n.centerX,s+r*.62,c+a),l.castShadow=!0,e.add(l),te(e,i,t.pinOffsets,s+.3,.5,.4),e}function sv(i,t){const e=new at,n=Bt(t),s=7,r=1.5,o=.6,a=i.standard("jst-nylon",{color:"#efe6cc",roughness:.6}),c=i.standard("jst-pin",{color:"#d9c27a",metalness:.9,roughness:.35});e.add(i.box(n.width,r,n.depth,a,new v(n.centerX,r/2,n.centerZ)));const l=s-r,d=r+l/2;e.add(i.box(n.width,l,o,a,new v(n.centerX,d,n.front-o/2))),e.add(i.box(o,l,n.depth,a,new v(n.left+o/2,d,n.centerZ))),e.add(i.box(o,l,n.depth,a,new v(n.right-o/2,d,n.centerZ)));const h=Math.min(2.4,n.width*.3),u=(n.width-h)/2;for(const f of[-1,1])e.add(i.box(u,l,o,a,new v(n.centerX+f*(h+u)/2,d,n.back+o/2)));for(const f of t.pinOffsets)e.add(i.box(.64,s-.5-r,.64,c,new v(f.dx*q,r+(s-.5-r)/2,f.dy*q)));return te(e,i,t.pinOffsets,r,.64,.64),e}const ml={4:[["1","2","3","A"],["4","5","6","B"],["7","8","9","C"],["*","0","#","D"]],3:[["1","2","3"],["4","5","6"],["7","8","9"],["*","0","#"]]};function rv(i,t){var I;const e=new at,n=Bt(t),s=t.pinOffsets.map(({dx:z,dy:G})=>new v(z*q,0,G*q)),r=s.length-4,o=(s[0].x+s[s.length-1].x)/2,a=70,c=77,l=1,d=.3,h=d+l,u=n.back,f=u+c,g=i.standard("keypad-face",{color:"#1d2026",roughness:.7}),_=i.standard("keypad-ribbon",{color:"#56606c",roughness:.5}),m=i.standard("keypad-trace",{color:"#c9cfd6",metalness:.6,roughness:.4}),p=i.standard("keypad-socket-hole",{color:"#05070a",roughness:.9});e.add(i.box(a,l,c,g,new v(o,d+l/2,u+c/2)));const M=6.5,x=3,y=(a-2*M-(r-1)*x)/r,E=(c-2*M-3*x)/4;((I=ml[r])!=null?I:ml[4]).forEach((z,G)=>z.forEach((C,N)=>{const B=o-a/2+M+N*(y+x)+y/2,K=u+M+G*(E+x)+E/2,H=/[A-D]/.test(C),X=C==="*"||C==="#",J=H?"#d6453d":X?"#2f6fdb":"#e9ecef";e.add(i.box(y,.3,E,i.standard(`keypad-key:${J}`,{color:J,roughness:.55}),new v(B,h+.15,K))),ye(e,C,y*.6,E*.6,new v(B,h+.32,K),H||X?"#ffffff":"#1c1f23")}));const b=-3*q,A=.5*q,L=2.5,S=(s.length-.4)*q,T=b-f+1;e.add(i.box(S,.2,T,_,new v(o,d+.1,f-.5+T/2)));for(const z of s)e.add(i.box(.5,.05,T,m,new v(z.x,d+.22,f-.5+T/2)));e.add(i.box(s.length*q,L,A-b,i.blackPlasticMaterial,new v(o,d+L/2,(b+A)/2)));for(const z of s)e.add(i.box(.9,.05,.9,p,new v(z.x,d+L+.02,z.z))),e.add(i.lead([new v(z.x,d+L-.4,z.z),new v(z.x,Ot,z.z)]));return e}function ov(i,t){const e=new at,n=Bt(t),s=i.standard("jumper-blue",{color:"#2458bc",roughness:.48});e.add(i.box(n.width,5.8,n.depth,s,new v(n.centerX,5.5,n.centerZ))),e.add(i.box(n.width,.45,n.depth+.25,s,new v(n.centerX,8.4,n.centerZ)));const r=i.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28});for(const o of t.pinOffsets){const a=o.dx*q,c=o.dy*q;e.add(i.box(q-.06,2.5,q-.06,i.blackPlasticMaterial,new v(a,1.25,c))),e.add(i.box(.64,3.2-Ot,.64,r,new v(a,(3.2+Ot)/2,c)))}return e}function av(i,t){const e=new at,n=Bt(t),s=.5,r=8.5,o=s+r,a=i.standard("latching-housing",{color:"#2b4a73",roughness:.5}),c=i.standard("latching-plunger",{color:"#e5e7eb",roughness:.45});return e.add(i.box(n.width,r,n.depth,a,new v(n.centerX,s+r/2,n.centerZ))),e.add(i.box(3.6,4,3.6,c,new v(n.centerX,o+2,n.centerZ))),e.add(i.box(2.2,.06,2.2,i.standard("latching-plunger-top",{color:"#cbd0d6",roughness:.5}),new v(n.centerX,o+4.03,n.centerZ))),te(e,i,t.pinOffsets,s+.3,.5,.3),e}function cv(i,t){const e=new at,n=Bt(t),s=2.55,r=1.8,o=2,a=r+o,c=i.standard("ldr-ceramic",{color:"#d4b98a",roughness:.7}),l=i.standard("ldr-face",{color:"#f0dbb3",roughness:.65}),d=i.standard("ldr-track",{color:"#aa4e27",roughness:.65});e.add(yt(s,o,c,new v(n.centerX,r+o/2,n.centerZ))),e.add(yt(s-.2,.08,l,new v(n.centerX,a+.04,n.centerZ)));const h=[];for(let u=0;u<7;u++){const f=(u-3)*.55,g=Math.sqrt(Math.pow(s-.5,2)-f*f),_=u%2===0?1:-1;h.push(new v(n.centerX-_*g,a+.12,n.centerZ+f)),h.push(new v(n.centerX+_*g,a+.12,n.centerZ+f))}return e.add(i.bentWire(h,.1,d)),t.pinOffsets.forEach((u,f)=>{e.add(i.lead([new v(u.dx*q,Ot,u.dy*q),new v(u.dx*q,.4,u.dy*q),new v(n.centerX+(f===0?-1.7:1.7),r+.3,n.centerZ)]))}),e}function lv(i,t){const e=new at,n=Bt(t),s=.5,r=8,o=s+r,a=i.standard("bargraph-housing",{color:"#2a2a2e",roughness:.6}),c=i.standard("bargraph-red",{color:"#d02a3a",emissive:"#d02a3a",emissiveIntensity:.18,roughness:.35});e.add(i.box(n.width,r,n.depth,a,new v(n.centerX,s+r/2,n.centerZ)));const l=[...new Set(t.pinOffsets.map(d=>d.dx))];for(const d of l)e.add(i.box(1.3,.1,n.depth*.45,c,new v(d*q,o+.04,n.centerZ)));return te(e,i,t.pinOffsets,s+.3,.5,.3),e}function gl(i,t,e){const n=new at,s=Bt(t),r=y=>new v(s.centerX,y,s.centerZ),o=i.blackPlasticMaterial,a=i.standard("panel-button-nut",{color:"#c4cad2",metalness:.95,roughness:.3}),c=i.standard("panel-button-collar",{color:"#8e98a3",metalness:.6,roughness:.45}),l=i.standard(`panel-button-cap:${e}`,{color:e,roughness:.4}),d=1.5,h=9,u=7,f=d+h,g=f+u;n.add(yt(4.6,h,o,r(d+h/2))),n.add(yt(3.5,u,o,r(f+u/2)));const _=new pt(new Pe(5.9,5.9,2.2,6),a);_.rotation.y=Math.PI/6,_.position.copy(r(f+3)),_.castShadow=!0,n.add(_);const m=1.4,p=3.2;n.add(yt(5,m,c,r(g+m/2)));const M=g+m-.4;n.add(yt(4.3,p,l,r(M+p/2)));const x=new pt(new sn(4.3,32,12,0,Math.PI*2,0,Math.PI/2),l);x.scale.y=.25,x.position.copy(r(M+p)),x.castShadow=!0,n.add(x);for(const{dx:y,dy:E}of t.pinOffsets)n.add(i.box(.5,d-Ot,2.4,i.leadMaterial,new v(y*q,(d+Ot)/2,E*q)));return n}function hv(i,t){const e=new at,n=Bt(t),s=3,r=2.92,o=.4,a=15,c=n.right-r,l=n.left+s,d=o+a/2,h=i.blackPlasticMaterial,u=i.standard("jack-chrome",{color:"#dfe3e8",metalness:1,roughness:.2}),f=i.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(i.box(c-l,a,n.depth,h,new v((c+l)/2,d,n.centerZ))),e.add(i.box(s,a*.72,11.4,h,new v(n.left+s/2,d,n.centerZ)));const g=(p,M,x,y)=>{const E=yt(p,M,y,new v(x+M/2,d,n.centerZ));return E.rotation.z=Math.PI/2,E};e.add(g(4.35,r,c,u)),e.add(g(5.2,.5,c,u)),e.add(g(3.2,.1,n.right,f));const _=(c+l)/2,m=o+a+.01;return ye(e,"6.35",9,3.4,new v(_,m,n.centerZ-1.2),"#8b949e"),ye(e,t.id==="phone-jack-stereo"?"STEREO":"MONO",9,2,new v(_,m,n.centerZ+2),"#8b949e"),te(e,i,t.pinOffsets,o+.3,.9,.4),e}function _l(i,t){const e=new at,n=Bt(t),s=.6,r=2.3;e.add(i.box(n.width,r,n.depth,i.blackPlasticMaterial,new v(n.centerX,s+r/2,n.centerZ))),e.add(i.box(n.width-.3,.35,n.depth-.3,i.leadMaterial,new v(n.centerX,s+r,n.centerZ)));const o=Math.min(n.width,n.depth)*.28;e.add(yt(o+.3,.25,i.blackPlasticMaterial,new v(n.centerX,s+r+.22,n.centerZ))),e.add(yt(o,1.8,i.standard("button-red",{color:"#d9413c",roughness:.45}),new v(n.centerX,s+r+1,n.centerZ)));for(const a of[-1,1])for(const c of[-1,1])e.add(yt(.25,.12,i.blackPlasticMaterial,new v(n.centerX+a*(n.width/2-.65),s+r+.22,n.centerZ+c*(n.depth/2-.65))));return te(e,i,t.pinOffsets,s+.4),e}function dv(i,t){var f;const e=new at,n=Bt(t),s=10,r=13,o=.4,a=n.left+s,c=o+6.5,l=i.standard(`rca-housing:${t.id}`,{color:(f=t.bodyColor)!=null?f:"#1c1f23",roughness:.55}),d=i.standard("rca-nickel",{color:"#d3d8de",metalness:1,roughness:.25}),h=i.standard("barrel-hole",{color:"#07080a",roughness:.9});e.add(i.box(s,r,n.depth,l,new v(n.left+s/2,o+r/2,n.centerZ)));const u=(g,_,m,p)=>{const M=yt(g,_,p,new v(m+_/2,c,n.centerZ));return M.rotation.z=Math.PI/2,M};return e.add(u(4.15,n.right-a,a,d)),e.add(u(1.6,.1,n.right,h)),e.add(u(2.6,.06,n.right,l)),e.add(u(1.5,.12,n.right,h)),te(e,i,t.pinOffsets,o+.3,2*q*.16,.3),e}function uv(i,t,e){const n=new at,s=Bt(t),r=.4,o=10.8,a=i.standard("relay-blue",{color:"#24658d",roughness:.48});n.add(i.box(s.width-.2,.8,s.depth-.2,i.blackPlasticMaterial,new v(s.centerX,r+.4,s.centerZ))),n.add(i.box(s.width,o,s.depth,a,new v(s.centerX,r+.7+o/2,s.centerZ)));const c=r+.7+o+.01;ye(n,"G5V-2",s.width*.75,2.2,new v(s.centerX,c,s.centerZ-1.8)),ye(n,e||"DPDT RELAY",s.width*.75,1.5,new v(s.centerX,c,s.centerZ+1.2));const l=t.pinOffsets[0];return n.add(yt(.45,.03,i.blackPlasticMaterial,new v(l.dx*q,c,l.dy*q))),te(n,i,t.pinOffsets,r+.3,.5,.4),n}function fv(i,t){const e=new at,n=t.pinOffsets.reduce((d,h)=>d+h.dx*q,0)/t.pinOffsets.length,s=3,r=.7,o=4.5,a=2.5,c=new tr({color:"#eef3f8",transparent:!0,opacity:.38,roughness:.12,clearcoat:1,depthWrite:!1});e.add(yt(2.9,r,c,new v(n,s+r/2,0))),e.add(yt(a,o,c,new v(n,s+r+o/2,0)));const l=new pt(new sn(a,32,16,0,Math.PI*2,0,Math.PI/2),c);return l.position.set(n,s+r+o,0),l.castShadow=!0,e.add(l),t.pinOffsets.forEach((d,h)=>{const u=n+(h-1.5)*1.27;e.add(i.lead([new v(d.dx*q,Ot,d.dy*q),new v(d.dx*q,1.2,d.dy*q),new v(u,s,0),new v(u,s+2.3,0)]))}),["#ef4444","#22c55e","#3b82f6"].forEach((d,h)=>{const u=i.standard(`rgb-emitter:${d}`,{color:d,emissive:d,emissiveIntensity:.3,roughness:.3});e.add(i.box(.7,.5,.8,u,new v(n+(h-1)*1.1,s+2.5,.15)))}),e}function pv(i,t){const e=new at,n=Bt(t),s=1.5,r=11,o=2,a=s+r+o,c=i.blackPlasticMaterial,l=i.standard("rocker-top",{color:"#2d3137",roughness:.6}),d=i.standard("rocker-mark",{color:"#eef2f5",roughness:.5});e.add(i.box(19,r,13,c,new v(n.centerX,s+r/2,n.centerZ))),e.add(i.box(n.width,o,n.depth,c,new v(n.centerX,s+r+o/2,n.centerZ)));const h=new at;h.position.set(n.centerX,a,n.centerZ),h.rotation.z=.12;const u=2;h.add(i.box(18,3,12,l,new v(0,u-1.5,0))),h.add(i.box(.7,.08,4,d,new v(-4.5,u+.04,0)));const f=new pt(new xn(1.1,1.65,32),d);f.rotation.x=-Math.PI/2,f.position.set(4.5,u+.03,0),h.add(f),e.add(h);for(const{dx:g,dy:_}of t.pinOffsets)e.add(i.box(.8,s-Ot,2.8,i.leadMaterial,new v(g*q,(s+Ot)/2,_*q)));return e}function mv(i,t){const e=new at,n=Bt(t),s=.5,r=4.4,o=2.1,a=s+r+o,c=i.standard("encoder-metal",{color:"#b9c1ca",metalness:.9,roughness:.35}),l=i.standard("encoder-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45});e.add(i.box(n.width-.4,r,n.depth-.4,i.blackPlasticMaterial,new v(n.centerX,s+r/2,n.centerZ))),e.add(i.box(n.width,o,n.depth,c,new v(n.centerX,s+r+o/2,n.centerZ)));const d=5,h=13;e.add(yt(3.5,d,c,new v(n.centerX,a+d/2,n.centerZ)));const u=a+d,f=h-3.5;e.add(yt(3,f,l,new v(n.centerX,u+f/2,n.centerZ))),e.add(yt(3.05,7,i.standard("encoder-knurl",{color:"#9aa3ad",metalness:.85,roughness:.6}),new v(n.centerX,u+h-3.5,n.centerZ))),e.add(i.box(4,.06,.5,i.blackPlasticMaterial,new v(n.centerX,u+h+.02,n.centerZ)));for(const g of t.pinOffsets){const _=g.dx*q,m=g.dy*q,p=Math.min(Math.max(m,n.back+.6),n.front-.6);e.add(i.lead([new v(_,Ot,m),new v(_,s+.6,m),new v(_,s+.6,p)]))}return e}function gv(i,t){const e=Math.sqrt(i*i-t*t),n=Math.acos(t/i),s=new Ze;return s.moveTo(t,-e),s.lineTo(t,e),s.absarc(0,0,i,n,2*Math.PI-n,!1),s}function _v(i,t){const e=new at,n=Bt(t),s=n.width/2,r=(E,b=0,A=0)=>new v(n.centerX+b,E,n.centerZ+A),o=i.standard("rotary-wafer",{color:"#e4dcc4",roughness:.6}),a=i.standard("rotary-body",{color:"#2a2e34",roughness:.55}),c=i.standard("rotary-metal",{color:"#c4cad2",metalness:.95,roughness:.3}),l=i.standard("rotary-thread",{color:"#9aa5b1",metalness:.9,roughness:.5}),d=i.standard("rotary-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),h=2,u=3,f=14,g=h+u+f;e.add(yt(s-.6,u,o,r(h+u/2))),e.add(yt(s,f,a,r(h+u+f/2))),e.add(i.box(2.8,1.2,3.2,a,r(g+.6,0,-10.8)));const _=.5;e.add(yt(8.2,_,c,r(g+_/2)));const m=i.box(4,_,1.6,c,r(g+_/2,8.6,-6.6));m.rotation.y=.65,e.add(m);const p=g+9.5;e.add(yt(4.75,p-g,l,r((g+p)/2)));const M=new pt(new Pe(8.1,8.1,2.4,6),c);M.rotation.y=Math.PI/6,M.position.copy(r(g+4.2)),M.castShadow=!0,e.add(M);const x=15,y=new pt(new Be(gv(3,1.5),{depth:x,bevelEnabled:!1,curveSegments:16}),d);y.rotation.x=-Math.PI/2,y.position.copy(r(p)),y.castShadow=!0,e.add(y);for(const{dx:E,dy:b}of t.pinOffsets){const A=E*q,L=b*q,S=i.box(1.6,h-Ot,.5,i.leadMaterial,new v(A,(h+Ot)/2,L));S.rotation.y=-Math.atan2(L-n.centerZ,A-n.centerX),e.add(S)}return e}const xv=.54,vv=.8;function Mv(i,t){const e=new at,n=Bt(t),[s,r]=t.pinOffsets,o=Math.abs(r.dx-s.dx)===1,a=o?xv:1,c=o?vv:1,l=.3,d=8.5*c,h=l+d,u=i.standard("terminal-green",{color:"#218454",roughness:.48}),f=i.standard("terminal-recess",{color:"#0b261b",roughness:.8});return e.add(i.box(n.width,d,n.depth,u,new v(n.centerX,l+d/2,n.centerZ))),t.pinOffsets.forEach((g,_)=>{const m=g.dx*q,p=n.back+n.depth*.43;e.add(yt(1.8*a,.1,f,new v(m,h+.02,p))),e.add(yt(1.4*a,.16,i.leadMaterial,new v(m,h+.06,p)));const M=i.box(2.4*a,.03,.35*a,f,new v(m,h+.15,p));M.rotation.y=Math.PI/5,e.add(M),e.add(i.box(3.4*a,3.2*c,.06,f,new v(m,l+3.5*c,n.front+.02))),e.add(i.box(2.5*a,.45*c,.08,i.leadMaterial,new v(m,l+2.25*c,n.front+.06))),o&&_>0&&e.add(i.box(.14,d+.02,n.depth+.02,f,new v(m-q/2,l+d/2,n.centerZ)))}),te(e,i,t.pinOffsets,l+.2,.8,.7),e}const yv=["#6d3d1e","#cf2f2a","#ee8a22"];function Sv(i,t){const e=new at,n=t.pinOffsets.map(({dx:H,dy:X})=>new v(H*q,0,X*q)),s=(n[0].z+n[n.length-1].z)/2,r=n[0].x-3*q,o=r-22.5,a=(o+r)/2,c=12,l=.6,d=15.9,h=2.5,u=4.3,f=l+d,g=f+h,_=g+u,m=o+5.9,p=i.standard("servo-case",{color:"#2f6bcf",roughness:.4}),M=i.standard("servo-ears",{color:"#2a5fb8",roughness:.4}),x=i.standard("servo-horn",{color:"#f1f3f5",roughness:.55}),y=i.standard("servo-hole",{color:"#0f1a2c",roughness:.9}),E=i.standard("servo-screw",{color:"#9aa3ad",metalness:.9,roughness:.35}),b=(H,X,J=s)=>new v(H,X,J);e.add(i.box(22.5,d,c,p,b(a,l+d/2))),e.add(i.box(32.2,h,c,M,b(a,f+h/2)));for(const H of[a-13.9,a+13.9])e.add(yt(1,.1,y,b(H,g+.03)));e.add(i.box(22.5,u,c,p,b(a,g+u/2)));const A=Xe("SG90",9,3,"#e8eef8");A.position.copy(b(a,l+8,s+c/2+.02)),e.add(A);const L=4,S=1.2,T=1.6;e.add(yt(5.9,L,p,b(m,_+L/2))),e.add(yt(2.8,2.5,p,b(m+6.4,_+1.25))),e.add(yt(2.4,S,x,b(m,_+L+S/2)));const I=_+L+S;e.add(yt(3.5,T,x,b(m,I+T/2)));const z=15,G=1.75,C=new Ze;C.moveTo(0,-2.75),C.lineTo(z,-G),C.absarc(z,0,G,-Math.PI/2,Math.PI/2,!1),C.lineTo(0,2.75),C.closePath();const N=new pt(new Be(C,{depth:T-.2,bevelEnabled:!1}),x);N.rotation.x=-Math.PI/2,N.position.copy(b(m,I)),N.castShadow=!0,e.add(N),e.add(yt(1.1,.3,E,b(m,I+T+.15)));const B=l+2,K=.5;return n.forEach((H,X)=>{var mt;const J=s+(X-(n.length-1)/2)*1.05,j=[],lt=r-.6,Y=H.x-1.1;for(let wt=0;wt<=10;wt++){const st=wt/10,dt=st*st*(3-2*st);j.push(b(lt+(Y-lt)*st,B,J+(H.z-J)*dt))}j.push(b(H.x-.35,B-.25,H.z),b(H.x,B-1.1,H.z),b(H.x,.9,H.z));const Q=new pt(ci([j],K),i.standard(`servo-wire-${X}`,{color:(mt=yv[X])!=null?mt:"#6b7280",roughness:.55}));Q.castShadow=!0,e.add(Q),e.add(i.lead([b(H.x,1.3,H.z),b(H.x,Ot,H.z)]))}),e}function xl(i,t,e=1){const n=new at,s=Bt(t),r=.6,o=7,a=r+o,c=i.standard("seven-segment-housing",{color:"#ece7df",roughness:.55}),l=i.standard("seven-segment-face",{color:"#29282b",roughness:.65}),d=i.standard("seven-segment-red",{color:"#bd2538",emissive:"#bd2538",emissiveIntensity:.14,roughness:.4});n.add(i.box(s.width,o,s.depth,c,new v(s.centerX,r+o/2,s.centerZ))),n.add(i.box(s.width-.5,.08,s.depth-.5,l,new v(s.centerX,a+.01,s.centerZ)));const h=s.width/e,u=h*.27,f=s.depth*.31,g=Math.min(h*.075,1.05),_=(m,p,M=!1)=>{const x=new Ze;x.moveTo(-m/2,0),x.lineTo(-m/2+g/2,g/2),x.lineTo(m/2-g/2,g/2),x.lineTo(m/2,0),x.lineTo(m/2-g/2,-g/2),x.lineTo(-m/2+g/2,-g/2),x.closePath();const y=new Be(x,{depth:.08,bevelEnabled:!1});y.rotateX(-Math.PI/2);const E=new pt(y,d);E.position.copy(p),M&&(E.rotation.y=Math.PI/2),n.add(E)};for(let m=0;m<e;m++){const p=s.left+m*h,M=p+h/2-h*.06;for(const x of[-f,0,f])_(u*2-g*.5,new v(M,a+.06,s.centerZ+x));for(const x of[-1,1])for(const y of[-1,1])_(f-g*.5,new v(M+x*u,a+.06,s.centerZ+y*f/2),!0);n.add(yt(g*.58,.08,d,new v(p+h-g*1.35,a+.1,s.centerZ+f)))}return te(n,i,t.pinOffsets,r+.3,.5,.4),n}function bv(i,t){const e=new at,n=Bt(t),s=.5,r=4;e.add(i.box(n.width,r,n.depth,i.leadMaterial,new v(n.centerX,s+r/2,n.centerZ))),e.add(i.box(n.width*.7,.08,n.depth*.65,i.blackPlasticMaterial,new v(n.centerX,s+r+.03,n.centerZ)));const o=n.centerX-n.width*.17;e.add(i.box(n.width*.3,2.8,n.depth*.5,i.blackPlasticMaterial,new v(o,s+r+1.4,n.centerZ)));const a=i.standard("switch-ridges",{color:"#363b42",roughness:.6});for(const c of[-.6,0,.6])e.add(i.box(.15,.15,n.depth*.5,a,new v(o+c,s+r+2.85,n.centerZ)));return te(e,i,t.pinOffsets,s+.2),e}function wv(i,t){const e=new at,n=Bt(t),s=n.width/2,r=s*.8,o=1.2,a=r*.42,c=o+r,l=L=>new v(n.centerX,L,n.centerZ),d=i.standard("speaker-steel",{color:"#8b949e",metalness:.9,roughness:.4,side:xe}),h=i.standard("speaker-frame",{color:"#c7ced6",metalness:1,roughness:.3,side:xe}),u=i.standard("speaker-paper",{color:"#26282c",roughness:.9,side:xe}),f=i.standard("speaker-surround",{color:"#3a3d42",roughness:.85,side:xe}),g=i.standard("speaker-cap",{color:"#17181b",roughness:.4});e.add(yt(s*.42,a,i.standard("speaker-magnet",{color:"#2b2e33",metalness:.6,roughness:.5}),l(o+a/2)));const _=r-a,m=new pt(new Pe(s*.95,s*.42,_,48,1,!0),d);m.position.copy(l(o+a+_/2)),m.castShadow=!0,e.add(m);const p=r*.42,M=new pt(new Pe(s*.84,s*.3,p,48,1,!0),u);M.position.copy(l(c-p/2)),e.add(M);const x=new pt(new xn(0,s*.31,48),u);x.rotation.x=-Math.PI/2,x.position.copy(l(c-p)),e.add(x);const y=new pt(new sn(s*.3,32,16,0,Math.PI*2,0,Math.PI/2),g);y.scale.y=.55,y.position.copy(l(c-p)),e.add(y);const E=new pt(new xn(s*.83,s*.92,64),f);E.rotation.x=-Math.PI/2,E.position.copy(l(c+.01)),e.add(E);const b=new pt(new xn(s*.91,s,64),h);b.rotation.x=-Math.PI/2,b.position.copy(l(c+.02)),e.add(b);const A=new pt(new Pe(s,s,.7,64,1,!0),h);return A.position.copy(l(c-.35)),A.castShadow=!0,e.add(A),te(e,i,t.pinOffsets,c-.4,.8,.4),e}const Ev=["#2f6fdb","#f28bb0","#f2c623","#f08a24","#d63a32"];function Tv(i,t){const e=Math.sqrt(i*i-t*t),n=Math.acos(t/i),s=new Ze;return s.moveTo(t,-e),s.lineTo(t,e),s.absarc(0,0,i,n,Math.PI-n,!1),s.lineTo(-t,-e),s.absarc(0,0,i,Math.PI+n,2*Math.PI-n,!1),s}function Av(i,t){const e=new at,n=t.pinOffsets.map(({dx:G,dy:C})=>new v(G*q,0,C*q)),s=(n[0].x+n[n.length-1].x)/2,r=n[0].z-1.4*q,o=14,a=r-3.5-o,c=.5,l=19,d=c+l,h=.8,u=i.standard("stepper-can",{color:"#b9c1ca",metalness:.9,roughness:.4}),f=i.standard("stepper-flange",{color:"#c4ccd4",metalness:.9,roughness:.35}),g=i.standard("stepper-cover",{color:"#2f63c7",roughness:.5}),_=i.standard("stepper-hole",{color:"#0c1116",roughness:.9}),m=i.standard("stepper-shaft",{color:"#e5e8ec",metalness:.9,roughness:.25}),p=(G,C,N)=>new v(G,C,N);e.add(yt(o,l,u,p(s,c+l/2,a)));const M=35,x=7;e.add(i.box(M,h,x,f,p(s,d+h/2,a)));for(const G of[-1,1]){const C=s+G*M/2;e.add(yt(x/2,h,f,p(C,d+h/2,a))),e.add(yt(2.1,h+.1,_,p(C,d+h/2,a)))}const y=a-8,E=1.5,b=9.5;e.add(yt(4.5,E,f,p(s,d+E/2,y)));const A=new pt(new Be(Tv(2.5,1.5),{depth:b,bevelEnabled:!1,curveSegments:12}),m);A.rotation.x=-Math.PI/2,A.position.copy(p(s,d+E,y)),A.castShadow=!0,e.add(A);const L=7.5,S=16;e.add(i.box(17,S,L,g,p(s,c+S/2,r-L/2)));const T=Xe("28BYJ-48",14,2.6,"#eef3f8");T.position.copy(p(s,c+10,r+.02)),e.add(T);const I=c+2.5,z=.5;return n.forEach((G,C)=>{var J;const N=s+(C-(n.length-1)/2)*1.2,B=r-.6,K=G.z-1.1,H=[];for(let j=0;j<=10;j++){const lt=j/10,Y=lt*lt*(3-2*lt);H.push(p(N+(G.x-N)*Y,I,B+(K-B)*lt))}H.push(p(G.x,I-.25,G.z-.35),p(G.x,I-1.1,G.z),p(G.x,.9,G.z));const X=new pt(ci([H],z),i.standard(`stepper-wire-${C}`,{color:(J=Ev[C])!=null?J:"#6b7280",roughness:.55}));X.castShadow=!0,e.add(X),e.add(i.lead([p(G.x,1.3,G.z),p(G.x,Ot,G.z)]))}),e}function Rv(i,t){const e=new at,n=Bt(t),s=4.5,r=i.standard("thermistor-coating",{color:"#737980",roughness:.62}),o=new pt(new sn(1,32,20),r);o.scale.set(n.width/2,2.5,n.depth/2),o.position.set(n.centerX,s,n.centerZ),o.castShadow=!0,e.add(o);const a=yt(.38,.04,i.standard("thermistor-dot",{color:"#2183c2",roughness:.5}),new v(n.centerX,s+.55,n.front-.01));return a.rotation.x=Math.PI/2,e.add(a),te(e,i,t.pinOffsets,s-1.3,.5,.4),e}function Lh(i,t,{cx:e,cz:n,width:s,bottom:r,value:o}){const l=r+9.2,d=1.3,h=s-.2,u=n-4.5/2,f=n+4.5/2,g=u+d/2;i.add(t.box(s,9.2,f-g,t.standard("to220-body",{color:"#26292d",roughness:.5}),new v(e,r+9.2/2,(g+f)/2)));const _=r+.8,m=l+6.5-_,p=new Ze;p.moveTo(-h/2,0),p.lineTo(h/2,0),p.lineTo(h/2,m-.8),p.lineTo(h/2-.8,m),p.lineTo(-h/2+.8,m),p.lineTo(-h/2,m-.8),p.lineTo(-h/2,0);const M=new Zi;M.absarc(0,m-3.2,1.8,0,Math.PI*2,!0),p.holes.push(M);const x=new pt(new Be(p,{depth:d,bevelEnabled:!1,curveSegments:24}),t.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}));if(x.position.set(e,_,u),x.castShadow=!0,i.add(x),o){const y=Xe(o,s*.8,1.6,"#c7ced6");y.position.set(e,r+9.2*.55,f+.01),i.add(y)}}function Ni(i,t){const e=new at,n=3.5;Lh(e,i,{cx:q,cz:0,width:10,bottom:n,value:t});const s=new at;return te(s,i,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],n+.3,.8,.5),e.add(s),e}function Pv(i,t,e){const n=new at,s=Bt(t),r=5.5,o=t.pinOffsets,a=o.length>5?1.27:1.7;return Lh(n,i,{cx:s.centerX,cz:s.centerZ,width:s.width,bottom:r,value:e}),o.forEach(({dx:c,dy:l},d)=>{const h=c*q,u=l*q,f=s.centerX+(d-(o.length-1)/2)*a;n.add(i.lead([new v(h,Ot,u),new v(h,1.6,u),new v(f,r-1.2,s.centerZ),new v(f,r+.3,s.centerZ)]))}),n}function Cv(i,t){const e=new at,n=8,s=11,r=3.2,o=3,a=q,c=new Ze;c.moveTo(-n/2,0),c.lineTo(n/2,0),c.lineTo(n/2,s),c.lineTo(-n/2,s),c.lineTo(-n/2,0);const l=new Zi;l.absarc(0,s-3,1.6,0,Math.PI*2,!0),c.holes.push(l);const d=new pt(new Be(c,{depth:r,bevelEnabled:!1,curveSegments:24}),i.standard("to220-body",{color:"#26292d",roughness:.5}));if(d.position.set(a,o,-r/2),d.castShadow=!0,e.add(d),e.add(i.box(n*.8,s*.42,.12,i.standard("to220-tab",{color:"#b9c2cc",metalness:1,roughness:.28}),new v(a,o+s*.26,-r/2-.06))),te(e,i,[{dx:0,dy:0},{dx:1,dy:0},{dx:2,dy:0}],o+.3,.7,.45),t){const h=Xe(t,n*.85,1.5,"#c7ced6");h.position.set(a,o+s*.3,r/2+.01),e.add(h)}return e}function Lv(i,t){const e=new at,n=Bt(t),s=.6,r=9.5,o=s+r,a=i.standard("toggle-metal",{color:"#c4cad2",metalness:.95,roughness:.3});e.add(i.box(n.width,r-1,n.depth,i.blackPlasticMaterial,new v(n.centerX,s+(r-1)/2,n.centerZ))),e.add(i.box(n.width,1,n.depth,a,new v(n.centerX,o-.5,n.centerZ))),e.add(yt(3,7,a,new v(n.centerX,o+3.5,n.centerZ)));const c=new pt(new Pe(4.6,4.6,1.8,6),a);c.position.set(n.centerX,o+2.2,n.centerZ),c.castShadow=!0,e.add(c);const l=new v(n.centerX,o+6.5,n.centerZ),d=new v(n.centerX+3.6,o+15,n.centerZ),h=i.rod(l,d,1.1,a);return h&&e.add(h),e.add(i.ball(d,1.4,a)),te(e,i,t.pinOffsets,s+.3,.8,.5),e}function Dv(i,t,e){const n=new at,s=Bt(t),r=.6,o=26,a=r+o;return n.add(i.box(s.width,o,s.depth,i.standard("transformer-case",{color:"#202226",roughness:.6}),new v(s.centerX,r+o/2,s.centerZ))),n.add(i.box(s.width*.74,.06,s.depth*.62,i.standard("transformer-label",{color:"#c8ccd1",roughness:.7}),new v(s.centerX,a+.03,s.centerZ))),ye(n,"EI 30/23",s.width*.6,3.6,new v(s.centerX,a+.08,s.centerZ-3.6),"#30343a"),ye(n,e||"PRI  SEC",s.width*.6,3,new v(s.centerX,a+.08,s.centerZ+2.6),"#30343a"),te(n,i,t.pinOffsets,r+.2,.8,.8),n}function Iv(i,t,e){const n=new at,s=Bt(t),r=.5,o=10,a=i.standard("trimmer-blue",{color:"#1c68b2",roughness:.45}),c=i.standard("trimmer-screw",{color:"#d8b664",metalness:.85,roughness:.35});n.add(i.box(s.width,o,s.depth,a,new v(s.centerX,r+o/2,s.centerZ)));const l=s.left+Math.min(s.depth,s.width)*.52,d=Math.min(s.depth*.38,1.6);n.add(yt(d,.65,c,new v(l,r+o+.32,s.centerZ))),n.add(i.box(d*1.6,.04,.35,i.blackPlasticMaterial,new v(l,r+o+.66,s.centerZ)));const h=e?pi(e,"\u03A9"):void 0,u=Xe(h!==void 0?mr(h,"\u03A9"):e||"3296",s.width*.8,1.7,"#e2e8f0");return u.position.set(s.centerX,r+o*.65,s.front+.01),n.add(u),te(n,i,t.pinOffsets,r+.2),n}function Uv(i,t,e,n){if(!e)return null;if(e.spacerHeightMm)return Ix(i,e.spacerHeightMm,Bt(e).width/2);if(Hx(t.definitionId))return Gx(i,t.definitionId,e,t.mounting==="wire-legs");switch(t.definitionId){case"hc-sr04":return Vx(i,e,t.mounting==="wire-legs");case"bridge-rectifier":return Wx(i,e);case"tda2030a":case"tda2050":case"lm1875":case"tda2003":case"tda7297":return Pv(i,e,t.value||e.fallbackLabel);case"speaker-28":case"speaker-40":return wv(i,e);case"rca-jack-black":case"rca-jack-red":case"rca-jack-white":return dv(i,e);case"phone-jack-mono":case"phone-jack-stereo":return hv(i,e);case"potentiometer-dual":return jx(i,e);case"transformer-ei30":return Dv(i,e,t.value);case"screw-terminal-2":case"screw-terminal-3":case"screw-terminal-254-2":case"screw-terminal-254-3":case"screw-terminal-254-4":return Mv(i,e);case"push-button":return _l(i,e);case"slide-switch":return bv(i,e);case"trimmer":return Iv(i,e,t.value);case"female-header":return ra(i,n);case"jumper-cap":return ov(i,e);case"buzzer":return kx(i,e);case"relay-dpdt":return uv(i,e,t.value);case"rgb-led-cathode":case"rgb-led-anode":case"ws2812d-f5":return fv(i,e);case"crystal-hc49":return qx(i,e,t.value);case"ceramic-resonator":return Xx(i,e,t.value);case"ldr":return cv(i,e);case"thermistor":return Rv(i,e);case"film-capacitor":return tv(i,e,t.value);case"dip-switch-2":case"dip-switch-4":case"dip-switch-8":return Jx(i,e);case"seven-segment-cc":case"seven-segment-ca":return xl(i,e);case"fuse-holder":return nv(i,e,t.value);case"rotary-encoder":return mv(i,e);case"dc-barrel-jack":return $x(i,e);case"tactile-6x6":return _l(i,e);case"latching-switch":return av(i,e);case"toggle-spdt":case"toggle-dpdt":return Lv(i,e);case"footswitch-3pdt":return ev(i,e);case"rocker-switch":return pv(i,e);case"panel-button-red":return gl(i,e,"#d32f2f");case"panel-button-black":return gl(i,e,"#2a2e34");case"rotary-switch-1p12t":case"rotary-switch-2p6t":case"rotary-switch-3p4t":case"rotary-switch-4p3t":return _v(i,e);case"keypad-4x4":case"keypad-3x4":return rv(i,e);case"battery-9v":return Dx(i,e);case"servo-sg90":return Sv(i,e);case"dc-motor-130":return Kx(i,e);case"stepper-28byj48":return Av(i,e);case"binding-post-red":return cl(i,"#c62828");case"binding-post-black":return cl(i,"#23262b");case"led-bargraph-10":return lv(i,e);case"seven-segment-4-cc":case"seven-segment-4-ca":return xl(i,e,4);case"ir-receiver":return iv(i,e);case"dht22":return pl(i,e,"#f1f2f0",25,"DHT22");case"dht11":return pl(i,e,"#3d8fd1",15.5,"DHT11");case"electret-mic":return Qx(i,e);case"audio-jack-3-5mm":return Lx(i,e);case"jst-xh-2":case"jst-xh-3":case"jst-xh-4":case"jst-xh-5":return sv(i,e);case"coin-cell-holder":return Yx(i,e);case"battery-2xaa":return ul(i,e,{diameter:14.5,length:50.5,wrap:"#2f7d4a",plusTowardRight:[!1,!0]});case"battery-18650":return ul(i,e,{diameter:18.6,length:65,wrap:"#2563a6",plusTowardRight:[!1]});default:return null}}function Nv(i,t,e){const n=new at,s=i.blackPlasticMaterial,r=i.standard("gold-pin",{color:"#e0b54a",metalness:1,roughness:.28}),o=2.5,a=o+6;for(let c=0;c<t;c++)for(let l=0;l<e;l++){const d=l*q,h=c*q;n.add(i.box(q-.06,o,q-.06,s,new v(d,o/2,h))),n.add(i.box(.64,a-Ot,.64,r,new v(d,(a+Ot)/2,h)))}return n}function Ov(i,t){const e=new at,n=-.3*q,s=4.3*q,r=-1.3*q,o=.3*q,a=.6,c=12,l=(n+s)/2,d=a+c/2,h=i.standard("pot-body",{color:"#2d3138",roughness:.55}),u=i.standard("pot-metal",{color:"#c4cad2",metalness:1,roughness:.3});e.add(i.box(s-n,c,o-r,h,new v(l,a+c/2,(o+r)/2)));const f=(y,E,b,A=40)=>{const L=new pt(new Pe(y,y,E,A),u);return L.rotation.x=Math.PI/2,L.position.set(l,d,b+E/2),L.castShadow=!0,L};e.add(f(5.6,.5,o));const g=2.3*q;e.add(f(3.4,g-o-.5,o+.5,28));const _=7,m=f(3,_,g,36);m.material=i.standard("pot-shaft",{color:"#dfe3e8",metalness:.9,roughness:.45}),e.add(m),e.add(i.box(6,.7,.6,i.blackPlasticMaterial,new v(l,d,g+_+.01)));const p=new at;te(p,i,[{dx:0,dy:0},{dx:2,dy:0},{dx:4,dy:0}],a+.2,1,.4),e.add(p);const M=t?pi(t,"\u03A9"):void 0,x=M!==void 0?mr(M,"\u03A9"):t;if(x){const y=Xe(x,(s-n)*.7,2.2,"#e2e8f0");y.rotation.x=-Math.PI/2,y.position.set(l,a+c+.01,(o+r)/2),e.add(y)}return e}function js(i,t){const e=new at,n=2.4,s=1.4,r=4.6,o=2.8,a=Math.sqrt(n*n-s*s),c=Math.atan2(-s,a),l=new Ze;l.moveTo(-a,-s),l.lineTo(a,-s),l.absarc(0,0,n,c,Math.PI-c,!1);const d=new Be(l,{depth:r,bevelEnabled:!0,bevelThickness:.15,bevelSize:.12,bevelSegments:2,curveSegments:24});d.rotateX(-Math.PI/2);const h=new pt(d,i.standard("to92-body",{color:"#2b2f34",roughness:.5}));h.position.set(q,o,0),h.castShadow=!0,e.add(h);for(let u=0;u<3;u++){const f=q+(u-1)*1.27;e.add(i.lead([new v(u*q,Ot,0),new v(u*q,1.2,0),new v(f,o,0),new v(f,o+.4,0)]))}if(t){const u=Xe(t,a*1.8,1.1,"#c7ced6");u.position.set(q,o+r*.62,s+.13),e.add(u)}return e}function Fv(i,t){const e=new at,n=t.map(l=>l.dx*q),s=t.map(l=>l.dy*q),r=Math.min(...n),o=Math.max(...n),a=Math.min(...s),c=Math.max(...s);e.add(i.box(o-r+2,3,c-a+2,i.blackPlasticMaterial,new v((r+o)/2,2.5,(a+c)/2)));for(const l of t)e.add(i.lead([new v(l.dx*q,Ot,l.dy*q),new v(l.dx*q,1.2,l.dy*q)]));return e}function zv(i,t){var a;const e=rd(t),n=t.mounting==="bottom",s=e?od(e,t.rows,t.cols):[{dx:0,dy:0}];if(e){const c=Cl({x:t.anchorX,y:t.anchorY}),l=ad(e,{at:c,rotation:t.rotationAngle,rows:t.rows,cols:t.cols});for(const d of l.pins)i.solder(_e(d.x),_e(d.y),n)}else i.solder(t.anchorX,t.anchorY);const r=cd(t);let o;switch(r){case"transistor":o=js(i,t.value);break;case"mosfet":o=Ni(i,t.value);break;case"power-transistor":o=Ni(i,t.value);break;case"regulator-7805":o=Ni(i,t.value||"7805");break;case"regulator-lm317":o=Ni(i,t.value||"LM317");break;case"regulator-ld1117":o=Ni(i,t.value||"1117");break;case"regulator-7809":case"regulator-7812":case"regulator-7815":case"regulator-7905":case"regulator-7912":case"regulator-7915":o=Ni(i,t.value||(e==null?void 0:e.fallbackLabel));break;case"transistor-to126":o=Cv(i,t.value);break;case"regulator-78l05":o=js(i,t.value||"78L05");break;case"ds18b20":o=js(i,t.value||"DS18B20");break;case"lm35":o=js(i,t.value||"LM35");break;case"potentiometer":o=Ov(i,t.value);break;case"header-pins":o=Nv(i,t.rows,t.cols);break;default:o=r===ld&&e?Th(i,e,e.name,t.mounting==="wire-legs"):(a=Uv(i,{...t,definitionId:r},e,s))!=null?a:Fv(i,s)}if(t.mounting==="removable"){const c=ra(i,s);o.position.y=Ms,c.add(o),o=c}return o.position.copy(i.frame.point(t.anchorX,t.anchorY)),n&&(o.scale.y=-1,o.position.y=Ie),o.rotation.y=-t.rotationAngle*Math.PI/180,o}const fo=2.4,Bv={pin:[2.5,16.5],socket:[8.5,20.5],jst:[1.6,10]},Hv=3.6,Gv=3.6,Vv=2.9,Go=3,Dh=1,Vo=3,vl=10,Ml=3.5,Wv=2.5,yl="#777676",po=4,mo=.15,kv=1.5,Xv=.7,Yv=14*2.54/50,Sl=6,qv=.3,fr=.3,Zv=i=>.9+.65*i,Kv=.004,Nn=([i,t])=>`${i},${t}`,Gi=(i,t)=>i[0]===t[0]&&i[1]===t[1];function Ih(i,t){return t.map(([e,n])=>({x:i.x(_e(e)),z:i.z(_e(n))}))}function Uh(i,t){return Nh(Ih(i,t))}function Nh(i,t=Yv){const e=i.filter((s,r,o)=>r===0||Math.hypot(s.x-o[r-1].x,s.z-o[r-1].z)>1e-6);if(e.length<3)return e;const n=[e[0]];for(let s=1;s<e.length-1;s++){const[r,o,a]=[e[s-1],e[s],e[s+1]],c=Math.hypot(o.x-r.x,o.z-r.z),l=Math.hypot(a.x-o.x,a.z-o.z),d=Math.min(t,c/2,l/2),h={x:o.x-(o.x-r.x)/c*d,z:o.z-(o.z-r.z)/c*d},u={x:o.x+(a.x-o.x)/l*d,z:o.z+(a.z-o.z)/l*d};for(let f=0;f<=Sl;f++){const g=f/Sl;n.push({x:h.x*(1-g)*(1-g)+o.x*2*(1-g)*g+u.x*g*g,z:h.z*(1-g)*(1-g)+o.z*2*(1-g)*g+u.z*g*g})}}return n.push(e[e.length-1]),n}function $v(i){const t=[{...i[0],s:0}];let e=0;for(let n=1;n<i.length;n++){const s=i[n-1],r=i[n],o=Math.hypot(r.x-s.x,r.z-s.z);if(o<1e-6)continue;const a=Math.max(1,Math.ceil(o/qv));for(let c=1;c<=a;c++){const l=c/a;t.push({x:s.x+(r.x-s.x)*l,z:s.z+(r.z-s.z)*l,s:e+o*l})}e+=o}return t}const ha=class{constructor(){Lt(this,"cells",new Map);Lt(this,"stamp",0);Lt(this,"seen",new WeakMap)}add(t,e,n){for(let s=1;s<e.length;s++){const r=e[s-1],o=e[s],a={ax:r.x,az:r.z,ah:r.h,bx:o.x,bz:o.z,bh:o.h,radius:n,wire:t},c=n;for(const l of this.cellsAround(Math.min(r.x,o.x)-c,Math.min(r.z,o.z)-c,Math.max(r.x,o.x)+c,Math.max(r.z,o.z)+c)){const d=this.cells.get(l);d?d.push(a):this.cells.set(l,[a])}}}*cellsAround(t,e,n,s){const r=ha.CELL;for(let o=Math.floor(t/r);o<=Math.floor(n/r);o++)for(let a=Math.floor(e/r);a<=Math.floor(s/r);a++)yield`${o},${a}`}near(t,e,n,s){var o;const r=++this.stamp;for(const a of this.cellsAround(t-n,e-n,t+n,e+n))for(const c of(o=this.cells.get(a))!=null?o:[])this.seen.get(c)!==r&&(this.seen.set(c,r),s(c))}};let er=ha;Lt(er,"CELL",2);function Jv(i,t,e){const n=i.bx-i.ax,s=i.bz-i.az,r=n*n+s*s,o=r?Math.max(0,Math.min(1,((t-i.ax)*n+(e-i.az)*s)/r)):0;return{distance:Math.hypot(t-(i.ax+n*o),e-(i.az+s*o)),height:i.ah+(i.bh-i.ah)*o}}function jv(i){if(i.length<3)return i;const t=new Uint8Array(i.length);t[0]=t[i.length-1]=1;const e=[[0,i.length-1]],n=new v,s=new v;for(;e.length;){const[r,o]=e.pop();n.subVectors(i[o],i[r]);const a=n.lengthSq();let c=-1,l=Kv;for(let d=r+1;d<o;d++){s.subVectors(i[d],i[r]);const h=a?Math.max(0,Math.min(1,s.dot(n)/a)):0,u=s.addScaledVector(n,-h).length();u>l&&([c,l]=[d,u])}c>0&&(t[c]=1,e.push([r,c],[c,o]))}return i.filter((r,o)=>t[o])}function la(i){const t=pr(i);return t.slice(1).map((e,n)=>[t[n],e])}function Qv(i,[t,e]){return(e[0]-t[0])*(i[1]-t[1])-(e[1]-t[1])*(i[0]-t[0])!==0?!1:Math.min(t[0],e[0])<=i[0]&&i[0]<=Math.max(t[0],e[0])&&Math.min(t[1],e[1])<=i[1]&&i[1]<=Math.max(t[1],e[1])}const tM=([i,t],[e,n])=>(t[0]-i[0])*(n[1]-e[1])-(t[1]-i[1])*(n[0]-e[0])===0;function go(i,t){const e=la(i);return t==="from"?e[0]:e[e.length-1]}function eM(i,t){return Gi(i.from,t)||Gi(i.to,t)?[]:la(i).filter(e=>Qv(t,e))}function nM(i,t){var g,_,m,p,M;const e=yo(i),n=x=>new Set(x.flatMap(y=>y.pins.map(E=>Nn(E.at)))),s=n(e),r=n(e.filter(x=>x.side!=="bottom")),o=hd(i),a=i.wires.map((x,y)=>({wire:x,index:y})).filter(({wire:x})=>!So(x)),c=new Map;for(const{wire:x,index:y}of a)for(const E of["from","to"]){const b=Nn(x[E]);c.set(b,[...(g=c.get(b))!=null?g:[],{index:y,end:E}])}const l=new Set(s);for(const x of i.wires)if(So(x))for(const y of Xo(x))l.add(Nn(y));const d=x=>{var y,E;return`${ts(x)}|${((y=x.color)!=null?y:yl).toLowerCase()}|${(E=x.width)!=null?E:po}`},h=x=>{var E;const y=(E=c.get(x))!=null?E:[];return y.length===2&&y[0].index!==y[1].index&&!l.has(x)&&d(i.wires[y[0].index])===d(i.wires[y[1].index])},u=[];for(const x of[!1,!0]){const y=new er;let E=0;const b=a.filter(({wire:L})=>ts(L)===x),A=L=>!x&&dd(L,i.board);for(const{wire:L,index:S}of[...b.filter(({wire:T})=>!A(T)),...b.filter(({wire:T})=>A(T))]){const T=(_=L.width)!=null?_:po,I=Oo(T),z=A(L),G=z?iM(o[S],t,i):{},C=$v(z?sM(t,L,G):Uh(t,pr(L))),N=C[C.length-1].s,B=st=>!Dl(i.board,L[st])&&s.has(Nn(L[st])),K=z?rM(C,El(G.from,I,B("from")),El(G.to,I,B("to"))):C.map(()=>I),H=K.slice(),X=[];for(const st of z?[]:["from","to"]){const dt=L[st],Tt=go(L,st),vt=st==="from"?Tt[1]:Tt[0],Mt=vt[0]-dt[0],D=vt[1]-dt[1];for(const ot of a){if(ot.index>=S||ts(ot.wire)!==x)continue;const $=eM(ot.wire,dt),ct=["from","to"].filter(R=>Gi(ot.wire[R],dt)).map(R=>go(ot.wire,R)),Z=[...$,...ct];if(!Z.length)continue;const At=Z.map(([R,w])=>{if(ct.length){const et=Gi(R,dt)?w:R;if(Mt*(et[0]-dt[0])+D*(et[1]-dt[1])<=0)return 1}const O=w[0]-R[0],nt=w[1]-R[1];return Math.abs(Mt*nt-D*O)/(Math.hypot(Mt,D)*Math.hypot(O,nt))});if(At.includes(0))continue;const ht=Math.min(6,(I+Oo((m=ot.wire.width)!=null?m:po)+mo+.3)/Math.max(.25,Math.min(...At)));X.push(st==="from"?{wire:ot.index,from:0,to:ht}:{wire:ot.index,from:N-ht,to:N})}}C.forEach((st,dt)=>{y.near(st.x,st.z,I+E+mo,Tt=>{if(X.some(ot=>ot.wire===Tt.wire&&st.s>=ot.from&&st.s<=ot.to))return;const vt=I+Tt.radius+mo,{distance:Mt,height:D}=Jv(Tt,st.x,st.z);Mt>=vt||(H[dt]=Math.max(H[dt],D+Math.sqrt(vt*vt-Mt*Mt)))})});for(const st of la(L)){const[dt,Tt]=st,vt=Math.max(Math.abs(Tt[0]-dt[0]),Math.abs(Tt[1]-dt[1]));for(let Mt=0;Mt<=vt;Mt++){const D=[dt[0]+(Tt[0]-dt[0])*Mt/vt,dt[1]+(Tt[1]-dt[1])*Mt/vt];if(!Number.isInteger(D[0])||!Number.isInteger(D[1])||Gi(D,L.from)||Gi(D,L.to))continue;const ot=Nn(D),$=((p=c.get(ot))!=null?p:[]).filter(ht=>ht.index!==S);if(!((x?s:r).has(ot)||$.some(ht=>{const R=i.wires[ht.index];return!(ht.index>S&&ts(R)===x&&tM(go(R,ht.end),st))})))continue;const Z=t.x(_e(D[0])),At=t.z(_e(D[1]));C.forEach((ht,R)=>{Math.hypot(ht.x-Z,ht.z-At)<=Xv&&(H[R]=Math.max(H[R],kv+I))})}}const J=H.slice();H.forEach((st,dt)=>{const Tt=st-K[dt];if(Tt<=1e-4)return;const vt=Zv(Tt);for(let Mt=dt-1;Mt>=0&&C[dt].s-C[Mt].s<fr+vt;Mt--)J[Mt]=Math.max(J[Mt],K[Mt]+Tt*Al(C[dt].s-C[Mt].s,vt));for(let Mt=dt+1;Mt<C.length&&C[Mt].s-C[dt].s<fr+vt;Mt++)J[Mt]=Math.max(J[Mt],K[Mt]+Tt*Al(C[Mt].s-C[dt].s,vt))}),y.add(S,C.map((st,dt)=>({x:st.x,z:st.z,h:J[dt]})),I),E=Math.max(E,I);const j=C.map((st,dt)=>new v(st.x,x?Ie-J[dt]:J[dt],st.z));z&&oM(j,G,t,I);const lt=jv(j),Y={from:h(Nn(L.from)),to:h(Nn(L.to))},Q=z?aM(lt,G):lt,mt=st=>x?s.has(Nn(L[st])):z&&B(st),wt={from:mt("from"),to:mt("to")};u.push({index:S,line:Q,radius:I,color:(M=L.color)!=null?M:yl,width:T,bottom:x,joined:Y,fitted:G,onPin:wt})}}const f=new Map(u.map(x=>[x.index,x]));for(const[x,y]of c){if(!h(x))continue;const E=y.map(({index:L,end:S})=>{const T=f.get(L).line;return S==="from"?T[0]:T[T.length-1]}),A=ts(i.wires[y[0].index])?Math.min(...E.map(L=>L.y)):Math.max(...E.map(L=>L.y));for(const L of E)L.y=A}return u.sort((x,y)=>x.index-y.index)}function iM(i={},t,e){const n=s=>Dl(e.board,s.at)?0:lr;return{...i.from?{from:bl(i.from,t,n(i.from))}:{},...i.to?{to:bl(i.to,t,n(i.to))}:{}}}function bl(i,t,e){var l,d;const[n,s]=(l=i.facing)!=null?l:[0,1];if(i.kind==="screw"){const h=(d=i.reach)!=null?d:1,u=i.definitionId.startsWith("screw-terminal-254")?Vv:Gv;return{kind:"screw",opening:new v(t.x(_e(i.at[0]+n*h)),u+e,t.z(_e(i.at[1]+s*h))),inward:new v(-n,0,-s)}}const[r,o]=Bv[i.kind],a=i.kind==="jst"?Hv:fo,c=Math.abs(n)>Math.abs(s);return{kind:"plug",bottom:i.bottom,at:new v(t.x(_e(i.at[0])),e,t.z(_e(i.at[1]))),base:r+e,top:o+e,across:c?a:fo,deep:c?fo:a,pale:i.kind==="jst"}}function sM(i,t,e){var s,r;const n=Ih(i,pr(t));return((s=e.to)==null?void 0:s.kind)==="screw"&&n.splice(n.length-1,1,...wl(e.to,n[n.length-2])),((r=e.from)==null?void 0:r.kind)==="screw"&&n.splice(0,1,...wl(e.from,n[1]).reverse()),Nh(n,Wv)}function wl(i,t){const e={x:i.opening.x,z:i.opening.z};if(t){const n=t.x-e.x,s=t.z-e.z,r=-(n*i.inward.x+s*i.inward.z),o=Math.abs(n*i.inward.z-s*i.inward.x);if(r>.5&&o<.05)return[e]}return[{x:e.x-i.inward.x*Go,z:e.z-i.inward.z*Go},e]}function El(i,t,e=!1){return(i==null?void 0:i.kind)==="plug"?{height:i.top+Dh+Vo,hold:Vo}:(i==null?void 0:i.kind)==="screw"?{height:i.opening.y,hold:Go}:e?{height:N_,hold:Ml}:{height:t,hold:Ml}}function rM(i,t,e){const n=i[i.length-1].s,s=Math.min(1,n*.8/Math.max(1e-6,t.hold+e.hold)),r=t.hold*s,o=n-e.hold*s;return i.map(({s:a})=>{const c=o>r?Math.min(1,Math.max(0,(a-r)/(o-r))):a>=o?1:0;return t.height+(e.height-t.height)*c*c*(3-2*c)})}function oM(i,t,e,n){const s=a=>(a==null?void 0:a.kind)==="plug"&&!!a.bottom,r=s(t.from),o=s(t.to);if(!(!r&&!o)){for(const a of[t.from,t.to])(a==null?void 0:a.kind)!=="plug"||!a.bottom||(a.top=Ie-a.top,a.base=Ie-a.base);r||i.reverse();for(const a of i){if(!(r&&o)&&(Math.abs(a.x)>e.width/2+n||Math.abs(a.z)>e.depth/2+n))break;a.y=Ie-a.y}r||i.reverse()}}function aM(i,t){var n,s;let e=i;return((n=t.from)==null?void 0:n.kind)==="plug"&&(e=Tl(e,t.from)),((s=t.to)==null?void 0:s.kind)==="plug"&&(e=Tl([...e].reverse(),t.to).reverse()),e}function Tl(i,t){const e=new v(t.at.x,t.top,t.at.z),n=t.bottom?-1:1,s=new v(t.at.x,t.top+n*Dh,t.at.z),r=cM(i,Vo),o=r[0],a=r.length>1?r[1].clone().sub(o):new v(o.x-e.x,0,o.z-e.z);a.lengthSq()<1e-9&&a.set(1,0,0),a.normalize();const c=s.distanceTo(o)*.39,l=s.clone().add(new v(0,n*c,0)),d=o.clone().addScaledVector(a,-c),h=[];for(let u=1;u<vl;u++){const f=u/vl,g=1-f;h.push(s.clone().multiplyScalar(g*g*g).addScaledVector(l,3*g*g*f).addScaledVector(d,3*g*f*f).addScaledVector(o,f*f*f))}return[e,s,...h,...r]}function cM(i,t){let e=t;for(let n=1;n<i.length;n++){const s=i[n].distanceTo(i[n-1]);if(s>e)return[i[n-1].clone().lerp(i[n],e/s),...i.slice(n)];e-=s}return[i[i.length-1].clone()]}function Al(i,t){if(i<=fr)return 1;const e=(i-fr)/t;return e>=1?0:(1+Math.cos(Math.PI*e))/2}function lM(i,t,e){return Uh(i,t).map(n=>new v(n.x,e,n.z))}function hM(i,t=()=>!1){const e=new Set,n=new Set;i.traverse(r=>{const o=r;if(!(!o.geometry||!o.material||o.userData.mark)){t(o.geometry)||e.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:[o.material])t(a)||n.add(a)}});const s=new Set;for(const r of n){const o=r;for(const a of Object.keys(o)){const c=o[a];c instanceof Le&&s.add(c)}r.dispose()}e.forEach(r=>r.dispose()),s.forEach(r=>r.dispose())}const Wo=xd;function _o(i,...t){const e={...i};for(const n of["ref","instanceId",...t])delete e[n];return e}function ko(i){switch(i.kind){case"ic":return{key:`ic:${JSON.stringify(_o(i.entry,"at"))}`,at:i.entry.at};case"standard-component":{const{from:t,to:e}=i.entry;return{key:`standard:${JSON.stringify({..._o(i.entry,"from","to"),span:[e[0]-t[0],e[1]-t[1]]})}`,at:t}}case"advanced-component":return{key:`advanced:${JSON.stringify(_o(i.entry,"at"))}`,at:i.entry.at}}}function dM(i){return[...i.placedIcs.map(t=>({kind:"ic",entry:t})),...i.placedStandardComponents.map(t=>({kind:"standard-component",entry:t})),...i.placedAdvancedComponents.map(t=>({kind:"advanced-component",entry:t}))]}function Oh(i,t,e=t.entry.ref){switch(t.kind){case"ic":return px(i,G_(t.entry,e));case"standard-component":return Cx(i,V_(t.entry,e));case"advanced-component":return zv(i,W_(t.entry,e))}}const uM=i=>{var t;return(t=i.entry.instanceId)!=null?t:`ref:${i.entry.ref}`};function fM(i){i.traverse(t=>{const e=t.material;t.castShadow=!(e&&!Array.isArray(e)&&e.transparent)})}class CM{constructor(){Lt(this,"root",new at);Lt(this,"frame",new Kc({type:"perfboard",cols:0,rows:0}));Lt(this,"kit",new $c(this.frame));Lt(this,"sizeKey","");Lt(this,"boardKey","");Lt(this,"boardGroup");Lt(this,"parts",[]);Lt(this,"partsGroup",new at);Lt(this,"wireKey","");Lt(this,"wires",[]);Lt(this,"wiresGroup",new at);Lt(this,"solderPathsGroup",new at);Lt(this,"jointsKey","");Lt(this,"joints");Lt(this,"boardPx",{width:0,height:0});Lt(this,"sockets",{headers:new Set,socket:new Map,users:new Map});this.root.name="Perfboard",this.partsGroup.name="Parts",this.wiresGroup.name="Wires",this.solderPathsGroup.name="Solder paths",this.root.add(this.partsGroup,this.wiresGroup,this.solderPathsGroup)}get partCount(){return this.parts.length}get wireCount(){return this.wires.filter(t=>!t.key.startsWith("solder:")).length}get sceneKit(){return this.kit}update(t){let e=!1;const n=`${t.board.cols}x${t.board.rows}`;n!==this.sizeKey&&(this.clear(),this.sizeKey=n,this.frame=new Kc(t.board),this.kit=new $c(this.frame),e=!0);const s=JSON.stringify(t.board);return s!==this.boardKey&&(this.boardKey=s,this.boardGroup&&this.dispose3d(this.boardGroup),this.boardGroup=K_(this.kit,B_(t)),this.boardGroup.name="Board",this.root.add(this.boardGroup),e=!0),this.boardPx={width:t.board.cols*ti,height:t.board.rows*ti},this.updateParts(t)&&(e=!0),this.updateWires(t)&&(e=!0),this.updateJoints()&&(e=!0),e}updateParts(t){const e=ud(t),n=yo(t);this.sockets=fd(t,n);const s=pd(t,n),r=md(t,s),o=dM(t).map(f=>(f.kind!=="standard-component"&&(f.entry={...f.entry,mounting:r.get(f.entry.ref)}),{part:f,...ko(f),identity:uM(f)})),a=new Set(this.parts),c=new Map;for(const f of o){const g=this.parts.find(_=>a.has(_)&&_.identity===f.identity&&_.key===f.key);g&&(c.set(f,g),a.delete(g))}for(const f of o){if(c.has(f))continue;const g=this.parts.find(_=>a.has(_)&&_.key===f.key);g&&(c.set(f,g),a.delete(g))}let l=a.size>0;for(const f of a)this.dispose3d(f.holder);let d;const h=f=>{var g;return(g=(d!=null?d:d=z_(t)).get(f))!=null?g:f},u=[];for(const f of o){let g=c.get(f);if(!g){const{built:p,holes:M}=this.kit.capture(()=>Oh(this.kit,f.part,h(f.part.entry.ref))),x=new at;p&&x.add(p),fM(x),this.partsGroup.add(x),g={key:f.key,builtAt:f.at,at:f.at,holder:x,holes:M,ref:"",identity:f.identity,bounds:new Pn,lift:0},g.bounds.setFromObject(x),l=!0}if(g.at[0]!==f.at[0]||g.at[1]!==f.at[1]){const p=new v((f.at[0]-g.at[0])*q,0,(f.at[1]-g.at[1])*q);g.holder.position.add(p),g.bounds.translate(p),g.at=f.at,l=!0}const _=f.part.entry.ref,m=e.has(_)?lr:s.has(_)?Ms:0;if(g.lift!==m){const p=new v(0,m-g.lift,0);g.holder.position.add(p),g.bounds.translate(p),g.lift=m,l=!0}g.ref!==f.part.entry.ref&&(g.ref=f.part.entry.ref,g.holder.name=h(g.ref)),g.identity=f.identity,g.bottom=Wo(f.part),g.holder.userData.pick={kind:"part",ref:g.ref},u.push(g)}return this.parts=u,l}partHoles(t){const e=t.at[0]-t.builtAt[0],n=t.at[1]-t.builtAt[1];return!e&&!n?t.holes:t.holes.map(s=>({...s,px:s.px+e*ti,py:s.py+n*ti,x:s.x+e*q,z:s.z+n*q}))}updateWires(t){var c;const e=this.parts.flatMap(l=>this.partHoles(l).map(d=>(l.bottom?"bottom:":"")+Fo(d.px,d.py))).sort(),n=`${JSON.stringify(t.wires)}|${e.join(";")}`;if(n===this.wireKey)return!1;this.wireKey=n;const s=nM(t,this.frame),r=new Map(s.map(l=>[l.index,l])),o=new Map;for(const l of this.wires)o.set(l.key,[...(c=o.get(l.key))!=null?c:[],l]);const a=[];t.wires.forEach((l,d)=>{var m,p,M;const h=r.get(d),u=So(l)?H_(l):void 0,f=u?()=>ex(this.kit,u):h?()=>ax(this.kit,h):void 0;if(!f)return;const g=u?`solder:${JSON.stringify(u.points)}`:`jumper:${h==null?void 0:h.color}:${h==null?void 0:h.radius}:${h==null?void 0:h.joined.from}:${h==null?void 0:h.joined.to}:${JSON.stringify(h==null?void 0:h.onPin)}:${JSON.stringify((m=h==null?void 0:h.fitted)!=null?m:{})}:`+((p=h==null?void 0:h.line.map(x=>`${x.x.toFixed(3)},${x.y.toFixed(3)},${x.z.toFixed(3)}`).join(" "))!=null?p:"");let _=(M=o.get(g))==null?void 0:M.shift();if(!_){const{built:x,holes:y}=this.kit.capture(f);(u?this.solderPathsGroup:this.wiresGroup).add(x),_={key:g,object:x,holes:y,index:d,bounds:new Pn().setFromObject(x)}}_.index=d,_.object.userData.pick={kind:"wire",index:d},a.push(_)});for(const l of o.values())for(const d of l)this.dispose3d(d.object);return this.wires=a,!0}updateJoints(){var o;const t=new Map;if(this.boardKey.includes('"breadboard"'))return this.joints?(this.dispose3d(this.joints),this.joints=void 0,this.jointsKey="",!0):!1;const{width:e,height:n}=this.boardPx,s=a=>{var l;if(a.px<=0||a.py<=0||a.px>=e||a.py>=n)return;const c=Fo(a.px,a.py);(l=t.get(c))!=null&&l.top||t.set(c,a)};for(const a of this.parts)for(const c of this.partHoles(a))s(c);for(const a of this.wires.flatMap(c=>c.holes))s(a);const r=Array.from(t,([a,c])=>c.top?`top:${a}`:a).sort().join(";");return r===this.jointsKey?!1:(this.jointsKey=r,this.joints&&this.dispose3d(this.joints),this.joints=(o=nx(this.kit,Array.from(t.values())))!=null?o:void 0,this.joints&&(this.joints.name="Solder joints",this.root.add(this.joints)),!0)}pickTargets(){return[...this.parts.map(t=>({object:t.holder,bounds:t.bounds,item:{kind:"part",ref:t.ref},bottom:t.bottom})),...this.wires.map(t=>({object:t.object,bounds:t.bounds,item:{kind:"wire",index:t.index}}))]}liftAt([t,e]){const{width:n,height:s}=this.boardPx,[r,o]=[t*ti,e*ti];return r>=0&&o>=0&&r<n&&o<s?0:lr}liftFor(t){if(Wo(t))return 0;const e=this.liftAt(ko(t).at);if(e||t.kind==="advanced-component"&&gd(t.entry))return e;const[n]=yo({placedIcs:t.kind==="ic"?[t.entry]:[],placedStandardComponents:t.kind==="standard-component"?[t.entry]:[],placedAdvancedComponents:t.kind==="advanced-component"?[t.entry]:[]});return(n==null?void 0:n.known)&&_d(this.sockets,n.pins)?Ms:0}partLift(t){var e,n;return(n=(e=this.parts.find(s=>s.ref===t))==null?void 0:e.lift)!=null?n:0}partObject(t){var e;return(e=this.parts.find(n=>n.ref===t))==null?void 0:e.holder}partIsUnder(t){var e;return!!((e=this.parts.find(n=>n.ref===t))!=null&&e.bottom)}partBounds(t){var e;return(e=this.parts.find(n=>n.ref===t))==null?void 0:e.bounds}wireObject(t){var e;return(e=this.wires.find(n=>n.index===t))==null?void 0:e.object}partBoxes(){return this.parts.map(t=>({ref:t.ref,bounds:t.bounds}))}isPinMaterial(t){return this.kit.isPinMaterial(t)}dispose3d(t){t.removeFromParent(),hM(t,e=>this.kit.isShared(e))}clear(){for(const t of this.parts)this.dispose3d(t.holder);for(const t of this.wires)this.dispose3d(t.object);for(const t of[this.boardGroup,this.joints])t&&this.dispose3d(t);this.parts=[],this.wires=[],this.boardGroup=this.joints=void 0,this.boardKey=this.wireKey=this.jointsKey="",this.kit.dispose()}dispose(){this.clear(),this.root.removeFromParent()}}const Qn="#38bdf8",xo="#e879f9",Rl="#ef6a54",vo="#f1f5f9",pM="#eaa96a",Pl={selected:3,net:2,erase:1,hover:0};function On(i,t,e){return new Xn({uniforms:{color:{value:new $t(i)},base:{value:t},rim:{value:e}},vertexShader:`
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
      }`,transparent:!0,depthWrite:!1,side:xe,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-4})}function Fn(i){return i.depthTest=!1,i.depthWrite=!1,i.transparent=!0,i}const Oi=i=>(i.userData.mark=!0,i.traverse(t=>{t.userData.mark=!0}),i),Mo=.03;function mM(i){return Object.values(i).filter(e=>e instanceof Le)}class LM{constructor(t){Lt(this,"root",Oi(new at));Lt(this,"glows",{selected:On(Qn,.3,.85),net:On(xo,.32,.75),hover:On(vo,.14,.7),erase:On(Rl,.36,.75)});Lt(this,"throughGlows",{selected:Fn(On(Qn,.3,.3)),net:Fn(On(xo,.32,.3)),hover:Fn(On(vo,.2,.3)),erase:Fn(On(Rl,.36,.3))});Lt(this,"glowing",new Map);Lt(this,"ringMaterials",new Map);Lt(this,"ring",new xn(1.08,1.42,32).rotateX(-Math.PI/2));Lt(this,"wideRing",new xn(1.55,1.9,36).rotateX(-Math.PI/2));Lt(this,"disc",new Ss(.62,24).rotateX(-Math.PI/2));Lt(this,"discRim",new xn(.62,.86,24).rotateX(-Math.PI/2));Lt(this,"transient",new at);Lt(this,"routeKey","");Lt(this,"fromBelow",!1);Lt(this,"route");Lt(this,"ratsnestKey","");Lt(this,"ratsnest");Lt(this,"holeLabelsKey","");Lt(this,"holeLabels");Lt(this,"ghosts",new Map);Lt(this,"ghostUse",0);Lt(this,"ghostKit");this.model=t,this.root.name="Marks",this.root.add(this.transient)}get frame(){return this.model.frame}ringMaterial(t,e=.95){const n=`${t}/${e}`;let s=this.ringMaterials.get(n);return s||(s=Fn(new hn({color:t,opacity:e,side:xe})),this.ringMaterials.set(n,s)),s}faceY(t){return this.fromBelow?Ie-t:t}holePoint([t,e],n=Mo){return this.frame.point(_e(t),_e(e),this.faceY(n))}update(t,e=!1){var n,s;this.fromBelow=e,this.updateGlows(t),this.updateGhosts((n=t.ghosts)!=null?n:[]),this.updateRoute(t.route),this.updateRatsnest((s=t.ratsnest)!=null?s:[]),this.updateTransient(t)}updateGlows(t){var a,c,l,d;const e=new Map,n=new Set,s=(h,u)=>{if(!h)return;const f=e.get(h);(!f||Pl[u]>Pl[f])&&e.set(h,u)},r=h=>{if(h.kind!=="part")return h.kind==="wire"?this.model.wireObject(h.index):void 0;const u=this.model.partObject(h.ref);return u&&!this.fromBelow&&this.model.partIsUnder(h.ref)&&n.add(u),u};for(const h of(a=t.hovered)!=null?a:[])s(r(h),t.hoverTone==="erase"?"erase":"hover");for(const h of(l=(c=t.highlight)==null?void 0:c.wires)!=null?l:[])s(this.model.wireObject(h),"net");for(const h of(d=t.selected)!=null?d:[])s(r(h),"selected");const o=(h,u)=>(n.has(h)?this.throughGlows:this.glows)[u];for(const[h,{glow:u,overlays:f}]of this.glowing){const g=e.get(h);if(!(g&&o(h,g)===u)){for(const _ of f)_.removeFromParent();this.glowing.delete(h)}}for(const[h,u]of e){if(this.glowing.has(h))continue;const f=o(h,u),g=[],_=[];h.traverse(m=>{const p=m;if(!p.isMesh||p.userData.mark||p.isInstancedMesh)return;const M=p.material;!Array.isArray(p.material)&&M.transparent&&M.map||_.push(p)});for(const m of _){const p=new pt(m.geometry,f);p.userData.mark=!0,p.renderOrder=5,p.raycast=()=>{},m.add(p),g.push(p)}this.glowing.set(h,{glow:f,overlays:g})}}updateGhosts(t){for(const n of this.ghosts.values())n.holder.visible=!1;this.ghostKit&&this.ghostKit!==this.model.sceneKit&&this.clearGhosts(),this.ghostKit=this.model.sceneKit;for(const n of t){const{key:s,at:r}=ko(n);let o=this.ghosts.get(s);if(!o){const c=this.model.sceneKit,{built:l}=c.capture(()=>Oh(c,n)),d=new at;l&&d.add(l);const h=[],u=new Set,f=new Set,g=_=>{mM(_).forEach(p=>u.add(p)),c.isShared(_)||f.add(_);const m=_.clone();return m.transparent=!0,m.opacity=Math.min(m.opacity,1)*.5,m.depthWrite=!1,h.push(m),m};d.traverse(_=>{const m=_;!m.isMesh||(m.castShadow=!1,m.raycast=()=>{},m.material=Array.isArray(m.material)?m.material.map(g):g(m.material))}),f.forEach(_=>_.dispose()),Oi(d),o={holder:d,builtAt:r,used:0,materials:h,textures:Array.from(u)},this.ghosts.set(s,o),this.root.add(d)}o.holder.position.set((r[0]-o.builtAt[0])*q,this.model.liftFor(n),(r[1]-o.builtAt[1])*q);const a=Wo(n)&&!this.fromBelow;for(const c of o.materials)c.depthTest=!a;o.holder.visible=!0,o.used=++this.ghostUse}const e=Array.from(this.ghosts.entries()).sort((n,s)=>s[1].used-n[1].used).slice(6);for(const[n,s]of e)this.disposeGhost(s),this.ghosts.delete(n)}disposeGhost(t){t.holder.removeFromParent(),t.holder.traverse(e=>{const n=e;n.isMesh&&!this.model.sceneKit.isShared(n.geometry)&&n.geometry.dispose()}),t.materials.forEach(e=>e.dispose()),t.textures.forEach(e=>e.dispose())}clearGhosts(){for(const t of this.ghosts.values())this.disposeGhost(t);this.ghosts.clear()}updateRoute(t){var o,a;const e=t&&t.points.length>1?`${this.fromBelow}|${JSON.stringify(t)}`:"";if(e===this.routeKey||(this.routeKey=e,this.route&&(this.route.removeFromParent(),this.route.traverse(c=>{const l=c;!l.isMesh||(l.geometry.dispose(),l.material.dispose())}),this.route=void 0),!t||t.points.length<2))return;const n=new at,s=(c,l,d)=>{const h=new pt(c,l);h.renderOrder=d,h.raycast=()=>{},n.add(h)},r=(c,l)=>new hn({color:c,transparent:!0,opacity:l,depthWrite:!1});if(t.kind==="solder"){const c=(d,h)=>{const u=t.points.map(([g,_])=>this.frame.point(_e(g),_e(_),0)),f=ci([u],d,12);return f.scale(1,h/(2*d),1),f.translate(0,this.faceY(h/2+.02),0),f};s(c(.72,.36),r("#1e293b",.55),6),s(c(.5,.42),r("#e5e9ee",.95),7);const l=Xo({from:t.points[0],to:t.points[t.points.length-1],via:t.points.slice(1,-1)});for(const d of l){const h=new sn(.82,20,10);h.scale(1,.32,1);const u=this.holePoint(d,.2);h.translate(u.x,u.y,u.z),s(h,r("#f1f5f9",.95),8)}}else{const c=Oo((o=t.width)!=null?o:4),l=lM(this.frame,t.points,c).map(d=>d.setY(this.faceY(c)));s(ci([l],c,12),r((a=t.color)!=null?a:"#3b82f6",.7),6)}this.route=Oi(n),this.root.add(n)}updateRatsnest(t){const e=t.length?`${this.fromBelow}|${JSON.stringify(t)}`:"";if(e===this.ratsnestKey||(this.ratsnestKey=e,this.ratsnest&&(this.ratsnest.removeFromParent(),this.ratsnest.traverse(c=>{const l=c;!l.isMesh||(l.geometry.dispose(),l.material.dispose())}),this.ratsnest=void 0),!t.length))return;const n=t.some(c=>c.strong),s={strong:[],faint:[]},r=1.1,o=.7;for(const{from:c,to:l,strong:d}of t){const h=this.holePoint(c,0),u=this.holePoint(l,0),f=Math.min(16,3+h.distanceTo(u)*.3),g=Array.from({length:49},(M,x)=>{const y=x/48;return h.clone().lerp(u,y).setY(this.faceY(Math.sin(Math.PI*y)*f+.4))}),_=[0];for(let M=1;M<g.length;M++)_.push(_[M-1]+g[M].distanceTo(g[M-1]));const m=M=>{let x=1;for(;x<g.length-1&&_[x]<M;)x++;const y=_[x]-_[x-1];return g[x-1].clone().lerp(g[x],y?(M-_[x-1])/y:0)},p=_[_.length-1];for(let M=0;M<p;M+=r+o){const x=Math.min(p,M+r),y=[m(M),...g.filter((E,b)=>_[b]>M&&_[b]<x),m(x)];(d||!n?s.strong:s.faint).push(y)}}const a=new at;for(const[c,l]of Object.entries(s)){if(!l.length)continue;const d=new pt(ci(l,c==="strong"?.16:.11,6),Fn(new hn({color:"#fde047",opacity:c==="strong"?.95:.45})));d.renderOrder=8,d.raycast=()=>{},a.add(d)}this.ratsnest=Oi(a),this.root.add(a)}updateTransient(t){var c,l,d,h,u,f;const e=new Set([this.ring,this.wideRing,this.disc,this.discRim]),n=new Set(this.ringMaterials.values());for(const g of[...this.transient.children]){g.removeFromParent();const _=g;_.isInstancedMesh&&_.dispose(),e.has(_.geometry)||_.geometry.dispose();const m=_.material;n.has(m)||m.dispose()}const s=(g,_)=>{g.renderOrder=_,g.raycast=()=>{},this.transient.add(Oi(g))},r=(g,_,m=!1,p=.95)=>{const M=new pt(m?this.wideRing:this.ring,this.ringMaterial(_,p));M.position.copy(this.holePoint(g)),s(M,30)},o=(l=(c=t.highlight)==null?void 0:c.holes)!=null?l:[];if(o.length){const g=new Qo(this.ring,this.ringMaterial(xo),o.length),_=new re;o.forEach((m,p)=>{const M=this.holePoint(m);g.setMatrixAt(p,_.makeTranslation(M.x,M.y,M.z))}),g.frustumCulled=!1,s(g,29)}for(const g of(d=t.selected)!=null?d:[])g.kind==="hole"&&r(g.at,Qn);t.startHole&&r(t.startHole,pM);for(const{at:g,color:_}of(h=t.rings)!=null?h:[])r(g,_,!0);for(const g of(u=t.hovered)!=null?u:[])g.kind==="hole"&&r(g.at,vo,!1,.8);const a=t.route;(a==null?void 0:a.ringEnd)&&a.points.length&&r(a.points[a.points.length-1],Qn,!0);for(const g of(f=t.handles)!=null?f:[]){const _=new pt(this.discRim,this.ringMaterial(Qn,1));_.position.copy(this.holePoint(g,Mo+.6)),s(_,32);const m=new pt(this.disc,this.ringMaterial("#ffffff",1));m.position.copy(_.position),s(m,31)}if(t.box){const{left:g,top:_,right:m,bottom:p}=t.box,M=[[g,_],[m,_],[m,p],[g,p]].map(([A,L])=>this.frame.point(A,L,this.faceY(Mo))),x=new ze,y=[],E=[];M.forEach((A,L)=>{const S=M[(L+1)%4],T=S.clone().sub(A);if(T.lengthSq()<1e-8)return;const I=new v(-T.z,0,T.x).normalize().multiplyScalar(.14),z=y.length/3;for(const G of[A.clone().add(I),A.clone().sub(I),S.clone().add(I),S.clone().sub(I)])y.push(G.x,G.y,G.z);E.push(z,z+1,z+2,z+1,z+3,z+2)}),x.setAttribute("position",new se(y,3)),x.setIndex(E),s(new pt(x,Fn(new hn({color:Qn,opacity:.95,side:xe}))),33);const b=new ze;b.setAttribute("position",new se(M.flatMap(A=>[A.x,A.y,A.z]),3)),b.setIndex([0,1,2,0,2,3]),s(new pt(b,Fn(new hn({color:Qn,opacity:.1,side:xe}))),28)}}setHoleLabels(t){var p,M,x;const e=(p=t==null?void 0:t.cols)!=null?p:0,n=(M=t==null?void 0:t.rows)!=null?M:0,s=t?`${e}x${n} ${JSON.stringify((x=t.holeNames)!=null?x:{})}`:"";if(s===this.holeLabelsKey||(this.holeLabelsKey=s,this.holeLabels&&(this.holeLabels.removeFromParent(),this.holeLabels.traverse(y=>{var A;const E=y;if(!E.isMesh)return;E.geometry.dispose();const b=E.material;(A=b.map)==null||A.dispose(),b.dispose()}),this.holeLabels=void 0),!t||!e||!n))return;const{frame:r}=this,o=new at,a=2.4,c=.5,l=1.35,d=(y,E,b,A)=>{const L=Math.min(28,4096/b),[S,T]=A?[b,a]:[a,b],I=Wn(S*L,T*L,(G,C,N)=>{G.fillStyle="#8a9a91",G.font=`600 ${l*L}px ${hr}`,G.textAlign="center",G.textBaseline="middle",y.forEach((B,K)=>{const H=(E[K]+b/2)*L;A?G.fillText(B,H,N/2):G.fillText(B,C/2,H)})}),z=new pt(new pn(S,T).rotateX(-Math.PI/2),new hn({map:I,transparent:!0,depthWrite:!1,toneMapped:!1}));return z.raycast=()=>{},z},h=Array.from({length:e},(y,E)=>E),u=Array.from({length:n},(y,E)=>E),f=h.map(y=>vd(t,y)),g=h.map(y=>r.x(_e(y))),_=u.map(y=>Md(t,y)),m=u.map(y=>r.z(_e(y)));for(const y of[-1,1]){const E=d(f,g,r.width,!0);E.position.set(0,0,y*(r.depth/2+c+a/2));const b=d(_,m,r.depth,!1);b.position.set(y*(r.width/2+c+a/2),0,0),o.add(E,b)}this.holeLabels=Oi(o),this.root.add(o)}setVisible(t){this.root.visible=t;for(const e of this.glowing.values())for(const n of e.overlays)n.visible=t}forgetGlows(){for(const t of this.glowing.values())for(const e of t.overlays)e.removeFromParent();this.glowing.clear()}dispose(){this.setHoleLabels(),this.forgetGlows(),this.clearGhosts(),this.updateRoute(void 0),this.updateRatsnest([]),this.updateTransient({}),this.root.removeFromParent();for(const t of[...Object.values(this.glows),...Object.values(this.throughGlows)])t.dispose();for(const t of this.ringMaterials.values())t.dispose();for(const t of[this.ring,this.wideRing,this.disc,this.discRim])t.dispose()}}export{ps as $,jd as A,CM as B,$t as C,AM as D,Ki as E,xe as F,at as G,EM as H,fn as I,ne as J,MM as K,yM as L,qe as M,nn as N,ke as O,en as P,gi as Q,RM as R,Qn as S,vM as T,vh as U,v as V,Hg as W,wa as X,Rr as Y,tn as Z,eu as _,bM as a,dn as a0,Ao as a1,Ro as a2,bd as b,vc as c,ei as d,LM as e,Pn as f,tt as g,Ie as h,q as i,Ji as j,Ye as k,TM as l,pt as m,hn as n,re as o,$l as p,xM as q,PM as r,SM as s,pn as t,Xn as u,Ae as v,Wg as w,wM as x,Zl as y,un as z};
