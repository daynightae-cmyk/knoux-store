"use strict";var __kx=(()=>{var xl=Object.defineProperty;var Md=Object.getOwnPropertyDescriptor;var Sd=Object.getOwnPropertyNames;var bd=Object.prototype.hasOwnProperty;var Td=(i,e)=>{for(var t in e)xl(i,t,{get:e[t],enumerable:!0})},wd=(i,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of Sd(e))!bd.call(i,s)&&s!==t&&xl(i,s,{get:()=>e[s],enumerable:!(n=Md(e,s))||n.enumerable});return i};var Ad=i=>wd(xl({},"__esModule",{value:!0}),i);var Ux={};Td(Ux,{KNOuXIdentity:()=>vd,createAudio:()=>Hr,default:()=>Nx,mount:()=>th,timeline:()=>te});var mo="188";var kh=0,nc=1,zh=2;var Tr=1,Gh=2,Ts=3,Ti=0,Vt=1,xn=2,ki=0,ws=1,_n=2,ic=3,sc=4,wr=5;var zi=100,Vh=101,Hh=102,Wh=103,Xh=104,go=200,Gi=201,qh=202,Yh=203,rc=204,Ar=205,Zh=206,$h=207,Jh=208,Kh=209,Qh=210,jh=211,eu=212,tu=213,nu=214,Ra=0,Ca=1,Pa=2,ms=3,Ia=4,La=5,Da=6,Na=7,xo=0,iu=1,su=2,Wn=0,ac=1,oc=2,lc=3,Er=4,cc=5,hc=6,uc=7;var dc=300,li=301,wi=302,Rr=303,Cr=304,Ua=1e3,Un=1001,Fa=1002,At=1003,_o=1004;var fc=1005;var Kt=1006,ru=1007;var Vi=1008;var nn=1009,pc=1010,mc=1011,As=1012,vo=1013,Cn=1014,cn=1015,Pn=1016,yo=1017,Mo=1018,Hi=1020,gc=35902,xc=35899,_c=1021,vc=1022,In=1023,Fn=1026,Xn=1027,So=1028,bo=1029,Ai=1030,To=1031;var wo=1033,Pr=33776,Ir=33777,Lr=33778,Dr=33779,Ao=35840,Eo=35841,Ro=35842,Co=35843,Po=36196,Io=37492,Lo=37496,Do=37488,No=37489,Nr=37490,Uo=37491,Fo=37808,Oo=37809,Bo=37810,ko=37811,zo=37812,Go=37813,Vo=37814,Ho=37815,Wo=37816,Xo=37817,qo=37818,Yo=37819,Zo=37820,$o=37821,Jo=36492,Ko=36494,Qo=36495,jo=36283,el=36284,Ur=36285,tl=36286;var $s=2300,Oa=2301,Aa=2302,ql=2303,Yl=2400,Zl=2401,$l=2402;var au=3200;var Fr=0,ou=1,ci="",Jt="srgb",ii="srgb-linear",Js="linear",dt="srgb";var Ea=7680;var lu=519,cu=512,hu=513,uu=514,yc=515,du=516,fu=517,Mc=518,Sc=519,bc=35044,Tc=35048;var wc="300 es",mn=2e3,gs=2001;function Ed(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var Rd={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Rd.Float16Array=Float16Array);function Cd(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Ks(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function pu(){let i=Ks("canvas");return i.style.display="block",i}var ih={},xs=null;function Qs(...i){let e="THREE."+i.shift();xs?xs("log",e,...i):console.log(e,...i)}function mu(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function We(...i){i=mu(i);let e="THREE."+i.shift();if(xs)xs("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ge(...i){i=mu(i);let e="THREE."+i.shift();if(xs)xs("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function gn(...i){let e=i.join(" ");e in ih||(ih[e]=!0,We(...i))}function gu(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var xu={[Ra]:Ra,[Pa]:Da,[Ia]:Ia,[ms]:La,[Ca]:Ca,[Da]:Pa,[Na]:Na,[La]:ms},On=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},Wt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var _l=Math.PI/180,Ba=180/Math.PI;function Wi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Wt[i&255]+Wt[i>>8&255]+Wt[i>>16&255]+Wt[i>>24&255]+"-"+Wt[e&255]+Wt[e>>8&255]+"-"+Wt[e>>16&15|64]+Wt[e>>24&255]+"-"+Wt[t&63|128]+Wt[t>>8&255]+"-"+Wt[t>>16&255]+Wt[t>>24&255]+Wt[n&255]+Wt[n>>8&255]+Wt[n>>16&255]+Wt[n>>24&255]).toLowerCase()}function je(i,e,t){return Math.max(e,Math.min(t,i))}function Pd(i,e){return(i%e+e)%e}function vl(i,e,t){return(1-t)*i+t*e}function nl(i){return Math.pow(2,Math.floor(Math.log2(i)))}function il(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function _u(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=il(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function vu(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=il(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Ic=class Ic{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Ic.prototype.isVector2=!0;var Re=Ic,Bn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],d=n[s+2],h=n[s+3],u=r[a+0],f=r[a+1],x=r[a+2],_=r[a+3];if(h!==_||c!==u||l!==f||d!==x){let m=c*u+l*f+d*x+h*_;m<0&&(u=-u,f=-f,x=-x,_=-_,m=-m);let g=1-o;if(m<.9995){let y=Math.acos(m),A=Math.sin(y);g=Math.sin(g*y)/A,o=Math.sin(o*y)/A,c=c*g+u*o,l=l*g+f*o,d=d*g+x*o,h=h*g+_*o}else{c=c*g+u*o,l=l*g+f*o,d=d*g+x*o,h=h*g+_*o;let y=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=y,l*=y,d*=y,h*=y}}e[t]=c,e[t+1]=l,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],d=n[s+3],h=r[a],u=r[a+1],f=r[a+2],x=r[a+3];return e[t]=o*x+d*h+c*f-l*u,e[t+1]=c*x+d*u+l*h-o*f,e[t+2]=l*x+d*f+o*u-c*h,e[t+3]=d*x-o*h-c*u-l*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),d=o(s/2),h=o(r/2),u=c(n/2),f=c(s/2),x=c(r/2);switch(a){case"XYZ":this._x=u*d*h+l*f*x,this._y=l*f*h-u*d*x,this._z=l*d*x+u*f*h,this._w=l*d*h-u*f*x;break;case"YXZ":this._x=u*d*h+l*f*x,this._y=l*f*h-u*d*x,this._z=l*d*x-u*f*h,this._w=l*d*h+u*f*x;break;case"ZXY":this._x=u*d*h-l*f*x,this._y=l*f*h+u*d*x,this._z=l*d*x+u*f*h,this._w=l*d*h-u*f*x;break;case"ZYX":this._x=u*d*h-l*f*x,this._y=l*f*h+u*d*x,this._z=l*d*x-u*f*h,this._w=l*d*h+u*f*x;break;case"YZX":this._x=u*d*h+l*f*x,this._y=l*f*h+u*d*x,this._z=l*d*x-u*f*h,this._w=l*d*h-u*f*x;break;case"XZY":this._x=u*d*h-l*f*x,this._y=l*f*h-u*d*x,this._z=l*d*x+u*f*h,this._w=l*d*h+u*f*x;break;default:We("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],d=t[6],h=t[10],u=n+o+h;if(u>0){let f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(d-c)*f,this._y=(r-l)*f,this._z=(a-s)*f}else if(n>o&&n>h){let f=2*Math.sqrt(1+n-o-h);this._w=(d-c)/f,this._x=.25*f,this._y=(s+a)/f,this._z=(r+l)/f}else if(o>h){let f=2*Math.sqrt(1+o-n-h);this._w=(r-l)/f,this._x=(s+a)/f,this._y=.25*f,this._z=(c+d)/f}else{let f=2*Math.sqrt(1+h-n-o);this._w=(a-s)/f,this._x=(r+l)/f,this._y=(c+d)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,d=t._w;return this._x=n*d+a*o+s*l-r*c,this._y=s*d+a*c+r*o-n*l,this._z=r*d+a*l+n*c-s*o,this._w=a*d-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),d=Math.sin(l);c=Math.sin(c*l)/d,t=Math.sin(t*l)/d,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Lc=class Lc{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(sh.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(sh.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),d=2*(o*t-r*s),h=2*(r*n-a*t);return this.x=t+c*l+a*h-o*d,this.y=n+c*d+o*l-r*h,this.z=s+c*h+r*d-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return yl.copy(this).projectOnVector(e),this.sub(yl)}reflect(e){return this.sub(yl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Lc.prototype.isVector3=!0;var B=Lc,yl=new B,sh=new Bn,Dc=class Dc{constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=c,d[6]=n,d[7]=a,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],d=n[4],h=n[7],u=n[2],f=n[5],x=n[8],_=s[0],m=s[3],g=s[6],y=s[1],A=s[4],M=s[7],w=s[2],b=s[5],p=s[8];return r[0]=a*_+o*y+c*w,r[3]=a*m+o*A+c*b,r[6]=a*g+o*M+c*p,r[1]=l*_+d*y+h*w,r[4]=l*m+d*A+h*b,r[7]=l*g+d*M+h*p,r[2]=u*_+f*y+x*w,r[5]=u*m+f*A+x*b,r[8]=u*g+f*M+x*p,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],d=e[8];return t*a*d-t*o*l-n*r*d+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],d=e[8],h=d*a-o*l,u=o*c-d*r,f=l*r-a*c,x=t*h+n*u+s*f;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/x;return e[0]=h*_,e[1]=(s*l-d*n)*_,e[2]=(o*n-s*a)*_,e[3]=u*_,e[4]=(d*t-s*c)*_,e[5]=(s*r-o*t)*_,e[6]=f*_,e[7]=(n*c-l*t)*_,e[8]=(a*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return gn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ml.makeScale(e,t)),this}rotate(e){return gn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ml.makeRotation(-e)),this}translate(e,t){return gn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ml.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Dc.prototype.isMatrix3=!0;var Je=Dc,Ml=new Je,rh=new Je().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ah=new Je().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Id(){let i={enabled:!0,workingColorSpace:ii,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===dt&&(s.r=ni(s.r),s.g=ni(s.g),s.b=ni(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===dt&&(s.r=ps(s.r),s.g=ps(s.g),s.b=ps(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ci?Js:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ii]:{primaries:e,whitePoint:n,transfer:Js,toXYZ:rh,fromXYZ:ah,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Jt},outputColorSpaceConfig:{drawingBufferColorSpace:Jt}},[Jt]:{primaries:e,whitePoint:n,transfer:dt,toXYZ:rh,fromXYZ:ah,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Jt}}}),i}var st=Id();function ni(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ps(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ji,ka=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ji===void 0&&(Ji=Ks("canvas")),Ji.width=e.width,Ji.height=e.height;let s=Ji.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ji}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ks("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ni(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(ni(t[n]/255)*255):t[n]=ni(t[n]);return{data:t,width:e.width,height:e.height}}else return We("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Ld=0,_s=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ld++}),this.uuid=Wi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Sl(s[a].image)):r.push(Sl(s[a]))}else r=Sl(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Sl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ka.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(We("Texture: Unable to serialize Texture."),{})}var Dd=0,bl=new B,Qt=class i extends On{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Un,s=Un,r=Kt,a=Vi,o=In,c=nn,l=i.DEFAULT_ANISOTROPY,d=ci){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Dd++}),this.uuid=Wi(),this.name="",this.source=new _s(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Re(0,0),this.repeat=new Re(1,1),this.center=new Re(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Je,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(bl).x}get height(){return this.source.getSize(bl).y}get depth(){return this.source.getSize(bl).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){We(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){We(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==dc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ua:e.x=e.x-Math.floor(e.x);break;case Un:e.x=e.x<0?0:1;break;case Fa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ua:e.y=e.y-Math.floor(e.y);break;case Un:e.y=e.y<0?0:1;break;case Fa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Qt.DEFAULT_IMAGE=null;Qt.DEFAULT_MAPPING=dc;Qt.DEFAULT_ANISOTROPY=1;var Nc=class Nc{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=je(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],d=c[4],h=c[8],u=c[1],f=c[5],x=c[9],_=c[2],m=c[6],g=c[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(x-m)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(x+m)<.1&&Math.abs(l+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let A=(l+1)/2,M=(f+1)/2,w=(g+1)/2,b=(d+u)/4,p=(h+_)/4,v=(x+m)/4;return A>M&&A>w?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=b/n,r=p/n):M>w?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=v/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=p/r,s=v/r),this.set(n,s,r,t),this}let y=Math.sqrt((m-x)*(m-x)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(y)<.001&&(y=1),this.x=(m-x)/y,this.y=(h-_)/y,this.z=(u-d)/y,this.w=Math.acos((l+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Nc.prototype.isVector4=!0;var yt=Nc,za=class extends On{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Kt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new yt(0,0,e,t),this.scissorTest=!1,this.viewport=new yt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Qt({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Kt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=e,c.height=t,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new _s(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},jt=class extends za{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},js=class extends Qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=At,this.minFilter=At,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ga=class extends Qt{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=At,this.minFilter=At,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var po=class po{constructor(e,t,n,s,r,a,o,c,l,d,h,u,f,x,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,d,h,u,f,x,_,m)}set(e,t,n,s,r,a,o,c,l,d,h,u,f,x,_,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=d,g[10]=h,g[14]=u,g[3]=f,g[7]=x,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new po().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Ki.setFromMatrixColumn(e,0).length(),r=1/Ki.setFromMatrixColumn(e,1).length(),a=1/Ki.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let u=a*d,f=a*h,x=o*d,_=o*h;t[0]=c*d,t[4]=-c*h,t[8]=l,t[1]=f+x*l,t[5]=u-_*l,t[9]=-o*c,t[2]=_-u*l,t[6]=x+f*l,t[10]=a*c}else if(e.order==="YXZ"){let u=c*d,f=c*h,x=l*d,_=l*h;t[0]=u+_*o,t[4]=x*o-f,t[8]=a*l,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=f*o-x,t[6]=_+u*o,t[10]=a*c}else if(e.order==="ZXY"){let u=c*d,f=c*h,x=l*d,_=l*h;t[0]=u-_*o,t[4]=-a*h,t[8]=x+f*o,t[1]=f+x*o,t[5]=a*d,t[9]=_-u*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let u=a*d,f=a*h,x=o*d,_=o*h;t[0]=c*d,t[4]=x*l-f,t[8]=u*l+_,t[1]=c*h,t[5]=_*l+u,t[9]=f*l-x,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let u=a*c,f=a*l,x=o*c,_=o*l;t[0]=c*d,t[4]=_-u*h,t[8]=x*h+f,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-l*d,t[6]=f*h+x,t[10]=u-_*h}else if(e.order==="XZY"){let u=a*c,f=a*l,x=o*c,_=o*l;t[0]=c*d,t[4]=-h,t[8]=l*d,t[1]=u*h+_,t[5]=a*d,t[9]=f*h-x,t[2]=x*h-f,t[6]=o*d,t[10]=_*h+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Nd,e,Ud)}lookAt(e,t,n){let s=this.elements;return rn.subVectors(e,t),rn.lengthSq()===0&&(rn.z=1),rn.normalize(),pi.crossVectors(n,rn),pi.lengthSq()===0&&(Math.abs(n.z)===1?rn.x+=1e-4:rn.z+=1e-4,rn.normalize(),pi.crossVectors(n,rn)),pi.normalize(),$r.crossVectors(rn,pi),s[0]=pi.x,s[4]=$r.x,s[8]=rn.x,s[1]=pi.y,s[5]=$r.y,s[9]=rn.y,s[2]=pi.z,s[6]=$r.z,s[10]=rn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],d=n[1],h=n[5],u=n[9],f=n[13],x=n[2],_=n[6],m=n[10],g=n[14],y=n[3],A=n[7],M=n[11],w=n[15],b=s[0],p=s[4],v=s[8],L=s[12],R=s[1],U=s[5],V=s[9],O=s[13],Y=s[2],ee=s[6],G=s[10],F=s[14],N=s[3],I=s[7],q=s[11],H=s[15];return r[0]=a*b+o*R+c*Y+l*N,r[4]=a*p+o*U+c*ee+l*I,r[8]=a*v+o*V+c*G+l*q,r[12]=a*L+o*O+c*F+l*H,r[1]=d*b+h*R+u*Y+f*N,r[5]=d*p+h*U+u*ee+f*I,r[9]=d*v+h*V+u*G+f*q,r[13]=d*L+h*O+u*F+f*H,r[2]=x*b+_*R+m*Y+g*N,r[6]=x*p+_*U+m*ee+g*I,r[10]=x*v+_*V+m*G+g*q,r[14]=x*L+_*O+m*F+g*H,r[3]=y*b+A*R+M*Y+w*N,r[7]=y*p+A*U+M*ee+w*I,r[11]=y*v+A*V+M*G+w*q,r[15]=y*L+A*O+M*F+w*H,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],d=e[2],h=e[6],u=e[10],f=e[14],x=e[3],_=e[7],m=e[11],g=e[15],y=c*f-l*u,A=o*f-l*h,M=o*u-c*h,w=a*f-l*d,b=a*u-c*d,p=a*h-o*d;return t*(_*y-m*A+g*M)-n*(x*y-m*w+g*b)+s*(x*A-_*w+g*p)-r*(x*M-_*b+m*p)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],d=e[10];return t*(a*d-o*l)-n*(r*d-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],d=e[8],h=e[9],u=e[10],f=e[11],x=e[12],_=e[13],m=e[14],g=e[15],y=t*o-n*a,A=t*c-s*a,M=t*l-r*a,w=n*c-s*o,b=n*l-r*o,p=s*l-r*c,v=d*_-h*x,L=d*m-u*x,R=d*g-f*x,U=h*m-u*_,V=h*g-f*_,O=u*g-f*m,Y=y*O-A*V+M*U+w*R-b*L+p*v;if(Y===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let ee=1/Y;return e[0]=(o*O-c*V+l*U)*ee,e[1]=(s*V-n*O-r*U)*ee,e[2]=(_*p-m*b+g*w)*ee,e[3]=(u*b-h*p-f*w)*ee,e[4]=(c*R-a*O-l*L)*ee,e[5]=(t*O-s*R+r*L)*ee,e[6]=(m*M-x*p-g*A)*ee,e[7]=(d*p-u*M+f*A)*ee,e[8]=(a*V-o*R+l*v)*ee,e[9]=(n*R-t*V-r*v)*ee,e[10]=(x*b-_*M+g*y)*ee,e[11]=(h*M-d*b-f*y)*ee,e[12]=(o*L-a*U-c*v)*ee,e[13]=(t*U-n*L+s*v)*ee,e[14]=(_*A-x*w-m*y)*ee,e[15]=(d*w-h*A+u*y)*ee,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,d=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,d*o+n,d*c-s*a,0,l*c-s*o,d*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,d=a+a,h=o+o,u=r*l,f=r*d,x=r*h,_=a*d,m=a*h,g=o*h,y=c*l,A=c*d,M=c*h,w=n.x,b=n.y,p=n.z;return s[0]=(1-(_+g))*w,s[1]=(f+M)*w,s[2]=(x-A)*w,s[3]=0,s[4]=(f-M)*b,s[5]=(1-(u+g))*b,s[6]=(m+y)*b,s[7]=0,s[8]=(x+A)*p,s[9]=(m-y)*p,s[10]=(1-(u+_))*p,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=Ki.set(s[0],s[1],s[2]).length(),o=Ki.set(s[4],s[5],s[6]).length(),c=Ki.set(s[8],s[9],s[10]).length();r<0&&(a=-a),yn.copy(this);let l=1/a,d=1/o,h=1/c;return yn.elements[0]*=l,yn.elements[1]*=l,yn.elements[2]*=l,yn.elements[4]*=d,yn.elements[5]*=d,yn.elements[6]*=d,yn.elements[8]*=h,yn.elements[9]*=h,yn.elements[10]*=h,t.setFromRotationMatrix(yn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=mn,c=!1){let l=this.elements,d=2*r/(t-e),h=2*r/(n-s),u=(t+e)/(t-e),f=(n+s)/(n-s),x,_;if(c)x=r/(a-r),_=a*r/(a-r);else if(o===mn)x=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===gs)x=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=x,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=mn,c=!1){let l=this.elements,d=2/(t-e),h=2/(n-s),u=-(t+e)/(t-e),f=-(n+s)/(n-s),x,_;if(c)x=1/(a-r),_=a/(a-r);else if(o===mn)x=-2/(a-r),_=-(a+r)/(a-r);else if(o===gs)x=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=d,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=h,l[9]=0,l[13]=f,l[2]=0,l[6]=0,l[10]=x,l[14]=_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};po.prototype.isMatrix4=!0;var ft=po,Ki=new B,yn=new ft,Nd=new B(0,0,0),Ud=new B(1,1,1),pi=new B,$r=new B,rn=new B,oh=new ft,lh=new Bn,kn=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],d=s[9],h=s[2],u=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(je(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,f),this._y=0);break;default:We("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return oh.makeRotationFromQuaternion(e),this.setFromRotationMatrix(oh,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return lh.setFromEuler(this),this.setFromQuaternion(lh,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var er=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Fd=0,ch=new B,Qi=new Bn,Kn=new ft,Jr=new B,Bs=new B,Od=new B,Bd=new Bn,hh=new B(1,0,0),uh=new B(0,1,0),dh=new B(0,0,1),fh={type:"added"},kd={type:"removed"},ji={type:"childadded",child:null},Tl={type:"childremoved",child:null},wl=!0,Al=!0,kt=class i extends On{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Fd++}),this.uuid=Wi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new B,t=new kn,n=new Bn,s=new B(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ft},normalMatrix:{value:new Je}}),this.matrix=new ft,this.matrixWorld=new ft,this.matrixAutoUpdate=wl,this.matrixWorldAutoUpdate=Al,this.matrixWorldNeedsUpdate=!1,this.layers=new er,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.premultiply(Qi),this}rotateX(e){return this.rotateOnAxis(hh,e)}rotateY(e){return this.rotateOnAxis(uh,e)}rotateZ(e){return this.rotateOnAxis(dh,e)}translateOnAxis(e,t){return ch.copy(e).applyQuaternion(this.quaternion),this.position.add(ch.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(hh,e)}translateY(e){return this.translateOnAxis(uh,e)}translateZ(e){return this.translateOnAxis(dh,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Kn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Jr.copy(e):Jr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Bs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Kn.lookAt(Bs,Jr,this.up):Kn.lookAt(Jr,Bs,this.up),this.quaternion.setFromRotationMatrix(Kn),s&&(Kn.extractRotation(s.matrixWorld),Qi.setFromRotationMatrix(Kn),this.quaternion.premultiply(Qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ge("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(fh),ji.child=e,this.dispatchEvent(ji),ji.child=null):Ge("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(kd),Tl.child=e,this.dispatchEvent(Tl),Tl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Kn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Kn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Kn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(fh),ji.child=e,this.dispatchEvent(ji),ji.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bs,e,Od),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bs,Bd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){let h=c[l];r(e.shapes,h)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),d=a(e.images),h=a(e.shapes),u=a(e.skeletons),f=a(e.animations),x=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),d.length>0&&(n.images=d),h.length>0&&(n.shapes=h),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),x.length>0&&(n.nodes=x)}return n.object=s,n;function a(o){let c=[];for(let l in o){let d=o[l];delete d.metadata,c.push(d)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return gn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wl}static set DEFAULT_MATRIX_AUTO_UPDATE(e){gn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wl=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return gn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Al}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){gn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Al=e}};kt.DEFAULT_UP=new B(0,1,0);var bt=class extends kt{constructor(){super(),this.isGroup=!0,this.type="Group"}},zd={type:"move"},vs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new bt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new bt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new B,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new B),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new bt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new B,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new B,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),g=this._getHandJoint(l,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=d.position.distanceTo(h.position),f=.02,x=.005;l.inputState.pinching&&u>f+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=f-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(zd)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new bt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},yu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Mn={h:0,s:0,l:0},Ii={h:0,s:0,l:0};function El(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var qe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Jt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,st.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=st.workingColorSpace){return this.r=e,this.g=t,this.b=n,st.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=st.workingColorSpace){if(e=Pd(e,1),t=je(t,0,1),n=je(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=El(a,r,e+1/3),this.g=El(a,r,e),this.b=El(a,r,e-1/3)}return st.colorSpaceToWorking(this,s),this}setStyle(e,t=Jt){function n(r){r!==void 0&&parseFloat(r)<1&&We("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:We("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);We("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Jt){let n=yu[e.toLowerCase()];return n!==void 0?this.setHex(n,t):We("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=ni(e.r),this.g=ni(e.g),this.b=ni(e.b),this}copyLinearToSRGB(e){return this.r=ps(e.r),this.g=ps(e.g),this.b=ps(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Jt){return st.workingToColorSpace(Xt.copy(this),e),Math.round(je(Xt.r*255,0,255))*65536+Math.round(je(Xt.g*255,0,255))*256+Math.round(je(Xt.b*255,0,255))}getHexString(e=Jt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=st.workingColorSpace){st.workingToColorSpace(Xt.copy(this),t);let n=Xt.r,s=Xt.g,r=Xt.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,d=(o+a)/2;if(o===a)c=0,l=0;else{let h=a-o;switch(l=d<=.5?h/(a+o):h/(2-a-o),a){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return e.h=c,e.s=l,e.l=d,e}getRGB(e,t=st.workingColorSpace){return st.workingToColorSpace(Xt.copy(this),t),e.r=Xt.r,e.g=Xt.g,e.b=Xt.b,e}getStyle(e=Jt){st.workingToColorSpace(Xt.copy(this),e);let t=Xt.r,n=Xt.g,s=Xt.b;return e!==Jt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Mn),this.setHSL(Mn.h+e,Mn.s+t,Mn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Mn),e.getHSL(Ii),Mn.s===0&&(Mn.h=Ii.h),Ii.s===0&&(Ii.h=Mn.h);let n=vl(Mn.h,Ii.h,t),s=vl(Mn.s,Ii.s,t),r=vl(Mn.l,Ii.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Xt=new qe;qe.NAMES=yu;var si=class extends kt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Sn=new B,Qn=new B,Rl=new B,jn=new B,es=new B,ts=new B,ph=new B,Cl=new B,Pl=new B,Il=new B,Ll=new yt,Dl=new yt,Nl=new yt,ys=class i{constructor(e=new B,t=new B,n=new B){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Sn.subVectors(e,t),s.cross(Sn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Sn.subVectors(s,t),Qn.subVectors(n,t),Rl.subVectors(e,t);let a=Sn.dot(Sn),o=Sn.dot(Qn),c=Sn.dot(Rl),l=Qn.dot(Qn),d=Qn.dot(Rl),h=a*l-o*o;if(h===0)return r.set(0,0,0),null;let u=1/h,f=(l*c-o*d)*u,x=(a*d-o*c)*u;return r.set(1-f-x,x,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,jn)===null?!1:jn.x>=0&&jn.y>=0&&jn.x+jn.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,jn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,jn.x),c.addScaledVector(a,jn.y),c.addScaledVector(o,jn.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return Ll.setScalar(0),Dl.setScalar(0),Nl.setScalar(0),Ll.fromBufferAttribute(e,t),Dl.fromBufferAttribute(e,n),Nl.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(Ll,r.x),a.addScaledVector(Dl,r.y),a.addScaledVector(Nl,r.z),a}static isFrontFacing(e,t,n,s){return Sn.subVectors(n,t),Qn.subVectors(e,t),Sn.cross(Qn).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Sn.subVectors(this.c,this.b),Qn.subVectors(this.a,this.b),Sn.cross(Qn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;es.subVectors(s,n),ts.subVectors(r,n),Cl.subVectors(e,n);let c=es.dot(Cl),l=ts.dot(Cl);if(c<=0&&l<=0)return t.copy(n);Pl.subVectors(e,s);let d=es.dot(Pl),h=ts.dot(Pl);if(d>=0&&h<=d)return t.copy(s);let u=c*h-d*l;if(u<=0&&c>=0&&d<=0&&c-d>0)return a=c/(c-d),t.copy(n).addScaledVector(es,a);Il.subVectors(e,r);let f=es.dot(Il),x=ts.dot(Il);if(x>=0&&f<=x)return t.copy(r);let _=f*l-c*x;if(_<=0&&l>=0&&x<=0)return o=l/(l-x),t.copy(n).addScaledVector(ts,o);let m=d*x-f*h;if(m<=0&&h-d>=0&&f-x>=0)return ph.subVectors(r,s),o=(h-d)/(h-d+(f-x)),t.copy(s).addScaledVector(ph,o);let g=1/(m+_+u);return a=_*g,o=u*g,t.copy(n).addScaledVector(es,a).addScaledVector(ts,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},zn=class{constructor(e=new B(1/0,1/0,1/0),t=new B(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(bn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(bn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=bn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,bn):bn.fromBufferAttribute(r,a),bn.applyMatrix4(e.matrixWorld),this.expandByPoint(bn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Kr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Kr.copy(n.boundingBox)),Kr.applyMatrix4(e.matrixWorld),this.union(Kr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,bn),bn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(ks),Qr.subVectors(this.max,ks),ns.subVectors(e.a,ks),is.subVectors(e.b,ks),ss.subVectors(e.c,ks),!Ul(Gd,ns,is,ss,Qr)))return!1;mi.subVectors(is,ns),gi.subVectors(ss,is),Li.subVectors(ns,ss);let t=[0,-mi.z,mi.y,0,-gi.z,gi.y,0,-Li.z,Li.y,mi.z,0,-mi.x,gi.z,0,-gi.x,Li.z,0,-Li.x,-mi.y,mi.x,0,-gi.y,gi.x,0,-Li.y,Li.x,0];return Ul(t,ns,is,ss,Qr)?(jr.crossVectors(mi,gi),t=[jr.x,jr.y,jr.z],Ul(t,ns,is,ss,Qr)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,bn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(bn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ei[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ei[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ei[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ei[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ei[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ei[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ei[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ei[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ei),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ei=[new B,new B,new B,new B,new B,new B,new B,new B],bn=new B,Kr=new zn,ns=new B,is=new B,ss=new B,mi=new B,gi=new B,Li=new B,ks=new B,Qr=new B,jr=new B,Di=new B,Gd=[1,0,0,0,1,0,0,0,1];function Ul(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Di.fromArray(i,r);let o=s.x*Math.abs(Di.x)+s.y*Math.abs(Di.y)+s.z*Math.abs(Di.z),c=e.dot(Di),l=t.dot(Di),d=n.dot(Di);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>o)return!1}return!0}var It=new B,ea=new Re,Vd=0,Ct=class extends On{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Vd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=bc,this.updateRanges=[],this.gpuType=cn,this.version=0,this._normalizationScale=e!==void 0?il(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ea.fromBufferAttribute(this,t),ea.applyMatrix3(e),this.setXY(t,ea.x,ea.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyMatrix3(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyMatrix4(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.applyNormalMatrix(e),this.setXYZ(t,It.x,It.y,It.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)It.fromBufferAttribute(this,t),It.transformDirection(e),this.setXYZ(t,It.x,It.y,It.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):_u(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):vu(e,this.array)}};var tr=class extends Ct{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var nr=class extends Ct{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var vt=class extends Ct{constructor(e,t,n){super(new Float32Array(e),t,n)}},Hd=new zn,zs=new B,Fl=new B,ri=class{constructor(e=new B,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Hd.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;zs.subVectors(e,this.center);let t=zs.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(zs,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Fl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(zs.copy(e.center).add(Fl)),this.expandByPoint(zs.copy(e.center).sub(Fl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Wd=0,pn=new ft,Ol=new kt,rs=new B,an=new zn,Gs=new zn,Dn=new B,ta=new B,na=new B,Lt=class i extends On{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Wd++}),this.uuid=Wi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ed(e)?nr:tr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Je().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return pn.makeRotationFromQuaternion(e),this.applyMatrix4(pn),this}rotateX(e){return pn.makeRotationX(e),this.applyMatrix4(pn),this}rotateY(e){return pn.makeRotationY(e),this.applyMatrix4(pn),this}rotateZ(e){return pn.makeRotationZ(e),this.applyMatrix4(pn),this}translate(e,t,n){return pn.makeTranslation(e,t,n),this.applyMatrix4(pn),this}scale(e,t,n){return pn.makeScale(e,t,n),this.applyMatrix4(pn),this}lookAt(e){return Ol.lookAt(e),Ol.updateMatrix(),this.applyMatrix4(Ol.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rs).negate(),this.translate(rs.x,rs.y,rs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new vt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&We("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new zn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ge("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new B(-1/0,-1/0,-1/0),new B(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];an.setFromBufferAttribute(r),this.morphTargetsRelative?(ta.addVectors(this.boundingBox.min,an.min),na.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(ta),this.boundingBox.expandByPoint(na)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ge('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ri);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ge("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new B,1/0);return}if(e){let n=this.boundingSphere.center;if(an.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Gs.setFromBufferAttribute(o),this.morphTargetsRelative?(ta.addVectors(an.min,Gs.min),na.addVectors(an.max,Gs.max),an.expandByPoint(ta),an.expandByPoint(na)):(an.expandByPoint(Gs.min),an.expandByPoint(Gs.max))}an.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)Dn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(Dn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,d=o.count;l<d;l++)Dn.fromBufferAttribute(o,l),c&&(rs.fromBufferAttribute(e,l),Dn.add(rs)),s=Math.max(s,n.distanceToSquared(Dn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ge('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ge("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Ct(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let L=0;L<n.count;L++)o[L]=new B,c[L]=new B;let d=new B,h=new B,u=new B,f=new Re,x=new Re,_=new Re,m=new B,g=new B;function y(L,R,U){l[L]=l[R]=l[U]=1,d.fromBufferAttribute(n,L),h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,U),f.fromBufferAttribute(r,L),x.fromBufferAttribute(r,R),_.fromBufferAttribute(r,U),h.sub(d),u.sub(d),x.sub(f),_.sub(f);let V=1/(x.x*_.y-_.x*x.y);isFinite(V)&&(m.copy(h).multiplyScalar(_.y).addScaledVector(u,-x.y).multiplyScalar(V),g.copy(u).multiplyScalar(x.x).addScaledVector(h,-_.x).multiplyScalar(V),o[L].add(m),o[R].add(m),o[U].add(m),c[L].add(g),c[R].add(g),c[U].add(g))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let L=0,R=A.length;L<R;++L){let U=A[L],V=U.start,O=U.count;for(let Y=V,ee=Math.min(e.count,V+O);Y<ee;Y+=3)y(e.getX(Y+0),e.getX(Y+1),e.getX(Y+2))}let M=new B,w=new B,b=new B,p=new B;function v(L){b.fromBufferAttribute(s,L),p.copy(b);let R=o[L];M.copy(R),M.sub(b.multiplyScalar(b.dot(R))).normalize(),M.lengthSq()===0&&(Math.abs(p.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(p,M).normalize()),w.crossVectors(p,R);let V=w.dot(c[L])<0?-1:1;a.setXYZW(L,M.x,M.y,M.z,V)}for(let L=0,R=n.count;L<R;++L)l[L]&&v(L);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Ct(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);let s=new B,r=new B,a=new B,o=new B,c=new B,l=new B,d=new B,h=new B;if(e)for(let u=0,f=e.count;u<f;u+=3){let x=e.getX(u+0),_=e.getX(u+1),m=e.getX(u+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,_),a.fromBufferAttribute(t,m),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(n,x),c.fromBufferAttribute(n,_),l.fromBufferAttribute(n,m),o.add(d),c.add(d),l.add(d),n.setXYZ(x,o.x,o.y,o.z),n.setXYZ(_,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=t.count;u<f;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),n.setXYZ(u+0,d.x,d.y,d.z),n.setXYZ(u+1,d.x,d.y,d.z),n.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Dn.fromBufferAttribute(e,t),Dn.normalize(),e.setXYZ(t,Dn.x,Dn.y,Dn.z)}toNonIndexed(){function e(o,c){let l=o.array,d=o.itemSize,h=o.normalized,u=new l.constructor(c.length*d),f=0,x=0;for(let _=0,m=c.length;_<m;_++){o.isInterleavedBufferAttribute?f=c[_]*o.data.stride+o.offset:f=c[_]*d;for(let g=0;g<d;g++)u[x++]=l[f++]}return new Ct(u,d,h)}if(this.index===null)return We("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let d=0,h=l.length;d<h;d++){let u=l[d],f=e(u,n);c.push(f)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],d=[];for(let h=0,u=l.length;h<u;h++){let f=l[h];d.push(f.toJSON(e.data))}d.length>0&&(s[c]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let d=s[l];this.setAttribute(l,d.clone(t))}let r=e.morphAttributes;for(let l in r){let d=[],h=r[l];for(let u=0,f=h.length;u<f;u++)d.push(h[u].clone(t));this.morphAttributes[l]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,d=a.length;l<d;l++){let h=a[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Va=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=bc,this.updateRanges=[],this.version=0,this.uuid=Wi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=mh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=mh(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function mh(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Wi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var $t=new B,ir=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?il(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix4(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyNormalMatrix(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.transformDirection(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Qs("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new Ct(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Qs("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):_u(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):vu(e,this.data.array)}},Bl=new B,Xd=new B,qd=new Je,Tn=class{constructor(e=new B(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Bl.subVectors(n,t).cross(Xd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Bl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||qd.getNormalMatrix(e),s=this.coplanarPoint(Bl).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Yd=0,wn=class extends On{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Yd++}),this.uuid=Wi(),this.name="",this.type="Material",this.blending=ws,this.side=Ti,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=rc,this.blendDst=Ar,this.blendEquation=zi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qe(0,0,0),this.blendAlpha=0,this.depthFunc=ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=lu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ea,this.stencilZFail=Ea,this.stencilZPass=Ea,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){We(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){We(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new qe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Tn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Re().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Re().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},_i=class extends wn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new qe(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},as,Vs=new B,os=new B,ls=new B,cs=new Re,Hs=new Re,Mu=new ft,ia=new B,Ws=new B,sa=new B,gh=new Re,kl=new Re,xh=new Re,Fi=class extends kt{constructor(e=new _i){if(super(),this.isSprite=!0,this.type="Sprite",as===void 0){as=new Lt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Va(t,5);as.setIndex([0,1,2,0,2,3]),as.setAttribute("position",new ir(n,3,0,!1)),as.setAttribute("uv",new ir(n,2,3,!1))}this.geometry=as,this.material=e,this.center=new Re(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ge('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),os.setFromMatrixScale(this.matrixWorld),Mu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ls.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&os.multiplyScalar(-ls.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;ra(ia.set(-.5,-.5,0),ls,a,os,s,r),ra(Ws.set(.5,-.5,0),ls,a,os,s,r),ra(sa.set(.5,.5,0),ls,a,os,s,r),gh.set(0,0),kl.set(1,0),xh.set(1,1);let o=e.ray.intersectTriangle(ia,Ws,sa,!1,Vs);if(o===null&&(ra(Ws.set(-.5,.5,0),ls,a,os,s,r),kl.set(0,1),o=e.ray.intersectTriangle(ia,sa,Ws,!1,Vs),o===null))return;let c=e.ray.origin.distanceTo(Vs);c<e.near||c>e.far||t.push({distance:c,point:Vs.clone(),uv:ys.getInterpolation(Vs,ia,Ws,sa,gh,kl,xh,new Re),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function ra(i,e,t,n,s,r){cs.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Hs.x=r*cs.x-s*cs.y,Hs.y=s*cs.x+r*cs.y):Hs.copy(cs),i.copy(e),i.x+=Hs.x,i.y+=Hs.y,i.applyMatrix4(Mu)}var ti=new B,zl=new B,aa=new B,oa=new B,sr=class{constructor(e=new B,t=new B(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ti)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ti.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ti.copy(this.origin).addScaledVector(this.direction,t),ti.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){zl.copy(e).add(t).multiplyScalar(.5),aa.copy(t).sub(e).normalize(),oa.copy(this.origin).sub(zl);let r=e.distanceTo(t)*.5,a=-this.direction.dot(aa),o=oa.dot(this.direction),c=-oa.dot(aa),l=oa.lengthSq(),d=Math.abs(1-a*a),h,u,f,x;if(d>0)if(h=a*c-o,u=a*o-c,x=r*d,h>=0)if(u>=-x)if(u<=x){let _=1/d;h*=_,u*=_,f=h*(h+a*u+2*o)+u*(a*h+u+2*c)+l}else u=r,h=Math.max(0,-(a*u+o)),f=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(a*u+o)),f=-h*h+u*(u+2*c)+l;else u<=-x?(h=Math.max(0,-(-a*r+o)),u=h>0?-r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l):u<=x?(h=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(h=Math.max(0,-(a*r+o)),u=h>0?r:Math.min(Math.max(-r,-c),r),f=-h*h+u*(u+2*c)+l);else u=a>0?-r:r,h=Math.max(0,-(a*u+o)),f=-h*h+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(zl).addScaledVector(aa,u),f}intersectSphere(e,t){if(e.radius<0)return null;ti.subVectors(e.center,this.origin);let n=ti.dot(this.direction),s=ti.dot(ti)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,s=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,s=(e.min.x-u.x)*l),d>=0?(r=(e.min.y-u.y)*d,a=(e.max.y-u.y)*d):(r=(e.max.y-u.y)*d,a=(e.min.y-u.y)*d),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-u.z)*h,c=(e.max.z-u.z)*h):(o=(e.max.z-u.z)*h,c=(e.min.z-u.z)*h),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ti)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,d=o.z,h=e.x-a.x,u=e.y-a.y,f=e.z-a.z,x=t.x-a.x,_=t.y-a.y,m=t.z-a.z,g=n.x-a.x,y=n.y-a.y,A=n.z-a.z,M=Math.abs(c),w=Math.abs(l),b=Math.abs(d),p,v,L,R,U,V,O,Y,ee,G,F,N;if(M>=w&&M>=b?(L=c,V=h,ee=x,N=g,c>=0?(p=l,v=d,R=u,U=f,O=_,Y=m,G=y,F=A):(p=d,v=l,R=f,U=u,O=m,Y=_,G=A,F=y)):w>=b?(L=l,V=u,ee=_,N=y,l>=0?(p=d,v=c,R=f,U=h,O=m,Y=x,G=A,F=g):(p=c,v=d,R=h,U=f,O=x,Y=m,G=g,F=A)):(L=d,V=f,ee=m,N=A,d>=0?(p=c,v=l,R=h,U=u,O=x,Y=_,G=g,F=y):(p=l,v=c,R=u,U=h,O=_,Y=x,G=y,F=g)),L===0)return null;let I=p/L,q=v/L,H=1/L,ie=R-I*V,he=U-q*V,P=O-I*ee,Z=Y-q*ee,j=G-I*N,$=F-q*N,se=j*Z-$*P,xe=ie*$-he*j,Le=P*he-Z*ie;if(s){if(se<0||xe<0||Le<0)return null}else if((se<0||xe<0||Le<0)&&(se>0||xe>0||Le>0))return null;let me=se+xe+Le;if(me===0)return null;let De=H*(se*V+xe*ee+Le*N);return(me>0?De<0:De>0)?null:this.at(De/me,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},An=class extends wn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=xo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},_h=new ft,Ni=new sr,la=new ri,vh=new B,ca=new B,ha=new B,ua=new B,yh=new B,Mh=new B,Sh=new B,da=new Re,fa=new Re,pa=new Re,Gl=new yt,ma=new yt,bh=new B,ga=new B,pt=class extends kt{constructor(e=new Lt,t=new An){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],a=s.morphAttributes[e],o=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let c=this.morphTargetInfluences;if(a&&c){ma.setScalar(0);for(let l=0,d=a.length;l<d;l++){let h=c[l];h!==0&&(Gl.fromBufferAttribute(a[l],t),o?ma.addScaledVector(Gl,h):ma.addScaledVector(Gl.sub(n),h))}n.add(ma)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),la.copy(n.boundingSphere),la.applyMatrix4(r),Ni.copy(e.ray).recast(e.near),!(la.containsPoint(Ni.origin)===!1&&(Ni.intersectSphere(la,vh)===null||Ni.origin.distanceToSquared(vh)>(e.far-e.near)**2))&&(_h.copy(r).invert(),Ni.copy(e.ray).applyMatrix4(_h),!(n.boundingBox!==null&&Ni.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ni)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let x=0,_=u.length;x<_;x++){let m=u[x],g=a[m.materialIndex],y=Math.max(m.start,f.start),A=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let M=y,w=A;M<w;M+=3){let b=o.getX(M),p=o.getX(M+1),v=o.getX(M+2);s=xa(this,g,e,n,l,d,h,b,p,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let m=x,g=_;m<g;m+=3){let y=o.getX(m),A=o.getX(m+1),M=o.getX(m+2);s=xa(this,a,e,n,l,d,h,y,A,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let x=0,_=u.length;x<_;x++){let m=u[x],g=a[m.materialIndex],y=Math.max(m.start,f.start),A=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let M=y,w=A;M<w;M+=3){let b=M,p=M+1,v=M+2;s=xa(this,g,e,n,l,d,h,b,p,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let x=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let m=x,g=_;m<g;m+=3){let y=m,A=m+1,M=m+2;s=xa(this,a,e,n,l,d,h,y,A,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function Zd(i,e,t,n,s,r,a,o){let c;if(e.side===Vt?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Ti,o),c===null)return null;ga.copy(o),ga.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(ga);return l<t.near||l>t.far?null:{distance:l,point:ga.clone(),object:i}}function xa(i,e,t,n,s,r,a,o,c,l){i.getVertexAttribute("position",o,ca),i.getVertexAttribute("position",c,ha),i.getVertexAttribute("position",l,ua);let d=Zd(i,e,t,n,ca,ha,ua,bh);if(d){let h=new B;ys.getBarycoord(bh,ca,ha,ua,h),s&&(i.getVertexAttribute("uv",o,da),i.getVertexAttribute("uv",c,fa),i.getVertexAttribute("uv",l,pa),d.uv=new Re().addScaledVector(da,h.x).addScaledVector(fa,h.y).addScaledVector(pa,h.z)),r&&(i.getVertexAttribute("uv1",o,da),i.getVertexAttribute("uv1",c,fa),i.getVertexAttribute("uv1",l,pa),d.uv1=new Re().addScaledVector(da,h.x).addScaledVector(fa,h.y).addScaledVector(pa,h.z)),a&&(i.getVertexAttribute("normal",o,yh),i.getVertexAttribute("normal",c,Mh),i.getVertexAttribute("normal",l,Sh),d.normal=new B().addScaledVector(yh,h.x).addScaledVector(Mh,h.y).addScaledVector(Sh,h.z),d.normal.dot(n.direction)>0&&d.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new B,materialIndex:0};ys.getNormal(ca,ha,ua,u.normal),d.face=u,d.barycoord=h}return d}var rr=class extends Qt{constructor(e=null,t=1,n=1,s,r,a,o,c,l=At,d=At,h,u){super(null,a,o,c,l,d,s,r,h,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ar=class extends Ct{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},hs=new ft,Th=new ft,_a=[],wh=new zn,$d=new ft,Xs=new pt,qs=new ri,or=class extends pt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ar(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,$d)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new zn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,hs),wh.copy(e.boundingBox).applyMatrix4(hs),this.boundingBox.union(wh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ri),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,hs),qs.copy(e.boundingSphere).applyMatrix4(hs),this.boundingSphere.union(qs)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=e*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Xs.geometry=this.geometry,Xs.material=this.material,Xs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),qs.copy(this.boundingSphere),qs.applyMatrix4(n),e.ray.intersectsSphere(qs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,hs),Th.multiplyMatrices(n,hs),Xs.matrixWorld=Th,Xs.raycast(e,_a);for(let a=0,o=_a.length;a<o;a++){let c=_a[a];c.instanceId=r,c.object=this,t.push(c)}_a.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ar(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new rr(new Float32Array(s*this.count),s,this.count,So,cn));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=s*e;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ui=new ri,Jd=new Re(.5,.5),va=new B,vi=class{constructor(e=new Tn,t=new Tn,n=new Tn,s=new Tn,r=new Tn,a=new Tn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=mn,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],d=r[4],h=r[5],u=r[6],f=r[7],x=r[8],_=r[9],m=r[10],g=r[11],y=r[12],A=r[13],M=r[14],w=r[15];if(s[0].setComponents(l-a,f-d,g-x,w-y).normalize(),s[1].setComponents(l+a,f+d,g+x,w+y).normalize(),s[2].setComponents(l+o,f+h,g+_,w+A).normalize(),s[3].setComponents(l-o,f-h,g-_,w-A).normalize(),n)s[4].setComponents(c,u,m,M).normalize(),s[5].setComponents(l-c,f-u,g-m,w-M).normalize();else if(s[4].setComponents(l-c,f-u,g-m,w-M).normalize(),t===mn)s[5].setComponents(l+c,f+u,g+m,w+M).normalize();else if(t===gs)s[5].setComponents(c,u,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ui.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ui.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ui)}intersectsSprite(e){Ui.center.set(0,0,0);let t=Jd.distanceTo(e.center);return Ui.radius=.7071067811865476+t,Ui.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ui)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(va.x=s.normal.x>0?e.max.x:e.min.x,va.y=s.normal.y>0?e.max.y:e.min.y,va.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(va)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Ah=new ft,Ha=class i{constructor(){this.coordinateSystem=mn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Ah.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new vi),n[s].setFromProjectionMatrix(Ah,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new vi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Wa=class extends wn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new qe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Eh=new ft,Jl=new sr,ya=new ri,Ma=new B,Oi=class extends kt{constructor(e=new Lt,t=new Wa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ya.copy(n.boundingSphere),ya.applyMatrix4(s),ya.radius+=r,e.ray.intersectsSphere(ya)===!1)return;Eh.copy(s).invert(),Jl.copy(e.ray).applyMatrix4(Eh);let o=r/s.getMaxScaleOnAxis(),c=o*o,l=n.index,h=n.attributes.position;if(l!==null){let u=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let x=u,_=f;x<_;x++){let m=l.getX(x);Ma.fromBufferAttribute(h,m),Rh(Ma,m,c,s,e,t,this)}}else{let u=Math.max(0,a.start),f=Math.min(h.count,a.start+a.count);for(let x=u,_=f;x<_;x++)Ma.fromBufferAttribute(h,x),Rh(Ma,x,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Rh(i,e,t,n,s,r,a){let o=Jl.distanceSqToPoint(i);if(o<t){let c=new B;Jl.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var lr=class extends Qt{constructor(e=[],t=li,n,s,r,a,o,c,l,d){super(e,t,n,s,r,a,o,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},cr=class extends Qt{constructor(e,t,n,s,r,a,o,c,l){super(e,t,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ai=class extends Qt{constructor(e,t,n=Cn,s,r,a,o=At,c=At,l,d=Fn,h=1){if(d!==Fn&&d!==Xn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:h};super(u,s,r,a,o,c,d,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _s(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},hr=class extends ai{constructor(e,t=Cn,n=li,s,r,a=At,o=At,c,l=Fn){let d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,n,s,r,a,o,c,l),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ur=class extends Qt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Gn=class i extends Lt{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],d=[],h=[],u=0,f=0;x("z","y","x",-1,-1,n,t,e,a,r,0),x("z","y","x",1,-1,n,t,-e,a,r,1),x("x","z","y",1,1,e,n,t,s,a,2),x("x","z","y",1,-1,e,n,-t,s,a,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new vt(l,3)),this.setAttribute("normal",new vt(d,3)),this.setAttribute("uv",new vt(h,2));function x(_,m,g,y,A,M,w,b,p,v,L){let R=M/p,U=w/v,V=M/2,O=w/2,Y=b/2,ee=p+1,G=v+1,F=0,N=0,I=new B;for(let q=0;q<G;q++){let H=q*U-O;for(let ie=0;ie<ee;ie++){let he=ie*R-V;I[_]=he*y,I[m]=H*A,I[g]=Y,l.push(I.x,I.y,I.z),I[_]=0,I[m]=0,I[g]=b>0?1:-1,d.push(I.x,I.y,I.z),h.push(ie/p),h.push(1-q/v),F+=1}}for(let q=0;q<v;q++)for(let H=0;H<p;H++){let ie=u+H+ee*q,he=u+H+ee*(q+1),P=u+(H+1)+ee*(q+1),Z=u+(H+1)+ee*q;c.push(ie,he,Z),c.push(he,P,Z),N+=6}o.addGroup(f,N,L),f+=N,u+=F}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var En=class i extends Lt{constructor(e=1,t=1,n=1,s=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],u=[],f=[],x=0,_=[],m=n/2,g=0;y(),a===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(d),this.setAttribute("position",new vt(h,3)),this.setAttribute("normal",new vt(u,3)),this.setAttribute("uv",new vt(f,2));function y(){let M=new B,w=new B,b=0,p=(t-e)/n;for(let v=0;v<=r;v++){let L=[],R=v/r,U=R*(t-e)+e;for(let V=0;V<=s;V++){let O=V/s,Y=O*c+o,ee=Math.sin(Y),G=Math.cos(Y);w.x=U*ee,w.y=-R*n+m,w.z=U*G,h.push(w.x,w.y,w.z),M.set(ee,p,G).normalize(),u.push(M.x,M.y,M.z),f.push(O,1-R),L.push(x++)}_.push(L)}for(let v=0;v<s;v++)for(let L=0;L<r;L++){let R=_[L][v],U=_[L+1][v],V=_[L+1][v+1],O=_[L][v+1];(e>0||L!==0)&&(d.push(R,U,O),b+=3),(t>0||L!==r-1)&&(d.push(U,V,O),b+=3)}l.addGroup(g,b,0),g+=b}function A(M){let w=x,b=new Re,p=new B,v=0,L=M===!0?e:t,R=M===!0?1:-1;for(let V=1;V<=s;V++)h.push(0,m*R,0),u.push(0,R,0),f.push(.5,.5),x++;let U=x;for(let V=0;V<=s;V++){let Y=V/s*c+o,ee=Math.cos(Y),G=Math.sin(Y);p.x=L*G,p.y=m*R,p.z=L*ee,h.push(p.x,p.y,p.z),u.push(0,R,0),b.x=ee*.5+.5,b.y=G*.5*R+.5,f.push(b.x,b.y),x++}for(let V=0;V<s;V++){let O=w+V,Y=U+V;M===!0?d.push(Y,Y+1,O):d.push(Y+1,Y,O),v+=3}l.addGroup(g,v,M===!0?1:2),g+=v}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},dr=class i extends En{constructor(e=1,t=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Xa=class i extends Lt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],a=[];o(s),l(n),d(),this.setAttribute("position",new vt(r,3)),this.setAttribute("normal",new vt(r.slice(),3)),this.setAttribute("uv",new vt(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let A=new B,M=new B,w=new B;for(let b=0;b<t.length;b+=3)f(t[b+0],A),f(t[b+1],M),f(t[b+2],w),c(A,M,w,y)}function c(y,A,M,w){let b=w+1,p=[];for(let v=0;v<=b;v++){p[v]=[];let L=y.clone().lerp(M,v/b),R=A.clone().lerp(M,v/b),U=b-v;for(let V=0;V<=U;V++)V===0&&v===b?p[v][V]=L:p[v][V]=L.clone().lerp(R,V/U)}for(let v=0;v<b;v++)for(let L=0;L<2*(b-v)-1;L++){let R=Math.floor(L/2);L%2===0?(u(p[v][R+1]),u(p[v+1][R]),u(p[v][R])):(u(p[v][R+1]),u(p[v+1][R+1]),u(p[v+1][R]))}}function l(y){let A=new B;for(let M=0;M<r.length;M+=3)A.x=r[M+0],A.y=r[M+1],A.z=r[M+2],A.normalize().multiplyScalar(y),r[M+0]=A.x,r[M+1]=A.y,r[M+2]=A.z}function d(){let y=new B;for(let A=0;A<r.length;A+=3){y.x=r[A+0],y.y=r[A+1],y.z=r[A+2];let M=m(y)/2/Math.PI+.5,w=g(y)/Math.PI+.5;a.push(M,1-w)}x(),h()}function h(){for(let y=0;y<a.length;y+=6){let A=a[y+0],M=a[y+2],w=a[y+4],b=Math.max(A,M,w),p=Math.min(A,M,w);b>.9&&p<.1&&(A<.2&&(a[y+0]+=1),M<.2&&(a[y+2]+=1),w<.2&&(a[y+4]+=1))}}function u(y){r.push(y.x,y.y,y.z)}function f(y,A){let M=y*3;A.x=e[M+0],A.y=e[M+1],A.z=e[M+2]}function x(){let y=new B,A=new B,M=new B,w=new B,b=new Re,p=new Re,v=new Re;for(let L=0,R=0;L<r.length;L+=9,R+=6){y.set(r[L+0],r[L+1],r[L+2]),A.set(r[L+3],r[L+4],r[L+5]),M.set(r[L+6],r[L+7],r[L+8]),b.set(a[R+0],a[R+1]),p.set(a[R+2],a[R+3]),v.set(a[R+4],a[R+5]),w.copy(y).add(A).add(M).divideScalar(3);let U=m(w);_(b,R+0,y,U),_(p,R+2,A,U),_(v,R+4,M,U)}}function _(y,A,M,w){w<0&&y.x===1&&(a[A]=y.x-1),M.x===0&&M.z===0&&(a[A]=w/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.detail)}};var on=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){We("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let d=n[s],u=n[s+1]-d,f=(a-d)/u;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new Re:new B);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new B,s=[],r=[],a=[],o=new B,c=new ft;for(let f=0;f<=e;f++){let x=f/e;s[f]=this.getTangentAt(x,new B)}r[0]=new B,a[0]=new B;let l=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),u=Math.abs(s[0].z);d<=l&&(l=d,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(s[f-1],s[f]),o.length()>Number.EPSILON){o.normalize();let x=Math.acos(je(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,x))}a[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos(je(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(f=-f);for(let x=1;x<=e;x++)r[x].applyMatrix4(c.makeRotationAxis(s[x],f*x)),a[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},fr=class extends on{constructor(e=0,t=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(e,t=new Re){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*d-f*h+this.aX,l=u*h+f*d+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},qa=class extends fr{constructor(e,t,n,s,r,a){super(e,t,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Ac(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,d,h){let u=(a-r)/l-(o-r)/(l+d)+(o-a)/d,f=(o-a)/d-(c-a)/(d+h)+(c-o)/h;u*=d,f*=d,s(a,o,u,f)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var Ch=new B,Ph=new B,Vl=new Ac,Hl=new Ac,Wl=new Ac,Ya=class extends on{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new B){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,d;this.closed||o>0?l=s[(o-1)%r]:(Ph.subVectors(s[0],s[1]).add(s[0]),l=Ph);let h=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(Ch.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=Ch),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,x=Math.pow(l.distanceToSquared(h),f),_=Math.pow(h.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(d),f);_<1e-4&&(_=1),x<1e-4&&(x=_),m<1e-4&&(m=_),Vl.initNonuniformCatmullRom(l.x,h.x,u.x,d.x,x,_,m),Hl.initNonuniformCatmullRom(l.y,h.y,u.y,d.y,x,_,m),Wl.initNonuniformCatmullRom(l.z,h.z,u.z,d.z,x,_,m)}else this.curveType==="catmullrom"&&(Vl.initCatmullRom(l.x,h.x,u.x,d.x,this.tension),Hl.initCatmullRom(l.y,h.y,u.y,d.y,this.tension),Wl.initCatmullRom(l.z,h.z,u.z,d.z,this.tension));return n.set(Vl.calc(c),Hl.calc(c),Wl.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new B().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Ih(i,e,t,n,s){let r=(n-e)*.5,a=(s-t)*.5,o=i*i,c=i*o;return(2*t-2*n+r+a)*c+(-3*t+3*n-2*r-a)*o+r*i+t}function Kd(i,e){let t=1-i;return t*t*e}function Qd(i,e){return 2*(1-i)*i*e}function jd(i,e){return i*i*e}function Ys(i,e,t,n){return Kd(i,e)+Qd(i,t)+jd(i,n)}function ef(i,e){let t=1-i;return t*t*t*e}function tf(i,e){let t=1-i;return 3*t*t*i*e}function nf(i,e){return 3*(1-i)*i*i*e}function sf(i,e){return i*i*i*e}function Zs(i,e,t,n,s){return ef(i,e)+tf(i,t)+nf(i,n)+sf(i,s)}var Za=class extends on{constructor(e=new Re,t=new Re,n=new Re,s=new Re){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Re){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Zs(e,s.x,r.x,a.x,o.x),Zs(e,s.y,r.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},$a=class extends on{constructor(e=new B,t=new B,n=new B,s=new B){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new B){let n=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Zs(e,s.x,r.x,a.x,o.x),Zs(e,s.y,r.y,a.y,o.y),Zs(e,s.z,r.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ja=class extends on{constructor(e=new Re,t=new Re){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Re){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Re){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ms=class extends on{constructor(e=new B,t=new B){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ka=class extends on{constructor(e=new Re,t=new Re,n=new Re){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Re){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Ys(e,s.x,r.x,a.x),Ys(e,s.y,r.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},pr=class extends on{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,s=this.v0,r=this.v1,a=this.v2;return n.set(Ys(e,s.x,r.x,a.x),Ys(e,s.y,r.y,a.y),Ys(e,s.z,r.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Qa=class extends on{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Re){let n=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,c=s[a===0?a:a-1],l=s[a],d=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return n.set(Ih(o,c.x,l.x,d.x,h.x),Ih(o,c.y,l.y,d.y,h.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Re().fromArray(s))}return this}},Kl=Object.freeze({__proto__:null,ArcCurve:qa,CatmullRomCurve3:Ya,CubicBezierCurve:Za,CubicBezierCurve3:$a,EllipseCurve:fr,LineCurve:Ja,LineCurve3:Ms,QuadraticBezierCurve:Ka,QuadraticBezierCurve3:pr,SplineCurve:Qa}),mr=class extends on{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Kl[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,s=this.curves.length;n<s;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,c=a.getPoints(o);for(let l=0;l<c.length;l++){let d=c[l];n&&n.equals(d)||(t.push(d),n=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let s=e.curves[t];this.curves.push(new Kl[s.type]().fromJSON(s))}return this.cacheLengths=null,this}};var gr=class i extends Xa{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Yt=class i extends Lt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,d=c+1,h=e/o,u=t/c,f=[],x=[],_=[],m=[];for(let g=0;g<d;g++){let y=g*u-a;for(let A=0;A<l;A++){let M=A*h-r;x.push(M,-y,0),_.push(0,0,1),m.push(A/o),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let y=0;y<o;y++){let A=y+l*g,M=y+l*(g+1),w=y+1+l*(g+1),b=y+1+l*g;f.push(A,M,b),f.push(M,w,b)}this.setIndex(f),this.setAttribute("position",new vt(x,3)),this.setAttribute("normal",new vt(_,3)),this.setAttribute("uv",new vt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var yi=class i extends Lt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,d=[],h=new B,u=new B,f=[],x=[],_=[],m=[];for(let g=0;g<=n;g++){let y=[],A=g/n,M=a+A*o,w=e*Math.cos(M),b=Math.sqrt(e*e-w*w),p=0;g===0&&a===0?p=.5/t:g===n&&c===Math.PI&&(p=-.5/t);for(let v=0;v<=t;v++){let L=v/t,R=s+L*r;h.x=-b*Math.cos(R),h.y=w,h.z=b*Math.sin(R),x.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),m.push(L+p,1-A),y.push(l++)}d.push(y)}for(let g=0;g<n;g++)for(let y=0;y<t;y++){let A=d[g][y+1],M=d[g][y],w=d[g+1][y],b=d[g+1][y+1];(g!==0||a>0)&&f.push(A,M,b),(g!==n-1||c<Math.PI)&&f.push(M,w,b)}this.setIndex(f),this.setAttribute("position",new vt(x,3)),this.setAttribute("normal",new vt(_,3)),this.setAttribute("uv",new vt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Rn=class i extends Lt{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],d=[],h=[],u=new B,f=new B,x=new B;for(let _=0;_<=n;_++){let m=a+_/n*o;for(let g=0;g<=s;g++){let y=g/s*r;f.x=(e+t*Math.cos(m))*Math.cos(y),f.y=(e+t*Math.cos(m))*Math.sin(y),f.z=t*Math.sin(m),l.push(f.x,f.y,f.z),u.x=e*Math.cos(y),u.y=e*Math.sin(y),x.subVectors(f,u).normalize(),d.push(x.x,x.y,x.z),h.push(g/s),h.push(_/n)}}for(let _=1;_<=n;_++)for(let m=1;m<=s;m++){let g=(s+1)*_+m-1,y=(s+1)*(_-1)+m-1,A=(s+1)*(_-1)+m,M=(s+1)*_+m;c.push(g,y,M),c.push(y,A,M)}this.setIndex(c),this.setAttribute("position",new vt(l,3)),this.setAttribute("normal",new vt(d,3)),this.setAttribute("uv",new vt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var xr=class i extends Lt{constructor(e=new pr(new B(-1,-1,0),new B(-1,1,0),new B(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new B,c=new B,l=new Re,d=new B,h=[],u=[],f=[],x=[];_(),this.setIndex(x),this.setAttribute("position",new vt(h,3)),this.setAttribute("normal",new vt(u,3)),this.setAttribute("uv",new vt(f,2));function _(){for(let A=0;A<t;A++)m(A);m(r===!1?t:0),y(),g()}function m(A){d=e.getPointAt(A/t,d);let M=a.normals[A],w=a.binormals[A];for(let b=0;b<=s;b++){let p=b/s*Math.PI*2,v=Math.sin(p),L=-Math.cos(p);c.x=L*M.x+v*w.x,c.y=L*M.y+v*w.y,c.z=L*M.z+v*w.z,c.normalize(),u.push(c.x,c.y,c.z),o.x=d.x+n*c.x,o.y=d.y+n*c.y,o.z=d.z+n*c.z,h.push(o.x,o.y,o.z)}}function g(){for(let A=1;A<=t;A++)for(let M=1;M<=s;M++){let w=(s+1)*(A-1)+(M-1),b=(s+1)*A+(M-1),p=(s+1)*A+M,v=(s+1)*(A-1)+M;x.push(w,b,v),x.push(b,p,v)}}function y(){for(let A=0;A<=t;A++)for(let M=0;M<=s;M++)l.x=A/t,l.y=M/s,f.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new Kl[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Xi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(Lh(s))s.isRenderTargetTexture?(We("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(Lh(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Zt(i){let e={};for(let t=0;t<i.length;t++){let n=Xi(i[t]);for(let s in n)e[s]=n[s]}return e}function Lh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function rf(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Ec(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:st.workingColorSpace}var Su={clone:Xi,merge:Zt},af=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,of=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Dt=class extends wn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=af,this.fragmentShader=of,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Xi(e.uniforms),this.uniformsGroups=rf(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new qe().setHex(s.value);break;case"v2":this.uniforms[n].value=new Re().fromArray(s.value);break;case"v3":this.uniforms[n].value=new B().fromArray(s.value);break;case"v4":this.uniforms[n].value=new yt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Je().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ft().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ja=class extends Dt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Vn=class extends wn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new qe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fr,this.normalScale=new Re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Hn=class extends Vn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Re(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new qe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new qe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new qe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return je(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return gn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){gn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var _r=class extends wn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fr,this.normalScale=new Re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=xo,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},eo=class extends wn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=au,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},to=class extends wn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function us(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Sa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Mi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},no=class extends Mi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Yl,endingEnd:Yl}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Zl:r=e,o=2*t-n;break;case $l:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Zl:a=e,c=2*n-t;break;case $l:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,d=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,d=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,f=this._weightNext,x=(n-t)/(s-t),_=x*x,m=_*x,g=-u*m+2*u*_-u*x,y=(1+u)*m+(-1.5-2*u)*_+(-.5+u)*x+1,A=(-1-f)*m+(1.5+f)*_+.5*x,M=f*m-f*_;for(let w=0;w!==o;++w)r[w]=g*a[d+w]+y*a[l+w]+A*a[c+w]+M*a[h+w];return r}},io=class extends Mi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,d=(n-t)/(s-t),h=1-d;for(let u=0;u!==o;++u)r[u]=a[l+u]*h+a[c+u]*d;return r}},so=class extends Mi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ro=class extends Mi{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,d=this.inTangents,h=this.outTangents;if(!d||!h){let x=(n-t)/(s-t),_=1-x;for(let m=0;m!==o;++m)r[m]=a[l+m]*_+a[c+m]*x;return r}let u=o*2,f=e-1;for(let x=0;x!==o;++x){let _=a[l+x],m=a[c+x],g=f*u+x*2,y=h[g],A=h[g+1],M=e*u+x*2,w=d[M],b=d[M+1],p=cf(n,t,y,w,s);r[x]=bu(p,_,A,b,m)}return r}};function bu(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function lf(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function cf(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=bu(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=lf(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var ln=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=us(t,this.TimeBufferType),this.values=us(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:us(e.times,Array),values:us(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Sa(e.settings)&&(n.settings={inTangents:us(e.settings.inTangents,Array),outTangents:us(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new so(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new io(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new no(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ro(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case $s:t=this.InterpolantFactoryMethodDiscrete;break;case Oa:t=this.InterpolantFactoryMethodLinear;break;case Aa:t=this.InterpolantFactoryMethodSmooth;break;case ql:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return We("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return $s;case this.InterpolantFactoryMethodLinear:return Oa;case this.InterpolantFactoryMethodSmooth:return Aa;case this.InterpolantFactoryMethodBezier:return ql}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Sa(this.settings)&&(Dh(this.settings.inTangents,e),Dh(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Sa(this.settings)&&(Nh(this.settings.inTangents,e),Nh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ge("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ge("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Ge("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){Ge("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Cd(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Ge("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Aa,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],d=e[o+1];if(l!==d&&(o!==1||l!==e[0]))if(s)c=!0;else{let h=o*n,u=h-n,f=h+n;for(let x=0;x!==n;++x){let _=t[h+x];if(_!==t[u+x]||_!==t[f+x]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let h=o*n,u=a*n;for(let f=0;f!==n;++f)t[u+f]=t[h+f]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Sa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Dh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function Nh(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}ln.prototype.ValueTypeName="";ln.prototype.TimeBufferType=Float32Array;ln.prototype.ValueBufferType=Float32Array;ln.prototype.DefaultInterpolation=Oa;var Si=class extends ln{constructor(e,t,n){super(e,t,n)}};Si.prototype.ValueTypeName="bool";Si.prototype.ValueBufferType=Array;Si.prototype.DefaultInterpolation=$s;Si.prototype.InterpolantFactoryMethodLinear=void 0;Si.prototype.InterpolantFactoryMethodSmooth=void 0;var ao=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}};ao.prototype.ValueTypeName="color";var oo=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}};oo.prototype.ValueTypeName="number";var lo=class extends Mi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let d=l+o;l!==d;l+=4)Bn.slerpFlat(r,0,a,l-o,a,l,c);return r}},vr=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new lo(this.times,this.values,this.getValueSize(),e)}};vr.prototype.ValueTypeName="quaternion";vr.prototype.InterpolantFactoryMethodSmooth=void 0;var bi=class extends ln{constructor(e,t,n){super(e,t,n)}};bi.prototype.ValueTypeName="string";bi.prototype.ValueBufferType=Array;bi.prototype.DefaultInterpolation=$s;bi.prototype.InterpolantFactoryMethodLinear=void 0;bi.prototype.InterpolantFactoryMethodSmooth=void 0;var co=class extends ln{constructor(e,t,n,s){super(e,t,n,s)}};co.prototype.ValueTypeName="vector";var ho=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return d=d.normalize("NFC"),c?c(d):d},this.setURLModifier=function(d){return c=d,this},this.addHandler=function(d,h){return l.push(d,h),this},this.removeHandler=function(d){let h=l.indexOf(d);return h!==-1&&l.splice(h,2),this},this.getHandler=function(d){for(let h=0,u=l.length;h<u;h+=2){let f=l[h],x=l[h+1];if(f.global&&(f.lastIndex=0),f.test(d))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Tu=new ho,uo=class{constructor(e){this.manager=e!==void 0?e:Tu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};uo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ss=class extends kt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new qe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},yr=class extends Ss{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Xl=new ft,Uh=new B,Fh=new B,Mr=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Re(512,512),this.mapType=nn,this.map=null,this.mapPass=null,this.matrix=new ft,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vi,this._frameExtents=new Re(1,1),this._viewportCount=1,this._viewports=[new yt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Uh.setFromMatrixPosition(e.matrixWorld),t.position.copy(Uh),Fh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Fh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){Xl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Xl,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===gs||e.reversedDepth?t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),t.multiply(Xl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},ba=new B,Ta=new Bn,Nn=new B,Sr=class extends kt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ft,this.projectionMatrix=new ft,this.projectionMatrixInverse=new ft,this.coordinateSystem=mn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ba,Ta,Nn),Nn.x===1&&Nn.y===1&&Nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ba,Ta,Nn.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(ba,Ta,Nn),Nn.x===1&&Nn.y===1&&Nn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ba,Ta,Nn.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},xi=new B,Oh=new Re,Bh=new Re,qt=class extends Sr{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ba*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(_l*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ba*2*Math.atan(Math.tan(_l*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){xi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(xi.x,xi.y).multiplyScalar(-e/xi.z),xi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(xi.x,xi.y).multiplyScalar(-e/xi.z)}getViewSize(e,t){return this.getViewBounds(e,Oh,Bh),t.subVectors(Bh,Oh)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(_l*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Ql=class extends Mr{constructor(){super(new qt(90,1,.5,500)),this.isPointLightShadow=!0}},oi=class extends Ss{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Ql}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Bi=class extends Sr{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=d*this.view.offsetY,c=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},jl=class extends Mr{constructor(){super(new Bi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},br=class extends Ss{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.target=new kt,this.shadow=new jl}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var ds=-90,fs=1,bs=class extends kt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new qt(ds,fs,e,t);s.layers=this.layers,this.add(s);let r=new qt(ds,fs,e,t);r.layers=this.layers,this.add(r);let a=new qt(ds,fs,e,t);a.layers=this.layers,this.add(a);let o=new qt(ds,fs,e,t);o.layers=this.layers,this.add(o);let c=new qt(ds,fs,e,t);c.layers=this.layers,this.add(c);let l=new qt(ds,fs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===mn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===gs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,d]=this.children,h=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,d),e.setRenderTarget(h,u,f),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},fo=class extends qt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Rc="\\[\\]\\.:\\/",hf=new RegExp("["+Rc+"]","g"),Cc="[^"+Rc+"]",uf="[^"+Rc.replace("\\.","")+"]",df=/((?:WC+[\/:])*)/.source.replace("WC",Cc),ff=/(WCOD+)?/.source.replace("WCOD",uf),pf=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Cc),mf=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Cc),gf=new RegExp("^"+df+ff+pf+mf+"$"),xf=["material","materials","bones","map"],wa=["__proto__","constructor","prototype"],ec=class{constructor(e,t,n){let s=n||Mt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Mt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(hf,"")}static parseTrackName(e){let t=gf.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);xf.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){We("PropertyBinding: No target node found for track: "+this.path+".");return}if(wa.includes(n)||wa.includes(t.objectIndex)||wa.includes(s)||wa.includes(r)){Ge("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){Ge("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ge("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ge("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===l){l=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ge("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ge("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ge("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){Ge("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;Ge("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ge("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ge("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(a[r]===void 0){Ge("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Mt.Composite=ec;Mt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Mt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Mt.prototype.GetterByBindingType=[Mt.prototype._getValue_direct,Mt.prototype._getValue_array,Mt.prototype._getValue_arrayElement,Mt.prototype._getValue_toArray];Mt.prototype.SetterByBindingTypeAndVersioning=[[Mt.prototype._setValue_direct,Mt.prototype._setValue_direct_setNeedsUpdate,Mt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Mt.prototype._setValue_array,Mt.prototype._setValue_array_setNeedsUpdate,Mt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Mt.prototype._setValue_arrayElement,Mt.prototype._setValue_arrayElement_setNeedsUpdate,Mt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Mt.prototype._setValue_fromArray,Mt.prototype._setValue_fromArray_setNeedsUpdate,Mt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Ox=new Float32Array(1);var Uc=class Uc{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Uc.prototype.isMatrix2=!0;var tc=Uc;function Pc(i,e,t,n){let s=_f(n);switch(t){case _c:return i*e;case So:return i*e/s.components*s.byteLength;case bo:return i*e/s.components*s.byteLength;case Ai:return i*e*2/s.components*s.byteLength;case To:return i*e*2/s.components*s.byteLength;case vc:return i*e*3/s.components*s.byteLength;case In:return i*e*4/s.components*s.byteLength;case wo:return i*e*4/s.components*s.byteLength;case Pr:case Ir:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Lr:case Dr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Eo:case Co:return Math.max(i,16)*Math.max(e,8)/4;case Ao:case Ro:return Math.max(i,8)*Math.max(e,8)/2;case Po:case Io:case Do:case No:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Lo:case Nr:case Uo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Fo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Oo:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Bo:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ko:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case zo:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Go:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Vo:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Ho:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Wo:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Xo:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case qo:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Yo:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Zo:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case $o:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Jo:case Ko:case Qo:return Math.ceil(i/4)*Math.ceil(e/4)*16;case jo:case el:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Ur:case tl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function _f(i){switch(i){case nn:case pc:return{byteLength:1,components:1};case As:case mc:case Pn:return{byteLength:2,components:1};case yo:case Mo:return{byteLength:2,components:4};case Cn:case vo:case cn:return{byteLength:4,components:1};case gc:case xc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:mo}}));typeof window<"u"&&(window.__THREE__?We("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=mo);function qu(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function vf(i){let e=new WeakMap;function t(c,l){let d=c.array,h=c.usage,u=d.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,d,h),c.onUploadCallback();let x;if(d instanceof Float32Array)x=i.FLOAT;else if(typeof Float16Array<"u"&&d instanceof Float16Array)x=i.HALF_FLOAT;else if(d instanceof Uint16Array)x=i.UNSIGNED_SHORT;else if(d instanceof Int16Array)x=i.SHORT;else if(d instanceof Uint32Array)x=i.UNSIGNED_INT;else if(d instanceof Int32Array)x=i.INT;else if(d instanceof Int8Array)x=i.BYTE;else if(d instanceof Uint8Array)x=i.UNSIGNED_BYTE;else if(d instanceof Uint8ClampedArray)x=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+d);return{buffer:f,type:x,bytesPerElement:d.BYTES_PER_ELEMENT,version:c.version,size:u}}function n(c,l,d){let h=l.array,u=l.updateRanges;if(i.bindBuffer(d,c),u.length===0)i.bufferSubData(d,0,h);else{u.sort(s);let f=0;for(let x=1;x<u.length;x++){let _=u[f],m=u[x];m.start<=_.start+_.count+1?_.count=Math.max(_.count,m.start+m.count-_.start):(++f,u[f]=m)}u.length=f+1;for(let x=0,_=u.length;x<_;x++){let m=u[x];i.bufferSubData(d,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),e.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=e.get(c);l&&(i.deleteBuffer(l.buffer),e.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let h=e.get(c);(!h||h.version<c.version)&&e.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let d=e.get(c);if(d===void 0)e.set(c,t(c,l));else if(d.version<c.version){if(d.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(d.buffer,c,l),d.version=c.version}}return{get:r,remove:a,update:o}}var yf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Mf=`#ifdef USE_ALPHAHASH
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
#endif`,Sf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,bf=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tf=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,wf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Af=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,Ef=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Rf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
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
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Cf=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Pf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,If=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Lf=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Df=`#ifdef USE_IRIDESCENCE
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
#endif`,Uf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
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
	#endif
#endif`,Ff=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Of=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Bf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,kf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,zf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Gf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Vf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Hf=`#define PI 3.141592653589793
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
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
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
} // validated`,Wf=`vec3 transformedNormal = objectNormal;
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
#endif`,Xf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Yf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$f="gl_FragColor = linearToOutputTexel( gl_FragColor );",Jf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Kf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Qf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,jf=`#ifdef USE_ENVMAP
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
#endif`,ep=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,tp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,np=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ip=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,sp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,rp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ap=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,op=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,cp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,hp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,up=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,dp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,fp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,pp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,mp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,gp=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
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
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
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
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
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
#endif`,xp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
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
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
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
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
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
		return 0.5 / max( gv + gl, EPSILON );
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
		float roughness = max( material.clearcoatRoughness, 0.045 );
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
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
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
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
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
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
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
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,_p=`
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
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,vp=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,yp=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Mp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Sp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,bp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Tp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,wp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ap=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ep=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Rp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Cp=`#if defined( USE_POINTS_UV )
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
#endif`,Pp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ip=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Lp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Dp=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Np=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Up=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Fp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Op=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#ifdef DOUBLE_SIDED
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
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Bp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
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
#endif`,zp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Vp=`#ifdef USE_NORMALMAP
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
#endif`,Hp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Wp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Xp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,qp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Yp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Zp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,$p=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Jp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Kp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,jp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,em=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,tm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,nm=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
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
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,im=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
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
#endif`,sm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,rm=`#ifdef USE_SKINNING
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
#endif`,om=`#ifdef USE_SKINNING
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
#endif`,cm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,hm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,um=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,dm=`#ifndef saturate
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
vec3 CineonToneMapping( vec3 color ) {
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
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,fm=`#ifdef USE_TRANSMISSION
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
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,pm=`#ifdef USE_TRANSMISSION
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
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,mm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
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
#endif`,gm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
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
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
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
#endif`,_m=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,vm=`varying vec2 vUv;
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
}`,Mm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sm=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tm=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wm=`#include <common>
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
	#include <morphinstance_vertex>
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
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Em=`#define DISTANCE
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
	#include <morphinstance_vertex>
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
}`,Rm=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Cm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Pm=`uniform sampler2D tEquirect;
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
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Lm=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Dm=`#include <common>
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
	#include <morphinstance_vertex>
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Um=`#define LAMBERT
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
	#include <morphinstance_vertex>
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
#include <envmap_physical_pars_fragment>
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Om=`#define MATCAP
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
	#include <morphinstance_vertex>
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
}`,Bm=`#define MATCAP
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
	#include <morphinstance_vertex>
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
}`,zm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gm=`#define PHONG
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
	#include <morphinstance_vertex>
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
}`,Vm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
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
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Hm=`#define STANDARD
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
	#include <morphinstance_vertex>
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
}`,Wm=`#define STANDARD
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
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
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
}`,Xm=`#define TOON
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
	#include <morphinstance_vertex>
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
}`,qm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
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
}`,Ym=`uniform float size;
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
	#include <morphinstance_vertex>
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
}`,Zm=`uniform vec3 diffuse;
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
	#include <morphinstance_vertex>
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
}`,Jm=`uniform vec3 color;
uniform float opacity;
#include <common>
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
	#include <premultiplied_alpha_fragment>
}`,Km=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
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
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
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
}`,Qe={alphahash_fragment:yf,alphahash_pars_fragment:Mf,alphamap_fragment:Sf,alphamap_pars_fragment:bf,alphatest_fragment:Tf,alphatest_pars_fragment:wf,aomap_fragment:Af,aomap_pars_fragment:Ef,batching_pars_vertex:Rf,batching_vertex:Cf,begin_vertex:Pf,beginnormal_vertex:If,bsdfs:Lf,iridescence_fragment:Df,bumpmap_pars_fragment:Nf,clipping_planes_fragment:Uf,clipping_planes_pars_fragment:Ff,clipping_planes_pars_vertex:Of,clipping_planes_vertex:Bf,color_fragment:kf,color_pars_fragment:zf,color_pars_vertex:Gf,color_vertex:Vf,common:Hf,defaultnormal_vertex:Wf,displacementmap_pars_vertex:Xf,displacementmap_vertex:qf,emissivemap_fragment:Yf,emissivemap_pars_fragment:Zf,colorspace_fragment:$f,colorspace_pars_fragment:Jf,envmap_fragment:Kf,envmap_common_pars_fragment:Qf,envmap_pars_fragment:jf,envmap_pars_vertex:ep,envmap_physical_pars_fragment:up,envmap_vertex:tp,fog_vertex:np,fog_pars_vertex:ip,fog_fragment:sp,fog_pars_fragment:rp,gradientmap_pars_fragment:ap,lightmap_pars_fragment:op,lights_lambert_fragment:lp,lights_lambert_pars_fragment:cp,lights_pars_begin:hp,lights_toon_fragment:dp,lights_toon_pars_fragment:fp,lights_phong_fragment:pp,lights_phong_pars_fragment:mp,lights_physical_fragment:gp,lights_physical_pars_fragment:xp,lights_fragment_begin:_p,lights_fragment_maps:vp,lights_fragment_end:yp,lightprobes_pars_fragment:Mp,logdepthbuf_fragment:Sp,logdepthbuf_pars_fragment:bp,logdepthbuf_pars_vertex:Tp,logdepthbuf_vertex:wp,map_fragment:Ap,map_pars_fragment:Ep,map_particle_fragment:Rp,map_particle_pars_fragment:Cp,metalnessmap_fragment:Pp,metalnessmap_pars_fragment:Ip,morphinstance_vertex:Lp,morphcolor_vertex:Dp,morphnormal_vertex:Np,morphtarget_pars_vertex:Up,morphtarget_vertex:Fp,normal_fragment_begin:Op,normal_fragment_maps:Bp,normal_pars_fragment:kp,normal_pars_vertex:zp,normal_vertex:Gp,normalmap_pars_fragment:Vp,clearcoat_normal_fragment_begin:Hp,clearcoat_normal_fragment_maps:Wp,clearcoat_pars_fragment:Xp,iridescence_pars_fragment:qp,opaque_fragment:Yp,packing:Zp,premultiplied_alpha_fragment:$p,project_vertex:Jp,dithering_fragment:Kp,dithering_pars_fragment:Qp,roughnessmap_fragment:jp,roughnessmap_pars_fragment:em,shadowmap_pars_fragment:tm,shadowmap_pars_vertex:nm,shadowmap_vertex:im,shadowmask_pars_fragment:sm,skinbase_vertex:rm,skinning_pars_vertex:am,skinning_vertex:om,skinnormal_vertex:lm,specularmap_fragment:cm,specularmap_pars_fragment:hm,tonemapping_fragment:um,tonemapping_pars_fragment:dm,transmission_fragment:fm,transmission_pars_fragment:pm,uv_pars_fragment:mm,uv_pars_vertex:gm,uv_vertex:xm,worldpos_vertex:_m,background_vert:vm,background_frag:ym,backgroundCube_vert:Mm,backgroundCube_frag:Sm,cube_vert:bm,cube_frag:Tm,depth_vert:wm,depth_frag:Am,distance_vert:Em,distance_frag:Rm,equirect_vert:Cm,equirect_frag:Pm,linedashed_vert:Im,linedashed_frag:Lm,meshbasic_vert:Dm,meshbasic_frag:Nm,meshlambert_vert:Um,meshlambert_frag:Fm,meshmatcap_vert:Om,meshmatcap_frag:Bm,meshnormal_vert:km,meshnormal_frag:zm,meshphong_vert:Gm,meshphong_frag:Vm,meshphysical_vert:Hm,meshphysical_frag:Wm,meshtoon_vert:Xm,meshtoon_frag:qm,points_vert:Ym,points_frag:Zm,shadow_vert:$m,shadow_frag:Jm,sprite_vert:Km,sprite_frag:Qm},kr=class extends jt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new lr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Gn(5,5,5),r=new Dt({name:"CubemapFromEquirect",uniforms:Xi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Vt,blending:ki});r.uniforms.tEquirect.value=t;let a=new pt(s,r),o=t.minFilter;return t.minFilter===Vi&&(t.minFilter=Kt),new bs(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},al=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new bs(1,10,null),this._boxMesh=new pt(new Gn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===li||e.mapping===wi?(this._cubemapMaterial===null&&(this._cubemapMaterial=Au(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=wu(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Au(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=wu(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ol(i,e,t){return new kr(i,{minFilter:Vi,generateMipmaps:e,type:Pn,colorSpace:ii,depthBuffer:t})}function Cs(i,e,t){return new Dt({name:i,uniforms:e,vertexShader:Qe.cube_vert,fragmentShader:t,side:Vt,blending:ki,depthTest:!1,depthWrite:!1})}function wu(i){return Cs(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Au(i){return Cs(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var jm=256,Eu=256,e0=512,Bc=class{constructor(e){this._cubeMapGenerator=new al(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(nl(6/r),16),jm),o=Math.min(2*a,Eu),c=2/o,l=2/a,d=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=ol(a,!1,!1),n.texture.minFilter=Kt);let h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=t0());let u=this._blurMaterial.uniforms;return u.envMap.value=h.texture,u.falloff.value=-.5/(d*d),u.level.value=Math.log2(h.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*d/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===li||e.mapping===wi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(nl(s),Eu),e0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ol(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function t0(){return Cs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Ce={common:{diffuse:{value:new qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Je}},envmap:{envMap:{value:null},envMapRotation:{value:new Je},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Je}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Je}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Je},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Je},normalScale:{value:new Re(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Je},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Je}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Je}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Je}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qe(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0},uvTransform:{value:new Je}},sprite:{diffuse:{value:new qe(16777215)},opacity:{value:1},center:{value:new Re(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Je},alphaMap:{value:null},alphaMapTransform:{value:new Je},alphaTest:{value:0}}},Yn={basic:{uniforms:Zt([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:Zt([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new qe(0)},envMapIntensity:{value:1}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:Zt([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new qe(0)},specular:{value:new qe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:Zt([Ce.common,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.roughnessmap,Ce.metalnessmap,Ce.fog,Ce.lights,{emissive:{value:new qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:Zt([Ce.common,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.gradientmap,Ce.fog,Ce.lights,{emissive:{value:new qe(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:Zt([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:Zt([Ce.points,Ce.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:Zt([Ce.common,Ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:Zt([Ce.common,Ce.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:Zt([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:Zt([Ce.sprite,Ce.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Je},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Je}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distance:{uniforms:Zt([Ce.common,Ce.displacementmap,{referencePosition:{value:new B},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distance_vert,fragmentShader:Qe.distance_frag},shadow:{uniforms:Zt([Ce.lights,Ce.fog,{color:{value:new qe(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};Yn.physical={uniforms:Zt([Yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Je},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Je},clearcoatNormalScale:{value:new Re(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Je},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Je},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Je},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Je},sheen:{value:0},sheenColor:{value:new qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Je},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Je},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Je},transmissionSamplerSize:{value:new Re},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Je},attenuationDistance:{value:0},attenuationColor:{value:new qe(0)},specularColor:{value:new qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Je},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Je},anisotropyVector:{value:new Re},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Je}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};var sl={r:0,b:0,g:0},n0=new ft,Yu=new Je;Yu.set(-1,0,0,0,1,0,0,0,1);function i0(i,e,t,n,s,r){let a=new qe(0),o=s===!0?0:1,c,l,d=null,h=0,u=null,f=new WeakMap,x=null;function _(w){let b=w.isScene===!0?w.background:null;if(b&&b.isTexture){let p=b.mapping;(p===li||p===wi||p===Rr||p===Cr)&&w.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(w):b=e.get(b)}return b}function m(w){let b=w.background,p=f.get(w);p===void 0&&(p={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){p.texture.removeEventListener("dispose",p.onTextureDispose),p.texture=null,p.renderTarget.dispose(),p.renderTarget=null}},f.set(w,p));let v=w.backgroundBlurriness;if(p.texture!==b||p.version!==b.pmremVersion||p.blurriness!==v){let L=b.image;if(!(L&&(b.isCubeTexture===!0?L.length===6&&L.includes(void 0)===!1:L.height>0)))return null;x===null&&(x=new Bc(i)),p.renderTarget=x.fromTexture(b,v,p.renderTarget),p.texture!==b&&(p.texture!==null&&p.texture.removeEventListener("dispose",p.onTextureDispose),b.addEventListener("dispose",p.onTextureDispose),p.texture=b),p.version=b.pmremVersion,p.blurriness=v}return p.renderTarget.texture}function g(w){let b=!1,p=_(w);p===null?A(a,o):p&&p.isColor&&(A(p,1),b=!0);let v=i.xr.getEnvironmentBlendMode();v==="additive"?t.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(w,b){let p=_(b);p&&p.isCubeTexture?(l===void 0&&(l=new pt(new Gn(1,1,1),new Dt({name:"BackgroundCubeMaterial",uniforms:Xi(Yn.backgroundCube.uniforms),vertexShader:Yn.backgroundCube.vertexShader,fragmentShader:Yn.backgroundCube.fragmentShader,side:Vt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(v,L,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=p,l.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(n0.makeRotationFromEuler(b.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Yu),l.material.toneMapped=st.getTransfer(p.colorSpace)!==dt,(d!==p||h!==p.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,d=p,h=p.version,u=i.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null)):p&&p.isTexture&&(c===void 0&&(c=new pt(new Yt(2,2),new Dt({name:"BackgroundMaterial",uniforms:Xi(Yn.background.uniforms),vertexShader:Yn.background.vertexShader,fragmentShader:Yn.background.fragmentShader,side:Ti,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=p,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=st.getTransfer(p.colorSpace)!==dt,p.matrixAutoUpdate===!0&&p.updateMatrix(),c.material.uniforms.uvTransform.value.copy(p.matrix),(d!==p||h!==p.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,d=p,h=p.version,u=i.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null))}function A(w,b){w.getRGB(sl,Ec(i)),t.buffers.color.setClear(sl.r,sl.g,sl.b,b,r)}function M(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),f=new WeakMap,x!==null&&(x.dispose(),x=null)}return{getClearColor:function(){return a},setClearColor:function(w,b=1){a.set(w),o=b,A(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(w){o=w,A(a,o)},render:g,addToRenderList:y,dispose:M}}function s0(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(U,V,O,Y,ee){let G=!1,F=h(U,Y,O,V);r!==F&&(r=F,l(r.object)),G=f(U,Y,O,ee),G&&x(U,Y,O,ee),ee!==null&&e.update(ee,i.ELEMENT_ARRAY_BUFFER),(G||a)&&(a=!1,M(U,V,O,Y),ee!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(ee).buffer))}function c(){return i.createVertexArray()}function l(U){return i.bindVertexArray(U)}function d(U){return i.deleteVertexArray(U)}function h(U,V,O,Y){let ee=Y.wireframe===!0,G=n[V.id];G===void 0&&(G={},n[V.id]=G);let F=U.isInstancedMesh===!0?U.id:0,N=G[F];N===void 0&&(N={},G[F]=N);let I=N[O.id];I===void 0&&(I={},N[O.id]=I);let q=I[ee];return q===void 0&&(q=u(c()),I[ee]=q),q}function u(U){let V=[],O=[],Y=[];for(let ee=0;ee<t;ee++)V[ee]=0,O[ee]=0,Y[ee]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:V,enabledAttributes:O,attributeDivisors:Y,object:U,attributes:{},index:null}}function f(U,V,O,Y){let ee=r.attributes,G=V.attributes,F=0,N=O.getAttributes();for(let I in N)if(N[I].location>=0){let H=ee[I],ie=G[I];if(ie===void 0&&(I==="instanceMatrix"&&U.instanceMatrix&&(ie=U.instanceMatrix),I==="instanceColor"&&U.instanceColor&&(ie=U.instanceColor)),H===void 0||H.attribute!==ie||ie&&H.data!==ie.data)return!0;F++}return r.attributesNum!==F||r.index!==Y}function x(U,V,O,Y){let ee={},G=V.attributes,F=0,N=O.getAttributes();for(let I in N)if(N[I].location>=0){let H=G[I];H===void 0&&(I==="instanceMatrix"&&U.instanceMatrix&&(H=U.instanceMatrix),I==="instanceColor"&&U.instanceColor&&(H=U.instanceColor));let ie={};ie.attribute=H,H&&H.data&&(ie.data=H.data),ee[I]=ie,F++}r.attributes=ee,r.attributesNum=F,r.index=Y}function _(){let U=r.newAttributes;for(let V=0,O=U.length;V<O;V++)U[V]=0}function m(U){g(U,0)}function g(U,V){let O=r.newAttributes,Y=r.enabledAttributes,ee=r.attributeDivisors;O[U]=1,Y[U]===0&&(i.enableVertexAttribArray(U),Y[U]=1),ee[U]!==V&&(i.vertexAttribDivisor(U,V),ee[U]=V)}function y(){let U=r.newAttributes,V=r.enabledAttributes;for(let O=0,Y=V.length;O<Y;O++)V[O]!==U[O]&&(i.disableVertexAttribArray(O),V[O]=0)}function A(U,V,O,Y,ee,G,F){F===!0?i.vertexAttribIPointer(U,V,O,ee,G):i.vertexAttribPointer(U,V,O,Y,ee,G)}function M(U,V,O,Y){_();let ee=Y.attributes,G=O.getAttributes(),F=V.defaultAttributeValues;for(let N in G){let I=G[N];if(I.location>=0){let q=ee[N];if(q===void 0&&(N==="instanceMatrix"&&U.instanceMatrix&&(q=U.instanceMatrix),N==="instanceColor"&&U.instanceColor&&(q=U.instanceColor)),q!==void 0){let H=q.normalized,ie=q.itemSize,he=e.get(q);if(he===void 0)continue;let P=he.buffer,Z=he.type,j=he.bytesPerElement,$=Z===i.INT||Z===i.UNSIGNED_INT||q.gpuType===vo;if(q.isInterleavedBufferAttribute){let se=q.data,xe=se.isInterleavedBuffer===!0?se.stride:se.itemSize,Le=q.offset;if(se.isInstancedInterleavedBuffer||se.isInstancedBufferAttribute){for(let me=0;me<I.locationSize;me++)g(I.location+me,se.meshPerAttribute);U.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let me=0;me<I.locationSize;me++)m(I.location+me);i.bindBuffer(i.ARRAY_BUFFER,P);for(let me=0;me<I.locationSize;me++)A(I.location+me,ie/I.locationSize,Z,H,xe*j,(Le+ie/I.locationSize*me)*j,$)}else{if(q.isInstancedBufferAttribute){for(let se=0;se<I.locationSize;se++)g(I.location+se,q.meshPerAttribute);U.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let se=0;se<I.locationSize;se++)m(I.location+se);i.bindBuffer(i.ARRAY_BUFFER,P);for(let se=0;se<I.locationSize;se++)A(I.location+se,ie/I.locationSize,Z,H,ie*j,ie/I.locationSize*se*j,$)}}else if(F!==void 0){let H=F[N];if(H!==void 0)switch(H.length){case 2:i.vertexAttrib2fv(I.location,H);break;case 3:i.vertexAttrib3fv(I.location,H);break;case 4:i.vertexAttrib4fv(I.location,H);break;default:i.vertexAttrib1fv(I.location,H)}}}}y()}function w(){L();for(let U in n){let V=n[U];for(let O in V){let Y=V[O];for(let ee in Y){let G=Y[ee];for(let F in G)d(G[F].object),delete G[F];delete Y[ee]}}delete n[U]}}function b(U){if(n[U.id]===void 0)return;let V=n[U.id];for(let O in V){let Y=V[O];for(let ee in Y){let G=Y[ee];for(let F in G)d(G[F].object),delete G[F];delete Y[ee]}}delete n[U.id]}function p(U){for(let V in n){let O=n[V];for(let Y in O){let ee=O[Y];if(ee[U.id]===void 0)continue;let G=ee[U.id];for(let F in G)d(G[F].object),delete G[F];delete ee[U.id]}}}function v(U){for(let V in n){let O=n[V],Y=U.isInstancedMesh===!0?U.id:0,ee=O[Y];if(ee!==void 0){for(let G in ee){let F=ee[G];for(let N in F)d(F[N].object),delete F[N];delete ee[G]}delete O[Y],Object.keys(O).length===0&&delete n[V]}}}function L(){R(),a=!0,r!==s&&(r=s,l(r.object))}function R(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:L,resetDefaultState:R,dispose:w,releaseStatesOfGeometry:b,releaseStatesOfObject:v,releaseStatesOfProgram:p,initAttributes:_,enableAttribute:m,disableUnusedAttributes:y}}function r0(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,d){d!==0&&(i.drawArraysInstanced(n,c,l,d),t.update(l,n,d))}function o(c,l,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,d);let u=0;for(let f=0;f<d;f++)u+=l[f];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function a0(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let p=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(p){return!(p!==In&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(p){let v=p===Pn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==nn&&p!==cn&&!v&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",d=c(l);d!==l&&(We("WebGLRenderer:",l,"not supported, using",d,"instead."),l=d);let h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&We("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&We("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:x,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:A,maxFragmentUniforms:M,maxSamples:w,samples:b}}function o0(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Tn,o=new Je,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){let f=h.length!==0||u||n!==0||s;return s=u,n=h.length,f},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){t=d(h,u,0)},this.setState=function(h,u,f){let x=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,g=i.get(h);if(!s||x===null||x.length===0||r&&!m)r?d(null):l();else{let y=r?0:n,A=y*4,M=g.clippingState||null;c.value=M,M=d(x,u,A,f);for(let w=0;w!==A;++w)M[w]=t[w];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function d(h,u,f,x){let _=h!==null?h.length:0,m=null;if(_!==0){if(m=c.value,x!==!0||m===null){let g=f+_*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let A=0,M=f;A!==_;++A,M+=4)a.copy(h[A]).applyMatrix4(y,o),a.normal.toArray(m,M),m[M+3]=a.constant}c.value=m,c.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}var Ru=256,l0=3,c0=20,Zu=256,$u=16,h0=3,u0=new B,d0=new qe,Rs=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new al(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=u0}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),d=this._getSourceTarget(!0);t>0&&(d.texture.mipmapsAutoUpdate=!1);let h=c.autoClear,u=c.autoClearColor,f=c.autoClearDepth,x=c.autoClearStencil,_=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,_===null&&(e.background=c.getClearColor(d0));let m=new bs(n,s,d);return m.position.copy(o),m.update(c,e),c.autoClear=h,c.autoClearColor=u,c.autoClearDepth=f,c.autoClearStencil=x,e.background=_,t>0&&(d.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ru,nl(e))}_fromTexture(e,t){e.mapping===li||e.mapping===wi?this._setSize(e.image.length===0?Ru:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=ol(e,!1,!1),n=Math.log2(e)-l0;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=ol(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=f0(),this._integrationMaterial=p0());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/$u);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-h0)r.roughness.value=o,this._cubeMapGenerator.render(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(Zu*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._cubeMapGenerator.render(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=m0());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function f0(){return Cs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Zu}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function p0(){return Cs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:$u}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function m0(){return Cs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${c0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function g0(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,f=!1){return u==null?null:f?a(u):r(u)}function r(u){if(u&&u.isTexture){let f=u.mapping;if(f===Rr||f===Cr)if(e.has(u)){let x=e.get(u).texture;return o(x,u.mapping)}else{let x=u.image;if(x&&x.height>0){let _=new kr(x.height);return _.fromEquirectangularTexture(i,u),e.set(u,_),u.addEventListener("dispose",l),o(_.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let f=u.mapping,x=f===Rr||f===Cr,_=f===li||f===wi;if(x||_){let m=t.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new Rs(i)),m=x?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),m.texture;if(m!==void 0)return m.texture;{let y=u.image;return x&&y&&y.height>0||_&&y&&c(y)?(n===null&&(n=new Rs(i)),m=x?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,t.set(u,m),u.addEventListener("dispose",d),m.texture):null}}}return u}function o(u,f){return f===Rr?u.mapping=li:f===Cr&&(u.mapping=wi),u}function c(u){let f=0,x=6;for(let _=0;_<x;_++)u[_]!==void 0&&f++;return f===x}function l(u){let f=u.target;f.removeEventListener("dispose",l);let x=e.get(f);x!==void 0&&(e.delete(f),x.dispose())}function d(u){let f=u.target;f.removeEventListener("dispose",d);let x=t.get(f);x!==void 0&&(t.delete(f),x.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function x0(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&gn("WebGLRenderer: "+n+" extension not supported."),s}}}function _0(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(x=>delete s[x]);function o(x){c(x.target)}function c(x){x.index!==null&&e.remove(x.index);for(let m in x.attributes)e.remove(x.attributes[m]);x.removeEventListener("dispose",o),delete s[x.id],a.unregister(x);let _=r.get(x);_&&(e.remove(_),r.delete(x)),n.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function l(x,_){return s[_.id]!==void 0||(_.addEventListener("dispose",o),s[_.id]=new WeakRef(_),a.register(_,_.id,_),t.memory.geometries++),_}function d(x){let _=x.attributes;for(let m in _)e.update(_[m],i.ARRAY_BUFFER)}function h(x){let _=x.index,m=x.attributes.position,g=0;if(m===void 0)return;let y=_!==null?_.count:m.count-1,A=m.count>=65535?nr:tr,M=new A(Math.ceil(y/3)*6,1),w=M.array;if(_!==null){let p=_.array;g=_.version;for(let v=0,L=0;v<y;v+=3){let R=p[v+0],U=p[v+1],V=p[v+2];w[L++]=R,w[L++]=U,w[L++]=U,w[L++]=V,w[L++]=V,w[L++]=R}}else{g=m.version;for(let p=0,v=0;p<y;p+=3){let L=p+0,R=p+1,U=p+2;w[v++]=L,w[v++]=R,w[v++]=R,w[v++]=U,w[v++]=U,w[v++]=L}}M.version=g;let b=r.get(x);b&&e.remove(b),r.set(x,M)}function u(x){let _=r.get(x);if(_){let m=x.index;m!==null&&_.version<m.version&&h(x)}else h(x);return r.get(x)}function f(){for(let x in s){let _=s[x].deref();_!==void 0&&c(_)}}return{get:l,update:d,getWireframeAttribute:u,dispose:f}}function v0(i,e,t){let n;function s(h){n=h}let r,a;function o(h){r=h.type,a=h.bytesPerElement}function c(h,u){i.drawElements(n,u,r,h*a),t.update(u,n,1)}function l(h,u,f){f!==0&&(i.drawElementsInstanced(n,u,r,h*a,f),t.update(u,n,f))}function d(h,u,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,h,0,f);let _=0;for(let m=0;m<f;m++)_+=u[m];t.update(_,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=d}function y0(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:Ge("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function M0(i,e,t){let n=new WeakMap,s=new yt;function r(a,o,c){let l=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0,u=n.get(o);if(u===void 0||u.count!==h){let L=function(){p.dispose(),n.delete(o),o.removeEventListener("dispose",L)};u!==void 0&&u.texture.dispose();let f=o.morphAttributes.position!==void 0,x=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],A=0;f===!0&&(A=1),x===!0&&(A=2),_===!0&&(A=3);let M=o.attributes.position.count*A,w=1;M>e.maxTextureSize&&(w=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let b=new Float32Array(M*w*4*h),p=new js(b,M,w,h);p.type=cn,p.needsUpdate=!0;let v=A*4;for(let R=0;R<h;R++){let U=m[R],V=g[R],O=y[R],Y=M*w*4*R;for(let ee=0;ee<U.count;ee++){let G=ee*v;f===!0&&(s.fromBufferAttribute(U,ee),b[Y+G+0]=s.x,b[Y+G+1]=s.y,b[Y+G+2]=s.z,b[Y+G+3]=0),x===!0&&(s.fromBufferAttribute(V,ee),b[Y+G+4]=s.x,b[Y+G+5]=s.y,b[Y+G+6]=s.z,b[Y+G+7]=0),_===!0&&(s.fromBufferAttribute(O,ee),b[Y+G+8]=s.x,b[Y+G+9]=s.y,b[Y+G+10]=s.z,b[Y+G+11]=O.itemSize===4?s.w:1)}}u={count:h,texture:p,size:new Re(M,w)},n.set(o,u),o.addEventListener("dispose",L)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let f=0;for(let _=0;_<l.length;_++)f+=l[_];let x=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function S0(i,e,t,n,s){let r=new WeakMap;function a(l){let d=s.render.frame,h=l.geometry,u=e.get(l,h);if(r.get(u)!==d&&(e.update(u),r.set(u,d)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==d&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,d))),l.isSkinnedMesh){let f=l.skeleton;r.get(f)!==d&&(f.update(),r.set(f,d))}return u}function o(){r=new WeakMap}function c(l){let d=l.target;d.removeEventListener("dispose",c),n.releaseStatesOfObject(d),t.remove(d.instanceMatrix),d.instanceColor!==null&&t.remove(d.instanceColor)}return{update:a,dispose:o}}var b0={[ac]:"LINEAR_TONE_MAPPING",[oc]:"REINHARD_TONE_MAPPING",[lc]:"CINEON_TONE_MAPPING",[Er]:"ACES_FILMIC_TONE_MAPPING",[hc]:"AGX_TONE_MAPPING",[uc]:"NEUTRAL_TONE_MAPPING",[cc]:"CUSTOM_TONE_MAPPING"};function T0(i,e,t,n,s,r){let a=new jt(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,d=new Lt;d.setAttribute("position",new vt([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute("uv",new vt([0,2,0,0,2,0],2));let h=new ja({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new pt(d,h),f=new Bi(-1,1,1,-1,0,1),x=null,_=null,m=!1,g,y=null,A=[],M=!1,w=performance.now();this.setSize=function(b,p){a.setSize(b,p),o!==null&&o.setSize(b,p),c!==null&&c.setSize(b,p);for(let v=0;v<A.length;v++){let L=A[v];L.setSize&&L.setSize(b,p)}},this.setEffects=function(b){A=b,M=A.length>0&&A[0].isRenderPass===!0;let p=a.width,v=a.height;A.length>0&&o===null&&(o=new jt(p,v,{type:Pn,depthBuffer:!1,stencilBuffer:!1}),c=new jt(p,v,{type:Pn,depthBuffer:!1,stencilBuffer:!1}));let L=s===!0&&A.some(R=>R.needsDepthTexture===!0);L!==(a.depthTexture!==null)&&(L===!0&&l===null&&(l=new ai(p,v),r===!0&&(l.format=Xn,l.type=Hi)),a.dispose(),a.depthTexture=L?l:null,a.resolveDepthBuffer=L,a.storeMultisampledDepthBuffer=L);for(let R=0;R<A.length;R++){let U=A[R];U.setSize&&U.setSize(p,v),L&&U.needsDepthTexture===!0&&U.setDepthTexture&&U.setDepthTexture(l)}},this.begin=function(b,p){if(m||b.toneMapping===Wn&&A.length===0)return!1;if(y=p,p!==null){let v=p.width,L=p.height;(a.width!==v||a.height!==L)&&this.setSize(v,L)}return M===!1&&b.setRenderTarget(a),g=b.toneMapping,b.toneMapping=Wn,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=g,m=!0;let p=performance.now(),v=(p-w)/1e3;w=p;let L=a,R=o;for(let U=0;U<A.length;U++){let V=A[U];V.enabled!==!1&&(V.render(b,R,L,v),V.needsSwap!==!1&&(L=R,R=R===o?c:o))}if(x!==b.outputColorSpace||_!==b.toneMapping){x=b.outputColorSpace,_=b.toneMapping,h.defines={},st.getTransfer(x)===dt&&(h.defines.SRGB_TRANSFER="");let U=b0[_];U&&(h.defines[U]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=L.texture,b.setRenderTarget(y),b.render(u,f),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),d.dispose(),h.dispose()}}var Ju=new Qt,Ku=new ai(1,1),Qu=new hr(1),ju=new js,ed=new Ga,td=new lr,Cu=[],Pu=[],Iu=new Float32Array(16),Lu=new Float32Array(9),Du=new Float32Array(4);function Ps(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=Cu[s];if(r===void 0&&(r=new Float32Array(s),Cu[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Ut(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Ft(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function cl(i,e){let t=Pu[e];t===void 0&&(t=new Int32Array(e),Pu[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function w0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function A0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;i.uniform2fv(this.addr,e),Ft(t,e)}}function E0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Ut(t,e))return;i.uniform3fv(this.addr,e),Ft(t,e)}}function R0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;i.uniform4fv(this.addr,e),Ft(t,e)}}function C0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ut(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Ft(t,e)}else{if(Ut(t,n))return;Du.set(n),i.uniformMatrix2fv(this.addr,!1,Du),Ft(t,n)}}function P0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ut(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Ft(t,e)}else{if(Ut(t,n))return;Lu.set(n),i.uniformMatrix3fv(this.addr,!1,Lu),Ft(t,n)}}function I0(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Ut(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Ft(t,e)}else{if(Ut(t,n))return;Iu.set(n),i.uniformMatrix4fv(this.addr,!1,Iu),Ft(t,n)}}function L0(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function D0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;i.uniform2iv(this.addr,e),Ft(t,e)}}function N0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ut(t,e))return;i.uniform3iv(this.addr,e),Ft(t,e)}}function U0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;i.uniform4iv(this.addr,e),Ft(t,e)}}function F0(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function O0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Ut(t,e))return;i.uniform2uiv(this.addr,e),Ft(t,e)}}function B0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Ut(t,e))return;i.uniform3uiv(this.addr,e),Ft(t,e)}}function k0(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Ut(t,e))return;i.uniform4uiv(this.addr,e),Ft(t,e)}}function hl(i){return i.version===0&&(i.compareFunction=Sc,i.needsUpdate=!0),i}function z0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=hl(Ku):r=Ju,t.setTexture2D(e||r,s)}function G0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||ed,s)}function V0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=hl(Qu):r=td,t.setTextureCube(e||r,s)}function H0(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||ju,s)}function W0(i){switch(i){case 5126:return w0;case 35664:return A0;case 35665:return E0;case 35666:return R0;case 35674:return C0;case 35675:return P0;case 35676:return I0;case 5124:case 35670:return L0;case 35667:case 35671:return D0;case 35668:case 35672:return N0;case 35669:case 35673:return U0;case 5125:return F0;case 36294:return O0;case 36295:return B0;case 36296:return k0;case 35678:case 36198:case 36298:case 36306:case 35682:return z0;case 35679:case 36299:case 36307:return G0;case 35680:case 36300:case 36308:case 36293:return V0;case 36289:case 36303:case 36311:case 36292:return H0}}function X0(i,e){i.uniform1fv(this.addr,e)}function q0(i,e){let t=Ps(e,this.size,2);i.uniform2fv(this.addr,t)}function Y0(i,e){let t=Ps(e,this.size,3);i.uniform3fv(this.addr,t)}function Z0(i,e){let t=Ps(e,this.size,4);i.uniform4fv(this.addr,t)}function $0(i,e){let t=Ps(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function J0(i,e){let t=Ps(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function K0(i,e){let t=Ps(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Q0(i,e){i.uniform1iv(this.addr,e)}function j0(i,e){i.uniform2iv(this.addr,e)}function eg(i,e){i.uniform3iv(this.addr,e)}function tg(i,e){i.uniform4iv(this.addr,e)}function ng(i,e){i.uniform1uiv(this.addr,e)}function ig(i,e){i.uniform2uiv(this.addr,e)}function sg(i,e){i.uniform3uiv(this.addr,e)}function rg(i,e){i.uniform4uiv(this.addr,e)}function ag(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=hl(Ku):a=Ju;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function og(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||ed,r[a])}function lg(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=hl(Qu):a=td;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function cg(i,e,t){let n=this.cache,s=e.length,r=cl(t,s);Ut(n,r)||(i.uniform1iv(this.addr,r),Ft(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||ju,r[a])}function hg(i){switch(i){case 5126:return X0;case 35664:return q0;case 35665:return Y0;case 35666:return Z0;case 35674:return $0;case 35675:return J0;case 35676:return K0;case 5124:case 35670:return Q0;case 35667:case 35671:return j0;case 35668:case 35672:return eg;case 35669:case 35673:return tg;case 5125:return ng;case 36294:return ig;case 36295:return sg;case 36296:return rg;case 35678:case 36198:case 36298:case 36306:case 35682:return ag;case 35679:case 36299:case 36307:return og;case 35680:case 36300:case 36308:case 36293:return lg;case 36289:case 36303:case 36311:case 36292:return cg}}var kc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=W0(t.type)}},zc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=hg(t.type)}},Gc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Fc=/(\w+)(\])?(\[|\.)?/g;function Nu(i,e){i.seq.push(e),i.map[e.id]=e}function ug(i,e,t){let n=i.name,s=n.length;for(Fc.lastIndex=0;;){let r=Fc.exec(n),a=Fc.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Nu(t,l===void 0?new kc(o,i,e):new zc(o,i,e));break}else{let h=t.map[o];h===void 0&&(h=new Gc(o),Nu(t,h)),t=h}}}var Es=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);ug(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function Uu(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var dg=37297,fg=0;function pg(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var Fu=new Je;function mg(i){st._getMatrix(Fu,st.workingColorSpace,i);let e=`mat3( ${Fu.elements.map(t=>t.toFixed(4))} )`;switch(st.getTransfer(i)){case Js:return[e,"LinearTransferOETF"];case dt:return[e,"sRGBTransferOETF"];default:return We("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Ou(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+pg(i.getShaderSource(e),o)}else return r}function gg(i,e){let t=mg(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var xg={[ac]:"Linear",[oc]:"Reinhard",[lc]:"Cineon",[Er]:"ACESFilmic",[hc]:"AgX",[uc]:"Neutral",[cc]:"Custom"};function _g(i,e){let t=xg[e];return t===void 0?(We("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var rl=new B;function vg(){st.getLuminanceCoefficients(rl);let i=rl.x.toFixed(4),e=rl.y.toFixed(4),t=rl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function yg(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Br).join(`
`)}function Mg(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Sg(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function Br(i){return i!==""}function Bu(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function ku(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var bg=/^[ \t]*#include +<([\w\d./]+)>/gm;function Vc(i){return i.replace(bg,Tg)}function Tg(i,e){let t=Qe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Vc(t)}var wg=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function zu(i){return i.replace(wg,Ag)}function Ag(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gu(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Eg={[Tr]:"SHADOWMAP_TYPE_PCF",[Ts]:"SHADOWMAP_TYPE_VSM"};function Rg(i){return Eg[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Cg={[wi]:"ENVMAP_MODE_REFRACTION"};function Pg(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Cg[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Ig={[xo]:"ENVMAP_BLENDING_MULTIPLY",[iu]:"ENVMAP_BLENDING_MIX",[su]:"ENVMAP_BLENDING_ADD"};function Lg(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Ig[i.combine]||"ENVMAP_BLENDING_NONE"}function Dg(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Rg(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",d=Pg(t),h=Lg(t),u=yg(t),f=Mg(r),x=s.createProgram(),_,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Br).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Br).join(`
`),m.length>0&&(m+=`
`)):(_=[Gu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Br).join(`
`),m=[Gu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Wn?"#define TONE_MAPPING":"",t.toneMapping!==Wn?Qe.tonemapping_pars_fragment:"",t.toneMapping!==Wn?_g("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,gg("linearToOutputTexel",t.outputColorSpace),vg(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Br).join(`
`)),a=Vc(a),a=Bu(a,t),a=ku(a,t),o=Vc(o),o=Bu(o,t),o=ku(o,t),a=zu(a),o=zu(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",t.glslVersion===wc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===wc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+_+a,A=g+m+o,M=Uu(s,s.VERTEX_SHADER,y),w=Uu(s,s.FRAGMENT_SHADER,A);s.attachShader(x,M),s.attachShader(x,w),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function b(R){if(i.debug.checkShaderErrors){let U=s.getProgramInfoLog(x)||"",V=s.getShaderInfoLog(M)||"",O=s.getShaderInfoLog(w)||"",Y=U.trim(),ee=V.trim(),G=O.trim(),F=!0,N=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(F=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,M,w);else{let I=Ou(s,M,"vertex"),q=Ou(s,w,"fragment");Ge("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+Y+`
`+I+`
`+q)}else Y!==""?We("WebGLProgram: Program Info Log:",Y):(ee===""||G==="")&&(N=!1);N&&(R.diagnostics={runnable:F,programLog:Y,vertexShader:{log:ee,prefix:_},fragmentShader:{log:G,prefix:m}})}s.deleteShader(M),s.deleteShader(w),p=new Es(s,x),v=Sg(s,x)}let p;this.getUniforms=function(){return p===void 0&&b(this),p};let v;this.getAttributes=function(){return v===void 0&&b(this),v};let L=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(x,dg)),L},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=fg++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=M,this.fragmentShader=w,this}var Ng=0,Hc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Wc(e),t.set(e,n)),n}},Wc=class{constructor(e){this.id=Ng++,this.code=e,this.usedTimes=0}};function Ug(i){return i===Ai||i===Nr||i===Ur}function Fg(i,e,t,n,s,r){let a=new er,o=new Hc,c=new Set,l=[],d=new Map,h=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(p){return c.add(p),p===0?"uv":`uv${p}`}function x(p,v,L,R,U,V){let O=R.fog,Y=U.geometry,ee=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?R.environment:null,G=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,F=e.get(p.envMap||ee,G),N=u[p.type],I=n.precision;p.precision!==null&&(I=n.getMaxPrecision(p.precision),I!==p.precision&&We("WebGLProgram.getParameters:",p.precision,"not supported, using",I,"instead."));let q=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,H=q!==void 0?q.length:0,ie=0;Y.morphAttributes.position!==void 0&&(ie=1),Y.morphAttributes.normal!==void 0&&(ie=2),Y.morphAttributes.color!==void 0&&(ie=3);let he,P,Z,j;if(N){let Ae=Yn[N];he=Ae.vertexShader,P=Ae.fragmentShader}else{he=p.vertexShader,P=p.fragmentShader;let Ae=o.getVertexShaderStage(p),Ye=o.getFragmentShaderStage(p);o.update(p,Ae,Ye),Z=Ae.id,j=Ye.id}let $=i.getRenderTarget(),se=i.state.buffers.depth.getReversed(),xe=U.isInstancedMesh===!0,Le=U.isBatchedMesh===!0,me=!!p.map,De=!!p.matcap,Oe=!!F,Ee=Oe&&F.isPMREMTexture===!0,Ke=!!p.aoMap,it=!!p.lightMap,Et=!!p.bumpMap&&p.wireframe===!1,Ve=!!p.normalMap,lt=!!p.displacementMap,at=!!p.emissiveMap,xt=!!p.metalnessMap,St=!!p.roughnessMap,zt=p.anisotropy>0,k=p.clearcoat>0,Gt=p.diffuseRoughness>0,ht=p.dispersion>0,ut=p.retroreflectivity>0,Se=p.iridescence>0,Tt=p.sheen>0,Ue=p.transmission>0,ke=zt&&!!p.anisotropyMap,C=k&&!!p.clearcoatMap,S=k&&!!p.clearcoatNormalMap,J=k&&!!p.clearcoatRoughnessMap,fe=Gt&&!!p.diffuseRoughnessMap,le=Se&&!!p.iridescenceMap,ye=Se&&!!p.iridescenceThicknessMap,pe=Tt&&!!p.sheenColorMap,ae=Tt&&!!p.sheenRoughnessMap,oe=!!p.specularMap,Me=!!p.specularColorMap,Pe=!!p.specularIntensityMap,D=Ue&&!!p.transmissionMap,re=Ue&&!!p.thicknessMap,ue=!!p.gradientMap,_e=!!p.alphaMap,be=p.alphaTest>0,we=!!p.alphaHash,Fe=!!p.extensions,de=Wn;p.toneMapped&&($===null||$.isXRRenderTarget===!0)&&(de=i.toneMapping);let ze=Ee?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,Ne={shaderID:N,shaderType:p.type,shaderName:p.name,vertexShader:he,fragmentShader:P,defines:p.defines,customVertexShaderID:Z,customFragmentShaderID:j,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:I,batching:Le,batchingColor:Le&&U._colorsTexture!==null,instancing:xe,instancingColor:xe&&U.instanceColor!==null,instancingMorph:xe&&U.morphTexture!==null,outputColorSpace:$===null?i.outputColorSpace:$.isXRRenderTarget===!0?$.texture.colorSpace:st.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:me,matcap:De,envMap:Oe,envMapMode:Oe&&F.mapping,envMapPMREM:Ee,envMapMaxLod:Ee?ze.length-1:null,envMapSize:Ee?ze[0].width:null,aoMap:Ke,lightMap:it,bumpMap:Et,normalMap:Ve,displacementMap:lt,emissiveMap:at,normalMapObjectSpace:Ve&&p.normalMapType===ou,normalMapTangentSpace:Ve&&p.normalMapType===Fr,packedNormalMap:Ve&&p.normalMapType===Fr&&Ug(p.normalMap.format),metalnessMap:xt,roughnessMap:St,anisotropy:zt,anisotropyMap:ke,clearcoat:k,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:J,diffuseRoughness:Gt,diffuseRoughnessMap:fe,dispersion:ht,retroreflection:ut,iridescence:Se,iridescenceMap:le,iridescenceThicknessMap:ye,sheen:Tt,sheenColorMap:pe,sheenRoughnessMap:ae,specularMap:oe,specularColorMap:Me,specularIntensityMap:Pe,transmission:Ue,transmissionMap:D,thicknessMap:re,gradientMap:ue,opaque:p.transparent===!1&&p.blending===ws&&p.alphaToCoverage===!1,alphaMap:_e,alphaTest:be,alphaHash:we,combine:p.combine,mapUv:me&&f(p.map.channel),aoMapUv:Ke&&f(p.aoMap.channel),lightMapUv:it&&f(p.lightMap.channel),bumpMapUv:Et&&f(p.bumpMap.channel),normalMapUv:Ve&&f(p.normalMap.channel),displacementMapUv:lt&&f(p.displacementMap.channel),emissiveMapUv:at&&f(p.emissiveMap.channel),metalnessMapUv:xt&&f(p.metalnessMap.channel),roughnessMapUv:St&&f(p.roughnessMap.channel),anisotropyMapUv:ke&&f(p.anisotropyMap.channel),clearcoatMapUv:C&&f(p.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:J&&f(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:fe&&f(p.diffuseRoughnessMap.channel),iridescenceMapUv:le&&f(p.iridescenceMap.channel),iridescenceThicknessMapUv:ye&&f(p.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&f(p.sheenColorMap.channel),sheenRoughnessMapUv:ae&&f(p.sheenRoughnessMap.channel),specularMapUv:oe&&f(p.specularMap.channel),specularColorMapUv:Me&&f(p.specularColorMap.channel),specularIntensityMapUv:Pe&&f(p.specularIntensityMap.channel),transmissionMapUv:D&&f(p.transmissionMap.channel),thicknessMapUv:re&&f(p.thicknessMap.channel),alphaMapUv:_e&&f(p.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Ve||zt),vertexNormals:!!Y.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!Y.attributes.uv&&(me||_e),fog:!!O,useFog:p.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||Y.attributes.normal===void 0&&Ve===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:se,skinning:U.isSkinnedMesh===!0,hasPositionAttribute:Y.attributes.position!==void 0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:H,morphTextureStride:ie,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:V.filter(Ae=>Ae.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:de,decodeVideoTexture:me&&p.map.isVideoTexture===!0&&st.getTransfer(p.map.colorSpace)===dt,decodeVideoTextureEmissive:at&&p.emissiveMap.isVideoTexture===!0&&st.getTransfer(p.emissiveMap.colorSpace)===dt,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===xn,flipSided:p.side===Vt,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:Fe&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Fe&&p.extensions.multiDraw===!0||Le)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Ne.vertexUv1s=c.has(1),Ne.vertexUv2s=c.has(2),Ne.vertexUv3s=c.has(3),c.clear(),Ne}function _(p){let v=[];if(p.shaderID?v.push(p.shaderID):(v.push(p.customVertexShaderID),v.push(p.customFragmentShaderID)),p.defines!==void 0)for(let L in p.defines)v.push(L),v.push(p.defines[L]);return p.isRawShaderMaterial===!1&&(m(v,p),g(v,p)),v.push(p.customProgramCacheKey),v.join()}function m(p,v){p.push(v.precision),p.push(v.outputColorSpace),p.push(v.envMapMode),p.push(v.envMapPMREM),p.push(v.envMapMaxLod),p.push(v.envMapSize),p.push(v.mapUv),p.push(v.alphaMapUv),p.push(v.lightMapUv),p.push(v.aoMapUv),p.push(v.bumpMapUv),p.push(v.normalMapUv),p.push(v.displacementMapUv),p.push(v.emissiveMapUv),p.push(v.metalnessMapUv),p.push(v.roughnessMapUv),p.push(v.anisotropyMapUv),p.push(v.clearcoatMapUv),p.push(v.clearcoatNormalMapUv),p.push(v.clearcoatRoughnessMapUv),p.push(v.diffuseRoughnessMapUv),p.push(v.iridescenceMapUv),p.push(v.iridescenceThicknessMapUv),p.push(v.sheenColorMapUv),p.push(v.sheenRoughnessMapUv),p.push(v.specularMapUv),p.push(v.specularColorMapUv),p.push(v.specularIntensityMapUv),p.push(v.transmissionMapUv),p.push(v.thicknessMapUv),p.push(v.combine),p.push(v.fogExp2),p.push(v.sizeAttenuation),p.push(v.morphTargetsCount),p.push(v.numSunLights),p.push(v.numDirLights),p.push(v.numPointLights),p.push(v.numSpotLights),p.push(v.numSpotLightMaps),p.push(v.numHemiLights),p.push(v.numRectAreaLights),p.push(v.numSunLightShadows),p.push(v.numDirLightShadows),p.push(v.numPointLightShadows),p.push(v.numSpotLightShadows),p.push(v.numSpotLightShadowsWithMaps),p.push(v.numLightProbeGrids),p.push(v.shadowMapType),p.push(v.toneMapping),p.push(v.numClippingPlanes),p.push(v.numClipIntersection),p.push(v.depthPacking)}function g(p,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),p.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),p.push(a.mask)}function y(p){let v=u[p.type],L;if(v){let R=Yn[v];L=Su.clone(R.uniforms)}else L=p.uniforms;return L}function A(p,v){let L=d.get(v);return L!==void 0?++L.usedTimes:(L=new Dg(i,v,p,s),l.push(L),d.set(v,L)),L}function M(p){if(--p.usedTimes===0){let v=l.indexOf(p);l[v]=l[l.length-1],l.pop(),d.delete(p.cacheKey),p.destroy()}}function w(p){o.remove(p)}function b(){o.dispose()}return{getParameters:x,getProgramCacheKey:_,getUniforms:y,acquireProgram:A,releaseProgram:M,releaseShaderCache:w,programs:l,dispose:b}}function Og(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Bg(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function Vu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Hu(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let f=0;return u.isInstancedMesh&&(f+=2),u.isSkinnedMesh&&(f+=1),f}function o(u,f,x,_,m,g){let y=i[e];return y===void 0?(y={id:u.id,object:u,geometry:f,material:x,materialVariant:a(u),groupOrder:_,renderOrder:u.renderOrder,z:m,group:g},i[e]=y):(y.id=u.id,y.object=u,y.geometry=f,y.material=x,y.materialVariant=a(u),y.groupOrder=_,y.renderOrder=u.renderOrder,y.z=m,y.group=g),e++,y}function c(u,f,x,_,m,g,y){y.reversedDepth===!0&&(m=-m);let A=o(u,f,x,_,m,g);x.transmission>0?n.push(A):x.transparent===!0?s.push(A):t.push(A)}function l(u,f,x,_,m,g){let y=o(u,f,x,_,m,g);x.transmission>0?n.unshift(y):x.transparent===!0?s.unshift(y):t.unshift(y)}function d(u,f){t.length>1&&t.sort(u||Bg),n.length>1&&n.sort(f||Vu),s.length>1&&s.sort(f||Vu)}function h(){for(let u=e,f=i.length;u<f;u++){let x=i[u];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:h,sort:d}}function kg(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new Hu,i.set(n,[a])):s>=r.length?(a=new Hu,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function zg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new B,color:new qe};break;case"SpotLight":t={position:new B,direction:new B,color:new qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new B,color:new qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new B,skyColor:new qe,groundColor:new qe};break;case"RectAreaLight":t={color:new qe,position:new B,halfWidth:new B,halfHeight:new B};break}return i[e.id]=t,t}}}function Gg(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Vg=0;function Hg(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Wg(i){let e=new zg,t=Gg(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new B,r=new ft,a=new ft;function o(l){let d=0,h=0,u=0,f=0,x=0,_=0,m=0,g=0,y=0,A=0,M=0,w=0,b=0,p=0,v=0,L=0;l.sort(Hg);for(let U=0,V=l.length;U<V;U++){let O=l[U],Y=O.color,ee=O.intensity,G=O.distance,F=null;if(O.shadow&&O.shadow.map&&(O.shadow.map.texture.format===Ai?F=O.shadow.map.texture:F=O.shadow.map.depthTexture||O.shadow.map.texture),O.isAmbientLight)d+=Y.r*ee,h+=Y.g*ee,u+=Y.b*ee;else if(O.isSunLight){let N=e.get(O);if(N.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let I=O.shadow,q=t.get(O);q.shadowIntensity=I.intensity,q.shadowBias=I.bias,q.shadowNormalBias=I.normalBias,q.shadowRadius=I.radius,q.shadowMapSize.copy(I.mapSize).multiply(I.getFrameExtents()),n.sunShadow[x]=q,n.sunShadowMap[x]=F;let H=I.getViewportCount();for(let ie=0;ie<H;ie++)n.sunShadowMatrix[_+ie]=I.getMatrix(ie),n.sunShadowCascade[_+ie]=I._cascadeData[ie];_+=H,x++}n.sun[f]=N,f++}else if(O.isDirectionalLight){let N=e.get(O);if(N.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let I=O.shadow,q=t.get(O);q.shadowIntensity=I.intensity,q.shadowBias=I.bias,q.shadowNormalBias=I.normalBias,q.shadowRadius=I.radius,q.shadowMapSize=I.mapSize,n.directionalShadow[m]=q,n.directionalShadowMap[m]=F,n.directionalShadowMatrix[m]=O.shadow.matrix,w++}n.directional[m]=N,m++}else if(O.isSpotLight){let N=e.get(O);N.position.setFromMatrixPosition(O.matrixWorld),N.color.copy(Y).multiplyScalar(ee),N.distance=G,N.coneCos=Math.cos(O.angle),N.penumbraCos=Math.cos(O.angle*(1-O.penumbra)),N.decay=O.decay,n.spot[y]=N;let I=O.shadow;if(O.map&&(n.spotLightMap[v]=O.map,v++,I.updateMatrices(O),O.castShadow&&L++),n.spotLightMatrix[y]=I.matrix,O.castShadow){let q=t.get(O);q.shadowIntensity=I.intensity,q.shadowBias=I.bias,q.shadowNormalBias=I.normalBias,q.shadowRadius=I.radius,q.shadowMapSize=I.mapSize,n.spotShadow[y]=q,n.spotShadowMap[y]=F,p++}y++}else if(O.isRectAreaLight){let N=e.get(O);N.color.copy(Y).multiplyScalar(ee),N.halfWidth.set(O.width*.5,0,0),N.halfHeight.set(0,O.height*.5,0),n.rectArea[A]=N,A++}else if(O.isPointLight){let N=e.get(O);if(N.color.copy(O.color).multiplyScalar(O.intensity),N.distance=O.distance,N.decay=O.decay,O.castShadow){let I=O.shadow,q=t.get(O);q.shadowIntensity=I.intensity,q.shadowBias=I.bias,q.shadowNormalBias=I.normalBias,q.shadowRadius=I.radius,q.shadowMapSize=I.mapSize,q.shadowCameraNear=I.camera.near,q.shadowCameraFar=I.camera.far,n.pointShadow[g]=q,n.pointShadowMap[g]=F,n.pointShadowMatrix[g]=O.shadow.matrix,b++}n.point[g]=N,g++}else if(O.isHemisphereLight){let N=e.get(O);N.skyColor.copy(O.color).multiplyScalar(ee),N.groundColor.copy(O.groundColor).multiplyScalar(ee),n.hemi[M]=N,M++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Ce.LTC_FLOAT_1,n.rectAreaLTC2=Ce.LTC_FLOAT_2):(n.rectAreaLTC1=Ce.LTC_HALF_1,n.rectAreaLTC2=Ce.LTC_HALF_2)),n.ambient[0]=d,n.ambient[1]=h,n.ambient[2]=u;let R=n.hash;(R.sunLength!==f||R.directionalLength!==m||R.pointLength!==g||R.spotLength!==y||R.rectAreaLength!==A||R.hemiLength!==M||R.numSunShadows!==x||R.numDirectionalShadows!==w||R.numPointShadows!==b||R.numSpotShadows!==p||R.numSpotMaps!==v)&&(n.sun.length=f,n.directional.length=m,n.spot.length=y,n.rectArea.length=A,n.point.length=g,n.hemi.length=M,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=w,n.directionalShadowMap.length=w,n.directionalShadowMatrix.length=w,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+v-L,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=L,R.sunLength=f,R.directionalLength=m,R.pointLength=g,R.spotLength=y,R.rectAreaLength=A,R.hemiLength=M,R.numSunShadows=x,R.numDirectionalShadows=w,R.numPointShadows=b,R.numSpotShadows=p,R.numSpotMaps=v,n.version=Vg++)}function c(l,d){let h=0,u=0,f=0,x=0,_=0,m=0,g=d.matrixWorldInverse;for(let y=0,A=l.length;y<A;y++){let M=l[y];if(M.isSunLight){let w=n.sun[h];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(g),h++}else if(M.isDirectionalLight){let w=n.directional[u];w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),u++}else if(M.isSpotLight){let w=n.spot[x];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),w.direction.sub(s),w.direction.transformDirection(g),x++}else if(M.isRectAreaLight){let w=n.rectArea[_];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),a.identity(),r.copy(M.matrixWorld),r.premultiply(g),a.extractRotation(r),w.halfWidth.set(M.width*.5,0,0),w.halfHeight.set(0,M.height*.5,0),w.halfWidth.applyMatrix4(a),w.halfHeight.applyMatrix4(a),_++}else if(M.isPointLight){let w=n.point[f];w.position.setFromMatrixPosition(M.matrixWorld),w.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){let w=n.hemi[m];w.direction.setFromMatrixPosition(M.matrixWorld),w.direction.transformDirection(g),m++}}}return{setup:o,setupView:c,state:n}}function Wu(i){let e=new Wg(i),t=[],n=[],s=[];function r(h){d.camera=h,t.length=0,n.length=0,s.length=0}function a(h){h.isLightProbeGrid?s.push(h):t.push(h)}function o(h){n.push(h)}function c(){e.setup(t),s.sort((h,u)=>h.priority-u.priority||h.id-u.id)}function l(h){e.setupView(t,h)}let d={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:d,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function Xg(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new Wu(i),e.set(s,[o])):r>=a.length?(o=new Wu(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var qg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Yg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Zg=[new B(1,0,0),new B(-1,0,0),new B(0,1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1)],$g=[new B(0,-1,0),new B(0,-1,0),new B(0,0,1),new B(0,0,-1),new B(0,-1,0),new B(0,-1,0)],Xu=new ft,Or=new B,Oc=new B;function Jg(i,e,t){let n=new vi,s=new Re,r=new Re,a=new yt,o=new eo,c=new to,l={},d=t.maxTextureSize,h={[Ti]:Vt,[Vt]:Ti,[xn]:xn},u=new Dt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Re},radius:{value:4}},vertexShader:qg,fragmentShader:Yg}),f=u.clone();f.defines.HORIZONTAL_PASS=1;let x=new Lt;x.setAttribute("position",new Ct(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new pt(x,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Tr;let g=this.type;this.render=function(b,p,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===Gh&&(We("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Tr);let L=i.getRenderTarget(),R=i.getActiveCubeFace(),U=i.getActiveMipmapLevel(),V=i.state;V.setBlending(ki),V.buffers.depth.getReversed()===!0?V.buffers.color.setClear(0,0,0,0):V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);let O=g!==this.type;O&&p.traverse(function(Y){Y.material&&(Array.isArray(Y.material)?Y.material.forEach(ee=>ee.needsUpdate=!0):Y.material.needsUpdate=!0)});for(let Y=0,ee=b.length;Y<ee;Y++){let G=b[Y],F=G.shadow;if(F===void 0){We("WebGLShadowMap:",G,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);let N=F.getFrameExtents();s.multiply(N),r.copy(F.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/N.x),s.x=r.x*N.x,F.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/N.y),s.y=r.y*N.y,F.mapSize.y=r.y));let I=i.state.buffers.depth.getReversed();if(F.camera._reversedDepth=I,F.map===null||O===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===Ts){if(G.isPointLight){We("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new jt(s.x,s.y,{format:Ai,type:Pn,minFilter:Kt,magFilter:Kt,generateMipmaps:!1}),F.map.texture.name=G.name+".shadowMap",F.map.depthTexture=new ai(s.x,s.y,cn),F.map.depthTexture.name=G.name+".shadowMapDepth",F.map.depthTexture.format=Fn,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=At,F.map.depthTexture.magFilter=At}else G.isPointLight?(F.map=new kr(s.x),F.map.depthTexture=new hr(s.x,Cn)):(F.map=new jt(s.x,s.y),F.map.depthTexture=new ai(s.x,s.y,Cn)),F.map.depthTexture.name=G.name+".shadowMap",F.map.depthTexture.format=Fn,this.type===Tr?(F.map.depthTexture.compareFunction=I?Mc:yc,F.map.depthTexture.minFilter=Kt,F.map.depthTexture.magFilter=Kt):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=At,F.map.depthTexture.magFilter=At);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==s.x||F.map.height!==s.y)&&F.map.setSize(s.x,s.y);let q=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();G.isPointLight!==!0&&F.updateMatrices(G,v);let H=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:v.layers;for(let ie=0;ie<q;ie++){let he=F.getCamera(ie);if(G.isPointLight){let P=F.camera,Z=F.matrix,j=G.distance||P.far;j!==P.far&&(P.far=j,P.updateProjectionMatrix()),Or.setFromMatrixPosition(G.matrixWorld),P.position.copy(Or),Oc.copy(P.position),Oc.add(Zg[ie]),P.up.copy($g[ie]),P.lookAt(Oc),P.updateMatrixWorld(),Z.makeTranslation(-Or.x,-Or.y,-Or.z),Xu.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),F._frustum.setFromProjectionMatrix(Xu,P.coordinateSystem,P.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)i.setRenderTarget(F.map,ie),i.clear();else{ie===0&&(i.setRenderTarget(F.map),i.clear());let P=F.getViewport(ie);a.set(r.x*P.x,r.y*P.y,r.x*P.z,r.y*P.w),V.viewport(a)}n=F.getFrustum(ie),M(p,v,he,G,H,this.type)}F.isPointLightShadow!==!0&&this.type===Ts&&y(F,v),F.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(L,R,U)};function y(b,p){let v=e.update(_);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new jt(s.x,s.y,{format:Ai,type:Pn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(p,null,v,u,_,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(p,null,v,f,_,null)}function A(b,p,v,L){let R=null,U=v.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(U!==void 0)R=U;else if(R=v.isPointLight===!0?c:o,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let V=R.uuid,O=p.uuid,Y=l[V];Y===void 0&&(Y={},l[V]=Y);let ee=Y[O];ee===void 0&&(ee=R.clone(),Y[O]=ee,p.addEventListener("dispose",w)),R=ee}if(R.visible=p.visible,R.wireframe=p.wireframe,L===Ts?R.side=p.shadowSide!==null?p.shadowSide:p.side:R.side=p.shadowSide!==null?p.shadowSide:h[p.side],R.alphaMap=p.alphaMap,R.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,R.map=p.map,R.clipShadows=p.clipShadows,R.clippingPlanes=p.clippingPlanes,R.clipIntersection=p.clipIntersection,R.displacementMap=p.displacementMap,R.displacementScale=p.displacementScale,R.displacementBias=p.displacementBias,R.wireframeLinewidth=p.wireframeLinewidth,R.linewidth=p.linewidth,v.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let V=i.properties.get(R);V.light=v}return R}function M(b,p,v,L,R,U){if(b.visible===!1)return;if(b.layers.test(R)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&U===Ts)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,b.matrixWorld);let Y=e.update(b),ee=b.material;if(Array.isArray(ee)){let G=Y.groups;for(let F=0,N=G.length;F<N;F++){let I=G[F],q=ee[I.materialIndex];if(q&&q.visible){let H=A(b,q,L,U);b.onBeforeShadow(i,b,p,v,Y,H,I),i.renderBufferDirect(v,null,Y,H,b,I),b.onAfterShadow(i,b,p,v,Y,H,I)}}}else if(ee.visible){let G=A(b,ee,L,U);b.onBeforeShadow(i,b,p,v,Y,G,null),i.renderBufferDirect(v,null,Y,G,b,null),b.onAfterShadow(i,b,p,v,Y,G,null)}}let O=b.children;for(let Y=0,ee=O.length;Y<ee;Y++)M(O[Y],p,v,L,R,U)}function w(b){b.target.removeEventListener("dispose",w);for(let v in l){let L=l[v],R=b.target.uuid;R in L&&(L[R].dispose(),delete L[R])}}}function Kg(i,e){function t(){let D=!1,re=new yt,ue=null,_e=new yt(0,0,0,0);return{setMask:function(be){ue!==be&&!D&&(i.colorMask(be,be,be,be),ue=be)},setLocked:function(be){D=be},setClear:function(be,we,Fe,de,ze){ze===!0&&(be*=de,we*=de,Fe*=de),re.set(be,we,Fe,de),_e.equals(re)===!1&&(i.clearColor(be,we,Fe,de),_e.copy(re))},reset:function(){D=!1,ue=null,_e.set(-1,0,0,0)}}}function n(){let D=!1,re=!1,ue=null,_e=null,be=null;return{setReversed:function(we){if(re!==we){let Fe=e.get("EXT_clip_control");we?Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.ZERO_TO_ONE_EXT):Fe.clipControlEXT(Fe.LOWER_LEFT_EXT,Fe.NEGATIVE_ONE_TO_ONE_EXT),re=we;let de=be;be=null,this.setClear(de)}},getReversed:function(){return re},setTest:function(we){we?se(i.DEPTH_TEST):xe(i.DEPTH_TEST)},setMask:function(we){ue!==we&&!D&&(i.depthMask(we),ue=we)},setFunc:function(we){if(re&&(we=xu[we]),_e!==we){switch(we){case Ra:i.depthFunc(i.NEVER);break;case Ca:i.depthFunc(i.ALWAYS);break;case Pa:i.depthFunc(i.LESS);break;case ms:i.depthFunc(i.LEQUAL);break;case Ia:i.depthFunc(i.EQUAL);break;case La:i.depthFunc(i.GEQUAL);break;case Da:i.depthFunc(i.GREATER);break;case Na:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}_e=we}},setLocked:function(we){D=we},setClear:function(we){be!==we&&(be=we,re&&(we=1-we),i.clearDepth(we))},reset:function(){D=!1,ue=null,_e=null,be=null,re=!1}}}function s(){let D=!1,re=null,ue=null,_e=null,be=null,we=null,Fe=null,de=null,ze=null;return{setTest:function(Ne){D||(Ne?se(i.STENCIL_TEST):xe(i.STENCIL_TEST))},setMask:function(Ne){re!==Ne&&!D&&(i.stencilMask(Ne),re=Ne)},setFunc:function(Ne,Ae,Ye){(ue!==Ne||_e!==Ae||be!==Ye)&&(i.stencilFunc(Ne,Ae,Ye),ue=Ne,_e=Ae,be=Ye)},setOp:function(Ne,Ae,Ye){(we!==Ne||Fe!==Ae||de!==Ye)&&(i.stencilOp(Ne,Ae,Ye),we=Ne,Fe=Ae,de=Ye)},setLocked:function(Ne){D=Ne},setClear:function(Ne){ze!==Ne&&(i.clearStencil(Ne),ze=Ne)},reset:function(){D=!1,re=null,ue=null,_e=null,be=null,we=null,Fe=null,de=null,ze=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,d={},h={},u={},f=new WeakMap,x=[],_=null,m=!1,g=null,y=null,A=null,M=null,w=null,b=null,p=null,v=new qe(0,0,0),L=0,R=!1,U=null,V=null,O=null,Y=null,ee=null,G=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,N=0,I=i.getParameter(i.VERSION);I.indexOf("WebGL")!==-1?(N=parseFloat(/^WebGL (\d)/.exec(I)[1]),F=N>=1):I.indexOf("OpenGL ES")!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(I)[1]),F=N>=2);let q=null,H={},ie=i.getParameter(i.SCISSOR_BOX),he=i.getParameter(i.VIEWPORT),P=new yt().fromArray(ie),Z=new yt().fromArray(he);function j(D,re,ue,_e){let be=new Uint8Array(4),we=i.createTexture();i.bindTexture(D,we),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Fe=0;Fe<ue;Fe++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(re,0,i.RGBA,1,1,_e,0,i.RGBA,i.UNSIGNED_BYTE,be):i.texImage2D(re+Fe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,be);return we}let $={};$[i.TEXTURE_2D]=j(i.TEXTURE_2D,i.TEXTURE_2D,1),$[i.TEXTURE_CUBE_MAP]=j(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[i.TEXTURE_2D_ARRAY]=j(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),$[i.TEXTURE_3D]=j(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),se(i.DEPTH_TEST),a.setFunc(ms),Ve(!1),lt(nc),se(i.CULL_FACE),it(ki);function se(D){d[D]!==!0&&(i.enable(D),d[D]=!0)}function xe(D){d[D]!==!1&&(i.disable(D),d[D]=!1)}function Le(D,re){return D===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===re&&u[i.READ_FRAMEBUFFER]===re?!1:(i.bindFramebuffer(i.FRAMEBUFFER,re),u[i.DRAW_FRAMEBUFFER]=re,u[i.READ_FRAMEBUFFER]=re,!0):u[D]===re?!1:(i.bindFramebuffer(D,re),u[D]=re,!0)}function me(D){return D===i.FRAMEBUFFER&&(D=i.DRAW_FRAMEBUFFER),u[D]||null}function De(D,re){let ue=x,_e=!1;if(D){ue=f.get(re),ue===void 0&&(ue=[],f.set(re,ue));let be=D.textures;if(ue.length!==be.length||ue[0]!==i.COLOR_ATTACHMENT0){for(let we=0,Fe=be.length;we<Fe;we++)ue[we]=i.COLOR_ATTACHMENT0+we;ue.length=be.length,_e=!0}}else ue[0]!==i.BACK&&(ue[0]=i.BACK,_e=!0);_e&&i.drawBuffers(ue)}function Oe(D){return _!==D?(i.useProgram(D),_=D,!0):!1}let Ee={[zi]:i.FUNC_ADD,[Vh]:i.FUNC_SUBTRACT,[Hh]:i.FUNC_REVERSE_SUBTRACT};Ee[Wh]=i.MIN,Ee[Xh]=i.MAX;let Ke={[go]:i.ZERO,[Gi]:i.ONE,[qh]:i.SRC_COLOR,[rc]:i.SRC_ALPHA,[Qh]:i.SRC_ALPHA_SATURATE,[Jh]:i.DST_COLOR,[Zh]:i.DST_ALPHA,[Yh]:i.ONE_MINUS_SRC_COLOR,[Ar]:i.ONE_MINUS_SRC_ALPHA,[Kh]:i.ONE_MINUS_DST_COLOR,[$h]:i.ONE_MINUS_DST_ALPHA,[jh]:i.CONSTANT_COLOR,[eu]:i.ONE_MINUS_CONSTANT_COLOR,[tu]:i.CONSTANT_ALPHA,[nu]:i.ONE_MINUS_CONSTANT_ALPHA};function it(D,re,ue,_e,be,we,Fe,de,ze,Ne){if(D===ki){m===!0&&(xe(i.BLEND),m=!1);return}if(m===!1&&(se(i.BLEND),m=!0),D!==wr){if(D!==g||Ne!==R){if((y!==zi||w!==zi)&&(i.blendEquation(i.FUNC_ADD),y=zi,w=zi),Ne)switch(D){case ws:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case _n:i.blendFunc(i.ONE,i.ONE);break;case ic:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case sc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ge("WebGLState: Invalid blending: ",D);break}else switch(D){case ws:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case _n:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ic:Ge("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case sc:Ge("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ge("WebGLState: Invalid blending: ",D);break}A=null,M=null,b=null,p=null,v.set(0,0,0),L=0,g=D,R=Ne}return}be=be||re,we=we||ue,Fe=Fe||_e,(re!==y||be!==w)&&(i.blendEquationSeparate(Ee[re],Ee[be]),y=re,w=be),(ue!==A||_e!==M||we!==b||Fe!==p)&&(i.blendFuncSeparate(Ke[ue],Ke[_e],Ke[we],Ke[Fe]),A=ue,M=_e,b=we,p=Fe),(de.equals(v)===!1||ze!==L)&&(i.blendColor(de.r,de.g,de.b,ze),v.copy(de),L=ze),g=D,R=!1}function Et(D,re){D.side===xn?xe(i.CULL_FACE):se(i.CULL_FACE);let ue=D.side===Vt;re&&(ue=!ue),Ve(ue),D.blending===ws&&D.transparent===!1?it(ki):it(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),a.setFunc(D.depthFunc),a.setTest(D.depthTest),a.setMask(D.depthWrite),r.setMask(D.colorWrite);let _e=D.stencilWrite;o.setTest(_e),_e&&(o.setMask(D.stencilWriteMask),o.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),o.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),xt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?se(i.SAMPLE_ALPHA_TO_COVERAGE):xe(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ve(D){U!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),U=D)}function lt(D){D!==kh?(se(i.CULL_FACE),D!==V&&(D===nc?i.cullFace(i.BACK):D===zh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):xe(i.CULL_FACE),V=D}function at(D){D!==O&&(F&&i.lineWidth(D),O=D)}function xt(D,re,ue){D?(se(i.POLYGON_OFFSET_FILL),(Y!==re||ee!==ue)&&(Y=re,ee=ue,a.getReversed()&&(re=-re,ue=-ue),i.polygonOffset(re,ue))):xe(i.POLYGON_OFFSET_FILL)}function St(D){D?se(i.SCISSOR_TEST):xe(i.SCISSOR_TEST)}function zt(D){D===void 0&&(D=i.TEXTURE0+G-1),q!==D&&(i.activeTexture(D),q=D)}function k(D,re,ue){ue===void 0&&(q===null?ue=i.TEXTURE0+G-1:ue=q);let _e=H[ue];_e===void 0&&(_e={type:void 0,texture:void 0},H[ue]=_e),(_e.type!==D||_e.texture!==re)&&(q!==ue&&(i.activeTexture(ue),q=ue),i.bindTexture(D,re||$[D]),_e.type=D,_e.texture=re)}function Gt(){let D=H[q];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function ht(){try{i.compressedTexImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function ut(){try{i.compressedTexImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function Se(){try{i.texSubImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function Tt(){try{i.texSubImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function Ue(){try{i.compressedTexSubImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function ke(){try{i.compressedTexSubImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function C(){try{i.texStorage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function S(){try{i.texStorage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function J(){try{i.texImage2D(...arguments)}catch(D){Ge("WebGLState:",D)}}function fe(){try{i.texImage3D(...arguments)}catch(D){Ge("WebGLState:",D)}}function le(D){return h[D]!==void 0?h[D]:i.getParameter(D)}function ye(D,re){h[D]!==re&&(i.pixelStorei(D,re),h[D]=re)}function pe(D){P.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),P.copy(D))}function ae(D){Z.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),Z.copy(D))}function oe(D,re){let ue=l.get(re);ue===void 0&&(ue=new WeakMap,l.set(re,ue));let _e=ue.get(D);_e===void 0&&(_e=i.getUniformBlockIndex(re,D.name),i.uniformBlockBinding(re,_e,_e),ue.set(D,_e))}function Me(D,re,ue){let be=l.get(re).get(D);c[be]!==ue&&(i.bindBufferBase(i.UNIFORM_BUFFER,be,ue),c[be]=ue)}function Pe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),d={},h={},q=null,H={},u={},c={},f=new WeakMap,x=[],_=null,m=!1,g=null,y=null,A=null,M=null,w=null,b=null,p=null,v=new qe(0,0,0),L=0,R=!1,U=null,V=null,O=null,Y=null,ee=null,P.set(0,0,i.canvas.width,i.canvas.height),Z.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:se,disable:xe,bindFramebuffer:Le,getBoundFramebuffer:me,drawBuffers:De,useProgram:Oe,setBlending:it,setMaterial:Et,setFlipSided:Ve,setCullFace:lt,setLineWidth:at,setPolygonOffset:xt,setScissorTest:St,activeTexture:zt,bindTexture:k,unbindTexture:Gt,compressedTexImage2D:ht,compressedTexImage3D:ut,texImage2D:J,texImage3D:fe,pixelStorei:ye,getParameter:le,updateUBOMapping:oe,uniformBlockBinding:Me,texStorage2D:C,texStorage3D:S,texSubImage2D:Se,texSubImage3D:Tt,compressedTexSubImage2D:Ue,compressedTexSubImage3D:ke,scissor:pe,viewport:ae,reset:Pe}}function Qg(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Re,d=new WeakMap,h=new Set,u,f=new WeakMap,x=new Set,_=new FinalizationRegistry(C=>x.delete(C)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,S){return m?new OffscreenCanvas(C,S):Ks("canvas")}function y(C,S,J){let fe=1,le=ke(C);if((le.width>J||le.height>J)&&(fe=J/Math.max(le.width,le.height)),fe<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let ye=Math.floor(fe*le.width),pe=Math.floor(fe*le.height);u===void 0&&(u=g(ye,pe));let ae=S?g(ye,pe):u;return ae.width=ye,ae.height=pe,ae.getContext("2d").drawImage(C,0,0,ye,pe),We("WebGLRenderer: Texture has been resized from ("+le.width+"x"+le.height+") to ("+ye+"x"+pe+")."),ae}else return"data"in C&&We("WebGLRenderer: Image in DataTexture is too big ("+le.width+"x"+le.height+")."),C;return C}function A(C){return C.type===cn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function M(C){i.generateMipmap(C)}function w(C){return C.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?i.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(C,S,J,fe,le,ye=!1){if(C!==null){if(i[C]!==void 0)return i[C];We("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let pe;fe&&(pe=e.get("EXT_texture_norm16"),pe||We("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ae=S;if(S===i.RED&&(J===i.FLOAT&&(ae=i.R32F),J===i.HALF_FLOAT&&(ae=i.R16F),J===i.UNSIGNED_BYTE&&(ae=i.R8),J===i.UNSIGNED_SHORT&&pe&&(ae=pe.R16_EXT),J===i.SHORT&&pe&&(ae=pe.R16_SNORM_EXT)),S===i.RED_INTEGER&&(J===i.UNSIGNED_BYTE&&(ae=i.R8UI),J===i.UNSIGNED_SHORT&&(ae=i.R16UI),J===i.UNSIGNED_INT&&(ae=i.R32UI),J===i.BYTE&&(ae=i.R8I),J===i.SHORT&&(ae=i.R16I),J===i.INT&&(ae=i.R32I)),S===i.RG&&(J===i.FLOAT&&(ae=i.RG32F),J===i.HALF_FLOAT&&(ae=i.RG16F),J===i.UNSIGNED_BYTE&&(ae=i.RG8),J===i.UNSIGNED_SHORT&&pe&&(ae=pe.RG16_EXT),J===i.SHORT&&pe&&(ae=pe.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(J===i.UNSIGNED_BYTE&&(ae=i.RG8UI),J===i.UNSIGNED_SHORT&&(ae=i.RG16UI),J===i.UNSIGNED_INT&&(ae=i.RG32UI),J===i.BYTE&&(ae=i.RG8I),J===i.SHORT&&(ae=i.RG16I),J===i.INT&&(ae=i.RG32I)),S===i.RGB_INTEGER&&(J===i.UNSIGNED_BYTE&&(ae=i.RGB8UI),J===i.UNSIGNED_SHORT&&(ae=i.RGB16UI),J===i.UNSIGNED_INT&&(ae=i.RGB32UI),J===i.BYTE&&(ae=i.RGB8I),J===i.SHORT&&(ae=i.RGB16I),J===i.INT&&(ae=i.RGB32I)),S===i.RGBA_INTEGER&&(J===i.UNSIGNED_BYTE&&(ae=i.RGBA8UI),J===i.UNSIGNED_SHORT&&(ae=i.RGBA16UI),J===i.UNSIGNED_INT&&(ae=i.RGBA32UI),J===i.BYTE&&(ae=i.RGBA8I),J===i.SHORT&&(ae=i.RGBA16I),J===i.INT&&(ae=i.RGBA32I)),S===i.RGB&&(J===i.UNSIGNED_SHORT&&pe&&(ae=pe.RGB16_EXT),J===i.SHORT&&pe&&(ae=pe.RGB16_SNORM_EXT),J===i.UNSIGNED_INT_5_9_9_9_REV&&(ae=i.RGB9_E5),J===i.UNSIGNED_INT_10F_11F_11F_REV&&(ae=i.R11F_G11F_B10F)),S===i.RGBA){let oe=ye?Js:st.getTransfer(le);J===i.FLOAT&&(ae=i.RGBA32F),J===i.HALF_FLOAT&&(ae=i.RGBA16F),J===i.UNSIGNED_BYTE&&(ae=oe===dt?i.SRGB8_ALPHA8:i.RGBA8),J===i.UNSIGNED_SHORT&&pe&&(ae=pe.RGBA16_EXT),J===i.SHORT&&pe&&(ae=pe.RGBA16_SNORM_EXT),J===i.UNSIGNED_SHORT_4_4_4_4&&(ae=i.RGBA4),J===i.UNSIGNED_SHORT_5_5_5_1&&(ae=i.RGB5_A1)}return(ae===i.R16F||ae===i.R32F||ae===i.RG16F||ae===i.RG32F||ae===i.RGBA16F||ae===i.RGBA32F)&&e.get("EXT_color_buffer_float"),ae}function p(C,S){let J;return C?S===null||S===Cn||S===Hi?J=i.DEPTH24_STENCIL8:S===cn?J=i.DEPTH32F_STENCIL8:S===As&&(J=i.DEPTH24_STENCIL8,We("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Cn||S===Hi?J=i.DEPTH_COMPONENT24:S===cn?J=i.DEPTH_COMPONENT32F:S===As&&(J=i.DEPTH_COMPONENT16),J}function v(C,S){return A(C)===!0||C.isFramebufferTexture&&C.minFilter!==At&&C.minFilter!==Kt?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function L(C){let S=new WeakRef(C);n.get(C).__ref=S,x.add(S),_.register(C,S,S)}function R(C){let S=n.get(C).__ref;S!==void 0&&(x.delete(S),_.unregister(S))}function U(C){O(C.target)}function V(C){Y(C.target)}function O(C){C.removeEventListener("dispose",U),R(C),G(C),C.isVideoTexture&&d.delete(C),C.isHTMLTexture&&h.delete(C)}function Y(C){C.removeEventListener("dispose",V),R(C),N(C)}function ee(){for(let C of x){let S=C.deref();S!==void 0&&(S.isRenderTarget===!0?Y(S):O(S))}x.clear(),h.clear()}function G(C){let S=n.get(C);if(S.__webglInit===void 0)return;let J=C.source,fe=f.get(J);if(fe){let le=fe[S.__cacheKey];le.usedTimes--,le.usedTimes===0&&F(C),Object.keys(fe).length===0&&f.delete(J)}n.remove(C)}function F(C){let S=n.get(C);i.deleteTexture(S.__webglTexture);let J=C.source,fe=f.get(J);delete fe[S.__cacheKey],a.memory.textures--}function N(C){let S=n.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();let J=C.depthTexture;if(J&&J.renderTarget===C&&O(J),C.isWebGLCubeRenderTarget)for(let le=0;le<6;le++){if(Array.isArray(S.__webglFramebuffer[le]))for(let ye=0;ye<S.__webglFramebuffer[le].length;ye++)i.deleteFramebuffer(S.__webglFramebuffer[le][ye]);else i.deleteFramebuffer(S.__webglFramebuffer[le]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[le])}else{if(Array.isArray(S.__webglFramebuffer))for(let le=0;le<S.__webglFramebuffer.length;le++)i.deleteFramebuffer(S.__webglFramebuffer[le]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let le=0;le<S.__webglColorRenderbuffer.length;le++)S.__webglColorRenderbuffer[le]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[le]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let fe=C.textures;for(let le=0,ye=fe.length;le<ye;le++){let pe=n.get(fe[le]);pe.__webglTexture&&(i.deleteTexture(pe.__webglTexture),a.memory.textures--),n.remove(fe[le])}n.remove(C)}let I=0;function q(){I=0}function H(){return I}function ie(C){I=C}function he(){let C=I;return C>=s.maxTextures&&We("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+s.maxTextures),I+=1,C}function P(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function Z(C,S){let J=n.get(C);if(C.isVideoTexture&&Tt(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&J.__version!==C.version){let fe=C.image;if(fe===null)We("WebGLRenderer: Texture marked for update but no image data found.");else if(fe.complete===!1)We("WebGLRenderer: Texture marked for update but image is incomplete");else{it(J,C,S);return}}else C.isExternalTexture&&(J.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,J.__webglTexture,i.TEXTURE0+S)}function j(C,S){let J=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&J.__version!==C.version){it(J,C,S);return}else C.isExternalTexture&&(J.__webglTexture=C.sourceTexture?C.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,J.__webglTexture,i.TEXTURE0+S)}function $(C,S){let J=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&J.__version!==C.version){it(J,C,S);return}t.bindTexture(i.TEXTURE_3D,J.__webglTexture,i.TEXTURE0+S)}function se(C,S){let J=n.get(C);if(C.version>0&&J.__version!==C.version){Et(J,C,S);return}t.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture,i.TEXTURE0+S)}let xe={[Ua]:i.REPEAT,[Un]:i.CLAMP_TO_EDGE,[Fa]:i.MIRRORED_REPEAT},Le={[At]:i.NEAREST,[_o]:i.NEAREST_MIPMAP_NEAREST,[fc]:i.NEAREST_MIPMAP_LINEAR,[Kt]:i.LINEAR,[ru]:i.LINEAR_MIPMAP_NEAREST,[Vi]:i.LINEAR_MIPMAP_LINEAR},me={[cu]:i.NEVER,[Sc]:i.ALWAYS,[hu]:i.LESS,[yc]:i.LEQUAL,[uu]:i.EQUAL,[Mc]:i.GEQUAL,[du]:i.GREATER,[fu]:i.NOTEQUAL};function De(C,S){let J=S.magFilter,fe=S.minFilter;if(S.type===cn&&S.format!==Fn&&S.format!==Xn&&e.has("OES_texture_float_linear")===!1&&((J!==At||fe!==At&&fe!==_o)&&gn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),J=At,fe=fe!==At&&fe!==Kt&&S.mipmaps.length>0?_o:At),i.texParameteri(C,i.TEXTURE_WRAP_S,xe[S.wrapS]),i.texParameteri(C,i.TEXTURE_WRAP_T,xe[S.wrapT]),(C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY)&&i.texParameteri(C,i.TEXTURE_WRAP_R,xe[S.wrapR]),i.texParameteri(C,i.TEXTURE_MAG_FILTER,Le[J]),i.texParameteri(C,i.TEXTURE_MIN_FILTER,Le[fe]),S.compareFunction&&(i.texParameteri(C,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(C,i.TEXTURE_COMPARE_FUNC,me[S.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===At||S.minFilter!==fc&&S.minFilter!==Vi||S.type===cn&&e.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let le=e.get("EXT_texture_filter_anisotropic");i.texParameterf(C,le.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function Oe(C,S){let J=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",U),L(S));let fe=S.source,le=f.get(fe);le===void 0&&(le={},f.set(fe,le));let ye=P(S);if(ye!==C.__cacheKey){le[ye]===void 0&&(le[ye]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,J=!0),le[ye].usedTimes++;let pe=le[C.__cacheKey];pe!==void 0&&(le[C.__cacheKey].usedTimes--,pe.usedTimes===0&&F(S)),C.__cacheKey=ye,C.__webglTexture=le[ye].texture}return J}function Ee(C,S,J){return Math.floor(Math.floor(C/J)/S)}function Ke(C,S,J,fe){let ye=C.updateRanges;if(ye.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,J,fe,S.data);else{ye.sort((Pe,D)=>Pe.start-D.start);let pe=0;for(let Pe=1;Pe<ye.length;Pe++){let D=ye[pe],re=ye[Pe],ue=D.start+D.count,_e=Ee(re.start,S.width,4),be=Ee(D.start,S.width,4);re.start<=ue+1&&_e===be&&Ee(re.start+re.count-1,S.width,4)===_e?D.count=Math.max(D.count,re.start+re.count-D.start):(++pe,ye[pe]=re)}ye.length=pe+1;let ae=t.getParameter(i.UNPACK_ROW_LENGTH),oe=t.getParameter(i.UNPACK_SKIP_PIXELS),Me=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let Pe=0,D=ye.length;Pe<D;Pe++){let re=ye[Pe],ue=Math.floor(re.start/4),_e=Math.ceil(re.count/4),be=ue%S.width,we=Math.floor(ue/S.width),Fe=_e,de=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,be),t.pixelStorei(i.UNPACK_SKIP_ROWS,we),t.texSubImage2D(i.TEXTURE_2D,0,be,we,Fe,de,J,fe,S.data)}C.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,ae),t.pixelStorei(i.UNPACK_SKIP_PIXELS,oe),t.pixelStorei(i.UNPACK_SKIP_ROWS,Me)}}function it(C,S,J){let fe=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(fe=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(fe=i.TEXTURE_3D);let le=Oe(C,S),ye=S.source;t.bindTexture(fe,C.__webglTexture,i.TEXTURE0+J);let pe=n.get(ye);if(ye.version!==pe.__version||le===!0){if(t.activeTexture(i.TEXTURE0+J),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let de=st.getPrimaries(st.workingColorSpace),ze=S.colorSpace===ci?null:st.getPrimaries(S.colorSpace),Ne=S.colorSpace===ci||de===ze?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ne)}t.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let oe=y(S.image,!1,s.maxTextureSize);oe=Ue(S,oe);let Me=r.convert(S.format,S.colorSpace),Pe=r.convert(S.type),D=b(S.internalFormat,Me,Pe,S.normalized,S.colorSpace,S.isVideoTexture);De(fe,S);let re,ue=S.mipmaps,_e=S.isVideoTexture!==!0,be=pe.__version===void 0||le===!0,we=ye.dataReady,Fe=v(S,oe);if(S.isDepthTexture)D=p(S.format===Xn,S.type),be&&(_e?t.texStorage2D(i.TEXTURE_2D,1,D,oe.width,oe.height):t.texImage2D(i.TEXTURE_2D,0,D,oe.width,oe.height,0,Me,Pe,null));else if(S.isDataTexture)if(ue.length>0){_e&&be&&t.texStorage2D(i.TEXTURE_2D,Fe,D,ue[0].width,ue[0].height);for(let de=0,ze=ue.length;de<ze;de++)re=ue[de],_e?we&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,re.width,re.height,Me,Pe,re.data):t.texImage2D(i.TEXTURE_2D,de,D,re.width,re.height,0,Me,Pe,re.data);S.generateMipmaps=!1}else _e?(be&&t.texStorage2D(i.TEXTURE_2D,Fe,D,oe.width,oe.height),we&&Ke(S,oe,Me,Pe)):t.texImage2D(i.TEXTURE_2D,0,D,oe.width,oe.height,0,Me,Pe,oe.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){_e&&be&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Fe,D,ue[0].width,ue[0].height,oe.depth);for(let de=0,ze=ue.length;de<ze;de++)if(re=ue[de],S.format!==In)if(Me!==null)if(_e){if(we)if(S.layerUpdates.size>0){let Ne=Pc(re.width,re.height,S.format,S.type);for(let Ae of S.layerUpdates){let Ye=re.data.subarray(Ae*Ne/re.data.BYTES_PER_ELEMENT,(Ae+1)*Ne/re.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,Ae,re.width,re.height,1,Me,Ye)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,re.width,re.height,oe.depth,Me,re.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,de,D,re.width,re.height,oe.depth,0,re.data,0,0);else We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else _e?we&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,de,0,0,0,re.width,re.height,oe.depth,Me,Pe,re.data):t.texImage3D(i.TEXTURE_2D_ARRAY,de,D,re.width,re.height,oe.depth,0,Me,Pe,re.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{_e&&be&&t.texStorage2D(i.TEXTURE_2D,Fe,D,ue[0].width,ue[0].height);for(let de=0,ze=ue.length;de<ze;de++)re=ue[de],S.format!==In?Me!==null?_e?we&&t.compressedTexSubImage2D(i.TEXTURE_2D,de,0,0,re.width,re.height,Me,re.data):t.compressedTexImage2D(i.TEXTURE_2D,de,D,re.width,re.height,0,re.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):_e?we&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,re.width,re.height,Me,Pe,re.data):t.texImage2D(i.TEXTURE_2D,de,D,re.width,re.height,0,Me,Pe,re.data)}else if(S.isDataArrayTexture)if(_e){if(be&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Fe,D,oe.width,oe.height,oe.depth),we)if(S.layerUpdates.size>0){let de=Pc(oe.width,oe.height,S.format,S.type);for(let ze of S.layerUpdates){let Ne=oe.data.subarray(ze*de/oe.data.BYTES_PER_ELEMENT,(ze+1)*de/oe.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,ze,oe.width,oe.height,1,Me,Pe,Ne)}S.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,oe.width,oe.height,oe.depth,Me,Pe,oe.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,D,oe.width,oe.height,oe.depth,0,Me,Pe,oe.data);else if(S.isData3DTexture)_e?(be&&t.texStorage3D(i.TEXTURE_3D,Fe,D,oe.width,oe.height,oe.depth),we&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,oe.width,oe.height,oe.depth,Me,Pe,oe.data)):t.texImage3D(i.TEXTURE_3D,0,D,oe.width,oe.height,oe.depth,0,Me,Pe,oe.data);else if(S.isFramebufferTexture){if(be)if(_e)t.texStorage2D(i.TEXTURE_2D,Fe,D,oe.width,oe.height);else{let de=oe.width,ze=oe.height;for(let Ne=0;Ne<Fe;Ne++)t.texImage2D(i.TEXTURE_2D,Ne,D,de,ze,0,Me,Pe,null),de>>=1,ze>>=1}}else if(S.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let de=i.canvas;if(de.getAttribute("content")!=="drawable"&&de.setAttribute("content","drawable"),oe.hasAttribute("drawable")||oe.setAttribute("drawable",""),oe.parentNode!==de){de.appendChild(oe),h.add(S),de.onpaint=Ye=>{let ct=Ye.changedElements;for(let en of h)ct.includes(en.image)&&(en.needsUpdate=!0)},de.requestPaint();return}let ze;try{ze=de.getElementImageDefaultSize(oe)}catch(Ye){if(Ye.name!=="InvalidStateError")throw Ye;de.requestPaint();return}let Ne=Math.ceil(ze.width),Ae=Math.ceil(ze.height);if(Ne===0||Ae===0)return;(be||C.__width!==Ne||C.__height!==Ae)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ne,Ae,0,i.RGBA,i.UNSIGNED_BYTE,null),C.__width=Ne,C.__height=Ae),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,oe,{width:Ne,height:Ae}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ue.length>0){if(_e&&be){let de=ke(ue[0]);t.texStorage2D(i.TEXTURE_2D,Fe,D,de.width,de.height)}for(let de=0,ze=ue.length;de<ze;de++)re=ue[de],_e?we&&t.texSubImage2D(i.TEXTURE_2D,de,0,0,Me,Pe,re):t.texImage2D(i.TEXTURE_2D,de,D,Me,Pe,re);S.generateMipmaps=!1}else if(_e){if(be){let de=ke(oe);t.texStorage2D(i.TEXTURE_2D,Fe,D,de.width,de.height)}we&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Me,Pe,oe)}else t.texImage2D(i.TEXTURE_2D,0,D,Me,Pe,oe);A(S)&&S.mipmapsAutoUpdate===!0&&M(fe),pe.__version=ye.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Et(C,S,J){if(S.image.length!==6)return;let fe=Oe(C,S),le=S.source;t.bindTexture(i.TEXTURE_CUBE_MAP,C.__webglTexture,i.TEXTURE0+J);let ye=n.get(le);if(le.version!==ye.__version||fe===!0){t.activeTexture(i.TEXTURE0+J);let pe=st.getPrimaries(st.workingColorSpace),ae=S.colorSpace===ci?null:st.getPrimaries(S.colorSpace),oe=S.colorSpace===ci||pe===ae?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,oe);let Me=S.isCompressedTexture||S.image[0].isCompressedTexture,Pe=S.image[0]&&S.image[0].isDataTexture,D=[];for(let Ae=0;Ae<6;Ae++)!Me&&!Pe?D[Ae]=y(S.image[Ae],!0,s.maxCubemapSize):D[Ae]=Pe?S.image[Ae].image:S.image[Ae],D[Ae]=Ue(S,D[Ae]);let re=D[0],ue=r.convert(S.format,S.colorSpace),_e=r.convert(S.type),be=b(S.internalFormat,ue,_e,S.normalized,S.colorSpace),we=S.isVideoTexture!==!0,Fe=ye.__version===void 0||fe===!0,de=le.dataReady,ze=v(S,re);De(i.TEXTURE_CUBE_MAP,S);let Ne;if(S.isDepthTexture){if(be=p(S.format===Xn,S.type),Fe)if(we)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,be,re.width,re.height);else for(let Ae=0;Ae<6;Ae++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,be,re.width,re.height,0,ue,_e,null)}else if(Me){we&&Fe&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,be,re.width,re.height);for(let Ae=0;Ae<6;Ae++){Ne=D[Ae].mipmaps;for(let Ye=0;Ye<Ne.length;Ye++){let ct=Ne[Ye];S.format!==In?ue!==null?we?de&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye,0,0,ct.width,ct.height,ue,ct.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye,be,ct.width,ct.height,0,ct.data):We("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):we?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye,0,0,ct.width,ct.height,ue,_e,ct.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye,be,ct.width,ct.height,0,ue,_e,ct.data)}}}else{if(Ne=S.mipmaps,we&&Fe){Ne.length>0&&ze++;let Ae=ke(D[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ze,be,Ae.width,Ae.height)}for(let Ae=0;Ae<6;Ae++)if(Pe){we?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,D[Ae].width,D[Ae].height,ue,_e,D[Ae].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,be,D[Ae].width,D[Ae].height,0,ue,_e,D[Ae].data);for(let Ye=0;Ye<Ne.length;Ye++){let en=Ne[Ye].image[Ae].image;we?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye+1,0,0,en.width,en.height,ue,_e,en.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye+1,be,en.width,en.height,0,ue,_e,en.data)}}else{we?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,0,0,ue,_e,D[Ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,0,be,ue,_e,D[Ae]);for(let Ye=0;Ye<Ne.length;Ye++){let ct=Ne[Ye];we?de&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye+1,0,0,ue,_e,ct.image[Ae]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ae,Ye+1,be,ue,_e,ct.image[Ae])}}}A(S)&&S.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),ye.__version=le.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Ve(C,S,J,fe,le,ye){let pe=r.convert(J.format,J.colorSpace),ae=r.convert(J.type),oe=b(J.internalFormat,pe,ae,J.normalized,J.colorSpace),Me=n.get(S),Pe=n.get(J);if(Pe.__renderTarget=S,!Me.__hasExternalTextures){let D=Math.max(1,S.width>>ye),re=Math.max(1,S.height>>ye);le===i.TEXTURE_3D||le===i.TEXTURE_2D_ARRAY?t.texImage3D(le,ye,oe,D,re,S.depth,0,pe,ae,null):t.texImage2D(le,ye,oe,D,re,0,pe,ae,null)}t.bindFramebuffer(i.FRAMEBUFFER,C),Se(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,fe,le,Pe.__webglTexture,0,ut(S)):(le===i.TEXTURE_2D||le>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&le<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,fe,le,Pe.__webglTexture,ye),t.bindFramebuffer(i.FRAMEBUFFER,null)}function lt(C,S,J){if(i.bindRenderbuffer(i.RENDERBUFFER,C),S.depthBuffer){let fe=S.depthTexture,le=fe&&fe.isDepthTexture?fe.type:null,ye=p(S.stencilBuffer,le),pe=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Se(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ut(S),ye,S.width,S.height):J?i.renderbufferStorageMultisample(i.RENDERBUFFER,ut(S),ye,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,ye,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,pe,i.RENDERBUFFER,C)}else{let fe=S.textures;for(let le=0;le<fe.length;le++){let ye=fe[le],pe=r.convert(ye.format,ye.colorSpace),ae=r.convert(ye.type),oe=b(ye.internalFormat,pe,ae,ye.normalized,ye.colorSpace);Se(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ut(S),oe,S.width,S.height):J?i.renderbufferStorageMultisample(i.RENDERBUFFER,ut(S),oe,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,oe,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function at(C,S,J){let fe=S.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let le=n.get(S.depthTexture);le.__renderTarget=S;let ye=fe?S.depthTexture.image[0]:S.depthTexture.image;(!le.__webglTexture||ye.width!==S.width||ye.height!==S.height)&&(ye.width=S.width,ye.height=S.height,S.depthTexture.needsUpdate=!0),fe?se(S.depthTexture,0):Z(S.depthTexture,0);let pe=le.__webglTexture,ae=ut(S),oe=fe?i.TEXTURE_CUBE_MAP_POSITIVE_X+J:i.TEXTURE_2D,Me=S.depthTexture.format===Xn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===Fn)Se(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Me,oe,pe,0,ae):i.framebufferTexture2D(i.FRAMEBUFFER,Me,oe,pe,0);else if(S.depthTexture.format===Xn)Se(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Me,oe,pe,0,ae):i.framebufferTexture2D(i.FRAMEBUFFER,Me,oe,pe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function xt(C){let S=n.get(C),J=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let fe=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),fe){let le=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,fe.removeEventListener("dispose",le)};fe.addEventListener("dispose",le),S.__depthDisposeCallback=le}S.__boundDepthTexture=fe}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(J)for(let fe=0;fe<6;fe++)at(S.__webglFramebuffer[fe],C,fe);else C.texture.mipmaps.length>0?at(S.__webglFramebuffer[0],C,0):at(S.__webglFramebuffer,C,0);else if(J){S.__webglDepthbuffer=[];for(let fe=0;fe<6;fe++)if(t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[fe]),S.__webglDepthbuffer[fe]===void 0)S.__webglDepthbuffer[fe]=i.createRenderbuffer(),lt(S.__webglDepthbuffer[fe],C,!1);else{let le=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=S.__webglDepthbuffer[fe];i.bindRenderbuffer(i.RENDERBUFFER,ye),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,ye)}}else if(C.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),lt(S.__webglDepthbuffer,C,!1);else{let le=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ye=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ye),i.framebufferRenderbuffer(i.FRAMEBUFFER,le,i.RENDERBUFFER,ye)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function St(C,S,J){let fe=n.get(C);S!==void 0&&Ve(fe.__webglFramebuffer,C,C.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),J!==void 0&&xt(C)}function zt(C){let S=C.texture,J=n.get(C),fe=n.get(S);C.addEventListener("dispose",V),L(C);let le=C.textures,ye=C.isWebGLCubeRenderTarget===!0,pe=le.length>1;if(pe||(fe.__webglTexture===void 0&&(fe.__webglTexture=i.createTexture()),fe.__version=S.version,a.memory.textures++),ye){J.__webglFramebuffer=[];for(let ae=0;ae<6;ae++)if(S.mipmaps.length>0){J.__webglFramebuffer[ae]=[];for(let oe=0;oe<S.mipmaps.length;oe++)J.__webglFramebuffer[ae][oe]=i.createFramebuffer()}else J.__webglFramebuffer[ae]=i.createFramebuffer()}else{if(S.mipmaps.length>0){J.__webglFramebuffer=[];for(let ae=0;ae<S.mipmaps.length;ae++)J.__webglFramebuffer[ae]=i.createFramebuffer()}else J.__webglFramebuffer=i.createFramebuffer();if(pe)for(let ae=0,oe=le.length;ae<oe;ae++){let Me=n.get(le[ae]);Me.__webglTexture===void 0&&(Me.__webglTexture=i.createTexture(),a.memory.textures++)}if(C.samples>0&&Se(C)===!1){J.__webglMultisampledFramebuffer=i.createFramebuffer(),J.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,J.__webglMultisampledFramebuffer);for(let ae=0;ae<le.length;ae++){let oe=le[ae];J.__webglColorRenderbuffer[ae]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,J.__webglColorRenderbuffer[ae]);let Me=r.convert(oe.format,oe.colorSpace),Pe=r.convert(oe.type),D=b(oe.internalFormat,Me,Pe,oe.normalized,oe.colorSpace,C.isXRRenderTarget===!0),re=ut(C);i.renderbufferStorageMultisample(i.RENDERBUFFER,re,D,C.width,C.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ae,i.RENDERBUFFER,J.__webglColorRenderbuffer[ae])}i.bindRenderbuffer(i.RENDERBUFFER,null),C.depthBuffer&&(J.__webglDepthRenderbuffer=i.createRenderbuffer(),lt(J.__webglDepthRenderbuffer,C,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ye){t.bindTexture(i.TEXTURE_CUBE_MAP,fe.__webglTexture),De(i.TEXTURE_CUBE_MAP,S);for(let ae=0;ae<6;ae++)if(S.mipmaps.length>0)for(let oe=0;oe<S.mipmaps.length;oe++)Ve(J.__webglFramebuffer[ae][oe],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,oe);else Ve(J.__webglFramebuffer[ae],C,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0);A(S)?M(i.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}else if(pe){for(let ae=0,oe=le.length;ae<oe;ae++){let Me=le[ae],Pe=n.get(Me),D=i.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(D=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(D,Pe.__webglTexture),De(D,Me),Ve(J.__webglFramebuffer,C,Me,i.COLOR_ATTACHMENT0+ae,D,0),A(Me)&&M(D)}t.unbindTexture()}else{let ae=i.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ae=C.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(ae,fe.__webglTexture),De(ae,S),S.mipmaps.length>0)for(let oe=0;oe<S.mipmaps.length;oe++)Ve(J.__webglFramebuffer[oe],C,S,i.COLOR_ATTACHMENT0,ae,oe);else Ve(J.__webglFramebuffer,C,S,i.COLOR_ATTACHMENT0,ae,0);A(S)?M(ae):S.mipmaps.length>0&&i.texParameteri(ae,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),t.unbindTexture()}C.depthBuffer&&xt(C)}function k(C){let S=C.textures;for(let J=0,fe=S.length;J<fe;J++){let le=S[J];if(A(le)&&le.mipmapsAutoUpdate===!0){let ye=w(C),pe=n.get(le).__webglTexture;t.bindTexture(ye,pe),M(ye),t.unbindTexture()}}}let Gt=[];function ht(C){if(C.samples>0){if(Se(C)===!1){let S=C.textures,J=C.width,fe=C.height,le=i.COLOR_BUFFER_BIT,ye=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,pe=n.get(C),ae=S.length>1;if(ae)for(let Me=0;Me<S.length;Me++)t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let Me=0;Me<S.length;Me++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(le|=i.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(le|=i.STENCIL_BUFFER_BIT)),ae){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,pe.__webglColorRenderbuffer[Me]);let Pe=n.get(S[Me]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Pe,0)}i.blitFramebuffer(0,0,J,fe,0,0,J,fe,le,i.NEAREST),c===!0&&(Gt.length=0,Gt.push(i.COLOR_ATTACHMENT0+Me),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Gt.push(ye),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Gt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ae)for(let Me=0;Me<S.length;Me++){t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.RENDERBUFFER,pe.__webglColorRenderbuffer[Me]);let Pe=n.get(S[Me]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,pe.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Me,i.TEXTURE_2D,Pe,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&c){let S=C.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function ut(C){return Math.min(s.maxSamples,C.samples)}function Se(C){let S=n.get(C);return C.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Tt(C){let S=a.render.frame;d.get(C)!==S&&(d.set(C,S),C.update())}function Ue(C,S){let J=C.colorSpace,fe=C.format,le=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||J!==ii&&J!==ci&&(st.getTransfer(J)===dt?(fe!==In||le!==nn)&&We("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ge("WebGLTextures: Unsupported texture color space:",J)),S}function ke(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=he,this.resetTextureUnits=q,this.getTextureUnits=H,this.setTextureUnits=ie,this.setTexture2D=Z,this.setTexture2DArray=j,this.setTexture3D=$,this.setTextureCube=se,this.rebindTextures=St,this.setupRenderTarget=zt,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=ht,this.setupDepthRenderbuffer=xt,this.setupFrameBufferTexture=Ve,this.useMultisampledRTT=Se,this.dispose=ee}function jg(i,e){function t(n,s=ci){let r,a=st.getTransfer(s);if(n===nn)return i.UNSIGNED_BYTE;if(n===yo)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Mo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===gc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===xc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===pc)return i.BYTE;if(n===mc)return i.SHORT;if(n===As)return i.UNSIGNED_SHORT;if(n===vo)return i.INT;if(n===Cn)return i.UNSIGNED_INT;if(n===cn)return i.FLOAT;if(n===Pn)return i.HALF_FLOAT;if(n===_c)return i.ALPHA;if(n===vc)return i.RGB;if(n===In)return i.RGBA;if(n===Fn)return i.DEPTH_COMPONENT;if(n===Xn)return i.DEPTH_STENCIL;if(n===So)return i.RED;if(n===bo)return i.RED_INTEGER;if(n===Ai)return i.RG;if(n===To)return i.RG_INTEGER;if(n===wo)return i.RGBA_INTEGER;if(n===Pr||n===Ir||n===Lr||n===Dr)if(a===dt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Pr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ir)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Lr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Pr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ir)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Lr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Dr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ao||n===Eo||n===Ro||n===Co)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ao)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Eo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ro)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Co)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Po||n===Io||n===Lo||n===Do||n===No||n===Nr||n===Uo)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Po||n===Io)return a===dt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Lo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Do)return r.COMPRESSED_R11_EAC;if(n===No)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Nr)return r.COMPRESSED_RG11_EAC;if(n===Uo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Fo||n===Oo||n===Bo||n===ko||n===zo||n===Go||n===Vo||n===Ho||n===Wo||n===Xo||n===qo||n===Yo||n===Zo||n===$o)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Fo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Oo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Bo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ko)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===zo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Go)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ho)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Wo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Xo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===qo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Yo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Zo)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$o)return a===dt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Jo||n===Ko||n===Qo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Jo)return a===dt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ko)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Qo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===jo||n===el||n===Ur||n===tl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===jo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===el)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ur)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Hi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var ex=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,tx=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Xc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new ur(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Dt({vertexShader:ex,fragmentShader:tx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new pt(new Yt(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},qc=class extends On{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,d=null,h=null,u=null,f=null,x=null,_=typeof XRWebGLBinding<"u",m=new Xc,g={},y=t.getContextAttributes(),A=null,M=null,w=[],b=[],p=new Re,v=null,L=null,R=new qt;R.viewport=new yt;let U=new qt;U.viewport=new yt;let V=[R,U],O=new fo,Y=null,ee=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(P){let Z=w[P];return Z===void 0&&(Z=new vs,w[P]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(P){let Z=w[P];return Z===void 0&&(Z=new vs,w[P]=Z),Z.getGripSpace()},this.getHand=function(P){let Z=w[P];return Z===void 0&&(Z=new vs,w[P]=Z),Z.getHandSpace()};function G(P){let Z=b.indexOf(P.inputSource);if(Z===-1)return;let j=w[Z];j!==void 0&&(j.update(P.inputSource,P.frame,l||a),j.dispatchEvent({type:P.type,data:P.inputSource}))}function F(){s.removeEventListener("select",G),s.removeEventListener("selectstart",G),s.removeEventListener("selectend",G),s.removeEventListener("squeeze",G),s.removeEventListener("squeezestart",G),s.removeEventListener("squeezeend",G),s.removeEventListener("end",F),s.removeEventListener("inputsourceschange",N);for(let P=0;P<w.length;P++){let Z=b[P];Z!==null&&(b[P]=null,w[P].disconnect(Z))}Y=null,ee=null,m.reset();for(let P in g)delete g[P];if(e.setRenderTarget(A),f=null,u=null,h=null,s=null,M=null,he.stop(),n.isPresenting=!1,e.setPixelRatio(v),e.setSize(p.width,p.height,!1),L!==null){let P=L.camera;P.fov=L.fov,P.zoom=L.zoom,P.updateProjectionMatrix(),L=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(P){r=P,n.isPresenting===!0&&We("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(P){o=P,n.isPresenting===!0&&We("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(P){l=P},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return h===null&&_&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(P){if(s=P,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",G),s.addEventListener("selectstart",G),s.addEventListener("selectend",G),s.addEventListener("squeeze",G),s.addEventListener("squeezestart",G),s.addEventListener("squeezeend",G),s.addEventListener("end",F),s.addEventListener("inputsourceschange",N),y.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(p),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let j=null,$=null,se=null;y.depth&&(se=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,j=y.stencil?Xn:Fn,$=y.stencil?Hi:Cn);let xe={colorFormat:t.RGBA8,depthFormat:se,scaleFactor:r};h=this.getBinding(),u=h.createProjectionLayer(xe),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),M=new jt(u.textureWidth,u.textureHeight,{format:In,type:nn,depthTexture:new ai(u.textureWidth,u.textureHeight,$,void 0,void 0,void 0,void 0,void 0,void 0,j),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let j={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,j),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new jt(f.framebufferWidth,f.framebufferHeight,{format:In,type:nn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),he.setContext(s),he.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function N(P){for(let Z=0;Z<P.removed.length;Z++){let j=P.removed[Z],$=b.indexOf(j);$>=0&&(b[$]=null,w[$].disconnect(j))}for(let Z=0;Z<P.added.length;Z++){let j=P.added[Z],$=b.indexOf(j);if($===-1){for(let xe=0;xe<w.length;xe++)if(xe>=b.length){b.push(j),$=xe;break}else if(b[xe]===null){b[xe]=j,$=xe;break}if($===-1)break}let se=w[$];se&&se.connect(j)}}function I(P,Z){Z===null?P.matrixWorld.copy(P.matrix):P.matrixWorld.multiplyMatrices(Z.matrixWorld,P.matrix),P.matrixWorldInverse.copy(P.matrixWorld).invert()}this.updateCamera=function(P){if(s===null)return;let Z=P.near,j=P.far;m.texture!==null&&(m.depthNear>0&&(Z=m.depthNear),m.depthFar>0&&(j=m.depthFar)),O.near=U.near=R.near=Z,O.far=U.far=R.far=j,(Y!==O.near||ee!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),Y=O.near,ee=O.far),O.layers.mask=P.layers.mask|6,R.layers.mask=O.layers.mask&-5,U.layers.mask=O.layers.mask&-3;let $=P.parent,se=O.cameras;I(O,$);for(let xe=0;xe<se.length;xe++)I(se[xe],$);O.projectionMatrix.copy(R.projectionMatrix),O.projectionMatrixInverse.copy(R.projectionMatrixInverse),L===null&&P.isPerspectiveCamera&&(L={camera:P,fov:P.fov,zoom:P.zoom}),q(P,O,$)};function q(P,Z,j){j===null?P.matrix.copy(Z.matrixWorld):(P.matrix.copy(j.matrixWorld),P.matrix.invert(),P.matrix.multiply(Z.matrixWorld)),P.matrix.decompose(P.position,P.quaternion,P.scale),P.updateMatrixWorld(!0),P.projectionMatrix.copy(Z.projectionMatrix),P.projectionMatrixInverse.copy(Z.projectionMatrixInverse),P.isPerspectiveCamera&&(P.fov=Ba*2*Math.atan(1/P.projectionMatrix.elements[5]),P.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(P){c=P,u!==null&&(u.fixedFoveation=P),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=P)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(O)},this.getCameraTexture=function(P){return g[P]};let H=null;function ie(P,Z){if(d=Z.getViewerPose(l||a),x=Z,d!==null){let j=d.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let $=!1;j.length!==O.cameras.length&&(O.cameras.length=0,$=!0);for(let me=0;me<j.length;me++){let De=j[me],Oe=null;if(f!==null)Oe=f.getViewport(De);else{let Ke=h.getViewSubImage(u,De);Oe=Ke.viewport,me===0&&(e.setRenderTargetTextures(M,Ke.colorTexture,Ke.depthStencilTexture),e.setRenderTarget(M))}let Ee=V[me];Ee===void 0&&(Ee=new qt,Ee.layers.enable(me),Ee.viewport=new yt,V[me]=Ee),Ee.matrix.fromArray(De.transform.matrix),Ee.matrix.decompose(Ee.position,Ee.quaternion,Ee.scale),Ee.projectionMatrix.fromArray(De.projectionMatrix),Ee.projectionMatrixInverse.copy(Ee.projectionMatrix).invert(),Ee.viewport.set(Oe.x,Oe.y,Oe.width,Oe.height),me===0&&(O.matrix.copy(Ee.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),$===!0&&O.cameras.push(Ee)}let se=s.enabledFeatures;if(se&&se.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){h=n.getBinding();let me=h.getDepthInformation(j[0]);me&&me.isValid&&me.texture&&m.init(me,s.renderState)}if(se&&se.includes("camera-access")&&_){e.state.unbindTexture(),h=n.getBinding();for(let me=0;me<j.length;me++){let De=j[me].camera;if(De){let Oe=g[De];Oe||(Oe=new ur,g[De]=Oe);let Ee=h.getCameraImage(De);Oe.sourceTexture=Ee}}}}for(let j=0;j<w.length;j++){let $=b[j],se=w[j];$!==null&&se!==void 0&&se.update($,Z,l||a)}H&&H(P,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),x=null}let he=new qu;he.setAnimationLoop(ie),this.setAnimationLoop=function(P){H=P},this.dispose=function(){}}},nx=new ft,nd=new Je;nd.set(-1,0,0,0,1,0,0,0,1);function ix(i,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Ec(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,y,A,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),d(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&f(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),x(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?c(m,g,y,A):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Vt&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Vt&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=e.get(g),A=y.envMap,M=y.envMapRotation;A&&(m.envMap.value=A,m.envMapRotation.value.setFromMatrix4(nx.makeRotationFromEuler(M)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(nd),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,y,A){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=A*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function d(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Vt&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function x(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let y=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function sx(i,e,t,n){let s={},r={};function a(y,A){let M=A.program;n.uniformBlockBinding(y,M,s[y.id])}function o(y,A){let M=s[y.id];M===void 0&&(x(y),M=c(y),s[y.id]=M,y.addEventListener("dispose",m));let w=A.program;n.updateUBOMapping(y,w);let b=e.render.frame;r[y.id]!==b&&(l(y),r[y.id]=b)}function c(y){let A=i.createBuffer(),M=y.__size,w=y.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,M,w),i.bindBuffer(i.UNIFORM_BUFFER,null),A}function l(y){let A=s[y.id],M=y.uniforms,w=y.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let b=0,p=M.length;b<p;b++){let v=M[b];if(Array.isArray(v))for(let L=0,R=v.length;L<R;L++)d(v[L],b,L,w);else d(v,b,0,w)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(y,A,M,w){if(u(y,A,M,w)===!0){let b=y.__offset,p=y.value;if(Array.isArray(p)){let v=0;for(let L=0;L<p.length;L++){let R=p[L],U=_(R,!0);h(R,y.__data,v),v+=U.storage/Float32Array.BYTES_PER_ELEMENT}}else h(p,y.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,y.__data)}}function h(y,A,M){typeof y=="number"||typeof y=="boolean"?A[M]=y:y.isMatrix3?(A[M]=y.elements[0],A[M+1]=y.elements[1],A[M+2]=y.elements[2],A[M+3]=0,A[M+4]=y.elements[3],A[M+5]=y.elements[4],A[M+6]=y.elements[5],A[M+7]=0,A[M+8]=y.elements[6],A[M+9]=y.elements[7],A[M+10]=y.elements[8],A[M+11]=0):ArrayBuffer.isView(y)?A.set(y.subarray(0,A.length-M),M):y.toArray(A,M)}function u(y,A,M,w){let b=y.value,p=A+"_"+M;if(Array.isArray(b)){w[p]===void 0&&(w[p]=[]);let v=w[p],L=!1;for(let R=0;R<b.length;R++)f(b[R],v,R)===!0&&(L=!0);return L}return f(b,w,p)}function f(y,A,M){if(A[M]===void 0)return typeof y=="number"||typeof y=="boolean"?A[M]=y:ArrayBuffer.isView(y)?A[M]=y.slice():A[M]=y.clone(),!0;{let w=A[M];if(typeof y=="number"||typeof y=="boolean"){if(w!==y)return A[M]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(w.equals(y)===!1)return w.copy(y),!0}}return!1}function x(y){let A=y.uniforms,M=0,w=16;for(let p=0,v=A.length;p<v;p++){let L=Array.isArray(A[p])?A[p]:[A[p]];for(let R=0,U=L.length;R<U;R++){let V=L[R],O=Array.isArray(V.value)?V.value:[V.value],Y=Array.isArray(A[p])||Array.isArray(V.value),ee=M;for(let F=0,N=O.length;F<N;F++){let I=O[F],q=_(I,Y),H=M%w,ie=H%q.boundary,he=H+ie;M+=ie,he!==0&&w-he<q.storage&&(M+=w-he),F===0&&(ee=M),M+=q.storage}let G=V.type==="int"?Int32Array:V.type==="uint"?Uint32Array:Float32Array;V.__data=new G((M-ee)/Float32Array.BYTES_PER_ELEMENT),V.__offset=ee}}let b=M%w;return b>0&&(M+=w-b),y.__size=M,y.__cache={},this}function _(y,A){let M={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(M.boundary=4,M.storage=4):y.isVector2?(M.boundary=8,M.storage=8):y.isVector3||y.isColor?(M.boundary=16,M.storage=12):y.isVector4?(M.boundary=16,M.storage=16):y.isMatrix3?(M.boundary=16,M.storage=48):y.isMatrix4?(M.boundary=16,M.storage=64):y.isTexture?We("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(M.boundary=16,M.storage=y.byteLength):We("WebGLRenderer: Unsupported uniform value type.",y),A===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(y){let A=y.target;A.removeEventListener("dispose",m),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function g(){for(let y in s)i.deleteBuffer(s[y]);s={},r={}}return{bind:a,update:o,dispose:g}}var rx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),qn=null;function ax(){return qn===null&&(qn=new rr(rx,16,16,Ai,Pn),qn.name="DFG_LUT",qn.minFilter=Kt,qn.magFilter=Kt,qn.wrapS=Un,qn.wrapT=Un,qn.generateMipmaps=!1,qn.needsUpdate=!0),qn}var ll=class{constructor(e={}){let{canvas:t=pu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1,outputBufferType:f=nn}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=a;let _=f,m=new Set([wo,To,bo]),g=new Set([nn,Cn,As,Hi,yo,Mo]),y=new Uint32Array(4),A=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,b=null,p=[],v=[],L=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Wn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,U=!1,V=null,O=null,Y=null,ee=null;this._outputColorSpace=Jt;let G=0,F=0,N=null,I=-1,q=null,H=new yt,ie=new yt,he=null,P=new qe(0),Z=0,j=t.width,$=t.height,se=1,xe=null,Le=null,me=new yt(0,0,j,$),De=new yt(0,0,j,$),Oe=!1,Ee=new vi,Ke=new Ha,it=!1,Et=!1,Ve=new ft,lt=new B,at=new yt,xt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},St=!1;function zt(){return N===null?se:1}let k=n;function Gt(T,z){return t.getContext(T,z)}let ht,ut,Se,Tt,Ue,ke,C,S,J,fe,le,ye,pe,ae,oe,Me,Pe,D,re,ue,_e,be,we;try{let T={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${mo}`),t.addEventListener("webglcontextlost",ze,!1),t.addEventListener("webglcontextrestored",Ne,!1),t.addEventListener("webglcontextcreationerror",Ae,!1),k===null){let z="webgl2";if(k=Gt(z,T),k===null)throw Gt(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Fe()}catch(T){throw t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",Ne,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),Ge("WebGLRenderer: "+T.message),T}function Fe(){ht=new x0(k),ht.init(),_e=new jg(k,ht),ut=new a0(k,ht,e,_e),Se=new Kg(k,ht),ut.reversedDepthBuffer&&u&&Se.buffers.depth.setReversed(!0),O=k.createFramebuffer(),Y=k.createFramebuffer(),ee=k.createFramebuffer(),Tt=new y0(k),Ue=new Og,ke=new Qg(k,ht,Se,Ue,ut,_e,Tt),C=new g0(R),S=new vf(k),be=new s0(k,S),J=new _0(k,S,Tt,be),fe=new S0(k,J,S,be,Tt),D=new M0(k,ut,ke),oe=new o0(Ue),le=new Fg(R,C,ht,ut,be,oe),ye=new ix(R,Ue),pe=new kg,ae=new Xg(ht),Pe=new i0(R,C,Se,fe,x,c),Me=new Jg(R,fe,ut),we=new sx(k,Tt,ut,Se),re=new r0(k,ht,Tt),ue=new v0(k,ht,Tt),Tt.programs=le.programs,R.capabilities=ut,R.extensions=ht,R.properties=Ue,R.renderLists=pe,R.shadowMap=Me,R.state=Se,R.info=Tt}_!==nn&&(L=new T0(_,t.width,t.height,o,s,r));let de=new qc(R,k);this.xr=de,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let T=ht.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=ht.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return se},this.setPixelRatio=function(T){T===void 0||T===se||(se=T,this.setSize(j,$,!1))},this.getSize=function(T){return T.set(j,$)},this.setSize=function(T,z,ne=!0){if(de.isPresenting){We("WebGLRenderer: Can't change size while VR device is presenting.");return}j=T,$=z,t.width=Math.floor(T*se),t.height=Math.floor(z*se),ne===!0&&(t.style.width=T+"px",t.style.height=z+"px"),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,T,z)},this.getDrawingBufferSize=function(T){return T.set(j*se,$*se).floor()},this.setDrawingBufferSize=function(T,z,ne){j=T,$=z,se=ne,t.width=Math.floor(T*ne),t.height=Math.floor(z*ne),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,T,z)},this.setEffects=function(T){if(_===nn){Ge("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let z=0;z<T.length;z++)if(T[z].isOutputPass===!0){We("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(H)},this.getViewport=function(T){return T.copy(me)},this.setViewport=function(T,z,ne,K){T.isVector4?me.set(T.x,T.y,T.z,T.w):me.set(T,z,ne,K),Se.viewport(H.copy(me).multiplyScalar(zt()).round())},this.getScissor=function(T){return T.copy(De)},this.setScissor=function(T,z,ne,K){T.isVector4?De.set(T.x,T.y,T.z,T.w):De.set(T,z,ne,K),Se.scissor(ie.copy(De).multiplyScalar(zt()).round())},this.getScissorTest=function(){return Oe},this.setScissorTest=function(T){Se.setScissorTest(Oe=T)},this.setOpaqueSort=function(T){xe=T},this.setTransparentSort=function(T){Le=T},this.getClearColor=function(T){return T.copy(Pe.getClearColor())},this.setClearColor=function(){Pe.setClearColor(...arguments)},this.getClearAlpha=function(){return Pe.getClearAlpha()},this.setClearAlpha=function(){Pe.setClearAlpha(...arguments)},this.clear=function(T=!0,z=!0,ne=!0){let K=0;if(T){let Q=!1;if(N!==null){let E=N.texture.format;Q=m.has(E)}if(Q){let E=N.texture.type,X=g.has(E),W=Pe.getClearColor(),ce=Pe.getClearAlpha(),ve=W.r,ge=W.g,He=W.b;X?(y[0]=ve,y[1]=ge,y[2]=He,y[3]=ce,k.clearBufferuiv(k.COLOR,0,y)):(A[0]=ve,A[1]=ge,A[2]=He,A[3]=ce,k.clearBufferiv(k.COLOR,0,A))}else K|=k.COLOR_BUFFER_BIT}z&&(K|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ne&&(K|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),K!==0&&k.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),V=T},this.dispose=function(){t.removeEventListener("webglcontextlost",ze,!1),t.removeEventListener("webglcontextrestored",Ne,!1),t.removeEventListener("webglcontextcreationerror",Ae,!1),L!==null&&L.dispose(),Pe.dispose(),pe.dispose(),ae.dispose(),ke.dispose(),Ue.dispose(),C.dispose(),fe.dispose(),J.dispose(),be.dispose(),we.dispose(),le.dispose(),de.dispose(),de.removeEventListener("sessionstart",Ci),de.removeEventListener("sessionend",di),$n.stop()};function ze(T){T.preventDefault(),Qs("WebGLRenderer: Context Lost."),U=!0}function Ne(){Qs("WebGLRenderer: Context Restored."),U=!1;let T=Tt.autoReset,z=Me.enabled,ne=Me.autoUpdate,K=Me.needsUpdate,Q=Me.type;Fe(),Tt.autoReset=T,Me.enabled=z,Me.autoUpdate=ne,Me.needsUpdate=K,Me.type=Q}function Ae(T){Ge("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ye(T){let z=T.target;z.removeEventListener("dispose",Ye),ct(z)}function ct(T){en(T),Ue.remove(T)}function en(T){let z=Ue.get(T).programs;z!==void 0&&(z.forEach(function(ne){le.releaseProgram(ne)}),(T.isShaderMaterial||T.isNodeMaterial)&&le.releaseShaderCache(T))}this.renderBufferDirect=function(T,z,ne,K,Q,E){z===null&&(z=xt);let X=Q.isMesh&&Q.matrixWorld.determinantAffine()<0,W=ml(T,z,ne,K,Q);Se.setMaterial(K,X);let ce=ne.index,ve=1;if(K.wireframe===!0){if(ce=J.getWireframeAttribute(ne),ce===void 0)return;ve=2}let ge=ne.drawRange,He=ne.attributes.position,Te=ge.start*ve,Ze=(ge.start+ge.count)*ve;E!==null&&(Te=Math.max(Te,E.start*ve),Ze=Math.min(Ze,(E.start+E.count)*ve)),ce!==null?(Te=Math.max(Te,0),Ze=Math.min(Ze,ce.count)):He!=null&&(Te=Math.max(Te,0),Ze=Math.min(Ze,He.count));let $e=Ze-Te;if($e<0||$e===1/0)return;be.setup(Q,K,W,ne,ce);let Xe,Be=re;if(ce!==null&&(Xe=S.get(ce),Be=ue,Be.setIndex(Xe)),Q.isMesh)K.wireframe===!0?(Se.setLineWidth(K.wireframeLinewidth*zt()),Be.setMode(k.LINES)):Be.setMode(k.TRIANGLES);else if(Q.isLine){let ot=K.linewidth;ot===void 0&&(ot=1),Se.setLineWidth(ot*zt()),Q.isLineSegments?Be.setMode(k.LINES):Q.isLineLoop?Be.setMode(k.LINE_LOOP):Be.setMode(k.LINE_STRIP)}else Q.isPoints?Be.setMode(k.POINTS):Q.isSprite&&Be.setMode(k.TRIANGLES);if(Q.isBatchedMesh)if(ht.get("WEBGL_multi_draw"))Be.renderMultiDraw(Q._multiDrawStarts,Q._multiDrawCounts,Q._multiDrawCount);else{let ot=Q._multiDrawStarts,Ie=Q._multiDrawCounts,Ot=Q._multiDrawCount,rt=ce?S.get(ce).bytesPerElement:1,un=Ue.get(K).currentProgram.getUniforms();for(let Bt=0;Bt<Ot;Bt++)un.setValue(k,"_gl_DrawID",Bt),Be.render(ot[Bt]/rt,Ie[Bt])}else if(Q.isInstancedMesh)Be.renderInstances(Te,$e,Q.count);else if(ne.isInstancedBufferGeometry){let ot=ne._maxInstanceCount!==void 0?ne._maxInstanceCount:1/0,Ie=Math.min(ne.instanceCount,ot);Be.renderInstances(Te,$e,Ie)}else Be.render(Te,$e)};function Zi(T,z,ne,K){V!==null&&T.isNodeMaterial&&V.setObject(K,T),it===!0&&oe.setState(T,ne,!1),T.transparent===!0&&T.side===xn&&T.forceSinglePass===!1?(T.side=Vt,T.needsUpdate=!0,Jn(T,z,K),T.side=Ti,T.needsUpdate=!0,Jn(T,z,K),T.side=xn):Jn(T,z,K)}this.compile=function(T,z,ne=null){ne===null&&(ne=T),V!==null&&V.renderStart(T,z,ne),b=ae.get(ne),b.init(z),v.push(b),ne.traverseVisible(function(Q){Q.isLight&&Q.layers.test(z.layers)&&(b.pushLight(Q),Q.castShadow&&b.pushShadow(Q))}),T!==ne&&T.traverseVisible(function(Q){Q.isLight&&Q.layers.test(z.layers)&&(b.pushLight(Q),Q.castShadow&&b.pushShadow(Q))}),b.setupLights(),V!==null&&V.updateLights(b.state.lightsArray),Et=this.localClippingEnabled,it=oe.init(this.clippingPlanes,Et),it===!0&&oe.setGlobalState(this.clippingPlanes,z),V!==null&&Me.render(b.state.shadowsArray,ne,z);let K=new Set;return T.traverse(function(Q){if(!(Q.isMesh||Q.isPoints||Q.isLine||Q.isSprite))return;let E=Q.material;if(E)if(Array.isArray(E))for(let X=0;X<E.length;X++){let W=E[X];Zi(W,ne,z,Q),K.add(W)}else Zi(E,ne,z,Q),K.add(E)}),b=v.pop(),V!==null&&V.renderEnd(),K},this.compileAsync=function(T,z,ne=null){let K=this.compile(T,z,ne);return new Promise(Q=>{function E(){if(K.forEach(function(X){let ce=Ue.get(X).currentProgram;(ce===void 0||ce.isReady())&&K.delete(X)}),K.size===0){Q(T);return}setTimeout(E,10)}ht.get("KHR_parallel_shader_compile")!==null?E():setTimeout(E,10)})};let Us=null;function pl(T){Us&&Us(T)}function Ci(){$n.stop()}function di(){$n.start()}let $n=new qu;$n.setAnimationLoop(pl),typeof self<"u"&&$n.setContext(self),this.setAnimationLoop=function(T){Us=T,de.setAnimationLoop(T),T===null?$n.stop():$n.start()},de.addEventListener("sessionstart",Ci),de.addEventListener("sessionend",di),this.render=function(T,z){if(z!==void 0&&z.isCamera!==!0){Ge("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(U===!0)return;V!==null&&V.renderStart(T,z);let ne=de.enabled===!0&&de.isPresenting===!0,K=L!==null&&(N===null||ne)&&L.begin(R,N);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),de.enabled===!0&&de.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(de.cameraAutoUpdate===!0&&de.updateCamera(z),z=de.getCamera()),T.isScene===!0&&T.onBeforeRender(R,T,z,N),b=ae.get(T,v.length),b.init(z),b.state.textureUnits=ke.getTextureUnits(),v.push(b),Ve.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?Ke.setFromArrayCamera(z):Ee.setFromProjectionMatrix(Ve,mn,z.reversedDepth),Et=this.localClippingEnabled,it=oe.init(this.clippingPlanes,Et),w=pe.get(T,p.length),w.init(),p.push(w),this.info.render.frame++,de.enabled===!0&&de.isPresenting===!0){let X=R.xr.getDepthSensingMesh();X!==null&&wt(X,z,-1/0,R.sortObjects)}wt(T,z,0,R.sortObjects),w.finish(),V!==null&&V.updateLights(b.state.lightsArray),R.sortObjects===!0&&w.sort(xe,Le),St=de.enabled===!1||de.isPresenting===!1||de.hasDepthSensing()===!1,St&&Pe.addToRenderList(w,T),this.info.autoReset===!0&&this.info.reset(),it===!0&&oe.beginShadows();let Q=b.state.shadowsArray;if(Me.render(Q,T,z),it===!0&&oe.endShadows(),(K&&L.hasRenderPass())===!1){let X=w.opaque,W=w.transmissive;if(b.setupLights(),z.isArrayCamera){let ce=z.cameras;if(W.length>0)for(let ve=0,ge=ce.length;ve<ge;ve++){let He=ce[ve];Wr(X,W,T,He)}St&&Pe.render(T);for(let ve=0,ge=ce.length;ve<ge;ve++){let He=ce[ve];Pi(w,T,He,He.viewport)}}else W.length>0&&Wr(X,W,T,z),St&&Pe.render(T),Pi(w,T,z)}N!==null&&F===0&&(ke.updateMultisampleRenderTarget(N),ke.updateRenderTargetMipmap(N)),K&&L.end(R),T.isScene===!0&&T.onAfterRender(R,T,z),be.resetDefaultState(),I=-1,q=null,v.pop(),v.length>0?(b=v[v.length-1],ke.setTextureUnits(b.state.textureUnits),it===!0&&oe.setGlobalState(R.clippingPlanes,b.state.camera)):b=null,p.pop(),p.length>0?w=p[p.length-1]:w=null,V!==null&&V.renderEnd()};function wt(T,z,ne,K){if(T.visible===!1)return;if(T.layers.test(z.layers)){if(T.isGroup)ne=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(z);else if(T.isLight)b.pushLight(T),T.castShadow&&b.pushShadow(T);else if(T.isSprite){let X=z.isArrayCamera?Ke:Ee;if(!T.frustumCulled||T.intersectsFrustum(X)){K&&at.setFromMatrixPosition(T.matrixWorld).applyMatrix4(Ve);let W=fe.update(T),ce=T.material;ce.visible&&w.push(T,W,ce,ne,at.z,null,z)}}else if(T.isMesh||T.isLine||T.isPoints){let X=z.isArrayCamera?Ke:Ee;if(!T.frustumCulled||T.intersectsFrustum(X)){let W=fe.update(T),ce=T.material;if(K&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),at.copy(T.boundingSphere.center)):(W.boundingSphere===null&&W.computeBoundingSphere(),at.copy(W.boundingSphere.center)),at.applyMatrix4(T.matrixWorld).applyMatrix4(Ve)),Array.isArray(ce)){let ve=W.groups;for(let ge=0,He=ve.length;ge<He;ge++){let Te=ve[ge],Ze=ce[Te.materialIndex];Ze&&Ze.visible&&w.push(T,W,Ze,ne,at.z,Te,z)}}else ce.visible&&w.push(T,W,ce,ne,at.z,null,z)}}}let E=T.children;for(let X=0,W=E.length;X<W;X++)wt(E[X],z,ne,K)}function Pi(T,z,ne,K){let{opaque:Q,transmissive:E,transparent:X}=T;b.setupLightsView(ne),it===!0&&oe.setGlobalState(R.clippingPlanes,ne),K&&Se.viewport(H.copy(K)),Q.length>0&&$i(Q,z,ne),E.length>0&&$i(E,z,ne),X.length>0&&$i(X,z,ne),Se.buffers.depth.setTest(!0),Se.buffers.depth.setMask(!0),Se.buffers.color.setMask(!0),Se.setPolygonOffset(!1)}function Wr(T,z,ne,K){if((ne.isScene===!0?ne.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[K.id]===void 0){let Te=ht.has("EXT_color_buffer_half_float")||ht.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[K.id]=new jt(1,1,{generateMipmaps:!0,type:Te?Pn:nn,minFilter:Vi,samples:Math.max(4,ut.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:st.workingColorSpace})}let E=b.state.transmissionRenderTarget[K.id],X=K.viewport||H;E.setSize(X.z*R.transmissionResolutionScale,X.w*R.transmissionResolutionScale);let W=R.getRenderTarget(),ce=R.getActiveCubeFace(),ve=R.getActiveMipmapLevel();R.setRenderTarget(E),R.getClearColor(P),Z=R.getClearAlpha(),Z<1&&R.setClearColor(16777215,.5),R.clear(),St&&Pe.render(ne);let ge=R.toneMapping;R.toneMapping=Wn;let He=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),b.setupLightsView(K),it===!0&&oe.setGlobalState(R.clippingPlanes,K),$i(T,ne,K),ke.updateMultisampleRenderTarget(E),ke.updateRenderTargetMipmap(E),ht.has("WEBGL_multisampled_render_to_texture")===!1){let Te=!1;for(let Ze=0,$e=z.length;Ze<$e;Ze++){let Xe=z[Ze],{object:Be,geometry:ot,material:Ie,group:Ot}=Xe;if(Ie.side===xn&&Be.layers.test(K.layers)){let rt=Ie.side;Ie.side=Vt,Ie.needsUpdate=!0,Xr(Be,ne,K,ot,Ie,Ot),Ie.side=rt,Ie.needsUpdate=!0,Te=!0}}Te===!0&&(ke.updateMultisampleRenderTarget(E),ke.updateRenderTargetMipmap(E))}R.setRenderTarget(W,ce,ve),R.setClearColor(P,Z),He!==void 0&&(K.viewport=He),R.toneMapping=ge}function $i(T,z,ne){let K=z.isScene===!0?z.overrideMaterial:null;for(let Q=0,E=T.length;Q<E;Q++){let X=T[Q],{object:W,geometry:ce,group:ve}=X,ge=X.material;ge.allowOverride===!0&&K!==null&&(ge=K),W.layers.test(ne.layers)&&Xr(W,z,ne,ce,ge,ve)}}function Xr(T,z,ne,K,Q,E){V!==null&&Q.isNodeMaterial&&V.setObject(T,Q),T.onBeforeRender(R,z,ne,K,Q,E),T.modelViewMatrix.multiplyMatrices(ne.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),Q.onBeforeRender(R,z,ne,K,T,E),Q.transparent===!0&&Q.side===xn&&Q.forceSinglePass===!1?(Q.side=Vt,Q.needsUpdate=!0,R.renderBufferDirect(ne,z,K,Q,T,E),Q.side=Ti,Q.needsUpdate=!0,R.renderBufferDirect(ne,z,K,Q,T,E),Q.side=xn):R.renderBufferDirect(ne,z,K,Q,T,E),T.onAfterRender(R,z,ne,K,Q,E)}function Fs(T){let z=0;for(let ne of T)ne.texture!==null&&z++;return z}function Jn(T,z,ne){z.isScene!==!0&&(z=xt);let K=Ue.get(T),Q=b.state.lights,E=b.state.shadowsArray,X=Q.state.version,W=le.getParameters(T,Q.state,E,z,ne,b.state.lightProbeGridArray),ce=le.getProgramCacheKey(W),ve=K.programs;K.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?z.environment:null,K.fog=z.fog;let ge=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;K.envMap=C.get(T.envMap||K.environment,ge),K.envMapRotation=K.environment!==null&&T.envMap===null?z.environmentRotation:T.envMapRotation,ve===void 0&&(T.addEventListener("dispose",Ye),ve=new Map,K.programs=ve,K.programVariants=new Map);let He=ve.get(ce);if(He!==void 0){if(K.currentProgram===He&&K.lightsStateVersion===X)return qr(T,W),He}else W.uniforms=le.getUniforms(T),V!==null&&T.isNodeMaterial&&V.build(T,ne,W),T.onBeforeCompile(W,R),He=le.acquireProgram(W,ce),ve.set(ce,He),K.uniforms=W.uniforms;let Te=K.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Te.clippingPlanes=oe.uniform),qr(T,W),K.needsLights=Yr(T),K.lightsStateVersion=X,K.needsLights&&(Te.ambientLightColor.value=Q.state.ambient,Te.sunLights.value=Q.state.sun,Te.sunLightShadows.value=Q.state.sunShadow,Te.directionalLights.value=Q.state.directional,Te.directionalLightShadows.value=Q.state.directionalShadow,Te.spotLights.value=Q.state.spot,Te.spotLightShadows.value=Q.state.spotShadow,Te.rectAreaLights.value=Q.state.rectArea,Te.ltc_1.value=Q.state.rectAreaLTC1,Te.ltc_2.value=Q.state.rectAreaLTC2,Te.pointLights.value=Q.state.point,Te.pointLightShadows.value=Q.state.pointShadow,Te.hemisphereLights.value=Q.state.hemi,Te.sunShadowMatrix.value=Q.state.sunShadowMatrix,Te.sunShadowCascade.value=Q.state.sunShadowCascade,Te.directionalShadowMatrix.value=Q.state.directionalShadowMatrix,Te.spotLightMatrix.value=Q.state.spotLightMatrix,Te.spotLightMap.value=Q.state.spotLightMap,Te.pointShadowMatrix.value=Q.state.pointShadowMatrix),K.numLightProbeGrids=Fs(b.state.lightProbeGridArray),K.currentProgram=He,K.uniformsList=null,He}function Os(T,z,ne,K,Q){let E=Ue.get(T),X=E.currentProgram.id+","+K+","+Q,W=E.programVariants.get(X);return W===void 0?(W=Jn(T,z,ne),E.programVariants.set(X,W)):(E.currentProgram=W,E.uniformsList=null,E.outputColorSpace=K,E.toneMapping=Q),W}function fi(T){if(T.uniformsList===null){let z=T.currentProgram.getUniforms();T.uniformsList=Es.seqWithValue(z.seq,T.uniforms)}return T.uniformsList}function qr(T,z){let ne=Ue.get(T);ne.outputColorSpace=z.outputColorSpace,ne.batching=z.batching,ne.batchingColor=z.batchingColor,ne.instancing=z.instancing,ne.instancingColor=z.instancingColor,ne.instancingMorph=z.instancingMorph,ne.skinning=z.skinning,ne.morphTargets=z.morphTargets,ne.morphNormals=z.morphNormals,ne.morphColors=z.morphColors,ne.morphTargetsCount=z.morphTargetsCount,ne.numClippingPlanes=z.numClippingPlanes,ne.numIntersection=z.numClipIntersection,ne.vertexAlphas=z.vertexAlphas,ne.vertexTangents=z.vertexTangents,ne.toneMapping=z.toneMapping}function ml(T,z,ne,K,Q){z.isScene!==!0&&(z=xt),ke.resetTextureUnits();let E=z.fog,X=K.isMeshStandardMaterial||K.isMeshLambertMaterial||K.isMeshPhongMaterial?z.environment:null,W=N===null?R.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:st.workingColorSpace,ce=K.isMeshStandardMaterial||K.isMeshLambertMaterial&&!K.envMap||K.isMeshPhongMaterial&&!K.envMap,ve=C.get(K.envMap||X,ce),ge=K.vertexColors===!0&&!!ne.attributes.color&&ne.attributes.color.itemSize===4,He=!!ne.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),Te=!!ne.morphAttributes.position,Ze=!!ne.morphAttributes.normal,$e=!!ne.morphAttributes.color,Xe=Wn;K.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(Xe=R.toneMapping);let Be=ne.morphAttributes.position||ne.morphAttributes.normal||ne.morphAttributes.color,ot=Be!==void 0?Be.length:0,Ie=Ue.get(K),Ot=b.state.lights;if(it===!0&&(Et===!0||T!==q)){let _t=T===q&&K.id===I;oe.setState(K,T,_t)}let rt=!1,un=!1;K.version===Ie.__version?Ie.needsLights&&Ie.lightsStateVersion!==Ot.state.version||Q.isBatchedMesh&&Ie.batching===!1||!Q.isBatchedMesh&&Ie.batching===!0||Q.isBatchedMesh&&Ie.batchingColor===!0&&Q._colorsTexture===null||Q.isBatchedMesh&&Ie.batchingColor===!1&&Q._colorsTexture!==null||Q.isInstancedMesh&&Ie.instancing===!1||!Q.isInstancedMesh&&Ie.instancing===!0||Q.isSkinnedMesh&&Ie.skinning===!1||!Q.isSkinnedMesh&&Ie.skinning===!0||Q.isInstancedMesh&&Ie.instancingColor===!0&&Q.instanceColor===null||Q.isInstancedMesh&&Ie.instancingColor===!1&&Q.instanceColor!==null||Q.isInstancedMesh&&Ie.instancingMorph===!0&&Q.morphTexture===null||Q.isInstancedMesh&&Ie.instancingMorph===!1&&Q.morphTexture!==null||Ie.envMap!==ve||K.fog===!0&&Ie.fog!==E||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==oe.numPlanes||Ie.numIntersection!==oe.numIntersection)||Ie.vertexAlphas!==ge||Ie.vertexTangents!==He||Ie.morphTargets!==Te||Ie.morphNormals!==Ze||Ie.morphColors!==$e||Ie.morphTargetsCount!==ot||Ie.numLightProbeGrids!==Fs(b.state.lightProbeGridArray)?rt=!0:(Ie.outputColorSpace!==W||Ie.toneMapping!==Xe)&&(un=!0):(rt=!0,Ie.__version=K.version);let Bt=Ie.currentProgram;(rt===!0||un===!0)&&(Bt=un===!0?Os(K,z,Q,W,Xe):Jn(K,z,Q),V&&K.isNodeMaterial&&V.onUpdateProgram(K,Bt,Ie));let dn=!1,sn=!1,Ln=!1,tt=Bt.getUniforms(),Pt=Ie.uniforms;if(Se.useProgram(Bt.program)&&(dn=!0,sn=!0,Ln=!0),K.id!==I&&(I=K.id,sn=!0),dn||q!==T){Se.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),tt.setValue(k,"projectionMatrix",T.projectionMatrix),tt.setValue(k,"viewMatrix",T.matrixWorldInverse);let Rt=tt.map.cameraPosition;Rt!==void 0&&Rt.setValue(k,lt.setFromMatrixPosition(T.matrixWorld)),ut.logarithmicDepthBuffer&&tt.setValue(k,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&tt.setValue(k,"isOrthographic",T.isOrthographicCamera===!0),q!==T&&(q=T,sn=!0,Ln=!0)}if(Ie.needsLights&&(Ot.state.sunShadowMap.length>0&&tt.setValue(k,"sunShadowMap",Ot.state.sunShadowMap,ke),Ot.state.directionalShadowMap.length>0&&tt.setValue(k,"directionalShadowMap",Ot.state.directionalShadowMap,ke),Ot.state.spotShadowMap.length>0&&tt.setValue(k,"spotShadowMap",Ot.state.spotShadowMap,ke),Ot.state.pointShadowMap.length>0&&tt.setValue(k,"pointShadowMap",Ot.state.pointShadowMap,ke)),Q.isSkinnedMesh){tt.setOptional(k,Q,"bindMatrix"),tt.setOptional(k,Q,"bindMatrixInverse");let _t=Q.skeleton;_t&&(_t.boneTexture===null&&_t.computeBoneTexture(),tt.setValue(k,"boneTexture",_t.boneTexture,ke))}Q.isBatchedMesh&&(tt.setOptional(k,Q,"batchingTexture"),tt.setValue(k,"batchingTexture",Q._matricesTexture,ke),tt.setOptional(k,Q,"batchingIdTexture"),tt.setValue(k,"batchingIdTexture",Q._indirectTexture,ke),tt.setOptional(k,Q,"batchingColorTexture"),Q._colorsTexture!==null&&tt.setValue(k,"batchingColorTexture",Q._colorsTexture,ke));let tn=ne.morphAttributes;if((tn.position!==void 0||tn.normal!==void 0||tn.color!==void 0)&&D.update(Q,ne,Bt),(sn||Ie.receiveShadow!==Q.receiveShadow)&&(Ie.receiveShadow=Q.receiveShadow,tt.setValue(k,"receiveShadow",Q.receiveShadow)),(K.isMeshStandardMaterial||K.isMeshLambertMaterial||K.isMeshPhongMaterial)&&K.envMap===null&&z.environment!==null&&(Pt.envMapIntensity.value=z.environmentIntensity),Pt.dfgLUT!==void 0&&(Pt.dfgLUT.value=ax()),sn){if(tt.setValue(k,"toneMappingExposure",R.toneMappingExposure),Ie.needsLights&&gl(Pt,Ln),E&&K.fog===!0&&ye.refreshFogUniforms(Pt,E),ye.refreshMaterialUniforms(Pt,K,se,$,b.state.transmissionRenderTarget[T.id]),Ie.needsLights&&Ie.numLightProbeGrids>0){let _t=M,Rt=0;for(let fn of b.state.lightProbeGridArray)fn.texture!==null&&(_t.textures[Rt]=fn.texture,_t.min[Rt]=fn.boundingBox.min,_t.max[Rt]=fn.boundingBox.max,_t.resolution[Rt]=fn.resolution,_t.intensity[Rt]=fn.intensity,Rt++);for(let fn in _t)_t[fn].length=Rt;Pt.probesSH.value=_t.textures,Pt.probesMin.value=_t.min,Pt.probesMax.value=_t.max,Pt.probesResolution.value=_t.resolution,Pt.probesIntensity.value=_t.intensity}Es.upload(k,fi(Ie),Pt,ke)}if(K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(Es.upload(k,fi(Ie),Pt,ke),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&tt.setValue(k,"center",Q.center),tt.setValue(k,"modelViewMatrix",Q.modelViewMatrix),tt.setValue(k,"normalMatrix",Q.normalMatrix),tt.setValue(k,"modelMatrix",Q.matrixWorld),K.uniformsGroups!==void 0){let _t=K.uniformsGroups;for(let Rt=0,fn=_t.length;Rt<fn;Rt++){let Zr=_t[Rt];we.update(Zr,Bt),we.bind(Zr,Bt)}}return Bt}function gl(T,z){T.ambientLightColor.needsUpdate=z,T.sunLights.needsUpdate=z,T.sunLightShadows.needsUpdate=z,T.directionalLights.needsUpdate=z,T.directionalLightShadows.needsUpdate=z,T.pointLights.needsUpdate=z,T.pointLightShadows.needsUpdate=z,T.spotLights.needsUpdate=z,T.spotLightShadows.needsUpdate=z,T.rectAreaLights.needsUpdate=z,T.hemisphereLights.needsUpdate=z}function Yr(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return G},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(T,z,ne){let K=Ue.get(T);K.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,K.__autoAllocateDepthBuffer===!1&&(K.__useRenderToTexture=!1),Ue.get(T.texture).__webglTexture=z,Ue.get(T.depthTexture).__webglTexture=K.__autoAllocateDepthBuffer?void 0:ne,K.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,z){let ne=Ue.get(T);ne.__webglFramebuffer=z,ne.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(T,z=0,ne=0){N=T,G=z,F=ne;let K=null,Q=!1,E=!1;if(T){let W=Ue.get(T);if(W.__useDefaultFramebuffer!==void 0){Se.bindFramebuffer(k.FRAMEBUFFER,W.__webglFramebuffer),H.copy(T.viewport),ie.copy(T.scissor),he=T.scissorTest,Se.viewport(H),Se.scissor(ie),Se.setScissorTest(he),I=-1;return}else if(W.__webglFramebuffer===void 0)ke.setupRenderTarget(T);else if(W.__hasExternalTextures)ke.rebindTextures(T,Ue.get(T.texture).__webglTexture,Ue.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let ge=T.depthTexture;if(W.__boundDepthTexture!==ge){if(ge!==null&&Ue.has(ge)&&(T.width!==ge.image.width||T.height!==ge.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ke.setupDepthRenderbuffer(T)}}let ce=T.texture;(ce.isData3DTexture||ce.isDataArrayTexture||ce.isCompressedArrayTexture)&&(E=!0);let ve=Ue.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(ve[z])?K=ve[z][ne]:K=ve[z],Q=!0):T.samples>0&&ke.useMultisampledRTT(T)===!1?K=Ue.get(T).__webglMultisampledFramebuffer:Array.isArray(ve)?K=ve[ne]:K=ve,H.copy(T.viewport),ie.copy(T.scissor),he=T.scissorTest}else H.copy(me).multiplyScalar(se).round(),ie.copy(De).multiplyScalar(se).round(),he=Oe;if(ne!==0&&(K=O),Se.bindFramebuffer(k.FRAMEBUFFER,K)&&Se.drawBuffers(T,K),Se.viewport(H),Se.scissor(ie),Se.setScissorTest(he),Q){let W=Ue.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+z,W.__webglTexture,ne)}else if(E){let W=z;for(let ce=0;ce<T.textures.length;ce++){let ve=Ue.get(T.textures[ce]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+ce,ve.__webglTexture,ne,W)}}else if(T!==null&&ne!==0){let W=Ue.get(T.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,W.__webglTexture,ne)}I=-1};function Ht(T){let z=Ue.get(T);return(z.__readFormat!==T.format||z.__readType!==T.type)&&(z.__readFormat=T.format,z.__readType=T.type,z.__formatReadable=ut.textureFormatReadable(T.format),z.__typeReadable=ut.textureTypeReadable(T.type)),z}this.readRenderTargetPixels=function(T,z,ne,K,Q,E,X,W=0){if(!(T&&T.isWebGLRenderTarget)){Ge("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ce=Ue.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&X!==void 0&&(ce=ce[X]),Array.isArray(ce)&&(ce=ce[0]),ce){let ve=Se.getBoundFramebuffer(k.READ_FRAMEBUFFER);Se.bindFramebuffer(k.READ_FRAMEBUFFER,ce);try{let ge=T.textures[W],He=ge.format,Te=ge.type;T.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+W);let Ze=Ht(ge);if(Ze.__formatReadable===!1){Ge("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Ze.__typeReadable===!1){Ge("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=T.width-K&&ne>=0&&ne<=T.height-Q&&k.readPixels(z,ne,K,Q,_e.convert(He),_e.convert(Te),E)}finally{Se.bindFramebuffer(k.READ_FRAMEBUFFER,ve)}}},this.readRenderTargetPixelsAsync=async function(T,z,ne,K,Q,E,X,W=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ce=Ue.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&X!==void 0&&(ce=ce[X]),Array.isArray(ce)&&(ce=ce[0]),ce)if(z>=0&&z<=T.width-K&&ne>=0&&ne<=T.height-Q){let ve=Se.getBoundFramebuffer(k.READ_FRAMEBUFFER);Se.bindFramebuffer(k.READ_FRAMEBUFFER,ce);let ge=T.textures[W],He=ge.format,Te=ge.type;T.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+W);let Ze=Ht(ge);if(Ze.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Ze.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let $e=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,$e),k.bufferData(k.PIXEL_PACK_BUFFER,E.byteLength,k.STREAM_READ),k.readPixels(z,ne,K,Q,_e.convert(He),_e.convert(Te),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),Se.bindFramebuffer(k.READ_FRAMEBUFFER,ve);let Xe=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await gu(k,Xe,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,$e),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,E),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer($e),k.deleteSync(Xe),E}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,z=null,ne=0){let K=Math.pow(2,-ne),Q=Math.floor(T.image.width*K),E=Math.floor(T.image.height*K),X=z!==null?z.x:0,W=z!==null?z.y:0;ke.setTexture2D(T,0),Se.activeTexture(k.TEXTURE0),k.copyTexSubImage2D(k.TEXTURE_2D,ne,0,0,X,W,Q,E),Se.unbindTexture()},this.copyTextureToTexture=function(T,z,ne=null,K=null,Q=0,E=0){let X,W,ce,ve,ge,He,Te,Ze,$e,Xe=T.isCompressedTexture?T.mipmaps[E]:T.image;if(ne!==null)X=ne.max.x-ne.min.x,W=ne.max.y-ne.min.y,ce=ne.isBox3?ne.max.z-ne.min.z:1,ve=ne.min.x,ge=ne.min.y,He=ne.isBox3?ne.min.z:0;else{let tt=Math.pow(2,-Q);X=Math.floor(T.width*tt),W=Math.floor(T.height*tt),T.isDataArrayTexture?ce=Xe.depth:T.isData3DTexture?ce=Math.floor(Xe.depth*tt):ce=1,ve=0,ge=0,He=0}K!==null?(Te=K.x,Ze=K.y,$e=K.z):(Te=0,Ze=0,$e=0);let Be=_e.convert(z.format),ot=_e.convert(z.type),Ie;z.isData3DTexture?(ke.setTexture3D(z,0),Ie=k.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(ke.setTexture2DArray(z,0),Ie=k.TEXTURE_2D_ARRAY):(ke.setTexture2D(z,0),Ie=k.TEXTURE_2D),Se.activeTexture(k.TEXTURE0),Se.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,z.flipY),Se.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),Se.pixelStorei(k.UNPACK_ALIGNMENT,z.unpackAlignment);let Ot=Se.getParameter(k.UNPACK_ROW_LENGTH),rt=Se.getParameter(k.UNPACK_IMAGE_HEIGHT),un=Se.getParameter(k.UNPACK_SKIP_PIXELS),Bt=Se.getParameter(k.UNPACK_SKIP_ROWS),dn=Se.getParameter(k.UNPACK_SKIP_IMAGES);Se.pixelStorei(k.UNPACK_ROW_LENGTH,Xe.width),Se.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Xe.height),Se.pixelStorei(k.UNPACK_SKIP_PIXELS,ve),Se.pixelStorei(k.UNPACK_SKIP_ROWS,ge),Se.pixelStorei(k.UNPACK_SKIP_IMAGES,He);let sn=T.isDataArrayTexture||T.isData3DTexture,Ln=z.isDataArrayTexture||z.isData3DTexture;if(T.isDepthTexture){let tt=Ue.get(T),Pt=Ue.get(z),tn=Ue.get(tt.__renderTarget),_t=Ue.get(Pt.__renderTarget);Se.bindFramebuffer(k.READ_FRAMEBUFFER,tn.__webglFramebuffer),Se.bindFramebuffer(k.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let Rt=0;Rt<ce;Rt++)sn&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ue.get(T).__webglTexture,Q,He+Rt),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Ue.get(z).__webglTexture,E,$e+Rt)),k.blitFramebuffer(ve,ge,ve+X,ge+W,Te,Ze,Te+X,Ze+W,k.DEPTH_BUFFER_BIT,k.NEAREST);Se.bindFramebuffer(k.READ_FRAMEBUFFER,null),Se.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(Q!==0||T.isRenderTargetTexture||Ue.has(T)){let tt=Ue.get(T),Pt=Ue.get(z);Se.bindFramebuffer(k.READ_FRAMEBUFFER,Y),Se.bindFramebuffer(k.DRAW_FRAMEBUFFER,ee);for(let tn=0;tn<ce;tn++)sn?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,tt.__webglTexture,Q,He+tn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,tt.__webglTexture,Q),Ln?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Pt.__webglTexture,E,$e+tn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,Pt.__webglTexture,E),Q!==0?k.blitFramebuffer(ve,ge,ve+X,ge+W,Te,Ze,Te+X,Ze+W,k.COLOR_BUFFER_BIT,k.NEAREST):Ln?k.copyTexSubImage3D(Ie,E,Te,Ze,$e+tn,ve,ge,X,W):k.copyTexSubImage2D(Ie,E,Te,Ze,ve,ge,X,W);Se.bindFramebuffer(k.READ_FRAMEBUFFER,null),Se.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Ln?T.isDataTexture||T.isData3DTexture?k.texSubImage3D(Ie,E,Te,Ze,$e,X,W,ce,Be,ot,Xe.data):z.isCompressedArrayTexture?k.compressedTexSubImage3D(Ie,E,Te,Ze,$e,Xe.width,Xe.height,ce,Be,Xe.data):k.texSubImage3D(Ie,E,Te,Ze,$e,X,W,ce,Be,ot,Xe):T.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,E,Te,Ze,X,W,Be,ot,Xe.data):T.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,E,Te,Ze,Xe.width,Xe.height,Be,Xe.data):k.texSubImage2D(k.TEXTURE_2D,E,Te,Ze,X,W,Be,ot,Xe);Se.pixelStorei(k.UNPACK_ROW_LENGTH,Ot),Se.pixelStorei(k.UNPACK_IMAGE_HEIGHT,rt),Se.pixelStorei(k.UNPACK_SKIP_PIXELS,un),Se.pixelStorei(k.UNPACK_SKIP_ROWS,Bt),Se.pixelStorei(k.UNPACK_SKIP_IMAGES,dn),E===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&k.generateMipmap(Ie),Se.unbindTexture()},this.initRenderTarget=function(T){Ue.get(T).__webglFramebuffer===void 0&&ke.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?ke.setTextureCube(T,0):T.isData3DTexture?ke.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?ke.setTexture2DArray(T,0):ke.setTexture2D(T,0),Se.unbindTexture()},this.resetState=function(){G=0,F=0,N=null,Se.reset(),be.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=st._getDrawingBufferColorSpace(e),t.unpackColorSpace=st._getUnpackColorSpace()}};var ul=class extends si{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new Gn;e.deleteAttribute("uv");let t=new Vn({side:Vt}),n=new Vn,s=new oi(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new pt(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let a=new or(e,n,6),o=new kt;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let c=new pt(e,Is(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new pt(e,Is(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let d=new pt(e,Is(17));d.position.set(14.904,12.198,-1.832),d.scale.set(.15,4.265,6.331),this.add(d);let h=new pt(e,Is(43));h.position.set(-.462,8.89,14.52),h.scale.set(4.38,5.441,.088),this.add(h);let u=new pt(e,Is(20));u.position.set(3.235,11.486,-12.541),u.scale.set(2.5,2,.1),this.add(u);let f=new pt(e,Is(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Is(i){return new _r({color:0,emissive:16777215,emissiveIntensity:i})}var mt=(i,e=0,t=1)=>i<e?e:i>t?t:i,et=i=>(i=mt(i),i*i*(3-2*i)),Yc=i=>(i=mt(i)-1,1+i*i*(2.4*i+1.4)),gt=(i,e,t)=>i+(e-i)*t,nt=(i,e,t)=>{let n=(i-e)/t;return Math.exp(-n*n)},Nt=i=>{let e=Math.sin(i*127.1+311.7)*43758.5453;return e-Math.floor(e)};var te=Object.freeze({eyesOn:.9,eyesOff:4.4,s1:7,s2:9.6,s3:12.6,setDown:14.4,knock:Object.freeze([15.3,15.7,16.1]),thud:17.5,look:17.7,heartStop:19,eyesGone:19.6,shock:20.2,shockEnd:20.95,unlock:21.15,open:21.95,pull:23,slam:24.15,kLight:24.7,stroke:Object.freeze([24.85,25.22,25.59]),name:26.1,tag:27.3,homeStart:29.2,end:31.4}),Ls=[[5.9,.08,.2],[te.s1,.2,.28],[te.s2,.78,.55],[te.s3,.5,1]];function $c(i,e){let t=1;if(i<=Ls[0][0])return e.fx=Ls[0][1],e.f=Ls[0][2],e;for(;t<Ls.length;t++){let n=Ls[t-1],s=Ls[t];if(i<=s[0]){let r=(i-n[0])/(s[0]-n[0]);return e.fx=gt(n[1],s[1],r),e.f=gt(n[2],s[2],r),e}}return e.fx=.5,e.f=1,e}var sd=[5.9,7.45,7.9,8.35,8.8,9.2,10.05,10.45,10.8,11.1,11.38,11.62,11.84,12.04,12.22,12.38].map((i,e,t)=>{let n=$c(i,{});return{t:i,v:.16+.84*e/(t.length-1),far:Math.max(0,.95-e*.065),pan:mt((n.fx-.5)*1.8,-1,1)}}),ox=[[8.5,8.8],[11,11.35],[11.85,12.15]],id=[[2.3,4.1,"\u0623\u0631\u0627\u0643."],[16.4,18.5,"\u0644\u0627 \u062A\u0641\u062A\u062D\u0647\u0627."]],Zc=[[2.9,.07],[3.18,.06],[13.6,.07],[18.6,.09],[28.4,.08]];function Zn(){return{char:{x:0,y:0,s:1,see:!1,full:!1,rx:0,ry:0,rz:0,open:1,squint:0,happy:0,red:0,gazeX:0,gazeY:0,armL:0,armR:0,walk:0,squash:0,lean:0},bag:{see:!1,x:0,y:0,s:1,rz:0,bolts:0,seal:0,lid:0,leak:0,face:0,storm:0},lit:0,flash:0,flashX:.5,flashY:.3,dark:1,floor:0,signal:0,energy:0,rain:0,boltA:0,boltX:0,boltY:0,boltSeed:0,sigil:0,sigilA:0,sigilX:0,sigilY:0,sigilR:100,form:0,formA:0,name:0,tag:0,whisper:"",whisperA:0,portal:0,chrome:1,shake:0,zoom:0,red:0}}var Ei={fx:.5,f:1};function Gr(i,e,t,n,s){let{W:r,H:a}=e,o=Math.min(a/600,r/440),c=a*.56,l=r/2,d=c+76*o,h=s.char,u=s.bag,f=Math.max(nt(i,te.s1+.08,.14),nt(i,te.s2+.08,.16),nt(i,te.s3+.1,.2)),x=Math.max(nt(i,te.knock[0]+.05,.08),nt(i,te.knock[1]+.05,.08),nt(i,te.knock[2]+.05,.08)),_=nt(i,te.thud+.08,.14),m=nt(i,te.slam+.05,.12),g=nt(i,te.name+.1,.22),y=i>=te.shock&&i<te.shockEnd;if(h.x=l,h.y=c,h.s=o,h.see=!1,h.full=!1,h.rx=h.ry=h.rz=0,h.open=1,h.squint=0,h.happy=0,h.red=0,h.gazeX=h.gazeY=0,h.armL=h.armR=0,h.walk=0,h.squash=0,h.lean=0,u.see=!1,u.x=l,u.y=c,u.s=o,u.rz=0,u.bolts=0,u.seal=0,u.lid=0,u.leak=0,u.face=0,u.storm=0,s.lit=0,s.portal=0,s.chrome=1,s.red=0,s.boltA=0,i>=te.eyesOn&&i<te.eyesOff)h.see=!0,h.s=o*(.4+.3*et((i-1)/3.4)),h.y=a*.5+78*h.s,h.x=l+(e.px-l)*.03,h.open=et((i-te.eyesOn)/.5)*(1-.45*nt(i,2,.3)),h.gazeX=-nt(i,1.75,.22)+nt(i,2.45,.22)+mt((e.px-l)/r*2,-1,1)*et((i-3)/.5),h.gazeY=mt((e.py-a*.5)/a*2,-1,1)*et((i-3)/.5);else if(i>=5.9&&i<te.s3)$c(i,Ei),h.x=Ei.fx*r,h.s=o*Ei.f,h.y=c-(1-Ei.f)*a*.05+78*h.s-78*h.s,h.full=f>.06,h.see=h.full||ox.some(p=>i>=p[0]&&i<p[1]),s.lit=f,h.squint=.25,h.walk=i*9,h.gazeX=Ei.fx<.5?.5:-.5;else if(i>=te.s3&&i<te.eyesGone){h.see=h.full=u.see=!0,s.lit=Math.max(f,.26);let p=et((i-te.setDown)/.6),v=et((i-te.look)/.9),L=i<13.6?nt(i,12.85,.16):0;h.squash=L*.6+nt(i,te.setDown+.55,.14)*.45-_*.5;let R=nt(i,15.95,.55);h.rx=.26*R+.14*nt(i,te.setDown+.2,.3)+.2*v,h.ry=.34*R+.5*v-.22*nt(i,13.45,.35)+.22*nt(i,14.05,.25),h.rz=-.09*nt(i,13.45,.4)-.12*v,h.gazeX=R+v-nt(i,13.45,.35)+nt(i,14.05,.25),h.gazeY=R*.8,h.open=1+.3*_-.35*v,h.squint=v*.5,h.armR=.55*nt(i,te.setDown+.1,.35),h.armL=-.12*v,u.x=l+135*o*p+Math.sin(i*90)*7*o*x,u.y=gt(c-4*o,d-37*o,p)-10*o*x-18*o*_,u.rz=-.16*v+Math.sin(i*70)*.05*x+.1*_,u.leak=Math.max(x,_,v*(.4+.2*Math.sin(i*14)))}else if(y)h.see=!0,h.red=1,s.red=1,h.full=!n,s.lit=.55,h.squint=.55,h.open=1.15,n?h.y=a*.5+78*o:(h.s=o*gt(.9,3.7,et((i-te.shock)/.16)),h.y=a*.52+78*h.s);else if(i>=te.unlock){if(u.see=!0,u.s=o*gt(1.15,1.4,et((i-te.unlock)/1.2)),s.lit=.6,u.bolts=et((i-te.unlock)/.35),u.seal=et((i-te.unlock-.3)/.45),u.lid=i<te.slam?Yc((i-te.open)/.75)*(i>=te.open?1:0):0,u.leak=i<te.open?.3+.7*et((i-te.unlock)/.8):i<te.slam?1:.35,u.storm=et((i-te.open-.2)/.6)*(1-et((i-te.slam+.12)/.14)),u.y=c+30*o,i>=te.pull&&i<te.slam){let v=et((i-te.pull)/(te.slam-te.pull));h.see=h.full=!0,h.red=1-v*.4,h.open=1.35,h.gazeY=1,h.x=l+Math.sin(v*10)*110*o*(1-v),h.s=o*gt(.85,.02,v),h.y=gt(c-130*o,u.y,v)+78*h.s,h.rz=v*7,h.armL=-2.4,h.armR=2.4,h.walk=i*22}let p=et((i-te.slam-.15)/.7);u.y=gt(u.y,a*.74,p),u.s=gt(u.s,o*.95,p),u.face=mt((i-te.kLight)/.5),u.rz=Math.sin(i*46)*.06*nt(i,te.slam+.12,.2)}s.sigilX=l,s.sigilY=a*.27,s.sigilR=Math.min(78*o,a*.14,r*.27),s.sigil=mt((i-te.stroke[0])/(te.stroke[2]+.42-te.stroke[0])),s.sigilA=i>=te.stroke[0]?1:0,s.form=mt((i-te.name)/1.35),s.formA=i>=te.name?1-et((i-te.name-1.3)/.9):0,s.name=et((i-te.name-.8)/.8),s.tag=et((i-te.tag)/1.2);let A=et((i-te.homeStart)/(te.end-te.homeStart));if(A>0){s.portal=A;let p=et(A*1.15-.05);h.see=h.full=!0,s.lit=1,h.red=0,h.x=gt(s.sigilX,t.x,p),h.s=gt(.02,t.s,Yc(A*1.6)),h.y=gt(s.sigilY+70*t.s,t.y,p)-Math.sin(p*Math.PI)*90*o,h.happy=nt(i,te.end-.55,.3),h.squash=nt(i,te.end-.28,.1)*.8,h.armL=-1.2*Math.sin(p*Math.PI),h.armR=1.2*Math.sin(p*Math.PI),h.open=1,h.squint=0,u.x=gt(l,t.x,p),u.y=gt(u.y,t.ky,p),u.s=gt(u.s,.02,p),s.sigilA=1-et(A*2.2),s.name*=1-et(A*4),s.tag*=1-et(A*4),s.chrome=1-et(A*1.3),h.gazeX=mt((e.px-h.x)/r*2,-1,1)*p,h.gazeY=mt((e.py-h.y)/a*2,-1,1)*p}for(let p=0;p<Zc.length;p++)h.open*=1-.96*nt(i,Zc[p][0],Zc[p][1]);let M=i>=te.eyesGone&&i<te.unlock&&!y;s.dark=1-A,s.floor=i>5.9&&!M?(.3+.7*s.lit)*(1-A):0,s.signal=i<7?1-et((i-5)/2):0,s.energy=M?0:(et(i/te.s3)*.5+(i>=te.open&&i<te.slam?.5:0)+(i>=te.kLight?.45:0))*(1-A),s.rain=n||M||i<6||i>te.unlock?0:et((i-6)/2)*(.5+f);let w=n?.3:1;s.flash=(f+g*.55+m*.45)*w;let b=i>=te.name?3:i>=te.s3?2:i>=te.s2?1:0;s.boltSeed=b*97+Math.floor(i*18),b<3?($c(b===0?te.s1:b===1?te.s2:te.s3,Ei),s.boltX=Ei.fx*r,s.boltY=c-90*o*Ei.f,s.boltA=f*w):(s.boltX=l,s.boltY=s.sigilY-s.sigilR,s.boltA=g*w),s.flashX=s.boltX/r,s.flashY=s.boltY/a,s.whisper="",s.whisperA=0;for(let p=0;p<id.length;p++){let v=id[p];i>=v[0]&&i<v[1]&&(s.whisper=v[2],s.whisperA=mt(Math.min((i-v[0])*2,(v[1]-i)*2)))}return s.shake=n?0:_*9+x*3+m*14+g*6+(y?18:0),s.zoom=n||i>=te.eyesGone?0:.07*et((i-te.look)/1.3),s}function rd(){let i=new Set;return{add:e=>(i.add(e),e),dispose(){i.forEach(e=>e.dispose&&e.dispose()),i.clear()},get size(){return i.size}}}var hi=i=>new qe().setHex(i,ii);function qi(i,e,t,n){let s=document.createElement("canvas");s.width=e,s.height=t,n(s.getContext("2d"),e,t);let r=i.add(new cr(s));return r.colorSpace=Jt,r.anisotropy=4,r}var ad=i=>qi(i,64,64,e=>{let t=e.createRadialGradient(32,32,0,32,32,32);t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.35,"rgba(255,255,255,.35)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,64,64)});var Vr=new B;function vn(i,e,t,n,s,r){let a=2*Math.PI*s/4,o=Math.max(r-2*s,0),c=Math.PI/4;Vr.copy(e),Vr[n]=0,Vr.normalize();let l=.5*a/(a+o),d=1-Vr.angleTo(i)/c;return Math.sign(Vr[t])===1?d*l:o/(a+o)+l+l*(1-d)}var Ds=class i extends Gn{constructor(e=1,t=1,n=1,s=2,r=.1){let a=s*2+1;if(r=Math.min(e/2,t/2,n/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:s,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let c=new B,l=new B,d=new B(e,t,n).divideScalar(2).subScalar(r),h=this.attributes.position.array,u=this.attributes.normal.array,f=this.attributes.uv.array,x=h.length/6,_=new B,m=.5/a;for(let g=0,y=0;g<h.length;g+=3,y+=2)switch(c.fromArray(h,g),l.copy(c),l.x-=Math.sign(l.x)*m,l.y-=Math.sign(l.y)*m,l.z-=Math.sign(l.z)*m,l.normalize(),h[g+0]=d.x*Math.sign(c.x)+l.x*r,h[g+1]=d.y*Math.sign(c.y)+l.y*r,h[g+2]=d.z*Math.sign(c.z)+l.z*r,u[g+0]=l.x,u[g+1]=l.y,u[g+2]=l.z,Math.floor(g/x)){case 0:_.set(1,0,0),f[y+0]=vn(_,l,"z","y",r,n),f[y+1]=1-vn(_,l,"y","z",r,t);break;case 1:_.set(-1,0,0),f[y+0]=1-vn(_,l,"z","y",r,n),f[y+1]=1-vn(_,l,"y","z",r,t);break;case 2:_.set(0,1,0),f[y+0]=1-vn(_,l,"x","z",r,e),f[y+1]=vn(_,l,"z","x",r,n);break;case 3:_.set(0,-1,0),f[y+0]=1-vn(_,l,"x","z",r,e),f[y+1]=1-vn(_,l,"z","x",r,n);break;case 4:_.set(0,0,1),f[y+0]=1-vn(_,l,"x","y",r,e),f[y+1]=1-vn(_,l,"y","x",r,t);break;case 5:_.set(0,0,-1),f[y+0]=vn(_,l,"x","y",r,e),f[y+1]=1-vn(_,l,"y","x",r,t);break}}static fromJSON(e){return new i(e.width,e.height,e.depth,e.segments,e.radius)}};var lx="varying vec2 vP; void main(){ vP=(uv-.5)*vec2(84.,52.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",cx=`
uniform vec3 uColor; uniform float uOpen,uSquint,uHappy,uSide,uPower; varying vec2 vP;
void main(){
  float open=max(uOpen,.04);
  vec2 r=vec2(16.5,9.*open);
  float d=(length(vP/r)-1.)*min(r.x,r.y);
  float lid=vP.y-(r.y*(1.-uSquint*1.1)+vP.x*uSide*uSquint*.42);
  d=max(d,lid);
  float arc=abs(length(vP-vec2(0.,-9.))-15.5)-2.6; arc=max(arc,-vP.y-1.);
  d=mix(d,arc,uHappy);
  float core=1.-smoothstep(-.8,.8,d);
  float halo=exp(-max(d,0.)/6.5)*.42*(.35+.65*min(open,1.));
  vec3 c=mix(uColor,vec3(1.),core*.45*(1.-smoothstep(0.,7.,length(vP*vec2(.6,1.4)))));
  gl_FragColor=vec4(c,(core+halo*(1.-core))*uPower);
}`,ui=class{constructor(e,t){this.k=e,this.d=t,this.x=0,this.v=0}step(e,t){return this.v+=((e-this.x)*this.k-this.v*this.d)*t,this.x+=this.v*t,this.x}reset(){this.x=0,this.v=0}};function od(i){let e=i.add(new Hn({color:14722620,metalness:1,roughness:.27,clearcoat:.6,clearcoatRoughness:.25,emissive:1707776})),t=i.add(new Vn({color:10253356,metalness:1,roughness:.46})),n=i.add(new Hn({color:1904960,metalness:.65,roughness:.3,clearcoat:1,clearcoatRoughness:.12,emissive:328203})),s=i.add(new Hn({color:328461,metalness:.2,roughness:.06,clearcoat:1,envMapIntensity:.7})),r=i.add(new Vn({color:9133302,metalness:.3,roughness:.15,emissive:6959840,emissiveIntensity:.9,flatShading:!0})),a=H=>i.add(H),o=(H,ie,he,P,Z=4)=>a(new Ds(H,ie,he,Z,P)),c=a(new yi(10,20,14)),l=(H,ie,he,P=0,Z=0,j=0)=>{let $=new pt(ie,he);return $.position.set(P,Z,j),H.add($),$},d=new bt,h=new bt,u=new bt,f=new bt,x=new bt;d.add(h,u),u.add(f),f.add(x),l(f,o(132,112,40,19,5),e),l(f,o(116,96,56,24,6),n),l(f,o(98,66,8,4),s,0,0,27);let _=a(new Rn(19,2.2,8,36)),m=a(new En(15,17,9,32));[-1,1].forEach(H=>{l(f,m,n,H*68,-2,-2).rotation.z=Math.PI/2,l(f,_,e,H*73,-2,-2).rotation.y=Math.PI/2,l(f,a(new yi(5,14,10)),r,H*73,-2,-2)}),l(f,o(34,3.4,3,1.5),t,0,-41,27.5),l(f,o(3,12,3,1.4),t,0,42,27.5);let g=[90,52,128,18,162,-18,198].map(H=>{let ie=H*Math.PI/180,he=H===90?50:38,P=new bt;P.position.set(Math.cos(ie)*63,Math.sin(ie)*55,-8),P.rotation.z=ie-Math.PI/2;let Z=a(new dr(11,he,4,1));return Z.translate(0,he/2-5,0),l(P,Z,e),l(P,a(new Rn(8.6,1.5,6,4)),t,0,0,0).rotation.x=Math.PI/2,x.add(P),P.userData.base=P.rotation.z,P}),y=a(new Yt(84,52)),A=hi(16777215),M=[-1,1].map(H=>{let ie=i.add(new Dt({vertexShader:lx,fragmentShader:cx,transparent:!0,depthWrite:!1,blending:_n,uniforms:{uColor:{value:A},uOpen:{value:1},uSquint:{value:0},uHappy:{value:0},uSide:{value:H},uPower:{value:1}}})),he=l(u,y,ie,H*25,0,33);return he.renderOrder=3,he}),w=new bt;h.add(w),l(w,o(64,54,42,17,5),n,0,2),l(w,o(72,11,46,5),e,0,-20),l(w,a(new Rn(17,2.6,8,40)),e,0,7,21.5);let b=l(w,a(new gr(9.5)),r,0,7,23);l(w,a(new En(19,23,9,32)),t,0,31,0);let p=a(new En(7,8,1,18)),v=a(new Rn(8.4,2,8,24));function L(H,ie,he,P){let Z=new bt;return Z.position.set(H,ie,0),l(Z,c,e),l(Z,p,n,0,-he/2).scale.y=he,l(Z,v,e,0,-he*.55).rotation.x=Math.PI/2,P?(l(Z,o(28,17,40,7.5),e,0,-he,7),l(Z,o(29,4,41,1.8),n,0,-he-7,7)):(l(Z,c,e,0,-he).scale.setScalar(1.15),l(Z,c,e,H<0?8:-8,-he+2,5).scale.setScalar(.5)),h.add(Z),Z}let R=[L(-42,16,34),L(42,16,34)],U=[L(-18,-26,41,!0),L(18,-26,41,!0)],V=new ui(90,9),O=new ui(160,11),Y=new ui(110,15),ee=new ui(110,15),G=new ui(90,12),F=new ui(260,26),N=new ui(260,26),I=null,q=0;return{root:d,head:u,body:h,apply(H,ie,he,P,Z,j){if(d.visible=H.see,!H.see){I=null;return}let $=H.full;h.visible=$,f.visible=$;let se=Math.max(H.s,.001);d.position.set(H.x-ie/2,he/2-H.y,0),d.scale.setScalar(se);let xe=0,Le=0;I!==null&&P>0&&!j&&(xe=mt((H.x-I)/P/se,-600,600),Le=mt((H.y-q)/P/se,-600,600)),I=H.x,q=H.y;let me=Math.min(P,1/30)||0,De=j?0:V.step(-xe*7e-4,me),Oe=j?0:O.step(H.squash+mt(Le*4e-4,-.2,.2),me),Ee=j?0:Math.sin(Z*2.1);h.scale.set(1+Oe*.07,1-Oe*.1,1+Oe*.07),h.position.y=-Oe*7,h.rotation.z=H.rz+De*.35+H.lean,u.position.set(-Math.sin(H.lean)*78,78+Ee*1.3-Oe*14,0),u.rotation.set(Y.step(H.rx,me||0),ee.step(H.ry,me||0),G.step(H.rz+De*.5+H.lean,me||0)),(j||!me)&&u.rotation.set(H.rx,H.ry,H.rz),w.scale.setScalar(1+Ee*.007),b.rotation.y=j?.4:Z*.9,r.emissiveIntensity=.75+Ee*.25,g.forEach((Ve,lt)=>{Ve.rotation.z=Ve.userData.base+De*(.5+lt%3*.25)+(j?0:Math.sin(Z*2.1-lt*.7)*.012)+Oe*(Math.cos(Ve.userData.base)<0?0:.1)*Math.sign(Ve.userData.base)});let Ke=Math.sin(H.walk);R[0].rotation.set(H.walk?-Ke*.5:0,0,H.armL-.07-Ee*.025-De*.6),R[1].rotation.set(H.walk?Ke*.5:0,0,H.armR+.07+Ee*.025-De*.6),U[0].rotation.x=H.walk?Ke*.55:0,U[1].rotation.x=H.walk?-Ke*.55:0;let it=j||!me?H.gazeX:F.step(H.gazeX,me),Et=j||!me?H.gazeY:N.step(H.gazeY,me);A.setHex(16777215,ii),H.red>0&&A.lerp(hx,H.red),M.forEach((Ve,lt)=>{Ve.position.set((lt?25:-25)+it*6,-Et*4.5,33),Ve.rotation.y=u.rotation.y*0;let at=Ve.material.uniforms;at.uOpen.value=H.open,at.uSquint.value=H.squint,at.uHappy.value=H.happy})},reset(){I=null,[V,O,Y,ee,G,F,N].forEach(H=>H.reset())}}}var hx=hi(16722509);var ld="varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",ux=`
precision highp float; varying vec2 vUv;
uniform float uTime,uLit,uFlash,uSignal,uEnergy,uRed,uAspect; uniform vec2 uFlashPos;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<OCT;i++){ s+=a*n(p); p=p*2.03+17.1; a*=.5; } return s; }
void main(){
  vec2 uv=vUv; uv.y=1.-uv.y;                               /* screen space, y down */
  vec2 p=vec2((uv.x-.5)*uAspect,uv.y-.5);
  vec3 col=vec3(.006,.003,.014);
  float far=fbm(p*2.1+vec2(uTime*.018,0.));
  float near=fbm(p*3.6+vec2(-uTime*.05,uTime*.012)+far);
  float ground=smoothstep(.45,1.,uv.y);
  col+=vec3(.10,.05,.22)*far*far*(.25+uLit*.5+uEnergy*.35);
  col+=vec3(.16,.09,.34)*near*near*ground*(.3+uLit*.6);
  float src=exp(-dot(p*vec2(1.,1.35),p*vec2(1.,1.35))*7.);    /* the source drawing closer */
  col+=vec3(.20,.10,.46)*src*uEnergy*(.45+.55*near);
  vec2 fp=vec2((uFlashPos.x-.5)*uAspect,uFlashPos.y-.5);
  float fd=length(p-fp);
  col+=vec3(.42,.30,.78)*uFlash*(exp(-fd*3.2)*.7+near*near*.55*exp(-fd*.9));
  for(int i=0;i<6;i++){                                       /* distant signals */
    float fi=float(i);
    vec2 sp=vec2((h(vec2(fi,1.))-.5)*uAspect*.9,(h(vec2(fi,2.))-.62)*.6);
    float pulse=pow(max(0.,sin(uTime*(1.1+h(vec2(fi,3.)))+fi*2.3)),12.);
    float d=length(p-sp);
    col+=mix(vec3(.55,.40,1.),vec3(1.,.74,.3),step(4.5,fi))*uSignal*pulse*(exp(-d*260.)+exp(-d*22.)*.12*(.4+near));
  }
  col=mix(col,col*vec3(1.7,.35,.55)+vec3(.035,0.,.008),uRed);
  col+=(h(gl_FragCoord.xy+fract(uTime))-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`,dx=`
varying vec2 vUv; uniform sampler2D uMap; uniform float uDark,uPortal,uTime; uniform vec2 uRes,uCenter;
void main(){
  vec3 c=texture2D(uMap,vUv).rgb;
  vec2 px=vec2(vUv.x*uRes.x,(1.-vUv.y)*uRes.y);
  float a=uDark>0.?1.:0., ring=0.;
  if(uPortal>0.){                                             /* the K ring opens into the platform */
    float R=pow(uPortal,1.6)*length(uRes)*1.08;
    vec2 q=px-uCenter; float d=length(q);
    float wob=sin(atan(q.y,q.x)*9.+uTime*7.)*3.*(1.-uPortal);
    a*=smoothstep(R-70.,R+4.,d+wob);
    a*=1.-smoothstep(.78,1.,uPortal);
    ring=exp(-abs(d+wob-R)/5.)*(1.-smoothstep(.55,1.,uPortal))*min(1.,uPortal*9.);
  }
  vec3 rc=mix(vec3(.62,.45,1.),vec3(1.,.78,.38),.45);
  gl_FragColor=vec4(c*a+rc*ring*.85,max(a,ring*.85));
}`,fx="varying vec2 vP; uniform vec2 uRes; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=vec2(w.x+uRes.x*.5,uRes.y*.5-w.y); gl_Position=projectionMatrix*viewMatrix*w; }",px=`
precision highp float; varying vec2 vP; uniform float uTime,uAmt,uFlash,uScale,uEye,uRed; uniform vec2 uRes; uniform float uY,uX,uBoltX,uBagX,uLeak; uniform vec3 uRip[3];
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  float dy=vP.y-uY; float s=uScale;
  if(dy<-30.*s) discard;
  float depth=max(dy,0.)/max(uRes.y-uY,1.);
  float wave=n(vec2(vP.x/(46.*s),dy/(5.*s)-uTime*.7))-.5;
  float x=vP.x+wave*16.*s*(.3+depth);
  float fade=smoothstep(-30.*s,8.*s,dy)*(1.-smoothstep(.45,1.,depth));
  float pool=exp(-pow((x-uRes.x*.5)/(uRes.x*.34),2.)-pow((dy-24.*s)/(70.*s),2.));
  vec3 c=vec3(.30,.19,.62)*pool*uAmt*(.45+.55*n(vec2(x/(90.*s),dy/(9.*s))));
  for(int i=0;i<3;i++){                                  /* eyes and bolt reflected in wet stone */
    float ex=i==0?uX-25.*s:i==1?uX+25.*s:uBoltX;
    float wdt=i==2?26.*s:7.*s; float amp=i==2?uFlash*.8:uEye;
    c+=(i==2?vec3(.62,.48,1.):mix(vec3(.8,.7,1.),vec3(1.,.2,.3),uRed))*exp(-pow((x-ex)/wdt,2.))*amp*exp(-depth*3.)*step(0.,dy)*(.55+.45*wave);
  }
  c+=vec3(.55,.34,1.)*exp(-pow((x-uBagX)/(52.*s),2.)-pow(dy/(34.*s),2.))*uLeak*.6;
  for(int i=0;i<3;i++){                                  /* each spark leaves a ring, closer than the last */
    float age=uRip[i].z; if(age<0.||age>2.4) continue;
    vec2 q=vec2(vP.x-uRip[i].x,(vP.y-uRip[i].y)*3.6);
    float r=length(q), R=age*190.*s;
    c+=mix(vec3(.55,.38,1.),vec3(1.,.76,.36),.35)*exp(-abs(r-R)/(2.6*s))*pow(1.-age/2.4,2.)*.8;
  }
  gl_FragColor=vec4(c*fade,1.);
}`,mx="attribute float aU,aV,aW; varying float vU,vV,vW; void main(){ vU=aU; vV=aV; vW=aW; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",gx=`varying float vU,vV,vW; uniform vec3 uCore,uHalo; uniform float uAlpha,uProg;
void main(){
  float show=1.-smoothstep(uProg-.012,uProg+.012,vU); if(uProg>=1.)show=1.;
  float v=abs(vV); float core=1.-smoothstep(.10,.20,v); float halo=pow(max(0.,1.-v),2.6)*.6;
  float head=uProg<1.?exp(-abs(uProg-vU)*26.):0.;
  vec3 c=uHalo*halo+uCore*core+vec3(1.)*head*(core+halo);
  gl_FragColor=vec4(c,(core+halo)*show*uAlpha*vW);
}`;function Ns(i,e,t=16051967,n=9133302){let s=i.add(new Lt),r=new Float32Array(e*4*3),a=new Float32Array(e*4),o=new Float32Array(e*4),c=new Float32Array(e*4),l=new Uint16Array(e*6);for(let x=0;x<e;x++){let _=x*4;l.set([_,_+1,_+2,_+2,_+1,_+3],x*6),o.set([-1,1,-1,1],_)}let d=(x,_)=>new Ct(x,_).setUsage(Tc);s.setAttribute("position",d(r,3)),s.setAttribute("aU",d(a,1)),s.setAttribute("aV",d(o,1)),s.setAttribute("aW",d(c,1)),s.setIndex(new Ct(l,1));let h=i.add(new Dt({vertexShader:mx,fragmentShader:gx,transparent:!0,depthWrite:!1,blending:_n,side:xn,uniforms:{uCore:{value:hi(t)},uHalo:{value:hi(n)},uAlpha:{value:0},uProg:{value:1}}})),u=new pt(s,h);u.frustumCulled=!1,u.renderOrder=5;let f=0;return{mesh:u,u:h.uniforms,begin(){f=0},seg(x,_,m,g,y,A,M,w,b,p=1){if(f>=e)return;let v=m-x,L=g-_,R=Math.hypot(v,L)||1;v/=R,L/=R;let U=A*.12,V=f*4;x-=v*U,_-=L*U,m+=v*U,g+=L*U,r.set([x-L*A,_+v*A,y,x+L*A,_-v*A,y,m-L*M,g+v*M,y,m+L*M,g-v*M,y],V*3),a[V]=a[V+1]=w,a[V+2]=a[V+3]=b,c[V]=c[V+1]=c[V+2]=c[V+3]=p,f++},end(){s.setDrawRange(0,f*6);for(let x in s.attributes)s.attributes[x].needsUpdate=!0}}}var xx=`
attribute vec4 aSeed; attribute vec2 aFrom,aTo;
uniform float uTime,uProg,uDpr,uMode,uAlpha,uFlash; uniform vec2 uRes,uPointer;
varying float vA; varying float vGold;
void main(){
  vec2 p; float size, a;
  if(uMode<.5){                                  /* living dust: drifts, gathers light, shies from the pointer */
    float depth=aSeed.z;
    p=vec2(fract(aSeed.x+sin(uTime*.07+aSeed.w*6.)*.03+uTime*.004*(depth-.5)),fract(aSeed.y-uTime*(.004+.012*depth)))*uRes;
    vec2 d=p-uPointer; float l=length(d); p+=d/max(l,1.)*max(0.,110.-l)*.45*depth;
    float twinkle=.5+.5*sin(uTime*(.6+aSeed.w*2.)+aSeed.x*40.);
    size=.8+depth*depth*3.4; a=(.10+.34*twinkle*depth)+uFlash*.55*depth+max(0.,1.-l/170.)*.3;
  } else {                                       /* signature: K sigil -> wordmark */
    float t=clamp((uProg-aSeed.x*.34)/.66,0.,1.); float e=t*t*(3.-2.*t);
    p=mix(aFrom,aTo,e);
    float sw=sin(e*3.14159);
    p+=vec2(cos(aSeed.y*6.28+e*5.),sin(aSeed.y*6.28+e*5.))*sw*(18.+aSeed.z*86.);
    size=1.4+aSeed.z*2.2+sw*1.6; a=smoothstep(0.,.06,uProg)*(.55+.45*aSeed.w);
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x-uRes.x*.5,uRes.y*.5-p.y,0.,1.);
  gl_PointSize=size*uDpr; vA=a*uAlpha; vGold=step(.84,aSeed.w);
}`,_x=`varying float vA; varying float vGold; void main(){ float d=length(gl_PointCoord-.5);
 gl_FragColor=vec4(mix(vec3(.72,.60,1.),vec3(1.,.77,.36),vGold),smoothstep(.5,.08,d)*vA); }`;function cd(i,e,t){let n=i.add(new Lt),s=new Float32Array(e*4);for(let o=0;o<s.length;o++)s[o]=Nt(o*1.37+t*11);n.setAttribute("position",new Ct(new Float32Array(e*3),3)),n.setAttribute("aSeed",new Ct(s,4)),n.setAttribute("aFrom",new Ct(new Float32Array(e*2),2)),n.setAttribute("aTo",new Ct(new Float32Array(e*2),2));let r=i.add(new Dt({vertexShader:xx,fragmentShader:_x,transparent:!0,depthWrite:!1,depthTest:!1,blending:_n,uniforms:{uTime:{value:0},uProg:{value:0},uDpr:{value:1},uMode:{value:t},uAlpha:{value:0},uFlash:{value:0},uRes:{value:new Re(1,1)},uPointer:{value:new Re(-999,-999)}}})),a=new Oi(n,r);return a.frustumCulled=!1,a.renderOrder=6,{pts:a,u:r.uniforms,g:n,count:e}}var hd=[[.13,0,.13,1],[.86,0,.19,.63],[.45,.42,.86,1]];function ud(i,e,t){let n=new bt,s=new bt,r=i.add(new Yt(2,2)),a=new Bi(-1,1,1,-1,0,1),o=new si,c=i.add(new Dt({vertexShader:ld,fragmentShader:ux,defines:{OCT:e.octaves},uniforms:{uTime:{value:0},uLit:{value:0},uFlash:{value:0},uSignal:{value:0},uEnergy:{value:0},uRed:{value:0},uAspect:{value:1},uFlashPos:{value:new Re(.5,.3)}}}));o.add(new pt(r,c));let l=i.add(new jt(4,4,{depthBuffer:!1})),d=i.add(new Dt({vertexShader:ld,fragmentShader:dx,depthTest:!1,depthWrite:!1,blending:wr,blendSrc:Gi,blendDst:Ar,uniforms:{uMap:{value:l.texture},uDark:{value:1},uPortal:{value:0},uTime:{value:0},uRes:{value:new Re},uCenter:{value:new Re}}})),h=new pt(r,d);h.frustumCulled=!1,h.renderOrder=-10,n.add(h);let u=i.add(new Dt({vertexShader:fx,fragmentShader:px,depthTest:!1,depthWrite:!1,blending:wr,blendSrc:Gi,blendDst:Gi,blendSrcAlpha:go,blendDstAlpha:Gi,uniforms:{uTime:{value:0},uAmt:{value:0},uFlash:{value:0},uScale:{value:1},uEye:{value:0},uRed:{value:0},uRes:{value:new Re},uY:{value:0},uX:{value:0},uBoltX:{value:0},uBagX:{value:0},uLeak:{value:0},uRip:{value:[new B(0,0,-1),new B(0,0,-1),new B(0,0,-1)]}}})),f=new pt(i.add(new Yt(1,1)),u);f.renderOrder=-5,f.frustumCulled=!1,n.add(f);let x=Ns(i,96);s.add(x.mesh);let _=cd(i,e.dust,0),m=cd(i,e.sign,1);s.add(_.pts,m.pts);let g=new bt;s.add(g);let y=[0,1,2].map(()=>{let N=Ns(i,16,16773584,9133302);return g.add(N.mesh),N}),A=Ns(i,120,16041066,8014352);g.add(A.mesh);let M=Ns(i,120,12163839,4858544);g.add(M.mesh);let w=qi(i,384,384,N=>{N.font=`800 320px ${t.latin}`;let I=N.measureText("K"),q=I.actualBoundingBoxLeft+I.actualBoundingBoxRight,H=I.actualBoundingBoxAscent+I.actualBoundingBoxDescent;N.translate(32,32),N.scale(320/q,320/H);let ie=N.createLinearGradient(0,0,q,H);ie.addColorStop(0,"#fbf7ff"),ie.addColorStop(.55,"#cbb8ff"),ie.addColorStop(1,"#8b5cf6"),N.fillStyle=ie,N.fillText("K",I.actualBoundingBoxLeft,I.actualBoundingBoxAscent)}),b=i.add(new An({map:w,transparent:!0,opacity:0,depthWrite:!1,depthTest:!1,toneMapped:!1})),p=new pt(i.add(new Yt(1,1)),b);p.renderOrder=4,g.add(p);let v=1,L=1,R=-1,U={x:0,y:0,w:1,h:1},V=N=>N-v/2,O=N=>L/2-N;function Y(N,I,q){U.h=q*1.02,U.w=U.h*.96,U.x=N-U.w/2,U.y=I-U.h/2}function ee(N,I,q,H,ie,he,P,Z,j,$,se,xe,Le){let me=I,De=q,Oe=H-I,Ee=ie-q,Ke=Math.hypot(Oe,Ee)||1,it=-Ee/Ke,Et=Oe/Ke;for(let Ve=1;Ve<=P;Ve++){let lt=Ve/P,at=Ve<P?(Nt($+Ve*3.1)-.5)*Z+(Nt($+Ve*7.7)-.5)*Z*.4:0,xt=I+Oe*lt+it*at,St=q+Ee*lt+Et*at;N.seg(me,De,xt,St,he,j,j,gt(se,xe,(Ve-1)/P),gt(se,xe,lt),Le),me=xt,De=St}}function G(N,I){if(N.boltSeed===R)return;R=N.boltSeed;let q=-140,H=(I-q)/I,ie=V(N.boltX)*H,he=O(N.boltY)*H,P=ie+(Nt(R)-.5)*v*.28,Z=O(-20)*H;x.begin();let j=P,$=Z,se=9;for(let xe=1;xe<=se;xe++){let Le=xe/se,me=xe<se?gt(P,ie,Le)+(Nt(R+xe)-.5)*74:ie,De=gt(Z,he,Le)+(xe<se?(Nt(R+xe+40)-.5)*24:0);if(ee(x,j,$,me,De,q,4,26,18-Le*6,R*3+xe*13,0,0,1),xe===3||xe===6){let Oe=xe===3?1:-1,Ee=me+Oe*v*(.08+Nt(R+xe)*.1),Ke=De-L*(.08+Nt(R+xe*2)*.12);ee(x,me,De,Ee,Ke,q,9,44,8.5,R+xe*91,0,0,.6)}j=me,$=De}x.end()}function F(N,I,q){let H=N.sigilA>.001;if(g.visible=H,!H)return;let ie=N.sigilX,he=N.sigilY,P=1+N.portal*5,Z=N.sigilR*P;Y(ie,he,N.sigilR);let j=N.sigil;y.forEach((Le,me)=>{let De=mt((j-me*.29)/.36),Oe=hd[me],Ee=(1-et((j-me*.29-.2)/.25))*(1-et((j-.8)/.18))*N.sigilR*.1*(q?0:1);Le.begin(),ee(Le,V(U.x+Oe[0]*U.w),O(U.y+Oe[1]*U.h),V(U.x+Oe[2]*U.w),O(U.y+Oe[3]*U.h),0,14,Ee,N.sigilR*.24,me*31+Math.floor(I*18),0,1,1),Le.end(),Le.u.uProg.value=De,Le.u.uAlpha.value=De>0?N.sigilA*(1-et((j-.86)/.14)):0});let $=(Le,me,De,Oe)=>{Le.begin();for(let Ee=0;Ee<120;Ee++){let Ke=-Math.PI/2+Ee/120*Math.PI*2*Oe,it=-Math.PI/2+(Ee+1)/120*Math.PI*2*Oe;Le.seg(V(ie)+Math.cos(Ke)*me,O(he)-Math.sin(Ke)*me,V(ie)+Math.cos(it)*me,O(he)-Math.sin(it)*me,0,De,De,Ee/120,(Ee+1)/120)}Le.end()};$(A,Z,N.sigilR*.06,1),$(M,Z*.9,N.sigilR*.035,-1),A.u.uProg.value=et((j-.35)/.65),A.u.uAlpha.value=j>.35?N.sigilA*Math.max(0,Math.min(1,(1-j)*8)):0,M.u.uProg.value=et((j-.55)/.45),M.u.uAlpha.value=j>.55?N.sigilA*0:0;let se=U.w*384/320,xe=U.h*384/320;p.position.set(V(ie),O(he),0),p.scale.set(se,xe,1),b.opacity=et((j-.82)/.18)*N.sigilA}return{background:n,foreground:s,dust:_,sign:m,bolt:x,floor:u,resize(N,I,q){v=N,L=I,R=-1,l.setSize(Math.max(2,Math.round(N*q)),Math.max(2,Math.round(I*q))),c.uniforms.uAspect.value=N/I,d.uniforms.uRes.value.set(N,I),u.uniforms.uRes.value.set(N,I),_.u.uRes.value.set(N,I),m.u.uRes.value.set(N,I),f.scale.set(N*1.1,I,1),f.position.set(0,-I*.5+I*.02,0)},setSignature(N,I){Y(N.sigilX,N.sigilY,N.sigilR);let q=m.g.attributes.aFrom,H=m.g.attributes.aTo,ie=I.length/2;for(let he=0;he<m.count;he++){let P=hd[he%3],Z=Nt(he*2.3),j=U.w*.09;q.setXY(he,U.x+gt(P[0],P[2],Z)*U.w+(Nt(he+9)-.5)*j,U.y+gt(P[1],P[3],Z)*U.h+(Nt(he+19)-.5)*j);let $=ie?Math.floor(Nt(he*5.9+3)*ie):0;H.setXY(he,I[$*2]||N.sigilX,I[$*2+1]||N.sigilY)}q.needsUpdate=H.needsUpdate=!0},update(N,I,q,H,ie,he,P){let Z=I.dark>.001;if(h.visible=Z||I.portal>0&&I.portal<1,f.visible=I.floor>.001,h.visible){let j=c.uniforms;j.uTime.value=P?3:H,j.uLit.value=I.lit,j.uFlash.value=I.flash,j.uSignal.value=I.signal,j.uEnergy.value=I.energy,j.uRed.value=I.red,j.uFlashPos.value.set(I.flashX,I.flashY),N.setRenderTarget(l),N.render(o,a),N.setRenderTarget(null);let $=d.uniforms;$.uDark.value=Z?1:0,$.uPortal.value=I.portal,$.uTime.value=H,$.uCenter.value.set(I.sigilX,I.sigilY)}I.boltA>.01&&G(I,he),x.mesh.visible=I.boltA>.01,x.u.uAlpha.value=I.boltA,_.pts.visible=Z&&I.chrome>.01,_.u.uTime.value=H,_.u.uDpr.value=ie,_.u.uFlash.value=I.flash,_.u.uAlpha.value=I.chrome,_.u.uPointer.value.set(q.px,q.py),m.pts.visible=I.formA>.001&&I.portal===0,m.u.uProg.value=I.form,m.u.uAlpha.value=I.formA,m.u.uDpr.value=ie,m.u.uTime.value=H,F(I,H,P)}}}var vx=`
attribute vec4 aSeed; uniform float uTime,uAmt,uDpr,uScale; varying float vA; varying float vGold;
void main(){
  float life=fract(aSeed.x+uTime*(.18+aSeed.y*.22));
  float ang=aSeed.z*6.2831+uTime*(3.2-life*1.6)+life*5.;
  float rad=(6.+life*life*74.*aSeed.w)*uAmt;
  vec3 p=vec3(cos(ang)*rad, life*118.*uAmt, sin(ang)*rad*.45);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=(1.6+aSeed.w*3.)*uDpr*uScale*(1.-life*.5);
  vA=uAmt*sin(life*3.14159)*(.25+.6*life); vGold=step(.86,aSeed.y);
}`,yx=`varying float vA; varying float vGold;
void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d)*vA;
 gl_FragColor=vec4(mix(vec3(.68,.52,1.),vec3(1.,.78,.36),vGold),a); }`;function dd(i,e,t,n,s,r){let a=P=>i.add(P),o=(P,Z,j,$)=>a(new Ds(P,Z,j,4,$)),c=(P,Z,j,$=0,se=0,xe=0)=>{let Le=new pt(Z,j);return Le.position.set($,se,xe),P.add(Le),Le},l=new bt,d=i.add(new An({color:0})),h=hi(459535),u=hi(7028697);c(l,o(112,72,22,9),t),c(l,o(102,62,36,8),n),c(l,o(92,2,26,.9),d,0,30.6,0);let f=new mr,x=46,_=26;[[-x,-_,x,-_],[x,-_,x,_],[x,_,-x,_],[-x,_,-x,-_]].forEach(([P,Z,j,$])=>f.add(new Ms(new B(P,Z,18.4),new B(j,$,18.4)))),c(l,a(new xr(f,160,.55,5,!1)),t);let m=a(new yi(2.3,10,8)),g=o(17,17,39,5);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([P,Z])=>{c(l,g,t,P*47,Z*28,0),c(l,m,t,P*47,Z*28,20.2)});let y=o(13,7,6,2),A=[-36,-19,19,36].map(P=>c(l,y,t,P,33,18)),M=new bt;M.position.set(0,7,20),l.add(M),c(M,a(new En(21,22,6,48)),t).rotation.x=Math.PI/2,c(M,a(new En(17.5,17.5,7,48)),n).rotation.x=Math.PI/2;let w=o(1.6,4,2,.6);for(let P=0;P<12;P++){let Z=P/12*Math.PI*2,j=c(M,w,t,Math.sin(Z)*19.6,Math.cos(Z)*19.6,3.4);j.rotation.z=-Z,P%4===0&&j.scale.set(1.7,1.4,1)}let b=qi(i,128,128,P=>{P.fillStyle="#fff",P.textAlign="center",P.textBaseline="middle",P.font=`800 92px ${s.latin}`,P.fillText("K",64,68)}),p=i.add(new An({map:b,transparent:!0,color:14264650,toneMapped:!1})),v=c(M,a(new Yt(27,27)),p,0,0,3.8),L=qi(i,256,64,P=>{P.fillStyle="#fff",P.textAlign="center",P.textBaseline="middle",P.direction="rtl",P.font=`500 40px ${s.arabic}`,P.fillText("\u0627\u0633\u062A\u062C\u0627\u0628\u0629",128,34)}),R=i.add(new An({map:L,transparent:!0,opacity:0,toneMapped:!1}));c(l,a(new Yt(56,14)),R,0,-21,18.8);let U=new bt;U.position.set(0,37,-18),l.add(U),c(U,o(112,11,40,4.5),t,0,0,18),c(U,o(94,3,30,1.4),n,0,5.4,18),c(U,o(96,3,30,1.4),n,0,-5.6,18),[-11,11].forEach(P=>c(U,o(84,1.2,1.4,.5),t,0,-7.2,18+P)),c(U,a(new Rn(7,1.1,8,32)),t,0,-7.2,18).rotation.x=Math.PI/2,c(U,a(new Rn(19,4,12,32,Math.PI)),t,0,6,18),[-19,19].forEach(P=>c(U,o(10,6,10,2),t,P,7,18));let V=P=>i.add(new An({color:11832575,transparent:!0,opacity:0,blending:_n,depthWrite:!1,toneMapped:!1,...P})),O=V({}),Y=i.add(new _i({map:e,color:9133302,transparent:!0,opacity:0,blending:_n,depthWrite:!1}));c(l,a(new Yt(98,2.6)),O,0,32.2,19.6);let ee=new Fi(Y);ee.position.set(0,34,24),ee.scale.set(220,110,1),l.add(ee);let G=qi(i,64,128,P=>{let Z=P.createLinearGradient(0,128,0,0);Z.addColorStop(0,"rgba(255,255,255,.9)"),Z.addColorStop(1,"rgba(255,255,255,0)"),P.fillStyle=Z,P.filter="blur(5px)",P.beginPath(),P.moveTo(20,128),P.lineTo(44,128),P.lineTo(60,6),P.lineTo(4,6),P.fill()}),F=V({map:G,color:9133302});c(l,a(new Yt(130,170)),F,0,116,-4);let N=a(new Lt),I=new Float32Array(r*4);for(let P=0;P<I.length;P++)I[P]=Nt(P+5);N.setAttribute("position",new Ct(new Float32Array(r*3),3)),N.setAttribute("aSeed",new Ct(I,4));let q=i.add(new Dt({vertexShader:vx,fragmentShader:yx,transparent:!0,depthWrite:!1,blending:_n,uniforms:{uTime:{value:0},uAmt:{value:0},uDpr:{value:1},uScale:{value:1}}})),H=new Oi(N,q);H.position.set(0,30,6),H.frustumCulled=!1,l.add(H);let ie=Ns(i,40,16777215,9133302);ie.mesh.position.z=24,l.add(ie.mesh);let he=new oi(10185983,0,900,0);return he.position.set(0,46,110),l.add(he),{root:l,apply(P,Z,j,$,se){if(l.visible=P.see,!P.see)return;l.position.set(P.x-Z/2,j/2-P.y,0),l.scale.setScalar(Math.max(P.s,.001)),l.rotation.set(.34*P.lid,0,P.rz),A.forEach((Le,me)=>{Le.position.x=[-36,-19,19,36][me]+(me<2?-1:1)*P.bolts*9,Le.position.y=33-P.bolts*3.5}),M.rotation.z=-P.seal*Math.PI*2/3,v.rotation.z=-M.rotation.z,p.color.setHex(14264650).lerp(Mx,P.face),R.opacity=P.face,U.rotation.x=-1.95*P.lid,M.visible=!0,d.color.copy(h).lerp(u,P.lid),O.opacity=P.leak,Y.opacity=P.leak*(.5-.3*Math.min(1,P.lid)),F.opacity=P.lid>0?P.storm*.55:0,H.visible=P.storm>.001;let xe=q.uniforms;if(xe.uTime.value=$,xe.uAmt.value=P.storm,xe.uDpr.value=se,xe.uScale.value=P.s,he.intensity=P.leak*.8+P.storm*.5,ie.mesh.visible=P.storm>.3,ie.mesh.visible){let Le=Math.floor($*16);ie.begin();for(let me=0;me<3;me++){let De=(me-1)*14,Oe=32;for(let Ee=1;Ee<=9;Ee++){let Ke=(me-1)*(14+Ee*6)+(Nt(Le*3+me*17+Ee)-.5)*22,it=32+Ee*(8+Nt(Le+me)*4);ie.seg(De,Oe,Ke,it,0,5*(1-Ee/12),5*(1-Ee/12),0,0,Nt(Le+me*5)>.35?1:0),De=Ke,Oe=it}}ie.end(),ie.u.uAlpha.value=P.storm}}}}var Mx=new qe(16777215);var Ri=[440,659.25,987.77];function Hr({volume:i=.5,context:e}={}){let t=e?null:window.AudioContext||window.webkitAudioContext,n=e||new t,s=new Set,r=n.createDynamicsCompressor();r.threshold.value=-15,r.knee.value=12,r.ratio.value=8,r.attack.value=.003,r.release.value=.25;let a=n.createGain();a.gain.value=i,a.connect(r),r.connect(n.destination);let o=n.createDelay(1);o.delayTime.value=.27;let c=n.createGain();c.gain.value=.36;let l=n.createBiquadFilter();l.type="lowpass",l.frequency.value=2200,o.connect(c),c.connect(o),o.connect(l),l.connect(a);let d=n.createConvolver();{let G=n.sampleRate*2.8|0,F=n.createBuffer(2,G,n.sampleRate);for(let N=0;N<2;N++){let I=F.getChannelData(N),q=0;for(let H=0;H<G;H++)q+=(Math.random()*2-1-q)*.35,I[H]=q*Math.pow(1-H/G,2.8)}d.buffer=F}let h=n.createGain();h.gain.value=.7,d.connect(h),h.connect(a);let u=n.createBuffer(1,n.sampleRate*3,n.sampleRate);{let G=u.getChannelData(0);for(let F=0;F<G.length;F++)G[F]=Math.random()*2-1}let f=0,x=0,_=a,m=!1,g=G=>f+G;function y(G,F){s.add(G),G.onended=()=>{s.delete(G);try{G.disconnect(),F.forEach(N=>N.disconnect())}catch{}}}function A(G,F,N,I,q,H,ie){let he=g(F),P=n.createGain();P.gain.setValueAtTime(1e-4,he),P.gain.exponentialRampToValueAtTime(Math.max(N,2e-4),he+Math.min(ie,I*.9)),P.gain.exponentialRampToValueAtTime(1e-4,he+I),G.connect(P);let Z=[P],j=P;if(n.createStereoPanner){let se=n.createStereoPanner();se.pan.value=mt(q,-1,1),P.connect(se),j=se,Z.push(se)}let $=n.createGain();if($.gain.value=1-.7*H,j.connect($),$.connect(_),Z.push($),H>0){let se=n.createGain();se.gain.value=H,j.connect(se),se.connect(d),se.connect(o),Z.push(se)}return Z}function M(G,F,N,I,q="sine",H=0,ie=0,he=0,P=.005){if(H<x)return;let Z=n.createOscillator(),j=g(H);Z.type=q,Z.frequency.setValueAtTime(G,j),Z.frequency.exponentialRampToValueAtTime(Math.max(F,1),j+N),y(Z,A(Z,H,I,N,ie,he,P)),Z.start(j),Z.stop(j+N+.05)}function w(G,F,N,I,q,H=0,ie=0,he=0,P=.005,Z=1){if(H<x)return;let j=n.createBufferSource(),$=n.createBiquadFilter(),se=g(H);j.buffer=u,$.type=G,$.Q.value=Z,$.frequency.setValueAtTime(F,se),$.frequency.exponentialRampToValueAtTime(Math.max(N,1),se+I),j.connect($),y(j,[$,...A($,H,q,I,ie,he,P)]),j.start(se,Nt(H*13+F)*Math.max(0,u.duration-I-.1)),j.stop(se+I+.05)}let b=(G,F,N,I)=>{M(70,30,.25,N,"sine",G,F,I),M(150,55,.12,N*.5,"triangle",G,F,I),w("bandpass",3e3,2500,.06,N*.4,G,F,I)},p=G=>{M(420,180,.1,.35,"square",G,.3),w("bandpass",2500,1800,.07,.3,G,.3),M(1250,900,.08,.07,"triangle",G,.3)},v=(G,F,N=0)=>{w("bandpass",F,F*.8,.035,.32,G,N,0,.002,6),M(F*.42,F*.3,.05,.12,"square",G,N)},L=(G,F,N,I,q=0)=>{w("bandpass",5200,1500,.12,.16,G,q),w("lowpass",3500,70,I,N,G+F,q*.4,1,.02)},R=(G,F,N,I=0,q=.45,H=1.4)=>{M(F,F,H,N,"sine",G,I,q,.008),M(F*2.01,F*2,H*.45,N*.3,"sine",G,I,q),M(F*3.98,F*3.9,H*.18,N*.14,"sine",G,I,q),w("highpass",6e3,9e3,.09,N*.5,G,I,q)};function U(G,F){let N=n.createGain(),I=G,q=H=>{for(let ie=1;ie<I.length;ie++)if(H<=I[ie][0]){let he=I[ie-1],P=I[ie];return gt(he[1],P[1],mt((H-he[0])/(P[0]-he[0]||1)))}return I[I.length-1][1]};return N.gain.setValueAtTime(Math.max(1e-4,q(F)),n.currentTime),I.forEach(([H,ie])=>{H>F&&N.gain.linearRampToValueAtTime(Math.max(1e-4,ie),g(H))}),N.connect(_),N}function V(G=0){_=n.createGain(),_.connect(a),f=n.currentTime+.03-G,x=G-.02;let F=te.heartStop,N=te.end+1.5,I=U([[0,1e-4],[3.5,.2],[F-.05,.3],[F,1e-4],[te.shockEnd+.2,1e-4],[te.open+.6,.18],[te.slam,1e-4],[te.kLight,.02],[te.name,.28],[te.homeStart,.12],[te.end,1e-4]],G);[[38,.5,-.25],[39.5,.5,.25],[76,.2,-.5],[79.2,.2,.5],[2300,.006,0]].forEach(([$,se])=>{let xe=n.createOscillator(),Le=n.createGain();xe.frequency.value=$,Le.gain.value=se,$>1e3&&(xe.frequency.setValueAtTime($,n.currentTime),xe.frequency.linearRampToValueAtTime(3300,g(Math.max(F,G+.1)))),xe.connect(Le),Le.connect(I),y(xe,[Le]),xe.start(),xe.stop(g(N))});let q=U([[0,1e-4],[2,.035],[6,.06],[te.s3,.11],[F-.05,.05],[F,1e-4],[te.kLight,1e-4],[te.name+1,.04],[te.end,1e-4]],G),H=n.createBufferSource(),ie=n.createBiquadFilter(),he=n.createOscillator(),P=n.createGain();H.buffer=u,H.loop=!0,ie.type="bandpass",ie.frequency.value=420,ie.Q.value=.8,he.frequency.value=.13,P.gain.value=190,he.connect(P),P.connect(ie.frequency),H.connect(ie),ie.connect(q),y(H,[ie]),y(he,[P]),H.start(),he.start(),H.stop(g(N)),he.stop(g(N)),[[.5,1480,-.7],[1.9,1760,.6],[3.6,1318,-.2]].forEach(([$,se,xe])=>M(se,se*.995,.8,.035,"sine",$,xe,.95,.02)),w("lowpass",900,60,2.6,.22,1.2,-.6,1,.4),w("lowpass",700,60,2.8,.18,4.8,.7,1,.5);let Z=($,se)=>{M(62,36,.2,se,"sine",$),M(110,62,.12,se*.35,"triangle",$)},j=($,se,xe,Le,me)=>{for(let De=$;De<se;){let Oe=gt(xe,Le,(De-$)/(se-$));Z(De,me),M(55,34,.16,me*.7,"sine",De+.17),De+=60/Oe}};j(.6,te.eyesOff,44,58,.45),j(7.6,F,62,112,.5),w("bandpass",420,900,1.5,.1,4.2,0,.4,.6,3),sd.forEach($=>b($.t,$.pan,$.v,$.far)),L(te.s1,.9,.5,1.8,-.7),L(te.s2,.45,.55,1.8,.65),L(te.s3,.1,.7,2.2,0),R(te.s1+.05,Ri[0]/2,.035,-.5,.9),R(te.s2+.05,Ri[1]/2,.05,.5,.8),R(te.s3+.05,Ri[2]/2,.065,0,.7),M(130,55,.2,.5,"triangle",te.setDown+.55,.35),w("lowpass",1200,200,.12,.35,te.setDown+.55,.35),v(te.setDown+.6,3100,.35),te.knock.forEach(p),M(58,24,.9,.95,"sine",te.thud,.25),w("lowpass",420,70,.5,.5,te.thud,.25),M(300,1400,.8,.2,"sawtooth",te.shock,-.4),M(317,1530,.8,.2,"sawtooth",te.shock,.4),w("highpass",900,3e3,.5,.3,te.shock),M(48,24,.7,.6,"sine",te.shock),M(3100,3100,.9,.03,"sine",te.shockEnd,0,0,.05),[0,.07,.15,.22].forEach(($,se)=>v(te.unlock+$,2300+se*240,[-.45,-.2,.2,.45][se]));for(let $=0;$<6;$++)v(te.unlock+.32+$*.07,1500+$*60);M(180,420,.45,.07,"sawtooth",te.unlock+.3,0,.2,.1),v(te.unlock+.77,900),M(96,60,.3,.4,"sine",te.unlock+.77),w("bandpass",600,2200,.7,.42,te.open,0,.2,.2,12),w("bandpass",300,2600,1.1,.16,te.open+.1,-.3,.4,.5,2),w("bandpass",2400,500,1,.13,te.open+.2,.3,.4,.4,2),Ri.forEach(($,se)=>M($*2,$*2.04,.9,.035,"sine",te.open+.15+se*.12,se-1,.8,.2)),w("bandpass",200,4e3,1.05,.45,te.pull,0,0,1),M(150,40,.3,.6,"square",te.slam),w("lowpass",1500,200,.2,.5,te.slam),M(880,860,.5,.05,"triangle",te.slam,0,.5),te.stroke.forEach(($,se)=>{w("highpass",2500,7e3,.3,.12,$,(se-1)*.5),R($+.02,Ri[se],.17,(se-1)*.55,.5,1.8)}),w("highpass",300,5e3,.6,.15,te.name-.55,0,0,.53),L(te.name,.1,.75,2.6),M(46,22,1.8,.85,"sine",te.name),[110,164.81,246.94].forEach(($,se)=>M($,$*.99,2.8,.17-se*.03,"triangle",te.name+.02,(se-1)*.4,.35,.08)),w("bandpass",500,3200,1.4,.12,te.homeStart,0,.5,.9,2),[523.25,659.25,783.99].forEach(($,se)=>M($,$,1.5,.13,"sine",te.homeStart+.55+se*.04,(se-1)*.3,.3,.12)),R(te.end-.35,1046.5,.08,0,.5,1.2)}function O(G,F,N){let I=n.currentTime;G.cancelScheduledValues(I),G.setValueAtTime(G.value,I),G.linearRampToValueAtTime(F,I+N)}function Y(G=.12){let F=_;if(F===a)return;O(F.gain,0,G),_=a;let N=n.currentTime+G+.02;s.forEach(I=>{try{I.stop(N)}catch{}}),setTimeout(()=>{try{F.disconnect()}catch{}},(G+.1)*1e3)}function ee(G=0){m||(f=n.currentTime+.02,x=-1,Ri.forEach((F,N)=>R(N*.07,F*2,.045,G,.3,.5)))}return{context:n,schedule:V,stop:Y,spark:ee,setMuted(G){m||O(a.gain,G?0:i,.15)},suspend:()=>m||!n.suspend?Promise.resolve():n.suspend().catch(()=>{}),resume:()=>m||!n.resume?Promise.resolve():n.resume().catch(()=>{}),get running(){return n.state==="running"},get activeSources(){return s.size},get closed(){return m},close(G=.12){if(!m){m=!0;try{O(a.gain,0,Math.max(G,.05))}catch{}setTimeout(()=>{s.forEach(F=>{try{F.stop()}catch{}}),s.clear(),n.close&&n.close().catch(()=>{})},G*1e3+60)}}}}var Jc=`/* Scoped inside the experience's shadow root. Nothing here reaches the host page. */
:host { all: initial; }
.kx-root, .kx-root * { box-sizing: border-box; }
.kx-root { position: fixed; inset: 0; z-index: var(--kx-z-home); pointer-events: none; overflow: hidden;
  font-family: 'kx-plex', 'IBM Plex Sans Arabic', system-ui, sans-serif; color: #f4f0ff; -webkit-tap-highlight-color: transparent; }
.kx-root.kx-open { z-index: var(--kx-z); pointer-events: auto; overscroll-behavior: none; touch-action: none; }
.kx-root [hidden] { display: none !important; }
.kx-stage { position: absolute; inset: 0; outline: none; }
.kx-backstop { position: absolute; inset: 0; background: var(--kx-site, #000); }
.kx-canvas-slot { position: absolute; inset: 0; pointer-events: none; }
.kx-canvas { position: absolute; left: 0; top: 0; display: block; pointer-events: none; }
.kx-root:not(.kx-open) .kx-stage > :not(.kx-canvas-slot) { display: none; }

.kx-rain { position: absolute; inset: -130px 0 0; opacity: 0; pointer-events: none;
  background: repeating-linear-gradient(101deg, transparent 0 37px, #cbb8ff24 37px 38px, transparent 38px 89px);
  -webkit-mask-image: repeating-linear-gradient(180deg, #000 0 34px, transparent 34px 130px); mask-image: repeating-linear-gradient(180deg, #000 0 34px, transparent 34px 130px);
  animation: kx-rain .28s linear infinite; }
@keyframes kx-rain { to { transform: translate(-24px, 130px); } }
.kx-grain { position: absolute; inset: -60px; opacity: 0; pointer-events: none; animation: kx-grain .7s steps(6) infinite;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"); }
@keyframes kx-grain { 0%,100% { transform: translate(0,0); } 20% { transform: translate(-37px,21px); } 40% { transform: translate(29px,-43px); } 60% { transform: translate(-52px,-12px); } 80% { transform: translate(17px,38px); } }
.kx-vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 50%, transparent 46%, #000c 100%); }
.kx-bar { position: absolute; left: 0; right: 0; height: 7%; background: #000; pointer-events: none; }
.kx-bar-top { top: 0; } .kx-bar-bottom { bottom: 0; }

.kx-name { position: absolute; top: 36%; left: 0; right: 0; margin: 0; z-index: 2; opacity: 0; pointer-events: none; text-align: center; unicode-bidi: isolate;
  font: 800 min(calc(var(--kx-w, 100vw) * .155), 112px, calc(var(--kx-h, 100vh) * .15))/1.05 'kx-inter', system-ui, sans-serif; letter-spacing: 0; }
.kx-name span { display: inline-block; margin: 0 .008em; padding: 0 .004em; color: #e9e1ff;
  background: linear-gradient(178deg, #fff 18%, #cbb8ff 52%, #f1ddb0 62%, #9d86dc 88%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.kx-name span:last-child { background: none; -webkit-text-fill-color: #8b5cf6; color: #8b5cf6; }
.kx-tag { position: absolute; top: calc(36% + min(calc(var(--kx-w, 100vw) * .155), 112px, calc(var(--kx-h, 100vh) * .15)) * 1.14); left: 0; right: 0; margin: 0; z-index: 2; opacity: 0; pointer-events: none; text-align: center;
  font-weight: 500; font-size: clamp(14px, calc(var(--kx-w, 100vw) * .026), 24px); word-spacing: .25em; color: #e3c98d; text-shadow: 0 0 18px #8b5cf699; }
.kx-whisper { position: absolute; left: 0; right: 0; top: 76%; margin: 0; z-index: 2; opacity: 0; pointer-events: none; text-align: center;
  font-size: clamp(16px, 2.8vw, 26px); color: #bcaee6; text-shadow: 0 0 18px #8b5cf6; }

/* Gate + controls: owner palette only (04_COLOR_SYSTEM, --knoux-1..9).
   The film scene above (.kx-name/.kx-tag/.kx-whisper, --kx-site) keeps its
   original V3 colours; only the gate chrome is rationalised here. */
.kx-gate, .kx-controls {
  --kx-c0: #080611; --kx-c1: #0d0a1b; --kx-c2: #100c23; --kx-c3: #201438;
  --kx-c4: #190e2c; --kx-c5: #281b49; --kx-c6: #8a5cf3; --kx-c7: #ceb3fa; --kx-c8: #e5a63b;
}
.kx-gate { position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; text-align: center; padding: 20px; pointer-events: none; color: var(--kx-c7); }
.kx-gate p { margin: 0; }
.kx-mark { position: relative; width: clamp(84px, calc(var(--kx-h, 100vh) * .17), 128px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
  border: 1px solid rgba(229,166,59,.67); background: radial-gradient(circle at 50% 42%, rgba(32,20,56,.72), rgba(13,10,27,.55) 68%, rgba(8,6,17,.35));
  box-shadow: 0 0 44px rgba(138,92,243,.27), inset 0 0 28px rgba(138,92,243,.13); animation: kx-pulse 2.8s ease-in-out infinite; }
.kx-mark::before { content: ''; position: absolute; inset: 7px; border-radius: 50%; border: 1px solid rgba(138,92,243,.33); }
.kx-mark::after { content: ''; position: absolute; inset: -1px; border-radius: 50%; background: conic-gradient(from 0deg, transparent 0 78%, #e5a63b 92%, transparent);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 0); mask: radial-gradient(farthest-side, transparent calc(100% - 2px), #000 0); animation: kx-orbit 4.5s linear infinite; }
.kx-mark-svg { position: relative; z-index: 1; width: 42%; height: auto; max-height: 60%; display: block; filter: drop-shadow(0 0 10px rgba(138,92,243,.55)); }
@keyframes kx-pulse { 50% { box-shadow: 0 0 70px rgba(138,92,243,.53), inset 0 0 34px rgba(138,92,243,.27); } }
@keyframes kx-orbit { to { transform: rotate(360deg); } }
.kx-hint { font-size: 15px; color: var(--kx-c7); margin-top: 16px !important; }
.kx-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.kx-note { font-size: 12px; color: rgba(206,179,250,.72); max-width: 34ch; line-height: 1.7; }
.kx-btn, .kx-primary, .kx-enter, .kx-quiet, .kx-mute, .kx-pause, .kx-skip {
  font: 500 14px/1.4 'kx-plex', 'IBM Plex Sans Arabic', system-ui, sans-serif; color: var(--kx-c7);
  background: rgba(13,10,27,.82); border: 1px solid var(--kx-c5); border-radius: 12px;
  padding: 10px 20px; min-height: 44px; min-width: 44px; cursor: pointer; pointer-events: auto;
  box-shadow: inset 0 1px 0 rgba(206,179,250,.14), 0 8px 24px rgba(8,6,17,.45);
  transition: border-color .2s, background-color .2s, color .2s, box-shadow .2s, transform .18s; }
.kx-btn:hover, .kx-enter:hover, .kx-quiet:hover, .kx-mute:hover, .kx-pause:hover, .kx-skip:hover {
  border-color: var(--kx-c6); background: var(--kx-c3); color: var(--kx-c7);
  box-shadow: 0 0 22px rgba(138,92,243,.45), inset 0 1px 0 rgba(206,179,250,.2); }
.kx-btn:focus-visible, .kx-primary:focus-visible, .kx-enter:focus-visible, .kx-quiet:focus-visible, .kx-mute:focus-visible, .kx-pause:focus-visible, .kx-skip:focus-visible {
  outline: 2px solid var(--kx-c8); outline-offset: 3px; border-color: var(--kx-c6); }
.kx-btn:active, .kx-enter:active, .kx-quiet:active, .kx-mute:active, .kx-pause:active, .kx-skip:active {
  transform: scale(.96); border-color: var(--kx-c8); background: var(--kx-c4); box-shadow: 0 0 16px rgba(229,166,59,.35); }
.kx-btn:disabled, .kx-btn[aria-disabled="true"], .kx-primary:disabled, .kx-enter:disabled, .kx-quiet:disabled, .kx-mute:disabled, .kx-pause:disabled, .kx-skip:disabled {
  opacity: .45; cursor: not-allowed; transform: none; border-color: var(--kx-c5); background: var(--kx-c1); box-shadow: none; }
.kx-primary { border-color: var(--kx-c8); color: var(--kx-c8); background: linear-gradient(180deg, rgba(40,27,73,.92), rgba(25,14,44,.92)); }
.kx-primary:hover { border-color: var(--kx-c8); color: var(--kx-c7); background: linear-gradient(180deg, #281b49, #201438); box-shadow: 0 0 22px rgba(229,166,59,.4), inset 0 1px 0 rgba(206,179,250,.2); }
.kx-controls { position: absolute; z-index: 4; left: 0; right: 0; bottom: max(1.2%, env(safe-area-inset-bottom)); display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding-inline: 12px; pointer-events: none; }
.kx-controls .kx-btn, .kx-controls .kx-mute, .kx-controls .kx-pause, .kx-controls .kx-skip { font-size: 13px; padding: 8px 16px; min-height: 44px; background: rgba(8,6,17,.8); }
.kx-still { justify-content: flex-end; padding-bottom: calc(var(--kx-h, 100vh) * .09); }
.kx-still .kx-hint { display: none; }
/* With firstVisitOnly the reduced-motion still is the one gate a visitor ever
   sees, so the official KNOuX mark stays visible there as a small static crest
   at the top - clear of the sigil (top ~30% of the viewport) and of the mascot
   that sits above the enter button. The centred gate mark below is untouched. */
.kx-still .kx-mark { position: absolute; top: max(16px, env(safe-area-inset-top)); left: 50%; transform: translateX(-50%);
  width: clamp(52px, calc(var(--kx-h, 100vh) * .085), 80px); animation: none;
  box-shadow: 0 0 30px rgba(138,92,243,.22), inset 0 0 18px rgba(138,92,243,.1); }
.kx-still .kx-mark-svg { width: 52%; filter: drop-shadow(0 0 8px rgba(138,92,243,.5)); }
.kx-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .kx-btn, .kx-enter, .kx-quiet, .kx-mute, .kx-pause, .kx-skip { -webkit-backdrop-filter: blur(14px) saturate(1.3); backdrop-filter: blur(14px) saturate(1.3); background: linear-gradient(180deg, rgba(206,179,250,.10), rgba(13,10,27,.62)); }
  .kx-primary { background: linear-gradient(180deg, rgba(40,27,73,.86), rgba(25,14,44,.7)); }
  .kx-primary:hover { background: linear-gradient(180deg, rgba(40,27,73,.95), rgba(32,20,56,.9)); }
  .kx-controls .kx-btn, .kx-controls .kx-mute, .kx-controls .kx-pause, .kx-controls .kx-skip { background: rgba(8,6,17,.72); }
  .kx-controls .kx-btn:hover, .kx-controls .kx-mute:hover, .kx-controls .kx-pause:hover, .kx-controls .kx-skip:hover { background: rgba(32,20,56,.9); }
}

/* Reduced motion: no pulses, no orbit, no rain/grain - the still is static. */
@media (prefers-reduced-motion: reduce) {
  .kx-root *, .kx-root *::before, .kx-root *::after { animation: none !important; transition: none !important; }
  .kx-rain, .kx-grain { display: none; }
}
@media (max-height: 520px) { .kx-gate { gap: 6px; } .kx-hint { margin-top: 6px !important; } .kx-note { max-width: none; } .kx-name { top: 36%; }
  .kx-tag { top: calc(36% + min(calc(var(--kx-w, 100vw) * .155), 112px, calc(var(--kx-h, 100vh) * .15)) * 1.14); } }
@media (prefers-reduced-motion: reduce) { .kx-root * , .kx-root *::before, .kx-root *::after { animation: none !important; transition: none !important; } .kx-rain, .kx-grain { display: none; } }
@media (forced-colors: active) { .kx-name span { -webkit-text-fill-color: CanvasText; } }
`;var fd="data:font/woff2;base64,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";var pd="data:font/woff2;base64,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";var dl={latin:"'kx-inter', system-ui, sans-serif",arabic:"'kx-plex', 'IBM Plex Sans Arabic', system-ui, sans-serif"},Kc=0,Yi=null;async function md(){if(!window.FontFace||!document.fonts)return()=>{};Yi||(Yi=[new FontFace("kx-inter",`url(${fd})`,{weight:"800"}),new FontFace("kx-plex",`url(${pd})`,{weight:"500"})],Yi.forEach(e=>document.fonts.add(e))),Kc++,await Promise.race([Promise.all(Yi.map(e=>e.load().catch(()=>null))),new Promise(e=>setTimeout(e,1500))]);let i=!1;return()=>{i||(i=!0,--Kc<=0&&Yi&&(Yi.forEach(e=>document.fonts.delete(e)),Yi=null,Kc=0))}}var wx="0 0 312 532",Ax=["M 5 39 L 1 53 L 1 73 L 4 85 L 10 97 L 17 106 L 73 157 L 124 106 L 135 99 L 149 94 L 171 93 L 186 97 L 198 103 L 212 116 L 105 17 L 96 10 L 86 5 L 71 1 L 55 1 L 37 6 L 24 14 L 14 24 Z","M 200 104 L 199 105 L 187 98 L 172 94 L 154 94 L 139 98 L 125 106 L 20 211 L 9 228 L 5 242 L 4 254 L 5 264 L 9 277 L 17 291 L 28 302 L 41 310 L 59 315 L 80 314 L 100 306 L 108 300 L 210 198 L 218 187 L 222 178 L 225 167 L 226 152 L 224 140 L 217 123 L 213 119 L 213 117 L 200 106 Z","M 242 210 L 241 211 L 233 213 L 229 216 L 224 218 L 219 223 L 218 223 L 210 232 L 209 235 L 207 237 L 204 243 L 203 249 L 201 253 L 201 262 L 200 263 L 200 265 L 201 266 L 201 275 L 202 276 L 204 284 L 209 294 L 212 297 L 212 298 L 225 310 L 230 312 L 234 315 L 237 315 L 244 318 L 251 318 L 252 319 L 267 318 L 274 315 L 277 315 L 279 313 L 286 310 L 289 307 L 290 307 L 302 294 L 307 284 L 307 282 L 309 278 L 309 275 L 310 274 L 310 265 L 311 264 L 310 262 L 310 254 L 309 253 L 309 250 L 307 246 L 307 243 L 305 239 L 303 237 L 301 232 L 296 227 L 296 226 L 287 218 L 280 215 L 278 213 L 276 213 L 269 210 L 265 210 L 264 209 L 247 209 L 246 210 Z","M 204 325 L 186 314 L 169 310 L 150 311 L 130 319 L 123 324 L 19 428 L 9 444 L 5 458 L 4 470 L 5 480 L 9 493 L 18 508 L 28 518 L 39 525 L 60 531 L 80 530 L 100 522 L 109 515 L 209 415 L 216 406 L 223 391 L 225 382 L 225 363 L 219 344 L 211 332 Z"],Ex=`<svg class="kx-mark-svg" viewBox="${wx}" role="img" aria-label="KNOuX" focusable="false"><defs><linearGradient id="kx-mark-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ceb3fa"/><stop offset=".55" stop-color="#8a5cf3"/><stop offset="1" stop-color="#e5a63b"/></linearGradient></defs>${Ax.map(i=>`<path d="${i}" fill="url(#kx-mark-grad)"/>`).join("")}</svg>`,Rx=`
<div class="kx-root" dir="rtl" lang="ar">
  <div class="kx-stage" tabindex="-1">
    <div class="kx-backstop"></div>
    <div class="kx-canvas-slot"></div>
    <div class="kx-rain" aria-hidden="true"></div>
    <div class="kx-grain" aria-hidden="true"></div>
    <div class="kx-vig" aria-hidden="true"></div>
    <div class="kx-bar kx-bar-top" aria-hidden="true"></div>
    <div class="kx-bar kx-bar-bottom" aria-hidden="true"></div>
    <h2 class="kx-name" aria-label="KNOuX" dir="ltr"></h2>
    <p class="kx-tag"></p>
    <p class="kx-whisper" aria-live="polite"></p>
    <div class="kx-gate">
      <div class="kx-mark">${Ex}</div>
      <p class="kx-hint" id="kx-hint"></p>
      <div class="kx-row">
        <button type="button" class="kx-btn kx-primary kx-enter"></button>
        <button type="button" class="kx-btn kx-quiet"></button>
      </div>
      <p class="kx-note"></p>
    </div>
    <div class="kx-controls">
      <button type="button" class="kx-btn kx-mute" aria-pressed="false"></button>
      <button type="button" class="kx-btn kx-pause" aria-pressed="false"></button>
      <button type="button" class="kx-btn kx-skip"></button>
    </div>
    <p class="kx-status" role="status"></p>
  </div>
</div>`,Cx={dialog:"\u0645\u0642\u062F\u0645\u0629 KNOuX",tag:"\u0643\u0644 \u0628\u0631\u0642\u0629\u2026 \u0623\u0642\u0631\u0628",hint:"\u0627\u0636\u063A\u0637 K \u2014 \u0641\u064A\u0647 \u0635\u0648\u062A \u0648\u0645\u0641\u0627\u062C\u0622\u062A",hintStill:"\u0648\u0636\u0639 \u0627\u0644\u062D\u0631\u0643\u0629 \u0627\u0644\u0647\u0627\u062F\u0626\u0629",enter:"\u0627\u0628\u062F\u0623 \u0627\u0644\u0641\u064A\u0644\u0645",enterStill:"\u062F\u062E\u0648\u0644",quiet:"\u062F\u062E\u0648\u0644 \u0647\u0627\u062F\u0626",note:"\u064A\u062D\u062A\u0648\u064A \u0639\u0644\u0649 \u0648\u0645\u0636\u0627\u062A \u0636\u0648\u0626\u064A\u0629 \u0648\u0645\u0634\u0647\u062F \u0645\u0641\u0627\u062C\u0626 \xB7 \u0627\u0644\u062F\u062E\u0648\u0644 \u0627\u0644\u0647\u0627\u062F\u0626 \u064A\u062E\u0641\u0641\u0647\u0627",skip:"\u062A\u062E\u0637\u064A",mute:"\u0643\u062A\u0645 \u0627\u0644\u0635\u0648\u062A",unmute:"\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0635\u0648\u062A",pause:"\u0625\u064A\u0642\u0627\u0641 \u0645\u0624\u0642\u062A",resume:"\u0627\u0633\u062A\u0626\u0646\u0627\u0641"};function gd(i,{zIndex:e,homeZIndex:t,text:n}){let s={...Cx,...n},r=document.createElement("div");r.className="kx-host";let a=r.attachShadow({mode:"open"}),o=null;if(a.adoptedStyleSheets!==void 0&&window.CSSStyleSheet&&CSSStyleSheet.prototype.replaceSync&&(o=new CSSStyleSheet,o.replaceSync(Jc),a.adoptedStyleSheets=[o]),a.innerHTML=Rx,!o){let h=document.createElement("style");h.textContent=Jc,a.prepend(h)}let c=h=>a.querySelector(".kx-"+h),l={host:r,shadow:a,root:c("root"),stage:c("stage"),slot:c("canvas-slot"),rain:c("rain"),grain:c("grain"),vig:c("vig"),barTop:c("bar-top"),barBottom:c("bar-bottom"),name:c("name"),tag:c("tag"),whisper:c("whisper"),gate:c("gate"),hint:c("hint"),note:c("note"),enter:c("enter"),quiet:c("quiet"),controls:c("controls"),mute:c("mute"),pause:c("pause"),skip:c("skip"),status:c("status"),backstop:c("backstop")};l.root.style.setProperty("--kx-z",e),l.root.style.setProperty("--kx-z-home",t),[..."KNOuX."].forEach(h=>{let u=document.createElement("span");u.textContent=h,l.name.append(u)}),l.tag.textContent=s.tag,l.note.textContent=s.note,l.quiet.textContent=s.quiet,l.skip.textContent=s.skip,l.mute.textContent=s.mute,l.pause.textContent=s.pause,i.appendChild(r);function d(h){let u=[...l.name.children],f=l.stage.getBoundingClientRect(),x=[],_=document.createElement("canvas");_.width=_.height=Math.ceil(h*1.6);let m=_.getContext("2d",{willReadFrequently:!0});m.font=`800 ${h}px ${dl.latin}`,m.textBaseline="middle",m.textAlign="center",m.fillStyle="#fff";let g=Math.max(2,Math.round(h/40));return u.forEach(y=>{let A=y.getBoundingClientRect(),M=A.left-f.left+A.width/2,w=A.top-f.top+A.height/2;m.clearRect(0,0,_.width,_.height),m.fillText(y.textContent,_.width/2,_.height/2);let b=m.getImageData(0,0,_.width,_.height).data;for(let p=0;p<_.height;p+=g)for(let v=0;v<_.width;v+=g)b[(p*_.width+v)*4+3]>140&&x.push(M+v-_.width/2,w+p-_.height/2)}),x}return{el:l,text:s,wordmarkTargets:d,remove(){r.remove(),o&&(a.adoptedStyleSheets=[])}}}var jc=Object.freeze({container:null,mascotTarget:null,mascot:!0,reducedMotion:"system",audioEnabled:!0,volume:.5,captions:!0,quality:"auto",autoStart:!0,persist:!0,storageKey:"knoux_seen",storage:null,firstVisitOnly:!1,gateTimeout:2e4,safetyTimeout:45e3,zIndex:2147483e3,homeZIndex:900,walkOnClick:!1,idleKnock:!0,hideMascotWhen:'dialog[open],[aria-modal="true"]',inert:null,text:null,onReady:null,onStart:null,onComplete:null,onSkip:null,onStateChange:null,onError:null}),Qc={high:{dpr:2,rt:.4,octaves:5,dust:700,sign:3e3,storm:700,aa:!0},medium:{dpr:1.5,rt:.32,octaves:4,dust:450,sign:2200,storm:450,aa:!0},low:{dpr:1,rt:.24,octaves:3,dust:220,sign:1200,storm:240,aa:!1}};function Px(i){if(Qc[i])return i;let e=navigator.hardwareConcurrency||4,t=navigator.deviceMemory||4;return e<=2||t<=2?"low":e<=4||t<=4||Math.min(screen.width,screen.height)<500?"medium":"high"}var Ix='input,textarea,select,[contenteditable]:not([contenteditable="false"])';async function eh(i={}){let e={...jc,...i},t=(E,X)=>{try{e[E]&&e[E](X)}catch(W){console.error("[KNOuX] callback "+E,W)}};if(typeof window>"u"||typeof document>"u")throw new Error("[KNOuX] browser only");e.container||(e.container=document.body);let n=e.storage||{get:E=>{try{return localStorage.getItem(E)}catch{return null}},set:(E,X)=>{try{localStorage.setItem(E,X)}catch{}}},s=()=>!!(e.firstVisitOnly&&!(e.persist&&n.get(e.storageKey))),r=matchMedia("(prefers-reduced-motion: reduce)"),a=e.reducedMotion==="system"?r.matches:!!e.reducedMotion,o=null,c=null,l=null,d=rd(),h=new AbortController,u=(E,X,W,ce)=>E.addEventListener(X,W,{signal:h.signal,...ce}),f="idle",x=!1,_=!1,m=!1,g=!e.audioEnabled,y=null,A=0,M=0,w=0,b=0,p=0,v=0,L=0,R=0,U=performance.now(),V=!1,O=!1,Y="full",ee=null,G=0,F=performance.now(),N=0,I=0,q=-1e9,H=!1,ie=-1e9,he=null,P=[],Z={x:-999,y:-999,cx:-999,cy:-999,at:-1e9},j=1,$=1,se=0,xe=0,Le=1,me=1,De=0,Oe=0,Ee=null,Ke=null,it={play:en,skip:Zi,replay:Us,pause:Ci,resume:di,destroy:K,enterHome:pl,start:()=>en(),setMuted:de,setPresence:$n,setMascotTarget:oe,getState:()=>({state:f,paused:_,muted:g,reducedMotion:a,quiet:m,time:R,presence:Y,quality:Ve,pausedByHidden:O}),debug:null};function Et(E){E!==f&&(f=E,o&&(o.el.root.dataset.state=E),t("onStateChange",E))}let Ve=Px(e.quality),lt=Qc[Ve],at,xt,St,zt,k,Gt,ht,ut,Se,Tt,Ue,ke,C,S=Zn();async function J(){try{c=await md(),o=gd(e.container,{zIndex:e.zIndex,homeZIndex:e.homeZIndex,text:e.text}),l=new ll({alpha:!0,antialias:lt.aa,powerPreference:"high-performance"}),l.toneMapping=Er,l.toneMappingExposure=1.05,l.debug.checkShaderErrors=!0;let E=l.domElement;E.setAttribute("aria-hidden","true"),E.className="kx-canvas",o.el.slot.appendChild(E),u(E,"webglcontextlost",ge=>{ge.preventDefault(),Q(new Error("WebGL context lost"))}),at=new si,xt=new qt(30,1,10,4e4);let X=new Rs(l),W=new ul;W.traverse(ge=>{ge.isMesh&&ge.material.emissive&&ge.material.emissiveIntensity>1&&ge.material.emissive.setHex(ge.position.x>0?16767392:10190079)}),Se=d.add(X.fromScene(W,.04)),at.environment=Se.texture,W.dispose(),X.dispose(),Tt=ad(d),Gt=new yr(13351167,1378864,.9),ht=new br(16771524,1.6),ht.position.set(-1,1.2,1.5),ut=new oi(9133302,2,0,0),ut.position.set(260,120,-60),at.add(Gt,ht,ut),k=ud(d,lt,dl),St=od(d);let ce=d.add(new Hn({color:14722620,metalness:1,roughness:.3,clearcoat:.5})),ve=d.add(new Hn({color:1773624,metalness:.6,roughness:.34,clearcoat:.8}));zt=dd(d,Tt,ce,ve,dl,lt.storm),ke=d.add(new _i({map:Tt,color:0,transparent:!0,opacity:0,depthWrite:!1})),Ue=new Fi(ke),Ue.renderOrder=-1,at.add(k.background,Ue,St.root,zt.root,k.foreground),Me(),fe(),l.compile(at,xt)}catch(E){return Q(E),!1}return!0}function fe(){if(!l||x)return;let E=o.el.stage.getBoundingClientRect();j=Math.max(1,Math.round(E.width||innerWidth)),$=Math.max(1,Math.round(E.height||innerHeight)),se=E.left,xe=E.top,xt.aspect=j/$,Le=$/2/Math.tan(Math.PI/12),xt.position.set(0,0,Le),xt.updateProjectionMatrix(),me=Math.min(window.devicePixelRatio||1,lt.dpr),k.resize(j,$,lt.rt),ye(null),o.el.root.style.setProperty("--kx-h",$+"px"),o.el.root.style.setProperty("--kx-w",j+"px"),V&&_e(),f==="still"&&Ae(),Ht()}let le="";function ye(E){let X=l.domElement,W=E?Math.round(E.x):0,ce=E?Math.round(E.y):0,ve=E?Math.ceil(E.w):j,ge=E?Math.ceil(E.h):$,He=ve+"x"+ge+"@"+me;He!==le&&(le=He,l.setPixelRatio(me),l.setSize(ve,ge,!1),X.style.width=ve+"px",X.style.height=ge+"px"),X.style.transform=`translate(${W}px,${ce}px)`,E?xt.setViewOffset(j,$,W,ce,ve,ge):xt.clearViewOffset()}let pe={x:0,y:0,s:.45,ky:0,ok:!1,custom:!1};function ae(){let E=Ee&&Ee.isConnected?Ee.getBoundingClientRect():null;return E&&E.width&&E.height?(pe.s=mt(.45*E.width/110,.3,.7),pe.x=E.left-se+E.width/2,pe.y=E.top-xe-2-76*pe.s,pe.ky=E.top-xe+E.height/2,pe.ok=E.bottom>0&&E.top<innerHeight,pe.custom=!0):(pe.s=mt(Math.min(j,$)/1500,.3,.5),pe.x=100*pe.s+14,pe.y=$-76*pe.s-14,pe.ky=pe.y,pe.ok=!Ee,pe.custom=!1),pe}function oe(E){x||(Ee&&Ke&&Ee.removeEventListener("click",Ke),Ee=typeof E=="string"?document.querySelector(E):E||null,Ke=null,Ee&&(Ke=()=>{f==="home"&&(q=performance.now(),e.walkOnClick&&!a&&(I=1.8),y&&!g&&(y.resume(),y.spark(mt((pe.x/j-.5)*1.6,-1,1)),clearTimeout(N),N=setTimeout(()=>{y&&f==="home"&&y.suspend()},2e3)),Ht())},Ee.addEventListener("click",Ke)),Ht())}function Me(){oe(e.mascotTarget),u(window,"resize",fe),u(window,"pointermove",W=>{Z.cx=W.clientX,Z.cy=W.clientY,Z.x=W.clientX-se,Z.y=W.clientY-xe,Z.at=F=performance.now(),f==="home"&&Ht()},{passive:!0}),u(window,"scroll",()=>{f==="home"&&Ht()},{passive:!0,capture:!0}),u(document,"visibilitychange",()=>{document.hidden?(f==="film"&&!_&&(O=!0,Ci()),cancelAnimationFrame(A),A=0,clearTimeout(M)):(O&&(O=!1,di()),U=performance.now(),Ht())}),u(r,"change",W=>{e.reducedMotion==="system"&&(a=W.matches,f==="film"?Ye():f==="gate"?be():Ht())});let{el:E}=o;u(E.enter,"click",W=>{W.stopPropagation(),a?f==="still"?ct("reduced"):Ye():ze(!1)}),u(E.quiet,"click",W=>{W.stopPropagation(),a?ct("reduced"):ze(!0)}),u(E.backstop,"click",()=>{f==="gate"&&!a&&ze(!1)}),u(E.skip,"click",()=>Zi()),u(E.mute,"click",()=>de(!g)),u(E.pause,"click",()=>_?di():Ci()),u(E.root,"wheel",W=>{V&&W.preventDefault()},{passive:!1}),u(E.root,"touchmove",W=>{V&&W.preventDefault()},{passive:!1});let X=()=>{f==="film"&&!_&&!g&&y&&!y.closed&&!y.running&&(y.stop(),y.resume(),y.schedule(R))};u(E.root,"pointerdown",X),u(E.root,"keydown",X),u(E.root,"keydown",W=>{if(V){if(W.key==="Tab"){let ce=[E.enter,E.quiet,E.mute,E.pause,E.skip].filter(He=>He.offsetParent!==null);if(!ce.length)return;let ve=ce.indexOf(o.el.shadow.activeElement),ge=W.shiftKey?ve<=0?ce.length-1:ve-1:(ve+1)%ce.length;W.preventDefault(),ce[ge].focus();return}W.ctrlKey||W.metaKey||W.altKey||W.repeat||(W.code==="Escape"?(W.preventDefault(),W.stopPropagation(),s()||Zi()):W.code==="KeyK"&&f==="gate"?(W.preventDefault(),W.stopPropagation(),a?Ye():ze(!1)):W.code==="KeyM"?(W.preventDefault(),W.stopPropagation(),de(!g)):W.code==="KeyP"&&f==="film"&&(W.preventDefault(),W.stopPropagation(),_?di():Ci()))}})}function Pe(){V||(V=!0,he=document.activeElement,o.el.root.classList.add("kx-open"),o.el.stage.setAttribute("role","dialog"),o.el.stage.setAttribute("aria-modal","true"),o.el.stage.setAttribute("aria-label",o.text.dialog),P=[...e.inert||[]].filter(E=>E&&!E.inert&&!E.contains(o.el.host)),P.forEach(E=>{E.inert=!0}),ye(null))}function D(){if(!V)return;V=!1;let E=document.activeElement===o.el.host;if(o.el.root.classList.remove("kx-open"),["role","aria-modal","aria-label"].forEach(X=>o.el.stage.removeAttribute(X)),P.forEach(X=>{X.inert=!1}),P=[],E&&he&&he!==document.body&&he.isConnected)he.focus({preventScroll:!0});else if(E){let X=o.el.shadow.activeElement;X&&X.blur()}}function re(){clearTimeout(w),clearTimeout(b),clearTimeout(p)}function ue(E){let{el:X}=o,W=(ve,ge)=>{ve.__kx!==ge&&(ve.__kx=ge,ve.style.opacity=ge)},ce=ve=>Math.round(mt(ve)*100)/100;W(X.name,ce(E.name)),W(X.tag,ce(E.tag)),X.name.style.transform=`translateY(${(1-E.name)*10}px)`,W(X.rain,ce(E.rain*.32)),W(X.grain,ce(E.chrome*.07)),W(X.vig,ce(E.chrome)),W(X.barTop,ce(E.chrome*3-2)),W(X.barBottom,ce(E.chrome*3-2)),W(X.whisper,ce(e.captions?E.whisperA:0)),E.whisper&&X.whisper.textContent!==E.whisper&&(X.whisper.textContent=E.whisper),X.stage.style.setProperty("--kx-site",E.portal>0?"transparent":"#000")}function _e(){let E=parseFloat(getComputedStyle(o.el.name).fontSize)||100,X=o.el.name.style.transform;o.el.name.style.transform="none";let W={W:j,H:$,px:j/2,py:$/2},ce=Gr(te.name+.1,W,ae(),m,Zn());k.setSignature(ce,o.wordmarkTargets(E)),o.el.name.style.transform=X}function be(){re(),Fe(),Pe(),Et("gate"),_=!1,R=0;let{el:E}=o;E.gate.hidden=!1,E.gate.classList.remove("kx-still"),E.pause.hidden=!0,E.mute.hidden=a||!e.audioEnabled,E.skip.hidden=!1,E.hint.textContent=a?o.text.hintStill:o.text.hint,E.enter.textContent=a?o.text.enterStill:o.text.enter,E.quiet.hidden=a,E.note.hidden=a,E.whisper.textContent="",St.reset(),ue(Object.assign(Zn(),{chrome:1})),E.enter.focus({preventScroll:!0}),e.gateTimeout>0&&(w=setTimeout(()=>ct("timeout"),e.gateTimeout)),Ht()}function we(E){if(!(!e.audioEnabled||g||m))try{(!y||y.closed)&&(y=Hr({volume:e.volume})),y.setMuted(!1),y.resume(),y.schedule(E)}catch(X){y=null,t("onError",{stage:"audio",error:X})}}function Fe(){if(y)try{y.stop()}catch{}}function de(E){if(x||!o)return;E=!!E,e.audioEnabled||(E=!0);let X=g;g=E,o.el.mute.textContent=E?o.text.unmute:o.text.mute,o.el.mute.setAttribute("aria-pressed",String(E)),y&&!y.closed?y.setMuted(E):X&&!E&&f==="film"&&we(R)}function ze(E){if(x||f!=="gate"&&f!=="home"&&f!=="idle"&&f!=="still")return;let X=s();re(),m=!!E,Pe();let{el:W}=o;W.gate.hidden=!0,W.gate.classList.remove("kx-still"),W.pause.hidden=!1,W.skip.hidden=X,W.mute.hidden=m||!e.audioEnabled,W.pause.textContent=o.text.pause,W.pause.setAttribute("aria-pressed","false"),_=!1,O=!1,R=0,I=0,St.reset(),Et("film"),_e(),Fe(),we(0),v=U=performance.now(),X||Ne(),(X?W.pause:W.skip).focus({preventScroll:!0}),t("onStart",{quiet:m}),Ht()}let Ne=()=>{clearTimeout(b),e.safetyTimeout>0&&(b=setTimeout(()=>ct("timeout"),Math.max(e.safetyTimeout-R*1e3,4e3)))};function Ae(){let E={W:j,H:$,px:j/2,py:$/2},X=Zn(),W=Math.min($/600,j/440);Gr(te.homeStart-.2,E,ae(),!0,X),X.formA=0,X.rain=0,X.flash=0,X.boltA=0,X.signal=0,X.energy=.6,X.floor=.7,X.lit=1,X.bag.see=!1,X.sigilY=$*.43,X.sigilR=Math.min(X.sigilR,$*.11);let ce=X.sigilY+X.sigilR+10,ve=o.el.enter.getBoundingClientRect().top-xe-10,ge=Math.max(.12,Math.min(W*.8,(ve-ce)/250));Object.assign(X.char,{see:!0,full:!0,x:j/2,y:ve-76*ge,s:ge,open:1,happy:0,gazeX:0,gazeY:0}),Pi(X,E,0,0,!0),ue(X)}function Ye(){re(),Fe(),Pe(),Et("still"),m=!0,_=!1;let{el:E}=o;E.gate.hidden=!1,E.gate.classList.add("kx-still"),E.pause.hidden=!0,E.mute.hidden=!0,E.quiet.hidden=!0,E.note.hidden=!0,E.skip.hidden=s(),E.enter.textContent=o.text.enterStill,E.hint.textContent="",E.whisper.textContent="",Ae(),E.enter.focus({preventScroll:!0}),e.gateTimeout>0&&(p=setTimeout(()=>ct("reduced"),e.gateTimeout)),t("onStart",{quiet:!0,reducedMotion:!0})}function ct(E){if(x||f==="home")return;if(re(),y)if(E==="finished"){let W=y;setTimeout(()=>{y===W&&f==="home"&&W.suspend()},2500)}else Fe();_=!1,O=!1,I=0,H=!1,F=performance.now();let{el:X}=o;X.gate.hidden=!0,X.gate.classList.remove("kx-still"),X.whisper.textContent="",ue(Object.assign(Zn(),{chrome:0,portal:1})),D(),Et("home"),St.reset(),le="",e.persist&&E==="finished"&&n.set(e.storageKey,"1"),t("onComplete",{reason:E}),Ht()}function en(){if(!(x||!l)){if(_)return di();f!=="film"&&(a?Ye():ze(!1))}}function Zi(){if(x||!l||f==="home")return;let E=R;Fe(),t("onSkip",{at:E}),ct("skipped")}function Us(E={}){x||!l||(f!=="home"&&(Fe(),Et("idle")),a?Ye():ze(!!E.quiet))}function pl(){!x&&l&&ct("host")}function Ci(){x||_||f!=="film"&&f!=="home"||(_=!0,L=performance.now(),clearTimeout(b),y&&y.suspend(),f==="film"&&(o.el.pause.textContent=o.text.resume,o.el.pause.setAttribute("aria-pressed","true")),cancelAnimationFrame(A),A=0,clearTimeout(M))}function di(){if(x||!_)return;_=!1;let E=performance.now()-L;v+=E,U=performance.now(),f==="film"&&(y&&y.resume(),s()||Ne(),o.el.pause.textContent=o.text.pause,o.el.pause.setAttribute("aria-pressed","false")),Ht()}function $n(E){ee=E==="auto"?null:E,G=0,Ht()}let wt={W:1,H:1,px:0,py:0};function Pi(E,X,W,ce,ve){xt.position.set((Math.random()-.5)*E.shake,(Math.random()-.5)*E.shake,Le*(1-E.zoom)),at.environmentIntensity=.62*E.lit,Gt.intensity=.95*E.lit,ht.intensity=1.7*E.lit,ut.intensity=2.2*E.lit+3*E.flash,St.apply(E.char,X.W,X.H,W,ce,ve),zt.apply(E.bag,X.W,X.H,ce,me);let ge=E.char,He=f==="still"?ge.y+76*ge.s:X.H*.56+76*Math.min(X.H/600,X.W/440);Ue.visible=ge.see&&ge.full&&E.portal===0,Ue.visible&&(Ue.position.set(ge.x-X.W/2,X.H/2-(ge.y+76*ge.s),-30),Ue.scale.set(190*ge.s,34*ge.s,1),ke.opacity=.75);let Te=k.floor.uniforms,Ze=Math.min(X.H/600,X.W/440);Te.uY.value=He,Te.uScale.value=Ze,Te.uTime.value=ve?0:ce,Te.uAmt.value=E.floor,Te.uFlash.value=E.boltA,Te.uRed.value=ge.red,Te.uX.value=ge.x,Te.uEye.value=ge.see&&E.portal===0&&ge.y<He?.5*Math.min(1,ge.open)*E.dark:0,Te.uBoltX.value=E.boltX,Te.uBagX.value=E.bag.x,Te.uLeak.value=E.bag.see&&E.portal===0?E.bag.leak:0;for(let $e=0;$e<3;$e++){let Xe=$e===0?te.s1:$e===1?te.s2:te.s3,Be=$e===0?.2:$e===1?.78:.5;Te.uRip.value[$e].set(Be*X.W,He+($e-1)*16*Ze,ve||ce<Xe||ce>Xe+2.4||f!=="film"?-1:ce-Xe)}k.update(l,E,X,ce,me,Le,ve),l.render(at,xt)}function Wr(E,X){if(R=Math.max(0,(E-v)/1e3),R>=te.end){ct("finished");return}wt.W=j,wt.H=$,wt.px=Z.x>-900?Z.x:j/2,wt.py=Z.y>-900?Z.y:$/2,Gr(R,wt,ae(),m,S),Pi(S,wt,X,R,!1),ue(S)}function $i(E){let X=E/1e3,W=Zn.cached||(Zn.cached=Zn());W.dark=1,W.chrome=1,W.signal=a?0:1,W.energy=.3,W.lit=0,W.floor=0,W.char.see=!1,W.bag.see=!1,W.sigilA=0,W.formA=0,W.portal=0,wt.W=j,wt.H=$,wt.px=Z.x,wt.py=Z.y,Pi(W,wt,0,X,a)}let Xr=Zn(),Fs=0,Jn=0,Os=0,fi=0;function qr(E){if(E-G<300)return;G=E;let X="full";e.hideMascotWhen&&document.querySelector(e.hideMascotWhen)?X="hidden":document.activeElement&&document.activeElement.matches&&document.activeElement.matches(Ix)&&(X="calm"),Y=ee||X}function ml(E){qr(E);let X=ae(),W=e.mascot&&X.ok&&Y!=="hidden";if(l.domElement.style.visibility=W?"visible":"hidden",!W)return"slow";let ce=(E-F)/1e3,ve=ce>40,ge=Y==="calm",He=E-ie<1200,Te=E-q<1400,Ze=a?250:He||Te||I>0||E-Z.at<1500?0:ve||ge?100:30;if(E-Jn<Ze)return"ok";let $e=Math.min(.1,(E-Jn)/1e3||.016);Jn=E,Fs+=$e;let Xe=Xr,Be=Xe.char,ot=X.s;Xe.dark=0,Xe.chrome=0,Xe.portal=0,Xe.lit=1,Xe.floor=0,Xe.formA=0,Xe.sigilA=0,Xe.boltA=0,Xe.flash=0,Xe.shake=0,Xe.zoom=0,Xe.bag.see=!1,I=Math.max(0,I-$e),e.idleKnock&&!H&&ce>25&&!a&&!ge&&(H=!0,ie=E);let Ie=Z.x-X.x,Ot=Z.y-(X.y-78*ot),rt=Math.hypot(Ie,Ot),un=!a&&!ge&&rt<240&&E-Z.at<6e3,Bt=un&&rt<80;fi=gt(fi,un?1-rt/240:0,1-Math.exp(-$e*5)),Os=gt(Os,Bt?Ie>0?-.2:.2:0,1-Math.exp(-$e*6));let dn=Fs,sn=dn%23,Ln=a||ge||un||ve?0:nt(sn,6,.7)-nt(sn,8.4,.6),tt=a||ge||ve?0:nt(sn,15,.55),Pt=a||ge||ve?0:nt(sn,20,.6),tn=a||ge?0:E-Z.at<8e3?1:0,_t=mt(Ie/(j*.4),-1,1)*tn,Rt=mt(Ot/($*.4),-1,1)*tn,fn=I/1.8;Be.see=Be.full=!0,Be.s=ot,Be.red=0,Be.x=X.x+(I>0?Math.sin(fn*Math.PI*2)*ot*110:0);let Zr=a?0:nt((E-ie)/1e3,.25,.13)+nt((E-q)/1e3,.2,.11);Be.y=X.y-Zr*34*ot-(I>0?Math.abs(Math.sin(I*11))*8*ot:0),Be.walk=I>0?I*11:0,Be.ry=_t*.42+Ln*.45,Be.rx=Rt*.2+(ve?.24:0)+fi*.06,Be.rz=Os+Pt*.14+(ve?.08:0),Be.gazeX=_t+Ln,Be.gazeY=Rt+(ve?.6:0),Be.lean=un?mt(Ie/240,-1,1)*-.07*fi:0,Be.armL=-tt*2.2,Be.armR=tt*2.2,Be.squash=ve?.35+Math.sin(dn*1.1)*.15:-tt*.5+nt((E-q)/1e3,.42,.1)*.8,Be.happy=Te?et((E-q)/200)*(1-et((E-q-900)/400)):tt>.4?1:0,Be.open=ve?.18:ge?.55:1+fi*.18,Be.squint=0,a||(Be.open*=1-.96*(nt(dn%4.3,4,.08)+nt(dn%11.7,11,.07)+nt(dn%11.7,11.25,.06)));let nh=470*ot,yd=360*ot;return ye({x:X.x-nh/2,y:X.y-235*ot,w:nh,h:yd}),l.domElement.style.opacity=ge?"0.5":"1",wt.W=j,wt.H=$,xt.position.set(0,0,Le),at.environmentIntensity=.62,Gt.intensity=.95,ht.intensity=1.7,ut.intensity=2.2,k.background.visible=!1,k.foreground.visible=Te&&!a,k.foreground.visible&&gl(Be,ot,(E-q)/1e3),St.apply(Be,j,$,a?0:$e,dn,a),zt.apply(Xe.bag,j,$,dn,me),Ue.visible=!0,Ue.position.set(Be.x-j/2,$/2-(X.y+74*ot),-30),Ue.scale.set(170*ot,24*ot,1),ke.opacity=.45,l.render(at,xt),"ok"}function gl(E,X,W){k.dust.pts.visible=!1,k.sign.pts.visible=!1,k.foreground.children.forEach($e=>{$e.visible=$e===k.bolt.mesh});let ce=k.bolt,ve=E.x-j/2,ge=$/2-E.y+78*X,He=Math.floor(performance.now()/50);ce.begin();let Te=ve-66*X,Ze=ge+72*X;for(let $e=1;$e<=8;$e++){let Xe=$e/8,Be=ve+(-66+132*Xe)*X,ot=ge+(72+Math.sin(Xe*Math.PI)*52+($e<8?Math.sin(He*13.7+$e*9.1)*16:0))*X;ce.seg(Te,Ze,Be,ot,0,7*X,7*X,0,0,1),Te=Be,Ze=ot}ce.end(),ce.u.uAlpha.value=Math.max(0,1-W/.7),ce.mesh.visible=W<.7}function Yr(){k.background.visible=!0,k.foreground.visible=!0,k.foreground.children.forEach(E=>{E.visible=!0}),l.domElement.style.visibility="visible",l.domElement.style.opacity="1"}function Ht(){!x&&l&&!A&&!_&&!document.hidden&&f!=="idle"&&(clearTimeout(M),A=requestAnimationFrame(T))}function T(E){if(A=0,x||_)return;E=performance.now();let X=Math.min(.05,(E-U)/1e3);U=E;try{let W="ok";if(f==="home"?W=ml(E):(Yr(),f==="film"?(Wr(E,X),z(X)):f==="gate"?($i(E),a&&(W="stop")):W="stop"),De++,W==="slow"){M=setTimeout(Ht,400);return}if(W==="stop")return;!A&&!_&&!x&&(A=requestAnimationFrame(T))}catch(W){Q(W)}}function z(E){e.quality!=="auto"||R<1.5||(Oe=E>.028?Oe+1:Math.max(0,Oe-2),Oe>50&&Ve!=="low"&&(Oe=0,Ve=Ve==="high"?"medium":"low",lt={...Qc[Ve],octaves:lt.octaves,dust:lt.dust,sign:lt.sign,storm:lt.storm},fe()))}function ne(){cancelAnimationFrame(A),A=0,clearTimeout(M),clearTimeout(N),re(),h.abort(),Ee&&Ke&&Ee.removeEventListener("click",Ke),Ee=Ke=null,o&&D(),y&&y.close(),d.dispose(),l&&(l.dispose(),l.forceContextLoss(),l=null),o&&(o.remove(),o=null),c&&(c(),c=null)}function K(){x||(x=!0,ne(),f="destroyed",t("onStateChange","destroyed"))}function Q(E){if(x)return;console.warn("[KNOuX] intro disabled, continuing without it:",E&&E.message?E.message:E);let X=f!=="home";x=!0;try{ne()}catch(W){console.warn(W)}f="failed",t("onStateChange","failed"),t("onError",{stage:"render",error:E}),X&&t("onComplete",{reason:"fallback"})}return it.debug={seek(E,{soft:X=!1}={}){if(l){f!=="film"&&(a=!1,ze(!0)),_=!0,cancelAnimationFrame(A),A=0,clearTimeout(b),Fe(),m=X,Yr(),St.reset(),_e(),wt.W=j,wt.H=$,wt.px=Z.x>-900?Z.x:j/2,wt.py=Z.y>-900?Z.y:$*.55;for(let W=14;W>=0;W--){let ce=Math.max(0,E-W/60);Gr(ce,wt,ae(),X,S),Pi(S,wt,1/60,ce,!1)}ue(S),R=E,L=performance.now(),v=L-E*1e3}},stats:()=>l?{calls:l.info.render.calls,triangles:l.info.render.triangles,geometries:l.info.memory.geometries,textures:l.info.memory.textures,programs:l.info.programs.length,frames:De,ledger:d.size,audioSources:y?y.activeSources:0,canvas:[l.domElement.width,l.domElement.height],tier:Ve}:{ledger:d.size,frames:De},timeline:te},await J()&&(de(g),t("onReady",it),e.autoStart&&(e.firstVisitOnly?e.persist&&n.get(e.storageKey)?ct("seen"):a?Ye():ze(!1):e.persist&&n.get(e.storageKey)?ct("seen"):be())),it}var hn=i=>{let e=Math.sin(i*127.1+311.7)*43758.5453;return e-Math.floor(e)},Lx=[[.13,0,.13,1],[.86,0,.19,.63],[.45,.42,.86,1]];function xd(i,e=document.body){let t=document.createElement("canvas"),n=t.getContext("2d");t.setAttribute("aria-hidden","true"),t.style.cssText=`position:${e===document.body?"fixed":"absolute"};inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647;display:none`,e.appendChild(t);let s,r,a,o,c,l=0,d=null,h=(M,w,b,p)=>{let v=s.createBiquadFilter();return v.type=M,v.frequency.value=w,v.Q.value=b,v.connect(p),v},u=()=>{let M=s.createBufferSource();return M.buffer=c,M.loop=!0,M},f=M=>{let w=i.getState();if(w.state!=="film"){s||setTimeout(()=>i.getState().state==="film"&&x(),60);return}if(x(),M.clientX!=null){let b=t.getBoundingClientRect();d=[M.clientX-b.left,M.clientY-b.top,w.time]}};function x(){let M=window.AudioContext||window.webkitAudioContext;if(!M)return;if(s)return void s.resume();s=new M,r=s.createGain(),r.gain.value=0,r.connect(s.destination),c=s.createBuffer(1,s.sampleRate*2,s.sampleRate);let w=c.getChannelData(0);for(let b=0;b<w.length;b++)w[b]=Math.random()*2-1;[a,o]=[["highpass",3500],["lowpass",900]].map(([b,p])=>{let v=s.createGain();v.gain.value=0,v.connect(r);let L=u();return L.connect(h(b,p,.5,v)),L.start(),v})}function _(M){let w=s.currentTime,b=s.createGain(),p=r;s.createStereoPanner&&(p=s.createStereoPanner(),p.pan.value=Math.sin(M*2.1)*.9,p.connect(r)),b.gain.setValueAtTime(.001,w),b.gain.exponentialRampToValueAtTime(.3,w+.12),b.gain.exponentialRampToValueAtTime(.001,w+.42),b.connect(p);let v=u();[[700,1200],[320,2200],[350,800]][M%3].forEach(L=>v.connect(h("bandpass",L,9,b))),v.start(w),v.stop(w+.45)}let m=[2.3,2.75,3.3,5.3,5.75,6.4,8.2,8.6,9.1,16.4,16.85,17.35],g=(M,w,b,p)=>{b<0||b>1||(n.strokeStyle=`rgba(196,165,255,${(1-b)*.7})`,n.lineWidth=3*(1-b)+.5,n.beginPath(),n.arc(M,w,b*p,0,7),n.stroke())},y=0;function A(){let M=i.getState();if(M.state==="destroyed"||M.state==="failed"){cancelAnimationFrame(y),removeEventListener("pointerdown",f,!0),removeEventListener("keydown",f,!0),t.remove(),s&&s.close();return}y=requestAnimationFrame(A);let w=M.time,b=M.state==="film"&&!M.reducedMotion;t.style.display=b?"block":"none";let p=t.clientWidth,v=t.clientHeight;(t.width!==p||t.height!==v)&&(t.width=p,t.height=v),n.clearRect(0,0,p,v);let L=b?w<5?.25:w<te.eyesGone?Math.min(1,.25+(w-5)/7):w>te.name?.3:0:0;if(s){let G=b&&!M.muted&&!M.paused;r.gain.setTargetAtTime(G?.5:0,s.currentTime,.08),a.gain.setTargetAtTime(L*.07,s.currentTime,.2),o.gain.setTargetAtTime(L*.22,s.currentTime,.3),G&&!M.quiet&&w>l&&w-l<.5&&m.forEach((F,N)=>{F>l&&F<=w&&_(N)})}if(l=w,!b)return;let R=Math.min(v/600,p/440),U=v*.56+76*R,V=.16+.1*Math.sin(w*.8),O=Math.min(1,p*v/13e5);[[150,520,12,.6,.16],[80,820,24,1,.22],[18,1300,60,2.6,.12]].forEach(([G,F,N,I,q],H)=>{n.strokeStyle=`rgba(190,200,255,${q*L})`,n.lineWidth=I,n.beginPath();for(let ie=0;ie<G*(.4+.6*O);ie++){let he=ie+H*997,P=(hn(he)*(v+80)+w*F*(.8+hn(he+5)*.4))%(v+80)-40,Z=(hn(he+9)*p*1.4+P*V)%(p*1.4)-p*.2;n.moveTo(Z,P),n.lineTo(Z+N*V,P+N)}n.stroke()});for(let G=0;G<16;G++){let F=w*1.4+hn(G),N=Math.floor(F)*31+G;L&&(n.save(),n.translate(hn(N)*p,U+hn(N+2)*(v-U)),n.scale(1,.28),g(0,0,F%1,26*R*L),n.restore())}let Y=te.pull,ee=te.stroke[2]+.5;if(w>Y&&w<ee){let G=Math.min(78*R,v*.14,p*.27),F=G*1.02,N=(w-Y)/(ee-Y);n.globalCompositeOperation="lighter";for(let I=0;I<520*(.5+.5*O);I++){let q=Math.min(1,Math.max(0,(N-hn(I)*.35)/.65));if(!q||q===1)continue;let H=q*q*(3-2*q),ie=Lx[I%3],he=hn(I+3),P=Math.sin(q*Math.PI)*(30+hn(I+4)*110)*R,Z=hn(I+6)*6.3+H*7,j=p/2+(hn(I+1)-.5)*110*R,$=v*.56+30*R+(hn(I+2)-.5)*70*R,se=p/2+(ie[0]+(ie[2]-ie[0])*he-.5)*F*.96,xe=v*.27+(ie[1]+(ie[3]-ie[1])*he-.5)*F;n.fillStyle=I%6?`rgba(160,120,255,${.8*Math.sin(q*Math.PI)})`:`rgba(244,196,106,${Math.sin(q*Math.PI)})`;let Le=.8+hn(I+8)*1.8;n.fillRect(j+(se-j)*H+Math.cos(Z)*P,$+(xe-$)*H+Math.sin(Z)*P*.6,Le,Le)}n.globalCompositeOperation="source-over"}g(p/2,v*.27,(w-te.name)/.9,Math.max(p,v)*.5),d&&g(d[0],d[1],(w-d[2])/.8,140)}return addEventListener("pointerdown",f,!0),addEventListener("keydown",f,!0),A(),i}var Dx=`precision highp float;uniform vec2 r;uniform float t,a,L,f,mx;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n(vec3 p){vec3 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),k.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),k.x),k.y),
  mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),k.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),k.x),k.y),k.z);}
float fbm(vec3 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(p);p*=2.07;w*=.5;}return s;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y);float W=r.x,H=r.y;vec3 c=vec3(0);
 bool tall=W<H;
 vec2 G=tall?vec2(.5*W,.1*H):vec2(.83*W,.29*H);G.x+=mx*14.;float R=tall?.072*H:min(.16*H,.11*W);
 vec2 q=(p-G)/R;q.y=-q.y;float d=length(q);
 if(d<1.){float z=sqrt(1.-d*d);vec3 N=vec3(q,z);
  float s=sin(.4),k=cos(.4);vec3 e=vec3(N.x,k*N.y-s*N.z,s*N.y+k*N.z);
  s=sin(t*.14);k=cos(t*.14);e.xz=mat2(k,-s,s,k)*e.xz;
  float land=smoothstep(.49,.54,fbm(e*2.3+3.));float sun=max(dot(N,normalize(vec3(-.7,.45,.55))),0.);
  vec3 base=mix(vec3(.025,.05,.17)+.07*fbm(e*9.),mix(vec3(.11,.13,.09),vec3(.34,.25,.15),fbm(e*6.)),land);
  c=base*(.12+1.5*sun);
  c+=vec3(1.,.72,.3)*land*step(.68,n(e*46.))*smoothstep(.45,.62,n(e*9.))*(1.-smoothstep(0.,.35,sun));
  c+=vec3(.6,.58,.75)*smoothstep(.5,.8,fbm(e*3.4+vec3(t*.03)))*(.08+sun*.8+L*.6);
  c+=vec3(.2,.6,1.)*.0+vec3(.5,.34,1.)*pow(1.-z,2.5)*(.5+sun);
  c+=vec3(.5,.6,.9)*pow(max(dot(reflect(-normalize(vec3(-.7,.45,.55)),N),vec3(0,0,1)),0.),30.)*(1.-land)*.5;
 } else c+=vec3(.4,.25,.9)*exp(-(d-1.)*11.)*.5;
 float s=min(H/600.,W/440.),fl=H*.56+76.*s;
 for(int i=0;i<4;i++){float j=float(i);float x=(i==0?.045:i==1?.13:i==2?.89:.965)*W+mx*(8.+j*4.);
  float w=(.018+.006*mod(j,2.))*W,top=H*(i==1||i==2?.4:.24),u=(p.x-x)/w;
  if(abs(u)<1.&&p.y>top+abs(u)*w*.5&&p.y<fl){float g=(p.y-top)/(fl-top);
   c+=vec3(.045,.03,.085)*(u<0.?1.3:.6)*(1.-g*.5)*(1.+L*4.);
   c+=vec3(.45,.4,.65)*smoothstep(.88,.98,-u)*(.25+L);
   c+=vec3(.8,.6,.25)*(1.-smoothstep(0.,1.5,abs(p.x-x-w*.45)))*.55;
   c+=vec3(.45,.25,1.)*(1.-smoothstep(0.,2.,abs(p.x-x+w*.1)))*(.25+.25*sin(t*1.3-g*7.+j));}}
 float S=min(W,H*1.5);vec2 C=vec2(.5*W+mx*6.,fl+.035*H);
 for(int i=2;i>=0;i--){float j=float(i),rx=S*(.2+.14*j),th=7.+3.*j;
  vec2 v=(p-C-vec2(0,j*th))/vec2(rx,rx*.2);float e=length(v);
  float under=length((p-C-vec2(0,j*th+th))/vec2(rx,rx*.2));
  float px=(e-1.)*rx*.2;
  if(p.y>C.y+j*th){
   if(e>1.&&under<1.)c+=vec3(.07,.05,.12)*(.6+.4*v.x*-1.)*f*(1.+L*3.);
   c+=vec3(.92,.7,.3)*exp(-abs(px)*.9)*f*(.45+.4*n(vec3(v*5.,t*.4))+L);
   c+=vec3(.5,.3,1.)*exp(-abs(e-.9)*rx*.12)*f*.22;}}
 vec2 v=(p-C)/vec2(S*.48,S*.1);
 c+=vec3(.55,.45,.9)*step(.965,n(vec3(p.x*.12,p.y*.5,t*1.5)))*max(0.,1.-length(v))*f*.35;
 gl_FragColor=vec4(c*a,1.);
}`;function _d(i,e=document.body){let t=document.createElement("canvas"),n=t.getContext("webgl",{antialias:!1});if(!n)return i;t.setAttribute("aria-hidden","true"),t.style.cssText=`position:${e===document.body?"fixed":"absolute"};inset:0;width:100%;height:100%;pointer-events:none;mix-blend-mode:screen;z-index:2147483646;display:none`;let s=n.createProgram();[[n.VERTEX_SHADER,"attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}"],[n.FRAGMENT_SHADER,Dx]].forEach(([x,_])=>{let m=n.createShader(x);n.shaderSource(m,_),n.compileShader(m),n.getShaderParameter(m,n.COMPILE_STATUS)||console.warn(n.getShaderInfoLog(m)),n.attachShader(s,m)}),n.linkProgram(s),n.useProgram(s),n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0);let r={};["r","t","a","L","f","mx"].forEach(x=>{r[x]=n.getUniformLocation(s,x)}),e.appendChild(t);let a=0,o=0,c=1,l=0,d=0,h=0,u=x=>{o=x.clientX/innerWidth*2-1};addEventListener("pointermove",u,{passive:!0});function f(x){let _=i.getState();if(_.state==="destroyed"||_.state==="failed"){removeEventListener("pointermove",u),n.getExtension("WEBGL_lose_context")?.loseContext(),t.remove();return}h=requestAnimationFrame(f);let m=_.state==="film",g=(m||_.state==="gate")&&!_.reducedMotion;if(t.style.display=g?"block":"none",!g||_.paused){l=0;return}l&&x-l>26?++d>40&&c>.5&&(c-=.25,d=0):d&&d--,l=x;let y=Math.round(t.clientWidth*c),A=Math.round(t.clientHeight*c);(t.width!==y||t.height!==A)&&(t.width=y,t.height=A,n.viewport(0,0,y,A));let M=m?_.time:x/1e3,w=_.time,b=m?Math.min(1,.35+w/6)*(1-Math.min(1,Math.max(0,(w-te.homeStart)/(te.end-te.homeStart)))):.75;m&&w>=te.eyesGone&&w<te.unlock&&(b=0);let p=m&&!_.quiet?[te.s1,te.s2,te.s3,te.name].reduce((v,L)=>Math.max(v,Math.exp(-(((w-L-.1)/.15)**2))),0):0;a+=(o-a)*.04,n.uniform2f(r.r,y,A),n.uniform1f(r.t,M),n.uniform1f(r.a,b),n.uniform1f(r.L,p),n.uniform1f(r.mx,a),n.uniform1f(r.f,m?Math.min(1,Math.max(0,(w-5.9)/2)):.5),n.drawArrays(n.TRIANGLES,0,3)}return h=requestAnimationFrame(f),i}var fl=new WeakMap;function th(i={}){let e=i.container||(typeof document<"u"?document.body:null);if(!e)return eh(i);let t=fl.get(e);if(t)return t.then(s=>/destroyed|failed/.test(s.getState().state)?(fl.delete(e),th(i)):s);let n=eh(i).then(s=>xd(_d(s,i.container),i.container));return fl.set(e,n),n.catch(()=>fl.delete(e)),n}var vd=Object.freeze({version:"1.0.0",mount:th,defaults:jc,timeline:te,signature:Ri,createAudio:Hr}),Nx=vd;return Ad(Ux);})();
/*! Bundled license information:

three/build/three.core.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
window.KNOuXIdentity=__kx.default;
