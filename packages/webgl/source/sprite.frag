#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;

uniform sampler2DArray atlas;
uniform vec3 roomLight;

in vec2 texturePoint;
flat in uvec4 frameArea;
flat in uvec2 framePageAndFlags;
flat in vec4 frameTint;

out vec4 color;

const float HIGHLIGHT_STRENGTH = 0.5;
const vec3 HIGHLIGHTS[3] = vec3[3](vec3(0.3, 1, 0.4), vec3(0.25, 0.65, 1), vec3(0.85, 0.4, 1));

void main() {
  vec4 texel = vec4(1);
  if (frameArea.z > 0u) {
    ivec2 frameSize = ivec2(frameArea.zw);
    ivec2 framePoint = ivec2(mod(floor(texturePoint), vec2(frameSize)));
    texel = texelFetch(atlas, ivec3(ivec2(frameArea.xy) + framePoint, framePageAndFlags.x), 0);
  }
  vec4 shaded = texel * frameTint;
  if (shaded.a == 0.0) discard;
  vec3 lit = shaded.rgb * roomLight;
  uint highlight = framePageAndFlags.y >> 1;
  if (highlight > 0u) lit = mix(lit, HIGHLIGHTS[highlight - 1u], HIGHLIGHT_STRENGTH);
  bool isGlowing = (framePageAndFlags.y & 1u) == 1u;
  color = vec4(lit * shaded.a, isGlowing ? 0.0 : shaded.a);
}
