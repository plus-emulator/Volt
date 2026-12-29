uniform vec2 viewportSize;
uniform vec2 cameraOffset;

layout(location = 0) in vec2 origin;
layout(location = 1) in vec2 across;
layout(location = 2) in vec2 down;
layout(location = 3) in vec4 textureArea;
layout(location = 4) in uvec4 atlasArea;
layout(location = 5) in uvec2 pageAndFlags;
layout(location = 6) in vec4 tint;
layout(location = 7) in vec4 place;
layout(location = 8) in vec4 size;

out vec2 texturePoint;
flat out uvec4 frameArea;
flat out uvec2 framePageAndFlags;
flat out vec4 frameTint;
out vec2 shapePoint;
flat out vec4 shapePlace;
flat out vec4 shapeSize;

const float TILES_PER_HEIGHT = 0.8165;

void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 point = origin + across * corner.x + down * corner.y;
  gl_Position = vec4((point + cameraOffset) / viewportSize * vec2(2, -2) + vec2(-1, 1), 0, 1);
  texturePoint = textureArea.xy + textureArea.zw * corner;
  frameArea = atlasArea;
  framePageAndFlags = pageAndFlags;
  frameTint = tint;
  shapePoint = point - vec2((place.x - place.y) * 32.0, (place.x + place.y) * 16.0 - place.z * 32.0);
  shapePlace = vec4(place.xy, place.z * TILES_PER_HEIGHT, place.w);
  shapeSize = vec4(size.xy, size.z * TILES_PER_HEIGHT, size.w);
}
