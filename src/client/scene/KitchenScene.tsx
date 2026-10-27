import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { Group, InstancedMesh, Object3D } from "three";
import type { Recipe } from "../../shared/domain";
export type SceneHandle = { capture: () => Promise<Blob>; reset: () => void };
type Props = {
	recipe: Recipe;
	added: string[];
	final: boolean;
	animating: boolean;
	onReady?: (h: SceneHandle) => void;
};
const clay = "#b85e43",
	cream = "#fff1d6";
function Ellipsoid({
	position,
	scale,
	color,
}: {
	position: [number, number, number];
	scale: [number, number, number];
	color: string;
}) {
	return (
		<mesh position={position} scale={scale} castShadow>
			<sphereGeometry args={[1, 24, 16]} />
			<meshStandardMaterial color={color} roughness={0.7} />
		</mesh>
	);
}
function Scatter({
	count,
	color,
	scale,
	y = 0.42,
	radius = 1.12,
}: {
	count: number;
	color: string;
	scale: [number, number, number];
	y?: number;
	radius?: number;
}) {
	const ref = useRef<InstancedMesh>(null!);
	useEffect(() => {
		const obj = new Object3D();
		for (let i = 0; i < count; i++) {
			const a = i * 2.39996,
				r = radius * Math.sqrt((i + 0.5) / count);
			obj.position.set(
				Math.cos(a) * r,
				y + Math.sin(i * 12.4) * 0.035,
				Math.sin(a) * r,
			);
			obj.rotation.set(0, i * 2.3, i * 0.2);
			obj.scale.set(...scale);
			obj.updateMatrix();
			ref.current.setMatrixAt(i, obj.matrix);
		}
		ref.current.instanceMatrix.needsUpdate = true;
	}, [count, scale[0], scale[1], scale[2], y, radius]);
	return (
		<instancedMesh ref={ref} args={[undefined, undefined, count]} castShadow>
			<sphereGeometry args={[1, 10, 6]} />
			<meshStandardMaterial color={color} roughness={0.85} />
		</instancedMesh>
	);
}
function Dish({ recipe, added }: Pick<Props, "recipe" | "added">) {
	const has = (id: string) => added.includes(id),
		v = recipe.visual,
		isPan = v === "shakshuka",
		tray = v === "potato-tray",
		bowl = ["ful", "molokhia", "lentil-soup"].includes(v);
	return (
		<group>
			{tray ? (
				<RoundedBox
					args={[3.3, 0.25, 2.5]}
					radius={0.1}
					position={[0, 0.07, 0]}
				>
					<meshStandardMaterial color={clay} />
				</RoundedBox>
			) : (
				<>
					<mesh position={[0, 0.08, 0]} castShadow receiveShadow>
						<cylinderGeometry
							args={[1.55, bowl ? 1 : 1.35, bowl ? 0.5 : 0.25, 64]}
						/>
						<meshStandardMaterial
							color={isPan ? clay : cream}
							roughness={0.6}
						/>
					</mesh>
					<mesh
						rotation={[Math.PI / 2, 0, 0]}
						position={[0, bowl ? 0.36 : 0.25, 0]}
					>
						<torusGeometry args={[1.43, 0.13, 12, 64]} />
						<meshStandardMaterial color={isPan ? clay : cream} />
					</mesh>
				</>
			)}
			{isPan && (
				<RoundedBox
					args={[1.3, 0.18, 0.34]}
					radius={0.08}
					position={[1.95, 0.12, 0]}
				>
					<meshStandardMaterial color="#56392b" />
				</RoundedBox>
			)}
			{((isPan && (has("oil") || has("tomato"))) ||
				has("red-lentils") ||
				has("molokhia") ||
				has("cooked-fava")) && (
				<mesh position={[0, bowl ? 0.38 : 0.23, 0]}>
					<cylinderGeometry args={[1.29, 1.29, 0.12, 64]} />
					<meshStandardMaterial
						color={
							v === "molokhia"
								? "#427044"
								: v === "lentil-soup"
									? "#d5a13e"
									: v === "ful"
										? "#a17b45"
										: has("tomato")
											? "#b84024"
											: "#d9b64d"
						}
						roughness={0.6}
					/>
				</mesh>
			)}
			{tray && has("tomato") && (
				<RoundedBox args={[3, 0.08, 2.2]} radius={0.03} position={[0, 0.25, 0]}>
					<meshStandardMaterial color="#ac4a2a" />
				</RoundedBox>
			)}
			{has("onion") && isPan && (
				<Scatter
					count={28}
					color="#dcb881"
					scale={[0.07, 0.04, 0.06]}
					y={0.33}
				/>
			)}
			{has("tomato") && isPan && (
				<Scatter
					count={30}
					color="#dd6041"
					scale={[0.12, 0.055, 0.09]}
					y={0.33}
				/>
			)}
			{has("egg") &&
				[
					[-0.5, 0.42, -0.4],
					[0.5, 0.42, 0.36],
				].map((p, i) => (
					<group key={i} position={p as [number, number, number]}>
						<Ellipsoid
							position={[0, 0, 0]}
							scale={[0.47, 0.07, 0.35]}
							color="#fff8df"
						/>
						<Ellipsoid
							position={[0.04, 0.07, 0]}
							scale={[0.19, 0.11, 0.19]}
							color="#edb338"
						/>
					</group>
				))}
			{has("cooked-fava") && (
				<Scatter
					count={85}
					color="#8b5b32"
					scale={[0.14, 0.07, 0.09]}
					y={0.46}
				/>
			)}
			{v !== "molokhia" &&
				(has("rice") || (v === "koshari" && has("brown-lentils"))) && (
					<>
						<Ellipsoid
							position={[0, 0.37, 0]}
							scale={[1.1, 0.25, 1]}
							color="#f1e3bd"
						/>
						<Scatter
							count={160}
							color="#fff1cf"
							scale={[0.065, 0.035, 0.025]}
							y={0.57}
							radius={1.02}
						/>
					</>
				)}
			{v === "molokhia" && has("rice") && (
				<group position={[1.85, 0, 0.7]} scale={0.6}>
					<mesh position={[0, 0.05, 0]}>
						<cylinderGeometry args={[1.2, 1.1, 0.15, 48]} />
						<meshStandardMaterial color={cream} />
					</mesh>
					<Ellipsoid
						position={[0, 0.3, 0]}
						scale={[0.9, 0.25, 0.9]}
						color="#fff1cf"
					/>
					<Scatter
						count={90}
						color="#eee1ba"
						scale={[0.07, 0.03, 0.025]}
						y={0.48}
						radius={0.7}
					/>
				</group>
			)}
			{has("lemon") && (
				<group position={[-1, 0.4, 0.65]} rotation={[0, 0.8, 0.2]}>
					<Ellipsoid
						position={[0, 0, 0]}
						scale={[0.23, 0.1, 0.13]}
						color="#efce4e"
					/>
				</group>
			)}
			{has("vermicelli") && (
				<Scatter
					count={70}
					color="#aa662d"
					scale={[0.13, 0.024, 0.025]}
					y={0.6}
				/>
			)}
			{has("brown-lentils") && (
				<Scatter
					count={75}
					color="#79522f"
					scale={[0.06, 0.035, 0.05]}
					y={0.62}
				/>
			)}
			{has("pasta") && (
				<Scatter
					count={45}
					color="#edcf8e"
					scale={[0.12, 0.06, 0.055]}
					y={0.67}
				/>
			)}
			{has("chickpeas") && (
				<Scatter
					count={30}
					color="#d3b46e"
					scale={[0.085, 0.075, 0.085]}
					y={0.76}
				/>
			)}
			{v === "koshari" && has("tomato") && (
				<Ellipsoid
					position={[0, 0.8, 0]}
					scale={[0.65, 0.07, 0.6]}
					color="#b84024"
				/>
			)}
			{has("fried-onion") && (
				<Scatter
					count={35}
					color="#794021"
					scale={[0.16, 0.025, 0.04]}
					y={0.88}
					radius={0.8}
				/>
			)}
			{has("dry-fava") &&
				Array.from({ length: 7 }, (_, i) => {
					const a = (i * Math.PI * 2) / 7;
					return (
						<Ellipsoid
							key={i}
							position={[Math.cos(a) * 0.84, 0.4, Math.sin(a) * 0.84]}
							scale={[0.34, 0.17, 0.34]}
							color="#877034"
						/>
					);
				})}
			{has("potato") &&
				Array.from({ length: 18 }, (_, i) => (
					<Ellipsoid
						key={i}
						position={[
							((i % 6) - 2.5) * 0.46,
							0.34 + Math.floor(i / 6) * 0.025,
							(Math.floor(i / 6) - 1) * 0.65,
						]}
						scale={[0.28, 0.07, 0.36]}
						color={has("tomato") ? "#d49c50" : "#e3c886"}
					/>
				))}
			{(has("parsley") || has("coriander-leaf")) && (
				<Scatter
					count={28}
					color="#3d6e37"
					scale={[0.07, 0.015, 0.04]}
					y={v === "koshari" ? 0.92 : 0.58}
				/>
			)}
		</group>
	);
}
function World({ recipe, added, final, animating, onReady }: Props) {
	const { gl, scene, camera, invalidate } = useThree(),
		controls = useRef<any>(null),
		group = useRef<Group>(null!);
	const incoming = useRef<Group>(null!),
		start = useRef(0);
	useEffect(() => {
		start.current = performance.now();
		invalidate();
	}, [added.length, invalidate]);
	const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	useEffect(() => {
		onReady?.({
			capture: () =>
				new Promise((resolve, reject) => {
					try {
						gl.render(scene, camera);
						gl.domElement.toBlob(
							(b) =>
								b && b.size > 1000
									? resolve(b)
									: reject(new Error("تعذّر تصدير الصورة. أعد المحاولة.")),
							"image/png",
						);
					} catch {
						reject(new Error("تعذّر تصدير الصورة."));
					}
				}),
			reset: () => {
				controls.current?.reset();
				invalidate();
			},
		});
	}, [gl, scene, camera, onReady, invalidate]);
	useFrame(({ clock }) => {
		if (group.current) {
			group.current.position.y =
				animating && !reduced ? Math.sin(clock.elapsedTime * 10) * 0.04 : 0;
		}
		if (incoming.current) {
			const t = (performance.now() - start.current) / 600;
			incoming.current.visible = t < 1 && added.length > 0 && !reduced;
			incoming.current.position.set(
				Math.sin(t * 4) * 0.15,
				2.8 * (1 - Math.min(t, 1)),
				0,
			);
			incoming.current.rotation.y = t * 4;
			if (t < 1 && !reduced && !document.hidden) invalidate();
		}
	});
	return (
		<>
			<color attach="background" args={["#efe4cd"]} />
			<ambientLight intensity={1.7} />
			<directionalLight
				position={[3, 7, 4]}
				intensity={3}
				castShadow
				shadow-mapSize={[1024, 1024]}
			/>
			<group ref={incoming}>
				<Ellipsoid
					position={[0, 0, 0]}
					scale={[0.16, 0.16, 0.16]}
					color={
						added.at(-1) === "egg"
							? "#fff8df"
							: added.at(-1) === "oil"
								? "#d9b64d"
								: "#bd6546"
					}
				/>
			</group>
			<group ref={group}>
				<Dish recipe={recipe} added={added} />
			</group>
			<mesh
				rotation={[-Math.PI / 2, 0, 0]}
				position={[0, -0.12, 0]}
				receiveShadow
			>
				<planeGeometry args={[200, 200]} />
				<meshStandardMaterial color="#efe4cd" />
			</mesh>
			<OrbitControls
				ref={controls}
				enableRotate={final}
				enablePan={false}
				enableZoom={final}
				minDistance={4}
				maxDistance={8}
				minPolarAngle={0.25}
				maxPolarAngle={1.35}
			/>
		</>
	);
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	render() {
		return this.state.failed ? (
			<p className="scene-fallback">
				العرض ثلاثي الأبعاد غير متاح. يمكنك متابعة التعليمات والأزرار أدناه.
			</p>
		) : (
			this.props.children
		);
	}
}
export default function KitchenScene(props: Props) {
	const [lost, setLost] = useState(false),
		[visible, setVisible] = useState(!document.hidden);
	useEffect(() => {
		const fn = () => setVisible(!document.hidden);
		document.addEventListener("visibilitychange", fn);
		return () => document.removeEventListener("visibilitychange", fn);
	}, []);
	return (
		<Boundary>
			{lost ? (
				<p className="scene-fallback">
					توقف العرض ثلاثي الأبعاد. أعد فتح الوصفة لاستعادته؛ التعليمات ما زالت
					متاحة.
				</p>
			) : (
				<Canvas
					shadows
					dpr={[1, 1.5]}
					frameloop={!visible ? "never" : props.animating ? "always" : "demand"}
					camera={{ position: [4, 5, 5], fov: 37 }}
					onCreated={({ gl }) => {
						gl.domElement.addEventListener(
							"webglcontextlost",
							() => setLost(true),
							{ once: true },
						);
					}}
				>
					<World {...props} />
				</Canvas>
			)}
		</Boundary>
	);
}
