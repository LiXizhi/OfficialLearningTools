// Adapted from Keepwork apps @15570b1d, official/apps/YanwuBiography.
// Source: index.html freeData (4c1882434a2c + 30ce7af2ae2e). Only the
// procedural library, rendering and page geometry are used in this reader.
export const shaders = Object.freeze({
  "main.frag": `#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D sm,tex1,tex2,tex3,tex4,tex5,tex6,tex7,tex8,tex9,tex10,tex11,tex12,tex13;
uniform vec3 eye;
uniform float tm;
in vec3 P,N,col,sh;
in vec2 UV;
flat in int T,F,H;
in float crease;
out vec4 outColor;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float shadow(float a){
 float v=0.;
 float depth=sh.z-(.00093+.00110*(1.-max(a,0.)));
 vec2 px=1./vec2(textureSize(sm,0));
 vec2 uv=fract(sh.xy/px-.5);
 vec2 origin=sh.xy-uv*px;
 for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){
  vec2 f=vec2(float(i),float(j));float weight=(1.-.5*abs(f.x-uv.x))*(1.-.5*abs(f.y-uv.y));
  float d=texture(sm,origin+f*px).r;v+=weight*smoothstep(-.0004,.0002,depth-d);
 }
 return v*.25;
}
// Unbroken watercolour wash in book units. Broad brush tracks change
// direction with the current; the fine dry flecks pick up the paper.
float wash(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
            mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
vec3 harbour(vec2 p, vec2 lift, float shade){
 float sky=wash(p*vec2(.44,.61));
 float swell=wash(p*vec2(.83,1.33)+2.3);
 vec2 q=p+vec2(.19*swell,.15*sky+.132*swell+.019*sin(5.*p.x+2.2*p.y));
 float stroke=wash(q*vec2(1.46,4.25));
 q.y+=.061*stroke;
 float grain=wash(q*vec2(5.4,16.7));
 float wind=wash(q*vec2(2.71,10.2)+.14*grain);
 float crest=stroke*.46+wind*.42+grain*.12;
 float flood=smoothstep(.28,.81,.45*sky+.55*swell);
 vec3 c=mix(vec3(.087,.355,.374),vec3(.45,.722,.678),flood*.68+.32*sky);
 c+=(smoothstep(.2,.73,crest)-.5)*vec3(.19,.166,.129);
 c+=vec3(.1,.087,.061)*(grain-.5);
 c=mix(c,vec3(.69,.825,.717),.57*smoothstep(.62,.78,crest));
 // Uneven ribbons of reflected light, shorter and paler than the brush marks.
 float line=abs(fract(3.18*q.y+.27*wind+.166*grain)-.5);
 float fleck=(1.-smoothstep(.009,.09,line))*smoothstep(.48,.72,.68*wind+.32*stroke);
 c=mix(c,vec3(1.,.949,.766),min(.91,fleck*.72+smoothstep(.76,.90,crest)*.82));

 // Waterline in the hull's own coordinates, following the four chines.
 vec2 h=p-vec2(-1.39,-1.461);
 h=mat2(.995585,-.093862,.093862,.995585)*h;
 float width=min(.87,min(.77755*(h.x+5.34),.762+.1636*(h.x+4.36)));
 width=min(width,min(.869-.416*(h.x-3.619),.59-4.46*(h.x-4.29)));
 float hull=max(abs(h.y)-max(0.,width),max(-5.34-h.x,h.x-4.42));
 float ink=grain*.036+wind*.069+stroke*.081;
 float dh=max(0.,hull+.17*(wind-.5)+.15*(stroke-.5));
 float reflection=exp(-1.16*dh)*smoothstep(.0,.27,h.y);
 vec3 hullColour=mix(vec3(.08,.269,.284),vec3(.606,.345,.209),smoothstep(.33,.68,crest));
 c=mix(c,hullColour,reflection*.61*lift.x);
 c*=1.-.29*exp(-dh*4.)*lift.x;

 // Echo the seven pairs of piles under the decking. The reflected colour
 // breaks into the same brush marks as the water, with small rings of wake.
 vec2 k=p-vec2(2.171,2.121);
 float dx=k.x+4.982-1.657*clamp(floor((k.x+4.982)/1.657+.5),0.,6.);
 float post=length(vec2(dx,abs(k.y)-1.104))-.126;
 vec2 deck=max(abs(k)-vec2(5.26,1.28),vec2(.0));
 float under=exp(-length(deck)*3.);
 c=mix(c,vec3(.055,.197,.193),lift.y*(.44*under+.36*exp(-max(post,0.)*4.)));
 c*=1.-.166*shade;
 float edge=abs(hull-.04-ink*.90);
 float bow=(1.-smoothstep(.012,.068,edge))*lift.x;
 float ring=(1.-smoothstep(.007,.054,abs(post-.008-ink*.87)))*lift.y;
 float lace=smoothstep(.33,.60,.52*wind+.48*grain);
 return mix(c,vec3(.966,.941,.739),(.163+.697*lace)*(bow+.79*ring));
}
// The skiff carries its wake and the oar tip with it. Keep the original,
// continuous illustration of the old riverbank under its sunlit ripples.
vec3 river(vec3 c,vec2 p,vec3 phase){
 float d=phase.x;
 float a=.277+d*.64;
 vec2 h=mat2(cos(a),sin(a),-sin(a),cos(a))*(p-vec2(-.911-1.134*d,2.113-2.06*d));
 float waves=wash(p*vec2(.85,1.85)+.52);
 float dash=wash(p*vec2(2.87,10.81)+.49*waves);
 float tip=length(h-vec2(.942+.46*sin(6.283185*d),.943));
 float fuzz=wash(p*vec2(7.2,17.6));
 float tide=dash*.039+fuzz*.033;
 float waterline=length(vec2(.309*h.x,h.y))-.367;
 float wake=abs(waterline-.047-tide);
 float oar=abs(tip-.146-tide);
 float brim=abs(1.34+p.y*.64-p.x);
 float shore=(1.-smoothstep(.0,.44,brim))*phase.z;
 float reflection=exp(-max(0.,waterline)*6.)*phase.y;
 float ink=waves*.42+dash*.4+fuzz*.18;
 c+=.103*(ink-.5);
 c=mix(c,vec3(.233,.279,.201),.54*reflection+.204*shore);
 float foam=(.86-smoothstep(.002,.058,oar)*.86)+.83*(1.-smoothstep(.003,.049,wake));
 float sparkle=smoothstep(.669,.865,ink)*.46;
 return mix(c,vec3(.93,.921,.81),sparkle+.72*phase.y*foam*smoothstep(.277,.63,dash));
}
void main(){
 vec3 V=normalize(eye-P);vec3 n=N*sign(dot(V,N)+.0000003);vec3 L=normalize(vec3(-12.,19.,10.));
 float light=dot(n,L);vec3 b=col;
 float grain=hash(gl_FragCoord.xy)-.5;
 if(T==1)b*=texture(tex1,UV).rgb;
 if(T==2)b*=texture(tex2,UV).rgb;
 if(T==3)b*=texture(tex3,UV).rgb;
 if(T==4)b*=texture(tex4,UV).rgb;
 if(T==5)b*=texture(tex5,UV).rgb;
 if(T==6)b*=texture(tex6,UV).rgb;
 if(T==7)b*=texture(tex7,UV).rgb;
 if(T==8)b=(F==10?vec3(.706,.820,.773):col)*texture(tex8,UV).rgb;
 if(T==9)b*=texture(tex9,UV).rgb;
 if(T==10)b*=texture(tex10,UV).rgb;
 if(T==11)b*=texture(tex11,UV).rgb;
 if(T==12)b*=texture(tex12,UV).rgb;
 if(T==13)b*=texture(tex13,UV).rgb;
 float shadowing=shadow(light)*(1.-smoothstep(.45,.496,max(abs(sh.x-.5),abs(sh.y-.5))));
 float sun=max(0.,light)*(1.-shadowing);
 vec2 surface=P.xz*abs(n.y)+vec2(P.x+P.z,P.y)*(1.-abs(n.y));
 vec2 xy=P.xz;float noise=texture(tex7,fract(surface*.42)).r-.5;
 if(F==9){outColor=vec4(harbour(xy,col.rg,shadowing)+grain*.039,1.);return;}
 if(F==10)b=river(b,xy,col);
 if(F==1){
  float sp=smoothstep(.48,1.,col.r);vec2 sheet=xy-vec2(4.08*(1.-sp),0.);vec2 bounds=vec2(4.08*(1.+sp),4.89);vec2 delta=max(vec2(0.),abs(sheet)-bounds);
  float a=length(delta);
  float windowLight=exp(-.029*dot(xy+vec2(5.9,3.8),xy+vec2(5.9,3.8)));
  float diag=xy.x-xy.y*.61;
  float ray=smoothstep(-.14,.49,sin(diag*1.29+.6));
  float fabric=sin(P.x*288.)*sin(P.z*285.);
  vec3 c=mix(vec3(.038,.131,.131),vec3(.154,.296,.26),.64*windowLight+.36*exp(-dot(xy,xy)*.005));
  c+=vec3(.13,.088,.034)*windowLight*(.4+.6*ray);
  float contact=1.-smoothstep(.0,1.51,length(max(vec2(0.),abs(sheet-vec2(.34,-.15))-bounds)));
  c*=1.-.52*exp(-a*2.05)-.20*contact;c+=vec3(.017*grain+.016*noise+.003*fabric);
  c=mix(c,vec3(.035,.120,.104),smoothstep(16.,32.,length(P.xz)));outColor=vec4(c,1.);return;
 }
 if(F==2){
  float spine=abs(P.x);
  b*=1.-.26*exp(-spine*6.)+.025*cos(1.95*spine);
  b+=noise*.054;
 }
 if(F==5){
  float band=sin(P.y*178.+1.2*sin(1.6*P.x)+.65*cos(P.x*3.2+3.85*P.z)+noise*.77);
  b*=.945+.078*band+.026*sin(P.y*317.+P.x*1.2+P.z);
 }
 if(F==4){b*=.91+.12*abs(sin(240.*surface.y));}
 vec3 amb=vec3(.723,.764,.807)+max(n.y,0.)*.04;
 float ao=1.-.155*exp(-max(P.y,0.)*3.9)*(1.-max(n.y,0.));
 if(P.y<-.03)ao=.98;
 if(T>0 && T<6){amb+=.07;}
 vec3 suncol=vec3(.415,.336,.222);
 vec3 rgb=b*(amb+suncol*sun)*ao;
 rgb*=1.-shadowing*.056;
 rgb+=vec3(.96,.68,.34)*pow(max(0.,dot(normalize(V+L),n)),18.)*(F==3?.19:.028);
 if(P.y>0. && F!=8){
  vec2 r=vec2(P.x+.60*P.y,P.z-.50*P.y);
  float dapple=sin(2.6*r.x-.9*r.y+sin(3.13*r.y))+.72*sin(2.5*r.y+1.83*r.x)+.49*sin(6.*r.x-5.*r.y);
  float dShade=smoothstep(.50,1.70,dapple)*smoothstep(2.7,6.7,-r.x+r.y*.34);
  rgb*=1.-dShade*sun*vec3(.145,.114,.076);
 }
 if(F==8)rgb=b*vec3(1.13,1.08,.97);
 // A warm reflection crosses the recessed tooling, confined to the
 // miniature. Negative time is reserved for this effect, never a page hint.
 if(F==11 || F==12){
   float t=clamp(-tm,0.,1.);
   float breath=pow(max(0.,sin(3.14159265*t)),2.);
   float axis=P.x+.49*(P.y-2.77)-.21*(P.z-1.54);
   float r=abs(axis-mix(1.14,4.53,t));
   float beam=(1.-smoothstep(.025,.262,r))*.59+(1.-smoothstep(.006,.049,r))*.41;
   float edge=pow(1.-min(abs(dot(n,V)),1.),2.);
   vec3 gold=vec3(1.,.735,.35);
   float intensity=(F==12?.23:.016)+breath*((F==12?.288:.039)+beam*(.35+.136*edge));
   vec3 mount=P-vec3(2.68,2.913,1.90);
   float pool=exp(-6.*dot(mount,mount));
   intensity+=pool*(.105+.164*breath);
   rgb+=gold*intensity*(1.-.60*rgb);
 }
 if(H!=0 && tm>.0 && tm<1.0){
   float progress=H==1?tm*1.25:tm*1.19-.156;
   float t=clamp(progress,0.,1.);
   float pulse=sin(3.14159265*t);
   float radius=abs(crease-(1.28*t-.14));
   float soft=1.-smoothstep(.002,.175,radius);
   float line=1.-smoothstep(.01,.045,radius);
   float edge=pow(1.-abs(dot(n,V)),2.);
   float value=(.034+.064*edge+.122*soft+.088*line)*pulse;
   vec3 tint=vec3(1.,.795,.47);
   rgb+=tint*max(.0,value)*(vec3(1.)-.47*rgb);
 }
 rgb+=.032*grain+noise*.045;
 outColor=vec4(clamp(rgb,0.,1.),1.);
}`,
  "main.vert": `#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec3 color;
layout(location=4) in float tex;
layout(location=5) in float fx;
uniform mat4 vp,lightVP;
out vec3 P,N,col,sh;
out vec2 UV;
flat out int T,F,H;
out float crease;
void main(){
gl_Position=vp*vec4(pos,1.);sh=(lightVP*vec4(pos,1.)).xyz*.5+.5;
P=pos;N=normal;UV=uv;col=color;T=int(tex+.5);F=int(fx)%16;H=int(fx)/16;crease=fract(fx);
}`,
  "shadow.vert": `#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
uniform mat4 lightVP;
void main(){gl_Position=lightVP*vec4(pos,1.);}`,
  "shadow.frag": `#version 300 es
precision highp float;
void main(){}`
});
