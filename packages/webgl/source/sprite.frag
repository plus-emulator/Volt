uniform sampler2DArray atlas;

in vec2 texturePoint;
flat in uvec4 frameArea;
flat in uvec2 framePageAndFlags;
flat in vec4 frameTint;

out vec4 color;

void main() {
  vec4 texel = vec4(1);
  if (frameArea.z > 0u) {
    ivec2 frameSize = ivec2(frameArea.zw);
    ivec2 framePoint = ivec2(mod(floor(texturePoint), vec2(frameSize)));
    texel = texelFetch(atlas, ivec3(ivec2(frameArea.xy) + framePoint, framePageAndFlags.x), 0);
  }
  vec4 shaded = texel * frameTint;
  if (shaded.a == 0.0) discard;
  vec3 lit = min(shaded.rgb * findLight(), 1.0);
  bool isGlowing = (framePageAndFlags.y & 1u) == 1u;
  color = vec4(darken(lit, framePageAndFlags.y >> 8) * shaded.a, isGlowing ? 0.0 : shaded.a);
}
