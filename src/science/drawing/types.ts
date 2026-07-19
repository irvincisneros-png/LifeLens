export type DrawingPoint = Readonly<{ x: number; y: number }>;

export type DrawingLabelLine = Readonly<{
  feature: string;
  anchor: DrawingPoint;
  labelY: number;
}>;

export type DrawingTool = "outline" | "label" | "erase";

export type DrawingTransition<T> = Readonly<{
  value: T;
  changed: boolean;
  message: string;
}>;

