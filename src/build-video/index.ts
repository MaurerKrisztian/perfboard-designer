// A project made into a short video, on the page: its board built in the build guide's order in 3D,
// then powered on as simulated. It's loaded when somebody asks for one (src/features/build-video.ts), as it
// brings the 3D board, the simulator and the encoder with it. It reads a project file and knows nothing of
// the editor.
export type {VideoOptions} from "./options";
export {type BuildVideo, makeBuildVideo, VideoError, type VideoProgress, type VideoWish} from "./make-video";
