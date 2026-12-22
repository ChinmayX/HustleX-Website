"use client";

import { useEffect, useRef, useState } from "react";

import { useMotionValueEvent, type MotionValue } from "motion/react";

import type { FramesAsset, ScrubVideoAsset } from "@/kin/media";

const framePath = (pattern: string, i: number, pad = 4) => pattern.replace("{i}", String(i + 1).padStart(pad, "0"));

/** When a sequence's phone frames are used, unless the asset says otherwise. */
const MOBILE = "(max-width: 767px)";

/** Full-size frames kept decoded on each side of the current one. Every other frame waits as a compressed blob. */
const WINDOW = 12;
/** Every COARSE-th frame also stays decoded at a small size, so a fast flick never shows a gap. */
const COARSE = 8;
const COARSE_WIDTH = 720;

/**
 * Frame store + painter for one sequence. Decoding happens off the main thread (createImageBitmap) in a window
 * around the current frame, so scrubbing never waits on an image decode and memory stays flat.
 */
class FramePlayer {
	private blobs: (Blob | null)[];
	private full = new Map<number, ImageBitmap>();
	private coarse = new Map<number, ImageBitmap>();
	private decoding = new Set<number>();
	private pos = 0;
	private raf = 0;
	private idle = 0;
	private dead = false;
	private started = false;
	private ctx: CanvasRenderingContext2D | null;

	constructor(
		private canvas: HTMLCanvasElement,
		private url: (i: number) => string,
		private count: number,
		private focus: number,
		private onFirstDraw: () => void,
		private linear = false,
		/** Called with how many frames, counted from the first, are downloaded so far. */
		private onLoaded?: (n: number) => void,
	) {
		this.blobs = new Array(count).fill(null);
		this.ctx = canvas.getContext("2d");
	}

	/** Coarse to fine: every 8th frame, then the 4ths, 2nds and the rest, so the whole range scrubs early.
	 * Or front to back (`linear`), for a take that plays from its first frame. */
	async load() {
		if (this.started) return;
		this.started = true;
		const rank = (i: number) => (this.linear ? 0 : i % 8 === 0 ? 0 : i % 4 === 0 ? 1 : i % 2 === 0 ? 2 : 3);
		let contiguous = 0;
		const queue = [...Array(this.count).keys()].sort((a, b) => rank(a) - rank(b) || a - b);
		const worker = async () => {
			while (queue.length && !this.dead) {
				const i = queue.shift()!;
				try {
					const res = await fetch(this.url(i));
					if (!res.ok) continue;
					const blob = await res.blob();
					if (this.dead) return;
					this.blobs[i] = blob;
					if (this.onLoaded && i === contiguous) {
						while (contiguous < this.count && this.blobs[contiguous]) contiguous++;
						this.onLoaded(contiguous);
					}
					if (i % COARSE === 0) {
						const bmp = await createImageBitmap(blob, { resizeWidth: COARSE_WIDTH, resizeQuality: "medium" });
						if (this.dead) return bmp.close();
						this.coarse.set(i, bmp);
						this.schedule();
					}
					this.decode();
				} catch {
					/* a missing frame is skipped: the nearest one is drawn instead */
				}
			}
		};
		await Promise.all(Array.from({ length: 6 }, worker));
	}

	seek(progress: number) {
		this.pos = Math.min(1, Math.max(0, progress)) * (this.count - 1);
		this.decode();
		this.schedule();
		window.clearTimeout(this.idle);
		this.idle = window.setTimeout(this.settle, 80);
	}

	/** Scrolling stopped between two frames: ease onto the nearest one, so a resting image is never a blend. */
	private settle = () => {
		if (this.dead) return;
		const to = Math.round(this.pos);
		const d = to - this.pos;
		this.pos = Math.abs(d) < 0.02 ? to : this.pos + d * 0.2;
		this.paint();
		if (this.pos !== to) this.idle = window.setTimeout(this.settle, 16);
	};

	resize = () => {
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = Math.round(this.canvas.clientWidth * dpr);
		const h = Math.round(this.canvas.clientHeight * dpr);
		if (this.canvas.width === w && this.canvas.height === h) return;
		this.canvas.width = w;
		this.canvas.height = h;
		this.paint();
	};

	destroy() {
		this.dead = true;
		window.clearTimeout(this.idle);
		cancelAnimationFrame(this.raf);
		[...this.full.values(), ...this.coarse.values()].forEach(b => b.close());
		this.full.clear();
		this.coarse.clear();
	}

	private decode() {
		const c = Math.round(this.pos);
		for (const [i, bmp] of this.full)
			if (Math.abs(i - c) > WINDOW + 4) {
				bmp.close();
				this.full.delete(i);
			}
		for (let d = 0; d <= WINDOW && this.decoding.size < 4; d++)
			for (const i of d ? [c + d, c - d] : [c]) {
				const blob = this.blobs[i];
				if (!blob || this.full.has(i) || this.decoding.has(i)) continue;
				this.decoding.add(i);
				createImageBitmap(blob)
					.then(bmp => {
						if (this.dead || Math.abs(i - this.pos) > WINDOW + 4) return bmp.close();
						this.full.set(i, bmp);
						if (Math.abs(i - this.pos) < 2) this.schedule();
					})
					.catch(() => {
						this.blobs[i] = null;
					})
					.finally(() => {
						this.decoding.delete(i);
						if (!this.dead) this.decode();
					});
			}
	}

	private schedule() {
		cancelAnimationFrame(this.raf);
		this.raf = requestAnimationFrame(() => this.paint());
	}

	/** object-fit: cover, with the crop anchored on `focus` (0–1 across the frame). */
	private put(bmp: ImageBitmap, alpha: number) {
		const ctx = this.ctx!;
		const { width: cw, height: ch } = this.canvas;
		const s = Math.max(cw / bmp.width, ch / bmp.height);
		const w = bmp.width * s;
		const h = bmp.height * s;
		ctx.globalAlpha = alpha;
		ctx.drawImage(bmp, (cw - w) * this.focus, (ch - h) / 2, w, h);
	}

	private paint() {
		const ctx = this.ctx;
		if (!ctx || this.dead || !this.canvas.width) return;
		const i = Math.floor(this.pos);
		// Blend neighbouring frames for in-between positions, with a clean frame half of the time.
		const t = Math.min(1, Math.max(0, (this.pos - i - 0.25) / 0.5));
		const a = this.full.get(i);
		const b = this.full.get(i + 1);
		if (a && b && t > 0 && t < 1) {
			ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
			ctx.globalCompositeOperation = "lighter"; // exact cross-fade, also for transparent frames
			this.put(a, 1 - t);
			this.put(b, t);
			ctx.globalCompositeOperation = "source-over";
			return this.onFirstDraw();
		}
		const bmp = this.nearest(Math.round(this.pos));
		if (!bmp) return;
		ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
		this.put(bmp, 1);
		this.onFirstDraw();
	}

	private nearest(want: number) {
		for (let d = 0; d < this.count; d++) {
			const f = this.full.get(want - d) ?? this.full.get(want + d) ?? this.coarse.get(want - d) ?? this.coarse.get(want + d);
			if (f) return f;
		}
	}
}

/**
 * Image sequence on <canvas>, scrubbed by a 0–1 progress value. Frames may be transparent.
 * Smooth the progress value (useSpring) before passing it in; this draws exactly what it is given.
 */
const FrameScrubber = ({
	asset,
	progress,
	alt,
	onLoaded,
}: {
	asset: FramesAsset;
	progress: MotionValue<number>;
	alt: string;
	onLoaded?: (n: number) => void;
}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const onLoadedRef = useRef(onLoaded);
	onLoadedRef.current = onLoaded;
	const playerRef = useRef<FramePlayer | null>(null);
	const [drawn, setDrawn] = useState(false);
	const focus = asset.focus ?? 0.5;

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const mq = window.matchMedia(asset.mobile?.media ?? MOBILE);
		let teardown = () => {};
		const mount = () => {
			teardown();
			const mobile = mq.matches ? asset.mobile : undefined;
			const src = mobile ?? asset;
			const player = new FramePlayer(
				canvas,
				i => framePath(src.pattern, i, asset.pad),
				src.count,
				mobile ? 0.5 : focus,
				() => setDrawn(true),
				asset.order === "linear",
				n => onLoadedRef.current?.(n),
			);
			playerRef.current = player;
			player.resize();
			player.seek(progress.get());
			const ro = new ResizeObserver(player.resize);
			ro.observe(canvas);
			// Start downloading two screens before the section arrives.
			const io = new IntersectionObserver(([e]) => e.isIntersecting && player.load(), { rootMargin: "200% 0px" });
			io.observe(canvas);
			teardown = () => {
				ro.disconnect();
				io.disconnect();
				player.destroy();
			};
		};
		mount();
		mq.addEventListener("change", mount);
		return () => {
			mq.removeEventListener("change", mount);
			teardown();
			playerRef.current = null;
		};
	}, [asset, focus, progress]);

	useMotionValueEvent(progress, "change", p => playerRef.current?.seek(p));

	return (
		<>
			<picture>
				{asset.mobile && <source media={asset.mobile.media ?? MOBILE} srcSet={asset.mobile.poster} />}
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={asset.poster}
					alt=""
					aria-hidden
					loading="lazy"
					className="absolute inset-0 h-full w-full object-cover"
					style={{ objectPosition: `${focus * 100}% 50%`, visibility: drawn ? "hidden" : undefined }}
				/>
			</picture>
			<canvas ref={canvasRef} role="img" aria-label={alt} className="absolute inset-0 h-full w-full" />
		</>
	);
};

/** Short video scrubbed by currentTime. */
const VideoScrubber = ({
	asset,
	progress,
	alt,
}: {
	asset: ScrubVideoAsset;
	progress: MotionValue<number>;
	alt: string;
}) => {
	const ref = useRef<HTMLVideoElement>(null);
	const raf = useRef(0);
	useMotionValueEvent(progress, "change", p => {
		cancelAnimationFrame(raf.current);
		raf.current = requestAnimationFrame(() => {
			const v = ref.current;
			if (v && v.duration) v.currentTime = Math.min(v.duration - 0.05, p * v.duration);
		});
	});
	const m = asset.mobile;
	return (
		<video
			ref={ref}
			muted
			playsInline
			preload="auto"
			poster={asset.poster}
			aria-label={alt}
			className="absolute inset-0 h-full w-full object-cover"
		>
			{m?.webm && <source media="(max-width: 767px)" src={m.webm} type="video/webm" />}
			{m?.mp4 && <source media="(max-width: 767px)" src={m.mp4} type="video/mp4" />}
			{asset.webm && <source src={asset.webm} type="video/webm" />}
			<source src={asset.mp4} type="video/mp4" />
		</video>
	);
};

export const ScrollSequence = ({
	asset,
	progress,
	alt,
	onLoaded,
}: {
	asset: FramesAsset | ScrubVideoAsset;
	progress: MotionValue<number>;
	alt: string;
	/** Frame sequences only: how many frames, from the first, are downloaded so far. */
	onLoaded?: (n: number) => void;
}) =>
	asset.kind === "frames" ? (
		<FrameScrubber asset={asset} progress={progress} alt={alt} onLoaded={onLoaded} />
	) : (
		<VideoScrubber asset={asset} progress={progress} alt={alt} />
	);
