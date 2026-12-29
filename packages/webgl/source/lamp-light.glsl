uniform vec3 roomLight;
uniform vec3 dimmedLight;
uniform float reach;
uniform float haloStrength;
uniform int lampCount;
uniform vec3 lampPlaces[MOST_LAMPS];
uniform vec3 lampColors[MOST_LAMPS];
uniform int blockerCount;
uniform vec4 blockerPlaces[MOST_BLOCKERS];
uniform vec3 blockerSizes[MOST_BLOCKERS];

in vec2 shapePoint;
flat in vec4 shapePlace;
flat in vec4 shapeSize;

const vec3 VIEW = vec3(1, 1, 0.8165);
const vec3 RIGHT = vec3(0.7071, -0.7071, 0);
const vec3 FRONT = vec3(0.7071, 0.7071, 0);
const float TILE_PIXELS = 45.255;
const float HEIGHT_PIXELS = 39.19;
const float SELF_LIGHT = 0.1;

struct Spot {
  vec3 point;
  vec3 normal;
};

Spot findFlatSpot(vec3 ground, vec3 normal) {
  return Spot(ground - VIEW * (dot(normal, ground) / dot(normal, VIEW)), normalize(normal));
}

Spot findBoxSpot(vec3 ground, vec3 size) {
  vec3 low = vec3(-size.xy, 0);
  vec3 enter = (low - ground) / VIEW;
  vec3 leave = (size - ground) / VIEW;
  float back = max(enter.x, max(enter.y, enter.z));
  float front = min(leave.x, min(leave.y, leave.z));
  vec3 point = clamp(ground + VIEW * (front > back ? front : (front + back) * 0.5), low, size);
  vec3 rounded = (point - (low + size) * 0.5) / max((size - low) * 0.5, 0.01);
  return Spot(point, normalize(pow(abs(rounded), vec3(5)) * sign(rounded) + VIEW * 0.12));
}

Spot findBodySpot(vec3 size) {
  float across = clamp(shapePoint.x / (TILE_PIXELS * size.x), -1.0, 1.0);
  float forward = sqrt(1.0 - across * across);
  float height = max((forward * size.x * TILE_PIXELS * 0.5 - shapePoint.y) / HEIGHT_PIXELS, 0.0);
  vec3 outward = RIGHT * across + FRONT * forward;
  float upward = 0.1 + 0.8 * smoothstep(size.z * 0.7, size.z, height);
  return Spot(outward * size.x + vec3(0, 0, height), normalize(outward + vec3(0, 0, upward)));
}

float blockWithBody(vec3 point, vec3 way, vec3 place, vec3 size) {
  float along = clamp(dot(place.xy - point.xy, way.xy) / max(dot(way.xy, way.xy), 0.0001), 0.0, 1.0);
  vec3 nearest = point + way * along;
  float edge = 0.05 + 0.3 * along;
  float side = 1.0 - smoothstep(max(size.x - edge, 0.0), size.x + edge, distance(nearest.xy, place.xy));
  float height = nearest.z - place.z;
  return side * smoothstep(-0.05, 0.05, height) * (1.0 - smoothstep(size.z - 0.2, size.z + 0.1, height));
}

float blockWithBox(vec3 point, vec3 way, vec3 place, vec3 size) {
  vec3 low = place - vec3(size.xy, 0);
  vec3 high = place + size;
  if (all(greaterThan(point, low + 0.02)) && all(lessThan(point, high - 0.02))) return 0.0;
  vec3 slope = way + vec3(equal(way, vec3(0))) * 0.0001;
  vec3 first = (low - point) / slope;
  vec3 second = (high - point) / slope;
  vec3 near = min(first, second);
  vec3 far = max(first, second);
  float enter = max(max(near.x, near.y), max(near.z, 0.0));
  float leave = min(min(far.x, far.y), min(far.z, 0.98));
  return smoothstep(0.0, 0.08 + 0.7 * enter, (leave - enter) * length(way));
}

float findOpenShare(vec3 point, vec3 way) {
  int ownBlocker = int(shapeSize.w) - 1;
  float openShare = 1.0;
  for (int blocker = 0; blocker < blockerCount && openShare > 0.01; blocker += 1) {
    if (blocker == ownBlocker) continue;
    vec4 place = blockerPlaces[blocker];
    vec3 size = blockerSizes[blocker];
    bool isBody = place.w > 0.5;
    openShare *= 1.0 - (isBody ? blockWithBody(point, way, place.xyz, size) : blockWithBox(point, way, place.xyz, size));
  }
  return openShare;
}

vec3 gatherLamps(Spot spot) {
  vec3 light = vec3(0);
  for (int lamp = 0; lamp < lampCount; lamp += 1) {
    vec3 way = lampPlaces[lamp] - spot.point;
    float far = length(way);
    if (far >= reach) continue;
    float fade = 1.0 - pow(far / reach, 4.0);
    float strength = fade * fade / (1.0 + far * far * 0.3);
    float facing = clamp((dot(spot.normal, way / max(far, 0.001)) + 0.12) / 1.12, 0.0, 1.0);
    float direct = facing > 0.0 ? facing * findOpenShare(spot.point + spot.normal * 0.03, way) : 0.0;
    light += lampColors[lamp] * strength * (direct + SELF_LIGHT);
  }
  float strongest = max(light.r, max(light.g, light.b));
  return light / max(strongest, 0.001) * (1.0 - exp(-strongest));
}

Spot findSpot(int kind) {
  vec3 ground = vec3(shapePoint.y / 32.0 + shapePoint.x / 64.0, shapePoint.y / 32.0 - shapePoint.x / 64.0, 0);
  if (kind == BOX) return findBoxSpot(ground, shapeSize.xyz);
  if (kind == BODY) return findBodySpot(shapeSize.xyz);
  return findFlatSpot(ground, shapeSize.xyz);
}

vec3 findLight() {
  int kind = int(shapePlace.w);
  if (kind == UNLIT) return roomLight;
  if (kind == LAMP) return mix(roomLight, vec3(1), shapeSize.x);
  if (kind == HALO) {
    float closeness = max(1.0 - length(shapePoint) / HALO_PIXELS, 0.0);
    return vec3(closeness * closeness * closeness * haloStrength);
  }
  Spot spot = findSpot(kind);
  vec3 light = gatherLamps(Spot(spot.point + shapePlace.xyz, spot.normal));
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  return dimmedLight + max(light - dimmedLight * light, 0.0) + grain / 255.0;
}
