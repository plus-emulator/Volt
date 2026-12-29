#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;

uniform sampler2DArray atlas;
uniform vec3 roomLight;

in vec2 texturePoint;
flat in uvec4 frameArea;
flat in uvec2 framePageAndGlow;
flat in vec4 frameTint;

out vec4 color;

void main() {
  vec4 texel = vec4(1);
  if (frameArea.z > 0u) {
    ivec2 frameSize = ivec2(frameArea.zw);
    ivec2 framePoint = ivec2(mod(floor(texturePoint), vec2(frameSize)));
    texel = texelFetch(atlas, ivec3(ivec2(frameArea.xy) + framePoint, framePageAndGlow.x), 0);
  }
  vec4 shaded = texel * frameTint;
  if (shaded.a == 0.0) discard;
  color = vec4(shaded.rgb * roomLight * shaded.a, framePageAndGlow.y == 1u ? 0.0 : shaded.a);
}
