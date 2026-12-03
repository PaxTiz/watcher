export const VIDEO_CURRENT_REFRESH_SYMBOL = Symbol("__VIDEO_CURRENT_REFRESH_SYMBOL__");
export type VideoCurrentRefreshType = () => Promise<void>;

export type VideoContentType = "video" | "live";
