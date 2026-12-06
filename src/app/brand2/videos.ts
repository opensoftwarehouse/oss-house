// Product demo loops shown in the "every day" section. Each entry is a real
// scripted capture of the deployed product (see design/demos/).
export type Video = {
  /** project id from projects.ts */
  project: string;
  /** muted H.264 loop */
  src: string;
  /** first frame, shown before the video plays */
  poster: string;
  w: number;
  h: number;
  /** seconds */
  duration: number;
};

export const videos: Video[] = [
  {
    project: "converter-hub",
    src: "/brand2/videos/converter-hub.mp4",
    poster: "/brand2/videos/converter-hub.webp",
    w: 1920,
    h: 1200,
    duration: 16,
  },
  {
    project: "cd-ui",
    src: "/brand2/videos/cd-ui.mp4",
    poster: "/brand2/videos/cd-ui.webp",
    w: 1920,
    h: 1200,
    duration: 14.4,
  },
  {
    project: "echo",
    src: "/brand2/videos/echo.mp4",
    poster: "/brand2/videos/echo.webp",
    w: 1920,
    h: 1200,
    duration: 15.4,
  },
];
