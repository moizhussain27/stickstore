"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, Sparkles } from "@react-three/drei";
import gsap from "gsap";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { ShapeKind } from "@/lib/studio/config";

export type ViewCommand = { kind: "front" | "back" | "left" | "right" | "reset" | "spin"; n: number };

export type SceneProps = {
  kind: ShapeKind;
  /** Printable face aspect (w/h). */
  aspect: number;
  chain: boolean;
  laminated: boolean;
  front: HTMLCanvasElement | null;
  back: HTMLCanvasElement | null;
  /** Increments whenever the canvases were redrawn. */
  version: number;
  view: ViewCommand;
  inspect: boolean;
  /** Increments when new artwork arrives (plays a small reveal). */
  pulse: number;
  reducedMotion: boolean;
};

const MAX_DIM = { sheet: 2.25, hexagon: 2.05, card: 1.55 } as const;
const DEPTH = { sheet: 0.012, hexagon: 0.014, card: 0.03 } as const;

function dims(kind: ShapeKind, aspect: number) {
  const m = MAX_DIM[kind];
  return aspect < 1 ? { W: m * aspect, H: m } : { W: m, H: m / aspect };
}

/** Outline in normalized 0..1 space — ShapeGeometry uses x,y as UVs, so the texture maps 1:1. */
function makeShape(kind: ShapeKind, W: number, H: number, hole: boolean): THREE.Shape {
  const s = new THREE.Shape();
  if (kind === "hexagon") {
    const pts: [number, number][] = [
      [0.5, 1],
      [1, 0.75],
      [1, 0.25],
      [0.5, 0],
      [0, 0.25],
      [0, 0.75],
    ];
    s.moveTo(...pts[0]);
    pts.slice(1).forEach((p) => s.lineTo(...p));
    s.closePath();
    return s;
  }
  if (kind === "card") {
    const r = 0.11; // world units
    const rx = r / W;
    const ry = r / H;
    s.moveTo(rx, 0);
    s.lineTo(1 - rx, 0);
    s.absellipse(1 - rx, ry, rx, ry, -Math.PI / 2, 0, false, 0);
    s.lineTo(1, 1 - ry);
    s.absellipse(1 - rx, 1 - ry, rx, ry, 0, Math.PI / 2, false, 0);
    s.lineTo(rx, 1);
    s.absellipse(rx, 1 - ry, rx, ry, Math.PI / 2, Math.PI, false, 0);
    s.lineTo(0, ry);
    s.absellipse(rx, ry, rx, ry, Math.PI, Math.PI * 1.5, false, 0);
    if (hole) {
      const hr = 0.06;
      const path = new THREE.Path();
      path.absellipse(0.5, 1 - 0.1 / H - hr / H, hr / W, hr / H, 0, Math.PI * 2, true, 0);
      s.holes.push(path);
    }
    return s;
  }
  s.moveTo(0, 0);
  s.lineTo(1, 0);
  s.lineTo(1, 1);
  s.lineTo(0, 1);
  s.closePath();
  return s;
}

function useCanvasTexture(canvas: HTMLCanvasElement | null, version: number) {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const holder = useMemo(() => {
    if (!canvas) return null;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    let size = `${canvas.width}x${canvas.height}`;
    return {
      texture: t,
      refresh: () => {
        // GPU storage is fixed-size: when the canvas size changes, free it so it's re-created at the new size
        // (otherwise the new image is drawn over the corner of the old one).
        const next = `${canvas.width}x${canvas.height}`;
        if (next !== size) {
          size = next;
          t.dispose();
        }
        t.needsUpdate = true;
      },
      dispose: () => t.dispose(),
    };
  }, [canvas, gl]);
  useEffect(() => {
    if (!holder) return;
    holder.refresh();
    invalidate();
  }, [holder, version, invalidate]);
  useEffect(() => () => holder?.dispose(), [holder]);
  const texture = holder?.texture ?? null;
  return texture;
}

function PrintPiece({ kind, aspect, chain, laminated, front, back, version }: Pick<SceneProps, "kind" | "aspect" | "chain" | "laminated" | "front" | "back" | "version">) {
  const { W, H } = dims(kind, aspect);
  const depth = DEPTH[kind];
  const frontTex = useCanvasTexture(front, version);
  const backTex = useCanvasTexture(kind === "card" ? back : null, version);

  const geo = useMemo(() => {
    const shape = makeShape(kind, W, H, kind === "card" && chain);
    const body = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 });
    body.scale(W, H, 1).translate(-W / 2, -H / 2, -depth / 2);
    const face = new THREE.ShapeGeometry(shape, 24);
    face.scale(W, H, 1).translate(-W / 2, -H / 2, 0);
    return { body, face };
  }, [kind, W, H, depth, chain]);
  useEffect(() => () => {
    geo.body.dispose();
    geo.face.dispose();
  }, [geo]);

  const bodyColor = kind === "card" ? "#f2f2f0" : "#f1ede4";
  const faceProps = laminated && kind === "card" ? { roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 } : { roughness: kind === "card" ? 0.6 : 0.88, clearcoat: 0, clearcoatRoughness: 0 };

  return (
    <group>
      <mesh geometry={geo.body} castShadow>
        <meshStandardMaterial color={bodyColor} roughness={0.85} />
      </mesh>
      <mesh geometry={geo.face} position-z={depth / 2 + 0.0008}>
        <meshPhysicalMaterial map={frontTex} color={frontTex ? "#ffffff" : bodyColor} {...faceProps} />
      </mesh>
      <mesh geometry={geo.face} position-z={-depth / 2 - 0.0008} rotation-y={Math.PI}>
        {kind === "card" ? <meshPhysicalMaterial map={backTex} color={backTex ? "#ffffff" : bodyColor} {...faceProps} /> : <meshStandardMaterial color="#ece7dc" roughness={0.95} />}
      </mesh>
      {kind === "card" && chain && <BallChain top={H / 2 - 0.1 - 0.06} />}
    </group>
  );
}

function BallChain({ top }: { top: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 46;
  useLayoutEffect(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, top + 0.08, 0),
        new THREE.Vector3(-0.2, top + 0.42, 0.03),
        new THREE.Vector3(0, top + 0.72, 0),
        new THREE.Vector3(0.2, top + 0.42, -0.03),
      ],
      true,
    );
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      m.setPosition(curve.getPointAt(i / count));
      ref.current?.setMatrixAt(i, m);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [top]);
  return (
    <group>
      <mesh position={[0, top, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.085, 0.012, 12, 40]} />
        <meshStandardMaterial color="#c9ccd2" metalness={1} roughness={0.25} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.019, 12, 12]} />
        <meshStandardMaterial color="#c9ccd2" metalness={1} roughness={0.3} />
      </instancedMesh>
    </group>
  );
}

function Rig(props: SceneProps) {
  const { camera, gl, invalidate } = useThree();
  const reveal = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const float = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.PointLight>(null);
  const shapeKey = `${props.kind}:${props.aspect.toFixed(3)}:${props.chain}`;
  const [shown, setShown] = useState({ key: shapeKey, kind: props.kind, aspect: props.aspect, chain: props.chain });
  const yaw = useRef({ base: 0, user: 0, pitch: 0 });
  const quick = useRef<{ y: (v: number) => void; x: (v: number) => void } | null>(null);
  const rm = props.reducedMotion;

  // Smoothly animated rotation (drag + buttons). Renders only while moving.
  useLayoutEffect(() => {
    if (!spin.current) return;
    const vars = { duration: rm ? 0.01 : 0.7, ease: "power3.out", onUpdate: invalidate };
    quick.current = { y: gsap.quickTo(spin.current.rotation, "y", vars), x: gsap.quickTo(spin.current.rotation, "x", vars) };
  }, [invalidate, rm]);
  const applyRotation = () => {
    quick.current?.y(yaw.current.base + yaw.current.user);
    quick.current?.x(yaw.current.pitch);
  };

  // Drag to rotate.
  useEffect(() => {
    const el = gl.domElement;
    let start: { x: number; y: number; user: number; pitch: number } | null = null;
    const down = (e: PointerEvent) => {
      start = { x: e.clientX, y: e.clientY, user: yaw.current.user, pitch: yaw.current.pitch };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!start) return;
      yaw.current.user = start.user + (e.clientX - start.x) * 0.01;
      yaw.current.pitch = THREE.MathUtils.clamp(start.pitch + (e.clientY - start.y) * 0.004, -0.45, 0.45);
      applyRotation();
    };
    const up = (e: PointerEvent) => {
      start = null;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  // View buttons.
  useEffect(() => {
    if (props.view.n === 0) return;
    const y = yaw.current;
    switch (props.view.kind) {
      case "front":
        y.base = 0;
        y.user = 0;
        y.pitch = 0;
        break;
      case "back":
        y.base = Math.PI;
        y.user = 0;
        y.pitch = 0;
        break;
      case "left":
        y.user -= Math.PI / 6;
        break;
      case "right":
        y.user += Math.PI / 6;
        break;
      case "reset":
        y.user = 0;
        y.pitch = 0;
        break;
      case "spin":
        y.user += Math.PI * 2;
        break;
    }
    applyRotation();
  }, [props.view]);

  // Inspect: dolly the camera in.
  useEffect(() => {
    gsap.to(camera.position, { z: props.inspect ? 3.7 : 6.2, duration: rm ? 0 : 1.1, ease: "power3.inOut", onUpdate: invalidate });
  }, [props.inspect, camera, invalidate, rm]);

  // Product change: fold the old piece away, then reveal the new one.
  useEffect(() => {
    if (shapeKey === shown.key || !reveal.current) return;
    const g = reveal.current;
    const next = { key: shapeKey, kind: props.kind, aspect: props.aspect, chain: props.chain };
    const tl = gsap.timeline({ onUpdate: invalidate });
    tl.to(g.rotation, { y: 1.3, duration: rm ? 0 : 0.28, ease: "power2.in" }, 0)
      .to(g.scale, { x: 0.55, y: 0.55, z: 0.55, duration: rm ? 0 : 0.28, ease: "power2.in" }, 0)
      .call(() => setShown(next));
    return () => {
      tl.kill();
    };
  }, [shapeKey, shown.key, props.kind, props.aspect, props.chain, invalidate, rm]);

  // Reveal the shown piece (also the first entrance).
  const first = useRef(true);
  useLayoutEffect(() => {
    const g = reveal.current;
    if (!g) return;
    const isFirst = first.current;
    first.current = false;
    if (rm) {
      g.rotation.set(0, 0, 0);
      g.scale.setScalar(1);
      g.position.y = 0;
      invalidate();
      return;
    }
    const tl = gsap.timeline({ onUpdate: invalidate });
    if (isFirst) {
      tl.fromTo(camera.position, { z: 9.5 }, { z: 6.2, duration: 1.6, ease: "power3.out" }, 0)
        .fromTo(g.rotation, { y: -2.4, x: 0.35 }, { y: 0, x: 0, duration: 1.6, ease: "power3.out" }, 0)
        .fromTo(g.position, { y: -0.7 }, { y: 0, duration: 1.4, ease: "power3.out" }, 0)
        .fromTo(g.scale, { x: 0.4, y: 0.4, z: 0.4 }, { x: 1, y: 1, z: 1, duration: 1.4, ease: "back.out(1.4)" }, 0);
    } else {
      tl.fromTo(g.rotation, { y: -1.3 }, { y: 0, duration: 0.75, ease: "power3.out" }, 0).fromTo(
        g.scale,
        { x: 0.55, y: 0.55, z: 0.55 },
        { x: 1, y: 1, z: 1, duration: 0.75, ease: "back.out(1.6)" },
        0,
      );
    }
    return () => {
      tl.kill();
    };
  }, [shown.key, rm, camera, invalidate]);

  // Gentle idle float — only while the stage is on screen.
  useEffect(() => {
    if (rm || !float.current) return;
    const tl = gsap.timeline({ repeat: -1, yoyo: true, onUpdate: invalidate });
    tl.to(float.current.position, { y: 0.07, duration: 2.8, ease: "sine.inOut" }, 0).to(float.current.rotation, { z: 0.025, duration: 2.8, ease: "sine.inOut" }, 0);
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? tl.play() : tl.pause()));
    io.observe(gl.domElement);
    return () => {
      io.disconnect();
      tl.kill();
    };
  }, [rm, gl, invalidate]);

  // New artwork: a quick light sweep and pop.
  useEffect(() => {
    if (props.pulse === 0 || rm || !reveal.current || !sweep.current) return;
    const tl = gsap.timeline({ onUpdate: invalidate });
    tl.fromTo(sweep.current.position, { x: -2.5 }, { x: 2.5, duration: 1.1, ease: "power2.inOut" }, 0)
      .fromTo(sweep.current, { intensity: 0 }, { intensity: 6, duration: 0.45, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0)
      .to(reveal.current.scale, { x: 1.05, y: 1.05, z: 1.05, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
    return () => {
      tl.kill();
    };
  }, [props.pulse, rm, invalidate]);

  const { H } = dims(shown.kind, shown.aspect);
  const lift = shown.kind === "card" && shown.chain ? -0.28 : 0;

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[2.5, 3.5, 5]} intensity={1.05} />
      <pointLight ref={sweep} position={[-2.5, 0.6, 1.6]} intensity={0} distance={6} color="#ffd9c9" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 2.5, 4]} scale={[6, 1.6, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-4, 0, 2]} rotation-y={Math.PI / 2.5} scale={[3, 4, 1]} color="#ffe2d6" />
        <Lightformer form="ring" intensity={1.4} position={[3.5, 1, -2]} scale={2} color="#e63e26" />
      </Environment>
      <group position-y={lift}>
        <group ref={float}>
          <group ref={reveal}>
            <group ref={spin}>
              <PrintPiece kind={shown.kind} aspect={shown.aspect} chain={shown.chain} laminated={props.laminated} front={props.front} back={props.back} version={props.version} />
            </group>
          </group>
        </group>
      </group>
      <ContactShadows position={[0, -H / 2 - 0.32 + lift, 0]} opacity={0.55} scale={6} blur={2.6} far={2.2} resolution={512} color="#000000" />
      {!rm && <Sparkles count={26} scale={[4.5, 3, 2]} size={1.6} speed={0.25} opacity={0.35} color="#ffb59f" />}
    </>
  );
}

export default function StudioScene(props: SceneProps) {
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.2], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      className="cursor-grab [touch-action:pan-y] active:cursor-grabbing"
      aria-hidden
    >
      <Rig {...props} />
    </Canvas>
  );
}
