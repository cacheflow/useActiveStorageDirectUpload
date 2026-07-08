import { vi, describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import useActiveStorageDirectUpload from "./index";

// Global URL mocks
global.URL.createObjectURL = vi.fn(() => "mock-blob-url");
global.URL.revokeObjectURL = vi.fn();

let lastDelegate: any = null;
const mockCreate = vi.fn();

vi.mock("@rails/activestorage", () => {
  return {
    DirectUpload: vi.fn().mockImplementation(function(this: any, file, url, delegate) {
      lastDelegate = delegate;
      this.create = (cb: any) => {
        mockCreate(cb);
      };
    }),
  };
});

describe("useActiveStorageDirectUpload", () => {
  const mockFile = new File(["test content"], "test.png", { type: "image/png" });

  beforeEach(() => {
    vi.clearAllMocks();
    lastDelegate = null;
  });

  it("should initialize with default states", () => {
    const { result } = renderHook(() => useActiveStorageDirectUpload());

    expect(result.current.progress).toBe(0);
    expect(result.current.tempFileUrl).toBe("");
    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.fileData).toBeNull();
    expect(result.current.isUploading).toBe(false);
  });

  it("should handle successful upload", async () => {
    const mockBlob = {
      byte_size: 100,
      checksum: "abc",
      content_type: "image/png",
      filename: "test.png",
      signed_id: "signed_id_123",
    };

    mockCreate.mockImplementationOnce((cb) => {
      cb(null, mockBlob);
    });

    const { result } = renderHook(() => useActiveStorageDirectUpload());

    await act(async () => {
      await result.current.uploadFile(mockFile);
    });

    expect(result.current.isUploading).toBe(false);
    expect(result.current.uploadedFile).toEqual(mockBlob);
    expect(result.current.error).toBeNull();
    expect(result.current.tempFileUrl).toBe("mock-blob-url");
    expect(result.current.fileData).toEqual(mockFile);
    expect(URL.createObjectURL).toHaveBeenCalledWith(mockFile);
  });

  it("should handle failed upload", async () => {
    const mockError = new Error("Upload failed");

    mockCreate.mockImplementationOnce((cb) => {
      cb(mockError, null);
    });

    const { result } = renderHook(() => useActiveStorageDirectUpload());

    await act(async () => {
      await result.current.uploadFile(mockFile);
    });

    expect(result.current.isUploading).toBe(false);
    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.error).toEqual(mockError);
  });

  it("should track progress correctly via delegate", async () => {
    const { result } = renderHook(() => useActiveStorageDirectUpload());

    let createCallback: any = null;
    mockCreate.mockImplementationOnce((cb) => {
      createCallback = cb;
    });

    await act(async () => {
      result.current.uploadFile(mockFile);
    });

    expect(result.current.isUploading).toBe(true);
    expect(lastDelegate).not.toBeNull();

    // Set up mock XHR object
    const progressListeners: Record<string, Function> = {};
    const mockXhr = {
      upload: {
        addEventListener: vi.fn((event, cb) => {
          progressListeners[event] = cb;
        }),
      },
    } as unknown as XMLHttpRequest;

    // Call delegate method
    act(() => {
      lastDelegate.directUploadWillStoreFileWithXHR(mockXhr);
    });

    // Simulate progress updates
    act(() => {
      progressListeners["progress"]({
        lengthComputable: true,
        loaded: 50,
        total: 100,
      });
    });
    expect(result.current.progress).toBe(50);

    act(() => {
      progressListeners["progress"]({
        lengthComputable: true,
        loaded: 100,
        total: 100,
      });
    });
    expect(result.current.progress).toBe(100);

    // Finally succeed the upload
    const mockBlob = {
      byte_size: 100,
      checksum: "abc",
      content_type: "image/png",
      filename: "test.png",
      signed_id: "signed_id_123",
    };
    act(() => {
      createCallback(null, mockBlob);
    });

    expect(result.current.isUploading).toBe(false);
    expect(result.current.uploadedFile).toEqual(mockBlob);
  });

  it("should handle aborting the upload", async () => {
    const { result } = renderHook(() => useActiveStorageDirectUpload());

    mockCreate.mockImplementationOnce(() => {});

    await act(async () => {
      result.current.uploadFile(mockFile);
    });

    // Setup mock XHR to trigger setRequest
    const mockXhr = {
      upload: {
        addEventListener: vi.fn(),
      },
      abort: vi.fn(),
    } as unknown as XMLHttpRequest;

    act(() => {
      lastDelegate.directUploadWillStoreFileWithXHR(mockXhr);
    });

    // Abort upload
    act(() => {
      result.current.handleAbortUpload();
    });

    expect(mockXhr.abort).toHaveBeenCalled();
    expect(result.current.progress).toBe(0);
    expect(result.current.isUploading).toBe(false);
    expect(result.current.tempFileUrl).toBe("");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("mock-blob-url");
  });

  it("should reset upload state properly", async () => {
    const mockBlob = {
      byte_size: 100,
      checksum: "abc",
      content_type: "image/png",
      filename: "test.png",
      signed_id: "signed_id_123",
    };

    mockCreate.mockImplementationOnce((cb) => {
      cb(null, mockBlob);
    });

    const { result } = renderHook(() => useActiveStorageDirectUpload());

    await act(async () => {
      await result.current.uploadFile(mockFile);
    });

    expect(result.current.uploadedFile).toEqual(mockBlob);

    act(() => {
      result.current.resetUpload();
    });

    expect(result.current.progress).toBe(0);
    expect(result.current.tempFileUrl).toBe("");
    expect(result.current.uploadedFile).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.fileData).toBeNull();
    expect(result.current.isUploading).toBe(false);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("mock-blob-url");
  });
});
