// Spec sheet. `target: true` shows a "target" tag: every value is a target
// until it's been measured on production hardware. Flip to false once confirmed.

export const specs = {
	label: "Specs",
	headline: "The spec sheet.",
	targetTag: "target",
	allTargetTag: "All values are targets",
	todoValue: "TBA",
	note: "Kin is in active development. Targets are design goals, not measurements, and may change.",
	// Five cells: two beside the image and three under it on desktop. Related specs share a cell.
	// `icon` picks the cell's icon from specIcons (defaults to the label).
	rows: [
		{ label: "Size and weight", icon: "Size", value: "~36 × 60 mm · weight TBA", target: true }, // TODO weight
		{ label: "Mounting", value: "Magnetic: a V-groove for barbells, a flat base for weight stacks", target: true },
		{ label: "Sensor and radio", icon: "Sensors", value: "6-axis IMU · Bluetooth Low Energy", target: true }, // TODO confirm IMU
		{ label: "Battery", value: "~10 one-hour sessions per charge · charges over USB-C", target: true },
		{ label: "App", value: "iOS and Android. No buttons: Kin wakes from the app and updates over the air.", target: true },
	] as { label: string; icon?: string; value: string; target: boolean }[],
	inBox: "In the box: Kin, USB-C cable, lanyard.", // TODO confirm
};
