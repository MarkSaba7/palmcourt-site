/*! Palm Court (c) 2026. All rights reserved. */
export const FACE_FUNCS=`
  float gThin = 0.0, gWet = 0.0;   // thin skin (ears, nose wings, lids) lit through; a wet eye's fake sky reflection (no environment map)
  bool isBrow() { return isReg(6.0) && vPar.w < 1.05 && vPar.y < 0.45 && vPar.y > 0.05 && vPar.z < -0.4; }
  // The brow's strands run up and out from the inner end.
  vec2 browUV() {
    vec2 p = vec2(abs(vPar.x), vPar.y);
    return vec2(dot(p, vec2(-0.5, 0.87)) * 0.5, dot(p, vec2(0.87, 0.5)) * 0.3);
  }
  float poreHeight(float fine) {
    float h = -smoothstep(0.72, 0.9, cNoise(vRest * 820.0)) * 0.00003 + (cNoise(vRest * 1400.0) - 0.5) * 0.00003;
    h -= (1.0 - smoothstep(0.0, 0.07, abs(cNoise(vRest * 260.0) - 0.5))) * 0.000014;   // the fine criss-cross of the skin
    if (vEdge < 0.999 && abs(vPar.w - 1.5) < 0.1) h += (1.0 - vEdge) * smoothstep(0.62, 0.78, cNoise(vRest * 1500.0)) * 0.00008;   // stubble
    return h * fine;
  }
  vec3 eyeShade() {
    vec2 q = vec2(vPar.x, vPar.y * 0.674); float r = length(q);
    vec2 dr = q / max(r, 1e-3);
    if (vPar.z >= 0.0) return vec3(0.4, 0.35, 0.32);
    float inner = step(vPar.x * sign(vRest.x), 0.0), ax = abs(vPar.x);
    vec3 white = mix(vec3(0.63, 0.6, 0.56), vec3(0.62, 0.45, 0.42), smoothstep(0.85, 1.25, ax));   // pinker in the corners
    float vn = 1.0 - abs(cNoise(vec3(vPar.x * 14.0, vPar.y * 22.0, 3.0)) * 2.0 - 1.0);
    white = mix(white, vec3(0.62, 0.3, 0.28), smoothstep(0.86, 0.97, vn) * smoothstep(0.55, 1.1, ax) * 0.55);   // fine veins
    white = mix(white, vec3(0.66, 0.3, 0.28), inner * smoothstep(0.8, 1.15, ax) * (1.0 - smoothstep(0.1, 0.5, abs(vPar.y))) * 0.9);   // the caruncle in the inner corner
    float f1 = cNoise(vec3(dr * 7.0, r * 4.0)), f2 = cNoise(vec3(dr * 19.0, r * 9.0 + 3.0)), f3 = cNoise(vec3(dr * 3.0, r * 2.0 + 7.0));
    vec3 iris = vec3(0.13, 0.08, 0.045) * (0.5 + 1.2 * (0.55 * f1 + 0.3 * f2 + 0.15 * f3));    // radial fibres
    iris = mix(iris, iris * vec3(2.0, 1.75, 1.2) + 0.008, 0.75 * smoothstep(0.2, 0.28, r) * (1.0 - smoothstep(0.3, 0.4, r)));   // the lighter ring round the pupil
    iris *= 1.0 - 0.72 * smoothstep(0.42, 0.58, r);                                              // the dark limbal ring
    iris = mix(iris, vec3(0.008), 1.0 - smoothstep(0.19, 0.225, r));                              // pupil
    vec3 eye = mix(iris, white, smoothstep(0.575, 0.625, r));
    eye *= 1.0 - 0.45 * smoothstep(0.3, 0.9, vPar.y);                                             // the upper lid's shadow
    eye *= 1.0 - 0.3 * smoothstep(0.55, 0.9, -vPar.y);                                            // lower lid
    if (r > 0.22 && r < 0.56) eye *= 1.0 + 0.4 * smoothstep(0.2, 0.55, -q.y) * (1.0 - smoothstep(0.3, 0.56, r));   // light comes through the iris's lower half
    eye += vec3(0.5, 0.42, 0.38) * exp(-pow((vPar.y + 0.8) / 0.07, 2.0)) * (1.0 - smoothstep(0.5, 1.0, ax)) * 0.3;   // the tear line along the lower lid
    vec2 w = abs(q - vec2(-0.2, 0.2)) - vec2(0.065, 0.05);                                        // the catch-light: a window on the wet cornea
    float cl = 1.0 - smoothstep(0.0, 0.03, length(max(w, 0.0)) + min(max(w.x, w.y), 0.0));
    eye = mix(eye, vec3(1.5), 0.8 * cl * (1.0 - smoothstep(0.55, 0.62, r))) + 0.12 * (1.0 - smoothstep(0.04, 0.1, length(q - vec2(0.2, -0.22)))) * (1.0 - cl);
    gRough = mix(0.12, 0.05, 1.0 - smoothstep(0.55, 0.62, r));
    gWet = 1.0;
    return eye;
  }
  vec3 faceExtras(vec3 c, float near) {
    float fw = length(fwidth(vRest)), fine = near * (1.0 - smoothstep(0.0015, 0.004, fw));
    gThin = 0.0;
    float ax = abs(vPar.x), y = vPar.y;
    if (isReg(0.0) && abs(vPar.w - 1.5) < 0.1) {                                                  // the face's skin
      float fr = smoothstep(0.1, 0.5, -vPar.z), m = cNoise(vRest * 16.0) - 0.5;
      c *= vec3(1.0 + 0.05 * m, 1.0 - 0.09 * m, 1.0 - 0.1 * m);                                   // blood under the skin: blotchy
      c = mix(c, c * vec3(0.88, 0.78, 0.82), 0.45 * exp(-pow((ax - 0.32) / 0.16, 2.0) - pow((y + 0.02) / 0.07, 2.0)) * fr);   // eye bags
      c *= 1.0 - 0.07 * smoothstep(0.74, 0.92, cNoise(vRest * 820.0)) * fine * fr;                // pores
      float lum = dot(vSkin.rgb, vec3(0.3, 0.59, 0.11));
      float fk = smoothstep(0.82, 0.9, cNoise(vRest * 210.0)) * exp(-pow((ax - 0.3) / 0.3, 2.0) - pow((y + 0.2) / 0.25, 2.0)) * fr;
      c = mix(c, c * vec3(0.78, 0.62, 0.52), fk * smoothstep(0.08, 0.4, lum) * 0.5);             // freckles
      float tz = exp(-pow(vPar.x / 0.18, 2.0) - pow((y - 0.4) / 0.25, 2.0)) + exp(-pow(ax / 0.07, 2.0) - pow((y + 0.15) / 0.2, 2.0));
      gRough = mix(gRough, 0.36, clamp(tz, 0.0, 1.0) * 0.6 * fr);                                 // the oily T-zone
      float seamY = y + 0.55 + 0.05 * vPar.x * vPar.x, lw = smoothstep(0.36, 0.14, ax);
      float lip = lw * (exp(-pow((seamY - 0.045) / 0.04, 2.0)) + exp(-pow((seamY + 0.06) / 0.05, 2.0))) * step(vPar.z, -0.3);
      c *= 1.0 - 0.14 * lip * fine * smoothstep(0.35, 0.8, cNoise(vec3(vRest.x * 1400.0, vRest.y * 90.0, vRest.z * 1400.0)));   // lip lines
      gRough = mix(gRough, 0.45, lip * 0.6);                                                     // lips: a little wet
      c *= 1.0 + 0.05 * exp(-pow((ax - 0.045) / 0.012, 2.0) - pow((y + 0.46) / 0.05, 2.0)) * fr;   // the philtrum's ridges
      gThin = exp(-pow((ax - 0.155) / 0.06, 2.0) - pow((y + 0.305) / 0.05, 2.0)) * fr;            // the nose's wings
    }
    if (abs(vPar.w - 7.0) < 0.1 && isReg(0.0)) gThin = 1.0;                                       // ears
    if (abs(vPar.w - 8.0) < 0.1 && isReg(0.0)) {                                                  // eyelids
      float e = vEdge, th = atan(vPar.z, vPar.x);
      float st = cNoise(vec3(th * 22.0, 1.0, 2.0));
      c *= 1.0 - 0.45 * smoothstep(0.6, 0.97, e) * (0.35 + 0.65 * st);                           // lashes
      if (vPar.y > 0.0) c *= 1.0 - 0.2 * exp(-pow((e - 0.3) / 0.07, 2.0));                      // the crease
      c *= mix(vec3(1.0), vec3(1.05, 0.86, 0.83), smoothstep(0.7, 1.0, e));                      // the pink rim
      gRough = mix(gRough, 0.3, smoothstep(0.85, 1.0, e));
      gThin = 0.6;
    }
    if (isBrow()) {
      vec2 bu = browUV();
      float s = cNoise(vec3(bu.x * 470.0, bu.y * 25.0, 0.0));
      c *= 0.55 + 0.9 * s;
    }
    return c;
  }`,WET_FUNCS=`
  // The fake reflection of the sky on a wet eye, where the scene has no environment map (the portrait stage): the hemisphere light's
  // sky/ground colours, mirrored in the eye, strongest at grazing angles.
  vec3 wetEmit(vec3 N) {
  #if NUM_HEMI_LIGHTS > 0 && !defined( ENVMAP_TYPE_CUBE_UV )
    vec3 V = normalize(vViewPosition), R = reflect(-V, N);
    float t = dot(R, hemisphereLights[0].direction) * 0.5 + 0.5, f = 0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
    return gWet * f * mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, t) * 0.6;
  #else
    return vec3(0.0);
  #endif
  }
`;
