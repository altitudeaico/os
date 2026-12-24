/* Cubiverse TV look: the recipe from the Christmas train set (warm sun, soft shadows, materials that
   catch the light, correct colour), applied to the whole game before it starts. */
(function(){'use strict';if(!window.THREE)return;
var T=THREE,C=T.ShaderChunk,L=T.ShaderLib,lin='diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(2.2));';
/* The game picks its colours by eye, so they are turned into light values here, once, for every material. */
C.color_fragment+='\n'+lin;
C.emissivemap_fragment+='\ntotalEmissiveRadiance=pow(max(totalEmissiveRadiance,vec3(0.)),vec3(2.2));';
L.sprite.fragmentShader=L.sprite.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+lin);
/* Bright areas roll off gently instead of clipping. Below that, the girls' colours stay as chosen. */
C.tonemapping_pars_fragment=C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
 'vec3 CustomToneMapping( vec3 color ) { vec3 x=color*toneMappingExposure; return mix(x,.62+.38*(1.-exp(-(x-.62)/.38)),step(.62,x)); }');
function std(rough,p){p=p||{};var q={},k;for(k in p)if(k!=='shininess'&&k!=='specular'&&k!=='reflectivity')q[k]=p[k];
 var s=p.shininess===undefined?30:p.shininess;q.roughness=rough||Math.max(.24,.72-s*.0042);q.metalness=rough?0:s>=70?.45:.04;q.envMapIntensity=rough?.3:s>=70?1.1:.5;return new T.MeshStandardMaterial(q)}
T.MeshPhongMaterial=function(p){return std(0,p)};
T.MeshLambertMaterial=function(p){return std(.92,p)};
/* Skies, signs and neon keep their exact colours. */
var Basic=T.MeshBasicMaterial,Spr=T.SpriteMaterial;
T.MeshBasicMaterial=function(p){return new Basic(Object.assign({toneMapped:false},p))};T.SpriteMaterial=function(p){return new Spr(Object.assign({toneMapped:false},p))};
var gt=null;function glow(scene){if(!scene.userData.dome)return;if(!gt){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,250,230,1)');g.addColorStop(.12,'rgba(255,240,200,.75)');g.addColorStop(.4,'rgba(255,220,170,.22)');g.addColorStop(1,'rgba(255,210,160,0)');x.fillStyle=g;x.fillRect(0,0,128,128);gt=new T.CanvasTexture(c)}
 var s=new T.Sprite(new T.SpriteMaterial({map:gt,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending}));s.scale.set(230,230,1);s.position.set(150,120,-330);scene.userData.dome.add(s)}
window.CUBI_GFX={plain:false,
 renderer:function(R){R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1},
 /* A small studio sky to reflect: soft window of light above, warm on one side, cool on the other. */
 env:function(R){if(R.cubiEnv)return R.cubiEnv;var s=new T.Scene(),g=new T.SphereGeometry(20,24,16),c=document.createElement('canvas');c.width=64;c.height=64;var x=c.getContext('2d'),a=x.createLinearGradient(0,0,0,64);
  a.addColorStop(0,'#ffffff');a.addColorStop(.45,'#cfe0ff');a.addColorStop(.52,'#c9b8d8');a.addColorStop(1,'#6b6480');x.fillStyle=a;x.fillRect(0,0,64,64);var w=x.createRadialGradient(18,18,1,18,18,16);w.addColorStop(0,'#fffbe8');w.addColorStop(1,'rgba(255,214,150,0)');x.fillStyle=w;x.fillRect(0,0,64,64);
  s.add(new T.Mesh(g,new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.BackSide,toneMapped:false})));
  var p=new T.PMREMGenerator(R);R.cubiEnv=p.fromScene(s,.03).texture;p.dispose();return R.cubiEnv},
 light:function(scene,sun,R){scene.environment=this.plain?null:this.env(R);
  scene.traverse(function(o){if(o.isHemisphereLight){o.intensity*=.42;o.color.lerp(new T.Color('#cfdcff'),.5);o.groundColor.lerp(new T.Color('#8a6f9a'),.5)}});
  if(sun){sun.intensity*=1.75;sun.color.lerp(new T.Color('#ffd49a'),.5);glow(scene);sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05}},
 /* Thousands of small blocks become a few big pieces, so better light costs the TV less. */
 merge:function(scene,skip){var keep=new Set(skip||[]),groups={},hidden=[];
  scene.updateMatrixWorld(true);
  scene.children.forEach(function(o){if(!o.isMesh||o.layers.mask!==1||keep.has(o)||o.children.length||!o.visible||!o.geometry.attributes.uv||Array.isArray(o.material))return;var m=o.material,g=o.geometry;
   if(m.transparent||m.map||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||g.morphAttributes.position||g.type==='TorusGeometry'&&!g.index)return;
   if(!(g.type==='BoxGeometry'||o.userData.cubiStatic))return;
   var k=[m.type,m.color.getHex(),m.emissive?m.emissive.getHex():0,m.roughness,m.metalness,m.side,o.castShadow,Math.round(o.position.z/70)].join();(groups[k]=groups[k]||[]).push(o)});
  Object.keys(groups).forEach(function(k){var l=groups[k];if(l.length<3)return;var nv=0,ni=0;l.forEach(function(o){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count});
   var P=new Float32Array(nv*3),N=new Float32Array(nv*3),I=new Uint32Array(ni),v=0,n=0,a=new T.Vector3(),nm=new T.Matrix3();
   l.forEach(function(o){var p=o.geometry.attributes.position,q=o.geometry.attributes.normal,ix=o.geometry.index;nm.getNormalMatrix(o.matrixWorld);
    for(var i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P[(v+i)*3]=a.x;P[(v+i)*3+1]=a.y;P[(v+i)*3+2]=a.z;a.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N[(v+i)*3]=a.x;N[(v+i)*3+1]=a.y;N[(v+i)*3+2]=a.z}
    if(ix)for(i=0;i<ix.count;i++)I[n++]=ix.getX(i)+v;else for(i=0;i<p.count;i++)I[n++]=v+i;v+=p.count;o.layers.set(1);hidden.push(o)});
   var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(new T.BufferAttribute(I,1));
   var m=new T.Mesh(g,l[0].material);m.castShadow=l[0].castShadow;m.receiveShadow=true;m.userData.cubiMerged=1;scene.add(m)});
  return hidden}
};
})();
