export const PREFERENCE_STORAGE_KEY = "lifelens:v1:preferences";
export const LIFE_LENS_NAMESPACE = "lifelens:v1:";

export type Preferences = Readonly<{
  reduceMotion: boolean;
  lowGraphics: boolean;
  textSize: "default" | "large";
}>;

export const defaultPreferences: Preferences = {
  reduceMotion: false,
  lowGraphics: false,
  textSize: "default",
};
