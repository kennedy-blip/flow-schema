#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform vec2 u_resolution;
uniform float u_time;
void main(){
  vec2 pixel=v_uv*u_resolution;
  vec2 grid=abs(fract(pixel/32.0-0.5)-0.5)/fwidth(pixel/32.0);
  float line=1.0-min(min(grid.x,grid.y),1.0);
  float pulse=0.5+0.5*sin(u_time*0.15);
  vec3 base=vec3(0.025,0.055,0.09);
  vec3 ink=vec3(0.10,0.32,0.42)*pulse;
  fragColor=vec4(mix(base,ink,line*0.12),1.0);
}