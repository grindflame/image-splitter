import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image as ImageIcon } from 'lucide-react';

export function DropZone({ onImageSelect }) {
    const onDrop = useCallback((acceptedFiles) => {
        const file = acceptedFiles[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                onImageSelect(reader.result, file.name);
            };
            reader.readAsDataURL(file);
        }
    }, [onImageSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/png': ['.png'],
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/webp': ['.webp']
        },
        multiple: false
    });

    return (
        <div className="dropplane-container">
            <div
                {...getRootProps()}
                className={`drop-zone ${isDragActive ? 'active' : ''}`}
            >
                <input {...getInputProps()} />
                <div className="icon-circle">
                    <Upload size={48} color={isDragActive ? '#a78bfa' : '#a1a1aa'} />
                </div>

                {isDragActive ? (
                    <p className="drop-text-main" style={{ color: '#a78bfa' }}>Drop the heavy image here...</p>
                ) : (
                    <div style={{ textAlign: 'center' }}>
                        <p className="drop-text-main">Upload your image</p>
                        <p className="drop-text-sub">Drag & drop or click to browse</p>
                        <div className="file-types">
                            <span className="type-badge"><ImageIcon size={14} /> PNG</span>
                            <span className="type-badge"><ImageIcon size={14} /> JPG</span>
                            <span className="type-badge"><ImageIcon size={14} /> WebP</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
