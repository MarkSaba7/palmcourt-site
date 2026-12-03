/*! Palm Court (c) 2026. All rights reserved. */
import*as i from"three";export const WEAR_ATTR="attribute vec4 aWear;",WEAR_VARY="varying vec4 vWear;",WEAR_VS="vWear = aWear;";export function addWear(t,e){const a=t.attributes.position.count,s=new Float32Array(a*4),o=e.sleeve>.001?1.455-e.sleeve:9;for(let r=0;r<a;r++)s.set([e.dirt||0,o,e.shorts??.7,e.sock??.2],r*4);t.setAttribute("aWear",new i.Float32BufferAttribute(s,4))}export function setDirt(t,e){t.look.dirt=e;for(const a of[t.mesh.geometry,t.lodMesh&&t.lodMesh.geometry]){const s=a&&a.attributes.aWear;if(s){for(let o=0;o<s.count;o++)s.array[o*4]=e;s.needsUpdate=!0}}}export const WEAR_FUNCS=`
  float beadHeight(float fine) {
    float sw = clamp((vSkin.a - 0.3) / 0.6, 0.0, 1.0);
    if (sw < 0.05 || fine <= 0.0) return 0.0;
    return smoothstep(0.78, 0.86, cNoise(vRest * 310.0)) * sw * 0.00022 * fine;   // drops of sweat stand proud of the skin
  }
  vec3 bandShade(vec3 c, float near) {
    if (vPar.w > 5.5) {                                                                         // the bandana: a faded print on mottled cotton
      vec3 p = vRest * 105.0, f = fract(p) - 0.5; float h = cHash(floor(p)), d = length(f);
      float ink = h < 0.55 ? 1.0 - smoothstep(0.12 + 0.12 * h, 0.16 + 0.12 * h, d) : 1.0 - smoothstep(0.03, 0.06, abs(d - 0.3));
      vec3 inkC = dot(c, vec3(0.3, 0.59, 0.11)) > 0.35 ? c * vec3(0.18, 0.22, 0.4) : mix(c, vec3(0.85), 0.8);
      return mix(c, inkC, mix(0.15, ink, near) * 0.42) * (0.93 + 0.14 * cNoise(vRest * 420.0)) * (0.9 + 0.2 * cNoise(vec3(vRest.x * 14.0, vRest.y * 40.0, vRest.z * 14.0)));
    }
    float be = vEdge - 0.5, ang = atan(vPar.y, vPar.x);                                         // sweatbands: terry cloth, a stitched hem, ribs
    c *= 1.0 - 0.3 * exp(-pow((be - 0.09) / 0.012, 2.0)) * (0.5 + 0.5 * step(0.5, fract(ang * 95.0))) * near - 0.12 * (1.0 - smoothstep(0.0, 0.12, be));
    c *= (0.95 + 0.05 * sin(ang * 140.0) * near) * (0.9 + 0.15 * cNoise(vRest * 650.0)) * (0.95 + 0.1 * cNoise(vRest * 190.0)) * (0.94 + 0.12 * cNoise(vec3(vRest.x * 18.0, vRest.y * 45.0, vRest.z * 18.0)));
    return mix(c, vec3(dot(c, vec3(0.33))), 0.12);
  }
  vec3 wearExtras(vec3 c, float near, float fw) {
    float dirt = vWear.x, sw = clamp((vSkin.a - 0.3) / 0.6, 0.0, 1.0), fine = near * (1.0 - smoothstep(0.0015, 0.004, fw));
    if (isReg(0.0) && vPar.w < 0.5 && vPar.z > 0.1) {                                           // tan lines: pale where a sleeve, shorts or socks cover the skin
      float ay = vPar.z, ux = vRest.x * ay / max(0.05, vRest.y);
      float leg = 1.0 - step(0.9, ay), arm = (1.0 - leg) * step(0.17, abs(ux)) * step(ay, 1.5);
      float cover = arm * smoothstep(vWear.y - 0.07, vWear.y + 0.01, ay) + leg * (smoothstep(vWear.z - 0.07, vWear.z + 0.01, ay) + 1.0 - smoothstep(vWear.w - 0.01, vWear.w + 0.06, ay));
      c = mix(c, c * vec3(1.24, 1.15, 1.1) + 0.02, clamp(cover, 0.0, 1.0) * 0.85);
    }
    if (isReg(1.0) && gSkin > 0.5 && vPar.z < 1.46) c = mix(c, c * vec3(1.24, 1.15, 1.1) + 0.02, 0.85);   // the chest in a V-neck or a tank top's armholes: never seen the sun
    if (gSkin > 0.5 && sw > 0.05) {                                                             // sweat: beads, darker skin, a wet sheen
      float b = smoothstep(0.78, 0.86, cNoise(vRest * 310.0)) * sw * fine;
      c *= 1.0 - 0.03 * sw;
      gRough = mix(gRough, 0.05, b);
    }
    if (isReg(4.0) && vPar.w > 1.5 && vPar.w < 2.4 && fine > 0.0) {                              // the shoe's upper: an open mesh over the foot, not over the laces, toe cap or heel
      float m = (1.0 - smoothstep(0.03, 0.045, abs(vPar.x)) * 0.0) * step(0.03, abs(vPar.x) + step(vPar.z, -0.14) + step(-0.04, vPar.z)) * step(0.03, vPar.y);
      float k = 6.2832 / 0.0036, hx = sin(vPar.z * k) * sin(vPar.y * k * 1.15 + sin(vPar.z * k) * 1.2);
      c *= 1.0 - 0.14 * smoothstep(0.35, 0.85, hx) * m * fine;
      gRough = mix(gRough, 0.8, m * 0.5);
    }
    if (dirt > 0.002) {                                                                         // clay climbing up from the sole
      float yy = vRest.y, grain = cNoise(vRest * 55.0), speck = cNoise(vRest * 240.0), reach = 0.0;
      if (isReg(4.0) || isReg(5.0)) reach = 0.1;
      else if (isReg(3.0)) reach = 0.17;
      else if (isReg(0.0) && vPar.w < 0.5 && vPar.z < 0.45 && vPar.z > 0.1) reach = 0.2;
      if (reach > 0.0) {
        float m0 = 1.0 - smoothstep(0.0, reach, yy) + 0.35 * (grain - 0.5) + (isReg(0.0) ? 0.0 : 0.2 * (speck - 0.5));
        if (isReg(4.0) && vPar.z < -0.13) m0 += 0.25 * smoothstep(0.05, 0.0, yy + 0.03 - 0.1 * (cNoise(vRest * 25.0)));   // scuffed toe
        float m = smoothstep(1.0 - dirt * 1.1, 1.22 - dirt * 1.1, m0) * (isReg(0.0) ? 0.3 : 0.92);
        c = mix(c, vec3(0.3, 0.075, 0.032) * (0.7 + 0.7 * grain), m);
        gRough = mix(gRough, 0.95, m);
      }
    }
    return c;
  }`;
