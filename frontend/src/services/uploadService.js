import { apiRequest } from "./apiClient";
import { compressImage, compressImages } from "../utils/image";

// Every upload in the admin goes through here, so images are always
// resized/compressed in the browser before being sent to the server
// (and on to Cloudinary). Videos are sent unchanged.

// Uploads a single image/video file and returns its public URL.
export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append("file", await compressImage(file));

  const data = await apiRequest("/upload", {
    method: "POST",
    body: formData,
    isForm: true,
  });

  return data.url;
};

// Uploads multiple files at once and returns an array of URLs.
export const uploadFiles = async (files) => {
  const formData = new FormData();
  (await compressImages(files)).forEach((file) => formData.append("files", file));

  const data = await apiRequest("/upload/multiple", {
    method: "POST",
    body: formData,
    isForm: true,
  });

  return data.urls;
};
