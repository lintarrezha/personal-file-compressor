export type ImageOutputFormat = "original" | "jpeg" | "png" | "webp";
export type ImageResizeOption = "original" | "2560" | "1920" | "1280";
export type ImagePreset = "balanced" | "high" | "smallest";

export interface ImagePreferences {
  quality: number; // 1-100
  outputFormat: ImageOutputFormat;
  resize: ImageResizeOption;
}

// What the user chose on the Image Compressor page.
export interface ImageSettings {
  preset: ImagePreset | "custom"; // "custom" after the slider is moved by hand
  quality: number; // 1-100
  outputFormat: ImageOutputFormat;
  resize: ImageResizeOption;
  targetKb: string; // raw text from the input; empty means "no target"
  shrinkForTarget: boolean; // allow smaller dimensions to reach the target
}
