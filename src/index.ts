import { useState, useMemo, useCallback } from "react";
import { DirectUpload } from "@rails/activestorage";
import type { DirectUploadDelegate, Blob as ActiveStorageBlob } from "@rails/activestorage";

export interface UseActiveStorageDirectUploadResult {
  progress: number;
  tempFileUrl: string;
  handleAbortUpload: () => void;
  resetUpload: () => void;
  fileData: File | null;
  error: Error | null;
  uploadedFile: ActiveStorageBlob | null;
  isUploading: boolean;
  uploadFile: (file: File) => Promise<void>;
}

const useActiveStorageDirectUpload = (
  uploadPath: string = "/rails/active_storage/direct_uploads"
): UseActiveStorageDirectUploadResult => {
  const [progress, setProgress] = useState<number>(0);
  const [request, setRequest] = useState<XMLHttpRequest | null>(null);
  const [uploadedFile, setUploadedFile] = useState<ActiveStorageBlob | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [fileData, setFileData] = useState<File | null>(null);
  const [tempFileUrl, setTempFileUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const delegate: DirectUploadDelegate = useMemo(() => ({
    directUploadWillStoreFileWithXHR: (xhr: XMLHttpRequest) => {
      setRequest(xhr);
      xhr.upload.addEventListener("progress", (event: ProgressEvent) => {
        if (event.lengthComputable) {
          setProgress(Math.floor((event.loaded / event.total) * 100));
        }
      });
    },
  }), []);

  const cleanupTempUrl = useCallback(() => {
    if (tempFileUrl) {
      URL.revokeObjectURL(tempFileUrl);
    }
  }, [tempFileUrl]);

  const handleAbortUpload = useCallback(() => {
    if (request) {
      request.abort();
    }
    setProgress(0);
    setIsUploading(false);
    cleanupTempUrl();
    setTempFileUrl("");
  }, [request, cleanupTempUrl]);

  const resetUpload = useCallback(() => {
    setUploadedFile(null);
    setError(null);
    setFileData(null);
    setTempFileUrl("");
    setProgress(0);
    setIsUploading(false);
    cleanupTempUrl();
  }, [cleanupTempUrl]);

  const uploadFile = useCallback(async (file: File) => {
    setFileData(file);
    if (tempFileUrl) {
      resetUpload();
    }
    const blobUrl = URL.createObjectURL(file);
    setTempFileUrl(blobUrl);
    setIsUploading(true);

    const upload = new DirectUpload(file, uploadPath, delegate);
    upload.create((err, blob) => {
      if (err) {
        setIsUploading(false);
        setError(err);
      } else if (blob) {
        setIsUploading(false);
        setUploadedFile(blob);
      }
    });
  }, [uploadPath, delegate, tempFileUrl, resetUpload]);

  return {
    progress,
    tempFileUrl,
    handleAbortUpload,
    resetUpload,
    fileData,
    error,
    uploadedFile,
    isUploading,
    uploadFile,
  };
};

export default useActiveStorageDirectUpload;
