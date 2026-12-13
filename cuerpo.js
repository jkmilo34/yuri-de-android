import * as THREE from "three";
const D = Math.PI / 180;
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), qd = new THREE.Quaternion();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
// rotación en el marco del mundo: primero z, luego x, luego y (grados)
function rot(out, x, y, z) {
  out.setFromAxisAngle(Z, z * D);
  out.premultiply(qa.setFromAxisAngle(X, x * D));
  return out.premultiply(qb.setFromAxisAngle(Y, y * D));
}
// head/spine: [giro, cabeceo(+ mira abajo / inclina adelante), ladeo]; arm: [subir, adelante, hacia adentro]; elb: [doblar, hacia adentro]
export const POSES = {
  neutral:     { arm: [-6, 4, 0], elb: [12, 0] },
  feliz:       { head: [0, -2, 7], spine: [0, 0, -2], sh: 2, arm: [-3, 6, 0], elb: [40, 30] },
  timida:      { head: [0, 10, 8], spine: [0, 4, 0], sh: 6, arm: [-23, 27, 15], elb: [51, 73], z: -10 },
  sorprendida: { head: [0, -6, 0], spine: [0, -6, 0], sh: 4, arm: [-5, 41, -6], elb: [135, 61], z: -40 },
  triste:      { head: [0, 14, 4], spine: [0, 6, 0], sh: -2, arm: [-22, -2, 0], elb: [4, 17] },
  pensativa:   { head: [0, 4, 6], spine: [0, 2, 0], armR: [-16, 42, 28], elbR: [96, 69], armL: [-23, 27, 15], elbL: [51, 73] },
  enojada:     { head: [0, 5, 0], spine: [0, 4, 0], sh: 3, arm: [-10, 10, 0], elb: [40, 8] },
  nerviosa:    { head: [0, 8, 5], spine: [0, 3, 0], sh: 5, arm: [-23, 27, 15], elb: [51, 73], fid: 1 },
  enamorada:   { head: [0, 6, 9], spine: [0, 0, -3], sh: 2, arm: [-16, 42, 28], elb: [96, 69], z: 25 },
  emocionada:  { head: [0, -3, 5], arm: [-23, 51, 2], elb: [94, 80], reb: 1 },
  obsesionada: { head: [0, 6, -5], spine: [0, 9, 0], arm: [-14, 16, 30], elb: [83, 59], z: 60 },
};
const HUESOS = ["Head", "Neck", "UpperBody", "UpperBody2", "Shoulder_R", "Shoulder_L", "Arm_R", "Arm_L", "Elbow_R", "Elbow_L"];

export class Cuerpo {
  constructor(obj) {
    this.dz = 0; this.dy = 0; this.habla = 0; this.fid = 0; this.reb = 0; this.gesto = null; this.cur = {}; this.vh = 0; this.hyPrev = 0;
    obj.updateMatrixWorld(true);
    const mapa = {}, pelo = [];
    obj.traverse(o => { if (!o.isBone) return; if (!(o.name in mapa)) mapa[o.name] = o; if (/^(BackHair|FrontHair|Sideburn)/.test(o.name) && !/_end$/.test(o.name)) pelo.push(o); });
    const mk = b => { if (!b) return null; const P = b.parent.getWorldQuaternion(new THREE.Quaternion()); return { b, rest: b.quaternion.clone(), P, Pi: P.clone().invert() }; };
    this.h = {}; for (const n of HUESOS) this.h[n] = mk(mapa[n]);
    this.sR = mapa.Arm_R ? (Math.sign(new THREE.Vector3().setFromMatrixPosition(mapa.Arm_R.matrixWorld).x) || -1) : -1; this.sL = -this.sR;
    this.pelo = pelo.map(b => { let d = 0, p = b.parent; while (p && p.isBone && /Hair|Sideburn/.test(p.name)) { d++; p = p.parent; }
      let h = 0; for (const c of b.name) h = (h * 31 + c.charCodeAt(0)) % 997; return { ...mk(b), d, fase: h / 997 * 6.28 }; });
  }
  saludo() { this.gesto = { t: 0, dur: 2.8 }; }
  poner(r, x, y, z, k = 1) {
    if (!r) return;
    rot(qc, x * k, y * k, z * k);
    r.b.quaternion.copy(qd.copy(r.Pi).multiply(qc).multiply(r.P).multiply(r.rest));
  }
  update(dt, t, emo, hablando, rx = 0, ry = 0) {
    const p = POSES[emo] || POSES.neutral, a = p.arm || [0, 0, 0], e = p.elb || [0, 0], hd = p.head || [0, 0, 0], s = p.spine || [0, 0, 0];
    const aR = p.armR || a, aL = p.armL || a, eR = p.elbR || e, eL = p.elbL || e;
    const T = { hy: hd[0], hp: hd[1], hr: hd[2], sy: s[0], sp: s[1], sr: s[2], sh: p.sh || 0, aRr: aR[0], aRf: aR[1], aRi: aR[2], aLr: aL[0], aLf: aL[1], aLi: aL[2],
      eRf: eR[0], eRi: eR[1], eLf: eL[0], eLi: eL[1], z: p.z || 0 };
    let env = 0; const g = this.gesto;
    if (g) { g.t += dt; env = Math.max(0, Math.min(1, g.t / .35, (g.dur - g.t) / .45)); if (g.t > g.dur) this.gesto = null;
      T.aRr += (66 - T.aRr) * env; T.aRf += (8 - T.aRf) * env; T.aRi += (0 - T.aRi) * env; T.eRf += (70 - T.eRf) * env; T.eRi += (0 - T.eRi) * env; T.hr += 8 * env; }
    const k = 1 - Math.exp(-dt * 4.5);
    for (const n in T) { this.cur[n] ??= T[n]; this.cur[n] += (T[n] - this.cur[n]) * k; }
    this.fid += ((p.fid || 0) - this.fid) * k; this.reb += ((p.reb || 0) - this.reb) * k;
    const hb = (this.habla += ((hablando ? 1 : 0) - this.habla) * Math.min(1, dt * 4));
    const v = { ...this.cur }, S = Math.sin;
    v.sp += S(t * 1.5) * .8; v.sh += S(t * 1.5 + .5) * .7; v.sr += S(t * .6) * 1.2;
    v.hy += S(t * .37) * 2 + rx * 16; v.hp += S(t * .53) * 1.2 + ry * 9; v.hr += S(t * .43 + 1) * 1.2;
    v.aRr += S(t * .8) * 1.2; v.aLr += S(t * .8 + 1.3) * 1.2; v.eRf += S(t * .9) * 2; v.eLf += S(t * .9 + 2) * 2;
    v.hp += (S(t * 3.1) * 3 + S(t * 1.7) * 2) * hb; v.hr += S(t * 1.3) * 2 * hb;
    v.eRf += (S(t * 2.3) + S(t * 3.7) * .5) * 9 * hb; v.eLf += (S(t * 2.1 + 1) + S(t * 3.3) * .5) * 9 * hb;
    v.aRf += S(t * 2.9 + 1) * 6 * hb; v.aLf += S(t * 2.6) * 6 * hb; v.eRi += S(t * 2) * 5 * hb; v.eLi += S(t * 1.9 + 2) * 5 * hb;
    v.eRi += S(t * 7) * 9 * this.fid; v.eLi += S(t * 7 + 1.5) * 9 * this.fid; v.eRf += S(t * 5) * 5 * this.fid;
    v.sp += S(t * 6) * 2 * this.reb; this.dy = Math.abs(S(t * 6)) * 16 * this.reb; this.dz = v.z;
    const H = this.h, sR = this.sR, sL = this.sL, wave = S(t * 11) * 22 * env;
    this.poner(H.Head, v.hp, v.hy, v.hr, .65); this.poner(H.Neck, v.hp, v.hy, v.hr, .35);
    this.poner(H.UpperBody, v.sp, v.sy, v.sr, .5); this.poner(H.UpperBody2, v.sp, v.sy, v.sr, .5);
    this.poner(H.Shoulder_R, 0, 0, v.sh * sR); this.poner(H.Shoulder_L, 0, 0, v.sh * sL);
    this.poner(H.Arm_R, -v.aRf, -sR * v.aRi, v.aRr * sR); this.poner(H.Arm_L, -v.aLf, -sL * v.aLi, v.aLr * sL);
    this.poner(H.Elbow_R, -v.eRf, -sR * v.eRi, wave); this.poner(H.Elbow_L, -v.eLf, -sL * v.eLi, 0);
    const dh = (v.hy - this.hyPrev) / Math.max(dt, .001); this.hyPrev = v.hy; this.vh += (dh - this.vh) * Math.min(1, dt * 6);
    const arrastre = Math.max(-2, Math.min(2, -this.vh * .04));
    for (const q of this.pelo) this.poner(q, S(t * .9 + q.fase) * .8 * (.5 + .1 * q.d), 0, (S(t * 1.3 + q.fase) * 1.1 + arrastre) * (.5 + .12 * q.d));
  }
}
