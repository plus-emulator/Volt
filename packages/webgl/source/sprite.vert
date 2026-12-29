uniform vec2 viewportSize;
uniform vec2 cameraOffset;
uniform highp usampler2D drawList;

out vec2 texturePoint;
flat out uvec4 frameArea;
flat out uvec2 framePageAndFlags;
flat out vec4 frameTint;
out vec2 shapePoint;
flat out vec4 shapePlace;
flat out vec4 shapeSize;

const float TILES_PER_HEIGHT = 0.8165;

const int CORNERS[6] = int[6](0, 1, 2, 2, 1, 3);

uvec4 readTexel(int texel) {
  int entry = gl_VertexID / 6;
  return texelFetch(drawList, ivec2(entry % ENTRIES_PER_ROW * ENTRY_TEXELS + texel, entry / ENTRIES_PER_ROW), 0);
}

uvec2 splitShorts(uint word) {
  return uvec2(word & 0xffffu, word >> 16);
}

void main() {
  uvec4 edges = readTexel(0);
  uvec4 downAndTexture = readTexel(1);
  uvec4 textureAndAtlas = readTexel(2);
  uvec4 flagsTintAndPlace = readTexel(3);
  uvec4 placeAndSize = readTexel(4);
  vec2 origin = uintBitsToFloat(edges.xy);
  vec2 across = uintBitsToFloat(edges.zw);
  vec2 down = uintBitsToFloat(downAndTexture.xy);
  vec4 textureArea = uintBitsToFloat(uvec4(downAndTexture.zw, textureAndAtlas.xy));
  vec4 place = uintBitsToFloat(uvec4(flagsTintAndPlace.zw, placeAndSize.xy));
  vec4 size = uintBitsToFloat(uvec4(placeAndSize.zw, readTexel(5).xy));

  int cornerNumber = CORNERS[gl_VertexID % 6];
  vec2 corner = vec2(cornerNumber & 1, cornerNumber >> 1);
  vec2 point = origin + across * corner.x + down * corner.y;
  gl_Position = vec4((point + cameraOffset) / viewportSize * vec2(2, -2) + vec2(-1, 1), 0, 1);
  texturePoint = textureArea.xy + textureArea.zw * corner;
  frameArea = uvec4(splitShorts(textureAndAtlas.z), splitShorts(textureAndAtlas.w));
  framePageAndFlags = splitShorts(flagsTintAndPlace.x);
  frameTint = vec4((uvec4(flagsTintAndPlace.y) >> uvec4(0, 8, 16, 24)) & 0xffu) / 255.0;
  shapePoint = point - vec2((place.x - place.y) * 32.0, (place.x + place.y) * 16.0 - place.z * 32.0);
  shapePlace = vec4(place.xy, place.z * TILES_PER_HEIGHT, place.w);
  shapeSize = vec4(size.xy, size.z * TILES_PER_HEIGHT, size.w);
}
