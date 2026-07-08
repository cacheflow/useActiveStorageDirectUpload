# useActiveStorage

A lightweight, React hook for handling Rails Active Storage Direct Uploads with ease.

<img width="1200" height="630" alt="react-logo" src="https://github.com/user-attachments/assets/b9bfbb33-afa6-4ebe-8b40-25ed03a14b3e" />


## Features

- **Upload Progress**: Real-time progress percentage tracking.
- **Upload Control**: Easily abort an ongoing upload or reset the state.
- **Preview Support**: Automatically generates and cleans up local object URLs (`tempFileUrl`) for instant previews before uploading completes.
- **Robust Error Handling**: Captures upload failures gracefully.
- **Fully Typed**: Written in TypeScript with complete type safety.
- **Tested**: Configured with Vitest and React Testing Library.

## Installation

Install the package and its peer dependencies:

```bash
npm install useActiveStorageDirectUpload
```

## Usage

Here is a complete example of how to use the hook in a React component:

```tsx
import React from "react";
import useActiveStorageDirectUpload from "./src/index";

const FileUploader = () => {
  const {
    progress,
    tempFileUrl,
    isUploading,
    uploadedFile,
    error,
    fileData,
    uploadFile,
    handleAbortUpload,
    resetUpload,
  } = useActiveStorageDirectUpload("/rails/active_storage/direct_uploads");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadFile(file);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h2>Active Storage Direct Upload</h2>

      <input 
        type="file" 
        onChange={handleFileChange} 
        disabled={isUploading} 
      />

      {tempFileUrl && (
        <div style={{ marginTop: "15px" }}>
          <h4>Preview:</h4>
          {fileData?.type.startsWith("image/") ? (
            <img 
              src={tempFileUrl} 
              alt="Preview" 
              style={{ maxWidth: "200px", borderRadius: "8px" }} 
            />
          ) : (
            <p>File: {fileData?.name}</p>
          )}
        </div>
      )}

      {isUploading && (
        <div style={{ marginTop: "15px" }}>
          <p>Uploading: {progress}%</p>
          <progress value={progress} max="100" />
          <button 
            onClick={handleAbortUpload} 
            style={{ marginLeft: "10px", color: "red" }}
          >
            Abort Upload
          </button>
        </div>
      )}

      {uploadedFile && (
        <div style={{ marginTop: "15px", color: "green" }}>
          <p>Upload successful!</p>
          <pre>{JSON.stringify(uploadedFile, null, 2)}</pre>
          <button onClick={resetUpload}>Reset</button>
        </div>
      )}

      {error && (
        <div style={{ marginTop: "15px", color: "red" }}>
          <p>Error uploading: {error.message}</p>
          <button onClick={resetUpload}>Try Again</button>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
```

## API Reference

### `useActiveStorageDirectUpload(uploadPath?: string)`

#### Arguments

- `uploadPath` (optional, defaults to `/rails/active_storage/direct_uploads`): The endpoint for Active Storage direct uploads.

#### Returns

| Name | Type | Description |
|---|---|---|
| `progress` | `number` | The current progress percentage (0 - 100). |
| `tempFileUrl` | `string` | The temporary Object URL representing the file. Automatically revoked on reset/abort. |
| `isUploading` | `boolean` | `true` if an upload is currently in progress. |
| `uploadedFile` | `ActiveStorageBlob \| null` | The Rails Active Storage blob metadata response on successful upload. |
| `error` | `Error \| null` | The error object if the upload fails. |
| `fileData` | `File \| null` | The local `File` object being uploaded. |
| `uploadFile` | `(file: File) => Promise<void>` | Trigger function to start the direct upload of a file. |
| `handleAbortUpload` | `() => void` | Aborts the active upload request and resets states. |
| `resetUpload` | `() => void` | Clears all states and revokes temporary Object URLs. |

## Development & Testing

Run the test suite using Vitest:

```bash
npm run test
```
