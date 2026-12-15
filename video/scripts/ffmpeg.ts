/** Full ffmpeg and ffprobe builds that ship inside npm packages (Remotion's own build leaves out most filters). */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
export const ffmpeg: string = require("@ffmpeg-installer/ffmpeg").path;
export const ffprobe: string = require("@ffprobe-installer/ffprobe").path;
