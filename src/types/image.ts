export type ImageOutputFormat = "original" | "jpeg" | "png" | "webp";
export type ImageResizeOption = "original" | "2560" | "1920" | "1280";
export type ImagePreset = "balanced" | "high" | "smallest";

export interface ImagePreferences {
  quality: number; // 1-100
  outputFormat: ImageOutputFormat;
  resize: ImageResizeOption;
}
