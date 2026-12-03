/*! Palm Court (c) 2026. All rights reserved. */
export const clothDefines=e=>`#define HIPS_I ${e.hips}
#define CHEST_I ${e.chest}
#define ARMR_I ${e.armR}
#define ARML_I ${e.armL}
#define THIGHR_I ${e.thighR}
#define THIGHL_I ${e.thighL}
`,CLOTH_VARY="varying vec4 vFold;",CLOTH_VERT=`
  vFold = vec4(0.0);
  #ifdef USE_SKINNING
  if (aReg > 0.5 && aReg < 2.5) {
    mat3 Mh = mat3(getBoneMatrix(float(HIPS_I))), Mc = mat3(getBoneMatrix(float(CHEST_I)));
    vec3 uh = normalize(Mh * vec3(0.0, 1.0, 0.0)), uc = normalize(Mc * vec3(0.0, 1.0, 0.0));
    vec3 fh = normalize(Mh * vec3(0.0, 0.0, -1.0)), fc = normalize(Mc * vec3(0.0, 0.0, -1.0)), rh = normalize(Mh * vec3(1.0, 0.0, 0.0));
    float sb = dot(cross(uh, uc), rh);
    vFold.x = max(0.0, -sb); vFold.y = max(0.0, sb); vFold.z = atan(dot(cross(fh, fc), uh), dot(fh, fc));
    bool right = position.x > 0.0;
    mat3 Ml = mat3(getBoneMatrix(float(aReg < 1.5 ? (right ? ARMR_I : ARML_I) : (right ? THIGHR_I : THIGHL_I))));
    mat3 Mp = aReg < 1.5 ? Mc : Mh;
    vFold.w = acos(clamp(dot(normalize(Ml * vec3(0.0, -1.0, 0.0)), normalize(Mp * vec3(0.0, -1.0, 0.0))), -1.0, 1.0));
  }
  #endif`,CLOTH_FUNCS=`
  // A plain knit about 3 mm across (wales and courses), gone once a pixel is wider than about a millimetre and a half.
  float knitHeight(float fw) {
    float a = 1.0 - smoothstep(0.0007, 0.0016, fw);
    if (a <= 0.0) return 0.0;
    float u = atan(vPar.y, vPar.x) * (vPar.w > 2.5 ? 0.16 : 0.06), v = vRest.y;
    float wale = sin(u / 0.0028 * 6.2832), course = sin(v / 0.0022 * 6.2832 + wale * 1.3);
    return a * 0.00011 * (0.6 * wale + 0.4 * course);
  }
  // Folds that follow the pose (height in metres, negative = a crease).
  float foldHeight() {
    float amount = vFold.x + vFold.y + abs(vFold.z) + vFold.w;
    if (amount < 0.05 || vReg < 0.5 || vReg > 2.5) return 0.0;
    float h = 0.0, n = cNoise(vec3(vRest.x * 11.0, vRest.y * 38.0, vRest.z * 11.0)) - 0.5;
    if (isReg(1.0) && vPar.w > 2.5 && vPar.w < 3.5) {
      float y = vPar.z, front = step(vPar.y, 0.0), ux = vRest.x * y / vRest.y;
      float comp = clamp(mix(vFold.y, vFold.x, front) / 0.5, 0.0, 1.0);
      h -= 0.0035 * comp * exp(-pow((y - 1.12) / 0.075, 2.0)) * (1.0 - abs(sin(y * 130.0 + 3.0 * n)));                        // bent at the waist: horizontal creases
      float tw = clamp(abs(vFold.z) / 0.5, 0.0, 1.0);
      h -= 0.002 * tw * smoothstep(0.95, 1.12, y) * (1.0 - smoothstep(1.35, 1.45, y)) * (1.0 - abs(sin(y * 85.0 + sign(vFold.z) * ux * 60.0 + 2.5 * n)));   // twisted: diagonal creases
      vec2 ap = vec2(abs(ux) - 0.2, y - 1.34);
      h -= 0.002 * clamp(vFold.w / 1.0, 0.0, 1.0) * exp(-dot(ap, ap) / 0.012) * (1.0 - abs(sin(atan(ap.y, -ap.x) * 7.0 + 2.0 * n)));   // a raised arm drags the cloth toward the armpit
    } else if (isReg(2.0) && vPar.w < 0.5) {
      float c = clamp(vFold.w / 1.0, 0.0, 1.0), fr = smoothstep(0.3, -0.6, vPar.y);
      h -= 0.0035 * c * fr * exp(-pow((vPar.z - 0.88) / 0.06, 2.0)) * (1.0 - abs(sin((vPar.z + abs(vRest.x) * 1.4) * 120.0 + 3.0 * n)));   // a raised thigh: creases across the front of the hip
    }
    return h;
  }
  // Seams and weave on the colour: the side seam of a shirt is a stitched line, the folds' valleys are a little darker, the knit's pits too.
  vec3 clothExtras(vec3 c, float fw) {
    if (!(isReg(1.0) || isReg(2.0))) return c;
    float fh = foldHeight();
    c *= 1.0 + 55.0 * min(fh, 0.0) * 0.5 + 0.0;
    if (isReg(1.0) && vPar.w > 2.5 && vPar.w < 3.5) {
      float side = exp(-pow(vPar.y / 0.014, 2.0)) * step(0.5, abs(vPar.x));
      float dash = smoothstep(0.35, 0.5, abs(fract(vRest.y * 380.0) - 0.5));
      c *= 1.0 - side * (0.1 + 0.12 * dash) * (1.0 - smoothstep(0.0007, 0.002, fw));   // (stitched, as far as a pixel can tell)
    }
    float kh = knitHeight(fw);
    c *= 1.0 + 160.0 * kh * 0.5;
    return c;
  }`;
