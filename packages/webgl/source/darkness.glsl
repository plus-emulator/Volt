uniform vec4 darkPlace;
uniform vec2 darkness;

vec3 darken(vec3 lit, uint ownLight) {
  float distance = length((gl_FragCoord.xy - darkPlace.xy) / darkPlace.zw);
  float share = clamp((distance - darkness.y) / (1.0 - darkness.y), 0.0, 1.0);
  float shade = share * share * share * (share * (share * 6.0 - 15.0) + 10.0);
  return lit * (1.0 - darkness.x * min(shade, 1.0 - float(ownLight) / 255.0));
}
