#version 300 es

uniform vec2 viewportSize;
uniform vec2 cameraOffset;
uniform float cameraScale;

layout(location = 0) in vec2 origin;
layout(location = 1) in vec2 across;
layout(location = 2) in vec2 down;
layout(location = 3) in vec4 textureArea;
layout(location = 4) in uvec4 atlasArea;
layout(location = 5) in uvec2 pageAndGlow;
layout(location = 6) in vec4 tint;

out vec2 texturePoint;
flat out uvec4 frameArea;
flat out uvec2 framePageAndGlow;
flat out vec4 frameTint;

void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vec2 point = (origin + across * corner.x + down * corner.y) * cameraScale + cameraOffset;
  gl_Position = vec4(point / viewportSize * vec2(2, -2) + vec2(-1, 1), 0, 1);
  texturePoint = textureArea.xy + textureArea.zw * corner;
  frameArea = atlasArea;
  framePageAndGlow = pageAndGlow;
  frameTint = tint;
}
