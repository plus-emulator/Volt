uniform sampler2DArray atlas;

in vec2 texturePoint;
flat in uvec4 frameArea;
flat in uvec2 framePageAndFlags;
flat in vec4 frameTint;

out vec4 color;

vec4 findTone(uint highlight) {
  switch (highlight) {
    case 1u:
      return vec4(0.15, 0.5, 0.2, 0.5);
    case 2u:
      return vec4(0.125, 0.325, 0.5, 0.5);
    case 3u:
      return vec4(0.425, 0.2, 0.5, 0.5);
    case 4u:
      return vec4(0.3137, 0.3137, 0.3137, 0.92);
    default:
      return vec4(0.1529, 0.5961, 0.4588, 1);
  }
}

void main() {
  vec4 texel = vec4(1);
  if (frameArea.z > 0u) {
    ivec2 frameSize = ivec2(frameArea.zw);
    ivec2 framePoint = ivec2(mod(floor(texturePoint), vec2(frameSize)));
    texel = texelFetch(atlas, ivec3(ivec2(frameArea.xy) + framePoint, framePageAndFlags.x), 0);
  }
  vec4 shaded = texel * frameTint;
  if (shaded.a == 0.0) discard;
  vec3 lit = shaded.rgb * findLight();
  uint highlight = (framePageAndFlags.y >> 1) & 7u;
  if (highlight > 0u) {
    vec4 tone = findTone(highlight);
    lit = min(lit * tone.a + tone.rgb, 1.0);
  }
  bool isGlowing = (framePageAndFlags.y & 1u) == 1u;
  color = vec4(darken(lit, framePageAndFlags.y >> 8) * shaded.a, isGlowing ? 0.0 : shaded.a);
}
