// A new design's settings (src/project-file/enclosure.ts's DEFAULT_ENCLOSURE), to start a scene from others. (Not a scene.)
module.exports.DEFAULTS = {
  wall: 2, radius: 5, gap: 2, headroom: 3, lift: 5, boardThickness: 1.6, widthOffset: 0, depthOffset: 0, holeWidthOffset: 0, holeDepthOffset: 0,
  closure: "screws", tolerance: 0.25, engagement: 0.5, supports: true, edges: false, clearance: 0.3, boardScrew: "M3", postDiameter: 5, standoffs: [0, 1, 2, 3].map(() => ({ enabled: true, dx: 0, dz: 0 })), vents: 7, color: "#536880", openings: [],
};
