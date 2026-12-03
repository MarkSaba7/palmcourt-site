/*! Palm Court (c) 2026. All rights reserved. */
export const HAIR_FUNCS=`
  // A frayed silhouette: where the hair shell turns edge-on its surface breaks up into strands (the pixel is dropped), so the
  // outline is wisps, not a smooth cap. n: a strand's noise 0..1 (the same along a strand), ndv: how face-on the surface is.
  bool hairFray(float ndv, float n) { return ndv < 0.34 * (0.35 + 0.65 * n) * (1.0 + 0.4 * (1.0 - n)) - 0.02; }
  vec3 hairExtras(vec3 c, float near, float ndv) {
    vec2 hu = hairUV();
    float fine = cNoise(vec3(hu.x * 1500.0, hu.y * 60.0, 1.7)), mid = cNoise(vec3(hu.x * 470.0, hu.y * 25.0, 0.0));
    float sf = 1.0 - smoothstep(0.0004, 0.0012, length(fwidth(vRest))), st = cNoise(vec3(hu.x * 190.0, hu.y * 12.0, 2.2));
    c *= (1.0 + near * 0.5 * (fine - 0.5) * sf) * (0.78 + 0.44 * st);   // single strands up close, strands in bunches (6 mm) further off
    c *= 1.0 - 0.2 * clamp((vSkin.a - 0.3) / 0.6, 0.0, 1.0);                                        // wet hair is darker                                                         // single strands, lighter and darker
    float root = 1.0 - smoothstep(0.0, 0.7, vEdge);                                               // by the hairline the scalp tints the hair darker
    c *= 1.0 - 0.18 * root * near;
    c *= 1.0 - 0.25 * (1.0 - ndv) * (1.0 - ndv) * near;                                           // strands dive under each other toward the outline
    c += c * 0.18 * smoothstep(0.82, 0.98, mid) * near;                                           // a few bright strands
    if (vPar.y < -0.3 && vPar.w < 1.05) c = mix(c, c * vec3(1.3, 1.12, 0.95) + 0.015, 0.45 * smoothstep(0.35, 0.8, cNoise(vRest * 70.0)));   // a beard is never one flat colour: lighter patches, thinner on the cheeks
    return c;
  }
  // Light through thin hair from behind, in the hair's own colour.
  vec3 hairThrough(vec3 L, vec3 col, vec3 N, vec3 V, float nl) {
    if (gHair < 0.5) return vec3(0.0);
    float t = pow(max(0.0, -dot(L, V)), 3.0) * smoothstep(0.1, -0.4, nl);
    return col * gHairTint * t * 0.035;
  }`;
