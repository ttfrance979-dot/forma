function finishFrame(renderer){
 const T=THREE
 if(!renderer.capabilities.isWebGL2)return (a,b)=>renderer.render(a,b)
 const rt=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples)})
 rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const scene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={colorMap:{value:rt.texture},dep:{value:rt.depthTexture},inv:{value:new T.Matrix4()},scale:{value:new T.Vector2()}}
 const shader=new T.ShaderMaterial({
 uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coord;
 uniform sampler2D colorMap;
 uniform highp sampler2D dep;
 uniform mat4 inv;
 uniform vec2 scale;
 vec3 at(vec2 uv){
 float d=texture2D(dep,uv).x;
 vec4 v=inv*vec4(2.*uv-1.,2.*d-1.,1.);
 return v.xyz/v.w;
 }
 void main(){
 vec3 pos=at(coord);
 vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
 vec3 col=texture2D(colorMap,coord).rgb;
 vec2 v=vec2(.8621,.5067);
 float occ=0.;
 for(int i=0;i<18;i++){
 float k=(float(i)+.65)/18.;
 float rad=.018+.45*k*k;
 vec2 pt=coord+v*scale*rad/max(-pos.z,.25);
 vec3 delta=at(pt)-pos;
 float len=max(length(delta),.0005);
 float weight=1.-smoothstep(.06,.49,len);
 occ+=max(0.,dot(n,delta)/len-.047)*weight;
 v=mat2(-.73737,.67549,-.67549,-.73737)*v;
 }
 float vignet=1.-.32*dot(coord-.5,coord-.5);
 col*=max(.43,1.-occ*.115)*vignet;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
 })
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 return (room,camera)=>{
 const w=renderer.domElement.width,h=renderer.domElement.height
 if(w<1||h<1)return
 rt.setSize(w,h)
 u.inv.value.copy(camera.projectionMatrixInverse)
 u.scale.value.set(camera.projectionMatrix.elements[0]*.5,camera.projectionMatrix.elements[5]*.5)
 renderer.setRenderTarget(rt);renderer.render(room,camera);renderer.setRenderTarget(null);renderer.render(scene,ortho)
 }
}
